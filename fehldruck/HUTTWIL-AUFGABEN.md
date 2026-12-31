# Huttwil · Operation Morgenrot

In der Spielebibliothek führt die Suche nach «Huttwil» zu FEHLDRUCK. Dort steht **Huttwil Open World** direkt unter **Kampagne · SWISSMAN**. **Huttwil frei erkunden** öffnet den Rundgang. [Spielablauf, Bedienung und Tests](HUTTWIL-EINSATZ.md)

**Stand** · Huttwil verwendet Kampf-, Waffen- und Darstellungscode aus FEHLDRUCK. Konvoi und Adlerauge sind über das Einsatzmenü nach der ersten Einnahme integriert. Automatisierte Tests sind unten separat ausgewiesen.

## Vereinbarte Spielregeln

- Ein beliebiger Aussenposten genügt für Mission 1. Danach kann der Spieler am gesicherten Posten einen Einsatz starten oder direkt in der offenen Welt weiterspielen.
- Alle 20 begehbaren Gebäude sind Aussenposten. Gebäude, Dach und Umgebung müssen von Gegnern und aktiven feindlichen Fahrzeugen befreit sein.
- Ab dem ersten Einsatz stehen das gesamte bestehende Arsenal und alle sieben Luftunterstützungen zur Verfügung. Für Unterstützung gibt es vorerst keine Kosten, Kontingente oder Abklingzeiten.
- Der Spieler ist allein unterwegs. Die freie Erkundung und die anderen Spielstände bleiben unabhängig.

## Arbeitspakete

Ein Haken bedeutet, dass der Code vorhanden ist. Die separaten Prüfpunkte dokumentieren, was tatsächlich ausprobiert wurde.

- [x] Huttwil 30 und Fahrzeugwerkstatt 3 vergleichen, Abhängigkeiten und gemeinsame Schnittstellen festlegen.
- [x] Eigenen Knopf für Huttwil Open World unter Kampagne · SWISSMAN einbauen und den Rundgang separat erhalten.
- [x] Den vorhandenen Kartenaufbau, Wetter, Tageslauf, Gebäude, Ebenen und die Gämse für beide Modi verwenden.
- [x] AC-130-Einstieg, Black-Hawk-Flug, Absprung, freier Fall und lenkbarer Fallschirm.
- [x] Tablet mit Karte, Zielmarken, Arsenal, Unterstützung, Einsätzen, Aufklärung und Fahrzeugen.
- [x] Arsenal mit 142 Grundmodellen, kompatiblen Umbauten und direktem Ausrüsten.
- [x] Alle sieben Luftsysteme mit sofortiger Wiederverwendung.
- [x] Gegner auf der Karte, in Gebäuden und auf Dächern, unterschiedliche Rollen, Alarm, Sicht und Deckung.
- [x] Fahrzeuge und Helikopter mit Spieler- und KI-Steuerung, Feuer, Schaden und Absturz.
- [x] Verstärkung über die Strasse sowie per Landung und Seil. Abgesetzte Trupps kämpfen selbstständig.
- [x] Einnahme, Missionswahl, Folgeaufträge, Schnellreise und freies Weiterspielen.
- [x] Eigener dauerhafter Weltstand mit Ausrüstung, Besatzung, Fahrzeugen, Uhrzeit und Fortschritt.
- [x] Quellen, Lizenzen, Bedienung, Grenzen und Änderungen dokumentieren.

## FEHLDRUCK-Abgleich vor den neuen Missionen

