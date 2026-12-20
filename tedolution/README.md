# TEDOLUTION – THE LAST CRUSADE

**Operation Letztes Licht** · Third-Person-Action für Erwachsene · Nassfutter Studios

[Spiel starten](index.html) · [Missionsführer](MISSIONEN.md) · [Waffen, Gegner und Taktik](BALANCING.md) · [Gestaltung](ART_DIRECTION.md) · [Musik und Stimmen](AUDIO.md) · [Entwicklungsstand und Prüfergebnisse](PLAN.md)

[![General Ted vor der belagerten Kathedrale](../assets/thumbnails/720/tedolution.webp)](index.html)

Drei Armeen belagern Aurelis IX. Du führst General Ted von der Landerampe durch die Hauptstadt bis an die Orbitalgeschütze. Martin hält das Feld unter Feuer, Diana stösst in die feindlichen Reihen vor, Lara markiert Ziele. Alle drei kämpfen selbständig. Nach dem Sieg kannst du auf drei Schauplätzen im Hordenmodus antreten.

## Starten

Auf der Website unter **Action & Kampf** die Karte **TEDOLUTION** öffnen. Alternativ direkt `tedolution/index.html` unter der Adresse der Website aufrufen. Das Spiel lädt Three.js, die Studioporträts, JavaScript-Module sowie Sprach- und Orchesterbank vom selben Host. Es braucht WebGL 2 und einen aktuellen Browser. Für den Ton einmal klicken, tippen oder eine Taste drücken.

