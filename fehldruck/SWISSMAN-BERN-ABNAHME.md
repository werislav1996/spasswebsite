# Eidgenosse · Abnahme Bern

**Stand vom 22. Dezember 2026** · Tag III, 09.40 Uhr · Bern, Medienquartier

## Integration von Kapitel 13 auf dem Stand der Kapitel 1 bis 12

Der Veröffentlichungsbranch `codex/swissman-bern-live-2212` baut auf `1478a67c58e301caae1e76703fb28dbd63e367b2` auf. Das war der von GitHub Pages ausgelieferte Stand nach PR #31 mit Stahlgewitter. Die Änderungen aus `6e36f2b` wurden in einem eigenen Worktree integriert. Im Menü gilt jetzt **08 Adlerauge → 09 Réduit → 10 Weisser Tod → 11 Schwarzer Himmel → 12 Stahlgewitter → 13 Eidgenosse**. Bern bleibt intern `swiss12`, Adlerauge bleibt `swiss13`.

- Gegenüber PR #31 stimmen die hinzugefügten und entfernten Zeilen der sieben gemeinsam berührten Spielmodule exakt mit dem ursprünglichen Bern-Patch überein. In `swiss-plan.js`, `swiss-bau.js` und `swiss-kulisse-ton.js` wurden die neuen Importe, der Thuner Personalgang und die Klangquellen der vorangehenden Kapitel erhalten. Die sieben neuen Bern-Module sind identisch mit dem Kartenstand. Die Dateien für Reihenfolge, Atlas, Speicherlogik und die einzelnen früheren Kapitel bleiben unverändert.
- Vergleich in getrennten Node-Prozessen mit demselben Zufallsstart und derselben Kapitelreihenfolge. Die serialisierten Karten aus `karte` sowie Spielbeginn und Fundorte aus `newGame` und `fundorte` stimmten für alle zwölf bisherigen Kapitel auf Easy, Normal und Hard mit PR #31 überein. Allein Bern weicht ab.
- Die integrierte Prüfung verwendet Port 8249. Die vollständige Kampagne mit `node fehldruck/tests/swiss-folge.mjs` und die sechs separaten Normal-Läufe mit `node fehldruck/tests/bern-runden.mjs ABCDEF` erreichen das Ende. In den sechs Bern-Läufen sind die Messwerte der untenstehenden Tabelle reproduziert.
- Beide Aufrufe von `tests/bern-eingabe.mjs 8249` mit und ohne `--thun` bestehen. Nach «Weiter / 13 Eidgenosse» steht Martin am Aareufer ohne Thuner Fahrzeug oder Geleit. Die Freigabe `freigabe.v2` steht auf Rang 13 mit offenem Ende. Erst der Berner Schlussbericht setzt den Abschluss. Tastatur/Maus, emuliertes Gamepad und Touch wurden erneut geprüft. Die Bilder und JSON-Dateien im Ordner `bedienung` sowie der Bericht im Video zeigen den integrierten Stand.
- `tests/swiss-adlerauge-speicher.mjs`, `tests/bern-funde.mjs` mit 16 alten Berner Referenzständen und `tests/thun-bestand.mjs nachher` mit den 13 vorhandenen Thuner Testständen bestehen. Ein früherer Rang 12 schaltet Bern frei. Ein alter Abschluss bleibt erhalten und Adlerauge lässt sich freiwillig nachholen.
- Die gemeinsame Prüfung `tests/swiss-fundorte.mjs` berücksichtigt nach PR #31 bereits erhöhte Ablagen in vier Karten. Für Bern kommt derselbe Test auf tragenden Körper, Fläche und Bodenhöhe hinzu. Die bisherigen Kapitel und Sollwerte bleiben erhalten. Alle 675 geprüften Fundorte über 36 Pläne bestehen. Die frühere Meldung zum Waldtor weiter unten gehört zur ursprünglichen Vergleichsbasis.
- Auch die lokalen Boden-, Kanten-, Altstadt-, Ton-, Signal- und WebGL-Sichtprüfungen sowie `swiss-welt.mjs` und `swiss-dienst-sender.mjs --isoliert` bestehen. Zwei ergänzende Prüfungen melden auf PR #31 und dem integrierten Stand identische Fehler. `swiss-geometrie.mjs:108` zählt 114 Profile bei einer Mindestzahl von 130. `swiss-einrichtung.mjs:80` meldet in `swiss10` die Presse in der Reprografie. Beide Tests bleiben unverändert.
- Die zwei festen Berner Zusatzwaffen bleiben offen. Auf dem integrierten Stand gibt es feste Swissman-Waffen in Zürich und Thun. Bern bleibt von der Bestandsprüfung dafür ausgeschlossen.

Die folgenden Abschnitte dokumentieren den ursprünglichen, isolierten Kartenauftrag vor der Integration. Die damalige Anzeige als Kapitel 12, die früheren Testfehler und die damalige Liste noch ausstehender Integrationsprüfungen beziehen sich auf PR #26. Für neue Vorher-Aufnahmen nutzt `tests/bern-bilder.mjs` nun PR #31 als kompatible Vergleichsbasis.

## Ursprüngliche Kartenabnahme auf PR #26

Die beiden Wege führen vom Aareufer bis zum regulären Bericht. Der Anschluss funktioniert von allen drei Seiten. Ein echter Eingriff am Kabel hält die Sendung an. Nach dem Gegenstoss geht sie am erreichten Stand weiter.

## Ausgangslage und Abgrenzung

