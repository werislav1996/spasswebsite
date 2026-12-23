# B · Integrationsbericht für Fehldruck

23.12.2026 · Waffen und Fahrzeuge · B01 bis B15

## Nachtrag zum Livegang mit V6

Der nachfolgende B-Bericht beschreibt den eigenständigen Stand `9ffc0bee6b106d562f81cefb655b2dcdba6ceb6c` vor der Zusammenführung. Für den anschliessend beauftragten Livegang wurde der bereits veröffentlichte V6-Stand `d8bc3f1586c620ffe36c72c6065545a6aa2dbfd8` aus PR 38 als erster Elternstand verwendet. Die gemeinsame Basis war `43e1146`. Die Integration erfolgte auf `fehldruck/integration-v6-b-2312`. Die folgenden Prüfergebnisse ergänzen die ursprüngliche Liste am Ende des Berichts.

1. [Startwahl und Glas](tests/b-v6-auswahl.mjs) bestanden mit echtem Spindfund in Kapitel 08, Wechsel auf Betäubung, Vorrat und Laden. Die Dämpfung durch Glas fliesst auch in den Personenschaden von Betäubung, Brand und Dragon’s Breath ein. Geprüft wurden sechs Treffer im Sofort- und Fokuspfad.
2. [Raute und Wechsel](tests/b-v6-wechsel.mjs) bestanden in 480 Canvas-Bildfolgen mit Rotationsdruck, Automatikmodul und Akimbo bei 1280 × 720 sowie 390 × 844.
3. Derselbe Test prüft 48 Wechsel nach Abbruch unmittelbar vor und nach der Munitionsbuchung. Hand, Magazin, Reserve, Sichtbarkeit und Wechseltonereignisse wurden bei 30, 60 und 120 Hz verglichen.
4. [Fahrzeugkontakt](tests/b13-kontakt.mjs) bestand auch mit V6-Gang, sechs zusätzlichen Querungen bei Vorwärts- und Rückwärtsfahrt und Prüfung der belasteten Fusspositionen. Hinzu kommen die Langsamfahrten mit betäubter Wache.
5. [Panzer und Scheiben](tests/b14-panzer.mjs) bestanden mit 190 Messungen einschliesslich der alten und der aktuellen Pave-Ladung. Ein Bordtreffer zerbrach das Fensterband, der Panzer dahinter blieb bei 490 HP. Die aktualisierten Zahlen stehen in der [Panzermatrix](B14-PANZER.md).
6. [AC-130 und Flugabwehr](tests/swiss-v6-flug.mjs) bestanden mit gleichzeitiger Raketenwarnung, beiden Kampfpanzern, dem durch das Hallendach geschützten APC, Flares und getrennten HP. V6 meldet den Abpraller der Minigun am Kampfpanzer und die Ergebnisse direkter und indirekter Treffer. Die Flugprüfung umfasst auch die Wärmebildzustände und die Varianten der Crew-Rettung.
7. Die alten V6-Module lieferten 27 lesbare SWISSMAN-Stände für [b-altstand.mjs](tests/b-altstand.mjs). Die Ausfallprüfungen bestanden auf dem gemeinsamen Stand. V6 kann einen angeschlagenen Antrieb im Luftdienst über `antriebAus` ausrollen lassen. Ein schwerer Hecktreffer bewirkt mit `antriebsausfall` einen sofortigen Stopp. Anzeige und Rauch berücksichtigen beide Fälle. Kapitel 11 endete mit vier Kanonenschüssen und zwei Wracks nach 236,32 s.

Alle acht B-Prüfprogramme bestanden auch im kombinierten Stand. Dazu kamen `swiss-v6-ausgabe`, `swiss-v6-glas`, `swiss-v6-fussdienst` und `v6-gang`. Die lokale WebGL-Probe meldete bei Desktop und emuliertem Touch keine Konsolen- oder Netzfehler. Die gezielte Audioprüfung lief in Stereo und Mono. Die isolierten Prüfszenen und die technische Tonprüfung lassen keine Aussage über sämtliche Kampagnenwege oder die Wiedergabe auf realen Mobilgeräten zu. Die drei unten genannten historischen Testbefunde gelten für die eigenständige B-Prüfung.

## Ursprünglicher Bericht vor der Integration

**Alle 15 Arbeitspunkte sind im separaten B-Branch umgesetzt.** Die acht neuen fachlichen Prüfprogramme, der Vergleich mit alten Spielständen und der WebGL-Lauf bestanden. Drei bestehende Prüfungen scheiterten jeweils auch auf der unveränderten Basis. Die konkreten Befunde und die sieben offenen Prüfungen mit V6 stehen weiter unten.

