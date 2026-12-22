# FEHLDRUCK · Vom Glaslift bis zum Dachsender

> Die folgenden Zeiten, Aufnahmen und Abschnittswerte dokumentieren das Gameplay-Update bis `19b7547`. Für die überarbeiteten Schauplätze gelten der [Wachdienstbericht](WACHDIENST.md), die [Mausprobe](MAUS.md) und die [Vergleichsgalerie](previews/wachdienst/index.html).

Stand 21. Dezember 2026 · [Spiel öffnen](index.html) · [Lokaler Erstspieltest](index.html?spieltest=1) · [Messdaten je Abschnitt](tests/Abschnitte.csv)

**Für die erste Runde** im Menü «Sondereinsätze» das Hochhaus wählen. Auf 19 am Glaslift die 20 anfordern und unterwegs nachladen. Nach dem Aufsetzen des Schilds schlagen zwei Schüsse in den Türrahmen. Links oder rechts hinter einen Kopierer laufen. Links neben dem Kopierer zum Raum hin drehen, quer zum Westfenster ansetzen und durch die breite Scheibe hechten. Hinter dem Tisch auf die Schritte aus dem Nebenraum hören. Der Durchgang bleibt auch auf dem Rückweg offen. Ohne Sprung führt der Seitenflur zu den Dachtreppen. Am Mast schaltet Martin Laras echtes Interview auf die Lautsprecher.

## Aufnahmen aus dem Spiel

| Gleiche Eingabe am Lift | Referenz c0d761e | Gameplay-Update |
| --- | --- | --- |
| Normalzeit | [Normaler Sprung](previews/gameplay-vorher-normal.webm) | [Durchs Westfenster](previews/gameplay-nachher-normal.webm) |
| Fokus | [Sprung in Zeitlupe](previews/gameplay-vorher-fokus.webm) | [Glasbruch und Landung](previews/gameplay-nachher-fokus.webm) |

[Desktop 1366 × 768](previews/gameplay-desktop.jpg) · [Touch quer 844 × 390](previews/gameplay-quer.jpg) · [Touch hoch 390 × 844](previews/gameplay-hoch.jpg)

`tests/film.py` stellt in Chrome die Situation vor der Türöffnung her und spielt die Bewegung mit festen Eingaben ab. Die vier stummen WebM-Dateien haben 844 × 390 Pixel und zwölf Bilder pro Sekunde. Sie zeigen 43 beziehungsweise 63 Bilder. In der Referenz endet der Sprung bei x = 25,73 m. Im Update steht Martin nach der Landung bei x = 21,78 m auf Etage 20. Das Feld `sprung-20` ist zerstört. Es bleiben 200 Punkte ohne und 100 mit Fokus. Der separate Routentest fährt mit einem echten Kontrollpunkt vom Archiv bis zum Abschluss. Für Bildzeitmessungen blieb der Rekorder aus.

## Steuerung

| Aktion | Tastatur und Maus | Standard-Gamepad | Touch |
| --- | --- | --- | --- |
| Rutschen | Im vollen Sprint mit Umschalt kurz C oder Strg | Im Sprint L3 + B | Über den Laufring hinausziehen, mit dem anderen Daumen ↓ |
| Seitlich hechten | Umschalt + A oder D + Leertaste | Linken Stick deutlich seitwärts, L3 + LB | Weit zur Seite ziehen, mit dem anderen Daumen ↑ |
| Springen oder übersteigen | Leertaste | LB | ↑ |
| Wieder aufstehen | C oder Strg bei freier Decke | B | ↓ |
| Lehnen | Q oder E | LT + Steuerkreuz links oder rechts | ‹ oder › |
| Fokus | Z | Steuerkreuz rechts ohne LT | Fokustaste oder Energiesegmente |
| Hinweis | H | LT + Steuerkreuz oben | Auftrag antippen |
| Benutzen | F | A | Aktionstaste |

Unter **Optionen** lässt sich der Hechtsprung auf A/D + J legen oder abschalten. Für freien Blick und Visier gibt es getrennte Empfindlichkeiten. Das vertikale Sichtfeld reicht von 54 bis 88 Grad, Standard 67. Bei einem Seitenverhältnis unter 0,86 kommen 17 Grad hinzu. Der Waffenzoom wirkt auf dieselbe Projektion. Auf unterstützten Geräten fragt erst die Aktivierung des Gyroskops im sicheren Browserkontext nach Sensorzugriff. Die Daumensteuerung bleibt ohne Freigabe vollständig verfügbar. Getrennte Layouts für beide Ausrichtungen, Spiegelung und 85 bis 125 Prozent Tastengrösse bleiben erhalten. [Alle Belegungen und Waffen](README.md)

