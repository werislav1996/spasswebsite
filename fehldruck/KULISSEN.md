# FEHLDRUCK · Schauplätze der Sondereinsätze

## Fünf Einsätze mit eigenen Wegen

| Einsatz | Spielweg und Schlussbild |
| --- | --- |
| Über den Dächern | Zwischen Empfang und Archiv gibt es zwei Treppen, von 19 auf 20 nur den Glaslift. Die Anmeldung erklärt den Posten an der Schachttür. Die Schützen feuern auf den Rahmen, der Schild rückt vor. Die beiden Kopierer decken den Ausgang. Links kann Martin durch die bodentiefe Scheibe ins Westbüro springen und hinter dem Schreibtisch landen. Der Durchgang unter dem Oberlicht führt in den Nebenraum. Der leise Seitenflur und beide Dachtreppen bleiben offen. Der Hebel am Mast schaltet vom Nachruf auf Laras Kopie des echten Interviews. |
| Die letzte Neun | Die Neun rollt bereits über dem Grubengleis. Über das Gitter der Wartungsgrube oder vom Steg zur offenen Tür. Vorn früh bremsen oder das Ausfahrsignal im Stellwerk sperren. Wer die Halle bereits verlassen hat, läuft aus dem hinteren Wagen über die Gelenkplatte zum Fahrhebel. Die Neun hält dann am Hardturm. Beide Ausgänge haben ein eigenes Schlussbild und einen eigenen Funkspruch. |
| Schwarze Fracht | Nach der Zollhalle ertönt das Signal zum Ablegen. Das beladene Deck bewegt sich, das angeschlagene Joch schwingt und öffnet eine Schusslinie. Von beiden Rampen führt der Weg zum Portalkran. Die Paletten mit den Druckplatten heben sich neun Meter und schwenken ans Ufer. Diana legt an, Martin entkommt im Beiboot. |
| Unter der Sihl | Am roten Gleis kann Martin die Kapsel vom fahrenden Wagen R 17 nehmen. Nach Dianas Warnung kreuzt ein gelber Postzug das Gleis. Zwei Wartungsbuchten bieten Schutz. Über die Galerie kann er den Wagen überholen oder an der Endstation abpassen. Die Schlussfahrt begleitet die adressierte Kapsel durch die Rohrpost ins Gewölbe. |
| Das zweite Buch | Das Nordtor sinkt zuerst. Wer schnell ist, kann das noch offene Seitentor zum Saal nehmen. Nach dem Torwechsel führt der Zugang durch den Tresor. Die Kunden weichen aus oder finden Schutz hinter den Schaltern. Martin nimmt das Doppelbuch vom Wagen und legt es unter die Dokumentenkamera. Die Kunden wenden sich der Anzeigetafel zu. 4 820 Franken im Soll und 1 820 Franken im Ist verraten die Umleitung von 3 000 Franken an Morgenrot. |

### Auslöser und Wiederaufnahme

`assignments.js` trennt die Ziele in `pending`, den Wegweiser in `assignment`, die Bedienung in `perform` und die Kontrollpunkte in `reached`. Die vier Abschnitte ordnen den Spielfortschritt. Wer einen Abschnitt überspringt oder zurückläuft, wird weder aufgehalten noch erneut versorgt. Die Übernahme von Kapsel und Buch sichert zusätzlich den Besitz. `save.js` übernimmt in `assignmentProgress` ältere Stände einmalig mit der Kennung `einsatzWeg`. Erreichte Abschnitte, Liftfahrt und erledigter Hub bleiben erhalten. Die früheren Suchaufträge entfallen.

Der Lift fährt 3,6 Sekunden. Der Kontrollpunkt liegt 0,32 Sekunden vor der Öffnung. Nach weiteren 0,55 Sekunden passt eine stehende Figur durch die Öffnung. Ab dann bleiben mindestens 0,9 Sekunden Weltzeit bis zum ersten möglichen Schaden. Die beiden Warnschüsse treffen ausschliesslich den Rahmen. Links löst der Treffer einen lokalen Kurzschluss mit Notbeleuchtung aus. `notlichtAt` beeinflusst im Westbüro zugleich Sichtweite der Wachen und Lichtkegel. Beide seitlichen Ausstiege gelangen mit leerem Magazin unbeschadet, jeweils ohne und mit Fokus. Der Durchbruch in der Mitte führt am Schild vorbei.

