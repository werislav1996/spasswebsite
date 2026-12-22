# Archiv der früheren Zürcher Abnahme

Dieser Bericht beschreibt die Fassung mit Pressesteg. [Zum heutigen Quartier und den aktuellen Messungen](SWISSMAN-ZUERICH.md).

Martin startet im 3. OG zwischen Sofa und Esstisch. Der Andruck auf dem Tisch und der Fernseher verwenden dasselbe R17-Motiv. Durch die Küche erreicht man die Loggia. Die Wohnungstür führt auf den Stockflur, durch die Garderobe geht es zur gedeckten Hofstiege. Unten treffen sich beide Wege im Gemeinschaftshof.

## Sichtprüfung

Die linke Spalte stammt aus dem Kontrollstand `230a3b0`. Beide Seiten zeigen dieselben benannten Orte im jeweiligen Grundriss. Die Weltprobe verwendet eine Kamera in 1,56 m Augenhöhe ohne Waffe oder Figuren. Am Pressesteg ist der neue Blick entlang des Weges zur Redaktion gedreht.

| Ort | Vorher | Nach dem Umbau |
| --- | --- | --- |
| Wohnzimmer | ![Fernseher an der geschlossenen Wand](previews/alpenrot/zuerich/wohnung-alt.jpg) | ![Fenster, Lampe, Probedruck und angeschlossene Küchenzeile](previews/alpenrot/zuerich/wohnung-neu.jpg) |
| Treppenkopf | ![Offene alte Treppe im Regen](previews/alpenrot/zuerich/treppe-alt.jpg) | ![Geschlossener Kern mit Holzhandlauf und Fenster auf halber Höhe](previews/alpenrot/zuerich/treppe-neu.jpg) |
| Hofabsatz | ![Lange Gerade auf der Rückseite](previews/alpenrot/zuerich/hofstieg-alt.jpg) | ![Gegenläufige Metalltreppe am Haus mit Seitenschutz](previews/alpenrot/zuerich/hofstieg-neu.jpg) |
| Rückblick in die Garage | ![Schmale Öffnung in der freistehenden Wand](previews/alpenrot/zuerich/rampe-alt.jpg) | ![Gebäude über der Garage und seitliches Treppentor](previews/alpenrot/zuerich/rampe-neu.jpg) |
| Tramhalt Richtung Garage | ![Wagen mit Strassenrädern und offene Strassenkante](previews/alpenrot/zuerich/tram-alt.jpg) | ![Linie 4 mit Fahrdraht, Haltekante und gegenüberliegenden Häuserzeilen](previews/alpenrot/zuerich/tram-neu.jpg) |
| Pressesteg | ![Offene Verbindung über den Dächern](previews/alpenrot/zuerich/steg-alt.jpg) | ![Gedeckter Steg mit Scheiben und Blick in die Redaktion](previews/alpenrot/zuerich/steg-neu.jpg) |

Zusätzlich wurden Wohnungsschwelle, Wendepodest, Eingang mit Blick treppauf, Treppenfenster, Loggia, Kellerflur, Durchgang, Rückblick vom Hof, beide Richtungen an der Haltestelle, Markt, Arkaden und Redaktion kontrolliert. Bei der ersten Begehung waren jenseits der Garagenrampe der leere Horizont und am Markt ein verdeckter Verlagsname zu sehen. Die westliche Häuserzeile setzt jetzt die Tramachse fort. Der Schriftzug sitzt am niedrigen Verlagsladen.

## Unterwegs mit Waffe und HUD

Die folgenden Aufnahmen entstanden im laufenden Kapitel bei 844 × 390 CSS-Pixeln in Chrome mit emuliertem Mobilgerät. Der Eingabespieler läuft durch die Welt und schiesst, wenn er Gegner sieht. Die Kamera bleibt an Martins Augen. Die Aufnahme unterbricht die Simulation jeweils für ein Bild. Die verkürzte Wiedergabe verarbeitet Hinweise und Speicherereignisse, lässt einmalige Ton- und Partikeleffekte aus und zeichnet zwischen den Aufnahmeorten nur einzelne Bilder. Damit misst sie weder die Bildrate eines Handys noch die Bedienbarkeit auf einem realen Touchscreen.