## Bewegung, Waffen und Fokus

**Sprint und Feuer.** Die Messung beginnt im Hochhaus auf Normal bei stehendem Spieler mit Lettern 36. Sie umfasst 100 Schritte zu 1/120 Sekunde. In der Referenz verschwand beim gemeinsamen Drücken die Sprintpose, das Tempo blieb hoch. Jetzt verwenden Bewegung und Waffe dieselbe Entscheidung.

| Eingabe | Weg vorher → jetzt in m | Endtempo vorher → jetzt in m/s | Schüsse vorher → jetzt |
| --- | ---: | ---: | ---: |
| Laufen | 2,875 → 2,875 | 3,45 → 3,45 | 0 → 0 |
| Laufen und Feuer | 2,875 → 2,875 | 3,45 → 3,45 | 11 → 11 |
| Sprint | 4,850 → 4,850 | 5,82 → 5,82 | 0 → 0 |
| Sprint und Feuer ab dem ersten Schritt | 4,850 → 2,875 | 5,82 → 3,45 | 11 → 11 |

**Aus vollem Sprint.** Die erste zulässige Schussabgabe hängt von der Waffe und der Rundung auf den nächsten Weltschritt ab. Gemessen vom Druck bis zur Freigabe bei normaler Zeit. Die Werte enthalten keine Bildschirm- oder Gerätelatenz.

| Waffe | Grundwert in ms | Gemessen in ms |
| --- | ---: | ---: |
| Korrex 9 | 100 | 100 |
| Lettern 36 | 120 | 125 |
| Walze 12 | 180 | 183,3 |
| Gewehr | 200 | 200 |
| Dauerauftrag | 217 | 225 |

Der Sportgriff zieht 6 ms ab, das Gewicht addiert 7 ms. Ziehen, Mechanik und Anschlag geben die Waffe zum spätesten dieser Zeitpunkte frei. Ein kurzer Druck löst einmal aus. Gedrückt halten führt nach dem Anschlag zur normalen Kadenz. Wechsel, Nachladen und Eingabeverlust verwerfen vorgemerkte Schüsse. Rückstoss, Handposition und Auflage folgen dem Waffenzustand. [Handgriffe, Umbauten und Varianten](WAFFEN.md)

- **Rutschen** erfordert Bodenkontakt und mindestens 4,6 m/s im Sprint. Über 0,60 Weltsekunden sinkt das Tempo von höchstens 5,82 auf 1,54 m/s. Der Spieler kann leicht lenken.
- **Hechtsprung** erfordert mindestens 0,72 Seiteneingabe und höchstens 0,48 in Laufrichtung. Vier Meter in 0,68 Weltsekunden mit 0,66 m Scheitelhöhe über dem Ausgangspunkt. Der Körper hat 0,32 m Radius. Vor dem Start werden 50 Punkte geprüft, unterwegs nochmals die tatsächlichen Kontakte pro Schritt. Nur gekennzeichnete Glasfelder brechen beim Kontakt. Eine Wache, die nachträglich in die Bahn läuft, kann den Sprung vor der Scheibe stoppen. Ziele bleiben im Flug anvisierbar und Martin bleibt verwundbar.
- **Landung** führt bei beiden Manövern in die Hocke mit 0,34 Weltsekunden Erholung. Eine niedrige Decke verhindert das Aufstehen. Das normale Übersteigen prüft auch Zwischenpositionen. Türen, Landung, Glaskontakt und Zusammenstoss mit einer ungeschützten Wache machen unterschiedlich viel Lärm.
- **Fokus** beginnt und endet manuell. Start und Obergrenze 200, Kosten 100 für bis zu drei aktive Echtzeitsekunden. Die Welt und gegnerische Kugeln laufen mit Faktor 0,40, Martin mit 0,85 und seine Geschosse mit 1,00. Ein eigener Abschuss bringt 25, ein direkter tödlicher Kopfabschluss mit Kugel oder Pfeil insgesamt 50. Keine Verlängerung, passive Erholung oder Punkte für K. o., Aufgabe oder Schildbruch. Ein blockierter Sprung verbraucht bei gleichzeitiger Betätigung keine Ladung. Der Sprung selbst ist kostenlos. Nach Wiederaufnahme gilt Normalzeit mit dem gespeicherten Vorrat einschliesslich null. [Regeln und Grenzfälle](FOKUS.md)
- **Flug und Treffer** nutzen bei Falke, Locher und Nietwerk die durchflogene Strecke mit 52, 69 und 45 m/s. Nach dünnem Glas bleiben 84 Prozent Schaden. Der erste getroffene Gegner beendet den Flug. Im Normalspiel entscheiden gewöhnliche Kugeln und Schrot sofort. Im Fokus entscheidet der erste Kontakt auf dem Flugweg. Ein rechtzeitiger Schritt nach dem Mündungsfeuer rettet Martin. [Vergleich beider Verläufe](previews/arsenal/index.html)

