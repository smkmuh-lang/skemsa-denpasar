$ProgressPreference = 'SilentlyContinue'
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "        BACKUP OTOMATIS SISTEM SERAGAM & SUMBER BERKAS          " -ForegroundColor Cyan
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""

$srcDir = $PSScriptRoot
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = Join-Path (Split-Path $srcDir -Parent) "BACKUP_ARSIP_SERAGAM"

if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir | Out-Null
}

$zipFile = Join-Path $backupDir "Backup_Sistem_Seragam_$timestamp.zip"

Write-Host "Sedang mengompresi seluruh file kode dan panduan ke arsip ZIP..." -ForegroundColor Yellow
Get-ChildItem -Path $srcDir -Exclude "*.zip" | Compress-Archive -DestinationPath $zipFile -Force

if (Test-Path $zipFile) {
    $sizeKb = [math]::Round((Get-Item $zipFile).Length / 1KB, 1)
    Write-Host "[SUKSES] Arsip kode & berkas berhasil dibuat!" -ForegroundColor Green
    Write-Host " Lokasi File : $zipFile" -ForegroundColor White
    Write-Host " Ukuran File : $sizeKb KB" -ForegroundColor Gray
} else {
    Write-Host "[GAGAL] Gagal membuat file zip!" -ForegroundColor Red
}

Write-Host ""
Write-Host "=================================================================" -ForegroundColor DarkCyan
Write-Host "[PENTING] MENGENAI DATA TRANSAKSI SISWA & STOK GUDANG:" -ForegroundColor Yellow
Write-Host "=================================================================" -ForegroundColor DarkCyan
Write-Host "File ZIP di atas mencadangkan SELURUH FILE KODE PROGRAM & PANDUAN."
Write-Host "Namun, data siswa yang sudah mengambil seragam, ukuran seragam,"
Write-Host "serta riwayat nota transaksi tersimpan di memori browser (localStorage)."
Write-Host ""
Write-Host "AGAR DATA TRANSAKSI SISWA TIDAK HILANG:" -ForegroundColor Green
Write-Host "1. Buka aplikasi seragam di browser (index.html)."
Write-Host "2. Klik tombol 'Backup' di pojok kanan atas (atau tab Pengaturan)."
Write-Host "3. Browser akan mengunduh file JSON bertanggal (misal BACKUP_...json)."
Write-Host "4. Simpan file .json tersebut di folder BACKUP_ARSIP_SERAGAM ini."
Write-Host "=================================================================" -ForegroundColor DarkCyan
Write-Host ""

if ($args[0] -ne '--no-pause') {
    Read-Host "Tekan tombol Enter untuk keluar..."
}
