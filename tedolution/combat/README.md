# Gefechte auf Aurelis IX

## Laufzeit und Zuständigkeiten

`createCombat` in [combat.js](../combat.js) erzeugt pro Einsatz eine unabhängige Simulation mit reproduzierbarer Zufallsfolge. `step(dt,input)` zerlegt höchstens 250 ms in Schritte von maximal 1/60 s. Die Simulation arbeitet in Metern, Blickrichtung −Z und positiver Höhe Y. Sie benötigt weder DOM noch WebGL. Der Aufrufer bestimmt, wann angehalten, verlangsamt oder ein neues Gebiet betreten wird.

| Datei | Aufgaben |
| --- | --- |
| [arsenal.js](arsenal.js) | Werte, Kombos, eigens beschriebene Rollen und symmetrische Feindschaftsmatrix |
| [space.js](space.js) | Strahl gegen Quader und Körperzylinder, Hindernisregister in 7-m-Streifen, verschobene Kollisionskörper, lokales A* |
| [player.js](player.js) | Beschleunigung, Ausweichen, Konter, Zielhaltung, Salven, Ladung, Nachladen und Abschlussangriffe |
| [vault.js](vault.js) | Absprung, Prüfung der gesamten Flugbahn, Stützkontakt und Landung auf dem Gelände |
| [shots.js](shots.js) | Kamerastrahl und zweite Prüfung von Ted zum Ziel, Schusskegel, Sichtschutz, Geschosse, Feuerflächen und Kettenentladung |
| [ai.js](ai.js) | Bedrohungswahl, Formationen, Angriffsankündigungen, Flug, Unterstützung, Truppreaktionen und Bossabläufe |
| [combat.js](../combat.js) | Einheiten, Schadensverteilung, Zustandswechsel, Wiederherstellung, Magazinbestände und Speicherabbild des Trupps |

Die Simulation liefert Ereignisse für Ton, HUD und Darstellung. `warn` zeigt eine bevorstehende Aktion an. Bei gesetztem `unit.telegraph` muss Ted ausweichen (`heavy`) oder kann parieren. Die Trefferprüfung erfolgt beim tatsächlichen Kontakt. `shot` enthält den Abschusspunkt und die Zielkoordinaten. `trail` beschreibt ein einzelnes Flugsegment. `hit` und `death` verwenden das Opfer als `unit` und den Angreifer als `target`. `phase`, `mark`, `revive`, `parry`, `evade`, `finisher` und `break` betreffen sichtbare Zustandswechsel.

`snapshot()` kopiert Positionen, Gesundheit, Rüstung, Auswahl, Magazine, Reserven, Wärmesperren, Heilmittel, Granaten, Wiederaufladung, Abschüsse und Verbesserungen. `restore()` nimmt diese Daten für eine neu erzeugte Simulation entgegen. Gegner, Projektile und aktuelle Angriffe werden am Missionskontrollpunkt neu aufgebaut. Die lokale Versionierung und das Speichern der Missionsdaten liegen ausserhalb der Kampfsimulation.

## Ausweichen und Deckung

`controlTed` schliesst eine laufende Bewegung vor der Aktionsprüfung ab. Dadurch gilt die erste freie Eingabe schon an der erreichten Position. `dodgeKind` und die normierte Weltrichtung `rollX/Z` bleiben während des Ausweichens fest. [Teds Pose](../characters.js) berücksichtigt Blickrichtung und Kameraschulter bei der Drehung um die lokale Querachse. Der Kameraanker folgt der simulierten Position.

`planVault` schneidet die Bewegungsgerade mit der um Teds Radius erweiterten Deckung. `space.contact` prüft den Weg einschliesslich Kopffreiheit und Landefläche. Erst hinter der Austrittskante beginnt das Absenken. Bei zerstörter Deckung oder einem neuen Hindernis setzt Ted auf freiem Boden auf oder kehrt entlang der Anlaufspur zurück. `vaultContact` verwendet das Material der Kante. `land` ersetzt am Boden den gewöhnlichen Schrittton. Ein Kontrollpunkt in der Luft speichert den Absprungort. Rolle, Sprung und Konterfenster bleiben flüchtig.

## Waffen

