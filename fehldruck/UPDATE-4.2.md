# FEHLDRUCK 4.2 · Waffenanimationen, Sounds und Schiessstand

Öffne **Archiv → 3D-Werkstatt öffnen**. Unter **Alle** findest du alle 63 Modelle. **Neu · 16** zeigt die Neuzugänge aus Arsenal 3.0. Der Filter **DMR** zeigt die vier Präzisionsgewehre Dragunov SVD, M14 EBR, HK G28 und SIG SG 550-1 Sniper.

## So siehst und hörst du die Unterschiede

Wähle **Am Schiessstand testen**, gib einen Schuss ab und lade mit **R** nach. Mit **I** prüfst du die Waffe. Die Hand folgt dem bewegten Teil. Brichst du die Prüfung durch Zielen ab, entfallen auch die folgenden Geräusche. **B** schaltet bei der G11 den Feuermodus, bei der KSG die Röhre und bei der XM25 die Zündung um.

Jedes der 16 Modelle hat eine eigene Rückstossbewegung und vier Schussvarianten. Für FMG-9, MP9 und alle vier DMRs gibt es zusätzlich je vier gedämpfte Varianten. Schaden, Feuerrate und Nachladezeiten bleiben gleich.

| Modell | Worauf du achten kannst |
| --- | --- |
| Solothurn S18-1000 | Der Lauf federt zurück. Die Hand zieht das seitliche Magazin zur Prüfung ein Stück heraus. |
| XM25 CDTE | Beim Umschalten wandert die Anzeige. Luft- und Aufschlagzündung haben verschiedene Signaltöne. |
| Magpul FMG-9 | Der Klappbügel bewegt sich mit der Hand. Beim Ziehen hörst du das Gelenk. |
| Dragunov SVD | Die Hand prüft das seitliche Zielfernrohr oder bei anderer Optik den Verschluss. |
| M14 EBR | Das Magazin kippt im Schacht und rastet hörbar ein. |
| HK G28 | Die Hand bewegt den Verschlussfang. Nach dem Schuss liegt das Gewehr schnell wieder ruhig. |
| SIG SG 550-1 Sniper | Die Hand senkt das Magazin ab und dreht das Sichtfenster ins Bild. |
| SKS | Beim Laden drückt der Daumen die Patronen schrittweise von oben ein. |
| Karabiner 31 | Die rechte Hand zieht den Verschluss gerade zurück. Öffnen und Schliessen klingen unterschiedlich. |
| SIG Stgw 57 | Beim Prüfen greift die rechte Hand an den seitlichen Spannhebel. |
| B&T MP9 | Die Stützhand wechselt vom Vordergriff zum Spannhebel. |
| Kel-Tec KSG | Du hörst beide Pumpbewegungen. Die gewählte Röhre rastet erst nach dem Pumpen ein. |
| HK G11 | Bei der Prüfung dreht die Hand das Spannrad. Auch bei einer verkürzten Salve klingt nur der letzte Schuss voll aus. |
| Smith & Wesson Model 500 | Die Trommel schwenkt aus. Mit dem Schnelllader hörst du einen gemeinsamen Anschlag. |
| PKM | Der Gurt rückt beim Feuern vor. Deckel, Gurt und Verriegelung haben eigene Geräusche. |
| Mauser C96 | Beim Prüfen bewegen sich Hahn und Verschluss. Den Ladestreifen siehst du vor dem Abzug. |

Die zusätzliche Tonbank enthält 281 Effekte aus generierten Geräuschen und synthetisch erzeugten Klängen. Nur wenn die Datei `audio/arsenal42.wav` nicht geladen werden kann, greift das Spiel auf die früheren Ersatzklänge zurück.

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

Im Ordner `fehldruck` prüft `node tests/waffen42.mjs` die 16 Rückstosskurven, Prüfgriffe, Ladewege, Tonzeitpunkte und Sonderfunktionen. `node tests/audio-bank.mjs` kontrolliert die Audiodateien und vergleicht die Schussvarianten bei angeglichener Lautstärke. `node tests/arsenal63-animation.mjs` prüft die Bewegungen bei 30, 60 und 120 Bildern pro Sekunde.

Ausserdem prüft `node tests/update42.mjs` den Katalog, den direkten Übungsstart für alle Modelle, das G28 mit langem Magazin sowie die Reaktion der Schildwache mit und ohne Deckung. `node tests/bern-signal.mjs` prüft auch die Übernahme älterer Positionen. Die Fundorte stehen in [Update 4.0](UPDATE-4.md).
