# Teds Erscheinung und seine 33 Fotoposen

Grundlage am 18. Dezember 2026 ist der lokale CATGPT-Stand d9f4e9b. In index.html steht die Weiterleitung. catgpt.html enthält in script#catAssets 33 photos[].src, 25 sceneSrc und einen Avatar. Die 59 WebP-Daten-URLs ergeben 33 freigegebene Vollmotive, alle 33 mit unterschiedlichem SHA-256 der dekodierten RGB-Pixel. In der Sichtung keine weiteren identischen Motive. Nummer 14 ist wie in FOTOS.md ausgelassen. scripts/build.mjs montiert u. a. story.js, scene-ui.js und audio.js, die Präsentation wählt Motive über Kennungen. Die Miau-Musik ist synthetisch.

Werkzeug im Ordner spasswebsite mit Python und Pillow ausführen

    python nintenteds/tools/references.py ../CATGPT/catgpt.html ../Ted-Vergleich/refs

Die lokale index.html in refs ist der Kontaktbogen. photos.json ordnet Bildnummer, Aufnahme, Kennung, Grösse und Prüfsumme zu. Die Bilder bleiben ausserhalb der Website. Alle 33 Motive wurden als Übersicht angeschaut, 05, 15, 19 und 33 zusätzlich in voller Grösse. Das Studioporträt, die Pixelgrafik in Tedagotchi, die Aufteilung in TALKING TED und das Laufmodell in Tedple Run sind sekundär. TRIALS & ERRORS nutzt eine Porträttextur und das gemeinsame Three.js. Die neue Figur braucht eine eigene bewegliche Oberfläche.

## Kopfvergleich vom 20. Dezember 2026

Für die neue Kopfform wurden die 33 Vollmotive aus CATGPT erneut den entsprechenden Kameras im Atelier gegenübergestellt. Die Frontansichten 02, 05, 12 und 15 zeigen die Breite der Wangen und den Verlauf der Lider am besten. An 03, 18, 19 und 33 lassen sich die Neigung der Ohren, das kurze Profil und der Übergang zum Kinn prüfen. Besonders bei 33 unterscheiden sich Kopfneigung und Unterlage noch sichtbar. Die Aufnahmen enthalten keine kalibrierten Angaben zu Brennweite, Beleuchtung oder Tiefe.

- [Gesicht](ted/face.js) und [Fang](ted/muzzle.js) bilden den breiten, oben flacheren Kopf, die tiefen Wangen, einen kürzeren Mundspalt, abgerundete Nasenflügel und die schrägen Oberlider. Die Ohren setzen weiter vorn an und haben leicht unterschiedlich hohe Spitzen, einen verdickten Rand und Haare an der Innenseite.
- [Fell](ted/fur.js) und Schnurrhaare folgen den Wangen. Die feinen Haare werden mit zunehmendem Abstand weniger auffällig. Beim Blinzeln, Putzen, Miauen und Tragen bleiben die beweglichen Flächen mit dem Kopf verbunden.
- Die frontale [Geometrieprüfung](tests/face.test.mjs) ergibt für den Abstand der Augenmitten 36,7 % der maximalen Kopfbreite, für die Nasenbreite 13,0 % und für die Breite eines Auges vor der Abdeckung durch die Lider 16,3 %. Auf Foto 05 sind es ungefähr 39 %, 13 % und 14–16 % sichtbare Augenöffnung, bezogen auf die Breite auf Augenhöhe. Das sind Anhaltspunkte für Proportionen. Die Wiedererkennbarkeit und der Ausdruck bleiben eine visuelle Beurteilung.

Alle 33 Posen nutzen denselben Kopf. Mit `python -B nintenteds/tests/portraits.py --output ../Ted-Vergleich/kopf --size 1600` lassen sich die gerenderten Ansichten für den lokalen Vergleich ausgeben. Die privaten Referenzbilder bleiben im separaten Vergleichsordner.

## Blickwinkel, Körper und Ausdruck

