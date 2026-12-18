# LEFT 4 TED · Lebendigere Karten und besserer Spielfluss

**Stand vom 18. Dezember 2026 · Zwölf Kapitel umgesetzt · Technische Abnahme und offene Punkte im [Prüfbericht](TESTS.md#lebendige-spielwelt)**

[Spielanleitung](README.md) · [Kartenübersicht](previews/wege.svg) · [Ereignisregeln](ZUFALLSEREIGNISSE.md) · [Balance](BALANCE.md) · [Technik](technik.md) · [Bisherige Prüfungen](TESTS.md)

**Ziel** · Die Gruppe soll an einem Ort erkennen, was dort passiert ist, eine bevorstehende Gefahr wahrnehmen und selbst entscheiden können, wie sie weitergeht. Auch eine ruhige Minute soll etwas erzählen.

**Erster Arbeitsschritt** · Im Sonnenhof, im Atrium und im Sägewerk je drei feste Kamerapositionen und einen vollständigen Lauf aufzeichnen. Die ersten vier Runden an diesen Orten erproben. Die vorgeschlagenen Verbindungen und Sichtlinien vor dem Bau vor Ort prüfen. Sobald die drei Proben bestehen, dieselben Arbeitsschritte auf die übrigen neun Kapitel übertragen. Runde 5 prüft die gemeinsame Fassung.

**Umfang** · Alle drei Kampagnen mit zwölf Kapiteln, Solo, privater Koop und Offline-Datei. Der Modus Überleben behält seinen Wellentakt und seine offenen Zugänge. Die weiteren Abschnitte dokumentieren das ursprüngliche Ziel und die spätere Auswahl.

[Referenzkapitel](#drei-referenzkapitel) · [Alle zwölf Kapitel](#kapitelplan) · [Arbeitsrunden](#fünf-arbeitsrunden-für-drei-agenten) · [Ereignisregeln](#regeln-für-tempo-und-fairness) · [Abnahme](#prüfen-und-dokumentieren)

## Übernommener Stand

Die drei Proben haben unterschiedliche Aufgaben. Im **Sonnenhof** zieht Lärm vorhandene Gegner zur Seite. Im **Atrium** verändert eine physische Sperre Sicht und Laufweg. Im **Sägewerk** erzeugt eine gesicherte Bewegung Druck, ohne die Winden für den Brückenauftrag zu belegen. Alle drei Schalter lassen sich mit der vorhandenen Aktion bedienen. Wer vorbeigeht, muss nichts nachholen. Ein beendeter Vorgang bleibt bei der Rückkehr abgeschlossen.

| Teil | Umsetzung und Grenzen | Nachweis |
| --- | --- | --- |
| Wege und Optik | Die vorhandenen Abzweigungen bleiben erhalten. Rauch, Spuren, Waren und Schilder leiten zu den Eingriffspunkten. Die Galerie über den Kassen dient als Kulisse. Aufzüge, Rettung und Bedienradien haben Vorrang. | [Blickwinkel, Grafikstufen und Rückkehr](../tests/left-4-ted-scenes.browser.py) |
| Ort und Klang | Die zwölf Orte haben verschiedene Warn- und Aktionsgeräusche. Nahe Quellen bewegen sich mit dem Gegenstand. In ruhigen Abschnitten kommen zurückhaltende Ferngeräusche dazu. Spezialrufe behalten Vorrang. | [Ton, Stummschaltung und Anzeigen](../tests/left-4-ted-scenes-sound.browser.py) |
| Figuren | Sechs örtliche Kleidungsvarianten und vier Tätigkeiten mit Übergang in den Angriff. Ein Schuss kann eine sitzende Figur vor dem ersten Aufstehschritt treffen. | [Treffer und Wahrnehmung](../tests/left-4-ted-life.test.cjs) · [Körperhaltungen](../tests/left-4-ted-life.browser.py) |
| Entscheidungen | Schall kann nur erreichbare, noch lebende Gegner ablenken. Bett, Bus, Wagen und Gitter verändern echte Deckung. Bei besetztem Fahrweg bleibt das Hindernis stehen oder die Szene entfällt. Die finale Warnung greift eine geplante Angriffsseite auf. | [Regeln und Rückwege](../tests/left-4-ted-scenes.test.cjs) · [Kapitelpaare](../tests/left-4-ted-scene-routes.cjs) |
| Übergabe | Die Einzeldatei enthält dieselben Module wie die Website. Je ein Browser mit Website und Einzeldatei durchlaufen alle zwölf Kapitel mit je drei echten Verbindungsabbrüchen. Die Darstellung wird zusätzlich aus dem übertragenen Zustand überprüft. | [Wiederverbindung](../tests/left-4-ted-scenes-reconnect.browser.py) · [Ergebnisse und verbleibende Grenzen](TESTS.md#lebendige-spielwelt) |

### Bewusste Grenzen

Die nachfolgenden Ortsbeschreibungen halten den Entwurf fest. Die tatsächliche Gruppe vor einer Tür hängt vom Einsatz und vom Verhalten des Teams ab. In der Altstadt geht der leise Sicherungsweg vor. Bei der Bergstation öffnet die Betriebsgondel ihre Türen und kündigt eine vorhandene Welle an. Die Bergrettung hat weiterhin eine eigene markierte Kabine.

Das vorhandene Überwinden niedriger Hindernisse und Öffnen geeigneter Türen bleibt erhalten. Für die niedrige Glasbrüstung gibt es ein eigenes Bewegungsgeräusch. Unter parkenden Autos gibt es keine begehbare Fläche. Kriechen unter Fahrzeugen, eine eigene Motorhaubenanimation und ein freier Fenstersturz bleiben deshalb Versuche für einen anderen Grundriss. Der Löschnebel ist spielwirksam. Neue tragbare Barrikaden, verschiebbare Flaschen, ein zusätzlicher Generator und ein umwerfbares Regal gehören weiter zu den Vorschlägen.

Die Checklisten beziehen sich auf die automatisierte Umsetzung. Die [Abnahme](TESTS.md#lebendige-spielwelt) nennt die Grenzen der Messung und trennt echte Verbindungsabbrüche, rekonstruierte Zustände und noch ausstehende menschliche Tests.

## Ausgangslage

Die Karten besitzen bereits Gegenkehren, alternative Wege, Vorratsräume, Sperren, Hinterhalte, Stromausfälle, Alarme und eigene Rettungsabläufe. Regen, Schnee, Pfützen, Einsatzlichter und animierte Rettungsfahrzeuge sind vorhanden. Neue Szenen sollen an diese Systeme anschliessen.

| Beobachtung | Konsequenz für den Eingriff |
| --- | --- |
| In den Kapitelbildern wirken Wohnungen, Verkaufsflächen und technische Räume stellenweise ähnlich ordentlich. | Gebrauchsspuren entlang eines erkennbaren Fluchtwegs konzentrieren. Die freie Laufspur bleibt lesbar. |
| Bei präzisem Zielen dauerten die neun Kapitel vor den Finalen im bisherigen 60-Hz-Vergleich im Median je rund 60 bis 71 Sekunden. | Kurze Szenen im Vorbeigehen erzählen. Die Spielfigur behält die Kontrolle. |
| Auf dem Spitaldach gab es bei präzisem Zielen mit 60 Hz im Schnitt 6,6 Horden. Nur während 0,3 % der Zeit standen mindestens drei gewöhnliche Infizierte höchstens sechs Meter von einem Teammitglied entfernt. | Eintrittswege, Deckung und Ankunftszeiten untersuchen. Für den Druck am Landekreis auch den Abstand zum Team messen. |
| Ohne eigene Angriffe gewann das Team auf Normal 18 von 30 Kampagnen bei 30 Hz und 24 von 30 bei 60 Hz. Die Altstadt war bereits ein häufiger Niederlagenort. | Im Spital mehr Entscheidungen erproben. Die Altstadt zuerst mit vermeidbaren Gefahren und sichtbaren Auswegen verbessern. |

Die Messwerte stammen aus dem [bisherigen Prüfstand](TESTS.md#balance-und-neue-infizierte) und dem lokalen Protokoll `Spielpruefung/Balance/Messungen/balance-60.json`. Die Kapitelwerte beziehen sich auf zehn Einsätze mit präzisem Testläufer. Sie beschreiben automatisierte Läufe. Der Eindruck beim Spielen mit Menschen bleibt gesondert zu prüfen.

## Drei Referenzkapitel

### Sonnenhof · Die Strasse hinter der Wohnung

**Früher Hinweis** · Vom Polizeiwagen aus sieht man oben eine Gardine zucken. Im Treppenhaus tickt ein Blinker durch das offene Fenster. Eine Spur aus nassen Schuhabdrücken führt an einem umgestossenen Stuhl vorbei zum Hof.

**Entscheidung** · Noch in der Wohnung hört das Team Schläge gegen die Haustür gegenüber. Durch das Fenster sieht es eine kleine Gruppe. Wer das Tor am Spielplatz nimmt, hat eine längere Sichtlinie. Der Weg an den Garagen bietet Deckung und führt näher an den Infizierten vorbei.

**Folge** · Ein bereits beschädigter Wagen beginnt zu qualmen. Nach einer hörbaren Warnung fällt eine Seitenscheibe heraus. Das Geräusch zieht vorhandene Infizierte zum Wagen. Das Team kann die Bewegung nutzen oder die Gruppe abfangen.

**Prüfpunkte** · Polizeiwagen, Fenster der Wohnung, Ausgang des Spielplatzes. Beide Wege bleiben nach dem Ereignis offen. Bei laufender Rettung entfällt der Lärmeffekt. Die Szene darf keinen zweiten Autoalarm auslösen.

### Das Atrium · Die Galerie über den Kassen

**Früher Hinweis** · Ein Kassenband läuft leer weiter. Zwischen halb ausgeräumten Regalen liegt eine unterbrochene Spur aus Einkäufen. Über den Kassen bewegt sich ein Schatten hinter dem Geländer. Ein Sicherheitsgitter rattert an.

**Entscheidung** · Vom Eingang aus bleibt erkennbar, welche Passage das Gitter freilässt. Die Gruppe kann den längeren Gang an den Schaufenstern oder den kurzen Weg zwischen den Regalen wählen. Ein vorhandener Umweg hat Vorrang.

**Folge** · Infizierte erreichen den Verkaufsraum über einen sichtbaren, vorher geprüften Zugang. Bei fehlender begehbarer Obergalerie bleiben die oberen Bewegungen Kulisse. Die Gegner benutzen dann den seitlichen Personalzugang. Die Expresswahl am Warenlift bleibt eigenständig.

**Prüfpunkte** · Eingang der Westgalerie, Kassenlinie, Warenlift. Je ein Lauf mit und ohne Sperre sowie mit beiden Liftvarianten. Niemand darf unter dem Gitter eingeschlossen werden. Keine zusätzliche Gruppe beim Expressruf.

### Das Sägewerk · Bewegung auf dem Verladeplatz

**Früher Hinweis** · Im Schnee enden Reifenspuren an einem Holzstapel. Das laufende Förderband vibriert, eine Haltekette spannt sich hörbar. Bei der ersten Sicht auf den Hof erkennt man zwei gedeckte Standorte.

**Entscheidung** · Nach dem ersten metallischen Knacken kann das Team hinter dem Stapel ausweichen oder über den längeren Weg am Schuppen zur Brücke gehen. Bewegte Stämme bleiben in der ersten Probe in einem abgegrenzten Bereich ohne Kontaktschaden.

**Folge** · Die Stämme rollen sichtbar bis zum Anschlag. Das Poltern zieht nahe Infizierte an die Verladeseite. Blick und Bewegung bleiben frei. Die Kette liegt danach am Boden und die Stämme bleiben in ihrer Endlage.

**Prüfpunkte** · Werkstor, Holzstapel, Bedienseite der Winde B. Beide Winden müssen solo erreichbar bleiben. Während der Brückenaufgabe beginnt kein neuer Zwischenfall. Bots dürfen weder durch Stämme laufen noch den Bedienplatz blockieren.

## Kapitelplan

Jede Zeile beschreibt eine mögliche Szene. Die Regie wählt pro Durchgang nur geeignete Situationen. Für die Referenzkapitel gelten die ausführlichen Abläufe oben.

| Kampagne und Kapitel | Sichtbarer Vorgang und Ton | Spielerische Folge und Grenze |
| --- | --- | --- |
| Letzte Verbindung · 1 Sonnenhof | Bewegung am Fenster, Schläge am Hauseingang, Scheibenbruch im Hof | Vorhandene Gruppe ablenken oder durch Deckung umgehen. |
| 2 Die Altstadt | Eine Glocke schlägt unregelmässig. Tauben steigen über dem Platz auf. | Der Klang zieht Umherstreifende zum Markt. Die leise Sicherungsroute bleibt verlässlich leise. |
| 3 Gleis sieben | Licht flutet die Unterführung. Ein führerloser Zug passiert das Nachbargleis. | Waggons unterbrechen kurz eine seitliche Sichtlinie. Perronlift und Notausstieg bleiben frei. |
| 4 Rangierfeld | Kupplungen schlagen an. Ein Wagen rollt auf dem Nebengleis aus. | Eine angekündigte Flanke nutzt die neue Sichtlinie. Der Vorteil der rechtzeitig gestellten Weiche bleibt erhalten. |
| Nachtschicht · 1 Letzter Halt | Eine Zapfsäule tropft. Aus der Waschstrasse rollt ein Bus bis zur Sicherung. | Der Bus wird zur Deckung. Kein spontaner Flächenschaden und kein versperrtes Werkstatttor. |
| 2 Das Atrium | Gitter senkt sich, Bewegung über den Kassen | Passage ablesen und auf den seitlichen Zugang achten. Der Lift bleibt erreichbar. |
| 3 Station Süd | Eine Quarantänetür verliert Druck. Ein Bett rollt bis an die Wand. | Durch die Scheibe lässt sich eine Gruppe früh erkennen. Der direkte Weg zum Notstrom bleibt offen. |
| 4 Über den Dächern | Eine Böe hebt Planen an. Ein Lüftungsgitter schlägt auf. | Die Bewegung kündigt die nächste reguläre Angriffsseite an. Während der Landung bleibt der Kreis deutlich sichtbar. |
| Letzte Talfahrt · 1 Eichenalp | Schnee rutscht vom Dach, eine Vordachleuchte schwingt nach. | Eine Spur im Schnee verrät den Weg zum Hotel. Nur eine bereits geplante Sperre darf die Route verändern. |
| 2 Das Sägewerk | Kette reisst, Stämme rollen auf dem Verladeplatz | Die Gruppe kann das Poltern als Ablenkung nutzen. Beide Winden bleiben frei. |
| 3 Die Galerie | Rauch eines Fahrzeugbrands zieht unter der Tunneldecke entlang. | Der Rauchabzug verbessert sichtbar die Sicht. Beim Notzug bleiben Bodenmarkierungen und Gefahren lesbar. |
| 4 Bergstation | Eine Betriebsgondel hält am Nebenbahnsteig. Türen entriegeln hörbar. | Eine geplante Gruppe kann hinter der Kabine hervortreten. Die eigentliche Rettungsgondel bleibt eindeutig erkennbar und frei. |

## Fünf Arbeitsrunden für drei Agenten

Die drei Rollen arbeiten je Runde an denselben Orten. **A** verantwortet Karte und Darstellung, **B** Simulation und Regie, **C** Ton, Bedienung und Prüfungen. Die Integration führt die Ergebnisse zusammen, prüft die Übergaben und baut die Offline-Datei. Bei einer gemeinsam benötigten Datei führt eine Rolle die Änderungen zusammen.

| Zuständig | Bestehende Einstiegspunkte | Übergabe an die anderen Rollen |
| --- | --- | --- |
| A · Welt und Figuren | [Grundriss](world.js), [Querwege](world-crossings.js), [Oberflächen](world-surfaces.js), [Ausstattung](world-art.js), [Details](world-details.js), [Weltansicht](world-render.js), [Fahrzeuge](world-vehicles.js), [Figuren](models-actors.js), [Modelle](models.js) | Position, Bewegungsraum, Ausgangs- und Endlage, Blickachsen, Vorher-Nachher-Bilder |
| B · Spielregeln | [Simulation](sim.js), [Wegsuche](nav.js), [Koop-Dienst](server.cjs), [Netzwerk](net.js) | Auslöser, Zustände, Zeitpunkte, gültige Wege, Abbruchgründe und reproduzierbare Spielsituation |
| C · Ton und Prüfung | [Mischer](audio.js), [Infizierte](audio-infected.js), [Spielansicht](play.js), [Anzeigen](presentation.js), [Prüfungen](../tests/) | Hörbare Entfernung, Warnsignal ohne Ton, Aufnahmen, Testergebnisse und offene Fehler |

### Runde 1 · Räume und Laufwege lesbar machen

- [x] **A** · Pro Referenzkapitel eine Fluchtspur aus drei zusammenhängenden Details bauen. Asphaltflicken, Feuchteränder, zerbrochenes Glas, Reifenspuren und Schneekanten ortsgerecht einsetzen. Warme Wohnräume, kaltes Verkaufslicht und Werkstattlampen voneinander abheben.
- [x] **B** · Die vorgeschlagenen Abzweigungen im Grundriss prüfen. Wo eine Wahl fehlt, zuerst eine kurze Verbindung zwischen vorhandenen Wegen skizzieren. Dekoration ausserhalb von Türschwenkbereich, Schusslinie, Bedienradius und Rettungsplatz halten. Sichtbare feste Deckung braucht einen passenden Kollisionskörper.
- [x] **C** · Je drei identische Blickwinkel vor und nach dem Umbau sichern. Helle und dunkle Bereiche, Taschenlampe, Notlicht, beide Grafikstufen und kleine Touchansicht vergleichen.

**Abnahme** · Der nächste Eingang und mindestens eine Rückzugsmöglichkeit sind aus der Bewegung erkennbar. Alle drei Kapitel lassen sich auf beiden vorgesehenen Wegen mit drei Bots abschliessen. Bei rein optischen Änderungen bleiben Aufgaben, Beute, Wellen und Trefferflächen gleich.

### Runde 2 · Bewegung, Hintergrund und Raumklang

- [x] **A** · Pro Ort eine nahe Bewegung und ein entferntes Geschehen gestalten. Beispiele sind flatternde Absperrbänder, ein Lichtwechsel hinter Fenstern, Dampf aus Leitungen, ein Zug oder ein Helikopter in der Ferne. Wetter, Schatten, Licht und Bewegung auf denselben Moment abstimmen. Seltene Hintergrundszenen wie ein entferntes Feuer oder das Erlöschen einer Häuserzeile sparsam einsetzen.
- [x] **B** · Für jedes Geschehen festlegen, ob es nur sichtbar ist oder die Simulation beeinflusst. Entfernte Kulissen belegen keine Gegnerplätze. Nur ein ausdrücklich als Ablenkung vorgesehener Spielvorgang darf Infizierte anlocken.
- [x] **C** · Geräusche räumlich an der Quelle positionieren. In der Stadt Sirenen und Funk aus der Ferne, im Spital defekte Durchsagen und Rollgeräusche, im Gebirge Holzknarren und Seilbahntechnik verwenden. Bei einem Spezialruf Hintergrund und Maschinen kurz absenken. Lautstärkeregler, stumme Warnungen und reduzierte Bewegung erhalten.

**Abnahme** · Die Quelle lässt sich nach einer Drehung orten. Ein verdeckter Spezialgegner bleibt im lautesten Szenenabschnitt hörbar. Im stummen Lauf ist jede spielrelevante Warnung erkennbar. Beim Zurücklaufen wiederholt sich kein einmaliger Effekt.

### Runde 3 · Infizierte vor dem Angriff

- [x] **A** · Bestehende gewöhnliche Infizierte mit passenden Kleidungsvarianten ausstatten. In der Stadt eignen sich Bahn- und Rettungspersonal, im Atrium Verkaufspersonal, im Spital Patienten und in den Bergen Waldarbeiter und Skifahrer. Zuerst Sitzen, gegen eine Tür schlagen, an einer Scheibe lehnen und Aufstehen animieren.
- [x] **B** · In `infected` die bisherigen Ruhe- und Gehphasen um ortsgebundene Tätigkeiten ergänzen. Dafür vorhandene Infizierte auswählen. Auf Lärm, Licht, Sichtkontakt und Treffer nachvollziehbar reagieren. Ein getroffener Gegner bleibt von Beginn an verwundbar. Beim Wechsel zum Angriff ist ein verständlicher Bewegungsübergang nötig.
- [x] **C** · Gedämpftes Klopfen, schlurfende Schritte und kurze Rufe mit der Bewegung verbinden. Für jeden Zustand einen Test von vorn, seitlich und hinter einer Deckung aufnehmen. Gewöhnliche Gegner dürfen die Silhouetten und Warnlaute der Spezialisten nicht übernehmen.

**Zweiter Ausbauschritt** · Klettern über Motorhauben, Hervorkriechen unter Fahrzeugen, Durchbrechen geeigneter Türen und Stürze aus niedrigen Fenstern zunächst einzeln versuchen. Erst übernehmen, wenn Start, Übergang, Landung, Trefferzonen und Ausweichweg im selben Grundriss funktionieren. Bei fehlendem Platz bleibt der Gegner am Boden.

**Abnahme** · Kein sichtbares Erscheinen aus dem Nichts, kein Angriff durch eine geschlossene Tür und kein Schaden vor dem erkennbaren Angriffsansatz. Der Wechsel von Ruhe zu Kampf funktioniert nach einer Koop-Rückkehr ebenso wie im Solospiel.

### Runde 4 · Ereignisse und taktische Entscheidungen

- [x] **A** · Für jede Szene eine frühe Spur, eine sichtbare Veränderung und einen dauerhaften Endzustand bauen. Bewegte Objekte dürfen weder den Spieler einschliessen noch den einzigen verbleibenden Durchgang versperren.
- [x] **B** · Zuerst Geräuschablenkung und veränderte Sichtlinien umsetzen. Bestehende Gruppen und Wellen verwenden. Varianten mit offenem Weg, bestehender Sperre, Ausrüstungslager und abgebrochener Szene getrennt prüfen. Für jeden Entwurf einen sicheren Ablauf ohne Auslösung vorsehen.
- [x] **C** · Die Folgen der Spielerwahl über Bewegung, Raumklang und bei Bedarf einen kurzen Aktionshinweis vermitteln. Für jede Referenzszene je einen Durchgang mit Eingreifen, Vorbeigehen und Rückkehr dokumentieren. Bestehende Tasten und Touch-Aktionen weiterverwenden.

**Weitere Interaktionen nach der ersten Probe** · Ein Generator kann Licht und Maschinenlärm gemeinsam einschalten. Ein Feuerlöscher kann für kurze Zeit die Sicht unterbrechen. Ein umgestossenes Regal kann Deckung schaffen. Barrikaden, bewegliche Gasflaschen und alternative Fensterzugänge brauchen jeweils eine eigene Prüfung für Bots, Kollision, Rückwege und Koop. Pro Versuch nur eine neue Wechselwirkung aktivieren.

**Abnahme** · Eine Person kann jede Pflichtaufgabe mit Bots erfüllen. Die Wahl zwischen zwei Wegen verändert mindestens einen beobachtbaren Faktor wie Sicht, Deckung, Geräusch oder Ankunftsrichtung. Wer weiterläuft, erhält keine nachträglich erzwungene Ersatzwelle.

### Übertragung auf die übrigen Kapitel

- [x] Alle drei Referenzkapitel anhand der Abnahmen aus Runde 1 bis 4 vergleichen. Für jedes gelungene Element festhalten, wo es nützt und wann es entfallen soll.
- [x] Die sechs übrigen Kapitel vor den Finalen kampagnenweise ergänzen. Je Kapitel die vier Abnahmen wiederholen und eine Aufnahme der entscheidenden Wahl sichern.
- [x] Rangierfeld, Spitaldach und Bergstation zuletzt integrieren. Die drei Rettungen jeweils mit früher und später Interaktion prüfen. Beinahe gleichzeitige Auslöser dürfen keine zusätzliche Angriffskette erzeugen.

### Runde 5 · Gemeinsame Abnahme

- [x] **A** · Vergleichsbilder aller zwölf Kapitel zusammenstellen. Sichtweite, Bilddauer, Materialwechsel und bewegte Objekte auf hoher und niedriger Grafik prüfen. Zuerst weit entfernte Details vereinfachen, falls das Bild stockt.
- [x] **B** · Kapitelwege, Varianten, Botrettungen und Kampagnenläufe auswerten. Für jede ausgelassene Szene den Grund erfassen. Eine Spielniederlage, einen blockierten Weg und einen Fehler des Testläufers getrennt untersuchen.
- [ ] **C** · Website und Einzeldatei mit Maus, Hybridgerät, Touch, stummem Ton und reduzierter Bewegung vergleichen. Vor, während und nach einer Szene die Verbindung trennen und wiederherstellen. Hör- und Bildproben mit Menschen getrennt von automatischen Prüfungen dokumentieren.
- [x] **Integration** · Den Offline-Bau aus den Quellen erneuern. [Anleitung](README.md), [Technik](technik.md) und [Prüfbericht](TESTS.md) gemeinsam mit den tatsächlich übernommenen Änderungen nachführen. Offene Abweichungen ausdrücklich nennen.

## Regeln für Tempo und Fairness

Die folgenden Werte sind **Startwerte für die Erprobung**. Eine ruhige Strecke darf ruhig bleiben. Die Ortswahl und das Verhalten des Teams entscheiden, ob eine Gelegenheit genutzt wird.

| Ebene | Startwert | Regel |
| --- | --- | --- |
| Bewegung im Raum | laufend in Sichtweite | Wenige Quellen gleichzeitig. Abseits des Spielers vereinfachen oder ruhen lassen. |
| Entferntes Geräusch | nach 8–20 s prüfen | Nur bei freiem Platz im Klangbild. Keine falschen Spezialrufe. |
| Kleine sichtbare Szene | nach 20–35 s prüfen | Beim ersten geeigneten Blick auf den Ort auslösen. Einmalige Vorgänge bleiben abgeschlossen. |
| Grösseres Kapitelereignis | 1–2 geeignete Orte pro Kapitel | Zunächst je Kapitel eine Hauptszene ausarbeiten. Ein zweiter Ort ist eine Alternative oder reine Kulisse. |
| Seltene Abwandlung | 20–30 % je geeignetem Kapitel | Nur die bereits gewählte Szene variieren. Die bisherige Ziehung von Stromausfall und Alarm bleibt unverändert. |
| Erholung nach schwerem Kampf | 15–25 s als Versuch | Bestehende längere Ruhezeiten haben Vorrang. Währenddessen nur ungefährliche Umgebungsdetails. |

**Vor jeder spielwirksamen Szene**

1. Prüfen, ob der Ort noch vor der Gruppe liegt. Bei verpasstem Auslöser entfällt die Szene.
2. Die vorhandenen Regeln in `dangerAllowed`, `stressed` und `attackInProgress` anwenden. In den ersten 15 Sekunden, im Schutzraum, bei einem Griff, einer Figur am Boden, einer Markierung, hohem Druck, laufender Bedienung oder Verteidigung und ab dem Rettungsruf beginnt keine zusätzliche Gefahr.
3. Bei `director.pressure >= 0.55` aussetzen. Pro Kapitel höchstens zwei besondere Gefahrensituationen einschliesslich bestehender Ereignisse. Nie zwei gleichzeitig. Im Finale können Wind, Wagen oder Gondel einen ohnehin geplanten Angriff ankündigen. Sie erzeugen keinen zusätzlichen Angriff.
4. Alle lebenden Figuren, Botwege, Rettungspositionen, Pflichtziele und offene Rückwege berücksichtigen. Vor einer Bewegung den vollständigen Bewegungsbereich prüfen. Betritt jemand den Bereich, hält das Objekt sicher an oder die Aktion entfällt.
5. Bei einem Konflikt haben Rettung, Pflichtziel und eine bereits angekündigte Gefahr Vorrang. Ein ausgelassenes Ereignis wird nicht nachgeholt.

## Technische Leitplanken

| Bereich | Vorgabe für die Umsetzung |
| --- | --- |
| Zufall und Wiederholung | In [sim.js](sim.js) einen separaten Schlüssel für `L4.runRandom` verwenden. Die bisherigen Folgen für Beute, Sperren, Wellen und Spezialrollen bleiben unabhängig. Neustart und Fortsetzen behalten die Auswahl. Ob ein Ereignis tatsächlich startet, hängt erneut von der Lage ab. |
| Zustände | Für jede spielwirksame Szene Kennung, Ort, Phase, Startzeit, Frist und Endlage vorsehen. Die Simulation entscheidet über Warnung, Auslösung, Abbruch und Abschluss. Dauerhafte Änderungen im Spielzustand speichern. |
| Koop und Offline | Im Koop entscheidet der Server, im Solo die lokale Simulation. Bewegungen aus derselben Simulationszeit ableiten. Bei Rückkehr den aktuellen Stand zeigen. Geräusche, Treffer und Belohnungen vergangener Schritte dürfen nicht nochmals ausgelöst werden. Ältere Spielstände ohne neue Felder prüfen. |
| Wege und Deckung | Bei Veränderungen zuerst den begehbaren Weg prüfen. Sicht, Geschosse, Kollisionskörper und die Wegsuche von Bots und Infizierten müssen zur sichtbaren Endlage passen. Geänderte Hindernisse im Navigationsraster aktualisieren. |
| Bild und Ton | Kulissen dürfen keine Treffer abfangen. Ein sichtbares Hindernis mit taktischer Wirkung benötigt eine echte Kollisionsfläche. Wichtige Geräusche haben eine sichtbare Entsprechung. Reduzierte Bewegung unterdrückt Kamerastösse und starke Lichtwechsel. |
| Rücknahme | Jede Hauptszene einzeln deaktivierbar planen. Bei blockiertem Pflichtweg, doppeltem Effekt oder abweichendem Koop-Zustand auf den bisherigen begehbaren Zustand zurückfallen und genau diesen Fall erneut prüfen. |

## Prüfen und dokumentieren

Vor dem ersten Eingriff den aktuellen Spielordner mit den zugehörigen Tests und Werkzeugen als Vergleichsstand sichern. Bestehende lokale Arbeit beibehalten. Bilder und Messprotokolle ausserhalb der Website ablegen. Für jeden Lauf Kapitel, Startwert, Variante, Schwierigkeit, Eingabegerät, Grafikstufe und Spielweise angeben.

| Prüfung | Erwartung für die gemeinsame Abnahme |
| --- | --- |
| Wege | Alle 48 regulären Kapitelwege und alle 36 vorgegebenen Varianten prüfen. Keine unpassierbare Pflichtstelle. Zu jeder neuen Szene einen vollständigen Lauf mit und ohne Auslösung ergänzen. |
| Spielfluss | Zeiten bis zum ersten Kontakt, zwischen Kämpfen und an Pflichtzielen sowie Umwege, Stürze und Abbruchgründe je Kapitel ausweisen. Nahdruck und tatsächliche Ankunftsrichtung mit der bisherigen Fassung vergleichen. |
| Schwierigkeit | Auf Normal je Frequenz 30 Kampagnen pro Spielweise. Nach der [Abstimmung der Team-KI](TESTS.md#teambalance) gelten 27 bis 30 präzise Siege, 21 bis 26 mit verzögertem Zielen und 0 ohne eigene Angriffe. Keine Benachteiligung aufgrund der Schusszahl. Zahlen über 180 s bis 300 s nachverfolgen. |
| Technik | Bei gleicher Renderauflösung das 95. Perzentil der Bilddauer im dichten Gefecht um höchstens 10 % erhöhen. Wechsel der automatischen Auflösung getrennt ausweisen. Neue Szenen zusätzlich bei voller Bewegung messen. |
| Verständlichkeit | Bei ausgeschaltetem Ton können Testpersonen Gefahr und Ausweg benennen. Bei eingeschaltetem Ton bleiben Richtung und Art der Spezialwarnung verständlich. Echte Mobilgeräte und eine Viererpartie mit Menschen gesondert protokollieren. |

### Abnahme erneut ausführen

PowerShell im Stammverzeichnis von `spasswebsite`. Der [Prüfbericht](TESTS.md#lebendige-spielwelt) erklärt, welche Nachweise jeweils entstehen. Die Browserprüfungen verwenden Chrome und Playwright.

```powershell
$env:L4_SHOTS = Join-Path ([IO.Path]::GetTempPath()) ("L4T-Spielwelt-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $env:L4_SHOTS | Out-Null

node --test (Get-ChildItem -Path tests -Filter 'left-4-ted-*.test.cjs').FullName
node tests/left-4-ted-net.cjs
node tests/left-4-ted-sim-route.cjs all 0 7342
node tests/left-4-ted-sim-route.cjs all 1 9137
node tests/left-4-ted-sim-route.cjs all 2 4821
node tests/left-4-ted-sim-route.cjs all 3 1925
node tests/left-4-ted-variation-routes.cjs
node tests/left-4-ted-scene-routes.cjs

node tests/left-4-ted-balance.cjs --normal --einsatz --nachlauf --all-styles --validation --seed-start=31000 --hz=30
node tests/left-4-ted-balance.cjs --normal --einsatz --nachlauf --all-styles --validation --seed-start=31000 --hz=60

node tools/left-4-ted-offline.cjs
node tools/left-4-ted-offline.cjs --check
node tools/left-4-ted-portraits.cjs --check
python tests/left-4-ted-life.browser.py
python tests/left-4-ted-scenes.browser.py
python tests/left-4-ted-scenes-sound.browser.py
python tests/left-4-ted-scenes-reconnect.browser.py
python tests/left-4-ted-shots.py (Join-Path $env:L4_SHOTS 'Kapitel')
python tests/left-4-ted-places.browser.py (Join-Path $env:L4_SHOTS 'Orte')
python tests/left-4-ted-variations.browser.py
python tests/left-4-ted-specials.browser.py
python tests/left-4-ted-hybrid.browser.py
python tests/left-4-ted.browser.py
```

Für die Bilderpaare der drei Referenzorte vor dem Szenentest `L4_PREVIOUS` auf den alten Projektordner setzen. Für eine zweite Tonprüfung `L4_PAGE` auf die neue Einzeldatei setzen. Vor anderen Proben die jeweilige Variable wieder entfernen.

Für den [Lastvergleich](../tests/left-4-ted-crowd.browser.py) separat `L4_WORLD=1` und `L4_PREVIOUS` auf den gesicherten Projektordner setzen und `python tests/left-4-ted-crowd.browser.py` ausführen. Die [Spielstandprüfung](../tests/left-4-ted-variations.browser.py) erwartet bei gesetztem `L4_PREVIOUS` stattdessen den Pfad zur früheren Offline-Datei. Bei Vergleichsläufen auf ein unbelastetes System achten. Für die Entwicklung die bisherigen Startwerte 30000 bis 30009 einsetzen. Die Startwerte 31000 bis 31009 für die Schlussmessung reservieren.

### Übergabe je Runde

- [x] Geänderte Orte, Dateien und Zuständigkeiten nennen.
- [x] Vorher und nachher dieselben Blickwinkel, Startwerte und Spielweisen vergleichen.
- [x] Für jede neue Szene je eine erfolgreiche Auslösung, eine sichere Auslassung und einen Wiedereinstieg belegen.
- [x] Offene Fehler mit Startwert, Kapitel, Standort und kleinstem reproduzierbaren Ablauf festhalten.
- [x] Festhalten, welche Elemente übernommen, vereinfacht oder zurückgestellt werden. Erst nach der Prüfung als erledigt markieren.
