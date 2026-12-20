# Zeus SessionStart hook for Windows without Git Bash (PowerShell 5.1 or 7+).
# Same output as session-start.sh: core rules, the plugin root, then the project's memory index.
# Never fails the session: any error is swallowed and the script exits 0.

$ErrorActionPreference = 'SilentlyContinue'

$root = $env:CLAUDE_PLUGIN_ROOT
if (-not $root) { $root = Split-Path -Parent $PSScriptRoot }

$core = Join-Path $root 'core/ZEUS.md'
if (Test-Path $core) { (Get-Content -Raw $core).TrimEnd() | Write-Output }

# Zeus paths (models/, micro-models/, scripts/, templates/) are relative to the plugin root, not the project.
Write-Output ''
Write-Output "Zeus plugin root: $root"

$mem = '.zeus/memory/MEMORY.md'
if (Test-Path $mem) {
  Write-Output ''
  Write-Output 'Project memory index (.zeus/memory/):'
  # Cap at 60 lines: the index points to files, it never holds the facts. Drop its own title and blank lines.
  Get-Content $mem -TotalCount 60 | Where-Object { $_ -notmatch '^# ' -and $_.Trim() -ne '' } | Write-Output
}

exit 0
