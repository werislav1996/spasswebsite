# Huttwil · Operation Morgenrot

In der Spielebibliothek führt die Suche nach «Huttwil» zu FEHLDRUCK. Dort steht **Huttwil Open World** direkt unter **Kampagne · SWISSMAN**. **Huttwil frei erkunden** öffnet den Rundgang. [Spielablauf, Bedienung und Tests](HUTTWIL-EINSATZ.md)

**Stand** · Der Menüknopf öffnet die Einsatzkarte im laufenden FEHLDRUCK-Client. Hauptmenü, HUD, Einstellungen, Steuerung, Renderer und Bildschleife gehören zum Hauptspiel. Die Karte, ihre Missionsabläufe und der Weltstand bleiben Huttwil-spezifisch.

## Huttwil · Dynamische Open World

Diese Erweiterung läuft ausschliesslich im Huttwil-Einsatz. [Spielregeln und Bedienung](HUTTWIL-EINSATZ.md#huttwil-befreien) · [Weltablauf](huttwil/einsatz/welt.js) · [Regeltests](tests/huttwil-welt.mjs)

- [x] **1 · Gegenangriffe.** Der erste eigene Posten bleibt vor automatischen Angriffen geschützt. Ab dem zweiten kann ein Posten angegriffen werden. Das Tablet bietet Karte und Schnellreise. Nach 120 Spielsekunden entscheidet die tatsächliche Präsenz am Boden. Überlebende bleiben nach einem Verlust als Besatzung vor Ort. Eine Rückeroberung zählt in der Bilanz.
- [x] **2 · Strassenverkehr.** Ein bewaffneter Humvee patrouilliert zwischen feindlichen Posten. Ein BTR-80 mit Eskorte liefert bis zu vier Soldaten. Routen müssen befahrbar sein und brauchen Platz zum Halten. Bei blockierten Verbindungen wartet die KI. [Nachschub und Patrouille](huttwil/einsatz/versorgung.js) · [Prüfung](tests/huttwil-versorgung.mjs)
- [x] **3 · Verstärkung.** Anhaltender Alarm der Stufen 2 bis 5 ruft einen Humvee, einen Mi-8 mit Abseiltrupp, einen Steinbock oder einen Apache. Aktive feindliche Verstärkung sichert den Zielposten. Nur eine zusätzliche Alarmwelle gleichzeitig. [Fahrzeuge](huttwil/einsatz/fahrzeuge.js)
- [x] **4 · Flugabwehr.** Vier zerstörbare Stellungen mit Sichtprüfung, Vorwarnung, Salven und persistentem Schaden. Auf der Tabletkarte sind Standort und Reichweite wählbar. Sie greifen selbst geflogene Helis an. Alle sieben Unterstützungen bleiben verfügbar. [Flak](huttwil/einsatz/flugabwehr.js) · [Prüfung](tests/huttwil-flugabwehr.mjs)
- [x] **5 · Eigene Posten.** Zwei blau gekennzeichnete Wachen patrouillieren vor dem Eingang und verteidigen ihn mit begrenzter Munition. Treffer zählen zur Abwehr. Die Spielerstatistik und die Kill-Einblendung bleiben dem Spieler vorbehalten. Auf Mobile werden höchstens zwei Wachmodelle gleichzeitig dargestellt. [Wachen](huttwil/einsatz/besatzung.js) · [Prüfung](tests/huttwil-besatzung.mjs)
- [x] **6 · Huttwil befreien.** Etappen bei 5, 10 und 15 Posten. Bei 20 gleichzeitig gehaltenen Posten ist Huttwil befreit. Die Einsatzübersicht zeigt Fortschritt, Beststand, Verteidigungen, Verluste, Rückeroberungen und Lieferungen. Die freie Welt bleibt danach spielbar.

### Zusammenspiel und Abnahme

- [x] Alte lokale Spielstände weiterverwenden. Laufende Angriffe, Schäden, Schussreserve der Wachen, Restzeiten und Fahrten speichern. Während Aufträgen stehen die freien Ereignisse still. Für die neun Missionen und den Funk gelten ihre eigenen Regeln.
- [x] Steuerung, HUD und Flugpult im gemeinsamen FEHLDRUCK-Code unverändert lassen. [Vergleich](tests/huttwil-luftgleichheit.mjs) mit drei Zoomstufen, drei Kalibern, Flugbahn, HUD, Ton und sieben Stationen. Keine Kosten, Aufruflimits oder zusätzlichen Wartezeiten für Unterstützung.
- [x] [Mobile Grundprobe](tests/huttwil-einsatz.py) mit Hoch- und Querformat, einer Lupe, 14 Stationswechseln, Absprung, Waffenrad, Steinbock, Humvee, zwei Posten, Konvoi, Adlerauge, Laden und Gegenangriff.
- [x] 52 Node-Prüfprogramme für Huttwil, Werkhof und SWISSMAN bestanden. Geprüft sind auch beide Konvoirouten, die sechs späteren Storymissionen und die zehn Funkeinsätze. Beim Absprung aus einem selbst geflogenen Heli bleiben Angreifer und Fahrzeuge während Freifall und Fallschirmflug aktiv.
- [x] [Freispielprobe](tests/huttwil_welt.py) mit Touch und am Desktop. Zwei eigene Posten, beweglicher Wegpunkt, Angriff bei der Spinnerei, Schnellreise, Missionswechsel, Abwehr, Nachschubverlust, gegnerische Einnahme, Panzer bei Alarm 4 und Abschlussansicht mit 20 Posten. Flak Nord in beiden Browserproben über die Karte mit der AC-130 anvisiert und bei 28,6× mit 105 mm ausgeschaltet.
- [x] Nachschub und Patrouillen auf 12 Strassenachsen geprüft. Der Geländetest umfasste 106 befahrbare Routen. Die Eskorte sichert bei einem Überfall den Angriffsort. Für eine Lieferung zur Spinnerei fehlt ein geeigneter Haltepunkt an diesen Achsen.

Die Browserproben laufen in Chromium mit WebGL und SwiftShader. Die Mobilprobe verwendet simulierte Touch-Eingaben im Hoch- und Querformat. Die Freispielprobe beschleunigt die Uhr, setzt Ausgangsposten und Alarm, spielt einzelne Treffer ein und schützt die Spielfigur. Für die Abschlussansicht werden die restlichen Posten gesetzt. Eine Messung auf einem physischen Smartphone bleibt offen.

## Huttwil · Phasen 1 bis 4

Gilt für den Open-World-Einsatz in FEHLDRUCK. Die gemeinsame Steuerung, das AC-130-Flugpult und das HUD bleiben beim Hauptspiel. Die sieben Luftsysteme lassen sich weiterhin ohne Kosten, Einsatzlimit oder zusätzliche Wartezeit aufrufen. Die gewohnten Ladezeiten der einzelnen Waffen bleiben erhalten.

### Phase 1 · Missionsregeln und Kontrollpunkte

- [x] **04 · Black Hawk Down.** Die 24 Sekunden zählen innerhalb von 90 m um die Absturzstelle. Beim Verlassen stoppt die Haltezeit, die Welt läuft weiter. Die Rückkehr setzt den Zähler fort.
- [x] **08 · Geisterzug.** Am Dach werden Zugposition, Wagenposition und seitlicher Stand gespeichert. Daraus ergibt sich beim Wiederholen dieselbe Restzeit. Bei weniger als 30 Sekunden bleibt der Einstieg am Zugende erhalten. Alte Spielstände lassen sich laden.
- [x] **09 · Die letzte Ausgabe.** Angreifer gehören zum nächsten Posten innerhalb von 90 m. Im Anflug und während der Absetzung bleibt die Front offen. Um 05:00 Uhr entscheidet die tatsächliche Position. Ein entfernter Soldat kostet keinen Posten.

### Phase 2 · Rettung und Eskorte

- [x] **04 und 07.** [Rettungswege](huttwil/einsatz/rettungswege.js) prüfen Gelände, Gebäude, Wracks und den Rumpf des Helis. Piloten und Techniker weichen aus, wählen eine freie Tür, warten aufeinander, steigen über die Schwelle und sitzen auf eigenen Plätzen. Wer noch am Boden steht, braucht nach einem Frühstart eine neue Landung.
- [x] **05 · Nachtschicht.** Der Informant folgt durch Zimmer, Flur, Treppe und Tür. Hindernisse lösen eine neue Wegsuche aus. Bei Alarm kann eine Wache ihn beschiessen. Treffer, Deckung und Fehlschüsse laufen über das bestehende Schadenssystem.
- [x] **Treppenecke in der Krone.** Bei einem diagonalen Schritt an die innere Treppenwange blieb der Informant im ersten Stock zurück. Die Eskorte kann jetzt über eine freie Ecke abbiegen. Der rekonstruierte Abschnitt ist mit drei Schrittzeiten und einer Lücke in der Spur abgesichert.
- [x] **Prüfung.** [Kampagne](tests/huttwil-kampagne.mjs) mit vier Absturzorten, allen sieben Hotelzimmern, Alarm, Kontrollpunkten, Selbstflug und Ersatzabholung. [Einstieg und Deckung](tests/huttwil-rettungswege.mjs) mit gesperrter Tür, Abheben während des Einstiegs und Abbruch.

### Phase 3 · Karte, Figuren und Helikopter

- [x] **Karte.** Statische Kartenteile behalten ihre Transformation. Nicht sichtbare Detailgruppen verlassen den aktiven Szenenbaum. Der Wechsel zwischen parkierter und fahrender NINA sowie das Aufräumen der Szene bleiben abgedeckt.
- [x] **Heli und Figuren.** Schon am Boden gelten die Regeln für die Helikamera. Nahe Schützen bleiben detailliert. Nicht verwendete Figuren pausieren die Berechnung ihrer Gelenke bis zum nächsten Einsatz.
- [x] **Prüfung.** [Karte und Helikopter](tests/huttwil-kartenlast.mjs) sowie [AC-130-Vergleich](tests/huttwil-luftgleichheit.mjs) mit dem FEHLDRUCK-Werkhof.

Beim Vergleich mit dem Stand `ebffaaa` waren Zielpunkt, Bildwinkel, sichtbare Gegner und erfasste Kontakte in allen 304 Bildern der AC-130 gleich. Gemessen wurde die Anzahl lokaler Matrixberechnungen am Ende jedes Abschnitts.

| Abschnitt | Vorher | Jetzt |
| --- | ---: | ---: |
| AC-130 schwenken | 3 852 | 342 |
| AC-130 zoomen | 4 175 | 392 |
| Absetzflug | 4 192 | 322 |
| Black Hawk selbst fliegen | 3 753 | 428 |

Beim Selbstflug waren Bildwinkel und Anzahl sichtbarer Gegner gleich. Mit zufälligem KI-Takt schwankte die Summe der Markierungen im Flug um einen Kontakt. Beim Wiederverwenden der Modelle stimmten 2 736 geprüfte Werte für Positionen, Ausrichtungen und Waffenmündungen überein.

Der [mobile WebGL-Test](tests/huttwil_last.py) zeichnete 99 Bilder mit 50 Zoom- und 14 Stationswechseln sowie zwei Absprüngen und Landungen. Ein absichtlich unterbrochener WebGL-Kontext wurde wiederhergestellt. Es gab keinen ungeplanten Abbruch. Gemessen wurde in Chromium mit SwiftShader. Daraus lässt sich keine Bildrate für ein bestimmtes Smartphone ableiten.

### Phase 4 · Mobile Spielprobe und Schwierigkeit

Der [Prüfspieler](tests/huttwil-spielprobe.js) verwendet normale Bewegung, Waffen, Fahrzeugphysik und Schaden. Die [Browserprobe](tests/huttwil_spielprobe.py) öffnet das Menü und das Tablet per Touch. Bewegung und Zielen sind automatisiert, Ziele sind dem Test bekannt. Die Simulation läuft mit einer Testuhr. Es gibt weder künstlich vergebene Treffer noch Schutz vor dem Gegnerfeuer durch den Test.

- [x] Die AC-130 mit dem Werkhof pro Simulationsschritt vergleichen. Geprüft sind Flugbahn, drei Kaliber, drei Zoomstufen, Ton und HUD. Der Touch-Test prüft 53° → 15° → 2° → 53° in beiden Ausrichtungen und das Nachführen beim Feuern.
- [x] Die Startmeldung der Verteidigung nennt die bedrohte Front und warnt vor dem Mi-8 und seinen Abseilern. Der Spieler kann im Tablet zwischen den angegriffenen Posten wechseln. Gegnerstärke, Waffenwirkung und Unterstützung bleiben unverändert.

| Einsatz | PC | Touch | Ergebnis beider Durchläufe |
| --- | :---: | :---: | --- |
| 01 · Erster Brückenkopf | ✓ | ✓ | AC-130, Absprung, Fallschirm und Brocki bis ins Obergeschoss gesichert |
| 02 · Konvoi | ✓ | ✓ | Drei Bordwaffen gewechselt, acht Reisende am Ziel |
| 03 · Adlerauge | ✓ | ✓ | Anflug zum Soldatendenkmal, acht Personen im BLS-Zug evakuiert |
| 04 · Black Hawk Down | ✓ | ✓ | Absturzstelle gefunden, zwei Piloten ausgeflogen |
| 05 · Nachtschicht | ✓ | ✓ | Rosenbeet, nach der Korrektur ab gespeichertem Kontrollpunkt über die Treppe zum Treffpunkt |
| 06 · Stahlgewitter | ✓ | ✓ | Sitzwechsel, Panzerkanone und Unterstützung gegen beide Wellen |
| 07 · Tiefflug | ✓ | ✓ | Vier Techniker aufgenommen. Nach Abschuss auf dem Rückweg ab Kontrollpunkt alle vier zum Werkhof geflogen |
| 08 · Geisterzug | ✓ | ✓ | Auf dem fahrenden Zug bis zum Führerstand, gebremst und Ladung gesichert |
| 09 · Die letzte Ausgabe | ✓ | ✓ | Brocki verteidigt, Drucksaal gesichert, Sonderausgabe gedruckt und im Tablet erneut geöffnet |

- [x] **Speicherstand.** Beide Durchläufe endeten mit einem Posten und acht abgeschlossenen Folgeeinsätzen. Die Zeitung nennt 15 Gerettete. Acht Reisende, zwei Piloten, ein Informant und vier Techniker wurden gezählt. Der zusätzliche Kampagnentest prüft auch drei gleichzeitige Fronten und verlorene Posten.
- [x] **Schwierigkeit.** Die ersten Rückflüge in 07 gingen in beiden Durchläufen verloren. Ein höherer Rückflug mit erneutem Aufruf der AC-130 gelang. In 08 erreichte der Testspieler die Bremse beide Male mit vier Lebenspunkten. Diese beiden Abschnitte beim manuellen Test zuerst beurteilen. Die zwei Proben liefern keine belastbare Erfolgsquote.
- [x] **Kontrollpunkte.** Bei Missionsverlust endet der Simulationsschritt vor der Regeneration. Der gescheiterte Einsatz bleibt bis zur Wiederholung mit null Lebenspunkten beendet.
- [x] **Umfang.** 48 Node-Testprogramme für Huttwil und angrenzende FEHLDRUCK-Systeme bestanden. Die Spielproben liefen abschnittsweise in Chromium bei 1 440 × 900 mit Maus und Tastatur sowie 810 × 392 mit Touch-Emulation. Die Zeitung wurde auch bei 392 × 810 geprüft. Die Tests ergänzen den [Browsertest für die Bedienung](tests/huttwil-einsatz.py).

- [ ] Bildrate, Temperatur, Speicherbedarf und gleichzeitige Gesten auf physischen Smartphones prüfen. Die Touch-Emulation liefert hierfür keine zuverlässigen Werte.
- [ ] Schwierigkeit und Lesbarkeit von einem Menschen durchspielen lassen. Der automatisierte Durchlauf kann die Spielbarkeit zeigen, das Zieltempo eines Menschen bildet er nicht ab.

## Operation Morgenrot II

- [x] 04 · Black Hawk Down – Absturz, Piloten und Evakuierung
- [x] 05 · Nachtschicht – Krone, Informant und Alarm
- [x] 06 · Stahlgewitter – Panzer, Geschütz und Ausstieg
- [x] 07 · Tiefflug – selbst fliegen und Passagiere abholen
- [x] 08 · Geisterzug – bewegliche Wagen, Lokomotive und Ladung
- [x] 09 · Die letzte Ausgabe – mehrere Posten und individuelle Zeitung
- [x] Zehn freiwillige Funkeinsätze mit wechselnden Orten, Annahme und Ablehnung
- [x] Kontrollpunkte, Wiederholungen und Abbruch mit den bestehenden Einsätzen testen
- [x] Mobile Bedienung in Chromium mit Touch-Emulation im Quer- und Hochformat prüfen
- [ ] Leistung und Steuerung auf physischen Smartphones prüfen

### Teststand zu Morgenrot II

- Der [Kampagnentest](tests/huttwil-kampagne.mjs) spielt die Kapitel 04 bis 09 und die zehn Funkaufträge mit geladenen Spielmodellen durch. Er prüft beide Ausgänge der Rettung in Tiefflug, sieben wechselnde Hotelzimmer, die Bremsfrist und die Folgen der Postenverteidigung. Positionen, Zeit und Treffer werden gezielt vorgegeben.
- Der [Mobiltest](tests/huttwil_kapitel.py) öffnet alle sechs Missionen im Tablet. Er prüft die Abholung der beiden Piloten, das Befreien, den Wechsel an die Panzerkanone, den Heli-Start, die Fahrt zur Lok, Bremsen und Ladung, die Frontwahl und das Drucken. Die Bewegung auf dem Zug erfolgt mit den normalen Bewegungstasten. Das Tablet und die Aktionen werden per Touch bedient. Die Zeitung lässt sich auch nach Abschluss im Hochformat wieder öffnen.
- Der bestehende Browser-Test deckt Hauptmenü, AC-130, 14 Luftstationswechsel, Absprung, Waffenrad, Bodenfahrzeuge, Posten, Konvoi, Adlerauge, Laden und Gegenangriff ab.
- Die Huttwil-Anleitung enthält [Ablauf und Testbefehle](HUTTWIL-EINSATZ.md#operation-morgenrot-ii).

## Huttwil · Minikarte und Stürze im Nahbereich

- [x] **Umgebung anzeigen.** Die [Minikarte](huttwil/einsatz/minikarte.js) dreht sich mit der Blickrichtung oder Bordoptik. Sie zeigt lebende Gegner auch in Gebäuden, Höhenunterschiede, feindliche Fahrzeuge und Helikopter, gesicherte Posten sowie das Ziel. Der Radius beträgt 75 m zu Fuss und 150 m im Fahrzeug. Die Karte verwendet einen gepufferten 2D-Ortsplan. Sie gibt keine neuen Ziele an die Fernstationen oder das Tablet weiter.
- [x] **Auf dem Handy bedienen.** [Tippen](huttwil/einsatz/minikarte-ui.js) öffnet die Tabletkarte. Nach einer halben Sekunde Halten lässt sich der Kreis verschieben und skalieren. Position und Grösse werden für Hoch- und Querformat getrennt gespeichert. Die Minikarte weicht den FEHLDRUCK-Tasten aus. Im Flugpult, beim Absprung, im Waffenrad, in der Werkstatt und in Menüs bleibt sie ausgeblendet. Im schmalen Hochformat nutzt der Huttwiler Postenbericht den Platz bis zur Tablet-Taste.
- [x] **Aufrechte Gefallene korrigieren.** Die [Bodenprüfung](impact-kontakt.js) berücksichtigt gültige Huttwiler Geländehöhen unter dem lokalen Nullpunkt. Der [Trefferablauf](huttwil/einsatz/soldatentreffer.js) lässt die normale FEHLDRUCK-Fallbewegung ablaufen. Bleibt ein Körper nach 2,65 s am Boden senkrecht verkeilt, sucht er eine freie Seite zum Liegen. Bei späteren Druckwellen wird die Physik wieder aktiv.
- [x] **Darstellung und Eingaben prüfen.** [Minikartentest](tests/huttwil-minikarte.mjs), [Sturztest](tests/huttwil-sturz.mjs) und [mobile Nahaufnahmen](tests/huttwil_nahbereich.py) ergänzen den [Einsatztest](tests/huttwil-einsatz.py). Die bisherigen Tasten und die Aufklärung der AC-130 bleiben unverändert.

### Prüfergebnisse

- Bei der Brocki wurde derselben Wache aus 3,7 m Entfernung ein tödlicher Gewehrtreffer eingespielt. Nach 2 und 6,2 Sekunden hatte die sichtbare Figur bei jeweils 0 Lebenspunkten in `11f0c29` einen Winkel von **1,03° zur Senkrechten**, mit Korrektur **87,20°**. Nach dem Entfernen um 180 m und der Rückkehr blieb sie liegen.
- 45 Testprogramme bestanden. Geprüft wurden unter anderem Strasse, Dach, Innenraum, sechs gleichzeitige Treffer, Druckwellen, Modellwechsel und blockierte Gelenke. Getötete Gegner und zerstörte Fahrzeuge verschwinden mit dem nächsten Kartenbild.
- Im mobilen Chromium liefen Hoch- und Querformat, Waffenrad, Fahrzeug- und Sitzwechsel, Absprung, alle sieben Luftstationen, Konvoi, Adlerauge, Laden und die Rückkehr ins Hauptspiel. Im Werkhof war die ursprüngliche 5°-Taste wieder vorhanden.
- Die WebGL-Aufnahmen und Touchgesten laufen mit 392 × 810 und 810 × 392 CSS-Pixeln bei doppelter Pixeldichte. Die Tests verwenden Chromium mit Touch-Emulation und SwiftShader. Ein Durchlauf auf einem physischen Smartphone steht aus.

## Huttwil · Flugleistung, Sicht und Grafikausfälle

- [x] **Helikopter und Grafik stabilisieren.** [Fahrzeugmodelle](huttwil/einsatz/fahrzeuge-modelle.js) teilen Geometrien und Texturen. Den Black Hawk vor dem ersten Flug vorbereiten, weitere GLBs nacheinander laden und beim Spielen pro Bild höchstens eine Fahrzeugtextur übertragen. Bei Grafikverlust pausiert Huttwil, sichert den Spielstand und gibt alte Grafikressourcen frei. Nach der Wiederherstellung durch den Browser mit kleineren Texturen und kleinerem Puffer weiterspielen.
- [x] **Ruckler beim Zoomen verringern.** Alle sieben Stationen, der Heliflug und der Absprung verteilen [Kartendetails](huttwil/flugdetails.js) über mehrere Bilder. Die Kamera bereitet Details am ruhenden Ziel vor und verwendet sie bei erneutem Zoom weiter. Wachen am Fadenkreuz haben Vorrang. Die [3D-Auflösung](huttwil/einsatz/grafik.js) reagiert auf anhaltende Last. HUD und Eingaben bleiben in der gewählten Grösse.
- [x] **Eine Lupe für die AC-130.** Auf dem Handy schaltet die obere Lupe in Huttwil 53° → 15° → 2° → 53°. Das zweite Zoomfeld unten entfällt. Die Taste für Waffenrad und Sitzwechsel bleibt ausserhalb der AC-130 erhalten. Die übrigen FEHLDRUCK-Modi behalten ihre gewohnte Belegung.
- [x] **Markierungen an die Sicht binden.** [Nebel, Bildgrösse, Verdeckung und Modellreichweite](huttwil/einsatz/flugsicht.js) gelten auch für IR-Aufklärung, Zielwahl und Zielrahmen. Im Wärmebild darf ein erkennbarer Kontrast länger sichtbar bleiben. Schüsse, Schaden und die Sicht der gegnerischen Flugabwehr folgen weiterhin den bisherigen Regeln.
- [x] **Mobilen Belastungstest abschliessen.** [Touch-Bedienung](tests/huttwil-einsatz.py), [50 Zoomwechsel und 14 Stationswechsel](tests/huttwil_last.py), Verstärkung, Absprünge, Grafikneustart und Rückkehr ins Menü mit der kompletten Einsatzkarte prüfen.

### Prüfergebnisse

- 38 Testprogramme für Huttwil, Werkhof und SWISSMAN bestanden. Die mobile Funktionsprobe durchlief Hoch- und Querformat, alle sieben Flugstationen, Absprung, Waffenrad, Fahrzeuge, zwei Posten, Konvoi, Adlerauge, Laden und Gegenangriff. Anschliessend zeigte der Werkhof wieder seine ursprüngliche Wechseltaste und 5°-Nahstufe.
- Sechs WebGL-Aufnahmen der AC-130 bei 28,6× zeigen dieselbe Dachwache. Bei dichtem Nebel verschwanden Figur und roter Pfeil, beim Aufklaren erschienen sie wieder. Im Hoch- wie im Querformat blieb eine Lupe. Die Warnung vor gegnerischer Flugabwehr blieb aktiv.
- Im Belastungslauf mit Mi-8, Apache und BTR-80 wurden 99 Prüfbilder mit WebGL gezeichnet. Nach 50 Zoomwechseln und 14 Stationswechseln hob der Black Hawk zweimal ab. Beim ersten Flug wurde ein Kontextverlust erzwungen. Zeit, Position, Flugphase, Bildwinkel und Fahrzeugzahl blieben erhalten. Der Zeichenpuffer wechselte von 680 × 329 auf 558 × 270 Pixel. Beide Absprünge, Landungen und die Rückkehr ins Menü gelangen ohne weiteren Ausfall oder WebGL-Fehler. Die Spielzeit zwischen Eingaben und während des Falls wurde beschleunigt.
- Der [Fahrzeugtest](tests/huttwil-fahrzeuglager.mjs) prüft die gemeinsame Nutzung und das schrittweise Laden. Für alle fünf GLB-Modelle zusammen sinkt der berechnete Platzbedarf der unkomprimierten RGBA-Basistexturen von 98,25 auf 16,25 MiB mobil und auf 4,25 MiB nach Grafikverlust. Diese Werte umfassen weder zusätzliche Texturstufen noch Geometrien, Bildpuffer oder den übrigen Gerätespeicher.
- Im separaten [WebGL-Test mit fünf Modellen](tests/huttwil-fahrzeuggrafik.py), Besatzungen, Aussenlast und Wärmebild blieben bei zwei erzwungenen Wiederherstellungen jeweils 229 Geometrien und 18 Texturen registriert. Nach dem Verlassen standen beide Fahrzeugzähler auf null.
- Ein echter Smartphone-Test bleibt offen. Chromium mit Touch-Emulation und SwiftShader kann die Wiederherstellung nach einem absichtlich ausgelösten WebGL-Verlust prüfen. Die Ursache des ursprünglich gemeldeten Ausfalls und die Bildrate auf dem betroffenen Handy lassen sich damit nicht bestimmen.

### AC-130 im Vergleich zu `fff7610`

Der [Schwenktest](tests/huttwil-schwenk.py) lief vor und nach der Änderung nacheinander auf demselben Rechner mit 810 × 392 CSS-Pixeln. Er umfasst Simulation, Kartendetails, Szenenmatrizen und HUD. Die WebGL-Ausgabe ist für diese Zeitmessung ausgeschaltet. Zielpunkt und Bildwinkel stimmten in allen 304 Bildern überein. In beiden Versionen kamen beim ersten Schwenk insgesamt 134 Wachen ins geometrische Blickfeld. Der Sensor markierte vorher 83 und danach 26. Das Blickfeld zählt auch verdeckte und zu kleine Gegner.

| Abschnitt | Median vorher / jetzt | 95. Perzentil vorher / jetzt | Längstes Bild vorher / jetzt |
| --- | --- | --- | --- |
| Erster Schwenk | 18,0 / 15,5 ms | 51,8 / 36,7 ms | 262,7 / 266,4 ms |
| Zurück | 16,7 / 13,0 ms | 35,6 / 34,6 ms | 241,5 / 262,2 ms |
| Zoom | 21,4 / 11,5 ms | 75,9 / 53,0 ms | 475,4 / 234,6 ms |

Die Spitzen schwanken. In einem ergänzenden Lauf mit Zeitmessung der einzelnen Schritte lag die längste Rechenzeit beim ersten Zoom bei 141,9 ms. Bei sechs weiteren Zoomfolgen mit je 60 Bildern lag der Median bei 10,1 ms, das 95. Perzentil bei 23,1 ms und der Höchstwert bei 103,8 ms. Lange Einzelbilder traten unter anderem beim Aktualisieren der Szenenmatrizen und beim Kartenaufbau auf. Die Bildrate auf Mobilgeräten bleibt separat zu messen.

## Huttwil · Zoom der sechs weiteren Flugstationen

- [x] Nur den [Huttwiler Stationen](huttwil/einsatz/fernflug.js) die neuen Optiken zuweisen. Predator und Reaper vergrössern 35×, Apache 20×, A-10 12×, Black Hawk und Little Bird 8× gegenüber der jeweiligen Übersicht.
- [x] [Bildwinkel und Schwenken](tests/huttwil-fernflug.mjs) gegen die regulären Werkhof-Stationen prüfen. HUD und Lupe zeigen den aktuellen bzw. nächsten Faktor. Die Aussenansicht, die Predator-Flugkamera und die AC-130 behalten ihre bisherigen Winkel.
- [x] [Bewegliche Figuren mit Rollenwaffen](tests/huttwil-fernbild.mjs) auch im Tiefflug in Tagansicht und Wärmebild zeigen. Der vorbereitete Modellpool versorgt bis zu sechs reguläre Wachen in der Bildmitte. Bei steilem Blick von oben bleibt Platz zwischen Markierung und Helm.
- [x] In der [Touch-Emulation](tests/huttwil-einsatz.py) alle sieben Stationen zweimal durchschalten, die neuen Optiken und das Wärmebild bedienen und den Einsatz bis zur Rückkehr ins Hauptmenü prüfen.
- [x] [Mobile WebGL-Aufnahmen](tests/huttwil_flugbilder.py) mit derselben Dachwache vergleichen. Jede Station zeigt die Nahfigur bei Tag im Hochformat und im Wärmebild im Querformat. Die Predator-Statuszeile lässt im Hochformat den Zoomwert frei.

## AC-130 · Nahoptik für Huttwil

- [x] Die dritte Zoomstufe der Huttwiler AC-130 auf 2° (28,6×) einstellen. Die ersten beiden Stufen bleiben bei 53° und 15°. Werkhof und SWISSMAN behalten 5° als letzte Stufe.
- [x] [Schwenk, Tasten und Visier](tests/huttwil-luftgleichheit.mjs) mit dem Werkhof abgleichen. Dieselbe Winkelberechnung berücksichtigt den stärkeren Zoom. Die Lupe zeigt auf dem Handy den nächsten Bildwinkel an.
- [x] [Sechs Rollen](tests/huttwil-fernbild.mjs) beim Laden vorbereiten. In der engsten Stufe bekommen bis zu sechs reguläre Wachen nahe der Bildmitte die beweglichen FEHLDRUCK-Nahfiguren. Die restlichen Wachen bleiben sichtbar. Missionsfiguren und Trefferbilder werden separat berücksichtigt.
- [x] Bei 2° die Pfeile über den Helmen kleiner und höher zeichnen. Die Höhe des Pfeils beeinflusst den Trefferpunkt nicht.
- [x] [Touch-Test](tests/huttwil-einsatz.py) mit 392 × 810 und 810 × 392 Pixeln in Chromium. Geprüft wurden 53° → 15° → 2° → 53°, Tag, Wärmebild, alle drei Kaliber und Ziehen auf dem Feuerknopf.
- [x] Im gemeinsamen mobilen AC-130-HUD die Flugwarnung hochkant unter die Zoomanzeige setzen, damit der Munitionsstand lesbar bleibt. In Huttwil die Auflösung vor dem Zeichnen regeln, da eine Grössenänderung den Bildpuffer leert.
- [x] [Schwenktest](tests/huttwil-schwenk.py) ab Brocki mit 83 erfassten Gegnern. Alle 253 Bilder vor der dritten Stufe stimmen mit `5c05863` bei Zielpunkt und Bildwinkel überein. Bei zwei Läufen mit derselben neuen Optik stimmen alle 304 Bilder überein. Die Nahstufe wurde zusätzlich in beiden Ausrichtungen im WebGL-Bild kontrolliert.

## AC-130 · Erster Schwenk über neue Gegner (Stand `5c05863`)

- [x] [Zielstrahlen](tests/huttwil-sichtlinie.mjs) durch die berührten Dachzellen verfolgen. Geprüfte Strecken und sicher freie Höhen überspringen. Die Sicht auf Dachkanten, Sonderflächen und Innenräume bleibt massgeblich.
- [x] [Gegner vor dem Bildrand](tests/huttwil-fernbild.mjs) vorbereiten. Gemeinsame Geometrie für Tag und IR verwenden und die sechs Rollen beim Laden bereithalten. Beim Schwenk sofort eine Fernfigur anzeigen. Neue aufwendige Missionsmodelle nach 60 ms ruhigem Sensor einzeln ergänzen.
- [x] [Fernmarkierungen](tests/huttwil-flugdetails.mjs) sofort prüfen und in jedem Bild an die aktuelle Position zeichnen. Die Verdeckung ferner Soldaten anschliessend mit 12 Hz gestaffelt prüfen. Neu auftauchende Ziele, Ziele nahe dem Fadenkreuz, Fahrzeuge, Zielbindung und Treffer bleiben unmittelbar geprüft.
- [x] Die Detailstufe an die Grösse im Bild anpassen. In der weiten Übersicht statische Kleinteile bündeln und im Zoom die ursprünglichen Kartengruppen sowie feinere Soldatenmodelle verwenden.
- [x] [Ruhige Patrouillen und Fahrzeugmodelle](tests/huttwil-hintergrund.mjs) über mehrere Bilder verteilen. Alarm, Schüsse und Aussteigen bleiben aktiv. Für die Karte höchstens drei Bauaufträge pro Bild anstossen. Das Zeitbudget von 1,5 ms wird zwischen Aufträgen und innerhalb der Geländeberechnung geprüft. Einzelne Aufträge können länger dauern.
- [x] [Werkhof-Vergleich](tests/huttwil-luftgleichheit.mjs) nach dem Umbau wiederholen. Empfindlichkeit, Orbit, Eingabetakt, 53° / 15° / 5°, Kaliber, IR, Visiere und Töne bleiben beim Original.

### Prüfungen

- [Schwenktest](tests/huttwil-schwenk.py) ab Brocki gegen `c25d6be` mit denselben Eingaben und 810 × 392 Pixeln in Chromium mit Touch-Emulation. Der Zielpunkt und der Bildwinkel stimmten in allen 304 Bildern exakt überein. In beiden Läufen stieg die Anzahl der erfassten Gegner beim ersten Schwenk von 20 auf 83.
- Auf den 44 Bildern pro Lauf, in denen zum ersten Mal weitere Gegner markiert wurden, sank der Median von 158,7 auf 18,2 ms. Über alle 104 Bilder des Hinwegs sank der Median von 129,3 auf 16,5 ms und das 95. Perzentil von 506,1 auf 37,1 ms. Der Zoom blieb im Median ähnlich bei 12,2 und 12,6 ms.
- Gemessen wurde die Rechenzeit mit Szenenaufbereitung und HUD ohne WebGL-Ausgabe. Die Läufe erfolgten nacheinander auf demselben Rechner. Das langsamste Bild des optimierten Hinwegs dauerte 90,4 ms, in einem weiteren Lauf 304,8 ms. Einzelne Aussetzer bleiben möglich. Die Bildrate auf einem echten Smartphone ist offen.
- Der Vergleich mit dem Stand `c25d6be` ergab bei 8’351 Sicht- und Strahlabfragen auf der Karte identische Ergebnisse. Er umfasste 361 Fernzielstrahlen bis 1’250 m. Für den Höhenfilter wurden zusätzlich zwei Millionen Punkte gegen die ungekürzte Prüfung verglichen.
- Im Test an der Post sank die maximale Zahl der Bodenprüfungen pro Bild von 2’047 auf 211. Alle 30 ruhigen Wachen erhielten bei simulierten 60 Hz innerhalb von 0,25 s ihre Wegplanung. Für drei gleichzeitig auftauchende Fahrzeuge blieben Silhouette und Trefferfläche direkt verfügbar.
- Der Test mit 236 Gegnern und zwölf Posten senkte die mittlere Zahl der für Wärmebild und Darstellung vorbereiteten Figuren von 167 auf 86 bei 53°, 39 bei 15° und 13 bei 5°. Die übrigen Gegner bleiben in der Spielwelt.
- Im WebGL-Test mit Chromium und SwiftShader verringerte allein das Bündeln der statischen Kartendetails bei 53° die Zeichenaufrufe am Start von 1’324 auf 671 und beim ersten Blick Richtung Zentrum von 1’992 auf 922. Die Bilder bei 53° und 5° wurden zusätzlich visuell geprüft.

## Abgleich mit dem Hauptspiel

- [x] Den Seitenwechsel und den zweiten WebGL-Renderer aus dem Einsatz entfernen. Alte Lesezeichen auf den Einstieg im Hauptspiel führen.
- [x] Dieselbe Eingabe für Maus, Touch und Controller nutzen. Persönliche Profile, Hoch- und Querformat, Linkshändigkeit, Gyroskop und Ziehen auf dem Feuerknopf erhalten.
- [x] Das Original-HUD mit Auftragszeile, Alarm, Fokus, Nachladen, Trefferanzeige, Waffenrad, Montage und Feldbefehlen anbinden.
- [x] Den AC-130-Orbit am gewählten Kartenpunkt halten. Schwenk, Kamera, Zoom, Bordwaffen, Flugwarnung und Ton direkt mit dem Werkhof teilen.
- [x] Die sechs weiteren Luftsysteme an ihre Werkhof-Instrumente anschliessen.
- [x] Die FEHLDRUCK-Steuerung zu Fuss mit vier Plätzen, Bewegungen, Fokus und der gemeinsamen Visierberechnung verbinden.
- [x] Fahrzeuganzeigen und Richtskala aus SWISSMAN für die offenen Fahrstrecken und den Konvoi verwenden. Aktionen nach Sitz und Rolle einblenden.
- [x] Auf der Karte den FEHLDRUCK-Trefferablauf, Druckzonen, Wärmequellen und den Kontaktstreifen mit Vorlauf verwenden.
- [x] Waffen aus dem Rad ablegen, das ausgerüstete Modell auf dem Gelände zeigen und dasselbe Exemplar samt Magazin wieder aufnehmen. Auch nach dem Laden bleiben leere Plätze und abgelegte Waffen erhalten.
- [x] Direktstart, Rückkehr und erneuten Einstieg im Browser prüfen.
- [x] Orbit, Wärmebild, alle Zoom- und Kaliberwechsel sowie den Übergang bis zur Landung mit Originaleingaben prüfen.
- [x] Touchgesten, Direktaktionen, Arsenal und Konvoi mit dem aktuellen Hauptspiel vergleichen.
- [x] Neue und bestehende Tests durchführen. Abweichungen und offene Hardwaretests ausweisen.

### Geprüft im gemeinsamen Spiel

- Der Vergleich [AC-130 und Werkhof](tests/huttwil-luftgleichheit.mjs) spielt identische Eingaben mit 120 Schritten pro Sekunde ab. Er prüft Orbit und Blickwinkel, optische Übergänge mit 2° in Huttwil und 5° im Werkhof, alle drei Kaliber, den Zeitpunkt der Tonereignisse und die Zeichenbefehle des Visiers. Die Fluggeräte bleiben beim Umschalten in der Welt.
- Chromium mit WebGL und laufender Bildausgabe. Das alte Lesezeichen `huttwil/?einsatz=1` öffnet den neuen Einstieg `?einsatz=1`. Geprüft wurden der Start, Wärmebild bei 53° und 15°, die Aussenansicht, das Flugpult, Hoch- und Querformat sowie die Rückkehr zum Hauptmenü.
- Im [Browsertest](tests/huttwil-einsatz.py) wird die Huttwil-Karte im Hauptspiel geladen. Ein festes Zeitraster ersetzt die laufende Bildausgabe. Für die Einnahme und die Sitzwechsel werden Positionen, Schaden und Fahrzeuglieferungen vorgegeben. Der Test misst keine Bildrate.
- Der Test durchläuft 14 Stationswechsel, Absprung und Landung, zwei Posten, Konvoi und Adlerauge, das Laden des Weltstands, einen Gegenangriff und die Rückkehr ins Hauptmenü.
- Chromium mit Touch-Emulation. Auf der Feuertaste nachführen, Wärmebild umschalten, Hoch- und Querformat, alle sieben Stationen über das Flugpult, Absprung, Schirm, Waffe im Rad ablegen und per Touch wieder aufnehmen, Schützenplatz im Steinbock mit IR und Dach-MG des Humvee. Das Tablet verwendet den Werkhof-Dialog. Karte, Aufträge und Lieferungen gehören zur offenen Welt.
- [Bewegung und Waffen](tests/huttwil-fuss.mjs) mit vier Trageplätzen, Fokus, Visier, Körperhaltung, Sprung und Waffenwechsel. Zusätzlich [Gefecht und Figuren](tests/huttwil-gefecht-original.mjs), [48 Treppenwege](tests/huttwil-soldatenwege.mjs), Kontaktstreifen und Wärmebild. Sechs Rollen mit numerischer Truppnummer für die Nahanimation und gültigem Mündungspunkt.
- Die Welt behält ihre Geländedaten, ihre eigene Navigation, den Solo-Absetzflug, die kostenlose Unterstützung und den getrennten Speicherstand. HQ-Ausbau, Guthaben und Wellen bleiben Werkhof-Regeln. Die AC-130 wird wie im Werkhof über die Bordstation bedient. Ihr Kurs ist automatisch.

### Bestehende Fehler ausserhalb von Huttwil

Die folgenden zwei Tests scheitern auch im unveränderten Vergleichsstand `f435e8b`. Die Huttwil-Tests für Fokus und Konvoi laufen durch.

- [ ] [Fokusflug](tests/fokusflug.mjs#L117) untersuchen. Beim Schliessen der Tür fehlt das erwartete Einschlagereignis.
- [ ] [SWISSMAN-Fahrt](tests/swiss-fahrt.mjs#L236) untersuchen. Die Spielfigur fällt in Abschnitt 10 nach 249,8 simulierten Sekunden an derselben Stelle wie vor der Integration.

## Vereinbarte Spielregeln

- Ein beliebiger Aussenposten genügt für Mission 1. Danach kann der Spieler am gesicherten Posten einen Einsatz starten oder direkt in der offenen Welt weiterspielen.
- Alle 20 begehbaren Gebäude sind Aussenposten. Gebäude, Dach und Umgebung müssen von Gegnern und aktiven feindlichen Fahrzeugen befreit sein.
- Ab dem ersten Einsatz stehen das gesamte bestehende Arsenal und alle sieben Luftunterstützungen zur Verfügung. Für Unterstützung gibt es vorerst keine Kosten, Kontingente oder Abklingzeiten.
- Der Spieler ist allein unterwegs. Die freie Erkundung und die anderen Spielstände bleiben unabhängig.

## Arbeitspakete

Ein Haken bedeutet, dass der Code vorhanden ist. Die separaten Prüfpunkte dokumentieren, was tatsächlich ausprobiert wurde.

- [x] Huttwil 30 und Fahrzeugwerkstatt 3 vergleichen, Abhängigkeiten und gemeinsame Schnittstellen festlegen.
- [x] Eigenen Knopf für Huttwil Open World unter Kampagne · SWISSMAN einbauen und den Rundgang separat erhalten.
- [x] Den vorhandenen Kartenaufbau, Wetter, Tageslauf, Gebäude, Ebenen und die Gämse für beide Modi verwenden.
- [x] AC-130-Einstieg, Black-Hawk-Flug, Absprung, freier Fall und lenkbarer Fallschirm.
- [x] Tablet mit Karte, Zielmarken, Arsenal, Unterstützung, Einsätzen, Aufklärung und Fahrzeugen.
- [x] Arsenal mit 142 Grundmodellen, kompatiblen Umbauten und direktem Ausrüsten.
- [x] Alle sieben Luftsysteme mit sofortiger Wiederverwendung.
- [x] Gegner auf der Karte, in Gebäuden und auf Dächern, unterschiedliche Rollen, Alarm, Sicht und Deckung.
- [x] Fahrzeuge und Helikopter mit Spieler- und KI-Steuerung, Feuer, Schaden und Absturz.
- [x] Verstärkung über die Strasse sowie per Landung und Seil. Abgesetzte Trupps kämpfen selbstständig.
- [x] Einnahme, Missionswahl, Folgeaufträge, Schnellreise und freies Weiterspielen.
- [x] Eigener dauerhafter Weltstand mit Ausrüstung, Besatzung, Fahrzeugen, Uhrzeit und Fortschritt.
- [x] Quellen, Lizenzen, Bedienung, Grenzen und Änderungen dokumentieren.

## Funktionsumfang der ersten Integration

- [x] Gemeinsamer AC-130-Abzug mit Werkhof, Wechsel, Flugzeit, Nachladen, Hitze, Zoom, IR, Aussenkamera und Täuschkörpern.
- [x] Eigenes Flugverhalten, Visiere und Abwurf-, Transport- oder Lenkfunktionen der sechs weiteren Systeme.
- [x] Originalklänge für Triebwerke, Mechanik, Schüsse und Treffer. Gemeinsame Lautstärke- und Steuerungseinstellungen.
- [x] Spezialfunktionen von Hornisse, Murmeltier, TV-Rakete, Billard, Javelin, Steinwächter und Alpenblick. Kollisionen gegen Gelände und Gebäudeelemente der offenen Karte.
- [x] Dienstprofile und Truppreaktionen mit Nachladen, Deckung, Verstärkungsruf, Unterdrückung und Hilfe für Verletzte.
- [x] Körperkapseln, Direkt- und Flächenschaden, Schutzplatten, Verletzungsfolgen, Bewegungs- und Kampfeinschränkungen sowie Spielerschutz.
- [x] FEHLDRUCK-Nahfiguren, Treffer auf der Kleidung, Fallanimationen und Kontaktstreifen mit Voll, Kompakt und Aus.
- [x] Fahrzeugspezifische Bordwaffen, Antrieb, Schadenszustände und Reaktion auf Beschuss.

## Missionen ab dem ersten Posten

- [x] Beide Einsätze und die bisherigen fünf Auftragstypen anbieten. Weltstand weiterverwenden und Missionsfiguren beim Abbruch entfernen.
- [x] Konvoi auf zwei Strassenrouten mit Fahrern, drei wechselbaren Turmwaffen, Sperre, Verfolgung, Kampfheli und Ausstieg am Bahnhof.
- [x] Soldatendenkmal samt Kartenzeichen, Geländehöhe, Kollision und Sichtprüfung.
- [x] Adlerauge mit Beobachtung, Evakuierung, Einstieg und Abfahrt des Zuges. Personenzahl aus dem letzten Konvoi übernehmen.
- [x] Kontrollpunkte, Wiederaufnahme, Ergebnis und erneuter Missionsstart.
- [x] Missionsabläufe in Simulationen und Tablet, Kontaktstreifen und Abbruch im zusammengeführten Spiel prüfen.
- [x] Veröffentlichung als gemeinsamen Stand für `codex/fehldruck-huttwil` und `main` vorbereiten. Der aktuelle [Auslieferungsstatus von GitHub Pages](https://github.com/werislav1996/spasswebsite/actions) ist am jeweiligen Commit sichtbar.

## Abnahme der ersten Integration

- [x] Beide Menüwege öffnen. Den Rundgang ohne Kampfmodus starten.
- [x] Von der AC-130 bis zur Landung durchspielen.
- [x] Arsenalwechsel, Umbau und mehrfachen Aufruf aller sieben Unterstützungen prüfen.
- [x] Am ersten Posten die Verstärkung und Gegner im Gebäude und auf dem Dach prüfen.
- [x] Einen Posten einnehmen. Missionswahl und freies Weiterspielen ab genau diesem Zeitpunkt prüfen.
- [x] Speichern und Laden, Rückkehr nach Tod sowie weiteren Posten prüfen.
- [x] Touch-Eingaben für Tablet, Bordwaffen, Absprung, Fallschirm und Schuss im emulierten Mobilbrowser prüfen.
- [x] Gegenangriff mit mehreren Fahrzeugen und abgesetzter Infanterie simulieren.
- [x] Karten- und Arsenallayout auf kleinen und grossen Bildschirmen prüfen.
- [x] Relevante bestehende Tests und neue Spielregeltests ausführen.

## Frühere Prüfungen am Stand f435e8b

- **Spielebibliothek** · Die Suche nach «Huttwil» führt zu FEHLDRUCK. Der Knopf direkt unter SWISSMAN öffnet den Startbildschirm mit der AC-130. Die Position wurde in 13 Fenstergrössen geprüft.
- **Regression** · Alle 37 Huttwil-Testdateien unter `tests/huttwil*.mjs`, die drei Tests für Arsenal, Fahrzeuge und Infanterie sowie fünf Werkhof-Tests für Luftsysteme, Fluggeräte und Upgrades liefen mit Node 24 durch.
- **Karte und KI** · 20 Gebäude, 236 feste Gegner in sechs Rollen, 46 Innenraumwachen, 23 Dachschützen. Der Geometrietest prüft für jede Innen- und Dachwache einen erreichbaren Schusswinkel. Alle Posten lassen sich im Test einnehmen und wieder laden.
- **Werkstatt** · Die fünf GLBs und die Animationen laufen auf den Huttwiler Fahrspuren. Bei zwei Verstärkungen kamen 24 verschiedene Soldaten am Boden an. Ein Spielstand mitten im Abseilen erzeugte keine Duplikate.
- **Arsenal** · 142 Grundmodelle und 7’089 einzeln wählbare Teileoptionen im Test. Auf Desktop- und Mobilgrösse wurden Suche, 3D-Vorschau und Umbau separat geprüft.
- **Spielregeln** · Die erste Einnahme genügt. Alle fünf Folgeaufträge, der Wechsel zwischen den sieben Luftsystemen und der Schutz durch Wände wurden automatisiert geprüft.
- **Browser** · Beide Menüzugänge, der Einsatzbildschirm, die AC-130 und der Black Hawk wurden in Chromium mit WebGL geöffnet. Ein separater beschleunigter Test nutzt die Spielsimulation mit echten Kartendaten und ohne fortlaufende 3D-Ausgabe. Er wechselt 14-mal die Unterstützung, springt ab, landet und prüft die Einnahmesperre durch Fahrzeuge. Im Test werden die Verteidiger gezielt per Schadensfunktion entfernt. Danach folgen freie Erkundung, Auftragswahl, Seitenreload, zweite Einnahme, Humvee und Wiedereinstieg.
- **Touch und Last** · Chromium mit Touch-Emulation im Querformat. Ein Gegenangriff lief über 24 simulierte Sekunden mit elf Fahrzeugen und 248 Soldateneinträgen einschliesslich Gefallener. Das ist kein Laufzeitvergleich mit einem echten Handy.

### Erweiterung nach dem ersten Posten

- **AC-130 und Fernstationen** · Gemeinsamen Feuertakt bei 15, 30, 60 und 144 Bildern pro Sekunde, Geschossflug nach Verlassen, Optiken, Täuschkörper, die übrigen sechs Stationen und die Übernahme per Tablet geprüft. Der Audiotest lädt die originalen PCM-Bereiche und prüft 36 benötigte Klänge auf nutzbare Samples.
- **Infanterie** · Alle sechs Rollen an vier Körperstellen mit der FEHLDRUCK-Nahfigur geprüft. Wiederherstellung verbrauchter Schutzplatten, Durchschlag, Bewegung nach Verletzung, Deckung, Feuerpausen und Versorgung getestet.
- **Konvoi** · Zwei simulierte Fahrten mit echtem Strassennetz, Fahrzeugmodellen und Gegnern. Am Bahnhof kamen auf einer Strecke acht Personen an, bei absichtlichem Verlust eines Transporters auf der zweiten Strecke vier. Alle drei Waffen, Halte, Tod, Wiederholung und Abbruch geprüft.
- **Adlerauge** · Sichtlinien mit Höhenmodell, Dachnetz und Baumgeometrie getestet. Ein Schuss mit der Intervention vom Denkmal zum Missionsgegner wurde bis zur tatsächlichen Kollision simuliert. BLS-NINA, Einstieg, Abfahrt, Mi-8 mit acht abgeseilten Soldaten, Apache, Zugschaden und Räumen der Szene nach Abbruch geprüft.
- **Chromium** · Einzelne WebGL-Bilder der AC-130, des Konvoiturms, des Denkmals, des Zielfernrohrs und des dreiteiligen Kontaktstreifens geprüft. Der Test steuert Spielzeit und Positionen. Die Prüfung belegt keine Bildrate und ersetzt keine manuelle Runde.

## Nächste Spielprobe

- [ ] Auf einem echten Handy eine Verteidigung mit Wachen, gleichzeitigem Nachschub und selbst geflogenem Heli spielen. Reaktionszeit, Schwierigkeitsgrad, Lesbarkeit der Warnungen und Bildrate beurteilen.

- [ ] Auf einem echten Handy das erste Schwenken von Brocki Richtung Zentrum und den Rückweg vergleichen. Bei 53°, 15° und 2° jeweils auch auf der Feuertaste nachführen und dabei die längsten Einzelbilder prüfen.
- [ ] Mission 01 von Hand spielen. Sicht auf Schützen, Schwierigkeitsgrad, Landepunkt und Weg zum ersten Gebäude beurteilen.
- [ ] Auf einem echten Mobilgerät und einem Gaming-PC Ladezeit, Bildrate und Speicherbedarf bei einem grossen Gefecht messen.
- [ ] Touch-Profile, Gyroskop, gleichzeitiges Zielen und Feuern auf dem Handy sowie den Wechsel zum Controller am Gerät prüfen.
- [ ] Rotoren, Fahrzeugmotoren, Waffen, Umgebung und räumliche Lautstärke im Zusammenspiel anhören.

## Weiterer Ausbau

- [x] Luftunterstützung in Huttwil auf Wunsch unbegrenzt lassen. Die reguläre Waffenbedienung gilt weiterhin.
