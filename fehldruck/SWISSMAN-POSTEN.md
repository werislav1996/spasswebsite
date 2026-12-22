# SWISSMAN · Posten und Verstärkungen

Alle 469 Personen der zwölf Grundbesetzungen haben bereits bei Missionsbeginn eine Kennung und einen Standort oder Fahrzeugsitz. Zu den 337 regulären Fusswachen kommen 36 reguläre Insassen und 96 Angehörige der 36 Bereitschaftsgruppen. Überlebende des Geleits aus Schattenried können in Kapitel 11 zusätzlich mit ihren bisherigen Kennungen eintreffen.

| Mission | Zu Fuss | An Bord | Reserve | Rollen zu Fuss | Streifen | Schwerpunkte |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 01 | 33 | 0 | 8 | 8 | 15 | Treppenabsatz, Klingelschilder, Kontrollgang auf der Kassenseite der Schranke, Lieferbucht, Hallentor und Versand |
| 02 | 36 | 0 | 10 | 11 | 17 | Beide Emporen, Zollfilter, gemeinsame Frachtkontrolle, Werkzeugausgabe in der Hangarwerkstatt |
| 03 | 22 | 6 | 7 | 10 | 8 | Getrennte Wachen in Windfang, Café, Gastraum, Küche und Lieferflur, Werkhoftor am Werkhof |
| 04 | 17 | 0 | 5 | 6 | 6 | Diensttreppe, Übergabe und Tassenweg in der Wohnküche, Schlafende im Gästezimmer |
| 05 | 28 | 2 | 10 | 10 | 11 | Markt, Ufer, erhöhte Beobachtung und Einsatz des Abschleppdiensts am Bildwagen |
| 06 | 22 | 8 | 8 | 10 | 11 | Flugstand, Werft, Hallensteg, zwei getrennte Austritte des Hafenboots am Poller, Fährrampe |
| 07 | 33 | 0 | 8 | 10 | 12 | Strassengalerie, Felsbank, Steig, Torkontrolle und Bereitschaft in der Bauhütte |
| 08 | 36 | 0 | 8 | 10 | 14 | Druckschleuse, Wartungsbrücke, Nachtschicht über Archiv und Bergportal zum Lift |
| 09 | 25 | 6 | 7 | 11 | 9 | Talstation, Hotelbar und Bergstation, Winterkleidung und Schutzbrillen |
| 10 | 24 | 8 | 8 | 12 | 9 | Rollfeld und Fernstation, gegenläufige Wege im Verbindungsgang, Fahrzeuggeleit |
| 11 | 28 | 6 | 8 | 11 | 13 | Paarstreife an der Bahnquerung, MG-Sicherung, Fahrzeuglift, Glasdach und Requisite |
| 12 | 33 | 0 | 9 | 12 | 13 | Marktstände, Steg, Flankenschutz des Kommandanten, Rang, Ausstrahlung und Seitenausgang |

## Regeln und Daten

- `swiss-dienstplan.js` definiert Aufgaben, Sichtziele und Anfahrten. `wechsel` und `aussenposten` beziehen sich auf die stabile Personennummer innerhalb der Mission. `swiss-postenorte.js` gibt die Fusspositionen und ergänzenden Kontrollgänge in Ortskoordinaten vor. Sitze und Bettkanten folgen ihrem tatsächlichen Objekt. `swiss-schichtorte.js` enthält die mit der Möblierung abgestimmten Arbeitspunkte.
- `platz` in `swiss-dienst.js` prüft Ebene, Standfläche, Türen, Nachbarposten, Start und Fahrspuren beim Aufbau. Ein belegter Arbeitspunkt darf nur in der Nähe auf derselben Ebene ausweichen. Im Einsatz bleiben die Personen bestehen. Der Alarm ruft die vorhandene Gruppe und setzt die Fusswege oder die Abfahrt in Gang.
- Die frühere Besetzung bleibt für Kontrollpunkte ohne `sw.besetzung` verfügbar. Bei neuen Einsätzen kennzeichnet der Wert 2 die neue Rollenverteilung. Die historische Streife am Steig erhält das versetzte Routenziel. Der übrige Bauabgleich liegt in `swiss-altbau.js`.
- `swiss-deckung.js` ermittelt seitliche und rückwärtige Positionen aus den echten Baukörpern. Es speichert nur die unveränderlichen Kanten pro Karte. Standprobe, freie Strecke, Belegung und Schussschutz werden vor jeder Wahl geprüft. Beim erneuten Hervorschauen zählt die letzte eigene Sichtung. Die KI teilt die vorhandene Wegfindung, Verletzungen, Türbedienung und Alarmweitergabe mit den übrigen Diensten.
- `dienst-bekleidung.js`, `dienst-gesichter.js` und `actors.js` kombinieren neun Monturen mit vier Gesichtsschnitten und der rollenspezifischen Ausrüstung. Der Wechsel nutzt die bestehenden Modelle und gemeinsamen Farbpuffer für beide Detailstufen der Kleidung. Die Körperbreite variiert höchstens um 3,6 Prozent, die Höhe bleibt gleich.

## Prüfen

`node tests/swiss-dienst-posten.mjs` kontrolliert alle Startstellungen, Sitzplätze, Bettkanten, Türabstände, Blickrichtungen, Arbeitsziele und gültigen Kontrollpunkte. Pro Kapitel werden auch nutzbare Flanken, Schutz gegen einen Schuss aus der geplanten Blickrichtung und freie Ausblicke gezählt. Diese Stichprobe bildet nur die Ausgangssituation ab. Sie misst keine im Verlauf gewonnenen Gefechte. Die Bootsprobe fährt den vollständigen Anfahrtsweg und kontrolliert die Standflächen der beiden ausgestiegenen Personen.

`node tests/swiss-dienst-rollen.mjs` prüft die Darstellung aller Personen und die Rückkehr in die Story. In Schattenried testet sie alle zwölf Rollen einzeln im direkten Kontakt, einschliesslich der beiden Schildscharniere und des Stellungswechsels. `python -B tests/swiss-dienst-bild.py <Ausgabeordner>` zeichnet in Chrome ein Vergleichsblatt mit allen zwölf Rollen. Es verwendet für den Modellvergleich eine neutrale Beleuchtung.

Die bestehenden Tests `swiss-dienst-runden.mjs`, `swiss-dienst-wege.mjs`, `swiss-dienst.mjs`, `swiss-dienst-arbeit.mjs`, `swiss-dienst-villa.mjs` und `swiss-dienst-sender.mjs` prüfen die 138 Rundgänge, die Bereitschaftsgruppen, Arbeitsunterbrechungen, beide Villa-Wege und die beiden Sender. `node tests/swiss-stand.mjs` prüft den pausierbaren Übertragungsfortschritt. `node tests/swiss-fahrt-vergleich.mjs 6` vergleicht die Helikopterstrecke ohne Feuer, mit MG und mit spätem Abfangen des Hafenboots.
