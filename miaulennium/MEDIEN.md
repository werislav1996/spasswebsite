# Bild und Ton

## Hauptmenü und Cover

Das Hauptmenü verwendet [Ted im Stadion](stadion.webp) in 1600 × 900 Pixeln. Der Raketenwerfer zeigt sechs Mündungen um eine Nabe mit Pfotenabzeichen. Die Buchstaben des zweizeiligen Titels werden in [main.js](main.js) als eigene SVG-Pfade mit Chrom- und Goldverläufen gezeichnet. Der Formationsflug ist unter **Arenen → Orbital Dominion** verfügbar.

Im Katalog erscheinen Ted, Martin, Diana und Lara mit der goldenen Dose in [1600 × 900](../assets/thumbnails/miaulennium.webp) und [720 × 405](../assets/thumbnails/720/miaulennium.webp). Das Titelbild und beide Covergrössen wurden unverändert aus der freigegebenen Stilvorschau (lokal unter `planung/unreal-tedament/vorschau/README.md`) übernommen. Die Bildaufträge (lokal unter `planung/unreal-tedament/vorschau/Bildauftraege.md`) dokumentieren die integrierte Bildgenerierung mit dem früheren Cover, Teds Porträt und den Spielwaffen als Vorlagen. Die vier freigestellten Originale [Ted](../assets/cast/ted.webp), [Martin](../assets/cast/martin.webp), [Diana](../assets/cast/diana.webp) und [Lara](../assets/cast/lara.webp) bleiben in den Spielfiguren und im HUD erhalten.

[Synthese im Browser](sound.js) erzeugt kurze metallische Töne für Auswahl, Bestätigung und Rückkehr. Ihre Lautstärke folgt dem Regler **Effekte**. Im Pausenmenü bleibt der Audiokontext angehalten.

### Frühere Cover

Die folgenden Aufträge beziehen sich auf das ursprüngliche Bild und auf den späteren Namenswechsel.

<details>
<summary>Bildaufträge für Vorlage und neuen Titel</summary>

Ursprünglicher Prompt in der Reihenfolge der vier Vorlagen

> Design original wide 16:9 horizontal PC video game box artwork. High-end, cinematic fully painted retro-futurist arena shooter, dramatic 1999 airbrushed sci-fi illustration with photoreal character likenesses. Use exactly the four supplied faces for these four different figures. Preserve their actual faces, expressions and hair. Hero is image 1, the unimpressed grey British shorthair cat as the central ace with his real furry head in massive weathered cobalt power armour, gripping a beautiful detailed chunky plasma rifle and a prominent shiny GOLDEN ribbed cat food tin with an embossed paw seal and pull tab. Flank him with man (ref 2) in red industrial powered armour and women (refs 3 and 4) in distinctive red and ice-blue powered armour, each readable as a separate individual. Dynamic diagonal composition against an enormous detailed retro orbital station, star field, curve of a planet, sparks and crossing bolts of red / blue energy. Very graphic and bold silhouettes and rimlights, saturated rich colours, sharp detailed faces, shafts of dusty light. The lower third IN FRONT of the composition features the monumental, iconic, very large game logotype "MIAULENNIUM" (spell carefully M I A U L E N N I U M) in custom forward-swept chrome bevel capitals with gold lip and dark shadow, then smaller widely tracked gold type "ARENA TOURNAMENT". Both centred and readable at thumbnail scale; NO other text, logos or watermark. Keep the title and heads inside the central 84% so a 16:9 web thumbnail crop is safe, with generous padding above heads and below titles. Full bleed premium key art.

Prompt zur Umbenennung mit dem bisherigen grossen Cover als Vorlage

> Edit only the text area in the bottom quarter of the supplied existing illustrated cover. Preserve the original 16:9 wide composition, framing, all four faces, character likenesses and expressions, cat, golden tin, weapons, armour, colours, and entire setting unchanged. Replace the existing MIAULENNIUM title and the little ARENA TOURNAMENT subtitle with ONE large highly readable line of original slanted silver chrome and gold-trim lettering in the same bespoke bevel style as this supplied artwork. It must read exactly “UNREAL TEDAMENT” (U N R E A L, space, T E D A M E N T). This deliberate spelling is a cat pun on Ted. Do NOT correct it, do not add extra letters. Use all caps in one line, strong visible space between the two words. Center the complete title horizontally, with good breathing space at both sides, and center it vertically in the smoky bottom strip. The entire title fits on screen, use 90% of width. Drop the previous subtitle completely, no other text, no borrowed franchise logos or special U emblem. Keep this a clean local lettering edit. Original artwork above the type should look identical to the supplied reference.

</details>

## Modelle und Materialien

Die Geometrien, Materialkarten und Leuchteffekte entstehen in [models.js](models.js), [armory.js](armory.js), [environments.js](environments.js) und [view.js](view.js). Die zwölf zusätzlichen Porträts und 13 Waffensymbole sind Renderings dieser Modelle. [Exportwerkzeug](../tools/miaulennium-model-art.py) und [Galeriewerkzeug](../tools/miaulennium-screens.py) verwenden das lokal eingebundene Three.js und Chrome. Beide sind ausschliesslich für die Entwicklung nötig.

