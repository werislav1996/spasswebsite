# FEHLDRUCK · Waffenwahl und bestehende Spielstände

## Die erste Ausgabe

In der Werkstatt des Archivs und auf dem Schiessstand stehen alle 47 Grundmodelle bereit. Die Doppel-Korrex bleibt auf ihrer bisherigen Übungstaste erreichbar. Sie ist die Paarform der Korrex 9 und verbraucht einen Platz.

Beim ersten Start bleiben die bisherigen 16 regulären Modelle verfügbar. Mitgeführte Modelle und feste Vorgaben der Mission kommen je nach Karte hinzu. Ein Abschluss schaltet die vollständige Startwahl frei. Ein abgebrochener Ausrüstungsdialog, eine Übung oder ein Duell erteilen keine Freigabe. Bereits erreichte Abschlüsse, archivierte Resultate, SWISSMAN-Freigaben und die zweite Schicht werden beim Öffnen berücksichtigt. Die bisherigen sechs Varianten behalten ihre eigenen Fundbedingungen.

| Platz | Auswahl nach Freigabe | Interner Index |
| --- | --- | --- |
| 1 · Hauptwaffe A | 40 Modelle | 1 |
| 2 · Hauptwaffe B | 40 Modelle | 2 |
| 3 · Seitenwaffe | 14 Modelle | 0 |

Die sieben Maschinenpistolen passen auf jeden Platz. Ein Modell kann nur einmal im Trageplan vorkommen. Für die sieben bisherigen Paare sowie Glock 18, Beretta 93R und MP7 bleibt Akimbo eine Einstellung am Exemplar. Beim Kapitelwechsel werden Modell und Paarwahl vorgemerkt. Die neue Ausgabe verwendet die Werkstattvorgaben und die Startmunition der neuen Mission. Beim Fortsetzen eines Kontrollpunkts bleiben die tatsächlichen Waffen und Füllstände erhalten.

Die Gatling bietet einen Reflexrahmen mit Hitzering. Am Vierdruck lassen sich Tragegriff und Zielrahmen gemeinsam anbringen. Für den Hitzesatz gibt es eine Schutzscheibe mit Füllstand, für den Locher einen Handschutz an der Stützhand. Die vier Modelle behalten ihre bisherigen Grundausstattungen.

Für Adlerauge bleiben SG 550 und M82 vor der Freigabe fest zugeteilt. Danach sind sie die Empfehlung. Wer die M82 abwählt, findet sie im Leitstand links am mittleren Fenster.

Die Auswahl liegt in [startauswahl.js](startauswahl.js) und [trageplan.js](trageplan.js). Die Modelle und ihre Optionen werden in [ausruestung.js](ausruestung.js) und [werkstatt-teile.js](werkstatt-teile.js) geprüft. Die Freigabe folgt `book.startwaffen` in [bilanz.js](bilanz.js), [archive.js](archive.js), [swiss-menue.js](swiss-menue.js) und [zweite-schicht.js](zweite-schicht.js).

## Übernahme

Die Speicherorte bleiben unverändert. FEHLDRUCK verwendet `nassfutter.fehldruck.v2`, SWISSMAN die eigenen Schlüssel unter `nassfutter.fehldruck.swissman.v1.`. Die Werkstattvorgaben unter `nassfutter.fehldruck.werkstatt.v1` enthalten nun ein Profil mit Version 6. Laufende Spielstände tragen `waffenstand = 7`. Der Dienstplan behält `armory = 5`.

[save.js](save.js) und [swiss-lauf.js](swiss-lauf.js) lesen eine Kopie ein. [waffen-bestand.js](waffen-bestand.js) übernimmt in `siebteAusgabe` die bisherigen Waffendaten. [werkstatt-profil.js](werkstatt-profil.js) übernimmt getrennt davon die archivierten Vorgaben.

