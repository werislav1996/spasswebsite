# FEHLDRUCK · Dachgeschütze für Werkhof West

[Überleben spielen](index.html) · [Zur Werkhof-Anleitung](WERKHOF.md)

Für die erste Welle reicht das **M240B CROWS**. Drücke **O**, wähle **Dachgeschütze → M240B CROWS → Im Spiel platzieren** und ziele auf den Sockel **N**. Bestätige mit der Feuertaste. Von deinen 1’000 Cr bleiben 250 Cr übrig. Vor dem Bestätigen kannst du mit **F** kostenlos abbrechen.

## Sieben Modelle für zwölf Sockel

Alle Angaben sind Spielwerte vor dem Ausbau. Die zwölf Plätze teilen sich das Baulimit mit den übrigen Posten am HQ. Jedes Modell kann mehrfach stehen. Der Norden und Süden haben je drei Sockel einschliesslich der Ecken. An der West- und Ostkante stehen je drei weitere bereit.

| Modell | Preis | Ab HQ | Automatik | Vorrat | Wirkung |
| --- | ---: | ---: | ---: | ---: | --- |
| M240B CROWS | 750 Cr | 1 | 75 m | 120 | 46 Schaden alle 0,16 s, von Hand 58 alle 0,12 s |
| M2 Browning .50 | 950 Cr | 1 | 100 m | 120 | 106 Schaden alle 0,22 s |
| M242 Bushmaster | 1’950 Cr | 2 | 145 m | 60 | 310 Schaden alle 0,55 s, bevorzugt schwere Ziele |
| Mk 19 Mod 3 | 2’400 Cr | 2 | 90 m | 32 | 168 Schaden alle 0,74 s, Splitter bis 5,5 m |
| M134D Minigun | 3’200 Cr | 3 | 110 m | 450 | 54 Schaden alle 0,06 s, Kühlung nach 36 Schuss oder 60 von Hand |
| BGM-71 TOW | 4’400 Cr | 4 | 180 m | 35 | 790 Schaden alle 2,1 s, gelenkte Rakete mit 4 m Splitterradius |
| ZU-23-2 | 6’500 Cr | 5 | 155 m | 120 | 248 Schaden alle 0,25 s, zwei Läufe und 3,5 m Splitterradius |

Die Automatik erfasst sichtbare Bodenziele. Wähle unter **L → Leitstelle → Posten** eine Zielpriorität. Ein Dachgeschütz benötigt Strom und Vorrat. Leere Geschütze kannst du in der Baupause unter **B → Aussenposten → Hauptquartier** gemeinsam versorgen oder über **O → Werkzeuge → Auffüllen** einzeln nachladen.

## Selbst schiessen

Während des Angriffs übernimmst du mit **F** am Sockel oder über **L → Leitstelle → Posten → Übernehmen**. Dein Körper bleibt am bisherigen Ort. Alle anderen Türme arbeiten weiter.

- **Q / E** wechseln direkt zwischen einsatzbereiten Dachgeschützen. Auf dem Handy erscheinen bei mehreren Geschützen zwei Pfeiltasten für **Voriges** und **Nächstes**.
- **Linke Maustaste** feuert. Das Visier deckt die ganze Karte bis 450 m ab. Du kannst bis fast senkrecht nach unten zielen. Wände, Dachkanten und andere Hindernisse können Schüsse abfangen.
- **Rechte Maustaste halten** zoomt. Mit dem Mausrad wählst du zwischen 1,2× und 8×. **R** wechselt zwischen Tagbild und zwei Wärmebildern.
- Rote Markierungen zeigen sichtbare Gegner. Das Visier meldet Entfernung, Treffer und Abschüsse. Mit **I** oder dem Haken im Waffenschrank schaltest du die leichte Zielhilfe um. Die TOW kann selbst ein sichtbares Ziel nahe am Fadenkreuz erfassen.
- **F** übergibt an die Automatik. Eine bereits gestartete Rakete fliegt weiter. Bei Ausfall oder Wellenende verlässt du das Visier automatisch.
- Mit **B → Alle Geschütze automatisch nachladen** bleibst du beim letzten Schuss am Visier, sofern der Nachschub verfügbar und bezahlbar ist. Andernfalls verlässt du das leere Geschütz.

## Modellweit aufrüsten

Drücke **B → Dachgeschütze** und wähle ein Modell. Ziehe an der grossen Vorschau, um es zu drehen. Die Werte vor und nach jedem Kauf stehen nebeneinander. Jede Verbesserung wirkt für die laufende Partie auf alle bestehenden und später gebauten Exemplare dieses Typs. Das gilt auch nach Verkauf, Speichern und Fortsetzen.

| Eigenschaft | Pro Ausbaustufe | Bei 5/5 |
| --- | ---: | ---: |
| Feuerrate | +20 % | Doppelte Feuerrate |
| Schaden | +25 % | 2,25-facher Schaden |
| Reichweite | +15 % für Automatik und Splitter | 1,75-facher Radius |
| Kühlung | +20 % Kühlleistung und längere Salven | 0,5 s zusätzliche Kühlpause |
| Munition | +25 % des Grundvorrats, je Stufe aufgerundet | Mindestens 2,25-facher Vorrat |

Die fünf Munitionsstufen erhöhen das Grundtempo zusätzlich um je 10 %. Die Werte im Schrank berücksichtigen diesen Bonus.

**Alle Werte maximieren** berechnet nur die fehlenden Stufen und bucht den Gesamtpreis einmal ab. Der Kauf braucht ausreichend Credits. Für Fluggeräte gibt es unter **B → Luftunterstützung** je fünf Stufen für Feuerrate, Schaden und Wirkungsradius.

## Tests

- `node tests/werkhof-festung90.mjs` prüft einen manuellen Fernschuss in Welle eins, Schnellreisen, Vollausbau, Nachschub und gespeicherte Werte.
- `node tests/werkhof-dachgeschuetze.mjs` prüft alle Modelle von Hand und automatisch, die zwölf Bedienplätze, Kühlung, Lenkflug, Abbruch und Rückgabe.
- `node tests/werkhof-dachplanung.mjs --welle` prüft Sockel und Schussbahnen auf allen 18 HQ-Stufen und simuliert drei erste Wellen.
- `python tests/werkhof-baumenue.py /tmp/werkhof-menue` prüft Bauauswahl, Vorschau, Ausbau und Reisen auf fünf Bildschirmgrössen.
- `python tests/werkhof-visier90.py` prüft die Eingabe für Zoom, Mausrad, Wärmebild und Feuer.
- `python tests/werkhof-dachgeschuetze.py /tmp/werkhof-bilder --bilder --ausbau` bedient die Spieloberfläche mit Maus, Tastatur, Touch und simuliertem Gamepad.
