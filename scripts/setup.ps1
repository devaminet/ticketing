# One-time local setup for the Ticketing project on Windows.
# Run from the project root in an elevated PowerShell (needed to edit the hosts file):
#   powershell -ExecutionPolicy Bypass -File .\scripts\setup.ps1

$ErrorActionPreference = 'Stop'

function Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Ok($msg)   { Write-Host "    $msg" -ForegroundColor Green }
function Warn($msg) { Write-Host "    $msg" -ForegroundColor Yellow }

# ---------------------------------------------------------------- tools
Step 'Checking required tools'
$missing = @()
foreach ($tool in 'docker', 'kubectl', 'skaffold') {
  if (Get-Command $tool -ErrorAction SilentlyContinue) { Ok "$tool found" } else { $missing += $tool }
}
if ($missing.Count) {
  Warn "Missing: $($missing -join ', ')"
  Warn 'Install Docker Desktop (enable Kubernetes in Settings > Kubernetes) and Skaffold:'
  Warn '  winget install Docker.DockerDesktop'
  Warn '  winget install Google.ContainerTools.Skaffold'
  exit 1
}

# ---------------------------------------------------------------- cluster
Step 'Checking Kubernetes cluster'
$context = kubectl config current-context
Ok "Current context: $context"
if ($context -ne 'docker-desktop') {
  Warn "Expected 'docker-desktop'. Switch with: kubectl config use-context docker-desktop"
}
kubectl get nodes | Out-Null
Ok 'Cluster is reachable'

# ---------------------------------------------------------------- ingress-nginx
Step 'Installing ingress-nginx (skipped if already installed)'
$ns = kubectl get namespace ingress-nginx --ignore-not-found -o name
if ($ns) {
  Ok 'ingress-nginx already installed'
} else {
  kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.12.1/deploy/static/provider/cloud/deploy.yaml
  Ok 'Waiting for the controller to be ready...'
  kubectl wait --namespace ingress-nginx --for=condition=ready pod `
    --selector=app.kubernetes.io/component=controller --timeout=180s
}

# ---------------------------------------------------------------- secrets
Step 'Loading .env into Kubernetes secrets'
$envFile = Join-Path (Split-Path $PSScriptRoot -Parent) '.env'
if (-not (Test-Path $envFile)) {
  Warn ".env not found. Copy .env.example to .env and fill it in."
  exit 1
}
$cfg = @{}
foreach ($line in Get-Content $envFile) {
  if ($line -match '^\s*#' -or $line -notmatch '=') { continue }
  $key, $value = $line -split '=', 2
  $cfg[$key.Trim()] = $value.Trim().Trim('"').Trim("'")
}

$problems = @()
if (-not $cfg['JWT_KEY']) { $problems += 'JWT_KEY is empty' }
if (-not $cfg['STRIPE_KEY']) { $problems += 'STRIPE_KEY is empty (needs your sk_test_ key)' }
elseif (-not $cfg['STRIPE_KEY'].StartsWith('sk_test_')) { $problems += 'STRIPE_KEY should be a test key (sk_test_...)' }
if (-not $cfg['NEXT_PUBLIC_STRIPE_KEY']) { $problems += 'NEXT_PUBLIC_STRIPE_KEY is empty (needs your pk_test_ key)' }
elseif (-not $cfg['NEXT_PUBLIC_STRIPE_KEY'].StartsWith('pk_test_')) { $problems += 'NEXT_PUBLIC_STRIPE_KEY should be a test key (pk_test_...)' }
if ($problems.Count) {
  $problems | ForEach-Object { Warn $_ }
  Warn "Fix these in $envFile and run the script again."
  exit 1
}

# create-or-update, so re-running after editing .env applies the new values
kubectl create secret generic jwt-secret `
  --from-literal=JWT_KEY=$($cfg['JWT_KEY']) `
  --dry-run=client -o yaml | kubectl apply -f - | Out-Null
Ok 'jwt-secret applied'

kubectl create secret generic stripe-secret `
  --from-literal=STRIPE_KEY=$($cfg['STRIPE_KEY']) `
  --from-literal=STRIPE_PUBLISHABLE_KEY=$($cfg['NEXT_PUBLIC_STRIPE_KEY']) `
  --dry-run=client -o yaml | kubectl apply -f - | Out-Null
Ok 'stripe-secret applied'

# pods only read secrets at start-up; restart any that are already running
foreach ($d in 'auth-depl', 'tickets-depl', 'orders-depl', 'payments-depl', 'client-depl') {
  if (kubectl get deployment $d --ignore-not-found -o name) {
    kubectl rollout restart deployment $d | Out-Null
    Ok "restarted $d"
  }
}

# ---------------------------------------------------------------- hosts file
Step 'Mapping ticketing.dev to localhost'
$hosts = "$env:SystemRoot\System32\drivers\etc\hosts"
if (Select-String -Path $hosts -Pattern '^\s*127\.0\.0\.1\s+ticketing\.dev\b' -Quiet) {
  Ok 'hosts entry already present'
} else {
  $isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
    ).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
  if ($isAdmin) {
    Add-Content -Path $hosts -Value "`r`n127.0.0.1 ticketing.dev"
    Ok 'Added 127.0.0.1 ticketing.dev'
  } else {
    Warn "Not running as Administrator. Add this line to $hosts yourself:"
    Warn '  127.0.0.1 ticketing.dev'
  }
}

Step 'Done'
Ok 'Start everything with:  skaffold dev'
Ok 'Then open https://ticketing.dev  (on the certificate warning in Chrome, type: thisisunsafe)'
