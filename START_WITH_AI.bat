@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================
echo   OSINT Workspace v2.0 + ExposerAI
echo ========================================
echo.

REM Проверка Ollama
where ollama >nul 2>&1
if errorlevel 1 (
    echo [ExposerAI] Ollama не найден. ExposerAI работать не будет.
    echo Скачайте Ollama: https://ollama.ai
    echo После установки выполните: ollama run llama3
    echo.
) else (
    echo [ExposerAI] Ollama найден. Проверка модели llama3...
    ollama list 2>nul | findstr /i "llama3" >nul 2>&1
    if errorlevel 1 (
        echo [ExposerAI] Модель llama3 не установлена.
        echo Скачивание: ollama pull llama3
        echo Первый запуск может занять несколько минут...
        echo.
        ollama pull llama3
        echo.
    ) else (
        echo [ExposerAI] Модель llama3 готова.
    )
    echo.
)

if not exist "node_modules" (
    echo Установка зависимостей...
    call npm install
    if errorlevel 1 (
        echo Ошибка установки. Убедитесь, что установлены Node.js и npm.
        pause
        exit /b 1
    )
    echo.
)

echo Запуск приложения...
echo Откройте в браузере: http://localhost:5000
echo Раздел ExposerAI - для ИИ-чата по OSINT
echo.
echo Для остановки нажмите Ctrl+C
echo ========================================

npm run dev

pause
