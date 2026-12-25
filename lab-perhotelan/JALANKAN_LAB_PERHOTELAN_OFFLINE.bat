@echo off
title SKeMSA Lab Perhotelan - Server Lokal Offline (Port 8090)
color 0B
echo ========================================================================
echo   SKeMSA HOTEL PMS SIMULATOR - MODE 1 PC LAB OFFLINE (TANPA INTERNET)
echo   SMK Muhammadiyah Denpasar - Prodi Perhotelan
echo ========================================================================
echo.
echo [INFO] Menjalankan server lokal di http://localhost:8090/ ...
echo [INFO] Jangan tutup jendela ini selama siswa sedang praktik.
echo [INFO] Mode localhost memastikan Kamera Webcam QR & Suara TTS berjalan lancar.
echo.

cd /d "%~dp0"

start "" "http://localhost:8090/index.html"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$root = (Get-Location).Path; " ^
  "$listener = New-Object System.Net.HttpListener; " ^
  "$listener.Prefixes.Add('http://localhost:8090/'); " ^
  "try { $listener.Start(); } catch { Write-Host '[ERROR] Port 8090 sedang dipakai. Tutup jendela server sebelumnya.' -ForegroundColor Red; Read-Host 'Tekan Enter untuk keluar'; exit 1 } " ^
  "Write-Host '[SIAP] Aplikasi Lab Perhotelan aktif di http://localhost:8090/index.html' -ForegroundColor Green; " ^
  "$mime = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css'; '.js'='application/javascript'; '.json'='application/json'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.ico'='image/x-icon'; '.pdf'='application/pdf' }; " ^
  "while ($listener.IsListening) { " ^
  "  $ctx = $listener.GetContext(); " ^
  "  $reqPath = $ctx.Request.Url.LocalPath.TrimStart('/'); " ^
  "  if ([string]::IsNullOrWhiteSpace($reqPath)) { $reqPath = 'index.html' } " ^
  "  $filePath = Join-Path $root ($reqPath -replace '/', '\'); " ^
  "  if (Test-Path $filePath -PathType Leaf) { " ^
  "    $ext = [System.IO.Path]::GetExtension($filePath).ToLower(); " ^
  "    $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }; " ^
  "    $bytes = [System.IO.File]::ReadAllBytes($filePath); " ^
  "    $ctx.Response.ContentLength64 = $bytes.Length; " ^
  "    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length); " ^
  "  } else { " ^
  "    $ctx.Response.StatusCode = 404; " ^
  "    $msg = [System.Text.Encoding]::UTF8.GetBytes('404 - File tidak ditemukan'); " ^
  "    $ctx.Response.OutputStream.Write($msg, 0, $msg.Length); " ^
  "  } " ^
  "  $ctx.Response.OutputStream.Close(); " ^
  "}"
