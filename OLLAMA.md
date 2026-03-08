# ExposerAI и Ollama

ExposerAI — ИИ-чат в OSINT Workspace. Для работы нужен Ollama и модель llama3.

## Быстрый старт

### 1. Установите Ollama
Скачайте с [ollama.ai](https://ollama.ai) и установите.

### 2. Установите модель
В терминале или PowerShell:
```bash
ollama pull llama3
```
Или:
```bash
ollama run llama3
```
(при первом запуске модель скачается автоматически)

### 3. Запустите проект
Запустите **START_WITH_AI.bat** — он проверит Ollama и запустит приложение.

Либо стандартно: `python main.py` или `START.bat`, если Ollama уже запущен.

## Полезные команды Ollama

| Команда | Описание |
|---------|----------|
| `ollama list` | Список установленных моделей |
| `ollama pull llama3` | Скачать модель llama3 |
| `ollama run llama3` | Запуск/подключение к модели |
| `ollama stop llama3` | Выгрузить модель из памяти |

## Альтернатива: OpenAI

Вместо Ollama можно использовать OpenAI. Задайте переменную окружения:
```bash
set OPENAI_API_KEY=sk-your-api-key
```
При наличии ключа ExposerAI будет использовать OpenAI, а не Ollama.
