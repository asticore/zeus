# Zeus SessionStart hook for Windows without Git Bash (PowerShell 5.1 or 7+).
# Same output as session-start.sh: core rules, the check-in and next-task rules, bolt voice rules for the chosen level, the plugin root,
# then the project's memory index.
# Never fails the session: any error is swallowed and the script exits 0.

$ErrorActionPreference = 'SilentlyContinue'

$root = $env:CLAUDE_PLUGIN_ROOT
if (-not $root) { $root = Split-Path -Parent $PSScriptRoot }

$core = Join-Path $root 'core/ZEUS.md'
if (Test-Path $core) { (Get-Content -Raw $core).TrimEnd() | Write-Output }

# Get-Setting <env value> <file name>: the env value, then .zeus/<name> (project), then ~/.zeus/<name> (user).
$zeusHome = $env:ZEUS_HOME
if (-not $zeusHome) { $zeusHome = Join-Path $HOME '.zeus' }
function Get-Setting($val, $name) {
  foreach ($f in @(".zeus/$name", (Join-Path $zeusHome $name))) {
    if (-not $val -and (Test-Path $f)) { $val = "$(Get-Content -Raw $f)".Trim() }
  }
  $val
}

# Check-in mode: ask (default) | on | off. Prints the one line for the mode, nothing when off.
$mode = Get-Setting $env:ZEUS_CHECKIN 'checkin'
if (@('ask', 'on', 'off') -notcontains $mode) { $mode = 'ask' }
$checkin = Join-Path $root 'core/CHECKIN.md'
if (Test-Path $checkin) {
  foreach ($line in Get-Content $checkin) {
    if ($line -match "^${mode}: (.*)$") { Write-Output "7. $($Matches[1])" }
  }
}

# Next-task suggestions: on (default) | off.
$next = Join-Path $root 'core/NEXT.md'
if ((Get-Setting $env:ZEUS_NEXT 'next') -ne 'off' -and (Test-Path $next)) {
  foreach ($line in Get-Content $next) {
    if ($line -match '^on: (.*)$') { Write-Output "8. $($Matches[1])" }
  }
}

# Voice level, default full.
$level = Get-Setting $env:ZEUS_BOLT 'bolt'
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
Write-Output "Zeus root (paths above): $root"

$mem = '.zeus/memory/MEMORY.md'
# Memory index, without its title, blank lines and files that are still the empty template. Capped at 60 lines.
if (Test-Path $mem) {
  $index = Get-Content $mem -TotalCount 60 | Where-Object { $_ -notmatch '^# ' -and $_.Trim() -ne '' } | Where-Object {
    if ($_ -match '^- ([A-Za-z0-9_.-]*\.md)') {
      $have = Get-Content -Raw ".zeus/memory/$($Matches[1])"
      $blank = Get-Content -Raw (Join-Path $root "templates/project/.zeus/memory/$($Matches[1])")
      -not ($have -and $have -eq $blank)
    } else { $true }
  }
  if ($index) {
    Write-Output ''
    Write-Output 'Project memory index (.zeus/memory/):'
    $index | Write-Output
  }
}

exit 0
