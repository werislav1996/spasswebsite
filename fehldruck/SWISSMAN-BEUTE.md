# Swissman · Waffenbeute

Die Werte gelten beim ersten Abwurf einer regulären Dienstwaffe oder einer tatsächlich gezogenen zweiten Pistole. Die Zahlen in den drei rechten Spalten sind zusätzliche Patronen. Ausgangspunkt ist jeweils das Serienmagazin.

| Posten und Modell | Geladen | Leicht | Normal | Schwer |
| --- | ---: | ---: | ---: | ---: |
| Wache, Schild, Seitenwaffe · Korrex 9 | 12 | 24 | 12 | 12 |
| Funk · Kleingedrucktes | 9 | 18 | 9 | 9 |
| Streife · Lettern 36 | 30 | 60 | 30 | 30 |
| Setzer · Setzer .44 | 6 | 12 | 6 | 6 |
| Kommandant · Setzer .44 | 6 | 12 | 12 | 6 |
| Hallenschutz · Walze 12 | 5 | 10 | 5 | 5 |
| Türbrecher · Schlussstrich | 2 | 4 | 2 | 2 |
| Deckungsschütze · Dauerauftrag | 60 | 60 | 40 | 20 |
| Jäger · Nachtrag | 7 | 14 | 7 | 7 |
| Sicherung · Spalte 5 | 20 | 40 | 40 | 20 |
| Scharfschütze · Randnotiz | 5 | 10 | 5 | 5 |

## Abwurf und Verbrauch

- [`disarm`](combat.js) trennt die Dienstmunition aus [`posts` und `heldDuty`](dienst.js) vom Erstfund. [`erstfund` und `fundreserve`](beute.js) verwenden [das Stufenprofil](swiss-profil.js) und die [Kapazität](ausruestung.js) der zulässigen Werkstattkonfiguration. Beide Hände eines Paars starten geladen. Die Reserve zählt je Magazin und bleibt durch `maxReserve` begrenzt. Der MG-Zuschlag bleibt auch beim langen Gurt fest.
- Auf Normal haben die Sicherungsposten und der Kommandant zwei Reservemagazine. Eine separat gezogene Pistole erhält den normalen Seitenwaffenvorrat. Sind die Sonderregeln aktiv, gilt für die Reserve einmal der Faktor 0,33 bei `spar` und 0,5 bei `ueberleben`. Erst das Produkt wird gerundet, mindestens eine Patrone bleibt. `ohne` ändert die Waffenbeute nicht.
- Der Fund enthält Standardmunition, beim Prisma-Verschluss Hartkern. Weitere Sorten und ein montierter Unterlauf starten leer. In den zwölf Dienstplänen gibt es keine regulären Gegner mit Granat- oder Raketenwerfern. Die Patronen eines vorhandenen Unterlaufs bleiben beim Tausch am Exemplar.
- `gun.herkunft` kombiniert die Nummer der Wache mit `drop` oder `sideDrop`. [`dropGun`](impact-teile.js) führt die Ablage beim ursprünglichen Besitzer. [`recover` und `reloadRecovered`](dienst-taktik.js) verwenden dasselbe Objekt. `gun.dienst` begrenzt den nutzbaren Teil der Munition auf den Rest, den die Wache beim ersten Verlust tatsächlich hatte. Bei laufendem Nachladen kann dessen Magazin leer sein. Ein Schuss verringert den Dienstanteil und das physische Magazin. Das Nachladen erzeugt keine Patronen.

## Aufnahme und Speicherstand

- [`greifbar`, `gather` und `take`](beute.js) verlangen eine freie Verbindung. Automatik bis 1,48 m folgt der Option für Munition. Manueller Griff bis 2,46 m, Höhenunterschied höchstens 1,32 m. Bei überlappenden Zielen schalten **X** oder **↻** zwischen Tür und Beute um. Der Hinweis zeigt beide Modelle, den Platz sowie Ladung + Reserve. **F** oder die Aktionstaste bestätigt. Eigene Ablagen bleiben von der Automatik ausgenommen.
- Ist das Modell schon vorhanden, füllt [`transfer`](weapons.js) zuerst dessen Reserve nach Sorte. Restliche Standardmunition darf weitere mitgeführte MP (Lettern 36, MP5, Mini-Uzi) oder weitere Flinten (Walze 12, Schlussstrich, Rotationsdruck) derselben Gruppe versorgen. Diese Gruppen stimmen in [Ladungsprofil](ladungsprofile.js), [Sorten](munition.js) und [Waffenklasse](trageplan.js) überein. Das ist eine Spielregel. Für Gewehre, Pistolen, Sondermunition und andere Modelle bleibt die bisherige Modellbindung bestehen. Ein noch fehlendes Modell bleibt zum Tausch vollständig verfügbar.
- Alle Empfänger teilen sich bei der Vorschau eine Kopie der Quelle, beim Griff den echten Bestand. `salvage` meldet je Empfänger nur den Zuwachs. `beutewaffe` meldet bei der ersten Übernahme vom Gegner die Summe aus beiden Ladungen und allen Reserven. Der Unterlauf hat seine eigene Bilanz.
- [`swissBeute` und `inventory`](save.js) prüfen Herkunft, doppelte Kennungen, Dienstanteil, Besitzer und Übereinstimmung mit der Erstausrüstung. [`pruefeWaffe`](waffen-bestand.js) prüft Ladung und Anbauten. Alte eindeutige Ablagen und Wiederaufnahmen erhalten beim Lesen nur die Kennzeichnung und ihren vorhandenen Dienstanteil. Bei früher bereits getauschten Exemplaren bleibt die Herkunft offen. Der gespeicherte Tausch und die Entwaffnung verhindern einen erneuten Erstfund. Bereits entwaffnetes Geleit aus Kapitel 10 bringt seine verlorene Waffe nicht nach Kapitel 11 mit.

## Prüfungen

Unter Node 24.15.0 auf Windows liefen `tests/swiss-beute.mjs`, `tests/beute.mjs`, `tests/munition.mjs` und `tests/waffenablage.mjs`. Geprüft wurden alle elf bewaffneten Postentypen auf drei Stufen, der Kommandant, Seitenwaffen, Anbauten, Familien, Teilentnahme, Rücktausch, gespeicherte Wiederaufnahme und Tür 9 in Zürich. Im Gemeinschaftshof blieben nach einer Dreiersalve 27 + 30 Patronen. Bei Entwaffnung während des Nachladens konnte die Wache nach Wiederaufnahme noch vier Schüsse abgeben. Der Fund enthielt danach 26 + 30 Patronen.

Für die Migration kann `node tests/swiss-beute.mjs <altes-fehldruck-Verzeichnis>` zusätzlich die Quellen aus `7a1d8c9` laden. Alle zwölf Kapitel behielten bei zweimaligem Laden 1 + 2 Patronen und den früheren Sondervorrat. `tests/waffenstand6.mjs` übernahm 25 Referenzstände aus `cdd5b7f`. Die zusätzlichen Regressionstests `bestand-waffen`, `mechanik-bestand`, `trommelmagazine`, `unterlauf`, `schwer`, `dienst`, `dienst6`, `dienst-trupp`, `dienst-wege` und `impact-bestand` bestanden ebenfalls. Diese Prüfungen betreffen Simulation, Speicherstände und 3D-Modelle. Browser- und Routenprotokolle stehen im Hauptbericht.
