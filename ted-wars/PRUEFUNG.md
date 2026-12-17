# Ted Wars · Prüfprotokoll vom 17. Dezember 2026

Lokaler Arbeitsstand von [Ted Wars](../ted-wars.html), Katalog-ID `ted-wars`. Die Prüfung folgt der [Qualitätskontrolle](../QUALITY_CHECKLIST.md). Sie betrifft die Dateien im Arbeitsverzeichnis. Ein veröffentlichter Stand wurde nicht geprüft.

## Umgebung und Wiederholung

Windows, Node.js 24.15.0, Python 3.10.11 und Playwright mit lokalem Chrome 159.0.8154.60 im Headless-Betrieb. Desktop mit Maus und Tastatur bei 1366 × 768, kleine Fenster bei 390 × 844 und 844 × 390. Separater mobiler Browserkontext mit Touch-Emulation. Leere und vorbereitete Testprofile, Dateistart und temporärer HTTP-Server auf der Loopback-Adresse unter `/studio/`. Keine Nutzerdaten verändert.

Aus dem Hauptverzeichnis starten. Die beiden Testprogramme laden die Spielquellen direkt. Die Browserprüfung benötigt Playwright und Chrome nur zur Entwicklung.

```text
node tests/ted-wars.test.cjs
python tests/ted-wars-browser.py
```

- Die [Simulationsprüfung](../tests/ted-wars.test.cjs) führt 137 Prüfungen aus `WarGame.verifyRules()` aus. Die 22 bestehenden Fälle wurden beibehalten. Ein Abgleich mit dem Git-Ausgangsstand bestätigte alle 32 bisherigen Waffen-IDs und alle vier eingebetteten Porträts. In kontrollierten Situationen werden unter anderem alle 52 Einträge ausgewählt, ausgelöst und auf Wirkung, Verbrauch und Zugwechsel geprüft.
- Zusätzlich gewinnt das Programm alle 30 Missionen mit Spielaktionen bei 60 Simulationsschritten pro Sekunde. Die 16 Soloaufträge nutzen Pistole, Seil und Jetpack. Die 14 Kampfmissionen laufen gegen den jeweiligen KI-Gegner. Im Finale wartet der Einsatztrupp in den ersten fünf eigenen Zügen jeweils 13 Sekunden, damit später die schweren Abwürfe bereitstehen. Dafür werden weder Trefferpunkte noch Siegbedingungen überschrieben.
- Ein weiterer Durchlauf lässt in allen 14 Kampfmissionen die KI beide Seiten übernehmen und prüft Abschluss, Wertung und ausstehende Aktionen. Diese Simulation ist unabhängig von den Gewinnwegen.
- Die [Browserprüfung](../tests/ted-wars-browser.py) bedient die Oberfläche, liest Spielzustände aus und verwendet für einzelne Grenzfälle kontrollierte Endstellungen. Bei der Präzisionsmission wird der Winkel berechnet und per Leertaste geschossen. Für die Serie werden die Gegenteams gezielt aus dem Spiel genommen. Der Zeitablauf beim Wiederholungsversuch wird vorgezogen.

## Ablauf und Technik

