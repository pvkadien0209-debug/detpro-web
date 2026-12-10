@echo off
chcp 65001 >nul
title DetPro - Tao 1000 audio tieng Viet bang VieNeu (bo 1000 cau)
cd /d "%~dp0..\.."
echo [#1241] Tao 1000 tep mp3 TIENG VIET cho bo 1000 cau bang VieNeu (dung VieNeu da cai o phien video)
echo   - Giong Bac - Nam xen ke tung cau (nu / nam cung xen ke), khong dung giong mien Trung
echo   - Toc do 0.9 - cat lang dau cuoi - am luong chuan -16 LUFS
echo   - Luu vao: public\audio\C1000\C1000_^<bai^>-^<bang^>-^<cau^>.mp3
echo   - Cau da lam thi bo qua: dung giua chung, bam lai la lam tiep. Chay CPU co the mat 30-90 phut.
echo   - Nghe thu 5 cau: bam 3a-nghe-thu-5-cau.bat   -   Lam lai het 1000 cau: bam 3c-lam-lai-het-1000-cau.bat
echo.
set "TV=C:\Dienpham\App\DetPro-QuanTri\tts-vieneu"
if not exist "%TV%\.venv\Scripts\python.exe" (
  echo LOI: chua thay VieNeu o %TV%\.venv
  echo Bam truoc: C:\Dienpham\App\DetPro-QuanTri\bat\00-he-thong\5-giong-vieneu\1-cai-dat-vieneu.bat
  if not defined KHONG_DUNG pause
  exit /b 1
)
set PYTHONIOENCODING=utf-8
set "VIENEU_TTS=%TV%"
"%TV%\.venv\Scripts\python.exe" scripts\tao-audio-c1000-vieneu.py %*
set "MA=%errorlevel%"
echo.
echo Nhat ky: scripts\tao-audio-c1000.log  -  Giong tung cau: rieng\c1000-giong-tung-cau.csv
echo Xong thi chay thu: bat\3-chay-thu\1-chay-thu.bat -^> /ren-luyen
if not defined KHONG_DUNG pause
exit /b %MA%
