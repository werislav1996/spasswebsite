# SWISSMAN · V6 · Arbeits- und Prüfprotokoll

Basis ist PR 37, `43e11465a6bd616470c1a4c8bf4fcb8151ade80f`. Die lokale Zwischenfassung `88b3859a387a7bca757437d9b4bc41077ca21214` enthält die 58 übernommenen V4-Dateien. Keine Veröffentlichung.

**Geprüfter Spielcode** `fae592334f949102221302822912dadc25de5fe7` im lokalen Zweig `codex/swissman-v6-2312`. Alle Änderungen betreffen `fehldruck/`. Die vier Ergebnisberichte folgen getrennt als Dokumentation. Die Messungen entstanden schrittweise im Arbeitsbaum. Die gezielte Schlussprüfung lief erneut direkt auf diesem Commit.

## Bestandsaufnahme vor der ersten Spieländerung

`node tests/swiss-v6-inventar.mjs` ohne persönliches Profil. Die Spalte Waffen am Ort zählt feste Einträge in `s.items`. Fallengelassene Dienstwaffen, automatische Reserven und Sonderfächer liegen ausserhalb dieser Spalte. Eine eigene Kategorie für seltene Funde bestand noch in keinem Kapitel. Die Spalte Versorgung zählt vorhandene Gesundheits-, Schutz- und Munitionsposten. In Zürich schaltet erst der Koffer das Inventar frei. Adlerauge braucht das M82. Lifte und Gondel sind Transportmittel, die Fernstation steuert ein getrenntes Flugzeug.

| Rang · ID · Ort | Start (Seite / A / B) | Waffen am Ort | Versorgung | Dienst | Häufige Objekte | Fahrten | T / S / G / M |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 · swiss01 · Der erste Schuss | pistol / mp5 / sg550 | pump, carbine | 18 | watch, radio, patrol, pump, escort, foreman, heavy, hunter | regal × 19, rollen × 17, palette × 12 | – | 13/13/56/9 |
| 2 · swiss02 · Ground Zero | pistol / mp5 / sg550 | – | 18 | watch, radio, pump, patrol, shield, hunter, escort, melee, breach, heavy, foreman | wagenzug × 27, bank × 25, koffer × 23 | – | 8/14/555/1 |
| 3 · swiss03 · Feindliche Übernahme | pistol / mp5 / sg550 | – | 18 | radio, watch, patrol, escort, foreman, hunter, pump, melee, heavy, breach | reifen × 12, kiste × 7, treibstoff × 6 | car1, car2 | 8/0/9/0 |
| 4 · swiss04 · Stille Nacht | pistol / mp5 / sg550 | – | 18 | watch, patrol, escort, radio, pump, foreman | regal × 17, bank × 11, stuhl × 9 | – | 40/19/253/0 |
| 5 · swiss05 · Die letzte Brücke | pistol / mp5 / sg550 | – | 21 | patrol, radio, shield, watch, breach, pump, escort, sniper, heavy, hunter | kiosk × 16, kiste × 12, bank × 11 | – | 3/6/12/16 |
| 6 · swiss06 · Tiefschlag | pistol / mp5 / sg550 | – | 18 | radio, foreman, sniper, pump, patrol, watch, escort, shield, hunter, melee, breach, heavy | kabel × 11, werkbank × 10, werkzeug × 7 | heli | 4/4/8/0 |
| 7 · swiss07 · Teufelsbrücke | pistol / mp5 / sg550 | – | 18 | melee, radio, patrol, watch, heavy, escort, breach, sniper, pump, shield | sand × 19, kabel × 9, kiste × 8 | – | 7/15/3/0 |
| 8 · swiss13 · Adlerauge | pistol / sg550 / m82 | – | 13 | foreman, watch, patrol, pump, radio, escort, sniper, heavy | steuer × 6, spind × 5, regal × 4 | – | 6/26/2/0 |
| 9 · swiss08 · Réduit | pistol / mp5 / sg550 | – | 18 | foreman, radio, patrol, breach, escort, melee, watch, pump, shield, heavy | regal × 17, stockbett × 16, rohr × 12 | lift | 7/13/9/0 |
| 10 · swiss09 · Weisser Tod | pistol / mp5 / sg550 | – | 18 | patrol, radio, hunter, pump, melee, shield, escort, watch, foreman, breach, sniper | skistand × 24, bank × 17, skibank × 12 | heli, gondel | 10/8/20/1 |
| 11 · swiss10 · Schwarzer Himmel | pistol / mp5 / sg550 | – | 18 | foreman, radio, hunter, sniper, patrol, melee, breach, shield, watch, pump, escort, heavy | werkbank × 13, spind × 9, reifen × 8 | ac | 9/3/13/0 |
| 12 · swiss11 · Stahlgewitter | pistol / mp5 / sg550 | double, uzi | 21 | escort, radio, pump, watch, shield, patrol, melee, heavy, foreman, hunter, breach | spind × 12, bank × 9, stange × 9 | tank | 7/2/14/0 |
| 13 · swiss12 · Eidgenosse | pistol / mp5 / sg550 | – | 21 | radio, shield, foreman, patrol, breach, hunter, melee, pump, watch, sniper, heavy, escort | bank × 16, pfeiler × 12, pult × 11 | lift | 5/23/210/4 |

