# FEHLDRUCK · Waffenwerkstatt 2.8

## Nachladen und Vorzeigen

Bei Bullpup-Umbauten führt die rechte Hand den Griff. Der Ellenbogen dreht sich mit der Waffe und lässt dem Magazin hinter dem Griff Platz. Die Stützhand führt lange Magazine seitlich am Schacht vorbei. Doppeltrommeln brauchen einen weiteren Bogen. Bei der AKM dreht sich das Magazin am hinteren Schacht mit einem kürzeren Hebel ein.

Die Haltung gilt auch für die festen hinteren Schächte von AUG, FAMAS, XM25, SIX12, WA 2000 und M95. Beim Wechsel zwischen vorderem und hinterem Schacht geht der Arm bereits vor dem Einsetzen zur Seite. Die Inspektion und die Umbauvorschau nutzen dieselbe Griffhaltung.

Bei der KSG greift die Stützhand die Patrone weiter seitlich. So bleibt beim Einsetzen in beide Röhren die Mitte der Patrone sichtbar.

Zum Vergleichen im Archiv die MP 40 mit Bullpup-Gehäuse und überlangem Magazin oder die AN-94 mit Bullpup-Gehäuse und Doppeltrommel ausrüsten. Am Schiessstand einmal mit Restmunition und einmal leer nachladen.

## Lauf und Anbauteile

- Bei der AN-94 folgen Schalldämpfer und Mündungsbremse dem Rücklauf. Licht, Hitze, Rauch und die Bezugspunkte der Werkstatt bewegen sich mit.
- Bei der Winchester Model 1897 bleibt die Lauföffnung mit Hitzeschutz auch beim kurzen Lauf sichtbar.
- Bei der Barrett M95 bildet die feste Doppelkammerbremse den Abschluss des Laufs.

## Magazine und Nachschub

Die SIG SG 553, die SIG SG 550-1 Sniper und das HK G11 haben durchsichtige Hüllen mit einzeln sichtbaren Patronen. Das längs liegende Magazin der G11 lässt sich besonders gut von oben betrachten. Beim Nachladen auf schmalen Bildschirmen rückt die Kassette weiter in die Bildmitte.

Die Munitionskiste im Druckhaus zählt auch Spezialmunition. Wer bei voller Standardreserve beispielsweise sechs Unterschallpatronen erhält, sieht die Gutschrift und verbraucht die Kiste. Wenn sie gar nichts abgeben kann, bleibt sie stehen.

## Prüfen

Die Befehle im Verzeichnis `fehldruck` ausführen.

- `node tests/werkstatt28.mjs` vergleicht die Mündungsposition mit der sichtbaren Oberfläche, prüft alle 34 Klarsichtmagazine und misst die Abstände zu Ärmel und Manschette bei 97 Umbauten und 18 Varianten mit festem Heckschacht.
- `node tests/beute.mjs` prüft unter anderem die Munitionskiste bei voller Standardreserve.
- `node tests/waffen41.mjs` prüft den Sichtweg zur Ladung im Quer- und Hochformat.
- `node tests/muendungsbild.mjs` vergleicht die Schussdarstellung von Handkamera und Spielwelt.
