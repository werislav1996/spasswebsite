# Figuren im Nassfutter-Universum

Die Originale in [assets/cast/](assets/cast/) sind der erste visuelle Massstab. Die Merkmale unten stammen aus diesen Bildern, die Rollen aus den verlinkten Spielen. Die Abschnitte zu Persönlichkeit und Animation sind Gestaltungsregeln. Sie beschreiben fiktive Spielfiguren. Beziehungen, Berufe und Konflikte gelten im jeweiligen Szenario. Eine Rolle in einem Spiel bestimmt keine private Biografie und keine zwingende Geschichte für alle anderen Spiele.

## Die vier Porträts

In [Ted’s Pro Skater](teds-pro-skater.html) gleichen die vier dieselbe Schieflage auf der Rail unterschiedlich aus. Ted balanciert mit dem Schwanz, Martin federt stärker in den Knien ab, Diana führt die Gegenbewegung mit der Schulter und Lara breitet die Arme schon bei der Einfahrt aus. Die [Kontaktprüfungen](tests/teds-pro-skater.test.cjs) decken beide Fahrtrichtungen, den gewechselten Stand und die drei Grindstile ab.

In [LARA – Die verlorene Dose](lara-die-verlorene-dose/README.md) formen [Gesichtsnetze](lara-die-verlorene-dose/portrait.js) Laras Wellen und Nasenring, Martins Bart, Dianas gebundenes Haar und Teds Schnauze. Die Porträts dienen als Gestaltungsvorlage. Das Spiel berechnet Blick, Blinzeln, Ohren und Körperhaltung in der Szene. Die lokale Modellstudie zeigt Vorderansicht, Dreiviertelansicht, Profil und Rücken.

In [BLACK, WHITE & TED](black-white-ted/characters/README.md) trägt Martin Arbeitshandschuhe und Vorschlaghammer. Diana führt zwei Werkzeuge, Lara nutzt ihre mechanische Ausrüstung für Luftangriffe. General Ted sitzt mit beweglichen Ohren und Pfoten im offenen Cockpit. Die [Skelette](black-white-ted/characters/models.js) sind eigenständige Tuscheinterpretationen der Porträts. Jede Figur hat einen eigenen Griffabschluss und kann ihre Spezialaktion mit schnellen, schweren oder fliegenden Angriffen variieren. Die drei [Folgen je Figur](black-white-ted/characters/routes.js) setzen auf Schulter und Hammer, zwei Werkzeuge, Beinarbeit oder Mechkolben. Das HUD zeigt das bewegte Modell. Bei Stürzen folgen die Glieder der Wachen einer Gelenksimulation. [Ausrüstung und acht Bossabgänge](black-white-ted/characters/curtain.js) verwenden die Pose beim Ablösen als Ausgangspunkt.

In [THE LAST CAN](the-last-can/README.md) hält Martin die Front mit der Schulterramme. Diana feuert in raschen Salven, Lara markiert Ziele und General Ted befehligt eine Drohnenstaffel. [Gelenke, Ausrüstung und Mimik](the-last-can/art/actors.js) verwenden die Ausdrucksbögen aus Nassfutter Duels. Im [Funk](the-last-can/voice.js) reagieren die vier auf dieselben Ereignisse mit eigenen Kommentaren.

In [Nassfutter Duels](nassfutter-duels/README.md) stehen Martin, Diana, Lara und General Ted für beide Plätze zur Wahl. [Vier Gesichtsblätter und bewegliche Körper](nassfutter-duels/characters/actors.js) zeigen unter anderem Martins Faustjubel, Dianas Augenrollen, Laras skeptischen Blick und Teds Fauchen mit angelegten Ohren. Mint und Koralle kennzeichnen die Plätze. Die [Bewegungen](nassfutter-duels/characters/motion.js) unterscheiden Martins Doppelsprung, Dianas stampfenden Fuss, Laras Verbeugung und Teds Schwanzschlag. Die [224 Kommentare](nassfutter-duels/characters/comments.js) sind mit vier lokalen [synthetischen Stimmen](nassfutter-duels/TON.md) vertont. [Posen und Ausrüstung prüfen](nassfutter-duels/characters/index.html).

In [Nassfutter Sports](nassfutter-sports/README.md) tragen Martin, Diana, Lara und General Ted orange, pinke, violette und blaue Trikots. Die [Sportkörper](nassfutter-sports/characters/athlete.js) binden die modellierten Köpfe aus MARTIN & TED ein. Haltungen, Ohren, Gelenke, Pfoten und Geräte folgen der Aktion. Martin nimmt auf dem Podest einen Bissen vom Burger. Diana nickt, Lara springt und Ted salutiert. Die [Duellsprüche](nassfutter-sports/SOUND.md) berücksichtigen Sieger und Gegenüber. Der sportliche Trefferraum ist für alle Figuren gleich. [Figurenwahl](nassfutter-sports/previews/figuren.jpg).