[43 Einzelbilder](previews/b-waffen-fahrzeuge/README.md) · [Munition und Betäubung](B05-B06-MUNITION.md) · [411 Messzeilen](B05-MESSWERTE.csv) · [Animationsliste](B07-B12-ANIMATION.md) · [Panzermatrix und Munitionsvorrat](B14-PANZER.md)

## B · Übergabe und Isolation

| Merkmal | Stand |
|---|---|
| Quelle | `https://github.com/werislav1996/spasswebsite.git`, Unterordner `fehldruck/` |
| Verifizierter Stand von `origin/main` bei Arbeitsbeginn | `43e11465a6bd616470c1a4c8bf4fcb8151ade80f` |
| Eigener Branch | `fehldruck/b-waffen-fahrzeuge` |
| Letzter Commit mit Änderungen am Spielcode | `45cc7de6d920d3af0b2c9ac9e050b5b1fda40be5` |
| Stand einschliesslich aller Prüfprogramme vor diesem Bericht | `70801ece37571657d4fd9620b44afd776bcbc5fd` |
| Vollständiger B-Stand | Der letzte Commit ergänzt diesen Bericht. Die genaue Spitze liefern `git rev-parse HEAD` in der B-Kopie und `git bundle list-heads Fehldruck-B.bundle` im Übergabeverzeichnis. |
| Begrenzung | Eigene Git-Datenbank mit flacher Historie ab der genannten Basis und Sparse-Checkout für das Spiel und seine lokalen Assets. Alle versionierten Änderungen liegen in `fehldruck/`. |

Die gemeinsame Arbeitskopie war bei Beginn lokal verändert. Ihr Branch, ihre Dateien und die Arbeitsbereiche von A blieben unangetastet. Keine Arbeit an der Switch-Monitor-Anwendung. Die Prüfungen liefen in B mit eigenen Ausgaben, exportierten Basisdateien, lokal erzeugten Spielständen und frischen Browserkontexten auf freien Loopback-Ports. Es gab keinen Merge, Push oder Deploy. Der parallele V6-Stand wurde weder übernommen noch auf Konflikte geprüft.

Das inkrementelle Git-Bundle setzt den Basis-Commit voraus. Im vollständigen Integrationsrepository lässt sich die Übergabe rein lesend mit `git bundle verify <Pfad-zum-Bundle>` prüfen. Die flache B-Kopie reicht für den Vergleich mit der Basis. Für abweichende Ursprungsstände den gemeinsamen Vorfahren im vollständigen Repository bestimmen. Den gesamten B-Diff zeigt dort nach dem Einlesen des B-Branchs der folgende Befehl.

```sh
git diff 43e11465a6bd616470c1a4c8bf4fcb8151ade80f..fehldruck/b-waffen-fahrzeuge -- fehldruck/
```

### Reihenfolge der Änderungen

| Commit | Inhalt |
|---|---|
| `c830150` | B02–B04, Canvas-Referenz und kompakte Schrot- und Flammenanzeigen |
| `3a00de8` | B01, Geometrie und Mündungsfreiheit |
| `932d2a5` | B13, angenommener Fahrweg und einmaliger Fahrzeugkontakt |
| `939069f` | B14–B15, Wanne, Turm, Flächenschaden, Ausfälle und Wrack |
| `4754b77` | B07–B12, Kipplauf, Handwege, Ladezustände und Rücklauf |
| `7050d5d` | B13, Kontakt bei geringer Geschwindigkeit und beim Wegfahren |
| `45cc7de` | B05–B06, direkter Personenschaden, Feuer und Betäubung |
| `2e1978b` | B01–B15, Altstände, Spielanleitung, Panzerwerte und Bildprüfung |
| `28bf1f1` | B06, eigene Web-Audio-Prüfung für die Ladungen |
| `70801ec` | B01, Vergleich gedämpfter Schüsse mit der Basis |
| Abschluss | B-Integrationsbericht und Nachtests |

## B01 bis B04 · Modelle und Visier

