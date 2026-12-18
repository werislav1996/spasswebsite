# Aurelis IX · Bild und Ton

[Spiel](README.md) · [Figuren und Fotovergleich](characters/README.md) · [Schauplätze](world/README.md) · [Prüfungen](PLAN.md)

## Bildidee

Der Anflug zeigt zuerst die umkämpfte Stadt. Auf der Rampe verengt sich der Blick auf den Trupp und das rote Warnlicht. Im Gefecht soll man die nächste Gefahrenquelle über Teds rechte Schulter sehen. Die grossen Formen bestimmen die Orientierung. Rosette und Spitzbögen führen durch die Kathedrale, der Verlauf der Hochstrasse durch die Avenue, die Seilpaare über die Brücke. Die drei Spulenbänke im Dom leuchten nach und nach auf. Im Finale bildet der rotierende Kern den Hintergrund für Malachors aufgebrochenen Nimbus.

Ted trägt nachtblauen Stahl, abgestossene Messingkanten und einen roten Umhang. Das Pfotenwappen sitzt in einem eigenen Schild. Helle Rückenleuchten zeigen die drei Panzersegmente. Die Aussenkanten der Schulterplatten fangen das kalte Gegenlicht auf. Feuer, Glut und Mündungsblitze heben sich orange davon ab. Unter Rauch und warmem Licht müssen die weissen Warnzeichen und türkisfarbenen Interaktionen sichtbar bleiben.

