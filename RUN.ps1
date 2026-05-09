$host.ui.RawUI.WindowTitle = "Klixa E-Business Suite"
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Klixa E-Business Suite" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Starting server on http://localhost:3001" -ForegroundColor Green
Write-Host ""

Set-Location -LiteralPath "$PSScriptRoot\backend"
node server.js

Write-Host ""
Write-Host "Server stopped." -ForegroundColor Yellow
Read-Host "Press Enter to exit"