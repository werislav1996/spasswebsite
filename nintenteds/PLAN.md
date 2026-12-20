# NINTENTEDS · Entwicklungs- und Prüfstand

## Teds Kopf und das Spiel mit der Pfote · 20. Dezember 2026

Vergleichsbasis ist `42b1350`. Die fünf geprüften Git-Blobs für `free.js`, `play.js`, `mechanics.js`, `model.js` und `input.js` stimmen mit dem Auftrag überein. Die älteren Abschnitte weiter unten beschreiben den jeweils damaligen Stand. Der [Fotovergleich](TED_REFERENCE.md) hält die Anhaltspunkte für Kopf, Augen, Nase, Ohren und Fell aus den 33 CATGPT-Motiven fest.

### Welches Ereignis zählt?

1. [main.js](main.js) ruft zuerst `play.update`, dann `actor.update` auf. [play.js](toys/play.js) prüft vor der nächsten Bewegung des Spielzeugs die zuletzt fertiggestellte Modellpose. [pawSweep](toys/contact.js) verbindet zwei verschiedene `poseVersion`-Werte und prüft die relative Bewegung von Pfote und Spielzeug. Bei einem Schlag zählt die geführte Vorderpfote, bei einem Fang können beide greifen. Die Federblätter liegen unter der Öse. Beim Ring zählt der Schlauch.
2. [free.js](toys/free.js) führt für den Tennisball `bat` aus. `otherPaw` bleibt der Trick «Andere Pfote». Das Annäherungstempo an der Kontaktfläche und die seitliche Pfotenbewegung bestimmen den Stoss, die Masse begrenzt das Tempo. Ein langsamer Ball kann erst unter der Pfote ruhen. Beim anschliessenden Stups gehören Impuls, Schlaggeräusch und Wertung zur selben Aktualisierung. Ein verfehlter Schlag klingt ohne Wertung aus. Ted schaut nach und versucht es bei freiem Weg erneut. Ein neuer Wurf verwirft den offenen Versuch.
3. [model.js](ted/model.js) führt Augen, Kopf, Schultern und Gewichtsverlagerung zeitlich versetzt. [play-motion.js](ted/play-motion.js) steuert das Aufsetzen der Pfote und die Kopfbewegung beim Tragen. [fetch.js](toys/fetch.js) prüft die Route und einen freien Ablageort. Maus und gelernter kleiner Ball folgen dem Fang erst bei weniger als 8 mm Abstand zum Mundanker. Ted senkt den Kopf auch beim Ablegen. Bei blockiertem Rückweg bleibt das Spielzeug vor Ort erreichbar.
4. [input.js](core/input.js) erfasst die CSS-Grösse beim Aufsetzen. Nur die Wurflänge wird mit `390 / min(Breite, Höhe)` multipliziert, einschliesslich der Schwellen 14 und 26. Zeit und Richtung bleiben an Geste und Kamera gebunden. Ein zweiter Finger, Abbruch oder Formatwechsel beendet den Zug. [advance](toys/mechanics.js) trennt Flug, Rückprall, Rollen und Ruhe. Es löst den Zeitpunkt des Aufsetzens innerhalb des Schritts und verarbeitet die Restzeit weiter. Nur Bodenweg dreht den Ball. Zu den Aufsetzern siehe [Klangprüfung](AUDIO.md).

### Modellmessungen

100 Tests in 15 Dateien bestanden. Die [Kontaktprüfung](tests/contact.test.mjs) nutzt Three.js, Navigation, Figur und Spielablauf mit konstanter Zufallsquelle 0,5. Der Wurf geht in 280 ms um 32 CSS-Pixel nach rechts. Gemessen wird vom Pfotenpunkt zum Ballmittelpunkt beim Aufruf der Belohnung. Die Grenze beträgt 14,3 cm aus 7 cm Ballradius und 7,3 cm um den Pfotenpunkt.

| Takt | Abstand vorher | Abstand neu | Erste Wertung neu |
|---:|---:|---:|---:|
| 15 Hz | 27,62 cm | 9,70 cm | 4,133 s |
| 30 Hz | 28,28 cm | 9,74 cm | 4,167 s |
| 60 Hz | 28,89 cm | 10,71 cm | 4,183 s |
| 120 Hz | 29,09 cm | 10,66 cm | 4,208 s |

Bei allen vier Takten gab es genau einen Schlag mit einer Münze. Zusätzlich wurde die sichtbare Pfotenoberfläche mit 4 mm Toleranz geprüft. Beim absichtlich wegrollenden zweiten Ball blieben Münze, Schlaggeräusch und Schlagimpuls aus. Der erneute Anlauf traf. Die [Bildfolgen](tests/contact_review.py) zeigen drei kontrollierte Abläufe bei 60 Hz mit realer Spielsteuerung und neutraler Studiokulisse. Für den Fehlschlag bewegt die Probe den Ball vor dem Kontakt 44 cm weiter.

[Wurfprüfung](tests/throws.test.mjs) mit 30 % der kurzen Seite in 200 ms, zehn Schritten bei 60 Hz und sofortiger Ankunft am Start. Die neue Probe übergibt explizite CSS-Rechtecke. Die Geschwindigkeit ist der horizontale Startwert vor Luftwiderstand.

| Kurze Seite | Weg vorher | Weg neu | Tempo vorher | Tempo neu |
|---:|---:|---:|---:|---:|
| 360 px | 30,71 cm | 33,85 cm | 1,898 m/s | 2,056 m/s |
| 720 px | 61,55 cm | 33,85 cm | 3,796 m/s | 2,056 m/s |
| 1’080 px | 74,96 cm | 33,85 cm | 4,600 m/s | 2,056 m/s |

Auf freiem Parkett mit 1 m/s horizontal und 3,78 m/s aufwärts wurde der Weg nach zehn Sekunden bei 15, 30, 60, 90, 120 und 144 Hz gemessen. Die Spalte rechts zählt Rückgaben von `advance` über 1,08 m/s. Die Zahl hörbarer Töne hängt vom Mixer ab.

| Spielzeug | Weg vorher | Weg neu bei allen Takten | Meldungen neu |
|---|---:|---:|---:|
| Wollknäuel | 1,384–1,411 m | 1,467 m | 1 |
| Tennisball | 2,938–3,052 m | 3,182 m | 4 |
| Ring | 2,878–2,903 m | 2,942 m | 2 |
| Springball | 3,871–4,161 m | 4,585 m | 11 |

Der Springball meldete vorher neun bis zehn Aufpralle. Die getrennte Flugphase ohne Rollwiderstand und die genaue Restzeit führen zu längeren Bahnen. Nach zwei Sekunden lag seine Mitte bei 24,5 cm. Fliesen, Teppich, Gras, Tischbein, Ruhe ohne Rotation, gedrehte Kamera, beide Ausrichtungen, Pixeldichten 1 bis 3, langsames Ziehen und Tippen sind separat abgedeckt.