Als Anregung dienten die beiden Space-Marine-Spiele. Die [Entwicklerdarstellung bei Xbox](https://news.xbox.com/en-us/2024/09/05/warhammer-40000-space-marine-2-making-a-sequel/) und das [Gespräch mit Tim Willits](https://store.epicgames.com/da/news/warhammer-40000-space-marine-2-interview-tim-willits) halfen bei der Frage, wie eine dritte Person vor einem grossen Schlachtfeld lesbar bleibt. Die [Anmerkungen der Entwickler zum Kampfsystem](https://community.focus-entmt.com/focus-entertainment/space-marine-2/blogs/128-patch-5-0-obelisk-update) und die [Besprechung der Angriffsreaktionen](https://automaton-media.com/en/news/warhammer-40000-space-marine-2-allows-for-some-great-soulslike-combat/) waren Anhaltspunkte für Timing und Rückmeldung. Die konkreten Regeln, Posen, Embleme, Figuren, Namen der Schauplätze, Karten und Klänge stammen aus der hiesigen Umsetzung und den eigenen Studiovorlagen.

## Kamera und Bewegung

Die Kamera sitzt im normalen Lauf rund 4,38 m hinter Ted und 1,13 m seitlich. Beim Zielen rückt sie auf 2,88 m heran und 1,45 m zur Seite. Das vertikale Sichtfeld wechselt von 65° auf 45°. Im Nahkampf beträgt der Abstand 4,98 m, beim Hammer 5,22 m. Im Bosskampf sind es 4,73 m bei 58° bis 71° je nach Nähe. V wechselt die Schulter und spiegelt den Anschlag. Auf schmalen Displays öffnet sich das Sichtfeld. Wenn eine Mauer dicht hinter Ted liegt, bleibt die Kamera möglichst seitlich neben der Waffe.

Die [Kamerabewegung](camera-motion.js) überlagert die Blickrichtung. Der Zielstrahl hat eine eigene Ausrichtung. Das Fadenkreuz folgt seiner Projektion und bleibt beim Abschalten der Erschütterung in der Mitte. Einzelschüsse klingen getrennt ab. Dauerfeuer bleibt begrenzt. Die Abschwächung einer Explosion hängt von der Distanz ab.

[render.js](render.js) prüft die Bewegung der Kamera gegen die sichtbaren Deckungsquader und grosse Gegner. Truppmitglieder unmittelbar vor der Kamera werden zeitweise ausgeblendet. [shots.js](combat/shots.js) ermittelt den Zielpunkt entlang des Kamerastrahls und prüft den Weg von Ted zum Ziel erneut. Die Kamera kann so über eine niedrige Mauer schauen, während der Schuss noch deren Kante trifft.

Beschleunigung, Nachlauf der Rüstung, Bewegungen der Schultern, Kettenzähne und Laufbündel verbinden sich mit der Schrittphase. Das Skelett kombiniert [47 Zustände](characters/motion.js), inverse Kinematik und [zwölf Finisher-Verläufe](characters/clips.js). Das Material des Umhangs verformt sich beim Drehen und Bremsen. Sockel- und Kontaktschatten verankern die Figuren im Bild. Auf Hoch und Ultra folgt ein dynamischer Schattenausschnitt dem Trupp. Die Umgebung kombiniert Oberflächennormalen und Materialkarten mit lokal berechneter Lichtstreuung. [Körperphysik und abgelöste Panzerteile](effects/README.md) übernehmen die Pose beim Treffer. Haltepunkte und Gelenke führen die Hände, die Stiefel folgen der Geländehöhe. Stoff- und Fingerkontakte bleiben angenähert.

[Die Regie](direction.js) wechselt im 19,7 Sekunden langen Anflug vom Stadtpanorama zu Blicken zwischen den Soldaten und Teds Befehl. Die Kamera fährt beim Betreten eines Gebiets in die Schulterposition. In den [drei Auftritten](entrance.js) zerdrückt Gromm ein Wrack, Vorax zieht sich auf die Brücke und Malachor schliesst den Nimbus. Die [Filmkulisse](staging.js) berechnet Schrott, Funken und Lichtspuren aus der Filmzeit. Die Kampfkörper verbleiben auf ihrer Startposition. Der Schlussfilm verbindet Teds Feuerbefehl mit den Geschützen und dem Blick des Trupps auf die Flotte.

## Quellen und Laufzeitdateien

| Herkunft | Verwendung |
| --- | --- |
| CATGPT, lokale Nur-Lese-Kopie, `FOTOS.md` und in `catgpt.html` eingebettete Bilder | Frontal-, Profil- und Dreiviertelstudien von Ted. Hinweise zu Kopfform, Fell, Ohrstellung und Augen in der [Modellübersicht](characters/README.md). Die Fotosammlung bleibt ausserhalb der Auslieferung. |
| [Studioporträt](../assets/cast/ted.webp), bestehender Katzenkopf aus NINTENTEDS | Eigenständig angepasste Kopfform, Augen, Ohrmuscheln, Fellzeichnung und Schnurrhaare. Das Porträt dient auch als Browsericon. |
| [Martin](../assets/cast/martin.webp), [Diana](../assets/cast/diana.webp), [Lara](../assets/cast/lara.webp) und Masse aus `martin-und-ted/faces.js` | Freigestellte Gesichter auf individuell geformten Köpfen. Haare, Hinterkopf, Anzüge und Waffen sind räumliche Geometrie. |
| [Three.js](../assets/cast/three.min.js) | Lokale Studiokopie mit eingebetteter MIT-Lizenz. Geometrie, Skelett, PBR-Materialien, Texturatlanten, Instanzen und Shader entstehen im Browser. Blender war lokal nicht verfügbar. Die Laufzeit verwendet keine GLB- oder GLTF-Dateien. |
| [Figurenbau](characters/forge.js) und [Oberflächen](world/surfaces.js) | Geometrien, Nähte, Abrieb, Metall- und Rauheitswerte, Normalen, Rosette, Wappen, Wolken und Pflaster. Wiederverwendete Texturen entstehen aus lokalen Zeichenoperationen. |
| [Katalogbild](../assets/thumbnails/tedolution.webp), [kleine Fassung](../assets/thumbnails/720/tedolution.webp) | KI-generiertes Titelmotiv aus den vier Studioporträts. Auf 1600 × 900 und 720 × 405 Pixel als WebP ausgegeben. Das Cover ist eine Illustration. Für Menü und Rüstkammer wird das echte Spielmodell gerendert. |

## Klangbild

Die [Tondokumentation](AUDIO.md) beschreibt die 13 Musikthemen, zwölf Orchesteraufnahmen, sechs synthetischen Rollen, 136 Funkzeilen und die Herkunft der Sprach- und Instrumentaldaten. Der Mix verbindet Schritte, Hydraulik, Rüstung und das jeweilige Waffengeräusch mit Richtung und Entfernung. Beim Sprechen bewegt der gemessene Tonpegel den Kiefer und die anderen Truppmitglieder wenden sich dem Sprecher zu.

## Bildauftrag für das Cover

Die vier Eingabeporträts waren Ted, Martin, Diana und Lara in dieser Reihenfolge. Der Wortlaut dokumentiert die Entstehung. Eine erneute Generierung kann ein anderes Ergebnis liefern.

> Create bespoke, widescreen 16:9 landscape key art for an original gothic military science fiction game. Use these four reference portraits for facial identity. The absolute hero in centre, upper body from low angle, face clearly lit and large, is General Ted: the exact living serious blue-grey shorthair cat from reference one with intense golden eyes, small charcoal nose, real whiskers and natural round cheeks, bare cat head on a huge humanoid suit of engraved midnight-steel blue powered armour with weathered brass borders, sculpted geometric gold paw on a shield, a tattered crimson cape. Behind him stand three smaller equally serious human soldiers in heavy armour, man Martin from second ref with a rotary cannon and orange insignia, dark pulled-back hair Diana from third ref with energy axes and red accents, brunette Lara from fourth ref with a magnetic rifle and ivory accents. Preserve individuals. Enormous burning cathedral of alien architecture, three warring armies in distant silhouette, battlecruisers over the spires against smoky orange backlight and ashes. Beautiful dramatic realistic painterly detail, monumental, sober, high contrast soft photographic lighting, cold blue shadow, rich deep blacks. Brilliant professionally typeset very large legible metallic ivory-gold serif wordmark "TEDOLUTION" across lower third, below that "THE LAST CRUSADE" in smaller gold spaced capitals. Center these two exact words/lines, fully within safe margins. No other text, no studio logo, border, helmet on the cat, comedy, cartoon, skull emblems or existing franchise insignia.