Die [Ego-Hände](gauntlets.js) verwenden lokal modellierte Handschuhe mit animierten Fingergliedern. [Wegmarkierungen](passages.js) und [Instrumente](decor.js) entstehen aus Geometrie und Canvas-Texturen. Der Bruchzustand gehört zur jeweiligen Partie. Die zusätzlichen Armteile werden im Spiel gezeichnet und bleiben ausserhalb der Waffensymbole.

Die Arenen verwenden wiederverwendete Geometrien, berechnete Bodenschatten und animierte Details. Beispiele sind die Seilbahn von Polar Front, die gegenläufigen Lüfter von Reactor Nine und die Flugrouten an Orbital Dominion. Das Wasser von Sunken Temple spiegelt eine berechnete Silhouette der Säulenhalle, Himmel und Sonne. Kämpfer sind darin nicht zu sehen.

Der Raketenwerfer zeigt Trommel und Verschlüsse, die Splitterkanone bewegliche Backen. Die Schienen des Schockgewehrs und der Induktionsring der Fusion Link bilden zwei eigenständige Konturen. Die Modelle und ihr Abrieb entstehen lokal. Die [Richtungsbögen](damage.js) sind SVG-Formen. Die kurzen Signale bei Verlust von Rüstung und Leben entstehen direkt in [sound.js](sound.js).

## Sprachaufnahmen

Alle Ansagen in dieser Version verwenden dieselbe englische Stimme `am_onyx` aus [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M). Für die Produktion liefen [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), NumPy und FFmpeg lokal. Das [Produktionsskript](../tools/miaulennium-voice.py) enthält sämtliche Texte und Zeitgrenzen. Die vier MP3-Dateien ersetzen die früheren Aufnahmen aus zwei verschiedenen Sprachquellen. Das Spiel lädt weder ein Sprachmodell noch einen externen Sprachdienst.

| Datei | Inhalt |
| --- | --- |
| [arena.mp3](arena.mp3) | Countdown, erster Abschuss, Mehrfachtreffer, Serien, Führung und Restzeit |
| [teams.mp3](teams.mp3) | Dosen, Teamwertungen, Führungswechsel, Verlängerung, Schockkombo und Turnierabschluss |
| [final.mp3](final.mp3) | Sieg und Niederlage sowie die bevorzugten Aufnahmen für Start und letzte Zeitansagen |
| [league.mp3](league.mp3) | Höhere Serien, Rivalensieg, finales Duell, letztes Leben und Meistertitel |

Zum erneuten Rendern dient `python tools/miaulennium-voice.py MODELLORDNER --output ZIELORDNER`. Die Quelldateien `kokoro-v1.0.onnx` und `voices-v1.0.bin` stammen aus der [Modellfreigabe](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0). Bei Änderungen an den Abschnittslängen müssen die zugehörigen Grenzen in [sound.js](sound.js) mitgeändert werden. Die Produktion trennt die Sätze, senkt die Tonhöhe leicht und begrenzt Pegelspitzen. Im Spiel erhalten alle Ansagen denselben Pegel und dasselbe kurze Echo.

## Musik und Spielgeräusche

Alle 13 Waffen haben eigene kurze Schussimpulse. Sechs prozedurale Schrittklänge stehen im Speicher des Audiokontexts bereit. Die Laufstrecke bestimmt die Folge, die vertikale Geschwindigkeit die Wucht der Landung. Das Spiel dämpft verdeckte Schritte und lässt entfernte Schritte jenseits von 23 Metern aus. Im Modus mit hohen Details nutzt es für nahe, unverdeckte Schritte bis 15 Meter einen HRTF-Panner, sonst Stereoverteilung.

Die Partituren in [sound.js](sound.js) geben das Tempo, Grundtöne, Melodieläufe, Wellenformen und Schlagfolgen vor. Der Sequencer plant die nächsten Sechzehntel auf der Uhr des AudioContext. Rauschen, Tonhöhenverläufe und Hüllkurven erzeugen die Effekte. Entfernung und Richtung relativ zum Blick bestimmen Pegel und Stereoposition. Je nach Arena unterscheiden sich die frühen Reflexionen und die Geräuschkulisse. In der Kathedrale klingt eine Glocke, in der Giesserei die Presse. Einschläge haben eigene Klangfarben für Metall, Stein, Eis, Glas, Wasser, Rüstung und Energiefelder. Das Finale ergänzt im letzten Leben eine schnellere Begleitfigur. Zur Siegerehrung spielt eine kurze Tonfolge. Für die Wiedergabe wird kein Netz- oder Sprachdienst benötigt.

Die lokale Schriftart Barlow Condensed steht unter der [SIL Open Font License](../assets/fonts/barlow-condensed-OFL.txt). Three.js trägt seinen [MIT-Hinweis](../assets/cast/three.min.js) im Dateikopf.

