# SWISSMAN V6 · Fahrzeuge und Flugdienst

Prüfung vom 23. Dezember 2026 im lokalen V6-Arbeitsbaum. Ausgangspunkt war Git `43e11465a6bd616470c1a4c8bf4fcb8151ade80f` mit lokaler V4-Fassung des Pave Low, inzwischen als `88b3859a387a7bca757437d9b4bc41077ca21214` gesichert. Gemessen wurden die zusätzlichen V6-Änderungen im Arbeitsbaum. Die Browserprüfungen liefen auf einem lokalen HTTP-Server. Die Angaben sind keine Aussage über eine veröffentlichte Version.

Die Missionsnummern richten sich nach der sichtbaren Kampagne. Für 06, 10 und 11 lauten die internen Namen `swiss06`, `swiss09` und `swiss10`. Die Predator-Ansicht in Kapitel 08 liegt unter `swiss13`.

## Ausgangsmessung und Wirkung

Vor dem Umbau hatte die AC-Station einen Platzhalterwert von 1, die beiden Helis hatten je 420 Strukturpunkte. Die drei AC-Ladungen wurden direkt am Rumpf geprüft. Die Rohwerte von 48, 165 und 465 in `swiss-bord.js` bleiben erhalten.

| Ladung | Vorher am Panzer mit 490 Punkten | Vorher am Lieferwagen mit 194 Punkten | V6 |
|---|---:|---:|---|
| Minigun | 9,6 | 48 | Panzerung des schweren Panzers hält. Ein leichter Wagen nimmt weiter Schaden. |
| Spreng | 165 | 165 | Ein direkter Turmtreffer kann das Geschütz ausschalten. |
| Schwer | 465 | 194 | Direkter Treffer lässt 25 Punkte. In der Probe mit 6,3 m seitlichem Versatz gingen 166,91 Punkte verloren. |

Die Messung vor dem Umbau protokolliert `vorher.txt` im externen Belegordner. Die V6-Probe schickt eine Ladung von oben durch die reale Trefferprüfung. Die Variante mit direktem Treffer prüft auch, dass derselbe Rumpf nicht zusätzlich den Flächenschaden derselben Ladung erhält.

## Ergebnisse nach Auftrag

