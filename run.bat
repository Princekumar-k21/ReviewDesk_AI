@echo off
setlocal
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)"
if errorlevel 1 (
  echo Install Node.js 24 LTS and reopen this file.
  pause
  exit /b 1
)
if /i "%~1"=="--demo" goto start
if not exist backend\.env (
  copy backend\.env.example backend\.env >nul
  echo Fill DB_USER, DB_PASSWORD and GROQ_API_KEY. Save in Notepad, then return here.
  start "" notepad.exe backend\.env
  pause
)
:start
cd backend
if exist node_modules\.ready goto serve
call npm ci --no-audit --no-fund
if errorlevel 1 goto fail
echo installed>node_modules\.ready
:serve
echo Wait for the Open message, then visit http://127.0.0.1:5050
node server.js %1
:fail
pause