**B01 bestanden.** [arms-punkte.js](arms-punkte.js) · `kanten`, `suppressorSize`. [arms-optik.js](arms-optik.js) · `kantig`. [weapons.js](weapons.js) · `muzzleBlocked`. Bei der Desert Eagle wächst das Gehäuse von 48 × 33 auf 48 × 53 Modelleinheiten. Die Oberkante bleibt bei +16,5 und die Unterkante wandert auf −36,5. Der Aufbau ist um 10 Einheiten abgesenkt. Ring und Bohrung bleiben konzentrisch zum Lauf. Endkappen, Fasen, Flanken, Details und die Kollisionsprobe folgen dem neuen Gehäuse. Weitere Zuwächse nach unten betragen beim Setzer 8, beim M82 14, beim Rotationsdruck 12, bei der Walze 8 und beim Fernsatz 7. Neun runde Modelle blieben unverändert. [b-daempfer.mjs](tests/b-daempfer.mjs) prüft die Geometrie. [b-altstand.mjs](tests/b-altstand.mjs) vergleicht 16 gedämpfte Schüsse aus Hüft- und Zielhaltung einschliesslich der linken Hand. Ursprünge, Zielrichtungen und einzelne Flugrichtungen entsprechen der Basis. Montage, Laser, offene Visierung, Mikro-Rotpunkt, Schuss und Paar sind im [Bildvergleich](previews/b-waffen-fahrzeuge/README.md) zu sehen.

**B02 bestanden.** [zielbild.js](zielbild.js) · `fadenkreuz`, Zweig `if(g.akimbo)`. Die [vorher aufgezeichneten Canvas-Befehle](tests/b-zielbild.json) stimmen für links, rechts und vier abwechselnde Schüsse einschliesslich Farben und Bögen überein. Die Paaranzeige bleibt beim Zielen erhalten. [b-zielbild.mjs](tests/b-zielbild.mjs) kontrolliert auch die tatsächlich feuernde Hand.

**B03 bestanden.** [zielbild.js](zielbild.js) · `else if(flinte)`. Nach 300 Schritten mit gehaltenem Abzug und 320 Schritten Erholung kehren beide Ellipsen auf ihre Ruhewerte zurück. Messung in CSS-Pixeln bei 1080 Pixeln Höhe, 67° vertikalem Sichtfeld, Hüftfeuer und 120 Hz. Die Maxima erfassen jeweils beide Ellipsenachsen.

| Modus | Schüsse | Maximum Basis | Maximum B | Ruhedurchmesser Basis → B |
|---|---:|---:|---:|---:|
| Rotationsdruck, Dauerfeuer | 12 | 387,43 × 387,30 | 193,71 × 193,65 | 160,00 → 80,00 |
| SG 550 mit Automatikschrot | 4 | 287,76 × 287,72 | 143,88 × 143,86 | 150,80 → 75,40 |

Das alte Ruhebild des Unterlaufs überstieg bereits das neue Maximum. Beide automatischen Anzeigen verwenden durchgängig den halben Massstab und behalten ihren dynamischen Verlauf. Der Mindestradius beträgt vier Pixel. Einzelmodus, Walze und Repetiermodul bleiben bei 208,73, 122,02 und 130,04 Pixeln auf der ersten Achse. Die Prüfsummen für Seed, Kornzahl, Ursprung, Richtung und Garben aller fünf Läufe stimmen mit der Basis überein. `naechste`, `schirmkreis` und [streuung.js](streuung.js) blieben unverändert.

**B04 bestanden.** [zielbild.js](zielbild.js) · `id==='flamer'`. Ein offener Kreis mit Radius 9 zeigt den gebündelten Strahl, ein abgerundetes Rechteck von 30 × 12 den breiten Modus. Der Faktor liegt zwischen 0,85 und 1,45. Die Form folgt `g.alt` im Umschaltschritt und bleibt über 43 Feuertakte je Prüfung bei 390, 844 und 1080 Pixeln Höhe stabil. Die Flammenfläche, Reichweite und der Verbrauch bleiben beim bisherigen Spielcode.

## B05 und B06 · Munition

**B05 bestanden.** [munition.js](munition.js) · `loadSpec`, `effectOf`. [combat.js](combat.js) · `körpertreffer`, `contactHit`, `kornTreffer`, `explode`, `injure`. [wirkung.js](wirkung.js) · `brandstärke`. Die [Messmatrix](B05-MESSWERTE.csv) umfasst 70 Konfigurationen, 236 HP-Vergleiche und 175 Prüfungen der Auswahl ohne vergleichbare Spezialladung. Beim Gegenlauf mit den früheren Wirkungsmodulen verfehlten 226 HP-Vergleiche das Soll. In B bestanden alle Fälle. Die CSV stimmt mit der erneuten Ausgabe überein. Die Prisma verwendet einen rechnerischen Grundwert von 193 HP und eine getrennt geprüfte Hartkernvorgabe.

