$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$mimeTypes = @{
    '.html' = 'text/html; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.mjs'  = 'application/javascript; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.svg'  = 'image/svg+xml'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.ico'  = 'image/x-icon'
    '.woff2'= 'font/woff2'
}

# Cari port kosong 8080-8099 menggunakan HttpListener (aman dari deadlock koneksi Chrome/Edge)
$port = 8080
$listener = $null
while ($port -le 8099) {
    $tryListener = New-Object System.Net.HttpListener
    $tryListener.Prefixes.Add("http://localhost:$port/")
    try {
        $tryListener.Start()
        $listener = $tryListener
        break
    } catch {
        try { $tryListener.Close() } catch {}
        $port++
    }
}

if (-not $listener) {
    throw "Tidak ada port kosong antara 8080-8099. Tutup jendela server sebelumnya lalu coba lagi."
}

$url = "http://localhost:$port/"
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Aplikasi Guru Ajar SMK Muhammadiyah berjalan di: $url" -ForegroundColor Green
Write-Host " Biarkan jendela ini terbuka selama aplikasi digunakan." -ForegroundColor Gray
Write-Host " Tekan Ctrl+C untuk menghentikan server." -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

Start-Process $url

try {
    while ($listener.IsListening) {
        $asyncResult = $listener.BeginGetContext($null, $null)
        while (-not $asyncResult.AsyncWaitHandle.WaitOne(250)) {
            # Menjaga Ctrl+C tetap responsif di PowerShell
        }
        $context = $listener.EndGetContext($asyncResult)
        $request = $context.Request
        $response = $context.Response

        try {
            $rawPath = [System.Uri]::UnescapeDataString($request.Url.AbsolutePath)
            $relPath = $rawPath.TrimStart('/')
            if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = 'index.html' }

            $filePath = [System.IO.Path]::GetFullPath((Join-Path $root ($relPath -replace '/', '\')))
            $rootFull = [System.IO.Path]::GetFullPath($root)

            if ($filePath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path $filePath) -and -not (Get-Item $filePath).PSIsContainer) {
                $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
                $response.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
                $response.Headers.Add('Cache-Control', 'no-store, no-cache, must-revalidate')
                $body = [System.IO.File]::ReadAllBytes($filePath)
                $response.ContentLength64 = $body.Length
                $response.StatusCode = 200
                $response.OutputStream.Write($body, 0, $body.Length)
            } else {
                $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $relPath")
                $response.StatusCode = 404
                $response.ContentType = 'text/plain; charset=utf-8'
                $response.ContentLength64 = $notFound.Length
                $response.OutputStream.Write($notFound, 0, $notFound.Length)
            }
        } catch {
            try {
                $response.StatusCode = 500
            } catch {}
        } finally {
            try { $response.OutputStream.Close() } catch {}
        }
    }
} finally {
    if ($listener) {
        $listener.Stop()
        $listener.Close()
    }
}