Türen / Treppen mit Höhenwechsel / Glaskörper / Kioske gesamt 127 / 146 / 1164 / 31.

| Weitere Mission | Start | Funde | Wachen |
| --- | --- | --- | --- |
| Hauptgeschichte | pistol / – / – | dual, mp, bow, revolver, rifle, pump, carbine, compact, bar, nail, lever, mp5, double, lmg, flamer, fern, flare, rivet, shield | 25 |
| tower | pistol / mp / pump | compact, mp5 | 25 |
| depot | pistol / carbine / mp | bar, uzi, gl, gatling | 27 |
| port | pistol / rifle / mp | lmg, sechser, akm, m82, quad | 25 |
| tunnel | pistol / pump / carbine | nail | 24 |
| vault | pistol / rifle / mp | mp5, eagle | 24 |
| bahnhof | pistol / carbine / pump | flare | 12 |
| hotel | pistol / mp / pump | fern, taser | 13 |
| server | pistol / rifle / mp | flamer, sg550 | 12 |
| zug | pistol / pump / mp | rivet | 9 |
| sturm | pistol / lmg / rifle | shield, rotation, rocket | 12 |
| villa | pistol / lever / mp | lever | 14 |


Die Hauptgeschichte startet mit einem geskripteten Überfall. Schiessstand und Übungshof haben freien Arsenalzugriff. Prüfungen und Duelle legen Waffen und Wertung fest. Die Zusatzmissionen und die zweite Schicht haben eigene Fundregeln. Deren Einstieg, Verbundläufe und die separate Speicherung bleiben erhalten. Die gemeinsamen Bewegungs-, Waffen- und Tonfunktionen gelten auch ausserhalb der Kampagne.

## Checkliste

Zwischenstand nach der Integration am 23.12.2026. Die abschliessende Bewertung folgt unten.

- #012, #016, #011 umgesetzt. Die Eingabewege haben Fehler an Treppen und beim Laden nach der Abwehr des R2 in Adlerauge aufgedeckt. Nach Korrektur beide Adlerauge-Wege bis zur Fahrzeughalle gespielt.
- #014, #015, #004 umgesetzt. Vergleichsbilder, Treffer- und Lebenspunktproben liegen vor.
- #013, #005, #006, #007 umgesetzt. Flugplatz und Begleitung laufen. Abwehr per G und Touch in allen drei Maschinen geprüft.
- #017 und #018 umgesetzt. Schuss- und Sichtproben ausgeführt. Der kombinierte Zürcher Weg wird geprüft.
- #008, #001, #010, #009, #002 und #003 umgesetzt. An 36 Stellen getauscht. Auswahl, Abbruch und Fortsetzen in drei Fenstergrössen geprüft. Kampagnenlauf mit Kapitelwechsel in Arbeit.
- #019 und #020 umgesetzt. Untergrund, Last und Handwechsel werden gemessen. Physische Hörproben stehen aus.

Schon vorhanden waren ein dreiteiliges Inventar mit Werkstattprofil, getrennte Speicher für Wiederholungen, die Koffersperre, zwei Wege pro Kartenentwurf, abschnittsweise Statistik und Ereignisse für Belege und Fahrzeugwechsel. Die bisherige Zielanzeige nahm dagegen unter anderem den nächsten Knoten eines neu berechneten Weges. Die Helikopter hatten Schadenswerte und der Pave Low bereits seine V4-Bugwaffen. Die Fernstation hatte nur einen Lebenspunkt und war gegen Schaden gesperrt.


