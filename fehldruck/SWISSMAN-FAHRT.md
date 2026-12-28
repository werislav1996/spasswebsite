# SWISSMAN im Fahrzeug

**Mission 03 · 23. Dezember 2026** · [Verfolgungsfahrt und Messungen](SWISSMAN-MITTELLAND-VERFOLGUNG.md) · [Bilder aus dem Cockpit](previews/mittelland-verfolgung/index.html). Die älteren Messwerte für 03 weiter unten beschreiben den Stand vor der neuen Streckenführung und den beiden Dachstationen.

[Vergleichsgalerie öffnen](previews/fahrt/index.html) · [Messwerte als JSON](previews/fahrt/messwerte.json) · [Flugplatz und Übergabe](SWISSMAN-FLUGPLATZ.md) · [Heliflüge und Zielgrössen](SWISSMAN-HELIFLUG.md) · [Autostrecken und Panzer](SWISSMAN-STRASSENFAHRT.md)

Die lokale Galerie enthält 24 Vorher-Nachher-Paare, zwölf zusätzliche Einzelbilder und acht kurze Filme. Zum Vergleichen die Trennlinie ziehen oder die Pfeiltasten benutzen. Die Dateien liegen gemeinsam unter `previews/fahrt/` und lassen sich offline öffnen.

**Prüfstand vom 22. Dezember 2026.** Der angegebene Stand von `main` ist `7a1d8c9`. Im sauberen Arbeitsbaum von `codex/swissman-ki-versorgung-2212` lag bereits der darauf aufbauende Stand `caef2ae` mit den Änderungen an KI, Schall, Waffenbeute und Versorgung. Die Vorhermessungen verwenden diesen neueren Stand. Die frühere [Schauplatzabnahme](SWISSMAN-AAA-ABNAHME.md) beschreibt ihren eigenen Prüfstand.

## Bedienung

Im FEHLDRUCK-Menü **SWISSMAN** öffnen und die Kampagne starten, fortsetzen oder eine freigeschaltete Mission wählen. Ein gespeicherter Sitz übernimmt beim Laden auch Position und Fahrzeugzustand.

| Aktion | Tastatur und Maus | Touch | Standard-Gamepad |
| --- | --- | --- | --- |
| Einsteigen, aufstehen, Kabine rufen oder verlassen | F antippen | Aktion | A |
| Gas geben, mit Gegenrichtung bremsen, zurücksetzen | W / S | Bewegungsstick vor / zurück | linker Stick |
| Lenken oder Wanne drehen | A / D | Bewegungsstick seitlich | linker Stick |
| Bis zum Stillstand bremsen | Leertaste oder C | Springen oder Ducken | LB oder B |
| Umsehen oder Geschütz führen | Maus | rechts wischen | rechter Stick |
| Rückblick im Auto, sonst Bordwaffe wechseln | B | Rückblick / Vorne oder Waffenwahl | RB |
| Zielen | rechte Maustaste | Zielen | LT |
| Nur an der Fernstation die Optik wechseln | Mausrad | Taste mit nächstem Bildwinkel | Y |
| Abfeuern | linke Maustaste | Feuer | RT |

- **03** beginnt am Steuer auf der Parkrampe. Zur Raststätte führen Tunnel und Uferstrasse. Anhalten und zur freien Seite aussteigen. Am Werkhof den gelben Wagen übernehmen und über das Dorf oder die Mosterei weiterfahren. Ein zerstörter abgestellter Wagen startet beim Wiedereinstieg im Notbetrieb.
  - In beiden Autos führt der Blick das Dachgeschütz. Die Lenkung bleibt am Fahrzeug ausgerichtet. Zum Zielen die rechte Maustaste oder LT halten, auf dem Bildschirm **Optik** antippen. Das Fadenkreuz folgt dem Lauf. Bei einer schnellen Drehung kurz warten, bis es auf dem Ziel liegt.
  - Mit der linken Maustaste oder RT feuern. Auf dem Touchscreen links fahren und rechts direkt auf **Feuer** ziehen, um mit demselben Finger zu zielen und zu schiessen. **Bremse** bringt den Wagen zum Halt. **Aussteigen** erscheint bei sicherem Tempo und freier Seite.
  - **B**, **RB** oder **Rückblick** wechselt die Ansicht. Nach dem Zurückschalten den Abzug loslassen und erneut drücken. Ein Hindernis vor dem Lauf sperrt das Feuer. Der Werkstattwagen reagiert träger und braucht längere Kühlpausen. Auf die Bereitschaftsanzeige achten. Beide Stationen haben ihren eigenen Wärmestand.