| Punkt | Status | Umsetzung, Suchanker und Prüfergebnis |
|---|---|---|
| #004 | bestanden | `swiss-fuhrpark.js` → `fahrzeugSchaden`, `pruefeKabine`, `swiss-fahrt.js` → `pruefeFahrt`, `swiss-auftrag-bild.js` → `fahrzustand`. Schaden an der AC wird an der Flugoptik verrechnet. Der Ausfall beendet die Partie einmalig, auch bei grossem Abstand zum Sitz. 450 Punkte für AC, 420 je Heli. Transportkabinen nehmen keinen Kampfschaden. Separate Balken im Browser geprüft. |
| #005 | bestanden | `swiss-flugabwehr.js` → `plan`, `erreichbar`, `schuetze`, `swiss-dienstplan.js` → `talwache`, `swiss-flugschutz-bild.js` → `schutzbild`. Vorhandene Posten am See und am Flugplatz, drei ergänzte Posten im Gebirge. Die Prüfung verwendet die Bordposition, eine freie Sichtstrecke und die Anschläge der jeweiligen Lafette. Der Start entfällt bei Ausfall des Schützen, unterbrochener Sicht und gesperrter Eingabe. Bei isolierter Fahrt wurden 4, 3 und 5 Starts beobachtet. Das Verhalten der KI und eingreifendes Feuer können die Zahl verringern. |
| #006 | teilweise erfüllt | `swiss-flugabwehr.js` → `flugwarnung`, `hud.js` → `flugwarnung`, `swiss-auftrag-bild.js` → `anflug`, `audio.js` → `warnungAus`. Getrennte Erfassung und Fluganzeige, Priorität für die anfliegende Rakete sowie Anzahl, Richtung und kürzeste Restzeit. Im Browser auf beiden Bildschirmgrössen geprüft. Keine subjektive Hörprobe mit realen Endgeräten in dieser Prüfserie. |
| #007 | bestanden | `swiss-flugabwehr.js` → `flugschutzSchritt`, `flugschutzGueltig`, `flugschutzEnde`. 3,4 s Erfassung, 3,1 s Flugzeit, 5,5 s Abkühlzeit. Vier Abwürfe je Heli, fünf bei der AC. Nach Abschuss bleibt die Rakete trotz Kameraschwenk und Ausfall des Schützen aktiv. Verspätete Abwehr führt zu genau einem Verlust von 70 bzw. 96 Punkten. Tastatur G und die Touchfläche «Flares» wehren einen Angriff in allen drei Missionen ab. Pause, Eingabesperre, gültige Wiederaufnahme, abgewiesene falsche Restzeit, zwei aktive Flugobjekte und sauberer Ausstieg im Falltest. |
| #013 | teilweise erfüllt | `swiss-orbit.js` → `flugfaktor`, `flugsekunden`, `swiss-flugplatz.js` → `platzSchritt`, `flugauftrag`, `platzEnde`, `swiss-bodentrupp.js` → `bedroht`, `truppSchritt`, `truppBeschuss`, `pruefeTrupp`, `swiss-luftdienst.js` → `schutzkurse`, `swiss-dienstplan.js` → `schutzdienst`, `swiss-dienst.js` → `validSwissDienst`, `swiss-konvoi.js` → `sperrfeuer`, `swiss-kulisse-ende.js` → `bodencrew`, `swiss-fernstand.js` → `zielpunkt`. Alle sechs vollständigen Testfahrten und die vier Geleitausgänge bestanden. Sichtfenster und Grenzen der Inszenierung stehen unten. |
| #014 | bestanden | `actors.js` → `waermePerson`, `swiss-waerme.js` → `restwaerme`, `waermeWagen`. Pro Figur wird die Helligkeit anhand von Zustand und Simulationszeit aus festen Materialstufen gewählt. Bewegliche Verwundete behalten 1, Bewusstlose 0,36, Entwaffnete 0,49. Nach bestätigtem Tod sinkt der Wärmeanteil in 0,3 s auf 0,337 und in 1,5 s auf 0,045. Die normale Ansicht erhält das ursprüngliche Material zurück. Vorher und nachher aus derselben Kamera im Browser geprüft, einschliesslich Wechsel von 5° auf 53° und Laden. |
| #015 | teilweise erfüllt | `swiss-fahrt.js` → `einschlag`, `bordtreffer`, `swiss-trefferbild.js` → `bordbilanz`, `treffervisier`, `swiss-konvoi.js` → `antriebAus`, `swiss-cockpit-modelle.js` → `waffenausfall`, `swiss-cockpit.js` → `treffervisier`, `swiss-adlerauge-fahrzeuge.js` → `ausfall`, `swiss-adlerauge-anzeige.js` → `treffervisier`. Erfasst werden der reale Verlust und die Zustandsänderung nach dem Einschlag. Direkttreffer, Fläche, Abpraller, Turm, Laufwerk, Wrack und Fehlschuss sind geprüft. Kurze Salven werden 145 ms zusammengefasst. Die stärkere Bestätigung bleibt sichtbar. Die Probe umfasst keine vollständige subjektive Beurteilung aller Effekte und Töne auf jeder Waffenstation. |

## AC-130 ab Übernahme des Geschützes

Die Zeiten in Sekunden stammen aus `tests/swiss-orbit-lauf.mjs`. Dieser Fahrer benutzt normale Eingaben mit 120 Schritten pro Sekunde, absolviert den Anmarsch und geht nach dem Flug bis zum Kapitelwechsel weiter. Die Tabelle nennt die Freigabe der zweiten Phase, den Beginn des Ausladens, das Erreichen des Hallendachs durch das letzte gerettete Mitglied und das Ende am Geschütz. Eine Abweichung um einen Simulationsschritt ist bei der Erfassung des Ausstiegs möglich.

| Lauf | Wechsel | Ausladen | Letzte Rettung | Ende | Ergebnis | Weiter nach Thun |
|---|---:|---:|---:|---:|---|---|
| schnell | 72,01 | 81,54 | 175,39 | 175,40 | 3/3 · Rollweg | keiner |
| normal 1 | 91,01 | 107,02 | 200,87 | 200,88 | 3/3 · Schutzspur | keiner |
| normal 2 | 91,01 | 107,02 | 200,87 | 200,88 | 3/3 · Schutzspur | keiner |
| ungenau | 91,01 | 107,02 | – | 202,21 | 0/3 | keiner |
| ohne Bordfeuer, mit Flares | 110,00 | 126,01 | – | 240,00 | 0/3 | beide |
| vorzeitiges Aufstehen | – | – | – | 42,21 | abgebrochen | beide |

