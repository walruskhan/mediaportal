# Build the React frontend

Write-Host "Building React frontend..." -ForegroundColor Green
Set-Location frontend
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nFrontend built successfully!" -ForegroundColor Green
    Write-Host "Output directory: backend\wwwroot" -ForegroundColor Cyan
} else {
    Write-Host "`nFrontend build failed!" -ForegroundColor Red
    exit 1
}
