# TEDOLUTION · Waffen und Gegner im Gefecht

**Lokale Fassung vom 18. Dezember 2026** · [Spielanleitung](README.md) · [Ausgangslage und Arbeitsplan](WAFFEN_UND_GEGNER.md) · [Prüfungen](PLAN.md)

## Was sich beim Spielen ändert

* **Judicator** liegt neben der Schulter. Ihr Gehäuse misst im Querschnitt 27 × 28 cm. Die Kimme, der zurückfahrende Verschluss und das verzögerte Einrasten lassen sich beim Einzelschuss verfolgen.
* **Bastion** hat ein eigenes Lager, einen Gurtkasten und ein Instrument für die Rotordrehzahl. Beim Feuern fangen Hüfte und Arme den anhaltenden Druck ab. Nach dem Loslassen läuft das Bündel aus. Die Schussfolge endet sofort.
* **Cathedral** holt über Knie und Hüfte aus. Die Schlagzeitpunkte liegen bei 59, 62 und 70 Prozent der drei Bewegungen. Ohne Kontakt bleiben Schwung und Luftzug. Der geladene Bodenschlag behält eine separate Druckwelle.
* **Alle 18 Waffen** verwenden die [Modelle und Griffpunkte](characters/README.md) aus der Rüstkammer. [Anschlag und Nachlauf](characters/handling.js), [Nahkampf](characters/strikes.js) und [Nachladen](characters/service.js) sind auf die jeweilige Waffe abgestimmt.
* **Die 24 regulären Gegner** unterscheiden sich an [Körperform, Haltung und Angriff](characters/GEGNER.md). Kleine Tiere geben bei einem Treffer stärker nach, ein schwerer Gegner dreht die betroffene Platte weg. Gegner behalten ihre bisherigen Grundwerte. Die Korrektur der Schussintervalle, die Wege um Engstellen und die Ermittlung der Einschläge können den Kampfverlauf verändern.
* **Gromm, Vorax und Malachor** erhalten je 4,45 Sekunden für ihren [Auftritt](entrance.js). Der Film bewegt das Modell getrennt von der Simulation. Der Schwächezustand im Kampf steuert sowohl den Schadensbonus als auch das Öffnen der Panzerung. Eine dauerhaft fehlende Platte allein bedeutet kein aktives Schwächefenster.

## Kamera, Treffer und Ton

Die Vergleichsreihe am Kathedralenplatz trennt den alten Stand, den neuen Anschlag mit bisherigem Modell und die neue Waffe. Die anfängliche Schulterposition reichte aus, um die Waffe freizustellen. Die neue Rückseite erhielt daraufhin ein lesbares Visier und Aufnahmen aus hellem Metall. Die Kamera prüft bei einer Wand im Rücken den Platz seitlich neben Ted. So bleibt auf der Kathedralentreppe auch bei kurzem Kameraabstand der Lauf sichtbar. In ganz engen Winkeln blendet die Kamera die Figur weiterhin aus.

Der [Treffer](combat/impact.js) bestimmt das Material, den Punkt, die Richtung und die Seite. [Partikel, Bruchstücke und Körperreaktionen](effects/README.md) greifen darauf zurück. Der Angriff auf eine Wand kann Funken und Steinsplitter erzeugen. Eine verfehlte Waffe löst keinen Körpertreffer aus. Bei einem Schuss bleiben Richtung und Zielstrahl von der einstellbaren Erschütterung getrennt. [Die Geräusche](AUDIO.md) berücksichtigen auch bei eigenen Explosionen den Abstand und die Richtung.

## Bildrate unter Windows

Chrome 159.0.8154.108 mit Radeon 740M über ANGLE und Direct3D 11, 1366 × 768, automatische Grafik. Die drei Stichproben pro Stand dauern jeweils rund sechs Sekunden auf dem Kathedralenplatz. Ted ist für die Messung unverwundbar. Die Gegnerzahl variiert während des Tests. Angegeben sind Bilder pro Sekunde.