| Prüfung | Status | Beobachtung oder Grenze |
| --- | --- | --- |
| A1, A7, T7 | Bestanden | Die Katalogkarte öffnet das Spiel. Direktstart, Neuladen und die Rückkehr zum Studio funktionieren. Der Verlauf enthält die bisherige ID. Die lokalen Dateien laden auch unter dem Unterpfad. |
| A2, A4, A5, A6 | Bestanden | Hilfe und Einstellungen, Bewegung, Koffer, Artefakt, aufgeladener Schuss, Pause, Fortsetzen, Fokusverlust, Neustart und Menü bedient. Die Spielzeit blieb in der Pause stehen. Schwerkraft und Zugzähler wurden beim Neustart zurückgesetzt. Nach Mission 3 startet Mission 4. Nach Zeitablauf beginnt der neue Versuch derselben Mission wieder beim ersten Zug. |
| A3 | Bestanden | Starttext, Steuerung, Ziele und Waffenhinweise in den Ansichten kontrolliert. Der Koffer zeigt verfügbare und gesperrte Einträge mit Erklärung. |
| A2, A3, A7 | Nicht geprüft | Keine Erstnutzungsstudie, keine vollständige Matrix aller Dialogoptionen. Suche, Favoriten und Serienfilter des allgemeinen Katalogs wurden nicht verändert und nicht durchgespielt. |
| A8 | Bestanden | Keine unbehandelten Seitenfehler und keine fehlerhaften Spielressourcen bei den beobachteten Abrufen. Der Browsertest nimmt die automatische Favicon-Anfrage aus. |
| T1, T2 | Bestanden | Fenstergrössen gewechselt, Vollbild betreten und verlassen. Im Touch-Kontext Übersicht geöffnet, Ziel angetippt, Granate und Zünder gewählt und gefeuert. Beim Wechsel ins Querformat erschien die Pause. |
| T1, T2 | Nicht geprüft | Keine physische Mobilhardware, keine weiteren Browser-Engines und kein systematischer Test aller Mehrfinger- und Abbruchgesten. |
| T2 | Nicht zutreffend | Eine Gamepad-Steuerung gehört nicht zum Spiel. |
| T3 | Bestanden | Kurze Stichprobe im Training mit gehaltenem Schuss bei 1366 × 768. Je 90 Bildintervalle zeigten vorher und nachher 16,7 ms im Median. Das 95. Perzentil lag bei 18,4 bzw. 17,9 ms. Die Einzelmessung während der Überarbeitung erlaubt keine Aussage über eine generelle Beschleunigung. |
| T3, T6 | Nicht geprüft | Kein Langzeittest unter maximaler Partikel- und KI-Last, keine Messung von Eingabeverzögerung, Heap, Ereignisbehandlern oder Audiostimmen über Stunden. |
| T4, T5, T6 | Bestanden | In isoliertem Profil die bisherigen Optionen einschliesslich eines unbekannten Feldes gespeichert und neu geladen. Team, Rollen, Karte, Regeln, Missionshaken und Statistik überstanden das Neuladen. Mehrere Partien im selben Tab. Bei beschädigten Daten oder gesperrtem Speicher blieb der Start mit Warnung möglich. |
| T5 | Nicht geprüft | Der Altstand war ein nachgebildeter Datensatz. Kein echter voller Gerätespeicher und keine echten Benutzerprofile. |
| T8 | Bestanden | Beide obigen Programme ausgeführt. Die Regelprüfungen liefen ausserdem direkt im Browser. |
| T8 | Nicht zutreffend | Die neuen Skripte sind spielspezifisch. Kein gemeinsam verwendetes Laufzeitmodul geändert. |

## Mechanik und Darstellung