Am isolierten Ziel mit 10 000 HP aus fünf Metern verlor die Wache durch Korrex-Standard 37 HP, durch Brand 37 + 3 und durch Explosiv 38 + 2. Eine vollständige Rotationsdruck-Garbe mit Dragon’s Breath ergab 129 gegenüber 117 HP. Beim Unterlaufwerfer ergaben drei Sekunden Exposition einschliesslich anschliessendem Nachbrand 165 gegenüber 90 HP, ein Verlassen nach 0,25 Sekunden 66 HP. Drei aufeinanderfolgende Brandgranaten erzielten 297 gegenüber 270 HP. [Messverfahren und Grenzen](B05-B06-MUNITION.md) erklären die kontrollierte Trefferzahl, Kopf-, Rüstungs-, Schild- und Deckungsproben.

**B06 bestanden.** [munition.js](munition.js) · `loads.soft`, [combat.js](combat.js) · `injure`, `fireBack`, `entscheidungen`, [actors.js](actors.js) · `pose`, [impact.js](impact.js) · `treffer`. Die sichtbare Ladung heisst **Betäubung**. Der Personentreffer kostet aufgerundet 12 % des Grundwerts vor Zonen- und Schutzregeln. Der bestehende Zustand `e.stun` hält mindestens bis `s.t + 2`. Treffer erneuern die Frist, längere Fristen bleiben erhalten. Die laufende Aktion bricht ab. Kopf und Arme sinken ab. Nach Ablauf übernimmt die KI. Schwere Wachen reagieren ebenfalls, frontale Schilde und Boss widerstehen. Andere Markierungsquellen bleiben aktiv.

[arms-ladung.js](arms-ladung.js), [montage.js](montage.js), [hud.js](hud.js), [werkstatt.js](werkstatt.js) und [fx.js](fx.js) verwenden die aktualisierten Informationen und Farben. `soft` bleibt der Schlüssel für Vorrat, Waffe, Varianten und fliegende Geschosse. [b06-betaeubung.mjs](tests/b06-betaeubung.mjs) prüft unter anderem Unterbrechung, Erholung, Pause, Schutzfälle und Laden. Auch die alte Vorratsmenge aus der echten Basis blieb erhalten.

## B07 bis B12 · Waffenbewegungen

Die [vollständige Prüfliste](B07-B12-ANIMATION.md) enthält die Aktionen und Unterstützungsgrenzen je Eintrag sowie die Messung vor und nach der Änderung. [b-animation.mjs](tests/b-animation.mjs) verwendet die echten lokalen Three.js-Modelle und die Spieluhr. [b-bilder.py](tests/b-bilder.py) ergänzt die [WebGL-Ansichten](previews/b-waffen-fahrzeuge/README.md).

| Punkt | Status und Suchanker | Messbefund |
|---|---|---|
| B07 | Bestanden · [arms-ausgabe.js](arms-ausgabe.js) · `granul`, `a.hinge`, `a.korn` | Das Korn liegt im Scharnierraum bei (0, 104, −218), geschlossen bei (0, 76, −366). Die feste Kimme bleibt bei (0, 76, 24). Genau ein Korn folgt dem Lauf bis −0,85 rad. Öffnen, Auswurf, Einsetzen, Schliessen, Inspektion, Abbruch und Optikwechsel bestanden. |
| B08 | Bestanden · [arms-haltung.js](arms-haltung.js) · `ausgabePose`, `ausgabeHands`, [arms-trommel.js](arms-trommel.js) · `trommelWechsel` | Grösster Handweg pro Tausendstel der Ladezeit in Modelleinheiten beim AKM 52,38 → 4,84, SG 550 61,07 → 4,74, M82 83,72 → 5,25 und Rotationsdruck 365,29 → 9,18. Die MP5 öffnet beim Leerwechsel vor dem Magazinwechsel, die Mini-Uzi greift danach zum oberen Schieber. Das gekoppelte Gurt- und Deckelsystem des Dauerauftrags bleibt erhalten. |
| B09 | Bestanden · [arms.js](arms.js) · `mount`, `track`, [arms-mesh.js](arms-mesh.js) · Zeigefinger | Bei der Abtastung mit 1001 Posen blieb jeder gemessene Schritt unter 13 Einheiten. Geprüft wurden unter anderem Trommeln, verlängerte Magazine, beide Hände, Laser, Dämpfer und Unterlauf. Der Abzugsfinger löst sich beim Laden. Eine vollständige Kollisionsprüfung jedes Fingers ist offen. |
| B10 | Bestanden · [arms.js](arms.js) · `exchange`, `restgriff`, [arms-haltung.js](arms-haltung.js) · `ladespur`, [weapons.js](weapons.js) · `processReload` | Abbruch 1 ms vor und nach der Buchung, taktischer und leerer Wechsel, Trommeln und bei zehn Modellen der bestehende Schnellwechsel mit 68 % Ladezeit. Nach einem Schuss erfolgt am Kipplauf bei 27 % ein Auswurf, bei unbenutztem leeren Lauf oder intakter Patrone keiner. Die Munitionsbuchung bleibt im bisherigen Waffenablauf. |
| B11 | Bestanden · [arms.js](arms.js) · `recoil`, `mount` | Unterschiedlicher Nachlauf je Klasse innerhalb der bestehenden Beruhigungszeit. M82, Dämpfer, Rauch und Mündungslicht folgen dem 54-mm-Rücklauf. Rückstoss am Anfang und Ende geprüft. Keine neue Kamerakurve und keine Änderung an Feuerrate oder Wechselton. |
| B12 | Bestanden · [tests/b-animation.mjs](tests/b-animation.mjs) · `arsenal`, `katalog` | 41 Einträge aus `GUNS`, `VARIANTS` und `MODULE` mit jeweils 14 Aktionsspalten bei 30, 60 und 120 Hz. Die Ergebnisse stimmen über die drei Zeitschritte überein. Die Matrix unterscheidet bestanden, Fehler, nicht unterstützt und nicht geprüft. Die Werte sind simulierte Schrittweiten, keine gemessenen GPU-Bildraten. |

