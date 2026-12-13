param([string]$List='voice.json')
$ErrorActionPreference='Stop'
$voices=New-Object -ComObject SAPI.SpObjectTokenCategory
$voices.SetId('HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Speech_OneCore\Voices',$false)
$tokens=@{}
$voices.EnumerateTokens() | ForEach-Object { $tokens[$_.GetDescription().Split(' ')[1]]=$_ }
$lines=Get-Content -LiteralPath (Join-Path $PSScriptRoot $List) -Raw -Encoding UTF8 | ConvertFrom-Json
$voiceDir = Join-Path $PSScriptRoot '..\work\voice'
New-Item -Path $voiceDir -ItemType Directory -Force | Out-Null
foreach ($pair in $lines.PSObject.Properties) {
  $s=New-Object -ComObject SAPI.SpVoice
  $s.Voice=$tokens[$pair.Value[0]]
  $s.Rate=$pair.Value[1]
  $stream=New-Object -ComObject SAPI.SpFileStream
  $stream.Open((Join-Path $voiceDir ($pair.Name+'.wav')),3,$false)
  $s.AudioOutputStream=$stream
  $s.Speak($pair.Value[2]) | Out-Null
  $stream.Close()
}

