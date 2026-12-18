@echo off
setlocal
title LoveVerse - Two players
pushd "%~dp0" || exit /b 1
if not exist "LoveVerse-Skyfall.html" goto extract
if not exist "server.mjs" goto extract
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js LTS from https://nodejs.org/ and reopen this launcher.
  echo You can also run this in a terminal
  echo winget install --id OpenJS.NodeJS.LTS -e
  goto finish
)
echo Use this mode only on a trusted network. Both devices must be on that network.
node.exe server.mjs --lan
if errorlevel 1 goto finish
exit /b 0
:extract
echo Extract the entire ZIP first, then run the launcher in the extracted folder.
:finish
pause
exit /b 1
