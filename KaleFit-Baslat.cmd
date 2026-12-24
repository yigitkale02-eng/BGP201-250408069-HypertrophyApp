@echo off
cd /d "%~dp0"
call npx expo start --port 8082 -c
if errorlevel 1 pause
