# FEHLDRUCK · Schauplätze der Sondereinsätze

## Fünf Wege mit jeweils vier Abschnitten

| Einsatz | Spielweg und Schlussbild |
| --- | --- |
| Über den Dächern | Vom Dienstausweis über den Notstrom zum Bandarchiv. Die verglaste Kabine fährt mit Martin von der 19. in die 20. Etage. Oben drehen die Schüsseln ein, Wind greift in die Fahnen, das Original läuft auf dem Spulengerät an und die Kamera folgt dem Signal zum Sendemast. |
| Die letzte Neun | Kurs und Schlüssel führen zu den Weichen und ins Stellwerk. Auf den Randgleisen pendeln Wagen mit Schiebetüren und Stromabnehmern. Nach Fahrbefehl, Bremse und Kupplung schliessen die Türen der Neun und der Wagen wechselt auf das Abstellgleis. |
| Schwarze Fracht | Vom Zoll über die Gangways zu Bug und Heck. Nach der Winde heben die beiden Seilsätze die markierten Kisten 17 und 42 um neun Meter. Eine zweite Kamera zeigt die Gegenlast. Auf den Funkspruch hin legt Diana am Pier an. Martin steigt mit der Druckprobe ins Beiboot. |
| Unter der Sihl | Sackzettel und Stempel in der Sihlpost führen zur Leitkarte. Hinter der Postbahn folgen Zuluft, Abluft und Druckprobe auf der Galerie. Über die Südtreppe geht es zur Packstelle. Die Kamera begleitet Kapsel R 17 durch sechs Leitungsabschnitte ins Gewölbe. |
| Das zweite Buch | Kapsel und Siegelbuch öffnen das Archiv. Register und Doppelbuch belegen die Abweichung. Nach Quittung, Filmkopie und Versiegelung wird der Vergleich im Kundensaal öffentlich. Auf der Tafel stehen 4 820.– im Soll, 1 820.– im Ist und die Umleitung von 3 000.– an Morgenrot. |

## Licht, Geräusche und bewegliche Deckung

Pro Einsatz gibt es zwei eigene Lichtkreise, ein Dampfventil und einen Rollwagen. `revier.js` ordnet den Bedienflächen die Leuchten, Ventilrichtungen und Wagenbahnen zu. `world-revier.js` zeichnet die Bedienhebel, die Manometer, die Warnstreifen am Gleis und je ein Erinnerungsstück im versteckten Schliessfach. Der vierte und fünfte Sonderdruck schalten je einen weiteren Waffenumbau frei. Im Archiv bleibt der Text jedes Fundes lesbar.

Auf dem Dach und im Hafen ziehen Regenschauer vor dem Morgenhimmel vorbei. Der Zollschuppen und sein Nebenraum sind überdacht. **Bewegungsarm** blendet die Regentropfen aus. Die [Tonregie](TON.md) verbindet die Schallquellen mit der Bewegung der Wachen und den Hinweisen zum Schleichen.

[Schaltkasten](previews/tower-circuit0.jpg) · [Dampfventil](previews/tunnel-steam.jpg) · [Rollwagen](previews/port-cart.jpg) · [Druckprobe](previews/tunnel-pult.jpg) · [Buchvergleich](previews/vault-pult.jpg)

## Schlussbilder aus dem Spiel

Die Aufnahmen zeigen den letzten Teil jeder Fahrt. Sie enthalten die Auflösung des jeweiligen Auftrags.

[Sendemast](previews/tower-finale.jpg) · [Abstellgleis](previews/depot-finale.jpg) · [Dianas Boot](previews/port-finale.jpg) · [Rohrpost](previews/tunnel-finale.jpg) · [Kundensaal](previews/vault-finale.jpg)

## Daten und Prüfung

- `extras.js` enthält die fünf Karten, die gemeinsamen Bewegungsfunktionen für Kollision, Bild und Ton sowie die fünf begehbaren Nischen. `world-maps.js` definiert die Abschnitte, Wachen und Arbeitsstationen der Fortsetzung.
- `world-extras.js` baut die Schauplätze, steuert die Schlussfahrten über `finale` und die Ansichten des Kranhubs über `crane`. `world-transport.js` zeichnet Fahrzeuge und Wasser, `world-night.js` Licht und Hochhaus, `world-below.js` Postbahn, Rohrpost, Tresor und Kundensaal.
- `node tests/kulissen.mjs` aus dem Spielordner prüft die Wege zu allen Nischen, 125 freie Wachpositionen, 155 einzeln adressierbare Schadenstellen, Torzustände, Lift, Türhälften, Rangierfahrt, Seilhübe, Boot und Kapsel. Die Schadenstellen umfassen 105 Scheiben, 30 Leuchten und 20 Papierrollen. Schutzstangen, Fassadenrahmen und die Rückwand des Lifts bleiben stehen.
- Die Browserprüfung erfolgte lokal in Chrome mit WebGL und Software-Rendering. Sie umfasst die fünf Schlusssequenzen, Kranansichten, Räume und Stromausfall. Sie ersetzt keine Prüfung auf einem physischen Mobilgerät.
