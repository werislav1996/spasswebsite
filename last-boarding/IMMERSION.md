# Last Boarding · Der Alarm aus Martins Sicht

18. Dezember 2026 · [Spiel öffnen](index.html) · [Bedienung und Kampagne](ENTWICKLUNG.md) · [Bisherige Aufgabenliste](AUFGABEN.md)

Unter **Einstellungen → Immersionsmodus** den Haken setzen und eine neue Kampagne starten. Die Wahl bleibt im lokalen Flugbuch. Der Modus ist anfangs ausgeschaltet. Wer mit einem alten Kontrollpunkt einsteigt, setzt die Mission an der gespeicherten Stelle fort.

## Was du ausprobieren kannst

1. Bleib beim ersten Aufruf von Flug TED 141 kurz stehen. Rechts nimmt Diana den Koffer vom Wagen. Du kannst dich sofort bewegen, ihr folgen oder mit Ted zum Schalter gehen. Die Frachtliste und die Flugtafel bleiben die beiden Missionsziele.
2. Schau beim Alarm zur Rolltreppe. Ted warnt dich, das Licht fällt kurz aus und die Abflugtafel weist zum Ausgang. Du kannst schon während des Glasbruchs laufen und zielen. Die sieben späteren Filmsequenzen bleiben erhalten. Zeitrennen und Kapiteltraining behalten ihren bisherigen Einstieg.
3. Sichere die Frachtpapiere und öffne das Gitter. Begleite die sechs Reisenden nach links. Wer weit vorausläuft, muss wieder zur Gruppe zurück. Die letzten beiden warten aufeinander. Der Kontrollpunkt erscheint erst, wenn alle sechs unter dem grünen Schild angekommen sind.
4. Mia, Leo und die Katze sind zusätzliche Rettungen. Die beiden laufen nach der Hilfe selbst zum Sammelplatz. Das Miauen führt zur Katze beim Check-in und verstummt nach der Rettung.
5. Mit **Tab** oder **Ziel** rufst du für fünf Sekunden Auftrag, Karte und Munition auf. **Ständige Zielanzeige** lässt die Orientierungshilfe eingeblendet. Wenig Munition, Nachladen, Waffenwechsel und Inspektion bringen den Munitionsstand zurück. Untertitel, akute Gefahr und wichtige Zeitlimits bleiben sichtbar.

| Einstieg während der Durchsage | Glasbruch und Wechsel zur Fluchtanzeige |
| --- | --- |
| ![Diana am Wagen mit dem goldenen Koffer, Ted auf dem Weg zum Check-in](immersionsbilder/start.jpg) | ![Ted warnt Martin, während die Anzeige auf Ausgang wechselt](immersionsbilder/alarm.jpg) |
| **Die letzten beiden gehen gemeinsam** | **Die Gruppe erreicht den Sammelplatz** |
| ![Reisende auf dem Weg zwischen Schaltern und Gepäckausgabe](immersionsbilder/flucht.jpg) | ![Reisende unter dem Ausgangsschild, der Kontrollpunkt ist erreicht](immersionsbilder/ausgang.jpg) |

## Was in beiden Modi passiert

**Körper und Ausrüstung.** Beim Blick nach unten siehst du Weste, Beine und Schuhe. An einer markierten Barriere stützt sich Martin mit der Hand ab. Die Haltung passt sich an Treppen und Verletzungen an. Vor einer Wand zieht er die Waffe in der Hüfthaltung zurück. Das Visier bleibt beim Anlegen ausgerichtet. Hülsen und leere Wechselmagazine prallen an Hindernissen ab. Bei einer Teilnachladung bleibt das Magazin erhalten. Waffen mit Röhren- oder Gurtzuführung werfen kein Wechselmagazin ab.

**Geräusche und Stimmen.** Dreh dich im Terminal einmal um. Rolltreppe, Gepäckband, Schritte, Katze und Wasser wechseln mit deinem Blick die Stereoseite. Deckung dämpft den Schall. Ein knapp vorbeifliegendes Geschoss ist auf der Seite des Vorbeiflugs zu hören. Wachen reagieren auf einen sichtbaren Ausfall, geben ein Zeichen und rufen nach Deckung. Ted sucht bei einem Gespräch Blickkontakt, soweit es seine aktuelle Aufgabe zulässt.

**Flughafen.** Die rote Leitung über den Schaltern hat drei Sprinkler. Beim Glasbruch springt der erste an. Ein Treffer an der Leitung verlegt den Wasserstrahl zum nächsten Sprinkler. Nach dem Laden gilt die gespeicherte Missionszeit für das Leck. Auf dem Vorfeld weht der Triebwerkswind Gepäckanhänger davon. Bei reduzierter Bewegung entfallen unter anderem Flackern, Tropfen und fliegende Kleinteile. Die niedrigste Grafikstufe spart Hülsen und Magazine ein.

