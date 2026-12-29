# Waffenwerkstatt 4.4 bis 4.8

Öffne **Archiv → 3D-Werkstatt**. Die Suchbegriffe `4.4`, `4.5`, `4.6` und `Sonderprobe 4.7` zeigen dir die jeweiligen Modelle. Mit `4.8` erreichst du alle 138. Über **Freier Umbau** kannst du die neuen Vorführungen ansehen, ohne die Ausrüstung deiner Kampagne zu wechseln.

## 4.4 · Mechanik und Passform

- Beim Milkor MGL sitzt der Wechselring an der Trommel. Er klappt mit ihr aus, der Zeiger folgt der aktiven Kammer.
- Bei der M200 Intervention stimmen die sieben Rastungen des Höhenturms mit der Entfernungswahl überein. Die Gämse holt beim Abbrechen nur den bereits ausgefahrenen Teil der Leine ein. Bei der FPV Hornisse siehst du die ersten 250 Millisekunden des Starts aus der Handperspektive.
- Laser und Lampen haben bei MP5, FMG-9, VSS, SVD, Remington 870, Benelli M4, SG 553 und KSG mehr Platz an den betroffenen Gehäusen und Laufmänteln.
- Die Konturgriffe der Winchester 1887 und 1897, PPSh, Garand, Mosin, DP-27 und M1918 haben eigene Formen. Bei der SVD verbindet ein Steg das Schaftpolster mit der Aufnahme.

## 4.5 · 21 überarbeitete Gehäuse

Wähle bei der Striker die **Segmenthaube** und beobachte die Trommel beim Schuss. Bei der Nagelpistole öffnet das **Rollenfenster** die Seitenansicht, bei der SVD prägen die Streben des **Leichtstegs** die Unterseite. Auch die acht Modelle aus „Spezial 8“ haben überarbeitete Gehäuse. Die mitbewegten Teile folgen den jeweiligen Gelenken.

## 4.6 · Neue Umbauten

Die neun zusätzlichen Gehäuse sind einzeln im Feld **Gehäuse** wählbar. Du kannst sie mit den jeweils verfügbaren Läufen, Griffen, Magazinen und Schäften kombinieren.

| Modell | Zum Ausprobieren |
| --- | --- |
| Armsel Striker | Offener Trommelkäfig oder verstärkte Trommel, dazu Kurzlauf und Skelettgriff |
| XM25 CDTE | Gitterbrücke, kurzer oder langer Lauf, transparentes Vierermagazin |
| AWM | Freischwinger mit offenen Spangen |
| CheyTac M200 Intervention | Leiterchassis, Stummelschaft und 14er-Trommel |
| G28 und GL06 Billard | Blockchassis bzw. Kurzblock mit zurückgesetztem Lauf. Beim G28 sitzt das Licht an der verkürzten Schiene. |
| M14 EBR und Dragunov SVD | Bullpup mit Brückenschaft bzw. Lochschaft, Magazin und Auswurf hinter dem Griff. Bei der SVD passt die 36er-Doppeltrommel dazu. |
| Tomahawk und Pistole | Gabel- oder Keilkopf mit Kurzholm oder Langstiel |
| Browning M2 | Tellerlafette und 75er-Gurttrommel |

## 4.7 · Bewegung und Nahaufnahmen

114 neue Sonderproben ergänzen die 24 vorhandenen für freie Umbauten. Probiere die **MP5** beim Magazinabwurf, die Bodenplattform des **Murmeltiers** und das Magazin unter der Ladespule des **Gotthards** aus. In der Zeitleiste kannst du pausieren und einzelne Schritte vor- und zurückgehen.

**Einbau ansehen** steht für alle freien Umbauten bereit. Wähle einen beweglichen Schaft für **Schaft klappen** oder **Schaft schieben**. Die Vorschau spielt die Bewegung an einer Kopie vor. Beim Nachladen und Prüfen richten sich Hände und Finger nach Lage und Breite des Magazins. Beim Ziehen und Wegstecken ändern Schaft, Trommel, Lauflänge und Lage des Magazins den Bewegungsbogen.

## 4.8 · Gesamtprüfung

Im Sparmodus berechnet der Drehteller die lokale Lage der festen Modellteile einmal beim Aufbau. Beim Drehen bewegt sich die gesamte Gruppe. Für die Animationen bleiben die einzelnen Gelenke beweglich.

Der Test der 828 Vorlagen umfasst Serie, Klassisch, Modern, Freier Umbau, Kit I und Kit II. Dazu kommen zusammengebaute Varianten pro Gehäuse, Lichtstrahlen, Visierachsen, Mündungen während des Rückstosses und Waffenwechsel mit normaler und reduzierter Bewegung. Der separate Kontakttest rotiert die Anbauteile zwischen den Gehäusen. Damit werden die angebotenen Formen abgedeckt, ohne jedes mögliche Teileprodukt durchzuspielen.

Aus dem Verzeichnis `fehldruck` ausführen. Für die Browserprüfung werden Python, Playwright und Chromium benötigt.

```sh
node tests/werkstatt44.mjs
node tests/werkstatt45.mjs
node tests/werkstatt46.mjs
node tests/werkstatt47.mjs
node tests/werkstatt47-haende.mjs
node tests/werkstatt48.mjs
node tests/werkstatt37.mjs
node tests/werkstatt37-achsen.mjs
node tests/werkstatt37-leistung.mjs
python3 -B tests/werkstatt48.py
```

Für schnelle Einzelprüfungen akzeptiert der Vorlagentest Modellkennungen, etwa `node tests/werkstatt48.mjs striker xm25 svd`. Der Desktop-Test öffnet das Archiv im Spiel. Der Touch-Test lädt die Werkstatt isoliert im Sparmodus und drosselt den Browserprozessor. Die Messwerte der WebGL-Vorschau gelten für diese Simulation.
