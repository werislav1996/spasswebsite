# FEHLDRUCK 5.6 · Treffer und Folgen

Öffne **Üben → Pause → Trefferlabor**. Dort stehen 142 Grundmodelle, vier Unterläufe und 620 Kombinationen aus Modell und Ladung bereit. Für den Detailvergleich kannst du die Stufe unter **Optionen → Comicgewalt** oder direkt in der Wiederholung wechseln. Die Spielregeln und die Wertung bleiben gleich.

## Drei Spielproben

1. Wähle die Barrett M82A1 mit Explosivmunition, neun stehende Wachen, 6 m und Brust. Schiesse einmal und öffne **Pause → Treffer wiederholen**. Wähle unter **Ereignisse** zuerst den Treffer von Ziel 2, dann den von Ziel 3. Die Kamera sucht beim Wechsel einen freien Blick auf den gewählten Gegner. Du kannst den Winkel anschliessend selbst verändern. Mit **+1** siehst du dessen nächste Bewegung. **Automatik** folgt wieder dem jeweils letzten Treffer.
2. Wähle die P226 mit Brandmunition und ein Ziel ohne Weste. Nach einem einzelnen Treffer findest du einen Brandkontakt im Film. Lass beim anschliessenden Versuch mit dem Flammenwerfer den Nachbrand bis zum Erlöschen laufen, bevor du die Wiederholung öffnest.
3. Vergleiche zwei Aufnahmen mit derselben Aufstellung. Wähle in Film A eine einzelne Wache und wechsle zu Film B. Die Kamera folgt dort derselben Zielnummer. Die gemeinsame Zeitachse orientiert sich am ersten Schuss. Die Anzeige oben bezieht sich auf die gewählte Wache, die Kurven unten zeigen den gesamten Schaden der jeweiligen Gruppe.

## 5.6a · Einheitliche Trefferberechnung

Eine Druckwelle prüft sieben Körperzonen auf Entfernung und freie Sicht. Die stärkste erreichte Stelle bestimmt die Hauptreaktion, den Blutungsort, den Ton und die Angabe im Film. Ein direkter Treffer behält seinen Kontaktpunkt. Bei einem zusätzlichen Kopfbruch gibt es dafür einen eigenen Effektpunkt. Die Wertung zählt den ursprünglichen Treffer einmal.

Ein Verband behandelt eine einzelne Wunde. Eine weitere offene Stelle kann die Bewegung auch nach Speichern und Laden einschränken. Die optionale Einstellung **Blutverlust bei Gegnern** nutzt weiterhin eine gemeinsame Uhr je Wache.

## 5.6b · Kleidung und Uncut

Ein erneuter Treffer am selben Ort öffnet den alten Rand weiter. Ein älterer trockener Rand und die frische Stelle bleiben unterscheidbar. In Uncut zeigen Ein- und Austritt verschiedene Stoffkanten. Risse im Ärmel bewegen sich mit Oberarm oder Unterarm. Bei niedriger Grafikstufe entfallen feine Zusatzteile.

## 5.6c · Kopf, Grosskaliber, Schrot und Druck

Stirn und seitliche Helmtreffer haben eigene Details. Grosskaliber können zwei getrennte Öffnungen in der Kleidung hinterlassen. Bei Schrot bleiben auch weiter aussen liegende Kornkontakte im Muster sichtbar. Bis zu zwei zusätzliche Druckspuren zeigen weitere exponierte Stellen. Ein Folgetreffer an einer bereits gefallenen Figur berücksichtigt ihre aktuelle Lage und die Deckung.

## 5.6d · Haltung und Sturz

Das verletzte Bein gibt bei der nächsten Belastung nach. Eine zusätzliche Rumpfwunde erschwert das Aufrichten. Wenn die Schusshand verletzt ist, kann die Wache zur gesunden Hand wechseln. Dabei bleiben Waffe und Restmunition erhalten. Beim Sturz hängt das Abfedern an Boden und Wand davon ab, welcher Arm tragen kann.

## 5.6e · Spuren und Umgebung