| Start und Treppenhaus | Hof und Strasse |
| --- | --- |
| ![R17 im kleinen Sichtfeld](previews/alpenrot/zuerich/lauf-start.jpg) | ![Aus dem Durchgang am Velounterstand vorbei in den Wohnhof](previews/alpenrot/zuerich/lauf-hof.jpg) |
| ![Erstes Fensterpodest im Abstieg](previews/alpenrot/zuerich/lauf-wende.jpg) | ![Zwischen Haltekante und Linie 4](previews/alpenrot/zuerich/lauf-tram.jpg) |

![Alternativroute vom Aufgang über den Pressesteg zur Redaktion](previews/alpenrot/zuerich/lauf-presse.jpg)

## Nachgemessene Wege

Alle fünf Läufe spielten auf Normal mit den tatsächlichen Waffen, Gegnern und Türen bis zum Missionsbericht. Die Werte stammen aus dem automatischen Eingabespieler. Sie sind keine Prognose für die Dauer eines menschlichen Erstversuchs.

| Durchlauf | Strecke | Aktive Simulationszeit |
| --- | ---: | ---: |
| Haupttreppe, Garage und Versand | 752,6 m | 221,05 s |
| Hofstiege, Einkaufshalle und Redaktion | 756,0 m | 220,11 s |
| Hauptweg mit Sprint | 752,9 m | 132,69 s |
| Abstecher über Zeitungsverkauf und Abonnementsbüro | 884,2 m | 259,48 s |
| Loggia, Waschküche, Tram, über die Hofstiege zurück in die Wohnung und erneut zur Garage mit Aufstieg auf der Fussgängertreppe | 1492,8 m | 434,56 s |

In beiden Browserformaten erreichten Haupt- und Nebenweg alle erfassten Übergänge und den Bericht. Der Rundweg verwendet einen eigenen Wegplan und beginnt mit einem frischen Spiel.

## Bau und Prüfung

- `swiss-zuerich.js` beschreibt beide Treppenkerne, die Parzellen, die Wege und die Glasfelder des Stegs. Pro Geschoss gibt es zwei gegenläufige Läufe mit je zwölf Steigungen von 16,7 cm und 29 cm Auftritt. Die 1,68 m breite Platte trägt beidseitige Wangen und Handläufe. Die Kollision verwendet dieselbe Stufenzahl. Die Spielfigur folgt einer stetigen Höhenlinie.
- `swiss-zuerich-bild.js` baut Wohnung, Geländer, Fenster und geschlossene Treppenunterseiten. `swiss-zuerich-strasse.js` zeichnet Hof, Garage, Linie 4, Läden und Druckerei. Das Dachvolumen in `m.schutz` steuert Niederschlag und Innenraumklang. Für schräg verlaufende Stegscheiben verwenden die Trefferprüfungen schmale achsenparallele Streifen.
- Für den Gegenverkehr beginnen Martin und eine Dienstwache an gegenüberliegenden Enden eines Laufs. Die Wache erhält einen Gehbefehl über `combat.order`. Martin hält sich an den äusseren Handlauf. Der Test prüft auf allen zwölf Läufen beide Richtungen, Körperabstand, Durchgangshöhe und Ankunft. Das ist ein isolierter Bewegungsversuch. In der durchgängigen Mission entscheiden die Gegner selbst über ihre Wege.
- Die gesonderte Bauprobe verfolgt je zwei Körper in 160 Schritten pro Lauf, prüft den Schuss gegen die Stufen und tastet die vierzehn Podeste an drei Stellen ab. Für die Tram vergleicht sie den tatsächlichen Wagenort mit Glocke, Rollgeräusch und Bremsventil, einschliesslich eines angehaltenen Wagens.

Die Befehle laufen im Verzeichnis `fehldruck`. Die Bildordner können frei gewählt werden.

```powershell
node tests/swiss-zuerich.mjs
node tests/swiss-weg.mjs 1 0,1,2,3
node tests/swiss-welt.mjs
python -B -X utf8 tests/swiss-welt.py 1 --blicke --ort 'Treppenkopf' --ort 'Haus Wende 12/2.8' --ort 'Hausflur 0' --ort 'Hofgang/.04' --ort 'Tramhalt/-2.2' --ort 'Marktplatz/2.06' --ort 'Pressesteg/2.01' --shots "$env:TEMP\zuerich-welt"
python -B -X utf8 tests/swiss-zuerich.py --shots "$env:TEMP\zuerich-weg"
python -B -X utf8 tests/swiss-zuerich.py --mobil --shots "$env:TEMP\zuerich-weg"
```
