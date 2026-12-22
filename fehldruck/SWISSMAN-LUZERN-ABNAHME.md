# SWISSMAN 05 · Die letzte Brücke

Luzern, Tag II, 04.05 Uhr · Einzelstand auf `codex/swissman-level-05-luzern` ab `7df27531db8c9d82750d2200b7fd6476bebbcb37` (PR #19). Kloten und Mittelland hatten diesen gemeinsamen Ausgangsstand. Der lokale Verweis auf origin/main zeigte bereits auf PR #20. Vor dem Schreiben wurden Status, Branch, HEAD und Worktree-Liste geprüft. Der neue Worktree war nach dem Auschecken sauber. Kein Wechsel im Hauptverzeichnis, kein Rebase, Merge oder Push.

## Veröffentlichung mit Zürich, Kloten und Mittelland

Der Veröffentlichungsbranch `codex/swissman-luzern-live-2212` übernimmt die Luzerner Änderungen aus `3fc902f` auf `cb77710a01386aa3c1e36181f097d101f5c81c5d`. Damit sind die GitHub-Stände von Zürich (#20), Kloten (#21) und Mittelland (#22) enthalten. Die nachfolgenden Vorher/Nachher-Messungen beziehen sich auf die frühere Einzelabnahme.

Der Fundplan in #22 bietet bereits einen Rückruf je Mission. Ausschliesslich Eintrag 05 nutzt dafür neu `luzernerFund(m,raum,typ)`. Der gemeinsame Code von `depotsUndExtras` einschliesslich der Mittelland-Funde, die Klotener Zuordnung und die Zürcher Ablagen bleiben unverändert. Das wurde durch Vergleich mit `cb77710` geprüft. Bei den anderen fünf gemeinsam genutzten Dateien decken sich die hinzugefügten und entfernten Zeilen genau mit dem Luzerner Einzeldiff. Die Neuverteilung ortsfester Waffen aus Zürich ist im gemeinsamen Speicherformat weiterhin auf 01 begrenzt.

Auf diesem Stand wurde `luzern-eingabe.mjs` erneut mit separatem Browserprofil und Testständen ausgeführt. Tastatur/Maus, Touch-Emulation und virtuelles Gamepad bestanden Bewegung, Sprung, Landung, Verband und Anschluss. Der Test nach dem Tod stellte Kontrollpunkt 5 wieder her.

## Bestandsaufnahme vor dem Umbau

[Begehbarkeit und Fahrzeugwege am Ausgangscommit](previews/luzern-05/bestand.svg) · [Feste Perspektiven](previews/luzern-05/vorher/). Die Aufsicht tastet `untergrund` in 0,5-m-Schritten ab. Die Wasserfläche in `umfeld` liegt durchgehend auf −0,58 m unter den Bauten. Das Blau umfasst daher auch Lücken unter rein grafischen Haus- und Steinsockeln. Die Kreuze markieren sechs Proben im sichtbaren Belag mit Ergebnis −50 (kein Boden), beispielsweise (−149, −96) vor den Arkaden und (70, 116) an der Promenade. Die Arkadensüdwand war durch Fenster und Brüstung geschlossen.

Die bisherige einzige als Brücke geführte Kette verband die Laderampe (4) schräg abwärts über die Zwischenräume am Hallensockel mit dem Ufergang (0), stieg diagonal wieder zum Kopfsteinplatz (4) und führte erst dann über das Wasser zur Marktstiege (4). Eine begehbare Holzbrücke und ein Rathaussteg fehlten. Die Alternative schickte den Spieler aus dem Kornmarkt zum Mittelpunkt der Bäckergasse (−150, −46) zurück. Erst von dort wählte `weg` den Backhof. Der zusätzliche Hin- und Rückweg durch die Konditorei in Modus 3 ist beabsichtigt.

## Zielentwurf

Oben liegt das Nordufer (−z), unten das Südufer (+z). Die Ost-West-Achse ist für den Spielverlauf gespiegelt. Der See liegt links (−x), die Strömung geht nach rechts (+x) über Kapellbrücke, Rathaussteg, Reussbrücke, Wehr und Spreuerbrücke. Am unteren Kartenrand öffnet sich die fiktive zweite Seebucht. Ein Stichbecken reicht bis zur Arkadenfront. Rathaus und Kornmarkt stehen auf der Altstadtseite. Die beiden Kirchenhauben markieren das Gegenufer. Markthalle, Fahrzeugbucht und Hangar sind für das Spiel erfunden.

Zwei Fusswege sollen den Uferwechsel vor dem Kabel ermöglichen. Der Hauptweg soll in der schmaleren Flussmitte bei x=7 queren. Der Abschleppdienst kommt getrennt über den südlichen Hof. Die Markthalle erhält einen ebenen Ladeplatz und zwei kurze Treppen mit einem nutzbaren Tiefkai dazwischen. Die südliche Rampe soll erst hinter dem Perron wieder zur Hangarebene ansteigen.

Als räumliche Vorlagen dienen der [städtische Lageplan](https://www.stadtluzern.ch/index.php/_docn/5065300/Lageplan_Altstadt_Luzern.pdf) und die Beschreibungen von Luzern Tourismus zur [Kapellbrücke](https://www.luzern.com/de/poi/kapellbruecke), den [Altstadtplätzen](https://www.luzern.com/de/poi/malerische-altstadtplaetze), der [Jesuitenkirche](https://www.luzern.com/de/poi/jesuitenkirche), dem [Reusswehr](https://www.luzern.com/de/stadt/sehenswuerdigkeiten/top-sehenswuerdigkeiten/reusswehr) und der [Spreuerbrücke](https://www.luzern.com/de/poi/spreuerbruecke).

## Gebauter Stand

[Übersichtsplan in voller Grösse](previews/luzern-05/plan.svg)

![Ufer, Höhen, Hauptweg, Alternative und Fahrzeuge](previews/luzern-05/plan.svg)

Orange und Violett zeigen die vom Weggraphen geplanten Verbindungen zwischen den Stationen. Die Linien vereinfachen die lokalen Kampf- und Ausweichbewegungen. Die grüne Runde verbindet beide Ufer und der weiss gestrichelte Tiefkai unterquert die Reussbrücke. R1 und R3 sind gelb, R2 kommt zu Fuss aus dem Materialraum. Die Ferne hinter dem Wehr ist Kulisse. Die Aufsicht zeigt den physisch nutzbaren Grund und ausgewählte Orientierungsbauten. Sie ist keine vollständige Ansicht der sichtbaren Stadt.

| Querung | Verlauf im Spiel (x, z) | Funktion |
| --- | --- | --- |
| Kapellbrücke | (−191, −37) über (−173, −14) nach (−136, 0) | 5,4 m breite überdachte Verbindung vom Kapellplatz zum Schwanenquai, neben dem achteckigen Turm bei (−179, −6) |
| Rathaussteg | (−76, −22) bis (−76, 0) | 4,2 m breiter Rückweg vom Theaterplatz zur Reussgasse |
| Reussbrücke | (7, −30) bis (7, −3,5) | 8 m breite Querung vom Kopfsteinplatz zur Marktstiege auf 4 m, darunter bei z=−26 ein separater Weg auf 0 m |
| Spreuerbrücke | x=70 hinter dem Nadelwehr bei x=55 | Abschluss der Sichtachse ohne begehbare Verbindung |
| Fahrzeugbucht | Abschlepphof, Torbogen, Rangierfeld, Brückenkopf | 9 m breite Fahrbahn, vollständig auf der Südseite, Ausstieg abseits der Fussbrücken |

Die Verbindung zum Bildwagen über den südlichen Theaterquai bleibt freiwillig. Am Ende der Alternativroute biegt der Weg vom Schiffskai am Perron vorbei unterhalb der Promenade ab. Hinter dem Betriebsgebäude steigt die Werfttreppe entlang der Kaimauer auf 4 m. Die alte, quer über den Hochweg verlaufende Diagonale entfällt. Der Eingang liegt neben dem grossen Hallentor.

### Geänderte Abschnitte für die Integration

| Gemeinsame Datei | Lokaler Eingriff |
| --- | --- |
| `swiss-plan.js` | Ein Import und `entwurf` im Fall 5. `uferplan` verbindet die vorhandenen IDs. Die zweite Wegliste führt vom Kornmarkt über Backhof, Gewölbe und Kleinmarkt weiter. Der direkte Seitenweg ab Bäckergasse bleibt. |
| `swiss-strassenraum.js` | Fall 5 ruft den örtlichen Ausbau mit den vorhandenen Helfern auf. Zwei Gitter enden am Widerlager, der Zaun am Markt entfällt. |
| `swiss-gefechtsraum.js` | Fall 5 ordnet den Billettschalter dem Alias `Ufertreppe Brücke` zu. Der alte Raumname wurde bereits zuerst in `m.rooms` gefunden. `N.Ufertreppe` bleibt der Anleger. Stände und beide Hallenumläufe bleiben erhalten. |
| `swiss-kulisse-mitte.js` | Ein Import und nur `luzern`. Anleger, Boote und Kabelei bleiben. Das neue Ufer ersetzt die alten Pauschalsockel, den runden Turm und die quer über dem Fluss stehende Häuserzeile. Eine zweite Fläche am selben Tafelgehäuse zeigt das Signal auch in Richtung Hallenstiege. |
| `swiss-kulisse-ton.js` | Eigener Zweig für 05 vor dem unveränderten gemeinsamen Senderzweig. Örtliche Quellen am Wehr, Kühlraum, in Halle und Bäckerei sowie bei den Booten. |
| `swiss-fundplan.js` | Ein Import und eine Fallunterscheidung beim Anlegen in `bauen/setze`. Nur bei 05 ändern sich Koordinaten, Raum und Phase. Reihenfolge, IDs, Typen, Mengen und Stufenfilter bleiben erhalten. |

Die vier neuen Module sind `swiss-luzern.js` für Graph, Flächen und Geländer, `swiss-luzern-bild.js` für Querungen, Kaimauern, Strömung und Silhouetten, `swiss-luzern-stadt.js` für Häuser, Gewölbe, Markt, Perron und Hangar sowie `swiss-luzern-funde.js` für Ablagen und ihre Modelle. `querung` legt die Achsen und die beiden Gehrungsversätze fest. Das gleiche Feld steuert den Bodenindex, die Brüstungskörper und die sichtbaren Bauteile. Die schrägen Brüstungen bestehen für die achsenparallele Kollision aus kurzen, überlappenden Quadern. Die Wasserfläche selbst erhält keinen Boden.

### Beobachtungen und behobene Fehler

- Die direkte Verbindung aus der Arkadenmitte traf den mittleren Pfeiler. Die neue Achse führt durch das Nachbarjoch und knickt vor dem Treppengeländer ab. Sechs Joche wurden quer geprüft.
- An der Fischlände endete das Geländer zuerst mitten auf der Lauflinie bei (38, −45,8). Der Antritt liegt jetzt bei x=33, vor der Treppe bleibt ein ebener Richtungswechsel. Die Enden am Holzknick werden mit dem halben Richtungswinkel verschnitten.
- Die Strassenprobe fand einen überlappenden Gitterabschluss, zwei in den Schwanenquai ragende Kirchenbauteile und einen durchlässigen Laubenpfeiler. Gitter und Kirche sind zurückgesetzt, der Pfeiler hat seinen eigenen Körper. Danach meldete `swiss-strassen.mjs` bei 77 347 Luzerner Proben keine verbleibenden Kandidaten.
- Die alte Tafel war von der Hallenstiege aus eine schwarze Rückwand. Vorder- und Rückseite benutzen jetzt beide das bestehende `signaltafel` mit echtem `teilbild` und Signalpegel. Der freie Anschluss liegt unverändert bei (24, 4, 16).


## Einzelabnahme vom 22. Dezember 2026

### Wege und Zeiten

Aus `fehldruck/` mit Node 24.15.0. Die erste Zeile lief vor dem Umbau, die beiden letzten auf dem Luzerner Stand. `spielen` steuert Martin über Eingaben mit dem regulären Spielschritt von 1/120 s. Die Wegtests, Gegner und Abschlussbedingungen blieben unverändert.

```sh
node tests/swiss-weg.mjs 5 0,1,2,3 normal
node tests/swiss-weg.mjs 5 0,1 easy,normal,hard
node tests/swiss-weg.mjs 5 2,3 normal
```

| Weg | Stufe | Vorher · m | Vorher · s | Nachher · m | Nachher · s | Phasen nachher |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 0 Hauptweg | easy | – | – | 858,9 | 260,34 | 6/6 |
| 0 Hauptweg | normal | 838,1 | 257,36 | 858,9 | 261,06 | 6/6 |
| 0 Hauptweg | hard | – | – | 858,8 | 261,82 | 6/6 |
| 1 Alternative | easy | – | – | 829,1 | 251,53 | 6/6 |
| 1 Alternative | normal | 820,5 | 251,87 | 829,2 | 250,34 | 6/6 |
| 1 Alternative | hard | – | – | 829,2 | 251,67 | 6/6 |
| 2 Sprint | normal | 897,4 | 159,80 | 918,1 | 163,03 | 6/6 |
| 3 Konditorei und Mehllager | normal | 1 115,1 | 335,72 | 1 103,4 | 332,07 | 6/6 |

Striche stehen für fehlende Vorher-Läufe. Die älteren Vergleichswerte aus `SWISSMAN.md` (833,1 m in 4:05, 817,5 m in 4:00, Sprint 2:40) waren auf der gemeinsamen Basis nur näherungsweise reproduzierbar. Die Messung erfasst auch Gefechte und die tatsächlich benötigte Sendezeit. Alle acht neuen Läufe meldeten 0 s Ruhe. Es gibt keine Wartezeit zur Angleichung.

Der Hauptweg führt durch die Arkaden, über den Kornmarkt, durch die Markthalle und über den Tiefkai zum Bildwagen. Nach der Sendung geht es über Kehrplatz, Zollhalle, Perron und Promenade zum Seehangar. Die Alternative zweigt nach dem Kornmarkt direkt zum Backhof ab und erreicht über Gewölbe, Kleinmarkt und Kopfsteinplatz die Hallenstiege. Vom Bildwagen geht es über Brückenkopf, Kaiweg und Schiffskai zur Hangarrampe. In Modus 3 sind Konditorei und Mehllager von beiden Seiten erreichbar.

### Ufer, Landungen und Verfolgung

| Ausgeführter Test | Ergebnis |
| --- | --- |
| `node tests/luzern-bruecken.mjs` | 7 837 Boden- und Standproben einschliesslich Randspuren, aller sechs Joche, Diagonalen, Brunnen und Pfeiler. Wasserstichproben auf beiden Höhen ohne Boden. Auf (7, −26) blieb Martin unten auf 0 m und oben auf 4 m. Der zusätzliche Durchlauf mit Eingaben bis zum Abschluss dauerte 560,37 s auf 1 896,5 m. Vor dem Anschluss ging es über die Holzbrücke nach Süden und über den Rathaussteg zurück. Nach der Sendung gelang die umgekehrte Runde. |
| `node tests/luzern-spruenge.mjs` | 17 zu Fuss erreichte Situationen, je gerade, diagonal, seitlich und rückwärts aus einer Kopie desselben Spieltakts. Alle 68 Landungen mit Boden, freiem Körper und anschliessendem Weg aus der Ecke. Enthalten sind Boot, Treppen, Pfeiler, Brunnen, Stand, Kiste, Brücken, Laderampe und Hangarrampe. Der Test gibt Start, Landung, Boden und Hindernis bei einem Fehler aus. |
| `node tests/luzern-verfolgung.mjs` | Zwei isolierte Anordnungen mit je einem Posten am Nordende und Martin 4 m voraus. Alle Gegner aktiv. Nach Sichtkontakt nur Bewegungseingaben. Der Verfolger lief im Kampf über den Knick und am anderen Ufer weiter (27,10 s), am Rathaussteg nach 13,175 s. Die Schritte blieben auf Boden. Zusätzlich wurden die KI-Wege je Brückenfeld in beiden Richtungen abgefragt. |

Die Verfolgungsprobe drosselt den Spieler bei mehr als 13 m Abstand. Im Vorversuch mit durchgehendem Sprint verlor der Posten am Holzknick die Spur und war nach 55 s bei (−176,39, 4, −18,50) auf dem Rückweg. Die Stichproben belegen die Querung bei laufender Verfolgung. Sie garantieren keinen dauernden Sichtkontakt. Ein globales Feststecken nach der Landung liess sich hier nicht reproduzieren.

### Bildwagen und Spielstände

`tests/luzern-einsatz.mjs` lief mit getrennten Speicherverzeichnissen. Der Vorher-Export wurde auf dem Ausgangsstand beim Spielen erzeugt. Die sieben Originalstände dienen lokal als Vergleich und gehören nicht zum Repository. Für einen neuen Lauf auf einem anderen Rechner lässt sich `--alt` weglassen. Dann entfällt der Versionsvergleich.

```powershell
node tests/luzern-einsatz.mjs --alt "$env:TEMP\luzern-05-stand" --export "$env:TEMP\luzern-05-neu"
```

- **Bedienung.** Im Raster rund um den Schaltpunkt stimmte `handgriff` mit der Distanz unter 3,6 m und der freien Sicht auf +1,15 m überein. Innerhalb des Radius lagen 896 freie und 0 verdeckte Standpunkte. Die Bucht enthält keine Wand innerhalb der Greifdistanz. Für eine isolierte Kontrollprobe von `handgriff` diente deshalb das Aggregat im Seehangar als Trennung. Nur in dieser Abfrage zeigte der Schaltpunkt auf (175,52, 4, 109). Bei je 2,57 m Abstand war die Aktion auf der offenen Seite verfügbar und hinter dem Blech gesperrt. Während der Probe lief kein Spieltakt. Danach galt wieder der Originalknoten. Auch die separate Negativprobe zur Störung nutzte die Blechwand. Trotz 1,237 m Abstand zum Posten F/27 war `stoert` auf der Gegenseite falsch.
- **Gegenwehr.** Nach einmaligem Anschluss nutzt der normale Wegtest den Umlauf Brückenkopf → Bildwagen → Kehrplatz → Bildwagen, solange die Sendung läuft. In einem getrennten Lauf ging Martin zur Zollhalle und zum Perron. R3/39 erreichte nach 23,575 s das Kabel. Bei Kontakt waren horizontal weniger als 1,24 m, vertikal weniger als 0,38 m und freie Sicht gegeben. Der Fortschritt blieb 3 906 Takte (32,55 s) bei 36,2564 %. Nach 56,125 s war der Kontakt gelöst und der Bereich sicher. Die Sendung endete im selben Takt ohne erneute Aktion. Die Meldungen für Anschluss und Hangar kamen je einmal. Unter Gefahr wurde die Steigung von 1/65 pro Sekunde geprüft. Ein durchgehend gefährdeter Lauf von exakt 65 s wurde nicht gemessen.
- **Sicherer Bereich.** Mit regulären Schüssen wurden vor dem Anschluss der Bildwagen und R3 ausser Betrieb gesetzt und der Platz gesichert. Die Übertragung endete beim ersten Arbeitstakt. Die gemeinsame Funktion `handgriff` bindet die Buchse an den Ortsknoten und prüft den Fahrzeugschaden nicht. Dadurch bleibt das Kabel auch bei ausgeschaltetem Bildwagen benutzbar. Dieses bestehende Verhalten bleibt offen für eine gemeinsame fachliche Entscheidung.
- **Verstärkung.** Die sechs Abschnitte enthalten weiterhin 4, 6, 6, 5, 4 und 5 Personen. R1 erreichte die Haltekante vom Busrondell in 5,417 s mit drei Ausstiegen, R3 den Brückenkopf über Torbogen und Rangierfeld in 12,258 s mit vier Ausstiegen. Beide Türen öffneten vollständig. Auf der freien Strecke gab es keinen Nothalt. Martin konnte R3 auf dem Rangierfeld zum Nothalt bei x=2,774 und z=27 zwingen und an der offenen Tür zurück zum Bildwagen und Kehrplatz laufen. R2 behielt den Materialraum als Ausgangsort.
- **Abschluss und Laden.** Der vorzeitige Hangarbesuch blieb in Phase 4. Rückweg und Anschluss waren möglich. Altstände der Kontrollpunkte 2 bis 5 sowie vor, während (3 %) und nach der Sendung liessen sich laden und einen Spielschritt fortsetzen. Phase, Signal, Vorrat, Mannschaftsstärke und Konvoi stimmten mit den gespeicherten Werten überein. Es gab genau einen Bildwagen. Die neuen Stände enthalten zusätzlich den echten Kabelkontakt, der nach dem Laden weiter blockierte. Tod und Wiederholen ab Kontrollpunkt 5 erhielten Anschluss und Vorrat. Der reguläre Bericht hatte sechs Abschnitte. Nächste Mission und erneutes Laden ergaben beide `swiss06`.


### Vorräte und Waffen

`node tests/luzern-funde.mjs` prüfte 63 Kombinationen von Fund und Schwierigkeit. Die Summen gelten für die Startbewaffnung MP5 und SG 550.

| Stufe | Ablagen | Gesundheit | Schutz | Munition |
| --- | ---: | ---: | ---: | ---: |
| easy | 24 | 435 | 174 | 805 |
| normal | 21 | 360 | 150 | 540 |
| hard | 18 | 190 | 106 | 336 |

Die alten Depotnamen bleiben als Speicherkennungen erhalten. Der Fundplan nennt den tatsächlichen neuen Raum. Verbände, Schutz und Munition verteilen sich auf die Arkaden- und Backhofseite, das Hallenumfeld, den Materialraum und beide Ausgänge zum See. Die letzte medizinische Reserve liegt am gemeinsamen Zugang der Hangarrampe. Der nächste Versorgungspunkt ist mehr als 6 m vom Kabel entfernt. Die Gegenstände liegen auf Bodenniveau in offenen Behältern oder vor den Beschlägen. Das entspricht den bestehenden Höhen der Modelle und der Greifpunkte. Es gibt keine erhöhten Regal- oder Hakenfunde.

Für jeden Fund wurden eine freie Ausgangsposition und ein kleiner Fehlbestand im Test eingerichtet. Sicht, manuelle Teilentnahme und Restmenge nach dem Laden liefen über die regulären Funktionen. Ein weiterer Lauf führte ab dem Bootssteg mit tatsächlichem Schaden zur automatischen Ersten Hilfe. Automatische Munition in der Bäckergasse sowie gesperrter Zugriff durch die verglaste Aussenwand, durch eine Transportkiste und vom falschen Geschoss bestanden ebenfalls.

**Offene gemeinsame Schnittstelle für feste Zusatzwaffen.** Im Koffer an der Laderampe und im Dienstspind der Zollhalle gibt es je nach Stufe Versorgung. Das Gewehr (`rifle`, C/14) und das Maschinengewehr (`lmg`, E/21) stammen aus der bestehenden Beute der dort eingesetzten Posten. Der tatsächliche Ablageort hängt vom Gefecht ab. In den beiden isolierten Tests begann Martin nahe beim jeweiligen Posten. Schüsse erzeugten die Beute. Tausch, Aufnahme der bisherigen Waffe in den Beutebestand, Schuss, Nachladen und Wiederherstellen aus einem Spielstand gelangen mit beiden Waffen.

Für ortsfeste Waffen müsste `swiss-einsatz.js::vorbereiten` zusätzlich zum leeren `s.items` eine dauerhafte Zuordnung anlegen. In `mission.js::focus` und der Übernahme per `take` ist die SWISSMAN-Waffenbeute über `e.drop` und `e.sideDrop` an Personen gebunden. Die Darstellung bräuchte denselben Orts- und Entnahmezustand. `save.js::pruefeSwissBestand` prüft mit `inventory` ein leeres Gegenstandsverzeichnis und mit `swissBeute` die Beute pro Person. Diese gemeinsamen Stellen wurden nicht geändert. Es wurden keine erfundenen Posten oder unspeicherbaren Waffen eingefügt.

### Eingaben, Ton und weitere Prüfungen

Der eigene Server lief im Repository-Stamm mit `python fehldruck/serve.py --port 8221`. Die Browserproben nutzen Playwright mit Chromium in getrennten, flüchtigen Kontexten. Der Treiber lädt Playwright aus Node oder aus dem installierten Python-Paket. Aus `fehldruck/` lief nach dem Export der neuen Stände folgender Aufruf.

```powershell
node tests/luzern-eingabe.mjs "$env:TEMP\luzern-05-neu" 8221
```

Tastatur und Maus (Ziehen, W, Leertaste, F), emulierter Mehrfingertouch über Chromium und ein virtuelles Standard-Gamepad (Achsen und Tasten 4/0) führten jeweils Bewegung, Sprung, Landung, Verbandsaufnahme und Anschluss aus. Der Browser rechnete kontrollierte Spieltakte mit der normalen Eingabeverarbeitung. Nach dem Tod stellte `retry()` Kontrollpunkt 5 mit demselben Sende- und Entnahmestand wieder her. Es gab keinen Gerätetest mit echtem Touchscreen oder Controller.

Die Holzquerung meldet Holz für die Schritte. Die Platzwege nutzen Stein und das Gewölbe den Raumklang `tube`. Die neuen Quellen benutzen örtliche Pegel oder einzelne zeitlich getrennte Geräusche im Kulissenton. Sie senden kein Spielereignis an die KI. `vaultVent` am Bildwagen und `swissBeweis` nach der Sendung bleiben im gemeinsamen Zweig. Der Einsatztest erfasst die aktiven Tonquellen an elf Hörpositionen und die Raumtypen am Holzknick und im Gewölbe. Das Wehr war am flussnahen Stand aktiv und am Bootssteg stumm. Ein Hörvergleich auf Lautsprechern oder Kopfhörern steht aus.

| Bestehender Test unter `tests/`, jeweils mit `node` | Ergebnis |
| --- | --- |
| `swiss-fundorte.mjs` | 675 Funde in 36 Plänen, einschliesslich Speichern und Laden |
| `swiss-geometrie.mjs` | 40 Arme, 1 078 m, 138 Profile, 112 Elemente |
| `swiss-einrichtung.mjs` | 2 001 Einrichtungen |
| `swiss-strassen.mjs` | in Luzern 758 Elemente und 77 347 Proben, kein verbleibender Kandidat |
| `swiss-schall.mjs` | automatisierte Schallprüfung erfolgreich |
| `swiss-welt.mjs` | 12 Welten und 23 Einstellungen |


## Bildvergleich und Leistung

Die Fotoprobe startet eine frische Mission 05 mit Bewaffnung und Posten. Sie setzt nur für die Aufnahmen den Standort und die Blickrichtung. Das Desktop-HUD ist ausgeblendet. Beide Versionen verwenden dieselben Koordinaten, Augenhöhe (1,65 m über dem Standpunkt), Blickwinkel und Auflösung. Bei neuen Brücken liegt die Vorher-Kamera teils über dem damals unzugänglichen Wasser. Alle Nachher-Positionen wurden auf Boden und freien Stand geprüft. Die Bilder zeigen keine gespielte Abfolge.

Die ersten Motive wurden vor dem Umbau aufgenommen. Für ergänzte Blickwinkel und korrigierte Standorte lädt der Treiber die sechs geänderten Dateien mit `git show 7df2753:fehldruck/…` im lokalen Browser aus dem Ausgangscommit. So lassen sich auch die Vorher-Ansichten in diesem Worktree wiederholen. Die Aufsicht entstand auf dem jeweiligen Stand aus dem Bodenindex. Der Planbefehl erzeugt auf dem fertigen Branch nur die neue Aufsicht.

```sh
node tests/luzern-plan.mjs
node tests/luzern-bilder.mjs vorher 8221
node tests/luzern-bilder.mjs nachher 8221
```

![Treppe, beleuchtete Bögen und Turm vom Boot aus](previews/luzern-05/nachher/01-boot.jpg)

Am Boot liegen die helle Treppe und der obere Absatz vor der Bogenreihe. Am Kornmarkt ist der freie Platz neben dem Brunnen erkennbar. Der geschlossene Stand verdeckt in Motiv 03 einen Teil der gegenüberliegenden Platzkante. Motiv 19 zeigt die Rathausseite. Am Knick führt der Dachstuhl den Blick zum anderen Widerlager. Am Südufer liegen der Rückweg zum Dach und der Wasserturm nebeneinander. Das ist eine Sichtprüfung der festen Bilder. Eine unabhängige Orientierungsprobe mit ortsunkundigen Spielern fehlt.

| Motiv | Ausgangsstand | Luzern |
| --- | --- | --- |
| 01 · Bootssteg und Kaimauer | [Vorher](previews/luzern-05/vorher/01-boot.jpg) | [Nachher](previews/luzern-05/nachher/01-boot.jpg) |
| 02 · Unter der Egg | [Vorher](previews/luzern-05/vorher/02-egg.jpg) | [Nachher](previews/luzern-05/nachher/02-egg.jpg) |
| 03 · Kornmarkt | [Vorher](previews/luzern-05/vorher/03-markt.jpg) | [Nachher](previews/luzern-05/nachher/03-markt.jpg) |
| 04 · Bäckergasse und Backstube | [Vorher](previews/luzern-05/vorher/04-backstube.jpg) | [Nachher](previews/luzern-05/nachher/04-backstube.jpg) |
| 05 · Ausgang der Markthalle | [Vorher](previews/luzern-05/vorher/05-halle.jpg) | [Nachher](previews/luzern-05/nachher/05-halle.jpg) |
| 06 · Holzquerung vom Nordufer | [Vorher](previews/luzern-05/vorher/06-holz.jpg) | [Nachher](previews/luzern-05/nachher/06-holz.jpg) |
| 07 · Kabelseite des Bildwagens | [Vorher](previews/luzern-05/vorher/07-kabel.jpg) | [Nachher](previews/luzern-05/nachher/07-kabel.jpg) |
| 08 · Abschleppzufahrt und Torbogen | [Vorher](previews/luzern-05/vorher/08-tor.jpg) | [Nachher](previews/luzern-05/nachher/08-tor.jpg) |
| 09 · Rückblick vom Schiffskai | [Vorher](previews/luzern-05/vorher/09-kai.jpg) | [Nachher](previews/luzern-05/nachher/09-kai.jpg) |
| 10 · Hangarzugang | [Vorher](previews/luzern-05/vorher/10-hangar.jpg) | [Nachher](previews/luzern-05/nachher/10-hangar.jpg) |
| 11 · Knick der Holzbrücke | [Vorher](previews/luzern-05/vorher/11-knick.jpg) | [Nachher](previews/luzern-05/nachher/11-knick.jpg) |
| 12 · Rathaussteg | [Vorher](previews/luzern-05/vorher/12-rathaussteg.jpg) | [Nachher](previews/luzern-05/nachher/12-rathaussteg.jpg) |
| 13 · Wehr und Spreuerbrücke | [Vorher](previews/luzern-05/vorher/13-wehr.jpg) | [Nachher](previews/luzern-05/nachher/13-wehr.jpg) |
| 14 · Kehrplatz | [Vorher](previews/luzern-05/vorher/14-kehrplatz.jpg) | [Nachher](previews/luzern-05/nachher/14-kehrplatz.jpg) |
| 15 · Unterer Ufergang | [Vorher](previews/luzern-05/vorher/15-rampe.jpg) | [Nachher](previews/luzern-05/nachher/15-rampe.jpg) |
| 16 · Südufer mit Wasserturm | [Vorher](previews/luzern-05/vorher/16-suedufer.jpg) | [Nachher](previews/luzern-05/nachher/16-suedufer.jpg) |
| 17 · Anmarsch vom Brückenbogen | [Vorher](previews/luzern-05/vorher/17-anschluss.jpg) | [Nachher](previews/luzern-05/nachher/17-anschluss.jpg) |
| 18 · Blick vom Absatz zum Boot | [Vorher](previews/luzern-05/vorher/18-anleger.jpg) | [Nachher](previews/luzern-05/nachher/18-anleger.jpg) |
| 19 · Rathaus und Platzkante | [Vorher](previews/luzern-05/vorher/19-rathaus.jpg) | [Nachher](previews/luzern-05/nachher/19-rathaus.jpg) |
| 20 · Bogengang unter der Reussbrücke | [Vorher](previews/luzern-05/vorher/20-bogengang.jpg) | [Nachher](previews/luzern-05/nachher/20-bogengang.jpg) |
| 21 · Überblick vom Theaterquai | [Vorher](previews/luzern-05/vorher/21-querung.jpg) | [Nachher](previews/luzern-05/nachher/21-querung.jpg) |
| 22 · Anmarsch von der Hallenstiege | [Vorher](previews/luzern-05/vorher/22-hallenstiege.jpg) | [Nachher](previews/luzern-05/nachher/22-hallenstiege.jpg) |
| 23 · Zollhalle zum Perron | [Vorher](previews/luzern-05/vorher/23-zoll.jpg) | [Nachher](previews/luzern-05/nachher/23-zoll.jpg) |

**Touchansichten mit HUD** · [Bootssteg](previews/luzern-05/nachher/mobil-01-boot.jpg) · [Kabelseite](previews/luzern-05/nachher/mobil-07-kabel.jpg) · [Holzknick](previews/luzern-05/nachher/mobil-11-knick.jpg)

### Bildzeit in Millisekunden

Median von neun Aufrufen je Blick nach einem Aufwärmbild. Gemessen wurde `render(0)` mit synchronisierendem `gl.readPixels` unter Chromium mit ANGLE/SwiftShader. Der identische Spielzustand steht still. Die Synchronisation, Software-Rasterung und sonstige Rechnerlast beeinflussen die Bildzeit erheblich. Die Werte erlauben keine FPS-Prognose für eine Grafikkarte oder ein Telefon.

| Blick | Desktop vorher 1152 × 648 | Desktop nachher 1152 × 648 | Änderung | Touch nachher 844 × 390 |
| --- | ---: | ---: | ---: | ---: |
| Bootssteg | 578,4 | 715,3 | +23,7 % | 448,9 |
| Kabelseite | 691,0 | 860,1 | +24,5 % | 511,4 |
| Holzknick | 703,4 | 730,7 | +3,9 % | 453,2 |

Die zusätzliche Geometrie kostet in diesen Messungen vor allem am Anleger und am Bildwagen Zeit. Wiederholte Teile nutzen den vorhandenen instanzierten Geometrieaufbau. Die drei Wassergruppen bewegen sich getrennt. Bei niedriger Detailstufe entfällt die Gruppe mit den ruhigen Hafenreflexen. Boden, Kollisionskörper und Ziele bleiben erhalten. Eine mobile Vorher-Messung und Messungen mit Hardwarebeschleunigung fehlen. Für die Beurteilung der Spielbarkeit auf Zielgeräten bleibt dieser Vergleich offen.

Rohmessungen · [Desktop vorher](previews/luzern-05/vorher/desktop.json) · [Desktop nachher](previews/luzern-05/nachher/desktop.json) · [Touch emuliert](previews/luzern-05/nachher/mobil.json)

## Abgrenzung und spätere Integration

Der Diff gegen `7df27531db8c9d82750d2200b7fd6476bebbcb37` umfasst sechs geänderte gemeinsame Dateien und 67 neue Dateien unter `fehldruck/` (vier Module, acht Tests, ein Bericht, zwei Pläne, 49 Bilder, drei Messdateien). Geprüft wurden `git status --short`, `git diff --check` und der vorgemerkte Diff einschliesslich aller neuen Dateien mit `git diff --cached --check 7df2753`. Die beiden SVG-Dateien liessen sich als XML lesen. Alle lokalen Berichtslinks und die Abmessungen der 49 Bilder wurden überprüft.

Die Einzelprüfung beginnt in Luzern. Sie umfasst das reguläre Erreichen und Laden des Einstiegs von 06. Der Übergang aus einer durchgespielten Mission 04 und der Flug in 06 wurden in diesem Lauf nicht gespielt. Die Vergleichsstände stammen aus dem automatisierten Normal-Lauf. Weitere historische Nutzerspielstände standen nicht zur Verfügung.

Für die gemeinsame Abnahme erst die Bewegungskorrektur von 01 und dann 02, 03, 04 und 05 abschnittsweise integrieren. Imports, benachbarte Missionsfälle und die fünf Fundlisten jeweils einzeln vergleichen. Dabei die lokalen Anschlüsse der anderen Levels erhalten. Keine vollständige gemeinsame Datei aus einem Einzelbranch übernehmen.

Danach den Kampagnenlauf vom Zürcher TV über Kloten, beide Fahrzeuge im Mittelland und die Aufnahme in Meggen bis zum Luzerner Bootssteg spielen. Beide Luzerner Wege, Kontakt und Fortsetzung am Kabel sowie den Übergang zu 06 wiederholen. Die Sprünge in allen fünf Levels erneut prüfen. Die Sendung in Bern wegen der gemeinsamen Senderfunktionen separat durchspielen. Diese kombinierte Abnahme ist ausstehend.
