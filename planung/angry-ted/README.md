# Angry Ted · Von der Zwillingsbrücke zur Futterfestung

**Umgesetzt am 18. Dezember 2026** · [Spiel](../../angry-ted.html) · [Offline-Fassung](../../angry-ted.zip) · [Spielprofil](../../GAME_REFERENCES.md#spiel-angry-ted)

In den sechs Zimmern stehen jetzt **118 Laras in 24 Burgen**. Die ersten drei Level bleiben als Einstieg erhalten. Ab der Sofafalle gibt es neue Tragwerke. In der Futterzentrale steigt die Zahl der Laras von sieben auf neun. Wer den vorderen Turm umwirft, kann die Trümmer gegen die Mitte fliegen lassen oder mit dem nächsten Ted direkt aufs Depot zielen.

![Punkt sechs im Spiel mit neun Laras und einem Dreifach-Ted in der Schleuder](punkt-sechs.jpg)

[Level 18 im Hochformat](haengematte.jpg) zeigt oben die vergrösserte Burg und darunter die feste Übersicht zum Zielen. An der Hängematte tragen beide Türme die Seile mit. Ein Treffer gegen ihre Füsse kann auch den Steg dazwischen kippen.

### Was im Spiel zählt

- **Alle Laras umwerfen.** Drei Schüsse bleiben. In den Leveln 1 bis 6 und 9 gibt ein Schuss fünf Sterne, in den übrigen reichen zwei. Der Schubladengriff in 7 und die Wippe in 14 sind freiwillig. Im letzten Level springt die Uhr auf 06:00 und der Automat öffnet sich, wenn die neunte Lara fällt.
- **Den nächsten Ted erkennen.** Goldene Ballen zeigen den Schub, eine Dose mit Ring verrät die Explosion, zwei kleine Köpfe kündigen die Teilung an und breite Sohlen den Stampfer. Die Merkmale erscheinen schon in der Schussleiste. Ted spannt sich beim Zielen an und reagiert nach einem Treffer oder Fehlwurf. In acht Leveln lässt sich die Reihenfolge vor dem ersten Schuss wechseln.
- **Weiterspielen.** Die freie Levelwahl, die früheren Bestwerte und das Einlesen von Spielständen aus Version 3 bleiben erhalten. Der Download enthält das ganze Spiel mit Ton in einer HTML-Datei.

### So wurde geprüft

- Die [Modelltests](../../tests/angry-ted.test.cjs) laufen mit `node --test tests/angry-ted.test.cjs`. Die [Schussfolgen](../../tests/angry-ted.routes.json) belegen für alle 32 Startfolgen fünf Sterne, eine Aufholjagd nach einem Fehlwurf und eine Niederlage nach drei Fehlwürfen. Die Startaufbauten bleiben zwölf simulierte Sekunden stabil. In Level 20 fällt die letzte Lara im Test erst mehr als fünf Sekunden nach dem zweiten Schuss.
- Von 432 gleichmässig verteilten Erstschüssen räumten pro Zimmer 35, 20, 16, 12, 16 und 3 jeweils die ganze Burg ab. In den Leveln 8, 16 und 24 öffneten alle neun Variationen der getesteten ersten Schüsse mindestens eine Stütze oder warfen eine Lara um. Dafür wurden Winkel und Kraft um bis zu zwei Grad und drei Prozentpunkte verändert.
- Der [Browser-Test](../../tests/angry-ted.browser.py) läuft mit `python tests/angry-ted.browser.py` und benötigt Playwright und Chrome. Er steuert die Bildzeit und prüft acht Fenstergrössen von 320 × 568 bis 1366 × 768, Maus, Touch, Tastatur, Pause, vier Siege, Bestwerte und die entpackte Offline-Datei mit reduzierter Bewegung.
- Lokale Messung in Chrome 159 ohne sichtbares Fenster bei 1366 × 768. Für Simulation und Zeichnen der Schlussburg lagen 95 Prozent der Schritte in zwei Durchläufen bei höchstens 4,4 bzw. 5,0 Millisekunden. Bei der früheren Burg mit zwei Laras waren es 1,8 bzw. 2,2 Millisekunden. Die Levelkarte überspringt in ihren Vorschaubildern das Setzen der Physik. Der Wechsel ins letzte Zimmer dauerte beim ersten Öffnen in derselben Messung rund 15 Millisekunden. Die Werte beschreiben diesen Rechner. Spieltests mit weiteren Personen und Messungen auf echten Mobilgeräten stehen aus.

---

<details>
<summary>Ursprünglicher Entwurf und Modellprobe vor dem Umbau</summary>

**Level- und Figurenplan vom 18. Dezember 2026** · [Spiel](../../angry-ted.html) · [Spielprofil](../../GAME_REFERENCES.md#spiel-angry-ted) · [Modelltests](../../tests/angry-ted.test.cjs)

Der erste Blick soll an einer Schwachstelle hängen bleiben. **Schiesse ich die Glasstütze unter den beiden Laras weg oder hole ich den hohen Turm von oben herunter?** Nach dem Einsturz entscheide ich neu, wo der nächste Ted am meisten ausrichtet.

Die sechs Zimmer und 24 Level bleiben. Der Vorschlag steigert die Kampagne von zwei auf neun Laras pro Burg, insgesamt von 52 auf 118. Im Finale stehen drei eigenständig tragende Bauten. Ein guter Treffer kann zwei davon ineinander kippen lassen. Der dritte Schuss bleibt als Reserve.

![Entwurf für Level 24 mit zwei Laras im Vorwerk, vier im dreistöckigen Mittelbau und drei im Depot](schlussburg.jpg)

*«Punkt sechs» als Modellprobe im vorhandenen Spiel. Geometrie und Hinweis sind für die Aufnahme angepasst. Schleuder, Ted und Schussleiste zeigen noch den bisherigen Stand. [Zur Figurenstudie](ted-varianten.png).*

## Wo der Aufbau heute an Wirkung verliert

In Level 3 stehen drei Laras auf einer Brücke mit zwei seitlichen Glasaufbauten. 14 bewegliche Teile aus Karton, Holz und Glas geben dem Schuss mehrere Angriffspunkte. **In 17 der 20 Level ab Nummer 5 stehen dagegen alle Laras auf einem einzigen, anfangs fixierten Träger.** Die Auslöser wechseln, der Absturz sieht oft gleich aus. Level 24 hat fünf Auslöser, zwei Laras und kein bewegliches Bauteil dieser drei Materialien.

Gezählt im lokalen `AngryTedModel` nach dem Setzen aller 24 Startaufbauten. Die Träger stammen aus `suspended()` in den Leveln 5–10, 12–16 und 19–24. Die an zwei Seilen bewegliche Hängematte in 18 zählt separat. In 20 der 24 Level liegt das bisherige Fünf-Sterne-Ziel bei einem Schuss.

Das Vorbild für den Rhythmus ist [Angry Birds Classic bei Rovio](https://www.angrybirds.com/explore/hall-of-games/). Die [Beschreibung der klassischen Schleudermechanik](https://www.angrybirds.com/games/rovio-classics-angry-birds/) verbindet das Zielen mit besonderen Fähigkeiten und einstürzenden Festungen. Für Ted liefern Sofa, Küchenschränke, Wäschekörbe und der Zmorge-Automat eigene Bauformen.

## Regeln für den Umbau

- **Alle Laras umwerfen gewinnt.** Ein Griff, eine Wippe oder eine Dose darf den Einsturz erleichtern. Pro Burg höchstens eine solche Abkürzung. Jeder Aufbau muss sich auch über seine tragenden Teile oder direkte Treffer räumen lassen. Eine ausgelöste Vorrichtung darf nie von sich aus eine Lara zählen.
- **Die Burg wächst sichtbar.** In der Küche kommen zwei getrennte Fundamente dazu, in der Waschküche versetzte Ebenen, im Keller ein hoher Mittelbau. Ab dem Wintergarten entsteht Platz für drei Angriffsbereiche. Die höchste Stelle liegt in Reichweite der Schleuder, der hintere Flügel ist tiefer. Die Spielfläche bleibt bei 1280 × 720 Einheiten, jede Lara behält ihre 74 × 116 grosse Trefferfläche.
- **Jeder gute Schuss verändert den nächsten.** Ein umfallender Vorbau legt eine zweite Stütze frei, ein abkippendes Dach wird zur Rampe. Eine seitlich verfehlte Stütze soll wenigstens Schaden zeigen. Nach einem Teileinsturz bleibt für jede stehende Lara ein freier Schussweg oder ein erreichbares Auflager.
- **Drei Teds, fünf Sterne.** Bis zum angegebenen Schussziel gibt es fünf Sterne, für jeden weiteren Schuss einen weniger, mindestens drei beim Sieg. Ein unerwarteter Volltreffer zählt voll. Die bestehende Belohnung für übrige Teds und Futterbeutel bleibt. In 15, 18, 22 und 23 entfällt die Pflichtkette für den fünften Stern. In 24 öffnet sich der Automat als Belohnung, sobald die letzte Lara fällt.

## Die 24 Level

Die Zahlen sind Entwurfsziele. **P** steht für Pfoten-Ted, **B** für Boom-Ted, **T** für Dreifach-Ted, **S** für Stampf-Ted. Die geplanten Startfolgen entsprechen dem Bestand. In acht Leveln ist vor dem ersten Schuss die zweite Folge wählbar. Die ersten drei Aufbauten bleiben als Massstab erhalten. Level 9 heisst hier «Drei Zinnen», weil der Fächer jetzt drei Teile der Burg trifft.

| Level und Arbeitstitel | Laras | Teds | 5 ★ bis Schuss | Aufbau und erste Entscheidung |
|---|---:|:---:|---:|---|
| **Wohnzimmer** | | | | **Stützen lesen lernen** |
| 01 Doppel-Depot | 2 | PPP | 1 | Zwei versetzte Böden. Ein Treffer gegen den vorderen Karton zieht beide Etagen mit. |
| 02 Glasresidenz | 2 | PPP | 1 | Die blaue Aussenstütze knackt leicht. Ein höherer Treffer kippt den Aufsatz. |
| 03 Zwillingsbrücke | 3 | PPP | 1 | Das linke Brückenende senkt beide Seiten ab. Der Mittelturm fällt in die Lücke. |
| 04 Sofafalle | 3 | PPP | 1 | Zwei Laras auf der Lehnenburg, eine auf dem Hocker. Flach übers Kissen federn oder die Lehne in den Hocker stossen. |
| **Küche** | | | | **Boom zwischen zwei tragenden Teilen einsetzen** |
| 05 Minz-Fabrik | 3 | BBB | 1 | Zwei kurze Regale bilden eine breite Tasche. Boom landet dazwischen und erreicht beide Innenfüsse. Die automatische Zündung verzeiht spätes Tippen. |
| 06 Kühlschrankspalt | 3 | BBB | 1 | Ein schmales Hochregal überragt einen niedrigen Anbau. Vor der Trennwand den Vorbau kippen oder über die Kante in die Fuge werfen. |
| 07 Besteckschublade | 4 | PPB | 2 | Zwei besetzte Schubladen übereinander, daneben ein Geschirrturm. Der Griff zieht nur das vordere Auflager weg. Ein Treffer auf das Glas hinten beginnt am anderen Ende. |
| 08 Doppelter Boden | 4 | PBP / BPB | 2 | Zwei besetzte Doppelregale mit überlappenden Böden. Pfote schiebt das linke Brett in den Nachbarn. Boom öffnet die Fuge von oben. |
| **Waschküche** | | | | **Trio über mehrere Höhen verteilen** |
| 09 Drei Zinnen | 4 | TTT | 1 | Drei gestaffelte Glasfronten liegen im Fächer. Früh teilen, damit die Mini-Teds Fuss, Mittelbrett und Dach getrennt treffen können. |
| 10 Sockentunnel | 4 | TTB | 2 | Zwei hohe Wangen lassen eine breite Durchfahrt frei. Spät teilen trifft die Rückwand, früh teilen reisst die Front auf. |
| 11 Trockengang | 4 | PPB | 2 | Eine lange, niedrige Reihe schmaler Wäscheständer kippt seitlich. Das Bügelbrett bietet einen Abpraller hinter den ersten Ständer. |
| 12 Grosse Wäsche | 5 | TBB | 2 | Zwei Laras auf dem Korbturm, zwei am Trockenständer, eine auf dem lose aufliegenden Steg. Trio öffnet die Front. Boom erreicht danach die freigelegte Ecke. |
| **Hobbykeller** | | | | **Von oben angreifen** |
| 13 Deckel drauf | 5 | SSS | 2 | Breiter Deckel über zwei Kistenstapeln. Ein mittiger Stampfer drückt beide auseinander, ein Randtreffer kippt den Deckel in den Anbau. |
| 14 Katzenwippe | 5 | SSS | 2 | Hoher Werkstattturm und tiefer Schuppen. Aufs grosse Dach stampfen oder per Wippe eine Dose gegen die hintere Stütze werfen. |
| 15 Das falsche Brett | 5 | PSB / SPB | 2 | Ein Brett kragt über einem gläsernen Erker aus. Pfote schiebt es seitlich heraus, Stampf knickt den Überhang nach unten. |
| 16 Feierabend | 6 | TSS | 2 | Eine dreistöckige Werkbank mit zwei Seitenflügeln. Trio nimmt seitlich die Verstrebungen. Stampf drückt den freigelegten Mittelboden durch. |
| **Wintergarten** | | | | **Den Einsturz von einem Bau zum nächsten lenken** |
| 17 Minze im Topf | 6 | PPB | 2 | Drei kurze Gewächshäuser auf absteigenden Sockeln. Den ersten Rahmen in den zweiten kippen oder den Topf über die Dächer rollen lassen. |
| 18 Hängematte | 6 | TPT | 2 | Zwei Laras pro Turm, zwei im Tuch dazwischen. Ein Seil löst einen seitlichen Schwung aus. Wer die Turmfüsse trifft, nimmt die Aufhängung gleich mit. |
| 19 Giesskannenpost | 6 | BPB / PBP | 2 | Ein offener Innenhof trennt die Flügel. Boom bricht die linken Innenstützen, Pfote schwingt die Kanne gegen den rechten Balkon. |
| 20 Glasdach | 7 | STB / TBS | 2 | Zwei niedrige Anbauten flankieren einen hohen Glaskern. Stampf bricht das Dach ein. Trio trifft von der Seite die versetzten Glasfelder. |
| **Futterzentrale** | | | | **Die erste Bresche selbst wählen** |
| 21 Nachtschalter | 7 | PTP / TPB | 2 | Breites Pförtnerhaus, hohe Zentrale, flaches Lager. Unter der Theke liegt eine offene Schussbahn zum Mittelfuss. Oben kann Trio zwei Balkone abräumen. |
| 22 Dosensalat | 7 | BSB / SBB | 2 | Dosensilo neben zwei versetzten Magazinen. Boom sprengt die Seitenwand, Stampf öffnet das Silo von oben. Rollende Dosen können den Nachbarbau treffen. |
| 23 Noch zehn Sekunden | 8 | TPB / PBT | 2 | Zwei Doppeltürme mit je drei Laras und zwei auf dem Ladepier. Trio öffnet die obere Galerie. Pfote schiebt den Pier gegen den Fuss des zweiten Turms. Die Uhr ist Kulisse. |
| 24 Punkt sechs | 9 | TSS / PBB | 2 | Vorwerk, Hauptturm und Depot tragen 2 + 4 + 3 Laras. Flach durch die Front teilen oder mit Schub in die Mitte fliegen. Den zweiten Schuss bestimmt der Rest der Burg. |

## Ted schon vor dem Abschuss erkennen

![Vier Entwurfsmotive mit Originalporträt, jeweils in Bereitschaft, bei der Aktion und als kleines Symbol in Graustufen](ted-varianten.png)

*Standbilder für die Gestaltung mit [Teds Porträt](../../assets/cast/ted.webp) und gezeichnetem Zubehör. Im Spiel bleibt der vorhandene Fotofreisteller die Grundlage. Die [Figurenregeln](../../CHARACTERS.md#ted) geben Gesicht und Verhalten vor.*

Die Schleuder zeigt bereits Zubehör. Im kleinen Bild verdecken Gabel und Band Teile davon. `makeQueue()` verwendet für alle drei Plätze dasselbe Foto, `syncHUD()` ergänzt Kürzel und Farbe. Die neue Pose soll schon beim Warten verraten, was ein Tipp auslöst.

| Variante | Warten und Spannen | Flug und Treffer |
|---|---|---|
| **Pfoten-Ted** · Gold | Zwei grosse Ballen kneten abwechselnd. Beim Ziehen stützt sich Ted mit beiden Pfoten sichtbar vor dem Band ab. | Beim Schub schnellen die Pfoten in Flugrichtung, der Schal folgt. Am Holz federn die Pfoten kurz zurück. |
| **Boom-Ted** · Orange | Die Dose ragt links über die Schulter. Der grosse Zugring wackelt beim Einsteigen und steht beim Zielen still. | Nach dem ersten Kontakt hebt sich der Deckel über die echten 0,7 Sekunden bis zur Zündung. Ein früher Tipp löst den Druckring sofort am Ort der Explosion aus. |
| **Dreifach-Ted** · Türkis | Zwei kleinere Köpfe schauen nacheinander aus Seitentaschen. Beim Spannen bilden alle drei einen breiten Fächer. | Beim Teilen gehen die Köpfe direkt in die drei Flugkörper über. Jeder hinterlässt seine eigene kurze Spur. Die Minis tragen keine weiteren Beutel. |
| **Stampf-Ted** · Violett | Zwei breite Profilsohlen ragen unter dem Körper hervor. Ted verlagert langsam sein Gewicht und zieht beim Spannen die Knie an. | Beim Stampfen richtet er beide Sohlen nach unten. Erst der Bodenkontakt oder die Landung auf der Burg erzeugt Staub und zwei Abdrücke. |

**Gemeinsamer Ablauf.** Beim Warten blinzelt Ted, ein Ohr dreht sich, die Schwanzspitze zuckt. Beim Ziehen folgt der Blick der Flugbahn. Die Ohren legen sich mit der Zugstärke an. Beim Loslassen strecken sich Körper und Schal kurz in Flugrichtung. Als Richtwerte für die ersten Bewegungsproben gelten 100 Millisekunden fürs Strecken und 150 Millisekunden fürs Abfedern. Auf einen guten Einsturz reagiert der nächste Ted mit einem zufriedenen Blick, nach einem Fehlschuss putzt er demonstrativ die Pfote. Wenn die Reserve leer ist, übernimmt das Ergebnisporträt die Reaktion. Keine Geste verzögert einen Schuss.

**Kleine Ansichten.** Dasselbe Merkmal erscheint in Warteschlange, Schleuder, Schussleiste, Levelwahl, Hilfetext, Fähigkeitstaste und Randanzeige. Für die 33-Pixel-Ansicht Gesicht und Hauptmerkmal eng fassen, feine Nähte weglassen. Eine Umrandung markiert den aktuellen Ted. Beim Wechsel der Startfolge sofort alle drei Bilder und zugänglichen Namen aktualisieren. Die Fähigkeitstaste zeigt die Aktion, etwa «Teilen». Nach Gebrauch bleibt die Silhouette, der Hinweis auf die verfügbare Aktion erlischt.

**Bei vielen Laras.** Die gefährdete Lara schaut zuerst zur knarrenden Stütze. Ihre Nachbarin hebt erst die Arme, wenn sich ihr Boden bewegt. So lässt sich eine Kettenreaktion auch ohne Ton verfolgen. Bei drei schnellen Treffern genügt eine gemeinsame Meldung wie «Noch 2 Laras». Die Zählung läuft für jede Figur einzeln.

## Was die Schlussburg bereits zeigt

Die abgebildete Burg wurde nur im Arbeitsspeicher anstelle von `feeder()` in Level 24 aufgebaut. Für diese Probe blieb die Ted-Folge nach einem Fehlwurf fest. Die vorhandene Matter-Physik, Trefferwertung und drei Schüsse blieben erhalten. **Sieben Holzböden und 14 Stützen tragen neun Laras.** Zusammen mit Boden und zwei Beuteln sind es 33 Körper vor dem ersten Schuss.

| Folge | Erster Schuss | Zweiter Schuss | Ergebnis |
|---|---|---|---|
| Trio → Stampf | 20° · 95 % · teilen ab x = 430 | 40° · 95 % · stampfen ab x = 1000 | 4 → 9 Laras, 5 ★ |
| Pfote → Boom | 35° · 85 % · Schub ab x = 430 | 35° · 90 % · zünden ab x = 950 | 5 → 9 Laras, 5 ★ |

Auch nach einem absichtlichen Fehlwurf gelangen auf beiden Routen vier Sterne. In einem Raster aus je 120 verschiedenen Erstschüssen mit festem zweitem Schuss gewannen **15 von 120** Versuchen mit Trio und **34 von 120** mit Pfote. Keiner dieser Erstschüsse räumte allein die ganze Burg. Mit einem frei gewählten Nachschuss können andere Ergebnisse entstehen. Die Trio-Route braucht als Erstes einen grösseren Bereich für einen guten Treffer. Dazu die untere Glasstütze etwas freier stellen und die Fuge vor der Mitte verbreitern. Dann beide Routen erneut testen.

<details>
<summary>Aufbau und Messverfahren für die Wiederholung</summary>

Alle Masse sind Weltkoordinaten. Die Oberkante eines Holzbretts liegt bei y, die Dicke beträgt 18. Zwei je 24 breite Stützen stehen bei x ± Abstand und reichen von der Brettunterseite bis zur darunterliegenden Oberkante oder zum Boden bei y = 610. Die letzte Spalte nennt die Standorte auf dem jeweiligen Brett. Von unten nach oben bauen, jeweils linke und rechte Stütze, Brett, dann Laras.

| Bauteil | x | y | Breite | Abstand | Links / rechts | Lara bei x |
|---|---:|---:|---:|---:|---|---|
| Vorwerk unten | 563 | 513 | 178 | 68 | Glas / Karton | 563 |
| Vorwerk oben | 563 | 351 | 168 | 66 | Karton / Glas | 563 |
| Mitte unten | 820 | 535 | 276 | 113 | Karton / Glas | 770, 870 |
| Mitte Galerie | 820 | 378 | 272 | 113 | Glas / Karton | 820 |
| Mitte oben | 820 | 221 | 192 | 77 | Karton / Glas | 820 |
| Depot unten | 1115 | 510 | 268 | 113 | Holz / Glas | 1067, 1163 |
| Depot oben | 1115 | 355 | 264 | 113 | Karton / Glas | 1115 |

Zum Schluss `pouch(545)` und `pouch(1150)`. Nach dem normalen Setzen blieben alle Körper über zwölf weitere Simulationssekunden am Ort. Wie im [Testhelfer](../../tests/angry-ted.test.cjs) bei 60 Schritten pro Sekunde vor jedem Schritt die erste verfügbare Aktivierung ab dem genannten x-Wert nutzen. Raster je Route mit 10° bis 45° in Fünferschritten, 80 bis 100 % in Fünferschritten und x = 330, 380 oder 430. Zweiter Schuss wie in der Tabelle. Falls der Kontakt früher erfolgt, kann die Aktion ausbleiben.

Für den Test nach einem Fehlschuss zuerst 10° bei 20 % ohne Aktion. Dann entweder Stampf bei 15° und 90 % ohne Aktion sowie Stampf bei 40° und 95 % ab x = 1000 oder Boom bei 35° und 80 % ab x = 476 sowie Boom bei 40° und 95 % mit automatischer Zündung. Ergebnis 0 → 6 → 9 bzw. 0 → 2 → 9.

</details>

## Reihenfolge für die Umsetzung

1. **Zuerst 8, 16 und 24 bauen.** Vier, sechs und neun Laras ergeben drei vergleichbare Grössen. Neben Level 3 spielen. Bei jedem Entwurf müssen sich mindestens zwei sinnvolle erste Ziele zeigen. Wenn die Burg zu schwer ist, zuerst die Tragflächen, Abstände und Fallwege ändern. Die Schusskraft und die Zahl der Teds bleiben vorerst gleich.
2. **Alle vier Teds an diesen Burgen prüfen.** In `AngryTedRenderer.ted()`, `waitingCats()` und `sling()` Körper, Zubehör und vordere Pfoten getrennt zeichnen. Die Pose folgt der Simulationszeit `s.time` und den Ereignissen `boost`, `split`, `explosion`, `slam` und `land`. Der Filter in `consume()` verwirft heute `land`, obwohl die Landeeffekte schon vorgesehen sind. Das Ereignis einmal pro Landung durchlassen. Die Radien 34 für normale Teds, 40 für Stampf und 22 für Minis bleiben gleich.
3. **Danach Zimmer für Zimmer umbauen.** In `LEVELS` und `buildRoom()` Bauplan, Schussziel und Hinweise gemeinsam pflegen. Im Finale die Futterausgabe an die letzte gefallene Lara binden. Alte Sonderfälle für den Austausch des zweiten Teds in 12, 16 und 24 sowie die automatische Entriegelung in 24 entfallen. `finishWin()`, `finishShot()`, `resetAim()`, `focusPoint()`, `taskHint()`, `renderLevels()`, `syncHUD()` und `result()` auf dieselben Regeln abstimmen. Zielhilfe und Zeitlupe sollen beide Angriffswege unterstützen. Keine alten Winkelrezepte für umgebaute Burgen anzeigen.
4. **Durchspielen und nachjustieren.** Levelvorschau, Hilfe, Katalogtext und [Spielprofil](../../GAME_REFERENCES.md#spiel-angry-ted) mit dem tatsächlichen Umbau aktualisieren. Die 24 Plätze, acht Wahlmöglichkeiten, freie Levelwahl, Fortsetzen, Sterne und Bestwerte unter `angryTed.progress.v4` einschliesslich des bisherigen Einlesens von v3 erhalten. Vorhandene Arbeit an Menü und Rückweg beim Zusammenführen bewahren.

### Wann ein Level fertig ist

| Prüfung | Abnahmekriterium |
|---|---|
| Tragwerk | Nach dem Setzen zwölf Sekunden ohne Schuss, weniger als drei Weltpixel Drift je Körper, null Punkte und keine gefallene Lara. Bei übereinanderliegenden Zielen genug Raum für den echten Fall lassen. `targetHasFallen()` erkennt unter anderem mehr als 49 Pixel Absenkung über länger als 0,16 Sekunden. |
| Treffer und Reserve | Für alle 24 Standardfolgen und acht Alternativen einen Fünf-Sterne-Weg mit regulären Eingaben belegen. Ab Level 8 je Burg einen zweiten Angriffspunkt, einen Sieg nach einem Fehlwurf und eine Lösung ohne Hilfsmechanik prüfen. Drei Fehlschüsse führen zur Niederlage. |
| Spielraum | Für jede der drei Pilotburgen um eine gute Eröffnung Winkel um ±2° und Kraft um ±3 Prozentpunkte variieren. Als erstes Ziel sollen mindestens sechs der neun Kombinationen einen sichtbaren Bereich öffnen oder eine Lara umwerfen. Danach den zweiten Schuss dem Einsturz anpassen. Das bisherige Raster aus 432 Erstschüssen zum Vergleich nachführen. |
| Letzter Einsturz | Jede Lara löst genau ein `laraDown` aus. Auch ein spät kippender Träger nach fünf Sekunden muss vor dem Ergebnis ausgewertet werden. Ruheerkennung und Zeitgrenze in `stepSub()` mit dem letzten Schuss prüfen. |
| Figur und Eingabe | Ohne Namen und Farbe jede Variante am stehenden 33-Pixel-Bild zuordnen und ihre Aktion nennen lassen. Pause friert die Pose ein, Zeitlupe verlangsamt sie, reduzierte Bewegung zeigt klare Schlüsselposen. Ziehen, Abbruch, Feinzielen und einmaliges Auslösen mit Maus, Touch und Tastatur prüfen. |
| Kamera und Leistung | 1366 × 768, 390 × 844 und 844 × 390 prüfen. Alle Köpfe, tragenden Füsse und die Schleuder bleiben frei. Im Hochformat ist die untere Übersicht die Eingabefläche. Die Detailansicht darf den Zugpunkt nie verschieben. Bildzeiten beim grössten Einsturz und beim Öffnen der Levelkarte mit dem Bestand vergleichen. |

### Prüfstand vor der Umsetzung

- **Bestand geprüft.** Alle 41 bestehenden Modelltests bestanden. Startbilder von 3 und 24 in Chrome bei 1024 × 620 und von 17 im emulierten Hochformat bei 390 × 844 gesichtet. Grundlage ist der lokale Arbeitsstand von [angry-ted.html](../../angry-ted.html) mit Git-Dateihash `03701a1f`.
- **Entwurf geprüft.** Nur die Schlussburg wurde im Modell simuliert. In Chrome passten die neun Laras sowohl bei 1120 × 640 als auch bei 390 × 844 in die Übersicht. Die Abbildung oben zeigt 1280 × 720. Die Figurenstudie zeigt statische Posen.
- **Noch offen.** Spieltests mit Menschen, laufende Animationen, physische Mobilgeräte, Leistung und die Abstimmung aller übrigen Entwürfe gehören zur Umsetzung. Spiel, Tests und Download bleiben bei diesem Planungsauftrag unverändert.

</details>
