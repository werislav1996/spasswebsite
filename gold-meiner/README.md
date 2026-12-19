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
- **Übung** öffnet ein Auswahlbrett mit freiem Graben und zwei Aufgaben. Du erreichst es auch über «Anleitung» → «Üben».
- **Endlos** wird nach Level 25 in einem der drei Kampagnenmodi frei. Du startest einen eigenen Lauf. Jeder Block ordnet 40 geprüfte Varianten von zehn Grundfeldern neu an. Auf fünf Feldern zeigen Pfeile an, wohin die Förderbänder fahren. Ziele etwas vor den Diamanten. Wenn zwei Bänder aneinander vorbeifahren, kann sich auf derselben Schussbahn gleich ein TNT-Fass vor den Diamanten schieben.

Alle fünf Level wechselt das Revier. Über den Vorgarten und Martins Keller geht es in die Schweizer Goldmine. Im geheimen Futterlager kommen TNT-Fässer dazu. In Teds Tiefbohrung kreuzen sich die Wege von Diamantenträgern und der WG.

Bei Lara wählst du einen Artikel auf dem Tresen. Vor «Kaufen» siehst du die Wirkung und was danach zum nächsten Ziel fehlt. Pro Schicht bietet sie vier Artikel an. Dynamit bleibt bis zum Einsatz. Die übrigen Einkäufe gelten für die folgende Schicht. Die XL-Dose läuft nach 20 Sekunden aus. Mit «Zu Level …» geht es auch ohne Einkauf weiter.

**Martin-Filter.** Erscheinen «Achtung, Martin!» und das Dreieck an der Winde, würde ein sofortiger Schuss zuerst Martin greifen. Der Filter berücksichtigt auch die Bewegung des Maulwurfs und der Förderbänder bis zum Kontakt. Du kannst jederzeit im angezeigten Winkel auslösen. Ohne Warnung kann die Kralle auch leer zurückkommen.

«Level neu» in der Pause stellt den Zustand zu Schichtbeginn einschliesslich Einkäufen wieder her. Bei einem verfehlten Ziel kannst du dieselbe Schicht wiederholen. «Neuer Lauf» im Menü ersetzt erst nach Bestätigung den bisherigen Lauf dieses Modus. Die Rekorde bleiben erhalten.

## Übungsfeld

- **Freies Graben** läuft ohne Uhr. Beim Einzug siehst du Wert und Vergleichsdauer. Ein leeres Feld füllt sich wieder.
- **Das freie Fenster** gibt dir einen Schuss auf den Maulwurf aus Schicht 25. Beobachte, wann er vor Martin durchläuft. Der Filter ist eingeschaltet. Bei einem Fehlversuch erfährst du, ob die Kralle vor oder hinter dem Maulwurf vorbeiging, sofern sich die Richtung bestimmen lässt.
- **Zwei Züge vor Schluss** gibt dir vier Sekunden für 1’200 CHF. Achte darauf, wie viel Zeit die Winde für das Gold in der Mitte braucht. Was du vor dem Gong auslöst, wird noch ausgezahlt.