## Räume, Werksschutz und Folgen

Am Empfang kann der Funker die beobachtete Route melden. Eine unterbrochene Meldung liefert der Reserve keinen genauen Standort. Ein Schütze hält die letzte bekannte Kante, der Partner kündigt die Umgehung an. Hinter Deckung kann Martin die Richtung wechseln. Rauch, Lichtausfall und geschlossene Türen beeinflussen die Suche. Pro Nahbereich von 16 m und weniger als 2,4 m Höhenunterschied beginnt jeweils eine koordinierte Flanke. Engstellen sind für 0,17 s reserviert. Auf Normal liegen mindestens 185 ms zwischen angesetzten ersten Schüssen zweier Wachen. Geschützte Streifer unter neun Schadenspunkten brechen einen laufenden Angriff nicht pauschal ab.

Sturmtrupp, Türbrecher, schwere Wache, Grenadier, Leitung, Spurensucher und Elite haben ortsabhängige Aufgaben. Ein Grenadier prüft nach 3,6 s Verharren die freie Flugbahn, vier Meter Ausweg und Abstand zu Verbündeten. Er kündigt den Wurf 1,08 s vorher an. Die Pause nach dem Wurf dauert 17 s. Die Liftkabine bleibt ausgespart. Nach dem Laden sind neue Würfe 3,5 Weltsekunden gesperrt. Verwundete können Rauch für den Rückzug nutzen. Die [Rollen und Gegenmittel](WERKSSCHUTZ.md) beschreiben auch Aufgabe, Rettung und Entwaffnung.

Der Glasbruch öffnet die Sicht-, Schuss- und Laufwege im selben Schritt. Tragende Streben bleiben stehen. Kippende Möbel verändern Deckung und Auflage fallender Waffen. Löschpulver, Sprinkler, Lampen und Maschinen verändern Sicht oder Geräusch. Bis zu sechs Stürze gleichzeitig haben getrennte Boden- und Wandkontakte für Schuhe, Hüfte und Schultern mit begrenzter Beugung. Weitere Stürze und der Korrektor verwenden die vereinfachte Bewegung. Der Aufnahmeort einer Waffe folgt der sichtbaren Waffe. Körper sperren kein Ziel. Treffer, Beute und Punkte werden unabhängig von der grafischen Darstellung entschieden.

