$env:PATH = "C:\Users\DEL\node-v24.14.0-win-x64\node-v24.14.0-win-x64;" + $env:PATH
Write-Host "Node version:"
node -v
Write-Host "NPM version:"
npm -v
Write-Host "Starting install..."
npm install --no-audit --no-fund
Write-Host "Checking node_modules..."
ls node_modules
Write-Host "All done!"
