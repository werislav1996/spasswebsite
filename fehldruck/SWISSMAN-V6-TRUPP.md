# SWISSMAN V6 · Wachen und Waffenfunde

Geprüft wurde der lokale V6-Arbeitsbaum auf `88b3859a387a7bca757437d9b4bc41077ca21214`. Der Vergleich verwendet die lokale V4-Fassung auf `43e11465a6bd616470c1a4c8bf4fcb8151ade80f`. Die Belege liegen ausserhalb des Repositorys unter `%TEMP%\swissman-pruefung-v6-2312\trupp`. Die Kapitelnummern folgen der Spielreihenfolge. Technische Kennungen wie `swiss13` bleiben erhalten.

## #001 · Natürliche Waffenplatzierung · bestanden

23 neue reguläre Waffen und 13 Sonderwaffen liegen auf kollidierenden Möbeln. Die Kisten sind 68 cm hoch, die Werkbänke 91 cm und die offenen Spindfächer 83 cm. Die Unterkante der Waffe liegt 46 mm über der Stellfläche, auf der Einlage im Koffer. Die Weltgeometrie und das Modell beziehen sich auf dieselbe Position und Drehung. Der Griff wird an der tatsächlichen Ablage erneut geprüft, selbst wenn eine frühere Bedienmeldung noch sichtbar ist. Die Zürich-Einleitung sperrt den Zugriff bis zum Koffer im Schlafzimmer.

Suchanker sind `swiss-auslagen.js` → `plan`, `auslagen`, `swiss-karte.js` → `auslagen(m)`, `swiss-einsatz.js` → `vorbereiten`, `swiss-versorgung.js` → `auslagenFuellen`, `ladeAuslagen`, `pickups.js` → `createPickups`, `mission.js` → `available`, `beute.js` → `take`, `save.js` → `pruefeSwissBestand`, `swissBeute` und `progress.js` → `applyDefault`.

**Automatisch geprüft.** Für alle 36 neuen Plätze führt ein isolierter Teilstart vom Raumknoten per Bewegungseingabe zur Griffseite und nach dem Rücktausch wieder zurück. Pro Platz wurden Modellgrenzen, Drehung, Höhe, Sicht, Fokus, Tausch, Wiederladen und Patronenzahl kontrolliert. Tastatur und die Zielkennung der Touch-Bedienung wurden auf Simulationsebene geprüft. Alle 13 Rückwände sperrten den Griff. Prüfungen mit zu grosser Entfernung, falscher Etage und fehlendem Bestand bestanden. In der ersten Fahrt von Kapitel 03 fuhr der Testspieler bis zum Ausstieg an der Raststätte. Die übrigen Ortsproben beginnen zu Fuss. Die vollständigen Kampagnenwege stehen im Hauptprotokoll.

Alte Stände behalten ihre Waffenslots und Schichten. Das Versionsfeld `sw.auslagen` verhindert, dass bereits abgelegte oder getauschte Stücke neu bestückt werden. Je ein frischer V4-Stand aus allen 13 Karten wurde eingelesen und erneut gespeichert. Ein weiterer Klotener Altstand lag genau auf der heutigen Kiste. Der Leser stellte die Figur auf die freie Griffseite derselben Etage, 1,36 m vom Möbelzentrum entfernt. Ein nachträglich entfernter Versionsmarker führte zu keinem zweiten Bestand. Zürich, Thun und Réduit bestanden auch ihre bisherigen Spezialfälle, einschliesslich vorhandener Dienstbeute und Teilbestände.

**Sichtprüfung.** Chrome mit AMD Radeon 740M und ANGLE/D3D11 renderte die echte Kartenwelt und die Waffen aus Augenhöhe. In den 13 Übersichten `auslage-NN-gruppe.jpg` sind alle 36 Koffer, Beschriftungen und Waffen sichtbar. Die Detailbilder enthalten die interne Karten- und Waffenkennung. Die Aufnahmen zeigen die Welt ohne Handmodell, Gegner und HUD. Sie prüfen die Ablage aus Griffhöhe.

## #010 · Seltene Waffen und Erkundung · bestanden für die lokalen Fundproben

Jeder Eintrag in der letzten Spalte trägt denselben sichtbaren Hinweis direkt am Versteck. Der offene blaugrüne Spind hat eine helle türkisfarbene Lichtleiste, drei Messingmarken und eine beschriftete Einlage. Keine der 13 Spindkammern liegt auf einer der zwei vorgegebenen Hauptrouten. Geprüft wurden die Verbindung zum Nachbarraum in beide Richtungen, die Freigabe einer allfälligen Tür, der begehbare Weg im Raum und der Tausch. Ob ein ganzer Erkundungslauf bis zum Abschluss gelang, ist im Hauptprotokoll separat ausgewiesen.

