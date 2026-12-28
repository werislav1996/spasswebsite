// Mannschaften der Operation Alpenrot. Eine Zeile pro Arbeitsgruppe.
// Nummern als Standort verweisen auf den jeweiligen Gruppenpunkt im Detailplan.
// Rollenfolge von links nach rechts, der erste Sitz gehört immer dem Fahrer.
const post=(ort,arbeit,rollen,blick,gang=null,gerät=null)=>({ort,arbeit,rollen:rollen.split(' '),blick,gang,gerät})
const auto=(ort,arbeit,rollen,id,kind,über,anlass,optionen={})=>({
 ...post(ort,arbeit,rollen,über[0]||ort),fahrzeug:{id,kind,über,anlass,...optionen}
})
const r=(rollen,arbeit,auslöser,weg,kind=null,halt=0,optionen={})=>({
 ...post(weg[0],arbeit,rollen,weg[1],null,'funk'),weg,auslöser,
 fahrzeug:kind?{kind,über:weg.slice(1,halt+1),halt,...optionen}:null
})
export const posten={
 1:[
  [post(0,'Treppenabsatz sichern','watch','Stockflur'),
   post(1,'Klingelschilder abgleichen','radio','Diele',null,'liste'),
   post(2,'Wohnungen abklopfen','patrol','Nachbarwohnung','Stockflur','bund')],
  [post('EG · Briefkästen','Hauseingang prüfen','watch radio','Gemeinschaftshof',null,'liste'),
   post('Gemeinschaftshof','Postkästen kontrollieren','patrol watch','EG · Briefkästen','EG · Briefkästen'),
   post('Waschküche','Waschraum durchsuchen','pump','EG · Briefkästen',null,'bund')],
  [post('Tiefgarage','Parkfelder prüfen','radio watch','Einfahrt',null,'liste'),
   post('Garagenrampe','Ausfahrt sichern','escort patrol','Tiefgarage'),
   post('Einfahrt','Schranke prüfen','foreman patrol','Tiefgarage','Tiefgarage')],
  [post('Marktplatz','Standinhaber befragen','watch radio patrol','Tramhalt',null,'liste'),
   post('Café','Kaffeepause','pump watch','Marktplatz',null,'tasse'),
   post('Arkaden','Halle absuchen','escort patrol','Ladenpassage','Ladenpassage')],
  [post('Lieferbucht','Frachtliste prüfen','watch radio','Ladebüro',null,'liste'),
   post('Drucksaal','Papierrollen prüfen','heavy patrol watch','Versand','Papierlager'),
   post('Versand','Versand sichern','hunter escort','Rollenbahn')],
  [post('Hofausgang','Fahrpapiere prüfen','radio watch','Lieferhof',null,'liste'),
   post('Lieferhof','Ladung beaufsichtigen','patrol escort','Versand'),
   post('Hofausgang','Tor aufschliessen','foreman','Lieferhof','Lieferhof','bund')]
 ]
}
// A..F = bestätigte Meldung aus dem jeweiligen Abschnitt. Andere Auslöser
// sind konkrete Geräusche und Vorgänge, niemals eine Uhr oder ein Blickwechsel.
export const ersatz={
 1:[r('watch patrol','Nachbarwohnung durchsuchen','flur',['Nachbarwohnung','Treppe 3. OG']),
    r('watch escort patrol','Versand sichern','BEF',['Lieferbucht','Versand','Drucksaal'],'van'),
    r('radio pump watch','Strassenstreife','C',['Seitenstrasse','Einfahrt','Tiefgarage'])]
}

