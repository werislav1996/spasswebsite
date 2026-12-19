# FEHLDRUCK · Prüfung vom 19. Dezember 2026

Geprüft wurde der lokale Arbeitsstand in `spasswebsite/fehldruck`, Karten-ID `fehldruck`. Die Tests liefen unter Windows in Chrome 159.0.8154.108 mit Playwright und Node 24.15.0. WebGL nutzte auf der AMD Radeon 740M ANGLE mit Direct3D 11. Der Zeitlupentest und die Katalogprüfung nutzten SwiftShader. Alle Mobilformate waren emuliert.

## Aufnahmen aus dem Spiel

[12,48 Sekunden mit Spielton ansehen](previews/nachtschicht.webm) · [Sieben Waffen ohne Bild hören](previews/hoerprobe.wav)

Der Film enthält den Vorabzug, Ted, den Schuss durchs Blatt, den Lieferhof, das Visier, den Kontaktstreifen und das Nachladen. Er wurde mit echten Eingaben aufgezeichnet, 1280 × 720, VP9, 25 Bilder/s, Opus-Stereo mit 48 kHz. Der Audiomitschnitt liegt am Ausgang der Spielmischung. Die Begleitdateien im Ordner previews werden beim Spielstart nicht geladen.

<details><summary>Auflösung der Hörprobe, ein Einsatz alle zwei Sekunden</summary>

1. Falke
2. Setzer .44
3. Randnotiz
4. Spalte 5
5. Korrex 9
6. Lettern 36
7. Walze 12

</details>

| Station | Bilder |
| --- | --- |
| Kiosk | [Menü](previews/kiosk.jpg) · [Vorabzug](previews/vorabzug.jpg) |
| Rotation | [Maschinen](previews/rotation.jpg) · [Kontaktstreifen](previews/streifen.jpg) · [Laufsteg](previews/laufsteg.jpg) |
| Fotolabor | [Bildbeweis](previews/bildbeweis.jpg) · [Korrektor im Glas](previews/spiegel.jpg) |
| Turm 02 | [Plattenwechsel](previews/plattenwechsel.jpg) |
| Korrektor | [Galerie](previews/korrektor.jpg) · [Stempel](previews/stempel.jpg) · [Waffensieg](previews/schluss.jpg) · [Makulaturpresse](previews/presse.jpg) |
| Letzte Ausgabe | [Ted am Kiosk](previews/ted.jpg) · [Abspann mit Statistik](previews/abspann.jpg) |

Die Einzelbilder stammen aus beschleunigten Wiedergaben. Zwischen den ausgewählten Bildern laufen die Simulationsschritte weiter. Darum können kurzlebige Effekte und Untertitel in diesen Bildern von der Echtzeitwiedergabe abweichen.

## Kampagne und Zeit

`route.mjs` bewegt Martin mit Eingaben auf vorgegebenen Wegen. Der Test kennt die Zielpositionen und zielt präzise auf Köpfe und Scharniere. Er benutzt weder Teleportation noch Unverwundbarkeit. Die sechs Kontrollpunkte werden aus den gespeicherten Daten geladen, einschliesslich des Sieges vor dem Starthebel. Die Erkundungsfahrt läuft ohne Sprint und nimmt unterwegs alle sieben Waffen sowie die zweite Korrex auf. Sie wechselt nach der Prüfung der Funde zurück auf die Startpistole. Die leise Route nutzt Schalldämpfer, Ducken, Haken, Küche, Stromschalter, Archiv, Teds Schacht und die Wartungsüberbrückung. Sie vermeidet Funkalarme, enthält aber Kämpfe.

**Aktive Simulationszeit der Bots in Sekunden** vom Start bis zur Interaktion mit der letzten Zeitung. Zeiten der Abschnitte sind einzeln gerundet.

| Abschnitt | Direkt | Erkundung | Leise |
| --- | ---: | ---: | ---: |
| 01 Der eigene Nachruf | 10,94 | 19,50 | 38,17 |
| 02 Die Rotation | 17,45 | 43,12 | 27,12 |
| 03 Der Rand des Bildes | 9,84 | 28,21 | 44,15 |
| 04 Spätausgabe | 24,75 | 50,67 | 74,87 |
| 05 Redaktionsschluss | 15,72 | 23,09 | 30,53 |
| **Gesamt** | **78,71** | **164,59** | **214,83** |
| Schüsse / Abschüsse / ausgelöste Funkalarme | 34 / 23 / 0 | 33 / 24 / 0 | 26 / 23 / 0 |
| Abschluss | Pistole | Pistole | Presse |

`replay.py` spielte die direkte und die leise Eingabespur in Chrome bis zum Abspann ab. Auf dem lokalen Testserver ersetzt es nur für diese Wiedergabe die Zeitsteuerung und die Eingabequelle im ausgelieferten Skript. Beide Male waren zwei Titelseiten sichtbar. Der echte Klick auf «Noch einmal» ergab Abschnitt 1, null Abschüsse und eine zurückgesetzte Presse. Die separaten Tests in `browser.py` prüfen echte Maus-, Tastatur- und Touchereignisse in der laufenden Oberfläche.

