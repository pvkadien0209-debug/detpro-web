@echo off
chcp 65001 >nul
title DetPro - Nghe thu 5 cau dau (bo 1000 cau, VieNeu)
cd /d "%~dp0..\.."
echo [#1241] Tao LAI 5 cau dau bang VieNeu, toc do 1.0, roi mo thu muc + phat cau 1.
echo   (5 cau thu khong danh dau xong: lan chay du 1000 cau se lam lai theo toc do cua lan do.)
echo.
set KHONG_DUNG=1
call "%~dp03-tao-audio-1000-cau.bat" --thu
set KHONG_DUNG=
echo.
if exist "public\audio\C1000\C1000_01-1-01.mp3" (
  echo Mo thu muc public\audio\C1000 va phat cau 1...
  start "" explorer "%CD%\public\audio\C1000"
  start "" "%CD%\public\audio\C1000\C1000_01-1-01.mp3"
  echo Nghe on thi bam 3-tao-audio-1000-cau.bat ^(du 1000 cau^)
) else (
  echo Chua tao duoc cau nao. Xem scripts\tao-audio-c1000.log, chup cua so gui Claude.
)
pause