- **06 und 09** fliegen die Kurven automatisch. Das Seitengeschütz schwenkt nach rechts. Die Minigun läuft an und kühlt in den Feuerpausen ab. B wählt das Sprengrohr. Nach der Landung mit F aussteigen. Beide Landungen sind ohne Abschuss möglich.
- **08, 09 und 12** haben einen Lift oder eine Gondel. F ruft die leere Kabine oder steigt am eigenen Halt ein. Nach dem Öffnen aussteigen. Für die Rückfahrt die Kabine erneut besteigen.
- **10** beginnt zu Fuss. Martin bedient die AC-130 im Hangar. Das helle Dachkreuz kennzeichnet den Flugplatzdienst. Erst den Rollweg sichern, dann die Wagen Richtung Thun abfangen. Das Geleit kann auch während eines abgebrochenen Einsatzes weiterfahren.
- **Stahlgewitter** (Kapitel 12, intern `swiss11`) verbindet Fahrer und Richtschütze. Die Spitze im Plan zeigt die Wanne, der rote Strich die Turmrichtung. Die Raute zeigt den gewünschten Winkel, das Absehen folgt dem Rohr.
  - **B / RB** wechselt zwischen Kanone und MG. Die Kanone lädt auch bei laufendem MG nach. Die beiden Anzeigen zeigen die Restzeit der Kanone und die Hitze des MG.
  - **M, Mausrad oder Y** wechselt die Vergrösserung zwischen 1×, 3× und 6×. **R / X** schaltet das Wärmebild um. Auf Touchgeräten die Zoom- und Wärmetasten verwenden. Der Entfernungsmesser erfasst das erste Hindernis bis 450 m.
  - Rote Winkel kennzeichnen sichtbare Gegner, Doppelwinkel einen schussbereiten Werfer und Klammern ein Fahrzeug. Die Warnung zeigt die Richtung einer anfliegenden Rakete. Nach dem Abschuss lässt sie sich durch Bremsen oder Lenken abschütteln.
  - Die Front ist stärker gepanzert als Flanken und Heck. Bei schweren Treffern können Kette, Motor oder Turm kurz ausfallen. Holzsperren lassen sich überrollen, Mauern und abgestellte Wagen mit der Kanone räumen.
  - An der Messstrecke zum Waschplatz abbiegen oder am Werkring zwischen Unterführung und Ostring wählen. Unter dem Glasdach bremsen und mit **F / A** aussteigen. Bei belegtem Ausstieg etwas vor- oder zurücksetzen.

Die Gefechtsstellungen gehören zu neu gestarteten Einsätzen. Frühere Kontrollpunkte behalten ihre bisherige Besatzung und ihre freien Wege. `node tests/thun-richtstand.mjs` prüft die Bedienung und die Sperren. `node tests/thun-stahlgewitter.mjs` fährt alle drei Strecken auf jeder Schwierigkeit vom Ufer bis zum Missionsbericht.

## 10 · Schwarzer Himmel

Der erste Blick umfasst den Rollweg, die Crew und den anrückenden Gegner. Vorfeldlichter, Rollwegmarkierungen und das beleuchtete Tor H1 verbinden die Ansichten vom Boden und aus der Luft. Martin bleibt an der Konsole. Bei einem Treffer reagieren Gegner in der Nähe des Einschlags.

| Entscheidung auf Normal | Ergebnis bei aktiver KI |
| --- | --- |
| Rollweg sichern und beide Wagen abfangen | Nach 45,33 s an der Werkbucht, letzte Person nach 66,26 s im Hangar. Aufgestanden bei 66,27 s, zwei lebende Gegner zu Fuss im Umkreis von 85 m. Bericht nach 283,74 s. |
| Kein Bordfeuer | Ab 22,82 s an der Sperre, ab 63,01 s über die Schutzspur. Letzte Person nach 106,44 s im Hangar. Sicherung misslungen, neun Gegner im selben Umkreis, beide Wagen in Thun. Bericht nach 330,06 s. |
| Sperre später räumen | Ab 33,51 s wieder freie Fahrt. Nach Laden beim Aussteigen war die Crew bei 76,95 s in Sicherheit. |
| Vorzeitig aufstehen | Bei offener Aufgabe ab 42 s möglich. Bei 42,21 s abgebrochen, genau eine Auswertung auch nach Laden und erneutem Benutzen. |
| Ganze Runde verfolgen | Die Optik hält nach 112 s an. Bei erfüllten Aufgaben lässt sich die Station früher verlassen. Der Vergleichsfahrer beobachtet auch im Lauf «Bodencrew» die ganze Runde. |