### Browser und Grenzen der Prüfung

- Chrome 159 unter Windows führte [112 Spielrunden und 24 Ansichtswechsel](tests/session.py) aus. Nach dem Verschieben einer Lampe kehrte Ted von fünf erhöhten Plätzen zurück. Auch Spielabbruch und erneuter Einstieg wurden geprüft. Die letzten drei Zyklen hatten gleiche Zähler für Geometrien, Texturen und Programme.
- Die [Bewegungsprüfung](tests/motion_review.py) erfasste 770 Bilder in acht Folgen und einen Besuch über 24 Sekunden ohne gemeldete Grenzwertverletzung. Die [Gestenprüfung](tests/gesture_review.py) umfasste neun Folgen, die [Fotoprüfung](tests/portraits.py) alle 33 Motive.
- [Emulierter Touch](tests/mobile_touch.py) durchlief alle acht Minispiele und prüfte Abbruch, zweiten Finger, Drehung und Streicheln. Sieben zusätzliche Wischproben in Chrome ergaben 33,830–33,847 cm Weg und 2,0527–2,0537 m/s im Mittel des ersten Schritts. Eine halbe Kameradrehung kehrte die Richtung um.
- [Pause und Fortsetzen](tests/mobile_resume.py) funktionierten im Dialog und im Spiel. Der erste Wurf nach dem Fortsetzen zählte bei stummem Ton mit Pegel 0. [Export und Import](tests/browser.py) über die Einstellungen brachten das PNG «Fensterplatz» mit 569’617 Byte, Titel und Favorit in einem leeren Browserprofil identisch zurück. Die Schlüssel `nintenteds.save.v2` und `nintenteds.album` blieben erhalten.
- Offen bleiben physische Mobilgeräte, echte Betriebssystemunterbrechungen und eine Hörprobe auf Lautsprechern. Der zweite Tab verdeckte das Spiel im automatisierten Lauf nicht. Die Ähnlichkeit zu Ted bleibt von Menschen zu beurteilen, die ihn kennen.

### Prüfungen wiederholen