posten[2]=[
 [post('Parkdeck','Ausfahrtskarten lesen','watch radio','Aufzugskern',null,'liste'),
  post('Parktreppe','Parkreihe abschreiten','escort patrol','Parkdeck','Parkdeck'),
  post('Aufzugskern','Lifttür überwachen','watch','Parkdeck')],
 [post('Schalter','Fluglisten prüfen','radio watch','Abflughalle',null,'liste'),
  post('Fluggastbrücke','Sicht auf die Brücke halten','hunter escort','Schalter'),
  post('Abflughalle','Hallenwechsel','patrol pump escort','Gepäckabgang','Ankunftshalle')],
 [post(0,'Etiketten lesen und Koffer schieben','watch patrol','Fahrspur','Rücklauf','liste'),
  post(1,'Motor prüfen','radio watch','Fahrspur',null,'bund'),
  post(2,'Gepäckwagen prüfen','escort patrol','Wartung','Rücklauf')],
 [post('Standplatz','Flugzeugkabine durchsuchen','watch pump','Vorfeld',null,'bund'),
  post('Vorfeld','Schlepper und Ladung bewachen','heavy patrol watch','Standplatz'),
  post('Frachtannahme','Freigaben prüfen','radio escort patrol','Frachtwaage',null,'liste')],
 [post('Frachthangar','Studiokulisse verladen','escort patrol','Frachtwaage'),
  post('Hangarwerkstatt','Werkzeug herausgeben','radio watch','Wartungstor',null,'bund'),
  post('Werkzeuggang','Gang beobachten','hunter watch','Wartungsbucht','Prüfstand West')],
 [post('Fahrzeughalle','Rolltor bedienen','foreman patrol','Frachthangar',null,'bund'),
  post('Fahrzeughalle','Geländewagen prüfen','watch escort','Werkzeuggang',null,'liste')]
]
ersatz[2]=[
 r('watch radio patrol','Vorfahrt sichern','B',['Zubringer','Vorfahrt','Abflughalle'],'van',1),
 r('watch pump escort','Schlepper zum Seitentor bringen','E',['Schlepperhof','Frachthangar'],'tractor'),
 r('watch patrol radio escort','Vorfeldbus zum Standplatz','fracht',['Busgarage','Busbucht','Vorfeld','Standplatz'],'bus',1)
]
posten[3]=[
 [post('Parkrampe','Auslass überwachen','radio','Zubringer'),
  auto('Zubringer','Flughafenwagen verfolgen','watch patrol','verfolger','car',['Uferkehre','Seemauer'],'car1',{tempo:32.7,bleiben:true})],
 [auto('Viadukt','Kolonne decken','watch escort','kolonne','car',['Tunnelportal','Galerie','Uferstrasse','Rasthof','Nordtor','Ausfahrt Süd'],'car1',{tempo:33}),
  post('Tunnelportal','Sperrstreifen bewachen','foreman radio','Viadukt')],
 [post(0,'Wagen am Eingang kontrollieren','patrol radio','Parkfelder',null,'liste'),
  post(1,'Kaffeepause im Gastraum','watch pump','Busbucht',null,'tasse'),
  post(2,'Leergut von der Küche zum Hof bringen','watch escort','Lieferhof','Lieferhof')],
 [post('Servicehalle','Werkstattgalerie sichern','hunter patrol','Lieferhof'),
  post('Werkgrube','Hebebühnen bedienen','foreman heavy radio','Servicehalle',null,'bund'),
  post('Waschplatz','Waschstrasse prüfen','patrol watch','Werkhof','Servicehalle')],
 [post('Werkhof','Schlüsselausgabe prüfen','watch radio','Servicehalle',null,'bund'),
  post('Tor','Werkhoftor sichern','pump','Werkhof'),
  post('Anlieferung','Hof kontrollieren','escort patrol','Werkhof','Werkhof')],
 [auto('Landstrasse','Abfahrt zum Waldweg decken','watch escort','vorhut','car',['Waldrand'],'car2',{tempo:31.5,bleiben:true}),
  post('Waldrand','Einfahrt kontrollieren','radio','Obstgarten',null,'liste')]
]
ersatz[3]=[
 r('watch escort','Viadukt anfahren','sicht',['Querstrasse','Tunnelportal'],'car',1,{bleiben:true,tempo:31.4}),
 r('watch radio patrol','Reisebus bewachen','C',['Reisebus','Parkfelder','Rasthof'],'bus',0,{stand:true}),
 r('watch pump','Spätschicht im Büro','halle',['Schichtbüro','Küche','Werkgrube','Servicehalle'])
]
posten[4]=[
 [post('Raucherplatz','Rauchpause am Gästeplatz','watch','Pförtnerloge'),
  post('Rosengarten','Rosenbeet und Laube prüfen','patrol','Pergola','Pergola')],
 [post(0,'Kofferraum ausladen','watch','Doppelgarage',null,'bund'),
  post(1,'Nasse Jacken sortieren','watch','Haustechnik',null,'liste'),
  post(2,'Kellerabgang prüfen','patrol','Vorraum','Vorraum')],
 [post(3,'Den nächsten Dreh besprechen','radio watch','Speisekammer','Speisekammer','tasse'),
  {...post(4,'Wiederholung im Fernseher ansehen','watch','Wohnzimmer'),objekt:'fernseher'},
  post(5,'Auf der Terrasse telefonieren','watch','Poolrand',null,'funk')],
 [post(6,'Am Regal lesen','watch','Bibliothek',null,'liste'),
  post(7,'Bad kontrollieren','patrol','Familienbad','Familienbad'),
  post(8,'Dachaufgang beobachten','watch','Galerie')],
 [post(9,'Die Tonspur abhören','watch','Aufnahmeraum'),
  post(10,'Den Studiogang bewachen','escort','Dachflur'),
  {...post(11,'Kamerakoffer kontrollieren','watch','Aufnahmeraum',null,'liste'),objekt:'koffer'}],
 [post('Poolrand','Seeseite beobachten','watch','Badesteg'),
  post('Gartenpforte','Gartenpforte schliessen','patrol','Pergola',null,'bund')]
]
ersatz[4]=[
 r('radio','Pförtnerloge besetzen','ABCDEF',['Pförtnerloge','Gästeplatz','Gartenstiege','Vorraum','Waschraum','Kellertreppe','Wohnküche']),
 r('watch patrol','In der Gästezone schlafen','schlaf',['Gästezimmer','Galerie','Bibliothek']),
 r('watch escort','Bootsstege sichern','AF',['Bootshaus','Seeweg','Badesteg'])
]
posten[5]=[
 [post('Bootssteg','Boote kontrollieren','watch radio','Ufertreppe',null,'liste'),
  post('Arkaden','Läden überprüfen','escort patrol','Kornmarkt','Kornmarkt')],
 [post('Kornmarkt','Brunnen bewachen','patrol watch','Laubengang'),
  post('Bäckergasse','Backstube kontrollieren','radio pump','Kornmarkt',null,'bund'),
  post('Laubengang','Marktrunde drehen','escort patrol','Kornmarkt','Kornmarkt')],
 [post('Alte Markthalle','Marktstände schliessen','watch radio patrol','Laderampe',null,'liste'),
  post('Ufergang','Kühlgang kontrollieren','pump','Kopfsteinplatz'),
  post('Laderampe','Ufer beobachten','hunter watch','Ufergang')],
 [auto(0,'Bildwagen fahrbereit machen','watch radio','bildwagen','van',[],'signal',{stand:true}),
  post(1,'Abschleppzufahrt sichern','patrol escort','Zufahrt'),
  post(2,'Die Uferbrüstung abgehen','watch','Bildwagen','Bildwagen')],
 [post('Zollhalle','Zugang kontrollieren','heavy watch','Kehrplatz'),
  post('Kehrplatz','Wendeplatz räumen','radio patrol','Bildwagen',null,'liste')],
 [post('Perrondach','Landestelle beobachten','hunter patrol','Schiffskai'),
  post('Seehangar','Ausweise prüfen','watch','Hangarrampe',null,'liste'),
  post('Schiffskai','Kai ablaufen','escort radio','Hangarrampe','Hangarrampe')]
]
ersatz[5]=[
 r('watch radio patrol','Kornmarkt entsetzen','AB',['Busrondell','Arkaden','Kornmarkt'],'van'),
 r('watch pump patrol','Materialwache','C',['Materialraum','Hallenstiege','Brückenbogen','Bildwagen']),
 r('watch escort patrol heavy','Abschleppdienst','signal',['Abschlepphof','Brückenkopf','Bildwagen'],'tow',1)
]
posten[6]=[
 [post('Flughalle','Innentor kontrollieren','radio watch','Startfeld',null,'liste'),
  post('Flugstand','Startfeld überblicken','hunter','Startfeld'),
  post('Startfeld','Rollbahn abschreiten','escort patrol','Flugstand','Flughalle')],
 [auto('Bootsbucht','Den Seearm queren','watch escort','boot1','boat',['Seearm'],'heli',{bleiben:true}),
  auto('Schilfufer','Den zweiten Wasserweg sichern','watch patrol','boot2','boat',['Seearm'],'heli',{bleiben:true,tempo:11.8})],
 [auto('Hafenbecken','Am Hafen ablegen','watch escort','boot3','boat',['Kaimauer'],'heli',{tempo:11.2}),
  post('Kaimauer','Werftrampe bewachen','radio hunter','Landefeld'),
  auto('Aussentor','Am Seeufer patrouillieren','watch patrol','ufer','car',['Transporthof'],'heli',{bleiben:true})],
 [post('Aussentor','Werftzugang prüfen','escort radio','Landefeld',null,'bund'),
  post('Kaimauer','Kai kontrollieren','patrol watch','Hafenbecken'),post('Landefeld','Landung beobachten','watch','Aussentor')],
 [post(0,'Boot vom Bock lösen','watch patrol pump','Werkbank','Werkbank'),
  post(1,'Kran beaufsichtigen','radio','Hoftor',null,'funk'),
  post(2,'Steg kontrollieren','hunter escort','Abstieg','Abstieg')],
 [post('Transporthof','Transportpapiere prüfen','radio watch','Hoftor',null,'liste'),
  post('Unterführung','Durchfahrt bewachen','pump patrol','Transporthof','Transporthof')]
]
ersatz[6]=[
 r('watch escort patrol','Schilfufer anfahren','start',['Bootshaus','Schilfufer','Seearm','Seeausflug'],'boat',3,{bleiben:true}),
 r('watch radio escort','Mit der Fähre zum Kai','CD',['Fährrampe','Kaimauer','Landefeld'],'ferry',1,{rampe:true}),
 r('watch patrol','Spätschicht am Transporthof','landung',['Schichtbüro','Unterführung','Transporthof'])
]
posten[7]=[
 [post('Unteres Portal','Defekten Laster prüfen','watch radio','Strassengalerie',null,'liste'),
  post('Bauhof','Werkzeug zum Portal bringen','patrol watch','Unteres Portal','Unteres Portal')],
 [post('Strassengalerie','Eingang sichern','radio escort','Unteres Portal'),
  post('Stollen','Baustelle bewachen','pump watch','Bauhof'),
  post('Strassengalerie','Talfenster abgehen','hunter patrol','Alte Strasse','Alte Strasse')],
 [post(0,'Liegen gebliebenes Fahrzeug prüfen','watch radio','Unterer Lauf',null,'bund'),
  post(1,'Auf dem Podest rasten','watch patrol','Fensternische',null,'tasse'),
  post(2,'Werkzeug zum Ansatz tragen','watch','Brückenansatz','Brückenansatz')],
 [post('Steinbrücke','Brückenzufahrt sichern','heavy escort radio','Brückenansatz'),
  post('Felsbank','Tal im Blick halten','hunter patrol','Steinbrücke'),
  post('Kehre','Kurvenfahrt einweisen','watch escort','Obere Galerie',null,'funk')],
 [post('Obere Galerie','Höhenstrasse überwachen','radio patrol','Steinbrücke'),
  post('Steig','Pass kontrollieren','watch hunter','Festungstor'),
  post('Wendeplatz','Kolonne einweisen','escort patrol','Steig','Steig')],
 [post('Festungstor','Durchfahrten prüfen','radio watch','Wendeplatz',null,'liste'),
  post('Festungstor','Torhalle bewachen','heavy escort','Steig'),
  post('Wendeplatz','Zur Hütte zurückgehen','watch','Bauhütte','Bauhütte')]
]
ersatz[7]=[
 r('watch patrol','Arbeiten in der Werkbude','turm',['Werkbude','Felsgang','Treppenturm']),
 r('watch radio escort','Kehre bergab fahren','D',['Parktasche','Kehre','Steinbrücke'],'car',1),
 r('watch patrol pump','Bereitschaft in der Hütte','F',['Bauhütte','Wendeplatz','Festungstor'])
]
posten[8]=[
 [post('Fahrzeughalle','Einfahrt kontrollieren','watch radio','Prüfstand',null,'liste'),
  post('Prüfstand','Wagenunterboden prüfen','patrol pump','Fahrzeughalle'),
  post('Werkstatt','Reparaturannahme','escort watch','Materialgang',null,'bund')],
 [post('Kantine','Am Ausgabeschalter essen','watch radio patrol','Grossküche',null,'tasse'),
  post('Materialgang','Lager bewachen','watch','Kantine'),
  post('Druckschleuse','Schleuse kontrollieren','pump escort','Grossküche','Grossküche')],
 [post('Schlaftrakt','Betten kontrollieren','watch patrol','Sanität',null,'liste'),
  post('Sanität','Patientenakten prüfen','watch escort','Unterkunft',null,'liste'),
  post('Liftvorraum','Aufzug beobachten','radio hunter','Kabelgang')],
 [post(0,'Pumpendruck vergleichen','radio watch','Pumpenraum',null,'liste'),
  post(1,'Maschinengehäuse öffnen','heavy watch patrol','Schaltnische','Schaltnische','bund'),
  post(2,'Wartungsbrücke kontrollieren','hunter escort','Abgang','Abgang')],
 [post('Schaltgang','Regiezugang bewachen','escort watch','Regie'),
  post('Regie','Fernsehbild kontrollieren','watch radio','Schnittplatz',null,'funk'),
  post('Filmarchiv','Filmrollen prüfen','patrol watch','Schnittplatz',null,'liste')],
 [post('Bergportal','Liftanzeige überwachen','watch radio','Lastenlift'),
  post('Bergportal','Bergtor bewachen','pump','Lastenlift'),
  post('Nottreppe','Notausgang kontrollieren','escort patrol','Bergportal','Bergportal')]
]
ersatz[8]=[
 r('watch escort','Fahrdienst','A',['Fahrdienst','Druckschleuse','Kantine']),
 r('watch patrol radio','Pumpenaufsicht','D',['Pumpenraum','Wasserwerk','Maschinenhalle']),
 r('watch escort pump','Nachtschicht im Bereitschaftszimmer','lift',['Schichtzimmer','Nottreppe','Schnittplatz','Filmarchiv','Regie'])
]