| Auswahl | Sichtbare Information |
|---|---|
| 02 judge, 04 closet, 05 sun, 12 alert, 15 boss | Gesicht annähernd frontal, wach, Stirn und Nasenbreite, Kontrolle von Augenabstand und Kinn. 04 zeigt auch das Spiel mit dem Ball. |
| 03 think, 08 cozy, 16 lounge, 18 tilt, 19 closeup, 21 director, 27 portfolio, 28 security, 32 walkover | Dreiviertelansichten, geneigter Kopf, Vorderpfoten und Schulterübergang. 15 und 21 sitzend, 12, 27 und 32 aufgerichtet bzw. in Bewegung. |
| 06 sofa, 17 mat, 20 duvet, 24 edge, 29 remoteit, 31 marketshare, 33 desk, 34 approval | Nach Bildrechts u. a. 06, 29, 31, nach Bildlinks u. a. 17, 24, 33. Flanken und Rücken, Hüfte, Schwanz und Hinterpfoten. 17, 20, 34 schräg von hinten. Keine kalibrierten Links-, Rechts- oder Rückansichten. |
| 01 floor, 07 bed, 09 belly, 13 work, 22 stretch, 23 paws, 25 wellness, 26 upsidedown | Bauch, Hinterbeine, weiche Unterseite, versteckte und gestreckte Pfoten, Länge des Schwanzes und Rückenlage. |
| 10 nap, 11 chaos, 30 solar sowie 07, 08, 24 | Schlafende Mimik, leicht geöffnetes Maul, dunkler Lidstrich, Biegung der Schnurrhaare. |

## Form und Farbe

* Auf 05 misst das Gesicht auf Augenhöhe ungefähr 305 Bildpunkte. Die Augenmitten liegen ca. 120 Punkte auseinander, die sichtbaren Öffnungen sind 42–48 Punkte breit. Die Nase misst etwa 40 Punkte. Die sitzende Aufnahme 15 bestätigt das Verhältnis von gut einem Drittel Gesichtsbreite zwischen den Augenmitten. Beide sind perspektivisch verzerrt. Der Schädel ohne Ohrspitzen ist etwas breiter als hoch, mit rundem Stirndach und tiefen vollen Wangen. Kurzer, leicht vorstehender Nasenrücken, anthrazitfarbenes abgerundetes Dreieck mit dunklen Nasenlöchern, kurze senkrechte Lippenrinne, geteilte helle Schnurrhaarkissen, kräftiges kleines Kinn. Helle lange, nach aussen leicht abwärts gebogene Schnurrhaare in mehreren Reihen.
* Honig bis kräftiges Goldgelb bei Tageslicht, dunkler Aussenring, feine radiale Sprenkel, innen bräunlich. Dunkle vertikal-ovale bis schmale Pupillen. Die äusseren Winkel stehen etwas höher. Das obere Lid gibt dem entspannten Blick seine prüfende Form. Tiefe Schatten auf 02/15 nicht als Irisfarbe übernehmen.
* Kurze, breit ansetzende, nach aussen geneigte Ohren mit gerundeter Spitze. Innen schattiges Graubraun mit gedämpft rosigem Grund und hellen Randhärchen. Die Winkel weichen besonders auf 05 und 15 voneinander ab. Kein Beleg für eine fixe Kerbe.
* Dichtes kurzes blaugraues Plüschfell. Heller Fang und Kinn, etwas dunklere Stirnmitte, Augensäume und Rücken. Seitlich am Fang mehrere dunkle, ungleich lange Haarwurzelreihen. Kein belegter weisser Latz, keine Socken, keine hart abgegrenzten Flecken. Warmer Braunton im Licht von 05 und scheinbare Querstreifen an den Vorderläufen vor allem durch Licht und Falten. Fell strahlt vom Nasenrücken zur Stirn und seitlich über die Wangen, liegt am Rumpf nach hinten. Keine spiegelkopierten Fotoflecken.
* Der Rumpf ist kräftig mit breiter Brust, gut gepolstertem Bauch, relativ kurzem Hals, sanft gewölbtem Rücken, runden Hinterkeulen und stämmigen Läufen. Im Sitzen eng benachbarte runde Vorderpfoten, seitlich sichtbare Hinterpfoten. Dicker, bis zum abgerundeten Ende relativ gleichmässig grauer Schwanz (24, 31, 33). Absolute Masse, verdeckte Gelenke, Rückenmitte und Pfotenballen bleiben Schätzungen. Farben, UV-Haarfluss, Silhouette und Proportionen sind von Hand aus den Fotos abgeleitet. Keine Wohnungsdetails oder Fotohintergründe in den Materialien.

## 33 Haltungen aus der Fotoserie