In [GOLD MEINER!](gold-meiner/README.md) bedient Ted mit Pfotenschützern die Winde. Er folgt der Kralle mit den Augen und duckt sich vor Karotten. Strafft sich das Seil unter einer schweren Last, sinken seine Schultern im Takt der Kurbel. Martin zieht erschrocken den Burger an sich und entspannt sich an der Winde oder am Fallschirm. Diana hebt beim Greifen die rechte Hand. Lara verkauft Ausrüstung und kann bei ihrer eigenen Bergung die Winde reparieren. [Kran, Mimik und Posen](gold-meiner/actors.js) verwenden die vier Originale und die rechte Hand. Bei der Befreiung lösen sich die Gurte am Fallschirm.

In [MARTIN & TED](martin-und-ted/faces.js) haben alle vier Figuren eigene Kopfkonturen mit den Originalgesichtern. Im Vergleich (lokal unter `planung/martin-und-ted/index.html`) lassen sich die Köpfe drehen und beim Sprechen ansehen. Ted behält beim Wechsel zwischen Rucksack und Solo-Spiel denselben Kopf. Diana und Lara verwenden im Garten und in TEDLAND jeweils dasselbe Modell. Bauer Rüedi, die Katzenfreunde und die Verwandlungen behalten ihre eigenen Gesichter.

| [Ted](assets/cast/ted.webp) | [Martin](assets/cast/martin.webp) | [Diana](assets/cast/diana.webp) | [Lara](assets/cast/lara.webp) |
| --- | --- | --- | --- |
| ![Ted mit breiten Wangen](assets/cast/ted.webp) | ![Martin mit schiefem Grinsen](assets/cast/martin.webp) | ![Diana mit direktem Blick](assets/cast/diana.webp) | ![Lara mit seitlich fallendem Haar](assets/cast/lara.webp) |
| `ted.webp` · 346 × 361 | `martin.webp` · 524 × 524 | `diana.webp` · 475 × 711 | `lara.webp` · 1200 × 1350 |

Nutze die freigestellten Bilder mit ihrem Seitenverhältnis. Ein Porträt ist eine Ansicht. Zusätzliche Profile, Körper, Kostüme oder Bewegungen aus Modellen sind gestaltete Interpretationen. Ersetze persönliche Originale nie ungefragt durch generische Figuren. Vor einer Neuzeichnung die spielabhängigen Varianten im [Asset-Verzeichnis](ASSET_GUIDE.md) und die konkreten Rollen im [Spieleverzeichnis](GAME_REFERENCES.md) vergleichen.

## Ted

In [Angry Ted](angry-ted.html) hat jede Variante schon in der Schleuder eine eigene Silhouette. Pfoten-Ted knetet mit goldenen Ballen, Boom-Ted trägt eine Dose mit Zugring, Dreifach-Ted hat zwei weitere Köpfe in türkisen Taschen und Stampf-Ted zeigt breite violette Sohlen. Beim Spannen legt Ted die Ohren an. Nach einem Fehlschuss putzt er seine Pfote. Lara blickt zur nachgebenden Stütze. Kippt ihr Boden, hebt sie die Arme und verlagert das Gewicht. Bei sicherer Landung federt sie kurz in den Knien ab. Erst wenn das Spiel ihren Sturz zählt, gibt sie die Balance auf.

In [NINTENTEDS](nintenteds/README.md) lässt sich Ted von allen Seiten beobachten. Seine honiggelben Augen, die kurze dunkle Nase, das blaugraue Fell mit hellerem Fang und der kräftige Schwanz folgen der [Sichtung von 33 CATGPT-Motiven](nintenteds/TED_REFERENCE.md). Beim Kraulen hebt er das Kinn, beim Einschlafen sinken die Lider. Die [Gesichtsbewegungen](nintenteds/ted/face.js) und die [Körperhaltung](nintenteds/ted/model.js) aufeinander abstimmen.

In [TALKING TED](talking-ted/README.md) behandelt Ted seine Menschen als Servicepersonal. Ein Ohr dreht sich zum Telefon, ehe er den Hörer nimmt. Bei längeren Gesprächen wechselt er die Pfote und verdreht die Augen. Vor einer Entscheidung blickt er nach beiden Seiten. Manchmal stimmt er für Nassfutter. Vor dem Schlafen knetet er die Decke und dreht sich zweimal. Die Ohren reagieren einzeln, die Pupillen auf Licht und Aufmerksamkeit. Mit sinkender Geduld schlägt die Schwanzspitze schneller aus. Der Appetit auf Sauce, die Furcht vor der Karotte, sein kurzes Interesse an Nähe und der anschliessende Ortswechsel tragen die Szene auch ohne Text. [Seine Fotos](talking-ted/BILDER.md) bestimmen Blick und Körperhaltung. Die Sprecherstimme ist E2. Beim freien Nachsprechen bleibt die Stimme der spielenden Person erhalten.