| Fassung | Lauf 1 | Lauf 2 | Lauf 3 | Median |
| --- | ---: | ---: | ---: | ---: |
| Ausgangsstand | 59,01 | 58,84 | 58,84 | **58,84** |
| Erste Fassung | 56,68 | 46,21 | 51,03 | **51,03** |
| Optimierte Fassung | 56,84 | 57,17 | 57,18 | **57,17** |

Die erste Fassung lag 13,3 % unter dem Ausgangsmedian. Die überarbeitete Fassung verwendet das bestehende Gegenlicht auch für die Waffen. Auf der Stufe Hoch nutzt sie die Schattenkarte zwischen zwei Aktualisierungen erneut. In der Ferne werden Bewegungskurven seltener ausgewertet. Bosse, aktive Warnungen, Treffer und nahe Figuren behalten ihre volle Aktualisierungsrate. Automatische Grafik kann ausserdem die Auflösung und das Partikelbudget senken.

Der Median der letzten Reihe liegt 2,8 % unter dem Ausgangswert. Das 95. Perzentil über diese drei Läufe beträgt 17,0 ms. Einzelne Intervalle erreichten bis zu 266,6 ms. Der Auflösungsfaktor variierte zwischen 0,86 und 1,00. Die Stichprobe umfasst keine Ladezeit.

**Eine Minute an der letzten Bastion** lief im Ziel «Sichere die Synchronisation» mit Bastion als Primärwaffe. Der Test schaltet den Feuerbefehl alle drei Sekunden um. Alle drei Fraktionen traten auf. Bei 6 bis 21 gleichzeitig lebenden Feinden lieferte Chrome 3255 Bilder in 60,01 Sekunden. Das sind **54,24 FPS** bei einem 95. Perzentil von 33,3 ms. Der Auflösungsfaktor reichte von 0,82 bis 1,00. Der Test steht in [inszenierung.py](tests/inszenierung.py).

## Umfang der Prüfung

* Die 99 Node-Tests umfassen direkte Treffer, Flächenschaden, Kontaktzeiten, Kamerastösse, Klangfolgen, Bewegung, Modellwiederverwendung und die Wege durch die 14 Innenräume. Bei 30, 50, 60 und 144 Hz bleibt die Schusszahl über fünf Sekunden pro Waffe konstant.
* Die Modellprüfung in Chrome umfasst 139 031 Einzelprüfungen. Feste Griffe sitzen in den geprüften Phasen innerhalb der angestrebten zwei Zentimeter. Die zusätzlichen räumlichen Prüfungen tasten ausgewählte feste Posen ab. Die 96 Projektionen der 24 Klassen prüfen Bildgrenzen bei 10 und 20 Metern.
* [Der Kampagnenlauf](tests/campaign.js) erreichte im Browser alle 43 Ziele auf Veteran ohne Niederlage. Die simulierte Spielzeit inklusive Filme betrug 971,42 Sekunden. Der Pilot zielt in Weltkoordinaten. [Separate Tests](tests/inszenierung.py) prüfen die Spielkamera, die drei Auftritte, das Überspringen, die fünfte Welle auf allen drei Karten und die Kamera ohne Erschütterung. Ein vollständiger Langzeittest des Hordenmodus steht aus.
* Der Browserlauf prüft die lokale Website, Speicherstände, Tastatur, simuliertes Gamepad und gleichzeitige Berührungen. Für den Bildvergleich wurden auch 667 × 375 und die Touch-Ansicht mit 844 × 390 aufgenommen. Ein physisches Mobilgerät, ein echter Controller und die subjektive Beurteilung von Klang, Spielgefühl und Ähnlichkeit mit Ted bleiben offen.
* Die Treffer verwenden vereinfachte Kollisionskörper. Ausladende Zierelemente ändern die Trefferfläche nicht. Bei schnellen Drehungen sind Überschneidungen möglich. Die Aufnahmen und Messwerte beschreiben die lokale Fassung.
