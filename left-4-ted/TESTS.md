# LEFT 4 TED · Prüfbericht vom 17. Dezember 2026

Lokale Arbeitskopie von `spasswebsite`, Spiel-ID `left-4-ted`. Geprüft unter Windows mit Chrome 159.0.8154.60, Playwright für Python 3.10 und Node 24.15.0. Die Tests liefen mit eigenen Browserprofilen und lokalen Servern. Es gab keinen Push und kein Deployment.

## Kampagnen und Bildvergleich

| Kampagne | Vollständige Eingabeläufe | Bildvergleich |
| --- | --- | --- |
| [Letzte Verbindung](previews/kampagne-1.jpg) | 16 von 16 | Sonnenhof mit brennendem Bus, Fensterläden am Markt, Perron und Zugabteil, dann der offene Gleisfächer. |
| [Nachtschicht](previews/kampagne-2.jpg) | 16 von 16 | Überdachte Tankstelle, Rolltreppe und Verkaufsregale, Betten und Vorhänge, Dach mit Lüftungsgeräten und Landefeuer. |
| [Letzte Talfahrt](previews/kampagne-3.jpg) | 16 von 16 | Dorf mit Schnee und Spitzdächern, Sägegatter und Brücke, Tunnel mit Rettungsnischen, Holzbinder und Gondelhalle. |

Jede der zwölf Karten wurde einmal je Schwierigkeitsgrad mit drei Bots bis zum regulären Ausgang gespielt. Die vier Grundwerte für den Zufallsgenerator waren 7342, 9137, 4821 und 1925, jeweils zuzüglich Kartenindex. Der [Testläufer](../tests/left-4-ted-driver.js) liest den Weltzustand und nutzt die Navigation, zielt sehr genau und sendet Eingaben. Er versetzt keine Figuren und schreibt weder Gesundheit noch Aufträge um. Die Zeitwerte auf Einfach betrugen rund 39 bis 48 Sekunden pro gewöhnlichem Abschnitt und 86 bis 89 Sekunden pro Finale. Diese kompakten Streckenzeiten sind keine Messung menschlicher Spielzeit oder Fairness.

Der Browser hat zusätzlich auf Einfach alle zwölf Karten beschleunigt absolviert. Er hat die echten Menüs, neun Übergänge, den Speicher nach jedem Erfolg und drei Abschlüsse benutzt. Die beschleunigte Simulation berechnet die Eingaben zwischen den Menüaktionen ohne jedes Zwischenbild zu rendern. Die getrennten Bedien- und Lasttests liefen in Echtzeit.

Die [Bildprüfung](../tests/left-4-ted-shots.py) rendert je Kapitel acht Ansichten bei 1280 × 720 aus aufgezeichneten Spielzuständen. Für die Architekturaufnahmen versetzt sie die Kamera an acht festgelegte freie Standorte und blendet das HUD aus. Aufnahme 09 zeigt den unveränderten Blick des Testläufers beim Schiessen mit HUD. Insgesamt entstanden 96 Ansichten, zwölf Kampfbilder und drei Kontaktbögen. Im Vergleich wirkten insbesondere Hallen und Technikräume ähnlich. Nachgearbeitet wurden unter anderem Spitalvorhänge und Monitore, Hallenkran und Werkzeuge, Stationsfahrplan und Dachbinder, Läden und Fassaden sowie die seitlichen Wege. Die Bilder oben zeigen den überarbeiteten Stand.

Die vollständige lokale Sichtung liegt ausserhalb des Quellordners im Desktop-Verzeichnis `Left-4-Ted-Pruefung-20261217`. Dessen `index.html` öffnet 108 Kapitelbilder, 14 weitere Spiel- und Menüaufnahmen sowie 49 Modellansichten. Alle 171 Vorschaubilder wurden in Chrome dekodiert, die lokalen Ziele geprüft und die Bildnavigation mit Pfeiltaste und Esc bedient. Die drei Kontaktbögen im Spielordner bleiben unabhängig von diesem Verzeichnis verfügbar.

## Bildrate

[Lasttest](../tests/left-4-ted-performance.py) mit automatischer Auflösung auf AMD Radeon 740M über ANGLE und Direct3D 11. Überleben, Spitaldach, Normal, Zufallswert 7342. Ab Beginn der dritten Welle mit Koloss und bis zu 14 gleichzeitig lebenden Infizierten wurden echte Browser-Bildintervalle erfasst. Der Spieler blieb stehen, die Bots kämpften. Die Renderauflösung entsprach jeweils der Fenstergrösse.

