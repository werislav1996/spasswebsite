# FEHLDRUCK · Werkstatt 2.6

[**Neue Teile für die übrigen 53 Modelle**](WAFFENWERKSTATT-2.6-TEILE.md) · 51 Gehäuse, 40 Magazinoptionen, 46 Schaftoptionen und der Zweihandgriff der Brechstange.

## Ziel und Reihenfolge

1. Die 100 Modellkennungen und die 20 Akimbo-Optionen bleiben erhalten. Die Werkstatt unterscheidet historische Konstruktionen, moderne Aufnahmen, Prototypen und Spezialgeräte. Für neue Optionen gilt eine Positivliste pro Grundmodell. Bestehende Profile und Kontrollpunkte behalten ihre Belegung.
2. Die 37 später hinzugekommenen Modelle bekommen dort, wo die Bauform passt, die in 2.2 und 2.3 eingeführten Teile. Beim Holzschaft bleiben Holz, Beschläge und klassische Griffe im Mittelpunkt. Eine moderne Optik braucht eine geeignete Aufnahme. Die bewegliche Auflage einer Pumpflinte folgt der Hand.
3. Für alle 100 Modelle entsteht eine eigene Auswahl passender Werkstattteile mit Begründung und Vorschau. Die Auswahl lässt sich auf das gespeicherte Profil übertragen und am Schiessstand prüfen. Alte Spielvarianten bleiben mit ihren Spielständen lesbar.
4. Gemeinsam mit der Ausstattung werden Materialoberflächen, Gebrauchsspuren, Prüfbewegungen und der Klang der Handgriffe überarbeitet. Die Darstellung bleibt stilisiert. Ein anderer Oberflächenzustand verändert keine Spielwerte.
5. Vor der Übergabe werden die Änderungen am gesamten Bestand geprüft. Zum Test gehören die Teileauswahl, Doppelungen, alte Profile, Rückbau und Munitionsbilanz, Modell und Handkamera, Akimbo, Klang, Zielbild und Bedienung mit Maus und Touch. Die Vergleichswerte bleiben Spielwerte.

## Prüfkriterien

- Kein Umbau erzeugt einen zweiten Katalogeintrag. Ohne passende Aufnahme bleibt eine Baugruppe unverändert.
- Historische Modelle und Geräte bekommen keine pauschale moderne Zubehörliste.
- Der Serienzustand bleibt wiederherstellbar. Das Schliessen einer Vorschau darf keine Kampagne verändern.
- Die Werkstatt zeigt, was sich ändert. Das Spiel stellt die gewählten Teile mit denselben Geometrien dar.

## So probierst du einen Entwurf aus

Öffne **Archiv → 3D-Werkstatt**, wähle ein Modell und drücke **Umbau ansehen**. Die Werkstatt zeigt die Teile des Vorschlags gegenüber der Serienausstattung. Eine passende Hauptmunition aus deinem Profil bleibt ausgewählt. Die Vorschläge beginnen ohne Sondervariante und ohne zweite Waffe. Für die beiden Flinten kannst du in der Vorschau **Akimbo** dazuwählen.

- **Griff ansehen** zeigt das Material aus der Nähe. Drehen und Zoomen funktionieren weiter. Mit **Zentrieren** kehrst du zur Ausgangsansicht zurück.
- **Gebrauchsspuren** verändert nur die Darstellung in der Werkstatt. Im Einsatz reagiert die Oberfläche auf den Schusszähler des Exemplars, Staub und Druckfarbe. Der Regler ändert keinen Spielstand.
- Du kannst weitere Teile wählen und die Auswahl am **Schiessstand** oder in der **Papierprobe** testen. Beim Verlassen der Vorschau, beim Schliessen und beim Modellwechsel entfällt der ungespeicherte Entwurf. Der Schiessstand erhält beim Start eine Kopie.
- **Übernehmen** speichert die gesamte Auswahl für dieses Modell. Ein laufender Einsatz bleibt unverändert. **Verwerfen** holt die vorherigen Einstellungen zurück. Ausserhalb der Vorschau speichert die Werkstatt Änderungen wie bisher direkt.

## Was sich an den Modellen ändert

Die Vorschläge nutzen vorhandene und neue Teile. Zusammen weichen sie in **240 Einstellungen** von der Serie ab. Neun Modelle erhalten im Vorschlag nur einen anderen Belag. Bei der Luger P08 bleiben zum Beispiel Kniegelenk und Visierung frei. Bei der Winchester Model 1897 läuft die vordere Holzauflage mit der Stützhand. Das Wechselglas der SIG SG 553 folgt der oberen Schiene.

