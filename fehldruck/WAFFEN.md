# FEHLDRUCK · Waffen und Werkstatt

## Aus dem Sprint schiessen

Sobald du den Abzug drückst, bremst Martin auf höchstens 3,45 m/s ab. Ein kurzer Druck bleibt bis zum Anschlag vorgemerkt. Ein Wechsel, eine Ladeaktion, das Öffnen eines Menüs oder der Verlust der Eingabe verwirft ihn. Aus dem Stand kostet das gemeinsame Drücken von Sprint und Feuer keine zusätzliche Zeit.

`anschlag` in [weapons.js](weapons.js) bestimmt die Dauer und die gedämpfte Rückkehr. Die Grundwerte liegen bei 100 ms für die Pistole, 120 ms für die Lettern 36, 180 ms für die Walze 12, 200 ms für das Gewehr und 217 ms für das schwere MG. Griffgewicht addiert 7 ms, der schnelle Griff zieht 6 ms ab. Der erste freie 120-Hz-Schritt entscheidet. Beim Wechsel gilt der spätere Freigabezeitpunkt aus Ziehen, Mechanik und Anschlag. Der Lauf senkt sich mit der Sprintpose. Während des Sprungs und beim Rutschen gibt es keine Waffenauflage.

Falke, Locher und Nietwerk fliegen mit 52, 69 und 45 m/s. Beim Zielwechsel kann eine Wache in den Weg treten. Ein Projektil trifft höchstens einen Körper. Für den Rest der Feuerwaffen wird die Schusslinie beim Abdrücken ausgewertet. [Messungen und Abnahme](GAMEPLAY.md)

## Eine Waffe einrichten

Öffne im Archiv die **3D-Werkstatt**. Wähle ein Modell, ziehe mit Maus oder Finger über die Vorschau und stelle den Zoom ein. Bei fokussierter Vorschau drehen auch die Pfeiltasten das Modell. Die Taste Pos1 und «Zentrieren» setzen die Kamera zurück. Beim Gamepad wechseln die Pfeile oben und unten das Bedienelement, links und rechts verstellen den Wert oder drehen das Modell.

Jede Änderung gilt sofort als Vorgabe für neue Partien und für den Schiessstand. Der Browser speichert sie unter `nassfutter.fehldruck.werkstatt.v1`. Falls der Speicher gesperrt ist, bleibt die Auswahl für die Sitzung erhalten. «Dieses Modell zurücksetzen» entfernt nur dessen persönliche Vorgaben. Bereits gespeicherte Partien behalten ihre damalige Konfiguration.

- **Griff**. Der Sportgriff verkürzt den Anschlag und erhöht Streuung und Rückstoss. Ein Ausgleichsgewicht dämpft beides und verlangsamt den Anschlag. Bei Schlagzeile und Kurzschluss ändern die Griffe Reichweite und Schaden. Die Werkstatt zeigt die Werte der aktuellen Kombination neben den durchgestrichenen Serienwerten.
- **Umbau**. Präzisionspistole, Kurzlauf, Sturmbremse und Schnellzug öffnen sich nach einem, drei, vier und fünf Sonderdrucken. Prisma 7 und Kurier 17 werden durch ihre jeweiligen Funde freigeschaltet. Eine Waffe kann genau einen Umbau tragen. Beim Fund wird nur das passende Modell umgerüstet. Kurier und Prisma können gleichzeitig im selben Inventar aktiv sein.
- **Ladung**. Bei kompatiblen Waffen gelten die Einstellungen Standard, Hartkern und Leuchtspur. Prisma 7 erzwingt Hartkern. Bei «Vorgabe» folgt das Modell der Einstellung im Archiv. Für die Doppel-Korrex gilt eine eigene Auswahl, obwohl sie die rechte Pistole und die Reserve mit der Korrex teilt.

## Die fünf Sonderwaffen

In «Üben» bleiben 1–8 und Umschalt + 1–7 belegt. Auf dem Touchscreen öffnet langes Drücken auf ⇄ die Direktwahl. In einer Mission zeigt das Rad die mitgeführten Waffen. Der Schiessstand bietet alle zwanzig Modelle.

