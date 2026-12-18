# Lokale Produktion. Siehe TON.md. Nur die fest geschriebenen Kommentare verwenden.
param([Parameter(Mandatory=$true)][string]$ScriptFile,[Parameter(Mandatory=$true)][string]$OutDir)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$Synth = [Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$ResultType = [Windows.Media.SpeechSynthesis.SpeechSynthesisStream,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$Await = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetParameters().Count -eq 1 -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1'
} | Select-Object -First 1
$Await = $Await.MakeGenericMethod($ResultType)
$Lines = Get-Content -Encoding UTF8 -LiteralPath $ScriptFile -Raw | ConvertFrom-Json
$Voices = @('Stefan','Katja','Hedda','Karsten')
$Rates = @(4,8,1,3)
$Pitches = @(1,4,-2,-7)
$Talker = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
try {
    for ($i=0; $i -lt 4; ++$i) {
        $Talker.Voice = $Synth::AllVoices | Where-Object DisplayName -eq "Microsoft $($Voices[$i])"
        $Lang = $Talker.Voice.Language
        for ($kind=0; $kind -lt 5; ++$kind) {
            $k=0
            foreach ($Text in $Lines[$i][$kind]) {
                $Path = Join-Path $OutDir "$i-$kind-$k.wav"
                $k++
                $Rate = $Rates[$i] + @(4,-2,1,4,0)[$kind]
                $Pitch = $Pitches[$i] + @(4,-3,1,3,0)[$kind]
                if ($Text.EndsWith('!')) { $Pitch+=2 }
                $Spoken = $Text.Replace('Patty','P'+[char]228+'tti').Replace('Puck','Pack').Replace('High Miau','Hai Miau')
                $Body = [Security.SecurityElement]::Escape($Spoken)
                $Markup = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{0}"><prosody rate="{1:+0;-0;0}%" pitch="{2:+0;-0;0}%">{3}</prosody></speak>' -f $Lang,$Rate,$Pitch,$Body
                $Op = $Talker.SynthesizeSsmlToStreamAsync($Markup)
                $Stream = $Await.Invoke($null, @($Op)).GetAwaiter().GetResult()
                $InputStream = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($Stream)
                $OutputStream = [IO.File]::Create($Path)
                try { $InputStream.CopyTo($OutputStream) }
                finally { $OutputStream.Dispose(); $InputStream.Dispose(); $Stream.Dispose() }
            }
        }
        Write-Output "$($Voices[$i]) fertig"
    }
} finally { $Talker.Dispose() }
