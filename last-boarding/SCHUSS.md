# Last Boarding · Waffen in Bewegung

18. Dezember 2026 · [Waffenübersicht](WAFFEN.md) · [Ballistik und Deckung](WAFFEN-TEST.md) · [Einstieg und Bedienung](ENTWICKLUNG.md)

## Ausprobieren

In der **Werkstatt** eine Waffe wählen und **Schuss** drücken. Modell drehen, den Schalldämpfer einschalten und die Vorschau wiederholen. Unter **Training** lassen sich dieselben Bewegungen aus Martins Sicht ausprobieren. Mit der rechten Maustaste anlegen, mit der linken schiessen und mit **R** nachladen. In der Werkstatt führt **Leer** die Nachladebewegung nach dem letzten Schuss vor.

| Offene Mündung | Schalldämpfer |
| --- | --- |
| ![Feuerstrahl der TED-AR von der Seite](waffenbilder/schuss-workshop.jpg) | ![Dünne Rauchfahne am Ende des Dämpfers](waffenbilder/schuss-workshop-quiet.jpg) |
| ![Mündungsfeuer aus der Hüfte](waffenbilder/schuss-hip.jpg) | ![Aufsteigender Rauch nach einem gedämpften Schuss](waffenbilder/schuss-smoke.jpg) |

## Verschluss und Hände

Die erste Bewegung folgt dem Abziehen. Danach federt die Waffe zurück und der Verschluss schliesst. Repetieren, Pumpen und Unterhebel haben jeweils einen eigenen Handgriff. Die Pause am Ende einer Dreierserie hält den Verschluss nicht mehr auf. Bei leerer Pistole bleibt der Schlitten bis zum Einsetzen des neuen Magazins hinten.

| Pistole nach dem letzten Schuss | TED-VENTION beim Repetieren |
| --- | --- |
| ![Zurückgezogener Schlitten der Gold Eagle](waffenbilder/schuss-pistol.jpg) | ![Die rechte Hand greift den Kammerstängel](waffenbilder/schuss-bolt.jpg) |
| **MURR-14 mit einzelner Patrone** | **MOGGI 4 mit offenem Gurtdeckel** |
| ![Die linke Hand führt die Patrone zu](waffenbilder/schuss-tube.jpg) | ![Geöffneter Deckel über der Gurtzuführung](waffenbilder/schuss-belt.jpg) |

Bei DONNERPFOTE, MURR-14 und WESTERN 87 bleibt das Rohr montiert. Die Animation zeigt je nach fehlender Munition ein bis drei einzelne Patronen. Grössere Füllungen fasst sie in drei Bewegungen zusammen. Das Einrasten ist je Bewegung hörbar. Bei ATLAS B7 und MOGGI 4 öffnet sich der Gurtdeckel vor dem Wechsel und schliesst vor dem letzten Verschlussgriff. Kapazität, Ladezeit, Schaden, Schussfolge und Trefferberechnung bleiben erhalten.

## Zielen und Treffer

Die Flamme beginnt am modellierten Laufende. Einzelne Flammenzungen reichen nach vorne. Visierung und Gehäuse können sie verdecken. Der Schalldämpfer verlegt den Ursprung ans Ende des Aufsatzes. Dort tritt eine schmale Rauchfahne aus. Der ältere Rauch löst sich vom Lauf, steigt auf und verzieht sich. Beim Blick durch ein voll vergrössertes Scharfschützenvisier bleibt das Waffenmodell wie bisher ausgeblendet. Reduzierte Bewegung unterdrückt Blitz und Rauch.

| Gedämpft mit Rotpunkt, bisher | Dieselbe Waffe nach 240 ms, jetzt |
| --- | --- |
| ![Bisher verdeckter Rauch im Zielbild](waffenbilder/schuss-zuvor.jpg) | ![Rauch zieht hinter der Visierung hoch](waffenbilder/schuss-quiet-aim.jpg) |
| **Treffer mit offener Mündung** | **Letzter Treffer mit zusätzlichen weissen Strichen** |
| ![Weisses Trefferkreuz mit freier Mitte](waffenbilder/schuss-aim.jpg) | ![Goldene Bestätigung beim Ausschalten eines Gegners](waffenbilder/schuss-hit.jpg) |

Ein normaler Treffer gibt einen kurzen weissen Impuls. Der letzte Treffer leuchtet golden und erhält vier zusätzliche Striche. Ein [Kopftreffer](waffenbilder/schuss-head.jpg) bleibt rot, auch in Kombination mit einem letzten Treffer. Das kurze Geräusch setzt 18 ms nach dem Schuss ein. Der zweite Anschlag und der Ausklang unterscheiden die Trefferarten. Die neuen Klänge entstehen lokal mit Web Audio.

## Nachweise

Vergleich mit [f8f829f](https://github.com/werislav1996/spasswebsite/commit/f8f829f0f9cee7811b03a24a85b2ca34614c0623). Die Bilder stammen aus Firefox 155. Der Test stellt die Schusszeit und für die Farbprüfung die Trefferart gezielt ein. Für die tatsächliche Trefferauswertung gibt es eigene Ballistiktests.

| Prüfung im Repository | Beobachtung |
| --- | --- |
| `node --test tests/last-boarding*.test.cjs` | 118 Tests bestanden. Darunter sind die 29 Verschlüsse, leere Pistolen, die drei Röhrenmodelle, zwei Gurtdeckel, schnelle Schussfolgen und die Rückkehr in die Ruhepose. |
| `python -X utf8 tests/last-boarding-fire.py` und separat mit `--baseline` | Vergleich des Bildpuffers bei 960 × 540 mit sichtbaren und ausgeblendeten Effekten. Im gedämpften Rotpunktbild der TED-AR nach 240 ms änderten sich vorher 0 und jetzt über 1 500 Pixel um mindestens 10 von 255 Stufen in einem Farbkanal. Die Mitte des Absehens blieb frei. Zusätzlich wurden 390 × 844 und 844 × 390 im Browser geprüft. |
| `python -X utf8 tests/last-boarding-fire-audio.py` | Alle 29 gedämpften Eigenschüsse im Terminal lagen nach der Dynamikkompression 3,64 bis 4,24 dB über dem vorherigen Pegel und blieben leiser als offene Schüsse. Gemessen wurde die Signalenergie über jeweils 850 ms bei gleicher Abspielgeschwindigkeit. Sechs Kontrollvergleiche für entfernte Schüsse, ungedämpften Ton und die gemeinsam genutzten Klänge blieben unverändert. |
| `python -X utf8 tests/last-boarding-arsenal.py --firefox` und `python -X utf8 tests/last-boarding-ballistics.py --firefox` | 29 Modelle im Training und Einsatz, emulierte Touch-Eingaben, Schussverhalten mit Deckung, Streuung und Wechsel geprüft. |
| `python -X utf8 tests/last-boarding-body.py` | Sechs Körper- und Waffenansichten einschliesslich Wandkontakt, Barriere und fallendem Magazin bestanden. |
| `python -X utf8 tests/last-boarding-browser.py --firefox` und `python -X utf8 tests/last-boarding-immersion.py --campaign` | Vier reguläre Kampagnen und ein Durchgang im Immersionsmodus abgeschlossen. |

Die Messung vergleicht digitale Signale. Die wahrgenommene Lautstärke und die Haptik auf einem echten Mobilgerät wurden nicht beurteilt. Die Bilder im Bericht werden beim Spielen nicht geladen.
