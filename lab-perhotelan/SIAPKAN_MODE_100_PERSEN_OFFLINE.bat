@echo off
title Siapkan Paket 100%% Offline - Lab Perhotelan SKeMSA
color 0A
echo ========================================================================
echo   UNDUH ASET OFFLINE (SEKALI SAJA DI LAPTOP YANG ADA INTERNET)
echo   Setelah ini, folder lab-perhotelan bisa dicopy ke PC Lab Hotel
echo   dan dijalankan 100%% TANPA INTERNET selamanya!
echo ========================================================================
echo.

cd /d "%~dp0"
if not exist "vendor" mkdir "vendor"

echo [1/4] Mengunduh Tailwind CSS (tampilan)...
powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://cdn.tailwindcss.com' -OutFile 'vendor\tailwind.js' -UseBasicParsing"

echo [2/4] Mengunduh Lucide Icons...
powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://unpkg.com/lucide@latest/dist/umd/lucide.min.js' -OutFile 'vendor\lucide.min.js' -UseBasicParsing"

echo [3/4] Mengunduh QR Code Generator (Kartu Dummy)...
powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js' -OutFile 'vendor\qrcode.min.js' -UseBasicParsing"

echo [4/4] Mengunduh Scanner Kamera QR (html5-qrcode)...
powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://unpkg.com/html5-qrcode/html5-qrcode.min.js' -OutFile 'vendor\html5-qrcode.min.js' -UseBasicParsing"

echo.
echo ========================================================================
echo   SELESAI! Cek isi folder vendor di bawah ini:
dir /b vendor
echo.
echo   Sekarang Anda bisa copy seluruh folder "lab-perhotelan" ke PC Lab Hotel,
echo   lalu jalankan JALANKAN_LAB_PERHOTELAN_OFFLINE.bat (100%% Offline)!
echo ========================================================================
pause
