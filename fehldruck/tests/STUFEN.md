# Stufenvergleich

Im Ordner `fehldruck` startet `node tests/stufen.mjs` den vollständigen Vergleich. Für jede der drei Stufen fährt die Simulation mit zwei Eingabeprofilen vier Kampagnenwege und fünf Sondereinsätze auf je zwei Wegen. Das ergibt **84 Fahrten**. Am Ende stehen sechs Summenzeilen. Fehlt eine Fahrt oder scheitert eine Prüfung, liefert Node einen Fehlerstatus. Der Sammelbefehl startet lokale Node-Prozesse. Bei `spawn EPERM` in einer eingeschränkten Umgebung lassen sich die Fahrten einzeln wie unten ausführen.

## Werksschutz, Trefferklang und Hitzesatz am 21. Dezember 2026

Der vollständige Lauf auf Grundlage von `3e9acab` bestand mit 84 von 84 Fahrten. Jede Zeile fasst 14 Fahrten zusammen. Die LP-Spalte zeigt den niedrigsten Endstand. Die letzten drei Spalten enthalten Summen. Die beiden Korrekturen am Testfahrer sind unter [Ausweichen im Versand](#ausweichen-im-versand) beschrieben.

| Stufe | Eingabe | Wenigste LP am Ende | Fahrt | Schüsse | Entdeckungen | Alarme |
|---|---|---:|---|---:|---:|---:|
| Leicht | präzise | 94 | Einsatz | 466 | 124 | 6 |
| Leicht | ungenau | 96 | Banktresor, direkt | 636 | 145 | 5 |
| Normal | präzise | 74 | Einsatz | 476 | 128 | 8 |
| Normal | ungenau | 77 | Posttunnel, direkt | 629 | 170 | 7 |
| Schwer | präzise | 17 | Einsatz | 467 | 150 | 11 |
| Schwer | ungenau | 37 | Posttunnel, direkt | 641 | 179 | 14 |

## Frühere Messwerte nach dem Umbau des Wachdienstes am 21. Dezember 2026

Jede Zeile fasst 14 Fahrten zusammen. Die LP-Spalte zeigt den niedrigsten **Endstand** einer Fahrt. Die restliche Schutzwirkung der Weste bleibt dabei unberücksichtigt. Schüsse, Entdeckungen und Funkalarme sind Summen.

| Stufe | Eingabe | Wenigste LP am Ende | Fahrt | Schüsse | Entdeckungen | Alarme |
|---|---|---:|---|---:|---:|---:|
| Leicht | präzise | 88 | Einsatz | 479 | 132 | 6 |
| Leicht | ungenau | 100 | Direkt und alle übrigen Fahrten | 719 | 156 | 9 |
| Normal | präzise | 62 | Güterhafen, direkt | 497 | 149 | 11 |
| Normal | ungenau | 84 | Posttunnel, zweiter Weg | 669 | 183 | 10 |
| Schwer | präzise | 17 | Einsatz | 490 | 166 | 14 |
| Schwer | ungenau | 42 | Banktresor, direkt | 696 | 195 | 17 |

Der Vergleich lief mit dem neuen Werksschutz und den neuen Bewegungsregeln nochmals vollständig durch. Das dritte, auf den Kamerablick begrenzte Profil läuft separat über [die Sichtprüfung](../WACHDIENST.md). Die 84 Hauptfahrten verwenden keinen Fokus. Die zusätzlichen Abzweigungen am Lift prüfen beide Tempi auf Kopien desselben Kontrollpunkts. Unter [Fokus](../FOKUS.md) stehen die Zeiten der vollständigen Fahrten mit drei Aktivierungen und der Läufe ohne Todesopfer.

## Ausweichen im Versand

Auf Leicht folgte die Eingabefahrt der angekündigten Schusslinie länger als 80 Takte aus dem Weg. Die alte Prüfung deutete die wachsende Entfernung zum ursprünglichen Wegpunkt als Stillstand. [route.mjs](route.mjs) prüft den Fortschritt während des Seitenschritts jetzt relativ zu dessen Ziel. Die Grenze von 80 Takten und das Zeitlimit von 38 Sekunden bleiben erhalten.

Auf Schwer blieb das präzise Profil auch beim zweiten Stempelschlag im Feld und starb im Vergleichsstand `3e9acab` ebenso wie im Folgeupdate nach 82,63 Sekunden. Jetzt nimmt es den ersten Schlag an und weicht dem nächsten mit denselben Richtungseingaben wie das ungenaue Profil aus. Der Test verlangt weiterhin Gegenfeuer, Stempel, messbaren Schaden, alle Kontrollpunkte und das Ende. Beide Korrekturen betreffen nur die Testfahrt.

## Eingaben und Ausrüstung

Die Simulation läuft mit 120 Schritten pro Sekunde. `UNGENAU=1` verschiebt das Ziel beim Anvisieren eines Gegners mit einer wiederholbaren Schwingung. Auf 20 m entspricht die Abweichung höchstens rund 25 cm quer und 19 cm in der Höhe. Nach einem Zielwechsel vergehen zusätzlich 67 bis 133 ms bis zur Feuerfreigabe. Wegpunkte, Bedienfelder und Rätsel bleiben gezielt bedienbar.

Beide Profile starten mit der Standardausrüstung der Karte. Auf der langen Schusslinie im Posttunnel wählen beide den Karabiner. Das ungenaue Profil wählt im Güterhafen die MP. Im Einsatz holt es vor dem Finale den Verbandskasten bei der Förderstrecke. Wenn auf dem ganzen Weg noch kein Treffer durchgekommen ist, bleibt dieser Fahrer beim ersten Stempelschlag im Feld. Die Prüfung verlangt weiterhin Gegenfeuer des Korrektors, den Stempel und messbaren Schaden. Die Endstände mit ungenauer Eingabe können deshalb höher ausfallen. Vergleiche die Stufen innerhalb desselben Profils.

Der leise Fahrer priorisiert Funkmeldungen und geht mit schwankendem Visier rechts an der Rufsäule vorbei, damit er in die Loge sieht. Auf Erkundung bekommt die Nachtwache Zeit für ihren ersten Schuss. Im Hochhaus wartet der umgekehrte Weg an der geöffneten Lifttür auf Gegenfeuer und nutzt einen Seitenschritt. Die zusätzliche Liftprüfung läuft weiterhin auf einer Kopie des Spielstands.

Der separate Test `node tests/dienst.mjs` kontrolliert die Ausstattung an allen sechs Schauplätzen, 15 Bodenmodelle, die Schussfolgen und Magazinwechsel. Er lädt eine begonnene Salve aus dem Speicher, prüft die Unterbrechung durch Treffer und vergleicht die Gelenke mehrmals zwischen drei und sieben Sekunden nach Tod oder K. o. Auch die horizontale Lage der Bodenschatten sowie die Treffer von Farbe, Nagel und Brechstange sind abgedeckt.

## Zusätzliche Prüfungen in Phase 6

`node tests/dienst6.mjs` verfolgt den Weg einer Dienstwaffe bis zur erneuten Ablage. Beim Magazinwechsel wird der Träger vor und nach dem Einsetzen des Magazins unterbrochen. Die Prüfung zählt die verschossenen Patronen und den tatsächlich verbleibenden Vorrat. Der Spieler kann der Wache beim Bücken zuvorkommen. Tauschwaffen und leere Waffen bleiben liegen. Die weiteren Szenen prüfen Feuerschutz mit und ohne einsatzbereiten Partner, die Suche am Fundort, fünf Stürze mit Ruhepose und die Modellwechsel aller Dienstwaffen.

Hartkernmunition durchdringt eine gekennzeichnete Lage mit höchstens 84 cm Holz oder 112 cm Papier auf der tatsächlichen Flugbahn. Mit Standardmunition schaffen Scharfschützengewehr und Unterhebel 29 cm Holz oder 54 cm Papier. Der Test prüft Eintritt und Austritt an einer Trennwand und einem Paketstapel, den verringerten Schaden und den Stopp an der zweiten Wand. Betäubungsmunition unterbricht eine getroffene Wache für zwei Sekunden.

`node tests/route.mjs direkt --plus` startet die Neue Ausgabe+ mit MP, Unterhebel und der Vorgabe Veteran. Jeder der sechs Kontrollpunkte wird im Speicher serialisiert und neu geladen. Der reguläre Spielstand bleibt unberührt. Geprüft werden auch die letzte Dialogzeile und die zehn Sekunden bis zum Wechsel in den Abspann. Diese Zusatzfahrten sind in der Tabelle nicht enthalten.

## Einzelne Fahrten

Für einzelne Fahrten in PowerShell gelten `STUFE=easy|normal|hard` und `UNGENAU=0|1`. Ohne Vorgaben laufen die präzisen Fahrten auf Normal.

```powershell
$env:STUFE = 'hard'
$env:UNGENAU = '1'
node tests/route.mjs einsatz
node tests/sondereinsaetze.mjs port
Remove-Item Env:STUFE, Env:UNGENAU
```

Für die regulären Browserfahrten beide Variablen zurücksetzen und die Aufzeichnungen frisch erzeugen. Die Eingabedateien speichern `difficulty` und `unsteady` als Angaben zur Aufnahme. Sie ändern die Spieloptionen im Browser nicht automatisch. Ein anderer Waffensatz aus der Werkstatt, ein leiser Start oder eine ausgerüstete Variante können Treffer, Nachladen und Laufwege verändern. Zur Wiedergabe die Standardausrüstung ohne Variante und die zur Aufnahme passende Stufe verwenden. Abweichende Ausrüstung separat mit eigenen Eingaben prüfen.

## Prüfgrenzen

Die Kampagne erreicht mit gespeichertem und wieder geladenem Fortschritt alle sechs Kontrollpunkte und den Eintritt in den Abspann. Die Sondereinsätze erreichen nach der Schlusssequenz die Auswertung. Auf dem zweiten Weg wird das Finale übersprungen. Im Posttunnel und in der Bank führen die Alternativen zum Ende der Transportstrecke. Die direkte Route fängt die Fracht unterwegs ab.

Die sechs Reihen sind reproduzierbare Prüfungen der Spielregeln. Der Ablauf kennt Wege, Gegnerpositionen und Rätsellösungen. Aus den Ergebnissen lässt sich keine Erfolgsquote für Erstspieler ableiten. Für Bildaufbau, Abspann bis zur Titelseite und Touch sind die Browserprüfungen in `replay.py` und `einsaetze.py` vorgesehen. Handhabung auf einem echten Mobilgerät und subjektive Schwierigkeit brauchen einen eigenen Spieltest.