posten[9]=[
 [post('Skiverleih','Leihski zählen','watch radio','Talstation',null,'liste'),
  post('Buskehre','Haltestelle überwachen','escort pump','Gasthaus'),
  post('Dorfplatz','Zum Hinterhof gehen','watch patrol','Hinterhof','Hinterhof')],
 [post('Talstation','Fahrkarten lesen','watch','Skiverleih',null,'liste'),
  post('Talstation','Keller kontrollieren','patrol','Gasthaus',null,'bund'),
  post('Pistenwerk','Raupen warten','radio escort','Talstation')],
 [post('Bergperron','Bahnsteig kontrollieren','watch radio','Bergstation'),
  post('Glasgang','Eingang bewachen','hunter','Bergstation'),
  post('Bergstation','Stationshalle abschreiten','patrol','Bergperron','Bergperron')],
 [post(0,'Rechnungen ablegen','watch radio','Glasgang',null,'liste'),
  post(1,'Beim Frühstück','watch patrol pump','Frühstück','Frühstück','tasse'),
  post(2,'Gepäck auf die Terrasse tragen','escort watch','Terrasse','Terrasse')],
 [auto('Helideck','Produktion ausfliegen','watch escort','leitung','heli',['Waldkante','Talflug'],'heli',{bleiben:true,tempo:17.2}),
  post('Dachgarten','Terrassenkante prüfen','radio hunter','Helideck')],
 [auto('Pistenrand','Auf der oberen Piste fahren','watch escort','raupe1','snow',['Wendebucht'],'heli',{bleiben:true,tempo:10.5}),
  auto('Raupenhalle','Hangfahrt sichern','watch patrol','raupe2','snow',['Pistenrand'],'heli',{bleiben:true}),
  post('Landepiste','Landebucht beobachten','hunter radio','Waldkante')]
]
ersatz[9]=[
 r('watch patrol radio','Skibus zum Gasthaus fahren','A',['Skibus','Buskehre','Gasthaus','Talstation'],'bus',1),
 r('watch escort','Bahnbetrieb prüfen','BC',['Betriebsraum','Bergperron','Bergstation']),
 r('watch escort','Über den Kamm fliegen','start',['Landepiste','Waldkante','Gebirgskamm','Talflug'],'heli',3,{bleiben:true,tempo:23.6})
]
posten[10]=[
 [post('Wetterhütte','Wetterdaten aufzeichnen','watch radio','Zaunweg',null,'liste'),
  post('Westhangar','Hangartor überwachen','radio','Entwässerung'),
  post('Zaunweg','Zaunreihe abgehen','escort patrol','Waldrand','Waldrand')],
 [post('Werkbucht','Hebebühne bedienen','watch patrol radio','Westhangar',null,'bund'),
  post('Leiterhaus','Treppenfuss sichern','pump escort','Werkbucht'),
  post('Rollweg','Rollbahn überblicken','hunter radio','Westhangar')],
 [post(0,'Auf dem Sofa ruhen','watch','Verbindungsgang'),
  post(1,'Wartungsbild prüfen','radio','Fernstation',null,'liste'),
  post(2,'Zwischen beiden Treppen gehen','patrol escort','Hoftreppe','Hoftreppe')],
 [auto('Hofbus','Rollfeld anfahren','watch patrol','hofbus','bus',['Rollweg','Luftbild West'],'ac',{tempo:6.4}),
  post('Rollweg','Maschinen einweisen','radio escort','Tankhof',null,'funk'),
  post('Tankhof','Leichtes Fahrzeug prüfen','watch hunter','Rollweg',null,'bund')],
 [auto('Südhof','Begleitfahrzeug überführen','watch escort patrol','escort','van',['Ausweichspur'],'ac',{weiter:true}),
  auto('Transporter','Am Südhof absetzen','watch patrol radio','ausladen','van',['Südhof'],'ac')],
 [post('Hallengasse','Talgasse sichern','heavy escort','Fahrzeugausgang'),
  post('Fahrzeugausgang','Werkstattwagen prüfen','watch radio','Hallengasse',null,'liste')]
]
// Die erste Gruppe hält die Kreuzung, die andere kann am Hallentor
// vorbeigehen, sobald die Bodencrew an der geschützten Zufahrt wartet.
export const platzposten={
 transportStart:10,
 hofbus:['Tankdeckung','Rollweg'],ausladen:['Süddeckung','Stopplinie'],
 tank:['Hofbus','Tankdeckung'],rueckweg:['Südhof','Vorfeldtreppe']
}
ersatz[10]=[
 r('watch radio patrol','Flugfeldbus vorfahren','AB',['Flugfeldbus','Abstellfläche','Werkbucht','Westhangar'],'bus',1),
 r('watch escort patrol','Anflug zum Tankhof','AB',['Helibucht','Tankhof','Hofbus','Luftbild West'],'heli',1,{pilot:true}),
 r('watch escort','Bildwagen begleiten','abzug',['Begleitgarage','Talstrasse','Hallengasse','Luftbild Süd'],'car',3,{weiter:true})
]
posten[11]=[
 [post('Uferweg','Steg überwachen','watch radio','Reifentreppe'),
  post('Umkleide','Arbeitskleider prüfen','patrol watch','Personalgang',null,'bund'),
  post('Reifentreppe','Zum Portier gehen','escort patrol','Portierloge','Portierloge')],
 [post(0,'Werkzeug zum Panzer bringen','watch escort','Werkzeug','Werkzeug'),
  post(1,'Personaltüren kontrollieren','radio patrol','Prüfstand','Prüfstand','bund'),
  post(2,'Bühne prüfen','watch foreman','Prüfspur',null,'liste')],
 [auto('Werkring','Schützenpanzer rangieren','watch heavy escort','schuetze','apc',['Bahnquerung'],'tank',{bleiben:true}),
  post('Bahnquerung','Übergang sichern','watch escort radio','Werkring')],
 [auto('Westtor','Gegenpanzer aus dem Hof führen','watch heavy escort','gegenpanzer','tank',['Innenhof'],'sicht',{bleiben:true}),
  post('Westtor','Westtor kontrollieren','patrol radio','Innenhof',null,'bund'),
  post('Fahrzeuglift','Lift bedienen','watch','Westtor')],
 [post('Glasdach','Hallenrand sichern','watch radio','Werkallee'),
  post('Ostring am Containerweg','Containerweg abgehen','watch patrol escort','Brückenkurve','Brückenkurve')],
 [post('Laderampe','Ladung prüfen','watch radio','Kulissenbau',null,'liste'),
  post('Requisite','Bühnenteile sichern','pump patrol','Laderampe'),
  post('Ausfalltor','Ausgang bewachen','foreman','Requisite')]
]
ersatz[11]=[
 r('watch patrol','Loge besetzen','fahrt',['Portierloge','Reifentreppe','Montage']),
 r('watch patrol escort','An der Bahnquerung absetzen','C',['Gegentor','Bahnquerung','Werkring'],'van',1),
 r('watch escort patrol','Mit dem Fahrzeuglift ausrücken','D',['Fahrzeuglift','Westtor','Innenhof'],'van',1,{lift:true})
]
posten[12]=[
 [post('Uferlift','Liftzugang sichern','radio watch','Lauben'),
  post('Setzerei','Zeitungsausgaben prüfen','watch patrol','Zeitungsbüro',null,'liste'),
  post('Passage','Hofzugang überwachen','escort patrol','Marktgasse','Marktgasse')],
 [post('Marktgasse','Marktstände prüfen','watch radio','Lauben',null,'liste'),
  post('Café','Pausentisch belegen','watch pump','Hoftreppe',null,'tasse'),
  post('Marktgasse','Hofrunde drehen','escort patrol watch','Innenhof','Innenhof')],
 [post('Atelierfenster','Aus dem Fenster beobachten','hunter','Innenhof'),
  post('Laubengang','Steg überwachen','radio patrol','Glasbrücke'),
  post('Innenhof','Studioglas sichern','watch escort','Sendehalle')],
 [{...post(0,'Machtübergabe am Pult inszenieren','foreman','Hofeingang'),rang:'Kommandant'},
  post(1,'Bühne flankieren','escort heavy','Kulissen'),
  post(2,'Bildtechnik bedienen','radio watch','Bühne',null,'funk'),
  post('Rang','Projektion beobachten','hunter','Bühne')],
 [post('Projektorgang','Projektor beaufsichtigen','watch radio','Bildtechnik'),
  post('Publikumsfoyer','Publikumsraum bewachen','escort patrol pump','Seitensteg')],
 [post('Seitensteg','Seitenausgang sichern','watch escort','Dachterrasse'),
  post('Dachterrasse','Rückzug decken','patrol radio','Publikumsfoyer')]
]
ersatz[12]=[
 r('watch radio patrol','An der Wendestelle absetzen','AB',['Tramwendestelle','Lauben','Marktgasse'],'van'),
 r('watch escort','Pförtnerraum sichern','D',['Pförtnerraum','Drucksaal','Glasbrücke','Sendehalle']),
 r('watch patrol pump escort','Sendesignal unterbrechen','signal',['Fernsehwagen','Auslage','Schaltraum','Projektorgang','Bildtechnik','Publikumsfoyer'],'van',0,{stand:true})
]

