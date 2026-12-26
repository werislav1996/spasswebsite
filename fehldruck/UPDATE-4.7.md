# FEHLDRUCK 4.7 · Die Waffensammlung

## Vom Archiv zum Fundort

Unter **Archiv → 3D-Werkstatt** findest du für jedes der 63 Modelle mindestens eine nummerierte Ablage in SWISSMAN. Insgesamt gibt es 75 Fundorte in 13 Kapiteln. Die bisherigen 52 Nummern bleiben gleich.

- Suche nach **Kapitel 7 DMR** für die Dragunov SVD an der Messkanzel und das HK G28 in der Fensternische. Die **XM25** liegt in Kapitel 12 in der Portierloge, Nr. 03.
- Kombiniere Modell, Ort, Raum oder Nummer. **Kapitel 8 Pump** führt zur Werkzeugausgabe in Adlerauge. **Schichtbüro** findet die Nagelpistole in Zürich und die Glock 18 im Mittelland.
- Öffne die Karte und markiere eine Ablage. Sterne im Kapitelmenü zeigen weitere Fundorte desselben Modells. Orange markiert die neuen Arsenalkisten, Blau die Reservefächer.

## Wann zählt ein Fund?

Gehe an die nummerierte Ablage und drücke **F** oder tippe die eingeblendete Aktion an. Auch bei bereits getragener Waffe und voller Reserve zählt das Prüfen am Originalplatz. Jeder Waffentyp zählt einmal. Startausrüstung, Gegnerbeute, nachträglich abgelegte andere Modelle und Schiessstand zählen nicht.

Die Sammlung beginnt ab 4.7. Alte Kontrollpunkte erhalten die neuen Kisten beim Laden. Frühere Funde wurden nicht einzeln erfasst. Der Fortschritt gilt über Partien und Schwierigkeitsgrade hinweg für diesen Browser und ist in der JSON-Sicherung enthalten. Wenn der Browser das Speichern blockiert, bleiben neue Funde nur in dieser Sitzung erhalten. Die Freischaltung der Startausrüstung bleibt unabhängig.

**Gefunden** und **Offen** lassen sich mit der Textsuche und den Modellfiltern kombinieren. Ein erneuter Druck löst den jeweiligen Sammelfilter.

## Waffen vergleichen

Wähle das erste Modell und öffne **Waffen vergleichen**. Die zweite Liste enthält auch Modelle ausserhalb des Suchergebnisses. Beide Spalten verwenden die aktuellen Umbauten der Werkstatt. Änderungen am ersten Modell aktualisieren die Tabelle sofort.

Der Direktschaden zeigt bei Schrot die Anzahl der Projektile mal Schaden pro Treffer. Der Hüftwert ist der Radius des 90-Prozent-Streukreises aus 12 m im Stand. Die Nachladezeit stammt aus dem Ladeablauf bei leerer Waffe. Ein Strich kennzeichnet Werte, die für dieses Modell entfallen.

## Alle 23 neuen Arsenalkisten

| Kapitel | Nr. | Raum | Modell |
| --- | --- | --- | --- |
| 01 · Zürich | 04 | Tiefgarage | Brechstange |
| 01 · Zürich | 05 | Zeitungsverkauf | SIG Sauer P226 |
| 02 · Kloten | 05 | Bandaufsicht | HK MP5A3 |
| 02 · Kloten | 06 | Geräteausgabe | Ballistikschild |
| 03 · Mittelland | 05 | Schichtbüro | Glock 18 |
| 03 · Mittelland | 06 | Reifenmontage | Franchi SPAS-12 |
| 04 · Meggen | 05 | Pförtnerloge | Beretta 93R |
| 04 · Meggen | 06 | Badehaus | Desert Eagle .50 AE |
| 05 · Luzern | 05 | Alte Markthalle | KRISS Vector |
| 05 · Luzern | 06 | Seehangar | HK MP7A1 |
| 06 · Vierwaldstättersee | 05 | Tauwerk | Pneumatisches Harpunengewehr |
| 06 · Vierwaldstättersee | 06 | Kranstand | PP-19 Bizon |
| 07 · Schöllenen | 06 | Pförtnerhaus | SIG SG 550 |
| 07 · Schöllenen | 07 | Streckenposten | VSS Vintorez |
| 08 · Gotthard | 05 | Wartungsraum | HK G36C |
| 08 · Gotthard | 06 | Kabelverteiler | M60 |
| 09 · Gotthard | 05 | Schichtausgabe | FN P90 |
| 09 · Gotthard | 06 | Werkstatt | MG 42 |
| 10 · Oberalp und Haslital | 05 | Skikeller | Steyr AUG A1 |
| 11 · Haslital | 06 | Nordhalle | FN SCAR-H |
| 11 · Haslital | 07 | Reprografie | FAMAS F1 |
| 12 · Thun | 04 | Prüfstand | AA-12 |
| 13 · Bern | 05 | Maske | USAS-12 |

## Prüfung

Im Verzeichnis `fehldruck` ausführen.

- `node tests/update47.mjs` prüft die Suche für jeden Fundort, die Übernahme aus 4.6, Sammelregeln, JSON-Sicherung, Speicherfehler und Vergleichsdaten.
- `node tests/swiss-v6-auslagen.mjs` prüft alle 75 Ablagen mit Gehprobe, 3D-Modell, Griff, Tausch, Rücktausch und erneutem Laden. Ein optionales Argument ist das Verzeichnis einer älteren Spielversion.
- `node tests/swiss-fundorte.mjs` prüft, dass der Zugang zu Verbänden, Rüstung und Munition auf allen drei Schwierigkeitsgraden frei bleibt.
