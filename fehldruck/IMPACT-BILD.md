# A12 · Treffer aus der Spielkamera

Geprüft am 22. Dezember 2026 mit lokalem Chrome unter Windows. Die Referenz ist der unveränderte Spielordner aus `f87d249`. Die aktuelle Aufnahme stammt aus dem Arbeitsstand mit dem Impact-Update. Beide Läufe verwenden dieselben Startpositionen, Waffen und Ziele. Die Desktopansicht misst 1152 × 648 Pixel. Das zweite Profil verwendet die Touch-Emulation von Chrome mit 844 × 390 Pixeln im Querformat und der niedrigen Grafikstufe. Ein echtes Telefon wurde dabei nicht vermessen.

## Wiederholen

Aus dem Stammverzeichnis des Repositorys mit Node, Python, Playwright und installiertem Chrome ausführen. Der zweite Checkout braucht auch die von FEHLDRUCK benutzten Dateien unter `assets/`.

~~~powershell
node fehldruck/tests/impact-modell.mjs
node fehldruck/tests/helm.mjs
node fehldruck/tests/soldaten.mjs
node fehldruck/tests/werksschutz.mjs
python -B -X utf8 fehldruck/tests/soldaten.py --gpu --shots previews/soldaten
python -B -X utf8 fehldruck/tests/impact.py --gpu --shots previews/impact --vorher "$env:TEMP\fehldruck-vor-impact-f87d249\fehldruck"
~~~

Ohne `--vorher` wird nur der aktuelle Stand aufgenommen. Mit `--mode touch` oder `--mode desktop` lässt sich die Auswahl eingrenzen. `--szene boden arm` wiederholt nur diese beiden Folgen. Für jeden Vergleich einen eigenen Ausgabeordner wählen. `--gpu` fordert ANGLE mit D3D11 an. Ohne diesen Schalter verwendet der Test SwiftShader.

Der Bildtest liefert lokal `tests/impact-kamera.js` als Teil von `main.js` aus. Die reguläre Veröffentlichung enthält keinen Aufruf dieser Probe. Der Test setzt die Ausgangslage in bestehenden Karten, richtet den Spieler aus und lässt die übrigen Wachen warten. Playwright löst den Abzug per Maus oder Antippen der vorhandenen Feuertaste aus. Die Z-Taste startet den Fokus. Der Test liest das normale Eingabemodul und führt die Mission in Schritten von 1/120 s aus. Der Schuss durchläuft Waffenlogik, Flug bzw. Kontakt, Trefferentscheidung, Gegnerverhalten und Darstellung. Nach dem M82-Schuss folgt der Blick dem Ziel neben dem zurücklaufenden Zielfernrohr. Die Bilder stammen aus dem WebGL-Canvas der Spielkamera einschliesslich der Spielerwaffe. Die HTML-Bedienelemente liegen ausserhalb dieser Aufnahmen. Die Abstände der Einzelbilder sind für die Sichtprüfung gewählt. Eine Messung von Bildraten erfordert den eigenen Lasttest.

## Bilder und Beobachtungen

Die Abnahme liegt unter `%TEMP%\fehldruck-impact-abnahme\index.html`. Die Galerie öffnet Bilder in Originalgrösse. `desktop/` und `touch/` enthalten je 36 aktuelle Bilder. `vorher-desktop/` und `vorher-touch/` enthalten je 26 Bilder. In jedem Ordner dokumentiert `protokoll.json` die Weltzeit seit Szenenbeginn, Schüsse, Treffer, Schaden, Ausrüstung, Haltung und sichtbaren Modellteile. Alle 124 Bildpfade wurden mit diesen Protokollen abgeglichen.