Blut folgt dem Gefälle des bewegten Körperteils bis zum nächsten Gelenk. Die Austrittsstelle am Stoff bestimmt auch die Position der Bodenspur. Beim Anlehnen entsteht der Abdruck auf Höhe der offenen Stelle. In Uncut bilden sich auf geeigneten Wänden schmale Nebenläufe. Bei einem bodennahen Nachtreffer prüft ein zusätzlicher Strahl, ob sich direkt darunter eine erreichbare Fläche befindet.

## 5.6f · Brand, Verhalten und Bergung

Flammen und Russ folgen derselben Ausbreitung über bis zu vier Kleidungsbereiche. Der Verlauf hängt vom Material und der Art des Feuers ab. Stofffetzen und Taschen verkohlen beim Abkühlen. Löschen stoppt die Ausbreitung. Zurück bleiben Dampf und die bisherigen Russspuren.

Zeugen wenden sich dem getroffenen Kameraden zu. Wiederholte Schreckmomente beeinflussen die Deckungssuche. Bei der Bergung brauchen beide Wachen Platz. Beschuss kann die Hilfe unterbrechen, ein anderer Helfer kann übernehmen. Bei mehreren offenen Wunden folgt auf jede Binde eine eigene Entscheidung über die weitere Behandlung.

## 5.6g · Geräusche, Stimmen und Gesichter

Die [Klangbank](TON.md) ergänzt 25 Geräuscharten mit je vier Varianten sowie 25 deutsche Sätze mit je sechs Rollenbesetzungen. Schwere Treffer können Rufe abbrechen. In der Nähe reagieren Blick, Brauen, Lider und Kiefer auf Trefferseite, Atemnot und Hilfe. **Gesprochene Hilferufe** und **Schmerzlaute** haben getrennte Regler.

## 5.6h · Wiederholung und Grenzen

Das Labor markiert einzelne Ziele auch bei gleichzeitigen Treffern, ausserdem Bergung, Behandlung, Löschen und das Ende von Glut oder Dampf. Der Film folgt der laufenden Simulation bis zur Pause. Aktive Blutungen, Stürze und Brandreste verlängern den Ausschnitt auf höchstens 15 Sekunden und 450 Bilder. Bei längeren Serien rückt der Anfang nach.

Beim Sprung rekonstruiert der Film bleibende Oberflächenspuren aus höchstens 24 früheren Treffern, auf Mobilgeräten oder bei niedriger Grafikstufe aus acht. Kurzlebige Partikel werden dabei nicht vollständig zurückgerechnet. Frühere Geräusche, KI, Schaden und Punkte werden beim Suchen nicht erneut ausgelöst.

## Prüfungen im Spielordner

```sh
node tests/wirkung56.mjs
node tests/bewegung56.mjs
node tests/spuren56.mjs
node tests/brand56.mjs
node tests/klang56.mjs
node tests/audio-bank.mjs
node tests/labor56.mjs
node tests/filmspur56.mjs
node tests/kamera56.mjs
node tests/last55.mjs
node tests/serie53.mjs --lang
node tests/serie53.mjs --schutz
node tests/serie53.mjs --lauf
node tests/serie53.mjs --deckung
python -B tests/klang56.py /tmp/fehldruck56.wav
python -B tests/trefferhof53.py --druck --shots /tmp/druck56
python -B tests/trefferhof53.py --shots /tmp/labor56
python -B tests/impact.py --mode beide --szene arm kopf spreng spuren strahl naehe --shots /tmp/treffer56
```

Die vier Serien prüfen jeweils die Ausgabe, den Schuss oder Geräteeinsatz und die Aufzeichnung aller 620 Kombinationen. Der lange Versuch beobachtet acht Sekunden nach dem Auslösen. Die anderen Versuche prüfen Schutz, Bewegung und wechselnde Deckung. Ein Hilfsgerät oder ein Fehlschuss kann ohne Verletzung bleiben.

Der Lasttest erfasst den CPU-Aufwand für 20 und 40 Wachen mit zwei Grafikstufen. Die Bildproben verwenden Chromium mit emulierter Touch-Eingabe. Die Bildrate auf einem echten Mobilgerät lässt sich daraus nicht ableiten.
