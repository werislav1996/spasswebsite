# SWISSMAN 07 · Teufelsbrücke

**Schöllenenschlucht · Tag II · 07.35 Uhr · Einzelabnahme vom 22.12.2026**

Beide Einstiege, beide Ausgänge hinter der Steinbrücke und die Wechsel über die Messkanzel führen zum Festungstor. Alle acht geforderten Läufe schlossen die sechs Phasen ab. Der gemeinsame Test für Bodenfunde scheitert an den erhöhten Ablagen. Die lokalen Fundproben bestanden. Ein menschlicher Erstlauf, eine Hörprobe und der kombinierte Kampagnentest stehen aus.

[Plan vorher](previews/schoellenen-07/vorher/plan.svg) · [Plan nachher](previews/schoellenen-07/nachher/plan.svg) · [Fensternische bis Kanzel als WebM](previews/schoellenen-07/nachher/fenster-kanzel.webm) · [Übergabe Sonnrain](SWISSMAN-07-UEBERGABE.md)

## Ausgangspunkt

- Repository `werislav1996/spasswebsite`, Basis PR #20, Commit `7365f322132fdda4aa1748e4789f91d261ae039f`. Eigener Worktree `spasswebsite-schoellenen-07`, Branch `codex/swissman-level-07-schoellenen`. Vor den Änderungen wurden Status, Branch, HEAD und Worktree-Liste gelesen. Die vorhandenen Arbeitsverzeichnisse enthielten fremde Änderungen. Der neue Worktree war sauber.
- Lokaler Server auf Port 8223, getrennte Browserkontexte und Speicher. Auf dieser Basis belegt Réduit den Platz 08. Keine Änderung an Kapitelverwaltung, Reihenfolge oder Migration. Kein Merge, Rebase oder Push.
- Vor dem Umbau wurden `SWISSMAN.md`, Plan, Atlas, Höhenaufbau, Kulisse und CLI geprüft. Der erste Lauf benutzte im Verzeichnis `fehldruck` den Befehl `node tests/swiss-weg.mjs 7 0,1,2,3 normal`. Die Draufsicht und der Längsschnitt benutzen die realen Kartenpunkte und Räume. Die ockerfarbene Entwurfslinie ist in beiden Plänen auf die zuletzt gewählte Lage abgeglichen. Im Basisstand gibt es weder diese Brücke noch die bewegte Kolonne. Der Schnitt projiziert über X und bildet keine kumulierte Weglänge ab.

### Befunde im Ausgangsstand

Die Fensternische hatte nach dem Anheben der Turmflächen keinen Blick zum Übergang. Die Vergleichskamera sah die Ostwand. Von der Kanzel sah man den einzelnen Bogen, offene Flanken und Teile der Unterkonstruktion. Die Galerie hatte eine verglaste Front. Die pauschalen Unterbauten von `galerien` erklärten den Anschluss von Fahrbahnen und Fels nur teilweise. Gleichartige Schaumkörper markierten die Reuss. Am Tor stand die Kapitelnummer, der Text nahm die Fahrzeughalle vorweg. Die Versorgung war vor allem auf Alte Strasse und Wendeplatz konzentriert.

### Während des Umbaus gefunden

- Die runden Enden der Wegflächen konnten in die jeweils folgende Steigung ragen. Das betraf den Stollenausgang, die Treppenpodeste, den Westkopf der Brücke und die Talfahrt von R2. Abhilfe schaffen örtliche ebene Anschlüsse. Die letzten 5,5 m zum Uferpfad liegen auf 20 m. Vor dem Materiallager endet der Anstieg vor der Schwelle.
- Ein Felsvorsprung verdeckte in einer Zwischenfassung die hohe Brücke vom Rückblick. Die letzte Ansicht von der Kanzel zeigt rechts den Betonbogen und in der Mitte das eigene Deck. Die obere Brücke besitzt keinen begehbaren Boden.
- Am alten Kontrollpunkt 3 liegt der neue Belag 0,234 m tiefer. Beim Laden bleibt die gespeicherte Position erhalten. Nach spätestens 36 normalen Takten steht Martin wieder auf dem Boden. Die übrigen geprüften alten Kontrollpunkte und Zwischenstände bleiben nutzbar.
- Die erhöhte Auflage der Vorräte erzeugt einen Konflikt mit der gemeinsamen Testannahme. Reproduktion und verbleibende Schnittstelle stehen im Abschnitt Versorgung.