Beide normalen Läufe boten rund 91 s im ersten und 110 s im zweiten Abschnitt. In allen 92 und 109 Sekundenstichproben war mindestens eine unmittelbare Sichtstrecke zu einer Figur am Boden, ein bekämpfbares Fahrzeug oder eine aktive Flugwarnung vorhanden. Die Figurensuche prüft die Sichtlinie von der Optik, auch wenn der Spieler gerade in eine andere Richtung schaut. Dieser Messwert zeigt verfügbare Ziele und kann das Urteil eines Spielers über die Spannung nicht ersetzen. Keine Lücke von zehn Sekunden nach diesem Kriterium.

Beide Panzer sind vom Beginn an vorhanden. Der zweite steht an der Südhofzufahrt, abseits der Geleitausfahrt. **Verbleibende Abweichung** im Kapitel 11, direkt nach der Übernahme. Wer sofort zum Südhof schwenkt, kann den zweiten Panzer bereits im ersten Sichtfenster treffen. Ein späterer Blickwinkel war als Ideal vorgesehen. Auch die Richtgrösse der Besetzung ist weich. Auf dem ersten normalen Stichprobenbild waren 28 Fussgegner in Sichtweite, darunter vorhandene Überlebende. Es gibt keine zusätzliche Gegnerkopie beim Wechsel. Die Übernahme setzt weiterhin höchstens 20 Konvoifahrzeuge voraus.

Der Trupp hat drei feste Plätze. Die Schutzspur zählt als Rettung, sobald Menschen wirklich im Westhangar sind. Bei laufendem Beschuss ducken sich die Figuren, halten an und setzen ihren Weg selbständig fort. Beide Gehwege wurden an je 1 890 Positionen für jede Figur auf genügend Standraum geprüft. Die Angreifer `begleitheli`, `transportheli` und `westheli` haben getrennte Kurse. Der dritte belegt die frühere Patrouille `streife1`, die keinen Übergang nach Thun besitzt. Die Reserve R2 bleibt separat. Im Falltest mit früh ausgeschalteter R2 überschritten die Maschinen bei 114,8, 147,8 und 174,8 s die Prüfhöhe von 14 m. Jede feuerte nach einer Vorwarnung und nur bei freier Sicht zweimal. Die Fernstation spielt während der ersten 7,5 s eines aktiven Anflugs einen richtungsabhängigen Rotorton. Suchanker in `swiss-kulisse-ton.js` ist `swiss/Trupp/`. Früh zerstörte Maschinen wurden nicht ersetzt.

Die kontrollierten 30-Hz-Grenzfälle in `tests/swiss-v6-flug.mjs` beginnen direkt am Sitz. Hier werden einzelne Fahrzeuge gezielt beschädigt und anschliessend die regulären Fahr- und Dienstschritte verwendet. Die Fälle belegen ausserdem eine verlorene Crew, 2/3 Gerettete, ein früh zerstörtes Dienstfahrzeug mit 3/3 Geretteten sowie die vier Übergaben mit keinem, nur `escort`, nur `R3` und beiden Fahrzeugen. Geprüft sind jeweils die gespeicherte Übergabe und der daraus erstellte und erneut geladene Thun-Stand. Die beiden Mischfälle wurden auf diese Weise isoliert getestet.

## Kontrollfahrt in Schöllenen

In Kapitel 07 fiel der R2 im bisherigen Prüfskript erst rund 3 m vor der Kehre aus. Der verbleibende Bremsweg reichte bis zum regulären Haltepunkt, damit scheiterte die Nothaltprüfung. Der Fahrer in `tests/schoellenen-berg.mjs` benutzt jetzt auf dem Weg zur Schussposition einen normalen Fokus-Impuls. Die ursprünglichen Prüfbedingungen und die Fahrzeugphysik bleiben erhalten. Beim neuen Lauf fiel der Wagen bei x = 179,53 aus und kam bei x = 164,98 zum Stehen. Der reguläre Halt bleibt bei x = 154. In beiden Fällen stiegen alle drei Fahrgäste einzeln aus.

