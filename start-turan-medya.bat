@echo off
title TURAN MEDYA - Platforma Serveri
cd /d "%~dp0"
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
echo ===================================================
echo   TURAN MEDYA - Full-Stack Media Platformasi
echo   http://localhost:3000  ^|  /admin
echo ===================================================
npm.cmd run dev
pause