| Ort | Entscheidung und Folge |
| --- | --- |
| Hochhaus | Loge, Technik oder Teppich, beide Treppen zum Archiv. Die beschädigte Treppe endet auf 19. Auf 20 kann Martin am Schild vorbei, hinter die Kopierer oder durch das Westfenster. Notlicht, alarmabhängige Reserve, zwei Dachtreppen und Stellungswechsel am Mast. |
| Tramdepot | Von Grube oder Steg zur Neun. Früh bremsen oder zum Stellwerk. Später führen die verbundenen Wagen zum Fahrhebel. Nach verpasstem Einstieg bleibt der Halt am Hardturm erreichbar. Beide Endorte haben ein Schlussbild. |
| Güterhafen | Vom Geräteschuppen oder den Rampen geht es zum Ausleger. Die Paletten fallen auf Tastendruck senkrecht auf den Kai. Die Abkürzung über die Maschine und die Gangway führen zu Dianas Boot. |
| Posttunnel | Die angekündigte Postbahn kreuzt R 17. In die Nische, über die Galerie oder die Kapsel am Endhalt abfangen. |
| Banktresor | Das Seitentor früh passieren oder nach dem Torwechsel ausweichen. Lichtschranken sichern den Durchgang, Kunden suchen Deckung. Das Doppelbuch gehört unter die Kamera. |
| Zürich HB und Seehotel | Einfahrende Züge und Reisende verändern den Weg zum Gepäck. Im Hotel führen Kabel aus 107, Balkon und brechbare Fassade weiter. Laras Zugang spart den lauten Umweg. |
| Rechenzentrum | Die beiden Kühlringe unterscheiden sich durch austretendes Kühlmittel, Licht und Deckung. Nach dem Bandauswurf ändert sich der Weg zur Rampe. Die Entscheidung über das Band bleibt offen. |
| Güterzug 40 und Industriehafen | Vor der Trennung über Innenraum oder Dach umsteigen. Im Gewitter den Zugang zur Möwe abpassen. Notgriff und Rücklauf retten das Original. |
| Villa | Während des Drucks kommen die Kommandos von den Zugängen. Leises Vorgehen kann den Kontakt vermeiden. Band, beide Eingänge und Dianas Entscheidung wirken bis zum Schluss. |
| Druckhaus | Hof, Rotation, Redaktion und Versand reagieren auf Maschinen, Deckungswechsel und Lärm. Der Korrektor gerät in den Arbeitsbereich der Presse. Leuchttisch, Turm, Ted, Fahrerliste, Bildzeile, Tour 17 und die vier Ausgaben bleiben erreichbar. |

[Schauplätze und Kontrollpunkte](KULISSEN.md) · [Zweite Schicht mit allen zwölf Wegen](ZWEITE-SCHICHT.md) · [Stimmen, Musik und Raumklang](TON.md)

## Vorher und nachher im Hochhaus

Vergleich mit `c0d761e84e012e0ebea56178a9645d887dc21f84`, Normal ohne Fokus. Beide Versionen liefen mit derselben aktualisierten Teststeuerung. Die technische Spur behält die freie Zielsuche. Auf dem zweiten Weg wartet sie bei der Liftprobe auf echtes Gegenfeuer. Frühere Zählungen, die schon bei einer Rahmenwarnung weiterliefen, ergeben dort eine kürzere Zeit.

Die zweite Steuerung `--sicht` prüft die horizontale und vertikale Kameraprojektion bei 16:9 einschliesslich Visier, Rückstoss, Verdeckung und Rauch. Sie wechselt zwischen Kopf- und Körperzielen, reagiert nach 295 ms und dreht pro 1/120 s höchstens 0,035 rad waagrecht und 0,026 rad senkrecht. Das gilt auch beim Blick zum Liftknopf. Geräusche liefern einen 45-Grad-Sektor für die Suche. Der letzte Standort hinter einer Wand wird nicht nachgeführt. Der zweite Weg ändert die Strecke und hält das Visier oben. Er eignet sich deshalb nur für den Vergleich mit demselben Weg. Die Gegnerwahrnehmung verwendet diese Teststeuerung nie.

| Profil und Weg | Zeit in s | Abschüsse | Warnungen | Gegenschüsse | Treffer | Rüstung verloren | LP verloren |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Technisch direkt | 69,45 → 69,70 | 16 → 16 | 2 → 2 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Technisch im Visier | 96,14 → 96,14 | 20 → 18 | 2 → 2 | 8 → 8 | 4 → 8 | 28 → 40 | 0 → 16 |
| Sichtfeld direkt | 70,38 → 70,05 | 15 → 14 | 2 → 2 | 14 → 12 | 3 → 3 | 14 → 15 | 0 → 0 |
| Sichtfeld im Visier | 94,41 → 94,41 | 20 → 19 | 2 → 2 | 22 → 24 | 13 → 15 | 55 → 55 | 17 → 34 |

Die präzise direkte Spur schaltet weiter alle 16 Wachen vor dem ersten regulären Gegenschuss aus. Im Sichtprofil verliert Martin auf dem zweiten Weg jetzt 34 LP. Die im Auftrag genannten 13 und 55 Gegenschüsse stammen von einem anderen Eingabeprofil. Sie dienten der Diagnose. Der Vergleich enthält keine globale Erhöhung von Schaden oder Lebenspunkten der Gegner.

