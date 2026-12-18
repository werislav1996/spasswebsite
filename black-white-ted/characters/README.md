# Figuren und Maschinen der Sendung

## Modell und Bewegung

[models.js](models.js) baut Becken, Wirbelsäule, Kopf, Schultern, Ellbogen, Hände, Hüfte, Knie und Schuhe aus Three.js-Knochen. Die Winkel sind für die Blickrichtung +Z und den Boden bei Y = 0 ausgelegt. [sculpt.js](sculpt.js) verbindet modellierte Querschnitte, gebogene Linien und Volumen in der Bindepose zu einer indizierten Geometrie pro Körper. Starre Rüstungselemente folgen einem Gelenk. Die Ärmel und Hosenbeine der Menschen tragen an den Ellbogen und Knien zwei gleitend verteilte Knochengewichte. [tailoring.js](tailoring.js) modelliert Handschuhe, Stiefelschäfte, Schnürung und Sohlen. Die Schraffur folgt den Koordinaten der Bindepose. Der gemeinsame [Shader](../shaders/ink.js) verformt die zusätzliche Kontur mit demselben Skelett. Austauschbare [Waffen](weapons.js) sitzen als separate Geometrie am Handknochen.

[animation.js](animation.js) liest die Zustände der [Kampfsimulation](../combat/game.js), den aktuellen Trefferbeginn, das Ende des aktiven Fensters und die Erholungsdauer. Der Schrittrhythmus folgt dem Tempo. Kniewinkel richten sich nach Standhöhe und gewünschter Schrittweite. Die aktiven Phasen steuern Ausholen, Armstreckung, Körperdrehung und die 24 Griffkurven. Die visuelle Rückmeldung entscheidet nie über Schaden. [performance.js](performance.js) blendet die zuletzt gezeichneten Gelenkstellungen vor dem nächsten Treffer zum Ziel. Bei Drehungen folgen Kopf und Rumpf zeitversetzt. Ein Aufwärtshaken, wechselnde Tritte und der Sturzangriff bilden die Luftfolge. Beim Griffabschluss schlägt Martin mit dem Hammer von oben zu, Diana kreuzt ihr Werkzeug, Lara tritt aus einer Drehung und Ted schliesst beide Greifer. Spezialfolgen unterscheiden sich durch Rhythmus, Gewichtsverlagerung und Salto.

Die Vorlagen sind die vier [Studioporträts](../../assets/cast/) und für Ted zusätzlich die CATGPT-Originale «judge» und «sun». Die Fotoansichten wurden lokal gesichtet. Die Spielfiguren enthalten keine Fototexturen. Körper, Kleidung, Rückansichten und die Frisuren im Profil sind eigene Interpretationen. Die Modelle verwenden die neutralen Helligkeitswerte sowie die roten Akzente des Spiels.

[portrait.js](portrait.js) erzeugt die Gesichtskontur von Kinn bis Scheitel aus Querschnitten. Wangen, Augenhöhlen, Nasenrücken, Stirn und Lippen verformen das Netz. Auf diesem Profil sitzen die Augenlider, gerichteten Pupillen, Brauen und die auslaufenden Striche an Haaransatz und Bart. Blick, Lider und Mund ändern sich mit Anstrengung, Treffer und Sieg. Ted hat separate Fellspitzen, Schnurrhaare und mechanische Greifer.

## Auftritte und Garderobe

