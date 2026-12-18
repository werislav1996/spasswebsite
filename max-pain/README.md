# MAX PAIN – Martins Montag

[Spiel starten](index.html) · [Bildnachweis und Prompts](BILDER.md) · [Cover](../assets/thumbnails/max-pain.webp)

Überarbeitung vom 18. Dezember 2026 auf Basis des lokalen Commits `eae0a05`. Alle elf Schauplätze und der bereits spielbare Einschub «Der Albtraum» bleiben in drei Akten erhalten. Das ergibt weiterhin zwölf anwählbare Kapitel und einen Epilog.

## Räume, Türen und Fahrzeuge

Die zwölf Kapitel behalten ihre Reihenfolge und die beiden Fortschrittsschritte pro Schauplatz. Die Grundrisse haben versetzte Zugänge, Seitentrakte und verschieden breite Durchgänge. Die Fallakte zeigt die Namen der Bereiche. Einige führen zu zusätzlichen Spuren, andere bieten Deckung oder Raum zum Erkunden.

- In der Wohnung führen die Pfotenabdrücke vom Fenster weg. Neben der Küche stehen Teds Napf und der gestürzte Stuhl. Hinter der beschädigten Tür liegen Bad, Schlafzimmer und Hausflur. Die rote Feuerschutztür führt zum Keller.
- In der Tiefgarage stehen Parkscheinautomat, Technikbereich, Querfahrbahn und die Rampe nach B1 an getrennten Stellen. Untersuche mit E das Ende des linken Reifenprofils vor dem Wagen. Beide Abdrücke beginnen an den Rädern. In Dianas Parkhaus liegt das Handschuhfach am blauen Wagen auf der gegenüberliegenden Seite von Diana.
- Im Imbiss verbinden die Pendeltüren Küche und Gastraum. Kasse, Kühlraum und Lieferhof liegen in eigenen Bereichen. Die U-Bahn besitzt einen Schalterbereich und ein Fundbüro. Im Hotel stehen das Gästebuch am Empfang und der Koffer im Gästezimmer. Treppe, Balkon und Lift führen auf die Terrasse.
- Garderobe, Tanzfläche, WC und Backstagebereich gliedern den Nachtclub. Ins Parkhaus fährt Querverkehr durch Wandöffnungen. Der zweite Lieferwagen bremst auf dem oberen Deck vor Figuren. Ein seitlicher Durchgang bleibt bei geschlossenem Rolltor frei.
- Der Albtraum verengt sich zwischen gestaffelten Eiswänden. Im Lager führen Wege zwischen Packerei, Verlad und Zollbüro hindurch. Laras Büro hat ein Archiv und einen Konferenzraum. Im Turm steht der Tresor neben dem Dachzugang. In der Zentrale liegen Personalabteilung und Betriebsküche vor dem letzten Doppelflügel.

Die Türrahmen bleiben stehen. Die Flügel schwingen oder fahren seitlich in den Rahmen, Rolltore ziehen ihre Lamellen nach oben. Bei normalen Durchgängen schaltet die Spiellogik den Weg beim Öffnungssignal frei. Die kurze Animation läuft danach weiter. Die Kollisionsprüfung behandelt den Durchgang als Ganzes. Griffe, Lamellen und der Schwenkbereich bleiben dabei frei. Aufzüge verbinden weiterhin feste Haltepunkte. Die beiden ermittelbaren Reifenprofile gehören zu geparkten Fahrzeugen. Vorbeifahrende Fahrzeuge zeichnen keine fortlaufenden Spuren.

## Start und Spielziel