**Nicht geprüft** ist die Dauer eines menschlichen Erstspiels. Die gewünschten 10 bis 15 Minuten sind ein Ziel. Die drei Botzeiten liegen deutlich darunter. Sie erlauben keine Hochrechnung auf einen Menschen, der die Bedienung, Wege und Gegner erst kennenlernt.

## Prüfprotokoll

Die Kennungen beziehen sich auf [QUALITY_CHECKLIST.md](../QUALITY_CHECKLIST.md).

| Kennung | Status | Nachweis und Umfang |
| --- | --- | --- |
| A1, A2, A4–A6 | Bestanden | Direktstart, Übung, Optionen, Pause, Fortsetzen, Rückkehr ins Menü, Bestätigung vor Überschreiben und erneuter Start. Ein im Test ausgelöster tödlicher Treffer führte über das Todesbild automatisch zum letzten Kontrollpunkt. Während der Pause blieb die Uhr stehen. |
| A3 | Nicht geprüft | Die Verständlichkeit der Hinweise für Erstspieler wurde mit keiner unabhängigen Person beobachtet. |
| A7, A8, T7 | Bestanden | Katalog unter /spiele/, Action, 66 eindeutige IDs und Release-Werte, keine Serienzuordnung, lokaler HTTP-Status der Spielziele, Bilddekodierung 1600 × 900 und 720 × 405, Suche, tatsächlicher Start und Rücklink. Keine Lade- oder Konsolenfehler in den geprüften Läufen. Auch ohne WebGL 2 erschien ein funktionierender Rücklink. |
| A9, T8 | Bestanden | Die Katalogkarte wurde in den vorgefundenen Arbeitsstand eingefügt. Die übrigen Einträge blieben erhalten. Die vorbestehende, bereits bearbeitete Datei `../tests/catalog-browser.py` erwartet 64 Spiele plus Extra und die bisherige Reihenfolge. Eine temporäre Kopie mit 65 Spielen plus Extra und der neuen Reihenfolge bestand 16 Layoutprüfungen, Suche, Navigation, Speicher sowie die darin enthaltenen Fremdspielprüfungen. Die unveränderte historische Testdatei behält ihre alten Sollwerte. |
| M1, M3 | Bestanden | `combat.mjs` prüft die gestaffelte Öffnung des Rolltors für Boden, Augenhöhe und Durchgang, Deckung zwischen Blick und Lauf, gegnerischen Beschuss, höchstens vier gleichzeitige Angriffe, zehn Strahlen pro Schrotpatrone, Bolzenflug und Bergung, beide Granatenwürfe, zwei Kontakte, Deckung bei Explosionen, Griff und Entdeckung, Rauch, Schild, Weste und Unterbrechung des Funkrufs. |
| M4–M9 | Bestanden | Drei Missionsfahrten, sechs wiederhergestellte Kontrollpunkte je Fahrt, direkte Treppenroute ohne Haken oder zusätzliche Waffe, Schloss, Bildmaske und Plattenwechsel abbrechen und wiederholen, beide Bossabschlüsse sowie Neustart. `fundorte.mjs` prüft lokal je einen begehbaren Zugang und eine wirksame F-Aktion an allen 40 festen Punkten. `lieferweg.mjs` prüft 4080 Fahrzeugposen gegen statische Hindernisse. |
| M2, M6, M9 | Nicht geprüft | Subjektive Schwierigkeit und Fairness, jede mögliche Reihenfolge und jede denkbare Kombination aus Tod, Unterbrechung und Speicherzeitpunkt. Die einzelnen Kontrollpunkte, der Todesablauf und die beiden Siege sind getrennt geprüft. |
| M10 | Nicht zutreffend | Einzelspiel. |
| P1–P3 | Bestanden | Sichtkontrolle der verlinkten Spielbilder. `panels.py` prüft 14 Desktopfälle und vier mobile Fälle, darunter Einzelbild, Kopf, Sturz, Rolle, Bolzen, Bündelung, Bossvorrang, bewusstlos, reduzierte und deaktivierte Gewalt, Pause, Tod, kompakt und aus. Bildinhalt, Zeitpunkte, Einzug und laufende Steuerung geprüft. |
| P2, P5 | Nicht geprüft | Lückenlose Kontrolle jedes Gelenkkontakts und jeder möglichen HUD-Kombination auf beliebigen Seitenverhältnissen. |
| P3, P4 | Bestanden | Alle 199 Clips geladen, einschliesslich 30 deutscher Sprachzeilen und drei Katzenlaute. 90 konkurrierende Metallkontakte, danach acht von acht Spielerschüssen und Warnung. Stereo und Mono bei 9 % Pegel, sieben Raumprofile, Musikwechsel und Maschinenstille. Details in [TON.md](TON.md). |
| P3, P4 | Nicht geprüft | Menschliche Blindhörprobe, Sprachverständlichkeit und Lautsprecherlatenz. Der technische Vergleich ordnete 28 von 28 zurückgehaltenen Takes über die ersten 140 ms anhand der Energieverteilung in acht Frequenzbändern zu. |
| T1, T2 | Bestanden | 1366 × 768 und 1920 × 1080 mit Pointer Lock, Visier und zusätzlichem Linksklick. Drei gleichzeitige Finger für Laufen, Drehen und Feuern in 844 × 390, 740 × 360, 390 × 844 und 1024 × 768. Rotation, Loslassen, Abbruch und Tabwechsel bei gedrückter MP ohne nachgeholte Schüsse. |
| T3, T6 | Bestanden | Schussfolge und Mechanik bei simulierten 30, 60 und 120 FPS identisch. Zeitlupe an echten Modellposen und Audiostarts, 124 Unterbrechungen vor und nach Lademarken. Lastmessung und drei Neustarts siehe unten. |
| T4, T5 | Bestanden | 38 beschädigte Stände verworfen, blockierter Speicher mit Sitzungsrückfall, Inventar und Einstellungen wiederhergestellt. |
| T5 | Nicht zutreffend | Keine frühere veröffentlichte FEHLDRUCK-Fassung zu migrieren. |