## B13 bis B15 · Bodenfahrzeuge und Panzer

**B13 bestanden.** [swiss-fahrt.js](swiss-fahrt.js) · `strassenfahrt`, `pruefeFahrt`. [swiss-fahrzeugkontakt.js](swiss-fahrzeugkontakt.js) · `ersterKontakt`, `fahrzeugkontakt`, `gueltigeKontakte`. Die Probe verbindet die Ausgangspose mit dem vom Fahrwerk akzeptierten Ergebnis. Sie berücksichtigt Drehung, Höhe, Wände und den Körperradius von 0,32 m. Acht Zentimeter Spiel an der Kontaktkante verhindern Wiederholungen. Ein stehendes oder ausschliesslich drehendes Fahrzeug löst keinen neuen Treffer aus. Schaden entsteht erst ab 0,08 m/s. Für Wagen gilt 4 + 9,7 × Kontaktgeschwindigkeit, für den Panzer 24 + 44 × Kontaktgeschwindigkeit, jeweils höchstens 202 HP. Der begrenzte Stoss nutzt die bestehende Verschiebung mit Boden- und Wandprüfung.

[b13-kontakt.mjs](tests/b13-kontakt.mjs) prüft 24 Fahrten mit `car1`, `car2` und `tank` in beiden Richtungen bei 30, 60, 120 Hz und 0,25 s Schrittweite. Je zwei getroffene Gegner, zwei Spielerabschüsse und keine zusätzlichen Schüsse, Treffer oder Kopftreffer in der Schussbilanz. Hinzu kommen ein Streifkontakt über 0,3 s, echte Trennung, Wegfahren, Kurvenersatz, blockierte Fahrt, Mostereiwand, Gefälle, andere Höhen, Insassen und geschützte Figuren. In 18 zweisekündigen Langsamfahrten mit `mission.step` und einer betäubten Wache trat nach der Korrektur des Stosses jeweils genau ein Kontakt auf. Ein gespeicherter Kontakt löst beim Laden keinen neuen aus. Die Missionsprüfungen für Eskorte, Fahrt, Kontrollpunkte und Kapitel 11 liefen durch. Seitliche Bewegung mit der neuen V6-Ganglogik bleibt ein kombinierter Nachtest.

**B14 bestanden.** [combat.js](combat.js) · `contactHit`, `kornTreffer`, `explode`, `fly`. [swiss-fahrt.js](swiss-fahrt.js) · `einschlag`. [swiss-fuhrpark.js](swiss-fuhrpark.js) · `panzerKontur`. [swiss-panzerwirkung.js](swiss-panzerwirkung.js) · `panzerwirkung`, `panzerDruck`. Die vorher fehlende Turmhülle und die pauschale Reduktion kleiner Kornkontakte sind in der [Messdokumentation](B14-PANZER.md) beschrieben. 18 Waffen- und Ladungsprofile × zwei Fahrzeugtypen × fünf Trefferorte ergeben 180 Messungen. Front, Seite und Heck verwenden 90, 100 und 125 Prozent der Klassenwirkung. Ohne Ortsdaten gilt eine neutrale Fläche. `rocket` ist der Raketenwerfer. Im Arsenal gibt es keine zusätzliche Panzerfaust-ID.