`max-pain/index.html` in einem Browser mit WebGL 2 öffnen. Alternativ im Wurzelordner der Website `python -m http.server 8000 --bind 127.0.0.1` ausführen und [die lokale Spielseite](http://127.0.0.1:8000/max-pain/) öffnen. Alle Laufzeitdateien liegen im Repository. Es gibt keinen Build-Schritt. Der Ton beginnt nach der ersten Benutzeraktion. „Beenden“ führt zum Spielekatalog.

Im ersten Zimmer steht der Kühlschrank schräg links. Untersuche ihn mit E, sieh dir die Pfotenabdrücke beim Fenster an und sprich mit Ted. Eine der beiden letzten Spuren genügt für den Anrufbeantworter. Öffne mit Tab die Fallakte. Auf dem Plan stehen ein Dreieck für Martin, ein roter Ring für das Ziel und blaue Punkte für zusätzliche Spuren. In der Welt sind Ziele weiss, weitere Spuren blau und Geheimnisse gold markiert.

Auf Martins Ermittlungsboard zwei Karten auswählen. Ein falscher Vergleich ist folgenlos. Ein passendes Paar deckt einen Zusammenhang auf, füllt die Zeitreserve und kann einen Weg oder eine Abkürzung öffnen. Die Belege der laufenden Ermittlung bestimmen den Fortschritt. Im Ermittlungsarchiv der Fallakte lassen sich auch Funde früherer Läufe nachlesen. Die Fallakte pausiert die Welt.

| Aktion | Tastatur und Maus | Touch |
| --- | --- | --- |
| Bewegen | WASD, Umschalt zum Sprinten, Alt zum Gehen | Linker Stick, bis an den Rand zum Sprinten |
| Zielen und feuern | Maus und linke Taste, alternativ Pfeile und Eingabe | Rechts wischen, Feuer halten und ziehen |
| Freie Zeitlupe | T antippen, zum Ausschalten nochmals T | Zeit antippen |
| Kurze Zeitlupe | Rechte Maustaste halten | In den Optionen «Zeitlupe halten» wählen und Zeit gedrückt halten |
| Hecht | Richtung und Leertaste, ohne Richtung vorwärts | Stick und Hecht |
| Sprung auf die Füsse | G aus Stand, Lauf oder Sprint | Sprung |
| Schulterrolle | Y oder Z, auch C zum Ducken und dann die Hechttaste | Rolle |
| Bodenposition | Feuer hält die Lage, Bewegung oder Hechttaste richtet Martin auf | Feuer, dann Stick oder Hecht |
| Waffe und Nachladen | Mausrad, Ziffern für die ersten zehn Waffen, B für alle mitgeführten Waffen, R | Waffe, Akte → Waffen und Laden |
| Optik | X bei Prisma und beiden Präzisionsgewehren | Optik |
| Interaktion und Heilung | E und F für Espresso | Hand und Kreuz |
| Kamera | Q wechselt die Schulter, V zeigt Martin von vorn | Wischen zum Zielen |
| Fallakte und Pause | Tab und Esc | Akte und Pause |

**Optionen und Uhr.** «G und Leertaste tauschen» legt den Hecht auf G und den normalen Sprung auf die Leertaste. Im Ducken rollt Martin dann mit G. «Zeitlupe halten» gilt für T und die Touch-Taste. Die rechte Maustaste wirkt unabhängig. «Zeit an» bleibt beim Hecht sichtbar, solange die manuelle Anforderung besteht. Bei «Leer» erst loslassen und nach dem Auffüllen neu anfordern. Pause, Fallakte, Fokusverlust, Tod, Laden und Kapitelwechsel löschen Eingaben. Die beiden Optionen bleiben gespeichert.

Die Welt läuft mit 120 festen Schritten pro aktiver Echtzeitsekunde. Pro Schritt gilt genau eine Zeile, von oben nach unten. Die Statistik zählt aktive Spielzeit und die tatsächlich verbrauchte freie Zeitlupe getrennt.

| Vorrang | Welt und Missionsfristen | Martin und Waffen | Verbrauch pro Echtzeitsekunde |
| --- | ---: | ---: | ---: |
| Spezialeffekt oder Schlusskamera | 0,14 | 0,58 | 0 |
| Hecht im Flug | 0,235 | 0,62 | 0 |
| Freie Zeitlupe | 0,30 | 0,72 | 22 |
| Normal | 1 | 1 | 0 |

Der normale Sprung erreicht auf der Ebene rund 0,8 m. Nur ausdrücklich tragfähige Hindernisse wie die gelbe Sperre lassen sich überspringen. Die letzten 100 ms vor dem Aufsetzen können eine Folgeaktion aufnehmen. Die Rolle dauert 0,51 s in Martins Zeit. Die Uhr zeigt den anfänglichen Schutz von 0,21 s und danach die verwundbare Erholung. Während der Rolle kann Martin nicht schiessen.

Die vier Schwierigkeitsgrade ändern gegnerische Präzision, Feuerpausen und Schaden. In den Optionen ist die filmische Kamera für den letzten Gegner standardmässig ausgeschaltet. Sie bleibt bei reduzierter Bewegung deaktiviert. Gehen, Zielen mit der Maus, ein neuer Klick oder ein Sprung beenden die Kamerafahrt.

## Waffen und Sonderakten

Die Ausrüstung wächst im Lauf der Geschichte. Die bisherigen zwölf Waffen behalten ihre Kennungen 0 bis 11. Das Arsenal umfasst 26 Profile. Schläger und Rohr prüfen kurze Schläge gegen Körper und Hindernisse. Pistolenpaare und Doppel-MP wechseln die Hand. Die Prisma-MP vergrössert 1,8-fach, das Präzisionsgewehr vierfach und der Halbautomat dreifach. G79 und bisheriger Granatwerfer haben unterschiedliche Magazine. Impulswürfel wirken beim Aufprall, Glutkugeln hinterlassen eine vier Sekunden brennende Zone. Ein leeres Magazin lässt sich mit R oder der Feuertaste nachladen. Bei erschöpften Reserven aller Schusswaffen gibt es Pistolenmunition.

<details>
<summary>Versteckte Belohnungen pro Lauf</summary>

- Drei Geheimnisse schalten Martins Burgerwerfer frei.
- Für Dianas Feierabend die Kamera und ihre Aussage im Parkhaus vergleichen und das Handschuhfach finden.
- Fünf aufgeklärte Zusammenhänge bringen Teds Dosenwerfer.
- Zehn Geheimnisse und acht Vergleiche schalten Die letzte Bestellung frei.

</details>

Die Herausforderungen beginnen in der Wohnung. Der Zeitmodus wird am Ende der Kampagne frei und zählt aktive Zeit inklusive Zeitlupe, ohne Menüs und Comics. Ein gelöster Vergleich öffnet «Doppelter Einsatz» mit einer oder zwei Standardpistolen. Drei verschiedene Geheimnisse im Archiv öffnen «Schwarzer Kaffee». Dort gibt es innerhalb eines Kapitels keine Heilung. Automaten füllen die Zeitreserve.

Ein neuer Lauf oder eine Kapitelwiederholung ersetzt den automatischen Kontrollpunkt. Die drei manuellen Plätze bleiben erhalten. «Kapitel neu starten» setzt die Statistik auf den Kapitelbeginn zurück. Bei gesperrtem oder vollem Browserspeicher bleiben Spielstände nur in der Sitzung.

## Kapitel und Suchanker

| Akt | Kapitel | Schauplatz und spielerische Besonderheit |
| --- | --- | --- |
| I | 01 Die Wohnung | Auf dem Teppich Bewegungen ausprobieren, dann Kühlschrank, Ted oder Wachs und Anrufbeantworter untersuchen. |
| I | 02 Die Tiefgarage | Motor und Lichtkegel warnen vor dem Querverkehr. Über die Fahrbahn hechten oder hinter den Säulen die gelbe Sperre überspringen oder umlaufen. Reifenprofil und Parkschein vergleichen. |
| I | 03 Der letzte Imbiss | Tisch vier als Deckung nutzen oder die innere Scheibe rechts zum Kühlraum zerschiessen. Bon 441 mit der Kasse vergleichen und durch den Hof gehen. |
| I | 04 Die U-Bahn | Billett und Abfahrtsuhr öffnen nach dem Halt den ersten Ausstieg rechts. Am Perron nordwärts laufen oder im Wagen dem Kurier folgen. Beide Wege führen zu Notbremse und Hotelschlüssel. |
| II | 05 Hotel Edelweiss | Auf dem Westbalkon die Deckung des schweren Gegners umgehen. Schlüsselbrett und Gästebuch schalten den Personalaufzug zur Dachbar frei. |
| II | 06 Der Nachtclub | Der Bass warnt vor dem nächsten Lichtwechsel. Links hinter der Bar zum Mischpult vorstossen und dort bleiben oder den Takt entschlüsseln. |
| II | 07 Dianas Parkhaus | Kamera zwei Weltsekunden beobachten und Standbild sichern. Nach dem Dosenfund zählen zwölf Lampen bis zum Torschluss herunter, falls der Vergleich fehlt. Links bleibt der Fluchtweg frei. |
| II | 08 Der Albtraum | Im Spiegelgang zwischen den Engstellen quer hechten. Stehen bleibende Eissplitter zeigen den Zeitbruch am Schalter. |
| III | 09 Das Lagerhaus | Zwischen den Bändern die Seite wechseln, die rote Fracht verfolgen und mit dem Frachtbrief abgleichen. |
| III | 10 Laras Bürokomplex | Im Archiv durch die Trennscheibe eine neue Schusslinie öffnen. Mails prüfen, Lift rufen, mit E zur Konferenzetage fahren. |
| III | 11 Der Turm der Geschäftsleitung | Direkt über den markierten Steg oder links hinter den Lüftern zur Antenne. Drei Weltsekunden übertragen, mit Signatur aus Funk und Protokoll eine. Über 3,1 m Abstand bricht die Übertragung ab. |
| III | 12 Der letzte Bissen | In der Betriebsküche wieder einen Tisch umwerfen. Haupt- und Hilfssicherung vergleichen, um die Wachmaschine stillzulegen. Durch die Doppeltür zum Epilog. |

### Tisch vier nachspielen

1. Mit E den Koch befragen und am Grill links Bon 441 holen. Rechts durch die Pendeltür gehen. An der Schwelle T antippen. Der erste Schütze kann die nahe Flasche treffen, wenn Martin dort bleibt und die Sicht frei ist.
2. Die Pistole mit 1 wählen. Auf dem ersten freien Querstreifen des karierten Bodens nach links laufen. Gerade in den Gastraum schauen, mit D und Leertaste nach rechts hechten, im Flug auf die Platte unter der roten 4 zielen und schiessen.
3. Hinter die Platte rutschen, rechts an der Kante vorbeifeuern und mit Leertaste aufstehen. «Zeit an» bleibt stehen, bis T erneut gedrückt wird oder die Reserve leer ist. An der Kasse E drücken, in der Fallakte Bon und Kasse verbinden und zum Hof gehen. Der Weg durch die Scheibe rechts funktioniert ohne Hecht und Zeitlupe.

### Speicherformat

`nassfutter.maxpain.v1`, `version: 1`, automatischer Kontrollpunkt und drei manuelle Plätze bleiben erhalten. Neue Zustände tragen `state.edition = 4`. Die Reihenfolge bestehender Blöcke und Gegner bleibt stabil. Die neue Wagenwand verwendet die alte ID für ein Teilstück, zusätzliche Körper folgen am Ende. Bei älteren Ständen stammen feste Koordinaten aus dem neuen Grundriss. Bewegliche Objekte behalten zulässige Positionen. Beschädigungen, Spuren, Gegner, Munition, Timer und Fortschritt werden übernommen. Die Migration prüft Platz und Erreichbarkeit für Martin und aktive Gegner. Bei Konflikten sucht sie eine freie, zur Phase passende Position.

Pose, Fluggeschwindigkeit, Restzeit des festen Takts, Schutzzeit, Türöffnung, Geschosse, Feuer und kippende Objekte gehören zum Spielstand. Schalter, gehaltene Eingaben, Aktionspuffer, Partikel, Ton und Schlusskamera starten beim Laden nicht erneut. Die gespeicherte Waffenoptik ist unabhängig vom Zeitwunsch.

### Code und Daten

| Datei und Suchanker | Aufgabe |
| --- | --- |
| `../index.html` · `data-game="max-pain"` | Stabile Karte unter Action & Kampf mit eigenem Cover. |
| `story.js` · `chapters`, `cases`, `interludes`, `recordings` | Drei Akte, Belegtexte, Gesprächspaare, neun zusätzliche Comicbilder und Zuordnung der fünf aufgezeichneten Nachrichten. |
| `maps.js` · `MP_FLOORPLANS`, `build`, `MP_EDITION4`, `MP_ROUTES` | In `MP_ARCHITECTURE` verbinden `divide`, `bay` und `terminal` die Durchgänge mit Wandflanken und Stürzen. `profile` leitet das Reifenpaar von der Achse ab. `display` setzt kleine Belege auf Möbel. Neue Kollisionskörper folgen hinter den alten Objekt-IDs. |
| `game.js` · `MP_CLOCKS`, `MP_DIVE`, `MP_FOOTING`, `MP_TABLE`, `MP_SWEEP` | Fester Takt von 1/120 s mit Restzeit. Weltfaktor 0,30 in Zeitlupe, 0,235 im Flug und 0,14 bei Sondereffekten. Martins Bewegungs- und Waffenfaktoren betragen 0,72, 0,62 und 0,58. Zielsteuerung bleibt direkt. Projektile prüfen das gesamte Bewegungssegment. |
| `game.js` · `required`, `blocked`, `compare`, `environment`, `MP_TACTICS`, `MP_FLOW` | Missionsbedingungen je Schauplatz, Geräuschsuche, Sicht, Deckung, Türen, Verfolgung, Endgegner einer Begegnung und feste Wachgruppen. |
| `game.js` · `guns`, `melee`, `fire`, `damage`, `impact`, `bullets` | Trefferzonen, Waffen, Geschosse, Flächenwirkung und Objektreaktionen. Grenzen von 128 Partikeln, 48 Einschlägen und sechs Brandstellen. |
| `actors.js` · `hardware`, `MP_RIG` | Eigene Waffenanbauten, Gelenke, Mantelschösse, Rückstoss je Hand, Trefferposen und gemeinsame Übergänge mit der Trefferbox. |
| `view.js` · `kitFor`, `effectPool`, `MP_ROUTE_LIGHTS`, `MP_PRACTICALS`, `MP_SHOULDER`, `draw` | `passage`, `fittings` und `floorMap` zeichnen Türtypen, Treppen, Fahrwege, Bodenbeläge und Details. Instanzen, bewegliche Objekte, Sichtprüfung und Kamerafahrt, Optiken und Geschosse. |
| `main.js` · `MP_BINDINGS`, `MP_CASE_MAP`, `MP_HUD`, `input`, `action`, `clear` | Comicmontagen, Fallakte mit Lageplan, Belegvergleich, Waffenwahl, Sonderakten und Touchsteuerung. |
| `main.js` · `readable`, `persist`, `load` und `game.js` · `snapshot`, `restore` | Laden älterer Stände und Wiederaufnahme in Edition 4, einschliesslich der laufenden Flugbahn. Details im Abschnitt [Speicherformat](#speicherformat). |
| `sound.js` · `MP_SCORE`, `tick`, `pass`, `effect`, `shot` | Eigene Klavier- und Streichermusik, Clubwechsel, Funk, Alarm und Waffengeräusche. [Nachrichtendatei](art/messages.js) mit synthetischer deutscher Telefonstimme. Die Windows-Erzeugung über [max-pain-messages.ps1](../tools/max-pain-messages.ps1) benötigt Microsoft Hedda Desktop und Node. Im Spiel genügt Web Audio. |
| `../tools/max-pain-offline.cjs` | Erzeugt `art/offline.js` nach Änderungen an Cast-, Stadt- oder Wandtexturen. Nur der Dateistart benötigt diese Texturkopie. |

### Bezug zum vorhandenen Code

Die Website liefert Three.js r180 aus `assets/cast/three.min.js`. `last-boarding/mobility.js` liefert `boardingStride` für Beschleunigung und Schrittdämpfung. `last-boarding/foley.js` liefert `boardingFoley` für Waffen und Räume. `assets/audio/scene.js` spielt über `TedScene` lokale Ausschnitte aus `assets/audio/clips.js`. Quellen und CC0-Hinweise stehen in [CREDITS.txt](../assets/audio/CREDITS.txt).

Die ursprüngliche Entwicklung berücksichtigte ausserdem die getrennten Bewegungs- und Zielrichtungen in `martin-city/combat.js`, die Stadtansicht in `martin-city/view.js` und `TEDDY_PROJECTILE_PHYSICS` in `callofteddy.html`. Die Segmentprüfung wurde hier um die Höhe erweitert. In Last Boarding dienten `mission.js` und `view.js` als Referenzen für Schleife und Ausrüstung, `sequence.js` für zeitabhängige Szenen, `general.js` für gegliederte Figuren mit Cast-Porträt und `effects96.js` für die Sicht um das Fadenkreuz. Die Flughafenmission und ihre First-Person-Kamera werden nicht gestartet.

Die 3D-Welt ist stilisiert. Kollisionskörper, Mantelbewegungen und Objektimpulse sind vereinfachte Spielphysik. Der Zug fährt hinter einer gesperrten Tür ein und wird beim Halt begehbar. Die Querverkehrsfahrzeuge bremsen vor Figuren. Der zweite Lieferwagen hält an der Ladebucht. Spiegelungen bestehen aus Lichtstreifen, Texturen und Glanzlichtern. Die Bilder und Suchanker zu allen Prompts stehen in [BILDER.md](BILDER.md).

## Verifikation am 18. Dezember 2026

Lokal unter Windows mit Node 24.15.0 und Chrome 159.0.8154.108 über Python und Playwright. Alle Kommandos laufen im Wurzelordner der Website. Die Browserprofile sind isoliert. `PAIN_SHOTS` zeigte für beide Fassungen auf getrennte Verzeichnisse ausserhalb des Checkouts.

| Ausgeführte Prüfung | Ergebnis |
| --- | --- |
| `node tests/max-pain.test.cjs` | Bestanden. Die Eingabesimulation mit aktiver KI auf «Kleiner Hunger» schloss zwölf Kapitel mit 69 besiegten Gegnern, 232 Schüssen und 185 Treffern ab. Separate Tests für Spuren und Geheimnisse isolieren die Begegnungen durch Ausschalten der Gegner. |
| `MP_INPUT_CLOCKS`, `MP_REPLAY` im selben Test | Nach 2,00 s im Stand waren 0,60 Weltsekunden vergangen und 56 von 100 Energie übrig. Geprüft wurden auch Prioritäten, Erschöpfung und Wiederaufladen, Sprungpuffer, Treffer in der Erholung, Speichern beim Fliegen, Rollen, Springen, Glasbruch und Kippen, Treffer an Platte und Kante, gesperrte Durchgänge, Antennenabbruch und Abschaltung der Wachmaschine. |
| Bewegung und Kamera | Acht Hechtrichtungen bei 30, 60 und 120 Hz, Zeitvergleich von 15 bis 240 Hz, 1’728 Stichproben an Aussenwänden und 576 im Innenraum bestanden. |
| `node tests/max-pain.architecture.cjs` | 36 gerahmte Durchgänge in 14 Ausführungen, 39 erreichbare Bereiche, 25 zugeordnete Objekte und 648 Kamerawinkel bestanden. Enthält eine Speicherprobe bei laufender Türbewegung. |
| `node tests/max-pain.migration.cjs` | 36 historische Spielstände aus `7677bb4` geladen, geprüft und erneut geladen. |
| `node tests/max-pain.architecture.cjs <Pfad-zur-edition3.json>` | 36 vor dem ersten Umbau im Ausgangscode gespeicherte Zustände aus zwölf Kapiteln und drei Phasen übernommen und erneut geladen. Phase, Inventar, freie Positionen, Zugang für aktive Figuren und unveränderte Eingabedaten geprüft. |
| `python -X utf8 tests/max-pain.browser.py` | HTTP- und Dateistart, 1120 × 630 und 1366 × 768, Touch-Emulation 390 × 844 und 844 × 390, Stick und Feuerziehen, Zeitquellen, Belegung, Fokusverlust, stumm und reduzierte Bewegung bestanden. 101 Zeitpunkte der Rollenpose vermessen, fünf davon als Bild gesichert. Speicherfehler, drei Plätze, Optiken, 26 Waffenmodelle, Archive, elf Übergänge und Epilog geprüft. Die Übergänge verwenden vorbereitete Kapitelenden. Keine Seiten-, HTTP- oder Konsolenfehler gemeldet. |
| `python -X utf8 tests/max-pain.routes.py` | Imbiss über Tisch und Scheibe, Garage über Fahrbahn und Technik, U-Bahn über Wagen und Perron, Turm über Steg und Wartung. Alle acht Wege führten mit aktiver KI und ohne Abschüsse zum Kapitelende. Zusätzlich T zwischen zwei Bildern, Laufen, Feuern, Nachladen, 90°-Drehung im Hecht, Bodenfeuer und Aufstehen. |

Der Routentest schaltet nur die Kapitelauswahl frei und taktet die vorhandene Spielschleife kontrolliert. Er sucht Wege über eine Kopie von Martins Position und bedient Tastatur, Maus und Menüs im Browser. Er versetzt keine Figuren und setzt weder Missionsziele noch Gegnerzustände. Im Imbiss ergaben sich auf freier Strecke 5,875 m Flug und 0,966 m Rutschen, zusammen 6,84 m. Die konkrete Reaktion der Gegner hängt von Position, Zeitpunkt und Schusslinie ab.

### Vergleichsmessung

Derselbe Rechner und Browser, 1120 × 630 Fenster, Qualität 0,65 und 728 × 409 interne Pixel. Pro Szene drei Läufe ab neuem Szenenstart. Nach je 60 Aufwärmbildern mindestens 3 s bis zum nächsten Bildwechsel. Ein Simulationsschritt von 1/60 s pro Bild, Taktsignal über `requestAnimationFrame`. Das 95. Perzentil bezieht sich auf die Abstände zwischen Bildern. Draw Calls sind Mittelwerte pro Bild. Jede Zelle zeigt die drei Läufe in Reihenfolge.

| Szene und Stand | Bilder/s | p95 in ms | Draw Calls |
| --- | --- | --- | --- |
| Lagerhaus · vorher | 59,99 / 60,00 / 60,01 | 16,9 / 17,0 / 16,8 | 69 / 69 / 69 |
| Lagerhaus · nachher | 60,00 / 59,00 / 59,34 | 17,2 / 17,0 / 17,1 | 73 / 73 / 73 |
| Finale · vorher | 60,00 / 60,00 / 60,00 | 16,9 / 16,9 / 16,9 | 55 / 55 / 55 |
| Finale · nachher | 60,00 / 60,07 / 60,01 | 16,9 / 16,9 / 16,9 | 60,07 / 60,07 / 60,07 |

Verglichen wurden der Einstieg ins Lagerhaus und die Betriebsküche mit neun Gegnern und laufend erzeugtem Glas und Rauch bis zum Limit von 128 Partikeln. Die Draw Calls stiegen im Mittel um 5,8 % und 9,2 %. Keine der drei Kennzahlen verschlechterte sich im Mittel um mehr als 10 %. Der Bildtakt um 60 Hz begrenzt die Aussage über Leistungsreserven. Die kurzen Lastfenster des allgemeinen Browsertests sind separat.

**Sichtprüfung.** Sieben Bildpaare mit identischer Kameraposition, Ausrichtung und Qualität zeigen unter anderem die breitere Pendeltür, beide Schützen, das Schild an Tisch vier, den kühlen Seitenraum, den vorderen Wagendurchgang und den Wegweiser zur Wartung. In der Rollenserie blieben Kopf und Pistolenlauf über dem Boden.

**Grenzen.** Die Browserdurchgänge waren automatisiert. Physische Touchgeräte, weitere Browser, eine vollständige menschliche Kampagne, jede Schwierigkeits- und Sonderaktenkombination, die subjektive Sprachverständlichkeit und Dauerlast wurden nicht geprüft. Texturen und Offline-Kopie blieben unverändert. Es gab keine Veröffentlichung.

**Ältere Vorschaubilder im Repository.** [Menü](previews/start.jpg) · [Wohnung](previews/chapter-1.jpg) · [Kellertür](previews/keller.jpg) · [Reifenprofil](previews/tread.jpg) · [Dachterrasse](previews/terrace.jpg) · [Sprung](previews/dive.jpg) · [Ermittlungsboard](previews/board.jpg) · [Zug](previews/train.jpg) · [Comic](previews/rain.jpg) · [Touch](previews/landscape.jpg). Mit der Umgebungsvariable `PAIN_SHOTS` schreibt der Browsertest neue Bilder in ein separates Verzeichnis.