Zehn Oberflächen aus Holz, Kunststoff, Gummi, Leder oder Gewebe sind den 100 Grundmodellen einzeln zugeordnet. Die neuen Beläge haben dieselben Spielwerte wie der Seriengriff. Die Teilesuche findet sie unter Begriffen wie **Fischhaut**, **Rippenprofil** oder **Gewebeband**.

Neben 100 Griffbelägen gibt es **66 zusätzliche Auswahlmöglichkeiten an 24 Modellen**. Davon entfallen 23 auf Vorderschäfte, 14 auf Hauptgriffe, 12 auf Optiken, 10 auf Läufe, fünf auf Mündungen und zwei auf Stützgriffe.

Von den 37 zuletzt ergänzten Modellen bekommen 17 einen wechselbaren Vorderschaft, sieben ein Panoramavisier, vier ein Wechselglas und drei einen Mantellauf. Die Auswahl richtet sich nach der Bauform im Spiel. Bei Prototypen und historischen Stücken bleibt sie bewusst eng. Ältere Spielvarianten einschliesslich Akimbo bleiben für vorhandene Profile verfügbar. Die Darstellung orientiert sich am Vorbild und ist keine Herstellerfreigabe für reale Teile.

Beim Prüfen folgen Hand und Blick der jeweiligen Zuführung, etwa der Trommel, dem Kasten oder dem Laderahmen. Die Spieltonausgabe unterscheidet Körperresonanz, Griffmaterial und Raum. In der Werkstatt klingt der Raum kürzer. Alle Geräusche entstehen im Spielmischer.

## Prüfungen

- [100 Modellvorschläge](tests/werkstatt26.mjs) prüft die Suche, gültige Teile, Griffgeometrie, unveränderte Spielwerte der Beläge, Schiessstand, Speicherung und Rückbau.
- [Aufnahmen](tests/werkstatt26-aufnahmen.mjs) und [Handkamera](tests/werkstatt26-handkamera.mjs) prüfen Bauteilpositionen, bewegte Teile und Prüfbewegungen.
- [Oberflächen](tests/werkstatt26-oberflaeche.py), [Klangprofile](tests/werkstatt26-klang.mjs) und [Web Audio](tests/werkstatt26-klang.py) prüfen Darstellung und Ton.
- [Browserdurchlauf](tests/werkstatt26.py) prüft Vorschau, Übernahme und Akimbo am Schiessstand mit Maus und Touch.

## Alle 100 Vorschläge

Ein Strich bedeutet, dass ausser dem Griffbelag alles in Serie bleibt.

### Kurzwaffen

| Modell | Griffbelag | Weitere Änderungen zur Serie |
| --- | --- | --- |
| SIG Sauer P226 | Feine Griffrauten | Schlitten · Stainless |
| SIG Sauer P229 | Feine Griffrauten | Schlitten · Light |
| Smith & Wesson Model 29 | Nussbaum · Fischhaut | Gehäuse · Langrahmen |
| Desert Eagle .50 AE | Schwarzes Rippenprofil | Visier · Mikro-Rotpunkt, Schlitten · Heavy |
| TASER X26 | Signalgelbes Rippenprofil | Ausbau · Kartuschenhalter |
| Glock 18 | Feine Griffrauten | Magazin · Extralang · 33 |
| Beretta 93R | Feine Griffrauten | Magazin · Lang · 20, Stützhand · Klappgriff |
| Smith & Wesson Model 500 | Schwarzes Rippenprofil | Gehäuse · Schwerer Mantel |
| Mauser C96 | Nussbaum · Fischhaut | Visier · Klappvisier, Schaft · Holzanschlag |
| Luger P08 | Nussbaum · Fischhaut | – |
| Colt Single Action Army | Nussbaum · Fischhaut | – |
| Colt M1911A1 | Nussbaum · Fischhaut | Gehäuse · Schmaler Rahmen |
| B&T VP9 | Graues Gewebeband | Gehäuse · Riffelhülse |
| Beretta 92FS | Feine Griffrauten | Gehäuse · Schmaler Rahmen |
| Chiappa Rhino 60DS | Schwarzes Rippenprofil | Visier · Mikro-Rotpunkt |
| SIG P210 | Nussbaum · Fischhaut | Gehäuse · Schmaler Rahmen |

### Maschinenpistolen

