@echo off
title Launch Antigravity 3D Certification & Training Studio
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-CertStudio.ps1"
pause