| Folge und Ausschnitt | Beobachtung im Durchlauf |
| --- | --- |
| `boden-0-bereit.jpg` bis `boden-6-feuer.jpg` | Entfernung rund 3,1 m. Die Pistole trifft bei 0,008 und 0,367 s dasselbe rechte Bein. Die Wache hat zunächst 85, dann 48 und schliesslich 11 HP. Bei 0,933 s liegt sie auf dem Boden. Die Maschinenpistole liegt getrennt von der Wache. Bei 1,725 s feuert sie die Seitenwaffe. Im Archivstand bleibt sie aufrecht und antwortet mit der Maschinenpistole. |
| `boden-1-treffer.jpg` bis `boden-1d-voll.jpg` | Die vier Ansichten des noch lebenden Gegners bei 0,117 s zeigen Voll, Reduziert, Aus und wieder Voll. HP, Schusszahl, Waffenbesitz und Haltung bleiben gleich. Kein zusätzliches Ereignis. |
| `arm-1-eintritt.jpg` bis `arm-6-lage.jpg` | Schräg gedrehte Wache in 3,14 m Entfernung. Die M82 trifft den eigenen rechten Waffenarm. Bei 0,158 s folgen die vier Stufen am bereits tödlich getroffenen Modell. Das gelöste Uniformteil ist nur bei Voll sichtbar. Die Waffe bleibt genau einmal am Boden. |
| `kopf-1-eintritt.jpg` und `kopf-2-impuls.jpg` | Der tödliche M82-Kopftreffer auf etwa 5,45 m löst die besondere Druckfarbenreaktion und den getrennten Helm aus. |
| `redaktion-0-bereit.jpg` bis `redaktion-4-raum.jpg` | Explosion in der Redaktion aus rund 6,5 m. Der Stuhl kippt. Tisch, Flasche, Dose und Bildschirm gehen in ihren Folgezustand über. Die vollständige Vorherfolge zeigt denselben Raum. |
| `zimmer-0-bereit.jpg` bis `zimmer-4-raum.jpg` | Stock 20 im Hochhaus. Die Rakete trifft die Scheibe am Tisch. Weitere Scheiben brechen, der Tisch kippt und lose Gegenstände reagieren. Die Wache überlebt mit 48 HP. |
| `brand-1-funken.jpg` bis `brand-4-ausklang.jpg` | Im manuellen Fokus trifft die Brandpistole aus 4,3 m die Brust. Die Wache wehrt die Flammen ab, bleibt bei diesem kurzen Brand aufrecht und feuert währenddessen nicht. Die Weltuhr erreicht nach dem letzten Schritt 0,933 s. |

**Grenze des Vorhervergleichs im Hochhaus.** Im Stand `f87d249` bricht die erste Beschädigung der Scheiben mit einem `TypeError` in `fx.js`, Funktion `fracture`, bei der Abfrage des Kartenindex ab. Die alten Einsatzorte werden über den Prototyp von `spielorte` bereitgestellt. Dadurch erfasste `Object.entries` sie nicht. Die unveränderte Referenz belegt im Hochhaus nur das Ausgangsbild. Die vollständige Explosionsfolge liegt für die Redaktion vor. Im aktuellen Spiel baut `fixture` den Index beim ersten Zugriff für die laufende Karte auf.

## Modellprüfungen

- `impact-modell.js` ordnet die eigene rechte Hand der negativen X-Seite des Modells zu. `trefferPose` liest die laufenden Koordinaten aus `koerper` oder `ruhePose`. `ausruestung` verbindet Griff, Holster, Magazin und Laufkrone mit der verbleibenden Hand. `loseTeile` übernimmt die Geometrien der jeweiligen Uniform ohne Waffe oder Arbeitsgerät. `grundpose` setzt den Slot auch bei einer neuen Generation zurück.
- `dienst-gesichter.js` trennt die Halsausrichtung vom Blick. `strip.js` berücksichtigt nachträglich hinzukommende Gelenke, Stoffmassstäbe und die Griffseite. Der Spiegel kopiert die sichtbare Geometrie des aktuellen Rigs.
- `fx.js` verankert in `hazards` die Flammen an der Kleidung und lässt sie mit der Weltzeit erlöschen. `anheften` und `stifte` halten maximal 18 Bolzen oder Nägel an den bewegten Gelenken. `spray` wertet die bestätigte Kopfreaktion aus. `changeInk` entfernt laufende Druckfarbeneffekte beim Darstellungswechsel. `statistics()` zählt benutzte Instanzen und aktive Einträge in den getrennten Vorräten.
- `tests/impact-modell.mjs` prüft beide Arme und Beine aus vier Richtungen. Eine kontrolliert erhöhte HP-Reserve ermöglicht dabei den Fall eines überlebten schweren Treffers. Die Prüfung vergleicht Hand- und Mündungskoordinaten, beide abgelegten Waffen, gleichzeitige Verluste, neue Besetzung, Detailwechsel und Feuer am bewegten Körper. Die Kameraproben verwenden die regulären HP.
- `tests/helm.mjs` und `tests/soldaten.py` bewegen den gelösten Helm mit `weaponStep`. Der Test vergleicht bei 30, 60 und 120 gezeichneten Bildern pro Sekunde denselben Weltpunkt nach 24 Physikschritten, die vom Kopf unabhängige Lage, den geschlossenen Scheitel auf allen Detailstufen und die nächste Wache mit aufgesetztem Helm.