| Modell | Griffbelag | Weitere Änderungen zur Serie |
| --- | --- | --- |
| HK UMP45 | Olivfarbenes Gewebeband | Visier · Rotpunkt, Vorderschaft · Rippengriff |
| HK MP5A3 | Graues Rippenprofil | Vorderschaft · Rippengriff, Schaft · Einschubschaft |
| IMI Mini Uzi | Feine Griffrauten | Schaftstellung · Eingeklappt |
| FN P90 | Graues Rippenprofil | Obermagazin · Transparent · 50 |
| KRISS Vector | Schwarzes Rippenprofil | Visier · Rotpunkt, Unterlauf · Handstopp |
| HK MP7A1 | Feine Griffrauten | Visier · Rotpunkt, Unterlauf · Klappgriff |
| PP-19 Bizon | Olivfarbenes Gewebeband | Vorderschaft · Lochmantel, Schneckenmagazin · Lang · 64 |
| Magpul FMG-9 | Feine Griffrauten | – |
| B&T MP9 | Feine Griffrauten | Visier · Mikro-Rotpunkt, Vorderschaft · Rippengriff |
| PPSh-41 | Dunkles Holz · Fischhaut | Magazin · Trommel · 71 |
| Thompson M1928 | Nussbaum · Fischhaut | Magazin · Trommel · 50 |
| MP 40 | Feine Griffrauten | Schaftstellung · Eingeklappt |
| MAC-10 | Olivfarbenes Gewebeband | Schaftstellung · Eingeschoben |
| Škorpion vz. 61 | Feine Griffrauten | Magazin · Lang · 20 |

### Gewehre

| Modell | Griffbelag | Weitere Änderungen zur Serie |
| --- | --- | --- |
| Colt M4A1 | Schwarzes Rippenprofil | Visier · Wechselglas 1–6×, Vorderschaft · Gittersteg, Unterlauf · Handstopp |
| SIG SG 550 | Olivgrüne Griffrauten | Vorderschaft · Rippengriff, Magazin · Transparent · 20 |
| AKM | Dunkles Holz · Fischhaut | Vorderschaft · Holzprofil |
| Winchester 1894 | Nussbaum · Fischhaut | Gehäuse · Grossbügel, Vorderschaft · Holzprofil |
| FN Minimi | Olivfarbenes Gewebeband | Vorderschaft · Lochmantel, Stützhand · Zweibein |
| M134 Minigun | Graues Gewebeband | Ausbau · Leichtes Gestell |
| FN SCAR-H | Schwarzes Rippenprofil | Visier · Wechselglas 1–6×, Gehäuse · Präzisionsrahmen, Unterlauf · Zweibein |
| Steyr AUG A1 | Olivgrüne Griffrauten | Magazin · Transparent · 30, Stützhand · Klappgriff |
| FAMAS F1 | Olivfarbenes Gewebeband | Gehäuse · Hochbügel, Stützhand · Zweibein |
| HK G36C | Schwarzes Rippenprofil | Visier · Rotpunkt, Magazin · Doppelmagazin · 2 × 30 |
| M60 | Olivfarbenes Gewebeband | Vorderschaft · Lochmantel, Stützhand · Zweibein |
| MG 42 | Dunkles Holz · Fischhaut | Vorderschaft · Lochmantel, Stützhand · Zweibein |
| SIG Stgw 57 | Olivgrüne Griffrauten | Vorderschaft · Lochmantel, Stützhand · Zweibein |
| HK G11 | Graues Rippenprofil | Vorderschaft · Rippengriff |
| PKM | Olivfarbenes Gewebeband | Gurtkasten · Leicht · 50, Stützhand · Zweibein |
| M1 Garand | Nussbaum · Fischhaut | Vorderschaft · Holzprofil |
| FN FAL | Olivgrüne Griffrauten | Vorderschaft · Holzprofil, Schaft · Holzanschlag |
| AN-94 | Graues Rippenprofil | Vorderschaft · Rippengriff |
| StG 44 | Dunkles Holz · Fischhaut | Vorderschaft · Lochmantel |
| HK G3A3 | Olivgrüne Griffrauten | Vorderschaft · Rippengriff |
| SIG SG 553 | Olivgrüne Griffrauten | Visier · Wechselglas 1–6×, Vorderschaft · Gittersteg, Magazin · Transparent · 20 |
| MG 34 | Dunkles Holz · Fischhaut | – |
| Browning M1919A6 | Dunkles Holz · Fischhaut | Gurt · Lang · 150 |
| Lewis Gun | Dunkles Holz · Fischhaut | – |
| Chauchat Mle 1915 | Dunkles Holz · Fischhaut | – |
| Bren Mk I | Dunkles Holz · Fischhaut | – |
| DP-27 | Dunkles Holz · Fischhaut | – |
| Browning M1918A2 BAR | Nussbaum · Fischhaut | Vorderschaft · Holzprofil |
| FN MAG | Olivfarbenes Gewebeband | Schaft · Holzanschlag |
| RPD | Dunkles Holz · Fischhaut | Vorderschaft · Holzprofil |

### Präzision