Der Auslader ist zunächst 19,9 s erreichbar, vorher 9,4 s. Nach 0,3 s Deckung ist auch der später leere Wagen sichtbar. Der Hofbus bleibt erreichbar. Ab 55 s meldet der Funk die fahrbereiten Begleiter. R3 kommt zwischen 58,2 und 93,0 s aus der Deckung, der Transporter zwischen 58,4 und 94,0 s. Es bleibt Zeit zum Verfolgen. Nach der Tunneleinfahrt ist das jeweilige Ziel gedeckt. In der Übersicht bleiben die Fahrzeuge klein.

In Thun erscheinen die tatsächlich entkommenen Wagen mit lebendem Fahrer und ihren verbliebenen Insassen. Die vier Übergaben ohne Wagen, nur mit `escort`, nur mit `R3` und mit beiden wurden bis in Mission 11 gespielt. Auch ein freier Beifahrersitz und die Verletzung auf Sitz 2 blieben erhalten. Der Bildwagen selbst ist das Ziel in Thun. Der [Flugplatzbericht](SWISSMAN-FLUGPLATZ.md) enthält Besatzungen, Laufwege und Einzelzeiten.

### Drei voneinander unabhängige Waffen

| Waffe | Abzug und Bereitschaft |
| --- | --- |
| Minigun | Antippen startet einen kurzen Zweierschuss. Halten ergibt nach dem Hochlaufen 20 Schüsse je Sekunde bei 120 Hz. Bei Überhitzung kühlt sie bis 22 % ab. |
| Spreng | Vier Patronen. Antippen feuert eine, Halten alle vier mit einem Sollabstand von 0,18 s. Erst bei 0/4 beginnt das Nachladen von 1,8 s. |
| Schwer | Ein Schuss, 4 s Nachladen. Zum nächsten Schuss neu auslösen. |

Alle drei Anzeigen bleiben sichtbar. Wechseln löst keinen Schuss aus. Die vorherige Waffe lädt oder kühlt weiter. Jedes Geschoss behält Kennung, Geschwindigkeit und Wirkung. Der Test wechselt von Schwer über vier einzelne Sprengschüsse zur Minigun, pausiert und lädt während beider Nachladevorgänge. Geprüft sind auch Heisslauf, Dauerfeuer, gedrückter Abzug beim Wechsel, Fokuszeit und ein Sprengtreffer mit 165 Punkten genau einmaligem Schaden. Ein gedeckter Wagen unter dem Dach blieb unbeschädigt.

Im Waffenlauf waren höchstens neun Geschosse gleichzeitig unterwegs. Bei 1 350 m Reichweite, 840 m/s und 0,045 s Sollabstand liegen rechnerisch höchstens 36 Minigungeschosse gleichzeitig in der Luft. Mit vier Sprenggeschossen und einer schweren Ladung sind es höchstens 41. Die Fernstation erlaubt bis zu 64 Einträge, alle anderen Fahrzeuge weiterhin 42. Die Prüfung kontrolliert unter anderem Nummern, Ladungen, Position, Flugstrecke, Richtung und Ursprung.

Alte M82- und Raketenladungen behalten ihre früheren Werte bis zum Einschlag. Die alte gemeinsame Sperrzeit läuft einmal ab. Eine bereits begonnene alte Runde behält ihren damaligen Auftrag. Ein Treffer am leeren Stellplatz kann dort weder einen Dienstwagen beschädigen noch eine Meldung der neuen Crew auslösen. Der früher mögliche Schuss über den Horizont ist ausschliesslich als alte Ladung am Ende eines alten Orbits gültig.

### Optik und Sichtschutz