| Figur | Grundmodell | Vier zusätzliche Kostüme in Freischaltreihenfolge |
| --- | --- | --- |
| [Martin](cast.js) | Werkhof. Seitenscheitel, schiefer Mund, Bartkante, gestreifte Ärmel, Trägerhose, Hammer und schwere Schuhe. Beim Sieg ballt er die freie Faust. | Nachtschicht mit Gehörschutz, Vorarbeiter mit Helm und Ausweis, Rettungsdienst mit Einsatzrucksack, Gipfelstürmer mit Bommelmütze und Schal. |
| [Diana](riders.js) | Boxengasse. Offener Blick, Nasenring, zurückgebundener Zopf, Motorsportkragen und Karomuster. Ein Schraubenschlüssel und eine Brechstange begleiten die schnellen Wechsel. | Zielflagge mit hellem Stirnband, Pannendienst mit Kappe und Taschen, Safety Car mit Signalleuchten, Rekordrunde mit fliegenden Streifen. |
| [Lara](riders.js) | Präzision. Seitlich fallendes Haar, feiner Nasenring, geneigter Kopf, Unterarmschienen und ausklappbare Stabilisatoren. Die Spezialaktion kombiniert Drehung und Beinstösse. | Schatten mit rotem Stirnband, Höhenflug mit verlängerten Auslegern, Klingenrot mit Schulterplatten, Première mit rotem Reif und Bändern. |
| [General Ted](mech.js) | Geschäftsleitung. Breite Wangen, kurze Nase und schräge Lider. Ohren, Kinn, Pfoten, Greifer, Kolben und Zahnräder haben eigene Drehpunkte. Beim Putzen bewegt sich eine Pfote zum Fang. | Nachtwache mit schwarzer Kabine, Feldherr mit Schirmmütze, Dosenbaron mit zwei Futtertanks, Sendekönig mit Krone und Mantel. |

## Gegenseite

[rivals.js](rivals.js) verwendet eine gemeinsame mechanische Gesichtssprache für die Senderwache. Der Strassenkämpfer trägt einen Kamm, der Akrobat einen Flügelhelm, das Schwergewicht zwei Auspuffrohre und der Schildträger eine bewegliche Platte. Werfer, Wachmann und Sicherheitsroboter haben Dosen, Schlagstock und schwere Unterarmschilde. Rollschuhkämpfer, Boxer, Hammerroboter und Springer besitzen Rollen, Handschuhe, Hammer und Beinfedern. Eine Drohne fliegt mit zwei Rotoren. Der Elitekämpfer trägt zwei Klingen, die Unterstützungseinheit Reparaturwerkzeug, der Tarnroboter eine Haube und der Mini-Mech zwei Schulterbatterien.

Der Kontrolleur bewegt eine Plattform mit drehenden Rädern und hält Stempel und Billett. [bosses.js](bosses.js) ergänzt Herrn Schrott mit Magnet und Säge, Dr. Stau mit abfallenden Karosserieplatten, die Filialleitung mit Scanner und Paket, King Klown mit federnden Haarbüscheln, den Direktor mit Suchscheinwerfern, Dosenöffner 3000 mit zwei rotierenden Schneidrädern und den Aufsichtsrat mit Kamerahänden und vier beweglichen Monitoren. Dr. Stau verliert die Platten in der zweiten Phase. Die Regiemonitore rücken mit jeder Abstimmung weiter auseinander.

[servos.js](servos.js) ergänzt die mechanischen Drehpunkte der Senderwachen und Maschinen, Visierabtaster, Fingersegmente, Kabel und die Haltungen der einzelnen Gegnertypen beim Laufen und Ausholen.

## Sturz und Aufstehen

[ragdoll.js](../combat/ragdoll.js) simuliert für bis zu vier Wachen im Umkreis von 14 Metern die Zustände `fall`, `thrown` und `dead`. Die Drohne, die Bosse und überzählige Gegner verwenden animierte Posen. [dimensions.js](dimensions.js) liefert die Proportionen für Skelett und Simulation. Ein Körper hat 15 Massepunkte mit eigenen Geschwindigkeiten und 14 Verbindungen. Versteifungen stabilisieren Becken und Schultergürtel. Der Kosinussatz übersetzt die Gelenkgrenzen in Minimal- und Maximalabstände. Der Löser korrigiert Längen, Winkel und ausgewählte Selbstkollisionen in sechs Durchgängen pro Teilschritt.

Kugeln an jedem Gelenk und jeder Segmentmitte prüfen die Bodenhöhe, Wände und Tore über [Floor.resolve](../combat/collision.js). Weitere Kontakte gelten den Kapseln aufrechter Figuren und den Gelenken benachbarter gefallener Wachen. [physicalPose.js](physicalPose.js) überträgt die Weltkoordinaten über das Becken und die Schulterachse auf das gedrehte und skalierte Modell. Ober- und Unterarme sowie Ober- und Unterschenkel folgen jeweils der simulierten Richtung. Beim Aufstehen blendet die letzte physikalische Pose aus.

