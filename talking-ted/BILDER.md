# Bildnachweis für TALKING TED

## Teds Fotos

Für die Bildauswahl wurden die 13 unveränderten Motive aus `window.TED_PHOTOS` in [Ted rettet Weihnachten](../ted-weihnachten.html) gesichtet und mit dem Verzeichnis der 33 eingebundenen CATGPT-Fotos verglichen. Das Katalogspiel CATGPT liegt im separaten Nachbarprojekt. Keine zusätzliche private Aufnahme aus diesem Projekt wurde in das Spiel kopiert. Weitere Vergleichsquellen waren das [Studioporträt](../assets/cast/ted.webp), die Figuren von Tedagotchi, ZOOMIES und MARTIN & TED. Die Bildkennungen beziehen sich auf den lokalen Weihnachtscode. Die Dateinamen dienen dem Abgleich mit dem Fotoverzeichnis von CATGPT.

| Motiv | Verwendung |
| --- | --- |
| `assets/cast/ted.webp` | Kopfform, Augenstellung, Fang und Gesichtsproportionen für Kopf und Cover |
| `judge` · 1000601380.jpg | Blick, Ohrstellung und Fellfarbe für Kopf, Körper und Cover |
| `director` · 1000601309.jpg | Sitzhaltung und kräftige Schultern, Bild an der Wand |
| `tilt` · 1000601315.jpg | Pfoten, Gesicht bei Kopfneigung und Körperproportionen, Bild an der Wand |
| `boss` · 1000601352.jpg | Originalfoto am Kratzbaum, gerahmt und als antippbare Erinnerung |

Die gerahmten Bilder [boss](art/boss.webp), [tilt](art/tilt.webp) und [director](art/director.webp) sind bytegleiche WebP-Kopien der eingebetteten **Originalfassungen**. Die vergrösserte Kratzbaumaufnahme zeigt den Kater auf dem Baum. Die Verletzungsgeschichte stammt aus der Projektbeschreibung.

## Neue Motive und Verarbeitung

Das eingebaute Imagegen-Werkzeug erzeugte die folgenden eigenständigen Illustrationen. Kopf, Körperteile und Cover sind Interpretationen des Katers. Die Bilddateien im [Spielordner](art/) sind lokal kodierte WebP-Fassungen, das Favicon ist eine kleine PNG-Fassung des Kopfes. Die beiden Cover haben 1600 × 900 und 720 × 405 Pixel. Die getrennten Posen und Gliedmassen werden in [cat.js](cat.js) zusammengesetzt. Das 2,5D-Modell arbeitet mit Gelenken, beweglichen Bildteilen, Kontaktschatten und ergänzenden Canvas-Zeichnungen. Es hat keine frei drehbare 3D-Geometrie.

Die folgenden Eingaben sind zur Nachvollziehbarkeit im Original wiedergegeben. Bei Hochformat und Anschlussräumen diente die Wohnzimmerillustration als Referenz. Für die Figur wurden die jeweils passenden Fotos von Ted mitgegeben.

### room.webp

```text
Use case: stylized-concept. Make beautiful game background artwork, a rich premium 3D animated film environment, wide 16:9 landscape 2048 x 1152. Completely empty of animals, people, or characters. A perfectly central large empty cosy deep peacock-teal velvet wingback armchair, symmetrically seen EXACTLY from straight ahead at cushion-child eye level, slight view onto the seat. The entire chair including its wooden feet is visible, taking up 37 percent of the total image width and about 72 percent height. Chair centered on the frame, top of chair at 11% image height, seat cushion surface at 65% height and feet at 84%. Soft dented cushion, plush deep teal velvety upholstery with fine material detail, rolled arms, brass nailhead trim, piping, button tufted back, carved honey walnut legs. Broad unobstructed empty seat. Cream knitted throw draped over RIGHT arm only. Centered on a faded Persian rust carpet with visible foreground. This is a very charming sunny lived-in warm midcentury Swiss apartment. Immediately to LEFT of armchair a small round walnut side table with a perfectly CLEAR FREE top to place a phone on later. Further left, a honey yellow sofa with cushions just entering the frame and a glowing floor lamp. A few small framed cat portraits high on warm apricot wallpaper to left. To RIGHT a tall French window with open sheer curtains, a green plant, looking onto a pretty balcony and distant sunlit blue mountains. Far right a sisal cat scratching post. Brilliant sunny afternoon light from upper right, warm rim and golden highlights on right edge of velvet, contact shadows, cinematic shading, subtle volumetric sun rays and bounced fill. Joyful, inviting and cosy with character, premium handcrafted stylized realism. Focus on chair not clutter. Absolutely NO phone, no cat sitting in chair, no food, no toys, no people, no text, no HUD, no graphics or borders. Main focus is this centered teal armchair as described.
```

