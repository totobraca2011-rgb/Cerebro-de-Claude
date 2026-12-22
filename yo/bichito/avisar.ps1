# Lo llama Claude Code. Al empezar un pedido deja un papelito para el bichito; al terminar lo borra.
# El papelito guarda solo donde esta el archivo del chat, nunca lo que se dijo.
$ErrorActionPreference = 'SilentlyContinue'
$in = (New-Object IO.StreamReader([Console]::OpenStandardInput(), [Text.Encoding]::UTF8)).ReadToEnd() | ConvertFrom-Json
if (-not $in.session_id -or $in.session_id -notmatch '^[\w-]+$' -or $in.cwd -like '*.claude-mem*') { exit 0 }
$dir = Join-Path $env:USERPROFILE '.claude\bichito'
$note = Join-Path $dir ($in.session_id + '.txt')
if ($in.hook_event_name -eq 'UserPromptSubmit') {
  [void][IO.Directory]::CreateDirectory($dir)
  [IO.File]::WriteAllText($note, [string]$in.transcript_path)
} elseif ([IO.File]::Exists($note)) { [IO.File]::Delete($note) }
exit 0