Beide Aufgaben starten ohne Dynamit. «Noch einmal» stellt dasselbe Feld mit derselben Pendelphase wieder her. Aus der Pause und der Auswertung kommst du mit «Übungen» zur Auswahl. Deine Läufe, Einkäufe, Freischaltungen und Rekorde bleiben unverändert. [Eingabefolgen und Gegenversuch](BALANCE.md#die-beiden-übungen).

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

## Abnahme vom 19. Dezember 2026

Getestet im lokalen Website-Checkout auf einem HP Victus 15-fb3xxx mit Ryzen 7 7445HS, Windows 11 (Build 26300), Node.js 24.15.0, Python 3.10.11, Playwright 1.63.0 und Chrome 159.0.8154.108 im Headless-Betrieb.

```powershell
node --test tests/gold-meiner.test.cjs
node tests/gold-meiner-routes.cjs
python tests/gold-meiner.browser.py
```

### Warnung und erster Treffer

Für jeden der 7’200 Zeitpunkte in Schicht 25 begann der Test einen eigenen ersten Schuss auf einer Kopie des bis dahin unberührten Feldes. Die Referenz schoss mit ausgeschaltetem Filter bis zum ersten Kontakt. Diese Zahlen beschreiben mögliche Eingaben und keine Spielerquoten.

| Klassisch 25 | Ausgangsstand `engine.js` · `f6b039bb6009` | Nach der Änderung |
| --- | ---: | ---: |
| Martin zuerst gegriffen | 446 | 446 |
| Fehlende Warnungen | 70 | 0 |
| Falsche Warnungen | 61 | 0 |
| Tick 8 · Martin | aus | an |
| Tick 388 · Maulwurf | an | aus |

Bei nur 694 von 7’200 Winkeln erreichte der freie Strahl Martins Kontur. Für die übrigen Winkel entfiel die Simulation des Seilwegs. Zwei zusätzliche Vergleiche mit je 7’200 Schüssen ergaben auf Schwer 25 genau 449 und in Endlos 6 mit Seed 1 genau 239 Martin-Fänge, jeweils ohne Abweichung.

### Gewicht im Bild und im Ton

Die drei Aufnahmen zeigen den Spiel-Canvas mit der Web-Audio-Mischung bei ausgeschalteter Musik. Die Messung umfasst jeweils 0,60 Sekunden Einzug. Der [Browsertest](../tests/gold-meiner.browser.py) zählt die von der Kurbel ausgelösten Anschläge und misst das Ausgangssignal mit einem AnalyserNode. Weitere Aufnahmen schreibt er in den ausgegebenen temporären Ordner oder nach `GOLD_SHOTS`.

| Aufnahme | Seilweg | Anschläge | Beobachtung |
| --- | ---: | ---: | --- |
| [Diamant](previews/diamond.webm) | 246,00 | 9 | Der Fang federt am schrägen Seil kurz nach. |
| [Riesennugget](previews/gold4.webm) | 35,65 | 1 | Der Griff bleibt am Rand des Goldes. Ted senkt die Schultern. |
| [Martin mit Zündschnur](previews/martin.webm) | 30,75 | 1 | Martin hält den Burger fest. Die Winde steht während der Zündung und läuft nach der Flucht wieder an. |

In den ersten 0,30 Sekunden der Zündung blieb die Seillänge vor und nach der Änderung gleich. Früher meldete die Kralle dabei Tempo 51,25. Jetzt meldet sie 0. Im Browser blieben Kurbelwinkel und Seillänge konstant. Es startete kein neuer Kurbel- oder Knarzton. Zündung, Flucht und Wiederanlauf lösten eigene Tonquellen aus.

### Laufzeit im Browser

Desktop mit 1366 × 768 Pixeln, normaler Bewegung und stummem Ton. Simulationszeit für 7’200 Schritte ohne Zeichnen als Median aus sieben Läufen nach zwei Aufwärmläufen. Die beiden letzten Spalten zeigen getrennt davon 120 reale Bildabstände mit Zeichnen. Alle Werte in Millisekunden.

| Feld | Filter | Simulation vorher | Simulation nachher | Bildabstand nachher Ø | 95. Perzentil |
| --- | --- | ---: | ---: | ---: | ---: |
| Schwer 25 · 21 Funde, 2 beweglich | aus | 8,20 | 1,80 | 16,67 | 16,80 |
| Schwer 25 | an | 17,00 | 19,40 | 16,80 | 16,80 |
| Endlos 6 · 19 Funde, 8 beweglich | aus | 2,90 | 6,50 | 16,66 | 16,80 |
| Endlos 6 | an | 17,60 | 11,80 | 16,67 | 16,90 |

Die Laufzeiten schwankten mit der Rechnerlast. Im vorangegangenen vollständigen Durchlauf lagen die beiden Simulationswerte mit Filter bei 24,60 und 51,50 ms. Die Einzeldatei erreichte im abschliessenden Lauf über 90 reale Bildabstände im Mittel 16,67 ms.

### Prüfprotokoll

| Bereich der [Checkliste](../QUALITY_CHECKLIST.md) | Status | Nachweis und Grenzen |
| --- | --- | --- |
| M1–M2, M4–M5, M7–M9, T8 | Bestanden | 34 Logiktests, darunter 30/60/120 Hz mit und ohne Vorschau, letzte Auslösung, Wendepausen, TNT, entfernte Funde und 20 alte sowie 40 neue Endlos-Replays. Die vollständigen JSON-Ausgaben aller 115 [Routen](BALANCE.md) waren vor und nach der Änderung identisch. |
| A1–A8, P1–P5, T1–T2, T4–T7 | Bestanden | Katalog, direkter Einstieg, Tastatur, Maus, emulierter Touch hoch und quer, Vollbild, Fokusverlust, 25 klassische Schichten, Filterkauf, Speichern und Laden am Seil und im Laden. Stumm, reduzierte Bewegung, Warnung bei 320 × 568, 390 × 844 und 844 × 390, Neustart und beide Aufgaben online und offline. Keine JavaScript- oder HTTP-Fehler im abschliessenden Lauf. |
| T1 · erster Durchlauf im Checkout | Fehlgeschlagen | Beim Start des zweiten Endlosprofils lief die Wartezeit von sechs Sekunden ab. Das Testskript schliesst jetzt nach jedem Szenario den Browserkontext und meldet den letzten Ladehinweis bei einer Zeitüberschreitung. |
| T1 · Wiederholung | Bestanden | Zwei vollständige Durchläufe mit getrennten Kontexten bis zu den Offline-Übungen. Die neue Wartezeit von 15 Sekunden gilt nur im Test. |
| T3, A9, D1–D4 | Bestanden | Laufzeitmessung oben. Änderungen mit der Arbeitskopie vor dem Auftrag abgeglichen. Bestehende lokale Änderungen und Speicheranker erhalten. |
| M3, M6, M10 | Nicht zutreffend | Einzelspieler ohne Gegnersteuerung oder Bosskampf. |
| Weitere Geräte, Hörprobe und Langzeitmessung | Nicht geprüft | Keine physischen Touchgeräte, weiteren Browser, Lautsprecherprobe oder Langzeitmessung von Speicher und Eingabeverzögerung. Die Bildfrequenztests simulieren Aufrufintervalle. |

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
