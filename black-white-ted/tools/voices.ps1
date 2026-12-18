param([Parameter(Mandatory=$true)][string]$Folder,[int]$Limit=0)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesisStream,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader,Windows.Storage.Streams,ContentType=WindowsRuntime]
$method = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Get-VoiceOperationResult($Operation, [Type]$Kind) {
    $task = $method.MakeGenericMethod($Kind).Invoke($null,@($Operation))
    $task.GetAwaiter().GetResult()
}
$voices=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices
$actors = foreach($name in 'Microsoft Karsten','Microsoft Stefan') {
    $synth=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::new()
    $voice=$voices | Where-Object DisplayName -eq $name | Select-Object -First 1
    if (-not $voice) {throw "Missing installed local voice $name"}
    $synth.Voice=$voice
    $synth.Options.SpeakingRate=if($name -like '*Karsten'){1.17}else{1.04}
    $synth.Options.AudioPitch=if($name -like '*Karsten'){1.08}else{.92}
    $synth
}
$rows = Get-Content -LiteralPath (Join-Path $Folder 'lines.json') -Encoding UTF8 -Raw | ConvertFrom-Json
for($i=0;$i -lt $rows.Count;$i++){
    if($Limit -and $i -ge $Limit){break}
    $dest=Join-Path $Folder "$i.wav"
    if (Test-Path -LiteralPath $dest) {continue}
    $row=$rows[$i]
    $synth=$actors[$row.speaker]
    $stream=Get-VoiceOperationResult ($synth.SynthesizeTextToStreamAsync($row.text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
    $reader=[Windows.Storage.Streams.DataReader]::new($stream.GetInputStreamAt(0))
    $size=Get-VoiceOperationResult ($reader.LoadAsync([uint32]$stream.Size)) ([uint32])
    $bytes=[byte[]]::new($size)
    $reader.ReadBytes($bytes)
    [System.IO.File]::WriteAllBytes($dest,$bytes)
    $reader.Dispose()
    $stream.Dispose()
    if($i%100 -eq 0){Write-Output "$i / $($rows.Count)"}
}
foreach($synth in $actors){$synth.Dispose()}
