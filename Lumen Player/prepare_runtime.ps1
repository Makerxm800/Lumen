# Prepares the bundled Windows mpv runtime in ./runtime.
#
# The mpv build is pinned to an exact upstream release and verified against
# its SHA-256 digest, so a Windows build can never silently ship with a
# different (or missing) playback engine. Any failure stops the build loudly.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

# Pinned: shinchiro/mpv-winbuild-cmake release 20261210, baseline x86_64 build.
$MpvReleaseTag = '20261210'
$MpvAssetName = 'mpv-x86_64-20261210-git-afd386480c.7z'
$MpvAssetSha256 = 'f91b579ecbbf620c7dcd4de100e5a79589fb5ea224e9d2e95c78c792d5eea63a'
$MpvAssetUrl = "https://github.com/shinchiro/mpv-winbuild-cmake/releases/download/$MpvReleaseTag/$MpvAssetName"

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$runtime = Join-Path $here 'runtime'
$tempRoot = $env:TEMP
if (-not $tempRoot) { $tempRoot = [System.IO.Path]::GetTempPath() }
$temp = Join-Path $tempRoot ("lumen-mpv-" + [guid]::NewGuid().ToString('N'))
$extract = Join-Path $temp 'extract'
New-Item -ItemType Directory -Path $extract -Force | Out-Null

try {
    $sevenZipPath = $null
    $sevenZip = Get-Command '7z.exe' -ErrorAction SilentlyContinue
    if ($sevenZip) { $sevenZipPath = $sevenZip.Source }
    if (-not $sevenZipPath) {
        # Guard each root first: Join-Path with a null/empty root throws
        # under $ErrorActionPreference='Stop' before any Test-Path runs.
        foreach ($root in @($env:ProgramFiles, ${env:ProgramFiles(x86)})) {
            if (-not $root) { continue }
            $candidate = Join-Path $root '7-Zip\7z.exe'
            if (Test-Path -LiteralPath $candidate) { $sevenZipPath = $candidate; break }
        }
    }
    if (-not $sevenZipPath) {
        throw '7-Zip is required to extract the portable mpv archive. Install 7-Zip, then run this script again.'
    }

    $archive = Join-Path $temp $MpvAssetName
    Write-Host "Downloading pinned mpv runtime $MpvAssetName..."
    $downloaded = $false
    foreach ($attempt in 1..3) {
        try {
            # A partial file from a failed attempt must not poison the retry;
            # cleanup is best-effort and never fatal if it is already gone.
            Remove-Item -LiteralPath $archive -Force -ErrorAction SilentlyContinue
            Invoke-WebRequest -Uri $MpvAssetUrl -OutFile $archive -UseBasicParsing
            $downloaded = $true
            break
        } catch {
            Write-Host "Download attempt $attempt failed: $($_.Exception.Message)"
            if ($attempt -eq 3) { throw }
            Start-Sleep -Seconds (5 * $attempt)
        }
    }
    if (-not $downloaded -or -not (Test-Path -LiteralPath $archive) -or (Get-Item -LiteralPath $archive).Length -eq 0) { throw 'mpv runtime download did not produce a file.' }

    $actualSha256 = (Get-FileHash -Path $archive -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actualSha256 -ne $MpvAssetSha256) {
        throw "mpv runtime checksum mismatch. Expected $MpvAssetSha256, got $actualSha256. Refusing to bundle an unverified runtime."
    }
    Write-Host 'mpv runtime checksum verified.'

    & $sevenZipPath x $archive "-o$extract" -y | Out-Host
    if ($LASTEXITCODE -ne 0) { throw '7-Zip could not extract the mpv runtime archive.' }

    $mpv = Get-ChildItem -Path $extract -Filter 'mpv.exe' -File -Recurse | Select-Object -First 1
    if (-not $mpv) { throw 'The extracted archive did not contain mpv.exe.' }
    $stage = Join-Path $temp 'runtime'
    New-Item -ItemType Directory -Path $stage | Out-Null
    Copy-Item -Path (Join-Path $mpv.Directory.FullName '*') -Destination $stage -Recurse -Force -ErrorAction Stop
    if (-not (Test-Path (Join-Path $stage 'mpv.exe'))) { throw 'Could not stage mpv.exe and its adjacent runtime files.' }

    # Prove the staged binary actually runs before it can be packaged.
    $versionOutput = & (Join-Path $stage 'mpv.exe') --version 2>&1 | Select-Object -First 1
    if ($LASTEXITCODE -ne 0 -or -not $versionOutput) { throw 'The staged mpv.exe did not run. Refusing to bundle a broken runtime.' }
    Write-Host "Staged runtime: $versionOutput"

    if (Test-Path -LiteralPath $runtime) { Remove-Item -LiteralPath $runtime -Recurse -Force -ErrorAction Stop }
    Move-Item -LiteralPath $stage -Destination $runtime -ErrorAction Stop
    # Prove the runtime that will actually be packaged (final location,
    # after the cross-volume move) is present and runs.
    $finalMpv = Join-Path $runtime 'mpv.exe'
    if (-not (Test-Path -LiteralPath $finalMpv)) { throw 'mpv.exe is missing from the prepared runtime directory.' }
    $finalVersion = & $finalMpv --version 2>&1 | Select-Object -First 1
    if ($LASTEXITCODE -ne 0 -or -not $finalVersion) { throw 'The prepared mpv.exe did not run from its final location.' }
    Write-Host "mpv runtime prepared in $runtime ($finalVersion)"
    Write-Host 'The complete archive contents (including any bundled notices/licenses) are retained.'
}
finally {
    # Cleanup must never mask the real result: a locked/already-removed
    # temp file (the archive included) is a warning, not a build failure.
    try {
        if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction Stop }
    } catch {
        Write-Host "Warning: could not remove temporary directory $temp ($($_.Exception.Message))"
    }
}
