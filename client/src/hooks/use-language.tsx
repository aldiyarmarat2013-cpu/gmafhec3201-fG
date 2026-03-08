import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

type Language = "en" | "ru";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

const STORAGE_KEY = "osint_language";

const TRANSLATIONS: Record<
  string,
  {
    en: string;
    ru: string;
  }
> = {
  // Sidebar
  "nav.main": { en: "Main", ru: "Главное" },
  "nav.coreTools": { en: "Core Tools", ru: "Основные инструменты" },
  "nav.osint": { en: "OSINT Intelligence", ru: "OSINT‑интеллект" },
  "nav.deanonymization": { en: "Deanonymization", ru: "Деанонимизация" },
  "nav.resources": { en: "Resources", ru: "Ресурсы" },
  "nav.dashboard": { en: "Dashboard", ru: "Панель" },
  "nav.exposerAI": { en: "ExposerAI", ru: "ExposerAI" },
  "nav.phoneLookup": { en: "Phone Lookup", ru: "Телефон" },
  "nav.ipGeo": { en: "IP Geolocation", ru: "IP‑геолокация" },
  "nav.reverseIp": { en: "Reverse IP", ru: "Обратный IP" },
  "nav.emailIntel": { en: "Email Intel", ru: "Email / домен" },
  "nav.nickTrace": { en: "Nickname Trace", ru: "Никнейм" },
  "nav.usernameSearch": { en: "Username Search", ru: "Username" },
  "nav.proxyDetection": { en: "Proxy Detection", ru: "Прокси / VPN" },
  "nav.databaseSearch": { en: "Database Search (Sherlock)", ru: "Поиск с базы данных (Sherlock)" },
  "nav.universalSearch": { en: "Universal Search", ru: "Универсальный поиск" },
  "nav.breachCheck": { en: "Breach Check", ru: "Утечки" },
  "nav.manuals": { en: "Manuals", ru: "Мануалы" },
  "nav.settings": { en: "Settings", ru: "Настройки" },
  "nav.recentQueries": {
    en: "Recent Queries",
    ru: "Последние запросы",
  },
  "nav.noHistory": {
    en: "No recent activity",
    ru: "История пока пуста",
  },

  // Tool view
  "tool.execute": { en: "EXECUTE", ru: "ЗАПУСТИТЬ" },
  "tool.analyzing": { en: "ANALYZING", ru: "АНАЛИЗ..." },
  "tool.idle": {
    en: "System Ready / Awaiting Input",
    ru: "Система готова / Ожидание ввода",
  },
  "tool.loading": {
    en: "ESTABLISHING CONNECTION...",
    ru: "УСТАНОВКА СОЕДИНЕНИЯ...",
  },
  "tool.threatAnalysis": {
    en: "Threat Analysis",
    ru: "Анализ риска",
  },
  "tool.rawTelemetry": {
    en: "Result details",
    ru: "Подробности результата",
  },
  "tool.resultDetails": {
    en: "Result details",
    ru: "Подробности результата",
  },
  "tool.outputFile": {
    en: "Output_Buffer.json",
    ru: "Результат.json",
  },

  // Settings
  "settings.title": {
    en: "System Configuration",
    ru: "Настройки системы",
  },
  "settings.subtitle": {
    en: "Manage workspace preferences and privacy.",
    ru: "Управление параметрами рабочего места и приватностью.",
  },
  "settings.language.sectionTitle": {
    en: "Interface Language",
    ru: "Язык интерфейса",
  },
  "settings.language.sectionDesc": {
    en: "Choose the language for the entire application.",
    ru: "Выберите язык интерфейса приложения.",
  },
  "settings.language.russian": { en: "Russian", ru: "Русский" },
  "settings.language.english": { en: "English", ru: "Английский" },
  "settings.cache.sectionTitle": {
    en: "Cache & Local Data",
    ru: "Кэш и локальные данные",
  },
  "settings.cache.sectionDesc": {
    en: "Clear history, cached responses and local preferences.",
    ru: "Очистить историю, кеш ответов и локальные настройки.",
  },
  "settings.cache.button": {
    en: "Clear cache",
    ru: "Очистить кэш",
  },
  "settings.cache.clearedTitle": {
    en: "Cache cleared",
    ru: "Кэш очищен",
  },
  "settings.cache.clearedDesc": {
    en: "Local data and history were cleared on this device.",
    ru: "Локальные данные и история на этом устройстве очищены.",
  },
  "settings.theme.sectionTitle": { en: "Theme", ru: "Тема оформления" },
  "settings.theme.sectionDesc": {
    en: "Switch between light and dark interface.",
    ru: "Светлая или тёмная тема интерфейса.",
  },
  "settings.theme.light": { en: "Light", ru: "Светлая" },
  "settings.theme.dark": { en: "Dark", ru: "Тёмная" },

  // Manuals
  "manuals.title": { en: "Manuals & Guides", ru: "Мануалы и гайды" },
  "manuals.subtitle": {
    en: "Local documentation stored on your machine.",
    ru: "Локальные мануалы, хранящиеся на вашем компьютере.",
  },
  "manuals.empty": {
    en: "No manuals found in the MANUALЫ folder.",
    ru: "В папке «МАНУАЛЫ» не найдено файлов.",
  },
  "manuals.open": { en: "Open", ru: "Открыть" },
  "manuals.view": { en: "View", ru: "Просмотр" },
  "manuals.size": { en: "Size", ru: "Размер" },

  // ExposerAI
  "exposer.title": { en: "OSINT Specialist", ru: "OSINT-специалист" },
  "exposer.subtitle": {
    en: "AI assistant for open source intelligence. Ask about IP, email, nicknames, OSINT methods.",
    ru: "ИИ-ассистент для разведки открытых источников. Задавайте вопросы по IP, email, никнеймам, методам OSINT.",
  },
  "exposer.greeting": {
    en: "Ask an OSINT question: geolocation, deanonymization, nickname search, IP analysis, etc.",
    ru: "Задайте вопрос по OSINT: геолокация, деанонимизация, поиск по никнейму, IP-анализ и др.",
  },
  "exposer.typing": { en: "ExposerAI is analyzing...", ru: "ExposerAI анализирует..." },
  "exposer.placeholder": { en: "Enter your OSINT question...", ru: "Введите вопрос по OSINT..." },
};

export const LanguageProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === "undefined") return "ru";
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "ru") return stored;
    return "ru";
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

export function useT() {
  const { language } = useLanguage();

  return (key: string, fallback?: string): string => {
    const entry = TRANSLATIONS[key];
    if (entry) {
      return language === "ru" ? entry.ru : entry.en;
    }
    return fallback ?? key;
  };
}


