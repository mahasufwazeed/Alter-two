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
where cloudflared.exe >nul 2>&1
if errorlevel 1 (
  echo Online hosting needs Cloudflare's cloudflared tool on this PC only.
  echo Run the following command in a terminal and reopen this launcher
  echo winget install --id Cloudflare.cloudflared -e
  echo For two devices on one network, use Start-WiFi.cmd instead.
  goto finish
)
echo This starts a temporary public Cloudflare link to the game.
echo Anyone with the invite can join the guest seat. Send it only to your partner.
echo Close this window to stop sharing.
choice /c YN /m "Start online hosting"
if errorlevel 2 exit /b 0
node.exe server.mjs --online
if errorlevel 1 goto finish
exit /b 0
:extract
echo Extract the entire ZIP first, then run the launcher in the extracted folder.
:finish
pause
exit /b 1