- Die bisherige Schaftauflage, der leichte Schaft und das Schulterpolster wandern von der Stützhand auf den Schaftplatz. Ein montiertes Zweibein bleibt an der Stützhand. Der bisherige Dämpfer bleibt in seiner bisherigen Form montiert.
- Eingesteckte, abgelegte und getauschte Exemplare sowie Beute, die Waffe in der Wechselanimation, laufende Montagen und Geschosse im Flug werden einzeln geprüft. Der Einrastpunkt der Montage bestimmt, welche Ausstattung aktiv ist.
- [arsenal-ladung.js](arsenal-ladung.js) ergänzt neue Munitionssorten eines alten Exemplars mit leerer Reserve. Für den neu eingeführten gemeinsamen Unterlauftank stehen 48 Einheiten bereit. Alte Granaten und Schrotvorräte bleiben erhalten.
- Beide Kästen des G36C haben getrennte Zähler und Ladungsfolgen. Ein Kastenwechsel vertauscht die beiden Bestände. Eine volle Reserve kann die Demontage verhindern, wenn für die entnommenen Patronen kein Platz frei ist.
- Bei Spielständen aus `cdd5b7f` aktualisiert [swiss-altdienst.js](swiss-altdienst.js) bekannte frühere Schichtmuster in Kloten und die alten Fahrbahnhöhen an Tunnelportal und Ausfahrt. Der Dienst und die Standorte durchlaufen anschliessend die Kartenprüfung.

## Prüfungen am 23. Dezember 2026

Aus dem Verzeichnis `fehldruck` ausführen. Die Argumente in spitzen Klammern bezeichnen lokale Referenzordner oder Prüfdateien.

```text
node tests/arsenal47-bestand.mjs <7a29d0f1/fehldruck>
node tests/startwaffen-modelle.mjs
node tests/startwaffen-adlerauge.mjs
node tests/startwaffen-zuerich.mjs <Zielstand.json>
python -B -X utf8 tests/startwaffen-menue.py <Zielstand.json> <Bildordner>
python -B -X utf8 tests/werkstatt7.py --gpu --shots <Bildordner>
node tests/waffenstand3.mjs
node tests/waffenstand3.mjs <7ea30e1/fehldruck>
node tests/waffenstand4.mjs
node tests/waffenstand5.mjs
node tests/waffenstand6.mjs <cdd5b7f/fehldruck>
```

Die Bestandsprüfung erfasste über alle 47 Grundmodelle 1 015 einzeln wählbare Teile und Einstellungen, sechs Varianten und acht Montageabläufe. Jeder auswählbare Wert wurde montiert und über das Werkstattprofil wieder geladen. Die Modellprüfung erfasste 2 256 bestätigte Ausgaben mit Wiederaufnahme, 432 Paarproben und 12 Kapitelwechsel. Die Bestandsprüfung übernahm 64 echte gespeicherte Zustände aus den Referenzmodulen von `7a29d0f1`, darunter 25 Kartenstarts, offene Montagen und laufende Geschosse. Aus `cdd5b7f` wurden 25 Referenzstände erneut geladen. Die Prüfung für Ausgabe 2 lief mit erzeugten Prüfdaten und zusätzlich mit den Originalmodulen von `7ea30e1` auf allen zwölf damaligen Karten. Für die Ausgaben 3 und 4 wurden die historischen Module von `4746f50` und `3e9acab` verwendet.

In Chrome wurden die Werkstattmodelle, Profilauswahl, gegenseitige Sperren, die Freigabe nach dem Zürcher Zieleinlauf und das Laden in Kloten geprüft. Desktop mit 1366 × 768 und emulierte Touchbedienung mit 844 × 390 waren erfolgreich. Die Werkstatt wurde zusätzlich bei 390 × 844 auf horizontales Überlaufen geprüft. Die Prüfungen belegen keinen Lauf auf einem physischen Telefon und keine vollständige Sichtprüfung aller möglichen Kombinationen.
