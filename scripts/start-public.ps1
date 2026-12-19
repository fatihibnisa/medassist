# MedAssist'ni shu kompyuterdan Cloudflare Quick Tunnel orqali internetga ochadi (sinov uchun).
# Ishga tushirish:  powershell -ExecutionPolicy Bypass -File scripts\start-public.ps1
# To'xtatish: Ctrl+C. Manzil har safar o'zgaradi.
param([switch]$NoAdmin)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$exe = Join-Path $HOME 'medassist-tunnel\cloudflared.exe'
if (-not (Test-Path $exe)) { throw "cloudflared topilmadi: $exe" }

# Ommaviy rejim: alohida baza (data/ git'ga kirmaydi), demo akkauntlarsiz.
$data = Join-Path $root 'data\public'
New-Item -ItemType Directory -Force $data | Out-Null
$secretFile = Join-Path $data '.jwt-secret'
if (-not (Test-Path $secretFile)) {
    $bytes = New-Object byte[] 48
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    [IO.File]::WriteAllText($secretFile, [Convert]::ToBase64String($bytes))
}

if (-not $NoAdmin) {
    $phone = Read-Host 'Admin telefoni (998XXXXXXXXX), kerak bolmasa bosh qoldiring'
    if ($phone) {
        $secure = Read-Host 'Admin paroli (kamida 8 belgi, harf va raqam)' -AsSecureString
        $env:ADMIN_PHONE = $phone
        $env:ADMIN_PASSWORD = (New-Object Net.NetworkCredential('', $secure)).Password
    }
}

$log = Join-Path $data 'tunnel.log'
Remove-Item $log -ErrorAction SilentlyContinue
$tunnel = Start-Process $exe -ArgumentList 'tunnel', '--no-autoupdate', '--url', 'http://127.0.0.1:3000' -RedirectStandardError $log -WindowStyle Hidden -PassThru
try {
    $url = $null
    for ($i = 0; $i -lt 60 -and -not $url; $i++) {
        Start-Sleep -Seconds 1
        if (Test-Path $log) { $m = Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | Select-Object -First 1; if ($m) { $url = $m.Matches[0].Value } }
    }
    if (-not $url) { throw "Tunnel manzili olinmadi. Log: $log" }

    $env:NODE_ENV = 'production'; $env:HOST = '127.0.0.1'; $env:PORT = '3000'; $env:PUBLIC_URL = $url
    $env:DATA_DIR = $data; $env:DEMO_SEED = 'false'; $env:SMS_PROVIDER = 'console'; $env:AI_ENABLED = 'false'; $env:TRUST_PROXY = 'true'
    $env:JWT_SECRET = [IO.File]::ReadAllText($secretFile)

    Write-Host ""
    Write-Host "MedAssist manzili: $url"
    Write-Host "SMS kodlari shu oynada chiqadi."
    Write-Host ""
    Set-Location $root
    node --disable-warning=ExperimentalWarning server.js
}
finally {
    Stop-Process -Id $tunnel.Id -ErrorAction SilentlyContinue
}