Für eine lokale Kopie im Stammverzeichnis von `spasswebsite` ausführen und [das Spiel öffnen](http://127.0.0.1:8000/tedolution/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Die Modulversion benötigt HTTP. Für einen Doppelklick-Start lässt sich zusätzlich mit Python und esbuild eine Einzeldatei erzeugen. Der folgende Aufruf legt sie im übergeordneten Verzeichnis neben dem Checkout ab. Der Rücklink setzt den Ordnernamen `spasswebsite` voraus.

```sh
python tedolution/tools/offline.py ../TEDOLUTION.html --back spasswebsite/index.html
```

Die Einzeldatei enthält das Spiel, die Bilder, das lokale Three.js samt Lizenztext und die Funk- und Orchesteraufnahmen. Das Bauen ist für GitHub Pages überflüssig. Speicherstände der Datei und der Website sind getrennt. Browser können die Speicherung unter `file:` einschränken.

## Waffen und Gegner

[Die neuen Waffen und Auftritte](UMSETZUNG.md) sind in Kampagne und Hordenmodus verfügbar. Die drei Auftrittsfilme gehören zur Kampagne. Mit **V** wechselst du die Schulter. Vor einer Wand senkt Ted den Lauf. Ziele beim Hervortreten erst, wenn die Mündung frei ist. Nahe Ausrüstungsnamen blenden sich beim Zielen aus.

Unter **Einstellungen → Kameraerschütterung** lässt sich der Kamerastoss bis auf null reduzieren. Die Waffenbewegung, der Einschlag und die Flugbahn bleiben sichtbar. Eine Raute am Fadenkreuz bestätigt einen Schildtreffer, ein Stern eine gebrochene Platte. Der Doppelkreis kennzeichnet einen getroffenen offenen Kern. Die darüber eingeblendete Schwachstelle gilt nur für die Dauer der Öffnung.

## Erster Einsatz

Wähle **Ausrüstung**, drehe Ted durch Ziehen und prüfe mit **Vorführen** die aktive Waffe. Mit **Waffen vergleichen** stellst du die gewählte Waffe einer zweiten gegenüber. Türkis markiert den günstigeren Wert. Über die Schaltfläche unter der Tabelle rüstest du die zweite Waffe direkt aus. Judicator, Sentinel und Requiem sind die Startausrüstung. **Neue Kampagne** bietet die Stufen Rekrut, Veteran, Elite und Kommandant. Veteran ist die Voreinstellung.

Orientiere dich an der Raute und der Entfernung. Bei einer Verteidigung musst du im markierten Kreis bleiben. Der kreisförmige Warnhinweis kündigt einen parierbaren Angriff an. Weiche beim gezackten Zeichen aus. Bei einem angeschlagenen Gegner erscheint die Aufforderung zum Finisher. Setze den letzten Treffer gegen Kommandanten selbst. Konsolen verlangen eine eigene Eingabe aus kurzer Distanz.

| Aktion | Tastatur und Maus | Standard-Gamepad |
| --- | --- | --- |
| Laufen, sprinten | WASD, Umschalt | Linker Stick, Stick drücken |
| Blick, Schulter wechseln | Maus, V | Rechter Stick, Stick drücken |
| Blickhöhe zurücksetzen | X | Automatisch beim Laufen |
| Zielen, feuern | Rechte, linke Maustaste | LT, RT |
| Hauptwaffe, Pistole, Klinge | 1, 2, 3 | Steuerkreuz links oder rechts, Y wechselt die Schusswaffe |
| Nahkampf, nachladen | F, R | B, X |
| Blocken oder parieren, ausweichen | Q, Leertaste | LB, A |
| Granate, Schutzimpuls | G, C | RB, Ansicht |
| Kiste, Konsole, Finisher, Wiederbelebung | E | Steuerkreuz oben |
| Medikit | H | Steuerkreuz unten |
| Pause und zurück | Esc | Start, im Menü auch B |

Beim Ausweichen entscheidet der erste Tastendruck über Schritt oder Rolle. Im Sprint rollt Ted in die eingeschlagene Richtung. Du kannst Umschalt loslassen, dich mit der Kamera zum Gegner drehen und am Ende sofort kontern. Aus dem Stand weicht Ted rückwärts aus.

Laufe mit mehr als 40 % Stickausschlag auf eine niedrige Barriere zu. Ted stützt sich ab, wenn hinter der Kante Platz für die Landung ist und der Weg über die Deckung frei bleibt. Halber Ausschlag reicht. Beim Aufsetzen kannst du wieder angreifen, ausweichen oder einen Kameraden aufrichten.

In jedem Kapitel gibt es zwei [erhöhte Seitengebäude](world/README.md) mit Waffenkisten. Ein hellblaues Gewehr markiert eine Waffe, ein grünes Kreuz ein Sanitätspaket. Die gelben Patronen stehen für Munition und eine Granate, violette Platten für Rüstung. Geh in Reichweite und drücke **E** oder tippe auf die Raute. Ted wechselt bei einem Waffenfund direkt auf die neue Waffe. Du kannst durch Seitentüren ausweichen oder einen Weg durch die brüchigen Mauern schiessen.

Im Querformat links ziehen und rechts wischen. Die Zielscheibe feuert, das Visier rechts oben legt die Waffe an. Die Klinge schlägt zu, der Schild pariert und die Raute bedient das aktuelle Ziel. Laufen, Blick und Aktion besitzen getrennte Pointer. Unter **Einstellungen** sind Linkshändigkeit, Grösse, Deckkraft, Abstand zum Rand, Empfindlichkeit, Zielhilfe, automatisches Nachladen und Sprinten einstellbar. Über **Einstellungen → Touch-Tasten anordnen** lässt sich jede der elf Tasten ziehen. Mit **↕** versetzt du die Menüleiste. **Speichern** übernimmt das Layout in dein Profil. **Abbrechen** stellt die bisherige Anordnung wieder her. Mit **Standard** und anschliessendem Speichern setzt du die Tasten zurück. Grafikstufen werden beim nächsten Gebietsaufbau übernommen. Untertitel, Musik, Funkstimmen und Effekte haben getrennte Regler bzw. Schalter.

## Spielstand

`localStorage` enthält unter `tedolution.v1` die Einstellungen, Ausrüstung, den letzten Kampagnenkontrollpunkt, Abschlüsse, Bestzeit, Abschüsse aus Siegen und höchste überstandene Hordenwelle. Der erste Kontrollpunkt einer neuen Kampagne ersetzt die vorherige. Beim Fortsetzen werden Trupp, Waffenbestände, Missionsziel, bereits geleerte Kisten und eingestürzte Bauteile vom letzten Kontrollpunkt geladen. Ein laufendes Gefecht startet am gesicherten Ziel neu. Es gibt keinen Serverabgleich. Bei gesperrtem Speicher bleibt der Fortschritt bis zum Schliessen im Arbeitsspeicher.

Der reguläre Sieg schaltet die Horde dauerhaft für dieses Browserprofil frei. Jede fünfte Welle bringt einen Boss. Nach einer Welle wählst du eine von drei Verbesserungen sowie auf Wunsch andere Waffen. Ein neuer Hordeneinsatz beginnt ohne diese Verbesserungen. Er lässt den Kampagnenkontrollpunkt erhalten. **Missionsrekorde** zeigt für jede Arena die beste und die letzte Runde sowie die Gesamtwerte. Die Wertung findest du in der [Missionsführung](MISSIONEN.md).

## Aufbau und Entwicklung

| Einstieg | Aufgabe |
| --- | --- |
| [index.html](index.html), [style.css](style.css), [main.js](main.js) | Start, Menü, Zustandswechsel, Zeit, Filmsequenzen, Rüststation und Rekorde |
| [input.js](input.js), [hud.js](hud.js), [storage.js](storage.js) | Eingaben, Anzeigen, Warnungen und versioniertes Profil |
| [render.js](render.js), [Welt](world/README.md) | Schulterkamera, Sichtschutz, Instanzen, Effekte, Vorladen und adaptive Auflösung |
| [Effekte](effects/README.md), [Regie](direction.js) | Stürze und abgelöste Panzerplatten, Waffenfeuer, Explosionen, Sprechbewegungen und Kamerafahrten |
| [Bergung](supplies.js), [Arenen](records.js) | Kisten, Ausrüstung, Einzel- und Gesamtwertungen |
| [Figuren](characters/README.md) | Modelle, Gesicht, Skelett, Waffen, Umhang und Bewegungszustände |
| [Gefechte](combat/README.md), [mission.js](mission.js) | KI, Bewegung, Kontakte, Geschosse, Missionsfortschritt und Wellen |
| [Ton und Quellen](AUDIO.md), [audio.js](audio.js), [soundscape.js](soundscape.js), [radio.js](radio.js) | Orchester, Servomotoren, Waffenklang, Funk und lokale MP3-Bänke |
| [debug.js](debug.js) | Entwicklungsmenü, Modell- und Lastprüfung |

[Entwicklungsansicht](index.html?dev) mit **F2** öffnen und mit **F3** die Messwerte umschalten. [Direkt zum Kathedralenplatz](index.html?dev&chapter=1). Die URL verwendet Kapitelnummern ab 0. Im Menü lassen sich Mission und Ziel, Figuren, Bewegung, Waffe, Rüstung, Ton, Zeitlupe, Unverwundbarkeit, Kameraseite, Kollisionskörper, Wege und Gegnerzahl prüfen. Das Entwicklerprofil lebt nur im Arbeitsspeicher. Im normalen Betrieb gibt es keine globale `ted`-Schnittstelle.

[PLAN.md](PLAN.md) enthält die ausführbaren Prüfungen, Messwerte, Grenzen und die noch ausstehenden Abnahmen.