### mobile.webp

```text
Use case: precise-object-edit. Recompose this SAME richly shaded 3D animated Swiss apartment background for a vertical smartphone wallpaper, aspect ratio 9:16 portrait, camera sees more wallpaper and ceiling above the chair, more Persian rug below. Exactly this elegant deep teal velvet wingback chair seen STRAIGHT FROM THE FRONT in the exact centre of the scene, occupying about 87% of the whole picture width. Leave its empty seat fully clear. The top of the chair back must be at about 23% image height. The seat cushion surface at 59%. Chair legs at 76%. A small low round walnut side table at the far LEFT in the foreground, in front of left chair arm: top of this table visible at about 66% image height with space to place a phone on later. Cream knit throw over right arm. Same warm orange wallpaper, cats' framed portraits above chair on left, lit lamp on left and Swiss Alps and flowers through sunny balcony window on right, lace curtain. Top middle calm, uncluttered wallpaper. Warm, cosy, joyful cinematic sunny afternoon, detailed fabrics, three dimensional depth, beautiful matching lighting and style. Rich textured rug visible in the foreground. NO phone yet, no toys, NO cats or people in the room, no UI or text. Tall portrait please.
```

### night.webp

```text
Use case: stylized-concept. A beautiful immersive wide 16:9 background painting for a premium 3D animated movie game, 2048x1152 pixels. View across the top of a wide double BED from the foot end of the bed at night, looking slightly down, silky rumpled soft periwinkle duvet takes up whole lower 60 percent of picture forming softly rolling hills. Near the headboard at the top of the bed, a sleeping couple, ONLY two tiny patches of tousled dark hair peeking out from under the covers, heads turned away from viewer asleep deep under the duvet on two cream pillows. Their faces hidden. Warm bedside lamp on left, brass alarm clock and book on nightstand. A wooden door to left, and at right a French window onto a balcony and twinkling blue Swiss village with crescent moon, voile curtains, dim beams of blue moonlight. Soft muted teal-indigo bedroom contrasting with a golden pool of light from the lamp. Beautiful cinematic lighting, detailed fabrics and folds, cosy stylized realism, whimsical without being childish. No animals, no cat, no people visible except tiny tufts of hair tucked beneath duvet, no writing or text. The foreground is an unobstructed expanse of bedding for a game character to walk over. No HUD, no borders.
```

### balcony.webp

```text
Use case: stylized-concept. Second environment for the same film. 16:9 wide. The camera has now moved to the open balcony doors of this warm Swiss home, looking straight out at the balcony close to floor level. A beautiful alpine village and its church tower in the middle distance in front of blue Swiss alpine peaks. Delicate black wrought-iron balcony railing across the image, planters filled with bright geraniums, sunny blue sky. The whole lower half of the frame is the sunlit wooden floor of the balcony with warm golden pools of light and plant shadows on it, a coarsely woven ochre round mat in the middle for a cat to sit on. Open French doors frames on the sides of the image, a little white lace curtain fluttering on the right. A completely unoccupied, calm place. Warm and charming and inviting. Match exactly the cinematic warm high quality animated 3D art style and gorgeous material detail. No cat, no animal, no people, no text, no furniture in the middle.
```

### sofa.webp

```text
Use case: precise-object-edit. An extra room background for this same cinematic game. Same living room as this reference but change camera angle to now look directly straight at the mustard yellow couch on the LEFT from the front. Subject is the empty beautiful plush mustard yellow ochre velvet sofa with 2 empty seats in the middle of the picture. Entire sofa visible. Pillows on the left and right arms only. Surface of the seats at 54% of image height. Teal armchair barely visible at far right edge. Wallpaper, warm floor lamp glow, sunlight from the right on the cushions, warm oak, houseplants, framed alpine landscape artwork on wall. Red Persian rug on floor across lower quarter of the picture, unobstructed empty space on rug in front of sofa. Exactly match the whimsical cosy rich detailed realistic 3D render of the reference image and its natural sunlight. Wide 16:9. No cats or other characters, no writing and no watermark.
```

