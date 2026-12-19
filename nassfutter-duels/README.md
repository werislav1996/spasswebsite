# Nassfutter Duels

[Spiel öffnen](index.html) · [20 Bildfolgen](previews/kontakte/index.html) · [Physik und Abnahme vom 19. Dezember](ABNAHME.md) · [Bildgalerie](previews/index.html) · [Posenprobe](characters/index.html) · [Vier Stimmen anhören](previews/stimmen.mp3) · [Ton und Herkunft](TON.md) · [Prüfstand](PLAN.md) · [Illustrationen und Bildquellen](assets/BILDER.md)

Zwei Personen spielen am selben Smartphone. Legt es zwischen euch. Platz 1 in Mint sitzt unten, Platz 2 in Koralle oben. Über das Porträt könnt ihr die Figur und den Namen ändern. Die Farben bleiben beim Sitzplatz. Martin und General Ted beginnen als Standardpaar.

Eine Spielkarte öffnet Regeln und Schauplätze. «Spiel starten» beginnt die Partie. «Zufallsspiel» wählt Spiel und Ort direkt. Über die Pausentaste an jedem Ende könnt ihr weiterspielen oder ohne Wertung abbrechen. Pro entschiedenem Minispiel gibt es genau einen Punkt. Ein Remis zählt für niemanden. Der Gesamtstand bleibt bei Revanchen und Spielwechseln erhalten. «Neue Begegnung» und «Begegnung beenden» verlangen vor dem Zurücksetzen eine Bestätigung.

## Bedienung

- Airhockey, Pong, Tauziehen und Quickdraw verwenden die beiden Bildschirmhälften gleichzeitig. Jeder Platz hat einen aktiven Finger. Ein Ring mit Sitzfarbe und Nummer folgt ihm. Das Überqueren der Mitte überträgt den Finger nicht an den anderen Platz.
- Bei Zugspielen bedient der aktive Platz das gemeinsame Feld. Die helle Leiste zeigt den Zug an. Während ein Spielzug ausgewertet wird, ist sie abgedunkelt. Bei Münzen, Billard, Schiffe versenken, Bombenentschärfung und den Flugspielen dreht sich die Sicht. Vier gewinnt behält die Fallrichtung bei.
- Bei Tic-Tac-Toe, Vier gewinnt, Seefunk und dem Koffer gilt ein Tipp beim Loslassen. Das gilt auch für den Billardknopf «Stoss». Bei einer Drehung oder Pause wird eine noch gehaltene Geste verworfen. Ein bereits abgefeuerter Pfeil oder Schuss bleibt im Spiel.
- Maus und Touch verwenden dieselben Ziele. Am Rechner steuert Platz 1 mit WASD und Leertaste, Platz 2 mit Pfeiltasten und Enter. In Zugspielen bewegen die Richtungstasten einen Kreis. Für Ziehgesten die Aktionstaste gedrückt halten. Escape pausiert.
- Panzerduell und Bogenschützen haben eine grössere Seitenansicht im Querformat. Beim Panzer nach rechts oben ziehen. Beim Bogen nach links unten spannen. Die gestrichelte Linie zeigt den ersten Flugabschnitt.
- Beim Billard ist Mint voll und Koralle gestreift. Ziel antippen, mit + oder − feinjustieren, auf dem Balken die Kraft einstellen und «Stoss» drücken. Nach einem Foul erst die Weisse platzieren und bestätigen. Wer Schwarz zu früh, mit Foul oder zusammen mit der Weissen versenkt, verliert.

## Stimmen und Siegerehrung

Bei der Figurenwahl, in der Spielvorschau und auf dem Podest hört ihr die eingeblendeten Sprüche. Im Ergebnis antworten die beiden Figuren nacheinander. Tippt eine Figur an, um ihren Satz erneut zu hören. Revanche und Spielwechsel sind sofort möglich. Unter **Einstellungen** könnt ihr mit **Stimmprobe** alle vier Stimmen durchgehen. **Sprachkommentare** schaltet die Sätze ein oder aus, **Figuren** regelt auch die übrigen Reaktionslaute. Alle Texte bleiben sichtbar.

