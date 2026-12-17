# Qualitätskontrolle für Spiele

Vor Abschluss jedes Auftrags gemäss der lokalen `AGENTS.md` anwenden. Nutze das [Spielprofil](GAME_REFERENCES.md) für die konkrete Kernhandlung und die besonderen Risiken. Bei einem reinen Dokumentationsauftrag prüfe Quellen, Links, Pfade, Vollständigkeit und Änderungsumfang. Ein Spieltest ist dadurch nicht belegt.

## Ergebnisse erfassen

Vergib je Prüfpunkt genau einen Status. Wenn Teilschritte unterschiedliche Ergebnisse haben, trenne sie im Protokoll. Der Ausgangsstatus ist **Nicht geprüft**.

| Status | Verwendung |
| --- | --- |
| Bestanden | Selbst ausgeführt und das erwartete Verhalten beobachtet. Gib die geprüfte Umgebung und den Nachweis an. |
| Fehlgeschlagen | Gib Schritte, Erwartung, tatsächliches Ergebnis und Auswirkung an. Behebe den Fehler nach Möglichkeit im Auftragsbereich. Dokumentiere den Wiederholungstest separat. |
| Nicht geprüft | Die Prüfung wäre relevant, wurde aber ausgelassen oder blockiert. Grund und verbleibendes Risiko nennen. |
| Nicht zutreffend | Die Funktion gehört nicht zu diesem Spiel oder Auftrag. Kurz begründen. |

Notiere Spiel, ID, Arbeitsstand, Browser, Gerät, Eingabeart und Fenstergrösse. Pro Ergebnis genügen Prüfnummer, Status, durchgeführte Aktion oder Befehl und Beobachtung. Fasse nur gleich bewertete Punkte mit nachvollziehbarem Nachweis zusammen. Kennzeichne emulierte Mobilansichten und echte Geräte getrennt. Ein geladener Startbildschirm belegt keine erfolgreiche Runde. Historische Berichte und ein fehlerfreier Syntaxcheck belegen keinen heutigen Lauf.

## A · Allgemeiner Ablauf

| Nr. | Prüfung |
| --- | --- |
| A1 | Aus dem Katalog und über die direkte URL neu laden. Startet das Spiel wiederholt zuverlässig, auch ohne vorhandenen Spielstand? |
| A2 | Alle sichtbaren Menüpunkte, Schaltflächen und Dialoge bis zur Wirkung bedienen. Start, Fortsetzen, Hilfe und Einstellungen jeweils auch verlassen. Gesperrte Einträge mit Grund kennzeichnen. |
| A3 | Ohne Vorwissen beginnen. Sind Ziel, Regeln und erste Aktion verständlich? Verschwinden kurze Starthinweise nach der richtigen Aktion? |
| A4 | Kurze, gehaltene, gleichzeitige und schnell gewechselte Eingaben prüfen. Fokus verlieren und zurückkehren. Keine hängenden Tasten oder fortgesetzten Aktionen. |
| A5 | Pausieren und fortsetzen. Zeit, Gegner, Physik und Aufträge bleiben während der Spielpause im vorgesehenen Zustand. |
| A6 | Neu starten, gewinnen, verlieren, erneut spielen und ins Hauptmenü wechseln. Geplante Rücksetzungen und bleibende Belohnungen abgleichen. |
| A7 | Zur Website zurückkehren. Karte, Kategorie, Suche, Serienfilter, Favorit, Verlauf und alte Verlinkungen prüfen, soweit betroffen. |
| A8 | Konsole und Netzwerkanzeige während des Ablaufs beobachten. Unbehandelte JavaScript-Fehler, fehlende Assets, falsche Pfade und abweichende Grossschreibung ausschliessen. |
| A9 | Git-Änderungen mit dem Ausgangsstand vergleichen. Andere Spiele und gemeinsam genutzte Module auf unbeabsichtigte Änderungen und Regressionen prüfen. |

## M · Mechanik und Inhalte

| Nr. | Prüfung |
| --- | --- |
| M1 | Gleiche Kernaktion vor und nach der Änderung ausführen. Stimmen Reaktion, Bewegungsgefühl, Tempo, Kamera, Physik und Kollision mit der Spielreferenz überein? |
| M2 | Erste und späte Herausforderung vergleichen. Neue Mechaniken verständlich einführen, Schwierigkeit nachvollziehbar steigern und einen fairen Lösungsweg zeigen. |
| M3 | Gegner an Hindernissen und bei Sichtverlust beobachten. Angriffe ankündigen, sichere Einstiege, Ausweichraum und vermeidbare Niederlagen prüfen. |
| M4 | Jede betroffene Mission in normaler sowie abweichender Reihenfolge spielen. Kein Fortschritt ohne erforderliche Aktion, kein blockierter Auftrag nach Abbruch oder Rückkehr. |
| M5 | Jedes neue oder veränderte Rätsel tatsächlich lösen. Neue Level und Ziele aus regulärem Fortschritt erreichen, Fehlversuch und Rücksetzen testen. |
| M6 | Bosskämpfe von der Vorstellung über alle Phasen bis zu Sieg, Niederlage und Wiederholung spielen. Verwundbarkeit und Übergänge prüfen. |
| M7 | Vor und nach einem Checkpoint scheitern und neu laden. Position, Gegner, Begleiter, Inventar, Auslöser und Ziel müssen zusammenpassen. |
| M8 | Abschlussbedingung knapp verfehlen und dann erreichen. Ergebnis, Endsequenz, Freischaltung und einmalige Belohnung prüfen. Im Endlosmodus längeren Lauf und Wertung prüfen. |
| M9 | Jede neue Funktion von der Auswahl bis zum Ergebnis nutzen. Keine unfertigen Modi, Sackgassen, unbeabsichtigten Platzhalter oder Menüpunkte ohne Funktion. |
| M10 | Bei mehreren Spielern Eingaben, Zuordnung, gemeinsame und getrennte Zustände, Gleichstand, späteren Einstieg und Neustart je nach Modus prüfen. |