In [MARTIN & TED](martin-und-ted/ted.js) hat Ted das Fell seines Originalporträts, leicht schräge Lider und rosa Pfotenballen. Seine senkrechten Pupillen (lokal unter `planung/martin-und-ted/ted-augen.png`) weiten sich im Dunkeln und bei Aufregung. Im Garten lässt er sich kraulen. Im Rucksack und solo putzt er sich, döst ein und jubelt über Futter. Zehn Ansichten (lokal unter `planung/martin-und-ted/ted.png`) und bewegliche Posen (lokal unter `planung/martin-und-ted/index.html#ted`) zeigen seine Gesten.

In [FELINE RIDER](feline-rider/art.js) trägt Ted einen roten Schal mit Fischgrätenmuster. Das [CATGPT-Foto](feline-rider/ted-photos.js) `judge` gibt ihm seinen prüfenden Blick. Bei hohem Tempo, im Sprung, bei Schreck und in Futternähe öffnen sich seine Augen. Dafür werden nur die Augen aus `alert` weich eingeblendet. Fell und Gesichtsform bleiben gleich. Bei einem heftigen Aufprall können sich Ted und der Karton trennen. Ohren, Pfoten, Kopf und Schal bleiben auch dann an der Katze.

In [ZOOMIES](zoomies/README.md) behält Ted beim Sprint, im Looping und eingerollt seine eigenen Wangen und die kurze dunkle Nase. Unter dem Couchtisch zieht er die Pfoten ein und legt den Schwanz um den Körper. Die Grösse des Kopfes bleibt beim Wechsel vom Sprint zur Rolle erhalten. [Sechs Gesichtsposen](zoomies/gesichter.webp) teilen sich bewegliche Ohren, Blick und Schnurrhaare. Fellfarben und Ausrüstung sind getrennt wählbar. Die Sonnenbrille sitzt auf der Stirn, damit seine Augen sichtbar bleiben.

**Erkennbar** an dichtem graublauem Fell, breitem rundem Kopf, vollen Wangen, heller Schnauze, kurzer dunkler Dreiecksnase, leicht schrägen Oberlidern, kompakten Ohren und dem prüfenden Blick. Im Ganzkörpermodell kompakte Pfoten und kräftigen, weich auslaufenden Schwanz erhalten. Die zweite Gestaltungsstudie (lokal unter `planung/tedagotchi-tedple-run/UPDATE-2.md`) präzisiert die Gesichtsform. Ein Halsband aus einem früheren Entwurf ist kein notwendiges Kennzeichen.

**Persönlichkeit und Beziehungen.** Ted ist der verfressene, neugierige, gelegentlich arrogante und unberechenbare heimliche Geschäftsführer von Nassfutter Studios. Er betrachtet Nassfutter als Grundrecht, Kartons als Immobilien und Staubsauger als persönliche Gegner. Martin organisiert die Verpflegung oder steht ihr im Weg. Diana setzt Grenzen. Lara erkennt als Erste, wenn Teds Neugier eine neue Route geöffnet hat.

**Spiel und Bewegung.** Erst blinzelt ein Auge, dann dreht sich ein Ohr, zuletzt schlägt die Schwanzspitze. Im Leerlauf putzen, schlafen oder gähnen. Beim Öffnen einer Dose schnüffeln, aufrichten, miauen und in Sekunden von Tiefschlaf zu vollständiger Eskalation wechseln. Bei Schreck die Pfoten spreizen, bei Leerlauf genervt schauen. Schadenfreude nach einem gelungenen Streich, Begeisterung beim Futter, nach einer Niederlage betont gelassen das Fell richten.

