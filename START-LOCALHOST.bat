@echo off
title Lulumi - localhost:5500 (keep this window open)
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
echo.
echo  Server stopped. Press any key to close.
pause >nul
