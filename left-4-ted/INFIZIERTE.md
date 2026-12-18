# LEFT 4 TED · Infizierte erkennen und hören

**Erweiterung vom 18. Dezember 2026** · Im [Feldhandbuch](index.html) gibt es neun Einträge. Der Schildträger ist ein gewöhnlicher Infizierter mit Ausrüstung. Rammbock und Ätzer besetzen Spezialplätze. [Gegenwehr und Zeiten](README.md#infizierte-erkennen) · [Technische Prüfungen und offene Hörproben](TESTS.md#balance-und-neue-infizierte).

## Ursprüngliche sechs Einträge

**Runde 4A · 17. Dezember 2026 · Im Spiel integriert und technisch geprüft**

[Messwerte und Hörproben](TESTS.md#runde-4a) · Öffne im Haupt- oder Pausenmenü **Infizierte** für drehbare Modelle und Hörbeispiele. Die drei Vergleiche mit Menschen bleiben offen. Die folgenden Beobachtungen und Zielwerte beschreiben den Ausgangspunkt dieser Runde.

Arbeitsplan für die Agenten (lokales Arbeitsdokument) · [Spiel](index.html) · [Bisherige Prüfungen](TESTS.md#runde-3) · [Abnahme](#abnahme)

Im dunklen Treppenhaus schleift rechts ein Fuss. Weiter oben zieht jemand pfeifend Luft ein. Die Gruppe soll einen gewöhnlichen Infizierten neben sich und den Fänger über sich auseinanderhalten können, bevor ein Bot den Gegner benennt. Im Sonnenhof soll ein Blick auf die Haltung genügen, um einen drohenden Sprung von einem gewöhnlichen Sprint zu unterscheiden.

**Priorität haben die Gegnergeräusche, der Angriff der Trauernden und die Animationen des Aufgeblähten.** Die erste gemeinsame Spielprobe enthält diese beiden Gegner, den Springer, den Fänger und eine Gruppe gewöhnlicher Infizierter. Danach alle sechs Typen in den drei Kampagnen prüfen.

## Wo es vor Runde 4A zu Verwechslungen kam

- Die Vergleichsbilder aus Runde 3 zeigen beim Angriff mehrere aufrechte Figuren mit angehobenen Armen. Die Bauchform des Aufgeblähten hebt sich ab. Springer und Fänger verlieren im Gedränge einen Teil ihrer Merkmale. In [models-actors.js](models-actors.js) teilen sich viele Angriffe dieselbe Armbewegung. Die sitzende Trauernde wechselt bei voller Wut in die stehende Haltung.
- In [sim.js](sim.js) verwenden Entdeckung, gelegentlicher Ruf und Ausholen dasselbe Ereignis `warn`. [audio.js](audio.js) wählt den Laut anhand des Gegnertyps. Damit kann ein entfernter Ruf wie der unmittelbar bevorstehende Angriff klingen. Im Nahkampf holen gewöhnliche Infizierte ohne eigenen Warnlaut aus. Ihr bisheriger Stimmklang besteht im Wesentlichen aus einem gemeinsamen kurzen Knurren.
- Beim Aufgeblähten melden sowohl Sprühen als auch Tod `burst`. Im Mischer klingt das wie das Zischen von Feuer und Löschschaum. Der Partikeleffekt in [models.js](models.js) für Explosionen reagiert auf `explosion`. Für das Sprühen fehlt dort ein eigener Verlauf.
- Die 15 Hörproben aus Runde 3 prüfen, ob Menschen die **Teamstimme** und das gesprochene Warnwort erkennen. Für die **Gegnerstimme** brauchen wir zusätzlich Proben ohne Funk, Namenseinblendung oder verräterisches Musikmotiv.

## Was man sehen, hören und tun soll

| Gegner | Silhouette und Bewegung | Geräusch vor Sichtkontakt | Unmittelbare Gefahr und Reaktion |
| --- | --- | --- | --- |
| Gewöhnliche Infizierte | Verschiedene Schultern, Kopfhaltungen und Schrittfolgen. Ein Einzelner stockt und lauscht, mehrere laufen versetzt an. | Abgerissener Atem, trockenes Schlucken, Schleifen eines Fusses. Bei mehreren überlagern sich kurze, verschieden hohe Stimmen aus den echten Zugängen. | Kurzes Ausatmen mit dem Ausholen und eigener Fehlschlag. Zur nahen Flanke drehen und stossen. |
| Springer | Sehr niedrige Hüfte, vorgelagerter Kopf, an den Boden gezogene Arme. Vor dem Sprung faltet sich der Körper sichtbar zusammen. | Kratzen in zwei kurzen Schüben, dazwischen gespannte Atempausen. | Der bekannte Doppelschrei gehört zum Absprung. Luftzug und Aufprall folgen der Flugbahn. Seitlich ausweichen oder den Griff lösen. |
| Fänger | Schmal, lang, eine Schulter hochgezogen. Ein Greifarm bleibt seitlich vom Körper getrennt. Beim Ziehen stemmt er sich zurück. | Trockenes Rasseln mit langem Einatmen. | Der steigende Pfiff kündigt den Griff an. Die gespannte Verbindung knarzt und reisst hörbar. Deckung suchen oder die Verbindung treffen. |
| Aufgeblähter | Breiter Bauch bleibt das Hauptmerkmal. Bauch, Kiefer und Schultern bewegen sich zeitlich versetzt. | Tiefe, unregelmässige Schlucklaute und feuchtes Atmen zwischen schweren Schritten. | Würgen, Sprühstoss und erschöpftes Nachatmen sind getrennt. Beim Tod kurzer Druckknall mit Spritzern ringsum. Abstand gewinnen. |
| Koloss | Hoher Rücken, sehr schwere Unterarme, breiter Stand. Das Gewicht wandert vor jedem Schlag von einem Bein aufs andere. | Weit auseinanderliegende Doppelschritte mit tiefer Bruststimme und hörbarem mittlerem Frequenzanteil für kleine Lautsprecher. | Beim Wurf schabt Geröll über den Boden. Beim Schlag folgt auf das Einatmen ein kurzer Brülllaut. Aus der Wurfbahn gehen. |
| Trauernde | Im Sitzen eng zusammengezogen, Hände vor dem Gesicht. Erst Kopf anheben, dann aufstützen, beim Ansturm lange tiefe Schritte und einseitig ausgeholter Arm. | Leises Schluchzen mit Atempausen. Bei wachsender Unruhe werden die Pausen kürzer. | Ein abgebrochener Atemzug, ein einzelner Schrei und schnelle Schritte markieren die Eskalation. Früh Licht abwenden, nach dem Ausbruch ausweichen und gemeinsam schiessen. |

Form, Rhythmus und Bewegung müssen auch bei wenig Licht tragen. Die Farbgebung unterstützt die Unterscheidung. Keine dauerhaften Namensschilder, leuchtenden Konturen durch Wände oder kopierten Spielgeräusche. Die vorhandenen Hilfsanzeigen für Teammitglieder bleiben erhalten.

## Bestandsmessung der Trauernden

Die Trauernde hat auf Normal in der Kampagne 520 Lebenspunkte, Grundtempo 6 und 43 Schaden pro Treffer. Ein Stoss unterbricht das Ausholen und betäubt sie für 0,13 Sekunden. Bots stossen bereits bei weniger als 1,6 m Abstand. Die Trauernde beginnt den üblichen Nahkampf erst unter 1,24 m. Dieser Unterschied ist für die erste Annäherung wichtig.

**Gestellte Szene im Sonnenhof.** Eine Trauernde, freie Sicht, Normal, Taschenlampe ab dem ersten Schritt, keine Bewegung oder Schüsse der Testperson. Je 20 feste Zufallswerte pro Entfernung, Variante und Schrittweite. Gezählt wird, ob die Trauernde innerhalb von zehn Sekunden mindestens einen Überlebenden trifft. Die Kontrollvariante setzt nur den automatischen Nahkampfstoss der Bots gegen die Trauernde im Arbeitsspeicher aus.

| Entfernung | Mit drei Bots bei 60 Hz | Kontrolle bei 60 Hz | Mit drei Bots bei 30 Hz | Kontrolle bei 30 Hz |
| --- | --- | --- | --- | --- |
| 3,5 m | 0 von 20 | 1 von 20 | 1 von 20 | 1 von 20 |
| 6 m | 0 von 20 | 12 von 20 | 3 von 20 | 8 von 20 |
| 10 m | 0 von 20 | 0 von 20 | 0 von 20 | 0 von 20 |

Bei sechs Metern und 60 Hz geriet die Trauernde mit Bots in 19 von 20 Fällen ins Taumeln. Im Median starb sie 1,73 Sekunden nach dem Ausbruch. Ohne Gegenwehr traf sie nach 1,10 Sekunden und brachte die Testperson nach 4,00 Sekunden zu Boden. Stösse erklären einen Teil der Schwäche. Besonders bei 3,5 m muss die Gruppe zusätzlich Zielwechsel, Weg und Feuer der Bots untersuchen. Die Stichprobe beschreibt diese Aufstellung. Die Erfolgschancen in echten Partien bleiben offen.

**Wiederholung.** Auf dem Prüfgerät liegen `Trauernde.cjs` und `Angriffe.json` im Ordner `Left-4-Ted-Pruefung-20261217/Spielpruefung/Vorbereitung-4A` neben der Website. Für neue Läufe eine Kopie des Skripts verwenden, weil es seine Ergebnisdatei neben sich schreibt. Die Kontrolle prüft eine bestimmte Codezeile des alten Stands. Für die Umsetzung übernimmt A3 den regulären Vergleich in die Tests.

- Kapitel 0, Spieler bei (0 | 0), weitere Figuren bei (−1,8 | 1,3), (1,8 | 1,3) und (0 | 3) in der X/Z-Ebene, Blick nach −Z. Die Trauernde beginnt bei (0 | −Distanz) mit Blick nach +Z und nimmt ihre Ruhehaltung ein. Vorhandene Trauernde des Kapitels verwenden, übrige Gegner, Gegenstände und Projektile aus der Prüfszene entfernen.
- Startwerte `1, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17, 20, 23, 26, 31, 35, 37, 41, 42, 43`. Zusätzlich zu den drei Bot-Plätzen eine Vergleichsgruppe mit vier unbewegten Figuren ohne Gegenwehr verwenden. Zeiten relativ zum ersten Erreichen von `rage >= 1` erfassen.

## Auftrag an drei Agenten und die Leitung

L sichert vor dem ersten Eingriff die aktuelle Arbeitskopie, Vergleichsbilder, Audioausgaben und Messwerte ausserhalb der Website. Es gelten die Schreibbereiche (lokales Arbeitsdokument) und gemeinsamen Verträge (lokales Arbeitsdokument). Erst die folgenden Daten gemeinsam festlegen. Danach arbeiten A3, B3 und C3 parallel. Die Häkchen bezeichnen die technische Umsetzung. Der Prüfbericht nennt die tatsächlich gewählten Werte.

### L4a · Gemeinsame Grundlage

- [x] A3 liefert für laufende Aktionen die Art des Angriffs sowie Beginn und Dauer in Spielsekunden an B3 und C3. Bisher liegt die Art des Ausholens nur in `mind(e).winding`. Eine lange Bewegung muss aus dem Koop-Zustand auch mitten im Ablauf rekonstruierbar sein. Bei Abbruch oder Tod die Aktion beenden.
- [x] `warn` behält Gegnerart, Position und ID. Ein Zusatzfeld unterscheidet Entdeckung, Angriffsvorbereitung und Ausbruch. `burst` unterscheidet Sprühstoss und Platzen und nennt den wirksamen Radius. Für alte Zustände gültige Vorgaben verwenden. Im Ereignispuffer mit 48 Einträgen bleiben kurze, einmalige Vorgänge. Atmung und Schritte laufen lokal aus dem aktuellen Zustand.
- [x] Der Ton darf die Bot-KI nicht ungewollt verbessern. `warnAt` beeinflusst bereits `closestThreat`. Lokale Atemgeräusche, Varianten und Hall ändern weder Bot-Wahrnehmung noch den Zufallsverlauf der Simulation. Für Szenen mit deaktiviertem Ton Angriffsposen und die vorhandenen priorisierten Untertitel prüfen.

### A3 · Trauernde und verlässliche Angriffssignale

**Dateien** · [sim.js](sim.js), [Simulationstests](../tests/left-4-ted-sim.test.cjs). A3 meldet Änderungen an Trefferzonen vor dem Modellumbau an B3.

- [x] **Provozieren und ausweichen.** Licht, Nähe, Lärm und direkte Treffer getrennt prüfen. Unruhe wächst erkennbar und klingt mit Abstand ab. Leises Vorbeigehen bleibt möglich. Bei voller Wut genau ein Ausbruch, auch wenn der letzte Auslöser ein Schuss war. Die auslösende Person gezielt verfolgen. Bei Tod, Unerreichbarkeit oder Kampfunfähigkeit des Ziels ein nachvollziehbares Ende der Jagd definieren.
- [x] **Erster Angriff.** Zuerst einen kurzen, deutlich angekündigten Ausfallschritt testen. Beim Ausholen Richtung festlegen, seitliches Ausweichen zulassen und bei Kontakt Sicht, Höhe und Reichweite neu prüfen. Bei Fehlschlag entsteht eine Erholungspause. Für den ersten Ansturm eine kurze Resistenz gegen wiederholte Stösse erproben. Frühes Stossen, präzises Feuer und Hilfe der Gruppe sollen weiter wirken. Keine globale Abschwächung der Bots.
- [x] **Stärke abstimmen.** Auf Normal als ersten Versuch 55 bis 65 Schaden beim ersten schweren Treffer und 43 bei Folgetreffern vergleichen. Mit 100 Lebenspunkten muss auf Normal eine Reaktion nach dem ersten Treffer möglich sein. Die Multiplikatoren für Schwer, Experte und Überleben vorab durchrechnen und sofortige Ausfälle gesondert beurteilen. Zuerst den Angriff mit unveränderten 520 Basispunkten prüfen. Danach nur bei Bedarf die Widerstandskraft separat variieren.
- [x] **Vergleich.** Pro Variante Annäherung, Zeit bis zum ersten Treffer, Stösse, Beinverlangsamung, Zielwechsel, Schaden je Schütze und Tod erfassen. Vorläufiger Zielbereich bei sechs Metern auf Normal mit drei Bots und passiver Testperson sind 8 bis 16 Trefferläufe von 20 bei beiden Schrittweiten. Mit aktivem Ausweichen oder vorbereitetem Gruppenfeuer muss die Trefferquote sinken. Bei 3,5 m jeden verfehlten Angriff danach aufschlüsseln, ob ein Stoss, eine Blockade, ein Zielwechsel oder der Tod vor dem Kontakt ausschlaggebend war.
- [x] **Aufgeblähter.** Sprühen bei lebendem Gegner und Platzen beim Tod sauber trennen. Bei Tod während des Ausholens nur den Todesimpuls senden. Bestehende Wirkungsradien von 5,5 m beim Sprühen und 4,3 m beim Tod sowie Sichtprüfung, 7,5 Sekunden Markierung und Sperrzeit für die Zusatzhorde überprüfen. Ein abgebrochener Angriff markiert niemanden.

### B3 · Silhouetten und Animationen

**Dateien** · [models-actors.js](models-actors.js), [models.js](models.js), bei Bedarf [models-geometry.js](models-geometry.js) und [play.js](play.js), [Figurenprüfung](../tests/left-4-ted-actors.browser.py).

- [x] Springer und Fänger zuerst als schwarze Umrisse im Lauf gegeneinander prüfen. Schulterlinie, Armlänge, Ruhehaltung und Schrittlänge aus der Tabelle ausarbeiten. Für Koloss und Trauernde Schlag, Wurf beziehungsweise Ansturm und Erholung mit eigenem Gewichtswechsel darstellen. Kopf, Rumpf und Gliedmassen im Stand und in der tiefsten Pose mit echten Schüssen abgleichen.
- [x] **Aufgeblähter.** Beim Gehen rollt das Gewicht von Bein zu Bein, der Bauch schwingt verzögert nach. Beim Ausholen Bauch anspannen, Schultern heben und Kopf zurücknehmen. Im heutigen Fenster von 0,48 Sekunden muss der Ansatz sofort erkennbar sein. Beim Ausstoss Oberkörper einknicken, Kiefer öffnen und Spritzer verteilen. Danach Atem holen und Haltung zurückgewinnen. Beim Tod eine eigene kurze Druckbewegung mit anschliessendem Zusammenfallen zeigen.
- [x] Die aktuelle Markierung wirkt bei Sichtkontakt ringsum. Sprühnebel und Bodenreaktion müssen dazu passen. Ein rein nach vorne gezeichneter Strahl würde seitlich falsche Sicherheit vermitteln. Geschlossene Deckung respektieren, Spritzer begrenzen und die Zielmitte lesbar halten.
- [x] **Gewöhnliche Infizierte.** Alle 16 Grunderscheinungen erhalten. Geduckte, nachziehende, vorpreschende und seitlich einknickende Bewegungen klarer trennen. Aufhorchen, Richtungswechsel, Sprint, Stolpern, Klettern, verfehlten Schlag und Sturz an tatsächliche Zustände koppeln. Keine synchron marschierenden Gruppen. Bewegungen der Spezialgegner bleiben ihnen vorbehalten.

### C3 · Geräusche der Infizierten und räumliche Mischung

**Dateien** · [audio.js](audio.js), bei Bedarf neues Modul `audio-infected.js`, [Raumklangprüfung](../tests/left-4-ted-audio.browser.py) und [Mischungsprüfung](../tests/left-4-ted-score.browser.py). L bindet neue Module in Website, Tests und Einzeldatei ein.

- [x] **Spezialgegner.** Je Typ mindestens zwei natürliche Varianten des Anwesenheitslauts, ein gleichbleibend erkennbarer Angriffsanfang, ein eigener Kontakt oder Fehlschlag und ein klarer Abbruch. Charakteristische Rhythmen aus der Tabelle bewahren. Atmung, Kehle und Reibegeräusche als eigene Klangschichten gestalten. Beim Aufgeblähten zusätzlich Sprühstoss, Nachatmen und Platzen einzeln aufnehmen. Bei der Trauernden Atempausen und Stimmdruck an `rage` koppeln.
- [x] **Gewöhnliche Infizierte.** Mindestens vier verschiedene Stimmprofile mit je mehreren Atem-, Alarm- und Angriffstönen. Einer Figur bleibt ihre Stimme zugeordnet. Im Leerlauf Pausen lassen, bei Verfolgung Atem an den Schritt koppeln, im Nahbereich den Ansatz zum Schlag hörbar machen. Treffer, Verfehlen und Tod unterscheiden. Die direkt hinter dem Spieler anlaufende Figur darf im Gruppenklang nicht verschwinden.
- [x] **Horde.** Zuerst bis zu drei nahe Einzelstimmen und zwei räumlich getrennte Gruppen aus tatsächlich vorhandenen Gegnern erproben. Die nächste Bedrohung und eine seitliche oder rückwärtige Flanke bevorzugen. Entfernte Gruppen nach Richtung bündeln. Die bestehenden vier Schrittplätze pro Aktualisierung nach Gefahr und Distanz vergeben. Reihenfolge der Gegnerliste im Test umkehren. Keine falschen Stimmen in leeren Strassen.
- [x] **Mischung.** Angriff und akute Hilfe haben Vorrang vor Umgebung, entfernten Schritten und gewöhnlichem Stöhnen. Ruhiges Schluchzen darf nicht bei jedem Atemzug die Musik absenken. Bei gleichzeitigem Funk und Angriff beide am fertigen Ausgang vergleichen. Die Grenzen von 22 Klanggruppen und 84 gezählten Quellen zuerst beibehalten. Wiederholungen derselben Figur begrenzen, ohne einen echten Angriff zu verschlucken.
- [x] **Ortung.** Bewegliche Quellen an der Gegner-ID halten. Drehung, Entfernung, Treppen, Türen, Wandfilter und Nachhall beim Wechsel von Strasse zu Tunnel prüfen. Nach Tod, Abbruch oder Kapitelwechsel laufende Schleifen ausblenden. Nach Koop-Rückkehr nur die aktuelle Situation wiedergeben. Pause, Effektregler, Stummschaltung und Offline-Start mitprüfen.

## Abnahme

Die folgenden Zahlen sind **vorgeschlagene Ziele**. Die Erkennungsquoten brauchen Antworten von Menschen. Für jede Probe dieselbe Ausgangsszene aus Runde 3 sichern und die überarbeitete Fassung unter gleichen Bedingungen vergleichen.

### L4a · Drei gemeinsame Spielszenen

| Szene | Aufbau | Beobachtung |
| --- | --- | --- |
| Sonnenhof im Regen | Springer und Fänger zwischen acht gewöhnlichen Infizierten. Hinter der Testperson nähert sich ein Nachzügler. | Wer springt, wer zieht, woher kommt der nächste gewöhnliche Schlag? Mit und ohne Taschenlampe, einmal unter Uzi-Feuer. |
| Station Süd im Spital | Aufgeblähter im Türrahmen. Einmal auslösen lassen, einmal vor dem Ausstoss ausschalten, einmal hinter geschlossener Tür stehen. | Sprühen, Platzen und abgebrochener Ansatz sind an Bewegung und Ton unterscheidbar. Nur Figuren im wirksamen Bereich werden markiert. |
| Eichenalp im Schnee | Trauernde neben einem Weg. Leise passieren, kurz anleuchten und zurückweichen, danach gezielt provozieren. Koloss und Horde in einem getrennten Durchgang. | Die Gruppe erkennt Beruhigung und Ausbruch, kann ausweichen und hört die Richtung auch bei Wind. Die Schritte des Kolosses unterscheiden sich von der Horde. |

### Nachweise für die Leitung

- [ ] **Nur Bild.** Alle sechs Typen von vorne, seitlich und von hinten bei 5, 12 und 20 m aufnehmen. Je eine Silhouette, eine kurze Bewegung und ein Bild im Gedränge vergleichen. Bei neutralen Farben und ohne Ton nach höchstens einer Sekunde Typ und bevorstehende Aktion abfragen. Ziel bei 12 m sind mindestens 8 richtige Zuordnungen in 10 Versuchen je Typ. Die häufigsten Verwechslungen getrennt angeben.
- [ ] **Nur Ton.** 36 zufällig sortierte Proben mit je sechs Beispielen für fünf Spezialtypen und gewöhnliche Infizierte. Je zwei in Ruhe, im Angriff und im Gefecht. Keine gesprochenen Namen, Untertitel oder Musikhinweise. Sechs weitere Kontrollproben mit Wetter, Schritten des Teams oder leerem Gang. Vor der Auflösung Typ, Richtung, Dringlichkeit oder «unsicher» festhalten. Ziel sind mindestens 5 von 6 richtigen Typen je Gruppe und höchstens ein Fehlalarm in den sechs Kontrollen.
- [ ] **Voller Spielton.** Dieselben Angriffe mit Musik, Funk, Schüssen und Fahrzeugen wiederholen. Einmal Kopfhörer, einmal gewöhnliche Lautsprecher. Normalen Einzelgegner von einer anrückenden Gruppe getrennt abfragen. Antworten pro Testperson ausweisen. Die bisherigen 22 Raumklang- und 15 Teamstimmenproben bleiben als eigene Vergleiche bestehen. Ohne menschliche Antworten bleibt das Urteil zur Erkennbarkeit offen.
- [x] **Zeit und Technik.** Für jeden Angriff Beginn der sichtbaren Bewegung, Beginn des Schalls und ersten möglichen Schaden auf derselben Zeitachse protokollieren. Das Warnsignal muss vor dem Treffer hörbar sein. Bei abgebrochenem Angriff darf kein späterer Trefferklang entstehen. Unter Last auf abgeschnittene Rufe, stille Flanken, Dauerabsenkung der Musik und anwachsende Quellenzahlen prüfen.
- [x] **Integration.** A3 prüft die Simulation bei 30 und 60 Hz, B3 die 24 bisherigen Trefferfälle sowie neue Posen, C3 die Hörproben und die Stereoausgabe. L prüft zwei Koop-Clients mit Verbindungsabbruch während Ausholen, Sprung und Wutausbruch, Speichern, stummes Spiel, Touch, Leistung und Offline-Datei. Die bestehenden Befehle (lokales Arbeitsdokument) um neue Tests ergänzen. Die Schlussabnahme 4B mit allen 48 Kapitelläufen bleibt separat.
- [x] **Übergabe.** Unter `Spielpruefung/Runde-4A` ausserhalb der Website eine lokale Vorschau mit Vorher-Nachher-Bildern, kurzen Angriffen, einzeln anwählbaren Gegnerlauten, verdecktem Hörtest und vollständigen Gefechtsmischungen ablegen. Änderungen, Messwerte und offene menschliche Prüfungen in [TESTS.md](TESTS.md) nachtragen. Die neue Spielweise in [README.md](README.md) erklären. Nur L hakt umgesetzte Pakete im Arbeitsplan (lokales Arbeitsdokument) ab.
