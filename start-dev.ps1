# Start backend in new terminal window
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; dotnet run"

# Wait a moment for backend to start
Start-Sleep -Seconds 2

# Start frontend in new terminal window
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev"

Write-Host "`nDevelopment servers started in separate windows!" -ForegroundColor Green
Write-Host "Close the terminal windows to stop the servers." -ForegroundColor Yellow