Gegen den Kampfpanzer mit 490 HP benötigt der Raketenwerfer frontal drei Treffer, der Einzellader fünf und die eigene Kanone zwei. Das APC mit 355 HP braucht seitlich zwei Raketen. Bei einem Bodentreffer einen Meter neben dem Kampfpanzer verursachte die Rakete 157,24 HP Schaden. Glas und ein zweiter Rumpf blockierten die geprüfte Druckwelle. Die eigene Flotte, `swiss10/dienst` und `swiss-adlerauge-fahrzeuge.js → talTreffer` behalten ihren Sonderpfad. Kapitel 11 endete auf Normal nach 236,27 s mit vier Kanonenschüssen für beide Ziele. Es besteht kein nachgewiesenes Pflichtdefizit. Falls A einen zusätzlichen reinen Fussweg gegen einen Kampfpanzer von vorn plant, fehlen beim Einzellader eine Granate und beim Unterlauf vier. Als Fundort käme der Werkzeugbereich vor dem Werkring in Frage. B belässt Karten und Fundtabellen unverändert.

**B15 bestanden.** [swiss-konvoi.js](swiss-konvoi.js) · `einschlagWagen`, `transportTreffer`, `gegenfeuer`, `konvoiSchritt`, `konvoiGrenzen`. [swiss-strassenantrieb.js](swiss-strassenantrieb.js) · `durchfahrt`. [swiss-cockpit-modelle.js](swiss-cockpit-modelle.js) · `modell`. Ein wirksamer direkter Hecktreffer ab 80 HP setzt den Antrieb ausser Betrieb. Ab 104 Turmpunkten sperrt das Geschütz. Der Luftdienst behält die eigene Turmwertung. Im zweisekündigen Versuch schoss das bewegungsunfähige Ziel einmal, das entwaffnete und das zerstörte Ziel je nullmal. Bei null HP folgt genau eine Zerstörung. Der eigene Panzer überwindet die abgesenkte Wrackhülle. Die vereinfachte Turmform hat keine eigenen Trefferzonen für Rohr und Anbauteile.

[b14-panzer.mjs](tests/b14-panzer.mjs) prüft Motor-, Waffen- und Totalausfall an allen sieben regulären gegnerischen Panzern nach Wiederaufnahme sowie fehlerhafte Gegenproben. [b15-panzerbild.mjs](tests/b15-panzerbild.mjs) prüft sieben Modelle. Die [WebGL-Bilder](previews/b-waffen-fahrzeuge/README.md) zeigen den intakten Kampfpanzer und das Wrack nach 1, 31 und 56 Sekunden in einer Modellansicht. Der Altstandsvergleich übernahm 27 SWISSMAN-Spielstände einschliesslich der 13 Missionsstarts, sieben Wracks und fünf alter Turmausfälle.

## B · Hinweise zu gemeinsam berührten Funktionen

| Bereich | Bei der Zusammenführung erhalten |
|---|---|
| Waffen, Startwahl, Fund und Bestand | `soft` bleibt in `baseLoad`, Vorräten und Projektilen erhalten. Das optionale `bodyDamage` aus `loadSpec` wirkt nur beim direkten Personenkontakt. `damage` bleibt das Flug- und Materialprofil. `suppressorSize` ergänzt `offsetY`. Der geänderte Platzbedarf in `muzzleBlocked` gilt nur für kantige Dämpfer. |
| Figuren und Darstellung | Im HUD den Aufruf von `fadenkreuz` und die von A gesteuerten Anzeigen zusammen erhalten. `actors.js → pose` legt die Betäubung auf Kopf und Arme. Gang, Füsse und Wärmebild gehören zu A. Beim Waffenwechsel das lokale `restgriff` und den Tonablauf von A gemeinsam prüfen. |
| Schaden | `combat.js → injure` übernimmt optional `kopfSchaden` für den direkten Anteil. Der Druck erhält keinen Kopfbonus. Fahrzeugkontakt verwendet `environment`, `owner:'player'` und `folge:true`. Keine zweite Schadensbuchung für V6-Trefferanzeigen. |
| Bewegung und Spielstand | In `strassenfahrt` erfolgt der Kontakt unmittelbar nach `fahrwerk` und vor dem Setzen der Fahrerpose. Das optionale `s.sw.ride.flotte[].kontakte` enthält eindeutige gültige Gegnerindizes. `pruefeFahrt` akzeptiert das Feld nur bei Bodenfahrzeugen. |
| Panzer und Bordwaffen | `einschlagWagen` nimmt optional als siebtes Argument `{at,load,druck,bord}` an. `transportTreffer` akzeptiert optional als sechstes Argument die berechnete Wirkung. `druckAufPanzer` spart das direkt getroffene Ziel aus. Deckung vor der Zerstörung von Glas prüfen. In [swiss-bordabwehr.js](swiss-bordabwehr.js) und [swiss-dienst.js](swiss-dienst.js) die eigene Turmhülle bei der Sichtprüfung auslassen. |
| Konvoi und Laden | Neu ist optional `s.sw.konvoi[].antriebsausfall` mit Wert `true` bei stehendem Fahrzeug. `trefferTurm`, `waffenausfall`, `defekt` und `zustand` sind bestehende Felder. `panzerstand` prüft die Kombinationen. `wrackKontur` verwirft die alte Hülle sofort. Alte Stände ohne neue Felder bleiben zulässig. |

