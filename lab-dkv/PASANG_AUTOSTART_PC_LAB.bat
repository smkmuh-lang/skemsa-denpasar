@echo off
chcp 65001 >nul
title Pasang Auto-Start Lab DKV di PC Lab

set "SRC=%~dp0STARTUP_LAB_DKV.bat"
set "STARTUP_DIR=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"

echo ============================================================================
echo   PEMASANGAN AUTO-START LAB DKV (SMK MUHAMMADIYAH DENPASAR)
echo ============================================================================
echo.
if not exist "%SRC%" (
    echo [ERROR] File STARTUP_LAB_DKV.bat tidak ditemukan di folder yang sama!
    pause
    exit /b 1
)

copy /Y "%SRC%" "%STARTUP_DIR%\STARTUP_LAB_DKV.bat" >nul
echo [SUKSES] STARTUP_LAB_DKV.bat telah dipasang ke Windows Startup!
echo.
echo Setiap kali PC Lab ini dinyalakan, komputer akan otomatis:
echo   1. Menyiapkan folder baku D:\KARYA_DKV\2026_2027\XA..XIIB
echo   2. Membuka antarmuka web Lab DKV (Asset Vault ^& Pengumpulan Karya)
echo   3. Membuka folder penyimpanan agar siswa tidak menyimpan file sembarangan.
echo.
pause
