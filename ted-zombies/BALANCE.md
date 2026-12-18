# Bergkino Rex · Balancing des Arsenals

Stand 18. Dezember 2026 · [Rückstoss und Zielverhalten](WAFFENTEST.md) · [Änderungsbericht](ARSENAL.md) · [1’536 Einzelmessungen](abnahme/balance.csv) · [Simulation](tests/balance.cjs)

## Ergebnis

In Runde 50 räumten **7 von 48 Waffen in Serie** die ganze Teststrecke mit einem Vorrat. Auf Premiere waren es **47 von 48**. Die stärkste Wahl hängt vom Ziel ab. Dianas Druckwelle räumt die enge Gruppe am schnellsten, die Intervention erledigt den ersten Boss mit einem gezielten Treffer, Sprint bringt in derselben Runde deutlich mehr Punkte ein.

| Welle | Gäste | Serie | Goldkopie | Polarlicht | Premiere | Schüsse | Zeit in s | Ertrag in P |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 6 | 48 | 48 | 48 | 48 | 4 | 0,38 | 680 |
| 5 | 10 | 48 | 48 | 48 | 48 | 8 | 0,86 | 1’315 |
| 10 | 33 | 46 | 48 | 48 | 48 | 28,5 | 4,11 | 4’310 |
| 15 | 20 | 48 | 48 | 48 | 48 | 20 | 3,03 | 2’695 |
| 20 | 63 | 18 | 41 | 47 | 48 | 60 | 10,33 | 7’970 |
| 30 | 72 | 13 | 32 | 42 | 48 | 73,5 | 15,66 | 9’107,5 |
| 40 | 72 | 8 | 24 | 37 | 47 | 91 | 19,25 | 9’390 |
| 50 | 72 | 7 | 18 | 37 | 47 | 99 | 21,33 | 9’715 |

Die vier Stufenspalten zählen vollständig geräumte Durchläufe unter 48 Modellen. Die letzten drei Spalten sind Mediane **aller** 48 Premiere-Durchläufe, auch bei Abbruch. Die kleineren Hundewellen 5 und 15 haben einen eigenen Gegnerplan. Ab Runde 10 beginnt jede zehnte Welle mit einem wechselnden Boss.

## Was gemessen wurde

`node ted-zombies/tests/balance.cjs` erzeugt die CSV im Spielverzeichnis neu. Das Skript ruft `Match.startRound`, `spawn`, `tick`, `fire` und die echte Treffer-, Nachlade-, Effekt- und Punktelogik auf. Ein Startwert je Welle bestimmt die Gegner vor dem ersten Schuss. Das vermeidet unterschiedliche Gegnerlisten durch den Zufallsverbrauch der Streuung.

* Sechs Plätze in der Kasse, 3 bis 6,1 Spielmeter, zwei weitere Ziele auf der Mittelachse. Nach jedem Abschuss rückt die Schlange nach. Die KI läuft während dieser Messung nicht. Das begünstigt Durchschlag, Nahbereich, Sprünge und Flächeneffekte. Bewegungsvorteile, Köder, Betäubung und Zeitgewinn durch Kälte sind unterbewertet.
* 60 Simulationsschritte je Sekunde, Zielen gehalten, jeder vierte Schuss einschliesslich des ersten auf Kopfhöhe. Die Simulation setzt die Grundrichtung vor jedem Schuss. Dazu kommt die noch wirksame Bewegung aus dem vorherigen Schuss. Der Test steuert dem Rückstoss nicht aktiv entgegen. Halbautomaten bekommen bei jeder Gelegenheit einen neuen Eingabeimpuls. Waffenwechsel, Wegzeiten, menschliche Reaktionszeit und Zugangskosten entfallen.
* Ein voller Vorrat der gewählten Stufe ohne Perks, Nachkauf, aufgehobene Beute oder Colt-Regeneration. Automatisches Nachladen und waffeneigene Rückgewinnung bleiben aktiv. Abbruch bei 100 Sekunden oder zwölf Sekunden nach dem letzten Schuss ohne Munition. Die Wartezeit lässt Geschosse, Burger und Geister auslaufen und belastet die Zeit unvollständiger Durchläufe.
* `mag` und `nominalDps` sind Rechenwerte aus Grundschaden mal Magazin bzw. Grundschaden geteilt durch das einzelne Schussintervall. Salvenpausen, Nachladen, Streuung, Bonustreffer, verzögerte Effekte und Schaden an mehreren Zielen gehen erst in `effectiveDps` ein. Diese Spalte misst abgezogene Lebenspunkte bis maximal null pro Gegner und Spielsekunde. In einer mit dem ersten Schuss beendeten Runde ist die Zeit nur ein Schritt. Für längere Vergleiche ist Runde 50 aussagekräftiger.
* `boss` zählt die Schüsse, während der Boss vorne stand. `points` enthält Treffer und Abschüsse samt Serienbonus vor dem Rundenbonus. `left` zählt Magazin und Reserve, `clear` die vollständige Räumung und `rate` Abschüsse je Sekunde. Treffer zählen pro Schuss höchstens einmal. Der angegebene Rohschaden von Spezialwaffen ist die Ausgangsgrösse ihrer Effektberechnung.

