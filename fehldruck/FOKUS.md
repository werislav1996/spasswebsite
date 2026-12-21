# FEHLDRUCK · Fokus und Einsatzwege

Stand vom 21. Dezember 2026. [Zum Spiel](index.html) · [Bedienung und Karten](README.md) · [Hochhaus und Fahrzeuge](KULISSEN.md) · [Werksschutz](WERKSSCHUTZ.md) · [Zweite Schicht](ZWEITE-SCHICHT.md)

Starte im Stammverzeichnis mit `python fehldruck/serve.py` und öffne [FEHLDRUCK auf diesem Rechner](http://127.0.0.1:8197/fehldruck/). Unter **Üben → Freies Gefecht** ist die Reserve ab dem ersten Takt voll. Eine ruhige Papierprobe erreichst du direkt mit O. Die Pause öffnet den Schiessstand und die Zeitprüfungen. [Übungshof und Eingaben](TRAINING.md)

In der Kampagne eignet sich zum Ausprobieren **Sondereinsätze → Hochhaus** auf Normal. In der Kabine kannst du das Magazin wechseln. Beim ersten Türspalt ist Fokus wieder frei. Geh hinter einen der beiden Kopierer oder am Schild vorbei. Die Anmeldung der Kabine erklärt den Empfang durch die Wachen auch bei einer lautlosen Ankunft.

[Ausweichen nach der Schussabgabe · Film und Aufsicht](previews/arsenal/index.html) · [Streuung](STREUUNG.md) · [Empfang im Fokus, 1366 × 768](previews/fokus-lobby.jpg) · [Vier gleichzeitige Berührungen, 390 × 844](previews/fokus-touch.jpg)

## Bedienung

| Aktion | Tastatur | Standard-Gamepad | Touch |
| --- | --- | --- | --- |
| Fokus starten oder abbrechen | Z | Steuerkreuz rechts ohne LT | Fokustaste beim Feuerknopf oder die beiden Segmente neben der Munition |
| Weghinweis abrufen | H | LT und Steuerkreuz oben | Auf den Auftrag oben links tippen |
| Normale Waffenfunktion | B | RB | B |
| Seitlich lehnen | Q oder E | LT und Steuerkreuz links oder rechts | Pfeiltasten am linken Rand |

Unter **Optionen → Manueller Fokus** lässt sich die Funktion abschalten. Halten löst keine weitere Ladung aus. Ein zweiter Druck bricht sofort ab. Der Spieler behält die Blickrichtung und kann weiter feuern. Neben der Munition steht die Restzeit, auf Touch auch auf der Fokustaste. Die Ziffer neben den Balken zeigt für 0,78 Sekunden die tatsächlich gutgeschriebenen Punkte. Bei 175 Punkten und einem tödlichen Kopfschuss erscheint +25. Bei 200 bleibt die Anzeige leer.

## Abstimmung und Zeit

Die Spielwerte stehen in [fokus.js](fokus.js) in `FOKUS`. Ein neuer Einsatz beginnt mit 200 Punkten. Eine Aktivierung kostet 100, dauert höchstens 3 Sekunden aktiver Spielzeit und lässt die Welt mit Faktor 0,4 laufen. Jeder zugerechnete Abschuss gibt 25, ein direkter tödlicher Kopfkontakt mit Kugel oder Pfeil insgesamt 50. Das gilt auch bei laufender Zeitlupe. Eine Teilfüllung bleibt erhalten. Weder Zeit, Etage noch Kontrollpunkt bringen Punkte.

`injure` in [combat.js](combat.js) bucht beim Tod genau einmal. Die Herkunft reist mit Projektil, Wurf, Stoss und ausgelöstem Sturz. Beim Schrot zählt der tödliche Strahl. Erst die Darstellung bündelt die Reaktion pro Opfer. Granate, Presse und Umweltschaden mit eindeutigem Auslöser geben maximal 25 pro Opfer. Schild, Aufgabe, K. o., blosse Treffer sowie fremde und ungeklärte Ursachen bringen keine Punkte. Die Statistik und das gemeinsame Ereignis für Tod und K. o. dienen weiter der Auswertung.

- [main.js](main.js) behält 120 Eingabeschritte pro Sekunde und die bisherige Obergrenze von 100 ms Nachholzeit je Bild. Die Messungen beziehen sich auf aktive Spielzeit. Längere Hänger lassen sich damit nicht als verstrichene Wandzeit nachholen.
- In [mission.js](mission.js) bestimmt `zeitanteile` pro aktivem Takt die Zeiten. `worldInput` sammelt kurze Aktionen und gibt zwei ganze Weltschritte pro fünf Eingabeschritte frei. `focusTick` merkt sich auch die letzte aktive Zeitscheibe. Ein kurzer Klick löst einen Abzugsimpuls aus.
- `s.t` führt die Welt, `s.moveTime` die Körperbewegung. `s.uiTime`, Blick und Wertung folgen der Echtzeit. [lauf.js](lauf.js) bei `sonderbewegung` speichert die bereits absolvierte Sprung- oder Rutschzeit als `m.age`. In [main.js](main.js) interpoliert `playerBlend` die Augenposition zwischen zwei Bewegungsschritten. `worldBlend` beschreibt weiterhin den Bruchteil des Welttakts.
- Die Materialausgabe, Pause und ein Tabwechsel halten die Uhren und laufenden Geschosse an. Beim Zurückkehren werden keine Eingaben aus dem Menü und keine versäumten Bewegungen abgespielt. Liftfahrt, Plattenwechsel, Gespräche, Rätsel, Schlussbilder und die bisher gesperrten Spielarten geben keinen freien Fokus.
- Restdauer, Eingabepuffer und Gutschriftanzeige bleiben im Arbeitsspeicher. Der Kontrollpunkt übernimmt `energy` und `focusUsed`. Laden beginnt mit normaler Geschwindigkeit. Ein fehlendes Energiefeld erhält einmal 200, eine gespeicherte Null bleibt Null. Gebrochene, negative und zu hohe Werte werden abgelehnt. Wiederholtes Laden addiert nichts.
- `score` führt unter `nassfutter.fehldruck.archiv.v1` die bisherigen Einträge `record` und die neue Reihe `focusRecord` getrennt nach Auftrag und Stufe. Die aktive Zeit enthält Rätsel, Lesen und bisherige Wiederholungsstrafen. Auch nach dem Tod bleibt ein begonnener Fokuslauf entsprechend markiert. Sonderregeln und Ausgabe+ behalten ihre eigene Wertung. Duell, Schiessstand, Papierprobe, Zeitprüfung und Eilsache sperren den Fokus. Im freien Gefecht gelten die regulären Zeitanteile und Gutschriften. Nur ein direkter tödlicher Kopftreffer erhält den Kopfbonus. Nachbrand und Explosion geben bei eigenem Abschuss höchstens die normale Gutschrift.

## Bild und Ton

Beim Einschalten rasten zwei mechanische Kontakte ein. Die Umgebung wird gedämpft, Sprache bleibt auf einem eigenen Signalweg. Papierstaub, Balken und ein Randraster zeigen den Zustand. **Bewegungsarm** blendet das Raster aus. Der Kontaktstreifen bleibt während des Fokus ausgeblendet und verwirft seine alten Bilder. Es gibt keine automatisch ausgelöste Zeitlupe. [Aufnahmen und Messung](TON.md)

**Voll** zeichnet den Spritzer an der Trefferstelle entlang des Geschosses. Bei einem tödlichen Kopftreffer kommen grössere Tropfen und schwarze Akzente dazu. Schwere Treffer können die tatsächlich getroffene Gliedmasse betreffen. Helmteile lösen sich nur beim Bruch der vorhandenen Schutzausrüstung. Papier, Holz, Metall und Glas haben eigene Splitter und Geräusche. **Reduziert** verkleinert den Spritzer und lässt die zusätzlichen Spuren weg. **Aus** löscht auch bereits laufende Bluteffekte. Die für die Wachen relevante Spur bleibt als neutrale Druckfarbe sichtbar.

[fx.js](fx.js) verwendet 96 Tropfen, 54 Abziehbilder, 240 allgemeine Partikel, 58 Hülsen und 14 Magazine in getrennten, wiederverwendeten Speichern. Die erste getroffene ruhende Fläche begrenzt die Spur. Eine Lache braucht durchgehend tragfähigen Boden auf derselben Höhe. Sie wächst über 1,42 Weltsekunden und verschwindet nach 11 Sekunden, auf Touch oder bei kleiner Auflösung nach 5 Sekunden. Die zusätzlichen Spuren kommen ausschliesslich aus der Darstellung. Wachen lesen weiterhin nur `e.stain`.

## Bewegung während des Fokus

| Vorgang | Faktor im Fokus | Fortschritt in drei Sekunden |
| --- | ---: | ---: |
| Welt, KI, Wahrnehmung, Fahrzeuge, Tür, Feuerrate, Rückstoss, Waffenwechsel, Laden, Nahkampf und Würfe | 0,40 | 1,20 s oder 144 ganze Weltschritte |
| Gegnerische Kugeln und Schrot | 0,40 | 1,20 s Flugzeit, verteilt auf 360 Prüfintervalle |
| Martin zu Fuss, im Sprung oder beim Rutschen | 0,85 | 2,55 s Bewegungszeit |
| Eigene Geschosse einschliesslich beider Werfer | 1,00 | 3,00 s Flugzeit |
| Blick, Anlegen des Visiers und Bedienung | 1,00 | 3,00 s |

Ein freier Schritt bei 3,45 m/s ergibt im Fokus 8,7975 m statt der früheren 4,14 m. In Normalzeit sind es 10,35 m. Der Vier-Meter-Hechtsprung benötigt bei durchgehendem Fokus 96 Takte, ohne Fokus 82. Auch mit Zuschalten nach 29 Takten oder Abbruch nach 41 Takten endet er an derselben Stelle. Der höchste Punkt liegt bei 0,66 m. Der Sprung kostet selbst keine Fokusenergie. Ein gleichzeitig versuchter, blockierter Durchtritt verbraucht keine Ladung. Die Streuung verwendet die Geschwindigkeit pro Bewegungssekunde. Schrittweite und Kollisionen werden nach der tatsächlich zurückgelegten Strecke geprüft.

## Vom Mündungsfeuer bis zum Einschlag

Bei gewöhnlichen Patronen und Schrot entscheidet im Normalspiel weiterhin die Prüfung beim Abzug. Im Fokus starten beide Seiten eine reale Flugbahn. [combat.js](combat.js) hält in `beginFlight` die Anfangslage des Takts fest. `shot` und `fireBack` geben die festgelegten Richtungen an [flugbahn.js](flugbahn.js) bei `launchSalvo`. Die Mündung hängt von der Hand ab. Die Flugrichtung bleibt auch nach Ausweichen oder Tod des Schützen erhalten. `flySalvo` prüft das durchlaufene Segment einschliesslich bewegter Körper und Deckungen. Ein Schrotfächer hat eine gemeinsame Herkunft, jeder noch fliegende Strahl behält seinen Fortschritt. Licht und Knall entstehen beim Abzug, Vorbeizischen bei der Passage und Treffer, Materialreaktion und Gutschrift beim Kontakt.

Eigene und gegnerische Kugeln haben dieselbe Grundgeschwindigkeit von 120 m/s. Die feste Prüffläche bei 12 m wurde nach genau 12 bzw. 30 Eingabeschritten getroffen. Das entspricht **100 ms für Martin und 250 ms für eine Wache**. Eine früher geschlossene Tür hält den Schuss auf. Auf der offenen Strecke trifft derselbe Schuss den stehenden Spieler oder bei rechtzeitigem Ausweichen die dahinterliegende Wand.

`flightProfiles` erhält die individuellen Eigenschaften der Spezialgeschosse. Die abgeschossene Werfergranate benutzt die Geschosszeit, eine geworfene Handgranate die Weltzeit. `validProjectiles` prüft Alter, Flugstrecke, Richtung, Herkunft, Geschwindigkeit und zulässige Gruppengrössen. [save.js](save.js) bei `restore` übernimmt alte Flüge über `migrateFlights`. Der aktuelle Flugfortschritt bleibt beim Umschalten oder Laden bestehen. Nach dem Laden läuft die Simulation zunächst in Normalzeit. Ein während des Fokus abgefeuerter Schuss verschwindet beim Ende der Zeitlupe nicht.

## Abnahme des Arsenal-Updates

Die Steuerung in [tests/fokus.mjs](tests/fokus.mjs) und [tests/fokusflug.mjs](tests/fokusflug.mjs) benutzt einen Zeitakkumulator. 30, 60, 120 und 144 Hz lieferten dieselben Kontaktzeiten und mechanischen Ereignisse. Bei gleicher Weltzeit ergaben sich 16 MP-Schüsse im Vergleichslauf. Mit Rotationsdruck und gleichzeitigem gegnerischem Schrot wurden sieben Abzüge, sieben Auswürfe und bis zu 16 gleichzeitig fliegende Geschosse gezählt. Im getrennten Kontaktversuch wurden 30 Körner im selben Takt genau einmal ausgewertet.

| Eingabefahrt auf Normal | Direkt | Gegenroute |
| --- | ---: | ---: |
| Hochhaus mit Fokus ab Lift | 72,14 s | 97,00 s |
| Hochhaus, Glas und Fokus | 102,92 s | 110,73 s |
| Hochhaus, Fokus und «Ohne Todesopfer» | 71,31 s | 96,55 s |
| Güterhafen mit Sechserdruck und knapper Reserve | 45,10 s | 115,13 s |
| Güterhafen ohne Todesopfer | 49,02 s | 115,13 s |

Mit `node tests/schatten.mjs --geist` gelang die Westtreppe mit Fokus in 157,6 Sekunden ohne bestätigte Sichtung, Funkalarm, Abschuss, Griff oder Neustart. Im offenen Feuergefecht am Hafen scheitert die Zusatzwertung «Geist» erwartungsgemäss. Beide Kranwege erreichten den Abschluss. Im friedlichen Durchgang gab es auch unter der Kranlast keine Opfer. `node tests/route.mjs direkt --plus` erreichte alle sechs Kontrollpunkte und den Abspann.

Im Hochhaus blieben die beiden Warnschüsse harmlos. Beide Kopierer waren mit leerem Magazin erreichbar. Nach passierbarer Tür galt auf beiden Wegen mindestens 0,9 Weltsekunden Schutz. Bei der ersten Vergleichsfahrt traf eine leicht nach oben gerichtete Rakete die Decke unter der Schildwache. Der hörbare Einschlag veränderte ihren Weg. [tests/sondereinsaetze.mjs](tests/sondereinsaetze.mjs) bei `pruefeLiftwaffen` richtet den Prüfschuss nun waagrecht ins freie Feld und kontrolliert zusätzlich Explosion und Posten vor der Fahrt. Die Kontrolle der Wache bei Ankunft ist unverändert.

Der [Film vom Lift](previews/arsenal/ausweichen.webm) zeigt zwei Verläufe ab demselben Kontrollpunkt. Beim Stehen kostet der erste scharfe Schuss nach 14 Takten drei Rüstungspunkte. Beim Hechtsprung schiesst Martin sieben Takte nach dem Gegner und trifft vier Takte später. Die andere Kugel passiert ihn bei Takt 15 und trifft bei Takt 30 die Liftrückwand. Die Aufsicht zeigt die gemessenen Positionen. Nach dem Schuss wird jeder Takt als ein Bild bei 24 Bildern/s wiedergegeben, also fünffach verlangsamt. Der Film ist stumm.

### Bildzeiten mit Schrot und Gegenfeuer

`python -B tests/papier.py --gpu --zeiten` spielt die Eingaben bis zur Kabine nach, lädt denselben Kontrollpunkt und wechselt auf Rotationsdruck. Die Messung beginnt mit dem ersten scharfen Gegenschuss. Sie erfasst 1,96 aktive Sekunden der regulären Bildschleife. Der Fokus blieb über das ganze Messfenster aktiv. Pro Lauf wurden vier gegnerische Abzüge gezählt.

| Chrome mit Radeon 740M und Direct3D 11 | Bilder | Median | 95. Perzentil | Ladungen / Körner |
| --- | ---: | ---: | ---: | ---: |
| Desktop 1366 × 768, normal | 114 | 16,7 ms | 16,8 ms | 11 / 99 |
| Desktop 1366 × 768, Fokus | 118 | 16,7 ms | 16,8 ms | 5 / 45 |
| Touch 844 × 390, normal | 92 | 16,7 ms | 33,4 ms | 11 / 99 |
| Touch 844 × 390, Fokus | 119 | 16,7 ms | 16,8 ms | 5 / 45 |

Die Zahlen sind Abstände von `requestAnimationFrame` auf einem Windows-Rechner, keine isolierten GPU-Zeiten. Touch und doppelte Pixeldichte wurden in Chrome emuliert. Die kurze Stichprobe belegt keine Beschleunigung durch Fokus und keine Leistung auf einem realen Telefon. Die Triggerzahl sinkt wie vorgesehen mit der Weltzeit.

### Prüfungen ab fehldruck/

```text
node tests/fokus.mjs
node tests/fokusflug.mjs
node tests/schatten.mjs --geist
node tests/sondereinsaetze.mjs tower --glas --fokus
node tests/sondereinsaetze.mjs tower --fokus --friedlich
node tests/sondereinsaetze.mjs tower --lift-waffen --fokus
node tests/sondereinsaetze.mjs port --sechser
node tests/sondereinsaetze.mjs port --friedlich
python -B tests/fokus.py
python -B tests/fokus.py --gpu
python -B tests/ausweichen.py --gpu
python -B tests/papier.py --gpu --zeiten
```

## Frühere Messungen vor der Trennung der Spieluhren

Die folgenden Fahrten und die anschliessende Dateiliste dokumentieren die vorherige Fassung. Für die aktuelle Ausgabe gelten die Werte oben.

Die folgenden Werte stammen aus wiederholbaren Eingabefolgen auf **Normal**. Die Uhr läuft vom Start bis zum abschliessenden Handgriff. Die beiden Fokusreihen laden den im Lauf erzeugten Kontrollpunkt vor Etage 20 neu. Dessen bisherige Spielzeit bleibt erhalten. Die zweite Route nimmt jeweils das andere Treppenpaar und hält das Visier beim Gehen oben.

| Hochhaus | Direkter Weg | Zweiter Weg | Ergebnis |
| --- | ---: | ---: | --- |
| Ohne Fokus | 1:09,70 | 1:36,14 | Beide Aufgänge und beide Dachwege bis zum Mast |
| Mit Fokus | 1:14,27 | 1:39,60 | Je 3 Aktivierungen ab Lift, am Ende je 200 Punkte |
| Mit Fokus und «Ohne Todesopfer» | 1:12,47 | 1:37,80 | Je 2 Aktivierungen, 0 Abschüsse, 0 Punkte übrig |
| Leise über die Westseite | 2:37,2 | — | 0 Abschüsse, Griffe, Entdeckungen, Alarme und Neustarts |

Die Fahrt dauert 3,6 Sekunden. Zwischen Kontrollpunkt und Türöffnung liegen 0,32 Sekunden, bis zum begehbaren Spalt weitere 0,55 Sekunden. Die beiden Warnschüsse gehen in den Rahmen. Für Körpertreffer sind ab dem freien Durchgang mindestens 0,9 Weltsekunden gesperrt. Bei stillstehender Figur vergingen auf Normal 1,317 Sekunden bis zum ersten Schaden. Beide Kopierer waren mit leerem Magazin ohne Schaden erreichbar. Auch der Durchbruch in der Mitte gelang. Die sechs Ausstiegsvarianten liefen mit und ohne Fokus von demselben Stand aus.

Die [Tabelle der fünf Sondereinsätze](README.md#laufzeiten-in-der-simulation) enthält beide Wege pro Karte. Der [Stufenvergleich](tests/STUFEN.md) umfasst 84 erfolgreiche Fahrten ohne Fokus. In der ersten Kampagne blieben die vier Ausgaben und Teds Ersatzweg erreichbar. Zwei separate Fahrten mit der Regel «Ohne Todesopfer» erreichten den Kiosk mit null Abschüssen. Auch die zwölf Routen der [Zweiten Schicht](ZWEITE-SCHICHT.md) liefen mit dieser Regel durch.

## Prüfungen zum Wiederholen

Die Befehle gelten im Ordner `fehldruck/`. Für Browserprüfungen wurden Python, Playwright und Chrome 159.0.8154.108 verwendet. Das Spiel selbst benötigt diese Prüfbibliothek nicht.

~~~powershell
node tests/fokus.mjs
node tests/dienst-wege.mjs
node tests/sondereinsaetze.mjs tower
node tests/sondereinsaetze.mjs tower --fokus
node tests/sondereinsaetze.mjs tower --fokus --friedlich
node tests/schatten.mjs
node tests/stufen.mjs
node tests/zweite-schicht.mjs
python -B tests/altstaende.py
python -B tests/fokus.py
python -B tests/audio.browser.py
python -B tests/zeitlupe.py
python -B -X utf8 tests/einsaetze.py
python -B -X utf8 tests/panels.py
python -B -X utf8 tests/lesepause.py
python -B -X utf8 tests/bedienung7.py
~~~

- **Simulation.** Bei 30, 60 und 120 simulierten Bildern pro Sekunde ergaben 3,0 aktive Sekunden je 1,2 Weltsekunden und 16 MP-Schüsse. Ein vier Millisekunden kurzer Tastendruck ergab einen Schuss. Nachladen, Waffenwechsel, Bewegung, Wurf und Pfeilflug ergaben bei gleicher Weltzeit dieselben Stichproben. Der Test deckt auch die Aufladereihen, Schrot, mehrere Opfer, Sperren, Abbruch, Pause, Tod, Sicherung, Import und getrennte Bestzeiten ab.
- **Migration.** Die Originalrouten älterer Git-Versionen erzeugten 234 Kontrollpunkte der ersten Kampagne aus zehn Versionen, 245 Sondereinsatzstände aus sieben Versionen und 69 Stände der Zweiten Schicht. Alle 548 liessen sich laden und fortsetzen. Bei der ersten Prüfung lag eine Depotwand in einer alten Startposition. Nach dem Versetzen der Wand wurde die betroffene Serie vollständig wiederholt.
- **Browser.** Chrome prüfte die fünf Einsätze samt Neuladen, Bericht und Neustart, alle vier Ausgaben, Teds Ersatzweg, beide Varianten der Zweiten Schicht und sechs Duelle. Der Eingabetest verwendete Tastatur und Maus über Playwright, einen simulierten Standard-Controller sowie vier gleichzeitige emulierte Berührungen. Er prüfte auch einen Tabwechsel, die Optionen und die Quer- und Hochformate 844 × 390 und 390 × 844.
- **Grafik.** 108 Kombinationen aus neun Trefferfolgen, drei Gewaltstufen, zwei Geschwindigkeiten und zwei Grafikprofilen wurden in einer isolierten Three.js-Szene verglichen. Dazu gehören 260 aufeinanderfolgende MP-Treffer, Schrot, Schild, K. o., Arm und Bein. Die Energie und die Simulationswerte blieben je Trefferfolge identisch. Ohne Fokus ergab der tödliche Kopfkontakt auf Voll 23 Tropfen, der Körperkontakt 12 und der Kopfkontakt mit niedriger Grafik 12. Zusätzlich geprüft wurden Etagen, Wandseite, Ablauf und der Wechsel von Voll über Aus zurück auf Voll.
- **Ton.** Die Web-Audio-Prüfung erfasste 668 Puffer und 236 Sprachzeilen in beiden Ausgabeprofilen. Beim Eintritt blieben die Sprachquelle und die mechanischen Kontakte hörbar geschaltet. Der Filter der Umgebung schloss und öffnete beim Abbruch wieder. Die Modellprüfung umfasste unter anderem 290 Abbrüche an den Lademarken.

Auch die 34 einzelnen Node-Prüfprogramme neben den vier Routen- und Sammelprogrammen liefen fehlerfrei. Die WebGL-Prüfung des Kontaktstreifens bestand bei 1366 × 768 und 740 × 360. Die Lesepause wurde am Schloss, am Leuchttisch und beim Nachtrag jeweils mit fliegender Granate und laufendem Nachladen geprüft. Der Test wartet jetzt auf das tatsächliche Ende der Wurfbewegung. Die letzte Kranänderung verhindert, dass eine Wache beim Absetzen in der Last stecken bleibt. Beide Hafenwege und die beiden Hubrichtungen wurden in der Simulation erneut geprüft, die Fahrt mit Spielbericht und Neustart zusätzlich in Chrome.

## Grenzen der Prüfung

Die Fahrten kennen die Wege. Der Richtwert von rund fünf Minuten für einen ersten erfolgreichen Einsatz ist mit ihnen nicht belegt. Das Tramdepot ist mit früher Abkürzung besonders kurz. Ein unbeeinflusster Erstspieltest und die subjektive Beurteilung von Schwierigkeit, Mischung und Sichtbarkeit stehen aus. Die Chrome-Tests liefen lokal mit SwiftShader und für die zusätzlichen [Bildzeitmessungen](GAMEPLAY.md) auch auf der Radeon 740M. Es wurden weder physische Smartphones, Tablets und Gamepads noch Safari, Firefox, Mobil-GPUs, Lautsprecherlatenz oder echte 120-Hz-Geräte geprüft. Die [Anleitung für den Erstspieltest](SPIELTEST.md) trennt diese Messungen von den Wiederholungen in der Simulation.

## Dateien des ursprünglichen Fokus-Updates

Alle Pfade gelten ab `fehldruck/`. Zu Beginn wurde `origin/main` bei `ac20615` geprüft. Ein weiterer Abgleich mit `834ac9c` ergab für den Spielordner denselben Ausgangsstand. Die lokale Arbeitskopie mit ihren vorhandenen Änderungen blieb getrennt.

### Dokumentation

`FOKUS.md` (neu), `KULISSEN.md`, `README.md`, `SPIELTEST.md`, `TON.md`, `WERKSSCHUTZ.md`, `ZWEITE-SCHICHT.md`, `tests/STUFEN.md`

### Geometrie, Bewegung und Fahrzeuge

`extras.js`, `layout.js`, `revier.js`, `space.js`, `welt-schicht.js`, `world-below.js`, `world-extras.js`, `world-maps.js`, `world-night.js`, `world-props.js`, `world-revier.js`, `world-transport.js`

### Missionsablauf und Kampagnen

`assignments.js`, `mission.js`, `nachtfunk.js`, `paper.js`, `pickups.js`, `pruefpult.js` (entfernt), `schicht-orte.js`, `schicht-weg.js` (neu), `spuren.js`, `story.js`, `zweite-schicht.js`

### Speichern und Wertung

`archive.js`, `bilanz.js`, `progress.js`, `save.js`, `sicherung.js`

### Spielaufnahmen

`previews/depot-finale.jpg`, `previews/fokus-lobby.jpg` (neu), `previews/fokus-touch.jpg` (neu), `previews/port-cart.jpg`, `previews/port-finale.jpg`, `previews/tower-circuit0.jpg`, `previews/tower-finale.jpg`, `previews/tunnel-finale.jpg`, `previews/tunnel-steam.jpg`, `previews/vault-finale.jpg`

### Spieluhr, Eingabe und Anzeige

`controls.js`, `fokus.js` (neu), `hud.js`, `index.html`, `leitstand.js`, `main.js`, `style.css`, `wegweiser.js` (neu)

### Tests

`tests/altstaende.py`, `tests/audio-bank.mjs`, `tests/audio.browser.py`, `tests/beute.mjs`, `tests/combat.mjs`, `tests/dienst-wege.mjs` (neu), `tests/duelle.py`, `tests/einsaetze.py`, `tests/entscheidungen.mjs`, `tests/fokus.mjs` (neu), `tests/fokus.py` (neu), `tests/fundorte.mjs`, `tests/kontrollpunkt.mjs`, `tests/kulissen.mjs`, `tests/lesepause.py`, `tests/nachtdienst.mjs`, `tests/panels.py`, `tests/physik.mjs`, `tests/revier.mjs`, `tests/route.mjs`, `tests/schatten.mjs`, `tests/schicht-akte.mjs`, `tests/sondereinsaetze.mjs`, `tests/strahlen.mjs`, `tests/taktik.mjs`, `tests/umgebung.mjs`, `tests/werksschutz.mjs`, `tests/zweite-schicht.mjs`, `tests/zweite-schicht.py`

### Ton und Text

`audio.js`, `audio/einsatzklang.js`, `audio/partitur.js`, `audio/satz.wav`, `audio/stimmen.js`, `dialogue.js`, `funk-schicht.js`, `funk-texte.js`

### Wachverhalten, Waffen und Treffer

`actors.js`, `combat.js`, `dienst-einsatz.js`, `dienst-hilfe.js`, `dienst-taktik.js`, `dienst-technik.js`, `dienst-wege.js` (neu), `dienst.js`, `fx.js`, `strip.js`, `weapons.js`