Martin feiert mit zwei Sprüngen und einem Burger. Nach der Niederlage schüttelt er den Kopf und hält eine leere Tüte hoch. Diana stemmt die Hand in die Hüfte, reisst eine Medaille hoch oder verschränkt die Arme. Lara verbeugt sich mit einer Sternengeste oder reagiert mit einem skeptischen Kopfschütteln. Ted jubelt mit den Pfoten und trägt als Sieger eine Krone. Nach einem Fehlschlag legt er die Ohren an, faucht und schlägt mit dem Schwanz. Beim Remis reagieren beide überrascht.

Die [Bewegungsabläufe](characters/motion.js) führen Blick, Kopf, Schultern und Hände zwischen den Posen. Die im jeweiligen Spiel vorgegebenen Griffpunkte haben Vorrang. Nach dem Loslassen folgen Handgelenk und Schulter der Aktion. Am Queue, bei den Marken und beim Schnippen zeigt eine Nahaufnahme den Griff. Die Reaktion auf einen Treffer und der anschliessende Jubel sind zeitlich getrennt. Die [Podestanimation](characters/ceremony.js) verwendet dieselbe Animationsschleife wie das Spiel. Die Systemeinstellung für reduzierte Bewegung zeigt die Endposen direkt und unterdrückt Schmuckpartikel im Spiel.

## Spiele, Figuren und Schauplätze

Die Ortsnamen öffnen die zugehörigen Screenshots. Die Spieldateien verlinken auf die jeweiligen Regeln. In jedem Ordner beschreibt `levels.js` das feste Layout.

