# THE LAST CAN · Bilder aus dem Spiel

Alle Ansichten stammen aus dem lokalen Browserlauf am 18. Dezember 2026. Die verlinkten Originale öffnen in voller Grösse. Das Vorschaumotiv ist eine eigenständige Illustration. Die Spielfläche darunter entsteht zur Laufzeit aus Karten, Zeichenfunktionen und lokalen Porträts.

![Startbild mit dem Titel und den vier Figuren](previews/01-start.jpg)

[Animierte Wache nach dem Titelbild](previews/01b-wache.jpg) · [Desktop-Katalog](previews/katalog-1366.jpg) · [Mobiler Katalog](previews/katalog-390.jpg) · [Hauptmenü](previews/02-zentrale.jpg) · [Forschung](previews/03-forschung.jpg) · [Waffenkammer](previews/04-waffenkammer.jpg) · [Gegnerlexikon](previews/05-lexikon.jpg) · [Bauwerke](previews/06-gebaeude.jpg) · [Erfolge](previews/07-erfolge.jpg) · [Optionen](previews/08-optionen.jpg)

## Bewegung, Licht und Gelände

[32 Posen der vier Figuren](previews/aktionen.png) · [Brücke im Mittelland](previews/bruecke.jpg) · [Schneesturm am Gotthard](previews/schneesturm.jpg)

| Tag · 0 s | Dämmerung · 48 s | Nacht · 122 s | Morgengrauen · 233 s |
| --- | --- | --- | --- |
| ![Tag](previews/tageslicht-0.jpg) | ![Abend](previews/tageslicht-48.jpg) | ![Nacht](previews/tageslicht-122.jpg) | ![Morgengrauen](previews/tageslicht-233.jpg) |

Die folgenden gezielt eingerichteten [Touch-Szenen](tests/field.py) prüfen die Anzeige im laufenden Spiel. [Diana im Hochformat](previews/feld-390.jpg) und [neben der Brücke im Querformat](previews/feld-667.jpg) zeigen den Schutzwert neben den Lebenspunkten.

| Ted mit Tesla-Spule und drei Drohnen | 346 m Reichweite nach Forschung |
| --- | --- |
| ![Staffel in Industriegebiet 13](previews/ted-tesla.jpg) | ![Bau am Gotthard](previews/bau-forschung.jpg) |

## Eine Kampagne im Mittelland

Martin · Normal · Startwert 20 279 746 · 13 Forschungsknoten. Der automatische Spieler traf die Entscheidungen. [replay.py](tests/replay.py) stellt den jeweiligen Simulationszustand über den isolierten Testzugang in Chrome dar. Das Spiel war für die Aufnahmen angehalten. Bei den Bosswellen sucht der Test einen Zeitpunkt, an dem sich Figur und Boss nahekommen. Die Kamera folgt Martin auch ausserhalb des Stützpunkts.

| Beginn | Erste Verstärkungen |
| --- | --- |
| ![Welle 1](previews/lauf-1.jpg) | ![Welle 5](previews/lauf-5.jpg) |
| **Welle 10** · Schrottkönig | **Welle 20** · Mutter aller Staubsauger |
| ![Welle 10](previews/lauf-10.jpg) | ![Welle 20](previews/lauf-20.jpg) |
| **Welle 30** · Der Schwarm | **Welle 40** · Der Koloss |
| ![Welle 30](previews/lauf-30.jpg) | ![Welle 40](previews/lauf-40.jpg) |
| **Welle 50** · Dosenöffner 9000 | **Sieg** · 28 Minuten und 22 Sekunden |
| ![Finale](previews/lauf-50.jpg) | ![Ergebnis mit Festungsrückblick](previews/lauf-win.jpg) |

## Welle 100 im Endlosmodus

Separater Lauf mit General Ted auf «Entspannt» und vollständiger Forschung. Startwert 20 264 692. [Der Lauf](reports/endlos-7.json) hat alle 100 Wellen mit 20 Bossen abgeschlossen.

![General Ted im Doppelkommando der Welle 100](previews/lauf-100.jpg)

## Figuren und Einsatzorte

Die [Charakterwahl](previews/09-team.jpg) und die [Kartenwahl](previews/10-karten.jpg) zeigen die anfänglichen Freischaltungen. Die folgenden Einzelansichten stammen aus dem Testzugang mit freier Wahl.

| Martin | Diana | Lara | General Ted |
| --- | --- | --- | --- |
| ![Martin](previews/figur-0.jpg) | ![Diana](previews/figur-1.jpg) | ![Lara](previews/figur-2.jpg) | ![General Ted](previews/figur-3.jpg) |

| Mittelland | Zürich Zero | Operation Gotthard |
| --- | --- | --- |
| ![Mittelland](previews/karte-1.jpg) | ![Zürich](previews/karte-2.jpg) | ![Gotthard](previews/karte-3.jpg) |
| **Industriegebiet 13** | **Black Forest** | **Area 51½** |
| ![Industrie](previews/karte-4.jpg) | ![Wald](previews/karte-5.jpg) | ![Area](previews/karte-6.jpg) |

## Bauen und Ausrüsten

[Platzierung und Reichweite](previews/11-bau.jpg) · [Erster Turm](previews/12-ausbau.jpg) · [Nach drei Ausbauten](previews/12b-ausgebaut.jpg)

| Ausrüstungswahl | Evolution zum Gewittergenerator |
| --- | --- |
| ![Upgrade](previews/13-upgrade.jpg) | ![Evolution](previews/14-evolution.jpg) |

Die letzte Ausbaustufe und die Auswahlkarten wurden gezielt mit Testmitteln aufgerufen. Die Modellbögen zeigen [Grundwaffen](previews/weapon.png), [Evolutionen](previews/evolved.png), [Bauten](previews/building.png), [Maschinen](previews/enemy.png) und [Bosse](previews/boss.png). [1 000 Gegner](previews/load-check-1000.jpg) ist eine künstliche Lastszene der Grafikprüfung.

## Kleine Anzeigen

[Hochformat mit 390 × 844](previews/390-team.jpg) · [Spielfeld mit 667 × 375](previews/667-spiel.jpg) · [Bauansicht](previews/667-bau.jpg) · [Kartenwahl beim Aufstieg](previews/667-wahl.jpg)

![Bewegung und Spezial per Mehrfingersteuerung mit 844 × 390](previews/17-mehrfinger.jpg)
