@echo off
setlocal
title LoveVerse - Self-hosted game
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
echo Your PC hosts the game. Use a trusted network and keep this window open.
if exist hosting.env (
  node.exe --env-file=hosting.env server.mjs --open
) else (
  node.exe server.mjs --open
)
if errorlevel 1 goto finish
exit /b 0
:extract
echo Extract the entire ZIP first, then run the launcher in the extracted folder.
:finish
pause
exit /b 1
