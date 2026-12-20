# LEFT 4 TED · Prüfberichte

## Sturz und Rettung am 20. Dezember 2026

Geprüft wurde `left-4-ted` im lokalen Branch `codex/left-4-ted-rettung-2012` auf Basis von `2038caa`. Die vier im Auftrag genannten Git-Blobs stimmten mit diesem Stand überein. Windows, Node 24.15.0, Playwright für Python und Chrome 159.0.8154.108 mit WebGL. Alle Zeiten im Spiel beziehen sich auf die Simulationsuhr.

[![Martin stürzt im Sprung. General Ted kniet ab, fasst seinen Unterarm und zieht ihn hoch.](previews/sturz-und-rettung.webp)](previews/sturz-und-rettung.webp)

Die acht Bilder stammen aus der laufenden Simulation im Sonnenhof. Der [Modelltest](../tests/left-4-ted-contact.browser.py) verwendet dafür zwei feste Kamerapositionen und ein zusätzliches Licht. Mit `python -X utf8 tests/left-4-ted-contact.browser.py left-4-ted/previews` lässt sich die Folge neu aufnehmen.

### Zeit und Flugbahn vor und nach der Änderung

**M1, M9 · Ausgangsstand fehlgeschlagen.** Beide Diagnoseblöcke aus dem Auftrag liefen einzeln mit `node --input-type=commonjs` im Projektstamm. Vor den Änderungen am Spiel schlugen 23 der ersten 29 [Regressionstests](../tests/left-4-ted-contact.test.cjs) fehl. Nach 3,5 Sekunden Verband übernahm das Aufhelfen 93,78 % Fortschritt. Der Feuerkontakt im Sprung liess Martin über dem Boden liegen.

| Vorherige Behandlung | Fortschritt nach dem Treffer vorher → jetzt | Dauer der Rettung vorher → jetzt | Ergebnis jetzt |
| --- | --- | --- | --- |
| Nur im Trefferschritt | 0,44 % → 0 % | 3,10 → 3,10 s | 1 Hilfe, Verband behalten |
| 3,5 s | 93,78 % → 0 % | 0,20 → 3,10 s | 1 Hilfe, Verband behalten |

| Frequenz | Scheitel gesund und getroffen vorher → jetzt | Resthöhe getroffen nach 2 s vorher → jetzt | Schritte im gesunden Sprung vorher → jetzt |
| --- | --- | --- | --- |
| 30 Hz | 1,260 → 1,210 m | 1,257 → 0 m | 0,367 s → keine |
| 60 Hz | 1,210 → 1,210 m | 1,208 → 0 m | 0,350 und 0,700 s → keine |
| 120 Hz | 1,185 → 1,210 m | 1,184 → 0 m | 0,342 und 0,683 s → keine |

**M1, M9 · Wiederholung bestanden.** Beide Rettungen dauerten 186 Schritte bei 60 Hz. Die Behandlung danach brauchte mit bereits gewähltem Verband alle 225 Schritte. Nach dem Aufhelfen gab es 1 Lebenspunkt, 34 vorübergehende Punkte und 1,8 s Schutz. Bei zwei Helfern zählte genau ein Abschluss. Geprüft wurden auch Loslassen, Zielwechsel, Entfernung, Wand, Schaden, Griff, Tod, Steuerungswechsel und die Pistole am Boden.

In allen sechs Sprüngen der Diagnose gab es genau einen Landekontakt. Nach dem Treffer blieb Martin kampfunfähig. Auch die Treffer kurz vor dem Scheitel und im letzten Flugabschnitt endeten am Boden. Bei 60 Hz blieb der Abstand über der 1 m hohen Sperre im Sonnenhof 21 cm. Bei durchgehendem Vorwärtslaufen ab z = −13 m landete Martin wie zuvor im 49. Schritt bei z = −16,961 m. Weitere Fälle waren Glas, eine Kiste auf 4,42 m, die Kante danach, Treppen, Stoss, Fänger, Botübernahme, MG und Schutzkammer.

### Rettungen im Spiel und im Koop

**A4, M3, M9, T1, T2 · Bestanden.** Im [Browserlauf unter Druck](../tests/left-4-ted-rescue.browser.py) stand Diana mit einem Lebenspunkt vor Martin. Ein Feuerkontakt unterbrach ihren Verband. Die Testuhr wartete auf die Eingaben. Ab dem Aufhelfen griffen drei gewöhnliche Infizierte aus rund neun Metern an. Treffer, Botentscheidungen und Abschluss liefen im regulären Spielkern auf Normal mit Startwert 418 und Einsatz 7342. Alle sechs Versuche endeten mit einer einzigen Hilfe und Martins unbenutztem Verband.

| Ort | Tastatur und Maus | Emulierter Touch | Abschluss ab Martins Wechsel auf «Retten» |
| --- | --- | --- | --- |
| Sonnenhof | 1366 × 768 | 844 × 390 | Martin nach 3,100 s |
| Station Süd, Spitalflur | 1366 × 768 | 390 × 844 | Martin nach 3,100 s |
| Bergstation auf 3,50 m | 1366 × 768 | 844 × 390 | Martin wurde getroffen. Lara beendete ihren eigenen Versuch nach insgesamt 3,217 s. |

**M10, P3 · Erster Anzeigetest fehlgeschlagen.** Der Balken stand bei 89,78 %, obwohl die Simulation bereits 90,32 % meldete. Bei einem Steuerungswechsel ohne weiteren Schritt blieb die alte Anzeige kurz sichtbar.

**M10, P3 · Wiederholung bestanden.** `node tests/left-4-ted-net.cjs` prüfte vier Verbindungen zum lokalen Server. Im [Koop-Browsertest](../tests/left-4-ted-aid-net.browser.py) verglichen vier getrennte Chrome-Profile mit je 800 × 500 Pixeln dieselben Serverstände. Die Testuhr hielt zwischen den Eingaben an. Beim ersten Abbruch fiel Diana aus 1,208 m Höhe unter Botsteuerung weiter und landete bei 0,817 s. Beim zweiten Abbruch verschwand Martins Fortschritt nach 168 von 186 Schritten auch bei Diana. Beide Beobachter sahen das Hilfesymbol. Nach der Rückkehr startete Martin bei null. Alle vier Clients erhielten einmal dasselbe Ereignis 7 bei 7,217 s, genau 3,1 s nach dem Neustart der Aktion.

### Weitere Abnahme

| Prüfung | Status | Beobachtung |
| --- | --- | --- |
| M1–M4, M7–M10, T8 | Bestanden | `node --test tests/left-4-ted-*.test.cjs` bestand 334 von 334 Tests, davon 33 für Hilfe und Bodenkontakt. Dazu gehören bestehende Prüfungen für Schalter, Relais, Winden, die eingerastete Bremse, Vorräte und Team-KI. |
| M2, M4, M8 | Bestanden | `node tests/left-4-ted-sim-route.cjs all <Stufe> <Startwert>` schloss alle zwölf Kapitel auf jeder Stufe ab. Stufen 0 bis 3 mit 7342, 9137, 4821 und 1925 ergaben 48 erfolgreiche automatisierte Wege. |
| P1, P2, P5 | Bestanden | Die Browserprüfungen `contact`, `actors`, `models` und `hud` deckten unter anderem 24 Treffer, fünf Spezialgegner, verdeckte Hilfe, Treppe und Wand ab. Bei zwölf geordneten Figurenpaaren, vier Abständen von 1,10 bis 2,18 m und drei Fortschrittsständen lag der Abstand der Messpunkte an Hand und Unterarm zwischen 1,4 und 13,5 cm. Die Hüfte hob sich erst im letzten Drittel. |
| A4, P2, P3 | Bestanden | `weapons` und `combat` prüften Ego-Ansicht, Bodenkontakt, Abbruch, Nachladen und Rückkehr. Bei 360 Schüssen betrug die grösste Abweichung der Zielrichtung 7,4 × 10⁻¹⁶. |
| P3, P4 | Bestanden | `audio` mass bei 48 kHz den Effektivwert der Landung auf Stahl. Er stieg von 0,00161 bei 2,3 m/s auf 0,00262 bei 6 m/s. Stummschaltung, Abbruch vor dem Griff und Wiedereinstieg nach der Griffphase erzeugten kein neues Signal. |
| A1, A2, A4–A8, T1, T2, T4, T5, T7 | Bestanden | [Browserablauf](../tests/left-4-ted.browser.py) mit Katalog, Unterpfad, Pause, Speichern, Fortsetzen, defekten Daten, gesperrtem Speicher, Mehrfingereingabe und zwei Koop-Profilen. Der beschleunigte Durchlauf erreichte neun Kapitelwechsel, alle drei Abschlüsse, Niederlage und Neustart. |
| T7 | Bestanden | `node tools/left-4-ted-offline.cjs` und anschliessend `node tools/left-4-ted-offline.cjs --check` ergaben 5 290 292 Bytes. Der bytegleiche Download startete über `file:` bei gesperrtem Netz bis zur ersten Überlebenswelle in Kapitelindex 7 ohne HTTP-Anfrage. |
| A9, D1–D4 | Bestanden | Spielprofil, Katalog, Figuren und Quellen abgeglichen. Die Änderungen betreffen nur dieses Spiel, seine Anleitung, technische Beschreibung, Nachweise und Tests. |
| M5, M6 | Nicht zutreffend | Keine neuen Rätsel oder geänderten Bossphasen. |
| A3, M10, P3, T1–T3 | Nicht geprüft | Keine Spielrunde mit vier Menschen über das Internet, keine Erstspielerbefragung, kein Hörtest mit Lautsprechern oder Kopfhörern, kein physisches Touchgerät und kein Leistungsvergleich auf Mobilhardware. Latenz, Haptik und Klangbalance unter diesen Bedingungen bleiben offen. |

Die Browserprüfungen in der Tabelle laufen mit `python -X utf8 tests/left-4-ted-<Name>.browser.py`. Die Angaben gelten für die beschriebenen lokalen Fälle. Für die früheren Messreihen unten gilt jeweils der damalige Stand.

### Geänderte Dateien

- In `left-4-ted/` betreffen `sim.js`, `nav.js` und `net.js` die gemeinsame Simulation und die Darstellung empfangener Positionen.
- `models-actors.js`, `models-arms.js`, `models.js`, `play.js`, `presentation.js`, `style.css`, `main.js` und `audio.js` betreffen Figuren, Ego-Ansicht, Anzeige, Steuerungshilfe und Ton.
- Dazu kommen `Left-4-Ted-offline.html`, `README.md`, `technik.md`, `TESTS.md` und `previews/sturz-und-rettung.webp`.
- In `tests/` sind `left-4-ted-contact.test.cjs`, `left-4-ted-contact.browser.py`, `left-4-ted-rescue.browser.py` und `left-4-ted-aid-net.browser.py` neu. Erweitert wurden `left-4-ted-net.cjs`, `left-4-ted-weapons.browser.py` und `left-4-ted-audio.browser.py`.

## Prüfstand vom 18. Dezember 2026

Lokale Arbeitskopie von `spasswebsite`, Spiel-ID `left-4-ted`. Geprüft unter Windows mit Chrome 159.0.8154.60, Playwright für Python 3.10 und Node 24.15.0. Die Tests liefen mit eigenen Browserprofilen und lokalen Servern. Es gab keinen Push und kein Deployment.

## Teambalance

**Ohne eigene Angriffe gewann das Team auf Normal keine der 120 geprüften Kampagnen.** Eine Testfigur folgte dem vorgesehenen Weg, bediente die Aufträge und versuchte einzusteigen. Drei reguläre Bots begleiteten sie. Im passiven Lauf prüft der [Kampagnentest](../tests/left-4-ted-balance.cjs) jedes Ereignis auf Schüsse, Stösse und Würfe der Testfigur. Die Siegbedingung im Spiel bleibt unverändert. Eine friedliche Spielweise wird durch keine Abfrage von Schüssen, Treffern oder Abschüssen bestraft.

### Vergleich auf Normal

