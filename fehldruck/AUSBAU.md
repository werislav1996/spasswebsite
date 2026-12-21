# FEHLDRUCK · Vom Kai in den Seeflügel

## 1 · [Schwarze Fracht vom Zoll bis zur Abfahrt](previews/kran/index.html)

Der [Mitschnitt](previews/kran/fahrt.webm) zeigt eine vollständige Eingabefahrt in Chrome. Er dauert 54,85 Sekunden einschliesslich Schlussbild und hat keine Tonspur. Die Galerie enthält die gleichen Stationen in höherer Auflösung und vier zusätzliche Ansichten mit engem Sichtfeld, ruhiger Kamera und reduzierten Blitzen. Für den Spielton im [Spiel](index.html) die Sondereinsätze und «Schwarze Fracht» öffnen.

| Zeit im Film | Geschehen |
|---|---|
| 0 bis 24,56 s | Martin geht durch den Zoll und den Geräteschuppen zur [Kanzel](previews/kran/01-kanzel.jpg). Die Eingabefahrt bekämpft andere Gefahren und lässt die beiden Wachen unten für den Kran stehen. |
| 24,56 s | Am Pult einmal F drücken. Die nächsten 276 Simulationsschritte benötigen keine Eingabe. |
| 24,78 s | Die Verriegelung öffnet sich. Der [Schnitt zur Ladebucht](previews/kran/03-ausklinken.jpg) zeigt dieselben beiden Wachen auf ihrem Weg zum Südsteg. |
| Rund 26 s | Die [Unterseiten](previews/kran/05-kontakt.jpg) treffen die beiden Wachen kurz vor dem [Bodenkontakt](previews/kran/06-aufschlag.jpg). |
| 26,86 s | Nach dem [Blick auf Dianas Boot](previews/kran/07-beiboot.jpg) steht Martin mit derselben Blickrichtung am Pult. |
| 48,85 s | Über die Südrampe und den Frachter geht es zur [Abfahrt](previews/kran/12-diana.jpg). Die Platten bleiben auf dem Kai. Martin hat 100 Lebenspunkte. |

Die beiden Startposten in `extras.js` gehören den Wachen 2 und 23. In `combat.js` löst die Annäherung an die Kanzel den Sperrfunk aus. Ihre Ziele liegen jenseits der Fahrspur. Auf der direkten Fahrt kommen beide bei x = 52 m in Bewegung und werden bei rund 48,91 m getroffen. Auf dem zweiten Weg über die andere Rampe und den Maschinenzugang erreichten beide lebend das Ende der Szene. Im Sichtprofil waren sie schon vorher ausgeschaltet. Alle drei Verläufe führten zum Boot.

`kran.js` berechnet in `fracht` die Unterkante beider Paletten aus derselben Uhr wie die Kamera in `world-kran.js`. Die Unterkante fällt nach 0,22 s aus 9 m Höhe, bis sie nach weiteren 1,35 s aufsetzt. In `kran-szene.js` bewegen sich die Wachen über `sperrweg` weiter. `beruehrt` prüft den gesamten Weg der Unterseite im Schritt, die Bewegung des Körpers und trennende Decken. Der Aufruf von `injure` schreibt den Umwelttreffer Martin ohne Kopftrefferbonus gut. Unter «Ohne Todesopfer» befindet sich die Last schon beim Start über der eingezäunten Nachbarbucht.

`fall` rechnet auch beim Überspringen bis zum gleichen Schritt weiter. Erst danach setzt `reached` den Kontrollpunkt. Das Pult ist im Stand bedienbar. Alte Teilfahrten beginnen nach dem Laden wieder vor der Freigabe, abgeschlossene Fahrten behalten die Deckung und lösen keinen neuen Einschlag aus. Die alte Handsteuerung entfällt. Die Winde im Duell mit dem Kaivorsteher behält ihre Lichtschranke.

## 2 · [Drei Wege durch das Seehotel](previews/grundrisse/hotel-wege/index.html)

