@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================
echo   OSINT Workspace v2.0
echo ========================================
echo.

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
echo.
echo Для остановки нажмите Ctrl+C
echo ========================================

npm run dev

pause
