@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Quang Phuc Team - Dev server

where pnpm >nul 2>nul
if errorlevel 1 (
  echo [LOI] Chua cai pnpm. Chay lenh: npm i -g pnpm
  pause
  exit /b 1
)

if not exist ".env" (
  echo [LOI] Thieu file .env. Copy .env.example thanh .env roi dien day du gia tri.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Dang cai dat thu vien...
  call pnpm install
  if errorlevel 1 goto fail
)

echo [2/3] Dang cap nhat database...
call pnpm db:migrate
if errorlevel 1 goto fail

echo [3/3] Khoi dong server tai http://localhost:3000
start "" cmd /c "timeout /t 8 >nul & start http://localhost:3000"
call pnpm dev
goto end

:fail
echo [LOI] Co buoc bi loi, xem thong bao phia tren.
pause
exit /b 1

:end
pause
