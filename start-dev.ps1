# Kill any existing processes on ports 5000 and 5173
Write-Host "Checking for existing processes on ports 5000 and 5173..." -ForegroundColor Yellow

$ports = @(5000, 5173)
foreach ($port in $ports) {
    $connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connections) {
        foreach ($conn in $connections) {
            $process = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
            if ($process) {
                Write-Host "Killing process '$($process.ProcessName)' (PID: $($process.Id)) on port $port" -ForegroundColor Red
                Stop-Process -Id $process.Id -Force
            }
        }
    }
}

Write-Host "Starting development servers..." -ForegroundColor Green

# Start backend in new terminal window
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; dotnet run"

# Wait a moment for backend to start
Start-Sleep -Seconds 2

# Start frontend in new terminal window
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev"

Write-Host "`nDevelopment servers started in separate windows!" -ForegroundColor Green
Write-Host "Close the terminal windows to stop the servers." -ForegroundColor Yellow