Die Lauf- und Trefferkollision bleibt bei der Kampfsimulation. Das Becken folgt im Flug weich dem Spielkörper. Die Glieder übertragen keine zusätzlichen Schadensimpulse. Der Löser arbeitet diskret mit begrenzten Iterationen. Winkelgrenzen sind Näherungen, die bei starken Kontakten kurz überschritten werden können. Freie Drehungen um die Gliedachse sowie kleine Überschneidungen von Schuhen und Ausrüstung sind möglich.

## Maschinenbruch

[curtain.js](curtain.js) löst die Knochen der Ausrüstung zu festgelegten Zeitpunkten vom bisherigen Gelenk. Die Ausgangslage folgt der aktuellen Pose. Die Teile drehen sich im freien Flug, springen einmal auf der lokalen Bodenebene auf und schrumpfen. Sie bleiben Bestandteile des gemeinsamen Skeletts. Die Flugbahnen der Trümmer prüfen keine zusätzlichen Wand- und Körperkontakte. Die Senderwachen verlieren je nach Ausstattung etwa Schild, Rollen, Unterarm, Kopf oder Rotoren.

Jeder Boss hat einen eigenen Ablauf über 2,35 Sekunden.

| Boss | Bewegung und abgelöste Teile |
| --- | --- |
| Kontrolleur | Letzter Stempelversuch, kippender Wagen, Mütze, Stempel und Rad. |
| Herr Schrott | Der Rumpf knickt seitlich ein. Auspuffrohre, Säge und Magnet fliegen ab. |
| Dr. Stau | Das Fahrwerk schleudert. Vier Räder und die Signalleiste lösen sich. |
| Filialleitung | Die Kassenrolle läuft nach. Paket, Scanner und Bon fliegen aus den Haltern. |
| King Klown | Der Körper federt und dreht sich. Nase, Schellen und Handschuhe lösen sich. |
| Direktor | Ein letzter Salut geht in drei ruckartige Senkbewegungen über. Suchscheinwerfer, Schlagstock und Gitter lösen sich. |
| Dosenöffner 3000 | Der Rumpf wird zusammengedrückt, während Kopf und Gehäuse gegenläufig drehen. Deckel, Klingen und Kopf lösen sich. |
| Aufsichtsrat | Vier Monitore und die Kamerahände fliegen ab. Das Bild schrumpft zu einer Linie und erlischt. |

## Kontrolle und Grenzen

Aus dem Spielordner mit `node characters/models.test.mjs` prüfen. Die Tests untersuchen die Geometrien, die Skelettmatrizen in 34 Aktionszuständen, alle Kostümwechsel durch Neuerzeugung der Figur, 24 Waffenwechsel pro Figur sowie den Bodenabstand von Martins Hammer beim schweren Erstkontakt. Bei der ersten Messung sank der Hammerkopf zu tief. Nach Anpassung der Hand- und Schulterwinkel liegt die Unterkante zu Beginn des Trefferfensters nahe dem Boden.

Die zehn automatisierten Prüfungen umfassen ausserdem die vier Spezialvarianten pro Figur und alle acht Niederlagen über die gesamte Dauer. In Zürich prüfen drei Stürze den Kontakt mit Boden, Körper und Wand, die Verbindungs- und Gelenkgrenzen nach dem Ausrollen, die Weltposition des Beckens und die Richtung des gezeichneten Unterarms. Weitere Fälle prüfen die Begrenzung auf vier Wachen, die Distanzgrenze und den Übergang zum Aufstehen.

Eine separate lokale Chrome-Ansicht mit dem Spielshader diente zur Sichtkontrolle von Vorder- und Rückansichten, ausgewählten Nahaufnahmen, der Lauf- und Trefferpose, einzelnen Zusatzkostümen und allen Maschinenklassen. Die Stichproben decken keine vollständige Matrix aus Kostüm, Ausrüstung und Aktion ab. Die stilisierten Körper teilen sich eine Gelenkhierarchie. Es gibt weder eine physikalische Simulation der Kleidung noch Einzelkollisionen jedes Fingers. Bei extremen Posen können Ausrüstung und Körper einander überschneiden. Treffer prüfen die Spielvolumen und Sichtlinien der Simulation.