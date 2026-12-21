# FEHLDRUCK · Wachdienst vor dem Frühdruck

[Spiel öffnen](index.html) · [Blicksteuerung](MAUS.md) · [96 Vergleichsbilder](previews/wachdienst/index.html) · [Bildzeiten](tests/BILDZEITEN.md) · [Messungen der 26 Wege](tests/Sichtwege.csv)

Stand 21. Dezember 2026. Die Vergleichsversion ist `19b7547` nach PR 12. Alle Angaben beziehen sich auf den lokalen Spielstand im Arbeitsbranch. Für die Bilder diente ein getrennter Referenzbaum mit identischem Inhalt unter `fehldruck/`. Die historischen Messungen in [GAMEPLAY.md](GAMEPLAY.md) beschreiben den früheren Stand.

## Was beim Spielen auffällt

Wer am oberen Steg stehen bleibt, kann beobachten, wie die Wache von der Fahne am Nachtdesk zur Bürotür geht. Über den Gang erreicht man den Funker in der Küche, bevor er zu Hilfe rufen kann. Der Kontrollpunkt an der Schwelle übernimmt auch einen bereits aufgegebenen Posten. Ein Schuss lockt nur die Wachen an, die ihn hören oder einen Hinweis erhalten. Bei Sichtverlust können sie an der letzten bekannten Stelle ankommen, während Martin schon den Rückweg genommen hat.

**Die Maus** übernimmt Bewegungen im normalen Desktopspiel erst nach der Freigabe auf der Spielfläche. Ein senkrechter Einzelwert von −700 und die Folge −350/−350 änderten die gespeicherte Blickhöhe bisher um +84,225°. Jetzt bleibt sie bei 0°. Gleichzeitig ankommende +12 nach rechts ergeben weiter +1,444°. Der Einzelwert −5 ergibt weiter +0,602°. Der [Befund mit Messreihen und Grenzen](MAUS.md) trennt die synthetischen Eingaben von der Freigabe in Chrome und der Kamerabewegung. Die Ursache auf einer physischen Maus bleibt offen.

## Zwölf Orte, zwölf Dienstpläne

Der Ortsname öffnet die Aufnahmen. In der Galerie lassen sich Desktop und Touch quer wechseln. Die Spalte **Sicht** gibt die Zahl ungeklärter Auftritte, Ausfälle oder Wegsprünge auf den gemessenen Fahrten an. Ein verlassener Posten bleibt frei. Alle hier genannten Kräfte befinden sich schon am Ort. Die Zahl in Klammern entspricht der Besetzung eines neuen Spiels. Bei **Alt** wurde der ursprüngliche Dienstplan aus der Historie eingelesen und die Simulation fortgesetzt.

