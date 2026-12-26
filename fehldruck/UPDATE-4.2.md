# FEHLDRUCK 4.2 · Von der Werkstatt zum Schiessstand

Öffne **Archiv → 3D-Werkstatt öffnen**. Unter **Alle** findest du alle 63 Modelle. **Neu · 16** zeigt die Neuzugänge aus Arsenal 3.0. Der Filter **DMR** zeigt die vier Präzisionsgewehre Dragunov SVD, M14 EBR, HK G28 und SIG SG 550-1 Sniper.

## Waffen finden und ausprobieren

Die Suche berücksichtigt Modell und Klasse. Bei den 16 Neuzugängen kannst du auch das Kapitel, die Region oder den Fundraum eingeben. Die Nummer am 3D-Modell bleibt beim Filtern gleich.

| Suchbegriff | Treffer | Blauer Spind in SWISSMAN |
| --- | --- | --- |
| `XM-25` oder `Portierloge` | XM25 CDTE | Kapitel 12 · Portierloge |
| `Schöllenen` oder `Kapitel 7` | Dragunov SVD und HK G28 | Kapitel 07 · Messkanzel und Fensternische |
| `Kapitel 08 DMR` | SIG SG 550-1 Sniper | Kapitel 08 · Kartenraum West |

Wähle ein Modell und stelle die Anbauteile ein. **Am Schiessstand testen** startet eine freie Übung mit deiner Werkstattkonfiguration. Dafür brauchst du keine Freischaltung. Die Übung hat ihren eigenen Munitionsvorrat. Startausrüstung und Kontrollpunkte bleiben erhalten.

Über **Pause → Zur 3D-Werkstatt** kommst du zur letzten Auswahl zurück. Auf der Tastatur öffnet **P** die Pause. Mit **Esc** im Suchfeld löschst du zuerst den Text. **Alle Modelle anzeigen** setzt bei einer leeren Trefferliste auch den Filter zurück.

## Werkhof West und Bern

Im Werkhof markieren gelbe Pfeile und das Schild **01 Waffen** den Zugang zur Ausgabe. Blaue Pfeile führen zum **02 Leitstand**. Das Ersatzteilregal steht über dem Schrank, die Kabeltrommeln sitzen auf dem Funkaggregat. Die Fahrwege bleiben frei.

In Bern schützt das Filmrollenregal im Projektorgang vor Blicken durch die Regiescheibe. Verlässt du die Deckung, kann die Schildwache dich weiterhin sehen. Beim Laden eines alten Spielstands rücken Figuren, die im Regal stehen würden, an die nächste freie Kante.

## Prüfungen

Im Ordner `fehldruck` prüft `node tests/update42.mjs` den Katalog, den direkten Übungsstart für alle Modelle, das G28 mit langem Magazin sowie die Reaktion der Schildwache mit und ohne Deckung. `node tests/bern-signal.mjs` prüft auch die Übernahme älterer Positionen. Die Fundorte stehen in [Update 4.0](UPDATE-4.md).
