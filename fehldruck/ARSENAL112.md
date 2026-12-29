# FEHLDRUCK · Best of 12

Öffne **Archiv → 3D-Werkstatt** und suche nach **Best of 12**, um die Modelle 101 bis 112 zu sehen. Wähle eine Waffe und vergleiche die Serie mit **Klassisch**, **Modern** und **Freier Umbau**. Mit **Übernehmen** lädst du den Vorschlag in die Werkstatt. Danach kannst du die Teile einzeln ändern oder **Am Schiessstand testen** wählen.

## Modelle und Fundorte

Die Kapitelnummern entsprechen der Reihenfolge im SWISSMAN-Menü. In der Werkstatt öffnet die Fundorttaste direkt die zugehörige Karte. Die erste Zahl in der Spalte «Kapazität» gilt für das Serienmodell.

| Nr. | Modell | Kapazität | Besonderheit im Spiel | Kapitel und Ort |
| --- | --- | --- | --- | --- |
| 101 | COP .357 Derringer | 4 | Der Laufblock klappt auf. Volle Kammern bleiben beim Nachladen belegt. | 01 Der erste Schuss · Abonnementsbüro |
| 102 | Martini-Henry Mk IV | 1 | Nach jedem Schuss öffnet sich beim Nachladen der Fallblock für die nächste Patrone. | 05 Die letzte Brücke · Bäckergasse |
| 103 | TKB-059 | 45, 60, 30 | Drei Mündungen geben eine Salve ab. Im Serienmagazin stecken 15 volle Salven. | 13 Eidgenosse · Setzerei |
| 104 | LeMat-Revolver | 9 + 1 | **B** wechselt zwischen Trommel und Schrotlauf. Beide haben eigene Reserven. | 04 Stille Nacht · Aufnahmeraum |
| 105 | Gyrojet Mk I | 6, 9 | Die Projektile beschleunigen im Flug und gewinnen dabei an Wirkung. | 09 Réduit · Filmarchiv |
| 106 | GM-94 | 3, 4 | Der Pumpwerfer nimmt die Granaten einzeln in der oberen Röhre auf. | 08 Adlerauge · Pförtnerloge |
| 107 | FG 42 | 20, 30, 10 | Das Magazin sitzt links. **B** wechselt zwischen Einzel- und Dauerfeuer. | 07 Teufelsbrücke · Brückenansatz |
| 108 | ASh-12 | 10, 20, 30 | Das schwere Bullpup-Gewehr verliert ab neun Metern an Wirkung. Die Trommel fasst 30 Schuss. | 10 Weisser Tod · Betriebsraum |
| 109 | PIAT | 1 | Nach jedem Schuss muss die Feder beim Nachladen neu gespannt werden. | 11 Schwarzer Himmel · Rolltor West |
| 110 | Calico M950 | 50, 100 | Beim Nachladen wechselt der gesamte Magazinzylinder oben auf dem Gehäuse. | 02 Ground Zero · Werkstatt |
| 111 | FN F2000 | 30, 42, 60 | Die Hülsen verlassen den vorderen Kanal gruppenweise. Beim Lehnen wechselt die Schulter. Es gibt auch ein transparentes 30er-Magazin. | 12 Stahlgewitter · Prüfbühne |
| 112 | Neostead 2000 | 2 × 6, 2 × 7 | Der Pumpgriff fährt zuerst nach vorn. **B** schaltet den Sortenwechsel beim Nachladen ein oder aus. | 06 Tiefschlag · Boot auf Böcken |

## Drei Dinge zum Ausprobieren

- **LeMat** · Feuere die Trommel leer, wechsle mit **B** zum Schrotlauf und lade nur diesen nach. Im Werkhof füllt der Schrank die Reserve des gewählten Laufs auf.
- **Neostead** · Wähle eine zweite Ladung und aktiviere den Sortenwechsel. Beim Nachladen wechseln sich die gewählte Ladung und Standardmunition ab. Ist Standardmunition gewählt, dient das Flintenlaufgeschoss als zweite Sorte. Geht ein Vorrat zur Neige, lädt die Waffe mit dem übrigen weiter.
- **TKB-059** · Vergleiche die drei Mündungen in der Schussanimation mit der Salvenanzeige am Schiessstand. Wechsle in der Werkstatt von der kurzen auf die lange Ausführung des Magazins. Die Zahl der Salven steigt von zehn auf zwanzig.

## Werkstatt und Spielfortschritt

Jedes Modell hat fünf Wechselgehäuse, mehrere Läufe, Visieroptionen sowie Licht, Laser und Kombimodul. Die 52 Munitionsoptionen sind über die zwölf Waffen gezählt, einschliesslich der jeweiligen Standardladung. Acht Modelle bieten mehrere Magazin- oder Röhrengrössen. Die COP, die Martini-Henry, der LeMat und der PIAT behalten ihre fest eingebauten Kammern. Schäfte, Griffe, Stützen und Mündungsaufsätze richten sich nach dem jeweiligen Modell.

Mit [Werkstatt 3.2b](WAFFEN-UPDATE-3.2b.md) haben auch diese zwölf Modelle die Kit-Stufen **Modernisiert** und **Taktisch**. Beide Stufen bieten eine eigene Nahaufnahme pro Modell. In der taktischen Variante kannst du das zusätzliche Detail einzeln wählen.

Die zwölf Waffen sind in der Übung, der Materialausgabe, im Werkhof und bei den Meisterschaften enthalten. Mit dem Suchbegriff **Neuzugang** findest du die vorherigen 37 Modelle. Die bisherigen Modellnummern bleiben erhalten. Beim Fortsetzen eines älteren SWISSMAN-Spielstands ergänzt das Spiel einmalig die fehlenden Kisten. Bereits getauschte Waffen und ihre Restmunition bleiben erhalten.

## Prüfungen

Im Verzeichnis `fehldruck` prüfen die folgenden Tests die Modelle, Teile, Mechanik, Spielstände und Fundorte. Der letzte Test verwendet Python mit Playwright und Chromium.

```sh
node tests/arsenal112-bild.mjs
node tests/arsenal112-werkstatt.mjs
node tests/arsenal112-mechanik.mjs
node tests/arsenal112-integration.mjs
node tests/swiss-v6-auslagen.mjs
python3 tests/arsenal112.py
```