| Modell | Griffbelag | Weitere Änderungen zur Serie |
| --- | --- | --- |
| Remington 700 | Graues Rippenprofil | Vorderschaft · Sportprofil, Schaft · Präzisionsschaft, Stützhand · Zweibein |
| Accuracy International AWM | Graues Rippenprofil | Schaft · Präzisionsschaft, Stützhand · Zweibein |
| Barrett M82A1 | Schwarzes Rippenprofil | Schaft · Schwerer Schaft, Stützhand · Zweibein |
| Compoundarmbrust | Graues Gewebeband | Ausbau · Leichter Köcher |
| VSS Vintorez | Olivfarbenes Gewebeband | Vorderschaft · Holzprofil |
| Solothurn S18-1000 | Dunkles Holz · Fischhaut | Schaft · Schulterpolster |
| Dragunov SVD | Dunkles Holz · Fischhaut | Vorderschaft · Holzprofil |
| M14 EBR | Graues Rippenprofil | Visier · Wechselglas 1–6×, Vorderschaft · Gittersteg, Stützhand · Zweibein |
| HK G28 | Graues Rippenprofil | Visier · Wärmebild, Stützhand · Zweibein |
| SIG SG 550-1 Sniper | Graues Rippenprofil | Vorderschaft · Sportprofil, Magazin · Transparent · 10, Stützhand · Zweibein |
| SKS | Dunkles Holz · Fischhaut | Vorderschaft · Holzprofil |
| Karabiner 31 | Nussbaum · Fischhaut | Visier · Diopter, Vorderschaft · Holzprofil |
| Walther WA 2000 | Nussbaum · Fischhaut | Vorderschaft · Holzprofil |
| Mosin-Nagant M91/30 | Dunkles Holz · Fischhaut | Visier · Zielfernrohr, Vorderschaft · Holzprofil |
| Barrett M95 | Schwarzes Rippenprofil | Schaft · Schulterpolster |

### Flinten und Werfer

| Modell | Griffbelag | Weitere Änderungen zur Serie |
| --- | --- | --- |
| Remington 870 | Schwarzes Rippenprofil | Vorderschaft · Holzprofil |
| Baikal MP-43 | Nussbaum · Fischhaut | Gehäuse · Sportvorderschaft |
| M79 Thumper | Dunkles Holz · Fischhaut | Visier · Klappvisier |
| RPG-7 | Olivfarbenes Gewebeband | Visier · Zielfernrohr |
| Signalpistole | Leder mit Sattelnaht | Ausbau · Patronenhalter |
| Milkor MGL | Graues Gewebeband | Stützhand · Senkrecht |
| USAS-12 | Schwarzes Rippenprofil | Vorderschaft · Rippengriff, Trommel · Kasten · 8 |
| M202 FLASH | Olivfarbenes Gewebeband | Visier · Zielrahmen |
| Franchi SPAS-12 | Schwarzes Rippenprofil | Vorderschaft · Rippengriff |
| AA-12 | Schwarzes Rippenprofil | Vorderschaft · Rippengriff, Magazin · Trommel · 20 |
| XM25 CDTE | Graues Rippenprofil | Vorderschaft · Rippengriff |
| Kel-Tec KSG | Schwarzes Rippenprofil | Vorderschaft · Rippengriff, Stützhand · Senkrecht |
| Winchester Model 1887 | Nussbaum · Fischhaut | Gehäuse · Grosser Bügel, Vorderschaft · Holzprofil, Schaft · Holzanschlag |
| High Standard Model 10B | Graues Rippenprofil | Gehäuse · Tragebügel, Vorderschaft · Rippengriff |
| Benelli M4 Super 90 | Schwarzes Rippenprofil | Visier · Panoramavisier, Vorderschaft · Rippengriff, Schaft · Einschubschaft |
| Winchester Model 1897 | Nussbaum · Fischhaut | Gehäuse · Hitzeschutz, Vorderschaft · Holzprofil |
| Armsel Striker | Olivfarbenes Gewebeband | Gehäuse · Lochmantel |
| Mossberg 590 Shockwave | Schwarzes Rippenprofil | Vorderschaft · Rippengriff |
| Crye Precision SIX12 | Schwarzes Rippenprofil | Visier · Rotpunkt, Vorderschaft · Rippengriff |

### Werkzeuge

| Modell | Griffbelag | Weitere Änderungen zur Serie |
| --- | --- | --- |
| Druckluft-Nagelpistole | Signalgelbes Rippenprofil | Stützhand · Handschutz |
| Schweres Nagelgewehr | Signalgelbes Rippenprofil | Ausbau · Rücklaufanzeige |
| Flammenwerfer | Graues Gewebeband | Visier · Schutzscheibe mit Füllstand, Ausbau · Wärmeschutz |
| Brechstange | Leder mit Sattelnaht | – |
| Ballistikschild | Schwarzes Rippenprofil | Träger · Schultergurt |
| Pneumatisches Harpunengewehr | Signalgelbes Rippenprofil | Stützhand · Seilrolle, Ausbau · Seilführung |
