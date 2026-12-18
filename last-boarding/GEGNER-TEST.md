# Last Boarding · Gegner, Anmarsch und Treffer

Teil der [Aufgabenliste](AUFGABEN.md) auf Basis von [`6220969`](https://github.com/werislav1996/spasswebsite/commit/622096960ac50ae974e45dcbc06a750421ea7f59). Die Koordinaten sind Spielkoordinaten in der Reihenfolge `(x, z)`. Die unveränderte Reihenfolge der Figuren im Flugbuch hält bestehende Spielstände lesbar.

## Anmarsch

[`action.js`](action.js) prüft den Auslöser sowie den horizontalen Blickwinkel. Für einen Einstieg im Sichtfeld müssen sowohl Kopf als auch Rumpf durch die Szene verdeckt sein. Bei freier Sicht wartet die Verstärkung. Die Wege stehen in [`field-events.js`](field-events.js) unter `approach`. Die folgenden Punkte beschreiben die reguläre Route. Eine blockierte Tür oder ein Mensch in der Spur kann sie verzögern. Die Wachen weichen Reisenden bei der Evakuierung lokal aus.

| Ort und Auslöser | Einstieg | Weg |
| --- | --- | --- |
| Evakuierung, 2,75 und 3,96 Sekunden nach Alarm | (−3,43, −6,54) und (3,43, −6,54) hinter den Wegweisern | Die linke Wache steigt bei x = −1,12 ab, die rechte bei x = 0,88. Bei z = 3,67 warten beide auf das Gitter. |
| Evakuierung, 7 und 8,3 Sekunden Begleitung | Dieselben Einstiege links und rechts | Polizei links, Bodenpersonal rechts. Die nächste Person hält Abstand. |
| Ausgang, ab 11 Sekunden Begleitung | Linker Wegweiser | Der Zoll folgt der linken Spur und übernimmt den Weg zum Ausgang. |
| Lounge gewählt, Ausweis fehlt | (−15,22, −17,96) | Von der Westseite in die Lounge bis (−14,25, −14,34). |
| Café, Regal gekippt, Ausweis fehlt | (24,14, −17,89) | Zwischen Tresen und Tischen über z = −15,04 zum Quergang. |
| Rückweg mit Ausweis vor der Sortierung | (−18,8, −10,42) | Aus dem Personaltrakt durch die freigegebene Tür. |
| Gate B7, Beginn und 35 % der Wartezeit | (−18,62, −10,42) | Polizei und Elite verlassen zeitversetzt den Personaltrakt in Richtung B7. |
| Gate B7, 63 % der Wartezeit | (4,4, −6,8) | Die Crew nähert sich über die Abflugebene. |
| Tower, Notstromphase | (−4,56, −297,59) | Von der Seitenwand zum Radarbereich. |
| Tower, Ortung nach lautem Zugang | (−0,99, −294,79) | Aus dem Aufzugsgang bis (0,45, −295,63). |
| Frachtband erreicht | (−5,27, −593,96) | Links am Ende des Bandes zum Koffer. |
| Bandstopp | (5,24, −618,14) | Vom rechten Ende der Halle zum Wartungsgang. |
| Vorfeld, 2,2 Sekunden nach Ankunft | (−13,31, −896,61) | Links an den Paletten entlang. |
| Schlepper fährt | (12,39, −907,78) | Die Elite folgt der rechten Fahrspur. |
| Erste Paletten passiert | (10,28, −894,95) | Von rechts zum Bodenpersonal. |
| Annäherung an die Maschine | (12,94, −915,57) | Hinter der Palettenreihe zur Servicetreppe. |
| Flugzeugbrücke betreten, z unter −21,4 | (−7,01, −29,94) | Die Flugbegleitung tritt durch die Kabinentür auf die Brücke. |

Kurier und fliehende Wache bleiben geskriptete Begegnungen. Die Kommandantin am Flugzeug und Diana in der Kabine gehören zur Missionshandlung. Die zusätzlichen Anmarschwege ändern ihre Abfolge nicht.

## Gefecht

- **Aufteilung** · Am Check-in steuert die erste Wache die Schalter an. Das Bodenpersonal nimmt den freien Weg auf der anderen Seite. Schritte werden entsprechend der Position im Raum wiedergegeben.
- **Deckung** · [`airport-ai.js`](airport-ai.js) vergleicht hohe und niedrige Sichtlinien. Bei Deckung ducken sich die Figuren kurz, beim Nachladen oder nach nahen Einschlägen auch länger. Die Schalterwache wechselt bei Gefahr die Seite. [`enemies`](mission.js) prüft vor dem Schuss den Weg vom Rumpf zur Mündung und von der Mündung zum anvisierten Punkt.
- **Gruppe** · Die Sicherheit hält einen Zugang, während Elite oder Bodenpersonal eine freie Seite sucht. Eine versperrte Seite führt zur Prüfung des zweiten Weges. Bei zwei versperrten Seiten übernimmt die bestehende Wegsuche.
- **Nachladen** · Die Gegner nutzen eigene Spielwerte. Nach drei Schüssen, bei Elite nach vier und bei schweren Gegnern nach sechs, folgt eine kurze Feuerpause. Ein Magazin an der Stützhand und die veränderte Waffenhaltung zeigen den Vorgang. Der Kontrollpunkt speichert Restmunition, Anfang und Ende der Pause.
- **Wahrnehmung** · Ein Einschlag im Umkreis von 1,68 Spieleinheiten liefert der KI den Einschlagsort. Die zuletzt beobachtete Position bleibt vorrangig. Schüsse hinter Sichtschutz liefern nur einen ungefähren Suchbereich.
- **Treffer** · [`contacts.js`](contacts.js) meldet die vorderste getroffene Form. [`cast.js`](cast.js) unterscheidet Kopf, Schulter, Arm, Rumpf und Bein. Die Gelenke verschieben die Trefferformen mit der jeweiligen Reaktion. Die Sohlen folgen dem Boden. Die Dienstpistole am Gegner ist auf 38 cm skaliert, damit der Aufsatz das Gesicht beim Anlegen frei lässt. An engen Stellen und auf den Treppen knicken die Knie ein.

## Aufnahmen aus dem Spiel

Die Rolltreppenbilder zeigen dieselbe laufende Welle aus zwei Blickrichtungen. Für die Nahaufnahmen am Gate wurden Blickwinkel, Position der Wache und Animationsphase gezielt eingestellt. Die Bilder stammen direkt aus der Three.js-Szene ohne HUD.

| Ankunft von oben | Blick zurück zur Halle |
| --- | --- |
| ![Wachen steigen über beide Spuren ab](gegnerbilder/stufen.jpg) | ![Die Wachen vom oberen Treppenende aus](gegnerbilder/aufgang.jpg) |

| Schritt auf der Abflugebene | Treffer an der Schulter |
| --- | --- |
| ![Schrittstellung der Wache](gegnerbilder/laufen.jpg) | ![Die getroffene Schulter weicht zurück](gegnerbilder/schulter.jpg) |

| Geduckte Haltung | Sturz auf freier Fläche |
| --- | --- |
| ![Knie und Oberkörper beim Ducken](gegnerbilder/deckung.jpg) | ![Sturz in der Seitenansicht](gegnerbilder/sturz.jpg) |

## Testprotokoll

| Prüfung | Beobachtung |
| --- | --- |
| [Taktiktests](../tests/last-boarding-tactics.test.cjs) mit Node.js | Alle zwölf neuen Tests und fünfzehn bestehende Tests für KI, Aktionen und Trefferflächen bestanden. Die neue Reihe deckt blockierte und sofort freigegebene Rolltreppen, Wegweiser, Eintrittswinkel, Personaltrakt, Sektorgrenzen, Deckung, Flanken auf drei Schwierigkeitsstufen, Ladezustand im Kontrollpunkt, Trefferzonen und gekippte Zylinder ab. |
| Sicht aus der Halle in Firefox mit Playwright | Aus (0, 17), (0,25, 8,17), (1,68, 5,54) und (−4,8, 6,15) verdeckten die Tafeln Kopf und Rumpf an beiden oberen Einstiegspunkten. Nach sechs Sekunden waren beide Wachen auf den Stufen, nach zehn Sekunden warteten sie am geschlossenen Gitter. |
| Linke Spur nach Freigabe besetzt | Die linke Wache hielt an und reagierte auf Martin. Die rechte erreichte die Halle. Nach dem Freigeben der Spur ging die linke Wache am Schalter in Deckung und lud nach. |
| Begehbarkeit und Sicht im Browser | Alle 15 festen Wege abseits der Evakuierung wurden bei freigegebenen Zugängen in Abständen von höchstens 5 cm gegen `walkable` geprüft. Kein Punkt war gesperrt. Bei Café, Personaltrakt, Gate und Brücke wurden je zwei Blickrichtungen geprüft. Bei direkter Sicht auf den Einstieg in der Kabine wartete die Verstärkung. |

Die Browserproben verwenden festgelegte Zustände in der laufenden Spielszene. Bewegliche Figuren können einen Weg vorübergehend versperren. Die Proben erfassen weder jede denkbare Kameraposition noch jede Überschneidung einzelner Kleidungsstücke mit der Umgebung. Physische Mobilgeräte wurden hier nicht geprüft.
