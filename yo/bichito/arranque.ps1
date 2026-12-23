# Hace que el bichito arranque con Windows (y espere escondido a que abras Claude). -Quitar lo deshace.
param([switch]$Quitar)
$link = Join-Path ([Environment]::GetFolderPath('Startup')) 'Bichito de Claude.lnk'
if ($Quitar) { if (Test-Path $link) { Remove-Item $link }; "Listo: ya no arranca solo."; return }
$s = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
$s.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
$s.Arguments = '"' + (Join-Path $PSScriptRoot 'Abrir bichito.vbs') + '"'
$s.WorkingDirectory = $PSScriptRoot
$s.Save()
"Listo: $link -> $($s.Arguments)"
