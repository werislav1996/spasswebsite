# FEHLDRUCK 4.8 · Gegner und Kampf

## Was du im Spiel siehst

- **Waffenmodelle** haben zusätzliche Beschläge, Griffrillen, Visierungen und Details an den Magazinen. Die Dienstwaffen der Wachen nutzen ihre eigenen Modelle auch beim Wechsel auf eine aufgesammelte Waffe.
- **Nachladen** lässt sich an der Waffe und an der Stützhand ablesen. Die Bewegung folgt der verbleibenden Ladezeit der Wache. Auch nach einem Kontrollpunkt passen die sichtbaren Teile zum Ladefortschritt.
- **Trefferreaktionen** unterscheiden sich nach Körperregion und Richtung. Kopf und Schulter reagieren direkt, bei Beintreffern gibt das Standbein später nach. Die erste geduckte Pose berücksichtigt die Höhe der Trefferzonen.
- **Verwundetenhilfe** beginnt bei einer schwer verwundeten Wache mit höchstens 28 Lebenspunkten. Ein einsatzfähiger Kamerad aus der Nähe zieht sie zurück. Erst wenn beide vor der zuletzt bekannten Schusslinie geschützt sind, kann er in 1,15 Sekunden einen Druckverband anlegen. Rauch kann die nötige Zeit verschaffen. Ein neuer Treffer, Feuer oder verlorener Sichtschutz unterbricht die Hilfe. Der Verband beendet die Schonhaltung und verkürzt vorübergehendes Hinken. Lebenspunkte, Munition und dauerhafte Verletzungen bleiben unverändert.
- **Deckungswechsel** berücksichtigen zerstörte Hindernisse, die Belegung durch Kameraden sowie Feuer und Gas. Bei einem Magazinwechsel bleibt die Wache an einem sicheren Platz. Fällt der Schutz weg, prüft sie neue Standorte und verwirft unbrauchbare Laufziele. In SWISSMAN bewertet sie auch, ob Kopf und beide Schultern am Rand einer Deckung geschützt sind.

## Die 13 Dienstwaffen

| Waffen | Erkennbarer Ablauf |
| --- | --- |
| Dienstpistole, Kompaktpistole | Griffmagazin wechseln und Schlitten bewegen |
| Maschinenpistole, Uzi, Karabiner, Präzisionsgewehr, SG 550 | Magazin herausnehmen, neues einsetzen und durchladen |
| AKM | Gebogenes Magazin herauskippen und wieder einhaken |
| Revolver | Trommel ausschwenken, Schnelllader ansetzen und Trommel schliessen |
| Pumpflinte | Patronen einzeln zuführen und Vorderschaft betätigen |
| Doppelflinte | Läufe abkippen und zwei Patronen einlegen |
| Unterhebelrepetierer | Patronen einzeln nachführen und Hebel bewegen |
| Leichtes MG | Deckel öffnen, Gurtkasten wechseln und Deckel schliessen |

## Nachprüfen

Im Verzeichnis `fehldruck` führt `node tests/update48.mjs` die neuen Prüfungen aus. Sie kontrollieren die Gelenke aller 13 Waffen in der 3D-Szene, die Achse der Revolvertrommel, die Reaktionszeiten, das Versorgen unter Rauch, den Abbruch bei Beschuss und das Laden während der Behandlung. Im Hafen durchläuft die KI vier Fälle mit einem zerstörten Regal, einem belegten Platz, Feuer und Gas.

Weitere Prüfungen liegen in `tests/soldaten.mjs`, `tests/werksschutz.mjs`, `tests/dienst-wege.mjs`, `tests/impact-umgebung.mjs` und `tests/swiss-gegnerbewegung.mjs`.

## Geplante Folgeupdates

- **4.9 · Dynamische Spielwelt** umfasst alle 13 Karten, dynamisches Wetter, mehr zerstörbare Umgebung, lebendigere Schauplätze und zusätzliche Umgebungsgeräusche.
- **5.0 · Grafik und Gesamtpolitur** umfasst Beleuchtung und Schatten, Materialien, Explosionen und Partikeleffekte, Optimierungen für schwächere Geräte und einen umfassenden Kampagnentest.
