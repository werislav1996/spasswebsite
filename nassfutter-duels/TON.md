# Stimmen und Geräusche

[Vier Stimmen anhören](previews/stimmen.mp3) · [Zur Anleitung](README.md) · [Prüfstand](PLAN.md)

Im Spiel unter **Einstellungen → Stimmprobe** durch alle vier Figuren schalten. Die erste Probe gehört der Figur auf Platz 1. **Sprachkommentare** schaltet die gesprochenen Sätze ein und aus. **Figuren** regelt zusätzlich die kurzen Tonmotive und Katzenlaute. **Stumm** betrifft alle Tonspuren. Das Spiel merkt sich diese Einstellungen unter `nassfutter.duels.v1`. Bei älteren Speicherständen ist Sprache standardmässig eingeschaltet. Die vorherige Stummschaltung und die gewählten Lautstärken bleiben erhalten.

## Geräusche im Duell

[Kontakt und Auswertung](core/duel.js) verwenden die Spielzeit. Die Lautstärke jedes Kontakts ist auf den Bereich von 0 bis 1 begrenzt. Schläger, Banden, Kugeln und Stifte lösen beim Aufprall einen Ton aus. Die [Materialaufnahmen](core/foley.js) ergänzen den [Synthesizer](core/audio.js). Für sehr nahe Treffer derselben Art bleibt die zweite Synthesizerstimme hörbar, auch wenn die Aufnahme noch gesperrt ist. Der Mischer begrenzt gleichzeitig laufende Effekt-, Musik- und Motivquellen zusammen auf 34.

Beim Einwurf bestimmt die Fallhöhe die Stärke des Holzklangs. Beim Billard begleiten ein tiefes Rollgeräusch und kurze Kugelkontakte den Stoss. Münzen gleiten heller und klingen beim Anstossen metallisch. Bei Quickdraw ertönt die Glocke mittig mit fester Tonhöhe beim ersten gezeichneten LOS. Am Funkgerät ist vor der Ankunft nur der Funkspruch zu hören. Beim Koffer liegt der Schnitt auf dem Schliessen der Schere. Details und Grenzen des [Tontests](ABNAHME.md) stehen im Abnahmebericht.

## Wann gesprochen wird

- Beim Öffnen der Figurenwahl und beim Auswählen spricht die betreffende Figur. Die Spielvorschau bringt einen Spruch der startenden Figur zur gewählten Disziplin.
- Beim Ergebnis beginnt die siegreiche Figur. Bei einem Remis fängt der Startplatz an. Nach 200 Millisekunden Pause antwortet die andere Figur. Auf dem Podest lassen sich die beiden Sprüche durch Antippen einzeln wiederholen. Wer zur Bestätigung für eine neue Begegnung wechselt und zurückkehrt, sieht dieselben Texte.
- Revanche, Schliessen des Dialogs, Spielwechsel, stumme Figuren, Pause und Wechsel in den Hintergrund brechen die Ansage ab. Später eintreffende Ladevorgänge können die abgebrochene Ansage nicht erneut starten. Text und Spiel bleiben auch bei fehlenden Audiodaten nutzbar.
- Während eines Kommentars senkt der [Mischer](core/audio.js) Musik auf 28 Prozent und Effekte auf 47 Prozent ihrer eingestellten Verstärkung. Die [Sprachsteuerung](core/speech.js) spielt jeweils einen Ausschnitt ab. Sie hält höchstens drei Sprachdateien im Cache und lädt nur die benötigten Gruppen. Das Signal des jeweiligen Ausschnitts steuert kleine Kopfbewegungen. Es gibt keine phonetische Lippenanimation.

In Browsern mit MP3-Wiedergabe ohne Web Audio nutzt das Spiel einen direkten Audioplayer. Dort sind nur Sprachkommentare verfügbar. Die Musik- und Effektregler werden ausgeblendet und die Figur bewegt den Kopf unabhängig vom Sprachsignal. Fehlt auch die MP3-Unterstützung, erscheint ein Hinweis in den Einstellungen.

