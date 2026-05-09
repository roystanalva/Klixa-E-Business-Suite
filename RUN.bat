@echo off
title Klixa E-Business Suite
cd /d "%~dp0backend"
echo ============================================
echo   Klixa E-Business Suite
echo ============================================
echo.
echo Starting server on http://localhost:3001
echo.
node server.js
echo.
echo Server stopped.
pause