| Umgebung | Messzeit | Intervalle | Mittel | 95. Perzentil der Bildzeit |
| --- | ---: | ---: | ---: | ---: |
| PC, 1366 × 768 | 11,017 s | 658 | 59,7 FPS | 17,0 ms |
| Touch-Emulation auf demselben PC, 844 × 390 | 11,016 s | 661 | 60,0 FPS | 17,1 ms |

Die Messung belegt diese Szene auf diesem Rechner. Andere GPUs, grosse späte Wellen, lange Sitzungen und physische Android-Geräte bleiben offen. Die Dateien `Last.json` und `Welle-1-Last.json` enthalten die Messwerte der dritten und ersten Welle.

## Abnahme nach der [Qualitätscheckliste](../QUALITY_CHECKLIST.md)

| Punkte | Status | Durchführung und Beobachtung |
| --- | --- | --- |
| A1, A5, A7, A8 | Bestanden | Katalogsuche, direkter Unterpfad, Neustart, Rücklink, Pause mit unveränderter Zeit, Spielfortsetzung und kompletter Download in Chrome. Keine unerwarteten Konsolen- oder HTTP-Fehler in der Browserprüfung. Der lokale Python-Katalogserver protokollierte beim Seitenwechsel vereinzelt abgebrochene Bildübertragungen unter Windows. |
| A2, A4, A6 | Bestanden | Kampagne, Überleben, Koop, Steuerung, Optionen, Statistik, Pause, Weiterspielen, Neustart, Fokusverlust, drei Siege, Niederlage im Überleben und erneuter Start. Maus, Tasten, Wechsel zur Pistole und zwei simultane Berührungen. |
| A2, A3 | Nicht geprüft | Vollständige Kombination aller Regler und Dialoge sowie Verständlichkeit bei einer unabhängigen Erstpartie. |
| A9, D1–D4 | Bestanden | Katalogkarte, Suchbegriffe, Links, Quelldateien, Werkzeug- und Testpfade sowie neue Dateien mit dem Arbeitsstand verglichen. Vorhandene Änderungen an anderen Titeln und der parallel ergänzte Katalogeintrag blieben erhalten. |
| M1 | Nicht zutreffend | Für dieses neue Spiel existierte keine frühere spielbare Version zum Vorher-Nachher-Vergleich. |
| M2–M4 | Bestanden | 48 erfolgreiche Routen, Seitengänge mit zwei Anschlüssen, gesperrte Ausgänge, Auftragsreihenfolge, Höhen, Klettern, Deckung und Sichtlinien. Mechanikprüfungen setzen für Grenzfälle gezielt Figuren und Gegenstände. |
| M2, M4 | Nicht geprüft | Subjektive Balance, jede denkbare Abbruch- und Rückkehrfolge sowie alle möglichen Zufallswerte. |
| M5, M6 | Nicht zutreffend | Es gibt keine Rätsel oder mehrphasigen Endgegner. Der Koloss ist ein Spezialinfizierter und wird unter M9 geprüft. |
| M7, M8 | Bestanden | Kapitelstand nach Neustart, Zugriff auf Fortsetzen, Ausrüstung für vier Personen, Warten auf fehlende Teammitglieder, geschlossene Schutztür, anschliessender Übergang, Statistik nach Sieg und Niederlage. |
| M7, M8 | Nicht geprüft | Kein Dauerlauf über viele Stunden und kein gezieltes Scheitern beidseits jedes einzelnen Übergangs. |
| M9 | Bestanden | Getestet wurden 16 Grundvarianten, fünf Spezialgegner, Entkommen aus Griffen, Bot-Hilfe, Rettungskammer, Trefferzonen, Magazin- und Patronenwechsel, Wurfobjekte, Gefahren, MG-Hitze, Regie und die ersten Wellen aller zwölf Stellungen. |
| M10 | Bestanden | Vier echte lokale HTTP-Clients, Raumgrenze, Rechte, getrennte Eingaben, gemeinsame Gegner und Ziele, Bot-Übernahme, Rückkehr, Wechsel der Raumleitung und Aufräumen. Zwei Chrome-Kontexte nutzten die Lobby mit Figurwahl, den gemeinsamen Start und neue Eingaben nach einer simulierten Netzunterbrechung. |
| M10 | Nicht geprüft | Keine komplette Kampagne mit vier menschlichen Mitspielern über ein reales LAN oder Internet. Kein Lasttest mit vielen Räumen. |
| P1, P2, P5 | Bestanden | Menü, HUD, Aufnahmen der vier Figuren, Gegner- und Waffenvarianten, Kamerastandorte, mobile Ansichten und Kontaktbögen geprüft. Die Erzeugung der Porträts wurde mit den vier Originaldateien verglichen. |
| P2–P5 | Nicht geprüft | Keine lückenlose Animationsabnahme aller Übergänge, kein Hörtest auf unterschiedlichen Lautsprechern, keine Abnahme jedes Audioereignisses oder aller Sonderfälle mit grossen Zahlen. |
| P3, P4 | Bestanden | Sichtbare Schuss- und Nachladeeffekte im Modelltest, Musikregler und reduzierte Bewegung im Browser bedient, gespeicherten Musikwert erneut gelesen. |
| T1, T2 | Bestanden | 1366 × 768, 1024 × 720 und zwei Koop-Ansichten bei 880 × 500. Touch-Emulation 390 × 844, danach 844 × 390. Lampe, Platzwechsel, gleichzeitiges Gehen, Zielen, Feuern und Loslassen sowie Pausieren über Touch. |
| T1–T3 | Nicht geprüft | Kein physisches Android-Gerät, keine Messung der Eingabeverzögerung, keine gezielte Prüfung aller Vollbild- und Betriebssystemabbrüche. Ein Gamepad ist nicht vorgesehen. |
| T3, T6 | Bestanden | Messung oben. Wiederholte Szenenwechsel und Modellaufbau. Nach Freigabe der isolierten Modellansicht lagen die Rendererzähler wieder beim Ausgangswert von zwei Geometrien und null Texturen. |
| T4, T5 | Bestanden | Testprofil, Neuladen, Speicher und Statistik. Ungültiges JSON verhindert den Start nicht. Erzwungener Schreibfehler zeigt eine Warnung, das Fortsetzen in der Sitzung funktioniert. |
| T5 | Nicht zutreffend | Für die erste Fassung gibt es keinen älteren Speicherstand zu migrieren. |
| T6 | Nicht geprüft | Kein Langzeitprofil aller Audioknoten, Timer und Ereignisbehandler. |
| T7, T8 | Bestanden | Statische Auslieferung unter dem Website-Unterpfad und Dateistart. Offline-Download bytegleich, bei deaktiviertem Netz bis zur ersten Welle ohne HTTP-Anfrage. Katalogprüfung mit zwölf Layouts und bestehenden Spielen. 30 von 30 Node-Prüfungen bestanden. |

