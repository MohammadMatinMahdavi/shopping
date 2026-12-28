# Runs the Flask backend (port 5000) and the Nuxt 4 storefront (SSR on port 3000) in two PowerShell windows.
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Start-Process powershell -ArgumentList @(
  "-NoExit",
  "-Command",
  "Set-Location '$root\backend'; `$env:SHOP_SECRET_KEY='local-dev-secret-key-change-me-0123456789abcdef'; `$env:SHOP_ADMIN_PASSWORD='admin123'; `$env:ZARINPAL_MODE='sandbox'; `$env:ZARINPAL_MERCHANT_ID='11111111-1111-1111-1111-111111111111'; `$env:ZARINPAL_CALLBACK_URL='http://localhost:3000/payment/callback'; .\.venv\Scripts\python.exe -m flask --app app:app run --host 127.0.0.1 --port 5000"
)

Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList @(
  "-NoExit",
  "-Command",
  "Set-Location '$root\frontend'; npm run dev"
)

Write-Host "Backend:  http://127.0.0.1:5000" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000  (Nuxt 4 SSR; proxies /api, /uploads and /admin to the backend)" -ForegroundColor Green
Write-Host "Panel:    http://localhost:3000/panel  (admin / admin123)" -ForegroundColor Yellow
Write-Host "Flask-Admin: http://127.0.0.1:5000/admin/  (admin / admin123)" -ForegroundColor Yellow
Write-Host "SEO files: http://localhost:3000/robots.txt , /sitemap.xml , /feed/google-merchant.xml" -ForegroundColor DarkGray
