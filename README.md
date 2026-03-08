# OSINT Workspace v2.0

Мощный инструмент для OSINT (Open Source Intelligence) исследований с современным веб-интерфейсом.

## 🚀 Возможности

- **IP Lookup** — геолокация и информация об IP с картой
- **Phone Lookup** — информация о номерах телефонов
- **Email/Domain Lookup** — проверка email и доменов
- **Nickname Trace** — поиск профилей по никнейму
- **Reverse IP** — обратный поиск по IP
- **Proxy Detection** — определение VPN и прокси
- **ExposerAI** — ИИ-чат, специализирующийся на OSINT (Ollama или OpenAI)
- **Мануалы** — локальные гайды из папки `МАНУАЛЫ`
- **История поиска** — сохранение запросов

## 📋 Требования

- **Python 3.7+**
- **Node.js 18+** и **npm**
- **Windows 10/11** (или Linux/macOS с небольшими модификациями)

## 🔧 Запуск на своём компьютере

### Самый простой способ
Запустите **START.bat** — программа установит зависимости и откроется в браузере.

**С ExposerAI:** запустите **START_WITH_AI.bat** — он проверит Ollama и при необходимости скачает модель llama3. Подробнее в [OLLAMA.md](OLLAMA.md).

### Вариант с Python
```bash
python main.py
```

### Вариант вручную
```bash
npm install
npm run dev
```

Приложение откроется на **http://localhost:5000**

## 🌐 Использование

После запуска откройте браузер и перейдите по адресу:
```
http://localhost:5000
```

Приложение предоставляет удобный интерфейс со следующими разделами:
- **Dashboard** - Главная панель с обзором инструментов
- **Tools** - Различные OSINT инструменты
- **History** - История всех выполненных запросов
- **Settings** - Настройки приложения

## 💾 База данных

Приложение работает в двух режимах:

### In-Memory Storage (по умолчанию)
- Не требует установки PostgreSQL
- Данные хранятся в оперативной памяти
- История очищается при перезапуске

### PostgreSQL (опционально)
Для постоянного хранения данных установите переменную окружения:
```bash
set DATABASE_URL=postgresql://username:password@localhost:5432/osint
```

## 🤖 ExposerAI (ИИ-чат)

ExposerAI — ИИ-ассистент для OSINT. Поддерживаются два варианта:

### Вариант 1: Ollama (локально, бесплатно)
1. Установите [Ollama](https://ollama.ai)
2. Запустите: `ollama run llama3`
3. ExposerAI автоматически подключится к локальному Ollama

### Вариант 2: OpenAI (облако)
Задайте переменную окружения:
```bash
set OPENAI_API_KEY=sk-your-api-key
```

## Универсальный поиск (ФИО, телефон, email, ник, IP)

Принимает любой ввод. Источники: libphonenumber (СНГ), email/домен, соцсети (VK, ОК, Telegram, Instagram и др.), IP-геолокация.

Опционально — **DaData** для стандартизации ФИО (бесплатный tier на dadata.ru):
```bash
set DADATA_API_KEY=ваш-токен
set DADATA_SECRET_KEY=ваш-секрет
```

## 🏗️ Структура проекта

```
OsintVersion2/
├── client/          # Frontend (React + TypeScript)
│   ├── src/
│   │   ├── components/  # UI компоненты
│   │   ├── pages/       # Страницы приложения
│   │   └── hooks/       # React hooks
│   └── public/          # Статические файлы
├── server/          # Backend (Express.js)
│   ├── routes.ts    # API endpoints
│   ├── storage.ts   # Система хранения данных
│   └── index.ts     # Главный файл сервера
├── shared/          # Общие типы и схемы
└── main.py          # Скрипт запуска
```

## 🛠️ Сборка для продакшена

```bash
# Сборка проекта
npm run build

# Запуск продакшен сервера
npm start
```

## 📝 API Endpoints

- `GET /api/history` — история поиска
- `GET /api/manuals` — список мануалов
- `POST /api/lookup/phone`, `/ip`, `/reverse-ip`, `/nick`, `/email`, `/proxy-detection` — OSINT-поиск

## ⚙️ Технологии

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- Radix UI
- React Query
- Leaflet (карты)
- Framer Motion (анимации)

### Backend
- Node.js
- Express.js
- Drizzle ORM
- PostgreSQL (опционально)
- Zod (валидация)

## 🔒 Безопасность

- Все API запросы валидируются через Zod схемы
- Входные данные проверяются на корректность
- Поддержка HTTPS в продакшене

## 📄 Лицензия

MIT

## 🤝 Поддержка

При возникновении проблем:
1. Убедитесь, что установлены Node.js и Python
2. Проверьте, что порт 5000 свободен
3. Запустите `npm install` для обновления зависимостей

## 🎯 Roadmap

- [ ] Интеграция с большим количеством OSINT источников
- [ ] Экспорт результатов в PDF/CSV
- [ ] Расширенная аналитика
- [ ] API ключи для внешних сервисов
- [ ] Многопользовательская поддержка