[Die Kontaktberechnung](impact.js) reicht Ort, Richtung, Oberfläche, Seitentreffer und Stärke an die Effekte weiter. Ein Schuss auf ein Hindernis endet an der getroffenen Fläche. Die eigene Waffe kann hinter Deckung blockiert sein, obwohl die Kamera ein Ziel sieht. Ein fliegendes Geschoss löst am Start keinen Gebäudeschaden aus. Beim Nahkampf trennen sich Ausholen, der Schlagzeitpunkt und der erste Körperkontakt. Eine Druckwelle wirkt unabhängig vom direkten Treffer.

Die Schussfolge übernimmt den Rest des vorherigen Intervalls. Über fünf Sekunden ergeben sich bei 30, 50, 60 und 144 Hz je 25 Schüsse mit Judicator, 45 mit Dominion und 75 mit Bastion einschliesslich Motoranlauf. Die [Tests](../tests/impact.test.mjs) kontrollieren auch Loslassen, Hindernisse, Schwächen, Trefferwinkel und Kampffolgen.

Die Waffenwerte sind Grundwerte vor Trefferzone, Panzerung, Aufladung, Reichweite, Schwierigkeitsgrad und Hordenbonus. Die effektive Kadenz hängt auch vom Zeitschritt ab.

| Nr. | Waffe | Schaden | Magazin | Einsatz |
| --- | --- | ---: | ---: | --- |
| 1 | Judicator | 31 | 30 | Automatik mit Splitterwirkung |
| 2 | Dominion | 23 | 72 | Unterdrückt das Feuer im Einschlagsbereich |
| 3 | Vesper | 30 | 27 | Drei Schüsse je Salve |
| 4 | Helios | 72 | Wärme | Halten und loslassen, bei voller Ladung automatische Entladung |
| 5 | Solaris | 162 | 7 | Breiter Energieimpuls bis 11 m |
| 6 | Infernum | 12 | 66 | Flammenkegel, Brandflächen und Nachbrennen |
| 7 | Bastion | 16 | 112 | Anlauf, danach steigende Kadenz |
| 8 | Longinus | 166 | 6 | Durchschlägt bis zu drei Ziele vor der nächsten Mauer |
| 9 | Tremor | 154 | 5 | Ballistischer Sprengkörper |
| 10 | Tempest | 50 | 16 | Bis zu drei Übersprünge, erhöhte Wirkung auf Laufpanzer und Gromm |
| 11 | Sentinel | 46 | 11 | Ein Schuss pro Betätigung |
| 12 | Ember | 24 | Wärme | Schnellfeuer oder in Zielhaltung aufladen |
| 13 | Requiem | 64 | – | Schnelle Schnitte, dann Rundumschlag |
| 14 | Cathedral | 124 | – | Zielen und Nahkampf halten, für eine Schockwelle loslassen |
| 15 | Titan | 105 | – | Durchschlägt Panzerung, starker Rückstoss |
| 16 | Vigil | 61 | – | Präziser Stich, längeres Parierfenster |
| 17 | Executor | 94 | – | Breite Hiebe gegen Gruppen |
| 18 | Aegis | 53 | – | Schildramme und erhöhte Blockwirkung |

Jede Klinge besitzt drei Kontaktprofile mit eigener Reichweite, Winkeln, Dauer, Rückstoss und Kontaktzeit. Jeder der sechs Nahkampfstile hat eine Abschlussvariante für kleine und eine für schwere Ziele. Die Ausführung ist bis zu 3,15 m vom Rand des Gegners möglich, sobald dieser maximal 34 % seiner Gesundheit besitzt oder lange genug betäubt ist. Beendet Ted den Angriff erfolgreich, gewinnt er ein Rüstungssegment zurück.

## Überleben

Ted beginnt mit 100 Lebenspunkten und drei Rüstungssegmenten zu je 25 Punkten. Die Rüstung fängt Schaden zuerst ab. Ein früher Block gegen einen parierbaren Hieb öffnet für 1,35 s einen verstärkten Gegenangriff und gibt bis zu 0,7 Rüstungssegmente zurück. Auf Veteran gelten 215 ms für Maus, 255 ms für Controller und 320 ms für Touch. Vigil verlängert die Parade um 65 ms. Schweren Angriffen kann Ted durch einen Schritt oder im Sprint durch eine Rolle ausweichen. Ein präzises Ausweichmanöver öffnet ebenfalls ein Konterfenster. Der Impuls schützt den Trupp für drei Sekunden, repariert höchstens ein Segment und schädigt Gegner mit freier Sichtlinie im Radius von neun Metern.