- [x] Gemeinsamer AC-130-Abzug mit Werkhof, Wechsel, Flugzeit, Nachladen, Hitze, Zoom, IR, Aussenkamera und Täuschkörpern.
- [x] Eigenes Flugverhalten, Visiere und Abwurf-, Transport- oder Lenkfunktionen der sechs weiteren Systeme.
- [x] Originalklänge für Triebwerke, Mechanik, Schüsse und Treffer. Gemeinsame Lautstärke- und Steuerungseinstellungen.
- [x] Spezialfunktionen von Hornisse, Murmeltier, TV-Rakete, Billard, Javelin, Steinwächter und Alpenblick. Kollisionen gegen Gelände und Gebäudeelemente der offenen Karte.
- [x] Dienstprofile und Truppreaktionen mit Nachladen, Deckung, Verstärkungsruf, Unterdrückung und Hilfe für Verletzte.
- [x] Körperkapseln, Direkt- und Flächenschaden, Schutzplatten, Verletzungsfolgen, Bewegungs- und Kampfeinschränkungen sowie Spielerschutz.
- [x] FEHLDRUCK-Nahfiguren, Treffer auf der Kleidung, Fallanimationen und Kontaktstreifen mit Voll, Kompakt und Aus.
- [x] Fahrzeugspezifische Bordwaffen, Antrieb, Schadenszustände und Reaktion auf Beschuss.

## Missionen ab dem ersten Posten