| Prüfung | Status | Beobachtung oder Grenze |
| --- | --- | --- |
| M1 | Bestanden | Trainingsschuss mit der Leertaste im Ausgangsstand und nach der Überarbeitung. Die Regeln prüfen unter anderem Vorschau, Schwerkraft, Sprengung, Kettenreaktion, zerstörte Seilanker, Stand an der Kraterkante, letzte Stütze, Wassergrenze und Mehrfachschaden pro Figur und Salve. |
| M1, M9 | Bestanden | Bei allen 16 Karten dieselben Startbedingungen aus dem Seed und trockene Standplätze für acht Figuren geprüft. Im Browser die Belegung aller 1600 × 900 Pixel des Geländebilds mit der Kollisionsmaske verglichen. Pro Karte einmal frisch erzeugt und einmal nach Sprengung, Aufschüttung und Ausschneiden. Alle 32 Vergleiche stimmten überein. |
| M2, M3, M4, M5, M8 | Bestanden | Alle 30 Missionsstarts und Ziele, 30 Gewinnwege und 14 zusätzliche KI-Partien wie oben beschrieben. Seilringe ohne Befestigung zählen nicht. Das Verlassen der Stellung und der Zeitablauf ohne Ziel führen zur Niederlage. Der Browsertest springt direkt zur dritten Mission und prüft den einmaligen Eintrag nach dem Sieg. |
| M2, M3, M4 | Nicht geprüft | Das Skript kann sehr genau zielen. Menschlicher Schwierigkeitsverlauf, Fairness aller Hindernisse und sämtliche möglichen Reihenfolgen im Einsatzheft sind damit nicht nachgewiesen. |
| M6, M7, M8 | Nicht zutreffend | Keine Bossphasen, Zwischenspeicherpunkte innerhalb einer Mission oder Endloswertung. Abgeschlossene Missionen bleiben lokal markiert. |
| M9 | Bestanden | 52 verschiedene Koffersymbole, Auswahl und Einsatz im Training, wechselnde Karten, Zeichnen, Entfernen, Startpunkt und Fass, Export, Import, Speichern und Spielstart auf der eigenen Karte. Ungültige Version, Koordinaten, Seed, Pinsel und Objekttyp im Modell abgewiesen. |
| M10 | Bestanden | Vier Übergaben und Figurenwechsel am selben Gerät, ausgeschiedenes Team übersprungen, Gleichstand nach Zeit und letzter Überlebender im Modell. Best of 3 mit zwei kontrollierten Siegen und anschliessender Statistik im Browser. |
| M10 | Nicht geprüft | Keine vollständige Best-of-5-Serie und keine erschöpfende Kombination der Regel- und Teamoptionen. |
| M10 | Nicht zutreffend | Es gibt keinen späteren Netzwerkbeitritt. Lokale Teams werden vor dem Start bestimmt. |
| P1, P2, P5 | Bestanden | Menü, Spielfeld, Teamköpfe, Landschaften, Koffer und Wiederholung in Desktop- und kleinen Ansichten visuell geprüft. Die vorhandenen Porträts bleiben die Grundlage der Kostüme. |
| P2, P5 | Nicht geprüft | Keine Einzelbildabnahme aller Reaktionen und kein vollständiger Test aller Namen bei Maximallänge und aller Systemschriftgrössen. |
| P3, P4 | Bestanden | Geprüft wurden Start mit Ton, gespeicherte Stummschaltung, sichtbare Rückmeldungen und überspringbare Wiederholung bei schweren Treffern. |
| P3, P4 | Nicht geprüft | Keine Hörprobe für die subjektive Lautstärkebalance, alle Themenmotive oder überlagerte Effekte. Die Ansagen verwenden Text und synthetische Laute. |

## Befunde und Nachtests

| Prüfung | Status | Verlauf |
| --- | --- | --- |
| M4, M10 | Fehlgeschlagen | Beim frühen Kampagnenstart blieben zwei zusätzliche Kader aktiv. Dadurch war die Zahl der Gegner grösser als im Auftrag vorgesehen. |
| M4, M10 | Bestanden | Die Kampagne übernimmt nur die zwei vorgesehenen Seiten. Die Besetzung wird für alle 30 Aufträge separat geprüft. |
| M1, M5 | Fehlgeschlagen | Beim Einziehen an einer Kante konnte die Seilkorrektur die Figur im Hindernis festhalten. Damit war der Übergang zum nächsten Träger unzuverlässig. |
| M1, M5 | Bestanden | Nach der Korrektur gelingen die drei Ringparcours und beide Kranstrecken mit tatsächlichen Seileingaben. |
| P1, P5 | Fehlgeschlagen | Bei kleinen Fenstern überdeckten Menüknöpfe die Figuren. Beim Überfahren konnte sich die Auswahl verschieben. |
| P1, P5 | Bestanden | Nach der Anordnungskorrektur die Ansichten erneut kontrolliert und die Menüs mit Maus und emulierter Berührung bedient. |
| T8 | Fehlgeschlagen | Die erweiterte Browserprüfung verlor nach einem Neuladen ihren Verweis auf die aktive Partie. Der Test brach beim schnellen Gefecht ab. |
| T8 | Bestanden | Nach dem Neuladen registriert die Prüfung die Beobachtung erneut. Der Nachtest erfasst auch die Antwort der KI im schnellen Gefecht. |

## Umfang und Dokumentation

| Prüfung | Status | Nachweis |
| --- | --- | --- |
| A9, D1, D2, D3, D4 | Bestanden | Katalog-ID, Einstieg, [Spielprofil](../GAME_REFERENCES.md#spiel-ted-wars), [Figuren](../CHARACTERS.md#ted-wars), [Material](../ASSET_GUIDE.md), [Anleitung](README.md) und 47 lokale Verweise abgeglichen. Git-Status einschliesslich neuer Dateien und Diff der HTML-Datei geprüft. Die vorhandenen Designgrundsätze bleiben anwendbar. Änderungen dieses Auftrags beschränken sich auf Ted Wars, die zugehörigen Tests und Dokumentation. |
