# FEHLDRUCK 5.2 · Treffer, Feuer und Stürze

Auf dem Übungshof kannst du jetzt beobachten, wie eine Wache nach einem Treffer die schmerzende Stelle hält. Im Einsatz versucht sie, aus der Schusslinie zu kriechen. Ein Kamerad kann sie verbinden. Im Laufe der nächsten Sekunden zeichnet sich die Verletzung auf dem Verband ab.

## Im Spiel ausprobieren

- Unter **Optionen → Comicgewalt** ist **Voll** voreingestellt. **Extrem** ergänzt Übertrag auf Kameralinse, Hände, Waffe und benachbarte Figuren. Schiesse im freien Gefecht aus der Nähe und wechsle danach die Waffe. Die Tupfer auf der ersten Waffe bleiben an ihrem Modell. Die Kamera wird nach 2,6 Sekunden wieder frei.
- Mit **Blutmenge**, **Wandspuren**, **Kameraspritzer** und **Hände und Ausrüstung** bestimmst du die Darstellung. Bei **Bewegungsarm** laufen die Kameraspritzer nicht am Bildschirm hinunter. Hinweise für die Wachen bleiben bei abgeschalteter Blutdarstellung als dunkle Flecken erkennbar.
- **Spurdauer** reicht von 5 bis 105 Sekunden. Der Ausgangswert liegt bei 30 Sekunden. Feuchtigkeit verkürzt die Dauer. Die Wachen werten nur frische Hinweise aus. Der Regler begrenzt auch diese Zeit und das Aufnehmen neuer Spuren an den Schuhen.
- **Gesprochene Hilferufe** steuert die neuen Sätze im Dialogkanal. **Schmerzlaute** steuert Atem, Husten und wortlose Reaktionen. Die Untertitel bleiben mit stummgeschalteten Rufen verfügbar.

## Was sich geändert hat

| Teil | Verhalten |
| --- | --- |
| 5.2a · Körperzonen | Hand, Unterarm, Fuss und Schienbein können sich beidseitig einzeln lösen. Der verbleibende Abschnitt hat eine eigene Trefferfläche. Am Kopf unterscheidet die Darstellung Visier, Kinn, Wange, Schläfe, Scheitel und Hinterkopf. |
| 5.2b · Kleidung und Verbände | Nahe Treffer von derselben Seite vergrössern die Wunde bis zur fünften Stufe. Eine einzelne Schrotgarbe zählt dabei einmal. Stoff und Verband verfärben sich mit der Zeit. |
| 5.2c · Umgebung | Richtung, Entfernung, Waffenprofil und Ladung steuern die Spritzer. Wände und geschlossene Türen blockieren den Übertrag. An vertikalen Flächen laufen grössere Flecken herunter und trocknen nach. Die niedrige Grafikstufe spart die zusätzlichen Wandbahnen ein. |
| 5.2d · Stürze | Je nach Haltung stützen sich Wachen mit einer oder beiden Händen ab, sinken verzögert zusammen, rutschen an Wänden ab oder kippen über eine Tischkante. Gibt die Auflage nach, löst sich der Griff. |
| 5.2e · Feuer | Die Schwärzung folgt den betroffenen Körperzonen. Brennende Kleidung und glühende Ausrüstung können dafür vorgesehene Papierbestände und Tanks entzünden. Beschädigte Sprinkler, Pulverlöscher und austretendes Kühlmittel ergänzen die Löschstellen. Der Gletscher löscht auch glühende Gegenstände in Reichweite. Die verfügbaren Löschstellen hängen von der Karte ab. |
| 5.2f · Verwundete | Die Wache hält eine Verletzung, ermüdet und sucht auf Bodenhöhe einen erreichbaren Weg in Deckung. Ein Verband beendet die zusätzliche Erschöpfung. Der optionale Blutverlust bleibt standardmässig aus. |
| 5.2g · Geräusche | Wache, Streife und Wachleiter haben je 15 deutsche Sätze. Verletzung, Abstand, Richtung und Wände beeinflussen den Klang. Elf zusätzliche Geräusche begleiten unter anderem das Abstützen, Rutschen, Kriechen und Übergreifen des Feuers. |
| 5.2h · Physik und Spielstand | Ausrüstung, verbleibende Gliedmassen und Belag beeinflussen Bewegung und Reibung. Passende direkte Nachtreffer können neue Wunden erzeugen oder lose Teile verschieben. Sie bringen keine weiteren Punkte und keine zweite Beute. |

Alle **142 Grundmodelle** nutzen die gemeinsamen Kontakt-, Animations- und Tonregeln. Der Test der Ladungen zählt 607 Kombinationen der Grundmodelle und acht weitere der beiden Schrotmodule. Taser, Leuchtpistole, Flammenwerfer, Haftladung, Gämse, Hornisse, Gletscher und Alpenblick behalten ihre gesonderten Wirkungen. Die mechanischen Klänge von Tomahawk, RSh-12 und Nitro wurden deutlicher voneinander abgegrenzt. Die bisherigen Nachladesequenzen bleiben erhalten.

Spuren und Zustände an der Figur werden beim Laden geprüft. Die zusätzlichen Spritzer auf der Kamera und auf getragenen Modellen gehören zur aktuellen Darstellung und werden nach einem Neustart nicht wiederhergestellt. Das Spiel speichert weder Grafikobjekte noch Audioquellen.

## Nachprüfen

Im Verzeichnis `fehldruck` ausführen.

```sh
for test in arsenal51 impact50 zonen52 spuren52 spritzer52 sturz52 versorgung52 versorgung52-bild klang51 audio-bank arsenal142-bild arsenal142-klang; do
  node "tests/$test.mjs" || exit 1
done
python -B tests/klang52.py /tmp/fehldruck-rufe.wav
python -B tests/audio.browser.py
python -B tests/optionen51.py
python -B tests/impact.py --mode beide --szene naehe spuren arm strahl spreng --shots /tmp/fehldruck-bilder
node --expose-gc tests/impact50-last.mjs
```

Der Klangvergleich erfasst vier Varianten für jedes der 142 Modelle und vier weitere für den vorhandenen Akimbo-Eintrag. Die Bildtests verwenden Chromium mit Maus und emulierter Touch-Eingabe. Die Lastprobe misst die CPU-Zeit der Simulations- und Modellschritte. Die tatsächliche Bildrate eines Telefons hängt zusätzlich von dessen Grafikchip ab.