## Lastprobe

`stress.py --gpu` versetzt das Spiel für die Messung in die laufende Rotation. Pro Lauf löst die Walze 12 genau eine Schrotladung, einen Abschuss und eine Comicfolge aus. Drei Starts mit zusammen 66 gemessenen Bildabständen je Format. Die Simulation führt hier pro Bild vier Schritte aus. Der Test misst reale Abstände zwischen Browserbildern.

| Format | Median | 95. Perzentil | Geometrien / Texturen | Aktive Einzelstimmen | JS-Speicher der drei Stichproben |
| --- | ---: | ---: | --- | --- | --- |
| Desktop 1366 × 768 | 16,7 ms | 26,6 ms | 182 / 7 | 13, 19, 19 | 48,8 / 48,6 / 46,9 MB |
| Emuliert 844 × 390 | 16,7 ms | 17,1 ms | 197 / 7 | 19, 19, 19 | 47,3 / 46,8 / 58,5 MB |

Jeweils vier aktive Atmosphärenschleifen. JavaScript-Speicher wird inklusive noch nicht freigegebener Zwischenobjekte erfasst. Die Stichproben sind kein Langzeittest auf Speicherlecks. Die Messung belegt keine durchgehenden 60 FPS auf dem Desktop. 30 FPS auf einem echten mittleren Mobilgerät, mobiles Safari und die Lautsprecher eines Telefons bleiben ungeprüft.

## Reproduktion

Im Stammverzeichnis der Bibliothek. Für die Browserprüfungen werden Python 3, Playwright und lokal installiertes Chrome benötigt. Die Option `--gpu` wählt unter Windows Direct3D 11. Ohne diese Option nutzen die entsprechenden Tests SwiftShader. Die Ton- und Waffentests benötigen keine Verbindung zu externen Diensten.

~~~powershell
node fehldruck/tests/route.mjs
node fehldruck/tests/route.mjs erkunden
node fehldruck/tests/fundorte.mjs
node fehldruck/tests/lieferweg.mjs
node fehldruck/tests/weapons.mjs
node fehldruck/tests/combat.mjs
node fehldruck/tests/save.mjs
node fehldruck/tests/audio-bank.mjs
python -B -X utf8 fehldruck/tests/catalog.py
python -B -X utf8 fehldruck/tests/browser.py --gpu
python -B -X utf8 fehldruck/tests/recovery.py --gpu
python -B -X utf8 fehldruck/tests/zeitlupe.py
python -B -X utf8 fehldruck/tests/audio.browser.py
python -B -X utf8 fehldruck/tests/panels.py --gpu
python -B -X utf8 fehldruck/tests/replay.py --gpu
python -B -X utf8 fehldruck/tests/stress.py --gpu
~~~

Für neue Aufnahmen ausserhalb des Spiels sind folgende Aufrufe vorgesehen. Für den Film benötigt `record.py` zusätzlich FFmpeg oder imageio-ffmpeg. Die Blindprobe schreibt den Schlüssel separat und schützt vorhandene Dateien.

~~~powershell
python -B -X utf8 fehldruck/tests/replay.py --gpu --shots "$env:TEMP\fehldruck-bilder"
python -B -X utf8 fehldruck/tests/panels.py --gpu --sheet "$env:TEMP\kontakt.jpg"
python -B -X utf8 fehldruck/tests/record.py --output "$env:TEMP\nachtschicht.webm"
node fehldruck/tests/audio-bank.mjs --blind "$env:TEMP\waffenprobe.wav"
~~~