## Browser- und Speicherprüfung

Die Referenz für die Wärmebildserie ist der gespeicherte V4-Start derselben Station. Der Test stellt im Browser die Optik auf dieselbe Person und löst über die Trefferfunktion eine tödliche Verwundung aus. Neben der dunklen Figur bleibt ein zweiter Gegner sichtbar hell. Die Kameraposition wird für die Sichtprüfung direkt gewählt. Die Spielermessungen in der Tabelle oben laufen separat.

Chrome im Hintergrund mit Grafikbeschleunigung und synchronem Auslesen eines Pixels. Je 15 Messungen nach zwei Vorläufen beim Anflug. Angegeben sind Median und 90. Perzentil in Millisekunden. Diese Werte betreffen das Zeichnen mit Rücklesen im Prüfaufbau. Die kleine Ansicht ist eine Touch-Emulation am selben Rechner.

| Aufnahme | 1280 × 720 | 844 × 390 |
|---|---:|---:|
| 06 · Pave Low | 23,3 / 25,0 | 24,2 / 26,6 |
| 10 · Gebirge | 22,6 / 24,2 | 18,7 / 20,0 |
| 11 · Wärmebild | 44,9 / 56,6 | 44,7 / 47,5 |

In beiden Ansichten wurde die Flare-Aktion über die normale Eingabe ausgelöst. Danach war die Raketenliste leer und genau ein Abwurf verbraucht. Die Anflugserie war keine Messung der stärksten gleichzeitigen Kampfbelastung. Native Handyleistung, Lautsprecher und Kopfhörer bleiben bei diesen Werten offen.

`lesen()` akzeptierte 53 gespeicherte Proben im Belegordner sowie separat drei unveränderte alte Zustände aus V4. Darunter waren der alte AC-Beginn, der alte Orbit nach rund 126 s und der Pave-Low-Start. Laufende alte Umläufe behalten ihre Strecke und Besetzung. Die V6-Steuerung wird nur bei einem frischen Einsatz initialisiert. Ältere Prüfskripte wie `swiss-orbit.mjs` und `swiss-flugplatz.mjs` enthalten Vorgaben für den früheren 248-s-Ablauf. Die alten Zeitvorgaben wurden nicht als V6-Abnahme gewertet. Ohne ursprüngliche Beispielstände aus der Zeit vor dem Bordwaffenumbau ist auch der optionale Migrationsteil von `swiss-bord.mjs` offen.

## Ausgeführte Befehle

Im Verzeichnis `fehldruck`. Die Laufdaten, komprimierten Eingabespuren und Browserbilder liegen ausserhalb der Website. Für die beiden Pave-Vorgängertests lagen `luft.json.gz` und `v3-bug.json` aus dem früheren Belegordner `kern` im Zielordner.

```powershell
$flug = Join-Path $env:TEMP 'swissman-pruefung-v6-2312\flug'
$alt = Join-Path $env:TEMP 'spasswebsite-luft-v4-2312\fehldruck'
$stand = Join-Path $env:TEMP 'swissman-luftpruefung-v4-2312\ac\10-normal1'
node tests/swiss-v6-flug.mjs $flug
node tests/swiss-orbit-lauf.mjs $flug normal1 schnell schwach
node tests/swiss-orbit-lauf.mjs $flug ohne abbruch normal2
node tests/swiss-heliflug.mjs --kurz
node tests/swiss-pave.mjs --kurz
node tests/swiss-pave-vier.mjs $flug
node tests/swiss-pave-lock.mjs $flug
node tests/swiss-bord.mjs
node tests/swiss-dienst-posten.mjs
node tests/swiss-adlerauge-drohnen.mjs
node tests/schoellenen-berg.mjs fahrt
python -B -X utf8 tests/swiss-v6-flug.py $flug --altspiel $alt --altstand $stand
```

Die obigen Läufe bestanden. Pro Orbit enthält `10-<Lauf>-info.json` die Ereignisse, sekundengenauen Sichtproben, Panzerzustände, Zeitpunkte der Rettung und die Übergabe. Die Bildreihen liegen unter `vorher`, `desktop` und `touch`, die Messwerte jeweils in `daten.json`.