// Dieselben Kennungen bleiben bei einer Wiederaufnahme Teil ihres bisherigen
// Trupps. Für einen neuen Einsatz sind Auftrag und Rolle pro Posten definiert.
// Sonnrain. Der Sitzindex ist zugleich die Reihenfolge im Dienstplan.
// Der Fahrer und die Piloten bleiben im Fahrzeug, S3 ist der letzte Sitz in R2.
const talfahrt={weiter:true,pilot:true,bleiben:true}
posten[13]=[
 [post('Lieferhof','Lieferliste prüfen','foreman watch','Festungstor'),
  post('Pförtnerloge','Zum Treppenfuss gehen','patrol patrol','Lieferhof','Treppenfuss')],
 [post('Verteilerpodest','Westtreppe prüfen','watch patrol','Treppenfuss','Verteiler West'),
  post('Pumpenraum','Pumpen kontrollieren','pump patrol','Kabelzugang','Gittersteg'),
  post('Leitstand','Unterlagen räumen','radio watch','Quergang Mitte')],
 [post('Westgalerie','Bahnsteig sichern','watch patrol escort watch','Abfahrtssignal'),
  post('Westgalerie','Abfahrt beobachten','sniper','Abfahrtssignal')],
 [post('Werkhof','Brückensignal sperren','patrol watch','Brückensignal'),
  post('Werkhof','Dachstellung beziehen','sniper','Werkdach'),
  auto('apcWest','Brückensignal angreifen','escort heavy','apcWest','apc',[],'evakuierung',talfahrt)],
 [auto('apcOst','Portal sperren','escort heavy','apcOst','apc',[],'evakuierung',talfahrt),
  auto('heliAngriff','Torantrieb angreifen','escort heavy','heliAngriff','heli',[],'evakuierung',talfahrt)],
 []
]
const transport={weiter:true,pilot:true,anlass:'evakuierung'}
ersatz[13]=[
 r('escort patrol watch patrol','Westgalerie verstärken','abfahrt',['R1','Westgalerie'],'van',0,transport),
 r('escort patrol watch sniper','Am Landefeld absetzen','viadukt',['R2','Landefeld','Ostwachhaus'],'heli',0,transport),
 r('patrol watch escort radio','Wartungszugang besetzen','ostportal',['Pförtnerraum','Torantrieb'])
]
// Nur freie Fusswachen, keine Funker, Missionsfiguren, Fahrer oder
// Besatzungen. Die Reihenfolge im jeweiligen Dienst bleibt unverändert.
// Je Zeile Nahschutz im Raum, Sperrtrupp am Übergang, Beobachter am Rand.
const trupp={
 1:[20,24,31], 2:[13,27,7], 3:[7,14,13], 4:[4,2,8], 5:[12,18,27],
 6:[21,29,24], 7:[13,23,16], 8:[13,22,24], 9:[17,7,2],
 10:[6,20,2], 11:[9,7,26], 12:[5,27,6], 13:[2,7,5]
}
const auftrag=['nahschutz','riegel','ausguck']
export function fussrolle(sw,id,rolle){
 if(sw.fussplan!==1)return rolle
 return auftrag[trupp[sw.n]?.indexOf(id)]??rolle
}
export const alteBesetzung={}
const wechsel={
 13:{},
 1:{9:'pump',19:'pump',31:'hunter',36:'pump'},
 2:{2:'pump',4:'shield',8:'pump',15:'melee',16:'breach',22:'hunter',26:'shield',30:'pump',34:'breach',41:'breach',45:'pump'},
 3:{6:'hunter',11:'melee',19:'pump',20:'foreman',23:'breach',29:'hunter',32:'pump',33:'breach'},
 4:{2:'escort',8:'escort',11:'pump',14:'foreman',21:'pump'},
 5:{0:'patrol',2:'shield',6:'breach',10:'pump',14:'sniper',25:'sniper',27:'hunter',32:'pump',33:'breach'},
 6:{1:'foreman',2:'sniper',3:'pump',12:'sniper',15:'shield',18:'hunter',20:'melee',25:'pump',28:'breach',32:'hunter',35:'pump',37:'breach'},
 7:{0:'melee',4:'heavy',6:'breach',8:'sniper',12:'pump',18:'sniper',21:'shield',25:'sniper',26:'heavy',29:'pump',33:'breach',37:'heavy',39:'shield'},
 8:{0:'foreman',3:'breach',5:'melee',9:'pump',10:'shield',11:'breach',12:'foreman',17:'shield',19:'pump',23:'heavy',25:'breach',27:'foreman',34:'pump',36:'patrol',37:'breach',39:'pump',42:'shield',43:'breach'},
 9:{0:'patrol',2:'hunter',4:'melee',6:'shield',12:'pump',14:'foreman',19:'breach',24:'sniper',29:'sniper',32:'hunter',35:'pump'},
 10:{0:'foreman',2:'hunter',3:'sniper',5:'melee',8:'breach',9:'shield',10:'sniper',14:'pump',19:'hunter',21:'sniper',29:'shield',30:'pump',34:'breach',37:'hunter'},
 11:{0:'escort',2:'pump',4:'shield',6:'melee',10:'heavy',15:'heavy',16:'hunter',21:'heavy',23:'pump',24:'heavy',26:'hunter',29:'breach',31:'shield',35:'pump',38:'heavy',40:'shield',41:'breach'},
 12:{1:'shield',2:'foreman',4:'breach',6:'hunter',8:'melee',10:'shield',13:'sniper',16:'heavy',19:'shield',23:'sniper',24:'breach',29:'pump',30:'heavy',31:'sniper',35:'breach',37:'shield',39:'radio',41:'heavy'}
}
for(const [n,gruppen] of Object.entries(posten)){
 const original=alteBesetzung[n]=[]
 for(const d of [...gruppen.flat(),...ersatz[n]])for(const [i,rolle] of d.rollen.entries()){
  const id=original.length
  original.push(rolle)
  d.rollen[i]=wechsel[n][id]||rolle
 }
}
// Einzelne Posten sichern eine zweite Ebene des gleichen Auftrags.
export const aussenposten={
 1:{25:['Warenprüfung','Anlieferung','Fracht gegen Liste prüfen'],26:['Hallentor','Werkplatz','Hofeinfahrt prüfen']},
 2:{7:['Galerie Nord','Schalter','Nordempore am Kontrollzugang absuchen'],
    9:['Galerie Süd','Fluggastbrücke','Südempore bis zur Fluggastbrücke kontrollieren']},
 3:{9:['Café','WC','Kaffeetische am hinteren Durchgang kontrollieren'],
    12:['Lieferflur','Leergut','Leergut aus dem Lieferflur in den Hof bringen']},
 6:{1:['Flugstand','Flughalle','Unterlagen vom Flugstand zur Halle bringen']}
}