## P · Präsentation

| Nr. | Prüfung |
| --- | --- |
| P1 | Menü und HUD mit dem Profil vergleichen. Passen Epoche, Perspektive, Schrift, Farbe und Atmosphäre? Bleibt die Gestaltung eigenständig und seriengerecht? |
| P2 | Personen mit den [Originalporträts](CHARACTERS.md) vergleichen. Ruhe, Bewegung, Übergänge, Blick, Reaktion, Sieg und Niederlage ansehen. Füsse und Pfoten folgen dem Boden, Begleiter der Spielwelt. |
| P3 | Bei Treffer, Fehlschlag, Interaktion und Belohnung sichtbares und zeitlich passendes hörbares Feedback prüfen. Wichtige Hinweise auch stumm erkennen. |
| P4 | Musik und Effekte regeln oder deaktivieren. Start nach Nutzereingabe, Pause, Tabwechsel, Neustart, gespeicherte Lautstärke und überlagerte Dialoge prüfen. |
| P5 | Kleine und grosse Ansichten mit langen Namen und hohen Zahlen testen. Texte und Fokus bleiben lesbar, keine Überlagerungen oder abgeschnittenen Bedienelemente. Bewegungseinstellungen respektieren. |

## T · Technik und Daten

| Nr. | Prüfung |
| --- | --- |
| T1 | Desktop-Browser und mobile Ansicht in Hoch- und Querformat prüfen, etwa 1366 × 768, 390 × 844 und 844 × 390. Fenster ändern, Gerät drehen und verfügbares Vollbild betreten und verlassen. |
| T2 | Tastatur, Maus, unterstützte Touchgesten und Gamepads getrennt prüfen. Gleichzeitiges Steuern und Auslösen, Loslassen ausserhalb des Felds und Abbruch einer Berührung testen. |
| T3 | Anspruchsvollste Szene mit vielen Gegnern, Partikeln, grosser Karte oder geteiltem Bild spielen. Bildrate oder Bildzeiten, Eingabeverzögerung und Speicherentwicklung mit dem Ausgangsstand vergleichen. |
| T4 | In isoliertem Testprofil neu speichern, schliessen und wieder laden. Alle betroffenen Plätze, Einstellungen, Bestzeiten und Freischaltungen vergleichen. |
| T5 | Eine Kopie eines älteren Spielstands laden, migrieren, speichern und erneut lesen. Ungültige Daten, blockierten Speicher und Schreibfehler prüfen. Keine echten Nutzerdaten löschen. |
| T6 | Mehrfach starten und beenden. Nach Rückkehr dürfen keine zusätzlichen Ereignisbehandler, Timer, Animationsschleifen, Audiostimmen oder mehrfach gezählten Eingaben übrig bleiben. |
| T7 | Statische Auslieferung unter dem Projektpfad testen. Relative URLs, lokale Schriften und Medien sowie bei Bedarf WebGL-Fehlerhinweis, Direktstart und Offline-Fassung prüfen. |
| T8 | Passende automatisierte Prüfungen ausführen. Betroffene gemeinsame Komponenten in mindestens einem weiteren Nutzer prüfen und die Reichweite des Tests angeben. |

## D · Dokumentation und Abschluss

| Nr. | Prüfung |
| --- | --- |
| D1 | Titel, ID, Status, Einstieg, Genre, Referenz, Funktionen, Speicher und Erhaltungsziele in [GAME_REFERENCES.md](GAME_REFERENCES.md) gegen Katalog und Code prüfen. |
| D2 | [CHARACTERS.md](CHARACTERS.md), [ASSET_GUIDE.md](ASSET_GUIDE.md) und [GAME_DESIGN.md](GAME_DESIGN.md) bei Änderungen ergänzen. Pfade, Herkunft und relative Links kontrollieren. |
| D3 | Neue Steuerung und geänderte Spielsysteme in Anleitung und betroffener Dokumentation erklären. Vorhandene Anweisungen und Unterverzeichnisse auf Widersprüche prüfen. |
| D4 | Tatsächliche Prüfungen, Ergebnisse, Nachtests und verbleibende Einschränkungen berichten. Git-Status einschliesslich neuer Dateien und Diff auf den autorisierten Umfang prüfen. |

## Praktischer Einstieg

Starte für lokale HTTP-Tests im Repository-Hauptverzeichnis beispielsweise `python -m http.server 8000 --bind 127.0.0.1` und öffne `http://127.0.0.1:8000/`. Verwende einen konstanten Ursprung für Speichertests. Ein Wechsel zwischen Dateizugriff, Hostnamen oder Ports kann einen anderen Speicherbereich zeigen.

Suche in [tests/](tests/) und im Spielordner nach passenden Prüfungen. Beispiele sind [Katalog](tests/catalog-browser.py), [Snake](tests/ted-snake.test.cjs), [Rätsellösungen](tests/purrtal-solutions.test.cjs), [Rennverkehr](dianas-road-rage/road.test.cjs) und [Bergkino](ted-zombies/tests/rex.test.cjs). Lies vor Ausführung die Voraussetzungen, erwarteten Katalogstände und Ausgabepfade. Testwerkzeuge gehören nicht zu den Laufzeitabhängigkeiten der Website.