Die Neun fährt mit 0,78 m/s. `shunt` und `roll` in `assignments.js` führen Personen in beiden Wagen einschliesslich des Faltenbalgs mit. Eine Wache steigt zu Beginn durch die hintere Tür ein. Bei belegtem Türspalt und vor Personen im Fahrweg hält der Antrieb. Verpasst Martin die Ausfahrt, bleiben der Fahrhebel am Halt und das Stellwerk erreichbar. Die Vorderkante der Neun passiert das Ausfahrtsportal bei z = 29. Ab dort markiert `flags.weiterfahrt` das Ende am Hardturm.

`fahrbetrieb.js` prüft die Bewegungen vor jedem Schritt. Die Weltzeit steuert die Fahrt, auch während des Fokus. `einsatz-ereignis.js` liefert die Kurven für `extraPose`, die Darstellung und den Kontaktstreifen. `validierungKulisse` kontrolliert die zusätzlichen Zeitmarken und Torpositionen beim Laden. Ältere Spielstände ohne diese Felder beginnen mit dem örtlichen Auslöser.

| Ort | Auslöser und Wirkung |
| --- | --- |
| Hafen | Nach Verlassen der Zollhalle kündigen Horn und Kette das Ablegen an. Die `MS Morgenrot` bewegt Deck, Container, Kisten und Personen auf dem Deck bis zu 2,2 m längs des Kais. Der Steg bleibt liegen. Die Paletten schwingen seitlich um bis zu 1,42 m. Wer den Kran übernimmt, dämpft das Pendel beim Aufziehen. Die Last schwenkt 23 m ans Ufer. Unter dem Joch hält der Hub, bis die Wache ausgewichen ist. |
| Postbahn | Sobald R 17 die Kreuzung freigegeben hat und Martin sich nähert, kündigen Warnruf und Signal die Fahrt an. Nach 2,3 s fährt der Zug von links mit 7 m/s ein. Steht jemand im Fahrweg, bremst die Bahn. Sie fährt nach Freigabe weiter. Die beiden Stollenenden begrenzen die Kollisionsfläche. |
| Rentenbank | Nach Betreten des Archivs sinkt das Tresortor im Norden. Es öffnet nach 7,5 s wieder. Frühestens nach 11,9 s und erst bei freiem Nordtor schliesst das Seitentor. Figuren und Bücherwagen unterbrechen die Lichtschranke. Eine ungebundene Wache ändert ihren Rundgang. Ein Nachzügler flieht ins Archiv oder kommt bei aufgehaltenem Seitentor in den Kundensaal. |

## Licht, Geräusche und bewegliche Deckung

Die Drehlage aus `klappKoerper` in `einrichtung.js` bestimmt die begehbare Fläche und die Sicht durch Türen oder über umgeworfene Möbel. Eine Türfüllung öffnet in 0,79 s, aus dem Sprint in 0,225 s. Eine zerstörte Füllung hinterlässt den Rahmen. Schreibtisch und Aktenschrank kippen in 0,34 und 0,52 s. Der Mechanismus wartet, sobald eine Person im Weg steht. `environment.js` verarbeitet den Treffer und die Geräuschmeldung einmalig. `world-einrichtung.js` zeigt denselben Bewegungsstand. Glas, Tür, Möbel, Löschpulver, Sprühnebel, Papier und Farbauswurf benutzen den gespeicherten Schaden und die bestehenden Effekte.

Pro Einsatz gibt es zwei eigene Lichtkreise, ein Dampfventil und einen Rollwagen. `revier.js` ordnet den Bedienflächen die Leuchten, Ventilrichtungen und Wagenbahnen zu. `world-revier.js` zeichnet die Bedienhebel, die Manometer, die Warnstreifen am Gleis und je ein Erinnerungsstück im versteckten Schliessfach. Der vierte und fünfte Sonderdruck schalten je einen weiteren Waffenumbau frei. Im Archiv bleibt der Text jedes Fundes lesbar.

Auf dem Dach und im Hafen ziehen Regenschauer vor dem Morgenhimmel vorbei. `world-ink.js` berücksichtigt nasse Oberflächen, Blickwinkel und Material. Im Sturm reagiert der Himmel auf die Blitze. Die Blitzreduktion unterdrückt sie. Im sparsamen Profil sinkt das Budget von 1 080 auf 312 Regentropfen. Auch die Staubpartikel im Lichtkegel entfallen. Der Zollschuppen und sein Nebenraum sind überdacht. **Bewegungsarm** blendet die Regentropfen aus. Die [Tonregie](TON.md) verbindet die Schallquellen mit der Bewegung der Wachen und den Hinweisen zum Schleichen.