**Liftprobe.** 3,6 s Fahrt mit Waffenwechsel und Nachladen. Sicherung 0,32 s vor der Öffnung, begehbarer Durchgang nach weiteren 0,55 s. Die beiden Schüsse treffen den Rahmen. Mindestens 0,9 Weltsekunden Schutz ab Durchgang. Bei der Standprobe traf das erste Geschoss nach 1,317 s. Beide Kopierer waren mit leerem Magazin ohne Schaden erreichbar, mit und ohne Fokus. Der Weg durch die Mitte blieb frei spielbar. Die stille Fahrt endete nach 2:37,2 mit 60 LP, ohne Abschuss, Griff, Entdeckung, Alarm oder Neustart.

| Zusätzliche Fahrten auf Normal | Direkt in s | Zweiter Weg in s | Ergebnis |
| --- | ---: | ---: | --- |
| Fokus | 74,27 | 99,60 | Je drei Aktivierungen, 200 Punkte übrig |
| Fokus und Ohne Todesopfer | 72,47 | 97,80 | Je zwei Aktivierungen, null Punkte und null Tote |
| Glas nach Wiederaufnahme | 101,53 | 109,01 | Durchtritt, Landung, Rückweg und Abschluss |
| Glas nach Wiederaufnahme mit Fokus | 106,00 | 113,48 | Je drei Aktivierungen, 200 Punkte übrig |

### Wo schnelle Wege Zeit sparen

| Technische Route | Direkt vorher → jetzt in s | Zweiter Weg vorher → jetzt in s | Beobachtung |
| --- | ---: | ---: | --- |
| Hochhaus | 69,45 → 69,70 | 96,14 → 96,14 | Die Direktion lässt sich weiter über den Flur verlassen. |
| Tramdepot | 26,83 → 26,49 | 38,11 → 38,11 | Früh bremsen beendet den Einsatz bereits in der Halle. |
| Rechenzentrum | 20,17 → 34,20 | 53,41 → 73,98 | Kühlring und veränderter Rückweg greifen auch bei schnellem Bandauswurf. |

Die späte Tramfahrt dauerte 52,50 s, die verpasste 78,68 s. Die Bank liess den Durchbruch am Seitentor noch 7,05 s nach dem Auslöser zu. Beim Warten im Kundensaal sucht die Testfigur jetzt langsam aus der Deckung, anstatt trotz Beschuss geradeaus zu schauen. Der Lauf mit Sichtprüfung endete mit 89 LP. Im Hafen verwendet das Sichtprofil für die Suche die MP. Die zusätzliche Fahrt durchs Hotelglas dauerte 83,95 s, der Sprint unter dem offenen Schott im Rechenzentrum 32,11 s. Beim frühen Abfangen können Abschnitte entfallen. Ein übersprungener Kontrollpunkt verlangt keinen Rückmarsch.

Die [CSV-Datei](tests/Abschnitte.csv) enthält 215 erreichte Abschnitte aus 58 automatisierten Fahrten, darunter beide Vergleichsstände im Hochhaus. Jede Zeile nennt Weg, Ankunft, Gefechtszeit, Stillstand, Warnungen, Gegenfeuer, Treffer, Verluste, Alarme, Fokusstarts und Neustarts. Die Gesamtdauer wiederholt sich pro Abschnitt. Die technische Auswertung zählt nach einem Schussereignis einschliesslich Rahmenwarnung 1,25 s und erfasst waagrechten Stillstand separat. Beides kann sich überschneiden. Beispiel aus der direkten technischen Spur im Update, in Sekunden.

| Abschnitt | Ankunft | Gefecht | Stillstand |
| --- | ---: | ---: | ---: |
| 1 | 0,000 | 7,342 | 0,000 |
| 2 | 17,617 | 1,350 | 0,325 |
| 3 | 31,417 | 7,250 | 1,750 |
| 4 | 49,450 | 3,800 | 0,017 |

**Erstspielzeit bleibt offen.** Die Fahrten kennen die Wege. Vier bis sechs Minuten für einen ersten Erfolg auf Normal sind weiterhin ein Gestaltungsziel. Es gibt keine Mindestdauer. Für die [Erstspielprobe](SPIELTEST.md) erfasst `?spieltest=1` Kampf, Orientierung und freiwilliges Erkunden getrennt. O und K oder die Auswahl in der Pause markieren die beiden Absichten. Gefechte haben Vorrang. Eine Warnung allein beginnt im Erstspielbericht kein Gefecht. Ohne Markierung ist die Zeit für Orientierung oder Erkundung unbekannt, auch wenn im Bericht null steht. Der Bericht verbleibt im Tab und kann lokal gespeichert werden.

