# Last Boarding · Aufgabenliste für den Shooter

Stand 18. Dezember 2026 · [PR #3](https://github.com/werislav1996/spasswebsite/pull/3) · [Spielcode `c402c7b`](https://github.com/werislav1996/spasswebsite/commit/c402c7b238c16887c286d35077d70133e0758fb0) · [Boden und Grafikprüfung `aafdf7e`](https://github.com/werislav1996/spasswebsite/commit/aafdf7e1cce52ac174a893e91da83081dda1cb8b) · [Spieltest und Leistung](SPIELTEST.md) · [Bedienung](ENTWICKLUNG.md)

**42 von 44 Aufgaben abgenommen.** Für **B05** fehlt der genaue Vergleich von Handkontakt und Ton an allen Interaktionen. Für **Q04** stehen ein physisches Mobilgerät und ein echter Controller aus. Die [Prüfanleitung](SPIELTEST.md#offene-prüfungen) beschreibt die verbleibenden Schritte.

## Ergänzung nach PR #3

Der [Immersionsmodus mit acht Spielbildern und Prüfprotokoll](IMMERSION.md) ergänzt den damaligen Stand. Die beiden offenen Abnahmen B05 und Q04 bleiben bestehen.

## Reihenfolge

| Priorität | Arbeitsabschnitt | Voraussetzung | Ergebnis |
| --- | --- | --- | --- |
| **P0** | [01 · Check-in](#01-check-in) | Spielstand aus PR #3 | Ein spielbarer Abschnitt mit Vorher-nachher-Vergleich |
| **P1** | [02 · Waffen](#02-waffen) | Vergleich aus 01 | Alle 29 Waffen haben nachvollziehbare Stärken und Grenzen |
| **P1** | [03 · Gegner](#03-gegner) | Wege und Deckungen aus 01 | Gegner reagieren auf Sicht, Geräusche und ihre Gruppe |
| **P1** | [04 · Flughafen](#04-flughafen) | Materialmuster aus 01 | Alle zehn Missionsabschnitte sind visuell geprüft |
| **P2** | [05 · Umgebung](#05-umgebung) | Trefferprüfung aus 02 und Materialien aus 04 | Beschädigungen verändern die Szene nachvollziehbar |
| **P2** | [06 · Bewegung](#06-bewegung) | Deckung aus 01 und Gegnerposen aus 03 | Animation, Kamera und Trefferflächen stimmen überein |
| **P2** | [07 · Inszenierung](#07-inszenierung) | Begegnungen aus 03 | Passagiere, Team und Durchsagen reagieren auf den Missionsverlauf |
| **Laufend** | [08 · Abnahme](#08-abnahme) | Ab dem ersten Vergleich | Spielbarkeit, Leistung und Speicherstände sind je Änderung geprüft |

Die Nachweise unter den Abschnittstiteln beziehen sich auf den oben verlinkten Spielcode und den [Ausgangsstand `6220969`](https://github.com/werislav1996/spasswebsite/commit/622096960ac50ae974e45dcbc06a750421ea7f59). Die Aufgaben behalten ihre ursprünglichen Abnahmekriterien.

**Bereits vorhanden und zu erhalten** · Der [Terminalbericht](TERMINAL.md) zeigt den Blitz am Lauf, die beiden Rolltreppenspuren, das Warten am Gitter, durchlässige Blätter und bewegliche Trefferflächen. Die [Waffenübersicht](WAFFEN.md) dokumentiert Modelle, Werkstatt und Aufsätze. Die damaligen Testergebnisse gelten für den jeweiligen Stand.

## 01 Check-in

[Vergleichsläufe](SPIELTEST.md#evakuierung) · [Deckung](WAFFEN-TEST.md) · [Anmarschwege](GEGNER-TEST.md) · [Schalter 03](FLUGHAFEN-TEST.md)

- [x] **C01 · Ausgangslage festhalten.** Mit TED-AR und DONNERPFOTE dieselbe Strecke vom Schalter 03 über den grünen Taster bis zum Ausgang spielen. Kamera, Qualitätsstufe, Schwierigkeit und Gerät für den Vergleich festhalten. Bilder vom Schalter, vom Topf und von der Rolltreppe sichern.
- [x] **C02 · Zwei Waffen spielerisch unterscheiden.** Im Training und am Check-in mit beiden Waffen aus der Nähe und vom Hallenende auf dasselbe Ziel schiessen. Die Flinte verteilt mehrere Treffer, das Gewehr setzt auf Distanz engere Gruppen. Ein Schuss verbraucht jeweils eine Patrone.
- [x] **C03 · Deckung aus beiden Richtungen prüfen.** Hinter dem Schalter ducken, aufstehen und seitlich hervortreten. Die Platte schützt nur verdeckte Körperteile. Der runde Topfrand stoppt einen Schuss, die Blätter lassen ihn durch. Dieselben Hindernisse gelten auch für die Wachen.
- [x] **C04 · Den Zugang freihalten.** Das Gitter einmal sofort und einmal verspätet öffnen. Dann eine Spur am Fuss der Rolltreppe blockieren. Die Wachen halten Abstand, reagieren auf Martin und laufen nach Freigabe weiter. Beim Laden auf halbem Weg bleiben Position und Spur erhalten.
- [x] **C05 · Erstes Gefecht lesbar machen.** Eine Wache nutzt die Schalter als Deckung, die zweite sucht einen freien Weg. Vom Ausgang aus sind Annäherung und Angriffsrichtung anhand von Bewegung oder Schritten erkennbar. Reisende und Ted erreichen weiterhin den Ausgang.
- [x] **C06 · Einen Schalter fertig gestalten.** Schalter 03, angrenzende Bodenplatten, Scheibe und Pflanzkübel bei hoher und niedriger Grafikqualität vergleichen. Metall, Glas, Holz und Stein bleiben unterscheidbar. Taster, Nummer und Missionshinweis sind aus Spielhöhe lesbar.
- [x] **C07 · Evakuierung abnehmen.** Die Strecke aus C01 mit und ohne optionale Rettungen wiederholen, einmal den Kontrollpunkt laden und einmal den Film überspringen. Prüfen, dass der Weg nach oben freigegeben wird. Bilder, Messwerte und auffällige Stellen neben dem Ausgangsstand dokumentieren.

**Einstieg im Code** · [`mission.js`](mission.js) mit `fire`, `enemies` und `missionTick` · [`field-events.js`](field-events.js) mit `approach` und `enter` · [`contacts.js`](contacts.js)

## 02 Waffen

[Ballistik, Training und Reservemunition](WAFFEN-TEST.md)

- [x] **W01 · Schrot für alle vier Flinten übernehmen.** Nach C02 DONNERPFOTE, KATER 12, MURR-14 und WESTERN 87 abstimmen. Jede Kugel prüft ihre eigene Deckung. Ein teilweise verdecktes Ziel erhält nur den Schaden der freien Treffer. Trefferquote und Serie zählen den Abzug einmal.
- [x] **W02 · Reichweite je Klasse abstimmen.** Im Training feste Ziele für kurze, mittlere und lange Entfernung markieren. Für jede Klasse Trefferbild und Schaden protokollieren. Die Werkstatt zeigt dieselben Werte wie das Spiel.
- [x] **W03 · Präzision beim Zielen abstimmen.** Stehend, laufend und geduckt vergleichen. Ruhiges Zielen im Stand soll sich lohnen. Bei voller Vergrösserung bleiben Bewegung und Waffenklasse spürbar. Die Option für reduzierte Bewegung bleibt nutzbar.
- [x] **W04 · Rückstoss kontrollierbar machen.** Einzelschuss, kurze Serie und Dauerfeuer auf derselben Wand vergleichen. Der Griff verändert die tatsächliche Treffpunktlage. Nach einer Feuerpause kehrt die Waffe verlässlich in die Ausgangslage zurück.
- [x] **W05 · Treffer nach Körperteil unterscheiden.** Kopf, Rumpf, Schulter und Bein liefern jeweils eine passende Reaktion. Auch während der Reaktion bleiben sichtbare Körperteile treffbar. Ein knapper Fehlschuss löst keine Rückmeldung aus.
- [x] **W06 · Begrenzte Reservemunition erproben.** Zuerst einen Kampagnenabschnitt mit Munitionskisten testen. Magazinwechsel, Waffenfund und Kontrollpunkt dürfen keine Munition verdoppeln. Bei leerer Reserve bleibt ein erreichbarer Ausweg. Über die Übernahme anhand des Spieltests entscheiden.

**Einstieg im Code** · [`gear.js`](gear.js) · [`mission.js`](mission.js) · [`feedback.js`](feedback.js) · [`training.js`](training.js) · [`pickups.js`](pickups.js)

## 03 Gegner

[Anmarschwege, Deckung und Posen](GEGNER-TEST.md)

- [x] **K01 · Alle Zugänge prüfen.** Für jede Verstärkung Auslöser, Startort und Weg zum Gefecht festhalten. Besonders Café, Personaltrakt, B7 und Flugzeugbrücke aus beiden Blickrichtungen testen. Niemand erscheint im freien Sichtfeld oder durchquert eine geschlossene Tür.
- [x] **K02 · Deckung aktiv nutzen.** Wachen gehen hinter niedriger Deckung in die Hocke, schauen hervor und wechseln bei Gefahr die Seite. Vor jedem Schuss prüfen, ob der Lauf frei ist.
- [x] **K03 · Flanken koordinieren.** Wenn zwei Wege frei sind, hält eine Wache die Position und eine zweite wechselt die Seite. Bei gesperrtem Nebenweg kann die Gruppe neu planen, ohne an derselben Ecke festzuhängen.
- [x] **K04 · Gegner sichtbar nachladen lassen.** Magazinstand, Handbewegung und Feuerpause stimmen überein. Wer gerade nachlädt, kann nicht schiessen. Ein geladener Kontrollpunkt erhält die laufende Aktion.
- [x] **K05 · Letzte bekannte Position und Einschläge nutzen.** Hinter einer Wand die Richtung wechseln. Die Wache durchsucht zunächst die letzte bekannte Position. Ein naher Einschlag löst eine Reaktion aus, ohne Martins genaue Position zu verraten.
- [x] **K06 · Rollen und Schwierigkeit abstimmen.** Sicherheitspersonal hält Zugänge, Elite nutzt freie Seitenwege, schwere Gegner rücken langsamer nach. Dieselbe Begegnung auf allen drei Stufen prüfen. Sichtschutz und verschlossene Türen gelten auf jeder Stufe.

**Einstieg im Code** · [`airport-ai.js`](airport-ai.js) · [`action.js`](action.js) · [`navigation.js`](navigation.js) · [`cast.js`](cast.js)

## 04 Flughafen

[Zehn Abschnitte und vier Gegenansichten](FLUGHAFEN-TEST.md) · [Fugen in Bewegung](FLUGHAFEN-TEST.md#fugen-in-bewegung) · [Gegenlicht](FLUGHAFEN-TEST.md#gegenlicht-beim-ausgang)

- [x] **F01 · Alle zehn Abschnitte begehen.** Pro Abschnitt eine Übersicht und eine Nahaufnahme erstellen. Einfarbige Flächen, auffällige Wiederholungen und fehlende Details nach ihrer Sichtbarkeit aus der Spielerperspektive sortieren.
- [x] **F02 · Böden, Wände und Decken überarbeiten.** Die Muster aus C06 auf passende Bereiche übertragen. Fugen, Gebrauchsspuren und Kanten folgen der Geometrie. Beim Gehen flimmern die Muster in der Ferne nicht.
- [x] **F03 · Glas, Reflexionen und Licht abstimmen.** Glasflächen, polierte Böden, Schatten und Notbeleuchtung vor und nach dem Alarm prüfen. Gegner und Wegweiser bleiben bei Gegenlicht sowie auf niedriger Qualität erkennbar.
- [x] **F04 · Lounge, Duty-free und Café unterscheiden.** Regale, Waren, Menüs, Sitzplätze und Tresen aus Spielhöhe ausarbeiten. Jeder Bereich ist auf einem Bild ohne eingeblendeten Ortsnamen erkennbar. Laufwege bleiben frei.
- [x] **F05 · Frachthalle und Vorfeld beleben.** Unterschiedliche Koffer auf den laufenden Bändern zeigen und Fahrzeuge sowie Flugbewegungen im Hintergrund ergänzen. Der beschriftete Missionskoffer und die sichere Fahrspur bleiben eindeutig.
- [x] **F06 · Brücke und Kabine fertigstellen.** Verkleidungen, Sitze, Gepäckfächer und Leuchten räumlich ausarbeiten. Reihe drei, Rufknopf, Servierwagen und Cockpitzugang aus beiden Richtungen prüfen.

**Einstieg im Code** · [`surfaces.js`](surfaces.js) · [`light.js`](light.js) · [`rooms.js`](rooms.js) · [`airside.js`](airside.js) · [`details.js`](details.js)

## 05 Umgebung

[Schäden und Kontrollpunkte](SPIELTEST.md#gegenstände-und-deckung)

- [x] **U01 · Treffer je Material darstellen.** Metall erzeugt Funken, Holz Splitter und Putz eine passende Spur. Effekte enden an der getroffenen Fläche und bleiben an einem bewegten Objekt haften.
- [x] **U02 · Glas und Anzeigen beschädigen.** Vorhandene Trefferbilder um definierte Schadenszustände erweitern. Bei einer freigeschossenen Öffnung stimmen Sicht und Schussweg überein. Ein beschädigter Bildschirm kann kein Missionsziel blockieren.
- [x] **U03 · Pflanzen, Stühle und Gepäck beweglich machen.** Einen Topf und einen Stuhl kippen sowie einen Koffer aufspringen lassen. Trefferflächen folgen dem neuen Zustand. Lose Teile versperren weder Fluchtwege noch Türen.
- [x] **U04 · Lampen und Rücksetzen prüfen.** Eine beschädigte Leuchte verliert ihren Lichtschein. Nach Kontrollpunkt, Kapitelneustart und Rückkehr ins Terminal passen Licht, Schäden und Kollisionsflächen wieder zum jeweiligen Spielstand.

**Einstieg im Code** · [`scenery94.js`](scenery94.js) · [`effects96.js`](effects96.js) · [`setpieces.js`](setpieces.js) · [`contacts.js`](contacts.js)

## 06 Bewegung

[Eingaben und Hände](SPIELTEST.md#bewegung) · [Wechsel](WAFFEN-TEST.md) · [Gegnerposen](GEGNER-TEST.md)

- [x] **B01 · Übergänge glätten.** Sprint abbrechen, anlegen, schiessen und sofort wechseln. Auf Maus, Touch und Controller gehen keine zulässigen Eingaben verloren. Hände und Waffe springen nicht zwischen Posen.
- [x] **B02 · Seitliches Lehnen erproben.** An beiden Seiten eines Schalters testen. Kamera, Körper und Lauf bleiben auf derselben Seite der Wand. Beim Loslassen oder Pausieren endet die Aktion zuverlässig.
- [x] **B03 · Niedrige Hindernisse überwinden.** Geeignete Hindernisse und freie Landeflächen kennzeichnen. Bei blockierter Landung bleibt Martin davor stehen. Geschlossene Missionsbereiche bleiben gesperrt.
- [x] **B04 · Gegnerbewegungen verbessern.** Anlaufen, Abbremsen, Treppensteigen, Treffer und Stürze aus mehreren Blickwinkeln aufnehmen. Die Füsse bleiben auf dem Boden, gefallene Figuren ragen weder durch Wände noch durch Stufen.
- [ ] **B05 · Hände an Objekten ausrichten.** Taster, Tür, Frachtliste und Koffer im Stehen und in der Hocke benutzen. Handkontakt, Ton und Zustandswechsel treffen im selben Moment ein. Abbrechen löst keine doppelte Aktion aus.

**Einstieg im Code** · [`mobility.js`](mobility.js) · [`view.js`](view.js) · [`cast.js`](cast.js) · [`mission.js`](mission.js)

## 07 Inszenierung

[Reisende](FLUGHAFEN-TEST.md) · [Missionshinweise](SPIELTEST.md#missionshinweise)

- [x] **I01 · Reisende aus der Gefahrenzone führen.** Bei Gefahr aus verschiedenen Richtungen weichen Passagiere auf freie Wege aus. Flughafenpersonal weist den Weg. Mia, Leo und die Katze bleiben erreichbar.
- [x] **I02 · Durchsagen an Ereignisse binden.** Alarm, Evakuierung, Freigabe und letzter Aufruf haben eigene Auslöser. Nach dem Überspringen eines Films oder dem Laden eines Spielstands läuft keine veraltete Durchsage weiter.
- [x] **I03 · Teds Hinweise situationsabhängig machen.** Ted warnt rechtzeitig vor einer freien Flanke oder zeigt den nächsten sicheren Weg. Wiederholungen sind begrenzt. Untertitel vermitteln die Information auch ohne Ton.
- [x] **I04 · Dianas Spur durch die Kampagne führen.** Vor dem Finale mindestens zwei nachvollziehbare Hinweise auf ihren Weg zum Flugzeug platzieren. Beide Routen über Lounge und Café führen verständlich zur nächsten Begegnung.
- [x] **I05 · Kampfpausen einplanen.** Nach der Evakuierung und vor dem Einstieg Zeit für Orientierung, Dialog und Ausrüstung lassen. Im Zeitrennen und beim Überspringen entstehen keine erzwungenen Wartezeiten.

**Einstieg im Code** · [`ted-ai.js`](ted-ai.js) · [`crew-radio.js`](crew-radio.js) · [`sequence.js`](sequence.js) · [`production.js`](production.js)

## 08 Abnahme

[Testprotokoll](SPIELTEST.md#prüfungen) · [Messwerte](SPIELTEST.md#leistung)

- [x] **Q01 · Leistung ab C01 messen.** Gerät, Browser, Auflösung und Qualitätsstufe festhalten. Jeweils dieselben 30 Sekunden am Check-in mit und ohne Gefecht messen. Mittlere Bildrate und das 95. Perzentil der Bilddauer in Millisekunden vergleichen. Auffällige Ruckler mit Ort und Auslöser erfassen.
- [x] **Q02 · Automatische Tests ergänzen.** Für geänderte Treffer, Wege und Speicherzustände jeweils einen reproduzierbaren Grenzfall ergänzen. Die drei Prüfungen unten ausführen und Ergebnisse mit Commit dokumentieren.
- [x] **Q03 · Kampagne und Speicherstände prüfen.** Café und Lounge, Rettungen, übersprungene Filme, Kontrollpunkt, Kapitelwahl und Zeitrennen testen. Einen älteren Spielstand laden und Ausrüstung, Fortschritt sowie Freischaltungen vergleichen.
- [ ] **Q04 · Eingaben und Geräte prüfen.** Maus und Tastatur, Controller sowie Touch auf einem echten Mobilgerät testen. Schmale und breite Ansicht, Pause, reduzierte Bewegung, Spielen ohne Ton und niedrige Grafikqualität berücksichtigen. Emulation separat kennzeichnen.
- [x] **Q05 · Abschluss dokumentieren.** Bilder und Messwerte mit C01 vergleichen. Offene Fehler mit Ort, Auslöser und Auswirkung festhalten. Betroffene Spielanleitungen aktualisieren und den Diff auf Änderungen ausserhalb von Last Boarding prüfen.

### Prüfungen ab Projektwurzel

| Befehl | Prüfumfang |
| --- | --- |
| `node --test tests/last-boarding*.test.cjs` | Spiellogik, Treffer, KI, Ausrüstung und Spielstände |
| `python -X utf8 tests/last-boarding-arsenal.py` | Werkstatt, Training, Feldeinsatz, Schüsse im Terminal und emulierte Touch-Eingaben |
| `python -X utf8 tests/last-boarding-browser.py` | Kampagnenwege, Kontrollpunkte, Filmablauf und Ton |

Die Browserprüfungen verwenden Python und Playwright. Ohne Zusatz startet Chrome. Der [geprüfte Ablauf mit Firefox](SPIELTEST.md#prüfungen) verwendet `--firefox`. Weitere Kriterien stehen in der [Qualitätscheckliste](../QUALITY_CHECKLIST.md).