53°, 15° und 5° sind vertikale Bildwinkel der 3D-Kamera. Die beiden engeren Stufen ergeben beim Dienstwagen anfangs 2,08 und 6,28 % Bildbreite, gegenüber 0,55 % in der Übersicht. Beim Hofbus sind es 1,96 und 5,92 % gegenüber 0,52 %. Der Wechsel hält den Bezugspunkt auf dem Rollweg. Der gesteuerte Test verfolgte den fahrenden Dienstwagen bei allen drei Bildwinkeln mit höchstens 4,6 cm Nachlauf. Die Eingaben des Testfahrers sind präziser als Handbewegungen.

Das Wärmebild nutzt die bewegten Modelle, ihre Materialien und den Tiefenpuffer. Die getrennte 5°-Probe zählte bei derselben Figur vor der Kante, teilweise verdeckt und unter dem Dach **617 / 255 / 0** sichtbare Pixel auf dem Desktop und **155 / 65 / 0** im Touch-Format. In der echten Ausstiegssequenz waren bei 49,16 s noch 1 437 bzw. 358 helle Pixel der Crew sichtbar. Hinter dem Torsturz waren es bei 54,40 s in beiden Ansichten null.

Bei besetzter Fernstation sind Lebenspunkte, Rüstung, Handwaffenmunition und Gesundheitsbalken ausgeblendet. Die Browserprobe prüfte Einstieg, Zoom, Laden, Pause, Abbruch, Rückkehr zu Fuss, Tod, Menü und den Wechsel zum Panzer. Die echte Gesundheit und der gewählte Waffenslot blieben beim Abbruch erhalten.

## Fahrzeiten und Sichtfenster

Die folgenden Zeiten in Sekunden stammen aus vollständigen Eingabeläufen auf Normal mit aktiver KI und 120 Welttakten pro Sekunde. Die erste Spalte misst ab Sitzübernahme bis zum Halt oder bis zum Beginn des Ausstiegs. Die zweite erfasst das ganze Kapitel einschliesslich der Fusswege bis zum Bericht. Bei den Doppelstrecken steht ein Plus zwischen den Fahrten. Für 06, 09, 10 und 11 fährt die Vergleichsgruppe ohne eigenes Bordfeuer.

| Strecke | Im Sitz vorher → nachher | Ganzes Kapitel vorher → nachher |
| --- | ---: | ---: |
| 03 · Tunnel, Landstrasse | 99,03 + 64,73 → 99,20 + 64,91 | 300,33 → 297,07 |
| 03 · Ufer, Obstgarten | 101,03 + 62,13 → 101,19 + 62,31 | 297,31 → 297,49 |
| 06 · See | 224,51 → 142,79 | 363,79 → 283,52 |
| 09 · Pass und Gondel | 179,13 + 49,71 → 156,09 + 49,71 | 369,21 → 346,07 |
| 10 · Voller Orbit | 112,00 → 112,00 | 329,33 → 330,06 |
| 11 · Unterführung | 115,19 → 114,41 | 238,79 → 238,13 |
| 11 · Ostring | 117,29 → 117,82 | 237,99 → 238,52 |

Der isolierte Helitest zählt den letzten Welttakt mit. Dadurch weicht seine gerundete Flugzeit um 0,01 s ab. Die Simulation misst die Dauer der Testeingaben. Die Zeit eines Menschen für Orientierung, Deckung und Zielwechsel kann abweichen.

**03 · Feindliche Übernahme.** An der Einmündung bleibt der kleinste Abstand zu R1 bei 4,90 m am Tunnel und 279,53 m auf der Umfahrung. An der Uferstrasse fährt ein anderer Begleitwagen bis auf 3,97 m heran. Er bleibt insgesamt 21,9 s annähernd parallel. Das Bremsmanöver im Tunnel, die Spurwechsel am Milchhof und die beleuchtete Einfahrt nach der Obstkurve geben den beiden Fahrten eigene Orientierungspunkte. In der älteren Vergleichsfahrt blieb die Vorhut im Obstgarten ausser Sicht. Alle vier Kombinationen gelangten bis zur Villa und zum Bericht.

| Strecke | Beobachtetes Fahrzeug | Im Blick | Max. projizierte Breite | Längste Lücke |
| --- | --- | ---: | ---: | ---: |
| Tunnel | Kolonne | 65,4 s | 24,28 % | 17,2 s |
| Ufer | Begleitwagen | 49,0 s | 25,52 % | 9,6 s |
| Landstrasse | Vorhut | 44,8–44,9 s | 16,79 % | 5,2 s |
| Obstgarten | Vorhut | 30,2 s | 12,68 % | 19,2 s |

