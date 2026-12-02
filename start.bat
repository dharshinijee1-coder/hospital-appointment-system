@echo off
title SMARTCARE Hospital Management System
echo Starting SMARTCARE Backend and Frontend...

start "SMARTCARE Backend" cmd /k "cd /d "%~dp0backend" && npm.cmd run dev"
start "SMARTCARE Frontend" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"

echo.
echo SMARTCARE is starting:
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:5173
echo.
pause