Das [Posenatelier](tools/posen.html?id=15) verwendet dasselbe 3D-Modell wie die Wohnung. [Die Messpunkte](ted/landmarks.js) beziehen sich auf die unbeschnittenen Originale. Für alle 33 Motive sind Kopf, Brust und Becken von Hand markiert oder bei einem Anschnitt über den Bildrand hinaus geschätzt. Dazu kommen 29 erkennbare Kinnpositionen, 46 Vorderpfoten, 29 Hinterpfoten und 58 Punkte entlang sichtbarer Schwanzabschnitte. Die Kennung 14 fehlt bereits in der Quelle.

[Die Kamera](ted/portraits.js) berücksichtigt Bildformat, Perspektive, Horizont, Kopfbreite und Körperachse. [Die Pose](ted/portrait-rig.js) richtet den Kopf unabhängig vom Brustkorb aus. Für die Pfoten bestimmt ein Strahl durch den markierten Bildpunkt die Blickrichtung. Schulter, Hüfte, Beinlänge und Unterlage schränken die Tiefe ein. Die Projektion der Messpunkte lässt sich mit [drei Tests](tests/portraits.test.mjs) nachrechnen. Das prüft die Kamera und sagt noch nichts darüber aus, wie genau die fertige Silhouette auf die Aufnahme passt.

Im Spiel mischen sich 15 beim Sitzen, 05 beim Liegen, 07 in Seitenlage und abwechselnd 01, 22 und 25 beim Rückenschlaf in Teds Grundhaltung. Die Zuordnung der linken und rechten Pfoten bleibt bis zum Ende einer Bewegung erhalten. Ted löst die Haltung, wenn er sich bewegt oder seine Aufmerksamkeit wechselt. Die übrigen Motive sind im Atelier einzeln wählbar.

### Was am Modell geändert wurde

- [Gesicht](ted/face.js) und [Fell](ted/fur.js) verwenden Teds seitlich volle Wangen, das flache obere Lid, einen dunklen Augensaum, goldene Irisfasern, kurze Nasenrinne und verschieden geneigte Ohren. Die Schnurrhaare verjüngen sich zur Spitze und entspringen ungleich langen Reihen am helleren Fang.
- Für Stirn, Nasenrücken und Wangen enthält [coat-field.js](ted/coat-field.js) ein Feld aus 288 × 288 Helligkeitswerten. [coatField](tools/coat-samples.mjs) liest dafür die lokalen Dateien 05 und 15 als zwei File-Objekte, richtet die Fellbereiche auf den Kopf aus und berechnet den lokalen Kontrast der logarithmischen Helligkeit. Augen, Nase und Hintergrund sind ausgeblendet. Die Originale bleiben ausserhalb der Website.
- Stirn, Nasenrücken und Schnurrhaarkissen haben beim Abgleich mit 05 und 15 getrennte Anker für die Höhe. Die Schläfen laufen schmaler zu, der Scheitel liegt tiefer und die Wangen bleiben bis zum Kiefer voll. Die [Schnauze](ted/muzzle.js) trägt eine räumlich geformte Nase mit Nasenflügeln. Unterkiefer, Kinnfell und Zunge bewegen sich beim Lecken zusammen. Auf jeder Seite wachsen 14 bewegliche Schnurrhaare aus drei unregelmässigen Reihen. Die Wurzeln bleiben am Fang.
- Pupillen und Lider reagieren auf Licht und Bewegung. Wenn die Pfote am Auge vorbeistreicht, schliesst sich das nähere Lid zuerst. Helligkeit und Schatten im Atelier sind je Motiv von Hand geschätzt. Die Aufnahmen liefern keine Belichtungsmessung für die Szene.
- Neun Abschnitte der [Wirbelsäule](ted/body.js) lassen Brustkorb und Becken versetzt rollen. Unter Last stützen sich die Querschnitte an der Auflage ab. Beim Drehen ändert sich die Bauchlinie. Die [Beine](ted/limb.js) laufen vom Ansatz über Knie bzw. Ellenbogen und Sprunggelenk bzw. Handwurzel in die Pfoten aus. Vier Zehen mit Einzelballen und ein grösserer zentraler Ballen bilden die Sohle. Der Hinterfuss ist länger als der Vorderfuss.
- In [Seiten- und Rückenlage](ted/rest.js) strecken sich die Läufe unterschiedlich weit. Atmung, leichtes Einrollen der Zehen und kurzes Zucken überlagern die Grundbewegung. Beim [Gehen](ted/gait.js) bleibt die belastete Pfote in der Welt verankert, bis Ted sie anhebt oder den Kontakt löst.