## Stimmen und Herkunft

Alle 224 [Texte](characters/comments.js) wurden lokal mit installierten synthetischen Windows-Stimmen eingesprochen. Die Stimmen sind keine Aufnahmen der dargestellten Personen. Während des Spiels werden weder ein Sprachdienst noch die Stimmen des Geräts benötigt. Eingegebene Namen werden nur angezeigt.

| Figur | Synthetische Stimme | Sätze | Beispiel aus der Hörprobe |
| --- | --- | ---: | --- |
| Martin | Microsoft Stefan, de-DE | 56 | Ich spiele um die letzte Gurke. |
| Diana | Microsoft Katja, de-DE | 56 | Bereit, wenn du es bist. |
| Lara | Microsoft Hedda, de-DE | 56 | Ein kurzer Blick genügt. |
| General Ted | Microsoft Karsten, de-CH | 56 | Die Sitzung ist eröffnet. |

Die zwölf [MP3-Dateien](assets/stimmen/) enthalten je Figur fünf Sprüche zur Wahl, 26 zu den Spielen und 25 zum Ergebnis. Die [Schnittmarken](characters/cues.js) sind über Figur und exakten Text zugeordnet. Die separate Hörprobe enthält den ersten Auswahlspruch jeder Figur.

Die 18 [Geräuschaufnahmen](assets/ton/) sind lokale Ausschnitte aus dem vorhandenen Studioarchiv [clips.js](../assets/audio/clips.js). Die [Quellenliste](../assets/audio/CREDITS.txt) führt sie unter CC0 1.0. [foley.js](core/foley.js) lädt die zur Szene gehörenden Geräusche und variiert Tonhöhe, Stärke und Position. Die synthetischen Klänge der Spiele ergänzen die Aufnahmen.

| Quelle | Ausschnitte | Verwendung |
| --- | --- | --- |
| Kerzoven | mew, mrr, purr | Teds Auswahl und Ergebnis |
| mikeask | step0, step1 | Schritte beim Tauziehen und Schuss im Fussball |
| syncopika | bird | Vogelrufe beim Bogenschiessen |
| laleksic | water, paper, switch, relay, creak, bell | Wasserkontakt, Papier, Schalter, Seil, Sehne, Duellglocke |
| rubberduck | wood, wood2, crack, clink, slide, clunk | Banden, Taschen, Münzen, Abschüsse und Holzbretter |

## Sprachdateien neu erzeugen

Nur für die Produktion werden Windows mit den vier Stimmen, Windows PowerShell, Node und Python mit NumPy und lameenc benötigt. Im Ordner `nassfutter-duels` in einer Umgebung mit erlaubter Skriptausführung arbeiten. Das WAV-Verzeichnis ist temporär. Im Spielordner bleiben MP3-Dateien und Schnittmarken.

```powershell
$work = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
$scriptFile = Join-Path $work.FullName 'skript.json'
node --input-type=module -e "import {lines} from './characters/comments.js'; import fs from 'node:fs'; fs.writeFileSync(process.argv[1],JSON.stringify(lines))" $scriptFile
.\tools\stimmen.ps1 -ScriptFile $scriptFile -OutDir $work.FullName
python -B tools/mischen.py $work.FullName $scriptFile
python -B tests/stimmen.py
```

[stimmen.ps1](tools/stimmen.ps1) wählt Tempo und Tonhöhe nach Figur und Anlass. [mischen.py](tools/mischen.py) kürzt Stille, gleicht Lautstärken an und speichert Mono-MP3 mit 16 kHz und 56 kbit/s. Nach Textänderungen die Audiodateien und Schnittmarken gemeinsam erneuern. Die [Browserprüfung](tests/stimmen.py) kontrolliert Textzuordnung, Pegel und Schnittgrenzen. Aussprache, Verständlichkeit bei Hintergrundlärm und Klang über Telefonlautsprecher erfordern zusätzlich einen Hörtest.
