# Druckausgabe 01 · Zürich auf Sendung

## Vorstudie

[PlatinumGames](https://www.platinumgames.com/works/madworld) zeigt den Kontrast von Comicfigur, Welt und rotem Akzent. [Art Director Masaki Yamanaka](https://www.platinumgames.com/official-blog/article/997) beschreibt, wie leicht Wege und Gegner im gleichen Schwarz verschwinden. Unser Ansatz trennt helle Böden, dunkle Körperkerne und eine zweite helle Silhouette. Flächen tragen wenige Helligkeitsstufen. Oberflächengebundene Striche zeigen die Form, ein gefiltertes Punktraster vermittelt Halbtöne. Die Distanz dämpft kleine Druckdetails. Rot reservieren wir für Sendesignal, wichtige Objekte, Gefahren und Treffer. Versehentliches Farblicht vermeiden wir durch direkte Ausgabewerte.

[Nintendo Life](https://www.nintendolife.com/reviews/2009/03/madworld_wii) beschreibt die Schleife aus freiem Kampf, lukrativer Verkettung, Punkteschwellen, Minispiel und Boss. [Nintendo World Report](https://www.nintendoworldreport.com/hands-on-preview/17699/madworld-wii) schildert das Zusammenspiel von Griff, Gegnerreaktion und Platzierung. Für unsere Show entscheidet der Spieler laufend, ob er den nächsten Treffer sofort nimmt, einen Konter abwartet oder eine Maschine mit einem Wurf kombiniert. Kurze Anläufe, gerichteter Rückstoss, ein einziges Einfrieren pro Mehrfachtreffer und nachlaufende Schrift koppeln Gewicht und Tempo. Ein Erfolg öffnet die nächste Attraktion, die Entscheidung über den Boss bleibt frei.

Die [Kamerakritik](https://www.nintendoworldreport.com/review/18018/madworld-wii) spricht für manuelles Drehen, gezielten Wechsel und eine ruhige automatische Nachführung. Ausserhalb des Bilds angekündigte Angriffe brauchen Randzeichen. Spektakuläre Blickwinkel gehören in überspringbare Fahrten. Heinz und Rolf behandeln den Sachschaden als Sportresultat bzw. Versicherungsfall. Ein getakteter Bass und zusätzliche Schlagzeugspuren reagieren auf Rang und Sendesituation. Die Figuren sprechen in eigenem Ton. Die Redaktion verkauft in den Pausen absurde Schweizer Dienstleistungen.

Öffentliche Bildbeispiele und Beschreibungen waren erreichbar. Der [verlinkte Spieldurchlauf](https://www.youtube.com/watch?v=yGNNmuFKd4g) liess sich über den Webzugriff nicht abspielen. Keine aus Videos geschätzten Messwerte. Keine Übernahme von Spielgrafik, Layouts, Ton oder konkreten Szenen.

## Lokale Grundlagen

TRIALS & ERRORS bindet die lokale Three-Bibliothek und Porträts ein. Die seitliche Orthokamera eignet sich hier nicht. Martin Kart, Teds Pro Skater, MAX PAIN, Hau den Martin, Ted Defense und die Modellquellen von MARTIN & TED zeigen bereits unterschiedliche Körper- und Eingabekonzepte. Der Brawler benötigt eine perspektivische Kamera und eine eigene Gelenksteuerung. Die vier Freisteller in `../assets/cast/` bestimmen die Gesichtszüge. Teds Proportionen folgen zusätzlich der freigegebenen CATGPT-Auswahl. Schrift aus `../assets/fonts/`. Die Website gewinnt die Karte samt Suche, Verlauf und Favoriten aus statischem HTML.


## Katalogillustration

Das eingebaute Werkzeug Imagegen erstellte die eigenständige Illustration nach den vier Studioporträts. Die [grosse Ausgabe](../assets/thumbnails/black-white-ted.webp) misst 1600 × 900, die [kleine](../assets/thumbnails/720/black-white-ted.webp) 720 × 405. Die Website nutzt beide Grössen, das Spiel verwendet vier Ausschnitte für die Auswahl. Die technische Farbprüfung bezieht sich auf die gerenderten Spielansichten. Für Gesichtszüge im Modell und auf dem Titelbild gelten die Interpretationsgrenzen aus der [Figurendokumentation](characters/README.md).

### Eingabe für das Titelmotiv

> Create a polished 16:9 landscape arcade game cover in the style of a virtuoso Swiss underground action comic silkscreen print. Use ONLY solid black, white, fine black halftone dots and pure signal red ink, absolutely no other colour or warm paper. Make an explosive diagonal asymmetrical group composition. Exact bold title "BLACK, WHITE & TED" on the left in huge original hand-inked condensed italic block lettering, BLACK, / WHITE / & TED (last word red), legible on a rough white ripped paper slash with ink streaks and splatters. Fill the right two thirds and overlap the edge with vivid intricately illustrated comic versions of the FOUR supplied portrait references. Preserve the likenesses and smirks closely. Martin, broad muscular man with short side combed hair, stubble, work shirt, oversized gloves and a sledgehammer over his shoulder. Diana with tight pulled-back hair, nose ring, racing jacket, holding a massive wrench. Lara with side parted loose shoulder length hair, elegant dark suit with mechanical gauntlet. In the foreground center General Ted, the very grumpy round-faced grey shorthair cat piloting a powerful open cockpit battle mech with hydraulic claw fists. All four faces big, expressive and easy to read. Dramatic foreshortening, sharply calligraphic ink outlines, rich brush hatching in shadow, stark white highlights. Background Zürich Switzerland twin church towers, a tram, overhead wires, city rooftops and a big red sun with speed lines. Full bleed rectilinear cover, no margins. Keep the letters and faces inside the safe area. Family-safe promo, no harm, blood or injuries. No extra text, no brand logos, no UI, no badges.

## Kapitel und Sammelbilder

Das eingebaute Bildwerkzeug Imagegen erhielt das [eigene Titelbild](../assets/thumbnails/black-white-ted.webp) als Referenz für die vier Figuren. Sechs neue Tafeln enthalten je vier verschiedene Szenen. Die Reihenfolge ist oben links, oben rechts, unten links, unten rechts. Die beiden Kapiteltafeln begleiten acht Introfahrten. Die vier Blatttafeln gehören zu den 16 Fundstücken. [Bildauswahl und Texte](ui/comics.js) und [Druckgestaltung](ui/print.css) trennen Illustration, Beschriftung und Sprechblasen. Die Tafeln sind als lokale WebP-Dateien eingebunden. Die Bildschirmprüfung misst die Farbkanäle nach der Druckmatrix.

### Gemeinsamer Bildauftrag

> Create a 3:2 landscape PRINT SHEET for an original Swiss action graphic novel. Use the supplied illustration only as a reference for the four recurring characters and ink style. The sheet consists of EXACTLY FOUR DIFFERENT SCENES, arranged as strict rectangular equally-sized 2 columns by 2 rows, split exactly at 50% horizontally and 50% vertically. Straight edge-to-edge artwork with NO outside margins and extremely thin straight black separators, no diagonal overlaps across panels. Each of the four panels is a self-contained full-bleed wide 3:2 comic illustration, focal point centered in its own quadrant. NO typography whatsoever, no word balloons, no captions, no title, no UI, no letters or numbers. Rich realistic anatomy, crisp virtuoso brush pen work, gritty black hatching and screen print, high-contrast BLACK & WHITE with only PURE SIGNAL RED accents. Large expressive faces, bold cinematic depth, absurd satirical comedy. Match the supplied artwork's characters: Martin is a strong workman with side-parted short hair, stubble, overalls, gloves; Diana wears a racing jacket with checkered shoulder and hair tied back tightly; Lara has loose shoulder length side-parted hair and tailored dark suit; Ted is a grumpy round grey British shorthair cat. No injuries. Draw exactly these four scenes, ordered upper left, upper right, lower left, lower right:


Der folgende Motivblock ergänzt jeweils den gemeinsamen Auftrag.

### [kapitel-a.webp](art/kapitel-a.webp)

> 1. Zürich underground station, Martin with hammer astonished at a colossal rolling mechanical ticket inspector brandishing a hand stamp, a tram braking dramatically amidst fluttering tickets.
>
> 2. Diana with wrench confronting a terrifying industrial junkyard robot with crane magnet lifting a crushed briefcase in a cavernous factory.
>
> 3. On a Swiss motorway traffic jam, Lara in a daring leap above a roaring self-driving car mech robot, flying chassis panels, mountain scenery.
>
> 4. Ted in his mech confronted by a large rectangular scanner robot shop manager behind a conveyor belt hurling shopping boxes in the ruined mall.

### [kapitel-b.webp](art/kapitel-b.webp)

> 1. Martin enters a surreal amusement park, a colossal mechanical clown springs from the foreground in front of a spinning Ferris wheel.
>
> 2. Lara dodges crossed red spotlights from a prison governor robot with a metal officer cap and twin searchlights in a high-security cell block.
>
> 3. General Ted in his mech, eyes enraged, facing a giant industrial robotic can opener with serrated steel wheels inside a cat food cannery surrounded by flying cat food cans.
>
> 4. Diana, Martin and Lara seen from behind in a spectacular TV studio on a Zürich skyscraper at night facing a giant three-tier CRT monitor CEO robot with television cameras for arms, bright red broadcast waves.

### [blatt-a.webp](art/blatt-a.webp)

> 1. Martin leaning over the counter of an underground auction holding an open cat food tin containing a tiny TV. Ted glares from the counter beside it.
>
> 2. At a Zürich tram stop Diana holds a ridiculously long ribbon of tickets rolling out from a ticket machine, Lara laughs.
>
> 3. Martin inspecting a factory punch clock attached to a gigantic hydraulic press. Diana looks at her wristwatch.
>
> 4. Lara sliding a completely flattened briefcase beneath a door as grumpy Ted sits on it at a scrapyard.

### [blatt-b.webp](art/blatt-b.webp)

> 1. Diana and Martin inside a stationary vintage car. A racing snail with red indicator lights overtakes their car, mountain motorway.
>
> 2. Hungry Ted in a mech and Lara looking back at a cat food delivery van stuck in traffic in the next lane.
>
> 3. Ted sits on the supermarket vegetable weighing scale staring balefully at Diana wearing a racing jacket above the vegetable display.
>
> 4. Lara holding an incredibly long till receipt that completely wraps up an amused Martin in a supermarket checkout.

### [blatt-c.webp](art/blatt-c.webp)

> 1. Martin screaming in a rollercoaster ride and Ted unimpressed in the seat next to him, taking a flash photograph.
>
> 2. A rollercoaster car carries Diana and Lara towards a gap in its track, the front seat has a loose fragment of track bolted on.
>
> 3. Lara and grumpy Ted conspiratorially whispering in a jail cell, fingers and paws near their lips, red searchlight through barred window.
>
> 4. Martin and Diana in a television editing room, a huge old monitor shows a broken chair being reassembled in reverse playback, tape reels spin.

### [blatt-d.webp](art/blatt-d.webp)

> 1. Furious Ted studying an open tin of three peas on a production line, Martin finds a pea under the lid.
>
> 2. Diana and Lara looking at a factory timeclock with hands and legs running away along a conveyor belt in a cannery.
>
> 3. Lara presenting the last item at a corporate board meeting. Ted arrogantly lounges on the managing directors chair at the end of a long boardroom table.
>
> 4. Martin displays a paper contract with a giant red cat paw print on it. General Ted sits proudly on the rest of the contracts, TV studio lights.
