@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Starting Amino Snap at http://127.0.0.1:4173
echo Keep this window open while studying. Press Ctrl+C to stop the server.
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Milliseconds 1200; Start-Process 'http://127.0.0.1:4173'"
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 4173 --bind 127.0.0.1
) else (
  py -3 -m http.server 4173 --bind 127.0.0.1
)
if errorlevel 1 pause
