$ErrorActionPreference = "Stop"
$dest = "dist-deploy"
if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
New-Item -ItemType Directory -Force -Path $dest | Out-Null
Copy-Item -Recurse -Force ".next\standalone\*" $dest
New-Item -ItemType Directory -Force -Path "$dest\.next\static" | Out-Null
Copy-Item -Recurse -Force ".next\static\*" "$dest\.next\static"
if (Test-Path "public") { Copy-Item -Recurse -Force "public" "$dest\public" }
if (Test-Path "prisma") { Copy-Item -Recurse -Force "prisma" "$dest\prisma" }
if (Test-Path ".env.example") { Copy-Item -Force ".env.example" "$dest\.env.example" }
Write-Host "Paket deploy standalone siap di: $dest"
