# FELINE RIDER – Die Kartonphysik

[Zum Zeichenbrett](index.html) · [Einzeldatei für unterwegs](Feline-Rider-offline.html) · [Probefahrt ohne Ton](previews/probefahrt.webm) · [Spieleübersicht](../index.html#spiele)

Ted liefert heute selbst aus. Drück die Leertaste und schau, wie er drei Dosen einsammelt. Mit Esc kommst du zurück. Verschiebe ein Kurvenstück oder radiere es weg und starte mit R neu.

![Das erste Zeichenblatt in Chrome](previews/editor.png)

## Der erste eigene Hügel

1. Wähle das Blatt mit dem Plus oder drücke **N**. Ted wartet bereits im Karton. Fasse ihn am Kopf an, um ihn zu verschieben.
2. Setze den blauen Stift links unter dem Karton an. Zeichne nach rechts, erst flach, dann abwärts. Lass die Kurve zum Schluss sanft nach oben auslaufen.
3. Drücke **Play**. Wenn Ted an der Schanze vorbeifliegt, pausiere und klicke auf den Stift an der Zeitleiste. So zeichnest du genau an der Stelle weiter.
4. Setze während der Fahrt mit **F** einen Kontrollpunkt vor der Schanze. Nach einer Korrektur bringt **Enter** Ted mit demselben Schwung dorthin zurück. Ändert sich der Anlauf, entfernt das Spiel den ungültigen Punkt.

Das erste Blatt «Ab die Post!» lässt sich unter **Strecken → Demos** erneut öffnen. Im Hochformat hat es einen steileren Anlauf. Beim Drehen bleibt eine bereits geöffnete Zeichnung unverändert. Unter **Strecken → Rätsel** stehen alle 15 Aufgaben zur Wahl. In den Rätseln bleiben Start, Vorgaben und Gegenstände fest. Ein Stiftbudget gilt nur für neu gezeichnete blaue und rote Linien.

| Eingabe | Wirkung |
| --- | --- |
| P, L, K | Freihand, Gerade oder Kurve. Bei der Kurve zuerst die Endpunkte aufziehen, danach den Kontrollpunkt für die Biegung antippen. |
| 1, 2, 3 | Blau trägt, Rot trägt und beschleunigt, Grün zeichnet ohne Kollision. Die Pfeile zeigen Zeichenrichtung und tragende Seite. Von rechts nach links entsteht eine Decke. |
| V | Strich oder Gegenstand wählen. Rahmen ziehen oder mit Umschalt ergänzen. Einen Griff ziehen, um den Punkt zu ändern. In der Mitte ziehen, um die Auswahl zu verschieben. Oben lässt sich die Richtung umkehren. |
| E, Entf | Einzelne Segmente radieren oder die Auswahl löschen. |
| S, O | Start samt Richtung und Tempo einstellen oder einen von neun Gegenständen platzieren. |
| Alt, Strg+Z, Strg+Y | Einrasten kurz abschalten, rückgängig machen, wiederholen. Unter macOS funktioniert auch die Befehlstaste. |
| H, rechte oder mittlere Maustaste | Blatt verschieben. Mausrad zoomt um die Zeigerspitze. Tab zeigt die Strecke, Pos1 findet Ted. |
| Leertaste, R, Esc | Abspielen oder pausieren, neu starten, zum Editor zurückkehren. |
| F, Enter | Fahrt merken und am letzten gültigen Kontrollpunkt starten. |
| Pfeil links oder rechts | Pausieren und einen Schritt von 1/120 s zurück oder vor. Am Schieber lässt sich die bisherige Fahrt durchsuchen. |
| Zahl neben Play, Kreis mit Dreieck | Tempo zwischen 0,1× und 4× wählen oder die letzte Fahrt wiederholen. |
| Touch | Mit einem Finger zeichnen. Zwei Finger bewegen oder zoomen das Blatt. Beim zweiten Kontakt entfällt die noch unbestätigte Linie. Die Leiste lässt sich rechts oben einklappen. Vollbild steht auch in den Einstellungen. |

## Zeichnungen mitnehmen

Der letzte Entwurf liegt in IndexedDB unter `nassfutter.feline-rider`, Version 1, Speicher `tracks`, Schlüssel `current`. **Kopie speichern** legt eine eigene benannte Fassung mit WebP-Vorschau an. Beim Wechsel des Blatts wandert ein geänderter Entwurf ebenfalls in die Galerie. Die Galerie kann Kopien duplizieren, umbenennen und nach Bestätigung löschen. Einstellungen und gelöste Rätsel stehen im lokalen Schlüssel `nassfutter.feline-rider.settings.v1`. Kontrollpunkt, Verlauf der Bearbeitung und Zeitachse gehören zur laufenden Sitzung.

Das Browserprofil, der Ursprung und die Behandlung lokaler Dateien bestimmen, welche Spielstände sichtbar sind. Ein Download enthält das Spiel ohne persönliche Zeichnungen. Für einen Gerätewechsel oder bei gesperrtem Speicher **JSON exportieren** wählen. Das Format `feline-rider` in Version 1 enthält Start, Segmente, Gruppen und Gegenstände. [decode](model.js) prüft vor dem Ersetzen die Geometrie, die Typen und die unveränderten Rätselvorgaben. Grenzen sind 20 MiB, 100 000 Segmente, 1 000 Gegenstände und 80 Bälle. Grosse Koordinaten und die Anzahl der belegten Rasterzellen sind begrenzt.

**Foto** liefert eine PNG-Datei der Zeichenfläche. Nach einer Fahrt bietet **Strecken** in Browsern mit MediaRecorder ein stummes Video der Wiederholung im gewählten Tempo an. Pause beendet die Aufnahme. Liefert der Recorder leere Daten, berechnet [video.js](video.js) die Fahrt erneut und bündelt die VP8-Bilder des Browsers als WebM mit 30 Bildern pro Sekunde. Die Dauer und Auflösung beeinflussen Speicherverbrauch und Rechenzeit.

## Umsetzung und Quellen

- Die [Werkzeugbeschreibung aus der Flash-Ära](https://nunzioweb.com/games/line_rider/user-manual.htm) und die öffentlich abrufbaren Vorschaubildfolgen von [Mountain King](https://www.youtube.com/watch?v=RIz3klPET3o) und [How To Make a Line Rider Track With Music](https://www.youtube.com/watch?v=PuvbTZwEn-M) dienten der Recherche. Kleine Änderungen am Absprung verschieben die Landung. Deshalb bleiben Zeichnung, Fahrt, Einzelbild und Korrektur auf demselben Blatt. Es wurden keine Spielgrafiken oder Streckendaten der Vorbilder übernommen.
- [editor.js](editor.js) bündelt Zeigerereignisse, vereinfacht Freihandstriche und verbindet nahe Enden. Bei Glättung null bleiben die abgetasteten Punkte erhalten. [view.js](view.js) trennt Zeichenblatt, Kamera und interaktive Vorschau. [game.js](game.js) hält die Zustände Bearbeiten, Abspielen und Pause sowie bis zu 100 Bearbeitungsschritte.
- [physics.js](physics.js) verwendet ein Raster mit Zellen von 96 Zeicheneinheiten. Der Starrkörper hat mehrere Kontaktpunkte. Bewegte Punkte werden mit der tragenden Halbebene geschnitten. Teilzeitschritte begrenzen den Weg bei hohem Tempo. Impulse wirken als Druck, Reibung und Drehmoment. Eine Federung bewegt Teds Schwerpunkt, Nacken und Pfoten. Bei harten Stössen lösen sich die Sitzbindungen und die Körper rollen getrennt. Ein Looping braucht die passende Geschwindigkeit und Geometrie.
- [model.js](model.js) speichert anfangs alle 30 Schritte ein vollständiges Abbild. Ab 1 200 Intervallen verdoppelt sich der Abstand. Die Wiedergabestufe bestimmt die Anzahl fester Schritte. Beim Ändern einer Strecke rechnet das Spiel bis zum Kontrollpunkt nach und prüft den Zustand. [levels.js](levels.js) wertet die Ziele der Rätsel aus. Die Lösungsstriche liegen ausschliesslich in den Tests.
- [art.js](art.js) zeichnet Ted anhand seines [Originalporträts](../assets/cast/ted.webp) und der [Gesichtsstudien](../zoomies/gesichter.webp) neu. Die Körperteile verwenden die Gelenkpositionen. Der Schal folgt einer Kette von elf Punkten. [audio.js](audio.js) erzeugt Wind, Kartongeräusche, Katzenlaute, Signale und Musik lokal. Musik startet stumm und lässt sich getrennt regeln.
- [Coverwerkstatt](../tools/feline-cover.html) rendert das Titelbild mit derselben Figur. Die Browserfunktion `cover(1600)` beziehungsweise `cover(720)` liefert das WebP als Daten-URL. Das Spiel verwendet die Studiografik als Favicon, DM Sans, Bangers und Caveat aus [assets/fonts](../assets/fonts/). Die Offline-Ausgabe enthält die zugehörigen Lizenztexte.

## Prüfung der Arbeitskopie am 17. Dezember 2026

Im Repository-Stamm ausführen. Die Browserprüfungen verwenden Python, Playwright, Chrome und ein eigenes temporäres Profil. Für die lokale Einzeldatei nach Änderungen zuerst `node tools/feline-offline.cjs` aufrufen.

```text
node --test tests/feline-physics.test.cjs tests/feline-levels.test.cjs tests/feline-editor.test.cjs
node tools/feline-offline.cjs --check
python tests/feline-rider.browser.py
python tests/catalog-browser.py
```

| Bereich der [Checkliste](../QUALITY_CHECKLIST.md) | Ergebnis und Nachweis |
| --- | --- |
| A1–A8, T1–T2, T7–T8 | **Bestanden** in Chrome 159.0.8154.60 auf Windows. Katalog unter Unterpfad, Suche, Aufruf, Favorit, Verlauf, Rückweg, zwölf Katalogansichten, Maus, Tastatur, Vollbild, emulierte Finger und Zoom. Direkter Spielstart und heruntergeladene Einzeldatei ohne Netz geprüft. Beim direkten Öffnen der übergeordneten Katalogdatei meldete Chrome eine blockierte Vorladung der Barlow-Schrift. Über HTTP trat sie nicht auf. |
| M1–M2, M4–M5, M7–M9 | **Bestanden**. 45 Node-Tests mit Node 24.15.0. Ein Hügel, Gravitationsfahrt, rote Richtung, grüne Durchlässigkeit, schneller Wand- und Bodenkontakt, langsamer Absturz aus einem Kreis, Trennung von Ted und Karton, alle Objekte, beide Einstiegsblätter, acht vollständige Demos und 15 Lösungen samt Gegenproben. Alle sechs Wiedergabestufen liefern im Vergleich nach derselben Schrittzahl denselben Zustand. |
| Rätsel mit Eingaben | **Bestanden**. In Chrome wurden alle 15 Lösungen je einmal mit Maus bei 1366 × 768 und Touch-Emulation bei 390 × 844 und 844 × 390 eingezeichnet. Für die Serienläufe führt der Test die normalen Simulationsschritte beschleunigt aus. Die acht Vorführungen liefen auch über den Galeriedialog bis zum Ziel. |
| P1–P5 | **Bestanden** für die geprüften Bildausschnitte und den technischen Tonlauf. [Hügel](previews/huegel.png), [Looping](previews/looping.png), [Abflug](previews/abflug.png), [Hochformat](previews/touch-390.png) und [Karte](previews/karte.png) visuell kontrolliert. Nachgebessert wurden die mobile Werkzeugleiste, das Ausrollen nach einem Unfall und die Galerieansicht. 15 Audiokonstellationen wurden im OfflineAudioContext geprüft. |
| T3 | **Bestanden** im Kurztest. Der Physiktest umfasst 25 000 Segmente. Bei der Browserfahrt mit 8 809 Segmenten ergaben 90 Bildintervalle in allen drei Ansichten rund 60 Bilder pro Sekunde. Die zusätzliche lange Gerade liegt grösstenteils ausserhalb des sichtbaren Bereichs. Die Messung ist keine Garantie für Mobilhardware oder dichte Zeichnungen. |
| T4–T5 und Export | **Bestanden** für Sitzung, benannte Kopien, Duplizieren, Umbenennen, Löschen, JSON-Rundreise, fehlerhafte Importe, PNG und Video. Bei gesperrter IndexedDB und gesperrtem localStorage erschienen Speicherhinweise. Zeichnen, Fahren und JSON-Download blieben möglich. Der erste GPU-Lauf lieferte leere MediaRecorder-Daten. Nach dem Einbau des zweiten Exportwegs liessen sich 55 Bilder des WebM-Testclips dekodieren. Die [Probefahrt](previews/probefahrt.webm) stammt aus MediaRecorder mit Software-Rendering und enthält 278 dekodierbare Bilder. |
| M3, M6, M10 und Altstände | **Nicht zutreffend**. Kein Gegner-, Boss- oder Mehrspielermodus und keine ältere Version des Speicherformats. |
| A9, D1–D4 | **Bestanden**. Karte und Profil, beide Covergrössen, lokale Links, Prüfbefehle und Stand der Einzeldatei kontrolliert. Die parallel hinzugekommenen Katalogeinträge blieben erhalten. |
| Grenzen | **Nicht geprüft** auf einem echten Android-Gerät, in weiteren Browserfamilien, über physische Lautsprecher und bei dauerhaft erschöpftem Gerätespeicher. Die Spielabnahme belegt keine Veröffentlichung. |