| Kapitel und interne Karte | Reguläre Funde auf Kiste, danach Werkbank | Abzweig zum Spind und Sonderwaffe |
|---|---|---|
| 01 Der erste Schuss · swiss01 | Waschküche – Kleingedrucktes | Vom Sanitätsraum durch den Gang ins Schichtbüro – Locher |
| 02 Ground Zero · swiss02 | Abflughalle – Lettern 36, Wartung – Walze 12 | Von der Abflughalle oder Personalkontrolle in den Pausenraum Crew – Distanz-Taser |
| 03 Feindliche Übernahme · swiss03 | Gastraum – Mini-Uzi, Servicehalle – AKM | Von der Servicehalle ins Ersatzteillager – Nietwerk |
| 04 Stille Nacht · swiss04 | Doppelgarage – Schlussstrich, Bibliothek – Setzer .44 | Von der Garagenrampe zum Gartenhaus – Falke |
| 05 Die letzte Brücke · swiss05 | Arkaden – Nachtrag, Zollhalle – Dauerauftrag | Aus der Alten Markthalle durch die Kühlraumtür – Leuchtfeuer |
| 06 Tiefschlag · swiss06 | Flughalle – Spalte 5, Werkbank – Walze 12 | Vom Werkzeugraum zur Segelmacherei – Granatwerfer |
| 07 Teufelsbrücke · swiss07 | Strassengalerie – Randnotiz, Obere Galerie – AKM | Vom Felsgang in die Werkbude – Raketenwerfer |
| 08 Adlerauge · swiss13 | Werkzeugausgabe – Walze 12, Prüfgalerie – Dauerauftrag | Durch die Lagertür der Werkzeugausgabe ins Werkzeuglager – Fernsatz |
| 09 Réduit · swiss08 | Prüfstand – Lettern 36 | Von der Druckschleuse oder vom Rückkühler zum Fahrdienst – Hitzesatz |
| 10 Weisser Tod · swiss09 | Pistenwerk – Walze 12, Bergstation – Nachtrag | Von der Bergrettung in den Trockenraum – Barrett M82 |
| 11 Schwarzer Himmel · swiss10 | Westhangar – Randnotiz, Verbindungsgang – Mini-Uzi | Vom Verbindungsgang in die Spinde – Sechserdruck |
| 12 Stahlgewitter · swiss11 | Personalgang – AKM | Von der Requisite oder vom Fundus in den Malersaal – Dauerfeuer |
| 13 Eidgenosse · swiss12 | Passage – Schlussstrich, Bildtechnik – Dauerauftrag | Vom Drucksaal in den Pförtnerraum – Vierdruck |

Die bisherigen Sonderfälle bleiben bestehen. In Zürich gibt es die leere Walze 12 in der Tiefgarage und die leere Spalte 5 im Papierlager. In Réduit stammen Schlussstrich in der Werkstatt und Lettern 36 im Schichtzimmer weiterhin aus dem Dienstbestand zweier Wachen. In Thun liegen Schlussstrich im Werkzeugraum und Mini-Uzi im Fundus. Die neuen Spinde werden bei ihrer ersten Bestückung mit einem geladenen Exemplar eingerichtet. Falke hat zusätzlich drei Schüsse, Distanz-Taser zwei und Leuchtfeuer, Granatwerfer und Raketenwerfer je einen. Ein Fund schaltet keine zusätzliche Startwaffe frei.

## #002 · Waffenvielfalt der Gegner · bestanden in Modell-, Schuss- und Bestandsprüfung

## #003 · Silhouette und Verhalten · bestanden in den Fussdienstproben

Die Platzliste `trupp` in `swiss-dienstplan.js` belegt je einen bestehenden regulären Posten pro Karte und Rolle. `fussrolle` ordnet nur frische Schichten mit `sw.fussplan === 1` um. Rang, Herkunft, Tätigkeit, Gruppen, Fahrzeugplätze und Reserven bleiben erhalten. Adlerauge verwendet ausschliesslich die ersten zehn regulären Posten vor dem geskripteten Talabschnitt. Die Luftabwehr wird im Flugprotokoll behandelt.

| Rolle | Erkennungszeichen | Einsatz und gemessener erster Feuerstoss in Schattenried |
|---|---|---|
| Nahschutz | Mini-Uzi, Gehörschutz, vier schmale Magazintaschen | Rückt von 9,00 m auf 4,60 m vor. Vier Schüsse bei 0,408 / 0,475 / 0,542 / 0,608 s |
| Sperrtrupp | AKM mit Holzschaft und gebogenem Magazin, Schulterplatten und Packrolle | Hält die Deckung länger und verzichtet auf den gemeinsamen Flankenwechsel. Drei Schüsse bei 0,583 / 0,725 / 0,867 s |
| Beobachter | SG 550 mit Optik, Blende, Fernglas und Tarnkragen | Sichtweite bis 44 m. Warnsignal vor dem Einzelschuss bei 0,700 s. Sucht bei Annäherung einen freien Rückweg |

