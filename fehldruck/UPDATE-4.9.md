# FEHLDRUCK 4.9 · Dynamische Spielwelt

Am Zürcher Tramhalt zeigt der Windsack, aus welcher Richtung der Regen kommt. In der Waschküche kannst du die Druckleitung treffen. Der Dampf nimmt den Wachen sieben Sekunden lang die Sicht durch die Wolke. Schiesst eine Wache dagegen auf das Regal, hinter dem du stehst, warnt dich ein Riss vor dem nächsten Treffer. Schwere Treffer können die Deckung sofort zerstören.

## Die 13 Schauplätze in Spielreihenfolge

Jede Zeile nennt die vier neuen Anlagen der Karte. Die letzte Spalte zählt weitere zerstörbare Objekte wie Kisten, Regale, Paletten, Kulissen und Skiständer.

| Kapitel | Wetter | Anzeige | Lüfter | Druckleitung | Windmast | Weitere Objekte |
| --- | --- | --- | --- | --- | --- | ---: |
| 01 Zürich | Nachtgewitter | Briefkästen im EG | Drucksaal | Waschküche | Tramhalt | 40 |
| 02 Kloten | Schauer auf dem Vorfeld | Abflughalle | Werkstatt | Sortierband | Vorfeld | 26 |
| 03 Mittelland | Gewitter und Dunst | Gastraum | Servicehalle | Werkhof | Parkfelder | 12 |
| 04 Meggen | Starkregen und Donner | Entrée | Haustechnik | Doppelgarage | Waldtor | 23 |
| 05 Luzern | Frühnebel und Regen | Alte Markthalle | Seehangar | Kühlraum | Kornmarkt | 24 |
| 06 Vierwaldstättersee | Seewind und leichter Regen | Flughalle | Segelmacherei | Werkbank | Kaimauer | 13 |
| 07 Schöllenen | Böen und Schauer | Festungstor | Werkbude | Materiallager | Steinbrücke | 11 |
| 08 Adlerauge | Schneeschauer | Werkzeugausgabe | Wartungsraum | Pumpenraum | Lieferhof | 4 |
| 09 Réduit | Schneefall am Portal | Kantine | Maschinensaal | Pumpenraum | Bergportal | 23 |
| 10 Oberalp | Schneetreiben und Passnebel | Empfang | Talstation | Betriebsraum | Dorfplatz | 30 |
| 11 Schattenried | Gewitter am Flugfeld | Nordhalle | Westhangar | Prüfplatz | Rollweg | 9 |
| 12 Thun | Uferwind und Regen | Personalgang | Montage | Prüfstand | Messstrecke | 17 |
| 13 Bern | Aufklaren und leichter Regen | Publikumsfoyer | Setzerei | Schaltraum | Dachterrasse | 10 |

## Wetter und Geräusche

- Jede Karte hat einen eigenen Wetterzyklus von 91 bis 155 Sekunden. Wind, Wolken, Fernsicht, nasser Asphalt und Niederschlag folgen der gespeicherten Spielzeit. Dächer und geneigte Tunneldecken halten den Niederschlag ab.
- Im Gewitter hellt sich der Himmel sanft auf. Nach rund 2,7 Sekunden setzt der Donner ein. Regen und Wind sind in Gebäuden gedämpft. Am Mast hörst du das Tuch schlagen, Regen prasseln oder Schnee vorbeiziehen.
- Die Anzeigetafel wechselt mit einem hörbaren Relais zwischen zwei örtlichen Meldungen. Ab Alarmstufe 2 zeigt sie eine Warnung. Ein Treffer legt die Anzeige still. Beim Lüfter enden Rotation, Surren und Lagergeräusch. Eine getroffene Leitung zischt, bis der Druck abgebaut ist.
- Über sieben Plätzen und Ufern kreisen kleine Vogelschwärme. Bei reduzierter Bewegung entfallen Vogelflug, sichtbarer Niederschlag und die Gewitteraufhellung. Die Einstellung gegen Lichtblitze unterdrückt die Aufhellung ebenfalls. Auf Mobilgeräten und bei niedriger Detailstufe entfallen die Vögel und Tropfenringe, und es fallen weniger Niederschlagspartikel.

## Prüfungen

Im Verzeichnis `fehldruck` ausführen.

```sh
node tests/update49.mjs
node tests/update49-bild.mjs
node tests/alpenrot-wetter.mjs
node tests/swiss-welt.mjs
node tests/level-ortswege.mjs
node tests/update47.mjs
node tests/update48.mjs
```

Die beiden neuen Tests prüfen alle 13 Karten mit Schusslinien zu den 52 Anlagen und den 242 weiteren Objekten, Trefferstufen, gespeicherten Schäden, Geräuschen und den zugehörigen 3D-Zuständen. Der Bildtest arbeitet mit der lokalen Three.js-Version ohne GPU. Der zusätzliche Browsercheck mit WebGL und die Prüfung älterer Kontrollpunkte ergänzen diese Tests. Der vollständige Kampagnendurchlauf ist für 5.0 vorgesehen.