## Ergebnis nach Arbeitspunkt

Die Kapitelnummern entsprechen der Auswahl im Spiel. Die Dateinamen und Bezeichner in der letzten Spalte sind Suchanker im Verzeichnis `fehldruck/`. Einzelwerte, Fundorte, Befehle und Grenzen der Prüfungen stehen in den Teilberichten [Waffen und Wachen](SWISSMAN-V6-TRUPP.md), [Flugdienst](SWISSMAN-V6-FLUG.md) und [Welt](SWISSMAN-V6-WELT.md). Die Zeitmessungen kommen aus der lokalen Simulation. Die Browserfenster mit Touch laufen auf demselben PC.

| Nr. | Status | Änderung und Nachweis |
| --- | --- | --- |
| #001 | bestanden | `swiss-auslagen.js` → `auslagen`, `pickups.js` → `createPickups`. 36 neue Auslagen auf Möbeln, jeweils Anmarsch, Griffhöhe, belegter Platz, Tausch, Rücktausch und Laden geprüft. |
| #002 | bestanden | `swiss-dienst.js`, `dienst.js` → `issuedGun`. Dienstmodell, Schuss und abgenommene Waffe zusammen geprüft. Alte Besetzungen bleiben erhalten. |
| #003 | bestanden | `swiss-dienstplan.js`, `swiss-dienst.js` → `validSwissDienst`. 39 neue Rollenzuweisungen, 15 Rollen im Kontakt und Vergleichsbild der Ausrüstung. |
| #004 | bestanden | `swiss-fuhrpark.js` → `fahrzeugSchaden`, `swiss-auftrag-bild.js` → `fahrzustand`. Eigene Strukturpunkte, Abzug und Ausfall geprüft. |
| #005 | bestanden | `swiss-flugabwehr.js` → `erreichbar`, `schuetze`. 4, 3 und 5 mögliche Starts in den drei Flugabschnitten. Unterbrechung vor dem Start geprüft. |
| #006 | teilweise erfüllt | `audio.js` → `warnungAus`, `hud.js` → `flugwarnung`. Erfassung, Unterbrechung bei Pause, Doppelton, sichtbarer Anflug, Mehrfachwarnung und freie Tonplätze geprüft. Hörverständlichkeit am echten Gerät offen. |
| #007 | bestanden | `swiss-flugabwehr.js` → `flugschutzSchritt`, `controls.js` → `flare`, `leitstand.js` → `flare`. G und Touch in beiden Helis und im Wärmebild, Abwehr nach Abschuss, Fehlschlag, Kollision und Wiederaufnahme geprüft. Kein physisches Gamepad verwendet. |
| #008 | teilweise erfüllt | `swiss-varianten.js` → `standort`, `nadelbaum`. Standorttreue Variation und gerenderte Vergleichsserie. |
| #009 | bestanden | `startauswahl.js` → `ausgabeplan`, `bestaetigen`, `uebergang`, `swiss-menue.js` → `neuStart`, `main.js` → `launch`, `zweite-schicht.js` → `startauswahl`. 656 Slotvarianten für 24 Missionen, davon 266 paarfähig, 12 Kapitelwechsel, 13 V4-Stände. |
| #010 | bestanden | `swiss-auslagen.js` → `selten`, `swiss-versorgung.js` → `ladeAuslagen`. In jedem Kapitel den Sonderfund im laufenden Einsatz erreicht, ausgerüstet, zurückgetauscht und den Ausgang erreicht. |
| #011 | bestanden | `gang.js` → `gangSchritt`, `gang-gelenke.js` → `gangPose`. Zürcher Treppenmatrix maximal 1,52 mm seitlich und 5,17 mm vertikal. Separate Verfolgung bis 15,43 mm. Zeitlupenvergleich und Messreihe im Truppbericht. |
| #012 | teilweise erfüllt | `swiss-auftrag.js` → `etappe`, `ladeEtappe`, `aufgabe`, `swiss-auftrag-bild.js` → `auftragszeile`, `raute`, `mission.js` → `sichereLuecke`. 39 Eingabewege, Zielprotokolle und zusätzlich ein zehnsekündiger Rückweg je Karte. Die manuelle Umkehrserie an jeder einzelnen Gabelung blieb aus. |
| #013 | teilweise erfüllt | `swiss-bodentrupp.js` → `truppSchritt`, `truppBeschuss`, `swiss-flugplatz.js` → `flugauftrag`. Sechs vollständige Läufe, 0/3, 2/3 und 3/3 sowie alle vier Geleitausgänge geprüft. Der zweite Panzer lässt sich früh sehen. Die normale Besetzung überschreitet im ersten Sichtfenster die Richtgrösse. |
| #014 | bestanden | `swiss-waerme.js` → `restwaerme`, `waermeWagen`. Vorher und nachher dieselbe Kamera. Figuren nach Treffer, Abklingen, Zoom und erneutem Laden verglichen. |
| #015 | teilweise erfüllt | `swiss-trefferbild.js` → `bordbilanz`, `treffervisier`. Wirkung, Abpraller, Ausfälle und Zusammenfassung von Salven geprüft. Subjektive Prüfung aller Kombinationen aus Waffenstation und Trefferklang offen. |
| #016 | teilweise erfüllt | `swiss-uebergaenge.js`, `tests/swiss-v6-uebergaenge.mjs` → `probe`. 127 Türen, 146 Treppen und 44 weitere Portale auf beiden Seiten geprüft. Begrenzung der freien Wandöffnungen im Weltbericht. |
| #017 | bestanden | `swiss-glas.js`, `tests/swiss-v6-glas.mjs`. Erster Durchschuss, getroffene Scheibe und Laden über alle 13 Kapitel. |
| #018 | bestanden | `swiss-marktstand.js`, `tests/swiss-v6-markt.mjs`. Öffnungen und Deckung in beide Richtungen, Schuss aus dem Zürcher Lauf. |
| #019 | teilweise erfüllt | `space.js` → `ground`, `swiss-belaege.js` → `deckhaut`, `mission.js` → `surface`, `audio.js` → `sohle`. Acht Beläge, Wechsel der Füsse, Varianten, Gurt, Stealth und getrennte Tonspuren geprüft. Physische Hörprobe offen. |
| #020 | teilweise erfüllt | `weapons.js` → `draw`, `wechselAbbruch`, `swiss-fahrt.js` → `wechselAbbruch`, `audio/handgriffe.js` → `wechselgruppe`. 40 Zeit- und Abbruchfälle bestanden. Die tatsächliche Wiedergabe über Kopfhörer und Telefonlautsprecher bleibt zu beurteilen. |

