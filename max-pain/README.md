# MAX PAIN – Martins Montag

[Spiel starten](index.html) · [Bildnachweis und Prompts](BILDER.md) · [Cover](../assets/thumbnails/max-pain.webp)

Überarbeitung vom 18. Dezember 2026 auf Basis des lokalen Commits `eae0a05`. Alle elf Schauplätze und der bereits spielbare Einschub «Der Albtraum» bleiben in drei Akten erhalten. Das ergibt weiterhin zwölf anwählbare Kapitel und einen Epilog.

[Deckung und Bodenfeuer](#deckung-und-bodenfeuer-am-20-dezember-2026) · [Hechtsprünge und Missionswege](#hechtsprünge-räume-und-missionswege) · [Abnahme des Raumumbaus](#abnahme-des-raumumbaus) · [Oberflächen und Bildvergleich](#oberflächen-vom-18-dezember-2026) · [Neue Einrichtung und optionale Glocke im Imbiss](#raumgestaltung-vom-18-dezember-2026) · [Prüfung und Vergleichswerte](#prüfung-der-eingerichteten-räume)

## Räume, Türen und Fahrzeuge

Die zwölf Kapitel behalten ihre Reihenfolge und die beiden Fortschrittsschritte pro Schauplatz. Die Grundrisse haben versetzte Zugänge, Seitentrakte und verschieden breite Durchgänge. Die Fallakte zeigt die Namen der Bereiche. Einige führen zu zusätzlichen Spuren, andere bieten Deckung oder Raum zum Erkunden.

- In der Wohnung führen die Pfotenabdrücke vom Fenster weg. Neben der Küche stehen Teds Napf und der gestürzte Stuhl. Durch die private Diele geht es zu Bad, Schlafzimmer und Anrufbeantworter. Hinter der Wohnungstür von 4B liegen Briefkästen, Velos und die rote Kellertür.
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
| Hecht und Überflug | Richtung und Leertaste, ohne Richtung vorwärts. An gelben Bodenstrichen zur Kante hechten. | Stick und Hecht |
| Im Hecht nachlenken | Quer zum Absprung drücken. Nach D + Leertaste führt W tiefer in den Raum und S zurück. | Stick quer zur ursprünglichen Bewegung ziehen. Zum Zielen rechts wischen oder auf Feuer ziehen. |
| Sprung auf die Füsse | G aus Stand, Lauf oder Sprint | Sprung |
| Schulterrolle | Y oder Z, auch C zum Ducken und dann die Hechttaste | Rolle |
| Bodenposition | Feuer hält die Lage. Zum Aufstehen Bewegung neu ansetzen oder die Hechttaste drücken. | Feuer lösen, Stick neu bewegen oder Hecht drücken |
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
| Hecht im Flug | 0,16 | 0,52 | 0 |
| Freie Zeitlupe | 0,30 | 0,72 | 22 |
| Normal | 1 | 1 | 0 |

Der normale Sprung erreicht auf der Ebene rund 0,8 m. Nur ausdrücklich tragfähige Hindernisse wie die gelbe Sperre lassen sich überspringen. Die letzten 100 ms vor dem Aufsetzen können eine Folgeaktion aufnehmen. Die Rolle dauert 0,51 s in Martins Zeit. Die Uhr zeigt den anfänglichen Schutz von 0,21 s und danach die verwundbare Erholung. Während der Rolle kann Martin nicht schiessen.

Der Hecht hält die Blickachse des Absprungs für die Lenkung fest. Maus, Pfeiltasten und Finger bleiben zum Zielen frei. Nach dem ersten Zehntel der Flugzeit wächst der Lenkwinkel in rund 80 ms auf höchstens 10°. Die ersten 15 % des Querausschlags bleiben frei. Loslassen beendet die Kurve, der gewonnene Versatz bleibt. Eine Wand nimmt die blockierte Geschwindigkeitskomponente weg. Gehaltenes Nachlenken zählt beim Landen nicht als neuer Aufstehbefehl. Nach 1,8 Sekunden Ruhe in Martins Zeit steht er selbst auf.

Die vier Schwierigkeitsgrade ändern gegnerische Präzision, Feuerpausen und Schaden. In den Optionen ist die filmische Kamera für den letzten Gegner standardmässig ausgeschaltet. Sie bleibt bei reduzierter Bewegung deaktiviert. Gehen, Zielen mit der Maus, ein neuer Klick oder ein Sprung beenden die Kamerafahrt.

### Schusslinien lesen

Mit **C** geht Martin tief in die Knie. An niedriger Deckung bleiben Kopf und Pistole unten. Prüfe vor dem Schuss, ob auch der Lauf am Rand vorbeikommt. Bei Doppelpistolen kann die eine Hand schon frei sein, während die andere noch die Wand trifft.

Beim Hecht fängt Martin eine enge Ecke mit Arm und Schulter ab. Er gleitet längs der Wand weiter, solange er noch Schwung in dieser Richtung hat. Die Maus oder der rechte Finger führt das Visier schon im Flug. Nach dem Aufsetzen dreht der Oberkörper mit, und der Mantel kommt mit dem Rutschen zur Ruhe. Halte Feuer, um im Liegen weiterzuschiessen.

Die Wache hebt die Pistole beidhändig. Der Läufer wechselt mit der kurzen Jacke und der Kompakt-MP den Winkel und bremst zum Schuss. Schwere Gegner drehen sich langsamer. Beim langen Präzisionsgewehr kündigt ein Reflex den Schuss an. Ein Treffer kann die Behandlung durch den Sanitäter unterbrechen. Die Elite sucht geschützte Schusspositionen. Bei der Wachmaschine erlischt das Visier nach dem Sicherungsvergleich.

Das Anlegen dauert je nach Rolle 0,33 bis 0,71 Weltsekunden. In den letzten 0,10 bis 0,14 Sekunden bleibt der anvisierte Punkt stehen. Dann lohnt sich der Hecht quer zur Schusslinie. Bei verlorener Sicht muss der Gegner neu anlegen. Zwischen zwei gegnerischen Schüssen liegen mindestens 0,24 Weltsekunden. Ein Gegner prüft vor dem Schuss auch die Strecke zwischen Schulter und Lauf. Eine Scheibe zerbricht erst beim Einschlag.

In der Zeitlupe bleiben Raumleuchten am Ort. Die Geschossspur endet am Projektil. Hülse und Splitter drehen sich einzeln. Die Landung verbindet Körperaufprall, Bodengeräusch und Rutschen auf Holz, Kacheln, Beton oder Metall. Bei reduzierter Bewegung entfallen Kameraneigung, Impulszoom und Mündungsblitze. Die Uhr und die Geschossspuren bleiben erhalten.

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
| I | 02 Die Tiefgarage | Motor und Lichtkegel warnen vor dem Querverkehr. Über die Fahrbahn hechten oder hinter den Säulen über die gelbe Sperre hechten, springen oder daran vorbeilaufen. Reifenprofil und Parkschein vergleichen. |
| I | 03 Der letzte Imbiss | Tisch vier als Deckung nutzen oder die innere Scheibe rechts zum Kühlraum zerschiessen. Bon 441 mit der Tagesabrechnung vergleichen und durch den Hof gehen. |
| I | 04 Die U-Bahn | Billett und Abfahrtsuhr öffnen nach dem Halt den ersten Ausstieg rechts. Am Perron nordwärts laufen oder im Wagen dem Kurier folgen. Beide Wege führen zur Abfahrtsperre und zum Fundzettel für den Hotelschlüssel. |
| II | 05 Hotel Edelweiss | Auf dem Westbalkon die Deckung des schweren Gegners umgehen. Schlüsselbrett und Gästebuch schalten den Personalaufzug zur Dachbar frei. |
| II | 06 Der Nachtclub | Der Bass warnt vor dem nächsten Lichtwechsel. Am Mischpult bis zum vierten Balken bleiben oder den Takt mit dem Funkvergleich entschlüsseln. |
| II | 07 Dianas Parkhaus | Kamera zwei Weltsekunden beobachten und Standbild sichern. Nach dem Dosenfund zählen zwölf Lampen bis zum Torschluss herunter, falls der Vergleich fehlt. Links bleibt der Fluchtweg frei. |
| II | 08 Der Albtraum | Im Spiegelgang zwischen den Engstellen quer hechten. Stehen bleibende Eissplitter zeigen den Zeitbruch am Schalter. |
| III | 09 Das Lagerhaus | Zwischen den Bändern die Seite wechseln, die rote Fracht verfolgen und mit dem Frachtbrief abgleichen. |
| III | 10 Laras Bürokomplex | Über die Treppe direkt zur Konferenzetage. Alternativ den Lift mit E rufen und nehmen. Der Vergleich mit Laras Mail hält den Lift unter Beschuss benutzbar. |
| III | 11 Der Turm der Geschäftsleitung | Direkt über den markierten Steg oder links hinter den Lüftern zur Antenne. Drei Weltsekunden übertragen, mit Signatur aus Funk und Protokoll eine. Die Deckung auf dem letzten Dachabschnitt lässt sich wechseln. Der Rückweg über die Bodenmarkierung bricht die Übertragung ab. |
| III | 12 Der letzte Bissen | In der Betriebsküche wieder einen Tisch umwerfen. Haupt- und Hilfssicherung vergleichen, um die Wachmaschine stillzulegen. Durch die Doppeltür zum Epilog. |

### Tisch vier nachspielen

1. Mit E den Koch befragen und am Grill links Bon 441 holen. Rechts durch die Pendeltür gehen. An der Schwelle T antippen. Der erste Schütze kann die nahe Flasche treffen, wenn Martin dort bleibt und die Sicht frei ist.
2. Die Pistole mit 1 wählen. Auf dem ersten freien Querstreifen des karierten Bodens nach links laufen. Gerade in den Gastraum schauen, mit D und Leertaste nach rechts hechten. D lösen und mit W kurz Richtung Tisch lenken. Dabei frei auf die Platte unter der roten 4 zielen und schiessen.
3. Hinter die Platte rutschen. Bleibt die Sicht verdeckt, schlägt der erste Schuss der Wache aus dem Gang in die Platte. Ein Schritt und die vorgezogene Schulter verraten, an welcher Seite sie wieder auftaucht. Rechts an der Kante vorbeifeuern und mit Leertaste aufstehen. «Zeit an» bleibt stehen, bis T erneut gedrückt wird oder die Reserve leer ist. An der Kasse im Büro E drücken, in der Fallakte Bon und Abrechnung verbinden und zum Hof gehen. Der Weg durch die Scheibe rechts funktioniert ohne Hecht und Zeitlupe.

### Speicherformat

`nassfutter.maxpain.v1`, `version: 1`, automatischer Kontrollpunkt und drei manuelle Plätze bleiben erhalten. Neue Zustände tragen `state.edition = 4`. Die Reihenfolge bestehender Blöcke und Gegner bleibt stabil. Die neue Wagenwand verwendet die alte ID für ein Teilstück, zusätzliche Körper folgen am Ende. Bei älteren Ständen stammen feste Koordinaten aus dem neuen Grundriss. Bewegliche Objekte behalten zulässige Positionen. Beschädigungen, Spuren, Gegner, Munition, Timer und Fortschritt werden übernommen. Die Migration prüft Platz und Erreichbarkeit für Martin und aktive Gegner. Bei Konflikten sucht sie eine freie, zur Phase passende Position.

Pose, Fluggeschwindigkeit, Restzeit des festen Takts, Schutzzeit, Türöffnung, Geschosse, Feuer und kippende Objekte gehören zum Spielstand. Edition 4 enthält jetzt zusätzlich Absprungachse, Lenkwinkel, Wandkontakt, laufende Schussvorbereitung und den Zufallszustand für Streuung und KI. Bestehende Objekt-IDs bleiben erhalten. Die Paletten stehen am Ende der bisherigen Blocklisten. Wände, Fenster und Pfeiler verwenden auch beim Laden eines früheren Stands der Edition 4 die aktuelle Geometrie. Schäden bleiben gespeichert. Laufende Überflüge speichern die gewählte Flugbahn und den bereits ausgelösten Überflugton in `p.vault`. Nach der Landung entfällt dieser Eintrag. Auch die gewählte Büroroute, die Sendefrist und ein freigegebener Zollgang überstehen das Laden. Bei früheren Ständen ergänzt das Spiel die fehlenden Lenkinformationen aus Blick, Flugrichtung und Restgeschwindigkeit. Schalter, gehaltene Eingaben, Aktionspuffer, Partikel, Ton und Schlusskamera starten beim Laden nicht erneut. Die gespeicherte Waffenoptik ist unabhängig vom Zeitwunsch.

### Code und Daten

| Datei und Suchanker | Aufgabe |
| --- | --- |
| `../index.html` · `data-game="max-pain"` | Stabile Karte unter Action & Kampf mit eigenem Cover. |
| `story.js` · `chapters`, `cases`, `interludes`, `recordings` | Drei Akte, Belegtexte, Gesprächspaare, neun zusätzliche Comicbilder und Zuordnung der fünf aufgezeichneten Nachrichten. |
| `maps.js` · `MP_FLOORPLANS`, `build`, `MP_EDITION4`, `MP_ROUTES` | In `MP_ARCHITECTURE` verbinden `divide`, `bay` und `terminal` die Durchgänge mit Wandflanken und Stürzen. `profile` leitet das Reifenpaar von der Achse ab. `display` setzt kleine Belege auf Möbel. Neue Kollisionskörper folgen hinter den alten Objekt-IDs. |
| `game.js` · `MP_CLOCKS`, `MP_DIVE`, `steerFlight`, `airPhase`, `MP_FOOTING`, `MP_TABLE`, `MP_SWEEP` | Fester Takt von 1/120 s mit Restzeit, getrennte Flugkorrektur, vertikale Bewegung und Prüfung des gesamten Geschosswegs. |
| `game.js` · `MP_ENEMY_POSE`, `MP_ENEMY_FIRE`, `firingEdge`, `enemyZone`, `fxRandom` | Gemeinsame Mündungsposition, Zielbindung, Deckungswechsel und Trefferreaktionen. Partikel haben eine eigene Zufallsfolge. |
| `game.js` · `required`, `blocked`, `compare`, `environment`, `MP_TACTICS`, `MP_FLOW` | Missionsbedingungen je Schauplatz, Geräuschsuche, Sicht, Deckung, Türen, Verfolgung, Endgegner einer Begegnung und feste Wachgruppen. |
| `game.js` · `guns`, `melee`, `fire`, `damage`, `impact`, `bullets` | Trefferzonen, Waffen, Geschosse, Flächenwirkung und Objektreaktionen. Grenzen von 128 Partikeln, 48 Einschlägen und sechs Brandstellen. |
| `actors.js` · `hardware`, `MP_RIG`, `MP_UNIFORMS`, `MP_COAT`, `pose` | Ausrüstung der sieben Rollen, Gelenke, Mantelschösse, Rückstoss je Hand, Trefferposen und gemeinsame Übergänge mit der Trefferbox. |
| `view.js` · `MP_NOIR`, `MP_SHUTTER`, `MP_SPILL`, `MP_SWING_CAMERA` | Lichtkanten, Farbübergänge, Reflexe und Kameraprüfung an schwingenden Türflügeln. |
| `sound.js` · `MP_PERSPECTIVE`, `bodyLand` und `main.js` · `MP_HUD`, `event` sowie `noir.css` · `.airborne`, `#hint.ground` | Hörbare Zeitwechsel, Bodenklänge, gerichtete Warnung, Uhr und Aufstehhilfe. |
| `view.js` · `kitFor`, `effectPool`, `MP_ROUTE_LIGHTS`, `MP_PRACTICALS`, `MP_SHOULDER`, `draw` | `passage`, `fittings` und `floorMap` zeichnen Türtypen, Treppen, Fahrwege, Bodenbeläge und Details. Instanzen, bewegliche Objekte, Sichtprüfung und Kamerafahrt, Optiken und Geschosse. |
| `main.js` · `MP_BINDINGS`, `MP_CASE_MAP`, `MP_HUD`, `input`, `action`, `clear` | Comicmontagen, Fallakte mit Lageplan, Belegvergleich, Waffenwahl, Sonderakten und Touchsteuerung. |
| `main.js` · `readable`, `persist`, `load` und `game.js` · `snapshot`, `restore` | Laden älterer Stände und Wiederaufnahme in Edition 4, einschliesslich der laufenden Flugbahn. Details im Abschnitt [Speicherformat](#speicherformat). |
| `sound.js` · `MP_SCORE`, `tick`, `pass`, `effect`, `shot` | Eigene Klavier- und Streichermusik, Clubwechsel, Funk, Alarm und Waffengeräusche. [Nachrichtendatei](art/messages.js) mit synthetischer deutscher Telefonstimme. Die Windows-Erzeugung über [max-pain-messages.ps1](../tools/max-pain-messages.ps1) benötigt Microsoft Hedda Desktop und Node. Im Spiel genügt Web Audio. |
| `../tools/max-pain-offline.cjs` | Erzeugt `art/offline.js` nach Änderungen an Cast-, Stadt- oder Wandtexturen. Nur der Dateistart benötigt diese Texturkopie. |

### Bezug zum vorhandenen Code

Die Website liefert Three.js r180 aus `assets/cast/three.min.js`. `last-boarding/mobility.js` liefert `boardingStride` für Beschleunigung und Schrittdämpfung. `last-boarding/foley.js` liefert `boardingFoley` für Waffen und Räume. `assets/audio/scene.js` spielt über `TedScene` lokale Ausschnitte aus `assets/audio/clips.js`. Quellen und CC0-Hinweise stehen in [CREDITS.txt](../assets/audio/CREDITS.txt).

Die ursprüngliche Entwicklung berücksichtigte ausserdem die getrennten Bewegungs- und Zielrichtungen in `martin-city/combat.js`, die Stadtansicht in `martin-city/view.js` und `TEDDY_PROJECTILE_PHYSICS` in `callofteddy.html`. Die Segmentprüfung wurde hier um die Höhe erweitert. In Last Boarding dienten `mission.js` und `view.js` als Referenzen für Schleife und Ausrüstung, `sequence.js` für zeitabhängige Szenen, `general.js` für gegliederte Figuren mit Cast-Porträt und `effects96.js` für die Sicht um das Fadenkreuz. Die Flughafenmission und ihre First-Person-Kamera werden nicht gestartet.

Die 3D-Welt ist stilisiert. Kollisionskörper, Mantelbewegungen und Objektimpulse sind vereinfachte Spielphysik. Der Zug fährt hinter einer gesperrten Tür ein und wird beim Halt begehbar. Die Querverkehrsfahrzeuge bremsen vor Figuren. Der zweite Lieferwagen hält an der Ladebucht. Spiegelungen bestehen aus Lichtstreifen, Texturen und Glanzlichtern. Die Bilder und Suchanker zu allen Prompts stehen in [BILDER.md](BILDER.md).

## Deckung und Bodenfeuer am 20. Dezember 2026

Ausgangsstand im lokalen Arbeitsbaum laut Git-Blobs `game.js` `f3f0278817b7`, `actors.js` `8ff08586593f` und `maps.js` `1e8d0155eb5d`. Die älteren Messreihen weiter unten gelten für ihre jeweiligen Fassungen.

- **Modell und Treffer.** `game.js` bestimmt in `playerPose` Kopf, Brust und Schulter. `actors.js` setzt diese Gelenke in `MP_RIG`. In der Wohnung sank die geduckte Kopfmitte von 1,362 auf 0,903 m, die Oberkante einschliesslich Haaren liegt bei 1,139 m. Der eingesetzte waagrechte Testschuss durch die jeweilige Kopfmitte kostet stehend und geduckt je 9 LP, ebenso der Rumpfschuss auf 0,88 m. Über der Kontur und hinter der Wand sind es 0 LP. Das misst Treffergeometrie, keine KI-Trefferquote.
- **Wiedikon.** Nach dem Rechtshecht bei Takt 220 von 120 Takten pro Sekunde liegt die Körperachse bei x = 5,179 m und die Kopfmitte bei 5,550 m. Vorher waren es 5,395 und 5,991 m. Bis zur Wand bei 5,820 m bleiben an der Kopfkontur 6,33 cm, beim gesamten Versuch mit Schwenk bis zum Aufstehen mindestens 4,32 cm. `MP_CONTACT` prüft die vorgeschobene Schulter, `fitPose` den Platz für den Kopf und `MP_BARREL` jede Mündung. Für die kippende Platte gilt `plateHit`. Die Lauf- und Navigationsradien bleiben gleich.
- **Gefechte.** In der B2-Probe mit gleichem Zielpunkt und Zufallszustand blieben beim Stehen 92,44 LP, beim Hecht und auf dem Fussweg je 100 LP. Der Gegenschuss im Rutschen verursachte 38 Schaden. An Tisch vier traf die Wache zunächst die Platte und schoss nach dem angekündigten Seitenwechsel aus freiem Winkel. `crossfire` und `MP_TABLE_EDGE` nutzen die bestehenden Wachen. Edition 4 speichert auch das Abfangen, den Drehwinkel, die Rutschstrecke und den begonnenen Deckungswechsel.
- **Browser.** Chrome 159 mit WebGL, Tastatur und Maus bei 1120 × 630 sowie emuliertes Touch bei 844 × 390. Lenken, Zielen und Feuern gelangen gleichzeitig. Bei der blockierten rechten Pistole lagen Mündung und Blitz bei x = 5,791 m, der Einschlag bei 5,820 m. Geprüft wurden auch Glocke, Tisch, Kühlraum, Rechnung und Hof sowie Technikgang und Fahrbahn. Der Anmarsch zur B2-Touchprobe lief per Tastatur. Es gab keinen Lauf auf einem physischen Touchgerät.
- **Ton.** Beim harten Stopp und beim Streifen gab es je einen Schulterkontakt. Der Vergleich im Web-Audio-Mischer bei normaler Zeit, Hecht und manueller Zeitlupe ergab über 200 ms Effektivwerte von 0,00121 für Streifen, 0,00610 für den harten Kontakt und 0,02384 für den vollen Landeschlag. Stumm blieb der Pegel null. Eine Hörprobe fand nicht statt.

Vom Website-Stamm aus prüfen `node tests/max-pain.pose.cjs` und `node tests/max-pain.encounters.cjs` die Gelenke, Deckung, Eingabezeiten, Tonereignisse, Spielstände und beide Gefechte. `python -X utf8 tests/max-pain.routes.py pose glocke hecht 3 2` spielt die genannten Browserwege mit Playwright und Chrome nach.

## Hechtsprünge, Räume und Missionswege

Stand vom 18. Dezember 2026. Die Prüfungen unter «Abnahme des Raumumbaus» gelten für diesen Umbau. Die später im Dokument aufgeführten Messreihen zu den Oberflächen und der ersten Einrichtung beschreiben frühere Arbeitsstände.

### Über die gelbe Kante

In Kapitel 2 links in den Technikgang von B2 laufen. An der abgeriebenen gelben Linie die Bewegungsrichtung halten und **Leertaste** drücken. Mit dem linken Stick und **Hecht** geht es auf Touchgeräten ebenso. Die Flugzeitlupe setzt selbst ein. Im Flug quer nachlenken und unabhängig mit Maus oder Finger zielen und schiessen. Nach dem Rutschen kann Martin im Liegen feuern. Mit der Hechttaste steht er wieder auf.

| Kapitel | Hindernis | Höhe | Abstand von der Linie zur Mitte |
| --- | --- | ---: | ---: |
| 02 · Tiefgarage B2 | Gelbe Sperre im Technikgang | 47 cm | 2,30 m |
| 02 · Obere Ebene | Sperre nach der Rampe | 74 cm | 3,00 m |
| 03 · Imbiss | Verzurrte Palette im Lieferhof | 40 cm | 2,30 m |
| 09 · Lagerhaus | Palette im Gang zum Zoll | 43 cm | 2,30 m |

In B2 legt die zweite Wache quer über den Auslauf an. Warte links auf die angehobene Pistole und hechte beim letzten kurzen Innehalten über die 47-cm-Sperre. Dreh dich im Flug zur Wache und feuere im Rutschen mit der Einzelpistole zurück. Zu Fuss führt der Weg links am Pfeiler vorbei und hinter der Kiste geduckt zum Lieferwagen. Beide Wege funktionieren ohne **T**.

Die Markierung dient zur Orientierung. Die Hilfe prüft beim Absprung Anflugwinkel, beide Kanten, Höhe, Decke, Landung und Auslauf. Sie passt den Bogen nur bei passender Bahn an und lässt die gewählte Richtung stehen. Die eigentliche Kollision läuft bei jedem festen Schritt weiter. Auch eine nachträglich versperrte Bahn kann den Hecht stoppen. Auf freier Strecke bleiben Flug und Rutschen unverändert.

Die **85-cm-Sperre** an der Wand, Fahrzeuge, Glas, Türen und Tisch vier erhalten keine Absprunghilfe. Die gelbe Sperre in B2 trägt weiterhin einen normalen Sprung mit **G**. Die Paletten lassen sich zu Fuss umgehen. Alle vier Hechte sind freiwillig.

### Was den nächsten Schritt zeigt

- **Wohnung und Garage.** Küche und Salon gehen in die private Diele mit Bad, Schlafzimmer und Telefon über. Erst die beschädigte Tür von 4B führt auf den gemeinsamen Absatz. Briefkästen, Velos und Kellerpfeil weisen zur Tiefgarage. Dort verbindet ZH 70441 den Parkschein, den Stellplatzplan und die Fahrzeuge mit dem Reifenprofil.
- **Imbiss.** Am Personalzugang sieht Martin die Arbeitszeile. Der Koch weist auf den Bon am Grill. Die Glocke zieht den Läufer von der rechten Route weg. Die doppelte 441 in der Tagesabrechnung führt über die ausgedruckte Abholnotiz zu Gleis 04. Bei der Warenannahme liegt das Rezeptbuch. Die Rollspuren folgen dem Nachschub an den Sitznischen vorbei. Die Kühlwarenklappe ist geschlossen. Zur spielbaren Abkürzung gehört die zerstörbare Scheibe am Kühlraum.
- **U-Bahn bis Parkhaus.** Die Abfahrtsperre und der Fundzettel verknüpfen Wagen vier mit Zimmer 307. Der Koffer im Hotel enthält die Clubkarten. Am Mischpult zeigt der vierte Balken den richtigen Schlag auch ohne Ton. Diana blickt zur Kamera. Nach der Aufnahme weist das Standbild nach P3 West.
- **Albtraum bis Büro.** 4B und Bon 441 kehren im Eis wieder. Im Lager entspricht die Nummer auf der roten Lieferung dem Zollgang. Der richtige Frachtvergleich bewegt die Wachen aus dem Weg. Beschuss kann sie wieder alarmieren. Im Büro führt die Treppe ohne Liftruf zur Konferenzetage. Mit dem Mailvergleich ist auch der Lift unter Beschuss benutzbar.
- **Turm und Finale.** Nach dem Aktivieren der Antenne kann Martin auf den letzten zehn Metern des Dachs die Deckung wechseln. Der markierte Übergang zurück zum Steg unterbricht die Sendung. Mit Signatur genügt eine Weltsekunde, sonst sind es drei. Im Finale führen zwei getrennt abschaltbare Leitungen zur Wachmaschine. Die Betriebsküche greift Tisch vier wieder auf.

Vor dem Alarm schauen Wachen zu ihrem Arbeitsplatz oder zum Zugang. Wo Gefahr die Bedienung sperrt, zählen alarmierte Gegner in Sichtweite bis elf Meter um Martin am Ziel. Entfernte Wachen hinter Wänden sperren die Aktion nicht. Nahe Einschläge bewegen Papier, Flaschen, Tabletts und Pendellampen kurz in Spielzeit. Bei reduzierter Bewegung entfallen das Nachschwingen und die zusätzliche Kamerabewegung im Hecht.

### Geänderte Dateien und Suchanker

| Dateien | Einstieg |
| --- | --- |
| `maps.js`, `floors.js` | `MP_DELIVERY`, `MP_APPROACH`, `takeoff`, `vault` und `support` trennen Hindernis, Absprunglinie und begehbare Oberfläche. |
| `game.js`, `actors.js` | `MP_VAULT`, `planVault`, `clearBody`, `restore` und `MP_CLEARANCE` steuern Bogen, Kollision, Spielstände und angezogene Beine. |
| `game.js`, `story.js`, `main.js` | `MP_WATCH`, `MP_LOCAL_RISK`, `MP_DELIVERY`, `clubBeat`, `sendProgress`, `officeRoute`, `chapters[9].stairs`, `MP_BINDINGS` und `MP_HUD` verbinden Wachverhalten, Dialoge, Wege und Bedienung. |
| `interiors.js`, `kitchens.js`, `locations.js` | `MP_FLAT`, `MP_LANDING`, `MP_STAFF`, `MP_PREP`, `MP_DUPLICATE`, `MP_RECEIVING` und `m.items[1].plate` ordnen Räume und Hinweise einander zu. |
| `index.html`, `scenery.js`, `view.js`, `sound.js` | Das lokale Skript `scenery.js` lädt vor der Ansicht. `MP_WAYFINDING`, `Pain.pendant`, `MP_SIGN_PASS`, `p.vault?.amount`, `MP_SHAKE` in `game.js` sowie `vault`, `channel` und `rattle` in der Tonsteuerung verbinden Bild und Ton. |
| `../tests/max-pain.flight.cjs`, `../tests/max-pain.routes.py` | `garageRun`, `flatHurdle`, `cross` und `hurdle` prüfen die Geometrie und den Weg mit aktiven Gegnern. |
| `../tests/max-pain.missions.cjs`, `../tests/max-pain.test.cjs` | Wachposten, Sicht, Fracht, Treppe und Lift, Mischpult, Sendung und alte Spielstände. Die Erwartungen zu Gegnern am Ziel und zum Verlassen des Dachs folgen den neuen räumlichen Grenzen. |

### Abnahme des Raumumbaus

- Alle acht Node-Prüfungen `tests/max-pain.{surfaces,test,architecture,rooms,flight,tactics,migration,missions}.cjs` bestanden. Der Eingabetest schloss alle zwölf Kapitel mit aktiver KI ab. Die Flugprüfung isoliert die Geometrie und deckt acht Richtungen bei 30, 60 und 120 Hz, Lenken, freies Feuern, niedrige Decken, bewegliche Hindernisse und blockierte Ausläufe ab. In B2 gelangen alle 21 Kombinationen aus Bildrate und Abstand von 2,00 bis 2,60 m in 10-cm-Schritten. Getestet wurden auch die vier tatsächlichen Bodenmarkierungen, Speichern über der Kante und erneutes Laden nach dem Rutschen.
- 108 alte Spielstände wurden geladen und erneut gespeichert. Je 36 stammen aus `7677bb4`, aus Edition 3 von `eae0a05` und aus der lokalen Edition 4 direkt vor dieser Änderung. Die beiden jüngeren Serien stammen aus simulierten Kampagnen mit Eingaben. Für den Abgleich erhielt `node tests/max-pain.architecture.cjs` den jeweiligen Pfad zur JSON-Datei als Argument. Alle Serien decken zwölf Kapitel mit je drei Phasen ab.
- `python -X utf8 tests/max-pain.routes.py` nutzte Tastatur und Maus mit aktiver KI für je zwei Wege in Imbiss, Tiefgarage, U-Bahn und Turm. Die Glocke blieb nutzbar. An Tisch vier ergaben 5,86 m Flug und 0,97 m Rutschen zusammen 6,83 m. Martin schoss im Flug, landete hinter der Platte, feuerte erneut und stand auf. Beim B2-Hecht lagen Absprung und Ende des Rutschens 2,39 m vor und 3,54 m hinter der Mitte. Der zusätzliche Touch-Lauf nutzt die Tastatur für den Anmarsch und emulierte Finger für Richtung, Hecht, Zielen und Schuss.
- `python -X utf8 tests/max-pain.browser.py` prüfte HTTP, direkten Dateistart, alle Kapitel, elf Übergänge, Epilog, Touch mit 390 × 844 und 844 × 390, stummen Ton und reduzierte Bewegung. Seiten-, Netzwerk- und Konsolenfehler im abgeschlossenen Testlauf blieben aus. Eine separate Touchprobe betätigte die Glocke und erreichte die Pendeltür in beiden Ausrichtungen.
- Die Sichtprüfung ohne Zielanzeige umfasst unter anderem die Wohnung, die Treppenhaustür, die Küche und die Abrechnung. Bei 81 Bildpaaren wurden die gespeicherten Kameraparameter vor und nach dem Umbau verglichen. Alle Paare stimmen überein. Die Galerie zeigt 32 ausgewählte Paare aus allen zwölf Kapiteln. Die Seitenansichten von B2 zeigen gezielt gesetzte Prüfpositionen mit pausierter Gegnerlogik. Die echten Spielwege wurden getrennt davon getestet. Eine Orientierungserprobung mit neuen Spielern, ein Hörtest und Messungen auf physischen Mobilgeräten stehen aus.

### Bilddauer und Zeichenaufrufe

Ausgangsbasis war der bereits texturierte lokale Arbeitsbaum direkt vor diesem Raumumbau. Chrome 159.0.8154.108, gleiches Gerät, je 1120 × 630 CSS-Pixel bei 728 × 409 internen Pixeln. Pro Szene und Stand drei Läufe von jeweils drei Sekunden nach 60 Aufwärmbildern. Die Tabelle zeigt Mittelwerte der drei Bildraten, der drei 95. Perzentile der Bilddauer sowie der mittleren Zeichenaufrufe pro Bild.

| Szene | Bilder/s vorher → nachher | 95. Perzentil in ms | Zeichenaufrufe |
| --- | ---: | ---: | ---: |
| Imbiss mit Feuer, Glas und Zeitlupe | 59,49 → 59,66 | 16,93 → 17,20 | 96,19 → 95,19 |
| Eingang zum Lagerhaus | 60,06 → 60,00 | 16,90 → 16,93 | 74,00 → 64,00 |
| Finale mit Rauch und Glas bis 128 Effekten | 60,00 → 60,00 | 16,90 → 16,90 | 61,78 → 61,03 |

Die erste Fassung des Umbaus brauchte im Imbiss 104,19 Zeichenaufrufe und 19,50 ms im 95. Perzentil. Seit der Umstellung flacher Beschriftungen auf einen Zeichendurchgang sind es dort neun Aufrufe weniger. Die kurzen, auf rund 60 Bilder/s begrenzten Läufe zeigen die lokale Belastung. Der getrennte Stresstest in `max-pain.browser.py` erreichte im Finale mit neun Gegnern und 128 Effekten 54,23 Bilder/s. Dabei liefen weitere Prüfungen parallel. Dieser Einzelwert gehört nicht zur obigen Vergleichsreihe.

## Oberflächen vom 18. Dezember 2026

Die Boden- und Wandbeläge aller zwölf Kapitel sowie die sichtbaren Materialien der Einrichtung wurden überarbeitet. Die Holzmaserung folgt den Küchenfronten und der kippenden Platte von Tisch vier. Polster haben gesteppte Bahnen, die Decken schmale Fugen und Lochungen. Im Parkhaus bleiben die Reifenabdrücke für die Spurensuche frei. Die Lichtstreifen auf Autoscheiben sind stilisierte Reflexe. Beschriftungen, Gesichter und Leuchtelemente behalten ihre eigenen Materialien.

### Dateien und Suchanker der Texturen

| Datei und Suchanker | Änderung |
| --- | --- |
| `index.html` · `surfaces.js` | Lädt die drei lokalen Skripte vor `view.js`. Der Start über Datei und HTTP nutzt dieselben Texturen. |
| `surfaces.js` · `MP_SURFACES`, `create`, `describe`, `shader` | Eine Textur mit elf Ebenen je Spielansicht für Eiche, Stahl, Lack, Polsterleder, Stoff, Beton, Karton, Decke, Eis, Gummi und Glas. Die vier Kanäle enthalten Helligkeit, zwei Richtungen des Reliefs und Glanz. Die Erzeugung nutzt einen eigenen Zufallsgenerator. |
| `floors.js` · `MP_FLOORS`, `surface`, `wallFeet` | Zeichnet beim Szenenaufbau Dielen, Teppiche, Keramik, Stein, Metall und Gebrauchsspuren in die vorhandene Bodentextur. |
| `walls.js` · `MP_WALL_FINISH`, `ceramic`, `paper`, `concrete` | Verarbeitet den passenden Ausschnitt aus `art/wand.webp` pro Kapitel. Die Wandabschnitte teilen sich ein Raster von 4,6 × 5 Metern. |
| `view.js` · `painSurface`, `floorDetail`, `wallFinish`, `this.patterns` | Führt Material und Objekt beim Ausblenden und Kippen gemeinsam nach. Passt die sichtbaren Abschlüsse von Tischbeinen, Sitzflächen, Autofenstern und Wagenpfosten an. |
| `interiors.js` · `towel`, `kitchens.js` · `paper.finish`, `steelFront` | Weist Tüchern, Schürze, Zeitung und Ausgabemöbeln eigene Materialien zu. |
| `actors.js` · `cape.finish`, `tail.finish`, `upper.finish` | Webstruktur an Oberkörper, Ärmeln und Mantelschössen. |
| `../tests/max-pain.surfaces.cjs` · `finishes`, `ShaderLib.lambert` | Prüft die elf Ebenen, Wiederholbarkeit, Ausnahmen für Figuren und die Einbindung in den lokalen Three-Shader. |

**Steuerung und Spielstände.** Die Belegung und [Tisch vier](#tisch-vier-nachspielen) bleiben wie beschrieben. Das [Speicherformat](#speicherformat) bleibt bei Edition 4. Geänderte Oberflächen und sichtbare Abschlüsse verändern keine Kollisionskörper, Missionsziele oder Speicherfelder.

### Prüfungen der Oberflächen

**Messung.** Ausgangspunkt war der lokale Arbeitsstand mit eingerichteten Räumen unmittelbar vor der Texturänderung. Chrome 159.0.8154.108, Fenster 1120 × 630, Zeichenfläche 728 × 409, Qualität 0,65. Je Szene und Fassung drei Läufe von mindestens drei Sekunden nach je 60 Aufwärmbildern. Angegeben sind die Mittelwerte der Bildraten, der 95. Perzentile der Bilddauer und der Zeichenaufrufe pro Bild.

| Szene | Bilder/s vorher → nachher | Bilddauer p95 in ms vorher → nachher | Zeichenaufrufe vorher → nachher |
| --- | ---: | ---: | ---: |
| Imbiss mit Schüssen und Splittern | 59,63 → 60,00 | 16,97 → 17,07 | 96,19 → 96,19 |
| Lager | 60,00 → 60,00 | 16,83 → 16,83 | 74,00 → 74,00 |
| Finale mit Glas und Rauch | 60,00 → 60,01 | 17,30 → 17,00 | 61,79 → 61,79 |

Ein separater instrumentierter Chrome-Lauf erfasste bei zwölf Kapiteln und erneutem Laden des Imbisses genau eine Erzeugung der Textur mit elf Ebenen. Diese dauerte in diesem Lauf 90,6 ms. Alle elf Ebenen kamen zum Einsatz. Beim Kippen von Tisch vier um 0°, 45° und 90° blieben Material, Massstab und Versatz der Platte gleich, auch als ihr Platz in der Zeichenliste von 143 auf 138 wechselte.

**Bildprüfung.** 49 Bildpaare aus dem Spiel mit jeweils identischen Kameradaten. Bei den 14 Detailansichten mit 1280 × 720 stimmten auch die Anzahl der Dreiecke und Zeichenaufrufe überein. Im direkten Vergleich sind die Brettkanten unter der Zeitung, die gebürsteten Lamellen am Lagertor und das Lochmuster an der Garagendecke sichtbar. Die Vergleichsbilder stammen aus kontrollierten Szenen. Die folgenden Wege wurden separat über Spielereingaben geprüft.

**Ausgeführte Tests.**

- Die sieben Node-Läufe `node tests/max-pain.<Name>.cjs` mit `surfaces`, `test`, `architecture`, `rooms`, `flight`, `tactics` und `migration` bestanden. Dazu gehören die Kampagne mit aktiver KI sowie 36 historische Spielstände aus `7677bb4` einschliesslich erneutem Laden.
- `python -X utf8 tests/max-pain.browser.py` bestand über HTTP und mit lokalem Dateistart. Alle zwölf Kapitel, elf Übergänge und der Epilog, Speicherplätze, Waffen, emulierte Touchsteuerung in beiden Ausrichtungen, reduzierte Bewegung und Stummschaltung wurden geprüft. Keine Seiten-, Netzwerk- oder Konsolenfehler. Der separate Belastungstest im Hauptquartier erreichte 57,79 Bilder/s bei 128 Effekten und neun Gegnern.
- `python -X utf8 tests/max-pain.routes.py` bestand auf je zwei Wegen durch Imbiss, Garage, U-Bahn und Turm sowie über die Glocke zum Grillbon. Der Querhecht inklusive Rutschen mass 6,83 m. Zusätzlich gelang das Klingeln über «Hand» bei 390 × 844 und 844 × 390. Der Weg zum Tresen erfolgte dabei über die Tastatur.

**Grenzen.** Die Bildrate ist eine kurze Messung am lokalen Rechner bei rund 60 Hz. Dauerlast und physische Mobilgeräte wurden hier nicht geprüft. Sehr kleine Teile, Effekte und einzelne stilisierte Flächen bleiben bewusst einfarbig.

## Raumgestaltung vom 18. Dezember 2026

Alle zwölf Kapitel nutzen die bestehenden Laufwege und Gegnergruppen. Die neuen Raumdetails sitzen vor allem auf den vorhandenen Möbeln, an den Wänden und unter der Decke. Der Imbiss behält zwei Gegner im Gastraum und zwei im Hof.

### Imbiss mit oder ohne Glocke

1. Vom Eingang aus sieht man links den Spülplatz. Unter der Wärmelampe liegen vier Bestellungen. Die **441** hängt an der verglasten Durchreiche. Um den Bon zu holen, links um den Tresen herum zum Grill gehen. Das Drahtglas stoppt Schüsse. Koch und Grill funktionieren in beiden Reihenfolgen.
2. Wer den Läufer ablenken will, geht nach dem Gespräch an das rechte Ende des Ausgabetresens. Bei «Glocke · Läufer ablenken» einmal **E** oder **Hand** drücken. Der Läufer wechselt im Gastraum zur linken Sitznische. Die rechte Seite wird kurz frei. Ein Texthinweis begleitet die Schritte zur Ausgabe. Bei Alarm oder zerstörtem Tresen entfällt die Aktion.
3. Mit dem Bon durch die Pendeltür gehen. Die rechte Scheibe führt zum Kühlraum. Wer die bisherige Schiesserei an Tisch vier spielen möchte, lässt die Glocke aus und folgt [Tisch vier nachspielen](#tisch-vier-nachspielen). Bei der Landung kann das Tablett klappern.
4. Den zweiten Bon an der Kasse abholen, beide Belege in der Fallakte vergleichen und durch den Hof zum Ausgang gehen. Die Flucht funktioniert weiterhin ohne Abschuss.

### Schauplätze und Suchanker

| Datei und Suchanker | Was sich im Spiel ändert |
| --- | --- |
| `kitchens.js` · `MP_DISH_PIT`, `MP_SERVICE_HATCH`, `MP_BOOTHS`, `MP_STAFF` | Edelstahlspüle, Ausgabe, Pausentisch, Sitznischen, Kühlregal, Drucker und Lieferhof. Vor der Betriebsküche stehen Schlüssel und Transportboxen im Regal. Hinter der Tür kehren Wärmelampe, Bestellungen und Tisch vier wieder. |
| `interiors.js` · `MP_INTERIORS` | Radio und Nachtjazz-Platte in der Wohnung, Postfächer und Messinguhr im Hotel, Rechnungswand und schwenkbarer Bildschirm bei Lara. Der Wäschewagen ist in den vorhandenen Schrank in 307 integriert. |
| `locations.js` · `garage`, `metro`, `club`, `park`, `dream`, `depot`, `roof` | Parkdeckplan, mitfahrendes Gepäck, Barkeeper als Silhouette im Takt, vier gezeichnete Kamerabilder, Reifspuren, Versandstelle mit Lichtschranke und Lüfter mit Rotoren. |
| `index.html` · `kitchens.js` und `view.js` · `MP_ROOMS`, `MP_PRACTICALS` | Lokale Skripte laden die Einrichtung vor der Darstellung. Die Bauteile verwenden die vorhandenen Instanzen und folgen ihren Elternobjekten. Licht, Zeitlupe und reduzierte Bewegung nutzen den bestehenden Spielzustand. |
| `game.js` · `MP_SERVICE`, `nearest`, `followBell`, `land` und `actors.js` · `p.point` | Die freiwillige Glocke benutzt dieselbe Eingabe wie die Hinweise. Der Läufer verwendet die Navigation des Gastraums. Koch und Diana können auf den Weg deuten. |
| `story.js` · `chapters[2].diner`, `main.js` · `serviceBell` und `sound.js` · `kitchen`, `runnerStep`, `receipt` | Situationsabhängige Dialoge, Glockenhinweis, räumliches Zischen, Schritte, Drucker und Reaktion im Hof. |
| `maps.js` · `MP_SURFACES`, `serviceHatch` und `game.js` · `restore` | Die Durchreiche bleibt ein fester Wandkörper. Auflagen der Perronbank, des Schranks in 307 und der hinteren Clubnische liegen wieder auf ihren Möbeln. Bereits fallende Auflagen behalten ihre Flugbahn. |

**Spielstände.** Edition 4, Blockreihenfolge, Gegner-IDs und Speicherplätze bleiben erhalten. Die Glocke ist ein Bedienpunkt am Tresen. Sie belegt keinen neuen Block und keine zusätzliche Karte in der Fallakte. `progress.bellAt` und der Gegnerzustand erhalten die laufende Ablenkung beim Laden. Ausgelöste Geräusche werden beim Wiederaufnehmen nicht erneut abgespielt.

### Prüfung der eingerichteten Räume

Geprüft am 18. Dezember 2026 im lokalen Spielstand von `spasswebsite`. Vergleichsbasis war der Arbeitsbaum direkt vor der Raumgestaltung, einschliesslich der vorangegangenen Änderungen an Zeitlupe und Gegnern.

- `node tests/max-pain.rooms.cjs` prüfte die Glocke, beide Reihenfolgen von Koch und Grill, die Ablenkung nach dem Laden, den Verzicht auf die Glocke, die Kassenreaktion, die Tabletts, die Deckung am Drahtglas und die drei korrigierten Auflagen.
- `node tests/max-pain.test.cjs`, `max-pain.architecture.cjs`, `max-pain.flight.cjs` und `max-pain.tactics.cjs` bestanden. Der Simulationslauf schloss alle zwölf Kapitel mit den 69 vorhandenen Gegnern ab. Die Architekturprüfung erreichte alle 39 benannten Bereiche.
- `node tests/max-pain.migration.cjs` lud 36 historische Stände aus `7677bb4`. Die Architekturprüfung lud separat 36 vorhandene Stände der Edition 3 und 36 vor der Neugestaltung gesicherte Stände der Edition 4. Alle drei Serien bestanden einschliesslich erneutem Laden.
- `python -X utf8 tests/max-pain.browser.py` prüfte Chrome über HTTP und Datei, alle Kapitel, Waffen, Speicherplätze, Touch, Stummschaltung und reduzierte Bewegung. Keine Seiten-, Netzwerk- oder Konsolenfehler im vollständigen Checkout.
- `python -X utf8 tests/max-pain.routes.py` bestand mit echten Eingabeereignissen, aktiver KI und unveränderten Missionszielen. Je zwei Wege durch Imbiss, Garage, U-Bahn und Turm. Der Querhecht einschliesslich Rutschen mass 6,83 m. Der neue Lauf `python -X utf8 tests/max-pain.routes.py glocke` führte über die Glocke zum Bon und zur Pendeltür. In einer zusätzlichen Probe wurde die Glocke bei 390 × 844 und 844 × 390 über «Hand» ausgelöst. Den Weg zum Tresen übernahm dabei die Tastatur.

**Leistungsmessung.** Chrome 159.0.8154.108 auf demselben Rechner, 1120 × 630 Fenster, 728 × 409 interne Pixel, Qualität 0,65. Je drei neue Szenenstarts mit je 60 Aufwärmbildern und anschliessend mindestens drei Sekunden pro Lauf. Im Imbiss wurden Schüsse und Glassplitter simuliert, im Finale bis zu 128 gleichzeitige Effekte. Der Lagerlauf zeigt den Einstieg. Die Werte stehen in Reihenfolge der Läufe. p95 bezeichnet das 95. Perzentil der Bildabstände.

| Szene | Bilder/s | p95 in ms | Zeichenaufrufe pro Bild |
| --- | --- | --- | --- |
| Imbiss · vorher | 59,68 / 60,01 / 60,00 | 16,9 / 16,9 / 16,9 | 94,91 / 94,91 / 94,91 |
| Imbiss · nachher | 60,00 / 60,01 / 60,02 | 16,9 / 17,0 / 17,0 | 96,19 / 96,19 / 96,19 |
| Lagerhaus · vorher | 60,00 / 60,00 / 60,00 | 16,9 / 16,9 / 16,9 | 73,00 / 73,00 / 73,00 |
| Lagerhaus · nachher | 59,99 / 59,99 / 60,00 | 17,1 / 17,3 / 17,3 | 74,00 / 74,00 / 74,00 |
| Finale · vorher | 60,00 / 60,00 / 60,01 | 16,9 / 16,9 / 16,9 | 57,79 / 57,79 / 57,78 |
| Finale · nachher | 60,00 / 60,02 / 60,00 | 17,3 / 17,0 / 17,0 | 61,78 / 61,78 / 61,79 |

Im ersten Durchlauf stiegen die Zeichenaufrufe im Finale von 57,79 auf 65,78. Transparente, ebene Lichtflächen und Aufschriften in den Küchen werden jetzt mit einem einzelnen Durchgang gezeichnet. Damit sank der Mittelwert im Finale auf 61,78, rund 6,9 % über dem Ausgangswert. Bei keiner der drei Messgrössen verschlechterte sich der Mittelwert um mehr als 10 %.

**Bildprüfung und Grenzen.** Die Vergleichsbilder verwenden festgelegte Kameras, die Aktionsbilder denselben Ablauf. Die Aufnahmen zeigen den beleuchteten Tresen, die seitlichen Regale und die freie Wache an Tisch vier. Die eigentlichen Wegproben liefen separat über die Spielsteuerung. Die kurze Messung bei rund 60 Hz deckt weder Dauerlast noch physische Mobilgeräte ab. Es gab keinen Spieltest mit fünf neuen Personen und keinen Hörtest durch Menschen. Die Gegnerzahl blieb unverändert.

## Verifikation des Noir-Umbaus am 18. Dezember 2026

Lokal unter Windows mit Node 24.15.0 und Chrome 159.0.8154.108 über Python und Playwright. Alle Kommandos laufen im Wurzelordner der Website. Die Browserprofile sind isoliert. `PAIN_SHOTS` zeigt für die beiden Fassungen auf getrennte Verzeichnisse ausserhalb des Checkouts.

| Ausgeführte Prüfung | Ergebnis |
| --- | --- |
| `node tests/max-pain.test.cjs` | Alle zwölf Kapitel mit aktiver KI auf «Kleiner Hunger» abgeschlossen. Der Lauf besiegte alle 69 Gegner. Separate Prüfungen isolieren Spuren und Geheimnisse. |
| `MP_INPUT_CLOCKS`, `MP_REPLAY` im selben Test | 2,00 s im Stand ergaben 0,60 Weltsekunden und 56 von 100 Energie. Prioritäten, Erschöpfung, Wiederaufladen, Sprungpuffer, Treffer während der Erholung, Speichern im Flug, beim Rollen, Springen, Glasbruch und Kippen, Treffer an Platte und Kante, gesperrte Durchgänge, Antenne und Abschaltung der Wachmaschine bestanden. |
| `node tests/max-pain.flight.cjs` | Alle acht Richtungen bei 30, 60 und 120 Hz. Schwenks um 90° und 180° ohne Querabweichung innerhalb von 0,01 mm. Volle Korrektur 0,780 m, Teil- und Kurzimpulse entsprechend weniger. Wandkontakt, Feuer am Boden, Laden mitten in der Kurve und unabhängiger Partikelzufall bestanden. |
| `node tests/max-pain.tactics.cjs` | Sieben Klassen, 63 Vergleiche zwischen Modell und Mündungsposition, Zielbindung, Ausweichen, Schutzzeiten, Sichtverlust, Glas, Flasche, Behandlung, Trefferreaktionen, Deckungsreservierung und Zerstörung bestanden. |
| `node tests/max-pain.architecture.cjs` | 36 Durchgänge in 14 Ausführungen, 39 erreichbare Bereiche, 25 zugeordnete Objekte und 648 Kamerawinkel. Der Haupttest prüft zusätzlich 1’728 Kamerapositionen an Aussenwänden, 576 im Innenraum und den offenen Pendeltürflügel. |
| `node tests/max-pain.migration.cjs` | 36 historische Spielstände aus `7677bb4` übernommen und erneut geladen. |
| `node tests/max-pain.architecture.cjs <Pfad-zur-JSON-Datei>` | Je 36 gesicherte Zustände aus Edition 3 und aus Edition 4 vor diesem Umbau. Zwölf Kapitel mit je drei Phasen. Inventar, Zugang, freie Positionen und erneutes Laden bestanden. |
| `python -X utf8 tests/max-pain.browser.py` | HTTP- und Dateistart, Touch-Emulation 390 × 844 und 844 × 390, Stick und Feuerziehen, Zeitschalter, Belegung, Fokusverlust, stummer Ton und reduzierte Bewegung. Alle 26 Waffen, drei Speicherplätze, Akte, Kapitelübergänge und Epilog bestanden. In 101 Rollphasen blieben Kopfmittelpunkt und Pistolenlauf über dem Boden. |
| `python -X utf8 tests/max-pain.routes.py` | Tisch und Kühlraum, Fahrbahn und Technik, Wagen und Perron, Steg und Wartung mit aktiver KI ohne Abschüsse abgeschlossen. T zwischen zwei Bildern, Laufen, Feuern, Nachladen, Drehen, Bodenfeuer und Aufstehen bestanden. |
| `python -X utf8 tests/max-pain.routes.py vergleich` | Je fünf Versuche mit Maus und emuliertem Touch für beide Tempi. Getrennte Kontrollprobe mit verspätetem Absprung. |

### Tempo und Treffsicherheit

Der Routentest öffnet die Kapitelauswahl und taktet die Spielschleife. Er sucht Wege mit einer Kopie von Martins Position und bewegt die Figur über die regulären Eingaben. Kein Missionsziel und kein Gegnerzustand wird dabei gesetzt. Im Imbiss ergeben sich geradeaus 5,863 m Flug und 0,966 m Rutschen, zusammen 6,829 m.

Der Vergleich verwendet einen über diese Route erreichten Spielstand und fünf Schusszeitpunkte von 0,64 bis 1,22 s nach dem Absprung. Für beide Varianten läuft dieselbe neue Inszenierung. A setzt nur im Test die Zeitfaktoren auf 0,235 und 0,62 zurück. Bei Touch erfolgt der Weg zum Ausgangspunkt mit der Tastatur. Hecht, Korrektur, Zielen und Feuern laufen dann über emulierte Finger. Ein Testskript richtet die Sicht über Eingaben auf die Tischplatte aus. Die Zielsteuerung des Spiels enthält keine automatische Korrektur.

**Wahl von B.** Bei A fielen acht von zehn Schüssen noch in den Flug, bei B alle zehn. Beide Tempi kippten in allen zehn Versuchen die Platte. Martin lag jeweils nach 1,98 s auf der geschützten Seite innerhalb der Tischbreite. Kein ungewolltes Aufstehen und kein Schaden in diesem Zeitfenster. Beim Kontrolllauf ohne T und mit 1,8 s Warten im Freien erlitt Martin bei beiden Tempi Schaden. B verlängert das freie Schussfenster von 137 auf 163 Takte, also von 1,14 auf 1,36 s. Für die Landegenauigkeit allein ergab sich kein Vorteil. Die Messung bewertet das Zeitfenster, keine menschliche Trefferquote.

### Bild und Leistung

Derselbe Rechner und Browser, 1120 × 630 Fenster, Qualität 0,65 und 728 × 409 interne Pixel. Pro Szene drei Läufe ab neuem Szenenstart. Nach je 60 Aufwärmbildern mindestens 3 s bis zum nächsten Bildwechsel. Ein Simulationsschritt von 1/60 s pro Bild über `requestAnimationFrame`. Die Tabelle zeigt die drei Läufe in Reihenfolge. p95 ist das 95. Perzentil der Abstände zwischen Bildern, Draw Calls sind Mittelwerte pro Bild.

| Szene und Stand | Bilder/s | p95 in ms | Draw Calls |
| --- | --- | --- | --- |
| Imbiss · vorher | 59,83 / 59,67 / 59,99 | 18,6 / 20,1 / 17,6 | 89,91 / 89,91 / 89,91 |
| Imbiss · nachher | 60,00 / 58,35 / 59,64 | 17,2 / 17,0 / 16,9 | 94,91 / 94,91 / 94,91 |
| Lagerhaus · vorher | 60,00 / 58,99 / 60,23 | 17,1 / 17,7 / 18,2 | 73 / 73 / 73 |
| Lagerhaus · nachher | 59,66 / 49,73 / 60,00 | 20,3 / 18,2 / 16,9 | 73 / 73 / 73 |
| Finale · vorher | 60,00 / 60,00 / 60,03 | 17,1 / 17,2 / 17,8 | 60,07 / 60,07 / 60,07 |
| Finale · nachher | 60,00 / 59,33 / 60,01 | 18,1 / 18,5 / 18,4 | 57,78 / 57,80 / 57,78 |

Der Imbiss kombiniert Feuer und Zeitlupe mit 24 zusätzlichen Glassplittern alle 24 Bilder. Im Finale laufen Rauch und Glas bis zum Limit von 128 Partikeln, das Lagerhaus zeigt den Einstieg. Keine der drei Kennzahlen verschlechterte sich im Mittel um mehr als 10 %. Im zweiten Lagerlauf sank die Bildrate auf 49,73 Bilder/s. Die Zahl der Zeichenaufrufe blieb dort unverändert. Die Ursache des einzelnen langsameren Laufs ist offen. Die Messung erfasst kurze, auf etwa 60 Hz begrenzte Szenen. Die abschliessende Anpassung der Schulter im Flug und das Ausblenden des nahen Türflügels hinter Martin greifen an den drei Messpositionen nicht ein.

**Sichtprüfung.** Die Vergleichsbilder zeigen den warmen Lampenschein im Gastraum, den kalten Kühlraum und unterschiedliche Silhouetten an Tisch vier. Die Wache trägt eine Schirmmütze, der Läufer eine kurze Jacke und einen schrägen Gurt. Die Figurenreihen bei 8 und 16 m sind isolierte Modellproben. Die statischen Raumbilder verwenden dieselben Kamerapositionen. Die zusätzliche Kurierprobe stellt den gleichen Spielerstand mit unterschiedlicher Kameradistanz gegenüber. Im neuen Bild rückt die Kamera vor den Kurier. Die Aktionsbilder zeigen dieselben Eingaben zur gleichen Zeit, dadurch unterscheiden sich Pose und Bildausschnitt.

**Grenzen.** Automatisierte Durchgänge in Chrome. Physische Touchgeräte, weitere Browser, eine menschliche Kampagne, jede Schwierigkeits- und Sonderaktenkombination, subjektives Spielgefühl, Sprachverständlichkeit und Dauerlast bleiben offen. Texturen und Offline-Kopie blieben unverändert. Es gab keine Veröffentlichung.

**Ältere Vorschaubilder im Repository.** [Menü](previews/start.jpg) · [Wohnung](previews/chapter-1.jpg) · [Kellertür](previews/keller.jpg) · [Reifenprofil](previews/tread.jpg) · [Dachterrasse](previews/terrace.jpg) · [Sprung](previews/dive.jpg) · [Ermittlungsboard](previews/board.jpg) · [Zug](previews/train.jpg) · [Comic](previews/rain.jpg) · [Touch](previews/landscape.jpg). Mit der Umgebungsvariable `PAIN_SHOTS` schreibt der Browsertest neue Bilder in ein separates Verzeichnis.