## Behobene Fehler und Wiederholungen

- **Fehlgeschlagen** war die erste Zweifingerprüfung, wenn kurz nach dem Wechsel zur Pistole bereits der Abzug gehalten wurde. Bei der noch laufenden Ziehbewegung ging der einzelne Schuss verloren. **Bestanden** nach einem kurzen, an Waffe und gehaltene Taste gebundenen Eingabepuffer.
- **Fehlgeschlagen** war «Erneut versuchen» nach einem sehr schnellen Rundenende. Die verzögerte Mausbindung fing Klicks im Menü ab. **Bestanden** nach Freigabe auch bei verspäteter Browserantwort. Alle drei Kampagnen, die Niederlage und der Neustart wurden wiederholt.
- **Bestanden** ist der zusätzliche Rettungsfall mit einem gefallenen Menschen und einem gefallenen Bot. Der Mensch erhält die verbleibende Kammer. Eine ausgeschiedene Einzelperson bleibt ohne erreichbare Rettung nicht im Beobachtermodus hängen.

## Reproduktion

Aus dem Hauptverzeichnis ausführen. Die Python-Prüfungen benötigen Playwright und lokal installiertes Chrome. Der Ausgabeordner ist frei wählbar. Das Bildskript erzeugt die drei HTML-Kontaktbögen und JPG-Dateien. Die zusätzliche gemeinsame Sichtungsseite gehört zum lokalen Prüfstand.

```powershell
$env:L4_SHOTS = Join-Path $env:TEMP 'left-4-ted'
node tools/left-4-ted-portraits.cjs --check
node tools/left-4-ted-offline.cjs --check
node --test tests/left-4-ted-sim.test.cjs tests/left-4-ted-world.test.cjs tests/left-4-ted-net.cjs
foreach ($i in 0..3) {
    $seed = @(7342,9137,4821,1925)[$i]
    node tests/left-4-ted-sim-route.cjs all $i $seed
}
python -X utf8 tests/left-4-ted.browser.py
python -X utf8 tests/left-4-ted-models.browser.py "$env:L4_SHOTS\Modelle"
python -X utf8 tests/left-4-ted-shots.py "$env:L4_SHOTS\Kapitel"
python -X utf8 tests/left-4-ted-performance.py
python -X utf8 tests/catalog-browser.py
```

Nach Änderungen an den Quellbildern zuerst `node tools/left-4-ted-portraits.cjs` und nach Änderungen am Spiel `node tools/left-4-ted-offline.cjs` ausführen. Die Erzeuger kommen ohne externe Pakete aus.
