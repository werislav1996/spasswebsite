# Nassfutter Sports

[Spiel öffnen](index.html) · [Spielszenen mit Ton](previews/spiel.mp4) · [Sportkommentar](previews/hoerprobe.mp3) · [Duellsprüche](previews/duelle.mp3) · [Klang und Bedienung](FEINSCHLIFF-PLAN.md) · [Entwicklungsplan](PLAN.md) · [Steuerung und Prüfergebnisse](SPIELGEFUEHL-PLAN.md) · [Zum Katalog](../index.html)

![Vier Athleten im Hauptmenü](previews/menue.jpg)

Am selben Bildschirm treten zwei bis vier Personen in fünf Sportarten an. Zum Üben gibt es ein Einzeltraining. Wählt zuerst die Sportart und dann die Spielerzahl. Tippt auf ein Gesicht, um die Figur zu ändern. Zu viert könnt ihr die Figuren direkt tauschen. Leere Namensfelder übernehmen den Figurennamen. **Weiter** zeigt die Bewegung mit eurer Figur. **Direkt starten** überspringt die Erklärung. Die Gruppe bleibt beim Sportwechsel erhalten. Der Schalter **Solo** wechselt zum Training mit eigener Figurenwahl. Im Spiel pausiert die Taste oben rechts. Über die Pause kommt ihr zu Nassfutter Studios zurück.

[Aufstellung](previews/figuren.jpg) · [Figuren tauschen](previews/auswahl.jpg) · [Hörvergleich zum Entwurf](HOERVERGLEICH.html)

Die [frühere Videovorschau](previews/spiel.mp4) zeigt den Stand vor der Überarbeitung des Tons und der Oberfläche mit Bowling, Baseball, Boxen und dem Podest. Sie wurde mit Testgesten im Browser aufgenommen. Die Einblendungen sind für das Video vereinfacht, das Anzählen ist gekürzt.

## Start

