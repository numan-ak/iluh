@echo off
cd /d "%~dp0"
start "" http://localhost:8080
where py >nul 2>nul && (py -m http.server 8080 & exit /b)
where python >nul 2>nul && (python -m http.server 8080 & exit /b)
npx --yes http-server -p 8080
pause
