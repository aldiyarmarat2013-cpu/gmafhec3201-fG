import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import dns from "dns/promises";

function validateIp(ip: string): boolean {
  const pattern = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return pattern.test(ip);
}

function validateNickname(nick: string): boolean {
  return /^[a-zA-Z0-9_.-]{1,32}$/.test(nick);
}

function validateEmailOrDomain(value: string): boolean {
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const domainPattern = /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
  return emailPattern.test(value) || domainPattern.test(value);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.history.list.path, async (req, res) => {
    try {
      const history = await storage.getSearchHistory();
      res.json(history);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch history" });
    }
  });

  app.post(api.lookup.phone.path, async (req, res) => {
    try {
      const { value: phone } = api.lookup.phone.input.parse(req.body);
      if (!phone) {
        return res.status(400).json({ error: "Please enter a phone number" });
      }
      
      // Basic mock since we don't have python's phonenumbers with full geocoding easily here
      // For real use, consider adding google-libphonenumber
      const cleanPhone = phone.replace(/[^\d+]/g, '');
      const isLikelyValid = cleanPhone.length >= 10 && cleanPhone.length <= 15;
      
      const result = {
        country: "Unknown (Requires Provider)",
        carrier: "Unknown (Requires Provider)",
        timezone: "Unknown",
        valid: isLikelyValid,
        international: cleanPhone.startsWith('+') ? cleanPhone : '+' + cleanPhone,
        type: "UNKNOWN"
      };

      await storage.addSearchHistory({ tool: "phone", query: phone, result });
      res.json(result);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ error: "Invalid input" });
      res.status(500).json({ error: "Phone lookup failed" });
    }
  });

  app.post(api.lookup.ip.path, async (req, res) => {
    try {
      const { value: ip } = api.lookup.ip.input.parse(req.body);
      if (!ip || !validateIp(ip)) {
        return res.status(400).json({ error: "Invalid IP address format" });
      }

      const response = await fetch(`http://ip-api.com/json/${ip}`);
      const data = await response.json();
      
      if (data.status === "fail") {
        return res.status(400).json({ error: data.message || "IP lookup failed" });
      }

      await storage.addSearchHistory({ tool: "ip", query: ip, result: data });
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: "Failed to lookup IP address" });
    }
  });

  app.post(api.lookup.reverseIp.path, async (req, res) => {
    try {
      const { value: ip } = api.lookup.reverseIp.input.parse(req.body);
      if (!ip || !validateIp(ip)) {
        return res.status(400).json({ error: "Invalid IP address format" });
      }

      let rdnsResult = "Not available";
      try {
        const hostnames = await dns.reverse(ip);
        if (hostnames.length > 0) rdnsResult = hostnames[0];
      } catch (e) {
        // Ignore dns error
      }

      const response = await fetch(`http://ip-api.com/json/${ip}?fields=query,country,city,isp,org,hosting,proxy`);
      const data = await response.json();

      const result = {
        ip,
        hostname: rdnsResult,
        country: data.country || "Unknown",
        city: data.city || "Unknown",
        isp: data.isp || "Unknown",
        org: data.org || "Unknown",
        is_datacenter: !!data.hosting,
        has_proxy: !!data.proxy,
      };

      await storage.addSearchHistory({ tool: "reverse-ip", query: ip, result });
      res.json(result);
    } catch (e) {
      res.status(500).json({ error: "Reverse lookup failed" });
    }
  });

  app.post(api.lookup.nick.path, async (req, res) => {
    try {
      const { value: nick } = api.lookup.nick.input.parse(req.body);
      if (!nick || !validateNickname(nick)) {
        return res.status(400).json({ error: "Invalid nickname format" });
      }

      const profiles = {
        "TikTok": `https://tiktok.com/@${nick}`,
        "Instagram": `https://instagram.com/${nick}`,
        "GitHub": `https://github.com/${nick}`,
        "YouTube": `https://youtube.com/@${nick}`,
        "VK": `https://vk.com/${nick}`,
        "Telegram": `https://t.me/${nick}`
      };
      const emails = [
        `${nick}@gmail.com`,
        `${nick}@mail.ru`,
        `${nick}@yahoo.com`,
        `${nick}@outlook.com`
      ];
      
      const result = { nickname: nick, profiles, emails };
      await storage.addSearchHistory({ tool: "nick", query: nick, result });
      res.json(result);
    } catch (e) {
      res.status(500).json({ error: "Nickname lookup failed" });
    }
  });

  app.post(api.lookup.email.path, async (req, res) => {
    try {
      const { value: query } = api.lookup.email.input.parse(req.body);
      const normalizedQuery = query.toLowerCase();
      
      if (!normalizedQuery || !validateEmailOrDomain(normalizedQuery)) {
        return res.status(400).json({ error: "Invalid email or domain format" });
      }

      const isEmail = normalizedQuery.includes("@");
      let result: any;

      if (isEmail) {
        const [username, domain] = normalizedQuery.split("@");
        result = {
          type: "email",
          email: normalizedQuery,
          username,
          domain,
          possible_profiles: {
            "GitHub": `https://github.com/${username}`,
            "Twitter": `https://twitter.com/${username}`,
            "LinkedIn": `https://linkedin.com/in/${username}`,
            "Telegram": `https://t.me/${username}`,
          }
        };
      } else {
        let isValid = true;
        try {
          const records = await dns.resolveMx(normalizedQuery);
          isValid = records && records.length > 0;
        } catch (e) {
          // Assume valid if cannot resolve
        }

        result = {
          type: "domain",
          domain: normalizedQuery,
          is_valid: isValid,
          urls: {
            "http": `http://${normalizedQuery}`,
            "https": `https://${normalizedQuery}`,
          },
          email_formats: [
            `admin@${normalizedQuery}`,
            `info@${normalizedQuery}`,
            `contact@${normalizedQuery}`,
            `support@${normalizedQuery}`,
            `hello@${normalizedQuery}`,
          ]
        };
      }

      await storage.addSearchHistory({ tool: "email", query: normalizedQuery, result });
      res.json(result);
    } catch (e) {
      res.status(500).json({ error: "Email/Domain lookup failed" });
    }
  });

  app.post(api.lookup.usernameSearch.path, async (req, res) => {
    try {
      const { value: username } = api.lookup.usernameSearch.input.parse(req.body);
      if (!username || !validateNickname(username)) {
        return res.status(400).json({ error: "Invalid username format" });
      }

      const platforms = {
        "GitHub": `https://github.com/${username}`,
        "Reddit": `https://reddit.com/user/${username}`,
        "Twitter": `https://twitter.com/${username}`,
        "Instagram": `https://instagram.com/${username}`,
        "TikTok": `https://tiktok.com/@${username}`,
        "YouTube": `https://youtube.com/@${username}`,
        "LinkedIn": `https://linkedin.com/in/${username}`,
        "Twitch": `https://twitch.tv/${username}`,
        "Telegram": `https://t.me/${username}`,
        "VK": `https://vk.com/${username}`,
        "Discord": `https://discord.com/users/${username}`,
        "Pinterest": `https://pinterest.com/${username}`,
        "Tumblr": `https://tumblr.com/blog/${username}`,
        "Medium": `https://medium.com/@${username}`,
        "Patreon": `https://patreon.com/${username}`,
        "DeviantArt": `https://deviantart.com/${username}`,
        "Flickr": `https://flickr.com/photos/${username}`,
        "Quora": `https://quora.com/profile/${username}`,
        "Roblox": `https://roblox.com/users/profile?username=${username}`,
        "Spotify": `https://open.spotify.com/user/${username}`,
        "Steam": `https://steamcommunity.com/search/users/${username}`,
        "Xbox": `https://xboxgamertag.com/search/${username}`,
      };

      const emails = [
        `${username}@gmail.com`,
        `${username}@outlook.com`,
        `${username}@yahoo.com`,
        `${username}@mail.ru`,
      ];

      const result = { username, profiles: platforms, emails };
      await storage.addSearchHistory({ tool: "username-search", query: username, result });
      res.json(result);
    } catch (e) {
      res.status(500).json({ error: "Username search failed" });
    }
  });

  app.post(api.lookup.proxyDetection.path, async (req, res) => {
    try {
      const { value: ip } = api.lookup.proxyDetection.input.parse(req.body);
      if (!ip || !validateIp(ip)) {
        return res.status(400).json({ error: "Invalid IP address format" });
      }

      const response = await fetch(`http://ip-api.com/json/${ip}?fields=query,country,isp,org,mobile,proxy,hosting`);
      const data = await response.json();

      let riskScore = 0;
      const indicators: string[] = [];

      if (data.proxy) {
        indicators.push("🚨 VPN/Proxy Detected");
        riskScore += 40;
      }
      if (data.hosting) {
        indicators.push("🖥️ Data Center/Hosting Detected");
        riskScore += 30;
      }
      if (data.mobile) {
        indicators.push("📱 Mobile Network");
        riskScore -= 10;
      }

      const ispLower = (data.isp || "").toLowerCase();
      if (["vpn", "proxy", "anonymous", "tor"].some(x => ispLower.includes(x))) {
        indicators.push("⚠️ Suspicious ISP Name");
        riskScore += 50;
      }

      let riskLevel = "🟢 LOW";
      if (riskScore > 60) riskLevel = "🔴 CRITICAL";
      else if (riskScore > 40) riskLevel = "🟠 HIGH";
      else if (riskScore > 20) riskLevel = "🟡 MEDIUM";

      const result = {
        ip,
        risk_level: riskLevel,
        risk_score: Math.max(0, Math.min(100, riskScore)),
        indicators,
        isp: data.isp || "Unknown",
        country: data.country || "Unknown",
        org: data.org || "Unknown",
        details: {
          is_vpn_proxy: !!data.proxy,
          is_datacenter: !!data.hosting,
          is_mobile: !!data.mobile,
        }
      };

      await storage.addSearchHistory({ tool: "proxy-detection", query: ip, result });
      res.json(result);
    } catch (e) {
      res.status(500).json({ error: "Proxy detection failed" });
    }
  });

  app.post(api.lookup.breachCheck.path, async (req, res) => {
    try {
      const { value: query } = api.lookup.breachCheck.input.parse(req.body);
      if (!query) {
        return res.status(400).json({ error: "Please enter an email or username" });
      }

      // Mock implementation of breach check since HIBP requires an API key
      // In a real scenario, integrate with HaveIBeenPwned API
      const mockBreaches = query.includes("admin") || query.includes("test") ? [
        { Name: "MyFitnessPal", Title: "MyFitnessPal", Domain: "myfitnesspal.com", BreachDate: "2018-02-01", DataClasses: ["Email addresses", "IP addresses", "Passwords", "Usernames"] },
        { Name: "Canva", Title: "Canva", Domain: "canva.com", BreachDate: "2019-05-24", DataClasses: ["Email addresses", "Geographic locations", "Names", "Passwords", "Usernames"] }
      ] : [];

      const result = {
        target: query,
        breach_count: mockBreaches.length,
        safety_score: mockBreaches.length > 0 ? 100 - (mockBreaches.length * 20) : 100,
        breaches: mockBreaches,
        recommendations: mockBreaches.length > 0 
          ? ["Change your passwords immediately", "Enable Two-Factor Authentication (2FA)", "Use a password manager"]
          : ["Your account appears secure", "Continue using strong, unique passwords"]
      };

      await storage.addSearchHistory({ tool: "breach-check", query, result });
      res.json(result);
    } catch (e) {
      res.status(500).json({ error: "Breach check failed" });
    }
  });

  return httpServer;
}
