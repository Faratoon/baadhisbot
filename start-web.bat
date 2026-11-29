@echo off
cd /d "%~dp0"
set PORT=3000
echo Baadhis Buug - http://localhost:3000
echo Admin       - http://localhost:3000/admin
node server.js
pause