Die erste Reihe wiederholt die Startwerte 31000 bis 31009 der vorherigen [Spielweltmessung](#kampagnen-auf-normal). Jede Ergebnisspalte umfasst zehn Durchläufe pro Kampagne und Spielweise. Das verzögerte Zielen wartet 0,24 s auf ein neues Ziel, begrenzt die Drehgeschwindigkeit und streut die Blickrichtung. Das präzise Profil richtet die Kamera direkt auf den Gegner aus. Keine dieser Eingaben ist eine Messung menschlicher Spielstärke.

| Spielweise | Ziel je 30 | Früher 30 Hz | Jetzt 30 Hz | Früher 60 Hz | Jetzt 60 Hz |
| --- | --- | --- | --- | --- | --- |
| Ohne Angriffe | 0 | 17 | **0** | 16 | **0** |
| Verzögertes Zielen | 21–26 | 30 | **24** | 29 | **27** |
| Präzises Zielen | 27–30 | 30 | **30** | 30 | **30** |

Bei 60 Hz lag verzögertes Zielen einen Sieg über dem angestrebten Bereich. Die Verteilung auf Letzte Verbindung, Nachtschicht und Letzte Talfahrt war 10/10, 10/10 und 7/10. Bei 30 Hz waren es 7/10, 8/10 und 9/10. Die Testfigur erreichte beim Startwert 31001 bei 60 Hz die Gondel als letzte Überlebende mit einem Lebenspunkt. Bei präzisem Zielen griffen die Infizierten bei 30 Hz in 99 von 130 geplanten Auftragswellen tatsächlich von beiden Seiten an, bei 60 Hz in 104 von 126. Alle passiven Läufe endeten mit einer Niederlage in der Simulation. Es gab keine Zeitüberschreitung. Bei Startwert 31007 wechselte auf der Bergstation ein Bot nach 27,13 Sekunden vom Verband zur Flinte im Folgeschritt. Das war der einzige direkt aufeinanderfolgende Wechsel der ersten Reihe.

### Gegenprobe und Grenzen

Die zweite Reihe mit den Startwerten 33000 bis 33009 prüft je Frequenz nochmals 30 Kampagnen ohne Angriff und 30 mit verzögertem Zielen. **Ohne Angriffe gab es erneut 0/30 Siege bei 30 und 60 Hz.** Mit verzögertem Zielen wurden 24/30 bei 30 Hz und 25/30 bei 60 Hz gewonnen. Zwei Dachkapitel brauchten bei 30 Hz einen Nachlauf bis 180,33 beziehungsweise 191,67 Sekunden. Beide endeten mit einem Sieg. Kein Lauf erreichte die Grenze von 300 Sekunden. Diese Startwerte wurden auch zur Fehlersuche bei der Waffenwahl verwendet. Beide Reihen sind Regressionstests und erlauben keine Garantie für jede Auslosung. Die Zahlen der zweiten Reihe sind im Bericht getrennt ausgewiesen.

Beim Testen blieb auf der Bergstation nach der letzten planmässigen Gruppe teils lange Zeit zum Aufhelfen. [Die neue Warnung an der Bremse](README.md#das-letzte-kapitel) ist nur bei längerer Verzögerung und ohne unmittelbare Gefahr möglich. Sie lässt sich durch die Bedienung der Bremse verhindern. Nach dieser letzten Anpassung wurden alle 80 betroffenen Läufe der dritten Kampagne aus der ersten Reihe und der passiven Gegenprobe neu ausgeführt. Für die beiden anderen Kampagnen gelten die Messungen mit derselben Team-KI und Angriffsregie. Die Änderung an der Bremse betrifft nur die Bergstation. In der ersten Reihe änderte sich dadurch ein Ergebnis auf der Bergstation bei 60 Hz und Startwert 31000. Die zusätzliche Prüfung mit verzögertem Zielen lief danach vollständig auf dem aktualisierten Stand.

### Technische Prüfung

- 301 Tests in 13 Dateien bestanden, darunter 15 für [Pflichtwellen](../tests/left-4-ted-pressure.test.cjs) und zwölf für [Munition, Behandlung und Zähler](../tests/left-4-ted-support.test.cjs). In zwei kontrollierten Kämpfen mit identischen Eingaben blieben alle Zustände nach Abzug der unterschiedlichen Startzähler gleich.
- Die [48 Kapitelwege](../tests/left-4-ted-sim-route.cjs) über vier Schwierigkeitsstufen, [36 Kartenvarianten](../tests/left-4-ted-variation-routes.cjs) und [24 Wege mit und ohne Hauptszene](../tests/left-4-ted-scene-routes.cjs) endeten mit allen Pflichtzielen. Auf Experte scheiterten zunächst vier der zwölf Wege mit der vollen Verschärfung. Die kleineren Reserven und koordinierten Pflichtwellen bleiben dort aktiv, die Reaktions- und Versorgungszeiten entsprechen dem vorherigen Stand.
- [Chrome 159.0.8154.108](../tests/left-4-ted.browser.py) unter Windows bestand den Katalogstart, Download und Offline-Start, alle drei Kampagnen, Kapitelwechsel, Niederlage und Neustart, Speicherfehler, emulierte Touchbedienung und den Wiedereinstieg mit zwei Browsern. Der [lokale Netzwerktest](../tests/left-4-ted-net.cjs) mit vier Clients bestand einschliesslich Bot-Übernahme und Raumwechsel. Offline-Datei und Porträts sind mit den jeweiligen Bauwerkzeugen abgeglichen.
- [Messbefehle](BALANCE.md#aktuelle-prüfungen) und [HTML-Auswertung](../tests/left-4-ted-balance-report.py) verwenden die Startwerte und die im Spiel übliche Einsatzvariante. Die lokale Auswertung liegt getrennt von der Website unter `Left-4-Ted-Pruefung-20261218/Spielpruefung/Teambalance/Balance.html`. Menschliche Spieltests und Internet-Koop ausserhalb des lokalen Rechners stehen aus.

## Lebendige Spielwelt

Die [fünf Arbeitsrunden](LEBENDIGE-SPIELWELT.md) betreffen alle zwölf Kampagnenkapitel. Die nachfolgenden Messungen stammen aus dem gemeinsamen Lauf mit Chrome 159.0.8154.108, Node 24.15.0 und Playwright unter Windows. Die älteren Abschnitte weiter unten dokumentieren frühere Stände. Die lokale Galerie unter `Left-4-Ted-Pruefung-20261218/Spielpruefung/Spielwelt/index.html` verknüpft feste Kameras, Hörproben und Messwerte. Sie wird getrennt vom Webprojekt aufbewahrt.

### Spielregeln und Wege

| Probe | Ergebnis |
| --- | --- |
| Node-Prüfungen | 274 bestandene Fälle in elf Dateien. Davon 40 für die Kapitelregie und zwölf für Haltung, Kleidung, Licht, Treffer und Löschnebel. Die Tests verwenden dieselbe Simulation wie der lokale Koop-Dienst. |
| [Kampagnenwege](../tests/left-4-ted-sim-route.cjs) | Je zwölf Siege mit drei Bots auf Einfach (7342), Normal (9137), Schwer (4821) und Experte (1925). Alle 48 Wege endeten mit abgeschlossenen Aufgaben. |
| [Erzwungene Varianten](../tests/left-4-ted-variation-routes.cjs) | 36 von 36 Siegen mit Vorratsraum, beiden möglichen Sperren oder offener Gasse. |
| [Mit und ohne Szene](../tests/left-4-ted-scene-routes.cjs) | 24 von 24 Siegen auf Normal mit 30 Hz, Startwert 1, ohne weitere Zufallsereignisse. Zwölfmal Warnung, Bewegung und Abschluss. Zwölfmal derselbe Ort mit abgeschalteter Szene. Der Testläufer lässt den Vorgang vor dem nächsten Pult ausklingen. Markt und Galerie wurden nach Anpassung der Wartezeit erneut paarweise geprüft. |
| [Finale und Rückwege](../tests/left-4-ted-scenes.test.cjs) | Alle drei Rettungen mit früher und später Bedienung. Hin- und Rückwege mit Lager, beiden Sperrrichtungen und offener Gasse, jeweils mit bereitstehender, abgeschlossener oder deaktivierter Szene. Belegte Fahrwege brechen die Bewegung ab. |
| [Koop](../tests/left-4-ted-scenes-reconnect.browser.py) | In allen zwölf Kapiteln je drei Streamabbrüche mit zwei Chrome-Clients, einmal Website und einmal Einzeldatei. Die Testuhr hielt vor, während und nach dem Vorgang. Für die Netzwerkprobe sind Ausgangsorte und Zeitfenster vorgegeben. Nach dem Wiederverbinden war die Szene auf beiden Seiten gleich und die alten Ereignisse blieben verbraucht. Der separate [Diensttest](../tests/left-4-ted-net.cjs) verbindet vier technische Clients. |
| [Spielstände](../tests/left-4-ted-variations.browser.py) | Echter Spielstand aus der vorigen Einzeldatei mit Einsatzschlüssel sowie Altformat ohne diesen Schlüssel. Fortsetzen, Neustart, neues Spiel, Beute und Rückkehr bei Alarm und Stromausfall im gemischten Koop bestanden. Die Messung vergleicht die Spielzeit mit der übertragenen Frist. |

Im ersten Durchgang waren die Positionen von Zusatzläufern und vorbereiteten Hinterhalten voneinander abhängig. Die beiden Zuhörer werden jetzt aus der Grundbelegung ausgewählt, bevor Hinterhalt und Zusatzläufer hinzukommen. Die bestehenden Prüfungen für alle elf vorbereiteten Innenräume und die Grundbelegung sind wieder grün. Am Zug und am Holzplatz liegen Startpositionen und Ausrüstung ausserhalb des bewegten Bereichs.

### Welches Verhalten sich im Spiel beobachten lässt

- Im Sonnenhof lenkte die Hupe bei Startwert 1 einen Gegner ab. Am Markt drehte bei demselben Startwert ebenfalls ein Gegner um. Am Sägewerk liefen bei Startwert 934 zwei zur Verladung. Die Brückenaufgabe beendete die Ablenkung nach 2,30 Sekunden. Alle drei Normal-Läufe bei 30 Hz endeten mit einem Sieg. Der Testläufer pausierte während der Warnung kurz mit dem Schiessen.
- Wer sofort weiterläuft, kann Glocke oder Holzbewegung durch den nächsten Auftrag verkürzen. Bei einem schon geräumten Platz darf das Geräusch wirkungslos bleiben. In der Statistiktabelle zählt nur eine vollständig beendete Szene als fertig. Eine geschützte Unterbrechung wird als eigener Grund gespeichert.
- Auf den Referenzkarten wurden Eingreifen, Vorbeigehen und Wiederkehr geprüft. Nur der bestehende Aktionsknopf wird benötigt. Am Atrium ist ein abgesenktes Gitter sowohl für Schüsse als auch für die Wegsuche wirksam. Die Silhouette über den Kassen hat keine Trefferfläche.
- [Bildproben](../tests/left-4-ted-scenes.browser.py) zeigen für die drei Referenzen je drei identische Blickwinkel vor und nach dem Umbau, für alle zwölf Orte Warnung, laufende Bewegung, Endlage und eine kleine Touchansicht. Dazu kommen 96 Kapitelansichten, zwölf Kampfbilder, 52 Detailansichten und [18 Figurenbilder](../tests/left-4-ted-life.browser.py). Die Kameras für die Körperhaltungen stehen absichtlich auf freier Fläche oder hinter einer Absperrung.
- [Klang und Anzeige](../tests/left-4-ted-scenes-sound.browser.py) bestanden 55 Klangfälle und 21 Anzeigefälle auf Website und Einzeldatei. Die 45 Stereoproben entstanden im OfflineAudioContext. Sie zeigen unter anderem Drehung, Dämpfung hinter Deckung und Spezialrufe im laufenden Ereignis. HUD und Hybridsteuerung wurden per Browserautomation geprüft.

### Kampagnen auf Normal

[180 Kampagnen](../tests/left-4-ted-balance.cjs), Startwerte 31000 bis 31009, pro Frequenz und Spielweise je zehn Versuche in jeder Kampagne. Die Steuerung läuft dieselben Aufgaben ab. Beim verzögerten Zielen sind Reaktionszeit, Blickgeschwindigkeit und Zielabweichung begrenzt. Die passive Figur bewegt sich und bedient Ziele, schiesst und schubst aber nie.

| Spielweise | Richtwert | 30 Hz | 60 Hz |
| --- | --- | --- | --- |
| Präzises Zielen | mindestens 27 | 30/30 | 30/30 |
| Verzögertes Zielen | mindestens 21 | 30/30 | 29/30 |
| Ohne eigene Angriffe | höchstens 15 | 17/30 | 16/30 |

**Vor der späteren [Abstimmung der Team-KI](#teambalance) war die damalige Obergrenze überschritten.** Auf Normal gewannen die Bots in Nachtschicht bei beiden Frequenzen neun von zehn Kampagnen. In Letzte Verbindung waren es zwei und fünf, in Letzte Talfahrt sechs und zwei. In der ersten Messung mit den neuen Szenen waren es insgesamt 18 und 17 Siege. Anschliessend wurde die Vorbelegung korrigiert und die Nachzielzeit von Bots gegen ungeschützte Gewöhnliche jenseits von sechs Metern verlängert. Eine kausale Zuordnung der Differenz zu einem der beiden Eingriffe ist nicht möglich. Die Schusszahl der menschlichen Figur fliesst in keine Regel ein. Die Startwerte wurden zur Nachprüfung wiederverwendet und bilden daher keine unabhängige Stichprobe.

Der einzige Nachlauf im letzten Vergleich betraf bei 60 Hz den Startwert 31009 ohne eigene Angriffe. Das Spitaldach endete nach 198,43 Sekunden mit einem Sieg. Alle übrigen Kapitel endeten innerhalb von 180 Sekunden. Die Niederlage bei verzögertem Zielen fiel auf Gleis sieben bei 60 Hz und Startwert 31009. Kein Lauf erreichte die Zeitgrenze von 300 Sekunden. Bei 60 Hz registrierte die Auswertung zwei einzelne Wechsel direkt nach dem Griff zur Heiltasche. Auf Station Süd wechselte Bot 1 bei 41,32 Sekunden zur Flinte (31000, verzögert), an der Bergstation bei 35,05 Sekunden zur Maschinenpistole (31009, passiv). Eine fortlaufende Wechselschleife trat nicht auf.

**Spielfluss** · Die Galerie weist je Kapitel Erstkontakt, Pausen, Zeit am Ziel, Laufstrecke, Rückweg, Stürze, tatsächliche Annäherungsrichtungen und Szenenstatus aus. Für den Vergleich bei 60 Hz wurden auch 30 präzise Kampagnen auf der vorigen Fassung ausgeführt. Auf dem Spitaldach stieg der Zeitanteil mit mindestens drei gewöhnlichen Gegnern im Umkreis von sechs Metern um ein Teammitglied von 0,77 auf 0,83 Prozent. Der Median der Kapiteldauer lag beide Male bei 122,13 Sekunden. Die Zeit bis zum ersten sichtbaren Gegner innerhalb von zehn Metern lag bei 5,07 und 5,12 Sekunden. Die ersten sichtbaren Annäherungen innerhalb von sechs Metern kamen vorher 92/6/4/7-mal von vorne/rechts/hinten/links, danach 103/10/1/7-mal. Die Blickrichtung ist die der Testfigur.

Ein separater Versuch bevorzugte auf dem Dach kürzere Anläufe von 11,5 statt 16 Metern bei gleicher Gegnerzahl. Der Nahdruck bei präzisem Zielen und 60 Hz stieg auf 2,09 Prozent. Gleichzeitig gewann die passive Gruppe dort zehn von zehn Kampagnen. Eine zweite Probe liess vorhandene Angreifer in Dreiergruppen aus der Deckung kommen. Hier lag der Nahdruck bei 0,78 Prozent und die passive Gruppe gewann bei 60 Hz ebenfalls zehnmal. Beide Versuche blieben ausserhalb der Spielfassung.

### Leistung und offene Prüfungen

Der [Lastvergleich](../tests/left-4-ted-crowd.browser.py) mit `L4_WORLD=1` verwendet dieselben 32 Figuren einschliesslich derselben Spezialrollen auf beiden Ständen. Der Browser lief unter Windows mit ANGLE und AMD Radeon 740M. Für jede feste Stufe wurden die beiden Reihenfolgen alt–neu und neu–alt gemessen. Angegeben ist der Median der jeweiligen 95. Perzentile der Bildabstände. Das 10-Prozent-Limit für das dichte Gefecht wurde bei beiden festen Auflösungen eingehalten.

| Probe | Renderauflösung | Vorher | Nachher |
| --- | --- | --- | --- |
| Gefecht, hoch | 1366 × 768 | 16,90 ms | 16,80 ms |
| Gefecht, niedrig | 574 × 265 | 16,95 ms | 16,90 ms |
| Automatik, je ein Durchgang | 726 × 335 → 768 × 355 → 810 × 374 | 17,0 ms | 17,1 ms |
| Regalgang mit acht Figuren, hoch | 1366 × 768 | 16,9 ms | 17,0 ms |
| Regalgang mit acht Figuren, niedrig | 574 × 265 | 16,8 ms | 16,9 ms |

In den letzten beiden Zeilen läuft das Gitter in der neuen Fassung wiederholt über seinen gesamten Weg. Die Vergleichsfassung zeigt denselben Gang vor dem Einbau. Die Bildabstände hängen auch von der Bildschirmfrequenz ab. Sie sagen wenig über die Leistungsreserve anderer Geräte aus.

Der Einstieg über den Katalog, der Offline-Download, die neun Übergänge, alle drei Rettungen, das Verhalten mit beschädigtem oder gesperrtem Speicher, emulierte Touchgesten und zwei Koop-Clients wurden zusätzlich [über die Website geprüft](../tests/left-4-ted.browser.py). Der Offline-Bau und die eingebetteten Porträts stimmen mit ihren Quellen überein. Offene Praxisprüfungen sind die Verständlichkeit unter Menschen mit und ohne Ton, echte Mobilgeräte sowie eine vollständige Viererpartie mit Menschen.

## Balance und neue Infizierte

Die [vier Runden](BALANCE.md) sind in der Website und in der neu erzeugten Einzeldatei enthalten. Die Proben liegen ausserhalb des Webprojekts unter `Left-4-Ted-Pruefung-20261218/Spielpruefung/Balance/index.html`. Dort stehen auch ein Bildtest, ein Hörtest und die Rohdaten zum Nachprüfen.

### Spielgefühl und Schwierigkeit

Pro Frequenz zehn Einsatzwerte von 30000 bis 30009 auf jeder Kampagne, drei Bots und eine simulierte Person mit regulären Eingaben. Alle vier Kapitel verwenden dieselbe Teamübergabe. Die erste Spielweise läuft zu den Zielen und greift nie an. Die zweite wechselt verzögert das Ziel, verfehlt Schüsse und macht Feuerpausen. Der präzise Läufer behält für die Vergleichbarkeit seine historische zeitabhängige Eingabe in Simulationsschritten. 60 Hz entsprechen dem Koop-Server. Die Läufe der Schlussfassung wurden nach Zwischenmessungen mit demselben Satz wiederholt und sind keine unabhängige Blindprobe.

| Hz | Spielweise | Siege | Je Kampagne in Reihenfolge | Stürze | Griffe | Befreiung¹ | gewöhnliche Gegner² |
| ---: | --- | ---: | --- | ---: | ---: | ---: | ---: |
| 30 | Ohne Angriff | 18/30 | 4 · 9 · 5 | 162 | 155 | 0,300 s | 47,99 |
| 30 | Verzögertes Zielen | 30/30 | 10 · 10 · 10 | 24 | 173 | 0,300 s | 50,92 |
| 30 | Präzise | 30/30 | 10 · 10 · 10 | 0 | 85 | 0,267 s | 53,89 |
| 60 | Ohne Angriff | 24/30 | 5 · 10 · 9 | 156 | 192 | 0,283 s | 48,78 |
| 60 | Verzögertes Zielen | 30/30 | 10 · 10 · 10 | 15 | 174 | 0,250 s | 51,50 |
| 60 | Präzise | 30/30 | 10 · 10 · 10 | 0 | 67 | 0,233 s | 54,27 |

¹ Der Median umfasst alle erfassten Befreiungen, auch Schüsse und abgebrochene Griffe. In 40 kontrollierten Nahrettungen bei 30 und 60 Hz half der zuständige Bot vor dem ersten Schaden. Es gab keine beabsichtigte Befreiung im ersten Schritt. Frühere Schüsse und Stösse, menschliche Eingriffe sowie die Nothilfe bleiben möglich.

² Tatsächlich eingetretene gewöhnliche Gegner je begonnenem Kapitel einschliesslich Schildträger. Niederlagen können spätere Wellen verhindern. Für den Vergleich der Gegnerzahl unten zählen nur gemeinsame, vollständig abgeschlossene Kapitel des präzisen Läufers.

- Bei 30 Hz stieg die Zahl in 120 gemeinsamen Kapiteln von 50,47 auf 53,89 (+6,8 %).
- Bei 60 Hz stieg die Zahl in 120 gemeinsamen Kapiteln von 50,52 auf 54,27 (+7,4 %).

Beide Reihen mit eigenen Angriffen erreichten 30 von 30 Siegen je Frequenz. Der Richtwert von höchstens 15 Siegen ohne eigene Angriffe wurde mit 18 und 24 verfehlt. Vor allem im Spital trägt das Team allein noch weit. Bei 30 Hz entfielen sechs der zwölf Niederlagen ohne eigene Angriffe auf die Altstadt. Bei 60 Hz betrafen fünf der sechs Niederlagen die erste Kampagne. Der Zuwachs an gewöhnlichen Gegnern bleibt unter den angestrebten 10 bis 15 %. Die Grenzen für Schutzzeiten, Platz und Druck bleiben erhalten. Von 180 Kampagnen dauerten drei einzelne Kapitel länger als 180 Sekunden. Alle drei betrafen die Landung im Spital ohne eigene Angriffe und endeten nach 180,48 bis 190,60 Sekunden mit einem Sieg.

In 698 begonnenen Kapiteln wurden 65 Schildträger, 207 Rammböcke und 273 Ätzer erfasst. Ein Erscheinen garantiert keinen ausgeführten Angriff. Die Aufzeichnungen enthalten 59 begonnene Anläufe und 126 begonnene Würfe. Bei 30 Hz endeten drei Griffe durch einen Stoss im ersten Schritt. Deren Auslöser wurde nicht einzeln rekonstruiert. In den kontrollierten Nahrettungen gab es keinen absichtlichen Sofortstoss. Bei 60 Hz gab es einen Ausrüstungswechsel in direkt aufeinanderfolgenden Schritten. In Kapitel 8 mit Startwert 30002 unterbrach Bot 3 seinen Verband beim Griff gegen das Team und übernahm im nächsten Schritt die Rettung. Es gab keine Serie von Wechseln.

### Szenen, Steuerung und Technik

- [Team](../tests/left-4-ted-team.test.cjs) und [Kampf](../tests/left-4-ted-specials.test.cjs) decken Zuteilung, Übernahme, Glas, Sichtverlust, Schusswinkel, Schildbruch, Anlauf, Aufprall, Flug, Schadenstakt, Fluchtwege, Abbruch und Schutz der Rettung ab. Eine kontrollierte freie Welle mit 13 Eintritten behielt ihre Grösse, während ein später gewöhnlicher Platz zur zweiten Spezialrolle wurde. Ein dritter Spezialist ist bei diesem Austausch ausgeschlossen.
- [Bilder](../tests/left-4-ted-new-actors.browser.py) prüfen 19 Zustände und 13 Spielabläufe an neun Orten. Beide Grafikstufen und reduzierte Bewegung sind dabei. [Ton](../tests/left-4-ted-new-sounds.browser.py) umfasst 52 Tonfälle, 22 Warnanzeigen, drei Gefechtsmischungen und 30 Hörproben. Die drei neuen Gefahren verwenden eigene synthetisch erzeugte Geräusche, vorhandene Ersatzstimmen und deutsche Untertitel. Es gibt keine neu aufgenommenen Teamstimmen.
- [Web und Offline im Koop](../tests/left-4-ted-specials.browser.py) vergleichen neun Wiederverbindungen an zwölf Prüfpunkten. Beide echten Clients sehen dieselbe Schildhaltbarkeit, Richtung, Flug- und Flächenzeit und dieselben Lebenspunkte. Der Testserver hält die Simulationsuhr an den Prüfpunkten an, während Netz und Darstellung weiterlaufen. Im Spiel gelten weiterhin die normalen 60 Schritte pro Sekunde.
- Alle 48 aktiven Kapitelwege über vier Schwierigkeitsgrade und alle 36 vorgegebenen Varianten erreichten ihre Pflichtziele. Bei der Diagnose wurde der Testläufer um zwei Eingaben ergänzt. Er steigt nach versehentlicher Benutzung des MG wieder ab und geht an Winde B bis zur Sichtlinie weiter.
- 222 Einzelprüfungen mit Node bestanden. Der separate Vier-Client-Test verlor im parallelen Lauf eine Socketverbindung und bestand beim erneuten Einzelstart. Der erste Tonlauf verpasste ein kurzes Echtzeitfenster, der vollständige Nachlauf bestand. Chrome 159 prüfte den Katalog, Download, Kapitelwechsel, ältere Einstiege, Wiederaufnahme, die Handbuchansichten, Touch-Emulation, Maus auf Hybridgeräten und zwei Koop-Browser. Die Vergleichstests liefen über lokale Server und eigene Profile.
- Der [Lasttest](../tests/left-4-ted-crowd.browser.py) stellt 32 bewegte Figuren auf kurzen Bahnen auf. In der neuen Fassung sind drei davon die neuen Rollen. Für beide festen Stufen wurden zwei Läufe pro Version in umgekehrter Reihenfolge gemessen. Das 95. Perzentil der Bildintervalle auf der Radeon 740M änderte sich bei 1366 × 768 von 16,90 auf 17,00 ms (+0,6 %) und bei 574 × 265 von 16,85 auf 16,85 ms (0,0 %). Automatik separat, vorher 726 × 335 → 768 × 355 → 810 × 374, jetzt 726 × 335 → 768 × 355 → 810 × 374. Die erste Messung mit noch eingeblendetem Hauptmenü wurde verworfen. Der Vergleich misst Bildintervalle mit dem Spielrenderer, keine isolierte GPU-Zeit und keine vollständige Netzwerkpartie.

Offen bleiben die Erkennung durch Menschen mit dem Richtwert von acht aus zehn richtigen Antworten pro Rolle jeweils für Bild und Ton, die Partie mit vier Menschen und der Test auf physischen Mobilgeräten.

## Zufallsereignisse

Lokale Abnahme am 18. Dezember 2026 mit Chrome 159.0.8154.108. Die [Spielregeln](ZUFALLSEREIGNISSE.md) nennen die möglichen Orte und Auslöser. Die lokale Vorschau unter `Left-4-Ted-Pruefung-20261218/Spielpruefung/Zufallsereignisse/index.html` enthält 72 auswählbare Kartenansichten, Lichtvergleiche, sechs Hörproben und Messprotokolle. Die Prüfdateien liegen ausserhalb der Website.

### Auslosung, Wege und Gefahren

**188 Einzeltests bestanden.** Die [Variantenprüfung](../tests/left-4-ted-variations.test.cjs) verwendet die Startwerte 0 bis 999 je Kampagne. Jede Zeile beschreibt die Auswahl vor dem ersten Bild. Tatsächlich ausgelöste Ereignisse werden getrennt erfasst.

| Kampagne | Lager | Sperre | Ausfall | Alarm | Kein seltener Zwischenfall | Hinterhalt je geeignetem Kapitel |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Letzte Verbindung | 644 | 563 | 199 | 226 | 575 | 1 263 / 3 575 |
| Nachtschicht | 655 | 592 | 201 | 199 | 600 | 917 / 2 600 |
| Letzte Talfahrt | 666 | 607 | 214 | 198 | 588 | 1 223 / 3 588 |

Alle Ziehungen lagen innerhalb der vorab festgelegten fünf Prozentpunkte. Die Karte blieb bei 30 und 60 Hz, nach einem Neustart und bei geänderten Schussfolgen gleich. Identische Eingaben und Zeitschritte ergaben dieselbe Ereignisfolge. Der Schutz vor Doppelvergabe, der Vorrang vor Bots im Lager, die Rückkehr an einem verbrauchten Sensor und die volle Ruhezeit nach der Abschaltung wurden separat geprüft.

- [36 Wege](../tests/left-4-ted-variation-routes.cjs) auf Einfach mit Eingaben an eine Figur, drei Bots und festgelegten Varianten. Alle zwölf Kapitel mit offenen Gassen und beiden Sperrrichtungen endeten mit allen Pflichtzielen und je genau einem Sieg. Jede Variante enthielt zusätzlich das Lager. [Kartentests](../tests/left-4-ted-layouts.test.cjs) prüften unter anderem Extraschalter, geschlossene Tore, Vorräte, Rettung und alle 36 vollständigen Plünderungen.
- Von 17 vorbereiteten Hinterhalten lief in sieben Fällen eine Warnung an. Neun entfielen wegen Schutzbedingungen. Zweimal wurde die Gruppe vorzeitig entdeckt, davon einmal während der Warnung. Von zehn geplanten Ausfällen wurden acht angekündigt und sieben aktiv. Vier der sechs Sensoren lösten auf der schnellen Route aus. Je zwei Ausfälle und Sensoren wurden beim Vorbeilaufen verworfen. In den 36 Durchgängen traten 19 kurze Vorstösse, 15 erste Staffeln und zwölf erste Flankengruppen ein. Sieben Staffeln und drei Flanken erreichten den zweiten Schub. Missionsbeginn, Alarme, Sicht und Schutzbedingungen können Schübe abbrechen. Die Stichprobe erzwingt Kartenformen und ist keine Häufigkeitsschätzung für normale Partien.
- Die [Regietests](../tests/left-4-ted-waves.test.cjs) prüften unter anderem die elf Innenräume, frühe Entdeckung, Rückzug, verdeckte Anmarschwege und den Abbruch in einer Sackgasse. Vier gezielt ausgewertete Laufwege in Altstadt, Station Süd, Eichenalp und Sägewerk ergaben 101° bis 170° zwischen den Schüben. Die Regie zählt beide Schübe als eine Welle. 480 kontrollierte Kampfszenen und 72 Begegnungsproben bestanden ebenfalls.
- Bei 576 Startfällen an den 24 Sperrrichtungen verblieben 257 Trauernde mit mindestens 7,58 m Abstand zur freien Gasse und zur geprüften Botroute. Auf Gleis sieben und in der Galerie entfiel sie bei jeweils einer Sperrrichtung, wenn kein sicherer Platz verfügbar war.
- Alle **48 regulären Kapitelwege** über die vier Schwierigkeitsgrade mit den bisherigen Kampfwerten und den kampagnenweit festen Startwerten 7342, 9137, 4821 und 1925 gelangen. Die [Bildserie](../tests/left-4-ted-shots.py) erzeugte aus einem dieser Durchgänge 96 Architekturansichten und zwölf Kampfbilder. Die vorhandenen Übersichten in `previews/` zeigen weiterhin eine Beispielpartie.

### Licht, Ton, Bedienung und Koop

Die [Ortsprüfung](../tests/left-4-ted-layouts.browser.py) erfasste 144 Ansichten. Alle sechs Sensoren waren aus drei Anlaufrichtungen ohne Gegner einschliesslich 1,2 s Halten in höchstens 1,6 s abschaltbar. An den Standorten im Wagen und Generatorraum greifen die Sperrfristen der vorherigen Verteidigung seltener. Ein rechtzeitig abgeschalteter Sensor verschiebt auch einen bereits fälligen freien Angriff um mindestens 15 Sekunden.

Die [Prüfung von Bild und Ton](../tests/left-4-ted-incidents.browser.py) umfasste 59 Zustände, 21 Tonfälle und sechs mobile Fenstergrössen. Bei gleicher Kamera in Station Süd sank der mittlere Helligkeitswert von 76,2 auf 40,6 und stieg mit Lampe auf 46,3. Ausserhalb des betroffenen Raums blieb der Vergleich bei 46,4. Geprüft wurden beide Qualitätsstufen, reduzierte Bewegung, stumme Spuren, ein Hilferuf mit Alarm und die Rückkehr in laufende Phasen. Die bestehenden Ton-, Musik-, Hybrid-, HUD-, Erkennungs-, Menü- und Katalogtests bestanden.

Zwei getrennte Chrome-Profile spielten mit [Website und Einzeldatei](../tests/left-4-ted-variations.browser.py) im selben Raum. Für die gezielten Prüfungen gab der Testserver Lager, Sensor oder Stromkreis und die Startpositionen vor. Die Beute wurde einmal vergeben. Vor und während beider Zwischenfälle wurde die Verbindung getrennt, ein Bot übernahm und der Mensch kehrte mit derselben Frist zurück. Beim Laden des Einstiegs aus der vorherigen Offline-Datei blieben Figur, Kapitel, Schwierigkeit, Inventar und Tonwert erhalten. [Vier technische Clients](../tests/left-4-ted-net.cjs) prüften gemeinsame Variante, Raumrechte, Eingaben, Übernahme, Wiederholung und Kapitelwechsel. Die drei Rettungsfahrzeuge bestanden die getrennten Tests für Netzrückkehr und Abfahrt.

### Balance auf Normal

Der [Kampagnentest](../tests/left-4-ted-balance.cjs) verwendet je drei Startwerte für drei Kampagnen. Für den historischen Vergleich bleiben die Kampfwerte bei Startwert plus Kapitelindex. Beide Spielweisen folgen derselben Weglogik und bedienen die Ziele. Die aktive Figur zielt automatisiert. Bei der passiven Variante feuert und stösst sie nie. Werte für Schaden sind Teamwerte pro gespieltem Kapitel. Die Zeit bis zur Befreiung ist der Median in Sekunden. Die beiden Raten betreffen die Simulation.

| Hz | Spielweise | Kampagne | Siege | Stürze | Schaden | Befreiung | Verbände / Tabletten / Munition |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 30 | aktiv | Letzte Verbindung | 3/3 | 0 | 7,75 | 0,033 | 0 / 0 / 25 |
| 30 | aktiv | Nachtschicht | 3/3 | 0 | 3,25 | 0,033 | 0 / 0 / 24 |
| 30 | aktiv | Letzte Talfahrt | 3/3 | 0 | 8,75 | 0,133 | 0 / 0 / 27 |
| 30 | ohne Angriff | Letzte Verbindung | 1/3 | 9 | 115,28 | 0,033 | 5 / 0 / 18 |
| 30 | ohne Angriff | Nachtschicht | 3/3 | 6 | 98,47 | 0,100 | 10 / 0 / 24 |
| 30 | ohne Angriff | Letzte Talfahrt | 3/3 | 6 | 92,71 | 0,033 | 9 / 0 / 27 |
| 60 | aktiv | Letzte Verbindung | 3/3 | 0 | 5,25 | 0,042 | 0 / 0 / 25 |
| 60 | aktiv | Nachtschicht | 3/3 | 0 | 6,75 | 0,017 | 0 / 0 / 20 |
| 60 | aktiv | Letzte Talfahrt | 3/3 | 0 | 5,00 | 0,017 | 0 / 0 / 30 |
| 60 | ohne Angriff | Letzte Verbindung | 3/3 | 6 | 112,54 | 0,050 | 12 / 1 / 28 |
| 60 | ohne Angriff | Nachtschicht | 3/3 | 7 | 97,06 | 0,067 | 12 / 0 / 22 |
| 60 | ohne Angriff | Letzte Talfahrt | 3/3 | 5 | 96,68 | 0,017 | 10 / 1 / 21 |

**Offene Balancefrage.** Ohne eigene Angriffe endeten bei 30 Hz sieben von neun Vergleichsläufen mit Sieg. In Altstadt und Gleis sieben gab es je eine Niederlage. Bei 60 Hz gelangen neun von neun, zuvor sechs. Das Team stürzte dabei 18-mal. In beiden Vergleichen mit eigenen Angriffen gab es je neun Siege ohne Sturz. Ein Wechsel der Bot-Ausrüstung in unmittelbar aufeinanderfolgenden Schritten kam in diesen Läufen nicht vor.

Ein zweiter Durchlauf mit `--einsatz` leitete auch den Kampfwert wie das Spiel aus dem Einsatz ab. Aktiv wieder je neun Siege. Ohne Angriffe bei 60 Hz acht Siege und eine Niederlage auf Gleis sieben. Bei 30 Hz sieben Siege, eine Niederlage in der Altstadt und einmal über 180 Sekunden auf dem Spitaldach. Im identischen [Nachlauf](../tests/left-4-ted-balance.cjs) nach Ausfall und Rettung der Figur gelang der Einstieg bei 219,8 Sekunden. Damit waren es acht Siege auch bei 30 Hz. Die Bots können weiterhin viel Arbeit übernehmen. Aus der kleinen Stichprobe lässt sich keine allgemeine Siegquote für Menschen ableiten.

### Leistung und Grenzen

Überleben auf dem Spitaldach ab Welle drei, 14 Infizierte und Koloss, AMD Radeon 740M mit ANGLE und Direct3D 11. Bei 1366 × 768 und emuliertem Touch mit 844 × 390 jeweils 661 Bildintervalle in gut elf Sekunden, rund 60 Bilder pro Sekunde und 16,9 ms am 95. Perzentil. Diese Messung betrifft den bestehenden Überlebensmodus.

Vier zusätzliche Kampagnenmessungen mit je 5,5 Sekunden aktiver Phase ergaben ebenfalls rund 60 Bilder pro Sekunde. Die Testaufstellung begann ohne Gegner. Im Atrium kamen während der Sirene acht Infizierte hinzu. Bei Notlicht in Station Süd blieb der Raum leer. Am Desktop betrug die Renderauflösung in beiden Fällen 1366 × 768. Im emulierten Touch-Fenster mit 844 × 390 reduzierte die automatische Qualität die Renderauflösung bei Notlicht auf 768 × 355 und bei Alarm auf 810 × 374. Das 95. Perzentil lag zwischen 16,8 und 16,9 ms. Die Testanordnung ist lokal unter `Ereignisleistung.py` bei der Vorschau abgelegt.

Offen sind Langzeittests auf realen Mobilgeräten, die Verständlichkeit der Hörproben mit Menschen und eine Partie mit vier Menschen.

### Prüfungen für die neuen Varianten

Im Website-Ordner ausführen. Für Bild- und Messausgaben lässt sich `L4_SHOTS` auf einen Ordner ausserhalb der Website setzen. `L4_PREVIOUS` kann auf die vorherige Einzeldatei zeigen. Ohne sie verwendet der Browser einen nachgebildeten älteren Speicherstand.

```powershell
node --test tests/left-4-ted-variations.test.cjs tests/left-4-ted-layouts.test.cjs tests/left-4-ted-waves.test.cjs tests/left-4-ted-net.cjs
node tests/left-4-ted-variation-routes.cjs
node tests/left-4-ted-balance.cjs --normal --hz=30
node tests/left-4-ted-balance.cjs --normal --hz=60
node tests/left-4-ted-balance.cjs --normal --einsatz --hz=30 --nachlauf
node tests/left-4-ted-balance.cjs --normal --einsatz --hz=60
node tools/left-4-ted-offline.cjs --check
python -X utf8 tests/left-4-ted-layouts.browser.py
python -X utf8 tests/left-4-ted-incidents.browser.py
python -X utf8 tests/left-4-ted-variations.browser.py
```

## Feinschliff vom 18. Dezember

Die acht beauftragten Bereiche entsprechen den Punkten 01 bis 11 der [Spielanalyse](OFFENE-PUNKTE.md). Die lokale Übersicht neben der Website unter `Left-4-Ted-Pruefung-20261218/Spielpruefung/Feinschliff/index.html` verbindet 40 vergleichbare Bildpaare, die neuen Bedienorte, Kampagnenbilder und 18 Hörproben. Die Messungen liegen ausserhalb des Spielpakets. Die Befehle zur technischen Abnahme (lokales Arbeitsdokument) verwenden den Website-Ordner als Arbeitsverzeichnis.

### Was ändert der eigene Einsatz?

[Vergleichsläufe](../tests/left-4-ted-balance.cjs) auf Normal mit Startwerten 9137, 7342 und 1925 zuzüglich Kapitelindex, maximal 180 Sekunden pro Kapitel und Übernahme des Inventars. Die Testfigur geht zum Ziel, bedient Schalter und kann helfen. Ohne eigenen Angriff entfallen Schiessen, Stossen und Werfen. Mit Angriff zielt der Läufer automatisch. Lokales Spiel und Koop-Dienst rechnen mit 60 Hz. Die 30-Hz-Reihe prüft das Verhalten mit grösseren Zeitschritten.

| Simulation | Spielweise | Siege vorher | Siege jetzt | Team am Boden vorher → jetzt | Schaden je gespieltem Kapitel vorher → jetzt |
| --- | --- | ---: | ---: | ---: | ---: |
| 60 Hz | ohne Angriff | 9/9 | 6/9 | 4 → 27 | 64,25 → 115,15 |
| 60 Hz | aktiv | 9/9 | 9/9 | 0 → 0 | 6,50 → 4,50 |
| 30 Hz | ohne Angriff | 8/9 | 7/9 | 9 → 35 | 71,53 → 132,67 |
| 30 Hz | aktiv | 9/9 | 9/9 | 0 → 0 | 8,17 → 10,33 |

Alle fünf Niederlagen entstanden in der Altstadt. Im Spital und am Berg konnte die Testfigur mit den Bots weiterhin ohne eigene Angriffe gewinnen. Der Vergleich belegt einen höheren Druck auf die Gruppe beim Verzicht auf Angriffe. Er erlaubt keine allgemeine Siegprognose für Menschen. Bei 60 Hz wurden in den 30 gespielten Kapiteln ohne eigene Angriffe alle 77 Griffe gelöst, im Median nach 0,075 s. Das Team verbrauchte 24 Verbände und einmal Tabletten. Die 36 aktiven Kapitel hatten 21 gelöste Griffe, im Median nach 0,017 s, und keinen Verbrauch an Heilmitteln. Die vollständigen Reihen liegen in `KI/Endstand`, die ursprünglichen Messungen in `KI/Vorher`.

**Heilung** · Im Sonnenhof mit Startwert 7342 und 60 Hz sank die Zahl der Bot-Wechsel ohne eigene Angriffe von 405 auf vier. In allen 134 gespielten Kapiteln beider Zeitraster gab es keinen Bot, der in zwei direkt aufeinanderfolgenden Schritten wechselte. In der isolierten Szene mit Diana ergab das Vorbeilaufen bei 30 und 60 Hz null Wechsel. Bei stehendem Martin heilte sie einmal von 25 auf 89 Lebenspunkte. Kontaktverlust, Gefahren, der Wechsel der Kontrolle und die Zielwahl hinter einem stehenden oder geduckten Teammitglied sind separat geprüft.

**Spezialinfizierte** · Bei 60 Hz in je 36 aktiven Kapiteln vorher und nachher stieg die Zahl der Aufgeblähten von 41 auf 60, die Zahl der Sprühansätze von drei auf sechs und die der ausgeführten Sprühstösse von null auf drei. Die 19 Trauernden holten 15-mal zum ersten Ausfall aus, vorher einmal. In [72 Szenen](../tests/left-4-ted-encounters.cjs) auf den tatsächlichen Abzweigungen gelang 24-mal der Umweg, 24-mal traf die provozierte Trauernde mit 58 Schaden und 24-mal blieb die Figur bei aktiver Gegenwehr unverletzt. Die 480 [isolierten Angriffsversuche](../tests/left-4-ted-infected.cjs) erfüllten die bisherigen Grenzen. Aus sechs Metern traf sie mit Bot-Hilfe bei 30 Hz in 16/20 und bei 60 Hz in 13/20 Fällen. Ausweichen und eigenes Feuer vermieden den Treffer jeweils in allen 20 Fällen.

### Ziele, Darstellung und Ton

- **81 Prüfungen** für Simulation, Welt, [Zwischenziele](../tests/left-4-ted-objectives.test.cjs), [Finales](../tests/left-4-ted-finale.test.cjs) und Netzwerk bestanden. Darunter sieben vollständige Wege zu den vier Zusatzpulten und ihren Alternativen, Unterbrechung der Winde, gleichzeitige Eingaben, Ablauf der Expressfrist, frühe und späte Freigaben sowie Überleben. Alle 48 aktiven Referenzwege über zwölf Kapitel und vier Schwierigkeitsgrade endeten mit Sieg. Die Startwerte blieben 7342, 9137, 4821 und 1925.
- **Räume** · Die [Ortsprüfung](../tests/left-4-ted-places.browser.py) erfasste zehn Standorte in beiden Grafikstufen mit und ohne Lampe sowie die vier Zusatzpulte in drei Zuständen. Alle zwölf Karten lieferten endliche Modellwerte. Die Scheiben des angehobenen Autos erhalten jetzt den korrekten Variantenindex. Zusätzlich entstanden je Kapitel acht Ansichten, eine Gefechtsaufnahme und zwei Lichtvergleiche sowie je Finale drei Phasenbilder.
- **Ton** · Der gleiche Impuls lieferte als Effektivwert der frühen Reflexion im Zugabteil 0,000059, im Krankenzimmer 0,000408, in der Bahnhofshalle 0,005511 und im Tunnel 0,010393. Bei stummen Umgebungs- und Waffengeräuschen war der Hilferuf rechts 3,90-mal und der Gegner links hinten 4,77-mal so stark wie im Gegenkanal. Beide veränderten auch die gemeinsame Mischung messbar. Die Hörbarkeit im menschlichen Spiel bleibt zu prüfen. Unter `Ton` liegen 55 WAV-Dateien und beide Messprotokolle.
- **Bedienung und Übernahme** · Der [Hybridtest](../tests/left-4-ted-hybrid.browser.py) prüfte Mausbindung, Übergang zu zwei Fingern, Rückkehr ohne Fehlschuss, manuelle Wahl und getrennte Regler in Website und Offline-Datei. Geprüfte Breiten waren 320, 390, 844 und 1366 Pixel. Ein mit der vorherigen Offline-Datei erzeugter Einstieg ins Sägewerk mit Ted auf Schwer blieb mit Inventar und altem Effektwert 17 in beiden Fassungen spielbar.
- **Browser und Koop** · Katalog, drei Kampagnen, neun Kapitelübergänge, Statistik, Niederlage, gesperrter Speicher, Touch, Feldhandbuch, Waffen, Fahrzeuge, Abfahrt und Wiedereinstieg im Finale jeder Kampagne wurden lokal geprüft. Vier technische Clients prüften Rechte und gemeinsame Simulation. Eine Partie mit vier Menschen, echtes Android und ein Hörtest mit Menschen bleiben offen.
- **Testserver** · Bei zwei Wiederholungen unter gleichzeitiger Last fehlte einmal das Adressfeld des Koop-Menüs, einmal das Spielmodul beim mobilen Start. Die lokale Testauslieferung nimmt jetzt mehr gleichzeitige Verbindungen an. Der Test prüft die geladenen Module vor dem Eingriff in die Spielinstanz und wartet im Koop-Menü auf die Schriften. Der vollständige Durchlauf bestand danach. Eine eindeutige Ursache für die beiden früheren Ausfälle liess sich nicht nachweisen.
- **Leistung** · Auf der Radeon 740M lief die dritte Überlebenswelle auf dem Dach mit Koloss und bis zu 14 gleichzeitig lebenden Gegnern. In je elf Sekunden mass Chrome am Desktop bei 1366 × 768 im Mittel 59,82 Bilder pro Sekunde und mit Touch-Emulation bei 844 × 390 im Mittel 60,00. Das 95. Perzentil der Bildintervalle lag bei 16,9 und 16,8 ms. Die Emulation verwendet dieselbe PC-Grafikkarte.

## Runde 4A

Die Änderungen aus [Infizierte erkennen und hören](INFIZIERTE.md) sind im Spiel und in der Offline-Datei enthalten. Im Haupt- und Pausenmenü öffnet **Infizierte** das Feldhandbuch. Die lokale Vorschau unter `Left-4-Ted-Pruefung-20261217/Spielpruefung/Runde-4A/index.html` liegt neben der Website. Sie enthält die Bildvergleiche, zehn Bewegungsclips, Hörproben und zwei verdeckte Tests. Die Aufnahmen gehören nicht zum Spielpaket.

### Wie gefährlich ist die Trauernde?

Der [Vergleich im Sonnenhof](../tests/left-4-ted-infected.cjs) verwendet vor und nach der Änderung dieselben 20 Startwerte, drei Entfernungen, zwei Schrittfrequenzen und vier Verhaltensweisen. Das ergibt je 480 Durchläufe. Die Lampe provoziert die Trauernde auf Normal. In der Tabelle bleibt die anvisierte Figur stehen, während drei Bots sie verteidigen. Gezählt wird, in wie vielen der 20 Durchläufe die Trauernde die Figur mindestens einmal trifft.

| Abstand | Vorher bei 30 Hz | Jetzt bei 30 Hz | Vorher bei 60 Hz | Jetzt bei 60 Hz |
| --- | ---: | ---: | ---: | ---: |
| 3,5 m | 1 | 13 | 0 | 13 |
| 6 m | 3 | 16 | 0 | 13 |
| 10 m | 0 | 4 | 0 | 0 |

- Bleiben alle vier Figuren ohne Gegenwehr stehen, trifft die Trauernde aus 6 m bei 60 Hz im Median nach 1,34 statt 1,10 Sekunden. Die angegriffene Figur geht nach 2,83 statt 4,00 Sekunden zu Boden. Der erste Ausfall kündigt sich 0,48 Sekunden lang an. Auf Normal kosten der erste Treffer 58 und der nächste 43 Lebenspunkte. Der erste Treffer ist nach allen Multiplikatoren auf 94 begrenzt. Die Trauernde hat weiterhin 520 Lebenspunkte.
- Mit einem Seitenschritt ab 0,14 Sekunden nach Beginn des Ausholens oder präzisem Gegenfeuer ab 0,24 Sekunden nach dem Ausbruch blieb die Figur in allen 240 neuen Versuchen unverletzt. Die Skripte reagieren reproduzierbar. Die Ergebnisse bei 10 m und die Unterschiede zwischen 30 und 60 Hz zeigen die Grenzen einer Verallgemeinerung auf echte Gruppen.

### Bild, Bewegung und Treffer

- Der [Modelltest](../tests/left-4-ted-infected.browser.py) vergleicht elf Aufstellungen vor und nach der Änderung. Zu den 24 bisherigen Treffern kommen 72 aus neun Posen mit Pistole und Mini-14. Bei allen 96 Schüssen stimmten sichtbarer Körperteil und Trefferrechnung überein. Getestet sind Kopf, Rumpf, Arm und Bein. Die zehn WebM-Clips liessen sich in Chrome öffnen und durchsuchen.
- Die [drei Spielszenen](../tests/left-4-ted-encounters.browser.py) zeigen Springer, Fänger und gewöhnliche Infizierte im Sonnenhof, den Aufgeblähten an der Tür von Station Süd und die Trauernde auf der Eichenalp. In Station Süd löste das Ausschalten während des Ausholens nur das Platzen aus. Die geschlossene Tür verhinderte die Markierung. Im Schnee sank die Unruhe beim Rückzug von 0,466 auf 0,346. Leises Vorbeigehen gelang. Nach gezielter Provokation blieben nach dem ersten Ausfall 42 Lebenspunkte.
- Für jeden der sechs Typen gibt es Aufnahmen von vorn, von der Seite und von hinten bei 5, 12 und 20 m. Der verdeckte Bildtest zeigt je zehn Ansichten aus 12 m für eine Sekunde. Die Vorschau trennt Antworten und Auflösung.

### Stimmen, Richtung und Warnzeit

- Die [Tonprüfung](../tests/left-4-ted-audio.browser.py) erfasste in allen sieben Angriffsabläufen ein Signal vor dem möglichen Treffer. Der Einsatz im 48-kHz-Testmischer lag etwa 6 bis 14 Millisekunden nach dem Signal der Simulation. Das ist keine Messung der Ausgabelatenz eines Geräts. Beim Abbruch entfiel in allen sieben Fällen der spätere Kontaktlaut.
- Der Lasttest erreichte 74 von 84 gezählten Klangquellen. Die Mischung berücksichtigt bis zu drei gewöhnliche Einzelstimmen, zwei Gruppen und vier gegnerische Schrittquellen. Beim Drehen wandern die Geräusche mit. Das Schluchzen liess die Musik unverändert. Beim Ausbruch sank sie auf rund 23 Prozent des Vergleichspegels und erholte sich danach auf über 99 Prozent.
- Der [Hörvergleich](../tests/left-4-ted-recognition.browser.py) enthält je Typ zwei Ruhe-, Angriffs- und Gefechtsbeispiele sowie sechs Kontrollproben. Dazu kommen sechs vollständige Gefechtsmischungen mit Musik, Fahrzeug, Teamrufen und Schüssen. Bei allen sechs war der Beitrag der Angriffswarnung vor dem Kontakt gegenüber derselben Mischung ohne Warnung messbar.

### Koop, Offline-Datei und Leistung

- Im [Koop-Test](../tests/left-4-ted-threats.browser.py) unterbrachen zwei lokale Chrome-Clients die Verbindung eines Spielers beim Ausholen des Fängers, im Sprung und beim Aufstehen der Trauernden. Beide Browser zeigten nach der Rückkehr dieselbe Phase. Kein Ereignis erschien doppelt. Der Test steuert den Serverzeitpunkt für jede Unterbrechung gezielt.
- Getestet wurden alle zwölf Ruf- und Angriffstasten, Drehen, Stummschaltung, Pause und Rückkehr bei 1366 × 768 und 390 × 844 sowie offline bei 844 × 390. Bei stummen Effekten folgte die Richtung der Warnung der Kamera und liess dringende Teamrufe stehen. Die drei [Abfahrten](../tests/left-4-ted-departure.browser.py) endeten mit einem Sieg.
- 63 von 63 automatisierten Prüfungen von Simulation, Finale, Karten und Netzwerk sowie 48 von 48 aktiven Kapitelläufen über alle vier Schwierigkeitsgrade bestanden. Die [Lastmessung](../tests/left-4-ted-performance.py) auf der Radeon 740M mit bis zu 14 Gegnern und Koloss ergab in beiden Ansichten 60 Bilder pro Sekunde. Das 95. Perzentil der Bildzeit lag am Desktop bei 17,2 ms und bei emulierter Touch-Eingabe bei 16,9 ms. Die Messungen dauerten jeweils elf Sekunden.
- **Offen bleiben** die Zuordnungen durch Menschen mit Bild allein, Ton allein und vollem Spielton über Lautsprecher und Kopfhörer. Der Zielwert liegt bei acht von zehn Bildern und fünf von sechs Hörproben je Typ sowie höchstens einem Fehlalarm in sechs Kontrollproben. Auch echte Android-Geräte, eine externe Koop-Gruppe und die vollständige Schlussabnahme 4B stehen aus.

## Runde 3

B2, C2, D2 und L3 aus dem Arbeitsplan (lokales Arbeitsdokument) sind integriert. Die lokale Vorschau liegt neben der Website unter `Left-4-Ted-Pruefung-20261217/Spielpruefung/Runde-3/index.html`. Sie zeigt pro Kampagne eine Aufnahme der WebGL-Szene mit Spielton, die Anzeige im fertigen Spiel als Standbild und die folgenden Hör- und Bildvergleiche. Die Vorschau lief in Chrome mit 320, 390, 844 und 1366 Pixeln Fensterbreite. Die Messordner gehören nicht zum Download.

### Figuren und Treffer

- Für den [Bildvergleich](../tests/left-4-ted-actors.browser.py) stehen vier Infizierte im Sonnenhof bei gleicher Kamera, Position und Trefferfolge. Unter `B2/vorher` und `B2/nachher` sind Anlauf, Sturz und Endlage getrennt festgehalten. Die zuvor parallelen Körper drehen sich je nach Lauftempo, Einschlag und getroffener Seite unterschiedlich. An der Treppe und an einer Wand prüft das Skript Gelenke gegen Bodenhöhe und begehbaren Raum.
- **24 von 24 Treffern** stimmten zwischen sichtbarem Körperteil und Schussrechnung überein. Geprüft wurden Kopf, Arm, Bein und Rumpf an einem gewöhnlichen Infizierten und allen fünf Spezialgegnern. Der Springer kauert beim Griff tiefer. Weitere Szenen prüfen Griff, Befreiung und Aufhelfen mit freier Sicht und hinter Deckung. Bereits vergangene Befreiungen erscheinen nach Rückkehr kein zweites Mal.
- Beim wiederholten Modellwechsel mit 27 sichtbaren Figuren blieben 36 Geometrien und 35 Texturen konstant. Nach Freigabe lagen die Zähler wieder beim Ausgangswert von drei Geometrien und null Texturen. Waffen- und Porträtprüfungen bestanden ebenfalls.

### Stimmen und Musik

- Die [Tonprüfung](../tests/left-4-ted-score.browser.py) zeichnet die drei Motive von der Erkundung bis zur Erholung, die vier Teamrufe sowie Lok, Helikopter und Gondel einzeln und mit Gefechtsgeräuschen auf. Die WAV-Dateien und `score.json` liegen unter `C2`. Der Vergleich mit derselben Mischung ohne Warnung und Griff belegt in allen drei Gefechten beide Rufe. Während eines Hilferufs sank der Musikpegel auf 23,0 Prozent der Vergleichsfassung, danach erreichte er wieder 99,8 Prozent.
- Regler, Stummschaltung, Richtungswechsel, Verdeckung, Pause und Fortsetzung wurden mit der [Raumklangprüfung](../tests/left-4-ted-audio.browser.py) kontrolliert. Neue Gefechtsmischungen belegten bis zu 56 Quellen gleichzeitig. Untertitel und Aktionshinweise bestanden den [HUD-Test](../tests/left-4-ted-hud.browser.py) bei 1366 × 768, 844 × 390 und 390 × 844.
- [Stimmen und Herkunft](STIMMEN.md) dokumentiert die beiden deutschen Grundstimmen und Teds synthetische Laute. Diana und Lara verwenden dasselbe Modell mit unterschiedlicher Abstimmung. Wie gut Menschen die Stimmen und Gefahrwörter unter Beschuss erkennen, ist offen. In der lokalen Vorschau mischt «Hörtest» 15 jeweils fünfsekündige Ausschnitte in zufälliger Reihenfolge. Die drei menschlichen Rollen warnen darin je einmal vor jedem Spezialgegner. Die Szenen verwenden den Spielmischer mit Salven und ankommendem Fahrzeug. Die Antworten werden bis zur Auflösung im Browser gehalten. Automatisiert geprüft sind die Wiedergabe, alle 15 Zuordnungen, die Teilauswertung und der Neustart. Ted ist als gesonderte Hörprobe verfügbar.

### Rettung und Offline-Spiel

- Die [Fahrzeugprüfung](../tests/left-4-ted-vehicles.browser.py) testete 301 Zeitpunkte für jede Kombination aus drei Fahrzeugen, drei Seitenverhältnissen und beiden Bewegungseinstellungen. Alle **5 418 Kamerapositionen** hielten das Ziel im Bild. Bei reduzierter Bewegung blieb die Kamera fest. Nach je zwei Weltwechseln pro Fahrzeug blieb im Renderer eine gemeinsame Geometrie und keine Textur. Unter `D2` liegen Anfahrt, Türbewegung, Einstieg, Abfahrt und Rückkehr in Bildern.
- Bei der [Koop-Rückkehr](../tests/left-4-ted-reconnect.browser.py) verglichen zwei Browser für identische Spielzeiten Position und Türöffnung nach einem Verbindungsabbruch. Im letzten Lauf gab es 81 gemeinsame Zustände bei der Lok, 93 beim Helikopter und 97 bei der Gondel. Alle stimmten überein. Die Raumleitung übersprang den Film, der Gast sah ihn bis zum Ende. Jeder Client zählte je einen Sieg.
- Die [Offline-Prüfung](../tests/left-4-ted-departure.browser.py) lud die Datei zweimal über die lokal ausgelieferte Website herunter. Beide Downloads waren bytegleich mit dem erzeugten HTML von 4 926 228 Bytes. Beim anschliessenden Dateistart ohne Netz wurden **78 von 78** Sprachclips dekodiert und auf Signalpegel geprüft. Alle drei Finale lösten ihren Abschlussruf einmal aus. Das Überspringen per Esc beim Helikopter beeinflusste die Statistik nicht. Die Simulationszeit stand während der Abfahrt still.
- **53 von 53 Node-Prüfungen** und **48 von 48 aktiven Kapitelläufen** bestanden. Alle zwölf Kapitel liefen mit den vier bisherigen Startwerten auf den vier Schwierigkeitsgraden. Der [vollständige Browserlauf](../tests/left-4-ted.browser.py) prüfte neun Übergänge, Speicher, Fortsetzen, Niederlage, Neustart, Touch und Koop. Der Kampftest bestand lokal und nach einer Verbindungsunterbrechung.

### Bildrate und Grenzen

In der dritten Überlebenswelle mit Koloss und 14 Gegnern ergab die [Messung](../tests/left-4-ted-performance.py) auf der Radeon 740M bei 1366 × 768 **59,8 Bilder/s** und in der Touch-Emulation bei 844 × 390 **60,0 Bilder/s**. Beide Stichproben dauerten rund elf Sekunden. Das 95. Perzentil der Bildzeiten lag jeweils bei 16,8 ms. Die Messung beschreibt diesen Rechner. Physische Android-Geräte, Hörtests mit Menschen und eine Gruppe über das Internet stehen aus. Die übergreifende Schlussprüfung ist im Arbeitsplan separat aufgeführt.

## Runde 2

Im Arbeitsplan (lokales Arbeitsdokument) sind A2, D1, E1 und L2 integriert. Die bisherigen Messungen der ersten Runde und der Kartenüberarbeitung bleiben weiter unten als historische Vergleiche erhalten. Die [Karte](previews/wege.svg) und die drei Kontaktbögen zeigen den Stand von Runde 2.

### Finale und Koop

- Alle **50 Node-Prüfungen** bestanden. Die [Finalprüfung](../tests/left-4-ted-finale.test.cjs) spielte jedes Finale bei 30 und 60 Simulationsschritten pro Sekunde durch. Sie prüfte Unterbrechungen, vorzeitiges E am Ausgang, lange Verzögerung, Übernahme durch Bots und die einmalige Abfahrt. Gestellte Grenzfälle deckten die umkämpfte Landezone, einen Gegner hinter Deckung, den Tod an der Bremsraste und den Einstieg mit festgehaltenen oder am Boden liegenden Personen ab. Die letzte reguläre Stellung bleibt der Überlebensstart.
- In der [Browserprüfung](../tests/left-4-ted.browser.py) durchlief die Testfigur mit drei Bots alle drei Kampagnen. Neun Übergänge übernahmen die Ausrüstung. Die drei Abschlüsse löschten den jeweiligen Einstieg und erhöhten den Zähler je einmal. Beim ersten Probelauf stand im ersten Schritt nach der Freigabe noch «Einstieg gesperrt». Die Simulation berechnet den Hinweis jetzt im selben Schritt erneut. Alle sechs Finalprüfungen kontrollieren diesen Wechsel.
- Die [Wiederverbindung](../tests/left-4-ted-reconnect.browser.py) lief pro Finale mit zwei Chrome-Seiten über den lokalen Raumserver. Eine Eingaberoute spielte bis in die Anfahrt vor. Für die letzten knapp acht Sekunden liefen der Server und beide Clients in Echtzeit. Nach dem Abbruch des ersten Streams sah die zweite Seite die Bot-Übernahme. Bei Rückkehr zeigten beide denselben Ankunftszeitpunkt. Zu frühes E blieb wirkungslos. Die reguläre Bestätigung ergab auf jeder Seite genau einen Sieg.
- Der [Kampftest](../tests/left-4-ted-combat.browser.py) bestätigte Salve, Waffenwechsel, Aufhelfen und Rückkehr auch nach den Änderungen an der Eingabe. Ein Zwischenlauf traf während der Bearbeitung auf einen Syntaxfehler. Nach dem vollständigen Scriptaufbau bestanden die Syntaxprüfung und der erneute Browserlauf. Die [Audioprüfung](../tests/left-4-ted-audio.browser.py) bestand einschliesslich Drehung, Verdeckung, Unterbrechung und Fortsetzung. Der reine Textaufruf bleibt stumm.

Die heruntergeladene [Einzeldatei](Left-4-Ted-offline.html) war bytegleich mit der generierten Fassung. Ohne Netzwerk waren alle drei Rettungstypen und ihre Aktionsorte verfügbar. Die erste Überlebenswelle auf dem Spitaldach startete ohne externe Anforderung. Ein in der gesicherten Runde 1 erzeugter Spielstand der Bergstation liess sich mit Ted und identischer Ausrüstung in der neuen Version fortsetzen.

### Wege und Spielbalance

Der [Testläufer](../tests/left-4-ted-driver.js) folgt dem aktiven Rettungspunkt und hält E für Aufhelfen, Weiche und Bremse. Er liest die angezeigte Aktion sowie die Kartengeometrie und übergibt reguläre Eingaben. Mit demselben Läufer auf dem gesicherten Stand aus Runde 1 stimmten alle 48 Protokolle in Status, Spielzeit, Schüssen, Horden und Abschüssen überein. Die Rechenzeit war vom Vergleich ausgenommen.

Auf dem neuen Stand erreichten alle **48 aktiven Kapitelläufe** das Ziel. Die Zufallswerte blieben bei 7342, 9137, 4821 und 1925 zuzüglich Kapitelnummer. Der zusätzliche [Balancevergleich](../tests/left-4-ted-balance.cjs) umfasste 30 Kampagnenläufe mit 113 gestarteten Kapiteln. Alle 15 Läufe mit eigenen Angriffen gelangen. Ohne eigene Angriffe gelangen auf Normal 8 von 9, auf Schwer 2 von 3 und auf Experte 0 von 3. Der neu verlorene Expertenlauf endete im Rangierfeld fünf Sekunden vor der Ankunft der Lok mit dem Ausfall der gesamten Gruppe. Kein Lauf überschritt das Zeitlimit. Die Stichprobe mit automatischem Zielen erlaubt keine Aussage über die Erfolgsquote menschlicher Gruppen.

### Bilder und Bedienung

Die [Weltprüfung](../tests/left-4-ted-world.test.cjs) prüfte Gegenkehren, beide Aussenwege, fünf Querdurchgänge, Bedienplätze und Sichtlinien. Die 96 Fotopunkte, die bisherigen Aufträge und die Ausstiege blieben gegenüber dem vorigen Stand gleich. Die goldenen Spuren der Einfach-Läufe sind 228 bis 261 Meter lang. Die violetten Rauten markieren die letzte Aktion.

| Vergleich | Sichtprüfung |
| --- | --- |
| [Letzte Verbindung](previews/kampagne-1.jpg) | Reflexe von Scheinwerfern und Blaulicht auf nassem Pflaster, warme Fenster und beschädigte Fahrzeuge |
| [Nachtschicht](previews/kampagne-2.jpg) | Unterschiedliche Ladenfronten, türkisfarbene Warenlift-Markierung, rote Notbeleuchtung und kühle Behandlungsräume |
| [Letzte Talfahrt](previews/kampagne-3.jpg) | Schnee an Gebäuden und Bäumen, Mondlicht, Bodennebel und gedämpfte Fluchtwegleuchten im Tunnel |

Die [Bildserie](../tests/left-4-ted-shots.py) umfasst dazu zwölf Kampfbilder, je einen Vergleich mit Taschenlampe und mit sparsamer Darstellung pro Kapitel sowie neun Aufnahmen von Aktion, Anfahrt und Freigabe. Der Wechsel zwischen hoher, niedriger und automatischer Qualität gelang im laufenden Bild. In der niedrigen Stufe entfallen die aufwendigen Spiegelungen und rund 32 Prozent der Wetterpartikel bleiben aktiv. Die Reflexe beruhen auf vier vorberechneten Höhenlagen. Bewegliche Figuren spiegeln sich nicht.

Die [Bedienprüfung](../tests/left-4-ted-hud.browser.py) stellte Ted, einen Springer und einen greifbaren Molotow im Sonnenhof auf. Bei Musik und Effekten auf null löste der Bot die Warnung selbst aus. Beim alten Stand überlagerte die Sprungtaste im Hochformat den Untertitel. Jetzt bleiben die Warnung, das Fadenkreuz und die Aktionsflächen getrennt. Geprüft wurden 1366 × 768, 844 × 390 und 390 × 844 sowie sechs weitere Formate bis hinunter zu 320 × 568. Die Prüfung erfasste auch Griff, Aufhelfen, Nachladen, Waffenwechsel, Zoom, Stoss, mehrere Berührungen, Drehung, Pause und Fokusverlust.

### Leistung und Grenzen

Die [Messung](../tests/left-4-ted-performance.py) auf der Radeon 740M erfasste in Welle drei auf dem Spitaldach mit Koloss und bis zu 16 Gegnern jeweils 661 Bildintervalle in rund elf Sekunden. Bei 1366 × 768 und bei 844 × 390 mit Touch-Emulation waren es jeweils rund 60,0 FPS und 17,0 ms am 95. Perzentil.

Die lokale [Spielanleitung](README.md) beschreibt die Bedienung. Der Bildvergleich liegt auf dem Prüfgerät unter `Desktop\Left-4-Ted-Pruefung-20261217\Spielpruefung\Runde-2\index.html`. Echte Mobilgeräte, längere Partien über das Internet, menschliche Spielgruppen und der verdeckte Hörtest bleiben offen. Die weitere Ausarbeitung der Fahrzeuge und der Teamstimmen gehört zu Runde 3.

## Runde 1

Die erste Runde des Arbeitsplans (lokales Arbeitsdokument) umfasst Bots, Horden, Schussrichtung, Waffenanimationen und räumliche Effekte. Die folgenden Messungen beziehen sich auf den integrierten Stand vom 17. Dezember. Der ältere Bericht zur Kartenüberarbeitung weiter unten bleibt als Vergleich erhalten.

### Bots und Horden

Der [Balancevergleich](../tests/left-4-ted-balance.cjs) verwendet vor und nach der Änderung dieselben 15 Paare. Ein Lauf umfasst bis zu vier Kapitel mit regulärer Übergabe der Ausrüstung. Beide Spielweisen kennen den Weg und benutzen die Aktionstaste. In der ersten Variante feuern nur die Bots. In der zweiten Variante zielt und schiesst die Testfigur sehr präzise und kann stossen. Gewertet werden die Siege pro Stufe, alle Kampfunfähigkeiten und alle erlittenen Treffer im Team. Links steht jeweils der alte Wert, rechts der neue.

| Stufe | Testfigur | Kampagnen gewonnen | Am Boden | Treffer im Team |
| --- | --- | ---: | ---: | ---: |
| Normal | Ohne Angriff | 9 → 8 von 9 | 2 → 12 | 210 → 416 |
| Normal | Aktiv | 9 → 9 von 9 | 0 → 0 | 14 → 34 |
| Schwer | Ohne Angriff | 3 → 2 von 3 | 4 → 12 | 100 → 167 |
| Schwer | Aktiv | 3 → 3 von 3 | 0 → 0 | 5 → 9 |
| Experte | Ohne Angriff | 1 → 1 von 3 | 22 → 24 | 167 → 177 |
| Experte | Aktiv | 3 → 3 von 3 | 2 → 1 | 17 → 21 |

Ohne eigene Angriffe gelang die erste Zwischenversion noch in allen Läufen auf Normal und Schwer. Besonders beim Vorrücken in der Altstadt und im Rangierfeld musste die Gruppe häufiger helfen. Die integrierte Variante berücksichtigt die Zeit zum Nachführen, erschwert Schüsse in Bewegung und lässt Bots kurze Feuerstösse abgeben. Beim Befreien eines Teammitglieds hat die Hilfe Vorrang. Beide neuen Niederlagen auf Normal und Schwer traten in der Altstadt auf. Insgesamt wurden vor dem Umbau 117 und danach 113 Kapitel begonnen. Es gab keine Zeitüberschreitung. Die Wiederholung im Repository lieferte dieselbe Ergebnisdatei wie die gesondert geprüfte Variante. Die Anzahl der Läufe und die automatisierte Wegwahl erlauben keine Erfolgsprognose für Menschen.

Die 48 separaten [Kapitelläufe](../tests/left-4-ted-sim-route.cjs) wurden auf allen vier Stufen gewonnen. Alle 40 Node-Prüfungen bestanden. Dazu gehören verdeckte Angriffe über zwei Anmarschwege, eine kleinere Welle bei hoher Belastung, die Drehung nach einem Geräusch von hinten, Sichtverlust, die Hilfe im Nachbarraum und der Alarm zwischen zwei regulären Überlebenswellen.

### Waffen und Wiedereinstieg

- Die [Waffenprüfung](../tests/left-4-ted-weapons.browser.py) erfasste 360 Schüsse in Chrome bei 30 und 60 Simulationsschritten pro Sekunde. Alle 180 Paare mit normaler und reduzierter Bewegung ergaben dieselbe Schussachse und denselben Einschlag. Die maximale Differenz der Richtungsvektoren von Zielachse und Bildmitte betrug rund 7,4 × 10⁻¹⁶. Für die Kontrolle wurde die Wand des Sonnenhofs isoliert und das MG an die Messstelle versetzt. Geprüft wurden ausserdem 15 Ladephasen, beide Flintenabbrüche, MG-Grenzen und Waffenwechsel.
- Die [gemeinsame Browserprüfung](../tests/left-4-ted-combat.browser.py) spielte lokal und mit zwei Koop-Clients eine Salve, einen Wechsel zur Pistole und eine Rettung. Der Test setzte Diana neben Martin auf den Boden. Eingabe und Aufhelfen liefen über die Spielregeln. Der Server unterbrach den ersten Stream, während die zweite Person schoss. Der alte Schuss blieb bei der Rückkehr aus. Das nächste Schussereignis wurde einmal verarbeitet. Der [Vier-Client-Test](../tests/left-4-ted-net.cjs) verglich zusätzlich die übermittelten Schusswinkel mit der lokalen Simulation.
- Modellprüfung, reguläre Browserprüfung mit Katalogeinstieg, neun Übergängen, drei Abschlüssen, Speicherfällen, Touch-Steuerung, Koop, bytegleichem Download und Start ohne Netz bestanden. Die vollständigen Kampagnendurchläufe im Browser verwenden beschleunigte Eingaben.

### Ton und Bildrate

Die [Audioprüfung](../tests/left-4-ted-audio.browser.py) ergab bei gleicher Anregung für den Springer vor und hinter der Figur einen Effektivwert der Stereodifferenz von rund 0,00623 gegenüber weniger als 0,000001 zuvor. Eine Wand senkte den Effektivwert des Warnlauts von rund 0,00680 auf 0,00062. Drehen, Abstand, Alarmposition, Schritte, Warnungen unter Last, Abbruch des dritten Patroneneinschubs, Pause und Wiederanlauf wurden geprüft. Die stumme Kontrolle und das reine Untertitelereignis sind weiterhin gleich. Gesprochene Teamrufe gehören zu Runde 3.

Auf der Radeon 740M lieferte die dritte Welle auf dem Spitaldach mit Koloss und bis zu 16 Gegnern sowohl bei 1366 × 768 als auch in der Touch-Emulation bei 844 × 390 rund 60,0 FPS. Je Messung wurden 661 Bildintervalle in rund 11 Sekunden erfasst. Das 95. Perzentil lag jeweils bei 16,8 ms.

Die lokale Auswertung liegt unter `Desktop\Left-4-Ted-Pruefung-20261217\Spielpruefung\Runde-1\index.html`. Sie verlinkt Messwerte, Waffenbilder und 22 verdeckte Klangbeispiele. **Offen** bleiben die Erkennung durch menschliche Hörer, Spielbalance mit menschlichen Gruppen, echte Android-Hardware und ein Langzeittest über ein reales Netz.

## Frühere Kartenprüfung

### Wege und Oberflächen

Die [Kartenübersicht](previews/wege.svg) zeigt die Laufwege der zwölf Testpartien auf Einfach. Das [Zeichenprogramm](../tests/left-4-ted-plans.cjs) verwendet die Spielgeometrie und die mit den Kapitelbildern gespeicherten Positionen. Die goldenen Spuren der damaligen Läufe waren je nach Kapitel rund 226 bis 261 Meter lang. Die tatsächliche Strecke hängt von der gewählten Route und dem Kampfverlauf ab.

Die [Weltprüfung](../tests/left-4-ted-world.test.cjs) verlangt in jeder Gegenkehre eine Richtungsumkehr von mehr als acht Metern auf der berechneten Route. Sie prüft ausserdem die Bewegung mit einem Radius von 0,36 Metern auf beiden Wegen der Verzweigungen. Fünf Verzweigungen haben eine zusätzliche überdachte Querverbindung. Die erneuten 48 Läufe mit drei Bots und alle 30 automatisierten Einzelprüfungen waren erfolgreich.

Bei der Sichtprüfung fielen beinahe einfarbige Flächen auf. Beim Aufbau der Bodenplatten wurden die Texturkoordinaten ohne den jeweiligen Eckpunktindex gelesen. Der Bildtest prüft jetzt jede Platte auf endliche, in beiden Richtungen veränderliche Koordinaten. Ein Kontrolllauf mit der alten Berechnung in einer isolierten Browserseite erkannte den Fehler bereits im Sonnenhof. Nach der Korrektur zeigen die Aufnahmen unter anderem die Pflasterfugen vor der Bäckerei, die Fliesen im Atrium und die Schneedecke auf der Eichenalp.

### Kampagnen und Bildvergleich

| Kampagne | Vollständige Eingabeläufe | Bildvergleich |
| --- | --- | --- |
| [Letzte Verbindung](previews/kampagne-1.jpg) | 16 von 16 | Sonnenhof mit brennendem Bus, Fensterläden am Markt, Perron und Zugabteil, dann der offene Gleisfächer. |
| [Nachtschicht](previews/kampagne-2.jpg) | 16 von 16 | Überdachte Tankstelle, Rolltreppe und Verkaufsregale, Betten und Vorhänge, Dach mit Lüftungsgeräten und Landefeuer. |
| [Letzte Talfahrt](previews/kampagne-3.jpg) | 16 von 16 | Dorf mit Schnee und Spitzdächern, Sägegatter und Brücke, Tunnel mit Rettungsnischen, Holzbinder und Gondelhalle. |

Jede der zwölf Karten wurde einmal je Schwierigkeitsgrad mit drei Bots bis zum regulären Ausgang gespielt. Die vier Grundwerte für den Zufallsgenerator waren 7342, 9137, 4821 und 1925, jeweils zuzüglich Kartenindex. Der [Testläufer](../tests/left-4-ted-driver.js) liest den Weltzustand und nutzt die Navigation, zielt sehr genau und sendet Eingaben. Er versetzt keine Figuren und schreibt weder Gesundheit noch Aufträge um. Die Zeitwerte auf Einfach betrugen rund 60 bis 70 Sekunden pro gewöhnlichem Abschnitt und etwa 111 Sekunden pro Finale. Diese Streckenzeiten sind keine Messung menschlicher Spielzeit oder Fairness.

Der Browser hat zusätzlich auf Einfach alle zwölf Karten beschleunigt absolviert. Er hat die echten Menüs, neun Übergänge, den Speicher nach jedem Erfolg und drei Abschlüsse benutzt. Die beschleunigte Simulation berechnet die Eingaben zwischen den Menüaktionen ohne jedes Zwischenbild zu rendern. Die getrennten Bedien- und Lasttests liefen in Echtzeit.

Die [Bildprüfung](../tests/left-4-ted-shots.py) rendert je Kapitel acht Ansichten bei 1280 × 720 aus aufgezeichneten Spielzuständen. Für die Architekturaufnahmen versetzt sie die Kamera an acht festgelegte freie Standorte und blendet das HUD aus. Aufnahme 09 zeigt den unveränderten Blick des Testläufers beim Schiessen mit HUD. Insgesamt entstanden 96 Ansichten, zwölf Kampfbilder und drei Kontaktbögen. Im Vergleich wirkten insbesondere Hallen und Technikräume ähnlich. Nachgearbeitet wurden unter anderem Spitalvorhänge und Monitore, Hallenkran und Werkzeuge, Stationsfahrplan und Dachbinder, Läden und Fassaden sowie die seitlichen Wege. Die verlinkten Kontaktbögen wurden nach Runde 2 erneut erstellt.

Die vollständige lokale Sichtung liegt ausserhalb des Quellordners im Desktop-Verzeichnis `Left-4-Ted-Pruefung-20261217/Karten-Update`. Dessen `index.html` öffnet 108 Kapitelbilder, 14 weitere Spiel- und Menüaufnahmen sowie 49 Modellansichten. Alle 171 Vorschaubilder wurden in Chrome dekodiert, die lokalen Ziele geprüft und die Bildnavigation mit Pfeiltaste und Esc bedient. Die drei Kontaktbögen im Spielordner bleiben unabhängig von diesem Verzeichnis verfügbar.

### Bildrate der früheren Kartenprüfung

[Lasttest](../tests/left-4-ted-performance.py) mit automatischer Auflösung auf AMD Radeon 740M über ANGLE und Direct3D 11. Überleben, Spitaldach, Normal, Zufallswert 7342. Ab Beginn der dritten Welle mit Koloss und bis zu 14 gleichzeitig lebenden Infizierten wurden echte Browser-Bildintervalle erfasst. Der Spieler blieb stehen, die Bots kämpften. Die Renderauflösung entsprach jeweils der Fenstergrösse.

| Umgebung | Messzeit | Intervalle | Mittel | 95. Perzentil der Bildzeit |
| --- | ---: | ---: | ---: | ---: |
| PC, 1366 × 768 | 11,016 s | 658 | 59,7 FPS | 16,8 ms |
| Touch-Emulation auf demselben PC, 844 × 390 | 11,017 s | 660 | 59,9 FPS | 16,8 ms |

Die Messung belegt diese Szene auf diesem Rechner. Andere GPUs, grosse späte Wellen, lange Sitzungen und physische Android-Geräte bleiben offen. `Last.json` enthält die beiden Messungen der dritten Welle nach der Kartenüberarbeitung.

### Abnahme der Kartenfassung nach der [Qualitätscheckliste](../QUALITY_CHECKLIST.md)

| Punkte | Status | Durchführung und Beobachtung |
| --- | --- | --- |
| A1, A5, A7, A8 | Bestanden | Katalogsuche, direkter Unterpfad, Neustart, Rücklink, Pause mit unveränderter Zeit, Spielfortsetzung und kompletter Download in Chrome. Keine unerwarteten Konsolen- oder HTTP-Fehler in der Browserprüfung. Der lokale Python-Katalogserver protokollierte beim Seitenwechsel vereinzelt abgebrochene Bildübertragungen unter Windows. |
| A2, A4, A6 | Bestanden | Kampagne, Überleben, Koop, Steuerung, Optionen, Statistik, Pause, Weiterspielen, Neustart, Fokusverlust, drei Siege, Niederlage im Überleben und erneuter Start. Maus, Tasten, Wechsel zur Pistole und zwei simultane Berührungen. |
| A2, A3 | Nicht geprüft | Vollständige Kombination aller Regler und Dialoge sowie Verständlichkeit bei einer unabhängigen Erstpartie. |
| A9, D1–D4 | Bestanden | Katalogkarte, Suchbegriffe, Links, Quelldateien, Werkzeug- und Testpfade sowie neue Dateien mit dem Arbeitsstand verglichen. Vorhandene Änderungen an anderen Titeln und der parallel ergänzte Katalogeintrag blieben erhalten. |
| M1 | Bestanden | Die überarbeiteten Wege und Oberflächen wurden mit den früheren Ansichten verglichen. Kampagnenstart, Übergänge, Schalter und Rettung sind erneut durchgelaufen. |
| M2–M4 | Bestanden | 48 erfolgreiche Routen, Seitengänge mit zwei Anschlüssen, gesperrte Ausgänge, Auftragsreihenfolge, Höhen, Klettern, Deckung und Sichtlinien. Mechanikprüfungen setzen für Grenzfälle gezielt Figuren und Gegenstände. |
| M2, M4 | Nicht geprüft | Subjektive Balance, jede denkbare Abbruch- und Rückkehrfolge sowie alle möglichen Zufallswerte. |
| M5, M6 | Nicht zutreffend | Es gibt keine Rätsel oder mehrphasigen Endgegner. Der Koloss ist ein Spezialinfizierter und wird unter M9 geprüft. |
| M7, M8 | Bestanden | Kapitelstand nach Neustart, Zugriff auf Fortsetzen, Ausrüstung für vier Personen, Warten auf fehlende Teammitglieder, geschlossene Schutztür, anschliessender Übergang, Statistik nach Sieg und Niederlage. |
| M7, M8 | Nicht geprüft | Kein Dauerlauf über viele Stunden und kein gezieltes Scheitern beidseits jedes einzelnen Übergangs. |
| M9 | Bestanden | Getestet wurden 16 Grundvarianten, fünf Spezialgegner, Entkommen aus Griffen, Bot-Hilfe, Rettungskammer, Trefferzonen, Magazin- und Patronenwechsel, Wurfobjekte, Gefahren, MG-Hitze, Regie und die ersten Wellen aller zwölf Stellungen. |
| M10 | Bestanden | Vier echte lokale HTTP-Clients, Raumgrenze, Rechte, getrennte Eingaben, gemeinsame Gegner und Ziele, Bot-Übernahme, Rückkehr, Wechsel der Raumleitung und Aufräumen. Zwei Chrome-Kontexte nutzten die Lobby mit Figurwahl, den gemeinsamen Start und neue Eingaben nach einer simulierten Netzunterbrechung. |
| M10 | Nicht geprüft | Keine komplette Kampagne mit vier menschlichen Mitspielern über ein reales LAN oder Internet. Kein Lasttest mit vielen Räumen. |
| P1, P2, P5 | Bestanden | Menü, HUD, Aufnahmen der vier Figuren, Gegner- und Waffenvarianten, Kamerastandorte, mobile Ansichten und Kontaktbögen geprüft. Die Erzeugung der Porträts wurde mit den vier Originaldateien verglichen. |
| P2–P5 | Nicht geprüft | Keine lückenlose Animationsabnahme aller Übergänge, kein Hörtest auf unterschiedlichen Lautsprechern, keine Abnahme jedes Audioereignisses oder aller Sonderfälle mit grossen Zahlen. |
| P3, P4 | Bestanden | Sichtbare Schuss- und Nachladeeffekte im Modelltest, Musikregler und reduzierte Bewegung im Browser bedient, gespeicherten Musikwert erneut gelesen. |
| T1, T2 | Bestanden | 1366 × 768, 1024 × 720 und zwei Koop-Ansichten bei 880 × 500. Touch-Emulation 390 × 844, danach 844 × 390. Lampe, Platzwechsel, gleichzeitiges Gehen, Zielen, Feuern und Loslassen sowie Pausieren über Touch. |
| T1–T3 | Nicht geprüft | Kein physisches Android-Gerät, keine Messung der Eingabeverzögerung, keine gezielte Prüfung aller Vollbild- und Betriebssystemabbrüche. Ein Gamepad ist nicht vorgesehen. |
| T3, T6 | Bestanden | Messung oben. Wiederholte Szenenwechsel und Modellaufbau. Nach Freigabe der isolierten Modellansicht lagen die Rendererzähler wieder beim Ausgangswert von zwei Geometrien und null Texturen. |
| T4, T5 | Bestanden | Testprofil, Neuladen, Speicher und Statistik. Ungültiges JSON verhindert den Start nicht. Erzwungener Schreibfehler zeigt eine Warnung, das Fortsetzen in der Sitzung funktioniert. |
| T5 | Nicht zutreffend | Für die erste Fassung gibt es keinen älteren Speicherstand zu migrieren. |
| T6 | Nicht geprüft | Kein Langzeitprofil aller Audioknoten, Timer und Ereignisbehandler. |
| T7, T8 | Bestanden | Statische Auslieferung unter dem Website-Unterpfad und Dateistart. Offline-Download bytegleich, bei deaktiviertem Netz bis zur ersten Welle ohne HTTP-Anfrage. Katalogprüfung mit zwölf Layouts und bestehenden Spielen. 30 von 30 Node-Prüfungen bestanden. |

## Behobene Fehler und Wiederholungen

- **Fehlgeschlagen** war die erste Zweifingerprüfung, wenn kurz nach dem Wechsel zur Pistole bereits der Abzug gehalten wurde. Bei der noch laufenden Ziehbewegung ging der einzelne Schuss verloren. **Bestanden** nach einem kurzen, an Waffe und gehaltene Taste gebundenen Eingabepuffer.
- **Fehlgeschlagen** war «Erneut versuchen» nach einem sehr schnellen Rundenende. Die verzögerte Mausbindung fing Klicks im Menü ab. **Bestanden** nach Freigabe auch bei verspäteter Browserantwort. Alle drei Kampagnen, die Niederlage und der Neustart wurden wiederholt.
- **Bestanden** ist der zusätzliche Rettungsfall mit einem gefallenen Menschen und einem gefallenen Bot. Der Mensch erhält die verbleibende Kammer. Eine ausgeschiedene Einzelperson bleibt ohne erreichbare Rettung nicht im Beobachtermodus hängen.

## Reproduktion

Aus dem Hauptverzeichnis ausführen. Die Python-Prüfungen benötigen Playwright und lokal installiertes Chrome. Der Ausgabeordner ist frei wählbar. Das Bildskript erzeugt die drei HTML-Kontaktbögen und JPG-Dateien. Die zusätzliche gemeinsame Sichtungsseite gehört zum lokalen Prüfstand.

```powershell
$env:L4_SHOTS = Join-Path $env:TEMP 'left-4-ted'
node tools/left-4-ted-portraits.cjs --check
node tools/left-4-ted-offline.cjs --check
node --test tests/left-4-ted-sim.test.cjs tests/left-4-ted-finale.test.cjs tests/left-4-ted-world.test.cjs tests/left-4-ted-net.cjs
foreach ($i in 0..3) {
    $seed = @(7342,9137,4821,1925)[$i]
    node tests/left-4-ted-sim-route.cjs all $i $seed
}
node tests/left-4-ted-balance.cjs
python -X utf8 tests/left-4-ted.browser.py
python -X utf8 tests/left-4-ted-combat.browser.py
python -X utf8 tests/left-4-ted-reconnect.browser.py
python -X utf8 tests/left-4-ted-departure.browser.py
python -X utf8 tests/left-4-ted-actors.browser.py "$env:L4_SHOTS\Figuren"
python -X utf8 tests/left-4-ted-vehicles.browser.py "$env:L4_SHOTS\Fahrzeuge"
python -X utf8 tests/left-4-ted-score.browser.py
node tests/left-4-ted-infected.cjs
python -X utf8 tests/left-4-ted-infected.browser.py "$env:L4_SHOTS\Posen"
python -X utf8 tests/left-4-ted-encounters.browser.py
python -X utf8 tests/left-4-ted-recognition.browser.py
python -X utf8 tests/left-4-ted-threats.browser.py
python -X utf8 tests/left-4-ted-hud.browser.py "$env:L4_SHOTS\HUD"
python -X utf8 tests/left-4-ted-audio.browser.py
python -X utf8 tests/left-4-ted-weapons.browser.py "$env:L4_SHOTS\Waffen"
python -X utf8 tests/left-4-ted-models.browser.py "$env:L4_SHOTS\Modelle"
python -X utf8 tests/left-4-ted-shots.py "$env:L4_SHOTS\Kapitel"
python -X utf8 tests/left-4-ted-performance.py
python -X utf8 tests/catalog-browser.py
```

Für direkte Bildvergleiche akzeptieren `left-4-ted-actors.browser.py` und `left-4-ted-infected.browser.py` als zweites Argument das frühere Website-Hauptverzeichnis mit `assets/` und `left-4-ted/`. Die zusätzliche Option `--clips` beim zweiten Skript benötigt OpenCV und NumPy. Für den früheren Simulationsstand liest `left-4-ted-infected.cjs` den Website-Pfad aus `L4_BASE`. Dabei einen separaten Ausgabeordner in `L4_SHOTS` setzen und `L4_BASE` für den aktuellen Stand wieder entfernen. Zur Erzeugung neuer Sprachclips siehe [Stimmen und Klangquellen](STIMMEN.md).

Nach Änderungen an den Quellbildern zuerst `node tools/left-4-ted-portraits.cjs` und nach Änderungen am Spiel `node tools/left-4-ted-offline.cjs` ausführen. Die Erzeuger kommen ohne externe Pakete aus.