## Bau und Orientierung

Die [Gemeinde Andermatt](https://www.gemeinde-andermatt.ch/dorfleben/freizeit-kultur/sehenswuerdigkeiten.html/104) beschreibt die beiden Brückengenerationen und den Felsdurchbruch. Der enge Talraum orientiert sich an der [Schöllenenschlucht bei Andermatt](https://www.andermatt-sedrun-disentis.ch/de/stories/schoellenenschlucht), der Blickwechsel am [Rundweg Schöllenen](https://www.luzern.com/de/tour/rundweg-schoellenen). Die Karte verdichtet diese Folge. Alle Masse sind Spielmasse. Fels, Wasser und Bauwerke entstehen aus eigener Geometrie und Materialien. Der Arbeitsstollen und Sonnrain sind fiktiv. Das Licht gestaltet einen Morgen ohne astronomische Datumsannahme.

1. **Unteres Portal** bei X −264, Z −24 auf 1 m. Auf den Pannenwagen mit Wartungsklappe, eingeschlagenen Rädern, Spuren an der Pritsche und Schmutzfahnen folgen die Wegweiser zur Galerie und zum Bauhof. R 17 und die roten Kabinen verbinden den Lastwagen mit drei Fahrzeugen im höherliegenden Strassenschnitt bei X −202 auf 16 m. Die Gruppe fährt innerhalb von 15 s um 16 m in Richtung −Z und hält am Felsportal. [Nach 65 s](previews/schoellenen-07/nachher/23-ohne-marker.jpg) ist der Bezug noch erkennbar. Die kurze Bewegung gehört zur Kulisse und erzeugt keine Reserve.
2. **Zwei Einstiege.** Die 67 × 18 m grosse Galerie auf 12 m hat ein geschlossenes Bergprofil, offene Joche, Dach und Sockel. Hinter dem Kieskipper bleibt die Felsspur offen. Streckenposten, Bergungsbucht und Steg führen zurück zur Gischt. Über den [Bauhof](previews/schoellenen-07/nachher/21-bauhof.jpg) auf 6 m kommt man zum [beleuchteten Arbeitsstollen](previews/schoellenen-07/nachher/20-stollenportal.jpg) auf 12 m und zum Uferpfad auf 20 m. Laufrichtung und Arbeitsbereiche werden durch Rinne, Wartungslicht, Gerät, Kabeltrommel und Material gekennzeichnet.
3. **Treppenturm.** Der Anstieg hat Zwischenpodeste auf 22,35 und 24,70 m. Am fertig aufgebauten Modell liegen a auf 27,00 m, b/d/e/g/h auf 28,45 m und c/f/i auf 29,90 m. Die Aliasse Treppenturm und an der Werkbude vorbei, die Türpaare `ad de eh gh` und die Öffnungen `ab bc be cf ef hi fi` bleiben erhalten. Die Fensternische öffnet sich nach Osten. Wer dem direkten Lauf folgt, sieht die Brücke beim [Anstieg zur Felsbank](previews/schoellenen-07/nachher/12-anstieg.jpg).
4. **Brücken.** Der Steinbogen führt von X 60 bis 124 bei Z 16,875 auf 36 m. Die 9 m breite Querung hat 46 Gewölbeabschnitte mit Keilsteinen, durchgehender Untersicht, gemauerten Zwickeln, Randsteinen und 84 cm hohen Brüstungen. Der westliche Antritt ist rechteckig, der östliche Hof beginnt bei X 114. Die Höhenstrasse verläuft auf 58 m von X/Z 42/−28 nach 146/−50. Sie hat eigene Widerlager, offene Betonrippen, Stützen und Felsanschlüsse. Die seitliche Staffelung lässt vom unteren Deck einen Blick unter den oberen Bogen zu.
5. **Reuss.** Die Wasserwegmarken liegen auf 0 m. Die sichtbare Rinne fällt in Richtung +Z talabwärts, entgegen der Fahrt von R 17. Am [Sturz](previews/schoellenen-07/nachher/18-fall.jpg) fällt das Wasser von 7 auf 0 m zwischen Z −40 und −36. Wirbel folgen einzelnen Blöcken. Gischt, Tiefendunst und Wassergeräusch konzentrieren sich an Flussbett und Fallkante. Kein begehbarer Wasserboden.
6. **Bergseite.** Hinter der Brücke liegen Kanzel und Kehre auf 42 m. Der äussere Radius hat eine getragene Fahrbahn mit Leitplanke, die Innenseite eine Rinne am Felsanschnitt. R2 nutzt weiterhin die eigene Zufahrt. Felsweg und Messkanzel auf 47 und 53 m verbinden den Fussweg mit der Oberen Galerie auf 51 m. Der Steig führt über 59 m zum [Grat auf 65 m](previews/schoellenen-07/nachher/22-grat.jpg).
7. **Sonnrain.** Der Wendeplatz misst 36 × 26 m. Der befestigte Vorhof führt zum unveränderten Ziel X 411, Z −135 auf 65 m. Torwangen, Sturz, Dach, ein kurzes Quergleis und die beleuchtete Tafel ersetzen die nummerierte Kulisse. Das Verschwinden der Lastwagen am Tor wird im Bericht erzählt. Es gibt dort keine zusätzliche Fahrzeugfahrt, Wartezeit, Kameraführung oder Aktion.

## Spielmessungen

Node 24.15.0, unveränderter Testspieler aus `tests/swiss-weg.mjs` mit regulären Eingaben an `step` bei 120 Hz. Die Zeiten sind simulierte Spielzeit. Alle acht Varianten endeten mit 100 HP. Der Testspieler schiesst sehr präzise. Er liefert weder einen menschlichen Erstlauf noch eine Aussage zur Schwierigkeit für Menschen.

| Modus | Schwierigkeit | Basis in s / m | Nachher in s / m | Phasen |
|---|---|---:|---:|---:|
| 0 · Galerie und Kanzel | easy | — | 267,77 / 873,8 | 6/6 |
| 0 | normal | 266,70 / 872,8 | 267,57 / 873,3 | 6/6 |
| 0 | hard | — | 267,57 / 873,3 | 6/6 |
| 1 · Stollen und Kehre | easy | — | 267,65 / 882,9 | 6/6 |
| 1 | normal | 265,07 / 882,3 | 267,40 / 882,9 | 6/6 |
| 1 | hard | — | 267,40 / 882,9 | 6/6 |
| 2 · Sprint | normal | 154,53 / 872,8 | 155,59 / 873,4 | 6/6 |
| 3 · Streckenposten und Bergungsbucht | normal | 280,04 / 914,7 | 277,86 / 915,6 | 6/6 |

Der Sammellauf 0/1 wurde nach der letzten Korrektur des Stollenaustritts für alle drei Varianten von Modus 1 wiederholt. Dadurch verkürzte sich die gemessene Strecke von 883,1 auf 882,9 m. Die früher in der Dokumentation genannten 4:18 auf 878,8 m, 4:20 auf 885,4 m und 2:36 im Sprint unterscheiden sich von der Messung auf PR #20. Der Entwurf für 07 bleibt 10:10. Die 10:20 des anderen Auftrags wurden hier nicht als Ziel verwendet.

| Weitere komplette Läufe | Schwierigkeit | Sekunden | Meter |
|---|---|---:|---:|
| Galerie, Kehre, Bauhütte, zurück zum Wendeplatz, Pförtnerhaus und zurück | normal | 324,12 | 1 073,5 |
| Stollen, Kanzel, Steig und Grat | normal | 280,32 | 863,8 |
| Kanzel, Felsweg, Messkanzel, Obere Galerie | normal | 303,14 | 1 003,5 |
| Kehre, Obere Galerie, Messkanzel, Steig | normal | 280,82 | 925,3 |
| Talfenster und Fensternische jeweils mit Rückweg, sechs Sprünge | normal | 278,24 | 910,4 |
| R2 regulär, anschliessend zu Fuss bis zur Parktasche und zurück | easy | 313,06 | 1 015,9 |
| R2 nach Beschuss mit Nothalt | easy | 274,76 | 883,1 |

### Bewegung, Deckung und Reserven

- **Tal und Turm** · 6 831 Querproben auf Wegmitte und beiden Seiten. Türschwellen auf ebener Höhe mit Körperradius 0,32 m geprüft. Beim statischen Durchgangstest wird allein das jeweilige Türblatt ausgenommen. In den Spielläufen müssen Türen regulär geöffnet werden. Sechs gerade und diagonale Sprünge auf allen drei Niveaus mit seitlicher oder rückwärtiger Bewegung direkt nach der Landung. Sichtstrahlen treffen Turm- und Stollendecke. Vom Ostfenster sind beide Brücken sichtbar.
- **Steinbrücke** · Höhe und Breite auf Querprofilen abgetastet. Ein niedriger Schuss trifft die Brüstung, ein hoher geht darüber. Kein Laufboden daneben, unter dem Deck oder auf der hohen Brücke an der Prüfposition. Nach Wiederaufnahme eines echten Zustands auf der Brücke beide Ränder bis zu den Anschlüssen hin und zurück gelaufen, vier Sprünge, Kontakt mit der Mauer und Wegdrehen. Auf der Bergseite zusätzlich 4 515 Standproben in der Mitte und 66 cm von den Rändern.
- **Dienstplan** · Die sechs Phasen enthalten weiterhin 4, 6, 5, 7, 6 und 5 Personen. R1 wurde in einem beobachteten Lauf bei 116,05 s an der Werkbude beordert. Das Protokoll erfasste bei 118,36 s Tür 3 für Figur 34 auf 28,45 m. Auftrag über Felsgang zum Treppenturm, danach ausgefallen.
- **R2** · In der Standardmessung kommt die Funkmeldung meist zu spät. In den beiden Sonderläufen stellte der Testspieler am Brückenkopf das Feuer ein, bis die Anfahrt begann. Parktasche → Talfahrt → Bremsstreifen → Kehre bei 48 / 48 / 42 / 42 m. Regulär 67,41 m bis X 154 in 1 027 beobachteten Bewegungstakten. Die ganze Wagenbreite wurde an beiden Achsen und in der Mitte geprüft. Maximal 0,32 m Höhenunterschied zwischen Karosseriemitte und Profil an den Prüfpunkten im Gefälle. Im zweiten Versuch fiel der Wagen unter Beschuss bei X 176,12 aus und rollte bis X 160,32, insgesamt 61,09 m. Je eine Abfahrt, genau ein Halt bzw. Nothalt und eine Türöffnung im Stillstand. Die Figuren 35, 36 und 37 stiegen jeweils einmal auf freien Flächen aus und wechselten mit Auftrag Steinbrücke in den Fussmodus. Die Proben prüfen keine Ankunft aller drei an der Brücke.
- **R3** · Bei zurückgehaltenem Feuer im letzten Abschnitt löste `swiss07/F/30` im Stollenlauf die Beorderung bei 263,22 s aus. Die Figuren 38 und 40 waren bereits vor der Meldung aus der Bauhütte gekommen. Figur 39 passierte Tür 4 bei 265,44 s. Martin erreichte das Tor mit 77 HP, die Gruppe fiel vorher aus. Bei einem Gegenversuch ab altem Kontrollpunkt 5 ohne Gegenfeuer ab X 304 erreichten alle drei den Wendeplatz. Martin fiel bei X 384,55. Eine Ankunft von R3 am Tor ist damit nicht nachgewiesen.

### Versorgung und Waffentausch

Die bisherigen Fund-IDs bleiben die Speicherschlüssel. Die sichtbaren Orte liegen am Pannenwagen, am Kipper, im Bauhof, an den Nebenwegen, im Turm, in der Oberen Galerie, in der Bauhütte und im Pförtnerhaus. Der gemeinsame Vorrat liegt im Materiallager. Am Wendeplatz, auf der Brücke und am Ziel liegen keine Pakete.

| Schwierigkeit | Pakete | Gesundheit | Schutz | Schuss mit Startwaffen |
|---|---:|---:|---:|---:|
| easy | 21 | 355 | 144 | 605 |
| normal | 18 | 290 | 120 | 390 |
| hard | 15 | 140 | 76 | 236 |

Die Prüfung vergleicht alle 21 maximal vorhandenen Packungen mit dem gezeichneten Modell und der realen Auflage. Vorderer Standplatz, Hin- und Rückweg, Sichtachse, versperrte Rückseite und eindeutige IDs bestanden. Reguläre Teilentnahme am Pannenwagen nach gegnerischen Treffern war 6 von 25, 5 von 20 und 14 von 15. Der Rest blieb nach dem Laden erhalten. Der Tausch `pistol` gegen `compact` aus Dienstbeute wurde vor und nach dem Griff mit Laden, Munitionssumme und eindeutiger Waffenherkunft geprüft.

**Offener gemeinsamer Test.** `node tests/swiss-fundorte.mjs` bricht in Zeile 91 mit `swiss07/Alte Strasse/hp fehlt Boden` ab. Ausser für Zürich erwartet er die Packungsunterkante auf einem Laufdeck und eine freie Standfläche im Paket. Bei 07 steht dort der Träger. Der lokale Test prüft stattdessen die reale Oberkante und den Platz davor. Eine gemeinsame Erweiterung könnte die Zuordnung aus `m.bergablagen` für 07 berücksichtigen. Der vorhandene Test ist unverändert. Spätere Fälle dieses Sammellaufs wurden dadurch nicht erreicht.

**Offene Schnittstelle für feste Zusatzwaffen.** `newGame(false,'swiss07').items` ist leer. `save.js` legt in Zeile 47 nur für `swiss01` feste SWISSMAN-Zusatzwaffen an und prüft ab Zeile 142 die Schlüsselform und Anzahl. `beute.js` benötigt für einen festen Tausch das registrierte Waffenobjekt samt Ort. Ein zusätzlicher Schlüssel allein in der Karte wäre kein gültiger Spielstand. Die optionalen Koffer führen deshalb reguläre Vorräte. Ein fester Gewehrfund wurde nicht eingetragen. Vorhandene Dienstwaffen bleiben über den regulären Tausch verfügbar.

### Spielstände, Eingabe und Ton

- Aus dem ursprünglichen Stand mit regulären Eingaben auf Normal erzeugt und im neuen Stand geladen wurden Kontrollpunkte 2 bis 5 sowie zwei Momentaufnahmen nach der Brücke und vor dem Tor. Letztere sind keine neuen Autosaves. Beide alten und beide neuen Momentaufnahmen wurden bis zum Bericht weitergespielt. Alte und neue Daten für Türen, Reserven, Konvoi, Waffenplätze, Gegner, Phasen und Restvorräte wurden beim Laden verglichen. Eine erneute Erzeugung der sechs Basisdateien und des R2-Zustands ergab bytegleiche Dateien.
- Nach Kontrollpunkt 3 im neuen Lauf führten 22 feindliche Schüsse zum Tod. Der Kontrollpunkt blieb intakt. Fortsetzen über eine frische Instanz von `lauf` führte zum Tor. Bei 120 weiteren Eingabetakten nach dem Abschluss entstand kein zweiter Abschluss. Ein Bericht mit sechs Zeilen, dann Weiter und Fortsetzen in Réduit. Die separate Kapitelwiederholung bis zum Ziel veränderte den Kampagnenspeicher nicht.
- In Chrome führte ein auf dem Stollenweg erreichter Spielstand über Fortsetzen zur Turmtür mit zwei Bedienungszielen. Tastatur/Maus, **emulierter Touch** und **emuliertes Standardgamepad** bestanden Türöffnung, Auswahl 1/2 → 2/2, Waffentausch, Zielhinweis Festungstor, Sprung, Landung auf 28,45 m und Waffenplatzwechsel. Die Browserprobe ergänzt nur für den Test einen Lesezugriff auf den laufenden Zustand. Die ausgelieferte Eingabe bleibt unverändert.
- Eine `quayWater`-Schleife pro Abtastung. Am letzten Tunnelstück wechselt der Sollpegel von 0,024 auf 0,365 noch vor dem offenen Weg. `waterJet` hat denselben Bezugspunkt wie die Fallkante. `drip` bedient Felsgang und Stollen. Die beiden gemischten Läufe meldeten `brake` je einmal, bei X 398,04 bzw. 398,02. Geprüft wurden Raum, Auslöser, Quellen und Sollpegel. Lautstärkeempfinden, Schritte und Sprachverständlichkeit brauchen eine Hörprobe.

## Bildvergleich

Die Vergleichspaare verwenden 1 152 × 648 Pixel, 67° vertikalen Bildwinkel, dieselbe Blickrichtung und 1,56 m Augenhöhe über dem jeweiligen Laufniveau. Die Kamera am Stollenausgang und ihr Ziel steigen im Nachherbild gemeinsam um 0,73 m. Eine [Zusatzansicht auf alter absoluter Höhe](previews/schoellenen-07/nachher/24-stollen-alte-hoehe.jpg) erlaubt den direkten Ortsvergleich. Die beiden Unteransichten sind freie Prüfkameras ausserhalb des Laufwegs. Die statischen Weltbilder enthalten keine HUD- oder Gegnerdarstellung. Das R2-Paar rendert den jeweils gefahrenen Wagen bei X 167,96. Die mobilen Bilder verwenden das echte Touch-HUD in einem eigenen Browserkontext mit freigegebener Kapitelwahl.

| Sicht | Basis | Umbau |
|---|---|---|
| Portal mit Pannenwagen | [Vorher](previews/schoellenen-07/vorher/01-portal.jpg) | [Nachher](previews/schoellenen-07/nachher/01-portal.jpg) |
| Galerie von unten | [Vorher](previews/schoellenen-07/vorher/02-galerie.jpg) | [Nachher](previews/schoellenen-07/nachher/02-galerie.jpg) |
| Stollenaustritt | [Vorher](previews/schoellenen-07/vorher/03-stollen.jpg) | [Nachher](previews/schoellenen-07/nachher/03-stollen.jpg) |
| Mittelpodest | [Vorher](previews/schoellenen-07/vorher/04-mittelpodest.jpg) | [Nachher](previews/schoellenen-07/nachher/04-mittelpodest.jpg) |
| Fensternische | [Vorher](previews/schoellenen-07/vorher/05-fenster.jpg) | [Nachher](previews/schoellenen-07/nachher/05-fenster.jpg) |
| Brückenmitte | [Vorher](previews/schoellenen-07/vorher/06-bruecke.jpg) | [Nachher](previews/schoellenen-07/nachher/06-bruecke.jpg) |
| Blick zur Reuss | [Vorher](previews/schoellenen-07/vorher/07-reuss.jpg) | [Nachher](previews/schoellenen-07/nachher/07-reuss.jpg) |
| Rückblick von der Kanzel | [Vorher](previews/schoellenen-07/vorher/08-kanzel.jpg) | [Nachher](previews/schoellenen-07/nachher/08-kanzel.jpg) |
| Kehre mit R2 in Anfahrt | [Vorher](previews/schoellenen-07/vorher/r2.jpg) | [Nachher](previews/schoellenen-07/nachher/r2.jpg) |
| Tor mit Hinweis | [Vorher](previews/schoellenen-07/vorher/10-tor.jpg) | [Nachher](previews/schoellenen-07/nachher/10-tor.jpg) |
| Gischt | [Vorher](previews/schoellenen-07/vorher/11-gischt.jpg) | [Nachher](previews/schoellenen-07/nachher/11-gischt.jpg) |
| Anstieg zur Brücke | [Vorher](previews/schoellenen-07/vorher/12-anstieg.jpg) | [Nachher](previews/schoellenen-07/nachher/12-anstieg.jpg) |
| Talwärts | [Vorher](previews/schoellenen-07/vorher/13-talwaerts.jpg) | [Nachher](previews/schoellenen-07/nachher/13-talwaerts.jpg) |
| Untersicht von unterstrom | [Vorher](previews/schoellenen-07/vorher/14-unterstrom.jpg) | [Nachher](previews/schoellenen-07/nachher/14-unterstrom.jpg) |
| Untersicht von oberstrom | [Vorher](previews/schoellenen-07/vorher/15-oberstrom.jpg) | [Nachher](previews/schoellenen-07/nachher/15-oberstrom.jpg) |
| Gleis im Vorhof | [Vorher](previews/schoellenen-07/vorher/16-werkbahn.jpg) | [Nachher](previews/schoellenen-07/nachher/16-werkbahn.jpg) |
| Mobil am Portal | [Vorher](previews/schoellenen-07/vorher/mobil-portal.jpg) | [Nachher](previews/schoellenen-07/nachher/mobil-portal.jpg) |
| Mobil nach Blickbewegung | [Vorher](previews/schoellenen-07/vorher/mobil-blick.jpg) | [Nachher](previews/schoellenen-07/nachher/mobil-blick.jpg) |

Die [ungeschnittene Sequenz](previews/schoellenen-07/nachher/fenster-kanzel.webm) zeigt den eigenen Lauf auf Normal im Sprint von der Fensternische bis zum Rückblick. Der Testspieler gibt Blickbefehle. Die Wiedergabe zeichnet die 518 mit 15 Hz abgetasteten Zustände mit dem Spielrenderer in Chrome auf. Canvas ohne DOM-HUD und Ton, 960 × 540, WebM/VP8. Die Datei spielte in Chrome bis zum Ende bei 34,46 s.

### Bildzeiten

Chrome 159.0.8154.108, WebGL mit angefordertem ANGLE/D3D11, je 36 ausgewertete Bildintervalle über `requestAnimationFrame` nach Warmlauf an derselben Kamera. Werte in Millisekunden, Aufrufe über den Szenenrenderer. [Rohdaten und Kameras vorher](previews/schoellenen-07/vorher/messung.json) und [nachher](previews/schoellenen-07/nachher/messung.json).

| Ort | Median vorher / nachher | P95 vorher / nachher | Zeichenaufrufe vorher / nachher |
|---|---:|---:|---:|
| Brücke | 16,7 / 16,7 | 16,8 / 16,8 | 77 / 65 |
| Reuss | 16,7 / 16,7 | 16,8 / 16,9 | 42 / 32 |
| Kehre | 16,7 / 16,7 | 16,8 / 16,8 | 59 / 47 |
| Gischt | 16,7 / 16,7 | 16,8 / 16,8 | 72 / 79 |

Bei der Gischt sind sieben Zeichenaufrufe hinzugekommen. Das kurze, weitgehend an die Bildwiederholrate gebundene Messfenster erlaubt keine Aussage zur Reserve im Gefecht oder auf realen Mobilgeräten. Die Szenenprobe meldete nach dem Freigeben null verbleibende Szenenkinder, Geometrien und Texturen.

## Reproduktion

Die Befehle laufen ab `fehldruck`. Die beiden ersten sind die geforderte Abnahme. Die lokalen Tests verwenden keine Positionszuweisungen oder abgeschalteten Gegner als Erfolgsnachweis.

```sh
node tests/swiss-weg.mjs 7 0,1 easy,normal,hard
node tests/swiss-weg.mjs 7 2,3 normal
node tests/swiss-weg.mjs 7 1 easy,normal,hard
node tests/schoellenen-tal.mjs --spruenge
node tests/schoellenen-wege.mjs
node tests/schoellenen-berg.mjs
node tests/schoellenen-funde.mjs
node tests/schoellenen-stand.mjs
node tests/swiss-welt.mjs
node tests/swiss-einrichtung.mjs
node tests/swiss-fundorte.mjs
```

Die letzten drei sind gemeinsame Tests. Welt und Einrichtung bestanden. Der letzte Fehler ist oben dokumentiert. Für die alte Vergleichsreihe im folgenden Beispiel zeigt `$basis` auf das separat ausgecheckte oder exportierte Verzeichnis `fehldruck` des Basiscommits. Der Ausgabeordner muss neu sein. Ohne `SCHOELLENEN_ALT` laufen nur die neuen Speicherproben.

```powershell
$env:SCHOELLENEN_ALT = Join-Path $env:TEMP ("sch07-" + [guid]::NewGuid())
node tests/schoellenen-referenz.mjs $basis $env:SCHOELLENEN_ALT
node tests/schoellenen-stand.mjs
node tests/schoellenen-plan.mjs vorher $basis
node tests/schoellenen-plan.mjs nachher
```

Die Browserproben benötigen Chrome, Playwright und den lokalen Server über `python serve.py --port 8223`. Der Modulpfad kann in `PLAYWRIGHT_PATH`, ein anderer Port in `PORT` stehen. Die Bildprobe rendert immer die vom Server gelieferte Fassung. Für die Basisserie den Basisstand separat ausliefern, `vorher` angeben und `R2` auf dessen `r2.json` setzen. Für das Nachherbild mit Wagen dieselbe Referenzprobe mit dem aktuellen Quellverzeichnis und einem neuen Zielordner durchführen. Die Skripte schreiben ihre Bildserie im jeweiligen eigenen Ausgabeordner neu.

```sh
node tests/schoellenen-bedienung.mjs
node tests/schoellenen-bilder.mjs nachher
node tests/schoellenen-film.mjs
```

## Grenzen des Diffs

Die örtliche Konstruktion liegt in `swiss-schoellenen.js`, `-talbau.js`, `-profil.js`, `-berg.js` und `-funde.js`. Die Darstellung liegt in `-bild.js`, `-tal.js`, `-bruecken.js`, `-fels.js` sowie im zugehörigen Bergmodul. Der Vergleich gegen den Basiscommit prüfte nach Ausklammern der hier genannten Stellen auch den verbleibenden Text der gemeinsamen Dateien auf Gleichheit.

| Gemeinsame Datei | Tatsächlicher Eingriff |
|---|---|
| `swiss-kulisse-mitte.js` | Benannter Import und `schlucht(k,m,c)` mit Aufruf von `passbild`. Das alte `galerien` hatte nur diesen Aufrufer. `signaltafel`, `luzern`, `seeufer`, `festung` und `mitte` sind erhalten. |
| `swiss-plan.js` | In `case 7` nur die Masse des Wendeplatzes von 28 × 19 auf 36 × 26. Beide Weglisten und die Fälle 6 und 8 sind gleich geblieben. |
| `swiss-atlas.js` | Nur `swiss07.result`. |
| `swiss-gefechtsraum.js` | Vier benannte Imports und vier Aufrufe am Ende von `case 7` nach den bisherigen Einbauten. |
| `swiss-kulisse-ton.js` | Nur der Zweig `n===7` in `swissSound`. |
| `swiss-fundplan.js` | Zwei Zeilen in `depotsUndExtras` für `m.n===7`. Die Datensätze von 06, 07 und den Folgemissionen sowie die Zürcher Behandlung blieben unverändert. |

Die übrigen Dateien sind neu und auf die beiden Dokumente, `tests/schoellenen-*.mjs`, `swiss-schoellenen*.js` und `previews/schoellenen-07/` begrenzt. Vor dem lokalen Abschluss wurden Status, vollständiger Diff einschliesslich neuer Dateien und `git diff --check` geprüft.

**Grenzen der Abnahme.** Einzelne Blickrichtungen, Nebelwirkung und Bauteile wurden anhand der gerenderten Bilder geprüft. Kein vollständiger menschlicher Lauf ohne Marker aus jeder Höhe, kein lückenloses Ablaufen jeder Fassadenkante oder aller möglichen diagonalen Sprungwinkel, kein physischer Touchscreen oder Controller, keine Hörprobe und kein manueller Klick auf den Todesdialog. Auch die Sicht aller KI-Figuren in jeder Kampflage ist nicht vollständig überprüft. Der [getrennte Übergabezettel](SWISSMAN-07-UEBERGABE.md) hält die noch ausstehende kombinierte Abnahme fest.