**06 · Tiefschlag.** Der alte Flug hatte zwischen 83,3 und 131,2 s sowie zwischen 160,7 und 218,5 s kaum erreichbare Ziele. Der Tiefflug führt jetzt zwischen versetzt kreuzenden Booten über die Felsnase zum Hafen. Die längste Lücke im rechten Schwenkbereich bei intaktem Verband betrug 7,0 s. Bei Ankunft verliessen genau C/9 und C/10 das dritte Boot. Nach dem Abfangen fehlten beide am Steg. Die Fähre brachte ihre eigene Gruppe.

**09 · Weisser Tod.** Der Führungsheli holt seitlich auf und erscheint nach dem Felssporn aus einer anderen Richtung. Zwischen den beiden Anflügen lagen 6,8 s ohne erreichbares Fahrzeug. Nach frühem Abschuss bei 5,3 s startete R3 von der Landepiste. Einschliesslich des fernen Suchlichts dauerte die längste Lücke 9,9 s. Ein nahes Schussfenster gab es erst wieder ab 39,7 s. Die Gondel blieb erhalten.

| Begegnung | Ausgewählte Sekunden | Sichtbare Modellbreite ohne Zoom |
| --- | --- | ---: |
| 06 · boot1 | 37–40 | 9,72–12,85 % |
| 06 · boot2 | 52–55 | 11,72–14,06 % |
| 06 · boot3 | 99–102 | 9,90–13,19 % |
| 09 · Führung | 61–65 | 8,33–13,72 % |
| 09 · raupe2 | 82–88 | 8,94–15,97 % |
| 09 · raupe1 | 106–109 | 9,29–15,10 % |
| 09 · R3 | 123–127 | 10,76–14,32 % |

Gemessen im WebGL-Bild mit 1 152 × 648 Pixeln, ohne Marker, Rotoren und Kielwasser. Die [Flugmessungen](SWISSMAN-HELIFLUG.md) enthalten zusätzlich die Werte im breiteren Touch-Format und die Anschlagprüfung. Der gesonderte Hüllvergleich in `swiss-fahrt-sicht.mjs` ergab für boot3 maximal 5,32 % vor und 12,19 % nach dem Umbau. Für die Führung stieg dieser Wert von 3,82 auf 16,02 %. Die Hüllmessung berechnet die Projektion der acht Ecken bei zentriertem Ziel.

**11 · Stahlgewitter.** Bei normaler Fahrt kam der Schützenpanzer nach 13,6 s statt nach 26,8 s in Reichweite des Turms. Auf der direkten Route ohne Geleit war er 29,1 s im Blick, bei maximal 16,69 % Bildbreite. Der Gegenpanzer erreichte 5,9 s und 16,18 %. Die längste Lücke im Blickfeld mass 30,3 s oder 318,96 m. Auf dem Ostring blieb der Gegenpanzer am Westtor. An der Verladung reagierten alle drei Posten auch ohne Geleit. Die Lücke betrug 19,9 s oder 228,85 m. Bei langsamer Fahrt mit 8,4 m/s war das erste Fahrzeug erst nach 36,3 s zu sehen. Auf der optionalen Umfahrung über den Waschplatz blieben **51,8 s ohne Sichtkontakt**.

Die [40 Werkfahrten](SWISSMAN-STRASSENFAHRT.md) umfassen zwei Routen mit allen vier Übergaben und drei Feuerweisen, zwölf Tempoproben, drei Rückzüge und den Waschplatz. Alle erreichten nach dem Ausstieg das Ausfalltor. Beim Zurücksetzen hinter den Pfeiler riss die Erfassung auf allen drei Stufen ab. Die erneute Sicht, die blockierte Zufahrt am Fahrzeuglift, das verdeckte Rohr bei freier Optik und der Ausstieg neben dem Wrack wurden gesondert geprüft. Es gibt keinen geforderten Mindestschaden.

