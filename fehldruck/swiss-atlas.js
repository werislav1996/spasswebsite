import {adlerAtlas} from './swiss-adlerauge-karte.js'
// Verbindliche Raumpläne in Metern. Die räumliche Einbettung und die Verkehrswege liegen in swiss-plan.js.
export const atlas = [
 {
  "id": "swiss01",
  "n": 1,
  "name": "Der erste Schuss",
  "zone": "Zürich · Wohnquartier",
  "time": "Tag I • 22.15 Uhr",
  "intro": "Die Schweiz hat kapituliert. Martin ist hässig. Sein Land ist weg und sein Kater Ted ist in Gefahr.",
  "result": "Ein Lieferwagen trägt dasselbe rote R17-Zeichen wie die Einblendung. Auf der Heckscheibe steht Zürich Flughafen. Martin folgt ihm bis zum Parkdeck des Terminals Nord.",
  "sections": [
   "Wohnküche",
   "Treppe 3. OG",
   "Tiefgarage",
   "Marktplatz",
   "Drucksaal",
   "Lieferhof"
  ],
  "jobs": [
   [
    3,
    "1 am Absatz, 2 kontrollieren nacheinander die Wohnungstüren."
   ],
   [
    5,
    "2 an der Haustür, 2 zwischen Briefkästen und Hof, 1 im Waschraum."
   ],
   [
    6,
    "2 bei den Parkfeldern, 2 auf der Rampe, 2 gehen zur Hofeinfahrt."
   ],
   [
    7,
    "3 am Marktstand, 2 im Café, 2 laufen zwischen Halle und Arkaden."
   ],
   [
    7,
    "2 in der Lieferbucht, 1 zwischen Warenprüfung und Anlieferung, 1 im Torhaus, 1 im Versand und 2 im Drucksaal."
   ],
   [
    5,
    "2 an der Ausfahrtsloge, 2 an der Ausgabe und 1 auf dem Weg zum Lieferhof."
   ]
  ],
  "reserve": [
   [
    2,
    [
     "Nachbarwohnung",
     "Treppe 3. OG"
    ]
   ],
   [
    3,
    [
     "Lieferbucht",
     "Versand",
     "Drucksaal"
    ]
   ],
   [
    3,
    [
     "Seitenstrasse",
     "Einfahrt",
     "Tiefgarage"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 1,
    "rooms": [
     [
      "a",
      "Wohnzimmer",
      0.0,
      0.0,
      6.5,
      4.88
     ],
     [
      "b",
      "Küche",
      6.5,
      0.0,
      4.88,
      4.88
     ],
     [
      "c",
      "Schlafraum",
      11.38,
      0.0,
      3.25,
      4.88
     ],
     [
      "d",
      "Bad",
      14.62,
      0.0,
      4.88,
      4.88
     ],
     [
      "e",
      "Loggia",
      0.0,
      4.88,
      4.06,
      3.25
     ],
     [
      "f",
      "Diele",
      4.06,
      4.88,
      8.12,
      3.25
     ],
     [
      "g",
      "Garderobe",
      12.19,
      4.88,
      4.06,
      3.25
     ],
     [
      "h",
      "Hofstiege",
      16.25,
      4.88,
      3.25,
      8.12
     ],
     [
      "i",
      "Treppenhaus",
      0.0,
      8.12,
      4.88,
      4.88
     ],
     [
      "j",
      "Stockflur",
      4.88,
      8.12,
      6.5,
      4.88
     ],
     [
      "k",
      "Nachbarwohnung",
      11.38,
      8.12,
      4.88,
      4.88
     ]
    ],
    "doors": "af bf cf dg fg ae gh fj ij jk",
    "open": "ab",
    "posts": [
     [
      "i",
      3.9,
      12.03,
      1,
      "1 Wache bleibt am Treppenabsatz. Die Wohnungstür verdeckt ihr zunächst den Blick in die Diele."
     ],
     [
      "j",
      6.01,
      8.94,
      1,
      "1 Soldat liest die Namen an der Klingelleiste und vergleicht sie mit dem Blatt im Flur."
     ],
     [
      "j",
      10.4,
      11.94,
      1,
      "1 Soldat klopft bei der Nachbarin und kehrt zum Kollegen zurück. Beide bleiben ausserhalb der Wohnung."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Wohnküche",
    "Treppe 3. OG",
    "EG · Briefkästen",
    "Gemeinschaftshof",
    "Tiefgarage",
    "Garagenrampe",
    "Tramhalt",
    "Marktplatz",
    "Arkaden",
    "Ladenpassage",
    "Versand",
    "Rollenbahn",
    "Drucksaal",
    "Lieferhof"
   ],
   [
    "Wohnküche",
    "Hoftreppe",
    "Spielhof",
    "Gemeinschaftshof"
   ],
   [
    "Parkfelder",
    "Einkaufshalle",
    "Marktgasse",
    "Marktplatz"
   ],
   [
    "Marktplatz",
    "Tramhalt",
    "Tramquerung",
    "Südtrottoir",
    "Hofdurchfahrt",
    "Hallentor",
    "Werkplatz",
    "Fahrgasse",
    "Gewerbehof",
    "Anlieferung",
    "Seiteneingang",
    "Papierlager",
    "Drucksaal"
   ],
   [
    "Einkaufshalle",
    "Durchfahrt",
    "Haltekante",
    "Tramquerung"
   ],
   [
    "Werkplatz",
    "Instandhaltung",
    "Warenprüfung",
    "Rollenwechsel",
    "Anlieferung"
   ],
   [
    "Versand",
    "Sanitätsraum",
    "Papierlager",
    "Drucksaal",
    "Maschinengang",
    "Personalausgang",
    "Personaltür",
    "Laderampe",
    "Hofausgang",
    "Lieferhof"
   ]
  ]
 },
 {
  "id": "swiss02",
  "n": 2,
  "name": "Ground Zero",
  "zone": "Kloten · Terminal Nord",
  "time": "Tag I • 23.05 Uhr",
  "intro": "Der R17-Wagen entlädt Kulissenteile statt Gepäck. Martin erkennt dieselbe Einrichtung, die hinter dem angeblichen Regierungssprecher zu sehen war. Der abfahrende Produktionsleiter gibt die Richtung vor.",
   "result": "An der Übergabe steht die R17-Studiowand. Der Produktionsleiter flieht im schwarzen Wagen Richtung Luzern. Martin übernimmt den Geländewagen in der Fahrzeughalle.",
  "sections": [
   "Parkdeck",
   "Abflughalle",
   "Sortierhalle",
   "Standplatz",
   "Verladung",
   "Fahrzeughalle"
  ],
  "jobs": [
   [
    5,
    "2 kontrollieren Fahrzeuge an der Ausfahrt, 2 gehen die Parkreihe ab, 1 beim Lift."
   ],
   [
    7,
    "2 an den Schaltern, 2 beobachten die Brücke, 3 wechseln zwischen den Hallen."
   ],
   [
    6,
    "2 am Band, 2 in der Werkstatt, 2 prüfen abgestellte Gepäckwagen."
   ],
   [
    8,
    "2 im leeren Flieger, 3 beim Schlepper, 3 an der Frachtannahme."
   ],
   [
    6,
     "2 im Frachthangar, 2 in der Hangarwerkstatt, 2 zwischen Werkzeugausgabe und Prüfstand West."
   ],
   [
    4,
    "2 am Tor, 2 am abgestellten Geländewagen."
   ]
  ],
  "reserve": [
   [
    3,
    [
     "Zubringer",
     "Vorfahrt",
     "Abflughalle"
    ]
   ],
   [
    3,
    [
     "Schlepperhof",
     "Frachthangar"
    ]
   ],
   [
    4,
    [
     "Busgarage",
      "Busbucht",
     "Vorfeld",
     "Standplatz"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 3,
    "rooms": [
     [
      "a",
      "Abgang",
      0.0,
      0.0,
      11.25,
      11.25
     ],
     [
      "b",
      "Sortierband",
      11.25,
      -4.0,
      25.0,
      15.25
     ],
     [
      "c",
      "Bandaufsicht",
      36.25,
      0.0,
      17.75,
      11.25
     ],
     [
      "d",
      "Zwischenlager",
      -6.0,
      11.25,
      21.0,
      11.25
     ],
     [
      "e",
      "Fahrspur",
      15.0,
      11.25,
      23.25,
      11.25
     ],
     [
      "f",
      "Werkstatt",
      38.25,
      11.25,
      21.0,
      11.25
     ],
     [
      "g",
      "Rücklauf",
      -3.0,
      22.5,
      22.0,
      9.0
     ],
     [
      "h",
      "Gepäckzüge",
      19.0,
      22.5,
      19.25,
      15.0
     ],
     [
      "i",
      "Wartung",
      38.25,
      22.5,
      15.75,
      13.5
     ]
    ],
    "doors": "bc ad cf ef hi fi",
    "open": "ab de be dg gh eh",
    "posts": [
     [
      "b",
      18.0,
      8.78,
      2,
      "2 am laufenden Band. Einer liest die Etiketten, der zweite schiebt einzelne Koffer in den Rücklauf."
     ],
     [
      "f",
      40.95,
      13.5,
      2,
      "2 in der Werkstatt bei einem offenen Motor. Vor dem Alarm bleiben sie beim Werkzeug."
     ],
     [
      "h",
      35.55,
      33.07,
      2,
      "2 prüfen die abgestellten Gepäckzüge. Sie wechseln zwischen vorderem und hinterem Wagen."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Parkdeck",
    "Aufzugskern",
    "Schalter",
    "Abflughalle",
     "Fluggastbrücke",
     "Service B14",
     "Bandebene",
     "Bandwarte",
     "Bandzufuhr",
     "Gepäckabgang",
     "Abgang",
     "Sortierband",
     "Fahrspur",
     "Gepäckzüge",
     "Wartung",
     "Gepäcktunnel",
     "Standplatz",
     "Flieger",
     "Vorfeld",
     "Frachtannahme",
     "Frachtwaage",
    "Frachthangar",
     "Kulisse",
     "Verladehof",
    "Fahrzeughalle"
   ],
   [
    "Parkdeck",
    "Parktreppe",
    "Ankunftshalle",
     "Annahme West",
     "Zwischenlager",
     "Rücklauf",
     "Gepäckzüge",
    "Wartung",
    "Gepäcktunnel",
    "Standplatz",
     "Vorfeldbogen",
     "Geräteausgabe",
     "Werkzeugausgabe",
    "Werkzeuggang",
     "Prüfstand West",
     "Motorenprüfung",
     "Hof Werkdienst",
     "Fahrzeughalle"
    ],
    [
     "Vorfeld",
     "Busausgang",
     "Remisengang",
     "Wartungstor",
     "Hangarwerkstatt",
     "Frachthangar",
     "Kulisse",
     "Verladehof",
    "Fahrzeughalle"
   ]
  ]
 },
 {
  "id": "swiss03",
  "n": 3,
  "name": "Feindliche Übernahme",
  "zone": "Mittelland · Fahrt Richtung Luzern",
  "time": "Tag II • 00.20 Uhr",
  "intro": "Martins Geländewagen trägt noch die Fahrzeugkennung des Flughafens. Auf freier Strecke erkennt er die Wagenkolonne. Der Produktionsleiter trennt sich an einer Raststätte von der Eskorte.",
  "result": "In der Windschutzscheibe des schwarzen Wagens spiegelt sich am Ziel das Licht einer Villa. Martin stellt den Wagen am Waldweg ab. Bei verlorener Sicht bleibt die beleuchtete Einfahrt erkennbar.",
  "sections": [
   "Parkrampe",
   "Tunnelportal",
   "Rasthof",
   "Servicehalle",
   "Werkhof",
   "Waldrand"
  ],
  "jobs": [
   [
    3,
    "1 am Auslass, 2 im bereits abgestellten Verfolger."
   ],
   [
    4,
    "2 im Begleitwagen, 2 unter dem beleuchteten Vordach."
   ],
   [
    6,
    "2 am Eingang, 2 im Gastraum, 2 zwischen Küche und Lieferhof."
   ],
   [
    7,
    "2 auf der Galerie, 3 an den Hebebühnen, 2 am Waschplatz."
   ],
   [
    5,
    "2 bei den Schlüsselnischen, 1 am Tor, 2 kontrollieren den Hof."
   ],
   [
    3,
    "2 im langsameren Begleitwagen, 1 im Pförtnerhaus am Waldweg."
   ]
  ],
  "reserve": [
   [
    2,
    [
     "Querstrasse",
     "Tunnelportal"
    ]
   ],
   [
    3,
    [
     "Reisebus",
     "Parkfelder",
     "Rasthof"
    ]
   ],
   [
    2,
    [
     "Schichtbüro",
     "Küche",
     "Werkgrube",
     "Servicehalle"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 3,
    "rooms": [
     [
      "a",
      "Parkfelder",
      0.0,
      0.0,
      10.0,
      7.5
     ],
     [
      "b",
      "Windfang",
      10.0,
      0.0,
      6.0,
      7.5
     ],
     [
      "c",
      "Café",
      16.0,
      -2.0,
      12.5,
      9.5
     ],
     [
      "d",
      "WC",
      28.5,
      0.0,
      7.5,
      7.5
     ],
     [
      "e",
      "Busbucht",
      -4.0,
      7.5,
      13.0,
      9.0
     ],
     [
      "f",
      "Gastraum",
      9.0,
      7.5,
      15.0,
      9.0
     ],
     [
      "g",
      "Küche",
      24.0,
      7.5,
      12.0,
      9.0
     ],
     [
      "h",
      "Schichtbüro",
      0.0,
      16.5,
      8.0,
      7.5
     ],
     [
      "i",
      "Leergut",
      8.0,
      16.5,
      9.0,
      6.5
     ],
     [
      "j",
      "Lieferflur",
      17.0,
      16.5,
      10.0,
      7.5
     ],
     [
      "k",
      "Lieferhof",
      27.0,
      16.5,
      9.0,
      7.5
     ]
    ],
    "doors": "bc cd ef fg fj gj hi ij",
    "open": "ab ae bf cf gk jk",
    "posts": [
     [
      "b",
      10.65,
      1.8,
      2,
      "2 kontrollieren am Eingang die ankommenden Fahrzeuge. Vom Parkplatz sieht man ihre Silhouetten hinter Glas."
     ],
     [
      "f",
      13.5,
      14.7,
      2,
      "2 trinken im Gastraum Kaffee. Die Fensterbank gibt den Blick auf die Busbucht frei."
     ],
     [
      "g",
      34.2,
      14.1,
      2,
      "2 bringen Kisten aus der Küche in den Lieferhof und gehen durch den Lieferflur zurück."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Parkrampe",
    "Zubringer",
    "Viadukt",
    "Tunnelportal",
    "Galerie",
    "Uferstrasse",
    "Rasthof",
    "Servicehalle",
    "Waschplatz",
    "Werkhof",
    "Landstrasse",
    "Waldrand"
   ],
   [
    "Zubringer",
    "Uferstrasse",
    "Rasthof"
   ],
   [
    "Rasthof",
    "Küche",
    "Werkgrube",
    "Werkhof"
   ],
   [
    "Werkhof",
    "Obstgarten",
    "Waldrand"
   ]
  ]
 },
 {
  "id": "swiss04",
  "n": 4,
  "name": "Stille Nacht",
  "zone": "Meggen · Villa am See",
  "time": "Tag II • 02.17 Uhr",
  "intro": "Der Produktionsleiter hat das Haus eben verlassen. Aus dem Haus ertönt dieselbe Kapitulationsmeldung wie in Zürich. Bei der zweiten Wiederholung bricht der Sprecher mitten im Satz ab. Jemand ruft «Noch einmal».",
  "result": "Martins Kamera hat die Fälschung festgehalten. Der Produzent ist mit der Sendekopie unterwegs nach Luzern. Sein zweites Boot liegt am Badesteg.",
  "sections": [
   "Waldtor",
   "Doppelgarage",
   "Wohnküche",
   "Bibliothek",
   "Aufnahmestudio",
   "Badesteg"
  ],
  "jobs": [
   [
    2,
    "1 raucht am Gästeplatz, 1 geht zwischen Rosenbeet und Pergola."
   ],
   [
    3,
    "1 beim Kofferraum, 1 im Waschraum, 1 kontrolliert die Kellertreppe."
   ],
   [
    4,
    "2 sprechen in der Küche, 1 sitzt beim TV, 1 telefoniert draussen."
   ],
   [
    3,
    "1 liest, 1 läuft zwischen Bad und Galerie, 1 steht am Dachaufgang."
   ],
   [
    3,
    "1 am Mischpult, 2 Begleiter des Produzenten im Aufnahmeraum."
   ],
   [
    2,
    "1 schaut am Pool auf den See, 1 kontrolliert die Gartenpforte."
   ]
  ],
  "reserve": [
   [
    1,
    [
     "Pförtnerloge",
     "Gästeplatz",
     "Gartenstiege",
     "Vorraum",
     "Waschraum",
     "Kellertreppe",
     "Wohnküche"
    ]
   ],
   [
    2,
    [
     "Gästezimmer",
     "OG · Galerie",
     "Bibliothek"
    ]
   ],
   [
    2,
    [
     "Bootshaus",
     "Seeweg",
     "Badesteg"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 2,
    "rooms": [
     [
      "a",
      "Haupttreppe",
      0.0,
      0.0,
      6.0,
      5.0
     ],
     [
      "b",
      "Keller",
      6.0,
      0.0,
      6.0,
      5.0
     ],
     [
      "c",
      "Haustechnik",
      12.0,
      0.0,
      7.0,
      5.0
     ],
     [
      "d",
      "Diensttreppe",
      19.0,
      0.0,
      5.0,
      5.0
     ],
     [
      "e",
      "Doppelgarage",
      0.0,
      5.0,
      12.0,
      11.0
     ],
     [
      "f",
      "Waschraum",
      12.0,
      5.0,
      7.0,
      6.0
     ],
     [
      "g",
      "Vorraum",
      19.0,
      5.0,
      5.0,
      6.0
     ],
     [
      "h",
      "Vorrat",
      12.0,
      11.0,
      7.0,
      4.1
     ],
     [
      "i",
      "Gartenstiege",
      19.0,
      11.0,
      5.0,
      5.0
     ]
    ],
    "doors": "ea eb ab bc cf ef fg dg fh gi",
    "open": "",
    "posts": [
     [
      "e",
      4.0,
      14.9,
      1,
      "1 räumt den Kofferraum des schwarzen Autos aus. Er schaut nur beim Schliessen des Deckels zur Rampe."
     ],
     [
      "f",
      13.0,
      6.1,
      1,
      "1 sortiert die nassen Jacken. Die Maschine läuft bereits, ihr Schleudergang überdeckt kurze Geräusche."
     ],
     [
      "d",
      20.2,
      3.8,
      1,
      "1 pendelt zwischen Diensttreppe und Vorraum. Er bleibt auf derselben Treppe, bis er etwas hört."
     ]
    ]
   },
   {
    "phase": 3,
    "rooms": [
     [
      "a",
      "Haupttreppe",
      0.0,
      0.0,
      6.0,
      5.0
     ],
     [
      "b",
      "Entrée",
      6.0,
      0.0,
      6.0,
      5.0
     ],
     [
      "c",
      "Speisekammer",
      12.0,
      0.0,
      7.0,
      5.0
     ],
     [
      "d",
      "Diensttreppe",
      19.0,
      0.0,
      5.0,
      5.0
     ],
     [
      "e",
      "Wohnzimmer",
      0.0,
      5.0,
      8.0,
      7.0
     ],
     [
      "f",
      "Esszimmer",
      8.0,
      5.0,
      7.0,
      7.0
     ],
     [
      "g",
      "Wohnküche",
      15.0,
      5.0,
      9.0,
      7.0
     ],
     [
      "h",
      "Terrasse",
      0.0,
      12.0,
      9.0,
      4.0
     ],
     [
      "i",
      "Wintergarten",
      9.0,
      12.0,
      10.0,
      5.25
     ],
     [
      "j",
      "Gartenstiege",
      19.0,
      12.0,
      5.0,
      4.0
     ]
    ],
    "doors": "be cg dg fg gi ij",
    "open": "ab bf ef eh fi hi",
    "posts": [
     [
      "g",
      19.5,
      6.3,
      2,
      "2 besprechen in der Küche den nächsten Dreh. Die eine Person geht zur Speisekammer und kommt mit Gläsern zurück."
     ],
     [
      "e",
      2.0,
      10.4,
      1,
      "1 schaut die Wiederholung im Wohnzimmer. Die Stimme aus dem TV ist schon auf der Treppe hörbar."
     ],
     [
      "h",
      6.9,
      14.8,
      1,
      "1 telefoniert im Freien. Er läuft von der Terrassentür bis ans Ende der Fensterfront und zurück."
     ]
    ]
   },
   {
    "phase": 4,
    "rooms": [
     [
      "a",
      "Haupttreppe",
      0.0,
      0.0,
      6.0,
      5.0
     ],
     [
      "b",
      "Familienbad",
      6.0,
      0.0,
      6.0,
      5.0
     ],
     [
      "c",
      "Elternzimmer",
      12.0,
      0.0,
      7.0,
      5.0
     ],
     [
      "d",
      "Diensttreppe",
      19.0,
      0.0,
      5.0,
      5.0
     ],
     [
      "e",
      "Galerie",
      0.0,
      5.0,
      19.0,
      4.0
     ],
     [
      "f",
      "Dachaufgang",
      19.0,
      5.0,
      5.0,
      4.0
     ],
     [
      "g",
      "Gästezimmer",
      0.0,
      9.0,
      8.5,
      7.0
     ],
     [
      "h",
      "Bibliothek",
      8.5,
      9.0,
      10.5,
      7.0
     ],
     [
      "i",
      "Balkon",
      19.0,
      9.0,
      5.0,
      6.0
     ]
    ],
    "doors": "ae be ce df eg eh hi fi",
    "open": "ef",
    "posts": [
     [
      "h",
      10.0,
      14.7,
      1,
      "1 liest bei eingeschalteter Lampe am Bücherregal. Sein Blick geht erst hoch, wenn sich die Tür bewegt oder ein Geräusch auffällt."
     ],
     [
      "e",
      5.5,
      6.1,
      1,
      "1 wechselt zwischen Bad und Galerie. Das Parkett vor der Zimmertür knarrt hörbar."
     ],
     [
      "f",
      22.8,
      8.1,
      1,
      "1 steht vor der Treppe des Studios. Bei Geräuschen im Dachgeschoss geht er die Stufen hinauf."
     ]
    ]
   },
   {
    "phase": 5,
    "rooms": [
     [
      "a",
      "Kofferboden",
      0.0,
      0.0,
      5.0,
      5.0
     ],
     [
      "b",
      "Schnitt",
      5.0,
      0.0,
      8.0,
      5.0
     ],
     [
      "c",
      "Dachflur",
      13.0,
      0.0,
      6.0,
      5.0
     ],
     [
      "d",
      "Diensttreppe",
      19.0,
      0.0,
      5.0,
      5.0
     ],
     [
      "e",
      "Kostüm",
      0.0,
      5.0,
      5.5,
      7.0
     ],
     [
      "f",
      "Regie",
      5.5,
      5.0,
      8.5,
      7.0
     ],
     [
      "g",
      "Aufnahmeraum",
      14.0,
      5.0,
      10.0,
      7.0
     ],
     [
      "h",
      "Requisite",
      0.0,
      12.0,
      9.0,
      3.5
     ],
     [
      "i",
      "Seitengang",
      9.0,
      12.0,
      10.0,
      4.0
     ],
     [
      "j",
      "Aussentreppe",
      19.0,
      12.0,
      5.0,
      4.0
     ]
    ],
    "doors": "ab bc cd ae bf cg ef fg eh fi gi hi ij",
    "open": "",
    "posts": [
     [
      "f",
      8.0,
      10.9,
      1,
      "1 sitzt am Mischpult. Er hört über Kopfhörer die Tonspur und bemerkt Bewegungen hinter der Scheibe."
     ],
     [
      "g",
      16.0,
      6.4,
      1,
      "1 Begleiter steht neben der Studiotür. Von hier aus erreicht er den Gang, ohne die Regie zu kreuzen."
     ],
     [
      "g",
      22.8,
      10.5,
      1,
      "1 Begleiter kontrolliert die Attrappe. Der Produzent ist bereits im Boot auf dem Weg nach Luzern."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Waldtor",
    "Garagenrampe",
    "Doppelgarage",
    "Waschraum",
    "Kellertreppe",
    "Wohnküche",
    "Esszimmer",
    "Entrée",
    "Haupttreppe",
    "Bibliothek",
    "Dachflur",
    "Aufnahmestudio",
    "Aussentreppe",
    "Badesteg"
   ],
   [
    "Waldtor",
    "Heckenweg",
    "Gästeplatz",
    "Gartenstiege",
    "Wintergarten"
   ],
   [
    "Doppelgarage",
    "Haupttreppe",
    "Entrée",
    "Galerie",
    "Bibliothek"
   ],
   [
    "Wohnküche",
    "Diensttreppe",
    "Dachflur",
    "Schnittplatz",
    "Regie"
   ],
   [
    "Aufnahmestudio",
    "Dachflur",
    "Diensttreppe",
    "Galerie",
    "Bibliothek",
    "Haupttreppe",
    "Wohnzimmer",
    "Terrasse",
    "Poolrand",
    "am Bootshaus vorbei",
    "Seeweg",
    "Badesteg"
   ]
  ]
 },
 {
  "id": "swiss05",
  "n": 5,
  "name": "Die letzte Brücke",
  "zone": "Luzern · Altstadt und Reuss",
  "time": "Tag II • 04.05 Uhr",
  "intro": "Die Sendung läuft über einen mobilen Bildwagen am Fluss. Martin kann dort die ungekürzte Aufnahme einspeisen. Der Gegner versucht, den Wagen vor der Übertragung abzuschleppen.",
  "result": "Die erste Gegendarstellung geht auf Sendung, wird aber aus dem Gebirge überlagert. Auf dem Kontrollmonitor erscheint ein Bild vom Pass. Am anderen Ufer steht der automatisch fliegende Kameraheli des Konzerns bereit.",
  "sections": [
   "Ufertreppe",
   "Kornmarkt",
   "Alte Markthalle",
   "Bildwagen",
   "Zollhalle",
   "Seehangar"
  ],
  "jobs": [
   [
    4,
    "2 am Bootssteg, 2 kontrollieren die Arkaden."
   ],
   [
    6,
    "2 am Brunnen, 2 in der Backstube, 2 drehen eine Marktrunde."
   ],
   [
    6,
    "3 an den Marktständen, 1 im Kühlgang, 2 an der Rampe."
   ],
   [
    5,
    "2 im Fahrerhaus des Bildwagens, 2 am Brückenkopf, 1 am Geländer."
   ],
   [
    4,
    "2 an der Zollhalle, 2 am Kehrplatz. Die vorhandenen Gruppen rücken nach."
   ],
   [
    5,
    "2 am Perrondach, 1 im Empfang, 2 laufen am Kai entlang."
   ]
  ],
  "reserve": [
   [
    3,
    [
     "Busrondell",
     "Arkaden",
     "Kornmarkt"
    ]
   ],
   [
    3,
    [
     "Materialraum",
     "Hallenstiege",
     "Brückenbogen",
     "Bildwagen"
    ]
   ],
   [
    4,
    [
     "Abschlepphof",
     "Brückenkopf",
     "Bildwagen"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 4,
    "rooms": [
     [
      "a",
      "Hallenstiege",
      0.0,
      0.0,
      14.0,
      10.0
     ],
     [
      "b",
      "Brückenbogen",
      14.0,
      -3.0,
      18.0,
      13.0
     ],
     [
      "c",
      "Ufertreppe",
      32.0,
      0.0,
      16.0,
      10.0
     ],
     [
      "d",
      "Brückenkopf",
      -3.0,
      10.0,
      17.0,
      12.0
     ],
     [
      "e",
      "Bildwagen",
      14.0,
      10.0,
      20.0,
      12.0
     ],
     [
      "f",
      "Kehrplatz",
      34.0,
      10.0,
      14.0,
      12.0
     ],
     [
      "g",
      "Zufahrt",
      0.0,
      22.0,
      12.0,
      10.0
     ],
     [
      "h",
      "Geländer",
      12.0,
      22.0,
      21.0,
      11.0
     ],
     [
      "i",
      "Kaiweg",
      33.0,
      22.0,
      15.0,
      10.0
     ]
    ],
    "doors": "",
    "open": "ab bc ad cf be de ef dg eh hi fi",
    "posts": [
     [
      "e",
      19.0,
      12.2,
      2,
      "2 im Fahrerhaus des Bildwagens. Sie versuchen, den Wagen fahrbereit zu machen. Ein offenes Fenster lässt das Gespräch nach aussen dringen."
     ],
     [
      "d",
      2.8,
      18.8,
      2,
      "2 am Brückenkopf halten die Zufahrt zum Abschlepphof frei. Der Lastwagen ist durch den Bogen sichtbar."
     ],
     [
      "h",
      30.8,
      29.4,
      1,
      "1 geht am Geländer entlang. Beim Ruf aus der Kabine dreht er um und kehrt zur Hecktür zurück."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Ufertreppe",
    "Arkaden",
    "Kornmarkt",
    "Laubengang",
    "Alte Markthalle",
    "Laderampe",
    "Ufergang",
    "Kopfsteinplatz",
    "Brückenbogen",
    "Bildwagen",
    "Kehrplatz",
    "Zollhalle",
    "Hangarrampe",
    "Seehangar"
   ],
   [
    "Ufertreppe",
    "Bäckergasse",
    "Kornmarkt"
   ],
   [
    "Kornmarkt",
    "Bäckergasse",
    "Hallenstiege",
    "Brückenbogen"
   ],
   [
    "Bildwagen",
    "Brückenkopf",
    "Schiffskai",
    "Hangarrampe",
    "Seehangar"
   ]
  ]
 },
 {
  "id": "swiss06",
  "n": 6,
  "name": "Tiefschlag",
  "zone": "Vierwaldstättersee · Seeflugplatz",
  "time": "Tag II • 05.10 Uhr",
  "intro": "Der Kameraheli des Konzerns ist ein schwer umgebauter Pave Low. Sein Autopilot kennt die Route zur Werft. Martin bedient zuerst die Minigun an der rechten Tür. Vor dem Kap wechselt er nach vorn, um den Nachschub zwischen den beiden Häfen abzufangen.",
  "result": "Am Landeplatz wird der Transport zur Bergstation beladen. Martins Kamera hat die Kennfarbe der Lastwagen erfasst. Er folgt dem Transport bis zum unteren Ende der Schlucht.",
  "sections": [
   "Flughalle",
   "Seeausflug",
   "Steilufer",
   "Landefeld",
   "Werfthalle",
   "Transporthof"
  ],
  "jobs": [
   [
    5,
    "2 am Innentor, 1 im Flugstand, 2 gehen das Startfeld ab."
   ],
   [
    18,
    "4 auf den beiden ersten Booten, 3 auf der Patrouille an der Aussenpier, 2 im Begleitheli, 4 beim Lastwagen und der Ablösung, 5 zwischen Waage und Kran."
   ],
   [
    22,
    "6 auf dem ablegenden Boot, bei der Rampe und im Uferfahrzeug. 3 sichern den Seitenarm, 4 kommen im Transportheli, 4 mit Radpanzer und Streife, 5 bewachen die Werft."
   ],
   [
    5,
    "2 beim Aussentor, 2 an der Kaimauer, 1 am Landefeld."
   ],
   [
    6,
    "3 beim Boot, 1 am Hallenkran, 2 auf dem Steg."
   ],
   [
    4,
    "2 am Fuhrpark, 2 kontrollieren die Unterführung."
   ]
  ],
  "reserve": [
   [
    3,
    [
     "Bootshaus",
     "Schilfufer",
     "Seearm",
     "Seeausflug"
    ]
   ],
   [
    3,
    [
     "Fährrampe",
     "Kaimauer",
     "Landefeld"
    ]
   ],
   [
    2,
    [
     "Schichtbüro",
     "Unterführung",
     "Transporthof"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 5,
    "rooms": [
     [
      "a",
      "Stegaufgang",
      0.0,
      0.0,
      11.0,
      15.0
     ],
     [
      "b",
      "Hallensteg",
      11.0,
      0.0,
      36.0,
      15.0
     ],
     [
      "c",
      "Abstieg",
      47.0,
      0.0,
      13.0,
      15.0
     ],
     [
      "d",
      "Kranstand",
      -3.0,
      15.0,
      14.0,
      15.0
     ],
     [
      "e",
      "Boot auf Böcken",
      11.0,
      15.0,
      36.0,
      15.0
     ],
     [
      "f",
      "Werkbank",
      47.0,
      15.0,
      16.0,
      15.0
     ],
     [
      "g",
      "Umkleide",
      0.0,
      30.0,
      15.0,
      8.0
     ],
     [
      "h",
      "Fahrweg",
      15.0,
      30.0,
      32.5,
      14.0
     ],
     [
      "i",
      "Hoftor",
      47.5,
      30.0,
      12.5,
      10.0
     ]
    ],
    "doors": "ad dg gh",
    "open": "ab bc cf de ef eh fi hi",
    "posts": [
     [
      "e",
      22.5,
      27.0,
      3,
      "3 am Boot entfernen die Stützen. Sie wechseln von der Bugseite zu den Werkzeugen und wieder zurück."
     ],
     [
      "d",
      3.0,
      17.5,
      1,
      "1 am Kranstand hat durch die hohen Scheiben Sicht auf das Hallentor. Er reagiert auf den Ton der Landung."
     ],
     [
      "b",
      42.0,
      3.75,
      2,
      "2 kontrollieren den oberen Steg. An der Abstiegstreppe lassen sie sich gegenseitig passieren."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Flughalle",
    "Startfeld",
    "Seeausflug",
    "Seearm",
    "Felsnase",
    "Steilufer",
    "Landekurve",
    "Hafenbecken",
    "Querkurs",
    "Landefeld",
    "Aussentor",
    "Hallensteg",
    "Werfthalle",
    "Transporthof"
   ],
   [
    "Flughalle",
    "Flugstand",
    "Seeausflug"
   ],
   [
    "Landefeld",
    "Aussentor",
    "Unterführung",
    "Transporthof"
   ]
  ]
 },
 {
  "id": "swiss07",
  "n": 7,
  "name": "Teufelsbrücke",
  "zone": "Schöllenen · Teufelsbrücke",
  "time": "Tag II • 07.35 Uhr",
  "intro": "Unterhalb der Schlucht lässt die Kolonne einen defekten Lastwagen zurück. Aus der Führerkabine sieht Martin die gleichen Wagen weit über sich wieder. Seine Route kreuzt die Serpentinen, während der Verkehr langsam höher steigt.",
  "result": "Die Lastwagen verschwinden im Tor von Sonnrain. Martin folgt ihnen in den überdachten Vorhof. Hinter der Mauer quietschen Räder auf Schienen. Ein beleuchteter Wegweiser zeigt zur Werksbahn.",
  "sections": [
   "Unteres Portal",
   "Strassengalerie",
   "Treppenturm",
   "Steinbrücke",
   "Steig",
   "Festungstor"
  ],
  "jobs": [
   [
    4,
    "2 inspizieren den Laster, 2 laufen vom Portal zum Bauhof."
   ],
   [
    6,
    "2 am Galerieeingang, 2 im Stollen, 2 laufen an den Fenstern entlang."
   ],
   [
    5,
    "2 am Turmfuss, 2 auf dem Mittelpodest, 1 am Felsgang."
   ],
   [
    7,
    "3 an der Brücke, 2 auf dem Felsband, 2 an der Kehre."
   ],
   [
    6,
    "2 im Galerieraum, 2 am Steig, 2 gehen zum Wendeplatz."
   ],
   [
    5,
    "2 im Pförtnerhaus, 2 an der Torhalle, 1 auf dem Rückweg zur Hütte."
   ]
  ],
  "reserve": [
   [
    2,
    [
     "Werkbude",
     "Felsgang",
     "Treppenturm"
    ]
   ],
   [
    3,
    [
     "Parktasche",
     "Kehre",
     "Steinbrücke"
    ]
   ],
   [
    3,
    [
     "Bauhütte",
     "Wendeplatz",
     "Festungstor"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 3,
    "rooms": [
     [
      "a",
      "Alte Strasse",
      0.0,
      0.0,
      8.75,
      7.5
     ],
     [
      "b",
      "Unterer Lauf",
      8.75,
      0.0,
      10.0,
      7.5
     ],
     [
      "c",
      "Fensternische",
      18.75,
      -2.0,
      11.25,
      9.5
     ],
     [
      "d",
      "Materiallager",
      -2.0,
      7.5,
      11.5,
      6.25
     ],
     [
      "e",
      "Mittelpodest",
      9.5,
      7.5,
      10.5,
      6.25
     ],
     [
      "f",
      "Oberer Lauf",
      20.0,
      7.5,
      10.0,
      6.25
     ],
     [
      "g",
      "Werkbude",
      0.0,
      13.75,
      8.0,
      6.25
     ],
     [
      "h",
      "Felsgang",
      8.0,
      13.75,
      12.0,
      8.0
     ],
     [
      "i",
      "Brückenansatz",
      20.0,
      13.75,
      10.0,
      6.25
     ]
    ],
    "doors": "ad de eh gh",
    "open": "ab bc be cf ef hi fi",
    "posts": [
     [
      "a",
      6.88,
      1.38,
      2,
      "2 am Turmfuss prüfen das liegen gebliebene Fahrzeug. Im Strassenfenster sind die beiden bereits vom Bauhof aus sichtbar."
     ],
     [
      "e",
      11.25,
      12.12,
      2,
      "2 ruhen auf dem breiten Podest. Einer tritt an die Öffnung zur Schlucht und kehrt zum Geländer zurück."
     ],
     [
      "h",
      18.25,
      18.38,
      1,
      "1 bringt Werkzeug aus der Bude an den Brückenansatz. Seine Schritte hallen vor ihm durch den Gang."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Unteres Portal",
    "Strassengalerie",
    "Alte Strasse",
    "Treppenturm",
    "Steinbrücke",
    "Kanzel",
    "Obere Galerie",
    "Steig",
    "Wendeplatz",
    "Festungstor"
   ],
   [
    "Unteres Portal",
    "Bauhof",
    "Stollen",
    "Strassengalerie"
   ],
   [
    "Treppenturm",
    "Felsgang",
    "an der Werkbude vorbei",
    "Felsbank",
    "Steinbrücke"
   ],
   [
    "Steinbrücke",
    "Kehre",
    "Obere Galerie",
    "Festungstor"
   ]
  ]
 },
 {
  "id": "swiss08",
  "n": 8,
  "name": "Réduit",
  "zone": "Gotthard · Festung Sonnrain",
  "time": "Tag II • 09.00 Uhr",
  "intro": "Die Festung ist zu einem mobilen Fernsehwerk umgebaut worden. Im Inneren wird klar, weshalb die Aufnahmen vorproduziert wurden. Ein zweiter Film soll morgen die Machtübergabe in Bern zeigen.",
  "result": "Martin sieht den Abtransport der Filmcrew zu einem hoch gelegenen Hotel. Die obere Ausfahrt des alten Lastenlifts führt zur Bergstation. Oberhalb des Passes führt der Weg ins verschneite Dorf.",
  "sections": [
   "Fahrzeughalle",
   "Kantine",
   "Schlaftrakt",
   "Maschinenhalle",
   "Regie",
   "Bergportal"
  ],
  "jobs": [
   [
    6,
    "2 bei der Einfahrt, 2 unter der Prüfbühne, 2 an der Werkstattannahme."
   ],
   [
    6,
    "3 bei der Essensausgabe, 1 im Materialgang, 2 laufen durch die Schleuse."
   ],
   [
    6,
    "2 beim Bettenraum, 2 im Sanitätsflur, 2 im Liftvorraum."
   ],
   [
    7,
    "2 am Wasserwerk, 3 bei den Maschinen, 2 gehen die Brücke ab."
   ],
   [
    6,
    "2 am Schaltgang, 2 in der Regie, 2 im Filmarchiv."
   ],
   [
    5,
    "2 an der Liftanzeige, 1 am Tor, 2 gehen zum Notaufgang."
   ]
  ],
  "reserve": [
   [
    2,
    [
     "Fahrdienst",
     "Druckschleuse",
     "Kantine"
    ]
   ],
   [
    3,
    [
     "Pumpenraum",
     "Wasserwerk",
     "Maschinenhalle"
    ]
   ],
   [
    3,
    [
     "Schichtzimmer",
     "Nottreppe",
     "Schnittplatz",
     "Filmarchiv",
     "Regie"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 4,
    "rooms": [
     [
      "a",
      "Wasserwerk",
      -3.0,
      -1.0,
      13.0,
      10.5
     ],
     [
      "b",
      "Wartungsbrücke",
      10.0,
      3.0,
      28.0,
      6.5
     ],
     [
      "c",
      "Abgang",
      38.0,
      -1.0,
      10.0,
      10.5
     ],
     [
      "d",
      "Pumpenraum",
      -6.0,
      9.5,
      16.0,
      12.5
     ],
     [
      "e",
      "Maschinensaal",
      10.0,
      9.5,
      28.0,
      12.5
     ],
     [
      "f",
      "Schaltnische",
      38.0,
      9.5,
      13.0,
      12.5
     ],
     [
      "g",
      "Kabelgang",
      0.0,
      22.0,
      9.0,
      10.0
     ],
     [
      "h",
      "Montageweg",
      9.0,
      22.0,
      23.0,
      7.0
     ],
     [
      "i",
      "Schaltgang",
      32.0,
      22.0,
      16.0,
      10.0
     ]
    ],
    "doors": "gd da cf",
    "open": "gh ab bc fe eh hi fi",
    "posts": [
     [
      "a",
      2.6,
      2.2,
      2,
      "2 beim Wasserwerk vergleichen Anzeigen. Das kleine Sichtfenster zeigt den angrenzenden Pumpenraum."
     ],
     [
      "e",
      32.0,
      19.6,
      3,
      "3 an den Maschinen bei einem offenen Gehäuse. Einer geht in regelmässigen Abständen zur Schaltnische."
     ],
     [
      "b",
      16.0,
      7.6,
      2,
      "2 laufen über die Brücke. Der Abgang führt tatsächlich an die Stirnseite des Maschinenraums."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Fahrzeughalle",
    "Prüfstand",
    "Kantine",
    "Druckschleuse",
    "Grossküche",
    "Schlaftrakt",
    "Liftvorraum",
    "Kabelgang",
    "Maschinenhalle",
    "Schaltgang",
    "Regie",
    "Lastenlift",
    "Bergportal"
   ],
   [
    "Fahrzeughalle",
    "Werkstatt",
    "Materialgang",
    "Kantine"
   ],
   [
    "Kantine",
    "Materialgang",
    "Werkstatt",
    "Servicetreppe",
    "Kabelgang",
    "Maschinenhalle"
   ],
   [
    "Maschinenhalle",
    "Schaltgang",
    "Nottreppe",
    "Schnittplatz",
    "Filmarchiv",
    "Bergportal"
   ]
  ]
 },
 {
  "id": "swiss09",
  "n": 9,
  "name": "Weisser Tod",
  "zone": "Oberalp und Haslital · Passroute",
  "time": "Tag II • 14.30 Uhr",
  "intro": "Im Berghotel bereitet der Produktionsleiter seinen Abflug vor. Von der Gondel aus erkennt Martin den schwarzen Wagen und zwei identische Helikopter. Einer folgt dem anderen automatisch für Luftaufnahmen.",
  "result": "Die Flugroute endet bei einem Flugplatz im Seitental. Martin setzt am Rand des Platzes auf. Die Nacht fällt während der zeitlich gerafften Annäherung.",
  "sections": [
   "Dorfplatz",
   "Talstation",
   "Bergstation",
   "Hotelbar",
   "Helideck",
   "Talflug"
  ],
  "jobs": [
   [
    6,
    "2 an den Mietskiern, 2 an der Buskehre, 2 laufen zwischen Platz und Hinterhof."
   ],
   [
    4,
    "1 am Ticketschalter, 1 im Skikeller, 2 im Pistenwerk."
   ],
   [
    4,
    "2 am oberen Bahnsteig, 1 am Glasgang, 1 kontrolliert die Stationshalle."
   ],
   [
    7,
    "2 am Empfang, 3 im Barraum, 2 wechseln zwischen Suite und Terrasse."
   ],
   [
    4,
    "2 im abhebenden Heli, 2 am gegenüberliegenden Terrassenrand."
   ],
   [
    6,
    "Je 2 in zwei Pistenfahrzeugen, 2 an der oberen Landebucht."
   ]
  ],
  "reserve": [
   [
    3,
    [
     "Skibus",
     "Buskehre",
     "Gasthaus",
     "Talstation"
    ]
   ],
   [
    2,
    [
     "Betriebsraum",
     "Bergperron",
     "Bergstation"
    ]
   ],
   [
    2,
    [
     "Landepiste",
     "Waldkante",
     "Gebirgskamm",
     "Talflug"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 4,
    "rooms": [
     [
      "a",
      "Glasgang",
      0.0,
      0.0,
      9.0,
      7.5
     ],
     [
      "b",
      "Empfang",
      9.0,
      -1.0,
      13.0,
      8.5
     ],
     [
      "c",
      "Dachtreppe",
      22.0,
      0.0,
      14.0,
      7.5
     ],
     [
      "d",
      "Garderobe",
      0.0,
      7.5,
      7.5,
      9.0
     ],
     [
      "e",
      "Hotelbar",
      7.5,
      7.5,
      16.0,
      9.0
     ],
     [
      "f",
      "Zimmerflur",
      23.5,
      7.5,
      16.5,
      9.0
     ],
     [
      "g",
      "Frühstück",
      -4.0,
      16.5,
      13.0,
      7.5
     ],
     [
      "h",
      "Terrasse",
      9.0,
      16.5,
      15.0,
      10.0
     ],
     [
      "i",
      "Suite",
      24.0,
      16.5,
      12.0,
      7.5
     ]
    ],
    "doors": "ad cf dg gh fi hi",
    "open": "ab bc be de ef eh",
    "posts": [
     [
      "b",
      12.0,
      5.7,
      2,
      "2 am Empfang legen die Rechnungsmappen zurück. Von der Gondel ist die beleuchtete Rezeption schon hinter dem Glasgang zu sehen."
     ],
     [
      "e",
      20.7,
      9.15,
      3,
      "3 im Barraum. Zwei sitzen am Tisch, einer wechselt zur Frühstücksausgabe. Die Tür zur Küche öffnet sich beim Durchgang."
     ],
     [
      "i",
      34.05,
      22.2,
      2,
      "2 tragen Gepäck von der Suite zur Terrasse. Bei Alarm nutzen sie je nach Standort die nächste echte Tür."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Dorfplatz",
    "Skiverleih",
    "Talstation",
    "Bergperron",
    "Bergstation",
    "Glasgang",
    "Empfang",
    "Hotelbar",
    "Dachgarten",
    "Helideck",
    "Talflug"
   ],
   [
    "Dorfplatz",
    "Gasthaus",
    "Talstation"
   ],
   [
    "Bergstation",
    "Hoteltreppe",
    "Empfang",
    "Helideck"
   ]
  ]
 },
 {
  "id": "swiss10",
  "n": 10,
  "name": "Schwarzer Himmel",
  "zone": "Haslital · Flugplatz Schattenried",
  "time": "Tag II • 21.15 Uhr",
  "intro": "Der Konzern bringt den Bildwagen Richtung Thun. Auf dem Flugplatz Schattenried sitzt die Bodencrew fest. Martin übernimmt die Fernstation der AC-130. Er schützt die Crew auf dem Weg zum Westhangar, dann muss er den Gegenangriff und das Geleit auf der Talstrasse abfangen.",
  "result": "Der Bildwagen ist Richtung Thun unterwegs. Martin folgt seiner Spur über die Talstrasse.",
  "sections": [
   "Waldrand",
   "Westhangar",
   "Fernstation",
   "Luftbild West",
   "Luftbild Süd",
   "Fahrzeugausgang"
  ],
  "jobs": [
   [
    5,
    "2 an der Hütte, 1 am Hallentor, 2 laufen am Zaun entlang."
   ],
   [
    7,
    "3 in der Werkbucht, 2 an der Treppe, 2 am Rollweg."
   ],
   [
    4,
    "1 im Ruheraum, 1 vor der Konsole, 2 im Verbindungsgang."
   ],
   [
    33,
    "6 beim Hofbus, am Rollweg und im Tankhof. 10 in zwei Transportern, 9 in Schützenpanzer, Begleitheli, Streifenwagen und Lastwagen. 8 sichern das Vorfeld."
   ],
   [
    9,
    "3 begleiten den Bildwagen, 3 sperren die Zufahrt vom Südhof. Die Nachhut besteht aus drei weiteren Soldaten."
   ],
   [
    34,
    "4 an Talgasse und Werkstattwagen. 10 in zwei Transportern, 9 in den Panzern, 4 im Transportheli, 4 bei Streife und Lastwagen und 3 am Nordtor."
   ]
  ],
  "reserve": [
   [
    3,
    [
     "Flugfeldbus",
     "Abstellfläche",
     "Werkbucht",
     "Westhangar"
    ]
   ],
   [
    3,
    [
     "Helibucht",
     "Tankhof",
     "Hofbus",
     "Luftbild West"
    ]
   ],
   [
    2,
    [
     "Begleitgarage",
     "Talstrasse",
     "Hallengasse",
     "Luftbild Süd"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 3,
    "rooms": [
     [
      "a",
      "Leiterhaus",
      0.0,
      0.0,
      5.0,
      6.0
     ],
     [
      "b",
      "Ruheraum",
      5.0,
      -1.0,
      7.0,
      7.0
     ],
     [
      "c",
      "Waschraum",
      12.0,
      0.0,
      6.5,
      6.0
     ],
     [
      "d",
      "Spinde",
      18.5,
      1.5,
      5.5,
      4.5
     ],
     [
      "e",
      "Verbindungsgang",
      0.0,
      6.0,
      24.0,
      4.0
     ],
     [
      "f",
      "Prüfplatz",
      0.0,
      10.0,
      5.0,
      6.0
     ],
     [
      "g",
      "Fernstation",
      5.0,
      10.0,
      13.0,
      7.0
     ],
     [
      "h",
      "Hoftreppe",
      18.0,
      10.0,
      6.0,
      6.0
     ]
    ],
    "doors": "be ce de ef eg eh fg gh",
    "open": "ae",
    "posts": [
     [
      "b",
      6.2,
      4.8,
      1,
      "1 ruht auf dem Sofa. Durch die offen stehende Tür hört er Schritte am Treppengeländer."
     ],
     [
      "g",
      15.6,
      14.7,
      1,
      "1 vor dem Wartungssitz überprüft das Bild des Südhofs. Der Bildausschnitt stimmt mit dem Blick aus dem Fenster überein."
     ],
     [
      "e",
      19.6,
      7.9,
      2,
      "2 im Verbindungsgang wechseln zwischen den Treppen. Bei Verdacht halten beide zuerst am Ort des Geräuschs."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Waldrand",
    "Entwässerung",
    "Westhangar",
    "Werkbucht",
    "Leiterhaus",
    "Fernstation",
    "Luftbild West über dem Rollweg",
    "Luftbild Süd über dem Südhof",
    "zurück zur selben Fernstation",
    "Verbindung",
    "Hallengasse",
    "Fahrzeugausgang"
   ],
   [
    "Waldrand",
    "Zaunweg",
    "Westhangar"
   ],
   [
    "Westhangar",
    "Werkbucht",
    "Rollweg",
    "Südhof",
    "Verbindung",
    "Fernstation"
   ],
   [
    "Ende Luftbild Süd",
    "Fernstation",
    "Hoftreppe",
    "Hallengasse",
    "Fahrzeugausgang"
   ]
  ]
 },
 {
  "id": "swiss11",
  "n": 11,
  "name": "Stahlgewitter",
  "zone": "Thun · Industriequartier am See",
  "time": "Tag III • 04.55 Uhr",
  "intro": "Am Rand des Montagewerks entdeckt Martin den Bildwagen wieder. Im Hof steht ein Vorführpanzer mit einer kombinierten Fahrer- und Geschützstation. Das Werk ist die letzte Station vor Bern.",
  "result": "Unter dem Glasdach der Werkhalle erkennt Martin die Kulisse für die fingierte Machtübergabe. Original und Nachbau lassen sich jetzt belegen. Er nimmt die Ausfallstrasse nach Bern.",
  "sections": [
   "Uferweg",
   "Montage",
   "Werkring",
   "Innenhof",
   "Glasdach",
   "Ausfalltor"
  ],
  "jobs": [
   [
    6,
    "2 am Steg, 2 in der Umkleide, 2 gehen zur Loge."
   ],
   [
    6,
    "2 in der Montage, 2 im Personalgang, 2 an der Prüfbühne."
   ],
   [
    6,
    "3 im Schützenpanzer, 3 am geschützten Übergang."
   ],
   [
    6,
    "3 im Gegenpanzer, 2 im Westtor, 1 am Aufzug."
   ],
   [
    5,
    "2 in der Halle, 3 auf dem Containerweg. Frühere Fahrzeuge behalten ihre Besatzung."
   ],
   [
    5,
    "2 bei der Laderampe, 2 in der Requisite, 1 am Ausfalltor."
   ]
  ],
  "reserve": [
   [
    2,
    [
     "Portierloge",
     "Reifentreppe",
     "Montage"
    ]
   ],
   [
    3,
    [
     "Gegentor",
     "Bahnquerung",
     "Werkring"
    ]
   ],
   [
    3,
    [
     "Fahrzeuglift",
     "Westtor",
     "Innenhof"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 2,
    "rooms": [
     [
      "a",
      "Reifentreppe",
      0.0,
      2.5,
      16.0,
      12.5
     ],
     [
      "b",
      "Personalgang",
      16.0,
      5.0,
      34.0,
      10.0
     ],
     [
      "c",
      "Prüfstand",
      50.0,
      -3.0,
      22.0,
      18.0
     ],
     [
      "d",
      "Umkleide",
      0.0,
      15.0,
      18.0,
      18.0
     ],
     [
      "e",
      "Vorführpanzer",
      18.0,
      15.0,
      36.0,
      18.0
     ],
     [
      "f",
      "Prüfspur",
      54.0,
      15.0,
      18.0,
      18.0
     ],
     [
      "g",
      "Werkzeug",
      3.0,
      33.0,
      15.0,
      12.0
     ],
     [
      "h",
      "Montage",
      18.0,
      33.0,
      39.0,
      16.0
     ],
     [
      "i",
      "Prüfbühne",
      57.0,
      33.0,
      19.0,
      12.0
     ]
    ],
    "doors": "ad be cf de dg gh",
    "open": "ab bc eh hi fi ef",
    "posts": [
     [
      "h",
      27.0,
      44.1,
      2,
      "2 in der Montage gehen vom Werkzeuglager zum Vorführpanzer. Sie sehen das Tor von ihrer Seite des Fahrzeugs aus."
     ],
     [
      "b",
      46.5,
      7.0,
      2,
      "2 im Personalgang kontrollieren die Türen zu den Prüfräumen. Einer tritt kurz ans Hallenfenster."
     ],
     [
      "i",
      68.1,
      36.6,
      2,
      "2 auf der Prüfbühne. Die gelbe Bodenmarkierung führt über den Rand der Bühne, ohne die Fahrspur zu kreuzen."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Uferweg",
    "Reifentreppe",
    "Montage",
    "Prüfspur",
    "Werkring",
    "Bahnquerung",
    "Unterführung",
    "Werkallee",
    "Innenhof",
    "Werkallee",
    "Glasdach",
    "Requisite",
    "Ausfalltor"
   ],
   [
    "Uferweg",
    "Umkleide",
    "Montage"
   ],
   [
    "Montage",
    "Prüfspur",
    "Waschplatz",
    "Innenhof"
   ],
   [
    "Werkring",
    "Ostring am Containerweg",
    "Brückenkurve",
    "breite Liefergasse neben der Requisite",
    "Glasdach"
   ],
   [
    "Innenhof",
    "Werkallee",
    "Glasdach",
    "aussteigen",
    "Pausenraum",
    "Kulissenbau",
    "Laderampe",
    "Ausfalltor"
   ]
  ]
 },
 {
  "id": "swiss12",
  "n": 12,
  "name": "Eidgenosse",
  "zone": "Bern · Medienquartier",
  "time": "Tag III • 09.40 Uhr",
  "intro": "Die Kolonne hat die Sendebühne im Medienhaus am Altstadtplatz aufgebaut. Unter den Lauben läuft die vorbereitete Machtübergabe auf allen Bildschirmen. Martin muss die ungekürzte Aufnahme auf den öffentlichen Sender bringen.",
  "result": "Die Bildschirme zeigen erst das Studio in der Villa, dann die nachgebaute Bühne. Die Besatzer verlieren die Kontrolle über die Meldung. Von den Dächern sieht Martin die Kolonne abziehen. Die Druckmaschine auf der anderen Seite der Aare läuft wieder.",
  "sections": [
   "Uferlift",
   "Marktgasse",
   "Dachatelier",
   "Sendehalle",
   "Publikumsfoyer",
   "Dachterrasse"
  ],
  "jobs": [
   [
    6,
    "2 beim Lift, 2 in der Setzerei, 2 kontrollieren die offene Passage."
   ],
   [
    7,
    "2 bei den Ständen, 2 im Café, 3 gehen zwischen Markt und Hof."
   ],
   [
    5,
    "1 am Atelierfenster, 2 auf dem Gang, 2 im Hof."
   ],
   [
    6,
    "1 Kommandant, 2 Begleiter, 2 in der Technik, 1 am Rang."
   ],
   [
    5,
    "2 beim Projektor, 3 im Foyer. Die letzte Reserve kommt aus dem Fernsehwagen."
   ],
   [
    4,
    "2 am Seitenausgang, 2 auf der Terrasse. Rückzug der Kolonne ausserhalb des Spielraums."
   ]
  ],
  "reserve": [
   [
    3,
    [
     "Tramwendestelle",
     "Lauben",
     "Marktgasse"
    ]
   ],
   [
    2,
    [
     "Pförtnerraum",
     "Drucksaal",
     "Glasbrücke",
     "Sendehalle"
    ]
   ],
   [
    4,
    [
     "Fernsehwagen",
     "Auslage",
     "Schaltraum",
     "Projektorgang",
     "Bildtechnik",
     "Publikumsfoyer"
    ]
   ]
  ],
  "detail": [
   {
    "phase": 4,
    "rooms": [
     [
      "a",
      "Glasbrücke",
      0.0,
      0.0,
      10.5,
      8.75
     ],
     [
      "b",
      "Rang",
      10.5,
      2.0,
      19.25,
      6.75
     ],
     [
      "c",
      "Seitentreppe",
      29.75,
      -3.0,
      12.25,
      11.75
     ],
     [
      "d",
      "Kulissen",
      -4.0,
      8.75,
      14.5,
      10.5
     ],
     [
      "e",
      "Bühne",
      10.5,
      8.75,
      19.25,
      10.5
     ],
     [
      "f",
      "Seitensteg",
      29.75,
      8.75,
      12.25,
      10.5
     ],
     [
      "g",
      "Hofeingang",
      0.0,
      19.25,
      12.0,
      8.75
     ],
     [
      "h",
      "Bildtechnik",
      12.0,
      19.25,
      17.0,
      9.75
     ],
     [
      "i",
      "Projektorgang",
      29.0,
      19.25,
      13.0,
      8.75
     ]
    ],
    "doors": "ad dg eh gh",
    "open": "ab bc cf de ef fi hi",
    "posts": [
     [
      "e",
      20.12,
      10.67,
      1,
      "1 Kommandant steht am Rednerpult. Er kann nur über den Seitensteg und die Treppe auf den Rang gelangen. Er bleibt dieselbe Figur."
     ],
     [
      "e",
      12.95,
      17.15,
      2,
      "2 Begleiter flankieren die falsche Bühne. Bei Bewegung im Innenhof geht einer sichtbar bis zur Kulissentür."
     ],
     [
      "h",
      27.47,
      26.07,
      3,
      "3 im Studiobetrieb. Zwei bedienen die Bildtechnik, einer beobachtet vom Rang aus die Projektion."
     ]
    ]
   }
  ],
  "paths": [
   [
    "Uferlift",
    "Lauben",
    "Marktgasse",
    "Café",
    "Hoftreppe",
    "Dachatelier",
    "Laubengang",
    "Innenhof",
    "Sendehalle",
    "Rang",
    "Seitensteg",
    "Publikumsfoyer",
    "Dachterrasse"
   ],
   [
    "Uferlift",
    "Setzerei",
    "Zeitungsbüro",
    "Passage",
    "Marktgasse"
   ],
   [
    "Marktgasse",
    "Passage",
    "Innenhof",
    "Sendehalle"
   ],
   [
    "Sendehalle",
    "Bildtechnik mit laufender Übertragung",
    "Projektorgang",
    "Dachterrasse"
   ]
  ]
 },
 {
  "id": "swiss13", n:13, name:'Adlerauge', zone:'Gotthard · Festung Sonnrain, Werksbahn',
  time:'Tag II • 08.15 Uhr',
  intro:'Die letzte Werksbahn fährt ab. Die Techniker müssen durch das Ostportal. Vom Leitstand aus erkennt Martin die Flugsoftware aus dem Seehangar.',
  result:'Die roten Schlusslichter verschwinden im Schutztunnel. Hinter der Wartungsschleuse hört Martin die Lastwagen. In der Fahrzeughalle läuft noch ein Motor.',
  sections:['Festungstor','Aufstieg','Westfenster','Viadukt','Oststeg','Rückweg'],
  jobs:[[4,'Lieferung kontrollieren und Loge sichern'],[6,'Aufstiege prüfen und Leitstand räumen'],
   [5,'Westgalerie und Abfahrtssignal'],[5,'Werkhof, Dach und Brückensignal'],[4,'Portalzufahrt und Anflug'],[0,'Abzug']],
  reserve:[[4,['R1','Westgalerie']],[4,['R2','Landefeld','Ostwachhaus']],[4,['Pförtnerraum','Torantrieb']]],
  ...adlerAtlas
 }
]