## Bildzeiten auf der Radeon 740M

Windows, Ryzen 7 7445HS, AMD Radeon 740M über ANGLE und Direct3D 11, Chrome 159.0.8154.108 ohne sichtbares Fenster. Nacheinander dieselben vier vorbereiteten Szenen je Profil. Nach fünf Anlaufbildern wurden jeweils 60 aufeinanderfolgende Bildabstände gemessen. Der Prüfstand zeichnet pro Bild acht feste Simulationsschritte, beim MP-Dauerfeuer zwölf. Die Messung umfasst Simulation, Zeichnen und das Warten auf den nächsten Browserframe. Sie ist ein kurzer Lastvergleich.

| Profil und Szene | Vorher Median / P95 / Max. in ms | Jetzt Median / P95 / Max. in ms |
| --- | ---: | ---: |
| Voll · Lift | 17,2 / 30,1 / 67,9 | 16,7 / 26,3 / 51,0 |
| Voll · Glasbruch | 16,7 / 16,9 / 17,2 | 16,7 / 17,0 / 21,9 |
| Voll · Dachkampf | 17,65 / 21,2 / 42,9 | 16,7 / 22,2 / 40,1 |
| Voll · Dauerfeuer | 16,7 / 21,0 / 26,9 | 16,7 / 17,5 / 29,4 |
| Sparsam · Lift | 16,7 / 27,6 / 52,1 | 16,7 / 21,2 / 44,4 |
| Sparsam · Glasbruch | 16,7 / 17,0 / 24,6 | 16,7 / 17,1 / 18,1 |
| Sparsam · Dachkampf | 19,45 / 28,2 / 87,0 | 16,7 / 17,4 / 40,5 |
| Sparsam · Dauerfeuer | 16,7 / 21,2 / 41,9 | 16,7 / 17,2 / 26,7 |

Voll zeichnet 1366 × 768 mit Faktor 1,0. Sparsam nutzt ein emuliertes Touchfenster von 844 × 390 und zeichnet mit Faktor 0,65 auf 548 × 253 Pixeln. Beide liefen auf derselben realen PC-GPU. Über 50 ms lagen vorher drei und jetzt ein Bild von jeweils 480. Der längste verbleibende Hänger trat am Lift auf. Beim Glasbruch und auf dem Dach stieg das 95. Perzentil im vollen Profil leicht. Der Median von 16,7 ms belegt keine durchgängig stabilen 60 Bilder/s. Auch im sparsamen Profil überschritten einzelne Bilder das 33,3-ms-Budget.

Die Effektgruppen verwenden wiederverwendbare Plätze für 240 Partikel, 96 Farbtropfen, 58 Hülsen, 14 Magazine, 54 Spuren und 104 Splitter. Im sparsamen Profil entfallen unter anderem Staub im Lichtkegel und entfernte Kontaktschatten. Regen sinkt von 1080 auf 312 Tropfen. Bei drei Neustarts der Rotation blieben die Zähler je Profil gleich, am Desktop 560 Geometrien, 13 Texturen und fünf Tonschleifen, bei Touch-Emulation 571, 13 und fünf. Der separate Belastungstest ergab 17 / 49 ms und 16,7 / 39 ms für Median / P95. Längere Sitzungen und thermische Drosselung auf Telefonen bleiben offen.

## Geänderte Dateien und Suchstellen

Alle Pfade beziehen sich auf `fehldruck/`. Der Spielstand bleibt bei Version 2. Die Steuerung speist dieselbe 120-Hz-Simulation wie bisher.