Bei 30, 60 und 120 Eingabeabfragen je Sekunde waren 55,4053 m Fahrweg in sieben Sekunden, 5,2889 m Bremsweg im Rangiertest sowie 0,8638 rad Wannendrehung und 1,9768 rad Turmrichtung reproduzierbar. Die Ketten kehren bei Rückwärtsfahrt das Vorzeichen um und laufen bei einer Drehung im Stand gegeneinander. Nach Laden in der Kurve stimmten beide Zähler und die Turmstellung überein.

**Messgrenzen.** Die Strassentabellen zählen sichtbare Ziele im gewählten Blickfeld. Breiten sind dort Näherungen aus Winkel, Entfernung und Fahrzeugabmessungen. Für die Helis und die Fernstation beschreibt ein Sichtfenster einen erreichbaren Zielwinkel mit freier Sichtlinie. Der Spieler kann währenddessen woanders hinsehen. Ein stehendes, bereits entladenes Fahrzeug kann sichtbar bleiben. In einer Sichtlücke sind Geräusche, Funksprüche und Beschuss möglich.

## Bildzeiten im Browser

Chrome 159.0.8154.108 unter Windows, Desktop 1 366 × 768 und Touch-Emulation 844 × 390. Die Tabelle nennt **Median / 95. Perzentil in ms** für jede Auflösung vor und nach dem Umbau. Die Zeit in Klammern ist der erste Messpunkt ab Sitzübernahme.

| Abschnitt | Desktop vorher | Desktop nachher | Touch vorher | Touch nachher |
| --- | ---: | ---: | ---: | ---: |
| 03 · car1 (38 s) | 16,7 / 16,8 | 16,7 / 16,9 | 16,7 / 16,9 | 16,7 / 17,0 |
| 03 · car2 (29 s) | 16,7 / 16,9 | 16,7 / 16,8 | 16,7 / 17,1 | 16,7 / 17,1 |
| 06 · Heli (36 s) | 16,7 / 16,9 | 16,7 / 17,0 | 16,7 / 17,0 | 16,7 / 17,1 |
| 09 · Heli (22 s) | 16,7 / 17,0 | 16,7 / 17,0 | 16,7 / 17,0 | 16,7 / 16,8 |
| 10 · AC (18 s) | 16,7 / 16,8 | 16,7 / 16,8 | 16,7 / 17,1 | 16,7 / 17,0 |
| 11 · Panzer (28 s) | 16,7 / 17,1 | 16,7 / 16,8 | 16,7 / 16,8 | 16,7 / 17,0 |

`--aktivprofil` zeichnet aus vollständigen Fahrten mit KI ohne eigenes Bordfeuer alle zwei Welttakte einen Zustand auf. Im Browser folgen 27 aufeinanderfolgende Bilder dieser Sequenz. Nach drei Anlaufbildern bleiben 24 Intervalle von `requestAnimationFrame`. Der Test verwendet den oberen mittleren Wert und den 23. sortierten Wert für P95. Die Messung umfasst die Darstellung von Welt, Fahrzeugen und Personen. Die CPU-Zeit für die vorausberechnete KI ist darin nicht enthalten. Die separate Option `--profil` wiederholt einen festen Bildzustand. Die kurzen, durch die Bildwiederholrate begrenzten Stichproben erlauben keine Aussage über die Dauerleistung auf einem Telefon.

## Prüfung und Wiederholung

Aus `fehldruck/` ausführen. Die folgenden Prüfgruppen bestanden. Die 30 Läufe in den fünf Fahrzeugkapiteln wurden nach Schwierigkeitsgrad aufgeteilt. Der Kampagnentest prüfte die Folge aller zwölf Missionen, Freischaltungen, Berichte und die Rückfallebene beim Laden. Drei Serien mit jeweils 67 historischen Ständen aus zwölf Missionen bestanden. Die Serien können sich inhaltlich überschneiden.

```powershell
node tests/swiss-fahrt.mjs
node tests/swiss-fahrt-vergleich.mjs 3 6 9 10 11
node tests/swiss-fahrt-takte.mjs
node tests/swiss-dienst-wege.mjs 3,6,8,9,10,11,12
node tests/swiss-bord.mjs
node tests/swiss-bordschall.mjs
node tests/swiss-flugplatz.mjs
node tests/swiss-heliflug.mjs
node tests/swiss-panzer.mjs
node tests/swiss-panzer.mjs sicht
node tests/swiss-fahrt-sicht.mjs 3 6 9 10 11
node tests/swiss-weg.mjs 3,6,9,10,11 0,1 easy,normal,hard
node tests/swiss-folge.mjs
```

