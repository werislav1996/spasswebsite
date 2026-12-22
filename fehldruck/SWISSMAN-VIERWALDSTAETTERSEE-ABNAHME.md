# SWISSMAN 06 · Tiefschlag

**Vierwaldstättersee · Tag II, 05.10 Uhr · Einzelabnahme vom 22. Dezember 2026**

[Vergleichsgalerie mit Schieberegler](previews/vierwaldstaettersee-06/index.html) · [Draufsicht und Höhenprofil](previews/vierwaldstaettersee-06/flug.svg) · [Felsnase](previews/vierwaldstaettersee-06/kap.webm) · [Landeanflug](previews/vierwaldstaettersee-06/anflug.webm)

Die sechs regulären Läufe, der Sprint und der Rundgang erreichen den Transporthof. Die auf dem Nebenweg bisher übersprungene Werftphase hat jetzt in allen Läufen eine eigene Spielzeit. Der Tiefflug dauert unverändert **142,80 s über 2’900,80 Spielmeter**. Die längste Sichtpause beträgt weiterhin **7,0 s**. Ein alter Flugstand liess sich bis zum Landefeld weiterspielen. Einschränkungen betreffen die bestehende Festmacherleine, zwei kurze Sichtfenster, feste Zusatzwaffen und die Geräteprüfung.

## Veröffentlichung auf dem gemeinsamen Stand