| Spiel | Schauplätze | Figuren und Bewegung | Entscheidung und Klang |
| --- | --- | --- | --- |
| [Airhockey](games/airhockey/game.js) | [Nachtschicht](previews/airhockey0.jpg), [Doppelpass](previews/airhockey1.jpg) | Die Hand führt den Schläger am ausziehbaren Griff. Die Figuren verfolgen den Puck. | Bis fünf Tore. Freier Mittelweg auf Metall oder symmetrische Rückpraller für Bandenschüsse. Luftgeräusch, Bande, Schläger, Tor. |
| [Pong](games/pong/game.js) | [Röhrenclub](previews/pong0.jpg) | Beide Hände führen den Leuchtbalken. Knappe Treffer lösen eine Schreckreaktion aus. | Sieben Punkte. Schnitt über die Bewegung, Winkel über den Treffpunkt. Zwei Schlägerstimmen und Retro-Impulse. |
| [Tic-Tac-Toe](games/tictactoe/game.js) | [Kaffeepause](previews/tictactoe0.jpg) | Eine Hand setzt Gesichter mit runden und eckigen Rahmen aufs Papier. | Drei in einer Linie auf dem karierten Blatt. Papier, Bleistift und Aufsetzen der Marke. |
| [Fingerfussball](games/fingerfootball/game.js) | [Quartierplatz](previews/fingerfootball0.jpg), [Hallenpokal](previews/fingerfootball1.jpg) | Gesichter, Trikotnummern und Wappen. Beide Trainer verfolgen den Ball. | Drei Tore. Dreiecke auf Rasen oder Rauten mit vier Steinen und schrägen Hallenbanden. Ballkontakt, Pfiff und Tor. |
| [Panzerduell](games/tanks/game.js) | [Jurapass](previews/tanks0.jpg), [Kieswerk](previews/tanks1.jpg), [Hafenbecken](previews/tanks2.jpg) | Individuelle Panzer, Luken, Rückstoss, Ducken, Russ und weisse Fahne. | Grat überfliegen, Erdwälle und Deckung abtragen oder Kisten am Wasser treffen. 100 Strukturpunkte und höchstens 40 Schaden. Abschuss, Wasser und Aufprall. |
| [Münzschubsen](games/coins/game.js) | [Stammtisch](previews/coins0.jpg), [Kegelstube](previews/coins1.jpg) | Persönliche Prägung, Rand und Handbewegung an der Startmünze. | Vier Versuche pro Platz. Auf Eiche direkt zur Kante, im zweiten Raum um zwei Stifte. Gleiten, Metallklang und Absturz. |
| [Tauziehen](games/tugofwar/game.js) | [Dorffest](previews/tugofwar0.jpg) | Beide Hände oder Pfoten greifen das Seil. Beine spreizen, Körper rutschen und kippen beim Verlieren. | Zwei Rundensiege. Fahne über die Linie ziehen oder nach zwölf Sekunden vorne sein. Schritte, Seilknarren und Pfiff. |
| [Quickdraw](games/quickdraw/game.js) | [High Noon](previews/quickdraw0.jpg) | Hut, Holster, Halstuch und Spielzeugrevolver mit Fähnchen. Beim Verlieren fliegt der Hut. | Beide bereit, dann 1,5 bis 4,5 Sekunden warten. Unter 25 ms Differenz wird wiederholt. Drei Siege. Gitarrenton, Glocke und Schuss. |
| [Schiffe versenken](games/battleships/game.js) | [Seefunk](previews/battleships0.jpg) | Admiralsmützen, Fernglas und Funkgerät. Trefferreaktionen richten sich nach abgegebenen Schüssen. | Vier automatisch platzierte Schiffe auf jeder 7×7-Karte. Die Zielwahl lässt sich vor dem Feuern ändern. Radar, Funk und Wasser. |
| [Vier gewinnt](games/connectfour/game.js) | [Werkbank](previews/connectfour0.jpg) | Hand am Einwurf, Gesichtsmarken, Reaktionen auf drohende Reihen und Hebel bei Revanche. | Vier in einer Linie. Das Brett bleibt fest, alle Steine fallen zur mintfarbenen Seite. Holzklang nach Fallhöhe und Auswurf. |
| [Billard](games/billiards/game.js) | [Club 13](previews/billiards0.jpg) | Die Figur folgt der Stosslinie am Tischrand, führt den Queue und verfolgt die Kugeln. Ted benutzt einen kürzeren Queue. | Vier Volle gegen vier Gestreifte. Bei Foul freie Weisse, Schwarz erst nach abgeräumter Gruppe und in einem eigenen Stoss. Queue, Rollgeräusch, Kugeln und Taschen. |
| [Bogenschützen](games/archery/game.js) | [Apfelwiese](previews/archery0.jpg), [Burghof](previews/archery1.jpg), [Bergsee](previews/archery2.jpg) | Hut, Köcher, Pfeil, variable Sehnenspannung, Flug und Einschlag in der Vergrösserung. | Je fünf Pfeile. Windstille, flacher oder hoher Weg durch die Burg, bewegliches Ziel am See. Sehne, Flug, Treffer und Vögel. |
| [Bombenentschärfung](games/bomb/game.js) | [Requisitenkammer](previews/bomb0.jpg) | Nervöse Blicke und Schweissperlen, Spielzeugschere, zurückschnellende Kabel und Feder-Ted. | Zwei Runden gewinnen. Eines von acht Kabeln löst Konfetti aus. Zweite Bestätigung durch Schneiden. Ticken, Schere und Federklang. |

Bei Gleichstand im Münzspiel folgen je eine weitere Münze auf leerem Tisch und bei Bedarf weitere Paare. Steht es beim Bogenschiessen nach je fünf Pfeilen unentschieden, entscheidet im Stechen der Abstand zur Mitte. Im Tauziehen wird bei exakt mittiger Fahne kein Punkt vergeben. Bei Quickdraw wird ein Abstand unter 25 ms als Gleichstand gewertet. Im Koffer verliert, wer das Auslösekabel schneidet oder es als einziges Kabel vorfindet.

## Technik und Dateien