## Orbital Dominion

Das [Blender-Skript](../tools/miaulennium-shuttle.py) erzeugt mit Blender 4.3.2 den [Kestrel](dominion/kestrel.glb) aus Rumpfquerschnitten und separat modellierten Triebwerken, Leitflächen, Cockpit und Fahrwerk. Neu erzeugen mit `blender -b --factory-startup -P tools/miaulennium-shuttle.py`. Das Modul [dominion.js](dominion.js) liest die neun unkomprimierten Bestandteile, berechnet die Texturkoordinaten pro Fläche und animiert den Formationsflug, den Verkehr und die Satelliten. Die Hangars nutzen dasselbe Modell. Die Karte hat feste Kollisionskörper für angedockte Schiffe und den Reaktor. Die Zierstreben und Leitungen haben keine separaten Trefferflächen.

Die Grundbeleuchtung und die Abschattung werden beim Laden an den Ecken der unterteilten Bauteile berechnet. Die hoch aufgelöste Darstellung kombiniert diese Werte mit Glanz und einer aus dem Farbbild abgeleiteten Oberflächenstruktur. Eine animierte Materialfunktion erzeugt den Plasmastrom. Die vier Waffen in [armory.js](armory.js) bestehen aus direkt in Three.js konstruierten Teilen, getrennt nach beweglichen Gruppen. Die beiden lokalen Detailgrade werden für Hand, Vorschau und Fundstücke gewählt. Die Körperanimation beim Ausscheiden kombiniert Aufprall, Nachschwingen und Gelenkbewegungen.

Die integrierte Bildgenerierung von Codex hat die folgenden drei Texturen erzeugt. Sie liegen als WebP im Spiel.

### [Himmel](dominion/horizon.webp)

> Original panoramic astronomical environment texture for a luxury sci-fi arena game. Full bleed 2:1 wide space sky matte painting. A huge planet seen from orbit to the left of centre (42% horizontally, planet centre 70% from top, diameter 78% of image height), indigo ocean and amber rivers of city lights on night side, powerful luminous white-turquoise crescent on top-right edge, a sweeping arc of very slender muted dusty gold and pearl planetary rings crossing diagonally, a tiny charcoal moon to its upper right, copper star sunrise glint behind. The brightest area is the rim sunrise. Vast near-black navy cosmos across the rest of the image, dust and rich but dark nebula wisps, distant stars sharp and incredibly fine. Keep rich deep blacks and spectacular sculptural shadow. Heroic classic space opera science fiction cinematography. Starfield fades to almost black on both left and right edges. High fidelity evocative photography, wide and sharp. Only celestial bodies and space, without ground, buildings, ships, text, watermarks, interface or framing.

### [Wandmodul](dominion/armour.webp)

> Generate one large SQUARE full-bleed environment texture for an original gritty futuristic space dock video game. A fully flat orthographic photograph of an industrial armoured steel wall module, perfectly straight front-on, NO scene, NO perspective. Designed as a repeatable tile. Rich extremely detailed sci-fi engineered aerospace gunmetal plate: alternating slate, muted titanium-blue and pale weathered silver-grey steel, dark deep panel lines and inset octagonal vents, inset graphite cabling and compression ribs in a narrow channel, sockets, bolts, fine white paint hash marks, a few restrained burnt ochre safety paint accents and visible scratches and edge wear. Central area a large meaty metal inset bevel face with diagonal cropped corners, fine seams, little scratches, greasy roughness. Large scale industrial bay plating rather than lots of tiny busy details. Sharp physical materials, realistic retro space industrial aesthetics. Flat ambient lighting, soft crevice occlusion, avoid any directional shadows or vignette. All outermost edges a thin straight dark seam. No wording, writing, diagrams, numbers, lights, or logos.

### [Bodenplatten](dominion/plate.webp)

> Create a square, seamlessly tiling game environment texture. Full-bleed top-down perfectly orthographic industrial science fiction aircraft hangar floor. A grid of FOUR evenly sized large square dark weathered grey titanium floor plates, each is substantial and has its own finely detailed recessed seams, subtle varied panel shapes, scratched brushed and scuffed non-slip surface, tight rectangular service-access latches, black bolt cutouts, dark narrow perforated drainage grilles on two edges, and bright silver edge wear. Used, tactile, very detailed and convincingly photographic like a high-end industrial space warship. Mostly solid dark steel mid-grey with subtle cool tone and tiny neutral markings, enough clean space for gameplay. Thin straight seam at tile edges. Flat balanced diffuse lighting with subtle contact occlusion in recesses. Only the flat surface, no perspective, no objects, no typography or letters, no drop shadows, no scenery, no sunshine, no isolated plate, no border, no coloured stripes.

Die [Offline-Erzeugung](../tools/miaulennium-offline.cjs) bettet Modell und Texturen für den Dateistart ein. Nach Änderungen an den drei Waffen aktualisiert `python tools/miaulennium-model-art.py --arsenal` ihre Symbole.
