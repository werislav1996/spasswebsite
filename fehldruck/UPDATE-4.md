# FEHLDRUCK 4.0 · SWISSMAN

In jedem Kapitel gibt es mindestens einen **blauen Spind** mit einem hellblauen Lichtstreifen und der Aufschrift **RESERVE**. Schau hinein und wähle die Waffe wie bei einer der bisherigen Auslagen. Für die Missionsziele ist der Tausch freiwillig. Unter **Archiv → 3D-Werkstatt** zeigt die Modellwahl für die 16 Waffen aus Arsenal 3.0 das Kapitel und den Fundraum an.

## Alle neuen Fundorte in Spielreihenfolge

| Kapitel | Fundraum | Modell |
| --- | --- | --- |
| 01 Zürich | Schichtgarderobe | Mauser C96 |
| 02 Kloten | Personalkontrolle | B&T MP9 |
| 03 Mittelland | Reifendienst | SKS |
| 04 Meggen | Gästezimmer | Magpul FMG-9 |
| 05 Luzern | Materialraum | Smith & Wesson Model 500 |
| 06 Vierwaldstättersee | Umkleide | Kel-Tec KSG |
| 07 Schöllenen | Fensternische | HK G28 |
| 07 Schöllenen | Messkanzel | Dragunov SVD |
| 08 Adlerauge | Kartenraum West | SIG SG 550-1 Sniper |
| 09 Réduit | Unterkunft | SIG Stgw 57 |
| 09 Réduit | Schichtzimmer | Solothurn S18-1000 |
| 10 Oberalp | Bergrettung | Karabiner 31 |
| 11 Schattenried | Wetterhütte | M14 EBR |
| 11 Schattenried | Begleitgarage | PKM |
| 12 Thun | Portierloge | XM25 CDTE |
| 13 Bern | Kulissen | HK G11 |

Die 36 bisherigen Auslagen bleiben erhalten. Mit den 16 neuen Spinden sind es 52. Gesonderte Missionskoffer und Leihwaffen zählen separat. Ein neues Exemplar kommt mit der ersten Ladung ohne zusätzliche Reserve. Bei einem alten Kontrollpunkt werden nur die neuen Fächer ergänzt. Bereits getauschte Waffen und geleerte Fächer bleiben erhalten.

## Was sich unterwegs verändert

- **Zürich bis Meggen** · Die rote R17-Marke hängt am Markt und fährt in Kloten am Gepäck mit. In Meggen kannst du sie durch den Glasboden auf dem Tisch entdecken. Im Mittelland kündigt die leuchtende Tasse die Raststätte an.
- **Luzern bis Schöllenen** · Der Mast am Bildwagen fährt mit dem Signal aus. Auf dem See markieren Drehlicht und Bojen die Einfahrt. Orange Rauchfahnen weisen zum Landefeld. An der Steinbrücke hörst du den Wind über der Gischt.
- **Adlerauge und Réduit** · Acht Lampen zeigen die Techniker in der Werksbahn an. Die aktive Streckenetappe ist unterstrichen. Im Bunker unterscheiden sich Materialgang, Filmarchiv und Regie durch Nummern, Licht und Bodenmarkierungen.
- **Oberalp und Schattenried** · Rote Pfeile weisen zum Kameraheli auf Platz 02. Der Westhangar trägt einen Propeller, die Nordhalle zwei Streifen. Die Zeichen findest du auch im Inneren.
- **Thun und Bern** · Auf der Messstrecke hängt eine MORGENROT-Fassade am Kran. Eine zweite steht auf dem Tieflader. In Bern zeigen das Foyer und die Dachterrasse den Sendestand. Nach der Bestätigung druckt der Empfang die Sonderausgabe.

## Lokale Prüfung

Im Ordner `fehldruck` testen diese Befehle den Bestand, die Wege, die Modelle, den Raumton und die Reaktion der Anzeigen auf den Spielzustand.

```sh
node tests/swiss-update4.mjs
node tests/swiss-v6-auslagen.mjs
node tests/swiss-v6-schwellen.mjs
node tests/level-rundblick.mjs
node tests/swiss-welt.mjs
node tests/swiss-schauplatz.mjs
```
