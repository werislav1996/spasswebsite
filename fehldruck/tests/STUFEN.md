# Stufenvergleich

Im Ordner `fehldruck` startet `node tests/stufen.mjs` den vollständigen Vergleich. Für jede der drei Stufen fährt die Simulation mit zwei Eingabeprofilen vier Kampagnenwege und fünf Sondereinsätze in je zwei Zielreihenfolgen. Das ergibt **84 Fahrten**. Am Ende stehen sechs Summenzeilen. Fehlt eine Fahrt oder scheitert eine Prüfung, liefert Node einen Fehlerstatus. Der Sammelbefehl startet lokale Node-Prozesse. Bei `spawn EPERM` in einer eingeschränkten Umgebung lassen sich die Fahrten einzeln wie unten ausführen.

## Messwerte

Jede Zeile fasst 14 Fahrten zusammen. Die LP-Spalte zeigt den niedrigsten **Endstand** einer Fahrt. Die restliche Schutzwirkung der Weste bleibt dabei unberücksichtigt. Schüsse, Entdeckungen und Funkalarme sind Summen.

| Stufe | Eingabe | Wenigste LP am Ende | Fahrt | Schüsse | Entdeckungen | Alarme |
|---|---|---:|---|---:|---:|---:|
| Leicht | präzise | 68 | Einsatz | 584 | 139 | 8 |
| Leicht | ungenau | 89 | Einsatz | 827 | 178 | 12 |
| Normal | präzise | 21 | Einsatz | 575 | 148 | 9 |
| Normal | ungenau | 63 | Einsatz | 827 | 205 | 13 |
| Schwer | präzise | 44 | Banktresor, umgekehrt | 578 | 175 | 10 |
| Schwer | ungenau | 35 | Banktresor, umgekehrt | 828 | 216 | 12 |

- Auf der leisen, präzisen Route auf Leicht sahen drei Wachen Martin. Es fiel kein Gegenschuss und kein Funker schloss seine Meldung ab. Jede Wache zählt bei bestätigter Sicht höchstens einmal. Der Korrektor und die drei bestellten Liftwachen sind ausgenommen.
- In der Kampagnenfahrt `einsatz` mit ungenauer Eingabe blieben nach dem Schlusskampf 89, 63 und 42 LP auf Leicht, Normal und Schwer. Der Test wartet bewusst den ersten Gewehrschuss und den Stempelschlag ab.
- In einer ersten Fahrt mit ungenauer Eingabe scheiterte Martin im Hafen auf Normal und Schwer mit dem Präzisionsgewehr. Mit der MP endete der direkte Weg mit 100, 95 und 53 LP. Die höhere Schusszahl bei ungenauer Eingabe enthält diesen Waffenwechsel.

## Eingaben und Ausrüstung

Die Simulation läuft mit 120 Schritten pro Sekunde. `UNGENAU=1` verschiebt das Ziel beim Anvisieren eines Gegners mit einer wiederholbaren Schwingung. Auf 20 m entspricht die Abweichung höchstens rund 25 cm quer und 19 cm in der Höhe. Nach einem Zielwechsel vergehen zusätzlich 67 bis 133 ms bis zur Feuerfreigabe. Wegpunkte, Bedienfelder und Rätsel bleiben gezielt bedienbar.

Beide Profile starten mit der Standardausrüstung der Karte. Auf der langen Schusslinie im Posttunnel wählen beide den Karabiner. Das ungenaue Profil wählt im Güterhafen die MP und holt in der Kampagnenfahrt `einsatz` vor dem Finale den Verbandskasten bei der Förderstrecke. Ohne diese Versorgung starb Martin im ersten ungenauen Versuch auf Schwer im Schlusskampf. Deshalb können die Endstände mit ungenauer Eingabe höher ausfallen. Ein Vergleich der Stufen ist innerhalb desselben Profils aussagekräftiger.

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