| Zurückhaltende Anzeigen mit Untertitel | Wasser nach einem Leitungstreffer |
| --- | --- |
| ![Auftrag und Munition sind ausgeblendet, Dianas Untertitel bleibt lesbar](immersionsbilder/anzeigen.jpg) | ![Wasser fällt aus der roten Leitung hinter den Schaltern](immersionsbilder/wasser.jpg) |
| **Hand und Knie beim Übersteigen** | **Blick auf das leere Magazin** |
| ![Martin stützt sich an der gelben Barriere ab](immersionsbilder/barriere.jpg) | ![Weste, Beine und das ausgeworfene Magazin auf den Fliesen](immersionsbilder/magazin.jpg) |

Die Bilder stammen aus dem laufenden Spiel in Firefox. Für einzelne Motive stellen die Tests Blickwinkel, Position und Missionszustand gezielt ein. Die vollständigen Kampagnenläufe prüfen den Fortschritt separat.

## Umsetzung und Spielstände

- [director.js](director.js) bewegt beim spielbaren Diebstahl dieselben Requisiten wie im Film. [mission.js](mission.js) steuert die Ereignisse über die Missionsuhr. Beim Alarm im Immersionsmodus behält Martin seine Blickrichtung.
- [airport.js](airport.js) speichert Position, Schreckpause und Schrittphase der sechs Reisenden in `story.evacGroup`. `story.escort` bildet die langsamste Person auf die bisherige Skala von 0 bis 16 ab. Ted und Verstärkungen lesen diese Skala weiter. Alte Kontrollpunkte ohne Gruppe rekonstruieren die Positionen aus dem bisherigen Fortschritt. Die Freigabe prüft die sechs Zielpositionen. `boardingTravellerAt` liefert für Mia und Leo den Ort für Darstellung, Stimme und Ankunft.
- [immersion.js](immersion.js) enthält die Anzeigensteuerung, die Sprinkler und Zeitmarken für [20 deutsche Sprachclips](terminal-radio.mp3). Vier lokale synthetische Stimmen sprechen die zusätzlichen Zeilen. [radio.js](radio.js) wartet auf die Freigabe der Audioausgabe. [soundscape.js](soundscape.js) erzeugt die Umgebungsgeräusche mit Web Audio. Das Spiel braucht dafür keinen externen Sprachdienst.
- [mobility.js](mobility.js), [view.js](view.js) und [effects96.js](effects96.js) steuern Körper, Waffe und ausgeworfene Teile. Beim Neustart und am Kontrollpunkt werden kurzlebige Effekte und laufende Geräusche zurückgesetzt.

## Prüfprotokoll

Die Befehle laufen vom Stammverzeichnis des Repositorys aus. Die Browserprüfungen verwenden Python, Playwright und Firefox.

| Prüfung | Ergebnis |
| --- | --- |
| `node --test tests/last-boarding*.test.cjs` | 111 Tests bestanden. Darunter sind alte Spielstände, Fluchtwege, Pausen bei Gefahr, Bodenhöhe, Kollisionen und räumliche Geräusche. |
| `python -X utf8 tests/last-boarding-immersion.py --campaign` | Immersionsmodus nach Neuladen aktiv, erste Durchsage gestartet, alle 20 Tonabschnitte dekodiert und auf Signal geprüft. Diebstahl, freie Kamera, Alarm, Pause, Anzeigen, Leitungstreffer, Kontrollpunkt, Reaktion einer Wache und Neustart geprüft. Die Lounge-Route endete mit einem Sieg. |
| `python -X utf8 tests/last-boarding-browser.py --firefox` | Vier reguläre Kampagnen abgeschlossen. Café und Lounge, alternative Rückwege, Wiederaufnahme, reduzierte Bewegung und übersprungene Filme. Alle fünf Kampagnen prüfen die sechs tatsächlichen Ankünfte. |
| `python -X utf8 tests/last-boarding-soundscape.py --firefox` | Beide Kanäle im Audio-Puffer gemessen. Schritt rechts, Vorbeiflug links, hörbare Dämpfung hinter Deckung und Stille bei ausgeschaltetem Ton. |
| `python -X utf8 tests/last-boarding-body.py` | Sechs Ansichten für Stehen, Hocke, Wand, Barriere, Nachladen und Boden geprüft. |
| `python -X utf8 tests/last-boarding-scenes.py --firefox --routes` und separat `--check` | Drei Fluchten einschliesslich Zeitrennen und Laden am Kontrollpunkt. 41 Szenenprüfungen bestanden. |
| `python -X utf8 tests/last-boarding-arsenal.py --firefox` und `python -X utf8 tests/last-boarding-ballistics.py --firefox` | 29 Waffen und die Ballistik mit verschiedenen Eingaben geprüft. |

**Grenzen der Prüfung.** Die Sprachaufnahmen sind synthetisch. Die Messung im Audiopuffer ersetzt keine Hörprobe mit Kopfhörern. Ein physisches Mobilgerät und ein echter Controller standen nicht zur Verfügung. Der vollständige Vergleich von Handkontakt und Geräusch bei allen Interaktionen bleibt ebenfalls offen. Siehe [B05 und Q04](AUFGABEN.md).
