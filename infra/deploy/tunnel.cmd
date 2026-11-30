@echo off
rem Double-click to start; or run "tunnel.cmd stop|status|admin you@example.com".
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tunnel.ps1" %*
if "%~1"=="" pause