Im Stammverzeichnis mit lokalem Chrome, Playwright, Python und Node ausführen. Weitere Befehle stehen weiter unten im Abschnitt «Wiederholen».

    node --test nintenteds/tests/*.test.mjs
    python -B nintenteds/tests/contact_review.py --output ../Ted-Vergleich/spiel

## Frühere Abnahme der Einrichtung

Stand vom 18. Dezember 2026. Das neue Einrichtungsmenü baut auf dem veröffentlichten Stand `823086d` auf. Die Website bleibt statisch. Der lokale Arbeitsbaum von spasswebsite enthält weitere Änderungen ausserhalb des Spiels.

**Spielbar** · Ted wecken, besuchen, berühren, zum Essen oder Spielen holen, in der Wohnung begleiten und fotografieren. Die [Anleitung](README.md) erklärt die Bedienung. Die 33 [Fotoposen](tools/posen.html?id=15) und die [Hörprobe](tools/hoerprobe.html) öffnen sich getrennt vom Spielstand. Die Einschätzung durch Menschen, die Ted kennen, sowie Geräte- und Hörtests bleiben offen.

## Möbel auswählen, einlagern und zurückstellen

Die [Raumansicht](ui/decorate.js) und die [Möbelbilder](ui/furniture-art.js) verwenden die gleichen IDs. Während der Einrichtung gehen Berührungen der Spielszene aus [input.js](core/input.js) direkt an die Möbelauswahl oder die Platzierung. [world.js](rooms/world.js) prüft die sichtbaren 3D-Objekte unabhängig von Teds Laufzielen. Einlagerung gilt auch für Schatten und beim erneuten Laden eines Zimmers. [main.js](main.js) wartet vor Änderungen auf laufende Wege und Sprünge. Geht Ted auf Wunsch zur Seite, prüft das Menü den Abstand des neuen Standorts zum Möbel.

Die [40 Grundmöbel](rooms/basics.js) umfassen fünf Teppiche und Matten sowie eine zusammenhängende Kletterlandschaft. Im [Spielstand](core/storage.js) enthält `stored` nur gültige IDs der eingelagerten Erstausstattung. Bei älteren Spielständen ist die Liste leer. Gekaufte Möbel bleiben in `unlocked`. Im Lager stehen davon die Artikel ohne Eintrag in `layout`. [navigation.js](rooms/navigation.js) räumt zuerst die Erstausstattung weg und lädt anschliessend die gekauften Stücke. So bleiben auch Neuanschaffungen am früheren Standort des Sofas erhalten. Nach einer Änderung prüft das Wegraster die Erreichbarkeit der Ziele und verwirft unzulässige Änderungen.

76 Node-Prüfungen in 13 Dateien bestanden. Die [Tests zur Grundausstattung](tests/basics.test.mjs) prüfen alle 40 Einträge, blockierte Rückstellplätze und die Wege zur Fensterliege ohne Wäschekorb. Der [Touch-Test](tests/shop.py) verwendet einen eigenen Spielstand und prüft Einlagern, Neuladen, Kauf und den kostenlosen Wechsel früher gekaufter Varianten. Der [3D-Test](tests/decorate.py) trifft das Sofa direkt in der Szene, belegt den freien Platz, lockt Ted von der Fensterbank, ruft den eingelagerten Tunnel für den Parcours zurück und prüft die Ansichten in sieben Fenstergrössen. Die Touch-Eingaben sind in Chrome unter Windows emuliert.

## Voriger Stand mit gebogenem Schwanz und weicheren Beinansätzen

Beim Gehen steigt der [Schwanz](ted/tail.js) vom Kreuzbein aus an. Höhe, Wendepunkt und Krümmung der Spitze ändern sich zeitversetzt. Beim Sprint und beim Lauern verläuft der Bogen tiefer und die Spitze zeigt wieder nach oben. In Ruhe legt sich der Schwanz neben die Pfoten. Das Atelier behält die aufgezeichneten Silhouetten.

Im Profil entstand der Eindruck eines abgesetzten Beins durch eine harte Lichtkante am Ansatz und die Drehung der Keule beim Abrollen der Pfote. Die [Läufe](ted/limb.js) übernehmen die Drehung der Pfote jetzt vor allem am unteren Ende. Für jede Pose berechnet [coat-join.js](ted/coat-join.js) aus den aktuellen Wirbeln die Oberfläche des [Rumpfs](ted/body.js) an jedem dritten Gitterpunkt. Die oberen Läufe übernehmen am Übergang die Fellfarbe, Texturkoordinaten und Oberflächennormalen des Rumpfs. Die Rundung endet vor der Pfote. Im Sitzen verteilen sich Neigung und Höhe des Rückens gleichmässiger über Hüfte und Brustkorb.

69 Node-Prüfungen in zwölf Dateien bestanden. Die [Profilprüfung](tests/tail.test.mjs) misst acht Sekunden lang in vier Haltungen den Abstand von der Geraden zwischen Ansatz und Spitze. Die [Geometrieprüfungen](tests/limb-clearance.test.mjs) erfassen die Lichtkante am Rumpf, die Verdrehung der oberen Läufe zwischen zwei Bildern und die Rückenlinie im Sitzen. In einer zusätzlichen Gehfolge bei 60 Bildern pro Sekunde sank die grösste Verdrehung am oberen Hinterlauf zwischen zwei Bildern von rund 12 auf 2 Grad. Die Messung betrifft diese Modellsequenz. Verdeckungen einzelner Pfoten aus bestimmten Blickwinkeln bleiben möglich.

## Voriger Stand mit Schwanz, Seitansicht und Abstützen

Der [Schwanz](ted/tail.js) hat im Spiel 16 Glieder mit einer Gesamtlänge von 625 mm im Modell. Beim Schritt gleicht er die Hüftbewegung aus, bei einer Wendung folgt die Spitze verzögert. Auf der Lauer bewegt sie sich schneller. Im Liegen gleiten die Glieder entlang der Unterlage. Ein Seitenwechsel führt hinter dem Becken vorbei. Der kurze Impuls bei einer Schwanzberührung ist von der normalen Streichelreaktion getrennt. Im Posenatelier hat die fotografierte Silhouette weiterhin Vorrang.

Der [Hals](ted/body.js) richtet seine letzten drei Querschnitte zwischen Brust und Schädel aus. Beim Senken weicht der Kopf nach vorne, beim Putzen seitlich aus. Die [Läufe](ted/limb.js) berücksichtigen bei gebeugten Pfoten die bewegten Querschnitte der Wirbelsäule. Beim [Aufstehen aus der Seitenlage](ted/rest.js) übernehmen die beiden unteren Pfoten die Last, bevor der Rumpf sich ganz aufrichtet. [Wendeschritte](ted/gait.js) folgen dem zurückgelegten Winkel. Ted [dreht sich vor dem Losgehen](ted/actor.js) zu einem seitlichen Ziel und löst die Bodenkontakte nacheinander.

65 Node-Prüfungen in zwölf Testdateien bestanden. Darunter sind [Schwanz und Hals](tests/tail.test.mjs), [Gang](tests/gait.test.mjs) und [Abstände am verformten Modell](tests/limb-clearance.test.mjs). Bei 33 Zeitschritten während des Aufstehens lagen beide belasteten Sohlen jeweils weniger als 4 mm über der Unterlage. Eine weitere Folge erfasst 330 Zeitpunkte über elf Bewegungen und prüft Schnauze, Schädel und Schwanzspitze. Die Messungen verwenden das Modell und begründen keine realen Körpermasse. Überschneidungen im Fell an den Gelenkansätzen bleiben gewollt.

Die [fünf neuen Bewegungsfolgen](tests/tail_review.py) zeigen Gang im Profil, eine 90-Grad-Kurve, Sitzen, Lauern und Aufstehen. Der Betrachter spielt 348 Bilder aus zwei Blickwinkeln auch offline ab. Der Weg ist vorgegeben, der Akteur berechnet Schritte und Richtung. Der [weitere Bewegungstest](tests/motion_review.py) meldete für acht Folgen und die 24-Sekunden-Besuchsfolge keine Grenzwertverletzung. Bei geradeaus gehendem Ted betrug die gemessene Verschiebung einer verankerten Pfote 0 mm. Die [Gestenprüfung](tests/gesture_review.py) mass in den beiden Waschschritten 31 und 50 einen Abstand von 0,59 und 0,24 mm zwischen Zungenspitze und Pfote.

In Chrome unter Windows liefen auch 90 Bewegungszustände mit vier Schrittweiten, 112 wiederholte Spielrunden, 24 Ansichtswechsel und alle acht Minispiele mit emulierten Touch-Gesten durch. Die kurzen Browsermessungen erreichten 59,97, 60,02 und 59,99 Bilder pro Sekunde bei 390 × 844, 1024 × 768 und 1920 × 1080 Pixeln. Die letzte Anpassung am Winkel der hinteren Stützpfote wurde anschliessend mit den Bewegungs- und Gestenprüfungen kontrolliert. Für die Grenzen der Prüfung siehe [offene Punkte](#offene-prüfungen).

## Vorheriger Stand mit Gesicht, Putzen, Spielen und Streicheln

Für diesen Stand dienten vor allem 05 und 15 als Vergleich für Stirn, Augen, Wangen und Fang. Die [Notizen zum Modell](TED_REFERENCE.md) erläutern die Ableitung aus den Fotos. Der [Ateliertest](tests/portraits.py) erstellte alle 33 Bilder erneut mit 1’600 Pixeln an der längeren Seite. Die private Galerie zeigt bei neun Motiven das Original, die vorige Fassung und das neue Gesicht nebeneinander. Die Website enthält keine Originalfotos.

Bei der Gesichtswäsche leckt Ted die Vorderpfote zweimal, hebt sie ans Ohr und zieht sie über die Wange. Bei den beiden Stichproben in Schritt 31 und 50 misst die [Gestenprüfung](tests/gesture_review.py) an der Zungenspitze 0,44 und 1,06 mm Abstand zum nächsten Dreieck der Pfotenoberfläche. Das sind Abstände im Modell für diese beiden Zeitpunkte. Sie sagen nichts über die Kontaktkraft aus. Bei einer Berührung am Kopf folgt Ted der Hand mit Wange und Kinn, auch im Liegen.

Beim Spielen richtet sich die Schlagpfote nach dem bewegten Ziel. Die Prüfung wertet auch die Strecke zwischen zwei Abtastungen aus. Eine gehaltene Feder löst nach dem ersten Schlag keinen zweiten ungewollten Pfotenhub aus. Beim Abbruch eines Sprungs setzt Ted den Flug bis zur Landung fort.

53 automatisierte Prüfungen in neun JavaScript-Testdateien bestanden. Die Gestenprüfung umfasst neun Abläufe. Die [Bewegungsprüfung](tests/motion_review.py) untersuchte acht Folgen bei 60 Hz und eine zusätzliche Besuchssequenz über 24 Sekunden. Die lokale Zeitlupe zeigt 770 Einzelbilder aus zwei Blickwinkeln. Die Messungen prüfen Bewegungsabläufe und Abstände. Ob der Ausdruck Ted entspricht, lässt sich am besten an den Fotos beurteilen.

Die [Bildprüfung](tests/visuals.py) durchlief 90 Bewegungszustände bei 15, 30, 60 und 120 Hz. Die [Sitzungsprüfung](tests/session.py) wechselte 24-mal die Ansicht und spielte 112 Runden. Die Objekt-, Geometrie-, Textur- und Programmzähler blieben in den vier Messungen gleich. Alle acht Minispiele erreichten in der [Touch-Emulation](tests/mobile_touch.py) eine Wertung. Die [Browserprüfung](tests/browser.py) meldete keine Fehler. In den kurzen Messfenstern lagen die Bildraten bei 57,1 Bildern pro Sekunde für 390 × 844, 59,5 für 1024 × 768 und 59,7 für 1920 × 1080. Das sind lokale Chrome-Messungen auf dem PC. Ein Test auf echten Mobilgeräten steht aus.

## Bestand und Phasen

| Phase | Vorhanden und geprüft | Fundstelle und Grenze |
| --- | --- | --- |
| 1 · Referenzen | 33 verschiedene Vollmotive aus 59 eingebetteten WebP-URLs, Kontaktbogen, fünf erste Bildpaare und anschliessend 33 einzeln eingestellte 3D-Ansichten | [Bildanalyse](TED_REFERENCE.md) mit CATGPT d9f4e9b. Die 25 weiteren Ausschnitte und der Avatar zählen nicht zusätzlich. |
| 2 · Modell | Rundes Gesicht, goldene Augen, Lider, dunkle Nase, Schnurrhaarkissen, Ohren, Kinn, kurze graublaue Haare, Rücken, Läufe und Schwanz | [Kopf](ted/face.js), [Fell](ted/fur.js), [Körper](ted/body.js). Anhand der Fotos modellierte Formen und selbst erzeugte UV-Texturen. Keine Fotohintergründe. |
| 3 · Animation | 69 benannte Grundbewegungen und Haltungen, 21 zeitgesteuerte Folgen, zusätzliche Blick-, Atem-, Pfoten- und Ohrbewegungen | [Bewegungen](ted/model.js), [Folgen](ted/sequences.js), [Steuerung](ted/actor.js). Die Werkstatt bietet 90 Einträge. Einige Wünsche aus dem Katalog entstehen durch kombinierte Aktionen. |
| 4 · Fensterstudie | Eigene Szene auf einer Decke. Kopf, Seiten, Schnurrhaare, Augenschluss und Berührung mit dem gerenderten Modell geprüft | [Lichtprobe](tools/study.html). Für die aktuelle Wohnung und den Fotovergleich die [Werkstatt](index.html?dev) verwenden. |
| 5 · Verhalten | Sieben Bedürfnisse, sechs Vertrauensstufen, Vorlieben für Orte, Essen und Spielzeug, 60 benannte Ereignisse | [Entscheidungen](ted/behavior.js). Zuletzt gewählte sechs Ereignisse gesperrt. Mehrere Ereignisse teilen sich Haltungen. Besuchen, Klingelball, Geschenke, Müdigkeit und Essen haben zusätzliche Abläufe. |
| 6 und 8 · Räume | 6 von 6 Räumen und 44 vorgegebene Aufenthaltsorte. Wege zu allen 1’936 geordneten Ortspaaren geprüft | [Grundriss](rooms/plan.js), [Navigation](rooms/navigation.js), [Räume](rooms/world.js). Vereinfachte Hindernisflächen und vorgegebene Absprungstellen. |
| 7 · Interaktion | 15 Trefferzonen, zwei Bürsten, sieben Portionen inkl. Wasser, Füttern und Verweigern, Rufen, Schlafen, Klo, Näpfe, Decke und Aufräumen | [Eingaben](core/input.js), [Spiel](main.js), [Portionen](rooms/serving.js). Die Bewegungsrichtung und das Tempo wirken auf die Reaktion. Sichtbarkeit einzelner Zonen hängt von der Pose ab. |
| 9 · Spielen | 20 von 20 Spielzeugen, 8 von 8 Minispielen, 12 Tricks, 5 Fotomissionen | [Regeln und Namen](toys/mechanics.js), [freies Spiel](toys/free.js), [Aktivitäten](toys/activities.js), [Runden](toys/play.js). Ergebnisse nach programmierten Eingaben, keine vollständige Handprüfung aller Kombinationen. |
| 10 · Klang | 25 lokale MP3-Dateien, 55 anspielbare Ereignisse, dynamisches Schnurren, acht Musiksituationen und zwei kurze Belohnungsmotive | [Audio und Lizenzen](AUDIO.md), [Mixer](core/audio.js). Andere Katzenaufnahmen und Synthese. Teds echte Stimme ist nicht belegt. |
| 11 · Fortschritt | 40 wegnehmbare Stücke der Erstausstattung, 65 kaufbare Einrichtungsstücke in 13 Familien mit je fünf Varianten, Münzen, Gestenlernen, Bestleistungen, Erinnerungen, Album und Sicherung | [Katalog](rooms/furniture.js), [Daten](core/storage.js). Formen und Materialien werden innerhalb der Familien wiederverwendet. |
| 12 · Oberfläche | Start, Hauptmenü, Besuch, sieben Kameramodi, Einstellungsdialoge, Album mit PNG-Ausgabe, Fotomodus und Werkstatt | [Dialoge](ui/panels.js), [Kamera](core/view.js), [Werkstatt](tools/dev.js). Werkstatt nur über den URL-Parameter dev mit eigenen Versuchsdaten. |
| 13 · Überarbeitung | Gesicht, Ohrwinkel, Iris, Augenlider, Schnauze, Schultern, Hüfte, Schwanz und Pfoten mehrfach mit Originalen und Serien verglichen | [Vergleichsnotizen](TED_REFERENCE.md). Die Wiedererkennung durch eine Person, die Ted kennt, steht aus. |
| 14 · Tests | Node, lokales Chrome, isolierter Albumtest in WebKit, Bildfolgen und kurze Messungen | Prüfprotokoll unten. Geräte- und Hörtests bleiben offen. |
| 15 · Integration | Karte in Strategie & Simulation bei Tedagotchi und TALKING TED, Cover in 1600 × 900 und 720 × 405, Suche, Verlauf und Favorit | [Katalog](../index.html), [Browserprüfung](../tests/catalog-browser.py). Die bestehende Logik in assets/catalog.js verwendet die neue Karte ohne Codeänderung. |

## Was Ted macht

**Körper und Ausdruck.** Neun gewichtete Rumpfgelenke, je eine berechnete Gelenkkette zu den vier Pfoten und eine beweglich geformte Schwanzoberfläche tragen die Haltungen. Die Augen verfolgen Ziele schneller als der Kopf. Lidöffnung, Iris, Ohrwinkel, Schnurrhaare, Kiefer und Zunge reagieren auf Licht, Aufmerksamkeit, Atmung und Laute. Bei der Fortbewegung steuert die Weglänge die Schrittphase. Vor einem Sprung geht Ted in die Hocke, beim Landen federt der Körper nach. Anweisungen in der Luft werden bis zur Landung zurückgestellt.

| Bereich des Auftrags | Umsetzung und Beispiele |
| --- | --- |
| 01–20 · Haltung und Fortbewegung | Stehen, sitzen, liegen, aufstehen, hinsetzen, hinlegen, drei Gangarten und Schleichen, Ausweichen, Drehen, Blick zur Seite, Kopfneigung, Atem, Blinzeln, Gähnen und Strecken. Rückwärtsgehen ist als Bewegungsstudie verfügbar. |
| 21–43 · Ausdruck und Pflege | Kopfschütteln, Lecken, Schnuppern, Winken, Pfote, Wangenreiben, Rollen, Pfoten anziehen, Milchtritt, Schwanz anlegen, Ohrbewegung, Lauern, Um-die-Ecke-Schauen, Waschen und Ausschütteln. Mehrere Putzbewegungen verwenden dieselbe Grundhaltung. |
| 44–53 · Schlaf | Eingerollte, seitliche und rückwärtige Ruhe, Pfote vor dem Gesicht, Kopf auf den Pfoten, Traumzucken, Aufwachen und Positionswechsel. Zeitabhängige Übergänge in actor.js und sequences.js. |
| 54–68 · Spiel | Fixieren, Anschleichen, Absprung, Sprungbögen, Pfotenschlag, Fangen, Tragen, Ablegen, Angel, Strampeln, Tunnel und Karton. Das Ziel und das Spielobjekt kommen aus der Navigation bzw. dem jeweiligen Spiel. |
| 69–76 · Napf | Hinlaufen, Schnuppern, Nassfutter schlecken, Knuspern, Trinken, Leckerli nehmen, Nase lecken, erwartungsvoll warten. Die verfügbare Menge und der Hunger entscheiden über den Ablauf. |
| 77–90 · Zuwendung | Gegen die Hand drücken, Kinn anheben, Augen schliessen, Bürste, Abwenden, Rufen, Annähern, Schnuppern, Blick, Trillern, Vogelbeobachtung, Kissen, Pfote und Begrüssung. Die Hand ist die Berührungsposition. Ein menschliches Schossmodell ist nicht vorhanden. |

**Berühren und versorgen.** Stirn, Scheitel, beide Wangen, Kinn, Ohren, Hals, Rücken, Schulter, Brust, Bauch, Schenkel, Vorder- und Hinterpfoten und Schwanz werden am Modell unterschieden. Der Finger kann Ted erfreuen oder zum Ausweichen bewegen. Die Speisekarte bietet Lachs, Poulet, Forelle, Stückchen in Sauce, Knusperfutter, Leckerli und Wasser. Füllstand und Verschmutzung bleiben erhalten. Rufen funktioniert per Schaltfläche und optional über die lokale Lautstärkeerkennung. Die Mikrofonfunktion versteht keine Wörter.

**Unterwegs.** Im Wohnzimmer warten Decke, Fenster, Kratzbaum, Karton, Sofa und Höhle. Die Küche enthält Futter, Wasser, Stuhl und Arbeitsfläche. Im Schlafzimmer kann Ted aufs Bett und darunter. Im Bad kann er die Matte, das Handtuch und das Waschbecken untersuchen. Im Spielzimmer führen Tunnel, Plattformen und Hängematte zu weiteren Zielen. Im Garten gibt es Terrasse, Bank, Laub, Vogel und Schmetterling. Sechs wählbare Wetterlagen und die Ortszeit oder ein 24-Minuten-Tag verändern die Szene.

**Beziehung und Einrichtung.** Die Schwellen für Neugier, Bekanntschaft, Vertrauen, Freundschaft, Lieblingsmensch und Geschäftsleitung liegen bei 0, 12, 30, 52, 74 und 94. Das Mitbringen von Maus und Fisch ist an Freundschaft bzw. Geschäftsleitung gebunden. Die 13 Familien sind Bett, Kissen, Kratzbaum, Karton, Höhle, Teppich, Brunnen, Lampe, Liege, Regal, Wandbild, Napfset und Fensterliege. Vor dem Abbuchen prüft das Spiel Platz, Durchgänge, Absprungstellen und Erreichbarkeit. Spielstand und Album lassen sich gemeinsam sichern. Nach Abwesenheit vergehen höchstens acht Stunden für die Bedürfnisse. Vertrauen und Errungenschaften bleiben erhalten.

## Spiele und Ziele

| Minispiel | Erfolg |
| --- | --- |
| Federjagd | Die Angel mit wechselnden Bewegungen führen, bis Ted viermal zugreift. |
| Ballspiel | Den Ball dreimal ins Spiel bringen. Ein gelernter Trick ermöglicht das Zurückbringen. |
| Kartonversteck | Ted zweimal unter den Kartons finden. Fehlversuche verringern die Wertung. |
| Leckerli-Suche | Drei Happen verstecken und finden lassen. |
| Hindernisparcours | Über die Stationen mit Tunnel und Sprüngen ins Ziel führen. Fehler mindern die Punkte. |
| Seifenblasen | Fünf Blasen mit der Pfote erwischen. |
| Tricktraining | Die passende Geste zeigen. Drei Erfolge festigen den jeweiligen Trick. |
| Fotomissionen | Einen Schnappschuss im geforderten Moment mit Ted im Bild aufnehmen. |

Die zwölf Tricks sind Sitz, Platz, beide Pfoten einzeln, Umdrehen, Aufrichten, Reifensprung, Kissensprung, Ball bringen, Rolle, Herkommen und Zur Markierung. Die fünf Fotoziele sind Gähnen, geschlossene Augen, Fensterbank, Ball und Schlaf im Karton.

Im freien Spiel gibt es Wolle, kleinen Ball, Tennisball, Federangel, Maus, Raschelball, Karton, Tunnel, Käfer, Fisch, Stofftier, Leckerli-Puzzle, Spielkissen, Klingelball, Ring, Kratzbrett, Hängefeder, Lichtpunkt, Springball und Fummelteppich. Bewegliche Objekte haben unterschiedliche Masse, Reibung, Rückprall und Reizwerte. Bei festen Stationen zählt die Geste oder die Wahl des Verstecks.

## Prüfprotokoll der ersten Fassung

Getestet unter Windows mit Node 24.15.0, Python, Playwright und Chrome 159.0.8154.108. Die Spielprüfungen verwenden einen lokalen HTTP-Server mit dem Unterpfad /spasswebsite/. Der Katalogtest und die Albumprüfung arbeiten mit eigenen Browserprofilen. Es wurden keine vorhandenen Spielstände zurückgesetzt.

| Prüfpunkt aus der [Checkliste](../QUALITY_CHECKLIST.md) | Status | Aktion und Beobachtung |
| --- | --- | --- |
| A1, A7, A8 | Bestanden | Im frischen Profil nach NINTENTEDS gesucht, eindeutige Karte, Cover dekodiert, Herz gesetzt, echter Spielstart, Hauptmenü, Besuch und über den Studiolink zurück. Erster Verlaufseintrag und Herz erhalten. Katalogtest in zwölf Layouts. Keine JS- oder HTTP-Fehler in den geprüften Chrome-Abläufen. |
| A2, A3, P1, P5 · Grundablauf | Bestanden | Aufwecken, Besuchen, Starthinweis, Menü, Spielen, Futter, Pflege, Kamera, Räume, Wohnung, Training, Einstellungen, Sammlung, Hilfe, Status und Album. Schaltflächen ausserhalb der Dialoge auf überstehenden Rand geprüft. Die Dialoge können scrollen. |
| A2, P5 · Sonderfälle | Nicht geprüft | Keine erschöpfende Bedienung jedes Dialogs mit allen Textlängen, Zoomstufen und Systemeinstellungen. Einzelne Übersetzungs- oder Umbruchprobleme bleiben möglich. |
| A4, A5, T2 · Eingaben | Bestanden | Richtige Trefferzone und Schnurranstieg auf der Stirn, Loslassen ausserhalb von Ted, Kameradrehung per Maus, Zweifinger-Zoom per simuliertem Touch. In der pausierten Fotomission änderte ein Tipp den Zustand nicht. Nach Fortsetzung löste er das Gähnen aus. |
| A6, M3, M6, M7, M10 | Nicht zutreffend | Einzelspieler ohne Gegner, Boss, Tod, Checkpoints oder abschliessenden Spielverlust. Abbrechen und Wiederholen der Runden sind separat geprüft. |
| M1, M2, M4, M5, M8, M9 · Spielregeln | Bestanden | Bewegung, Berechnung der Bedürfnisse über sieben virtuelle Tage, sechs Vertrauensstufen, alle Ereignisziele, sieben Portionen, alle gerichteten Wegpaare und 50 Einzelplatzierungen. Alle Spielzeuge, zwölf Gesten, fünf Fotobedingungen und Abbrüche geprüft. Alle acht Minispiele im separaten Chrome-Test mit simulierten Eingaben bis zur Wertung durchlaufen. Die dortigen Ergebnisse waren in Menüfolge 86, 60, 10, 3, 14, 100, 1 und 1. |
| M2, M4, M9 · Spielerlebnis | Nicht geprüft | Die automatisierten Lösungen belegen keine von Hand geprüfte Balance. Kein Langzeitspiel jeder möglichen Missionsreihenfolge über die endgültige Mobiloberfläche. |
| P2 · Bewegung und Bilder | Bestanden | Die Werkstatt rendert 90 Einträge bei Zeitschritten von 1/15, 1/30, 1/60 und 1/120 s mit endlichen Gelenk-, Kopf- und Lidwerten. 18 Figurenansichten, sechs Raumansichten und 15 Serien zu je sieben Zeitpunkten. Lauf, Sprung und Ballkontakt verwenden den Bewegungscontroller. Für gezielte Studien lassen sich Pose, Kamerawinkel und Zeit vorgeben. |
| P2 · natürliche Anatomie | Nicht geprüft | Keine Bewegungsaufnahmen des echten Ted als kalibrierter Vergleich. Numerische Stabilität ersetzt keine anatomische Einzelabnahme aller Übergänge. |
| P3, P4 · Tonsignal | Bestanden | 25 MP3-Dateien dekodiert, 55 Ereignisse im Mixer aufgerufen. Schnurrgeräusch als Effektivwert 0,0328 nah, 0,00745 im Nebenraum und 0 stumm. Künstliches Mikrofonsignal geprüft. Details in [AUDIO.md](AUDIO.md). |
| P3, P4 · Hörprobe | Nicht geprüft | Kein menschlicher Hörtest an Kopfhörern oder Telefonlautsprechern. Synchronität von Kiefer, Schritten und Geräuschen wurde technisch, nicht nach Gehör bewertet. Kein reales Mikrofon verwendet. |
| T1, T2 · Bildschirmgrössen | Bestanden | 375 × 667, 390 × 844, 430 × 932, 667 × 375, 844 × 390, 932 × 430, 1024 × 768 und 1920 × 1080. Chrome-Fenster mit Toucheingabe am Windows-PC. |
| T1, T2 · Mobilgeräte | Nicht geprüft | Kein echtes iPhone oder Android-Gerät, kein Safari-Volltest, keine physischen Dreh-, Vollbild- und Mehrfingerprüfungen. |
| T3, T6 · Ressourcen | Bestanden | Vier Durchgänge mit je 20 freien Spielzeugen und acht Minispielen gestartet und abgebrochen. 24 Raumansichten mit simuliertem Zeitablauf. In der letzten Messreihe gleiche Abschlusswerte je Runde mit 143 Geometrien im Szenengraphen, 140 im Renderer, 26 Texturen und 20 Programmen. Keine Aussage über Speicherlecks nach stundenlangem Betrieb. |
| T4, T5 | Bestanden | Speichern, Neuladen, Vorgängerversion, fehlende und beschädigte Daten, Schreibfehler, Uhrsprung und lange Abwesenheit. PNG speichern, Titel und Favorit vergeben, erneut laden. Im getrennten Albumtest Export, Import und Zurücksetzen in Chrome und Playwright-WebKit 26.6 unter Windows. |
| T7, T8 | Bestanden | Statischer Unterpfad mit lokalen Abhängigkeiten, fünf Node-Testdateien mit zusammen 30 bestandenen Tests. Katalogtest einschliesslich TED INVADERS, TED ’EM UP und der beiden vorhandenen Jagdmodi. |
| A9, D1–D4 | Bestanden | Vorherige Inhalte der sechs ergänzten Dateien gesichert und gegen die gezielten Einfügungen verglichen. 75 neue Dateien anhand der Prüfsummen abgeglichen, relative Pfade und beide WebP-Grössen geprüft. Git-Diff der sechs Dateien ohne Leerraumfehler. CATGPT unverändert. |

### Korrekturen und Wiederholungen

- **Fehlgeschlagen** · Im ersten WebKit-Albumtest scheiterte das Speichern eines PNG-Blob. **Bestanden** · Nach Umstellung auf ArrayBuffer bestanden Speichern, Lesen und Rückimport in beiden Testbrowsern. Der WebKit-Test ohne Web Audio prüfte zusätzlich den Betrieb ohne Ton.
- **Fehlgeschlagen** · Ein Möbel konnte während des Anlaufens entfernt werden. Ein während des Einfüllens gespülter Napf füllte sich erneut. **Bestanden** · Der Nachtest blockierte das Entfernen, führte Ted zum vorhandenen Ziel und stoppte den Guss beim Spülen. Auch der Wechsel zum Fotomodus und das Ausblenden beendeten eine Platzierungsvorschau.
- **Fehlgeschlagen** · Nach der Erweiterung des Klingelball-Ereignisses besuchte Ted im reproduzierbaren 30-Minuten-Lauf nur fünf Räume. **Bestanden** · Die Entscheidung bezieht jetzt unbesuchte Räume ein. Bei gleichem Startwert erreichte Ted alle sechs, kein Weg dauerte länger als 40 simulierte Sekunden.
- **Fehlgeschlagen** · Die erste Zählung geladener Geometrien schwankte zwischen 140 und 141 bei unterschiedlichem Verschmutzungsgrad und Flugzeitpunkt der Vögel. **Bestanden** · Die Vergleichsmessung hält beides konstant und zählt zusätzlich die Geometrien im Szenengraphen. Die Werte waren über vier Durchgänge stabil.
- **Fehlgeschlagen** · In der Bildserie zur Gesichtswäsche hob Ted auch die Stützpfote an. **Bestanden** · Die zusätzliche Höhe gilt jetzt nur für die putzende Pfote. Der erneute Durchlauf bei vier Zeitschritten und die Bildserie zeigen die andere Pfote am Boden. Die Prüfung der Gegenpfote steht in [visuals.py](tests/visuals.py).

### Wiederholen

Aus dem Stammverzeichnis von spasswebsite in PowerShell mit Node, Python, Playwright und lokalem Chrome. Prüfbilder ausserhalb der Website ablegen. Für den Kontaktbogen wird zusätzlich Pillow benötigt.

    foreach ($test in Get-ChildItem nintenteds/tests -Filter '*.test.mjs') {
        node $test.FullName
        if ($LASTEXITCODE -ne 0) { throw $test.Name }
    }
    python -B nintenteds/tests/browser.py --output ../Ted-Vergleich/browser
    python -B nintenteds/tests/visuals.py --output ../Ted-Vergleich/views
    python -B nintenteds/tests/session.py --output ../Ted-Vergleich/session
    python -B nintenteds/tests/portraits.py --output ../Ted-Vergleich/fotoposen --size 1600
    python -B nintenteds/tests/gesture_review.py --output ../Ted-Vergleich/gesten
    python -B nintenteds/tests/tail_review.py --output ../Ted-Vergleich/schwanz
    python -B nintenteds/tests/motion_review.py --output ../Ted-Vergleich/ablauf
    python -B nintenteds/tests/atlas.py --output ../Ted-Vergleich/bewegungen
    python -B nintenteds/tests/mobile_touch.py --output ../Ted-Vergleich/mobil/final
    python -B nintenteds/tests/mobile_resume.py --output ../Ted-Vergleich/mobil/lifecycle
    python -B nintenteds/tests/decorate.py --output ../Ted-Vergleich/einrichten
    python -B nintenteds/tests/shop.py --output ../Ted-Vergleich/einkauf
    python -B nintenteds/tests/furnishings.py --output ../Ted-Vergleich/wohnung
    python -B nintenteds/tests/limb_views.py --output ../Ted-Vergleich/pfoten
    python -B nintenteds/tests/album.py --output ../Ted-Vergleich/album
    python -B nintenteds/tests/album.py --webkit --output ../Ted-Vergleich/album
    python -B nintenteds/tests/rain.py --output ../Ted-Vergleich/regen
    python -B tests/catalog-browser.py

### Dateien

- Neue Laufzeit unter [nintenteds](./) mit index.html, style.css, main.js und den Modulen in [core](core/), [ted](ted/), [rooms](rooms/), [toys](toys/) und [ui](ui/). Die 25 Tondateien liegen unter [assets/audio](assets/audio/).
- Neue Dokumentation in README.md, PLAN.md, TED_REFERENCE.md und AUDIO.md. [Werkzeuge](tools/) und [Prüfungen](tests/) sind vom normalen Spiel getrennt.
- Zwei neue Cover in [Originalgrösse](../assets/thumbnails/nintenteds.webp) und [Kleinformat](../assets/thumbnails/720/nintenteds.webp).
- Ergänzt wurden [index.html](../index.html), [tests/catalog-browser.py](../tests/catalog-browser.py), [GAME_REFERENCES.md](../GAME_REFERENCES.md), [GAME_DESIGN.md](../GAME_DESIGN.md), [ASSET_GUIDE.md](../ASSET_GUIDE.md) und [CHARACTERS.md](../CHARACTERS.md).
- Die lokale Prüfgalerie mit Kontaktbogen, Bildpaaren, Ansichten, Serien, Messdateien und detailliertem Dateiverzeichnis liegt ausserhalb des Repositories. Die Originalbilder werden für das Spiel nicht benötigt.

## Prüfungen der vorigen Fassung

**Gesicht und Fotoposen.** In [TED_REFERENCE.md](TED_REFERENCE.md) sind Quellen, Gesichtsmerkmale und die Zuordnung der Gelenke beschrieben. Das [Atelier](tools/posen.html?id=15) lädt dasselbe Modell wie das Spiel. Der [Browsertest](tests/portraits.py) erstellte für jedes der 33 Motive eine Aufnahme mit 1’000 Pixeln an der längeren Seite. Geprüft wurden Kamera, Format, Auswahl, Wechsel über die fehlende Nummer 14, Drehen, Zoom, Licht, Rücksetzen und Atmung. Die Fotovorlagen gehören ausschliesslich zur lokalen Vergleichsgalerie. In der Galerie legt **Bilder übereinanderlegen** das Foto und die 3D-Ansicht bei gleichem Bildformat übereinander. Der Regler verändert die Deckkraft. Eine pixelgenaue Übereinstimmung ist bei verdeckten Körperteilen und ohne Kamerakalibrierung nicht nachweisbar.

**Bewegungsprüfung.** Die [sechs Folgen](tests/motion_review.py) zeigen Rückenlage, Seitenlage, Aufstehen, Gehen, Federfang und Gesichtswäsche jeweils aus zwei Richtungen. Auf 985 simulierte Schritte bei 60 Hz kommen 566 gespeicherte Bilder. Der tiefste gemessene Punkt am Rumpf lag in Rückenlage 6,59 mm, in Seitenlage 6,55 mm und bei der Gesichtswäsche 1,81 mm über der Unterlage. Die Pfotenmitten blieben in voller Rückenlage mindestens 283 mm hoch. Die im Gehen belasteten Pfoten verschoben sich im Messabschnitt um 0 mm. Die Werte beziehen sich auf das Modell in einer separaten Szene. Einzelfasern, Schnurrhaare und kleine Gesichtsdetails sind von der Bodenprüfung ausgenommen.

Bei der zweiten der drei Rückenlagen in einer 24-Sekunden-Folge wechselten zunächst die Ziele der beiden Hinterbeine. Nach einer festen Links-rechts-Zuordnung blieb beim Zurückdrehen ein kleinerer Sprung. Jetzt löst Ted die alte Haltung innerhalb von 0,44 Sekunden. In der [erneuten Messung](tests/motion_review.py) mit 1’441 Zeitpunkten sank die grösste Pfotenbewegung in einem Schritt von 152,73 auf 37,22 mm. Die grösste Änderung des Bewegungsvektors sank von 143,83 auf 15,23 mm. Die Grenzen für Sprünge und Bodenkontakt wurden in allen sieben Abläufen eingehalten. Sie dienen dem Auffinden technischer Fehler. Für eine Bewertung der Bewegung wie beim echten Ted fehlen zeitlich zusammenhängende Aufnahmen.

**Spielbetrieb.** Acht Node-Testdateien mit 46 bestandenen Prüfungen. Der [Bewegungsbogen](tests/atlas.py) enthält alle 90 Werkstatteinträge. [Ansichten und Serien](tests/visuals.py) umfassen 129 Bilder. In vier Durchgängen mit 112 begonnenen und abgebrochenen Beschäftigungen sowie 24 Ansichtswechseln blieben je Durchgang 141 Geometrien im Szenengraphen, 139 im Renderer, 26 Texturen und 26 Programme. Dies ist eine Stichprobe für das Freigeben von Ressourcen.

**Einrichten.** Alle 15 Varianten für Sofa-Wand, Futterplatz und Schlafzimmerfenster wurden eingesetzt und als Bild erfasst. Nach erneutem Laden blieben f55, f60 und f65 erhalten. Beim Tausch bleibt die alte Variante im Besitz. Der [Einkaufstest](tests/shop.py) prüft Kauf, Wechsel, Bestandsfilter und Abbuchung. Die [Raumprüfung](tests/furnishings.py) kontrolliert unter anderem die belegte Fensterliege und das Ausblenden von Hindernissen.

**Album.** Die [Speicherprüfung](tests/album.py) las sechs, sechs und ein Bild aus einem Album mit 13 Fotos. Blättern und Hinzufügen benötigten keinen Abruf aller Bilder. Bei 99 Fotos hatte von zwei gleichzeitigen Schreibvorgängen genau einer Erfolg. Exakt 64 MiB waren zulässig, ein zusätzliches Byte wurde abgelehnt. Sicherung, Rückimport, beschädigte PNG-Daten und das Rückgängigmachen eines abgebrochenen Imports wurden in Chrome und Playwright-WebKit 26.6 unter Windows geprüft. Chrome las zusätzlich frühere Blob-Einträge. Datenbankversion und Sicherungsformat bleiben erhalten.

**Touch und Wiederaufnahme.** In Chrome wurden alle acht Spiele mit simulierten Berührungen bis zur Wertung gespielt. Die Ergebnisse in Menüfolge waren 86, 60, 10, 3, 14, 100, 1 und 1. Drei abgebrochene Berührungen, Zweifingergeste und Stirntreffer wurden protokolliert. Bei den Zusatzprüfungen ab 320 × 568 und mit simulierten Bildschirmrändern von z. B. 47 Pixeln oben und 34 unten lagen alle geprüften Tasten im sichtbaren Bereich. Ein Dialog unterbrach die Runde und gab sie wieder frei. Der Testbrowser meldete den zweiten Tab weiterhin sichtbar. Eine Unterbrechung durch das Betriebssystem ist damit ungeprüft. Nach Verbindungsfehlern beim parallelen Start lokaler Module nutzt der Testserver HTTP/1.1 und eine längere Warteschlange.

**Ton.** Bei 68 cm simuliertem Abstand sank der Spitzenbetrag des Schnurrens von 0,789 auf 0,700 bei ähnlichem Effektivwert. Im Belastungstest gab es keine übersteuerten Kanalwerte. Alle 55 Ereignisse, die acht Beispiele und die vier Hörpositionen sind in der [Klangdokumentation](AUDIO.md) beschrieben. Eine Hörabnahme auf echten Geräten ist offen.

## Messungen der vorigen Fassung

Chrome 159 unter Windows, ANGLE mit Direct3D 11 und AMD Radeon 740M. Wohnzimmer, Folgeansicht, automatische Qualitätswahl auf Hoch, je 3,4 Sekunden nach dem Einlaufen. Die Puffer entsprachen der Fenstergrösse. Je 102 Geometrien und 17 Texturen waren im Renderer geladen.

| Fenster | Bilder pro Sekunde | Zeichenaufrufe | Dreiecke |
| --- | ---: | ---: | ---: |
| 390 × 844 | 60,03 | 132 | 148’246 |
| 1024 × 768 | 60,01 | 138 | 149’576 |
| 1920 × 1080 | 60,00 | 141 | 152’560 |

Im [längeren Durchlauf](tests/rain.py) im Spielzimmer bei Regen standen zwei zusätzliche Brunnen und zwei Lampen. Ted ruhte, die automatische Verhaltenswahl war deaktiviert. Bei 844 × 390 CSS-Pixeln mit Pixeldichte 2 erfasste der Test in 65,01 Sekunden 3’901 Bilder mit durchschnittlich 60,00 Bildern pro Sekunde. Im langsamsten Messintervall waren es 59,97. 95 Prozent der Bildabstände betrugen höchstens 19,0 ms. Der längste einzelne Abstand betrug 25,0 ms. Das sind Desktop-Messwerte bei simulierter Mobilansicht.

## Offene Prüfungen

1. Eine Person, die Ted kennt, sollte Gesicht und Körper im Vergleich zu den Originalen ohne Beschriftung beurteilen. Beim Drehen verdienen verdeckte Beine, Übergänge am Hals, an der Schulter und an der Tischkante besondere Aufmerksamkeit.
2. Die 90 Einträge enthalten Varianten und Kombinationen. Nicht jeder Wechsel zwischen jeder möglichen Beschäftigung wurde einzeln abgenommen. Eine echte Bewegungsaufnahme könnte insbesondere Lauf, Sprünge und Verlagerung des Gewichts genauer belegen.
3. Kopfhörer, Telefonlautsprecher und ein reales Mikrofon sowie ein schwächeres Android-Gerät und ein iPhone stehen für den praktischen Test aus. Dazu gehören auch Sperren und Wiederaufnahme, echter Speichermangel und Langzeitbetrieb.
4. Spielstand, private Referenzfotos und die lokale Vergleichsgalerie bleiben auf dem jeweiligen Gerät. Bei Veröffentlichungen nur die betroffenen Spieldateien mit dem aktuellen Hauptzweig abgleichen.
