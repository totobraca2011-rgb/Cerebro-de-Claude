# Arranca el bichito. -Probar corre las pruebas y guarda una lamina en ese PNG.
param([string]$Probar, [string]$Registro)
$ErrorActionPreference = 'Stop'
$libs = 'PresentationFramework', 'PresentationCore', 'WindowsBase', 'System.Xaml', 'System.Windows.Forms', 'System.Drawing'
$code = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'bichito.cs'), [Text.Encoding]::UTF8)
Add-Type -TypeDefinition $code -ReferencedAssemblies $libs
if ($Probar) { exit [Bichito.Program]::Test($Probar) }
if (-not $Registro) { $Registro = $null }
[Bichito.Program]::Run($(if ($Registro) { $Registro } else { [NullString]::Value }))