- [x] Beide Einsätze und die bisherigen fünf Auftragstypen anbieten. Weltstand weiterverwenden und Missionsfiguren beim Abbruch entfernen.
- [x] Konvoi auf zwei Strassenrouten mit Fahrern, drei wechselbaren Turmwaffen, Sperre, Verfolgung, Kampfheli und Ausstieg am Bahnhof.
- [x] Soldatendenkmal samt Kartenzeichen, Geländehöhe, Kollision und Sichtprüfung.
- [x] Adlerauge mit Beobachtung, Evakuierung, Einstieg und Abfahrt des Zuges. Personenzahl aus dem letzten Konvoi übernehmen.
- [x] Kontrollpunkte, Wiederaufnahme, Ergebnis und erneuter Missionsstart.
- [x] Missionsabläufe in Simulationen und Tablet, Kontaktstreifen und Abbruch im zusammengeführten Spiel prüfen.
- [x] Veröffentlichung als gemeinsamen Stand für `codex/fehldruck-huttwil` und `main` vorbereiten. Der aktuelle [Auslieferungsstatus von GitHub Pages](https://github.com/werislav1996/spasswebsite/actions) ist am jeweiligen Commit sichtbar.

## Abnahme

- [x] Beide Menüwege öffnen. Den Rundgang ohne Kampfmodus starten.
- [x] Von der AC-130 bis zur Landung durchspielen.
- [x] Arsenalwechsel, Umbau und mehrfachen Aufruf aller sieben Unterstützungen prüfen.
- [x] Am ersten Posten die Verstärkung und Gegner im Gebäude und auf dem Dach prüfen.
- [x] Einen Posten einnehmen. Missionswahl und freies Weiterspielen ab genau diesem Zeitpunkt prüfen.
- [x] Speichern und Laden, Rückkehr nach Tod sowie weiteren Posten prüfen.
- [x] Touch-Eingaben für Tablet, Bordwaffen, Absprung, Fallschirm und Schuss im emulierten Mobilbrowser prüfen.
- [x] Gegenangriff mit mehreren Fahrzeugen und abgesetzter Infanterie simulieren.
- [x] Karten- und Arsenallayout auf kleinen und grossen Bildschirmen prüfen.
- [x] Relevante bestehende Tests und neue Spielregeltests ausführen.

## Prüfprotokoll

- **Spielebibliothek** · Die Suche nach «Huttwil» führt zu FEHLDRUCK. Der Knopf direkt unter SWISSMAN öffnet den Startbildschirm mit der AC-130. Die Position wurde in 13 Fenstergrössen geprüft.
- **Regression** · Alle 37 Huttwil-Testdateien unter `tests/huttwil*.mjs`, die drei Tests für Arsenal, Fahrzeuge und Infanterie sowie fünf Werkhof-Tests für Luftsysteme, Fluggeräte und Upgrades liefen mit Node 24 durch.
- **Karte und KI** · 20 Gebäude, 236 feste Gegner in sechs Rollen, 46 Innenraumwachen, 23 Dachschützen. Der Geometrietest prüft für jede Innen- und Dachwache einen erreichbaren Schusswinkel. Alle Posten lassen sich im Test einnehmen und wieder laden.
- **Werkstatt** · Die fünf GLBs und die Animationen laufen auf den Huttwiler Fahrspuren. Bei zwei Verstärkungen kamen 24 verschiedene Soldaten am Boden an. Ein Spielstand mitten im Abseilen erzeugte keine Duplikate.
- **Arsenal** · 142 Grundmodelle und 7’089 einzeln wählbare Teileoptionen im Test. Auf Desktop- und Mobilgrösse wurden Suche, 3D-Vorschau und Umbau separat geprüft.
- **Spielregeln** · Die erste Einnahme genügt. Alle fünf Folgeaufträge, der Wechsel zwischen den sieben Luftsystemen und der Schutz durch Wände wurden automatisiert geprüft.
- **Browser** · Beide Menüzugänge, der Einsatzbildschirm, die AC-130 und der Black Hawk wurden in Chromium mit WebGL geöffnet. Ein separater beschleunigter Test nutzt die Spielsimulation mit echten Kartendaten und ohne fortlaufende 3D-Ausgabe. Er wechselt 14-mal die Unterstützung, springt ab, landet und prüft die Einnahmesperre durch Fahrzeuge. Im Test werden die Verteidiger gezielt per Schadensfunktion entfernt. Danach folgen freie Erkundung, Auftragswahl, Seitenreload, zweite Einnahme, Humvee und Wiedereinstieg.
- **Touch und Last** · Chromium mit Touch-Emulation im Querformat. Ein Gegenangriff lief über 24 simulierte Sekunden mit elf Fahrzeugen und 248 Soldateneinträgen einschliesslich Gefallener. Das ist kein Laufzeitvergleich mit einem echten Handy.

### Erweiterung nach dem ersten Posten

- **AC-130 und Fernstationen** · Gemeinsamen Feuertakt bei 15, 30, 60 und 144 Bildern pro Sekunde, Geschossflug nach Verlassen, Optiken, Täuschkörper, die übrigen sechs Stationen und die Übernahme per Tablet geprüft. Der Audiotest lädt die originalen PCM-Bereiche und prüft 36 benötigte Klänge auf nutzbare Samples.
- **Infanterie** · Alle sechs Rollen an vier Körperstellen mit der FEHLDRUCK-Nahfigur geprüft. Wiederherstellung verbrauchter Schutzplatten, Durchschlag, Bewegung nach Verletzung, Deckung, Feuerpausen und Versorgung getestet.
- **Konvoi** · Zwei simulierte Fahrten mit echtem Strassennetz, Fahrzeugmodellen und Gegnern. Am Bahnhof kamen auf einer Strecke acht Personen an, bei absichtlichem Verlust eines Transporters auf der zweiten Strecke vier. Alle drei Waffen, Halte, Tod, Wiederholung und Abbruch geprüft.
- **Adlerauge** · Sichtlinien mit Höhenmodell, Dachnetz und Baumgeometrie getestet. Ein Schuss mit der Intervention vom Denkmal zum Missionsgegner wurde bis zur tatsächlichen Kollision simuliert. BLS-NINA, Einstieg, Abfahrt, Mi-8 mit acht abgeseilten Soldaten, Apache, Zugschaden und Räumen der Szene nach Abbruch geprüft.
- **Chromium** · Einzelne WebGL-Bilder der AC-130, des Konvoiturms, des Denkmals, des Zielfernrohrs und des dreiteiligen Kontaktstreifens geprüft. Der Test steuert Spielzeit und Positionen. Die Prüfung belegt keine Bildrate und ersetzt keine manuelle Runde.

## Nächste Spielprobe

- [ ] Mission 01 ohne Testeingriffe spielen. Sicht auf Schützen, Schwierigkeitsgrad, Landepunkt und Weg zum ersten Gebäude beurteilen.
- [ ] Auf einem echten Mobilgerät und einem Gaming-PC Ladezeit, Bildrate und Speicherbedarf bei einem grossen Gefecht messen.
- [ ] Rotoren, Fahrzeugmotoren, Waffen, Umgebung und räumliche Lautstärke im Zusammenspiel anhören.

## Weiterer Ausbau

- [ ] Nach Spieltests über Balancing und mögliche Begrenzungen der Luftunterstützung entscheiden.