| Bereich | Dateien und Suchstellen |
| --- | --- |
| Bewegung und Waffen | `mission.js` mit `locomotion` und `tick`, `lauf.js` mit `sprungEingabe`, `sonderbewegung`, `vaultFree` und `vaultPoint`, `space.js` mit `stand`, `weapons.js` mit `anschlag`, `weaponKick` und `updateWeapons`, `arms.js` mit `createArms` |
| Eingaben und Kamera | `controls.js` mit `input`, `leitstand.js` mit `merge`, `blick.js` mit `blickfeld` und `projektion`, `main.js` mit `animate`, dazu `index.html`, `hud.js`, `style.css`, `sicherung.js` und `wegweiser.js` |
| Trupps und Treffer | `combat.js` mit `sense`, `fireBack`, `injure`, `shot` und `flyBolt`, `dienst-trupp.js` mit `observe`, `suppress`, `manoeuvre` und `retreatSmoke`, dazu `dienst.js`, `dienst-wege.js`, `dienst-taktik.js` und `dienst-einsatz.js` |
| Sturz, Beute und Räume | `dienst-sturz.js` mit `bodyStep` und `weaponStep`, `actors.js` mit `pose`, `beute.js` mit `gather`, `environment.js` mit `impact`, `einrichtung.js` mit `klappKoerper` und `world-einrichtung.js` mit `einrichtungBild` |
| Sondereinsätze | `extras.js` mit `tower`, `assignments.js` mit `perform`, `reached` und `extraEvents`, `einsatz-ereignis.js` mit `bankTor`, `pendel` und `postBahnX`, `fahrbetrieb.js` mit `fahrbetrieb`, dazu `layout.js`, `world-extras.js`, `world-transport.js`, `world-below.js` und `world-night.js` |
| Kampagnen | `druck-ereignisse.js` mit `pressHub` und `druckEreignisse`, `revier.js`, `world-revier.js`, `schicht-lage.js` mit `kuehlung`, `glasfront`, `trennung` und `boee`, `schicht-weg.js` mit `schichtEvents`, `schicht-orte.js` mit `schichtPose`, `welt-schicht.js` mit `shiftSet`, `world-maps.js` und `publikum.js` mit `gast` |
| Fokus und Darstellung | `fokus.js` mit `worldInput` und `creditKill`, `fx.js` mit `createFX`, `strip.js`, `world.js`, `world-props.js` und `world-ink.js` mit `pressKit` |
| Ton und Gespräche | `audio.js` mit `focusMusic` und `focusRoom`, `dialogue.js`, `funk-texte.js`, `audio/einsatzklang.js`, `audio/stimmen.js` und `audio/satz.wav`. Im Fokus gleiten die Musik auf 68 und der Raumton auf 75 Prozent. Sprache und Schritte bleiben getrennt. |
| Wiederaufnahme und Prüfung | `save.js` mit `restore`, `spieltest.js` mit `sessionReport`, `tests/blickfahrt.mjs` mit `blickfahrt`, `tests/sondereinsaetze.mjs` mit `glassExit`, `tests/zweite-schicht.mjs` mit `fight` |

## Durchgeführte Prüfungen

Alle Befehle starten im Spielordner. Die Vergleichsläufe für den Referenzstand nutzten einen separaten Quellbaum und dieselbe Messlogik. Die Browserprüfungen benötigen lokal Chrome und Playwright. Das statische Spiel braucht diese Testwerkzeuge nicht.

**Simulation.** 34 einzelne Node-Prüfprogramme bestanden im abschliessenden Lauf. Dazu kommen die Routen und die [Stufenmatrix mit 84 von 84 Fahrten](tests/STUFEN.md). Die Stufenmatrix verbindet drei Stufen mit präzisen und gestörten Eingaben. Das eingeschränkte Sichtprofil ist ein eigener Durchgang. Es erreichte alle zehn Wege der Sondereinsätze und alle zwölf der Zweiten Schicht. Diese zwölf Wege gelangen auch ohne Todesopfer.

```sh
node tests/gameplay.mjs
node tests/weapons.mjs
node tests/fokus.mjs
node tests/dienst-wege.mjs
node tests/dienst-trupp.mjs
node tests/einrichtung.mjs
node tests/fahrbetrieb.mjs
node tests/schicht-ereignisse.mjs
node tests/sondereinsaetze.mjs tower
node tests/sondereinsaetze.mjs tower --sicht
node tests/sondereinsaetze.mjs tower --fokus
node tests/sondereinsaetze.mjs tower --fokus --friedlich
node tests/sondereinsaetze.mjs tower --glas
node tests/sondereinsaetze.mjs tower --glas --fokus
node tests/sondereinsaetze.mjs depot --spaet
node tests/sondereinsaetze.mjs depot --verpasst
node tests/sondereinsaetze.mjs vault --durchbruch
node tests/sondereinsaetze.mjs
node tests/sondereinsaetze.mjs --sicht
node tests/schatten.mjs
node tests/zweite-schicht.mjs
node tests/zweite-schicht.mjs --sicht
node tests/zweite-schicht.mjs --friedlich
node tests/stufen.mjs
```