| Ort | Räumliche Änderung | Ein Wachweg | Woher Hilfe kommt | Zweiter Spielweg | Geladene Stände | Sicht |
| --- | --- | --- | --- | --- | --- | --- |
| [01 Druckhaus](previews/wachdienst/index.html#druck) (25) | Fahrerliste, Schlüsselfach und Bogen führen von der Loge zum belegten Nachtdesk und zum Falzwerk. | Rollenannahme, Werkzeugtafel, Treppenfuss und zurück | Funker aus der Teeküche, Korrektor durch das Tor der Maschinenwarte | Küche und Tür 09, Ted, Wartungsgang und Presse | 1–6, vier Ausgaben, Neue Ausgabe+, Alt | 0 · A und B unten |
| [02 Hochhaus](previews/wachdienst/index.html#tower) (25) | Ausweisloge, Rückgabewagen, gesperrte Treppenläufe und unterbrochene Sitzung | Vom Archiv zum Wagen, Pause mit abgewandtem Blick, zurück | Empfangstrupp auf 20, Reserve aus der Regie zum Ostaufgang | Beide Treppenseiten, Westglas oder Personalgang, beide Dachaufgänge | 18–21, vor der Tür und zwischen Warnschüssen, Tod und Alt | 0 |
| [03 Tramdepot](previews/wachdienst/index.html#depot) (27) | Grubenlicht, Werkbank, Gleisbild und Fahrplan am Stellpult | Von der Hallenseite zum abgestellten Wagen und über die sichere Seite zurück | Wagenrunde und Stellwerk, keine Nachbesetzung | Später über die Gelenkplatte oder Ausfahrsignal bei verpasster Neun | Einstieg, Fahrt und Signalweg, Alt | 0 |
| [04 Güterhafen](previews/wachdienst/index.html#port) (25) | Die Plombe im Büro passt zur Ladefläche, zum Kran und den Festmachern am Kai. | Südliche Kaikante bis zum Poller, Blick auf die Leinen | Kaistreife und vorhandene Deckposten | Je eine Rampe am Kran, bewegtes Deck und Beiboot | Kran- und Deckweg, Alt | 0 |
| [05 Posttunnel](previews/wachdienst/index.html#tunnel) (24) | Sortierfächer, Rollbehälter und der beleuchtete Rand der Galerie gliedern die Strecke. | R 17 am östlichen Gleisrand begleiten, Blick auf den Wagen | Gleisrand und Kontrollgang der Druckkammer | Wagen unterwegs abfangen oder über die Galerie zum Endhalt | Transport, Galerie und Ziel, Alt | 0 |
| [06 Banktresor](previews/wachdienst/index.html#vault) (24) | Kontenablage, Aufrufnummern und Dokumentenkamera. Die Tafel zeigt das Buch erst nach dem Auflegen. | An der Schleuse die Wagenseite wechseln und zurück zum Archiv | Buchschutz und Saalwache vor der Beratung | Seitentor vor dem Schliessen oder später zum Tresor und am Schalter warten | Archiv, Transport und Saal, Alt | 0 |
| [07 Zürich HB](previews/wachdienst/index.html#bahnhof) (12) | Abholscheine, Waage, Uhr und Perronschilder erklären die Gepäckausgabe. | Durch den Gepäckgang unter der Galerie bis Gleis 2, dort umkehren | Halle und Perron, kein Einsetzen beim Eintreffen des Zugs | Dienstweg mit Emil oder Rolltreppe und Galerie | Frühfang und Ausgabe, Alt | 0 |
| [08 Seehotel](previews/wachdienst/index.html#hotel) (13) | Schlüsselwand, Wäschewagen und die rote Leitung im verschobenen Mobiliar von 107 | Gästeweg und Wäschegang kreuzen sich vor dem Schrank. | Balkonwache muss die eigene Scheibe durchbrechen. | Osttreppe, Rundweg oder Laras Zugang zum Westbalkon | Glaslift und beide Antennenwege, Alt | 0 |
| [09 Rechenzentrum](previews/wachdienst/index.html#server) (12) | Das frühere Seewasserwerk bleibt an Tanks, Leitungen und der feuchten Südseite ablesbar. | Nordtankanzeige, Kontrollgang, undichte Leitung, zurück | Wachposten am Laufwerk 04 und am Schott | Nordtanks oder Südleitung, zwei Wege am Schott und Lastenlift | Vor und nach der Bandentnahme, Alt | 0 |
| [10 Güterzug 40](previews/wachdienst/index.html#zug) (9) | Sortiernetze, festgezurrte Ladung, Übergänge und Frachtfunk unterscheiden die Wagen. | Vom Sortiernetz zur Kupplung, gegenüber prüft der Begleiter die Ladung. | Nur erreichbare Wagen, kein Nachrücken über die Lücke | Innenweg oder Dach vor dem Tunnel | Postwagen, Übergang und Zugleitung, Alt | 0 |
| [11 Industriehafen](previews/wachdienst/index.html#sturm) (12) | Gangway, Rettungsringe, Mannschaftsraum und Kartentisch führen ins Steuerhaus. | Durchs Schott zum Deckaufgang und zurück zum Steuerstand | Kaiposten und Deckwache, Übertritt nur bei anliegendem Steg | Notgriff am Vernichter oder Rücklauf im Steuerhaus | Kai, Deck und beide Ausgänge, Alt | 0 |
| [12 Villa](previews/wachdienst/index.html#villa) (14) | Erstausgaben und Flügel führen zur Bibliothek, der Papierweg zur Privatpresse. | Gartenloge bis Lieferzufahrt, separater Posten am Personaleingang | Verfügbare Wachen aus West- und Ostflügel der Bibliothek | Bücherwand oder Setzerzugang, ersten Bogen nehmen oder Auflage abwarten | Vor und nach dem Druckstart, Schlusswahl, Alt | 0 |

Die [Raumbeschreibung zu 01–06](KULISSEN.md), die [Zweite Schicht](ZWEITE-SCHICHT.md) und der [Werksschutz](WERKSSCHUTZ.md) enthalten die Aufteilung nach Teilräumen, Dienstzeiten und Einschränkungen. Die beiden Wege einer Karte können unterschiedliche Abschnitte auslassen. Die Tabelle nennt die zugehörigen Fahrten. Gespeichert und geladen wurde jeweils an den vom Spiel ausgelösten Kontrollpunkten.

## Die zwei Fehler im Druckhaus

**A · Redaktion.** Bei 25,7917 s und (64,41 / 5 / 17,80) schaltete der Referenzlauf mit der Abschnittsnummer fünf Posten auf einmal ein. Drei standen bereits in Martins Blickfeld. Der Test verfolgt getrennt die Anwesenheit, das Figurenmodell und drei freie Strahlen pro Person. Im neuen direkten Lauf erfolgt der Wechsel bei 25,2500 s an (64,40 / 5 / 17,80). Die Modelle von 9, 10 und 13 sind vorher und nachher vorhanden. Der präzise Testspieler hatte die drei bereits getroffen. Deshalb hält eine zweite Probe alle drei **lebend** im Blick. Der Nachtdesk liegt dort 11,61 m, die Teeküche 15,84 m und die Bildredaktion 29,61 m entfernt. Sie bleiben über die Schwelle sichtbar. Im laufenden Spiel hängen die Entfernungen von der Runde ab.

**B · Versand.** Bei 58,6583 s und (50,94 / 0 / 35,40) schaltete das Einrasten der Platte früher die Posten 21 und 23 hinter der Kamera frei. Die Linie zu Kopf und Brust war vorher frei. Beim neuen direkten Lauf an derselben Stelle um 57,7417 s bleiben beide Modelle erhalten. Die zusätzliche Probe zeigt sie lebend aus der Gegenrichtung bei 27,08 m und 12,23 m. Ein Blick zurück zur Platte und sofort wieder zu den Wachen ändert die Besetzung nicht. Der Korrektor hat vor dem Einrasten keine freie Sicht aus der geschlossenen Maschinenwarte. Von (54,24 / 5 / 34,26) geht er nach der Öffnung über die Galerie. In der Probe überquert er die Torlinie nach 1,125 s Weltzeit. Dieser Wert misst den Durchtritt. Der erste Treffer hängt vom weiteren Weg ab.

**Weitere Grenzen.** An den früheren Abständen 46 und 82 m blieb das Modell der Streife aktiv. Über jede Grenze legte sie während der 49 Schritte 0,474 m zurück. In der Liftprobe bewegt sich das bereits auf 20 wartende Personal während der 3,6 s Fahrt. Die Schützen brauchen eine freie Linie und eine einsatzfähige Waffe. Stationär traf der erste Schuss mit Schaden 1,317 s nach der passierbaren Öffnung. Die Untergrenze im Test bleibt 0,9 s. Links und rechts sind die Kopierer mit leerem Magazin auch ohne Fokus erreichbar.

## Einstieg in den Code

- [maus.js](maus.js) bei `function achse`, `function packet` und `pointerlockchange` prüft jede Achse in Geräteeinheiten und führt die Sperre pro Spielsitzung. [controls.js](controls.js) bei `timeline`, `sample` und `flush` verwaltet weiter die gemeinsame Zeitachse. [main.js](main.js) bei `controls.applied` und `camera.rotation.set` trennt die gespeicherte Blickhöhe von der Bildbewegung.
- [dienstplan.js](dienstplan.js) bei `schutzplan`, `auftrag` und `postenDienst` ordnet Ausgangsposten, Tätigkeit, Blicke, Runden und Wartezeiten zu. [dienst.js](dienst.js) bei `deployed`, [combat.js](combat.js) bei `active`, `order` und `ai` sowie [actors.js](actors.js) bei `rigs[e.id]` trennen die Anwesenheit von Einsatz und Darstellung. Übung und Duell behalten ihre eigenen Regeln.
- [mission.js](mission.js) bei `f.swap=true`, [assignments.js](assignments.js) bei `einsatzbereit` und [dienst-wege.js](dienst-wege.js) bei `deployReserve`, `prepareVilla` und `villaReserve` verwenden vorhandene Posten. Der Kontrollpunkt löst keinen Austausch der Besetzung aus.
- [save.js](save.js) bei `function enemy` und `s.schutzplan` prüft die laufende ID, den ursprünglichen Platz und den Namen. Die alte Belegung bleibt in alten Partien erhalten. [schicht-bestand.js](schicht-bestand.js) bei `ausweichen` sucht bei neuem Mobiliar höchstens 2,4 m weit. Schritte zu 10 cm prüfen Etage, Sperren und andere Personen.
- [arbeitsplatz.js](arbeitsplatz.js) bei `unterbau`, [world-arbeitsplatz.js](world-arbeitsplatz.js) bei `tisch`, [world-nachtdesk.js](world-nachtdesk.js) bei `nachtdesk`, [world-verlag.js](world-verlag.js) bei `turmRundgang` und [world-betrieb.js](world-betrieb.js) bei `betrieb` verbinden die Einrichtung mit der jeweiligen Nutzung. [schicht-ausbau.js](schicht-ausbau.js) bei `ausbau` und [schicht-bild.js](schicht-bild.js) bei `ortsbild` ergänzen die letzten sechs Karten.

## Ausgeführte Prüfungen

**Referenz.** Vor den Änderungen bestanden die vier Druckhauswege, die Einsätze und ihre Sonderwege, die Zweite Schicht, der Vergleich aller Stufen sowie die vorhandenen Prüfungen für Gameplay, Dienst, Einrichtung, Kulissen, Fokus, Geist, Steuerung und Browserfahrten. Die zusätzlich angesetzten Fehlerproben reproduzierten am alten Spiel die Deckensprünge sowie die Modellwechsel in A und B. [referenz.py](tests/referenz.py) liest dafür die alte Spiellogik direkt aus Git in einen temporären Ordner. Der Test ist erfolgreich, wenn er die fünf alten Fehler erkennt.

**Anwesenheit und Bewegung.** Die vier Kampagnenfahrten und die je zwei Wege an den übrigen elf Orten umfassten 239 985 Simulationsschritte, 61 566 Aktualisierungen der Figurenmodelle und 40 812 Einzelproben von Wachen in kritischen Zeitfenstern. Es gab **0 ungeklärte Vorgänge**. [anwesenheit.mjs](tests/anwesenheit.mjs) vergleicht im selben Lauf jeden Schritt mit dem vorangegangenen Ort, der Weltzeit, dem Rückstoss, der Bewegungsrichtung des Fahrzeugs und den passierbaren Zwischenpunkten. Der Test prüft das Modell in den kritischen Fenstern in jedem Schritt, auf dem restlichen Weg jeden vierten Schritt. Diese Modellprüfungen verwenden Three.js ohne WebGL-Ausgabe. Die gerenderten Bilder und Browserfahrten sind eigene Nachweise.

[schwellen.mjs](tests/schwellen.mjs) verzweigt bei 75 Abschnittswechseln auf Kopien des Spielzustands. Alle 75 liessen sich laden. Bei 58 begehbaren Annäherungen erreichte der Test die Schwelle rückwärts. Sieben weitere Anfahrten erforderten anschliessend den Griff zum Hoftor oder zur Platte. Bei den übrigen zehn gab es im gemessenen Zeitfenster keine entsprechende Gehstrecke, etwa in der Kabine. Abwenden, Rückweg, volle Drehung, Visier und ein zweiter Zweig mit Lärmmeldung, Schuss und Fokus ergaben 475 806 Strahlen zu Kopf, Brust und Beinen. Davon waren 8241 frei im Bild, 25 243 frei ausserhalb. Kameraformat, Rauch und Sichtdeckung werden getrennt ausgewertet. In keiner der kurzen Abzweigungen starb Martin. Die Zahl der freien Linien kann null sein, etwa nach einem geräumten Abschnitt. Die A/B-Proben mit lebenden Figuren laufen deshalb zusätzlich.

**Runden und Wege.** 222 Posten im neuen Spiel, 28 vollständige Runden mit Rückkehr. Die Ruheprobe bewegt die Streifen gemeinsam mit der echten Wegsuche. Zeitgesteuerter Verkehr und Kampf laufen in den separaten Eingabefahrten. Alle 22 Wege der Einsätze und der Zweiten Schicht bestanden mit eingeschränkter Sicht und zusätzlich ohne Todesopfer. Im Hochhaus bestand der Geistweg ohne Schüsse, Tote, Entdeckungen und Alarm. Die 84 Fahrten mit drei Stufen und zwei Zielprofilen stehen in [STUFEN.md](tests/STUFEN.md). Die tiefsten verbliebenen Lebenspunkte betrugen 17 im schweren Einsatz. Die fünf Sondereinsätze dauerten im Sichtprofil je nach Weg 26,25 bis 112,61 s. Die Testfahrer kennen die Wege. Die Dauer eines ersten Durchgangs mit einer Person ist offen.

**Aufbewahrung und Wiederaufnahme.** Sämtliche angeforderten Revisionen waren vorhanden. 650 alte Sicherungen wurden geladen und fortgesetzt, davon 258 aus dem Druckhaus, 280 aus den Sondereinsätzen und 112 aus der Zweiten Schicht. Aus der direkten Vergleichsversion waren es 24, 35 und 43. Die beiden jüngsten Fassungen der fünf Einsätze lieferten durch Abkürzungen jeweils 19 verschiedene Abschnitte, ältere Fassungen alle 20. Für die Zweite Schicht wurden die 112 Stände nach der Korrektur am Bad nochmals geladen. Der Test vergleicht Rollen, Positionen, Lebenszustand, Ausrüstung, Ereignisse und Entscheidungen. Die Umstellung erfolgt am eingelesenen Objekt. Der Originaleintrag bleibt beim Lesen erhalten. Die neue Sicherung muss vor dem Schreiben wieder einlesbar sein. Weitere Prüfungen decken 25 durch neue Einrichtung belegte Orte, 90 Teilwege mit Rückwegen sowie defekte Posten- und Wegdaten ab.

**Browser.** Chrome 159 unter Windows mit Direct3D 11 für die Galerie, die Maus- und Gerätewechsel, die vier Ausgaben, die Zusatzfahrt im Hochhaus durchs Westglas, die späte Neun, den Audiotest und die ergänzenden Fahrten der Zweiten Schicht. Die Standardfahrten von `einsaetze.py` und `zweite-schicht.py` nutzten SwiftShader. Die Spiegelprobe lief ebenfalls mit Software-Rendering. Die zweite Kampagne erreichte in der letzten vollständigen Browserfahrt sechs Wiederaufnahmen, sechs Übergänge, eine Wertung und den Abspann. Auf Desktop und emulierten Geräten wurden unter anderem die Formate 1366 × 768, 1920 × 1080, 844 × 390, 740 × 360, 390 × 844 und 1024 × 768 verwendet. Der Wechsel Touch → gesperrte Maus → Touch im selben Fenster mit aktivierter Sensorfreigabe erzeugte weder einen Schuss noch einen nachgeholten Blickimpuls. Die Fokusprobe umfasste 108 Effektsituationen.

**Zwischenfehler und Wiederholungen.** Der erste Sichtlauf im Kundensaal endete bei 56,84 s. Der Fahrer suchte nur die durch die Schalterwand verdeckte Brust. [blickfahrt.mjs](tests/blickfahrt.mjs) prüft jetzt auch den zweiten tatsächlich sichtbaren Zielpunkt. Sichtfeld, Rauch, Reaktionszeit und Drehgeschwindigkeit gelten weiterhin. In zwei ungenauen Stufenfahrten wich der Fahrer allen Treffern aus. Für die geforderte Schadensprobe lässt der Fahrer im Einsatz bei bisher unversehrtem Schutz den ersten angekündigten Stempel zu. Der Test verlangt weiter Bossfeuer, Stempel und Schaden. Für die zehn Lichtkreise wurden drei Standorte neben neue Möbel gelegt, der Abstand bleibt 12 m. Bei hoher Last kam das Resize-Ereignis in Chrome teils erst nach Ablauf der bisherigen 200 ms. Die Prüfung wartet auf das Ereignis im Zielformat. Alle 24 wiederholten Wechsel und die ganze Fahrt bestanden. Nach den Korrekturen blieb in den aufgeführten Prüfungen kein fehlgeschlagener Lauf offen.

**Grenzen.** Die [Bildzeiten](tests/BILDZEITEN.md) sind kurze Stichproben, die 96 Bilder zeigen ausgewählte Ansichten. Die körperliche Maushandhabung, reale Sensoren, ein physischer Controller, die Leistung auf einem Telefon und ein vollständiges menschliches Erstspiel konnten hier nicht geprüft werden. Der Ton wurde im Browser technisch gemessen. Die Verständlichkeit aller Hinweise bei unterschiedlichen Lautsprechern ist offen. Die Routen erfassen keine vollständige Kombination aller denkbaren Kamerawinkel, Glaszustände und Entscheidungen. Für alte Stände gilt die frühere Personalstärke. Die Gesamtprüfung der Historie und die GPU-Kampagnenfahrten erfolgten vor der letzten Verlängerung der Deckrunde. Danach wurden beide Sturmwege mit Bewegungsprüfung, Sichtprofil und friedlich sowie die gesamte zweite Kampagne im Browser erneut geprüft.

### Wiederholen im Ordner fehldruck

```powershell
python -B tests/referenz.py
python -B tests/maus.py
node tests/postenwechsel.mjs
node tests/wachrunde.mjs
node tests/arbeitsplatz.mjs
node tests/schicht-raeume.mjs
$env:POSTENPROBE='1'
$env:SCHWELLEN='1'
foreach ($weg in 'direkt','leise','erkunden','einsatz') { node tests/route.mjs $weg }
node tests/sondereinsaetze.mjs
node tests/zweite-schicht.mjs
Remove-Item Env:POSTENPROBE, Env:SCHWELLEN
foreach ($probe in 'gameplay','dienst-wege','dienst-trupp','einrichtung','kulissen','fokus','schatten','taktik','save','werksschutz','schicht-akte','schicht-ereignisse') { node "tests/$probe.mjs" }
node tests/sondereinsaetze.mjs --sicht
node tests/sondereinsaetze.mjs --friedlich
node tests/sondereinsaetze.mjs tower --glas --fokus
node tests/sondereinsaetze.mjs tower --fokus --friedlich
node tests/sondereinsaetze.mjs depot --spaet
node tests/sondereinsaetze.mjs depot --verpasst
node tests/sondereinsaetze.mjs vault --durchbruch
node tests/zweite-schicht.mjs --sicht
node tests/zweite-schicht.mjs --friedlich
node tests/stufen.mjs
python -B tests/altstaende.py
python -B tests/steuerung.py
python -B tests/bedienung7.py --gpu
python -B tests/browser.py --gpu
python -B tests/fokus.py
python -B tests/einsaetze.py
python -B tests/einsaetze.py --gpu --glas --spaet
python -B tests/zweite-schicht.py
python -B tests/zweite-schicht.py --gpu --touch --offen
python -B tests/ausgaben.py --gpu
python -B tests/audio.browser.py --gpu
```

`POSTENDATEI` kann während der Fahrt auf eine eigene lokale Datei zeigen. Der Beobachter hängt pro kritischem Schritt eine JSON-Zeile mit Ort, Ziel, Zustand, Kontakt und Sichtmasken an. `SEITE` setzt das Projektionsverhältnis. Die Browserbefehle für Vorher und Nachher stehen in [MAUS.md](MAUS.md) und [BILDZEITEN.md](tests/BILDZEITEN.md).

## Direkt im Spiel vergleichen

1. **Maus.** In «Üben» auf die obere Zielkante schauen. Die Maus zügig um eine halbe Drehung führen, absetzen und kurz stillhalten. Danach bewusst rasch hochziehen. Mit rechtem Visier, nach Esc und im Hochhaus mit Z wiederholen.
2. **Steg.** Im Druckhaus vor dem Durchgang zur Redaktion anhalten. Durch die Öffnung zum Nachtdesk schauen, ohne die Schwelle zu überschreiten. Der Posten geht zwischen Kopierer und Fahne. Seinen Platz beobachten, eine Flasche auf die Gangseite werfen oder einen Schuss abgeben und kurz wegschauen. Wer aus der Redaktion nachsieht, muss durch die Öffnung zum Steg. Der Funker hat den längeren Weg aus der Teeküche.
3. **Versand.** Bei Turm 02 vor dem Einrasten zur Ladeluke und zum Falzwerk umdrehen. Die Platte einlegen, wieder zur Galerie schauen und auf die Tür achten. Der Korrektor muss aus der Maschinenwarte durch das Tor auf den Steg. Auf dem Weg zur Presse kann Martin ihn abfangen.