Für den Altvergleich muss `$alt` auf das Verzeichnis `fehldruck` im separaten Stand `caef2ae` zeigen. Der Generator verwendet dessen unveränderte Spielmodule. Für die Sichtmessung wurde das neue Testskript zusätzlich im alten Vergleichsordner ausgeführt.

```powershell
node tests/swiss-umbau.mjs --referenz $alt
node tests/swiss-bord-alt.mjs $alt vergleich/altstaende
node tests/swiss-bord.mjs vergleich/altstaende
```

Die Browserprüfungen benötigen Python, Playwright und Chrome. Die Filme verwenden FFmpeg mit libvpx. Für `$ziel` im tatsächlichen Lauf wurde ein eigener temporärer Ordner ausserhalb des Repositorys verwendet. Die beiden Teilordner `vor` und `nach` dürfen sich nicht überlagern.

```powershell
$ziel = "vergleich"
python -B -X utf8 tests/swiss-fahrt-bedienung.py --shots "$ziel/nach/bedienung"
python -B -X utf8 tests/swiss-fahrt.py --profil --hafen --kontakt --shots "$ziel/nach/desktop"
python -B -X utf8 tests/swiss-fahrt.py --touch --profil --hafen --kontakt --shots "$ziel/nach/touch"
python -B -X utf8 tests/swiss-fahrt.py --aktivprofil --shots "$ziel/nach/aktiv"
python -B -X utf8 tests/swiss-fahrt.py --aktivprofil --touch --shots "$ziel/nach/aktiv"
python -B -X utf8 tests/swiss-fahrt-film.py 3 10 11 --film --shots "$ziel/nach/film"
python -B -X utf8 tests/swiss-fahrt-film.py 3 10 11 --touch --shots "$ziel/nach/film"
python -B -X utf8 tests/swiss-crew.py --film --shots "$ziel/nach/platz"
python -B -X utf8 tests/swiss-crew.py --touch --shots "$ziel/nach/platz"
python -B -X utf8 tests/swiss-helibild.py --shots "$ziel/nach/heli" --film lafette rotor sitz anschlag
python -B -X utf8 tests/swiss-helibild.py --shots "$ziel/nach/heli" --film sicht suche
python -B -X utf8 tests/swiss-helibild.py --shots "$ziel/nach/heli" --film sicht suche --touch
```

Für den Vorherteil die vier Aufrufe von `swiss-fahrt.py` zusätzlich mit `--basis $alt` und Zielen in `vor/` ausführen. Beide Formate von `swiss-fahrt-film.py` mit `--alt --basis $alt` und `--shots "$ziel/vor/film"` ohne `--film` aufnehmen. Anschliessend stellt `python -B -X utf8 tests/swiss-fahrt-belege.py $ziel` die ausgewählten Dateien und den Index `reihe.js` in der Galerie zusammen.

### Aussagekraft und offene Prüfungen

- Die Vorherbilder stammen aus dem gesicherten Arbeitsstand. Bei `--kontakt` läuft die KI im vollständigen Kapitel. Die Darstellung verwendet die gespeicherten Takte. Die isolierten Standproben halten die Gegner für die Prüfung von Sitz und Geometrie an. Die Galerie kennzeichnet die Aussenkameras und die gestellte Tiefenprobe. Bei geänderten Flugwegen zeigt dieselbe Sekunde einen anderen Streckenpunkt.
- Im alten Kapitelvergleich scheiterte die Erwartung, dass beim gezielten Beschuss des Ausladers beide Begleitwagen die Übergabe schaffen. Im Lauf «Rückweg» meldete der frühere Stand nur einen qualifizierten Wagen. Ohne Bordfeuer kamen in beiden Versionen zwei Wagen durch. Die alten Fahrzeiten bis 10 wurden protokolliert, 11 separat nachgemessen. Der erste alte Bedienversuch an der bedrohten Konsole lief in ein Zeitlimit. Der neue Test beginnt vor dem Benutzen mit einem durchgespielten Fussweg. Die alte Bedienprobe bleibt daher ohne vollständige Vergleichsreihe.
- Maus, Rad, Tastatur, emulierte Touch-Ereignisse und ein virtuelles Standard-Gamepad durchliefen die Eingabeverarbeitung in Chrome. Die Probe für den Tod setzt den Zustand gezielt. Reale Telefone, physische Controller und ein manueller Spieldurchlauf durch eine Person sind offen.
- Die Galerie wurde offline in Chrome geprüft. Alle 60 JPEGs dekodierten in der angegebenen Auflösung. Alle acht WebM-Filme liessen sich öffnen und bis kurz vor Schluss ansteuern. Die Filme sind stumm. Ereignisse, räumliche Zuordnung und die Wiedergabe der Funkclips wurden technisch geprüft. Eine Hörprobe über Lautsprecher oder Kopfhörer steht aus.
- Die Textsuche über alle zwölf Missionen ergab nach dem Umbau keine entsprechenden Distanzierungen mehr in den Spielausgaben. Zwei Fundstellen im JavaScript sind interne Kommentare in `audio.js` und `einrichtung.js`. Rechtsinformationen und andere Spiele blieben unverändert.

