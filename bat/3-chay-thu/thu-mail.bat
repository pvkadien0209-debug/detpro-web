@echo off
chcp 65001 >nul
REM 08/12 anh: "gui thu 1 mail tu det" - gui 1 mail thu bang cau hinh mail cua DetPro (.env.local), ve chinh hop thu GMAIL_USER
title GUI THU MAIL DETPRO
cd /d "%~dp0..\.."
if not exist "node_modules\nodemailer" (
  echo [1/2] May chua cai goi nodemailer - dang cai theo package.json ^(1 lan, khoang 1 phut^) ...
  call npm install --no-audit --no-fund
  if not exist "node_modules\nodemailer" ( echo LOI: cai goi nodemailer khong duoc. Nhan Claude kem anh chup cua so nay. & pause & exit /b 2 )
)
echo [2/2] Gui mail thu ...
node scripts\thu-mail.mjs %*
if errorlevel 1 ( echo LOI - xem dong phia tren. Nhan Claude kem anh chup cua so nay. ) else ( echo XONG. Mo hop thu de xem mail thu. )
pause