## Stichprobe aus Welle 50 auf Premiere

| Modell | Grundschaden je Magazin | Nominal pro s | Gemessen pro s | Schüsse | Ertrag | Zeit in s |
|---|---:|---:|---:|---:|---:|---:|
| Colt | 3’767,4 | 688,2 | 450,2 | 188 | 8’675 | 54,23 |
| Sprint | 4’202,1 | 2’080,0 | 1’365,9 | 297 | 12’425 | 22,38 |
| Takt 3 | 10’557 | 2’464,3 | 2’063,5 | 137 | 10’010 | 14,82 |
| Parkett | 7’679,7 | 2’581,4 | 858,4 | 74 | 9’155 | 35,62 |
| Gipfel | 32’457,6 | 1’976,5 | 1’747,1 | 180 | 10’200 | 17,50 |
| Intervention | 9’246 | 1’416,4 | 1’039,4 | 32 | 8’960 | 29,42 |
| Barrett M82 | 10’494,9 | 1’507,6 | 2’298,8 | 22 | 8’860 | 13,30 |
| Filmspuler | 7’245 | 1’193,8 | 2’813,6 | 98 | 10’710 | 10,87 |
| Dianas Mittelfinger | 6’337,65 | 982,4 | 4’023,0 | 13 | 8’585 | 7,60 |
| Laras Geisterprojektor | 3’601,8 | 553,9 | 593,7 | 68 | 8’585 | 51,50 |

## Entscheidungen und offene Risiken

**Gruppenschaden.** Im ersten Durchlauf erreichte der Filmspuler in Runde 50 auf Premiere 16,24 Abschüsse/s. Sein Grundschaden sank von 38 auf 35, das Intervall stieg von 93 auf 119 ms. Ein einzelner schwächerer Lichtbogen ergänzt den Durchschlag. Das Ergebnis liegt jetzt bei 6,63 Abschüssen/s. Bassbox und Projektor 13 richten ausserhalb des ersten Ziels 61 % des direkten Schadens an. Ihre Grundwerte und die Zahl zusätzlicher Sprünge wurden ebenfalls reduziert. Minzmond erhielt eine etwas längere Pause. Dianas Mittelfinger bleibt im engsten Bereich ein Ausreisser. Seine Druckwelle reicht auf Premiere 8,35 m weit. Das Modell ist selten und beim Kampf auf Distanz auf einen zweiten Platz angewiesen.

**Ausdauer.** Die Glock 18 bekam 198 statt 144 Reserveschüsse und 27 statt 25 Grundschaden. Sie beendet Runde 50 jetzt auf Premiere mit 19 Schuss übrig. Die Mini-Uzi behält drei Schuss, die M9 sechs. Der Colt schafft unter den absichtlich harten Vorratsregeln 65 von 72 Gegnern in Runde 40 und 57 in Runde 50. Im Spiel regeneriert seine Reserve alle 0,6 s. Lara braucht mit Geistern länger, kann aber eine weitere Waffe führen, während sie wirken. Ihr Grundvorrat stieg von 36 auf 48, der Trefferfaktor der Geister von 0,63 auf 0,76. Die Winchester erhielt ein sechstes Fach, 54 Reserveschüsse und ein kürzeres Intervall. Sie bleibt im Dauerfeuer langsam und hat in dieser Messung wie die Intervention den ersten Boss der Runde 50 mit einem Schuss besiegt.

**Preise.** Express kostet 450 P und bringt in Serie in Runde 10 bei 200 Schüssen 5’415 P ein. Kurzlauf kostet ebenfalls 450 P, benötigt 54 Schüsse und bringt 4’625 P. Im dichten Feld ist Takt 3 für 1’100 P mit 13,42 s stark, während Fokus für 1’800 P 15,35 s und Parkett für 1’500 P 20,83 s benötigen. Takt 3 ist damit günstig, Parkett für diese Situation teuer. Fokus belohnt Kopftreffer mit Munition, Parkett schafft Raum. Die Tests messen weder die gewonnene Distanz noch den Weg zur Wand. Die bisherigen Wandpreise bleiben daher erhalten. Der halbe Wandpreis kann über den 450 P an der Kasse liegen. Man bezahlt dann für den kürzeren Weg. Die Kiste kostet 950 P pro Versuch und liefert keine gezielt wählbare Waffe.

**Perks und Last.** In 5’952 Kombinationen aus 48 Modellen, vier Stufen und 31 zulässigen Perk-Belegungen trat beim Schiessen, Abbrechen, Wechseln und Nachladen kein fehlerhafter Transfer auf. Die Matrix belegt keine Gleichwertigkeit aller Kombinationen im freien Spiel. Effekte prüfen Sichtlinien und Gruppen im Nahbereich. Bei dichtem Dauerfeuer wachsen die Kosten durch diese Prüfungen und durch zusätzliche Partikel. [Messbedingungen und Bildzeiten](ARSENAL.md#browser-und-bildzeiten) dokumentieren die Kurztests in drei Browsern und sechs Minuten Dauerfeuer in Chrome mit je 16 Gegnern. Ein Langzeittest auf einem physischen Telefon steht aus.
