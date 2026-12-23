# Arranca el bichito. -Probar corre las pruebas y guarda una lamina en ese PNG.
param([string]$Probar, [string]$Registro)
$ErrorActionPreference = 'Stop'
$libs = 'PresentationFramework', 'PresentationCore', 'WindowsBase', 'System.Xaml', 'System.Windows.Forms', 'System.Drawing', 'System.Core'
$files = @('mascota.cs', 'bichito.cs')
if ($Probar) { $files += 'pruebas.cs' }
Add-Type -Path ($files | ForEach-Object { Join-Path $PSScriptRoot $_ }) -ReferencedAssemblies $libs
if ($Probar) { exit [Bichito.Tests]::Run($Probar) }
[Bichito.Program]::Run($PSScriptRoot, $(if ($Registro) { $Registro } else { [NullString]::Value }))