- Bei 30, 60 und 120 simulierten Bildern pro Sekunde wurden Eingaben auf feste Schritte verteilt. Die Prüfungen decken Sprintfeuer, kurzen Druck, Landung, Rutschen, Hechtsprung, Fokus, Waffenwechsel, Laden und Unterbrechungen ab. Für den Tisch sind vier Startabstände geprüft. Ein nachträglich besetzter Sprungweg stoppt vor dem Glas. Die Fensterprüfung im Lieferweg überprüft die bisherigen 16 Felder, zwei neue und die neun festen Streben.
- Der Fokustest deckt 0, 99, 100, 175 und 200 Punkte ab. Zwei direkte tödliche Kopftreffer nach Beginn bei 100 ergaben nach Ablauf exakt 100. Schrot, mehrere Opfer, Aufgabe und unklare Herkunft wurden separat geprüft. Die Flugtests prüfen unter anderem dünnes Material und ein bewegtes Ziel, das in die Bahn läuft oder ihr ausweicht.
- Für die lokale Abschnittsausgabe setzt man in PowerShell vor einem Routenlauf `$env:BERICHT='1'`. Das Sichtprofil gibt die Daten auch ohne diese Variable aus. `SEITE` nimmt ein numerisches Seitenverhältnis an, standardmässig 16/9.

**Speicher und Browser.** 548 historische Stände liessen sich laden und fortsetzen. 234 stammen aus dem Druckhaus, 245 aus den Sondereinsätzen und 69 aus der Zweiten Schicht. Darunter sind alle 35 erzeugten Einsatzstände aus der Referenz. Wegen des frühen Tramendes umfassen sie 19 von 20 Abschnitten. Die vier Ausgaben und Teds Ersatzweg bestanden den Browserlauf. Bei der Zweiten Schicht gelangen sechs Wiederaufnahmen, Abspann und genau eine Wertung pro Durchlauf.

```sh
python -B tests/altstaende.py
python -B tests/fokus.py
python -B tests/einsaetze.py
python -B tests/einsaetze.py --only touch tower depot port tunnel vault --glas --spaet
python -B tests/zweite-schicht.py
python -B tests/ausgaben.py
python -B tests/audio.browser.py
python -B tests/steuerung.py
python -B tests/zeitlupe.py --gpu
python -B tests/zweite-schicht.py --gpu
python -B tests/bildtakt.py --gpu --bilder 60
python -B tests/stress.py --gpu
```

| Prüfumgebung | Ergebnis und Grenze |
| --- | --- |
| Chrome mit Software-WebGL über SwiftShader | Fokusmatrix mit 108 Kombinationen aus Bildtakt, Fokus, Grafik, Effekten und Comicgewalt. Pause, Fensterwechsel, Mehrfingerbedienung, Einsätze, Wiederaufnahme und Schlussbilder in den drei oben verlinkten Ansichten. |
| Chrome mit Radeon 740M | Bildzeiten, Neustarts, zweite Kampagne, Handgriffe der damals 20 Waffeneinträge und Abbrüche an den Lademarken. Die [aktuelle Abnahme](WAFFEN.md) umfasst 31 Grundmodelle und die Doppel-Korrex. Die Zeitlupenprobe umfasst auch die Übergabe von Magazin und Wurfgegenständen. |
| Emulierte Eingabe | Zwei unabhängige Touchkontakte für Rutschen und Sprung, Mehrfingereingabe, J, simuliertes Standard-Gamepad mit Trennen, simulierte Ablehnung und Freigabe des Gyroskops samt Wirkung im Visier. |
| Browserton | 668 Audiopuffer, darunter 236 gesprochene Zeilen. Stereo und Telefon-Mono bestanden. Bei paralleler Rechnerlast verfehlte eine frühe Messung die Reflexionszeit. Die unveränderte Einzelprüfung bestand anschliessend in beiden Mischungen. Verständlichkeit auf Telefonlautsprechern bleibt zu prüfen. |

**Offene Abnahme.** Es gab keine Testgruppe für Erstspiele, kein physisches Telefon und kein physisches Gamepad. Sensorrauschen, reale Fingerreichweite, länger anhaltende Bildrate, thermische Last und Sprachverständlichkeit im Gefecht müssen noch am Gerät beurteilt werden. Die [Anleitung für den Erstspieltest](SPIELTEST.md) beschreibt die getrennte Erhebung. Es wurde keine Mindestzeit eingebaut und keine Telemetrie versandt.