### head.webp und favicon.png

```text
Use case: identity-preserve. Transparent high-resolution game character asset for a premium animated film. Only ONE isolated, complete head of the actual adult blue-grey British Shorthair cat Ted from these photographs, looking straight at the viewer. Carefully preserve his exact identity: distinctive furrowed slightly oblique upper eyelids, olive-honey eyes with oval black pupils, very specific broad cheeks and small muzzle, short dark triangular nose, little compact ears wide apart. Keep the real outline and countenance of this cat, including his stately critical judge's gaze. No collar, no neck or body at all, a complete round head with chin fully visible, beautifully groomed super-detailed plush bluish grey short fur, faint stripe markings, individual whiskers, small catchlights. High-end cinematic 3D animation with realistic fur rendering and the restraint and proportions of a real cat. Calm, naturally unimpressed, dryly charming expression, eyes open, mouth CLOSED, perfectly straight-on symmetrical head, no head tilt. Soft warm sunlight rim on viewer's right ear, subtle warm edge light, neutral soft studio light from front. No decoration, no humanization, no outlines. Preserve silvery blue grey colour, not brown or white. The whole face and ears must fit inside a square with clear padding. Isolated on genuine transparent alpha with no ground shadow.
```

### seated.webp

```text
Use case: identity-preserve. Transparent animation sprite to create the sitting body of the real British Shorthair cat in these photos. A single perfectly centered front view of his entire plump sitting cat BODY just from the neck down (stop at the fluffy neck ruff, absolutely no head or face in the image). His back legs are naturally tucked up to his body on either side, haunches rounded and substantial, very small grey hind toes just visible by the belly. A smooth furry velvety grey chest and plush lighter grey belly, thick rounded shoulders. Leave FRONT LEGS OUT for separate animation. No front paws, no tail because those are separate parts of my animation rig. Accurate natural anatomy, EXACTLY symmetrical front view. Capture the soft furry silvery slate-grey short thick plush grey fur of the reference animal. A comfortably seated stocky adult tomcat. Wide contact area with seat. Delicately warm highlights along his right side from afternoon window, soft front fill, realistic furry 3D animated movie quality. Only one single torso sprite from neck to bottom, no head, NO tail, NO other assets, no cast shadow. Transparent alpha, square canvas.
```

### lying.webp

```text
Use case: identity-preserve. Transparent animation production sprite for the resting body of the real British Shorthair cat in these photos. Landscape horizontal composition. ONE complete lounging sleeping cat body from the neck down. A real grey cat curled up into a soft oval loaf with his head fully tucked down BEHIND his front legs on the LEFT so we only see his furry shoulders, haunches and rounded back. His face and head will be added later by the animator, they are completely HIDDEN. A short rounded plump loaf with curving back on the right and plump soft grey chest on left, hind paws tucked by belly, no visible tail as that will be added separately. Show plush front paws close together towards LEFT of frame resting in front of the hidden chin. Anatomically natural sleeping posture. A very softly curled up resting stocky adult tomcat with thick plush short silvery bluish slate-grey fur, no white. Soft warm window light on top right, neutral fill, soft shaded belly. Realistic furry 3D animated movie quality, capture individual hairs. Only THE SINGLE isolated cat body. No flat ground, NO shadows outside body, no furniture, no text, no outline. Transparent alpha.
```

### body.webp

```text
Use case: stylized-concept. A PRODUCTION SPRITE SHEET of separate CAT ANIMATION PUPPET PARTS for rigging, isolated on transparent background. Square canvas, FOUR LARGE distinct unconnected pieces in a precise 2x2 grid, completely separated by wide clear gaps. ONE item in each quadrant, absolutely NO HEAD and NO FACE anywhere. All pieces covered in the SAME dense, thick plush short blue-grey British Shorthair fur of the actual cat in the reference photos, in high-end cinematic 3D animated film quality with realistic hair rendering. Soft even neutral studio illumination, some warm daylight grazing right edge. TOP LEFT: only a big rounded pear-shaped sitting cat's TORSO from neck down with round soft plump belly. View straight from front, with rounded shoulders, pale grey chest, seamless fur, NO arms, no head, NO paws, no ears, absolutely just a compact round fluffy torso. TOP RIGHT: only one whole straight thick front leg of this cat, vertically upright, from rounded shoulder down to softly rounded big paw resting on floor, paw toes pointing towards viewer. BOTTOM LEFT: only one fat plush rounded bent back thigh, with hind paw pointing outward to the left, a seated cat's haunch. BOTTOM RIGHT: only one long thick plush dark blue-gray cat tail stretched vertically straight with softly rounded tip, a few natural subtle darker rings near end. Transparent background, NO frames, no labels, no ground or cast shadows, no other objects or body parts. Each part is completely visible with transparent air between them for rigging. Make all four parts as large as possible within their own quadrant.
```