## B · Prüfungen nachvollziehen

Das Spiel läuft als statische Seite mit lokalen ES-Modulen. Für diese Änderungen war kein Paketbau erforderlich. Die Befehle laufen aus `fehldruck/`. Verwendet wurden Node.js 24.15.0, Python 3.10, Playwright sowie lokal vorhandene Browser. Für die Bildausgabe einen eigenen freien Ordner angeben.

```sh
node tests/b-daempfer.mjs
node tests/b-zielbild.mjs
node tests/b05-munition.mjs --csv
node tests/b06-betaeubung.mjs
node tests/b-animation.mjs --matrix
node tests/b13-kontakt.mjs
node tests/b14-panzer.mjs --fahrt
node tests/b15-panzerbild.mjs
python -B -X utf8 tests/b-bilder.py --bilder ../B-Bilder-neu --regression
python -B -X utf8 tests/mechanikbild.py
python -B -X utf8 tests/handgriffe.py --nur werfer gewehre
python -B -X utf8 tests/audio.browser.py --munition
```

Für den Altstandsvergleich lässt sich der frühere Code ohne Branchwechsel in ein eigenes freies Verzeichnis exportieren. Die folgenden Pfade liegen neben dem Spielordner. Keine bestehenden Ausgaben überschreiben.

```sh
git -C .. archive --output=B-Referenz.zip 43e11465a6bd616470c1a4c8bf4fcb8151ade80f -- "fehldruck/*.js" "fehldruck/tests/*.mjs" "assets/cast/three.min.js"
python -B -m zipfile -e ../B-Referenz.zip ../B-Referenz
node tests/b-altstand.mjs ../B-Referenz/fehldruck
```

- **Browser.** Chromium 153 mit SwiftShader, Desktop 960 × 540 und emuliertes Touch-Gerät 844 × 390. Die Übung lief über einen eigenen lokalen HTTP-Server. Keine Konsolen-, Seiten- oder Ladefehler. Zusätzlich bestanden 324 Kombinationen, neun Trommeln, sechs Dämpfer, vier Griffe und drei Einbauvorgänge. Der mechanische Browserlauf prüfte unter anderem 31 Grundmodelle, 486 Montageansichten und 45 Visierlinien. Die Handgriffprüfung spielte zwei Werfer- und neun Gewehrschüsse ab.
- **Web Audio.** Die gezielte Probe bestand in Chrome 159 in Stereo und Mono. Bei `soft` betrugen Direkt- und Hallverstärkung 0,580 und 0,0298 gegenüber 0,910 und 0,1229 bei Standard. Der Tiefpass lag bei 4530 Hz. Der weiter unten genannte vollständige Audiotest bleibt separat.
- **Bestehende Waffen- und Zustandsprüfungen.** Bestanden mit `node tests/<Name>.mjs` für `munition`, `unterlauf`, `schwer`, `explosivschrot`, `wirkung`, `dienst`, `dienst6`, `fokusflug`, `werksschutz`, `flugbahn`, `werkstatt7`, `impact-bestand`, `trefferklang`, `koerper`, `helm`, `mechanik-bestand`, `paar`, `weapons`, `arsenal`, `waffenablage`, `archiv`, `alt-inventar`, `kontrollpunkt`, `physik`, `impact-serie`, `impact-modell`, `gang-sonderposen`, `flug-bestand`, `trommelmagazine`, `arsenalklang`, `brandstellen`, `ladefolge`, `bestand-waffen` und `streuung`. Die Fachberichte beschreiben die angepassten Sollwerte und Prüfaufbauten.
- **Fahrten und Missionen.** Bestanden mit `swiss03-engstelle`, `swiss-fahrt-takte`, `swiss03-kontrollpunkt`, `swiss03-tempo`, `swiss-fahrt-vergleich`, `swiss03-eskorte`, `swiss03-inventar`, `mittelland-fahrt-kanten`, `swiss-fahrt-sicht`, `swiss-luftdienst`, `swiss-orbit`, `node tests/swiss-panzer.mjs kurve` und `node tests/swiss-adlerauge-barrett.mjs normal`. Die [Kapitelproben](B14-PANZER.md) trennen komplette Missionswege von gezielten Abzweigen und eingesetzten Testgeschossen.

