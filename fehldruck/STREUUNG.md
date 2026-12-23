# FEHLDRUCK · Was der Streukreis bedeutet

[Schussbilder vergleichen](previews/arsenal/index.html#papier) · [Modelltabelle](ARSENAL.md) · [Bedienung](WAFFEN.md) · [Fokus](FOKUS.md)

**Je ruhiger die Waffe, desto kleiner der Abstand der Marken.** Bei der Automatikschrot im Unterlauf und beim Rotationsdruck auf Dauerfeuer zeigt das HUD beide Achsen im halben Massstab. Die Garbe streut weiterhin über die volle Fläche. Bei den übrigen Schusswaffen markieren die inneren Enden den Winkel, in dem neun von zehn Richtungen zu erwarten sind. Bei sehr kleinen Werten bleiben vier CSS-Pixel Platz zum Lesen. Ein vorgespannter Setzer hat keinen zufälligen Fehler. Davon unabhängig verschieben Atmung und Rückstoss die Mitte. Ein Treffer blendet ein kurzes rotes Kreuz ein. Beim Blick durch ein einzelnes Visier verschwindet die Hüftanzeige. Die Regel «Nach Augenmass» schaltet sie ab.

Im Paar steht jede Hälfte für eine eigene Hand. Der türkise Strich kennzeichnet die nächste verfügbare Mündung. Fehlt links Munition oder steht der Lauf hinter einer Kante, bleibt nur die rechte Anzeige. Die Faktoren im ruhigen Stand betragen 1,50 für Korrex, 1,65 für MP5, 1,80 für Mini-Uzi und 1,90 für Desert Eagle. Sie ersetzen den früheren Faktor 1,68. Ein unbenutzter Vordergriff gibt keinen Bonus. Im Schrotkreis addieren sich die Varianzen der Ladungsmitte und der einzelnen Körner.

**Spezialladungen.** Slugs bilden je Patrone einen Einzelstrahl. Dragon’s Breath streut breiter als Schrot. Die Papierprobe protokolliert die tatsächlich gezogenen Richtungen. Beim Hitzesatz steht der offene Kreis für das Bündel, der flache Rahmen für den breiten Fächer. Die Symbole bleiben beim Feuern gleich gross. Die Flammenfront hat keine normalverteilte Streuung und steht deshalb ausserhalb der R90-Tabelle.

## Ermittlung und Projektion

[streuung.js](streuung.js) berechnet mit `schussbild` die mittlere Richtung und beide Streuanteile. `naechste` berücksichtigt beim festen Feuerstoss die Fälligkeit des nächsten Schusses und die verfügbare Hand. Bei freiem Abzug zeigt sie die laufende Erholung. [weapons.js](weapons.js) übernimmt den Zustand in `shoot` vor der Abbuchung. Nur `richtungen` zieht aus dem gespeicherten Startwert reproduzierbare Abweichungen. Das HUD ruft diese Ziehung nicht auf.

Im Ausgangsstand 7ea30e1 multiplizierte `combat.js` die Abweichung jeder Achse mit **zweimal** der um 0,5 verschobenen Zufallszahl. Der Bereich reichte somit von −spread bis +spread. Jetzt liegt eine kreissymmetrische Normalverteilung in der Ebene senkrecht zur mittleren Richtung. Die Grundabweichung pro Achse beträgt 0,515 × spread. Mit σ als kombinierter Abweichung hat der 90-Prozent-Kegel den Halbwinkel atan(σ × √(2 ln 10)). Der Radius des bisherigen ersten Schusses bleibt bei normalen Pistolen, MPs und Gewehren damit annähernd erhalten. Die Mitte ist dichter besetzt. Aus der Hüfte sind Randnotiz und M82 absichtlich unruhiger. Die Walze bündelt enger als die anderen Flinten.

[zielbild.js](zielbild.js) schneidet in `schirmkreis` den Kegel mit der Bildebene der aktiven Kamera. [blick.js](blick.js) liefert den vertikalen Winkel einschliesslich Zoom und Hochformat. Die Ellipse wird in CSS-Pixeln gezeichnet. Die Pixeldichte kommt beim Skalieren der Zeichenfläche hinzu. Die interne 3D-Auflösung ändert den Winkel nicht.

## Messwerte bei 12 Metern

`node tests/streuung.mjs` prüft für 126 Zustände je 12 000 unabhängige Startwerte. Von 1 512 000 Richtungen lagen je nach Zustand **89,53 bis 90,12 Prozent** im Kreis. Jede Richtung wurde auf drei Bildebenen geprüft, bei 54°, 67° und 88°, mit seitlichem und vertikalem Versatz, Hoch- und Querformat und Pixeldichten 1, 2 und 3. Winkel und projizierte Ellipse stimmten bei allen Proben überein. Die Stichprobe bei Schrot umfasst jeweils ein Korn aus einer unabhängigen Ladung.

Die folgende Tabelle entsteht mit `node tests/streuung.mjs --tabelle`. Der erste Schuss erfolgt im Stand aus der Hüfte, mit Serienausstattung. Alt ist der gemessene Radius der früheren Quadratverteilung, neu die Vorhersage. Die nächste Spalte misst die neue Verteilung. Die Folge umfasst bis zu fünf Schüsse im Waffentakt. Gemessen wird unmittelbar nach dem letzten Impuls. Ruhe ist die erste Zeitscheibe, in der die letzte Hand vollständig erholt ist. Der Kreis kann schon vorher eng werden. Anlegen ist die Dauer des Visierübergangs. Die Ladezeiten kommen aus dem Ereignisplan für eine fehlende Patrone und ein leeres Magazin mit ausreichender Reserve. Hub ist der Spielwert für die Rückstossanimation, kein gemessener Kamerawinkel.

| Modell | Alt R90 cm | Neu R90 cm | Gemessen cm | Innen % | Nach Folge cm | Ruhe ms | Anlegen ms | Laden taktisch / leer ms | Hub |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Korrex 9 | 16.1 | 15.9 | 15.9 | 90.11 | 21.8 | 767 | 140 | 1120 / 1420 | 4 |
| Lettern 36 | 21.4 | 21.2 | 21.2 | 90.11 | 40.5 | 442 | 160 | 1380 / 1670 | 2 |
| Falke | 5.4 | 5.3 | 5.3 | 90.11 | 6.7 | 2158 | 230 | – / 1220 | 1.5 |
| Setzer .44 | 20.1 | 19.9 | 19.9 | 90.11 | 31.0 | 1617 | 210 | 1860 / 2080 | 10 |
| Randnotiz | 10.7 | 38.7 | 38.7 | 90.11 | 55.1 | 2867 | 340 | 1960 / 2350 | 7 |
| Walze 12 | 95.1 | 83.1 | 83.7 | 89.73 | 95.8 | 2250 | 260 | 1110 / 2950 | 12 |
| Spalte 5 | 12.0 | 11.9 | 11.9 | 90.11 | 25.3 | 750 | 200 | 1520 / 1860 | 3.5 |
| Schlussstrich | 84.4 | 85.2 | 86.1 | 89.59 | 95.4 | 1358 | 220 | 1510 / 1860 | 11 |
| Dauerauftrag | 32.1 | 31.8 | 31.8 | 90.11 | 77.5 | 675 | 310 | 2670 / 3080 | 4.6 |
| Nachtrag | 14.7 | 14.6 | 14.6 | 90.11 | 20.9 | 1900 | 190 | 970 / 3250 | 6.6 |
| Kleingedrucktes | 22.7 | 22.5 | 22.5 | 90.11 | 34.7 | 633 | 97 | 1010 / 1260 | 3.1 |
| Locher | 12.0 | 11.9 | 11.9 | 90.11 | 18.5 | 625 | 170 | 1480 / 1730 | 2.1 |
| Leuchtfeuer | 21.4 | 21.2 | 21.2 | 90.11 | 26.8 | 2400 | 187 | – / 1480 | 8 |
| Nietwerk | 10.7 | 10.6 | 10.6 | 90.11 | 15.4 | 2050 | 246 | 1710 / 2070 | 6.8 |
| Deckblatt | 25.4 | 25.2 | 25.2 | 90.11 | 38.4 | 1008 | 192 | 1770 / 2020 | 5.1 |
| MP5 | 17.4 | 17.2 | 17.2 | 90.11 | 27.0 | 400 | 149 | 1340 / 1760 | 1.95 |
| Mini-Uzi | 28.1 | 27.9 | 27.8 | 90.11 | 81.7 | 558 | 113 | 1090 / 1350 | 3.2 |
| SG 550 | 10.7 | 10.6 | 10.6 | 90.11 | 18.3 | 658 | 242 | 1590 / 1970 | 3.3 |
| AKM | 17.4 | 17.2 | 17.2 | 90.11 | 51.2 | 900 | 235 | 1710 / 2040 | 5.3 |
| Fernsatz | – | 7.3 | 7.2 | 90.11 | 10.2 | 3567 | 430 | 2210 / 2650 | 10 |
| Barrett M82 | 10.7 | 38.7 | 38.7 | 90.11 | 59.3 | 2808 | 480 | 2480 / 2920 | 16 |
| Granatwerfer | 12.0 | 11.9 | 11.9 | 90.11 | 15.1 | 1833 | 260 | – / 1970 | 8 |
| Raketenwerfer | 8.0 | 8.0 | 7.9 | 90.11 | 10.0 | 2458 | 380 | – / 2720 | 9 |
| Desert Eagle | – | 11.9 | 11.9 | 90.11 | 45.5 | 1808 | 190 | 1390 / 1770 | 11.3 |
| Rotationsdruck | – | 117.7 | 118.9 | 89.59 | 276.1 | 1217 | 310 | 2180 / 2620 | 8 |
| Sechserdruck | – | 11.9 | 11.9 | 90.11 | 17.6 | 2358 | 370 | 1400 / 4200 | 10 |
| Distanz-Taser | 8.0 | 8.0 | 7.9 | 90.11 | 10.0 | 1025 | 160 | – / 1170 | 2 |

## Was sich im Spiel unterscheidet

| Vergleich | Bewegung und Klang | Praktische Stärke |
| --- | --- | --- |
| Korrex, Setzer und Desert Eagle | Die Korrex schliesst schnell und kann gedämpft werden. Beim Setzer sind Hahn und Trommel hörbar. Bei der Eagle folgen dem tiefen Knall zwei Metallimpulse und ein langer Rücklauf des Schlittens. | Die Korrex ist schnell oben. Der Setzer gewinnt mit vorbereitetem Schuss. Die Eagle hat ohne Vorspannen die engste erste Gruppe und öffnet bei schnellen Folgeschüssen stärker. |
| MP5 und Mini-Uzi | MP5 mit längerem Gehäusenachklang und geringem Hub. Die kürzere Uzi bewegt sich schneller und hat einen höheren, kurzen Impuls. | Die MP5 gruppiert kurze Stösse enger. Die Uzi feuert mit 53 statt 81 ms Abstand und wechselt schneller. |
| Lettern, Spalte, SG und AKM | Die Lettern liegt leicht in der Hand. Spalte und SG haben eine ruhigere Schulterbewegung als die AKM. Das SG reagiert auf kurze Salven, die AKM hat einen kräftigen Antritt. | Die Lettern füllt eine Lücke auf jedem Platz. Spalte bietet Einzel- und Dauerfeuer, das SG zusätzlich Dreierfolgen. Die AKM verursacht mehr Schaden pro Treffer. |
| Walze, Schlussstrich, Rotationsdruck | Bei der Walze fährt der Vorderschaft mit hörbarem Pumpen zurück. Die Doppelflinte klappt auf. Bei Rotationsdruck folgen Verschluss und Auswurf jeder einzelnen Ladung, begleitet von kurzem metallischem Nachlauf. | Walze bündelt und lässt sich schrittweise füllen. Zwei Läufe liefern 18 Körner in einem Abzug. Rotationsdruck trägt bis zu 20 Ladungen, streut bei Dauerfeuer aber am stärksten. |
| Randnotiz und M82 | Die Randnotiz verliert beim Repetieren das Ziel. Die M82 hat den stärksten Schulterhub, einen langen tiefen Nachklang und einen selbsttätigen Verschluss. | Die Randnotiz geht schneller ins Visier und lädt schneller. Die M82 bietet mehr Einzelschaden und raschere Folgeschüsse. |

Die [Aufnahmen](previews/arsenal/technik/index.html) sind stumm. Die Klangeinschätzung beruht auf den implementierten Impulsen und getrennten Web-Audio-Prüfungen. `node tests/arsenalklang.mjs` vergleicht Signaturen, Energie und Ausklingen, `python -B tests/audio.browser.py --gpu` prüft die Puffer im Browser. Eine Hörstudie mit Spielern steht aus.