// Ergänzungen erst NACH sämtlichen alten Posten und den drei Reserven.
// Die laufende Nummer eines früheren Dienstes bleibt damit unverändert.
const einsatz=(phase,ort,id,kind,los,arbeit,rollen,optionen={})=>({
 ...auto(ort,arbeit,rollen,id,kind,[],'luftdienst',{los,...optionen}),phase
})
const sicherung=(phase,ort,arbeit,rolle,x,z,dx,dz,los)=>({
 ...post(ort,arbeit,rolle,ort),phase,stelle:{x,y:0,z},deckung:{x:x+dx,y:0,z:z+dz},los
})
const boot='watch heavy escort',lufttrupp='watch escort patrol hunter radio'
const panzer='watch heavy radio',flug='watch escort hunter patrol'
export const luftposten={
 6:[
  einsatz(2,'Seearm','boot4','boat',98,'An der Aussenpier ablegen',boot,{bleiben:true,tempo:17}),
  einsatz(3,'Steilufer','boot5','boat',114,'Den Seitenarm sichern',boot,{bleiben:true,tempo:14}),
  einsatz(2,'Seearm','begleitheli','heli',46,'Mole und Verladung überfliegen','watch heavy',{bleiben:true,tempo:24}),
  einsatz(3,'Hafenbecken','transportheli','heli',154,'An der Slipanlage absetzen',flug,{pilot:true,tempo:16}),
  einsatz(2,'Seearm','rampe','truck',33,'Zur Waage und rückwärts an die Rampe','watch foreman',{bleiben:true,tempo:12}),
  einsatz(2,'Seearm','transporter','van',88,'Die Verladung räumen','watch escort'),
  einsatz(3,'Hafenbecken','radpanzer','apc',149,'Werkstattzufahrt sichern','watch heavy',{bleiben:true}),
  einsatz(3,'Hafenbecken','streife','car',186,'Vom Hintertor zur Slipanlage','watch patrol',{bleiben:true}),
  sicherung(2,'Seearm','Festmacher kontrollieren','watch',1080,181,5,-3,45),
  sicherung(2,'Seearm','Ladung an der Pier zählen','foreman',1102,199,-9,-8,49),
  sicherung(2,'Seearm','Kranplatz einweisen','radio',1152,185,-8,-6,52),
  sicherung(2,'Seearm','Verladehof räumen','patrol',1190,222,-8,-6,61),
  sicherung(2,'Seearm','Ablösung aus der Wache','escort',1234,256,-14,-8,65),
  sicherung(3,'Hafenbecken','Slipbahn absichern','watch',2089,289,-5,-5,146),
  sicherung(3,'Hafenbecken','Servicegang bewachen','patrol',2135,329,6,4,151),
  sicherung(3,'Hafenbecken','Werkstatttor besetzen','heavy',2212,302,7,4,165),
  sicherung(3,'Hafenbecken','Ausfahrt freihalten','radio',2270,399,-9,2,186),
  sicherung(3,'Hafenbecken','Rückwärtigen Dienstweg sichern','hunter',2139,415,8,-5,191)
 ],
 10:[
  einsatz(4,'Vorfeld','trupp1','van',1,'Frachtwest und Rollweg besetzen',lufttrupp,{pilot:true}),
  einsatz(4,'Vorfeld','trupp2','van',31,'Die Servicezufahrt sperren',lufttrupp,{pilot:true}),
  einsatz(6,'Nordhalle','trupp3','van',111,'Beide Nordzugänge decken',lufttrupp,{pilot:true}),
  einsatz(6,'Hallengasse','trupp4','van',151,'Die Hallengasse abriegeln',lufttrupp,{pilot:true}),
  einsatz(6,'Hofgasse','panzer1','tank',67,'Ausfahrt vom Nordtor decken',panzer,{bleiben:true}),
  einsatz(6,'Hallengasse','panzer2','tank',145,'Den Zugang zum Tal sichern',panzer,{bleiben:true}),
  einsatz(4,'Tankhof','schuetze1','apc',33,'Aus der Wartungsbucht vorrücken',panzer,{bleiben:true}),
  einsatz(6,'Nordhalle','schuetze2','apc',118,'Die äussere Werkstatt sichern',panzer,{bleiben:true}),
  einsatz(4,'Rollweg','begleitheli','heli',72,'Die Abfertigung überfliegen','watch heavy',{weiter:true,tempo:18}),
  einsatz(6,'Nordhalle','transportheli','heli',111,'Am Frachtvorfeld absetzen',flug,{pilot:true,tempo:19}),
  einsatz(4,'Vorfeld','streife1','car',8,'Der Randstrasse folgen','watch patrol',{bleiben:true}),
  einsatz(6,'Nordhalle','streife2','car',83,'Vom Nordtor zur Ausfahrt','watch escort',{bleiben:true}),
  einsatz(4,'Tankhof','laster1','truck',43,'Zur Tankwartung fahren','watch foreman'),
  einsatz(6,'Hallengasse','laster2','truck',168,'Versorgungshof verlassen','watch escort'),
  sicherung(4,'Vorfeld','Gepäckabfertigung sichern','watch',-52,105,6,-7,3),
  sicherung(4,'Vorfeld','Zufahrt freimelden','radio',-40,111,2,-10,8),
  sicherung(4,'Vorfeld','Frachtübernahme decken','hunter',-20,126,3,-6,31),
  sicherung(4,'Vorfeld','Vorfeld abgehen','patrol',-19,102,2,-10,35),
  sicherung(4,'Tankhof','Tankwartung einweisen','foreman',-109,94,-8,3,39),
  sicherung(4,'Tankhof','Hofausfahrt bewachen','watch',-118,111,6,3,42),
  sicherung(4,'Tankhof','Wartungshof kontrollieren','patrol',-88,152,7,-2,48),
  sicherung(4,'Tankhof','Tankleitung freihalten','escort',-123,134,4,8,54),
  sicherung(6,'Nordhalle','Lastentor sichern','watch',135,-35,-8,3,110),
  sicherung(6,'Nordhalle','Nordtor einweisen','radio',158,-49,5,6,118),
  sicherung(6,'Nordhalle','Hofgasse überwachen','heavy',156,-13,-7,-5,133),
  {...sicherung(5,'Südhof','Garagenausfahrt decken','hunter',36,70,-6,1,154),nachhut:'Hallengasse'},
  sicherung(5,'Südhof','Nachhut einweisen','radio',18,52,8,-1,170),
  {...sicherung(5,'Südhof','Ausfahrt kontrollieren','patrol',38,50,-3,-1,188),nachhut:'Hofgasse'}
 ]
}