| Stufe | Erlittener Schaden | Munitionsreserve | Parierfenster | Gegnerpause |
| --- | ---: | ---: | ---: | ---: |
| Rekrut | ×0,59 | ×1,45 | ×1,32 | ×1,20 |
| Veteran | ×1 | ×1 | ×1 | ×1 |
| Elite | ×1,28 | ×0,80 | ×0,86 | ×0,87 |
| Kommandant | ×1,55 | ×0,68 | ×0,76 | ×0,73 |

## Fraktionen und Trupp

Ted, Martin, Diana und Lara bleiben mit den Verteidigern verbündet. Jede Invasionsarmee bekämpft alle vier anderen Parteien. Sicht, Geräusch, Reichweite, die letzte bekannte Position, eigene Verluste, erlittene Treffer und Rollenvorlieben beeinflussen die Wahl. Martin priorisiert Gruppen, verteilt Schutz und schlägt aus der Nähe zu. Diana springt in Nahkämpfe und unterbricht aufladende Angriffe. Lara markiert priorisierte Ziele und tarnt sich zeitweise. Die Begleiter suchen bei Hindernissen einen eigenen Weg und weichen Ted aus.

| Vesperbrut | Aschenlegion | Eisenhorde |
| --- | --- | --- |
| Kriecher · Flanken und tiefe Barrieren | Aschensoldat · Gewehr und Deckung | Plünderer · Vorstoss |
| Springer · Sprungangriff | Schildbrecher · schwerer Hieb | Schrottschütze · Streusalve |
| Speier · Säureflugbahn | Scharfschütze · langer Zielvorgang | Rammer · angesagter Sturm |
| Chitinwächter · Panzerkeule | Flammenwächter · Brandzonen | Schildträger · Frontschutz |
| Flügeljäger · Sturzflug | Schwerer Legionär · Sprenggeschoss | Sprungkämpfer · Sprungmodul |
| Brutträger · Kriechernachschub | Resonanzpriester · Schutzfeld | Mechaniker · Reparatur |
| Schattenläufer · Tarnung | Gefallener Kommandant · Zielkoordination | Schwerer Brecher · Wuchtschlag |
| Belagerungsbestie · Stampfer | Aschenritter · Angriffspaare | Laufpanzer · Geschütz und Stampfer |

Gromm kombiniert Ansturm, Stampfer, Rundumschlag und Kanone. Vorax beschwört Verstärkung und öffnet nach Angriffen für 1,55 s eine Schwachstelle. Beide verlieren beim Unterschreiten von 51 % Gesundheit ihre Aussenpanzerung und wechseln den Rhythmus. Malachor wechselt unter 67 % und 33 % in schnellere Phasen mit Beschwörungen, Schutzfeldern und grossflächigen Angriffen. Verbündete und Rivalen können einen Boss bis auf einen Lebenspunkt schwächen. Der entscheidende Treffer gehört Ted.

## Reproduzierbare Prüfung

Ab dem Verzeichnis `tedolution/` mit Node 24 ausführen.

```sh
node --test tests/combat.test.mjs tests/dodge.test.mjs tests/vault.test.mjs
node tools/playthrough.mjs --chapter 2
node tools/playthrough.mjs --chapter 2 --wave 5
node tools/playthrough.mjs
node tools/combat-load.mjs
```

Die Tests prüfen Regeln und Kontaktzeitpunkte. Das Eingabeskript ruft den Missionsdirektor und die Kampfsimulation auf, bewegt sich über reale Kollisionen aus `buildWorld` und berechnet alle 100 ms die nächste Eingabe und Zielrichtung. Es erteilt keine direkten Schadens- oder Missionsbefehle. `--chapter` wählt 1 bis 7, `--difficulty` wählt 0 bis 3, `--limit` begrenzt die regulären Gegner. Standard sind Veteran und 19 Gegner. Mit `--god` entfällt eingehender Schaden, mit `--flat` die Levelgeometrie. Bei Niederlage oder Stillstand meldet das Skript Position und Gegnerzustand und setzt den Exitcode auf 1. Die Summe schliesst auch abgebrochene Versuche ein.

