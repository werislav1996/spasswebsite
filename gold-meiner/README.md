# GOLD MEINER! – Ted im Dosenrausch

[Spielen](index.html) · [Alle Spiele](../index.html?kategorie=arcade#spiele) · [Routen und Balance](BALANCE.md) · [Bilder und Quellen](BILDER.md) · [Musik, E2 und Effekte](TON.md)

Gold, Diamanten und jede Menge Nassfutter. Ted gräbt nach dem grossen Reichtum und zieht stattdessen Martin aus der Erde. Die Seilwinde hätte etwas Stabileres verdient.

## Teds erste Schicht

Warte, bis die Greifkralle auf einen Fund zeigt. Ein Tipp irgendwo im Spielfeld schiesst sie im angezeigten Winkel ab. Das erste Objekt hängt am Seil. Erst oben erhältst du Geld. Ein Riesennugget und eine gewöhnliche Dose bringen zusammen die ersten 650 CHF. Auch nach Erreichen des Ziels kannst du Geld für später sammeln.

| Aktion | Computer | Touch |
| --- | --- | --- |
| Auslösen | Leertaste, ↓ oder Linksklick | Feld antippen, im Hochformat auch «Kralle» |
| Fang lösen | W, ↑ oder Rechtsklick | Dynamitbündel mit Restbestand |
| Pause und Weiter | P, Esc oder Pausentaste | Pausentaste und «Weiter» |
| Vollbild | F oder Ecken-Symbol | Ecken-Symbol, wenn der Browser es anbietet |
| Modus wählen | Pfeile im Menü oder ← und → | Pfeile links und rechts vom Modus |

Dynamit löst einen Fang ohne Lohn und spart bei schweren Steinen Zeit. Menschen und Tiere kommen mit dem Fallschirm davon. Vergrabene TNT-Fässer können weitere Fässer und wertvolle Nachbarobjekte erwischen. Karotten lässt Ted fallen und verliert bis zu zwei Sekunden. Die Versicherung schützt einmal. Was in Beuteln und Getränkekisten steckt, erfährst du an der Winde.

## Lauf und Einkauf

- **Klassisch** gibt dir 60 Sekunden pro Level. Das Geldziel gilt für das gesamte Guthaben. Nach dem Gong zählt der unterwegs befindliche Schuss noch.
- **Entspannt** gibt dir 90 Sekunden, ein ruhigeres Pendel und rund 26 Prozent tiefere Ziele.
- **Schwer** kombiniert raschere Richtungswechsel, zusätzliche Hindernisse, teurere Ware und rund 12 Prozent höhere Ziele.
- **Übung** läuft ohne Uhr und Rekord. Beim Einzug siehst du Wert und Vergleichsdauer. Ein leeres Feld füllt sich wieder.
- **Endlos** wird nach Level 25 in einem der drei Kampagnenmodi frei. Du startest einen eigenen Lauf. Jeder Block ordnet 40 geprüfte Varianten von zehn Grundfeldern neu an. Auf fünf Feldern zeigen Pfeile an, wohin die Förderbänder fahren. Ziele etwas vor den Diamanten. Wenn zwei Bänder aneinander vorbeifahren, kann sich auf derselben Schussbahn gleich ein TNT-Fass vor den Diamanten schieben.

Alle fünf Level wechselt das Revier. Über den Vorgarten und Martins Keller geht es in die Schweizer Goldmine. Im geheimen Futterlager kommen TNT-Fässer dazu. In Teds Tiefbohrung kreuzen sich die Wege von Diamantenträgern und der WG.

Bei Lara wählst du einen Artikel auf dem Tresen. Vor «Kaufen» siehst du die Wirkung und was danach zum nächsten Ziel fehlt. Pro Schicht bietet sie vier Artikel an. Dynamit bleibt bis zum Einsatz. Die übrigen Einkäufe gelten für die folgende Schicht. Die XL-Dose läuft nach 20 Sekunden aus. Der Martin-Filter warnt nur, wenn der aktuelle Winkel zuerst Martin trifft. Mit «Zu Level …» geht es auch ohne Einkauf weiter.

«Level neu» in der Pause stellt den Zustand zu Schichtbeginn einschliesslich Einkäufen wieder her. Bei einem verfehlten Ziel kannst du dieselbe Schicht wiederholen. «Neuer Lauf» im Menü ersetzt erst nach Bestätigung den bisherigen Lauf dieses Modus. Die Rekorde bleiben erhalten.

## Start, Speicherung und Offline-Fassung

Der [Katalog](../index.html) verlinkt unter «Arcade & Geschick» auf `gold-meiner/index.html`. Die statischen relativen Pfade funktionieren unter einem Unterpfad und lokal im vollständigen Website-Ordner. Zum Spielen sind kein Server, Konto oder externer Dienst nötig.

Die transportable Einzeldatei enthält Bilder, Schriften, Lizenztexte, Spielcode und Ton. Sie hat keinen Rücklink in den Website-Ordner. Das [Werkzeug](../tools/gold-meiner-offline.cjs) schreibt ausschliesslich in eine neue Datei. Beispiel aus dem Website-Verzeichnis mit Node.js.

```powershell
node tools/gold-meiner-offline.cjs "..\Gold Meiner - Offline.html"
```

Das Spiel verwendet nur `nassfutter.gold-meiner.v1` im lokalen Browserspeicher. Jeder gewertete Modus hat einen Lauf und einen Rekord. Gesichert werden auch die Freischaltung, Musik und Ton, die Startposition der Schicht und der aktuelle Zustand einschliesslich Fängen, Bewegungsphasen und Ladeneinkäufen. Während der Schicht speichert das Spiel alle 1,5 Spielsekunden, zusätzlich bei Pause, Seitenwechsel, Kauf und Auswertung. Verlassen des Tabs pausiert die Schicht. Ein abruptes Beenden kann den letzten Bruchteil zwischen Sicherungen verlieren. Wenn der Speicher gesperrt ist, bleibt der Lauf nur im aktuellen Fenster. Je nach Browser haben eine Datei, eine Kopie an einem anderen Ort und die Webadresse getrennte Speicherbereiche.

## Aufbau und Referenz

Die [zeitgenössische Besprechung bei Jay Is Games](https://jayisgames.com/review/gold-miner.php) beschreibt den ersten Treffer, den Zeitaufwand für Gestein und den Einkauf zwischen den Runden. Im [Gameplay von Progamer Studio](https://www.y8.com/animation/gold_miner_game_walkthrough) wurden Stichproben des Auswurfs und der Einzüge ab ca. 0:10, des grossen Fundes kurz vor dem Gong um 1:00, des Einkaufs um 1:10 und späterer Anordnungen um 2:20 und 4:10 gesichtet. Bei kleinen Funden bleibt häufiger Zeit für den nächsten Versuch. Grosse Brocken können noch auf halber Strecke hängen, wenn die Uhr abläuft. Die Zahlen der eigenen Umsetzung sind über den [Routenprüfer](BALANCE.md) abgestimmt. Es wurden keine Spielgrafiken, Sounds, Aufnahmen oder Level aus der Vorlage übernommen.

| Datei | Aufgabe |
| --- | --- |
| [levels.js](levels.js) | Felder, Werte, Reichweiten, Kollisionskonturen und Varianten |
| [engine.js](engine.js) | Feste 120 Simulationsschritte pro Sekunde, Kontakte, Ereignisse, Lohn, Shop und Prüfung von Speicherständen |
| [actors.js](actors.js) | Originalporträts, Posen, Antrieb, Schutzgurt, Seil und Greifarme |
| [art.js](art.js) | Hintergründe, Fundstücke, Effekte, Theke und Winkelanzeige |
| [sound.js](sound.js) und [Tonbank](audio/bank.js) | Eigene Partitur, Effekte und gelegentliche Kommentare |
| [game.js](game.js) | Ein Animationszyklus, Eingaben, Zustandswechsel, Kaufvorschau, Fortschritt und Rekorde |
| [style.css](style.css) und [index.html](index.html) | Menü, Anzeigen, Dialoge und Bedienung in beiden Ausrichtungen |

## Endlosprüfung vom 18. Dezember 2026

Das Spiel lädt angefangene Schichten aus dem bisherigen Spielstand mit den zugehörigen Fundorten. Bei einem bereits geöffneten Laden bleiben die bisherige Auslage und die dazu passende nächste Schicht erhalten. Ab dem nächsten neu bestückten Laden gilt die erweiterte Abfolge.

Die [Routenprüfung](BALANCE.md) umfasst nun 115 Felder. In Chrome 159.0.8154.108 wurde «Gegenverkehr am Buffet» mit Tastatur, emuliertem Touch in Hoch- und Querformat sowie im neu gebauten Offline-Spiel geprüft. Ein Schuss brachte den Diamanten nach erneutem Laden mitten im Fang an die Oberfläche. Nach dem Neustart traf derselbe Winkel eine volle Pendelperiode später das Fass.

## Prüfung vom 17. Dezember 2026

Getestet unter Windows mit Node.js 24.15.0 und Chrome 159.0.8154.60 über Playwright. Der [Browsertest](../tests/gold-meiner.browser.py) steuert für die Kampagne den Zeitstempel des Renderaufrufs und löst die Kralle über Eingaben aus. Der Routenprüfer wählt die Wartezeit. Der Test schreibt weder Geld noch Level oder Treffer in den laufenden Zustand. Die Offline-Stichprobe verwendet die reale Browseruhr.

```powershell
node --test tests/gold-meiner.test.cjs
node tests/gold-meiner-routes.cjs
python tests/gold-meiner.browser.py
python tests/catalog-browser.py
```

| Bereich der [Checkliste](../QUALITY_CHECKLIST.md) | Ergebnis | Nachweis und Grenze |
| --- | --- | --- |
| A1–A8, T1–T2, T4, T7–T8 | Bestanden | Einstieg im Katalog und direkt, Suche, Favorit, Verlauf, Rückkehr, Menü, Vollbild, Pause, Verlust, Neustart, Rekord, Freischaltung und alle 25 klassischen Level. Maus, Tasten, emulierter Touch, Ausrichtung, HTTP-Unterpfad und Einzeldatei ohne Netzwerk. Keine Seiten- oder HTTP-Fehler. Auch der Katalogtest mit zwölf Layouts bestand. |
| M1–M5, M7–M9 | Bestanden | 19 Logiktests und 95 erfolgreiche simulierte Routen. Im Browser unter anderem Beutel, Karotte, fahrendes Ziel, persönlicher Fang, Rettung, drei verkettete Fässer, ein letzter schwerer Fang und Wiederaufnahme nach Einkauf und mitten im Auswurf. Alle zehn Produkte in der Logik geprüft. |
| M6, M10, Migration eines Vorgängerstands | Nicht zutreffend | Einzelspieler ohne Bosskampf, erster Spielstand dieses Titels. |
| P1–P5 | Bestanden | Sichtprüfung der verlinkten Aufnahmen, Originalgesichter, HUD, Seilverbindung zur Winde, Kaufvorschau und Querformat. Signale, Dekodierung der 17 Clips und Stummschaltung separat geprüft, siehe [Tonprobe](TON.md). |
| T3, T5–T6 | Bestanden | Bei simulierten 30, 60 und 120 Hz gleicher Zustand nach Schuss und Dynamit. Die Offline-Probe über 90 reale Bildabstände ergab im Mittel 16,67 ms. Beschädigtes JSON und gesperrter Speicher lösten Hinweise aus. Mehrfacher Neustart und Wechsel zwischen Laden und Menü ohne doppelte Auslösung. |
| A9, D1–D4 | Bestanden | Spielprofil, Quellen, Bedienung und Tests ergänzt. Änderungen an bestehenden Katalogdateien auf den neuen Eintrag und seine Prüfungen begrenzt. Andere laufende lokale Änderungen bleiben erhalten. |
| Hardware, Langzeitmessung und weitere Browser | Nicht geprüft | Keine physische Android-Hardware, kein separater Test auf einem 120-Hz-Display, kein Langzeitprofil des Speichers und kein vollständiger Durchlauf in weiteren Browsern. Die Mobilansichten sind Chrome-Emulationen. |

## Bilder aus dem Browser

[Hauptmenü](previews/01-menue.jpg) · [Vorgarten](previews/02-vorgarten.jpg) · [Auswurf](previews/03-auswurf.jpg) · [Goldfund](previews/04-goldfund.jpg) · [Martin](previews/05-martin.jpg) · [Laden](previews/06-laden.jpg) · [Dynamit](previews/07-dynamit.jpg) · [Rundensieg](previews/08-geschafft.jpg) · [Hochformat](previews/09-hochformat.jpg) · [Querformat](previews/querformat.jpg) · [Laden auf dem Handy](previews/laden-hochformat.jpg) · [Mine](previews/welt-11.jpg) · [Lager](previews/welt-17.jpg) · [Tiefbohrung](previews/welt-25.jpg) · [Kampagnensieg](previews/kampagne.jpg)