Der [Gästeplan](previews/grundrisse/index.html#hotel/5) beginnt bei x = 8 m und z = 23 m. Im 32 × 20 m grossen Trakt liegt der Glaslift mittig an der Landseite. Vom drei Meter breiten Gang öffnen sich die vier Zimmer zum See. Die Wäsche steht bei 106. In 107 führt die Kameraleitung am versetzten Schreibtisch vorbei. Die Sitzecke markiert die Suite 108, das zurückgelassene Gepäck die 109.

| Gespielter Weg | Zeit bis zum Finale | Lebenspunkte |
|---|---:|---:|
| [Glaslift und Osttreppe](previews/grundrisse/hotel-wege/index.html#ost) | 42,02 s | 100 |
| [Personalweg mit Laras Kontakt](previews/grundrisse/hotel-wege/index.html#west) | 69,14 s | 85 |
| [Promenade, Gästetreppe, 107 und Seebalkon ohne Kontakt](previews/grundrisse/hotel-wege/index.html#zimmer) | 94,43 s | 100 |

Die Zeiten stammen aus automatisierten Spielzügen mit Sichtprüfung. Die Folge mit elf Bildern stammt aus der Egoansicht dieser Fahrten. Die Raumgrenzen liegen in `seefluegel.js`, die Einrichtung in `welt-seefluegel.js`. `schicht-weg.js` berücksichtigt den tatsächlichen Zugang zur Etage und zum Dach. `alterSeefluegel` in `schicht-bestand.js` ordnet alte Standorte den neuen Räumen zu.

## Die zwölf Orte

Die [interaktiven Werkpläne](previews/grundrisse/index.html) zeigen die Geschosse vor und nach dem Ausbau mit Startposten, Wachrunden, Glas und zwei gespielten Wegen. Die [Messübersicht](GRUNDRISSE.md) enthält alle Flächen und die Kosten pro Karte. Weitere Beschreibungen stehen in [Sonderflügel](SONDERFLUEGEL.md) und [Zweite Schicht](ZWEITE-SCHICHT.md).

| Ort | Entscheidung unterwegs | Suchanker |
|---|---|---|
| [Seehotel](previews/grundrisse/index.html#hotel/5) | Zum Dach über die Osttreppe, den Seebalkon oder die bedingte Westtür | `seefluegel.js` · `zimmer` |
| [Hochhaus](previews/grundrisse/index.html#tower/10) | Vom Lesesaal über den Lift zur Direktion oder zur Senderegie, dann auf das Lüfterdach | `assignments.js` · `liftTravel`, `LIFT` |
| [Druckhaus](previews/grundrisse/index.html#druck) | Vom neuen Rangierhof über Rollenlager und Werkstatt zum Versand oder über den Glassteg in Redaktion, Labor und Plattenkammer | `werksausbau.js` · `redaktionBetreten`, `amFalzwerk` |
| [Güterhafen](previews/grundrisse/index.html#port) | Über Waage oder Schuppen zum Kran, über Gangway oder Maschinenaufgang aufs bewegte Deck | `kai.js` · `hafenbau`, `kran-szene.js` |
| [Tramdepot](previews/grundrisse/index.html#depot/5) | Unter der Grube zur zweiten Werkstatt oder beim Pausenraum zum Stellwerk, bei verpasster Neun ans Signal | `assignments.js` · `shunt` |
| [Posttunnel](previews/grundrisse/index.html#tunnel/5) | Der Bahn folgen oder über Pumpengalerie und Querstollen vor der Druckkammer zurück ans Gleis | `sonderbau.js`, `tests/sonderwege.mjs` |
| [Banktresor](previews/grundrisse/index.html#vault) | Über den Kundensaal oder hinter den Beratungszimmern zur Kapselstelle, dann zur gesicherten Übergabe | `assignments.js` · `bankSeitenraum` |
| [Zürich HB](previews/grundrisse/index.html#bahnhof) | Vom Zwischengeschoss den Gepäckwagen sehen und durch die Unterführung oder mit Emils Hilfe überholen | `schicht-anbauten.js` · `seitenbau` |
| [Rechenzentrum](previews/grundrisse/index.html#server) | Pumpenhalle, trockene Schleuse und Leitstand verbinden Nordweg, Südring und Rampe | `schicht-anbauten.js`, `welt-anbauten.js` |
| [Güterzug 40](previews/grundrisse/index.html#zug) | Durch Bremsstand und Werkstatt oder über das Dach des 4,6 m breiten Zuges. Beide Übergänge müssen für die Trennung frei sein. | `gueterzug.js` · `bahn`, `luken`, `zug-bestand.js` |
| [Industriehafen](previews/grundrisse/index.html#sturm) | Nach Windfang und Messe innen zum Aktenvernichter oder im Wind über die Aussentreppe zum Steuerhaus | `schicht-weg.js`, `welt-anbauten.js` |
| [Villa](previews/grundrisse/index.html#villa) | Vom Salon in den Garten oder über die Speisekammer zum Lieferhof. Bücherwand und Archivzugang bleiben gesichert. | `schicht-anbauten.js`, `tests/anbauten.mjs` |

## Stand und Messung

Ausgangspunkt des Ausbaus ist der lokale Stand mit Maussteuerung und Wachdienst bei `18cd5fd2912d5d2a5690ef297d275b13b02ef940`. Der abgeglichene Stand von `origin/main` bei `9a0631600a04cb714147ff4b0c7121d06ee2c0dd` stimmt unter `fehldruck/` mit `19b7547c0e8ef783c89559ee5edd7c4b3e2e1abd` überein.

Auf dem 25-cm-Raster wächst die erreichbare Standfläche über 28 Geschosse von **66'493,2 auf 78'129,8 m²**. Der Zuwachs beträgt **11'636,6 m² oder 17,5 %**. Jeder Ort gewinnt insgesamt Platz. Die Gästeetage, die Wageninnenräume und die mittlere Ebene der Fähre werden kompakter. Die Summe vereint die im Verlauf beider Wege erreichbaren Flächen. Bewegliche Zugänge stehen teils zu verschiedenen Zeiten offen.

In `space.js` merkt sich `path` bereits geprüfte Zellen für die Dauer einer Wegsuche. Ein Vergleich über 144 Anfragen ergab dieselben Wege wie vor dieser Optimierung. Die sechs Suchläufe am Kai brauchten im Desktopvergleich im Median 6,9 statt 13,7 ms. Am HB stieg der Aufwand von 14,6 auf 23,2 ms, auf der Fähre von 1,8 auf 12,8 ms. Auch im Rechenzentrum verursachen die längeren Verbindungen mehr Sucharbeit. Das sind Stichproben an festen Standorten. Die [vollständigen Tabellen](GRUNDRISSE.md) trennen Bildzeit, Zeichenaufrufe, Wegsuche und Knoten.

## Prüfungen und Grenzen

Die Befehle laufen aus `fehldruck/`. Für die alten Fassungen ist die vollständige lokale Git-Historie einschliesslich `18cd5fd` nötig. Chrome und Playwright werden für die Browserläufe verwendet. Die Aufnahmen und Pläne lassen sich mit `tests/kranfilm.py`, `tests/kranbilder.py`, `tests/seehotel.py` und den [Vermessungsbefehlen](GRUNDRISSE.md) erneuern.

```sh
node tests/sondereinsaetze.mjs port
node tests/sondereinsaetze.mjs port --sicht
node tests/sondereinsaetze.mjs port --friedlich
node tests/zweite-schicht.mjs hotel
node tests/zweite-schicht.mjs hotel --sicht
node tests/sondereinsaetze.mjs tower --glas --fokus
node tests/route.mjs
node tests/sondereinsaetze.mjs
node tests/zweite-schicht.mjs
node tests/kulissen.mjs
node tests/einrichtung.mjs
node tests/dienst-wege.mjs
python -B tests/altstaende.py
python -B tests/einsaetze.py
python -B tests/zweite-schicht.py
```

- **Kran.** `tests/kran.mjs` prüft null, einen und zwei Treffer, Randkontakt, knappe Flucht, Schild, Überdeckung, Decke, Höhe, bereits Ausgeschaltete, Spielerbeschuss, Fokus, Wiederaufnahme, Überspringen und Deckung. `tests/kranfahrt.py` führt F, Touch und Gamepad getrennt von der Auswahl bis zur Bilanz aus. `tests/vorschau.py` prüft die fünf Sprungmarken, die beiden Bildfolgen und den Hotelplan unter einem Unterpfad.
- **Wege.** 24 Eingabefahrten mit `POSTENPROBE=1` und `SCHWELLEN=1` decken 66 Abschnittswechsel samt Laden ab. `tests/wiederantritt.mjs` löst auf einer Kopie eines spielbaren Kontrollpunkts den Tod aus und prüft nach dem Laden Auftrag, Statistik und Besetzung. Eine zweite Kopie prüft die Umkehr ohne Gegenfeuer. `tests/anbauten.mjs`, `tests/sonderwege.mjs`, `tests/sonderblick.mjs` und `tests/gueterzug.mjs` prüfen weitere Durchgänge, Sichtlinien, Patrouillen und bewegliche Übergänge.
- **Spielstände.** Die alten Routen erzeugten 282 Sicherungen im Druckhaus, 315 in den Sondereinsätzen und 155 in der Zweiten Schicht. Alle 752 wurden geladen und fortgesetzt. Gesondert geprüft wurden die alte Kranfahrt, das versetzte Hotel und die schmaleren Wagen.
- **Spiel und Bedienung.** Weitere Läufe umfassten den Anlieferweg im Druckhaus, die vier Ausgaben, beide Kopierer mit leerem Magazin, den Glassprung, die späte Neun, die drei Hotelwege, die Maus, den Fokus, die Duelle, das Waffenrad, die Werkstatt, Nebenwege, Spielton und die Wiederherstellung nach Unterbrechungen.
- **Offen.** Die 96 Vergleichsbilder und Leistungsmessungen stammen von einem PC mit Radeon 740M. Touch, Mobilprofil und Controller wurden im Browser simuliert. Messungen auf einem Telefon, mit einem physischen Controller und die angestrebten fünf Minuten für ein menschliches Erstspiel auf Normal stehen aus. Die kurzen automatischen Fahrtzeiten enthalten weder Orientierung noch Fehlversuche. Der [Erstspielbogen](SPIELTEST.md) trennt diese Zeiten.