| Taste im Stand | Modell | Einsatz | Alternative mit B |
| --- | --- | --- | --- |
| Umschalt + 8 | Leuchtfeuer | Der Blendblitz unterbricht den Angriff naher Wachen. Wer wegschaut, erholt sich schneller. | Ein Leuchtsatz markiert die Umgebung für gut sieben Sekunden. |
| 9 | Nietwerk | Der Schlitten treibt einen massiven Setzbolzen vor. Das Magazin fasst vier Stück. | Der verstärkte Stoss verbraucht zwei Bolzen und durchdringt dünne Deckung. |
| 0 | Deckblatt | Die rechte Hand führt eine Pistole mit zehn Schuss. | Die linke hebt die Platte vor den Körper. Schüsse von vorn treffen die Platte. Beim eigenen Schuss, Nachladen oder Wechsel ist die Deckung offen. |
| Umschalt + 9 | Windstoss | Ein enger Druckstrahl stösst Gegner und lose Objekte weg. Das Manometer und fünf Balken zeigen den Vorrat. | Der breitere Strahl hat weniger Reichweite und Kraft. |
| Umschalt + 0 | Kurzschluss | Der Kontakt am ausgefahrenen Stab betäubt eine Wache. | Zwei Zellen überwinden die Schutzweste. Bosse und Duellgegner bleiben widerstandsfähig. |

Wenn nur noch eine Zelle oder ein Bolzen bereitliegt, verwendet der Angriff die einfache Variante. Bei Leuchtfeuer fliegt die Hülse erst beim Aufklappen heraus. Windstoss und Kurzschluss wechseln Druckflasche und Akku.

## Laden und Abstützen

1. Einmal **R** oder die Nachladetaste übernimmt die Restmunition beim taktischen Wechsel. Ein leeres Magazin fällt von selbst heraus.
2. Ein zweiter Druck innerhalb der ersten 270 Millisekunden vor dem Entriegeln beschleunigt den Wechsel eines angebrochenen Magazins. Die Restmunition im abgeworfenen Magazin geht verloren. Das gilt für Korrex, Doppel-Korrex, Kleingedrucktes, Lettern, Spalte, Randnotiz, Nietwerk und Deckblatt. Bei zwei Pistolen müssen noch beide Magazine Munition enthalten.
3. **I** oder «Prüfen» im Waffenrad zeigt Kammer, Magazin, Rohr, Trommel, Akku oder Druckanzeige. Die Prüfung verbraucht keine Munition. Sie lässt sich durch Zielen, Feuern und Wechseln abbrechen.
4. Halte beim Zielen vor einer niedrigen Tischkante oder einem Geländer still. «AUFGELEGT» bestätigt die Stütze. Sie dämpft die Waffenbewegung und verringert die Streuung. Ist die Sicht über die Kante versperrt, entfällt die Auflage. Für die Doppel-Korrex, den Schild und Nahkampfwaffen bleibt sie aus.

Hitze bleibt an der einzelnen Waffe und klingt auch im Inventar ab. Rasche Schüsse lassen Lauf und Rauch sichtbar nachglühen. Bei reduzierten Blitzreizen entfallen diese Effekte. Regen wäscht Staub und Farbspritzer ab.

## Technische Grenzen und Prüfung

Die Spieluhr in `weapons.js` steuert Schuss, Kontakt, Ladezeitpunkte, Auswurf, Auflage und Abkühlung. `arms.js`, `arms-models.js` und `arms-sonder.js` leiten davon die Bewegung beider Hände und der mechanischen Teile ab. `benchModel` benutzt die gleichen Geometrien und Ruheposen für die Werkstatt und die fünf neuen Koffer. `werkstatt.js` rendert die Vorschau nur bei Eingabe, Modellwechsel oder Grössenänderung. `werkstatt-profil.js` validiert die persönlichen Vorgaben getrennt vom geladenen Inventar. `sonderklang.js` erzeugt je Waffe vier Schussklänge pro Stellung und einen Griffklang.

Die folgenden Befehle laufen im Verzeichnis `fehldruck`. Die Browserproben verwenden Playwright und Chrome. Auf dem Windows-Testrechner aktiviert `--gpu` Direct3D 11.

```text
node tests/werkstatt7.mjs
node tests/weapons.mjs
node tests/fundorte.mjs
node tests/beute.mjs
node tests/dienst.mjs
python -B tests/zeitlupe.py --gpu
python -B tests/werkstatt7.py --gpu
python -B tests/bedienung7.py --gpu
python -B tests/browser.py --gpu
```

Die Prüfungen decken unter anderem Profilwechsel, ungültige Speicherwerte, Restmunition, 20 Handmodelle, die fünf neuen Direktwahltasten, Wechsel unter Last, Touch-Gesten und einen simulierten Controllerabbruch ab. Chrome emuliert hier Touch-Eingaben und das Standard-Gamepad. Display, Lautsprecher, Browserlaufzeit und Haptik physischer Telefone oder Controller sind damit offen.