## Bedienung und Speicherung

Die Ausgabe bietet anfangs 16 reguläre Modelle unter Beachtung des Platztyps an. Ab dem ersten Missionsabschluss sind es [alle 31 tragbaren Modelle](WAFFEN.md#materialausgabe-vor-dem-einsatz). Ein Modell lässt sich nur einmal wählen. Bei einem Paar bezieht die zweite Hand Patronen aus der Reserve. Der erste Zugriff in Zürich erfolgt beim Griff zum Koffer. In Adlerauge sind SG 550 und M82 mit Visier vorausgewählt. Bei einem Start ohne M82 liegt eine im Leitstand. Die übrigen Kapitel wechseln das Modell und die Paarwahl auf Wunsch mit. Ein im Einsatz getragenes Sondermodell bleibt zur Auswahl, die ausgeliehene M82 aus Adlerauge ausgenommen. Jede neue Mission erhält ihr Startbudget und die Werkstattvorgaben. Dieser Mechanismus ist getrennt vom unveränderten Inventar bei Tod und Fortsetzen. Das reine Öffnen und Abbrechen schreibt keinen neuen Spielstand.

Die inszenierte Hauptgeschichte beginnt weiter beim Überfall. Auch die fest ausgestatteten Duelle, Wertungsprüfungen, der Übungshof und der Schiessstand behalten ihre bisherigen Einstiege. Die frei gestarteten fünf Sondereinsätze und sechs Missionen der Zweiten Schicht verwenden die Materialausgabe. Der Test des Dialogs in Chrome umfasste Bestätigen, Zurückgehen, Waffenpaar, Pause, Hilfe und Fortsetzen bei 1366 × 768, 844 × 390 und 390 × 844.

Die Orientierung steigt nur bei einer belegten räumlichen Etappe. Ausrüsten, Beleg, Zug, Übertragung und Ausstieg folgen den echten Spielereignissen. Prozente ändern den Status bei derselben ID. `swiss-lauf.js` prüft `orientierung` sowie die offene Ausgabe und leitet fehlende Fortschrittswerte aus älteren Ständen ab. Bei den wenigen automatischen Positionszielen zählen Etage und begehbare Fläche. Der erste Geländewagen in Kapitel 03 ist schon beim Einstieg übernommen. Der erste Auftrag heisst deshalb «Raststätte erreichen».

Die Simulation schreibt die Anforderung für einen Kontrollpunkt erst nach dem Takt. Beim Ein- und Aussteigen, im Wechsel zur Bugstation, während einer Erfassung oder eines Raketenanflugs, kurz nach erlittenem Schaden und beim Schliessen einer nahen Tür wartet sie auf die nächste Lücke. Der Zugschutz besitzt bereits eine eigene Sicherheitsprüfung. Ausstehende Schreibanforderungen sind nicht Teil des gespeicherten Zustands. In der Materialausgabe bleibt die ursprüngliche Belegung bis zur Bestätigung erhalten.

Die integrierte Freigabeprobe `tests/swiss-v6-zuerich.mjs` dauerte 421,87 s auf 1 407,4 m. Der Weg führte nach der Kofferöffnung von 12 auf 8 m, zurück über den Hof und zum Obststand. Der Schuss durch die Öffnung traf Holz am nächsten Stand. Nach dem Zugang über die Seitentür und der Speicherung im Papierlager führte der geladene Spielstand über Markt, Ladenpassage und Versand zum Lieferhof. 936 eigene Schritt-Ereignisse auf vier Belägen. Die Folge war `intro → koffer → markt → r17 → abzug`.

## Bild- und Tonproben

Die Web-Audio-Prüfung im Browser lief mit Zweikanalausgabe und emulierter Telefonabstimmung. Sie erfasste vor den nachgeladenen Schweizer Dialogen 861 Puffer und 238 Sprachzeilen. Der Test belegt Audioknoten, Zeitpunkte und Pegel. Die vier WAV-Dateien im lokalen Paket verwenden die wirklich gestarteten Puffer mit Nahfeldpegeln vor der Summenkompression. Die Schrittfolge pro Datei ist Beton, Asphalt, Holz, Fliesen, Erde, Schnee, Metall und Rost mit fünf Kontakten pro Belag. Der Gurt spielt im Sprint mit 0,157 gegenüber 0,28 zuvor. Beim Wechsel sind MP5, AKM, M82 und Pistole zu hören. Die Ereignisse folgen der Spieluhr mit normalem und reduziertem Zeitschritt.

Bei 40 belegten Stimmen starteten beide Warnsignale bis zur Grenze von 42. Bei den folgenden kurzen Feuerproben erzeugten 38 Bilder je vier Simulationsschritte, davon drei Vorlaufbilder. Die Zeit umfasst Schritt, WebGL-Bild, Anzeige und synchrones Zurücklesen. Median und P90 sind in Millisekunden angegeben. Die Probe ist ein kurzer Belastungsfall auf demselben PC. Die höchste theoretisch mögliche Gleichzeitigkeit und die physische Audioausgabe wurden nicht gemessen.

| Szene | Schüsse | Desktop 1366 × 768 | Touch 844 × 390 |
| --- | ---: | ---: | ---: |
| Tiefschlag mit Anflug | 20 | 20,2 / 23,5 | 17,0 / 19,8 |
| Weisser Tod mit Anflug | 20 | 18,1 / 20,2 | 15,8 / 20,1 |
| Schwarzer Himmel mit Anflug | 23 | 37,7 / 43,7 | 38,7 / 48,7 |
| Schwarzer Himmel mit Rotorwarnung | 19 | 31,7 / 34,9 | 26,3 / 30,4 |

Alle acht Messfenster ergaben null verworfene oder ersetzte Stimmen und keinen WebGL-Fehler. Auf den Querformaten der Flugprüfung bleibt die Anzeige der Rakete über dem Visier. Die Flares links haben einen abgegrenzten Taster. Bei der AC-130 liegt die gemessene Bildzeit höher als bei beiden Helis. Eine feste Bildrate auf Geräten lässt sich daraus nicht ableiten.

## Durchläufe und Wiederaufnahme

Alle 39 Einzelstarts endeten im Bericht. Die Tabelle gibt simulierte aktive Sekunden an. 0 und 1 sind Haupt- und Alternativweg, 4 folgt dem Hauptweg mit Besuch des Spinds. Die Stichproben zur Umkehr sind davon getrennt. Die Zahlen beschreiben automatisierte Eingaben mit genauer Zielwahl. In der letzten Spalte stehen zusammen 184 ausgegebene Kontrollpunkte. Jeder wurde sofort über den Spielstandleser geladen und sein kompletter Auftrag mit dem Ausgangszustand verglichen. Die Wege, Zeiten, Koordinaten beim Wechsel, IDs und Orte der Entnahme liegen zusammen in `Wege.json` im lokalen Paket.

| Kapitel | Hauptweg | Alternative | Erkundung | Ort · Modell | Geladen |
| --- | ---: | ---: | ---: | --- | ---: |
| 01 Der erste Schuss | 240.57 | 207.83 | 284.97 | Schichtbüro · `nail` | 21 |
| 02 Ground Zero | 279.41 | 253.23 | 312.07 | Pausenraum Crew · `taser` | 12 |
| 03 Feindliche Übernahme | 306.33 | 309.16 | 336.67 | Ersatzteillager · `rivet` | 18 |
| 04 Stille Nacht | 144.16 | 272.62 | 160.23 | Gartenhaus · `bow` | 12 |
| 05 Die letzte Brücke | 259.80 | 250.67 | 280.50 | Kühlraum · `flare` | 12 |
| 06 Tiefschlag | 394.41 | 390.28 | 421.38 | Segelmacherei · `gl` | 15 |
| 07 Teufelsbrücke | 266.42 | 267.67 | 283.37 | Werkbude · `rocket` | 12 |
| 08 Adlerauge | 283.15 | 283.52 | 291.12 | Werkzeuglager · `fern` | 12 |
| 09 Réduit | 243.12 | 239.81 | 262.92 | Fahrdienst · `flamer` | 14 |
| 10 Weisser Tod | 353.18 | 352.37 | 380.27 | Trockenraum · `m82` | 12 |
| 11 Schwarzer Himmel | 456.04 | 520.44 | 469.28 | Spinde · `sechser` | 15 |
| 12 Stahlgewitter | 236.32 | 240.14 | 260.65 | Malersaal · `gatling` | 15 |
| 13 Eidgenosse | 300.88 | 248.43 | 433.57 | Pförtnerraum · `quad` | 14 |

Im Browser lief die Kampagne aus einem leeren Testprofil vom Fernseher bis zum Epilog. Überprüft wurden alle zwölf Übergänge, die Freischaltungen, sechs Statistikzeilen je Kapitel, Fortsetzung und das unveränderte Profil ausserhalb der Kampagne. Die Menühandlung erfolgte über Playwright. Für die Kapitel übernahm der Eingabespieler in `tests/swiss-weg.mjs` die Simulation. `tests/swiss-neuversuch.mjs` prüft den Fehlversuch in Zürich und die anschliessende Übernahme des gespeicherten Vorrats.

## Behobene Befunde und verbleibende Grenzen

- Kapitel 07, bei Gischt nach dem Durchqueren der Strassengalerie. Die Raute wies 65 m zurück. Der Anker liegt jetzt am Ausgang. Erreichen des Stollens oder der Gischt wechselt auf die Steinbrücke. Die drei wiederholten Läufe prüfen das an der jeweiligen Stelle. Die neue Treppenfläche war zwischenzeitlich ohne Knoten im Fussnetz, was den Dienst nach 2,625 Sekunden abbrach. Sie liegt jetzt ausserhalb der Wegknoten.
- Kapitel 08, nach dem Abwehrflug gegen R2. Der frühere Leser behandelte das Abdrehen wie einen ungültigen Verbleib. Die Korrektur unterscheidet die Dienstversionen. Beide Zugläufe endeten an der Fahrzeughalle. Der Eingabespieler holt am Funkplatz Munition aus dem vorhandenen M82-Fach und sichert zuerst die Oststellung.
- Wechsel von Zürich nach Kloten. Die MP5 verlor beim Umsetzen auf den anderen Platz die vorgemerkte Paarwahl. Die Übernahme sucht jetzt nach dem Modell. Eine manuelle Entscheidung hat Vorrang. Der Test bestätigt auch das Abwählen und erneute Laden.
- Kapitel 11, direkt nach der Übernahme zum Südhof schwenken. Der zweite Panzer sollte idealerweise erst später in den Blick kommen. Er ist bereits aus dem ersten Winkel erreichbar. Im ersten normalen Sichtfenster wurden einschliesslich vorhandener Gegner 28 Personen erfasst. Beide Punkte sind im Flugbericht mit den Zeitmessungen eingeordnet.
- Die vollständige Sichtkontrolle an jeder Öffnung, jeder Umweg an jeder Gabelung und die subjektive Hörprobe auf realer Hardware sind noch offen. Die 13 Umkehrtests beginnen isoliert an den jeweiligen Abzweigungen und halten Wachen für die Messung betäubt. Sie ergänzen die kompletten Kampagnenwege mit aktiven Gegnern.
- Der direkte Aufruf von `node tests/gang-kontakt.mjs` traf wie die im Weltbericht beschriebene Einzelprobe auf die bestehende Importreihenfolge von `lamps`. Das Modul exportiert Messfunktionen. Der eigentliche Test `node tests/swiss-gegnerbewegung.mjs` importiert diese nach der Simulation. Die alten Erwartungen an die Zahl der Stopps trafen auf die geänderte Besetzung nicht mehr zu. Neu gemessen und festgeschrieben sind 51 Stopps, davon 50 aufrecht. Die vier früheren Zürcher Stopps wurden bei denselben Takten bestätigt. Die Grenzwerte für Fussversatz, Sprung, Flugzeit und Richtungswechsel blieben erhalten.

## Tatsächlich ausgeführte Befehle

Im Ordner `fehldruck/` unter Windows mit Node 24.15.0, Python 3.10 und Chrome 159.0.8154.108. Bei den Routen zählen die letzten Wiederholungen der internen Karten 07, 04 und 13. Die Flugfälle und Eingabespuren für die Tonprobe entstehen mit den Befehlen des Flugberichts. Die Bild- und Modellprüfungen sind in den drei Teilberichten einzeln aufgeführt.

```powershell
$Q = Join-Path $env:TEMP 'swissman-pruefung-v6-2312'
$Alt = Join-Path $env:TEMP 'spasswebsite-luft-v4-2312\fehldruck'
node tests/swiss-v6-inventar.mjs
node tests/swiss-v6-ausgabe.mjs $Alt
node tests/swiss-folge.mjs
node tests/swiss-v6-routen.mjs 1,5,7,12 4,0,1 $Q
node tests/swiss-v6-routen.mjs 2,8,9 4,0,1 $Q
node tests/swiss-v6-routen.mjs 3,4,11,13 4,0,1 $Q
node tests/swiss-v6-routen.mjs 6,10 4,0,1 $Q
node tests/swiss-v6-routen.mjs 7,4 4,0,1 $Q
node tests/swiss-v6-routen.mjs 13 4,0,1 $Q
node tests/swiss-v6-abzweige.mjs
node tests/swiss-gegnerbewegung.mjs
node tests/swiss-v6-belaege.mjs
node tests/swiss-v6-glas.mjs
node tests/swiss-v6-markt.mjs
node tests/swiss-v6-uebergaenge.mjs
node tests/swiss-v6-flug.mjs
node tests/swiss-v6-zuerich.mjs
python -B -X utf8 tests/swiss-kampagne.py --limit 300
python -B -X utf8 tests/swiss-v6-menue.py "$Q\menue"
python -B -X utf8 tests/swiss-auftakt.py "$Q\auftakt"
python -B -X utf8 tests/audio.browser.py
python -B -X utf8 tests/swiss-v6-ton.py "$Q\flug" "$Q\ton"
git diff --check
```

Weitere bestandene Einzelaufrufe mit `node tests/<Name>.mjs` waren `swiss-auftakt`, `kloten-nachtschicht-bau`, `swiss-meggen-aufnahme`, `reduit-film`, `reduit-lift`, `bern-signal`, `luzern-einsatz`, `swiss-neuversuch`, `swiss-adlerauge-speicher`, `save`, `arsenal`, `arsenalklang`, `munition`, `paar`, `weapons`, `gang-richtungen`, `gang-sonderposen`, `swiss-pave`, `swiss-bord`, `swiss-v6-glas`, `swiss-v6-markt`, `swiss-v6-fussdienst`. Der Prüflauf nach dem Spielcommit umfasst Ausgabe samt V4-Ständen, Bodenbeläge, Glas, Markt, Übergänge, Abzweige, Flugabwehr und die integrierte Zürich-Probe. Die übrigen Messungen wurden während der Entwicklung am lokalen Stand erhoben. Wegen der getrennten Testprofile wurden keine persönlichen Spielstände verändert.
