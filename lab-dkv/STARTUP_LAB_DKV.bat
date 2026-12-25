@echo off
chcp 65001 >nul
title SKeMSA Lab DKV — Auto-Start PC Lab

:: 1. Pastikan folder baku penyimpanan karya DKV selalu siap di Drive D (atau C jika D tidak ada)
if exist "D:\" (
    set "BASE_DKV=D:\KARYA_DKV\2026_2027"
) else (
    set "BASE_DKV=C:\KARYA_DKV\2026_2027"
)

for %%K in (XA XB XIA XIB XIIA XIIB) do (
    if not exist "%BASE_DKV%\%%K" mkdir "%BASE_DKV%\%%K" >nul 2>&1
)

:: 2. Buka halaman antarmuka Lab DKV (Online Netlify; otomatis buka lokal jika offline)
ping -n 1 -w 1000 skemsa-denpasar.netlify.app >nul 2>&1
if %errorlevel%==0 (
    start "" "https://skemsa-denpasar.netlify.app/lab-dkv/index.html"
) else (
    if exist "D:\SKeMSA-App\lab-dkv\index.html" (
        start "" "D:\SKeMSA-App\lab-dkv\index.html"
    ) else (
        start "" "%~dp0index.html"
    )
)

:: 3. Buka juga Windows Explorer ke folder penyimpanan baku agar siswa langsung melihat tempat menyimpan file
start "" "%BASE_DKV%"
exit
