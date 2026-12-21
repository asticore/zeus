# Zeus SessionStart hook for Windows without Git Bash (PowerShell 5.1 or 7+).
# Same output as session-start.sh: core rules, bolt voice rules for the chosen level, the plugin root,
# then the project's memory index.
# Never fails the session: any error is swallowed and the script exits 0.

$ErrorActionPreference = 'SilentlyContinue'

$root = $env:CLAUDE_PLUGIN_ROOT
if (-not $root) { $root = Split-Path -Parent $PSScriptRoot }

$core = Join-Path $root 'core/ZEUS.md'
if (Test-Path $core) { (Get-Content -Raw $core).TrimEnd() | Write-Output }

# Voice level: ZEUS_BOLT, then .zeus/bolt (project), then ~/.zeus/bolt (user), else full.
$level = $env:ZEUS_BOLT
$zeusHome = $env:ZEUS_HOME
if (-not $zeusHome) { $zeusHome = Join-Path $HOME '.zeus' }
foreach ($f in @('.zeus/bolt', (Join-Path $zeusHome 'bolt'))) {
  if (-not $level -and (Test-Path $f)) { $level = (Get-Content -Raw $f).Trim() }
}
if (@('lite', 'full', 'ultra', 'off') -notcontains $level) { $level = 'full' }
$bolt = Join-Path $root 'core/BOLT.md'
if ($level -ne 'off' -and (Test-Path $bolt)) {
  Write-Output ''
  # Keep shared lines and the line for this level; drop the other levels' lines.
  foreach ($line in Get-Content $bolt) {
    if ($line -match '^(lite|full|ultra): (.*)$') {
      if ($Matches[1] -eq $level) { Write-Output "- Level ${level}: $($Matches[2])" }
    } else { Write-Output $line }
  }
}

# Zeus paths (models/, micro-models/, scripts/, templates/) are relative to the plugin root, not the project.
Write-Output ''
Write-Output "Zeus root (paths above are under it): $root"

$mem = '.zeus/memory/MEMORY.md'
if (Test-Path $mem) {
  Write-Output ''
  Write-Output 'Project memory index (.zeus/memory/):'
  # Cap at 60 lines: the index points to files, it never holds the facts. Drop its own title and blank lines.
  Get-Content $mem -TotalCount 60 | Where-Object { $_ -notmatch '^# ' -and $_.Trim() -ne '' } | Write-Output
}

exit 0