Suchanker sind `dienst.js` → `feldposten`, `gunProfile`, `swiss-dienst.js` → `aufstellen`, `validSwissDienst`, `dienst-modelle.js` → `wear`, `hardware`, `actors.js` → `droppedModel`, `combat.js` → `fireBack`, `feldposten.nahschutz`, `flugbahn.js` → `feldwaffen`, `main.js` → `hostile`, `audio.js` → `shot` und `swiss-schall.js` → `schussweite`.

**Automatisch geprüft.** 39 Platzzuweisungen, Modellgeometrien, Waffenkennungen, abgelegte Exemplare, falsche Herkunft und erneutes Laden bestanden. Die Karten 01–12 akzeptierten die gültigen Geschosse im Flug. Adlerauge sperrte wie vorgesehen eine Sicherung während eines gegnerischen Schusses. In Schattenried hatten alle 15 Rollen wirksamen Kontakt. Der bisherige Diensttest für die internen Karten 01–12 bestätigte 364 Bodenposten, 102 Insassen, 96 Reservisten und 167 Rundgänge. Das Protokoll `fussdienst.txt` enthält die 39 Einsatzorte und Schusszeiten. Der Audiotest hat 152 verschiedene Impulse einschliesslich der drei Waffen geprüft.

**Sicht und Ton.** `auslage-10-dienst.jpg` zeigt die drei Ausrüstungen am echten Figurenmodell aus demselben Winkel. Die Übergabe der Waffenkennung an den Audiomischer und die erzeugten Schallsignale sind technisch geprüft. Eine persönliche Hörprüfung auf Lautsprechern oder Kopfhörern steht aus.

## #011 · Fusskontakte und Richtungswechsel · bestanden mit dokumentiertem Restversatz

Vor dem Umbau wich im Zürcher Treppenhaus beim langsamen Seitwärtsschritt die sichtbare Sohle trotz festem Stützpunkt ab. Die oberen und unteren Tritte lagen zu weit auseinander. Eine zweite Ursache trat im ersten V6-Versuch am Schöllenen-Podest auf. Wache E/27 entlastete beim Abstieg immer wieder das eben aufgesetzte Bein. Der andere Schuh blieb am oberen Absatz, bis die strikte Haltungsprüfung den Kontrollpunkt bei rund 88 s verwarf. Der neue Lastwechsel zieht den weiter entfernten Schuh zuerst nach. Die Speichergrenzen blieben unverändert. Nur das konkret bekannte alte Streifenziel D/19 am neuen Geländer wird beim Einlesen auf die freie Stelle des Podests gelegt.

`gang.js` → `gangStart`, `gangSchritt`, `takt`, `schrittMass`, `haltepunkt`, `plan`, `becken`. Die endgültige Verschiebung nach der Kollision bestimmt Quer- und Vorwärtsanteil. Schrittweite, Rhythmus und Beckendrehung folgen dieser Bewegung. Bei einer scharfen Kurve wird die freie Seite neu geplant. An der Treppe setzt der freie Fuss kürzer auf und das Standbein hebt vor Überstreckung ab. Die Waffenrichtung bleibt unabhängig. `gang-boden.js` → `tritt`, `gang-gelenke.js` → `gangPose`, `gelenk`, `bein`, `gangTreffer` und `actors.js` → `gangPose(e)||ruhestand(s,e)` wurden am gerenderten Skelett abgeglichen.

**Messung.** 120 Hz Simulation, Ausgabe bei 30 und 60 Hz, acht Richtungen, 0,95 und 3,65 m/s, Umkehr, Stopp und Drehung. Die 128 Reihen werden durch 16 Wechsel zwischen Vorwärts- und Seitwärtsschritt mit einer 180°-Drehung ergänzt. Horizontal wird derselbe flach belastete Schuh relativ zum ersten Bild seines Kontakts gemessen, vertikal die Unterkante der belasteten Sohle relativ zur Trittfläche. Werte sind Maxima in Millimetern.

| Strecke | Horizontal V4 → V6 | Vertikal V4 → V6 | V6 flache Kontaktproben |
|---|---|---|---|
| Ebener Übungshof | 0 → 0 | 0 → 0 | 5 622 |
| Zürcher Garagenrampe | 0 → 0 | 1,00 → 1,00 | 5 845 |
| Zürcher Haustreppe | 13,04 → 1,52 | 48,66 → 5,17 | 5 537 |
| Klotener Treppe | 0 → 0 | 0 → 0 | 5 771 |

