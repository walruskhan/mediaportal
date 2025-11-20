# Build the frontend and run the backend

Write-Host "Building React frontend..." -ForegroundColor Green
Set-Location frontend
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Frontend build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`nStarting ASP.NET backend..." -ForegroundColor Green
Set-Location ..\backend
dotnet run
