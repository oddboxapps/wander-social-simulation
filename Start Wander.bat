@echo off
rem Double-click to play Wander. The work is done by wander-launcher.ps1 in this folder.
title Start Wander
setlocal DisableDelayedExpansion
if not exist "%~dp0wander-launcher.ps1" goto missing
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0wander-launcher.ps1" -Action Start %*
exit /b %errorlevel%
:missing
echo.
echo   The file wander-launcher.ps1 is missing. It must be in the same folder as this file:
echo   "%~dp0"
echo.
pause
exit /b 1
