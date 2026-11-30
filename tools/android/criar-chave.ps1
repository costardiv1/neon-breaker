# Cria a chave de envio (upload key) do Neon Breaker para a Play Store. Rode uma vez só:
#   powershell -ExecutionPolicy Bypass -File tools\android\criar-chave.ps1
# A chave fica fora do repositório, em %USERPROFILE%\.neon-breaker\upload.jks.
# FAÇA BACKUP desse arquivo e guarde a senha: sem eles você não consegue enviar atualizações
# (dá para pedir uma chave nova ao Google, mas demora).
$dir = Join-Path $env:USERPROFILE '.neon-breaker'
$jks = Join-Path $dir 'upload.jks'
$props = Join-Path $PSScriptRoot '..\..\android\keystore.properties'
if (Test-Path $jks) { Write-Host "Já existe uma chave em $jks. Nada foi feito."; exit 1 }
New-Item -ItemType Directory -Force $dir | Out-Null

$s = Read-Host 'Escolha uma senha para a chave (6+ caracteres)' -AsSecureString
$p = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))
if ($p.Length -lt 6) { Write-Host 'Senha curta demais.'; exit 1 }

$keytool = (Get-Command keytool -ErrorAction SilentlyContinue).Source
if (-not $keytool) { $keytool = 'C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe' }
& $keytool -genkeypair -v -keystore $jks -alias upload -keyalg RSA -keysize 2048 -validity 10000 `
  -storepass $p -keypass $p -dname 'CN=Vinicius Costardi, O=VINICODE, C=BR'
if ($LASTEXITCODE -ne 0) { Write-Host 'O keytool falhou.'; exit 1 }

# keystore.properties está no .gitignore: a senha nunca vai para o GitHub
@"
storeFile=$($jks -replace '\\', '/')
storePassword=$p
keyAlias=upload
keyPassword=$p
"@ | Set-Content -Encoding ascii $props
Write-Host ""
Write-Host "Pronto. Chave: $jks"
Write-Host "Agora faça um backup dela (pendrive, Google Drive...) e anote a senha."
