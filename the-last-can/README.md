# THE LAST CAN – Survival Defense

![Die letzte Dose, die Festung und die vier Verteidiger](../assets/thumbnails/720/the-last-can.webp)

**Eine letzte Dose Nassfutter. 50 Gegnerwellen.** Die Geschäftsleitung vertraut dir eine Holzhütte, 135 Schrott und den wertvollsten Vorrat der Welt an. Halte die Dose und deine Figur am Leben. Nach dem Dosenöffner 9000 kannst du den Sieg mitnehmen oder dieselbe Festung weiter verteidigen.

[Spiel im Katalog](../index.html#the-last-can-title) · [Bilder](BILDER.md) · [Ausrüstung und Bau](ARSENAL.md) · [Karten, Gegner und Bosse](FELDBUCH.md) · [Klang](TON.md) · [Grafik](GRAFIK.md) · [Balance](BALANCING.md) · [Entwicklungsstand und Prüfungen](PLAN.md)

## Start

Auf der Website unter **Strategie & Simulation** die Karte **THE LAST CAN** öffnen. Die statische Seite braucht JavaScript mit ES-Modulen und Canvas 2D. Musik und Geräusche starten nach der ersten Eingabe. Alle Ressourcen liegen im Repository. Das Spiel hat keine Anmeldung, externen Anfragen oder Build-Schritte.

Lokal im Ordner `the-last-can` mit Python ab Version 3.9 den Befehl `python tools/serve.py` ausführen. [Spiel öffnen](http://127.0.0.1:8765/the-last-can/). Strg+C beendet den Vorschau-Server. Alternativ kann jeder statische HTTP-Server das Repository samt `assets/` ausliefern. Der direkte Doppelklick auf die HTML-Datei kann am Modulschutz des Browsers scheitern.

## Die ersten zwei Minuten

1. Wähle Martin, «Das Mittelland» und «Normal». Die Pistole feuert selbst. Die ersten Maschinen erreichen dich von den Feldwegen.
2. Öffne **Bau**. Wähle den Maschinengewehrturm. Tippe neben den Kern und bestätige den markierten Platz. Für 78 Schrott deckst du eine Flanke ab, ohne vorher ein Kraftwerk zu bauen. Die Uhr steht im Bauplan zwischen Wellen still. Im Gefecht läuft sie mit 12 % weiter.
3. Sammle Erfahrung und Schrott. Die normale Beute kommt am Wellenende automatisch zu dir. Ereigniskisten musst du selbst erreichen. Beim Stufenaufstieg pausiert der Kampf. Vergleiche die angezeigten Werte, würfle neu, verbanne eine unerwünschte Karte oder nimm Schrott.
4. Nimm für die Pistole die Präzisionsoptik. Baue die Pistole bis Stufe 8 aus. Mit einem Evolutionskern aus einem Bosskampf oder Ereignis kannst du bei der nächsten passenden Wahl die Doppelte Magnum erhalten.
5. Wähle den Kern oder ein Gebäude in der Bauansicht für Reparatur und Ausbau. Die Strombilanz zeigt Bedarf und Produktion. Ein Kraftwerk versorgt das gesamte Netz. Zwischen den Wellen gibt es sechs Sekunden Bauzeit, mit **1× / 2×** wechselst du das Tempo der Bauphase und mit **Welle starten** geht es sofort weiter.

| Aktion | Tastatur und Maus | Touch |
| --- | --- | --- |
| Laufen | WASD oder Pfeiltasten | Auf der linken Hälfte ziehen |
| Manuell zielen | Maustaste auf dem Feld halten | Rechts ziehen, parallel zur Bewegung möglich |
| Spezialfähigkeit | E | Spezial |
| Ausweichen | Leertaste und Richtung | Rolle und Richtung |
| Bauansicht | B, klicken und ziehen | Bau, antippen und verschieben |
| Pause, Inventar und Zielpriorität | Esc oder P | Porträt, Waffenleiste oder Pause |
| Zurück | Esc | Zurück oder Weiter |

Im Linkshändermodus wechseln Bewegung und Zielen die Seiten. Zielprioritäten sind Nähe, Stärke, wenige Lebenspunkte, Kernschutz und Bosse. Automatische Zielwahl, Schriftgrösse, Kontrast, Wetter, Erschütterungen, Partikel, Trefferblitze, Schadenszahlen, Kommentare, vier Grafikprofile, Steuergrösse, Deckkraft und acht Lautstärkeregler stehen in den Einstellungen. Ein Fokusverlust pausiert das Gefecht. Vor Entscheidungen bleiben die Angebote erhalten.

## Unterwegs und beim Bauen

**Schussbahn und Flanke.** Ein Krabbler vor deinem Ziel fängt die Kugel ab. Das Scharfschützengewehr trifft bis zu drei Maschinen hintereinander, die Armbrust zwei. Der türkise Rand zeigt die geschützte Seite, auch wenn der Schildträger nach oben oder unten schaut. Federt die Platte mit einem hellen Klang zurück, wechsle auf die andere Seite. Ein tiefer Schlag und ein kurzes Zucken zeigen den Rumpftreffer. Die [Bildfolgen und Messwerte](reports/treffer.md) zeigen beide Treffer und den Brückenangriff.

Wenn du dich zügig vom Kern entfernt bewegst, sinkt der Schaden. Ab 145 m steigt der Schutz, ab 245 m beträgt er 38 %. Der Wert erscheint neben deinen Lebenspunkten. Bleibst du stehen oder drückst gegen eine Wand, entfällt er. Ab 180 m heilt aufgesammelter Schrott bei Verletzungen 7 LP vor Heilungsboni. Pro Welle sind drei Bergungen im Abstand von mindestens vier Sekunden möglich. Automatisch eingesammelte Reste am Wellenende lösen keine Bergung aus.

Die Bauvorschau zeigt den erforschten Radius und den tatsächlichen Strombedarf. Generatoren laden nach einem Treffer deiner Figur erst nach drei Sekunden wieder deren Schild auf. Für dich zählt das stärkste aktive Feld zur Hälfte. Kern und Gebäude nutzen weiterhin alle Felder in Reichweite.

## Mannschaft

| Figur | Startwaffe und Preis | Rolle und Spezialfähigkeit |
| --- | --- | --- |
| Martin | Pistole · frei | Verteidiger mit 125 LP, Schutz und besserer Reparatur. Mit «Unaufhaltsam» rammt er eine Lücke in die Front. |
| Diana | Maschinenpistole · frei | Schnelle Berserkerin mit 90 LP und höherer Kadenz. «Feuerrausch» verstärkt sechs Sekunden lang ihre Salven und gibt ihr 25 Prozentpunkte zusätzlichen Schutz. |
| Lara | Scharfschützengewehr · 4 Dosen | Präzisionsschützin mit +16 % Reichweite, +10 Prozentpunkten Kritchance und +20 % Kritschaden. «Todesmarkierung» nimmt gefährliche Ziele unter Beschuss. |
| General Ted | Kampfdrohne · 8 Dosen | Kommandant mit günstigeren Bauten und stärkeren Drohnen und Türmen. «Geschäftsleitung greift ein» ruft acht Sekunden lang drei zusätzliche Drohnen, auch mit Schrotflinte oder Tesla-Spule. |

Die Figuren haben je drei [Funksprüche](voice.js) für 13 Situationen. Die Reihenfolge bleibt beim Laden erhalten. Die freie Startwahl von Schrotflinte und Tesla-Spule erfordert Forschung. «Build vormerken» markiert passende Waffen bei späteren Angeboten mit «Plan». Ein neuer Einsatz beginnt mit der gültigen Startausrüstung.

## Einsatzorte und Umfang

| Karte | Preis in Dosen | Taktische Besonderheit |
| --- | ---: | --- |
| Das Mittelland | 0 | Zwei Brücken am Bach, Feldwege, Heu und Zäune |
| Zürich Zero | 6 | Tramkreuz, Fahrzeuge und Unterführungen |
| Operation Gotthard | 13 | Vier Rampen zum Plateau, Brücke, Tunnel und angekündigte Lawinen |
| Industriegebiet 13 | 24 | Förderbänder, Dampf, Container und Werksstrom |
| Black Forest | 40 | Zwei Brücken, Nebel, Baumstämme, Tarnung und Radar |
| Area 51½ | 65 | Portale, Blitzfelder und wechselnde Sperren |

Alle sechs Karten verwenden den [gemeinsamen Plan aus 50 Wellen](threats.js) mit eigenen Angriffswegen, Kartenregeln und Bossfolgen. Die [Bossakten](FELDBUCH.md) enthalten alle 24 Gegnertypen und zehn Bosse samt Gegenmassnahmen. Ab Welle 51 gibt es zusätzliche Kombinationen und fünf wechselnde Modifikatoren. Die fünf Schwierigkeiten heissen Entspannt, Normal, Schwer, Albtraum und Geschäftsleitung.

Das [Arsenal](ARSENAL.md) führt alle 24 Waffen mit je acht Stufen, ihre 24 Evolutionen und Partner sowie die 19 Gebäude einschliesslich der Bergungsstation mit je drei Ausbauschritten auf. Der Kern hat fünf Stufen. Pro Einsatz passen sechs Waffen und sechs passive Gegenstände ins Inventar. Es gibt 86 passive Gegenstände, fünf Seltenheitsstufen, 15 [Ereignisse](engine.js), 57 [Erfolge](progress.js) und sechs Forschungswege. Die [Partitur](TON.md) verbindet zwölf Musikzustände mit 38 Geräuschereignissen und 24 Waffentimbres.

## Forschung und Fortschritt

Jeder Weg besteht aus zehn einmaligen Knoten in der angegebenen Reihenfolge. Sie kosten 3, 5, 8, 12, 15, 18, 24, 28, 34 und 45 goldene Dosen. Erforschte Effekte gelten ab dem nächsten Einsatz. Die [Werte und Voraussetzungen](progress.js) stehen auch direkt an den Karten des Forschungsbaums.

| Weg | Von links nach rechts |
| --- | --- |
| Charakter | Trainingslager · Leichtes Gepäck · Abrollen · Langer Schritt · Spurt · Ruhiger Puls · Kampfreflexe · Feldtraining · Nachwirkung · Zweite Luft |
| Waffen | Vollmantel · Kammergriff · Jagdpatent · Messvisier · Hohlspitze · Schnellverschluss · Langer Lauf · Kartusche · Funkenflug · Prototyp |
| Festung | Tragbalken · Pioniertrupp · Verbundstahl · Zement · Schraubenschlüssel · Fertigbau · Lafette · Leitstand · Normteile · Feuerleitung |
| Wirtschaft | Anschub · Sortierband · Feldstudie · Stammkundschaft · Restposten · Draht und Leim · Doppelschicht · Glücksgriff · Abwrackprämie · Goldreserve |
| Technologie | Flugschule · Linsenbank · Spannungsregler · Ausbreitung · Kondensator · Supraleiter · Induktion · Landerecht · Reaktorfusion · Schwarmfunk |
| Überleben | Bergung · Plan B · Feldmedizin · Stahlweste · Isolierung · Rettungsdecke · Aufladung · Ausschuss · Auswahlkomitee · Neun Leben |

**Speicherstand.** Es gibt einen laufenden Einsatz pro Browserprofil und Website-Ursprung. Beim Wellenwechsel, an Entscheidungen, nach Bauaktionen, beim Pausieren und beim Verlassen speichert das Spiel lokal in `nassfutter.the-last-can.v2`. Unter `.backup` liegt die letzte gültige Vorfassung. Der Einsatz enthält den Zufallszustand. Nur der noch offene Teil der Belohnungen wird gebucht. Eine Niederlage beendet den Einsatz, der Fortschritt bleibt. Nach einem Sieg bleibt die Entscheidung für den Endlosmodus verfügbar.

In den Einstellungen des Hauptmenüs kannst du JSON exportieren, importieren und das Profil mit Bestätigung zurücksetzen. Die Migration versteht ältere v1-Profile ohne aktiven Einsatz. Ein Export ist auch während einer Pause möglich. Beim Wechsel von Adresse, Browser oder Gerät die Datei mitnehmen. Private Fenster oder gesperrter Webspeicher können die dauerhafte Sicherung verhindern. Verwende für dasselbe Profil nur einen aktiven Spieltab.

## Entwicklung

Browser und Node verwenden dieselben ES-Module. [main.js](main.js) verbindet Bedienung, Zeitschritte, Audio und Speicherung. [engine.js](engine.js) verwaltet Einsatz und Phasen. [common.js](common.js) bündelt Zufall, räumlichen Index, Treffer und Effekte. [combat.js](combat.js), [arsenal.js](arsenal.js) und [fortress.js](fortress.js) verwalten Ausrüstung und Bauen. [director.js](director.js), [waves.js](waves.js), [bosses.js](bosses.js), [hazards.js](hazards.js) und [maps.js](maps.js) steuern die Angreifer und die Umwelt. [renderer.js](renderer.js) zeichnet die Welt. [climate.js](climate.js) stimmt Sonnenstand und Wetter für Bild und Ton aufeinander ab. [views.js](views.js), [input.js](input.js) und [style.css](style.css) steuern die Oberfläche. [storage.js](storage.js) prüft Spielstände.

**Testmodus.** Nur mit `?debug=1` erscheint die aufklappbare Testleiste mit FPS, Startwert, Karte, Figur, Welle, Zeitraffer, Gegnern, Bossen, Waffen, Evolutionen, Bauten, Ressourcen, Schutz, Posen, Effekten und Klängen. Der Testmodus verwendet ein getrenntes Profil im Arbeitsspeicher. Durch Entfernen des Parameters und Neuladen kehrst du zurück. Befehle und Messergebnisse stehen im [Prüfbericht](PLAN.md).