### pillow.webp

```text
Use case: stylized-concept. A single beautiful plump overstuffed rectangular ochre cushion on transparent alpha, wide landscape composition, isolated game prop front view, for a cosy Alpine living room. Front side facing the viewer and both upper corners visible, middle a little squashed. A subtly embroidered pattern of tiny warm ivory golden alpine flowers woven into the ochre mustard gold velvet, neatly stitched thinner lighter golden piping round edge, small folds at corners. Sunlight grazing right side, detailed beautifully textural tactile cinematic 3D animated movie render, soft illumination. No other objects, no characters, no text, no surrounding scene. No ground or cast shadow. Entire cushion visible including all four corners.
```

### props.webp

```text
Use case: stylized-concept. A professional transparent game ASSET SHEET. Wide landscape, exactly 3 columns by 2 rows, 6 disconnected objects, on transparent alpha. Lots of clear space between objects, each isolated, all fully visible, no text, no grid lines or numbers. Premium 3D animated feature film props, lush detailed PBR materials, highlights from upper right and subtly warm studio fill. Straight frontal view seen from slightly above each object, as on a low table. TOP LEFT CELL: base ONLY of a beautiful shiny cherry RED vintage rotary dial landline telephone, with brass and ivory rotary dial with finger holes, EMPTY hook cradle, receiver has been removed, NO receiver, NO wires. TOP MIDDLE CELL: ONLY the matching glossy red bakelite curved old fashioned telephone handset lying horizontally, both bell-shaped earpieces pointing down, no wires attached, no base. TOP RIGHT CELL: a single shiny orange and golden yellow wet cat food foil pouch with a little blue fish graphic printed on the front, no lettering. BOTTOM LEFT CELL: an EMPTY low round cream ceramic cat food bowl with a pattern of little painted red hearts on outer wall, interior visible. BOTTOM MIDDLE CELL: a single orange garden carrot with short green leaves, angled diagonal. BOTTOM RIGHT CELL: a small living sparrow seen in side profile facing LEFT, alert, standing on its own feet with closed wings. Clean separated silhouettes complete, not touching, six single objects, NO ground shadows, solid clean transparent background, no type, no cartoon outlines.
```

### assets/thumbnails/talking-ted.webp und assets/thumbnails/720/talking-ted.webp

```text
Use case: identity-preserve. Create the finished landscape 16:9 widescreen game box art / key art, very legible as a small thumbnail. A close up of Ted, the exact same real solid blue-grey adult British Shorthair cat shown in the first four reference images, reclining like the gentleman in image 3 in the deep peacock teal chair of image 5, holding a shiny vintage cherry RED telephone receiver against his ear using a furry grey CAT PAW, curly red phone cord winding downward. Preserve the actual cat's face especially his tilted eyelids, his amber olive eye colour, compact triangular ears, wide grey cheeks, plush fur, his beautiful grumpy intelligent expression looking the viewer straight in the eye, never a human hand. No clothes. His head and shoulders and receiver dominate the right 55% of the composition, both ears visible. Warm sunlight on his right, rich cosy apartment, a little bokeh in the soft background. On the left half of the image the ONLY text is the very large legible game logo stacked in two lines "TALKING" above "TED", in luscious bold vintage 1960s cheerful rounded dimensional hand-lettered display type, warm vanilla ivory with a rich cherry-red extrusion and dark teal drop shadow. TED in very large blocky type, as wide as TALKING. Keep ample margin around lettering inside 16:9 crop. Design expertly art directed for a funny and sophisticated animated game cover. Gorgeous cinematic 3D animation with realistic cat fur and texture. No other writing, no badges, no other characters, no watermark.
```