Im Hauptverzeichnis von `spasswebsite` einen statischen HTTP-Server starten, beispielsweise mit `python -m http.server 8000 --bind 127.0.0.1`. Dann [die lokale Spielseite](http://127.0.0.1:8000/nassfutter-sports/index.html) öffnen. Der Katalog und das Spiel funktionieren auch unter einem GitHub-Pages-Unterpfad. Ein Browser mit WebGL 2 ist erforderlich.

Das Spiel lädt ES-Module über HTTP. Ein Doppelklick auf die Datei reicht nicht. Alle Laufzeitdateien liegen im Repository. Für die erste Auswahl einer Sportart muss deren Modul vom Server erreichbar sein. Auch die optionalen MP3-Dateien für die jeweilige Sportart und die Siegerehrung lädt das Spiel beim ersten Bedarf. Bereits geladene Module und Sprachdateien bleiben in derselben Sitzung verfügbar. Es gibt keinen Offline-Installer und keinen Service Worker.

## Kommentar

Im Hauptmenü unter **Einstellungen** spielt **Hörprobe** bei jedem Tippen eine andere Szene ab. **Bissig** ist voreingestellt. Nach dem Sportausruf folgt gelegentlich eine Spitze. **Nur Rufe** lässt die Nachsätze weg. **Aus** schaltet die Stimme ab. Unter **Mischung** gibt es eigene Regler für Musik, Treffer, Publikum und Menütöne. Stimme und Untertitel stehen direkt in den Einstellungen. Das Lautsprechersymbol schaltet den gesamten Ton stumm und stellt die vorherige Mischung wieder her.

[Wie die Ansagen und Effekte entstehen](SOUND.md)

## Gesten und Regeln

| Disziplin | So spielt ihr | Umfang |
| --- | --- | --- |
| [Bowling](previews/bowling.jpg) | Mit den Pfeilen den Start verschieben. Quer ziehen und loslassen, um die Linie auszurichten. Zurückziehen und nach vorn wischen. Das Tempo bestimmt die Geschwindigkeit, ein Bogen am Ende den Drall. Die Kugel greift auf den letzten Metern stärker. Im Training bleibt die letzte Spur in Gelb sichtbar. Die Anzeige nennt Eintrittswinkel und verbliebene Pins. | 3 oder 10 Frames. Die Anzeige bucht den Bonus nach den nötigen Folgewürfen. Im Schlussframe gibt es bei Spare einen und bei Strike zwei Zusatzwürfe. |
| [Tennis](previews/tennis.jpg) | Der gelbe Name zeigt, wer spielt. Zum Gegner oder nach oben aufschlagen. Das gelb umrandete Feld ist das Ziel. Wenn der Ring grün wird, zum Gegner wischen. Die Figur läuft und holt selbst aus. Schräg wischen platziert den Ball. Bei diagonalen Wischern gehen die beiden Zielrichtungen stufenlos ineinander über. Ein langer Wisch nach oben spielt einen Lob, abwärts entsteht Slice. | Ein Spiel oder zwei bzw. drei gewonnene Spiele. Zwei Fehler kosten einen Punkt. Bei 40 beide braucht es zwei Punkte Vorsprung. Im Doppel bedienen Person 1 und 2 die oberen, Person 3 und 4 die unteren Zonen. Die linke und rechte Spalte bilden je ein Team. |
| [Golf](previews/golf.jpg) | Quer zielen und loslassen. Schläger wählen, neu ansetzen, nach hinten ausholen und durchziehen. Beim Ausholen seht ihr die geschätzte Flugweite oder die Puttstrecke. Unten loslassen übt den Schwung ohne Schlag. Beim Putten zeigt ein Pfeil das seitliche Gefälle. Im Training berechnet die Punktlinie beim Ausholen die ersten Meter des Putts. | Drei oder neun Löcher. Wer am weitesten entfernt liegt, ist zuerst dran. Wasser und Aus kosten einen zusätzlichen Schlag und führen zur letzten Position zurück. Nach zehn Schlägen ohne Loch wird mit elf gewertet. Weniger Schläge gewinnen. |
| [Baseball](previews/baseball.jpg) | Links Wurfart wählen, zum Zielen in die linke Hälfte tippen und dann wischen. Rechts wischen, sobald die Zone grün wird. Die erste deutliche Bewegung bestimmt den Treffzeitpunkt. Bis zu 150 ms Ausschwingen zählen noch für die Flugrichtung. Die Wischrichtung steuert die Platzierung, das Timing vor allem die Schlagqualität. Am Rand des Zeitfensters kann sich der Schlag stark verziehen. Auf eine Wiederholung tippen, um sie zu überspringen. | Eine oder standardmässig drei Runden mit je zwei Halb-Innings. Vier Balls ergeben einen Walk. Drei Strikes ergeben ein Aus. Bei drei Aus wechseln die Rollen. Bei einem Bodenball kann die Abwehr erst zur zweiten und dann zur ersten Base werfen und zwei Aus erzielen. Gleich viele Runs sind ein Unentschieden. |
| [Boxen](previews/boxing.jpg) | Pro Hälfte links oder rechts tippen. Unten zielt ihr zum Körper. Halten deckt. Zum Lösen der Deckung einfach loslassen. Der Balken zeigt die Ausdauer. Nach einem Block habt ihr 0,45 Sekunden für einen Kontertreffer. Zur Mitte wischen für einen Haken, nach oben für einen Aufwärtshaken und nach aussen zum Ausweichen. Beim Anzählen schnell tippen. | Drei Runden zu 60 Sekunden. Deckung kostet Kraft. Niederschläge zählen für die Punkte. Beim dritten Niederschlag folgt der technische K. o. Bei einem Ausscheidungskampf lösen weniger Niederschläge und nötigenfalls Verlängerungen den Gleichstand. |

Maus und Touch verwenden denselben Gestenverlauf. Für gleichzeitiges Spielen eignet sich ein Multitouch-Bildschirm oder eine Tastatur. Im Querformat sind die Eingabefelder an den Namen erkennbar. Das Drehen ins Hochformat oder Verlassen des Tabs pausiert ein laufendes Spiel. Zum Weiterspielen wieder quer drehen und die Pause ausdrücklich verlassen.

### Tastatur

Links gelten **A S D F G**, rechts **J K L Ö H**. Statt Ö funktioniert auch die Semikolontaste. Für die unteren beiden Doppelzonen gelten **Q W E R T** und **Y U I O P**. Die mittlere Taste jeder Gruppe erzeugt einen geraden Wisch, die Nachbartasten lenken ihn seitlich ab. Halten erhöht die Stärke. Die Leertaste spielt links. Beim Baseball wirft D und L schlägt. Beim Boxen stehen die fünf Tasten jeder Gruppe der Reihe nach für Deckung, Haken, Gerade, Aufwärtshaken und Ausweichen. Esc öffnet und schliesst die Pause.

### Turniere und Training

Bei Duellen spielen drei Personen eine Runde gegeneinander. Zu viert bietet Tennis zusätzlich Doppel. Baseball spielt jeder gegen jeden. Beim Boxen folgen auf zwei Halbfinals das Spiel um Platz drei und der Final. In einer Rundentabelle gibt es drei Punkte für einen Sieg, einen für ein Unentschieden.

In der **Nassfutter Meisterschaft** treten alle in Bowling, Tennis, Golf, Baseball und Boxen an. Die Kurzform verwendet einen Schlussframe, ein Tennisspiel, ein Loch, ein Inning und eine Boxrunde zu 30 Sekunden. Beim Golf spielen alle dieselbe Bahn. Nach einer gewerteten Golfpartie kommt im nächsten Cup die nächste der neun Bahnen an die Reihe. Nach Bahn neun geht es wieder bei Seeblick los. Die Platzierungen bringen 5, 3, 2 und 1 Punkt. Gleiche Plätze teilen die Summe der belegten Ränge. Ein geteilter erster Rang zählt für alle Erstplatzierten als Disziplinsieg. Bei Gleichstand zählen zuerst die Disziplinsiege. Bleibt die Spitze gleichauf, wirft jede betroffene Person einmal im Bowling. Sind erneut mehrere vorn, wiederholen nur diese das Stechen.

Im Training gibt es freie Würfe und Spare-Aufgaben, eine Ballmaschine mit Zielkreis, Driving Range und Putten, Schlag- und Home-Run-Training sowie Boxsack und Reaktionssignale. Mit «Gleicher Ball» lässt die Ballmaschine dieselbe Flugbahn und dasselbe Ziel stehen. Das Putttraining wechselt zwischen 4, 2, 6 und 8 Metern. Training läuft bis zum Verlassen über die Pause. Es verändert keine Rekorde.

## Reaktionen im Spiel

Die Figuren verlagern beim Ausholen das Gewicht. Knie und Ellbogen richten sich nach Fuss- und Handposition aus. Beim Tennis bereiten sich die Figuren mit einem kleinen Sprung vor und laufen mit seitlichen Schritten zum Ball. Bei knappen Fehlschlägen, Überraschung und Erleichterung ändern sich Blick, Kopfhaltung und Arme. Beim Bowling folgt nach dem Pinfall ein kurzer Blick auf die Reaktion. Beim Boxen gehen die Figuren nach einem Niederschlag zu Boden und können durch Tippen wieder aufstehen.

Auf dem Podest hat jede Figur eine eigene Geste. Bei einem Einzelduell mit den beiden Standardnamen kennt der Sprecher den Gewinner und die unterlegene Figur. Bei einer direkten Revanche wird derselbe Nachsatz für mindestens eine Minute gesperrt.

## Technik und Daten

- [main.js](main.js) besitzt die einzige Animationsschleife, Pausen, Wechsel und Auswertung. Physikschritte dauern 1/120 Sekunde, der Nachholzeitraum ist auf 0,1 Sekunden begrenzt. Die fünf Module in [sports](sports/) werden bei Spielstart dynamisch geladen.
- [world.js](core/world.js) kapselt Three.js r180, Kamerafahrten, Auflösungsgrenzen, Licht, Instanzen und Szenenfreigabe. Gemeinsame Grundkörper, Kopfgeometrien und Porträts bleiben erhalten. Arenen geben individuelle Texturen, Geometrien, Materialien und Instanzpuffer beim Wechsel frei.
- [athlete.js](characters/athlete.js) baut Sportkleidung, Geräte, Arme, Beine und Reaktionen um die vorhandenen 3D-Köpfe aus MARTIN & TED. Die vier lokalen Originalporträts liefern die Gesichtstexturen. Anatomie und Kleidung verändern die Spielwerte nicht.
- [input.js](core/input.js) trennt Zeiger über ihre IDs und verwirft abgebrochene Gesten. [audio.js](core/audio.js) erzeugt Musik und Effekte mit Web Audio nach einer Eingabe.
- [competition.js](core/competition.js) berechnet Paarungen, Rang und Punkte. Der Browser speichert Grafik und Ton unter `nfs.1.options`, Statistiken pro Figur unter `nfs.1.stats` und die nächste Golfbahn für den Cup unter `nfs.1.cup`. Namen und laufende Spiele bleiben im Arbeitsspeicher. Das Zurücksetzen der Statistik verlangt eine Bestätigung. Andere Spiele behalten ihre Daten.

## Prüfungen

Im Repository-Hauptverzeichnis ausführen. Die Browserprüfungen verwenden Python und Playwright. Standard ist installiertes Chrome. Mit der Umgebungsvariable `SPORTS_BROWSER` lässt sich auch `firefox` oder `chromium` wählen. Die Tests starten einen temporären HTTP-Server und einen frischen Browserkontext.

```text
node --test nassfutter-sports/tests/rules.mjs
python nassfutter-sports/tests/browser.py
python -B nassfutter-sports/tests/lineup.py
python -B nassfutter-sports/tests/sound.py
python -B nassfutter-sports/tests/field.py
python -B nassfutter-sports/tests/controls.py
python nassfutter-sports/tests/browser.py contacts
python nassfutter-sports/tests/browser.py cup
python nassfutter-sports/tests/browser.py league
python nassfutter-sports/tests/browser.py long
python tests/catalog-browser.py
```

Die Browserprüfung nutzt Maus, Tastatur und emulierte Berührungen. Chromium sendet mehrere Finger über CDP. Firefox prüft gleichzeitige Gesten am Eingabepunkt des jeweiligen Spiels. [lineup.py](tests/lineup.py) prüft zusätzlich die Sportwahl ab 640 × 360, die Namensfelder sowie den Wechsel zwischen Gruppe und Solo. Sie öffnet die fünf Sportarten mit zwei, drei und vier Personen. Die Ansichten umfassen 667 × 375, 844 × 390, 915 × 412, 1024 × 768, 1920 × 1080 und 390 × 844. Für lange Abläufe ergänzt der Test nur die HTTP-Antwort von main.js um eine Testuhr. Er sendet Gesten und führt die echten Simulationsschritte zwischen den Eingaben aus. Der Test setzt keine Ergebnisse. Diese Läufe sind keine Echtzeitmessung.

[controls.py](tests/controls.py) misst zusätzlich im Testbrowser die Eingabefenster und tatsächlichen Landungen. Für die Zeitreihen setzt es vor jeder Messung ein frisches Tennisspiel auf. Im Doppel spielt es zwei Spiele ohne Zurücksetzen und erfasst die empfangenden Zonen. Die Messfunktionen werden nur im lokalen Testserver ergänzt.

Mit `SPORTS_SHOTS` lässt sich ein Ausgabeordner für Prüfaufnahmen angeben. `python nassfutter-sports/tests/browser.py previews` erzeugt die acht eingebundenen Spielansichten. `python -B nassfutter-sports/tests/cover.py` rendert die Titelansicht als zwei WebP-Katalogbilder.

## Grenzen

Die Physik ist für kurze gemeinsame Partien ausgelegt. Beim Bowling werden Kontakte der Kugel und der kippenden Pins in der Bahnebene simuliert. Tennis verwendet automatisches Zulaufen und ein Zeitfenster am Schläger. Die Baseballabwehr berechnet die Aufteilung am voraussichtlichen Landepunkt und spielt die Würfe bis zum Empfänger aus. Für die Läufer gilt eine gemeinsame Zeit pro Base. Steals, manuelle Laufentscheidungen und individuelle Tags fehlen. Golf verwendet ein vergrössertes Fanggebiet am Loch. Die Körper sind stilisierte Interpretationen der Figuren. Die Sportplätze sind prozedural gebaut.

Die aktuelle Version wurde mit Firefox 155 unter Windows geprüft. Der Start von Chrome und Chromium scheiterte auf diesem Testsystem vor dem Laden der Spielseite. Die emulierten Formate belegen keine Bildrate und kein Touch-Verhalten auf echten iPhones, Android-Geräten oder Tablets. Safari, die 30/60-FPS-Ziele und eine Live-Auslieferung über GitHub Pages benötigen eine separate Geräte- bzw. Veröffentlichungsprüfung.