// Der alte Luftdienst bleibt der Sollbestand für laufende Orbitstände.
// N7 und R2 übergeben niemanden an Thun. Die äussere Streife an F1
// wird im neuen Einsatz durch einen dritten, eigenen Flug ersetzt.
const talwache=[
 ['Sprungschanze',1680,91,337],['Schneefeld',1802,78,600],['Waldweg Ost',2350,48,546]
].map(([ort,x,y,z])=>({...sicherung(6,ort,'Luftraum über der Piste beobachten','heavy',x,z,0,0,0),
 stelle:{x,y,z},deckung:{x,y,z}}))
const neu={
 panzer1:einsatz(4,'Tankhof','panzer1','tank',0,'Den Rollweg vom Tankhof aus sperren',panzer,{bleiben:true}),
 // Der neue Kurs aus P2 und die drei Helis starten relativ zur Abfahrt der Crew.
 panzer2:einsatz(5,'Südhof','panzer2','tank',0,'Die Zufahrt zum Südhof sperren',panzer,{bleiben:true}),
 begleitheli:einsatz(4,'Rollweg','begleitheli','heli',0,'Am Rollweg anfliegen','watch heavy',{weiter:true,tempo:21}),
 transportheli:einsatz(6,'Nordhalle','transportheli','heli',33,'Über der Nordhalle anfliegen',flug,{weiter:true,tempo:22}),
 streife1:einsatz(4,'Werkbucht','westheli','heli',60,'Anflug zum Westhangar','watch heavy',{weiter:true,tempo:20})
}
const versetzt={trupp1:125,trupp2:151,trupp3:26,trupp4:168,schuetze1:61,schuetze2:144,streife2:89,laster1:52,laster2:155}
const schutzdienst=luftposten[10].map(q=>{
 const f=q.fahrzeug
 if(!f)return q
 if(neu[f.id])return neu[f.id]
 return {...q,fahrzeug:{...f,los:versetzt[f.id]??f.los}}
})
// Nur neue Einsätze erhalten Verstärkung. Die alten Postennummern bleiben stabil.
const verstaerkt=[...schutzdienst,
 sicherung(4,'Vorfeld','Westzufahrt mit Raketen sichern','heavy',-74,129,5,-4,12),
 sicherung(6,'Nordhalle','Anflug vom Nordtor abfangen','heavy',148,-10,-5,-2,45),
 sicherung(5,'Südhof','Luftraum über der Ausfahrt sichern','heavy',54,54,-4,3,91),
 einsatz(4,'Vorfeld','westtrupp','van',18,'Die Westzufahrt besetzen','watch hunter escort'),
 einsatz(6,'Nordhalle','nordtrupp','van',78,'Den Nordzugang verstärken','watch escort hunter')
]
// Erweiterungen immer hinter den bisherigen Sitznummern anfügen.
// Kontrollpunkte ohne Erweiterung behalten ihre ursprüngliche Besatzung.
export const verstaerkungen={
 3:[
  {...auto('Hintergasse','Über die Dorfstrasse einscheren','watch heavy','dorf','car',[],'landjagd',{bleiben:true,tempo:21}),phase:6},
  {...auto('Lagerplatz','Über den Obsthof einscheren','watch heavy','hof','car',[],'landjagd',{bleiben:true,tempo:23}),phase:6},
  {...auto('Forstzufahrt','Den Waldweg sperren','watch heavy','forst','apc',[],'landjagd',{bleiben:true,tempo:8}),phase:6}
 ],
 6:[
  einsatz(2,'Seearm','boot6','boat',15,'In der Seemitte abfangen',boot,{bleiben:true,tempo:16}),
  einsatz(3,'Steilufer','boot7','boat',126,'Aus der Nordbucht queren',boot,{bleiben:true,tempo:17})
 ],
 9:[{...auto('Flugplatzrand','Die Landebahn sichern','watch heavy','piste','snow',[],'piste',
  {bleiben:true,tempo:9,passkurs:[{x:2869,y:0,z:7},{x:2891,y:0,z:7}]}),phase:5}]
}
export const luftbesetzung=sw=>sw.schutzflug===1&&sw.n===9?talwache:
 sw.schutzflug===1&&sw.n===10?(sw.verstaerkung?verstaerkt:schutzdienst):sw.dienstVersion===3?luftposten[sw.n]:[]