Die sechs auffälligen flachen Kontakte über 10 mm auf der Haustreppe entfielen. Die 16 zusätzlichen Richtungswechsel hatten ebenfalls keine Abweichung über 10 mm. Die separate vollständige Zürcher Verfolgungsprobe über beide Treppen ergab beim Hofaufstieg einen einzelnen gemessenen Höchstwert von 15,43 mm an der flach belasteten Sohle, unter der vorhandenen Testgrenze von 20 mm. Keine gemessene Sohlenmitte lag über 2 cm im Boden. Die Abweichung zwischen sichtbaren Gelenken und Trefferpunkten war in der Richtungsreihe kleiner als 0,01 mm. Im gesonderten Langstreckentest am Wendeplatz blieben alle Posen bei 0,95, 1,32 und 3,65 m/s speicherbar. Der maximale Abstand eines belasteten Schuhs zum Körper lag dort bei 0,749 m.

`gang-vorher.json` und `gang-nachher.json` protokollieren je Welttakt die Wache A/2 bei Patrouille, Kontakt mit Deckungswechsel und Verfolgung. Das Schema nennt Position, Blickwinkel, Bewegung, Becken, beide Kontakte, Auflagehöhe und Schrittnummer. Bei 119 und 120 ms blieb der Gang erhalten, bei 121 und 270 ms startete er ohne Schrittton neu. Pause, Laden im Schwung mit 178 identischen Folgetakten, Hinken, Sturz, blockierter Weg, Rückkehr ins Bild und die ursprünglichen Materialschritte bestanden.

**Sichtprüfung.** `gang.webm` zeigt den identischen seitlichen Aufstieg aus zwei Richtungen auf einer freigelegten Nachbildung der Zürcher Stufenmasse. Je 192 Simulationsbilder der beiden Fassungen laufen synchron mit 30 Bildern pro Sekunde in vierfacher Zeitlupe. Standbilder bei Takt 366 und 476 zeigen den Lastwechsel. Die optionalen farbigen Ringe kennzeichnen pro Fuss den belasteten Kontakt und bleiben auf den Prüfaufbau beschränkt. Der Schalter `--ohne-ringe` blendet sie aus.

## Ergänzung zu #012 · Richtungswechsel

`tests/swiss-v6-abzweige.mjs` prüfte je Kapitel einen grösseren Abzweig als isolierten Teilstart mit vorübergehend betäubten Wachen. Über sieben Sekunden auf einen Ast, zehn Sekunden zurück und vier Sekunden auf den anderen Ast blieben Ziel-ID, Text und Weltpunkt in 32 760 Welttakten und bei 26 Ladevorgängen gleich. `abzweige.txt` enthält die beiden Richtungen, die Kennung und die Koordinaten. Geprüft wurden Marktplatz, Schalter, Servicehalle, Waldtor, Kornmarkt, Startfeld, Strassengalerie, Werkzeugausgabe, Kantine, Dorfplatz, Entwässerung, Eingang und Lauben. Die Stichprobe deckt einen Abzweig pro Kapitel ab.

## Lokal ausgeführte Tests

Aus dem Verzeichnis `fehldruck` in PowerShell. Die Variablen kürzen die tatsächlich verwendeten absoluten Verzeichnisse ab.

```powershell
$v4 = Join-Path $env:TEMP 'spasswebsite-luft-v4-2312\fehldruck'
$ziel = Join-Path $env:TEMP 'swissman-pruefung-v6-2312\trupp'
node tests/v6-gang.mjs --basis="$v4" --ziel="$ziel\gang-vorher.json"
node tests/v6-gang.mjs --ziel="$ziel\gang-nachher.json"
node tests/gang-richtungen.mjs
node tests/swiss-gang-boden.mjs
python -B -X utf8 tests/v6-gang-film.py "$v4" "$ziel"
node tests/swiss-v6-auslagen.mjs "$v4"
python -B -X utf8 tests/swiss-v6-auslagen-bild.py "$ziel"
python -B -X utf8 tests/swiss-v6-auslagen-bild.py "$ziel" 10
node tests/swiss-v6-fussdienst.mjs
node tests/swiss-dienst-rollen.mjs
node tests/swiss-dienst-posten.mjs
node tests/swiss-beute.mjs
node tests/arsenalklang.mjs
node tests/swiss-zuerich-funde.mjs
node tests/kloten-uebergang.mjs
node tests/reduit-funde.mjs
node tests/oberalp-fundwaffen.mjs
node tests/thun-funde.mjs
node tests/bern-funde.mjs
node tests/swiss-v6-abzweige.mjs
```
