# Stufenvergleich

Im Ordner `fehldruck` startet `node tests/stufen.mjs` den vollständigen Vergleich. Für jede der drei Stufen fährt die Simulation mit zwei Eingabeprofilen vier Kampagnenwege und fünf Sondereinsätze in je zwei Zielreihenfolgen. Das ergibt **84 Fahrten**. Am Ende stehen sechs Summenzeilen. Fehlt eine Fahrt oder scheitert eine Prüfung, liefert Node einen Fehlerstatus. Der Sammelbefehl startet lokale Node-Prozesse. Bei `spawn EPERM` in einer eingeschränkten Umgebung lassen sich die Fahrten einzeln wie unten ausführen.

## Messwerte

Jede Zeile fasst 14 Fahrten zusammen. Die LP-Spalte zeigt den niedrigsten **Endstand** einer Fahrt. Die restliche Schutzwirkung der Weste bleibt dabei unberücksichtigt. Schüsse, Entdeckungen und Funkalarme sind Summen.

| Stufe | Eingabe | Wenigste LP am Ende | Fahrt | Schüsse | Entdeckungen | Alarme |
|---|---|---:|---|---:|---:|---:|
| Leicht | präzise | 72 | Einsatz | 580 | 135 | 9 |
| Leicht | ungenau | 100 | alle 14 Fahrten | 895 | 179 | 10 |
| Normal | präzise | 59 | Einsatz | 585 | 146 | 10 |
| Normal | ungenau | 88 | Banktresor, direkt | 918 | 202 | 9 |
| Schwer | präzise | 32 | Einsatz | 574 | 170 | 9 |
| Schwer | ungenau | 39 | Einsatz | 887 | 223 | 11 |

- Alle 84 Fahrten liefen mit den zwölf Dienstprofilen durch. Die präzise leise Route auf Leicht hatte drei bestätigte Sichtungen. Bei ungenauer Eingabe waren es vier. Auf beiden Wegen beendete kein Funker seine Meldung. Eine Wache zählt bei bestätigter Sicht höchstens einmal. Der Korrektor und die drei bestellten Liftwachen sind ausgenommen.
- Im Schlusskampf von `einsatz` mit ungenauer Eingabe blieben nach dem letzten Stempelschlag 100, 100 und 39 LP auf Leicht, Normal und Schwer. Der Lauf auf Schwer scheiterte zuerst am zweiten Stempeltreffer. Der Fahrer reagiert jetzt auf die Ankündigung und weicht seitlich aus.
- Im Güterhafen endete der direkte Weg mit der MP bei ungenauer Eingabe mit 100, 100 und 98 LP. Die höhere Schusszahl enthält diesen Waffenwechsel.

## Eingaben und Ausrüstung

Die Simulation läuft mit 120 Schritten pro Sekunde. `UNGENAU=1` verschiebt das Ziel beim Anvisieren eines Gegners mit einer wiederholbaren Schwingung. Auf 20 m entspricht die Abweichung höchstens rund 25 cm quer und 19 cm in der Höhe. Nach einem Zielwechsel vergehen zusätzlich 67 bis 133 ms bis zur Feuerfreigabe. Wegpunkte, Bedienfelder und Rätsel bleiben gezielt bedienbar.

Beide Profile starten mit der Standardausrüstung der Karte. Auf der langen Schusslinie im Posttunnel wählen beide den Karabiner. Das ungenaue Profil wählt im Güterhafen die MP. In der Kampagnenfahrt `einsatz` holt es vor dem Finale den Verbandskasten bei der Förderstrecke. Die Endstände mit ungenauer Eingabe können deshalb höher ausfallen. Vergleiche die Stufen innerhalb desselben Profils.

Der leise Fahrer priorisiert Funkmeldungen und geht mit schwankendem Visier rechts an der Rufsäule vorbei, damit er in die Loge sieht. Auf Erkundung bekommt die Nachtwache Zeit für ihren ersten Schuss. Im Hochhaus wartet der umgekehrte Weg an der geöffneten Lifttür auf Gegenfeuer und nutzt einen Seitenschritt. Die zusätzliche Liftprüfung läuft weiterhin auf einer Kopie des Spielstands.

Der separate Test `node tests/dienst.mjs` kontrolliert die Ausstattung an allen sechs Schauplätzen, 15 Bodenmodelle, die Schussfolgen und Magazinwechsel. Er lädt eine begonnene Salve aus dem Speicher, prüft die Unterbrechung durch Treffer und vergleicht die Gelenke mehrmals zwischen drei und sieben Sekunden nach Tod oder K. o. Auch die horizontale Lage der Bodenschatten sowie die Treffer von Farbe, Nagel und Brechstange sind abgedeckt.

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

Die Kampagne erreicht mit gespeichertem und wieder geladenem Fortschritt alle sechs Kontrollpunkte und den Eintritt in den Abspann. Die Sondereinsätze erreichen nach der Schlusssequenz die Auswertung. Beim umgekehrten Weg wird das Finale übersprungen. Im Posttunnel und im Banktresor gibt `lockFrame` in der direkten Aufzeichnung die Anzahl der bereits ausgeführten Schritte beim ersten Öffnen der Druckprobe bzw. des Buchvergleichs an.

Die sechs Reihen sind reproduzierbare Prüfungen der Spielregeln. Der Ablauf kennt Wege, Gegnerpositionen und Rätsellösungen. Aus den Ergebnissen lässt sich keine Erfolgsquote für Erstspieler ableiten. Für Bildaufbau, Abspann bis zur Titelseite und Touch sind die Browserprüfungen in `replay.py` und `einsaetze.py` vorgesehen. Handhabung auf einem echten Mobilgerät und subjektive Schwierigkeit brauchen einen eigenen Spieltest.
