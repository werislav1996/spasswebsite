# FEHLDRUCK · Waffenwerkstatt 2.4 und 2.5

Im **Archiv → 3D-Werkstatt** kannst du die Namen der Teile in die Suche eingeben. Die beiden Updates erweitern 47 vorhandene Modelle. Deine bisherigen Profile funktionieren weiter. Bei einem Umbau bleiben Gehäuse, Magazin und Schaft getrennt wählbar.

## Drei Kombinationen zum Ausprobieren

| Modell | Auswahl | Was du im Spiel sehen kannst |
| --- | --- | --- |
| Colt M4A1 | Ultrakompakt, Bogenmagazin, Drahtschubschaft | Wechsle unter **Schaftstellung** zwischen **Ausgezogen** und **Eingeschoben**. Beim Nachladen schwenkt die Stützhand das gebogene Magazin ein. |
| M14 EBR | Bullpup, Doppeltrommel, Stummelschaft | Der Magazinschacht liegt hinter dem Griff. Die Hand führt die beiden Trommeln gemeinsam seitlich aus der Aufnahme. |
| SIG Sauer P226 | Karabinerrahmen, Überlang, Drahtschubschaft | Vergleiche den offenen Rahmen und die Schulterstütze mit der Serienpistole. Das lange Magazin wird tief aus dem Griff gezogen. |

Mit **Am Schiessstand testen** übernimmst du dein Profil in die Übung. **U** öffnet den Umbau. Wechsle bei der M4A1 auf **Bullpup**, **Transparent** und **Stummelschaft**. Gib ein paar Schüsse ab und drücke **R**. Im transparenten Magazin siehst du die verbliebenen Patronen. Ein grösseres Magazin füllt sich erst beim Nachladen aus deiner Reserve.

## 2.4 · Drittes Wechselgehäuse für 40 Modelle

Bei 40 Modellen stehen neben der Serie drei Wechselgehäuse zur Wahl. Mit den übrigen 58 umbaubaren Modellen waren es in 2.5 insgesamt 236 Wechselgehäuse. [Werkstatt 2.6](WAFFENWERKSTATT-2.6-TEILE.md) ergänzt 51 weitere.

| Suchbegriff | Neue Modelle |
| --- | --- |
| Bullpup | UMP45, MP5A3, SCAR-H, G36C, AA-12, M14 EBR, G28 |
| Ultrakompakt | M4A1, SG 550, AKM, Vector, MP7A1, Mini Uzi, MP9, USAS-12 |
| Karabinerrahmen | P226, P229, Desert Eagle, Beretta 93R, Glock 18 |
| Skelettchassis | Remington 700, AWM, M82A1, SVD, VSS, SG 550-1 Sniper, Stgw 57, SKS, Karabiner 31 |
| Laufbrücke | Minimi, M60, MG 42, PKM |
| Gabelrahmen | Druckluft-Nagelpistole, schweres Nagelgewehr |
| Bogenchassis | Compoundarmbrust |
| Kielrahmen | Harpunengewehr |
| Lamellenmantel | Flammenwerfer |
| Stufenrahmen | XM25 CDTE |
| Fachwerkrahmen | Solothurn S18-1000 |

Beim Bullpup-Umbau folgen Magazin, Schaft und Stützhand dem neuen Gehäuse. Beim Rückbau sitzt das Magazin wieder vor dem Griff. **Ultrakompakt** verkürzt die Front mit Standardlauf und Kurzlauf. Andere Laufvarianten behalten ihre eigene Länge. Beim Karabinerrahmen kannst du die Schulterstütze unabhängig vom Gehäuse abnehmen.

## 2.5 · Magazine und Schäfte

Die 44 zusätzlichen Magazinoptionen verteilen sich wie folgt. Zahlen in Klammern gelten pro Hand.

| Suchbegriff | Neue Modelle und Kapazitäten |
| --- | --- |
| Doppeltrommel | MP5A3 (72), Mini Uzi (64), MP7A1 (80), SG 550 (80), AUG A1 (60), FAMAS F1 (80), M14 EBR (60), Stgw 57 (50) |
| Bogenmagazin | UMP45 (45), MP5A3 (45), M4A1 (40), SG 550 (35), AKM (50), SCAR-H (35), G36C (45), VSS (25), Vector (40), AA-12 (16) |
| Überlang | P226 (23), P229 (19), Desert Eagle (12), Beretta 93R (28), UMP45 (50), MP5A3 (48), Mini Uzi (48), Vector (42), MP9 (40), FMG-9 (36) |
| Transparent | Jeweils Serienkapazität bei UMP45, MP5A3, Vector, M4A1, AKM, SCAR-H, G36C, FAMAS F1, VSS, AA-12, Remington 700, AWM, M82A1, M14 EBR, G28 und SVD |

**Drahtschubschaft** findet 17 Modelle. Die Schulterkappe fährt auf zwei Holmen ein. Ausgezogen bietet sie mehr Halt. **Stummelschaft** findet 25 Modelle. Die kurze, feste Stütze beschleunigt das Anlegen und erhöht den Hochschlag. **Ohne Schaft** ist zusätzlich bei Compoundarmbrust, Harpunengewehr, Milkor MGL und Solothurn S18-1000 verfügbar.

## Tests

Im Verzeichnis `fehldruck` prüft `node tests/werkstatt25.mjs` die neuen Kombinationen, Magazinfüllstände, Ladebewegungen, Profile und Spielstände. `node tests/gehaeuse.mjs` prüft auch den Rückbau der Bullpups. Die Tests `werkstatt22.mjs` und `werkstatt23.mjs` prüfen Mündungsachsen und Visiermontagen.