- An den Schultern und Hinterkeulen folgen [Fellrichtung, Farbe und Beleuchtung](ted/coat-join.js) der jeweils bewegten Rumpfoberfläche. Beim Abrollen dreht sich die Pfote stärker als der obere Lauf. Die Rückenlinie im Sitzen geht in einem durchgehenden Bogen von der Hüfte zum Brustkorb über.

- Im Spiel führt der [Hals](ted/body.js) den Hinterkopf mit, wenn Ted die Schnauze senkt oder zur Schulter dreht. Beim Wechsel aus der Seitenlage setzen die untere Vorder- und Hinterpfote zuerst auf. Der [Schwanz](ted/tail.js) bildet beim Gehen einen hohen Bogen mit locker herabhängender Spitze. Beim Anschleichen trägt Ted ihn in einer flacheren Gegenkurve. Die Bewegung ergibt sich aus Körperhaltung, Schrittphase und Drehung. Die Motive 24, 31 und 33 zeigen Form und Dicke. Wie schnell Ted die Spitze bewegt, ist eine gestalterische Annahme. Die im Atelier nachgezeichnete Kontur bleibt vom Bewegungsablauf im Spiel getrennt.

### Grenzen des Abgleichs

Die aktuelle lokale Galerie zeigt alle 33 Originale mit dem zugehörigen Renderbild. Bei 05 und 15 lassen sich vor allem Blick und Gesicht prüfen, bei 01, 07, 22 und 25 die Lage der Läufe. Bei 10, 19 und 30 fehlt ein Teil des Körpers im Foto. Bei 16, 23, 24, 26 und 33 sind Überschneidungen und die Tiefe an Polstern und Tischkanten besonders unsicher. Die Stoffe, Auflagen und Beleuchtung sind vereinfacht. Abgewandte Körperseiten, verdeckte Gelenke, absolute Masse und die Bewegung zwischen zwei Fotos bleiben geschätzt. Eine deckungsgleiche Rekonstruktion lässt sich aus den einzelnen Perspektiven nicht belegen.

## Früher Vergleich vor der Überarbeitung

Der erste Modellvergleich umfasste fünf Bildpaare. Die folgenden Beobachtungen beschreiben diesen früheren Stand. Der Blickwinkel ist jeweils angenähert. Das Fensterlicht im Spiel ist nicht die Beleuchtung der Originalaufnahme.

| Foto | Beobachtung und Überarbeitung |
| --- | --- |
| 05 · sun | Augenabstand und Goldton nachgemessen bzw. verglichen. Die Iris bekam einen dunklen Rand und radiale Fasern. Der obere Lidbogen ist flacher, der helle Fang breiter und die Nasenrinne folgt der Oberfläche. Der Blick wirkt im Spiel weiterhin offener. |
| 15 · boss | Die Vorderpfoten stehen jetzt näher zusammen. Die Hüfte wird beim Sitzen breiter, die Ohrspitzen sind kürzer und zeigen leicht nach aussen. Das Fell der Brust fällt glatter aus als das im Gegenlicht fotografierte Fell. |
| 18 · tilt | Fülle unter dem Kinn, dunklere Augenhöhlen und seitlicher Verlauf der Schnurrhaare wurden in der Dreiviertelansicht geprüft. Der Kiefer ist stilisiert. |
| 24 · edge | Beim Liegen sind Brust und Kopf tiefer, die Vorderbeine ungleich weit gestreckt und die Schwanzspitze runder. Das Foto zeigt eine andere, seitlich ausgestreckte Ruhehaltung. |
| 33 · desk | Der seitliche Vergleich zeigt Rückenlinie, Schulterhöhe, Keulen und Schwanz. Die Aufnahme zeigt Ted liegend, die entsprechende Modellstudie zeigt ihn stehend. Eine zusätzliche Seitenstudie diente zur Korrektur von Sprunggelenk, Vorderfuss und Pfotenansatz. |

Nach der Überarbeitung bilden Bein und Pfote eine gemeinsame Oberfläche. In Nahaufnahmen können sich Hals, Schulter, Oberschenkel und Rumpf je nach Blickwinkel noch sichtbar überschneiden. Eine Person, die Ted kennt, hat die Wiedererkennbarkeit noch nicht ohne Beschriftung beurteilt.
