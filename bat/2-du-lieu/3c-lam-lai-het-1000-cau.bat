@echo off
chcp 65001 >nul
title DetPro - Lam lai HET 1000 audio (bo 1000 cau, VieNeu)
cd /d "%~dp0..\.."
echo [#1241] LAM LAI HET 1000 tep mp3 tieng Viet (ghi de tep cu). Mat 30-90 phut.
echo   Chi dung khi muon doi giong / toc do cho ca bo. Thieu vai cau thi bam 3-tao-audio-1000-cau.bat la du.
echo.
choice /c YN /m "Lam lai het 1000 cau"
if errorlevel 2 exit /b 0
call "%~dp03-tao-audio-1000-cau.bat" --lam-lai