### Drei ebenfalls auf der Basis reproduzierte Fehler

| Prüfung | Befund auf B und auf `43e1146` | Bedeutung für die Integration |
|---|---|---|
| `node tests/waffenstand6.mjs <Export-von-cdd5b7f/fehldruck>` | Beim Übergang von Waffenstand 5 scheitert die Wiederaufnahme von `swiss02` an der Prüfung in Zeile 18. Referenz `cdd5b7f3b0a5d6597edd23ae6148b8162fcda7c8`. | Historische Migration gesondert untersuchen. Der erfolgreiche Vergleich mit der aktuellen B-Basis deckt diesen älteren Stand nicht ab. |
| `node tests/swiss-gegnerbewegung.mjs` | Zeile 239 erwartet für Zürich fünf Stopps. Beide Stände liefern neun, mit vier zusätzlichen Einträgen für `E/24` und `E/26`. | Nach Integration mit den Gangänderungen von A erneut prüfen. Die historische Erwartung blieb stehen. |
| `python -B -X utf8 tests/audio.browser.py` | Beide Stände melden «Unvollständige Tonbank» beim Vergleich der gesamten Clipzahl. Der vollständige Lauf endet vor seinen späteren Prüfungen. | Den Gesamtbestand separat mit V6 abgleichen. Die neue Option `--munition` führt nur die Ladungsprobe aus. Die Gesamtprüfung bleibt unverändert streng. |

Es gab keine Hörprobe über reale Lautsprecher, keinen Test auf physischer Touch-Hardware und keinen gemeinsamen V6-Lauf. Die Bildproben decken ausgewählte Posen ab. Die Messreihen ersetzen keine vollständige manuelle Kampagne auf allen Geräten.

## B · Sieben Nachtests nach Abschluss von A

Auf einem separaten Integrationsbranch zuerst den geprüften V6-Stand und anschliessend B einbinden. Bei unterschiedlichen Basisständen zuerst den gemeinsamen Vorfahren feststellen. Gemeinsame Funktionen einzeln abgleichen und beide Zuständigkeiten erhalten.

1. **Startauswahl und seltener Fund.** Früheren `soft`-Vorrat wählen, schiessen, speichern und laden. Name, Menge, aktive Ladung und Betäubungsfrist müssen stimmen.
2. **Missionsraute.** Rotationsdruck, Automatikmodul und Akimbo mit aktiver Raute verwenden. Position der Raute, Handwechsel, Bogenfarben und Schrotgrösse kontrollieren.
3. **Abbruch und Waffenwechsel.** Unmittelbar vor und nach der Munitionsbuchung wechseln. Hand, Magazin, Kammer, Wechselton und Vorrat müssen übereinstimmen.
4. **Gegnerkontakt.** Je eine betäubte und seitlich laufende Wache vorwärts und rückwärts anfahren. Pro zusammenhängendem Kontakt genau eine Reaktion und Wertung, korrekter Bodenkontakt und keine Schussbuchung.
5. **Panzer hinter Glas und Deckung.** Direkttreffer, nahe Detonation und verdeckte Fläche vergleichen. V6-Trefferanzeige und tatsächlicher HP-Verlust müssen zusammenpassen.
6. **AC-130.** Beide Panzertypen unter gleichzeitiger Raketenwarnung bekämpfen. Eigene und gegnerische HP, Crew, Flares, Turmausfall, Wärmebild und Phasenwechsel getrennt kontrollieren.
7. **Wiederaufnahme.** Vor und nach Antriebs-, Geschütz- und Totalausfall laden. Kein erneuter Knall, kein reaktiviertes Wrack und keine gesperrte Missionsroute.
