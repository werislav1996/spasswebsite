# Waffenwerkstatt 5.3 bis 5.7

In **Archiv → 3D-Werkstatt** findest du alle 142 Modelle. Eine Versionsnummer im Suchfeld schränkt die Liste auf die jeweilige Auswahl ein.

| Suche | Modelle | Was du ausprobieren kannst |
| --- | ---: | --- |
| `5.3` | 74 | Feldteile und korrigierte Sicht bei Bizon, Minigun und Kettensäge |
| `5.4` | 82 | Die beiden Modernisierungskits mit gleicher übriger Ausstattung vergleichen |
| `5.5` | 142 | Sonderproben der fünf Umbauvorschläge |
| `5.6` | 71 | Zusätzliche Schäfte, Magazine und Gehäuse |
| `5.7` | 142 | Gesamtes Arsenal mit den überarbeiteten Modellansichten |

## 5.3 · Befestigungen und freie Sicht

- SG 550, AKM, Remington 700 und G3A3 tragen die Kantenstütze an einem Sattel. Beim Einklappen fahren die Beine ein und liegen unter dem Lauf. Laser und Taschenlampe bleiben frei. Am Compoundbogen Steinbock verbindet ein Fuss den Entfernungsmesser mit dem Mittelstück. Das Bogenfenster lässt die Visierlinie frei.
- Bei der Baikal MP-43 sitzen zwei Formerringe an den einzelnen Läufen. Wähle **Feldteile testen → Schrotbild** und spiele **Nachladen** in Zeitlupe ab. Beide Ringe kippen mit den Läufen und übernehmen deren Abstand.
- Bei der Bizon mit Schneckenfenster, der M134 mit Gitterträger und der Rennsäge bleibt die Bildmitte frei. Eine beim Aufbau erzeugte Objektivfassung blendet kein zusätzliches Wechselglas mehr ein.
- Abgelegte Exemplare und Koffer berücksichtigen Änderungen an Feldteilen, Salvenprogramm und Laufbelegung.

## 5.4 · Kit I und Kit II

Bei 82 Modellen unterscheiden sich die Silhouetten der beiden Modernisierungskits deutlicher. Wähle **Modernisiert** und **Taktisch** im Bereich **Modernisierungskit**. Für einen direkten Vergleich kannst du auch nur das **Gehäuse** wechseln und die übrigen Teile beibehalten. Die seitlichen Streben lassen Platz für die beweglichen Teile und die Lichtkegel.

## 5.5 · Sonderproben

**Klassisch**, **Modern**, **Freier Umbau**, **Kit I** und **Kit II** haben für jedes Modell eine passende Vorführung. 394 Vorführungen wurden ergänzt oder neu zugeordnet. Die Proben setzen je nach Modell andere Handgriffe, Kamerapositionen, Geschwindigkeiten und Ausschnitte ein. Mit `Sonderprobe Drucknadel` findest du zum Beispiel die Druckprüfung des Gletschers.

Die Nachladeprobe erhält einen eigenen Vorrat für die gewählte Munitionssorte und die Grösse beider Magazine. Beim Zurückspulen wird der Zustand des Vorführexemplars wiederhergestellt. In der Handkamera siehst du beim Aufbau des Steinwächters das Geschütz neben dem Steuergerät. Der Schaum des Gletschers und der Zielstrahl des Alpenblicks folgen ihren beweglichen Austritten.

## 5.6 · Weitere Teile

| Bauteil | Zusätzliche Auswahl |
| --- | --- |
| 71 Schaftoptionen | 13 abnehmbare Schäfte, 26 Skelettschäfte, 16 Drahtschäfte und 16 Stummelschäfte |
| 28 Magazine | 3 Trommeln, 10 Doppeltrommeln und 15 Klarsichtmagazine |
| 6 Kompaktgehäuse | UMP, MP5, SCAR, G36C, AA-12 und M14 EBR |
| 2 Bullpups | Stgw 57 und VSS mit nach hinten verlegtem Magazinschacht |
| 3 Karabinergehäuse | Revolver, S&W 500 und Mauser C96 |

### Feldteile testen

Die Suche `Feldteile` zeigt 71 geeignete Waffen. Das aufklappbare Menü über der Teileliste übernimmt die verfügbaren Schalter aus dem Einsatz. Die Auswahl richtet sich nach der montierten Optik, der Stütze und dem Modell. Für das Schrägvisier brauchst du zum Beispiel ein passendes Zielglas. Bei montiertem Zweibein verwendest du dieses zum Auflegen.

Die Auswahl bleibt während des Modellwechsels in der Werkstatt erhalten. Du kannst sie am **Schiessstand** und bei der **Papierprobe** ausprobieren. **Feldteile zurücksetzen** entfernt die Auswahl für dieses Modell. Beim Verlassen des Archivs wird sie verworfen. Das gespeicherte Werkstattprofil und die Ausrüstung im laufenden Einsatz bleiben davon unabhängig.

Wähle bei **Metal Storm** die Klarsichtkassette und klicke auf die vier Läufe, um deren Belegung einzeln zu ändern. Der Tausch berücksichtigt den verfügbaren Vorrat. **Kassette · Standardbelegung** wechselt zurück zur Hauptmunition.

## 5.7 · Füllstände und Prüfung

Die transparenten Einzel- und Doppeltanks des Gletschers zeigen auch Zwischenstände. Die vier Reihen der Metal-Storm-Kassette leeren sich in Schussreihenfolge. Beim aufgestellten Steinwächter folgen Gurt und Spannhebel den Schüssen. Die Werkstatt berechnet die Eckpunkte der starren Teile einmal beim Modellwechsel und verwendet diese beim Drehen erneut.

### Tests

- `node tests/werkstatt53.mjs` prüft Feldteile, Koffer, Modellwechsel und Kipplauf.
- `node tests/werkstatt53-licht.mjs` verfolgt Licht und Laser an den Feldteilen in sechs Stellungen.
- `node tests/werkstatt54.mjs` misst die Gehäusekonturen der beiden Kits.
- `node tests/werkstatt55.mjs` prüft Sonderproben und Nachladeabläufe.
- `node tests/werkstatt55-bild.mjs` prüft die Kameras der neuen Vorführungen, die Kontakte der Hände und die Feldeffekte.
- `node tests/werkstatt56.mjs` prüft die neuen Teile, den Rückbau und die Übergabe der Magazine.
- `node tests/werkstatt57.mjs` prüft die offene Visierlinie, den Bildausschnitt, die Füllstände und den Gurtvorschub.
- `node tests/werkstatt37.mjs`, `node tests/werkstatt37-achsen.mjs` und `node tests/werkstatt48.mjs` prüfen Kombinationen aus Gehäusen, Schäften, Magazinen, Laufgruppen, Licht und Optiken. Die Kombinationen rotieren systematisch. Die Tests decken eine Auswahl aus den möglichen Kombinationen ab.
- `python3 -B tests/werkstatt48.py touch desktop` prüft die Bedienung in Chromium, einschliesslich Touch-Emulation mit gedrosselter CPU.

[Zum Waffenverzeichnis](WAFFEN.md) · [Zurück zu FEHLDRUCK](README.md)