- Eigener Worktree `spasswebsite-bern-13`, Branch `codex/swissman-level-13-bern`, Basis `4f18ab35fbde24a53579fba07ea1dddeb0116f72` (PR #26). Der Referenzstand `37f8147e51de6f7df9319dd337165f47ecc5c36b` (PR #24) ist Vorfahr. Vor dem Schreiben Status, Branch, HEAD, Worktrees, Remote-Stand und Suchanker geprüft. Der Ausgangsbaum des neuen Worktrees war sauber. Bestehende Arbeitsverzeichnisse blieben unberührt.
- Eigener lokaler Server unter <http://127.0.0.1:8229/fehldruck/>, temporäre Chromium-Profile und getrennte Testdaten. Weder Merge, Rebase, Push noch Deployment. Alle Pfadangaben in den folgenden Abschnitten beziehen sich auf `fehldruck/`, die Befehle am Schluss auf den Repository-Stamm.
- Die Basis enthält weiterhin **11 Stahlgewitter → 12 Eidgenosse → Ende**. Intern gilt `swiss11 → swiss12 → null`. Der Kartenaufruf 12 lädt nachweislich Eidgenosse. `swiss13` ist für Adlerauge reserviert. Die Nummer 13 in den Arbeitsnamen bezeichnet den vorgesehenen Rang nach Integration von Auftrag 08.
- Die Aare, die Matte, das Senkeltram, der Markt und der Uhrturm sind räumlich verdichtete Spielmotive. Medienhaus und Druckerei Morgenrot sind fiktiv.

## Änderungen und gemeinsame Suchanker

| Datei | Eingriff und Grenze |
| --- | --- |
| `swiss-plan.js` | Drei lokale Importe und `case 12` zwischen dem bestehenden `K(4,0,0,12,…)` und `Z('Aareufer','Blick auf die Druckerei',…)`. Zweiter Guide direkt über Hofgasse. Die Liftfahrt `R('lift','Uferlift\|Laubenausgang',3.4,'cable')`, Fall 11 und `default` bleiben erhalten. |
| `swiss-kulisse-ende.js` | Lokale Importe und `bern(k,m,c,bewegt,stadt)`. Die bisherigen Bern-Funktionen `morgenrot` und `abfahrt` stehen nun in `swiss-bern-medienhaus.js`. Beim Zusammenführen die Importzeilen und die Grenze unmittelbar hinter dem Thuner `werk` prüfen. `oberland`, `flugplatz`, `werk` und Dispatcher `ende` bleiben erhalten. |
| `swiss-bau.js` | `atmosphaere[12]` mit Passage als `tube` und `if(m.n===12)m.start.yaw=1.13` für die erste Sicht auf Lift, Mauer und Treppe. |
| `swiss-anbauten.js` | Import und `bernAblagen(m)` nach dem bestehenden Rundgang Publikumsfoyer, Presselounge, Maske, Terrassentreppe in Fall 12. |
| `swiss-dienstplan.js` | Nur der Fensterposten in `posten[12]` startet in einer begrenzten Fensterbucht. Die gespeicherte Herkunft bleibt Dachatelier. `ersatz[12]` unverändert. |
| `swiss-fundplan.js` | Nur Ortsfunktion im bisherigen letzten Berner Block mit Passage, Bühne und Hofeingang. Beim Anfügen von Adlerauge auf die richtige Liste achten. |
| `swiss-kulisse-ton.js` | Nur `n===12` bei `swissNachricht`. Wasser, Wind, kurzes Geschirrgeräusch aus vorhandenen Klängen und einmalige Glocke beim Öffnen des Wagens am Endhalt. Gemeinsame Bedingungen für Luzern und Bern bei `swissBeweis` und `swissPresse` erhalten. |

Neue Ortsdateien und ihre Aufgaben

- `swiss-bern-markt.js` und `swiss-bern-altstadt.js` mit `altstadtPlan`, `matte`, `laubengasse`, `brunnen`, `passage`, `handwerk`, `endhalt` und `uhr`. Die Ladenfelder, Pfeiler und Durchlässe teilen ihre Masse. Ein Uhrturm bei −49 / 162 zeigt auf beiden Seiten 09.40 Uhr. Der Zytbogen am Lift bleibt ein Durchgang.
- `swiss-bern-wege.js` und `swiss-bern-hof.js` mit `bernWege`, `kette`, `sockel`, `stiegen`, `atelier`, `fluegel` und `hof`. Gerade Podestkanten, gesicherte Treppenseiten, Modellwerkstatt und Anlieferung. Die mit `nurWeg` markierten Kanten führen weiterhin Bewegung und Dienst. Das lokale Treppenbild übernimmt dieselben Kanten.
- `swiss-bern-saal.js` und `swiss-bern-medienhaus.js` mit `medienbau`, `saal`, `regie`, `foyer`, `terrasse`, `morgenrot` und `abfahrt`. Bauliche Deckung, Saalumbau, Bühnenrahmen, gesicherte Dachkante und bewegte Schlusskulisse. Die Vorderseite und die Holzrahmen beziehen sich auf das im Ausgangsstand verfügbare Thuner Motiv.
- `swiss-bern-funde.js` mit `bernAblagen` und `bernFundbild` koppelt Auflage und Griff an denselben Träger.

Der letzte bestehende Atlasblock `swiss-atlas.js` mit `id: swiss12`, die Ergebnistexte und die gemeinsame Physik, KI, Fahr-, Sender-, Beute-, Speicher- und Abschlusslogik sind unverändert.

## Grundriss und Höhen

[Höhenschnitt der Laufwege](previews/bern-13/hoehenschnitt.svg) · Koordinaten im Text in der Reihenfolge x / z / y, Längen in Spielmetern.

Das Aareufer bleibt bei −251 / 142 / 0. Beide Lifthalte liegen bei −222 / 142, unten auf 0 und oben auf 12. Die obere Decköffnung bleibt mit ungefähr ±1,77 m in x und ±1,88 m in z frei. Schacht und Türen kommen aus `swiss-fuhrpark.js` und `swiss-cockpit-modelle.js`. Geprüft wurden beide Ebenen mit Sprunghöhe, Kabinenbewegung, Fahrt in beide Richtungen, Laden während der Fahrt, Ausstieg und leeres Heranrufen ohne Orts- oder Phasenwechsel. Der frühe Hinweis in `swiss-einsatz.js` bleibt an y < 2 und |z − 142| < 4,1 gebunden. Die Treppe braucht kein `passed.lift`.

Vier Läufe der Ufertreppe gewinnen je 3 m. Die beiden breiten Querpodeste bei z 106 und 92,5 versetzen den Weg um 5 m. Der obere Antritt trifft die ebene Fläche bereits bei z 83,5. Der obere Weg über Café und Hoftreppe steigt mit vier weiteren Läufen zum Dachatelier auf 24 m. Zwischen Atelier und Laubengang liegen 59 m auf gleicher Höhe inklusive Zimmer und Anschluss. Der Weg führt am Werkstattflügel entlang und über einen kurzen Hofspalt. Über die Hofgasse kann man direkt von der Passage in den Innenhof und zur Bildtechnik gehen.

Der Kartenursprung von `K` liegt bei 0 / 0 / 12. Nach `empore()` liegen die Mittelpunkte von Glasbrücke, Rang und Seitentreppe bei 5,25 / 4,375 / 15, 20,125 / 5,375 / 15 und 35,875 / 2,875 / 15. Bühne und Bildtechnik bleiben auf 12 m. Der tatsächlich gebaute Anschluss Brückenfenster liegt auf **15 m**. Daher bleibt der Austritt im Drucksaal auf 12 m eben, zwei kurze Läufe führen auf 15 m und die letzten 7 m bis zum Fenster sind wieder eben. Die Türpaare `ad dg eh gh`, die offenen Übergänge `ab bc cf de ef fi hi`, die vier Aussenzugänge und der Bühnenanker bleiben bestehen.

### Vermessung des ursprünglichen Abstiegs

Die schräge Kante wurde von `swiss-roehren.js::wegAchse` an keinem Ende gekürzt. `swiss-welt.js` zeichnet sie um 0,119 m abgesenkt und 0,21 m dick. Der Schnitt senkrecht zur Weltachse y verwendet als halbe Dicke `0,105 × √(1 + (12/75,375)²)`. Die Laufhöhe ist `24 − 12 × (z+71)/75,375`. Die alte Kulisse setzte `q = 23,76 − 9 × (z+71)/75,375`, Jochoberkante `q − 0,068` und Stützenkopf `q + 0,025`. Die folgende Tabelle ist aus dem tatsächlich gezeichneten Profil und den Quadern berechnet. Die Spalten Δ messen Unterseite minus Bauteiloberkante. Negative Werte bedeuten Durchdringung. Die Endwerte sind die Profilgrenzen, dort stand kein Joch.

| z | Laufhöhe | Oberseite | Unterseite | Joch oben | Stütze oben | Δ Joch | Δ Stütze |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| −71,000 | 24,000 | 23,987 | 23,775 | – | – | – | – |
| −69,000 | 23,682 | 23,669 | 23,456 | 23,453 | 23,546 | 0,003 | −0,090 |
| −54,770 | 21,416 | 21,403 | 21,191 | 21,754 | 21,847 | −0,563 | −0,656 |
| −40,540 | 19,151 | 19,138 | 18,925 | 20,055 | 20,148 | −1,130 | −1,223 |
| −26,310 | 16,885 | 16,872 | 16,660 | 18,356 | 18,449 | −1,696 | −1,789 |
| −12,080 | 14,620 | 14,607 | 14,394 | 16,657 | 16,750 | −2,262 | −2,355 |
| 4,375 | 12,000 | 11,987 | 11,775 | – | – | – | – |

Heute teilen sich vier Läufe mit je 3 m Höhenwechsel und drei 6 m lange Zwischengalerien das Gefälle. Die begehbare Schräge folgt den Kanten. Der sichtbare Tritt liegt jeweils auf der Höhe der Stufenmitte, maximal 8,25 cm vom stetigen Laufprofil entfernt. Die 24 cm dicken Stufen sitzen auf einem Joch bis 60 cm unter der Trittoberfläche. Der Stützenkopf endet an der Jochunterkante. Die Stützenpositionen folgen den tatsächlichen Tritten.

### Reproduzierte Probleme und Korrekturen

- Der frühere zweite Guide führte ab Passage zum Markt und wieder zurück. Die direkte Strecke über Hofgasse funktioniert vor dem Betreten der Bühne. Der erste Guide erreicht die Halle weiterhin über die Dächer.
- Die öffentliche Rampe lief bis zur Terrassenmitte und überlagerte die letzten 19,5 m im Grundriss mit der höheren Platte. Die neue Treppe endet schon bei x 147,5. Sie steigt in drei Läufen um je 4 m mit zwei 2,6 m langen Podesten. Auf der technischen Seite führen vier Läufe von z 79 bis zur Terrassenkante bei z 28 auf 24 m. Das Gebäude trägt auch den Rand östlich der Altstadtplatte.
- Ein runder Wegabschluss störte beim Abstieg die Wegwahl des Foyerpostens 28 nahe z 31,45. Gerade Podestenden halten die Steigung frei. Der Posten gelangt nach dem Bildruf auch nach Laden bis zum Seitenausgang.
- Ein schräger Sprung auf dem öffentlichen Abstieg endete bei 60 Hz ungefähr bei 133,85 / 16,13 / 16 im Holm. Durchgehende, sichtbare Verglasung schliesst die steile Treppenseite. Die Folge aus Landung, Längsschritt und Rückwärtsgehen besteht auf beiden Seiten und in beiden Richtungen.
- Im Café endete ein Sprung bei 60 Hz im 52 cm hohen gekippten Stuhl. Start bei −99,45 / 40,865 / 12, Blickwinkel 0, erster Takt mit Sprung und x = z = 1, beide Richtungen bis Takt 37 halten. Bei −98,1083 / 39,5233 / 12 blockierten danach x = 1 und z = −1. Der gefaltete Stuhl liegt jetzt mit 21 cm Höhe innerhalb der Schrittgrenze. Derselbe Sprung landet bei −97,9456 / 39,3606 / 12 mit jeweils 5,75 cm im ersten freien Schritt. `space.js::move` prüft den Landeboden derzeit nur für Zürich. Die globale Verallgemeinerung gehört zu Auftrag 01.
- 72 Treppensprünge und 72 weitere Sprünge an Brunnen, Marktstand, Stuhl, Rednerpult, Regiepult und Bühnenkoffer bestanden bei 30, 60 und 120 Hz. Die isolierten Tests setzen die Anläufe und betäuben Gegner. Boden, Kollision und Bewegung laufen über die Spielroutinen. 4 818 von 5 206 Rasterpunkten sind frei. Die übrigen Punkte enthalten auch Wände, Inventar und Randbereiche. Zusätzlich 16 Querläufe über 360,8 m und 9 544 Einzelschritte in der Altstadt. Am Durchlass bei z 109 bleibt die Achse −90 beidseits über 4,34 m frei. Vom Markt aus ist das Café seitlich am Kiosk vorbei einsehbar.
- Der Atelierposten steht am Fenster bei −98 / −64,6 / 24. Die Sichtprüfung zum Hof ist in Sitz- und Stehhöhe frei. Zwischen den **Raummitten** von Glasbrücke, Dachatelier und Innenhof sind alle drei Sichtlinien in beiden Richtungen verdeckt. Der Blick durch die Fensterbucht unterscheidet sich davon. Fensterrahmen, Dächer und die gedeckte Treppe begrenzen das Panorama. Die Gegenblicke sind unter 38, 39, 43 und 44 dokumentiert.

## Sechs vollständige Läufe auf Normal

Die beiden ursprünglichen Guides wurden vor dem Umbau bis zum Bericht gespielt. Der Liftweg dauerte 293,35 s bei 949,2 m. Die Treppe mit Marktumweg dauerte 284,64 s bei 920,4 m. Die gekürzte Hofroute B spart in dieser Gegenüberstellung rund 116 m. Gefechtsverlauf und tatsächlich angelaufene Zwischenziele beeinflussen die Zeit.

Alle folgenden Läufe starten über `lauf().start(12,…)` am Aareufer. Der Testspieler aus `tests/swiss-weg.mjs` und ergänzende Eingaben benutzen den realen `step` mit 120 Hz. Keine gesetzten Spielerpositionen, erzwungenen Treffer oder übersprungenen Pflichtziele in diesen Läufen. B verwendet die reguläre Probe. In F wird der echte Kontrollpunkt 3 geschrieben und wieder geladen. Alle sechs gelangen über den Zielradius zu `mode='report'`, sechs Zeilen, `done`, vollem Signal und leerem Nachfolger.

| Lauf | Weg und Ergebnis | Dauer in s | Meter | Anschluss bei s | Gefahr ohne Kontakt in s | Kontakt in s | Sendestart bei s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | Lift, Lauben, Markt, Café, Atelier, Glasbrücke, Rang, Bühne, Foyer, Westtreppe | 293,675 | 953,6 | 198,367 | 42,000 | 0 | 240,367 |
| B | Treppe, Setzerei, Büro, Hofeingang, zuerst Bildtechnik, Projektorgang, technische Treppe | 248,567 | 804,8 | 127,375 | 41,025 | 0 | 168,400 |
| C | Lift, Markt, Hof, Kulissen, Bühne, Kontakt und Gegenstoss, Presselounge, Maske | 311,575 | 906,7 | 140,092 | 61,050 | 26,200 | 227,342 |
| D | Treppe, Markt und zurück, Café, Atelier, Pförtnerraum, Kulissen, Bühne, Rang und Technik | 358,433 | 1 173,0 | 262,858 | 44,275 | 0 | 307,133 |
| E | Lift hoch und zurück, Treppe, Hof, frühes Ziel über Westtreppe, Rückkehr und technischer Aufstieg | 378,917 | 1 248,9 | 261,550 | 42,817 | 0 | 304,367 |
| F | Treppe und Sprung, Café, Atelier, Laden, Glasbrücke, Kulissentür, Technik, Dach, Umkehr und Westtreppe | 395,742 | 1 316,9 | 183,008 | 45,675 | 0 | 228,683 |

Die Spalte Gefahr zählt die aktiven Takte mit Verbindung, unvollständigem Signal und freiem Kabel. Der Unterbruch wird separat gemessen. C zog sich nach dem Anschluss durch die Kulissen in den Pförtnerraum zurück. Bei 196,158 s belegte genau ein Gegner das Kabel. Der Stand blieb bei 80,095 % bis zur Befreiung bei 222,358 s. Danach stieg der Wert ohne erneutes Anschliessen. In D wurden beide vorgesehenen Räume abgesucht und beide Waffenmodelle als Dienstbeute angeboten. Die verbleibende Reserve hielt die Bedrohung aufrecht. E betrat den Endradius vor dem Anschluss ohne Bericht oder Abzug. F erreichte das Ziel erst 104,567 s nach dem Abzug.

### Sicht auf die Folgen der Sendung

Alle Zeiten der folgenden Tabelle sind Sekunden seit dem jeweiligen Start. `tests/bern-kulisse.mjs` verwendet die bewegten Gruppen von `medienhaus`, das tatsächliche Blickfeld aus `projektion`, Sichtstrahlen und eine zusätzliche Prüfung der geschlossenen Terrassenfassade. Gemessen wird die erste freie Probe auf Fahrzeugflanke, Walzenachse oder Papierfalz. Das sind geometrische Anhaltspunkte im Blickfeld. Einzelne Pixel, Verdeckungen durch Waffen und die Wahrnehmung einer Person können davon abweichen.

| Lauf | Abzug | Fahrzeug | Walze | Papier | Sekunden vom Abzug bis Bericht |
| --- | ---: | ---: | ---: | ---: | ---: |
| A | 279,267 | 283,567 | 283,500 | 283,258 | 14,408 |
| B | 234,933 | 244,558 | 235,125 | 235,125 | 13,633 |
| C | 297,058 | 301,433 | 301,275 | 301,017 | 14,517 |
| D | 343,633 | 348,483 | 347,892 | 347,642 | 14,800 |
| E | 365,625 | 374,908 | 374,908 | 374,908 | 13,292 |
| F | 291,175 | keine Probe im Blickfeld | 291,217 | 291,217 | 104,567 |

Die feste Bildprüfung `tests/bern-aussicht.mjs` ergänzt die Läufe mit 22 kontrollierten WebGL-Ansichten bei 896 × 504. Sie vergleicht dieselbe Szene mit und ohne die jeweilige Gruppe, ohne HUD und Waffe. Auf der Westtreppe bei 3,45 m/s gibt es 1,80 s nach dem Abzug noch keine Differenz. Bei 1,85 s sind es 24 Fahrzeug- und 95 Papierpixel, bei 2,50 s bereits 1 269 und 750. Beim seitlichen Blick von der technischen Treppe sind am Auslösepunkt bereits 5 646 und 2 719 Pixel sichtbar. Wer geradeaus geht, sieht beides spätestens bei der hier getesteten Rechtsdrehung nach 9,283 s. Die Kamera bleibt frei. In F gab es beim Umkehren keine bestätigte Fahrzeugprobe. Die Maschine lief bei der späten Rückkehr weiter.

## Sender, Dienst und Abschluss

- 33 reguläre Posten in Gruppen von 6, 7, 5, 6, 5 und 4, dazu höchstens neun Reservisten. Auslöser bleiben AB, D und signal. Die vier Fahrzeuge auf dem Viadukt sind unbesetzte Kulisse. Die Einsatzlogik verlangt keine Abschusszahl.
- Isolierte Dienstprobe mit angeforderten Gruppen und zunächst ausgesetzter Kabelarbeit. Der einzelne Kommandant mit ID 18 erreicht über Seitensteg und Seitentreppe nach 17,00 s den Rang und behält Identität und Posten über das Laden hinweg. Letzte Ankünfte bei R1 nach 40,20 s, R2 nach 32,87 s und R3 nach 91,40 s. R1 hält nach 5,70 s am Endhalt und alle drei steigen aus. R2 kommt zu Fuss vom Pförtnerraum über den Drucksaal. R3 steigt zu viert am stehenden Fernsehwagen aus. Die Zielreihenfolge jedes Reservepostens wird gegen den Dienstplan geprüft.
- Die Benutzen-Aktion funktioniert aus Richtung Bühne, Hofeingang und Projektorgang einschliesslich seitlichem Versatz. Geschlossene Türen wählen die Türaktion. Das Pult versperrt einen Griff durch seine Rückseite auch innerhalb von 3,6 m. Nach Laden bleiben Verbindung, Türen und Reserve erhalten.
- In der isolierten R3-Probe trifft ein einzelner Posten nach 54,90 s am Kabel ein. Bis dahin gilt bei Gefahr `dt/70`, dann bleibt das Signal bei 78,381 % stehen. Pause und Laden erhalten den Kontakt. Fortsetzung bei 56,933 s, Erfolg ohne verbleibende Gefahr bei 56,967 s. Eine eigene Probe mit ausgeschalteter Gefahr beendet die Übertragung sofort. Ein zugestellter oder dauerhaft stockender Posten blockiert sie nicht.
- Bildwechsel über `signaltafel` und `teilbild` bei 0,58 und nach Erfolg im vorhandenen 4,7-s-Takt. Ein einzelnes Gerät vom Typ `fern` bleibt im Foyer. Nur geeignete Posten reagieren und jede protokollierte Figur höchstens einmal. Die acht Papierbogen ruhen vor dem Erfolg. Im ersten Erfolgstakt bleiben ihre Positionen gleich. Danach gilt die Zeit seit `sendestart`. Ohne Zeitstempel bleibt die ältere Zeitbasis gültig.
- `swiss-einsatz.js::verlauf` setzt `abzug` einmalig bei vollem Signal, x > 119 und y ≥ 19,55. Bei 10-cm-Proben geschieht das auf der Westtreppe bei 138,8 / 14 / 19,556 und technisch bei 167 / 46,3 / 19,567. Van, Lastwagen, Lastwagen und Van fahren bei x 193,17 auf y 21,82 unter dem Portal aus dem Bild. Rückkehr, Pause oder Laden erzeugen keine neue Fahrt.
- Ohne Fahrzeug, mit Pflichtziel Ausgang, Signal exakt 1 und Abstand höchstens 3,25 m endet die sechste Zeile bei «Blick auf die Druckerei». Die geschützte Brüstung liegt bei x 186,38. Der letzte Browserblick bei etwa x 180,56 ist noch spielbar. Bei etwa x 180,79 erscheint der reguläre Bericht ohne weitere Taste, Blickvorgabe oder Wartezeit.

## Versorgung und Waffen

| Profil | Pakete | Gesundheit | Schutz | Schuss |
| --- | ---: | ---: | ---: | ---: |
| Easy | 24 | 435 | 174 | 805 |
| Normal | 21 | 360 | 150 | 540 |
| Hard | 18 | 190 | 106 | 336 |

Passage, Bühne und Hofeingang behalten je drei Depotbestandteile. Die ordentlichen Ranglisten bleiben unverändert. Verbandsmaterial erscheint je nach Profil in Café, Setzerei, Foyer, Maske und Atelier. Schutz liegt im Pförtnerraum, Hof, in den Kulissen, im Schaltraum und auf dem Rang. Munition liegt in Atelier, Büro, Kulissen, Lounge und auf dem Rang. Am Dach gibt es keine späte Reserve. Die 63 Kombinationen prüfen ID, Rang, Art, Menge, Entnahme und verbliebenen Bestand. Die 24 unterschiedlichen Auflagen werden einschliesslich sichtbarer Modellunterkante, Zugriff, Abschirmung und betretbarer Arbeitsseite geprüft.

**Offene gemeinsame Schnittstelle für die zwei festen Waffen.** Das reguläre Inventar startet mit `pistol`, `mp5` und `sg550`. Für den Pförtnerraum wurde `double` (Schlussstrich) geprüft, für die Kulissen `mp` (Lettern 36). Beide werden von `GUNS`, `fitsSlot` und `initialAmmo` unterstützt. Die bestehenden Schlüssel für ortsfeste Swissman-Waffen sind auf Zürich beschränkt.

1. `swiss-einsatz.js::vorbereiten` initialisiert in Bern einen leeren Bestand. `mission.js::available` lehnt `swiss12/Pförtnerraum/waffe` und `swiss12/Kulissen/waffe` ab. Die Aufnahme ist auch in `pickups.js` und `beute.js::take` an den vorhandenen Vertrag gebunden.
2. `save.js::pruefeSwissBestand` und `swiss-lauf.js::lesen` verwerfen den zuvor gültigen Stand bei jedem der beiden Schlüssel, sogar mit dem Wert `null`. Nach Entfernen des Schlüssels ist derselbe Stand wieder gültig. `tests/bern-funde.mjs` reproduziert das ohne Schreibzugriff auf ein Nutzerprofil.
3. Der Bereitschaftsschrank und der Koffer tragen reguläre Vorräte. **Es gibt dort keine aufnehmbaren Zusatzwaffen.** Für die Freigabe ist ein gemeinsamer Auftrag für Initialisierung, Aufnahme, Anzeige und Speicherprüfung mit der Zürcher Bestandslogik aus 01 erforderlich. Die Dateigrenzen des Bern-Auftrags schliessen diese Änderungen aus.

Im realen unteren Normal-Lauf gab es `mp` bei Posten 3 nach 34,78 s und `double` bei Posten 24 nach 129,50 s als **Dienstbeute**. Aus Kopien dieser erspielten Angebote wurden Tausch, Patronenbilanz, Tod, Laden und Rücktausch mit belegtem Platz geprüft. Nur der freie Platz und die Sperre in der Kabine wurden künstlich gesetzt. Die Angebote im Lauf D hängen vom Gefechtsverlauf ab.

## Spielstände und Oberfläche

- Vor dem Umbau wurden 16 lesbare Referenzen auf einem eigenen Profil erzeugt. Reale Speicherereignisse im Liftweg bei den Punkten 1 bis 5, im Treppenweg bei 2 bis 5. Ausserdem sieben getrennte Leseproben aus der laufenden Simulation während der Liftfahrt sowie auf beiden Wegen bei laufender Sendung, nach Erfolg und vor dem letzten Blick. Diese Momentaufnahmen schaffen keine neuen Speichertasten oder Kontrollpunkte. Für die Fahrt folgt der reguläre Punkt 1 beim Ausstieg, für die Sendung der Anschluss bei Punkt 5. Der Bericht ist der nächste reguläre Abschluss.
- Alle 16 Referenzen bleiben über `lesen` gültig und auf dem richtigen Boden oder in der Kabine. Frühere Entnahmen von 30 Schuss im Atelier und 20 im Büro bleiben verbraucht. Der Tod vor dem Anschluss und die erneute Aufnahme sind mit echter Dienstbeute geprüft. In F wurde im laufenden Weg der Punkt 3 über `schreibe` und `weiter` wieder aufgenommen.
- `swiss-lauf.js` akzeptiert `sendestart` nur bei vollem Signal und höchstens bis zur aktuellen Spielzeit. `abzug` braucht in Bern einen gültigen Sendestart und darf diesem nicht vorausgehen. Der ungültige Fall wird zurückgewiesen. Der Altfall ohne beide Zeitstempel bleibt lesbar. Die isolierte Endprobe lädt vor der letzten Annäherung und lässt weitere 95 s verstreichen.
- Der vollständige Node-Kampagnentest spielt die zwölf vorhandenen Einsätze mit Übergabe und prüft `frei`, `fertig`, `schreibe`, `weiter`, `ziel`, `bericht` und `naechste`. Ein separater Browserlauf startet bei freigeschaltetem Thun ohne früheres Geleit. Der erspielte Zustand bei x 1 340,020 und 232,41 s wird über «Fortsetzen» geladen. Nach den letzten Schritten bis zum Thuner Bericht und Klick auf «Weiter / Eidgenosse» beginnt `swiss12` bei −251 / 142 / 0 ohne Panzer oder Geleit. Freigabe 12, Ende weiterhin offen.
- In Chromium 153.0.8010.12 wurden echte Browserereignisse für Tastatur und Maus sowie ein emuliertes Standard-Gamepad bei 1 120 × 630 und emulierte Berührung bei 844 × 390 geprüft. Die Situationen stammen aus Eingabeläufen und werden im Browser über die reguläre Prüfung geladen. Die Browserproben takten die Simulation kontrolliert. Es gab keinen manuellen Test an physischem Controller oder Telefon.
- Einstieg, Kabinenbewegung, Ausstieg, Tür 2, Kameraanschluss, Rückkehr zur Bewegung, letzte Schritte, Probe, Bericht und Wiederholung funktionieren mit allen drei Eingabearten. Tastaturpause in der Kabine bei y ≈ 3,795. Fortschrittsfeld und Inhalt brauchen auf Desktop 229 px und mobil 97 px. Kurzzeitige Fund- und Kontrollpunktmeldungen können sich auf dem schmalen Bildschirm überlagern. Desktop und Pad liefen stumm, Touch ohne `AudioContext`.
- `tests/bern-ton.mjs` prüft Raumklang, die an die Geschwindigkeit gebundene Antriebsquelle, Wasser, Wind, Glocke, Geschirr und die einmaligen Nachrichten. Die Kabine und die bestehende Fahrt benutzen weiterhin `fahrklang`. Kein Zürcher Ausruf. Die Prüfung protokolliert Quellen und Auslösebedingungen. Die akustische Mischung auf Lautsprechern bleibt unbewertet.
- Ein Sieg setzt Kapitel 12 und Ende 1, speichert sechs Zeilen und zeigt keine Schaltfläche für einen Nachfolger. Die Probe lässt den regulären Fortsetzungsstand unverändert. Die Wiederholung beginnt am Aareufer und erhält den bestätigten Abschluss.

## Bildnachweise und Leistung

[Vorher](previews/bern-13/vorher/) und [nachher](previews/bern-13/nachher/) enthalten je 44 gleich benannte Perspektiven. Die Kontrollbilder nutzen gesetzte Kameras und Signalstände. Die Vorher-Fassung lädt die betroffenen Module per `git show` aus dem Basiscommit. Der Vorher-Vergleich enthält auch Kamerapositionen auf Flächen, die am Ausgangsstand noch eine andere Höhe hatten.

| Motive | Vorher | Nachher |
| --- | --- | --- |
| Aare, Lift unten und oben, Treppe 01–04 | [Ufer](previews/bern-13/vorher/01-aare.jpg) | [Ufer](previews/bern-13/nachher/01-aare.jpg) |
| Lauben, Brunnen, beide Markt- und Passageseiten 05–09 | [Markt](previews/bern-13/vorher/06-brunnen.jpg) | [Markt](previews/bern-13/nachher/06-brunnen.jpg) |
| Hof, Atelier, Galerie, Abstieg, Brücke 10–14 | [Atelier](previews/bern-13/vorher/11-atelier.jpg) | [Atelier](previews/bern-13/nachher/11-atelier.jpg) |
| Rang, Anlieferung, Bühne, Kulissen und Regie 15–19 | [Bühne](previews/bern-13/vorher/17-buehne.jpg) | [Bühne](previews/bern-13/nachher/17-buehne.jpg) · [Rückseite](previews/bern-13/nachher/18-kulissen.jpg) |
| Foyer, beide Dachaustritte, Endblick 20–25 | [Finale](previews/bern-13/vorher/24-finale.jpg) | [Vor dem Bericht](previews/bern-13/nachher/24-finale.jpg) |
| Werkstatt, Treppen, Büro, Setzerei, Café, Pult, Rahmenteile und Bildschirm 26–37 | [Rahmen](previews/bern-13/vorher/35-rahmen.jpg) | [Rahmen](previews/bern-13/nachher/35-rahmen.jpg) · [Vorherige Meldung](previews/bern-13/nachher/36-bildtafel.jpg) · [Beweis](previews/bern-13/nachher/37-beweis.jpg) |
| Hof und Fenster, Viadukt und Sicht von beiden Anstiegen 38–44 | [Viadukt](previews/bern-13/vorher/40-viadukt.jpg) | [Viadukt](previews/bern-13/nachher/40-viadukt.jpg) · [Technik](previews/bern-13/nachher/41-technikfenster.jpg) |

[Bedienung und Übergang aus Thun](previews/bern-13/bedienung/) enthält 17 Browseraufnahmen sowie `eingabe.json` und `thun.json`.

Die vier stummen WebM-Dateien zeigen **fortlaufende Spieltakte** aus den echten Eingabeläufen. Der Export zeichnet jeden zehnten 120-Hz-Zustand mit dem Spielrenderer und HUD bei 896 × 504 und 12 Bildern pro Sekunde. Die Kamera folgt dem aufgezeichneten Spieler. Beim Bericht wird das letzte Bild zur Lesbarkeit gehalten.

- [Wendepodest in F](previews/bern-13/spiel/podest.webm) mit Absprung und Landung.
- [Kontakt in C](previews/bern-13/spiel/kontakt.webm) mit dem Wechsel der Fortschrittsanzeige aus der Deckung.
- [Kontakt lösen in C](previews/bern-13/spiel/loesen.webm) mit dem Gegenstoss und dem weiterlaufenden Signal. Die Zeit zwischen beiden Ausschnitten ist nicht Teil des Videos.
- [Letzte Schritte in A](previews/bern-13/spiel/bericht.webm) bis zum regulären Bericht.

### Bildzeiten

Median von je neun Bildern nach einem Warmlauf. Beide Fassungen liefen unmittelbar nacheinander an denselben vier Blickpunkten mit 1 024 × 576 Pixeln in Chromium über ANGLE und Vulkan SwiftShader. `render(0)` mit synchronem `gl.readPixels` wartet auf die Ausgabe. Gemessen wird die Renderzeit im Softwarebetrieb einschliesslich Synchronisation. Die Werte sind keine Messung der Bildrate auf einer Hardware-GPU. Die Systemlast war veränderlich.

| Perspektive | Vorher in ms | Nachher in ms | Differenz |
| --- | ---: | ---: | ---: |
| Brunnen und Markt | 553,1 | 518,4 | −6,3 % |
| Atelier | 441,9 | 615,5 | +39,3 % |
| Regie während der Sendung | 561,4 | 650,8 | +15,9 % |
| Schlussblick mit Abzug | 224,7 | 284,7 | +26,7 % |

Die zusätzlichen Bauten erhöhen in drei Perspektiven die gemessene Last. Als nächster Leistungstest empfiehlt sich dieselbe Folge auf der Ziel-GPU, besonders im Atelier. Gebäude und wiederkehrende Teile nutzen den bestehenden Instanzaufbau aus `swiss-welt.js` und `world-ink.js`. Die Bildtafeln verwenden einen gemeinsamen Zustand. Globale Qualitätseinstellungen und die anderen Karten sind unverändert. Rohwerte und Renderer stehen in [vorher/bildzeiten.json](previews/bern-13/vorher/bildzeiten.json) und [nachher/bildzeiten.json](previews/bern-13/nachher/bildzeiten.json).

## Testbefehle und Befunde

Node.js v24.15.0. Die Modusauswahl in `tests/swiss-weg.mjs` verwendet die interne Kartennummer. Die Modi 0 und 1 folgen den Guides, 2 sprintet und 3 nimmt den Rundgang durch Lounge und Maske.

| Karte und Modus | Easy in s | Normal in s | Hard in s |
| --- | ---: | ---: | ---: |
| Bern 0 | 296,26 | 293,22 | 297,25 |
| Bern 1 | 249,53 | 248,57 | 246,54 |
| Bern 2 | – | 190,66 | – |
| Bern 3 | – | 313,25 | – |
| Luzern 0 | – | 268,43 | – |
| Luzern 1 | – | 251,41 | – |

Die Stocktests wurden unverändert ausgeführt. Alle nachstehenden Befehle bestanden mit Ausnahme von `swiss-fundorte.mjs`. Die vollständige Folge wurde im Verlauf des Umbaus zweimal geprüft. Nach den letzten lokalen Korrekturen wurden die Bern-Wege, die eigenen Tests und die betroffenen Welt-, Dienst- und Sichtprüfungen wiederholt.

```sh
node fehldruck/tests/swiss-weg.mjs 12 0,1 easy,normal,hard
node fehldruck/tests/swiss-weg.mjs 12 2,3 normal
node fehldruck/tests/swiss-weg.mjs 5 0,1 normal
node fehldruck/tests/swiss-fahrt.mjs
node fehldruck/tests/swiss-welt.mjs
node fehldruck/tests/swiss-sicht.mjs
node fehldruck/tests/swiss-dienst-wege.mjs
node fehldruck/tests/swiss-verfolgung.mjs
node fehldruck/tests/swiss-fundorte.mjs
node fehldruck/tests/swiss-beute.mjs
node fehldruck/tests/swiss-neuversuch.mjs
node fehldruck/tests/swiss-umbau.mjs
node fehldruck/tests/swiss-folge.mjs
node fehldruck/tests/swiss-dienst-sender.mjs --isoliert
node fehldruck/tests/swiss-geometrie.mjs
node fehldruck/tests/swiss-einrichtung.mjs
git diff --check
git status --short
```

**Gemeinsamer Testfehler** in `tests/swiss-fundorte.mjs:91` bereits auf der Basis und nach dem Umbau. Die Meldung lautet `swiss04/Waldtor/hp fehlt Boden`. Die Prüfung setzt ausserhalb Zürichs Fundhöhe und Deckhöhe gleich. Waldtor hat Boden 4 und Auflage 4,985. Die Prüfung erreicht Bern nicht. Die gleiche Annahme trifft auch auf alle 24 erhöhten Berner Auflagen nicht zu, etwa Passage mit Boden 12 und Auflage 13. Der gemeinsame Versorgungstest muss für die tatsächlich unterstützten Ablagen Deckhöhe, Träger und Griff getrennt prüfen. Zuständig sind die gemeinsame Versorgung und der erste betroffene Auftrag 04. Die Berner Einzelprüfung kontrolliert diese drei Sachverhalte separat. Der gemeinsame Sollwert wurde unverändert belassen.

Ein zusätzlicher Versuch mit `tests/swiss-strassen.mjs` traf in der reinen Node-Umgebung ausserhalb Bern bei `swiss06` auf eine fehlende THREE-Laufzeit. Die Berner Einzelproben und der Browserlauf decken die hier geänderten Strassen ab. Ein vollständiger zusätzlicher Strassentest bleibt offen.

### Neue Tests und Wiederholung

`tests/bern-bestand.mjs` wurde vor der Änderung auf dem Basisstand mit einem neuen temporären Verzeichnis ausgeführt. Zur erneuten Erzeugung braucht man diese Testdatei und die Spielmodule des Basisstands in einem getrennten Verzeichnis. Das Skript überschreibt keine alten Aufnahmen. Die Referenzstände und vollständigen Zustandsfolgen sind lokale Testdaten und gehören nicht ins Repository. Ohne Referenzargument arbeiten die Boden- und Fundtests mit der aktuellen Karte.

```powershell
$ref = Join-Path $env:TEMP 'bern-13-referenz'
node fehldruck/tests/bern-bestand.mjs $ref
```

Auf der überarbeiteten Karte, mit dem zuvor erzeugten Referenzverzeichnis und einem frischen Ausgabeordner für die Videotakte

```powershell
$ref = Join-Path $env:TEMP 'bern-13-referenz'
$film = Join-Path $env:TEMP 'bern-13-final-film'
node fehldruck/tests/bern-boden.mjs $ref --schnitt
node fehldruck/tests/bern-kanten.mjs
node fehldruck/tests/bern-altstadt.mjs
node fehldruck/tests/bern-signal.mjs
node fehldruck/tests/bern-funde.mjs $ref
node fehldruck/tests/bern-ton.mjs
node fehldruck/tests/bern-runden.mjs ABCDEF
node fehldruck/tests/bern-runden.mjs CABDEF $film
```

`tests/bern-kulisse.mjs` ist das gemeinsam von Signal- und Rundentests verwendete Messmodul. Für die Browserproben muss der lokale Server parallel laufen. Verwendet wurden Python, das lokal installierte Playwright mit Chromium und dessen FFmpeg. Der Browserhelfer akzeptiert auch ein vorhandenes Node-Playwright. Es sind keine neuen Spielabhängigkeiten erforderlich.

```powershell
python fehldruck/serve.py --port 8229
```

```powershell
node fehldruck/tests/bern-bilder.mjs vorher 8229
node fehldruck/tests/bern-bilder.mjs nachher 8229
node fehldruck/tests/bern-bilder.mjs vorher 8229 06-brunnen 11-atelier 19-regie 24-finale
node fehldruck/tests/bern-bilder.mjs nachher 8229 06-brunnen 11-atelier 19-regie 24-finale
node fehldruck/tests/bern-aussicht.mjs 8229
node fehldruck/tests/bern-eingabe.mjs 8229
node fehldruck/tests/bern-eingabe.mjs 8229 --thun
$ffmpeg = Join-Path $env:LOCALAPPDATA 'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe'
node fehldruck/tests/bern-film.mjs $film $ffmpeg 8229
```

## Gemeinsame Abnahme nach Integration

1. Importzeilen und Übergang von `werk` zu `bern` in der Endkulisse mit den Arbeiten 11 und 12 abstimmen. Bühnenvorderseite, Rückwand und Nummerierung der Rahmen mit der integrierten Thuner Fassung vergleichen.
2. Den bisherigen letzten Atlasblock, die Fundlisten, `posten[12]`, die Schacht- und Senderänderungen aus 05, 09 und 10 sowie die Bewegungsprüfung aus 01 erneut abgleichen. Die festen Waffen erst mit einer gemeinsamen, speichersicheren Schnittstelle freigeben.
3. Auftrag 08 verantwortet Anzeige, Freigaben, Migration und Endelogik. Im integrierten Stand den kompletten Weg **12 Stahlgewitter → 13 Eidgenosse → Kampagnenende** im Browser und mit dem dann aktuellen `swiss-folge.mjs` wiederholen. Intern muss `swiss11 → swiss12 → null` gelten. Die bisherigen sichtbaren Sollwerte der lokalen UI-Prüfung gelten ausschliesslich für den hier dokumentierten Stand.
4. Einen alten aktiven Bern-Stand samt Lift und Höhen, freigeschalteten Rang 12 ohne Ende und einen alten vollständigen Abschluss laden. Zugang zu Bern, offenes beziehungsweise abgeschlossenes Ende und freiwilliges Nachholen von Adlerauge prüfen. Diese Migration war in der geprüften Basis noch nicht enthalten.