Die automatische Messung startet jedes gewählte Kapitel mit dem Standardarsenal und vollständigem Trupp. Sie lässt Filmsequenzen, Ladezeiten, Menüs und menschliche Reaktionszeit aus. Die Ausgabe ist eine Simulationsdauer. Der Lasttest hält mindestens 10, 25, 50 und 100 Gegner im Feld. Er misst 600 Simulationsschritte nach 60 Schritten Aufwärmzeit pro Stufe. Darin fehlen Rendering, Effekte, HUD, Ton und Browserlast. Spitzenwerte enthalten mögliche Unterbrechungen durch andere Prozesse.

## Grenzen

Die Deckungsprüfung verwendet achsenparallele Quader und Zylinder mit vereinfachter Kopfzone. Die Schussrichtung wird vom Kameraziel über eine angenäherte Abschusshöhe am Körper berechnet. Unterstützer und Nachschub teilen sich Grundverhalten und Projektilmodelle. Die Nahkampfausführung synchronisiert Stellungen und Kontaktzeitpunkte. Sie besitzt keine anatomische Verletzungssimulation. Die Wegsuche ist lokal begrenzt, für bewegliche Hindernisse wäre ein aktualisiertes Kollisionsregister nötig.


## Messprotokoll vom 18. Dezember 2026

Mit Node 24.15.0 unter Windows bestanden alle 41 Prüfungen aus [combat.test.mjs](../tests/combat.test.mjs). Der Regressionsfall zur Judicator prüft, dass die kleine Splitterexplosion ihre tatsächliche Stärke an das Mauerwerk weitergibt.

Der [Kapitellauf](../tools/playthrough.mjs) führt die Gefechte direkt in den erzeugten Welten aus. Treffer ändern die Hindernisse über `world.impact`. Die optionale JSON-Eingabe enthält dagegen statische Boxen. Der Testspieler nimmt bei geringer Gesundheit ein erreichbares Sanitätspaket auf und versucht, sich aus Malachors Nahkampfradius zu lösen. Bei allen drei Durchläufen mit Zufallsstart 117, 30 Schritten pro Sekunde, regulärem Schaden und Standardwaffen erreichte er den letzten Generator.

| Kapitel | Veteran, 19 reguläre Gegner | Veteran, 10 reguläre Gegner | Rekrut, 19 reguläre Gegner |
| --- | ---: | ---: | ---: |
| Landung | 48,63 s | 48,63 s | 47,03 s |
| Kathedralenplatz | 107,43 s | 107,43 s | 106,63 s |
| Avenue | 107,63 s | 106,03 s | 92,83 s |
| Brücke | 116,83 s | 112,83 s | 108,63 s |
| Maschinendom | 141,43 s | 141,43 s | 126,43 s |
| Bastion | 173,23 s | 208,43 s | 154,63 s |
| Kreuzzug | 146,23 s | 146,23 s | 124,63 s |
| **Summe vor Rundung** | **841,43 s** | **871,03 s** | **760,83 s** |

Auf Veteran mit regulärem Limit 19 dauerten die drei Bossziele inklusive Annäherung 31,17 s, 37,40 s und 55,17 s. In Welle 5 auf dem Kathedralenplatz erreichte der Bot nach 38,47 s die Verbesserungsauswahl. Beschworene Kreaturen können das reguläre Gegnerlimit zeitweise überschreiten.

| Gegneruntergrenze | Mittelwert pro Schritt | 95. Perzentil | Spitze |
| --- | ---: | ---: | ---: |
| 10 | 1,062 ms | 2,252 ms | 120,470 ms |
| 25 | 1,463 ms | 2,418 ms | 112,837 ms |
| 50 | 1,950 ms | 3,602 ms | 112,742 ms |
| 100 | 5,928 ms | 17,797 ms | 121,084 ms |

Die Tabelle zeigt einen Durchlauf des [CPU-Lasttests](../tools/combat-load.mjs) mit den statischen Ausgangshindernissen der Bastion. Die Messung umfasst das Nachsetzen von Gegnern, lässt Grafik, Körperphysik, Zerstörung und Audio aus und hängt von der Systemlast ab. Die [Browserprüfung](../PLAN.md) misst die Bildrate eines laufenden Gefechts separat.