Der Veröffentlichungsbranch `codex/swissman-vierwaldstaettersee-live-2212` übernimmt den geprüften Einzelstand `5ac626c` auf `901028dd9880d99f5f1c7f98536b7a6de2e298aa`. Die bereits veröffentlichten Änderungen für Zürich (#20), Kloten (#21), Mittelland (#22) und Luzern (#23) bleiben enthalten. Insbesondere bleiben `reussufer`, sämtliche Klotener Imports, `terminalMoebel` und die bisherigen Fundlisten erhalten. Ein Vergleich der Änderungen gegen die jeweilige Basis bestätigte vor der folgenden örtlichen Korrektur exakt die acht Diffs und 54 neuen Dateien des Einzelstands.

Die zusätzliche Prüfung mit `node tests/swiss-einrichtung.mjs` fand einen als eigenständigen Innenraum gezählten Durchgang unter dem Hallensteg. Er wird jetzt als offene Fläche mit dem bisherigen Raumklang und zwei lokalen Lichtreihen an der Tragplatte geführt. Die 16 ausgestatteten Innenräume der Mission bleiben erhalten. Der unveränderte Einrichtungstest besteht über alle zwölf Missionen mit 243 Wandankern. Der integrierte Welttest zählt 1’984 feste Requisiten. Die nachfolgenden Angaben zu Basis, Aufnahmen und Messungen dokumentieren die ursprüngliche Einzelabnahme. Die gesonderte Abnahme nach Integration aller sechs neuen Missionsfassungen bleibt offen.

## Ausgangspunkt und Umfang

- Repository `werislav1996/spasswebsite`, eigener Worktree `spasswebsite-vierwaldstaettersee-06`, Branch `codex/swissman-level-06-vierwaldstaettersee`, Basis **`7365f322132fdda4aa1748e4789f91d261ae039f`** einschliesslich PR #20.
- Vor Schreibzugriffen Arbeitsstand, Branch, HEAD und Worktrees geprüft. Den belegten Ausgangsordner und die anderen Aufträge unangetastet gelassen. Der neue Checkout war sauber. Das bereits belegte Hauptverzeichnis blieb auf seinem vorherigen Stand. Die neuen Modulnamen waren frei. Separater lokaler Server auf Port 8222, neue Browserkontexte und isolierte Teststände. Keine Abhängigkeit von Änderungen aus 01–05.
- Nur Mission 06 geändert. Flughalle, Seeausflug, Steilufer, Landefeld, Werfthalle und Transporthof bleiben erhalten. Der Pilot fliegt automatisch. Steuerung, Dialoge, Gegnerposten, Freischaltung, Adlerauge und Weiterfahrt folgen dem Basisstand. Die Prüfungen von 09 und der Gondel sind Regressionstests.

## Spielwege ab Flughalle

`tests/swiss-weg.mjs` spielt über die Simulation und deren Eingaben. Die Werte sind Spielzeit einschliesslich Anmarsch, Flug, Gefechten und Zielübergang. Die Bildproben weiter unten verwenden eigene Aufstellungen. Die Kapitelstarts zu Fuss wurden separat durchgespielt.

| Weg | Schwierigkeit | Sekunden | Meter | HP am Ziel | Werfthalle in s |
|---|---|---:|---:|---:|---:|
| Hauptweg | leicht | 283,77 | 3’343,7 | 100 | 53,71 |
| Hauptweg | normal | 283,70 | 3’343,6 | 100 | 53,63 |
| Hauptweg | schwer | 284,15 | 3’343,7 | 100 | 51,49 |
| Alternative | leicht | 282,11 | 3’350,5 | 100 | 15,04 |
| Alternative | normal | 281,19 | 3’350,6 | 100 | 15,04 |
| Alternative | schwer | 281,26 | 3’350,6 | 100 | 15,04 |
| Sprint | normal | 226,14 | 3’343,6 | 100 | 31,47 |
| Rundgang | normal | 392,58 | 3’718,9 | 100 | 53,63 |

Vor dem Umbau ergab derselbe Normalvergleich am Basiscommit 284,52 s und 3’342,9 m auf dem Hauptweg sowie 282,09 s und 3’350,3 m auf der Alternative. Die historischen 5:54, 5:56 und 5:02 aus dem früheren Bericht sind eine andere Referenz. Für die Differenz zum heutigen Ausgangsstand wurde keine Wartezeit eingebaut.

Im Plan führte die Strasse direkt von Phase 4 zur Unterführung in Phase 6. Der Zulauf zählt nun zur Werft. Der tatsächliche Knoten mit dem Posten behält seine Nummer und Phase. Die sechs Zeiten auf der normalen Alternative betragen 44,09 / 85,56 / 59,55 / 28,83 / 15,04 / 48,12 s. Der letzte Fussweg kreuzt die Fahrspur zum Verladeplatz ohne eine zweite Reihe Strassenpfosten.

Zusätzlich prüft `vierwaldstaettersee-spielstand.mjs` zwei Wechsel mit regulärem Abschluss im Missionsbericht.

1. Flugstand, Startfeld, Flug, Abstecher zum Kai, Aussentor, Hallensteg, Abstieg, Werkbank, Hoftor, Werkzeugraum, Tauwerk, Werkstrasse, zurück durch die Unterführung und zum Transporthof. Gesamtdauer 368,02 s.
2. Ab gespeichertem Ausstieg über Aussentor, Unterführung, Werkstrasse und Tauwerk zur Werkbank. Über den Abstieg rückwärts auf den Hallensteg, weiter zu Kranstand, Umkleide, Fahrweg, Segelmacherei und Packerei. Am Ziel 376,15 s einschliesslich des geladenen Vorlaufs. Beide Wege schliessen alle sechs Zeilen mit positiver Zeit ab.

## See, Höhen und Sicht

Vor dem Detailbau habe ich die interpolierten Kurven mit dem Fahrtsystem aufgenommen. Die [aktualisierte Skizze](previews/vierwaldstaettersee-06/flug.svg) enthält beide Kurven, rechte Tür mit neutralem Blick alle zehn Sekunden bei 16:9, tatsächliche Fahrzeugkurse, Felskerne, Deckflächen und ein fünffach überhöhtes Längsprofil. Das kleine Grundrissbild zeigt Kabine und Rotoren im gleichen Massstab zueinander. Die 260 m langen Fächer dienen der Orientierung. Die Prüfung verwendet die tatsächlichen Reichweiten.

Die Route ist eine geografische Verdichtung. +x folgt dem Seeweg, +z liegt auf geraden Abschnitten rechts vom Sitz. Die Bucht vor Luzern, die Arme am Kreuztrichter, der breite Rücken über Weggis und Vitznau links und die Bürgenstockflanke rechts gehen in die Felsnase über. Dahinter öffnen sich das Gersauer Becken und die Terrasse vor Brunnen. Am Urnersee liegen die Axengalerie und der Taleinschnitt von Sisikon links, die steile Seelisberger Flanke rechts. Kies, Schilf und kleine Inseln flankieren die Einfahrt am flacheren Südende. Das Reusstal mit dem Bristen liegt hinter dem Werk. Startanlage, Werft und Transporthof sind fiktiv. Die Spielzeit ist keine Reisezeit auf dem realen See.

Für die Abfolge und Landzungen dient die [SGV-Übersichtskarte](https://www.lakelucerne.ch/fileadmin/user_upload/PDF/Ihr_Schifffahrts-Erlebnis/Entdecken/Der_Vierwaldst%C3%A4ttersee/Karte_Vierwaldst%C3%A4ttersee_2025.pdf#page=1) als Vorbild. Die Unterschiede zwischen Rücken, Wiesen und Felsbändern orientieren sich am [BLN 1606 des BAFU](https://data.geo.admin.ch/ch.bafu.bundesinventare-bln/objectsheets/2017revision/nr1606.pdf#page=21) und am [Felsenweg Bürgenstock](https://www.luzern.com/de/tour/felsenweg-buergenstock). Für den letzten Abschnitt sind die [Axenflanke zwischen Flüelen und Sisikon](https://www.luzern.com/de/tour/weg-der-schweiz-etappe-3-flueelen-sisikon) und das [Urner Reussdelta](https://www.luzern.com/de/poi/urner-reussdelta) die Bezugspunkte. Alle Formen und Farben werden lokal erzeugt.

Die Grate, Dörfer und die Hauptlichtrichtung stehen fest in der Welt. Ein kühler Morgenhimmel, Restlicht in den Fenstern und warme Fernfarben erhalten die Kampagnenzeit ohne Annahme eines Kalenderdatums. Das Terrain teilt sich die Uferprofile mit der Wasseroberfläche. Ein Dreiecksnetz trägt das Relief, ein Instanzsatz die Nadelbäume. Die Ortsbilder verwenden die vorhandenen Zeichenhelfer. Die neue Geometrie entsteht einmal beim Weltaufbau. Pro Bild ändern sich Zeit, Transformationen und Shaderwerte. Bei kleiner Detailstufe fallen feine Reflexe zurück. Gelände und Trefferkörper bleiben gleich.

Eine Hauptfläche liegt auf der ursprünglichen Oberkante bei y = −0,019 m. Die Wasserwege bleiben befahrbar, ihre schmalen Zusatzflächen sind ausgeblendet. Nach der Sichtprüfung am vorderen Schwenkanschlag wurden die Bodenflächen am Kai und am Start ausdrücklich aus der Wasserzeichnung ausgespart. Die Schaumkante und der Schatten folgen dem nahen Ufer. Die Spiegelung ist eine Annäherung über Profilhöhe und Blickrichtung. Die fünf kurzen Heckspuren benutzen Position, Gierwinkel und Tempo der Fahrzeuge mit abklingendem Nachlauf. Der Abwind wirkt ringförmig unter dem laufenden Rotor und verschwindet bis 17 m Höhe.

### Physik, Sichtfenster und Laden

`R('heli', …)` beschreibt den früheren Flug. `tiefflug([...],8)` legt ihn in `m.altflug` ab und setzt die aktive Bahn. Die hohen alten Ortsmarken dienten daher nicht als Höhenvorgabe. Beide Kurven und sämtliche Fahrzeugkurse sind unverändert.

| Prüfung | Resultat |
|---|---|
| Tiefflug ab besetztem Sitz | 2’900,80 m in 142,80 s, maximal rund 0,03 rad Querneigung |
| Ältere Route | 4’600,49 m in 224,5167 s, maximal rund 0,11 rad Querneigung. Der frühere Prüfbericht nennt 224,51 s. Die Differenz ist kleiner als ein Simulationsschritt. |
| 06 ohne Schuss | Resthaltbarkeit des Helis auf leicht / normal / schwer 235,20 / 161,28 / 88,48 von 420 |
| 06 mit Abfang | Normal, drei reguläre Bordschüsse, 244,44 Resthaltbarkeit, unveränderte Landung |
| Längste Pause beim intakten Verband | 7,0 s vorher und nachher, Vorgabe unter 15 s |
| Lange Nahbegegnungen | Vier, gefordert sind mindestens drei. R1 von 28,8 bis 31,7 s, Boot 1 von 36,8 bis 42,5 s, Boot 2 von 51,0 bis 57,0 s, Boot 3 von 98,2 bis 106,1 s |
| 09 und Gondel | Flug in 156,10 s über 3’311,77 m, 6,8 s Sichtpause. Früher Kontakt auf 913 m, Alarmstart mit 9,9 s Pause. Gondel 49,72 s über 424,38 m. Alle vorgesehenen Standard- und Abfangprüfungen bestanden. |

Am Kap bleiben die drei massiven `sflug`-Kerne bei x = 1’440, 1’462 und 1’506 stehen. Das gezackte Vorderprofil liefert sowohl die Kalkwand als auch schmale Trefferkörper. Die Abstufung der interpolierten Kante beträgt höchstens 0,8 m je Achse um die Streifenmitte. Vorsprünge, einzelne Bäume und feine Gesimse haben keine millimetergenaue Schussgeometrie.

Das dritte Boot wird wie zuvor bei 74,5 s sichtbar. Bei Boot 2 endet das zweite Fenster nun bei 75,3 s, vorher bei 75,5 s. Die zusätzliche Kante bei x ≈ 1’374 deckt den Rückblick für diese letzten zwei Stichproben. Beim Uferfahrzeug wurden vorher 139,3–142,7 s gemessen, jetzt 140,0–140,2 und 140,4–142,7 s. Bei 140,3 s schneidet der vorhandene, jetzt auch massive Slipkranpfosten bei x = 2’828 und z = 20 den Strahl. Die Distanzprüfung umfasst höchstens 282 m. Keine künstliche Freistellung der Ziele. Die vier langen Begegnungen und die maximale Pause bleiben erhalten.

- `heliAchse` und `heliBlick` setzen das Lager lokal auf (1,60 / 1,62 / 0,24) m, die Schulter 0,808 m dahinter und die Mündung je nach Modus 1,293 bzw. 0,87 m vor die Basis, abzüglich Rückstoss. Der reale Schwenkbereich beträgt seitlich −1,35 bis +1,30 rad und vertikal −1,31 bis +0,49 rad. Sichtfeld 61° bis 31° mit Zoom. An der vorderen Grenze bleibt links der Kabinenrahmen sichtbar. Er verdeckt beim Endanflug einen Teil des H. Ring, Kai, Slip und Tor lassen sich schon vor dem Aufsetzen erkennen.
- `vierwaldstaettersee-freiraum.mjs --sicht` wertet das tatsächliche Three-Netz und die umschliessenden Quader der Instanzen aus. Integration mit 120 Hz, Hüllproben mit 20 Hz einschliesslich Kurvenneigung und Nicken. 2’857 Lagen des Tiefflugs und 4’492 des Altflugs. Kabine 2,65 × 3,4 × 6,2 m, Hauptrotor mit Radius 5,86 m, Heckrotor mit Radius 0,91 m. Keine Überschneidung mit den untersuchten Aufbauten oder dem Relief. Die zusätzliche 10-Hz-Probe prüft alle 1’927 gemäss Spiel freien Sichtstrahlen zu den sechs Fahrzeugen gegen die gezeichneten Geländedreiecke. Kein verdeckter freier Strahl. Das ist eine Stichprobe der realen Zielrichtungen, kein Beweis für jeden denkbaren Schuss.
- Insgesamt 38’650 Hüllprüfungen inklusive `boot1`, `boot2`, `boot3`, `R1`, `R2` und `ufer`. Fahrzeugkurse mit höchstens einem Drittelmeter Schrittweite einschliesslich Versatz von R1, Bug, Heck und Anlegestellen. Die Fähre endet mit Rampenanschluss vor der Kaistirn. Keine Landzunge, Mole oder Böschung auf den Kursen. **Ein Restkontakt** am letzten Liegeplatz von Boot 3 betrifft die bestehende dünne Festmacherleine aus `swiss-strassendetails.js`. Zehn Hüllproben ab x = 2’772 berühren deren Quader bei x ≈ 2’775,4–2’776,0, z ≈ 40,54–42,17. Die Prüfung weist diese Leine nach Ort, Form und Grösse separat aus. Andere Kontakte schlagen fehl. Das Boot legt an, beide Figuren steigen aus. Die gemeinsame Detaildatei blieb unverändert.
- Aus dem historischen Git-Stand `caef2ae6b48122ea146b1354519d74ec793a3ef0` wurde mit dessen unverändertem Spielcode ein Stand nach 60 s erzeugt. Der aktuelle Leser übernimmt ihn ohne `tief` am selben Ort. Er erreicht den Halt auf der alten Route mit verfügbarer Ausstiegsaktion. Es war ein reproduzierter Teststand, kein privater Spielstand.
- Neue Stände an Start, Abschnittswechseln 2 / 3 / 4 / 5, nach dem Aussteigen und während des Rampenausstiegs wurden über `swiss-lauf` gespeichert und wieder gelesen. Die Flugprobe lädt nach 60, 84 und 130 s jeweils mit und ohne Abfang. Vor dem Halt bleibt der Ausstieg gesperrt. Nachher lässt sich die Maschine vollständig umrunden. Der Rotor läuft aus. Laufdaten, Türen, Vorräte, sechs Fahrzeuge, Besatzungen und Schlüssel der Tonquellen wurden vor und nach dem Laden verglichen.
- Bei intaktem Boot 3 steigen `swiss06/C/9` und `swiss06/C/10` am Kai aus. Beim Ausfall kommen sie nicht ein zweites Mal an Land. Die Fähre behält in beiden Fällen `swiss06/R2/33`, `/34` und `/35`.

## Fusswege und örtliche Kollision

Die Flughalle misst 44 × 32 × 12,2 m. Die Beleuchtung verbindet Wartungsbucht, Tor und Vorfeld. Der Flugstand auf 6 m hat Tragwerk, Sichtfenster, zwei geneigte Treppen und ebene Austritte. Beim Prüfen der ursprünglichen 13,4 m zeigte sich eine Besonderheit von `pressKit`. Die Einheitsgeometrie des Zylinders hat Radius 0,5. Der Skalierungswert gibt den **Durchmesser** an. Der neue Startkreis misst 16 m auf 19 × 21 m Deck, der Landekreis 22 m auf 35 × 29 m. Beide Plätze behalten ihre Grenzen zum See.

Die Kaimauer verbindet Fährrampe, nasse Betonkante, Poller, Ringe, Slip und Werkstrasse. Die erste Sichtkontrolle zeigte ein eingeschlossenes Wasserrechteck hinter dem Spind. Der Torvorplatz ist jetzt von x = 2’834 bis 2’850 und z = −14,5 bis −7 durchgehend begehbar. Die Türseite am Heli bleibt frei.

Die Werfthalle bietet den Werkweg über die Empore und den Weg unter der Rohrbrücke. Der Hallensteg liegt nach `swiss-ebenen.js` auf 3,10 m. Unter der 23 cm starken Platte bleiben 2,87 m frei. Beide Laufebenen sind getrennt begehbar. Unterseite, Treppenwangen, Auflager am Boot, Winde und Schienen folgen der Konstruktion. Der Kran verfährt ±9,75 m. Seine gesamte bewegte Hülle reicht von x = 2’918,36 bis 2’939,64, y = 3,735 bis 7,73 und z = 8,40 bis 21,60. Die Empore endet bei z = 7,50, die Leuchten beginnen bei y = 8,44. Die Schienen tragen die Brücke innerhalb der Halle.

Auf dem Weg folgen Arbeitsplatzlicht und Schlauch, Personalbereich mit Jacken und Trockengestell, Segelzuschnitt mit Rollen, Packerei sowie Laderampe und teilbeladener Wagen. Die Unterführung hat Widerlager, Randwege, Abläufe und einen hellen Ausgang. Das bestehende Ziel im Transporthof bleibt der Abschluss.

Die Bodenprobe umfasst **220 gerichtete Teilstrecken und 671 Sprünge**. Sie nutzt `move`, `stand`, `wall` und reguläre Simulationsschritte. Geprüft wurden beide Treppenseiten, schräge und gerade Landungen mit sofortigem Weitergehen, Sprint, Geländer, vier offene Türen mittig und bis 4 cm an beide Zargen, Vorfelder, Kai, Winde, Boot, Kisten, Werkbank sowie beide Stegebenen. Die kleinste gemessene Kopffreiheit auf den geprüften Treppen beträgt 6,40 m.

### Separater Befund zur gemeinsamen Bewegung

Während des Baus liess sich mit den zunächst niedrigen Wangen ein seitliches Abrutschen reproduzieren. Angaben als (x / y / z) in Spielmetern, je Schritt 1/120 s, Blick mit `face` auf das genannte Ziel, Eingabe `{jump:!i,z:1,sprint:true}`.

- Abstieg ab (2’948,43 / 2,418 / −0,625) Richtung (2’948,8 / −1,625) in der x/z-Ebene. Nach dem Sprung blieb die Figur bei (2’949,372 / 0 / −1,671) hängen, `stand` war falsch.
- Aufstieg ab (2’906,6 / 0,62 / 0,625) Richtung (2’908,7 / 1,625). Nach 37 Takten lagen 1,293 m Fusshöhe einer 1,533 m hohen Auflage gegenüber. Die Figur fiel auf die untere Ebene.

Ansatzpunkte für eine gesonderte Prüfung sind die nur für `swiss01` geltende Wahl der Fusshöhe in `space.js/move` und die Toleranz 0,235 in `swiss-karte.js/untergrund`. Die Beobachtung stammt vom Zwischenstand. In 06 fangen jetzt sichtbare Wangen und höhere Schutzprofile die seitlichen Sprünge ab. Die Wiederholungsprobe besteht. Globale Physik, Radius und Sprunghöhe wurden nicht geändert.

## Vorräte, Waffen und Geräusche

Die Bestände sind an ihren bisherigen IDs, Rängen und Arten erkennbar. Bei den zwei früheren Sammelpunkten stehen einzeln benutzbare Träger. In der Flughalle liegen Verbandsmaterial am Kasten und Munition beim Dienstfahrzeug. Der Flugstand bietet einen freiwilligen Fund. Nach der Landung stehen Nische am Kai, Spinde, Arbeitsplatzkisten, Schichtbüro und Packerei zur Verfügung. Am Sitz und auf dem H liegt keine neue Beute.

| Schwierigkeit | Ablagen | Gesundheit | Rüstung | Patronen |
|---|---:|---:|---:|---:|
| leicht | 21 | 355 | 144 | 605 |
| normal | 18 | 290 | 120 | 390 |
| schwer | 15 | 140 | 76 | 236 |

Die Probe vergleicht alle drei Stufen mit den Originalmodulen, kontrolliert Standpunkt, Sicht, Griffhöhe und Sperre hinter Wänden und unter dem Steg. Eine im Basisstand angebrochene Packung hat nach dem Laden die erwartete Restmenge. Der reguläre Tausch MP5 gegen Pumpgun und zurück behält Besitz und Munition über das Laden hinweg.

**Offener Integrationspunkt für feste Zusatzwaffen.** Die Vorbereitung fester Waffenablagen in `swiss-einsatz.js/vorbereiten`, die Bestandsprüfung in `save.js/pruefeSwissBestand` sowie Auswahl und Übernahme in `pickups.js` und `beute.js/take` sind an Zürich gebunden. Für 06 fehlt eine gemeinsame, speicherbare Registrierung. Die zwei optionalen Waffenkoffer wurden deshalb nicht als feste Waffenfunde eingebaut. Die örtliche Variante nutzt die regulär tauschbaren Dienstwaffen der Wachen. Das Bordgeschütz funktioniert unabhängig davon.

Die Flughalle hat eigenen Raumklang und Lüftung. Die bestehende Rotorquelle folgt der Maschine, der Fahrtwind der offenen Kabine. Bucht und Wasser unter der Rampe haben örtlich begrenzte Pegel. Eine einzige `liftCable`-Quelle folgt der tatsächlichen Kranposition, beim Richtungswechsel sinken Pegel und Drehzahl. `shipHorn` bleibt am Kai und löst im geprüften Intervall einmal aus. Die Prüfungen vergleichen Quellen, Pegel und Schlüssel auch nach dem Laden. `swiss-bordschall` prüft 39 Abschüsse und 18 Explosionen. Eine Hörprobe mit Lautsprechern oder Kopfhörern steht aus.

## Bilder, Eingabe und Leistung

Die [Galerie](previews/vierwaldstaettersee-06/index.html) öffnet direkt von der Festplatte. Bei 1’440 und 390 Pixeln Breite wurden alle zehn Bildpaare, Schieberegler, Stationswechsel, Zusatzbilder und das Springen in beide 5,5 s langen Clips offline geprüft. Es gab keine Seitenfehler oder horizontalen Überlauf. Der Regler trennt links den Ausgangsstand und rechts die neue Fassung. Die Pfeiltasten wechseln Aufnahmepunkte. Die zehn Paare verwenden identische Zeit- und Steuerwerte. Alle Aufnahmen kommen aus dem Spielrenderer. Der Browser ergänzt nur in der lokalen Testantwort die Kameraproben. Die Kameradaten stehen in [vorher](previews/vierwaldstaettersee-06/messung-vor.json), [nachher](previews/vierwaldstaettersee-06/messung-nach.json) und [Zusatzblicken](previews/vierwaldstaettersee-06/messung-extra.json).

| Aufnahme | Blick oder Zeit seit Fahrtbeginn | Basis | Neue Fassung |
|---|---|---|---|
| Flughalle | Maschine hinter dem offenen Tor | [vorher](previews/vierwaldstaettersee-06/01-flughalle-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/01-flughalle-nach.jpg) |
| Flugstand | Erhöhter Blick auf das Startfeld | [vorher](previews/vierwaldstaettersee-06/02-flugstand-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/02-flugstand-nach.jpg) |
| Luzerner Bucht | 5,00 s | [vorher](previews/vierwaldstaettersee-06/03-stadt-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/03-stadt-nach.jpg) |
| Kreuztrichter | 28,00 s | [vorher](previews/vierwaldstaettersee-06/04-kreuztrichter-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/04-kreuztrichter-nach.jpg) |
| Felsnase | 69,00 s | [vorher](previews/vierwaldstaettersee-06/05-kap-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/05-kap-nach.jpg) |
| Öffnung der Bucht | 92,00 s | [vorher](previews/vierwaldstaettersee-06/06-becken-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/06-becken-nach.jpg) |
| Urnersee | 122,00 s | [vorher](previews/vierwaldstaettersee-06/07-urnersee-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/07-urnersee-nach.jpg) |
| Landefeld | 139,25 s | [vorher](previews/vierwaldstaettersee-06/08-landung-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/08-landung-nach.jpg) |
| Hallensteg | Werkhalle von der Empore | [vorher](previews/vierwaldstaettersee-06/09-hallensteg-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/09-hallensteg-nach.jpg) |
| Transporthof | Lastwagen und Rampe | [vorher](previews/vierwaldstaettersee-06/10-transporthof-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/10-transporthof-nach.jpg) |
| Mobil mit HUD am Kap | 69,00 s | [vorher](previews/vierwaldstaettersee-06/mobil-05-kap-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/mobil-05-kap-nach.jpg) |
| Mobil mit HUD am Kai | 139,25 s | [vorher](previews/vierwaldstaettersee-06/mobil-08-landung-vor.jpg) | [nachher](previews/vierwaldstaettersee-06/mobil-08-landung-nach.jpg) |

Die Zusatzbilder zeigen unter anderem [Boot 3](previews/vierwaldstaettersee-06/12-boot3-extra.jpg), [Fähre](previews/vierwaldstaettersee-06/13-rampe-extra.jpg), [untere Stegebene](previews/vierwaldstaettersee-06/15-steg-extra.jpg), [Unterführung](previews/vierwaldstaettersee-06/17-unterfuehrung-extra.jpg), [Wartung](previews/vierwaldstaettersee-06/19-wartung-extra.jpg), [Spind](previews/vierwaldstaettersee-06/20-spind-extra.jpg), [Anflug am Schwenkanschlag](previews/vierwaldstaettersee-06/21-endanflug-extra.jpg) und [Segelzuschnitt](previews/vierwaldstaettersee-06/22-segel-extra.jpg). Die letzten beiden Fundproben verwenden 74 HP und 8 Rüstung, damit die Interaktion sichtbar ist. Die Desktop-Aufnahmen können den Hinweis zur fehlenden Maussperre des automatisierten Browsers zeigen. Die mobilen Vergleiche verwenden 844 × 390 Pixel mit Touch-HUD.

Die stummen WebM-Sequenzen beginnen bei 68,00 und 136,00 s. Je 110 Einzelbilder bei 20 Bildern/s ergeben 5,5 s. Die dazwischenliegenden Schritte laufen mit 120 Hz. Damit kann man den Landschafts- und Wasserverlauf inspizieren. Die Einzelbildfolge erlaubt keine Aussage über Ruckler während des Spielens.

### Bildzeiten

Chrome 159.0.8154.108, Windows, ANGLE / Direct3D 11, AMD Radeon 740M Graphics, jeweils 1’280 × 720 tatsächliche Pufferpixel. Acht Aufwärmbilder je Standort, anschliessend 60 Abstände von `requestAnimationFrame` bei unverändertem Spielzustand und erneutem Rendern. Quantile mit Rang 30 und 57, Angaben in ms. Die Messung enthält den Bildschirmtakt und Wartezeiten des Browsers.

| Ort | Median vorher / nachher | P95 vorher / nachher | Maximum vorher / nachher |
|---|---:|---:|---:|
| Stadt | 16,7 / 16,7 | 16,8 / 16,8 | 17,4 / 17,0 |
| Felsnase | 16,7 / 16,7 | 17,1 / 16,8 | 66,4 / 16,9 |
| Bucht | 16,7 / 16,7 | 16,8 / 16,8 | 16,8 / 16,9 |
| Werft | 16,7 / 16,7 | 33,4 / 33,3 | 33,5 / 33,4 |

Die Werft erreicht in beiden Fassungen zeitweise den doppelten Bildabstand. Beim ursprünglichen Kap gab es einen Einzelwert von 66,4 ms. In der neuen Fassung blieb das Maximum der vier Bildreihen bei 33,4 ms. Aus diesen kurzen Reihen an festen Blickpunkten lässt sich keine Ursache für die Ausreisser ableiten. Ein früherer Durchlauf unter anderer Rechnerlast ergab in der Werft auch niedrigere P95-Werte. Die Aufnahmen belegen keine durchgehend ruckelfreie Fahrt auf allen Geräten. Ein zuverlässiger Nachladeruckler liess sich keinem bestimmten neuen Objekt zuordnen.

Position, horizontale Richtung und Sichtfeld aller zehn Paare stimmen überein. Am Kap ergibt die vorhandene Parallaxenkorrektur in `heliBlick` bei identischer Eingabe wegen der neuen nahen Felskante eine minimale Pitch-Differenz von 0,00020 rad (−0,02247 gegenüber −0,02267). Die Testkamera wurde dafür nicht nachträglich verstellt.

### Bedienprobe

Der Test startet an der realen Kabinentür. Maus und Tastatur über Playwright, Touch über die emulierte Chrome-Oberfläche und Controller über ein virtuelles Gamepad bedienen Einstieg, freie Blickbewegung, Zoom, Wechsel zwischen Minigun und Sprengmodus, Abzug, Rückwechsel, Laden und Ausstieg. Die Touch-Aktion zum Aussteigen ist während der Fahrt ausgeblendet. Bei den anderen beiden Eingaben bleibt der Sitz beim vorzeitigen Benutzen besetzt. Zwischen Ladeprobe und Halt läuft die verbleibende Strecke mit regulären Simulationsschritten ohne Rendering. Nach dem Ausstieg sind Gesundheit und Munition zu Fuss wieder eingeblendet. Die Zielwechsel von R1 über die drei Boote zu R2 werden im separaten Sichtlauf über die normalen Blickachsen geprüft.

Bei der ersten Schussabgabe im Sprengmodus vergingen vom Eingabeereignis bis zur R?ckkehr aus dem Renderaufruf mit registriertem Schuss 49,5 ms bei der Maus, 60,5 ms bei Touch und 49,7 ms beim virtuellen Controller. F?r das Gamepad startet die Uhr beim Setzen des emulierten Tasters. Je ein Messwert unter laufender Systemlast, einschliesslich der normalen Spiellogik. Daraus l?sst sich kein belastbarer Geschwindigkeitsvergleich der Ger?te ableiten. Es gab keine Prüfung mit einem physischen Telefon oder Controller und keine Messung von Handbewegung bis Monitorlicht. Ein manueller Durchlauf mit Ton über die gesamte Mission steht aus.

## Änderungsgrenzen

Die acht gemeinsam verwendeten Dateien wurden mit dem Basisexport verglichen. Ausserhalb der angegebenen Abschnitte stimmen die Dateien nach Vereinheitlichung von CRLF und LF überein.

| Datei | Geänderter Abschnitt | Neuer statischer Import |
|---|---|---|
| `swiss-kulisse-mitte.js` | Ausschliesslich der Körper von `seeufer(k,m,c,bewegt,stadt)` ruft das neue Modul auf. Der Abschnitt vor `seeufer` einschliesslich der letzten Klammer von `luzern` und der gesamte Rest ab `galerien` wurden verglichen. | `vierwaldstaettersee` aus `./swiss-vierwaldstaettersee.js` |
| `swiss-plan.js` | Fall 6 ab `K(5,2900,-7.5,0`. Darstellung der Wasserwege, Kapquerschnitte und letzte Wegstücke vor `Z('Flughalle','Transporthof',…)`. Die Funktion `tiefflug`, ihre Stützpunkte und der Altflug bleiben erhalten. | keiner |
| `swiss-strassenraum.js` | Fall 6 mit Vorfeldern, Podesten, Kai, Torvorplatz, Randwegen und lokal versetztem Verteiler am Verladeplatz | keiner |
| `swiss-bau.js` | Fall 6 mit Hallenklang, Treppen, Schutzprofilen, Stegplatte, Abstützungen, Werkportal, Slipkran, Unterführung, Arbeitstisch und Ladebereich | keiner |
| `swiss-gefechtsraum.js` | Fall 6, unten begehbaren Hallenraum und Verbindungen nach den vorhandenen Einbauten ergänzt | keiner |
| `swiss-requisiten.js` | In `einrichten` nach der bisherigen Möblierung ein Aufruf nur für `map.n===6` | `werftAblagen` aus `./swiss-ablagen-06.js` |
| `swiss-fundplan.js` | In `bauen` nur für `m.n===6` den Ort nach ID zuordnen. Alle Fundlisten, Zürichs `m.ablagen` und `depotsUndExtras` sind unverändert. | keiner |
| `swiss-kulisse-ton.js` | Nur der Block `if(n===6)` bei Kranstand und Kaimauer. Die gemeinsamen Helibedingungen bleiben erhalten. | `kranOrt` aus `./swiss-werft-06.js` |

Neue örtliche Module sind `swiss-vierwaldstaettersee.js` für Relief, Wasser und Siedlungen, `swiss-werft-06.js` für die beiden Anlagen und die Kranposition sowie `swiss-ablagen-06.js` für die Träger der Vorräte. Das Seemodul importiert `werft` einmal. Auch die Fälle 05 und 07, Atlas, Dienstplan, Anbauten, Fahrzeuglogik, Eingabe, globale Bewegung, Beute und Speicherformat bleiben unangetastet.

## Wiederholen

Aus dem Repository-Stamm startet `python fehldruck/serve.py --port 8222` den Server. Alle folgenden Befehle laufen in `fehldruck/`. Die beiden ersten Befehle wurden vor und nach dem Umbau ausgeführt. Kein gemeinsamer Test wurde angepasst.

```text
node tests/swiss-weg.mjs 6 0,1 normal
node tests/swiss-heliflug.mjs --kurz
node tests/swiss-weg.mjs 6 0,1 easy,normal,hard
node tests/swiss-weg.mjs 6 2,3 normal
node tests/swiss-heliflug.mjs
node tests/vierwaldstaettersee-profil.mjs
node tests/vierwaldstaettersee-freiraum.mjs --sicht
node tests/vierwaldstaettersee-boden.mjs
node tests/vierwaldstaettersee-spielstand.mjs --alt
node tests/vierwaldstaettersee-funde.mjs <Basisordner/fehldruck>
node tests/swiss-fundorte.mjs
node tests/swiss-welt.mjs
node tests/swiss-bordschall.mjs
node tests/vierwaldstaettersee-bild.mjs vor <Basisordner/fehldruck>
node tests/vierwaldstaettersee-bild.mjs nach
node tests/vierwaldstaettersee-bild.mjs extra
node tests/vierwaldstaettersee-bild.mjs film
node tests/vierwaldstaettersee-eingabe.mjs
```

`<Basisordner/fehldruck>` bezeichnet die unveränderten Module aus einem separaten Export von `7365f32`. Die Altprobe braucht den oben genannten historischen Commit im lokalen Git und Node mit `registerHooks` (hier v24.15.0). Ohne `--alt` läuft nur der Test der aktuellen Speicherstände. Der Browserteil verwendet Python, Playwright, Chrome und für WebM zusätzlich FFmpeg. Die Browserproben ersetzen die lokale Antwort für `main.js` im Testkontext. Im Basismodus kommen auch die Spielmodule aus dem Export. Die gemeinsamen Bildskripte, Vorschaubilder und CSV-Dateien wurden nicht neu erzeugt.

Die gemeinsamen Zusatztests meldeten 675 Fundorte über 36 Pläne, 12 Welten mit 1’987 festen Requisiten und 23 Takes sowie die genannten Schallprüfungen. Den Abschluss bilden `git diff --check`, `git status --short` und der Vergleich einschliesslich der neuen Dateien mit dem vollständigen Basiscommit.

## Spätere gemeinsame Abnahme · noch offen

Auf dem Integrationsbranch zuerst den tatsächlichen Stand feststellen. PR #20 ist hier enthalten und darf nicht doppelt eingespielt werden. Offene Änderungen aus 01–06 abschnittsweise übernehmen. Die sechs Missionsfälle, ihre Imports, Zürichs Ablagen und sämtliche Fundlisten erhalten. In `swiss-kulisse-mitte.js` müssen die Luzerner Altstadt und die neue Seeuferdarstellung gleichzeitig vorhanden sein.

Danach vom Zürcher Fernseher über Kloten, Mittelland, Meggen und Luzern bis zur Flughalle spielen. Anschluss vom Seehangar, Flug und beide Wege zum Transporthof sowie den regulären Start von 07 Teufelsbrücke in der Schöllenen prüfen. Gemeinsame Sprungkorrekturen in allen sechs Missionen erneut testen. Dieser kombinierte Lauf steht aus. Kein Merge, Rebase oder Push erfolgte im Einzelauftrag.
