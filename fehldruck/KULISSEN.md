# FEHLDRUCK · Schauplätze der Sondereinsätze

## Fünf Einsätze mit eigenen Wegen

| Einsatz | Spielweg und Schlussbild |
| --- | --- |
| Über den Dächern | Zwischen Empfang und Archiv gibt es zwei Treppen, von 19 auf 20 nur den Glaslift. Die Anmeldung erklärt den Posten an der Schachttür. Die Schützen feuern auf den Rahmen, der Schild rückt vor. Die beiden Kopierer decken den Ausgang. Durch die Direktion geht es zu zwei Dachtreppen. Der Hebel am Mast schaltet vom Nachruf auf Laras Kopie des echten Interviews. |
| Die letzte Neun | Die Neun rollt bereits über dem Grubengleis. Einsteigen, zum Führerstand durchlaufen und bremsen oder vom Stellwerk aus das Ausfahrsignal sperren. Der Wagen bleibt im Depot. |
| Schwarze Fracht | Die beiden Kisten am Joch heben sich neun Meter und schwenken vom Schiff zum Kai. Sie schaffen neue Deckung. Diana legt an, Martin entkommt im Beiboot. |
| Unter der Sihl | Am roten Gleis kann Martin die Kapsel vom fahrenden Wagen R 17 nehmen. Über die Galerie kann er den Wagen überholen oder an der Endstation abpassen. Die Schlussfahrt begleitet die adressierte Kapsel durch die Rohrpost ins Gewölbe. |
| Das zweite Buch | Der Transport führt durch die Bank bis in den Kundensaal. Martin nimmt das Doppelbuch vom Wagen und legt es unter die Dokumentenkamera. Die Kunden wenden sich der Anzeigetafel zu. 4 820 Franken im Soll und 1 820 Franken im Ist verraten die Umleitung von 3 000 Franken an Morgenrot. |

### Auslöser und Wiederaufnahme

`assignments.js` trennt die Ziele in `pending`, den Wegweiser in `assignment`, die Bedienung in `perform` und die Kontrollpunkte in `reached`. Die vier Abschnitte ordnen den Spielfortschritt. Wer einen Abschnitt überspringt oder zurückläuft, wird weder aufgehalten noch erneut versorgt. Die Übernahme von Kapsel und Buch sichert zusätzlich den Besitz. `save.js` übernimmt in `assignmentProgress` ältere Stände einmalig mit der Kennung `einsatzWeg`. Erreichte Abschnitte, Liftfahrt und erledigter Hub bleiben erhalten. Die früheren Suchaufträge entfallen.

Der Lift fährt 3,6 Sekunden. Der Kontrollpunkt liegt 0,32 Sekunden vor der Öffnung. Nach weiteren 0,55 Sekunden passt eine stehende Figur durch die Öffnung. Ab dann bleiben mindestens 0,9 Sekunden Weltzeit bis zum ersten möglichen Schaden. Die beiden Warnschüsse am Rahmen verursachen keinen Schaden. In der stationären Probe auf Normal traf der erste Schuss 1,60 Sekunden nach dem freien Durchgang. Beide seitlichen Ausstiege gelangen mit leerem Magazin unbeschadet, jeweils ohne und mit Fokus. Der Durchbruch in der Mitte führt am Schild vorbei.

Die Neun fährt mit 0,78 m/s. Ihr Fahrweg und die Wege der beiden Transporte werden mit dem Spielstand gespeichert. Personen im Türspalt und Hindernisse vor dem Wagen unterbrechen die Fahrt. Die Einsatzzeit läuft weiter. Beim Kran bewegt sich dieselbe Last in Ansicht und Kollision 23 Meter seitwärts. Steht eine Wache unter dem Joch, hält die Last über ihr, bis die Wache ausgewichen ist.

## Licht, Geräusche und bewegliche Deckung

Pro Einsatz gibt es zwei eigene Lichtkreise, ein Dampfventil und einen Rollwagen. `revier.js` ordnet den Bedienflächen die Leuchten, Ventilrichtungen und Wagenbahnen zu. `world-revier.js` zeichnet die Bedienhebel, die Manometer, die Warnstreifen am Gleis und je ein Erinnerungsstück im versteckten Schliessfach. Der vierte und fünfte Sonderdruck schalten je einen weiteren Waffenumbau frei. Im Archiv bleibt der Text jedes Fundes lesbar.

Auf dem Dach und im Hafen ziehen Regenschauer vor dem Morgenhimmel vorbei. Der Zollschuppen und sein Nebenraum sind überdacht. **Bewegungsarm** blendet die Regentropfen aus. Die [Tonregie](TON.md) verbindet die Schallquellen mit der Bewegung der Wachen und den Hinweisen zum Schleichen.

[Schaltkasten](previews/tower-circuit0.jpg) · [Dampfventil](previews/tunnel-steam.jpg) · [Rollwagen](previews/port-cart.jpg)

## Schlussbilder aus dem Spiel

Die Bilder zeigen den Ausgang des jeweiligen Einsatzes im lokalen Chrome-Test.

[Sendemast](previews/tower-finale.jpg) · [Linie 9](previews/depot-finale.jpg) · [Dianas Boot](previews/port-finale.jpg) · [Rohrpost](previews/tunnel-finale.jpg) · [Kundensaal](previews/vault-finale.jpg)

## Daten und Prüfung

- `extras.js` enthält die fünf Karten, die gemeinsamen Bewegungsfunktionen für Kollision, Bild und Ton sowie die fünf begehbaren Nischen. `world-maps.js` definiert die Abschnitte, Wachen und Arbeitsstationen der Fortsetzung.
- `world-extras.js` baut die Schauplätze, steuert die Schlussfahrten über `finale` und die Ansichten des Kranhubs über `crane`. `world-transport.js` zeichnet Fahrzeuge und Wasser, `world-night.js` Licht und Hochhaus, `world-below.js` Postbahn, Rohrpost, Tresor und Kundensaal.
- `node tests/kulissen.mjs` aus dem Spielordner prüft die Wege zu allen Nischen, 125 freie Wachpositionen, 179 einzeln adressierbare Schadenstellen, Torzustände, Lift, Türhälften, Rangierfahrt, Seilhübe, Boot und Kapsel. Die Schadenstellen umfassen 129 Scheiben, 30 Leuchten und 20 Papierrollen. Schutzstangen, Fassadenrahmen und die Rückwand des Lifts bleiben stehen.
- `node tests/sondereinsaetze.mjs` spielt beide Wege jedes Einsatzes und prüft die Wiederaufnahme. `node tests/schatten.mjs` prüft beide Westtreppen im Hochhaus ohne Abschüsse, Griffe, Entdeckungen oder Alarme. Auf Leicht und Normal dauerte der stille Weg 2:37,0. Auf Schwer sprintete die Figur die letzte Treppe hoch und erreichte den Schalter in 2:29,6. Alle drei Fahrten ergaben drei Stempel. Die [Laufzeiten](README.md#laufzeiten-in-der-simulation) stammen aus automatisierten Eingabefahrten.
- `python tests/einsaetze.py --only tower depot port tunnel vault` nutzt aufgezeichnete Eingaben in lokalem Chrome mit WebGL und Software-Rendering. Es prüft die Menüauswahl, das Neuladen, alle fünf Schlusssequenzen und die Bilanz. Die mobilen Ansichten sind emuliert. Die [Geräteprobe](SPIELTEST.md) steht aus.