[Schaltkasten](previews/tower-circuit0.jpg) · [Dampfventil](previews/tunnel-steam.jpg) · [Rollwagen](previews/port-cart.jpg)

## Schlussbilder aus dem Spiel

Die bisherigen Vorschaubilder zeigen den Ausgang der fünf Einsätze. Die Aufnahme der Neun zeigt die frühe Bremsung im Depot.

[Sendemast](previews/tower-finale.jpg) · [Linie 9](previews/depot-finale.jpg) · [Dianas Boot](previews/port-finale.jpg) · [Rohrpost](previews/tunnel-finale.jpg) · [Kundensaal](previews/vault-finale.jpg)

## Daten und Prüfung

- `extras.js` enthält die fünf Karten, die gemeinsamen Bewegungsfunktionen für Kollision, Bild und Ton sowie die fünf begehbaren Nischen. `world-maps.js` definiert die Abschnitte, Wachen und Arbeitsstationen der Fortsetzung.
- `world-extras.js` baut die Schauplätze, steuert die Schlussfahrten über `finale` und die Ansichten des Kranhubs über `crane`. `world-transport.js` zeichnet Fahrzeuge und Wasser, `world-night.js` Licht und Hochhaus, `world-below.js` Postbahn, Rohrpost, Tresor und Kundensaal.
- `node tests/kulissen.mjs` prüft alle Nischen, 125 Wachpositionen, 183 einzeln adressierbare Schadenstellen, Lift, Türhälften, Rangierfahrt, Seilhübe, Boot und Kapsel. Schutzstangen, Fassadenrahmen und die Rückwand des Lifts bleiben stehen.
- `node tests/einrichtung.mjs` prüft Scheiben, Lärm, Notlicht, Möbelfall, beide Türgeschwindigkeiten, Sprinkler und Löschpulver einschliesslich Wiederaufnahme. `node tests/strahlen.mjs` vergleicht 24 000 kurze Sicht- und Mündungsstrahlen mit der vollständigen Suche.
- `node tests/fahrbetrieb.mjs` prüft Mitfahrt der Wache, den Durchgang zwischen den Wagen, die Sicht unter dem schwingenden Joch, die Verschiebung des Decks, das Warten der Postbahn sowie Lichtschranken und Fluchtwege der Kunden.
- `node tests/sondereinsaetze.mjs` spielt beide Standardwege jedes Einsatzes. Bei `tower` prüft `--glas` den echten Sprung aus der geladenen Sicherung. `--fokus` und `--sicht` prüfen die Zeitlupe und das eingeschränkte Blickfeld. `node tests/schatten.mjs` spielt den stillen Weg ohne Abschuss, Griff, Entdeckung oder Alarm. Die [Laufzeiten](README.md#laufzeiten-in-der-simulation) stammen aus automatisierten Eingaben.
- `node tests/sondereinsaetze.mjs depot --spaet` steigt unterwegs hinten ein. Mit `--verpasst` erfolgt der Einstieg erst am Hardturm. Die Standardfahrt endete im lokalen Normaltest nach 26,49 s im Depot, die späte Fahrt nach 52,50 s und der verpasste Einstieg nach 78,68 s.
- `node tests/sondereinsaetze.mjs vault --durchbruch` passiert auf Normal 7,05 s nach dem Auslöser das offene Seitentor bei geschlossenem Nordtor, fängt das Buch im Kundensaal ab und bringt es unter die Dokumentenkamera. Die zweite Fahrt nimmt das Buch erst am Endhalt.
- `python -B tests/einsaetze.py --only touch tower depot port tunnel vault --glas --spaet` prüft aufgezeichnete Eingaben in lokalem Chrome mit WebGL und Software-Rendering. Am 21.12.2026 erreichten alle fünf Fahrten nach dem Neuladen über das Menü die Schlusssequenz und Bilanz. Die emulierten Ansichten umfassen 1366 × 768, 844 × 390 und 390 × 844 Pixel. Die [Geräteprobe](SPIELTEST.md) steht aus.