Statisch auf GitHub Pages unter dem Repository-Pfad oder lokal über HTTP. Im Repository-Stamm beispielsweise `python -m http.server 8934 --bind 127.0.0.1` starten und `http://127.0.0.1:8934/nassfutter-duels/` öffnen. ES-Module benötigen einen Webserver. Es gibt keine Anmeldung, externen Laufzeitdienste oder Übersetzungsschritte.

| Pfad | Verantwortung |
| --- | --- |
| [index.html](index.html), [style.css](style.css), [main.js](main.js) | Arena, Logo, Bedienung, Figurenwahl, Vorschau, Pausen, Auswertung und Navigation |
| [core/engine.js](core/engine.js), [core/duel.js](core/duel.js) | Dynamische Modulimporte, eine Animationsschleife, gemeinsamer 120-Hz-Takt für Ereignisse und Bilder, Kontaktzeit, Reaktion, Wertung und Abbau. Quickdraw misst ab dem ersten gezeichneten LOS. |
| [core/input.js](core/input.js), [core/storage.js](core/storage.js) | Pointer-Zuordnung, Tastatur und lokaler Schlüssel `nassfutter.duels.v1` für Besetzung, Namen, Lautstärken, Startrecht und Gesamtpunkte. Laufende Partien und Geheimnisse werden nicht gespeichert. Bei gesperrtem Speicher gilt der Stand bis zum Neuladen. |
| [core/physics.js](core/physics.js), [core/paint.js](core/paint.js) | Bewegte Kreise, Impuls, Reibung, Banden, Rollachse für Bälle und Drall für flache Steine. Zeichenfunktionen, Zwischenspeicher für statische Ebenen, Pixelverhältnis höchstens 2 |
| [games/catalog.js](games/catalog.js), [games/shared/](games/shared/) | Katalogreihenfolge, Regeln für die Vorschau, Brett- und Kugelspiele und Flugbahnen |
| [characters/actors.js](characters/actors.js), [characters/comments.js](characters/comments.js) | Eigene Köpfe, Blick, Blinzeln, Gelenke, Hände, Pfoten, Schwanz, Kleidung und Ausrüstung. Je Figur 10 Sieg-, 10 Verlust-, 5 Start-, 5 knappe und 26 spielbezogene Sprüche. |
| [core/audio.js](core/audio.js) | Web Audio ab der ersten Interaktion. 16 Takte Menüthema, Figurensignale, Ereignisklänge, gefiltertes Rauschen und räumlicher Mix mit Quellenlimit und Kompressor. [Sprachsteuerung](core/speech.js) mit 224 deutschen Kommentaren, dazu [18 Geräuschaufnahmen](core/foley.js). Alle Medien liegen lokal im Spielordner. |
| [assets/](assets/), [previews/](previews/), [tests/](tests/) | Eigene lokale WebP-Illustrationen, Browseraufnahmen und Prüfprogramme. Lokale Schriften aus dem Hauptprojekt. |
| [Katalog](../index.html), [grosses](../assets/thumbnails/nassfutter-duels.webp) und [kleines Cover](../assets/thumbnails/720/nassfutter-duels.webp) | Eintrag in Arcade & Geschick. Die vorhandene Kataloglogik liest die statische Karte. [Katalogtest](../tests/catalog-browser.py), [Spielverzeichnis](../GAME_REFERENCES.md), [Gestaltung](../GAME_DESIGN.md), [Figuren](../CHARACTERS.md) und [Asset-Leitfaden](../ASSET_GUIDE.md) sind ergänzt. |

Die [Posenprobe](characters/index.html) zeigt Ruhe, Blinzeln, Konzentration, Vorbereitung, Aktion, Erfolg, Fehlschlag, Überraschung, Freude, Ärger, Nervosität, Rundensieg und -niederlage, Gesamtsieg und -niederlage sowie Teds Putzen. Gemeinsame Körperanimationen und Gesichtsausdrücke werden je nach Szene kombiniert. Trefferradien, Kraft, Wind und Zeitfenster hängen nie vom Porträt ab.