| Rolle | Bestehender Auftritt und wiederverwendbare Grundlage |
| --- | --- |
| Pilot im Futternapf | In [TED INVADERS](ted-invaders/index.html) liegen beide Pfoten auf dem goldenen Napfrand. Ted schaut mit grossen Augen nach oben. Solange sein einziger Schuss fliegt, verengt er die Augen. Beim Anfahren neigt sich der Napf mit den Pfoten. In [Alarm im Dosenlager](ted-invaders/README.md#alarm-im-dosenlager) zieht Martin das Rolltor hoch, Diana bremst das Förderband und Lara legt den Hauptschalter um. Ted fängt die letzte Dose auf. Der Vergleich mit dem Foto (lokal unter `planung/ted-invaders/ted-vergleich.png`) zeigt beide Ausdrücke. |
| Beifahrer und Geschäftsführer | In [Martin City](martin-city/citylife.js) folgt Ted zu Fuss den letzten Wegpunkten, begrüsst Leute und zeigt Goldpfoten. [Im Auto](martin-city/view.js) sitzt er vorne, döst oder protestiert. Sein [Zimmer](martin-city/rooms.js) erhält je nach Auftrag einen Karton oder einen Samtkorb. |
| WG-Kater und Sprinter | [Tedagotchi](tedagotchi/pixel.js) zeigt denselben Kater als Chaos-Ted, Gourmet-Ted oder Schmuse-Ted. Das [Pflegemodell](tedagotchi/model.js) unterscheidet Persönlichkeit und Alter. [Tedple Run](tedple-run/ted.js) modelliert die bewegliche Katze. Auch Tedoodle Jump, Getting Over Ted und Purrtal laden dieses Modell. |
| Geschick und Tempo | [TEDGER](tedger/cat.js) nutzt ein räumliches Gesicht. [FLAPPY TED](flappy-ted/ted.js) bringt Flügel und Porträt zusammen. [ZOOMIES](zoomies/ted.js) übersetzt seine Haltung ins schnelle Seitenbild. |
| Eine lange Katze | [TED SNAKE](ted-snake/cat.js) führt Kopf, Rumpf, Pfoten und Schwanz als einen Körper. [Porträt](ted-snake/portrait.js) und [Bewegung](ted-snake/motion.js) getrennt vom Kollisionsraster pflegen. |
| Arena-Kater | [CRIMSON TED](crimson-ted/ted.webp) zeigt Ted von oben mit dunkler Ausrüstung, goldenen Augen und rotem Schal. [Pfoten, Schwanz, Rückstoss und Nachladen](crimson-ted/art.js) folgen der eigenen Zielrichtung. Diana wird eskortiert, Lara beschützt und Martin aus der Retourenbox gerettet. Die vier Porträts erscheinen in Funk, HUD und Arena. |
| Chef, Gegenspieler, Partner | Chef im externen CATGPT, Jäger in Mac Man vs Ted, King Ted in [Super Martin](super-martin.html), Partner im Rucksack in [MARTIN & TED](martin-und-ted/models.js). In den [Geheimräumen](martin-und-ted/rooms.js) öffnet Ted für Martin das Tor. Die vier Verwandlungen des Duos gelten nur bis zum Hebel. Die vielen Teds in [Teddlings](teddlings.html) und Echo-Ted in [Purrtal](purrtal/world.js) sind spielgebundene Varianten. |

## Martin

**Erkennbar** an kurzem seitlich gekämmtem braunem Haar, markanter Stirn, schmaler werdendem Blick beim Grinsen, Bartschatten und leicht schiefem Lächeln mit deutlichen Wangenfalten. [Original](assets/cast/martin.webp) und [Noir-Porträt im Spiel](max-pain/previews/portrait-martin.jpg) nebeneinander vergleichen.

**Persönlichkeit und Beziehungen.** Wiederkehrender menschlicher Hauptcharakter, Burgerliebhaber und unfreiwilliger Held. Er will Feierabend und wird regelmässig in Teds Chaos hineingezogen. Er kommentiert, improvisiert und merkt zu spät, dass Diana seine Ausrede bereits kennt. In [Ted rettet Weihnachten](ted-weihnachten.html) ist er Laras Freund. In [Ted Wars](ted-wars.html) kämpft er mit Diana gegen Lara und Ted.

**Rollen und Material.** Burgerjäger in [Mac Man vs Ted](mac-man/index.html), Kletterer in [Donkey Ted](donkey-ted/art.js), Fahrer und späterer Unternehmer in [Martin City](martin-city/career.js), Ermittler in [MAX PAIN](max-pain/actors.js), Soldat in Operation Overlord und Träger des Duos in [MARTIN & TED](martin-und-ted/models.js). Er reagiert auf Teds Warnungen, schiebt mit ihm den Käseblock und hält für ihn die Druckplatte. [Hau den Martin](hau-den-martin/figures.js) bietet Reaktionen für die frontale Automatenansicht. [Ein Herz für Martin](ein-herz-fuer-martin.html) überhöht seine Menüsehnsucht.

**Spiel und Bewegung.** Auf die Uhr schauen, Gewicht verlagern, Burger sichern. Beim ersten Schaden eine Braue heben, beim zweiten den Kopf schütteln, bei völliger Überforderung kurz die Hände heben. Ein Sieg endet mit einem verdienten Bissen. Nach einer Niederlage kurz die leere Verpackung inspizieren. In einer ernsten Kampagne genügen Blick und Atemzug.

## Diana

**Erkennbar** an zurückgenommenem dunklem Haar, deutlich gezeichneten Brauen, grossen offenen Augen, direktem Blick, kleinem Nasenring und knappem Lächeln. [Original](assets/cast/diana.webp) mit dem vollständigen Gesichtsausschnitt erhalten. Die beiden freigestellten [linken](assets/cast/handL.webp) und [rechten Handgesten](assets/cast/handR.webp) sind spielabhängige Requisiten.

**Persönlichkeit und Beziehungen.** Durchsetzungsfähig, temperamentvoll und schlagfertig. Bei Martins Ausreden reicht oft ein Blick. Sie fährt, kommandiert oder verfolgt eigene Ziele und kann Rivalin wie Verbündete sein. Im Strassenrennen zählt für sie der Sieg, in Depot 17 die Kontrolle über den Koffer, in der Napfverteidigung das Stoppen der Maschinen.

**Rollen und Material.** Fahrerin mit Schulterblick in [Diana’s Road Rage](dianas-road-rage/heads.js), Kommandantin in [Diana’s Revenge](callofteddy.html), Rivalin am Flughafen in [Last Boarding](last-boarding/cast.js), Kämpferin in [Mortal Tedbat](mortaltedbat.html) mit eigenen Kontern (lokal unter `docs/mortaltedbat.md`) und Helferin in [Ted vs. Staubsauger](ted-defense.html). [Hau den Martin](hau-den-martin/figures.js) zeigt den Einsatz der Handmotive. Die Geste sparsam und nur im passenden Tonfall einsetzen.

**Spiel und Bewegung.** Vor dem Überholen den Kopf drehen und den Lenker weiterhin führen. Ärger über Braue, Blick und kurze Geste steigern. Nach einem Sieg knapp nicken oder triumphierend zurückblicken. Eine Niederlage mit zusammengekniffenen Augen und rascher Vorbereitung auf die Revanche beantworten.

## Lara

**Erkennbar** an braunem, seitlich fallendem Haar, geschwungenen Brauen, wachem Blick, feinem Nasenring und leicht geneigtem Kopf. Für neue Ableitungen das [aktuelle Porträt](assets/cast/lara.webp) mit seiner Haar- und Gesichtskontur benutzen. Das andere Seitenverhältnis gegenüber Diana beim Zuschnitt beachten.

**Persönlichkeit und Beziehungen.** Abenteuerlustig, clever, geschickt und aufmerksam. Sie untersucht die Umgebung, zieht Schlüsse und löst Probleme aus eigener Motivation. Wenn Ted in einem Karton eine Karte findet, entscheidet Lara, wohin die Expedition führt. Teds Unsinn beantwortet sie mit einem kurzen Blick oder einer praktischen Lösung. Je nach Spiel unterstützt oder fordert sie Martin heraus.

**Rollen und Material.** [Expeditionsleiterin](lara-die-verlorene-dose/actors.js) mit [eigener Geschichte](lara-die-verlorene-dose/story.js), Prinzessin in Super Martin, Gegnerin in [Angry Ted](angry-ted.html), Cyber-Lara in [TEDOOM](tedoom.html), Partnerin im [Fabrik-Koop](house-of-the-ted/README.md), Funkstimme in [TED ’EM UP](ted-shooter.html) und Bezugsperson in Laras Garage in [Martin City](martin-city/game.js). Das [Expeditionscover](assets/thumbnails/lara-die-verlorene-dose.webp) zeigt die stilisierte Variante.

**Spiel und Bewegung.** Den Blick vor der Hand zum Mechanismus führen, den Stand vor einem Sprung korrigieren, sichtbar greifen und nach dem Klettern Gewicht verlagern. Ein Fund bekommt einen Moment konzentrierter Freude. Nach einem Fehlschlag erst die Gefahrenstelle mustern, dann neu ansetzen.

## General Ted

In [TEDOLUTION – THE LAST CRUSADE](tedolution/README.md) kommandiert Ted den Trupp auf Aurelis IX. Seine eigene Kopfform, goldenen Augen und blaugrauen Wangen sitzen über einer stahlblauen Servorüstung mit Pfotenwappen. [Figuren und Gelenke](tedolution/characters.js) führen die Bewegungen aus. Martin sichert die Flanke mit der Rotationskanone Bastion. Er und Ted stützen die Waffe mit beiden Händen. Der [Anschlag](tedolution/characters/handling.js) berücksichtigt Martins breitere Haltung. Bei Teds [Hammerschlag](tedolution/characters/strikes.js) führt die Hüfte die Bewegung an, der Hammerkopf folgt verzögert. Diana stösst mit zwei Äxten vor und Lara markiert Ziele. Martin, Diana und Lara begleiten Ted autonom. Die [sechs Funkrollen](tedolution/AUDIO.md) haben eigene synthetische Stimmen. Kiefer und Blick folgen dem Gespräch. Die [Bewegungsstudien](tedolution/characters/bewegung.jpg) zeigen Gesichter, Nachladen, Sprint und Nahkampf. Die [Fotoreferenzen](tedolution/ART_DIRECTION.md) bleiben ausserhalb der Laufzeit.

In [TEDOOM](tedoom/README.md) spielt man Ted. Sein verfluchter Doppelgänger trägt einen roten Umhang und Sterne, beschleunigt Verbündete und ruft verwundet weitere Gegner aus der Umgebung. Die [Figurenzeichnung](tedoom/art.js) nutzt Teds bestehende Gesichtsbilder. Die drei Episodenfinale gehören Cyber-Lara, Baronin Diana und Titan Martin.

In [SERIOUS TED](serious-ted/README.md) führt der Spieler den General aus der Ego-Perspektive. Sichtbar sind sein Porträt und die graublauen Pfoten an den Waffen. Martin hält beim Auftauen seines Burgers die Stellung. Diana und Lara geben über Funk Hinweise, alle drei erscheinen auch in versteckten Kammern. Die kurzen Dialoge sind geschriebene Spieltexte.

**Erkennbar** als militärische Variante desselben Katers. [Teds Gesicht](assets/cast/ted.webp) bleibt die Grundlage. Das [Overlord-Modell](operation-overlord/previews/17-general-ted.jpg) trägt Helm mit Sternen, Feldgepäck und Fernglas. Die [Menüillustration von SERIOUS TED](serious-ted/general.webp) hat ihre eigene Action-Silhouette. Keine der beiden Ausstattungen ist für alle Epochen vorgeschrieben.

**Persönlichkeit und Beziehungen.** Selbstbewusst, übertrieben ernst und überzeugt, dass die Versorgung mit Nassfutter strategische Priorität hat. Er kommandiert Martin und den Trupp, prüft Dianas Fracht und begleitet Lara bei der Suche nach der Dose. Als spielbare Figur in SERIOUS TED und HELI TED trägt er selbst die Handlung.

**Rollen und Material.** [Terminal T.E.D.](assets/callofteddy/terminal-general.js) und [Last Boarding](last-boarding/general.js) besitzen unterschiedliche Fassungen des Generals. [Verhalten am Flughafen](last-boarding/ted-ai.js), [Modell in der Normandie](operation-overlord/ted-model.js), [interaktive Modellvorschau](operation-overlord/ted-preview.html) und [Expeditionsbegleiter](lara-die-verlorene-dose/companion.js) getrennt betrachten. HOUSE OF THE TED nutzt das Modell aus Last Boarding.

**Spiel und Bewegung.** Wache stehen, Ohren unabhängig bewegen, mit der Pfote befehlen, das Gelände absuchen, vor einer Gefahr in Deckung gehen und bei einer Dose kurz die Haltung verlieren. Bei Erfolg salutieren, nach einer Niederlage streng die Ration prüfen. Als Begleiter hat er eine eigene Position, Geschwindigkeit, Blickrichtung und Aufgabe in der Welt. Er darf niemals starr an der Kamera hängen. Beim Drehen der Kamera bleibt er am Ort. An Hindernissen sucht er einen Weg, wartet oder reagiert. Prüfe Treppen, schmale Türen, Abstand, Verdeckung und Wiedereinstieg.

## Ted Wars

Im [lokalen Kader](ted-wars/world.js) sind Ted, General Ted, King Ted, Martin, Diana, Kommandantin Diana, Lara und Cyber-Lara wählbar. Die Varianten behalten Porträt, Grundkörper und persönliche Waffen ihrer Basisfigur. [Kostüme](ted-wars/art.js) zeigen Helm, Krone, Stirnband oder Visier. Rufname und individuelle Figuren-ID sind getrennt. Mehrere Teds reagieren auch im selben Team unabhängig auf Projektile, Stürze und gelungene Treffer. Beim Warten putzt Ted sein Fell, der General salutiert nach einem Treffer. Die Teamzusammenstellung der [Kampagne](ted-wars/campaign.js) ist pro Mission festgelegt.

## Der Burgerfall in MAX PAIN

In [Martins Montag](max-pain/README.md) ermittelt Martin wider Willen. Ted gibt als Zeuge ein zweifelhaftes Alibi ab. In der Wohnung dreht er sich zum Fragenden und hebt den Kopf. Diana deckt Ted und hinterlässt eine Aufnahme. Ihr Standort und das Handschuhfach im Parkhaus beziehen sich auf dieselbe blaue Limousine. Lara entdeckt die kopierte Unterschrift und prüft die Abrechnungen. [Dialoge und Belege](max-pain/story.js), [Figuren](max-pain/actors.js) und [Teds Auftritt](max-pain/view.js) gehören zu dieser Handlung. Die zusätzlichen Comicbilder verwenden die vier Cast-Porträts. Die Telefonstimme ist synthetisch.

## Super Martin auf Futtertour

[Martin](super-martin.html) behält sein eingebettetes Gesicht. Jacke, Ohren, Krallen und die weiteren Anzüge zeichnet [art.js](super-martin/art.js) um das Porträt. Die kleine und grosse Form haben eigene Proportionen, Schrittweiten, Sprung- und Duckposen. Joshi läuft nach einem abgefangenen Treffer kurz weg. Nach einem knappen Aufsetzen erschrickt Martin, unterwegs wischt er sich Schweiss ab und in Ruhe gönnt er sich einen Burger. Joshi warnt vor nahen Gegnern, trägt ihn über Pfotenplatten und gibt ihm in der Luft einen zweiten Sprung. Seine beiden Handbilder bleiben auch beim Schuss am Körper sichtbar.

Lara öffnet in der Geschichte den Weg zu den Kammern und gibt Hinweise zu Schaltern, Ranken und Lieferwegen. Diana kommentiert unter anderem das ruinierte Sofa und das geflutete Bad. Ted schaut aus einem Versandkarton zu, taucht in der Chefetage auf und steuert im Finale einen Kartonroboter. Die Auftritte und Dialogstellen stehen im [Streckenbuch](super-martin/routes.js).

## Die Überlebenden in LEFT 4 TED

Alle vier sind in [LEFT 4 TED](left-4-ted/README.md) einzeln wählbar. Martin trägt eine ockerfarbene Arbeitsjacke, Jeans und einen Rucksack, Diana eine dunkle Einsatzjacke und Lara rote Rettungskleidung. Teds Kopf und seine Ohren bleiben über der kompakten Rüstung sichtbar. Mechanische Glieder halten Waffe und Ausrüstung. Seine Augenhöhe liegt bei 1,42 m, jene der anderen bei 1,62 m. Die Rollen im Team können wechseln.

Die drei menschlichen Figuren warnen mit [synthetischen Rollenstimmen](left-4-ted/STIMMEN.md). Diana spricht ruhiger und tiefer als Lara. Beide verwenden dasselbe Grundmodell. Ted reagiert mit Katzenlauten. Sein Untertitel benennt die Gefahr auch bei stummgeschaltetem Ton.

[portraits.js](left-4-ted/portraits.js) enthält die vier unveränderten WebP-Porträts in der Reihenfolge Martin, Diana, Lara, Ted. [models-actors.js](left-4-ted/models-actors.js) legt sie mit individuellen Bildmitten auf gewölbte Flächen. Die gemalte Titelillustration ist getrennt davon entstanden. Zur Abnahme Gesichter, Profile und Rückansichten im Stehen, Laufen, Humpeln und am Boden sowie die jeweilige Egoansicht vergleichen.

## Die vier Karts in [Martin Kart](martin-kart.html)

Die eingebetteten Fotoporträts sitzen auf modellierten Köpfen. In der Verfolgeransicht unterscheiden sich die Fahrer auch durch Karosserie und Bewegung. Martin stemmt sich im schweren Burger GT ab. Beim Antritt wippen die Burgerschichten über den breiten Hinterrädern. Ted fährt in der gefederten Thunfischdose mit Schwanz, Schal und beweglichem Deckel. Diana lehnt sich im pinken Radau Roadster in den Drift und gestikuliert beim Überholen. Lara lenkt mit kleineren Bewegungen. Am Executive RS fährt bei hohem Tempo der goldene Heckflügel aus. Für die Prüfung zwischen Fahrerwahl und Rennen wechseln, unter Last bremsen, springen, überholen und die Reaktionen im Ziel ansehen.

## Die Fahrer von TRIALS & ERRORS

In [der Garage und in Fahrt](trials-and-errors/render.js) haben die vier Figuren offene Helmfronten und eigene Umrisse. Martin trägt den breiten orangen Kragen und ein Burgerabzeichen. Dianas pinke Finne und dunkler Zopf folgen ihrer tiefen Haltung. Lara hat eine helle Helmschale, einen seitlichen Haarbogen und ein Werkzeugfach. General Ted hat freie Ohren, breite Wangen, Pfoten und einen beweglichen Ringelschwanz. Alle vier verwenden ihre Originalporträts. Grösse und Haltung der sichtbaren Modelle ändern weder Fahrgewicht noch Kollisionspunkte.

Beim Aufsetzen auf dem Hinterrad geben zuerst Becken und Knie nach. Trifft die Gabel zuerst auf, federn die Figuren mit Schultern und Ellbogen ab, der Kopf folgt leicht verzögert. Hände und Pfoten bleiben beim Abfedern an den Griffen, die Füsse auf den Rasten. Dianas kurze Kopfbewegung nach der Landung kommt dazu. Die [Landepose](trials-and-errors/render.js) folgt in Fahrt und Wiederholung demselben Simulationsschritt.

## Weitere Rollen und Grenzen

| Figur oder Motiv | Beleg und Verwendung | Leitlinie für das Spiel |
| --- | --- | --- |
| Milo | [TED SNAKE](ted-snake/README.md) und [Katzenzeichnung](ted-snake/cat.js). Orangefarbener Gegenspieler im Duell, kein eigenes persönliches Porträt nachgewiesen. | Eigenständige lange Katze mit eigenem Eingabegerät. Durch Farbe und Bewegung von Ted unterscheiden. Freude und Sturz pro Katze auslösen. |
| Joshi | [Super Martin](super-martin.html), Suchanker `function joshi`. Reitpartner mit sichtbaren Handgesten. | Eigenes Auftreten auch beim Auf- und Absitzen. Blick, Bewegung und Reaktion auf Martins Sprünge aufeinander abstimmen. |
| Meister | [Moorhuhn: Ted Redemption](federjagd/index.html), eingebettete Bildvarianten `meister`, `meister2` und `meister3`. Fliegendes Gegenüber von Ted. | Wechselnde Mimik und lesbare Flugreaktion erhalten. Aus den Bildnamen keine weitere Personenidentität ableiten. |
| Saugbert und Staubsauger | [Tedoodle Jump](tedoodle-jump/model.js) benennt Saugbert. [Tedple Run](tedple-run/model.js) und [Napfverteidigung](ted-defense.html) verwenden das Feindmotiv auf andere Weise. | Eigenen Anlauf und hörbares Ansaugen zeigen. In Tedoodle Jump auf Miauen mit Rückwärtsgang reagieren. Der Name ist nicht automatisch für alle Maschinen gültig. |

## Neue Varianten abnehmen

1. Gesicht, Silhouette und charakteristische Reaktion in Originalgrösse und in der kleinsten Spielansicht vergleichen. Bei Pixelart die wichtigsten Kontraste, im Cartoon die Formen, bei 3D die Seitenansicht und im Automatenstil den Porträtausschnitt sichern.
2. Im Spiel auf Gang, Blickziel, Bodenkontakt, Unterbrechungen und Übergang zur Ruhe achten. Eine geänderte Pose darf keine unsichtbare Verschiebung der Trefferzone auslösen.
3. Neue wiederkehrende Figuren hier mit tatsächlicher Quelle, Beziehungen, Motivation, Auftritten, Varianten und Reaktionen ergänzen. Fehlende Vorlagen offen lassen. Neue nutzbare Dateien im [Asset-Verzeichnis](ASSET_GUIDE.md) nachtragen.

## Die Turniermannschaft von Unreal Tedament

In [Unreal Tedament](miaulennium/README.md) sitzt Teds grauer Kopf über der schweren Panzerung der Napflegion. Martin trägt die Ausrüstung eines Sprengmeisters, Diana die Schulterplatten der Vorhut und Lara den Umhang der Fernkämpferin. Die [Modelle](miaulennium/models.js) legen die vier freigestellten Originale auf geformte Gesichtsflächen. Kopfprofil, Panzerung und die Körper unter dem Gesicht sind eigene Ausarbeitungen. Rot und Blau kennzeichnen im Teamspiel die Zugehörigkeit.

Zwölf weitere Turnierfiguren haben [eigene Porträts](miaulennium/portraits/). Die acht Siege der Leiter schalten nacheinander Orun, Bastion, Wisp, Schlacke, Nyx, Kardinal, Argos und Axiom frei. Im Finale von Reactor Nine sucht Axiom den Schocktreffer auf die eigene Energiekugel. Bei wenig Gesundheit bevorzugt er auf mittlere Entfernung Raketen. Im letzten Leben versucht er, den Spieler von der Seite zu erreichen. Die konkreten Entscheidungen und 16 Kampfprofile stehen in [bots.js](miaulennium/bots.js).

Aus der Ego-Perspektive zeigen [gegliederte Handschuhe und Armplatten](miaulennium/gauntlets.js) die Teamfarbe. Im Einzelkampf übernehmen sie die Farbe der Figur. Rechte und linke Hand greifen je nach Waffe an unterschiedliche Stellen. Bei zwei Pistolen bewegt sich jeweils der schiessende Zeigefinger.

Die acht freigespielten Teile ergänzen die Rüstung schrittweise von der Brustspange bis zur Meisterkrone. Im Menü **Kämpfer** ist jede verdiente Stufe wählbar. Die vier Hauptfiguren haben je eine eigene Siegergeste. Die zwölf weiteren Turnierfiguren teilen sich diese vier Bewegungen. Platz zwei grüsst, Platz drei legt die Hand ans Herz.
