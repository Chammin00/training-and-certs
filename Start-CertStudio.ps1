<#
.SYNOPSIS
    Starts the Antigravity 3D Certification & Training Studio.
.DESCRIPTION
    Launches the local Python REST & Studio server on port 8890 and opens
    the 3D Certification & Training Studio in the default web browser.
.EXAMPLE
    .\Start-CertStudio.ps1
#>
[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter()]
    [int]$Port = 8890
)

$ErrorActionPreference = 'Stop'

# Anchor execution directory
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $ScriptDir) {
    $ScriptDir = $PSScriptRoot
}
Set-Location -Path $ScriptDir

Write-Host "==========================================================================" -ForegroundColor Cyan
Write-Host "    ANTIGRAVITY 3D CERTIFICATION & TRAINING STUDIO // LAB COMMAND DECK    " -ForegroundColor Yellow
Write-Host "==========================================================================" -ForegroundColor Cyan

$RequiredFiles = @("index.html", "cert_studio_server.py", "cert_studio_scene.js", "cert_studio_engine.js", "cert_studio_labs.js")
foreach ($File in $RequiredFiles) {
    if (-not (Test-Path (Join-Path $ScriptDir $File))) {
        Write-Error "Missing required studio file: $File"
        return
    }
}

$PortInUse = $false
try {
    $Connections = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if (@($Connections).Count -gt 0) {
        $PortInUse = $true
        Write-Host "Studio server already active on port $Port." -ForegroundColor Green
    }
} catch {}

if (-not $PortInUse) {
    $ServerPath = Join-Path $ScriptDir "cert_studio_server.py"
    Write-Host "Starting Certification Studio Python server on port $Port..." -ForegroundColor Cyan
    $Proc = Start-Process -FilePath "python" -ArgumentList "`"$ServerPath`"", "--port", "$Port", "--no-browser" -PassThru -WindowStyle Hidden
    Start-Sleep -Seconds 1
    Write-Host "Studio server online (PID: $($Proc.Id))." -ForegroundColor Green
}

$StudioUrl = "http://127.0.0.1:$Port/index.html"
Write-Host "Opening 3D Certification & Training Studio at: $StudioUrl" -ForegroundColor Yellow
Start-Process $StudioUrl