## Dateien und Suchanker

| Bereich | Einstieg in den Code |
| --- | --- |
| Sitz, Bordwaffen, Prüfung | `swiss-fahrt.js` mit `fahrtZiel`, `schiessen`, `einschlag`, `flugzeit` und `pruefeFahrt`. `swiss-bord.js` mit `bordAbzug`, `bordUhren`, `ladeBord`, `bordGueltig`. `swiss-lauf.js` mit `lesen`. |
| Eingabe und Anzeige | `aktionen.js` mit `waffenAktion`, `controls.js`, `leitstand.js` und `fokus.js` mit `zoomCycle`, `tastenbild.js` mit `swap`, `mission.js` mit `optikFaktor`, `hud.js` und `style.css` mit `fernstation`. |
| Fernbild | `main.js` mit `updateProjectionMatrix`, `actors.js` mit `detailFor`, `swiss-waerme.js` mit `waermePerson` und `waermeWagen`, `swiss-kulisse.js` und `swiss-welt.js` mit `infrarot`, `swiss-fernstand.js` mit `fernstand`, `swiss-cockpit.js` mit `instrumente`, `fx.js` mit `acWaffe`. |
| Flugplatz und Auftrag | `swiss-flugplatz.js` mit `platzSchritt` und `pruefeFlugplatz`, `swiss-plan.js` mit `case 10`, `swiss-dienstplan.js` mit `platzposten`, `swiss-dienst.js` mit `uebergabe`, `swiss-konvoi.js` mit `abflug`, `swiss-einsatz.js` mit `aufgabe`, `swiss-menue.js` mit `bericht`. |
| Flüge und Modelle | `swiss-heligeschuetz.js` mit `heliAchse`, `swiss-helibild.js` mit dem Seitengeschütz, `swiss-cockpit-modelle.js` mit `heli` und `automodell`, `swiss-bordabwehr.js` mit `bordziel`, `swiss-kulisse-ende.js` mit `bodendienst` und der Prüfspur. |
| Strasse und Werk | `swiss-strassenantrieb.js` mit `fahrwerk` und `kettenweg`, `swiss-werkpanzer.js` mit `panzer`, `swiss-richtstand.js` mit `richtskala`, `swiss-strassenraum.js`, `swiss-kulisse-orte.js` mit `autobahn`, `swiss-postenorte.js`, `swiss-schichtorte.js`, `swiss-schicht.js` und `swiss-fundplan.js` für die Posten und Versorgung in 11. |
| Ton und Texte | `swiss-fuhrpark.js` mit `fahrklang`, `swiss-kulisse-ton.js`, `audio.js`, `audio/platzfunk.js`, `audio/swiss-aufnahme.py` und das erzeugte Paar `audio/swiss-aufnahme.js` und `.wav`. `swiss-atlas.js`, `previews/alpenrot/bilder.js` sowie `previews/alpenrot/grundriss/lage.js`. |
| Prüfungen und Dokumentation | Obige Skripte sowie `tests/swiss-fahrer.mjs` mit `steuern`, `sichtfenster` und `bordEingabe`, `tests/swiss-fernstation.mjs` mit `vorEinstieg`, `tests/swiss-welt.mjs` und `.py`. Die Kapitelberichte sind oben verlinkt. Ergänzt wurden auch `SWISSMAN.md`, `SWISSMAN-WELT.md` und die Ortsangaben in beiden AAA-Berichten. |
