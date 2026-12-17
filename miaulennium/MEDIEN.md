# Bild und Ton

## Cover

Das Katalogbild liegt in [1600 × 900](../assets/thumbnails/miaulennium.webp) und [720 × 405](../assets/thumbnails/720/miaulennium.webp) vor. Das grosse Bild erscheint auch im Hauptmenü. Die integrierte Bildgenerierung von Codex hat es mit den vier lokalen Vorlagen [Ted](../assets/cast/ted.webp), [Martin](../assets/cast/martin.webp), [Diana](../assets/cast/diana.webp) und [Lara](../assets/cast/lara.webp) erzeugt. Das Cover ist eine Illustration. Die Spielfiguren und das HUD verwenden die freigestellten Originale.

Verwendeter Prompt in der Reihenfolge der vier Vorlagen

> Design original wide 16:9 horizontal PC video game box artwork. High-end, cinematic fully painted retro-futurist arena shooter, dramatic 1999 airbrushed sci-fi illustration with photoreal character likenesses. Use exactly the four supplied faces for these four different figures. Preserve their actual faces, expressions and hair. Hero is image 1, the unimpressed grey British shorthair cat as the central ace with his real furry head in massive weathered cobalt power armour, gripping a beautiful detailed chunky plasma rifle and a prominent shiny GOLDEN ribbed cat food tin with an embossed paw seal and pull tab. Flank him with man (ref 2) in red industrial powered armour and women (refs 3 and 4) in distinctive red and ice-blue powered armour, each readable as a separate individual. Dynamic diagonal composition against an enormous detailed retro orbital station, star field, curve of a planet, sparks and crossing bolts of red / blue energy. Very graphic and bold silhouettes and rimlights, saturated rich colours, sharp detailed faces, shafts of dusty light. The lower third IN FRONT of the composition features the monumental, iconic, very large game logotype "MIAULENNIUM" (spell carefully M I A U L E N N I U M) in custom forward-swept chrome bevel capitals with gold lip and dark shadow, then smaller widely tracked gold type "ARENA TOURNAMENT". Both centred and readable at thumbnail scale; NO other text, logos or watermark. Keep the title and heads inside the central 84% so a 16:9 web thumbnail crop is safe, with generous padding above heads and below titles. Full bleed premium key art.

## Modelle und Materialien

Die Geometrien, Materialkarten und Leuchteffekte entstehen in [models.js](models.js), [environments.js](environments.js) und [view.js](view.js). Die zwölf zusätzlichen Porträts und 13 Waffensymbole sind Renderings dieser Modelle. [Exportwerkzeug](../tools/miaulennium-model-art.py) und [Galeriewerkzeug](../tools/miaulennium-screens.py) verwenden das lokal eingebundene Three.js und Chrome. Beide sind ausschliesslich für die Entwicklung nötig.

## Sprachaufnahmen

AI Voice Generator hat die englischen Ansagen mit der Stimmoption «deep» synthetisiert. Die drei Dateien liegen im Spielordner. [sound.js](sound.js) wählt zeitlich abgegrenzte Ausschnitte. Für die letzten Zeitansagen, den Start und das Ergebnis wird die dritte Aufnahme bevorzugt. Im Browser kommen leicht abgesenkte Tonhöhe, Kompression und ein kurzes Echo hinzu.

- [arena.mp3](arena.mp3) · Three! ... Two! ... One! ... Fight! ... First blood! ... Double kill! ... Triple kill! ... Multi kill! ... Headshot! ... Killing spree! ... You take the lead! ... You lost the lead! ... One minute remains! ... Ten seconds left! ... Victory! ... Defeat!
- [teams.mp3](teams.mp3) · Red team has the can! ... Blue team has the can! ... Red can returned! ... Blue can returned! ... Your can has been stolen! ... Defend the can! ... Red team scores! ... Blue team scores! ... Red team takes the lead! ... Blue team takes the lead! ... Overtime! ... Shock combo! ... Five! ... Four! ... Tournament complete!
- [final.mp3](final.mp3) · Victory! ... Defeat! ... One minute remains! ... Ten seconds left! ... Fight!

## Musik und Spielgeräusche

Die Partituren in [sound.js](sound.js) geben das Tempo, Grundtöne, Melodieläufe, Wellenformen und Schlagfolgen vor. Der Sequencer plant die nächsten Sechzehntel auf der Uhr des AudioContext. Rauschen, Tonhöhenverläufe und Hüllkurven erzeugen die Effekte. Entfernung und Richtung relativ zum Blick bestimmen Pegel und Stereoposition. Für die Wiedergabe wird kein Netz- oder Sprachdienst benötigt.

Die lokale Schriftart Barlow Condensed steht unter der [SIL Open Font License](../assets/fonts/barlow-condensed-OFL.txt). Three.js trägt seinen [MIT-Hinweis](../assets/cast/three.min.js) im Dateikopf.
