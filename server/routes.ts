import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import dns from "dns/promises";
import fs from "fs";
import path from "path";
import { parsePhoneNumber, isValidPhoneNumber, getCountryCallingCode } from "libphonenumber-js";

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

  // Manuals (local documentation)
  const manualsDir = path.resolve(process.cwd(), "МАНУАЛЫ");
  if (fs.existsSync(manualsDir)) {
    app.get("/api/manuals", async (_req, res) => {
      try {
        const entries = await fs.promises.readdir(manualsDir, {
          withFileTypes: true,
        });
        const manuals = await Promise.all(
          entries
            .filter((entry) => entry.isFile())
            .map(async (entry) => {
              const fullPath = path.join(manualsDir, entry.name);
              let size: number | undefined;
              try {
                const stat = await fs.promises.stat(fullPath);
                size = stat.size;
              } catch {
                size = undefined;
              }
              return {
                name: entry.name,
                url: `/manuals/${encodeURIComponent(entry.name)}`,
                size,
              };
            }),
        );
        res.json(manuals);
      } catch (e) {
        res.status(500).json({ error: "Failed to read manuals directory" });
      }
    });

    app.use("/manuals", express.static(manualsDir));
  }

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
      if (!phone || phone.trim().length < 8) {
        return res.status(400).json({ error: "Введите корректный номер телефона" });
      }

      const valid = isValidPhoneNumber(phone);
      let result: Record<string, unknown>;

      if (valid) {
        const parsed = parsePhoneNumber(phone);
        if (parsed && parsed.country) {
          const countryCode = getCountryCallingCode(parsed.country);
          result = {
            valid: true,
            international: parsed.formatInternational(),
            national: parsed.formatNational(),
            country: parsed.country,
            country_code: countryCode,
            number_type: parsed.getType() || "UNKNOWN",
            carrier: "—",
            timezone: "—",
            possible_regions: parsed.country,
          };
        } else {
          result = { valid: false, international: phone, error: "Не удалось распарсить номер" };
        }
      } else {
        const cleanPhone = phone.replace(/[^\d+]/g, "");
        result = {
          valid: false,
          international: cleanPhone.startsWith("+") ? cleanPhone : "+" + cleanPhone,
          error: "Номер не прошёл проверку. Убедитесь, что введён в международном формате (например +79001234567).",
        };
      }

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
        indicators.push("VPN/Proxy Detected");
        riskScore += 40;
      }
      if (data.hosting) {
        indicators.push("Data Center/Hosting Detected");
        riskScore += 30;
      }
      if (data.mobile) {
        indicators.push("Mobile Network");
        riskScore -= 10;
      }

      const ispLower = (data.isp || "").toLowerCase();
      if (["vpn", "proxy", "anonymous", "tor"].some(x => ispLower.includes(x))) {
        indicators.push("Suspicious ISP Name");
        riskScore += 50;
      }

      let riskLevel = "LOW";
      if (riskScore > 60) riskLevel = "CRITICAL";
      else if (riskScore > 40) riskLevel = "HIGH";
      else if (riskScore > 20) riskLevel = "MEDIUM";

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

  // Sherlock Telegram Bot Integration
  const SHERLOCK_BOT_USERNAME = "SherlockFinderBot";
  const SHERLOCK_BOT_URL = "https://t.me/SherlockFinderBot";

  // Function to create Sherlock search link
  async function querySherlockDatabase(query: string): Promise<Record<string, unknown>> {
    try {
      // Format query for Sherlock bot
      const encQuery = encodeURIComponent(query);
      const sherlockSearchLink = `${SHERLOCK_BOT_URL}?start=${encQuery}`;
      
      // Detect query type for hint
      let queryType = "unknown";
      if (/^\+?\d{10,15}$/.test(query.replace(/\D/g, ""))) {
        queryType = "phone";
      } else if (query.includes("@")) {
        queryType = "email";
      } else if (validateIp(query)) {
        queryType = "ip";
      } else {
        queryType = "name";
      }

      const result: Record<string, unknown> = {
        source: "sherlock_database",
        query,
        query_type: queryType,
        status: "ready",
        bot_url: sherlockSearchLink,
        bot_username: SHERLOCK_BOT_USERNAME,
        hint: "Откройте ссылку чтобы выполнить поиск в базе данных Sherlock через Telegram бота",
        instructions: "Нажмите кнопку 'Поиск в Sherlock' или откройте ссылку вручную в Telegram",
      };

      return result;
    } catch (e) {
      return {
        source: "sherlock_database",
        error: String(e),
        query,
      };
    }
  }

  // SHERLOCK API Endpoint
  app.post("/api/lookup/sherlock", async (req, res) => {
    try {
      const { value: query } = api.lookup.universal.input.parse(req.body);
      if (!query || query.trim().length < 2) {
        return res.status(400).json({ error: "Введите запрос для поиска" });
      }

      const sherlockResult = await querySherlockDatabase(query);
      res.json(sherlockResult);
    } catch (e) {
      res.status(500).json({ error: "Sherlock search failed: " + (e instanceof Error ? e.message : String(e)) });
    }
  });

  // ============= UNIVERSAL SEARCH WITH SHERLOCK INTEGRATION =============
  // Универсальный поиск — ФИО, телефон, email, ник, IP (множество источников, СНГ + Sherlock DB)
  app.post("/api/lookup/universal", async (req, res) => {
    try {
      const { value: raw } = (req.body as { value?: string }) || {};
      const q = String(raw || "").trim();
      if (!q || q.length < 2) {
        return res.status(400).json({ error: "Введите запрос: ФИО, номер, email, никнейм, IP" });
      }

      const detectedTypes: string[] = [];
      const out: Record<string, unknown> = {
        query: q,
        detected_types: detectedTypes,
        phone: null,
        email: null,
        social: null,
        ip: null,
        dadata: null,
        sherlock_data: null,
      };

      const clean = q.replace(/\s+/g, " ").replace(/[()\-_\s]/g, "");
      const hasDigit = /\d/.test(q);
      const hasAt = q.includes("@");
      const looksLikeIp = validateIp(q);
      const looksLikeEmail = validateEmailOrDomain(q);
      const looksLikePhone = hasDigit && (clean.length >= 10 || q.replace(/\D/g, "").length >= 10);

      const tasks: Promise<void>[] = [];

      if (looksLikePhone && !hasAt) {
        detectedTypes.push("phone");
        tasks.push((async () => {
          try {
            const valid = isValidPhoneNumber(q);
            if (valid) {
              const p = parsePhoneNumber(q);
              if (p?.country) {
                out.phone = {
                  valid: true,
                  international: p.formatInternational(),
                  national: p.formatNational(),
                  country: p.country,
                  country_code: getCountryCallingCode(p.country),
                  number_type: p.getType() || "UNKNOWN",
                  carrier: "—",
                };
              } else out.phone = { valid: false, error: "Не удалось распарсить" };
            } else {
              const cleanPhone = q.replace(/[^\d+]/g, "");
              out.phone = {
                valid: false,
                international: cleanPhone.startsWith("+") ? cleanPhone : "+" + cleanPhone,
                error: "Некорректный номер. Используйте формат +79001234567",
              };
            }
          } catch (e) { out.phone = { error: String(e) }; }
        })());
      }

      if (looksLikeEmail || (hasAt && q.length > 5)) {
        detectedTypes.push("email");
        tasks.push((async () => {
          try {
            const norm = q.toLowerCase();
            const isEmail = norm.includes("@");
            if (isEmail) {
              const [username, domain] = norm.split("@");
              out.email = {
                type: "email",
                email: norm,
                username,
                domain,
                possible_profiles: {
                  GitHub: `https://github.com/${username}`,
                  VK: `https://vk.com/${username}`,
                  Telegram: `https://t.me/${username}`,
                  Одноклассники: `https://ok.ru/${username}`,
                },
              };
            } else if (validateEmailOrDomain(norm)) {
              out.email = {
                type: "domain",
                domain: norm,
                urls: { http: `http://${norm}`, https: `https://${norm}` },
                email_formats: [`admin@${norm}`, `info@${norm}`, `contact@${norm}`],
              };
            }
          } catch (e) { out.email = { error: String(e) }; }
        })());
      }

      if (!looksLikeIp && q.length >= 2 && q.length <= 64) {
        detectedTypes.push("social");
        const nick = q.replace(/\s+/g, "_").replace(/[^a-zA-Zа-яА-ЯёЁ0-9_.-]/g, "");
        const nickLat = nick.replace(/[а-яА-ЯёЁ]/g, (c) => {
          const tr: Record<string, string> = { "а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"e","ж":"zh","з":"z","и":"i","й":"y","к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f","х":"h","ц":"ts","ч":"ch","ш":"sh","щ":"sch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya" };
          return tr[c.toLowerCase()] || c;
        });
        const nicks = [nick, nickLat, q.split(/\s/)[0], q.replace(/\s/g, "")];
        const unique = Array.from(new Set(nicks)).filter(Boolean).slice(0, 4);
        const profiles: Record<string, string> = {};
        for (const n of unique) {
          if (/^[a-zA-Z0-9_.-]{1,32}$/.test(n)) {
            profiles[`TikTok (@${n})`] = `https://tiktok.com/@${n}`;
            profiles[`Instagram (${n})`] = `https://instagram.com/${n}`;
            profiles[`VK (${n})`] = `https://vk.com/${n}`;
            profiles[`Telegram (${n})`] = `https://t.me/${n}`;
            profiles[`GitHub (${n})`] = `https://github.com/${n}`;
            profiles[`Одноклассники (${n})`] = `https://ok.ru/${n}`;
            profiles[`YouTube (@${n})`] = `https://youtube.com/@${n}`;
            break;
          }
        }
        if (Object.keys(profiles).length > 0) {
          out.social = { nickname_variants: unique, profiles };
        } else {
          const enc = encodeURIComponent(q);
          out.social = {
            hint: "ФИО или запрос — поиск в соцсетях СНГ",
            profiles: {
              "VK — поиск людей": `https://vk.com/search?c[q]=${enc}`,
              "Одноклассники — люди": `https://ok.ru/search?st.mode=Users&st.query=${enc}`,
              "Яндекс": `https://yandex.ru/search/?text=${enc}`,
              "Google": `https://www.google.com/search?q=${enc}`,
            },
          };
        }
      }

      if (looksLikeIp) {
        detectedTypes.push("ip");
        tasks.push((async () => {
          try {
            const [geoRes, proxyRes] = await Promise.all([
              fetch(`http://ip-api.com/json/${q}?fields=status,country,city,isp,org,lat,lon`),
              fetch(`http://ip-api.com/json/${q}?fields=proxy,hosting,mobile`),
            ]);
            const geo = await geoRes.json();
            const proxy = await proxyRes.json();
            let rdns = "";
            try { const h = await dns.reverse(q); rdns = h[0] || ""; } catch { /* ignore */ }
            out.ip = {
              ip: q,
              hostname: rdns || "—",
              country: geo.country || "—",
              city: geo.city || "—",
              isp: geo.isp || "—",
              org: geo.org || "—",
              coords: geo.lat && geo.lon ? { lat: geo.lat, lon: geo.lon } : null,
              is_proxy: !!proxy.proxy,
              is_datacenter: !!proxy.hosting,
              is_mobile: !!proxy.mobile,
            };
          } catch (e) { out.ip = { error: String(e) }; }
        })());
      }

      const dadKey = process.env.DADATA_API_KEY;
      const dadSecret = process.env.DADATA_SECRET_KEY;
      if (dadKey && q.length >= 3 && /[а-яА-ЯёЁa-zA-Z]/.test(q)) {
        detectedTypes.push("dadata");
        tasks.push((async () => {
          try {
            const headers: Record<string, string> = {
              "Content-Type": "application/json",
              "Authorization": `Token ${dadKey}`,
            };
            if (dadSecret) headers["X-Secret"] = dadSecret;
            const r = await fetch("https://cleaner.dadata.ru/api/v1/clean/name", {
              method: "POST",
              headers,
              body: JSON.stringify([q]),
            });
            if (r.ok) {
              const arr = await r.json();
              if (Array.isArray(arr) && arr[0]) out.dadata = arr[0];
            }
          } catch { /* optional */ }
        })());
      }

      // Query Sherlock Database
      detectedTypes.push("sherlock_database");
      tasks.push((async () => {
        try {
          const sherlockResult = await querySherlockDatabase(q);
          out.sherlock_data = sherlockResult;
        } catch (e) {
          out.sherlock_data = { error: String(e) };
        }
      })());

      await Promise.all(tasks);

      if (detectedTypes.length === 0) {
        detectedTypes.push("social");
        const enc = encodeURIComponent(q);
        out.social = {
          hint: "Поиск по соцсетям СНГ. Откройте ссылки для просмотра результатов.",
          profiles: {
            "VK — поиск людей": `https://vk.com/search?c[q]=${enc}`,
            "Одноклассники — люди": `https://ok.ru/search?st.mode=Users&st.query=${enc}`,
            "Telegram": `https://t.me/s/${enc}`,
            "Google": `https://www.google.com/search?q=${enc}`,
            "Яндекс": `https://yandex.ru/search/?text=${enc}`,
          },
        };
      }

      await storage.addSearchHistory({ tool: "universal", query: q, result: out });
      res.json(out);
    } catch (e) {
      res.status(500).json({ error: "Поиск с базы данных failed: " + (e instanceof Error ? e.message : String(e)) });
    }
  });

  // ExposerAI — OSINT-specialized chat (Ollama or OpenAI)
  app.post("/api/chat", async (req, res) => {
    try {
      const body = req.body as { messages?: Array<{ role: string; content: string }>; system?: string };
      const messages = body?.messages || [];
      const system = body?.system || "You are ExposerAI, an OSINT specialist assistant.";

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Messages required" });
      }

      const openaiKey = process.env.OPENAI_API_KEY;

      if (openaiKey) {
        const apiMessages = [
          { role: "system" as const, content: system },
          ...messages.map((m) => ({ role: m.role as "user" | "assistant", content: m.content }))
        ];

        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: apiMessages,
            temperature: 0.7,
            max_tokens: 2048,
          }),
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          return res.status(500).json({ error: (err as any)?.error?.message || "OpenAI API error" });
        }

        const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
        const reply = data?.choices?.[0]?.message?.content || "Нет ответа.";
        return res.json({ reply });
      }

      // Fallback: Ollama (local) — увеличен таймаут для llama3
      const ollamaMessages = [
        { role: "system", content: system },
        ...messages
      ].map((m) => ({ role: m.role, content: m.content }));

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 120000);

      const ollamaRes = await fetch("http://127.0.0.1:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3",
          messages: ollamaMessages,
          stream: false,
          options: { num_predict: 1024, temperature: 0.7 },
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!ollamaRes.ok) {
        const status = ollamaRes.status;
        const text = await ollamaRes.text();
        let msg = "Ollama недоступен. ";
        if (status === 404) msg += "Установите и запустите: ollama run llama3";
        else if (status === 0 || status >= 500) msg += "Запущен ли Ollama (ollama serve)?";
        else msg += text || String(status);
        return res.status(503).json({ error: msg });
      }

      const ollamaData = (await ollamaRes.json()) as { message?: { content?: string } };
      const reply = ollamaData?.message?.content || "Нет ответа.";
      return res.json({ reply });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Chat failed";
      res.status(500).json({ error: msg });
    }
  });

  return httpServer;
}
