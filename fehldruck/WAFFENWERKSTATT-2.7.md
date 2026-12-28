# FEHLDRUCK · Werkstatt 2.7

Öffne **Archiv → 3D-Werkstatt → Neu · 37**. Gib zum Beispiel **Laser Unterschall** ein. Die Suche zeigt die Colt M1911A1 und die Beretta 92FS. Unter **Hauptmunition** liest du direkt, was sich mit der gewählten Sorte ändert. Wähle **Am Schiessstand testen**, um die Ausstattung auszuprobieren.

Während eines Einsatzes öffnet **U** den Umbau. Die Auswahl zeigt den Vorrat pro Sorte. Ein Wechsel braucht Munition und Zeit. Bei einzeln geladenen Waffen können verschiedene Sorten gleichzeitig im Magazin sein. Die Anzeige im Spiel nennt die nächste Patrone.

## Vier neue Munitionssorten

| Sorte | Wirkung im Spiel | Modelle |
| --- | --- | ---: |
| Feinschrot | Breitere Garbe und weniger Rückstoss. Reichweite und Schaden sinken. | 7 |
| Matchpatrone | Engere Streuung und etwas längere Schussabstände. | 13 |
| Unterschall | Leiserer Schuss mit geringerer Reichweite und Wirkung. Die Mechanik bleibt hörbar. | 6 |
| Leuchtspur | Eine rote Spur macht die Schussfolge sichtbar. Die Streuung nimmt leicht zu. | 18 |

Dazu kommen sechs weitere Zuordnungen der vorhandenen Sorten Brand, Explosiv und Dragon’s Breath. Alle Werte und Wirkungen beziehen sich auf das Spiel.

## Änderungen pro Modell

Die Tabelle zeigt die Ergänzungen gegenüber [Werkstatt 2.6](WAFFENWERKSTATT-2.6-TEILE.md). Die bisherigen Optionen bleiben erhalten. Die 40 zusätzlichen Teile verteilen sich auf 14 Visieroptionen, zwölf Laufvarianten, sechs Magazine oder Gurtkästen, fünf Laser und drei Schalldämpfer.

| Modell | Zusätzliche Munition | Zusätzliche Teile |
| --- | --- | --- |
| Winchester Model 1887 | Feinschrot | – |
| High Standard Model 10B | Feinschrot | – |
| Benelli M4 Super 90 | Feinschrot | Lauf · Verlängert, Mündung · Schalldämpfer |
| Winchester Model 1897 | Feinschrot | Lauf · Kurz |
| Armsel Striker | Feinschrot | Lauf · Verlängert |
| Mossberg 590 Shockwave | Feinschrot, Dragon’s Breath | Lauf · Verlängert |
| Crye Precision SIX12 | Feinschrot | – |
| Luger P08 | Matchpatrone | – |
| Colt Single Action Army | Matchpatrone | – |
| Colt M1911A1 | Matchpatrone, Unterschall | Visier · Mikro-Rotpunkt, Laser |
| B&T VP9 | Unterschall | – |
| Beretta 92FS | Matchpatrone, Unterschall | Visier · Mikro-Rotpunkt, Lauf · Verlängert, Laser |
| Chiappa Rhino 60DS | Matchpatrone | – |
| SIG P210 | Matchpatrone | Visier · Mikro-Rotpunkt, Lauf · Präzision |
| PPSh-41 | Leuchtspur | – |
| Thompson M1928 | Unterschall | – |
| MP 40 | Leuchtspur | – |
| MAC-10 | Unterschall | – |
| Škorpion vz. 61 | Unterschall | Mündung · Schalldämpfer |
| M1 Garand | Matchpatrone, Leuchtspur | – |
| FN FAL | Matchpatrone, Leuchtspur | Visier · Holo, Zielfernrohr, Lauf · Präzision, Laser, Magazin · Leicht 10 |
| AN-94 | Leuchtspur | Visier · Holo, Zielfernrohr |
| StG 44 | Leuchtspur | – |
| Walther WA 2000 | Matchpatrone | Visier · Wechselglas 1–6× |
| Mosin-Nagant M91/30 | Matchpatrone, Leuchtspur | – |
| HK G3A3 | Matchpatrone, Leuchtspur | Visier · Rotpunkt, Holo, Prisma 4×, Lauf · Präzision, Laser, Magazin · Leicht 5, Lang 30 |
| SIG SG 553 | Matchpatrone, Leuchtspur | Visier · Hybrid, Lauf · Schwer, Magazin · Leicht 10 |
| MG 34 | Leuchtspur, Brand | – |
| Browning M1919A6 | Leuchtspur, Brand | – |
| Lewis Gun | Leuchtspur | – |
| Chauchat Mle 1915 | Leuchtspur | – |
| Barrett M95 | Matchpatrone, Brand, Explosiv | Lauf · Präzision |
| Bren Mk I | Leuchtspur | – |
| DP-27 | Leuchtspur | – |
| Browning M1918A2 BAR | Leuchtspur | Magazin · Leicht 10 |
| FN MAG | Leuchtspur, Brand | Visier · Holo, Wechselglas 1–6×, Lauf · Kurz, Schwer, Mündung · Schalldämpfer, Laser, Gurtkasten · Leicht 50 |
| RPD | Leuchtspur | – |

## Modelle und Spielstände

- Der Katalog behält **100 Grundmodelle und 20 Akimbo-Optionen**. Die Winchester Model 1887 und die High Standard Model 10B können Feinschrot auch als Paar verwenden.
- Bei der Colt M1911A1, der Beretta 92FS und der SIG P210 folgt das kleine Visier dem Schlitten. Bei der FN MAG schwenkt die Optik beim Laden mit dem Deckel. Die B&T VP9 behält ihren integrierten Schalldämpfer.
- Bereits gespeicherte Profile behalten ihre bisherige Wahl. In laufenden Partien starten die zusätzlichen Munitionsfächer leer. Beim nächsten Nachschub lassen sie sich auffüllen. Das gilt auch für Spielstände, die mitten im Nachladen oder beim Umbau gespeichert wurden.

## Nachprüfen

- `node tests/werkstatt27.mjs` prüft Modellzuordnungen, Schiessstand, Munitionsbilanz und Spielstände.
- `node tests/werkstatt27-bild.mjs` prüft bewegliche Visiere, Lasersitz, Schalldämpfer und Magazinwechsel am 3D-Modell.
- `python -B tests/werkstatt27.py` prüft Suche, gespeicherte Auswahl und Munitionswechsel im Browser mit Maus und Touch.
