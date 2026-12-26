// Die Innenräume beziehen sich auf die eindeutigen Namen des Bauplans, auch
// wenn drei Treppen gleich heissen. Die Positionen sind Hundertstel der
// Grundfläche, N/E/S/W ist wie im Möblierungsplan die Rückseite des Möbels.
// Das dritte Feld benennt den Aushang, das letzte die zusätzlichen Möbel.
const saele={}
function stockwerk(n,liste){
 const plan=saele[n]=Object.create(null)
 for(const zeile of liste.trim().split('\n')){
  const [raum,merkmale,titel,teile='']=zeile.split('|')
  const [belag,licht,motiv,seite]=merkmale.split(' ')
  if(plan[raum]||!seite||!titel)throw Error('Raumbuch '+n+' / '+raum)
  plan[raum]={belag,licht,motiv,seite,titel,teile}
 }
}
export const raumplan=(n,name)=>saele[n]?.[name]
export const plaene=n=>Object.keys(saele[n])

stockwerk(1,`
Wohnzimmer|parkett schirm see W|Zürichsee · 1988|hocker 25 72 W
Küche|platten glas rezept E|Birchermüesli|bistro 79 72 E
Schlafraum|laeufer schirm foto W|Baden im Letten|nacht 84 29 N
Bad|platten glas spiegel N|Rasierzeug|wc 27 22 N
Korrekturplatz|filz arbeit druck N|Andruck 05 · Rot fehlt|ordner 86 76 E
Diele|laeufer glas bund N|Milchkasten 18|schuhe 82 22 N
Garderobe|matte schirm haken W|Regenmäntel
Hofstiege|tritt not etage E|3. OG · Hofseite
Treppenhaus|tritt glas etage N|3. OG · Lift ausser Betrieb
Stockflur|matte glas post W|Hausordnung · Waschtage|tasche 81 18 E
Nachbarwohnung|teppich schirm klang S|Jazz am See|platten 69 73 S
EG · Briefkästen|tritt glas post W|Abholung Donnerstag
Kellerflur|rost rohr sicherung S|Heizung · Verteiler EG
Waschküche|platten rohr haken E|Trockenleine|waesche 79 73 E
Tiefgarage|spur rohr sicherung W|Lüftung UG 1|werkzeug 19 65 W,velo 85 34 E
Einkaufshalle|platten raster tarif E|Obst und Gemüse|obst 40 65 W,obst 40 77 W,obst 63 23 E,kasse 78 46 E
Café|teppich schirm rezept W|Suppe und Wähe|bistro 43 30 E,bistro 65 63 W,kaffee 80 20 N
Arkaden|stein glas see S|Limmatquai|bank 39 19 N,zeitung 68 74 S,velo 83 30 E
Ladenpassage|stein glas druck W|Schaufenster am Helvetiaplatz|zeitung 18 74 W,regal 72 29 E,regal 72 36 E,tasche 80 38 N
Backstube|platten arbeit rezept N|Zopf · 04.30 Uhr|ofen 76 69 E,mehl 29 71 W
Versand|spur steg lauf S|Tour 4 · Aussersihl|rollkorb 26 56 S,rollkorb 34 57 S,band 66 69 N,kasten 78 65 N
Papierlager|lager steg druck W|Rollenbreite 1.42 m|rollen 69 28 N,rollen 78 28 N,hub 63 76 E
Sanitätsraum|platten raster sicherung E|Erste Hilfe · 144
Drucksaal|spur steg druck S|Vierfarbwerk · Passer|presse 42 25 N,rollen 86 29 E,hub 78 68 E,werkzeug 40 73 E
Zeitungsverkauf|stein glas druck S|Abendausgabe|zeitung 73 68 S,zeitung 73 27 N,kasse 26 72 W
Abonnementsbüro|filz raster post N|Adressänderungen|archiv 24 72 S,kopie 70 25 E,schreibtisch 35 27 N
`)

stockwerk(2,`
Abgang|tritt not lauf W|Transfer · Band B|wagenzug 26 72 W
Sortierband|spur steg lauf E|B 14 · Umladung|scanner 67 34 N,rollkorb 24 65 W,rollkorb 35 65 W
Bandaufsicht|filz raster flug W|Anschlüsse · Nord|schreibtisch 27 71 S,stuhl 27 56 S,archiv 69 29 E
Zwischenlager|lager steg lauf N|Unbegleitetes Gepäck|rollkorb 31 28 N,rollkorb 40 28 N,regal 68 70 S
Fahrspur|spur steg sicherung N|Zugmaschine 08|kasten 24 74 S,koffer 74 26 N
Werkstatt|rost arbeit werk W|Riemenantrieb 3|werkzeug 28 68 S,hub 64 30 N
Rücklauf|lager rohr lauf W|Sperrgut · Rücklauf|band 73 72 S,scanner 26 28 N
Gepäckzüge|spur steg lauf N|Anhänger · Zug 2|wagenzug 68 72 E,wagenzug 80 72 E,hub 28 25 W
Wartung|rost arbeit werk S|Umlenkrolle|werkzeug 66 68 S,steuer 31 28 W
Schalter|platten raster flug E|Zürich · Abflug|gurt 32 43 N,gurt 32 60 N,gurt 68 43 N,gurt 68 60 N,scanner 78 72 E
Abflughalle|platten glas flug W|Gates B14 – B20|kaffee 76 24 N,tischreihe 78 34 E,tischreihe 68 35 E,zeitung 30 75 S,bank 39 74 N,bank 45 74 N,gurt 58 37 E
Reisebüro|filz arbeit see S|Ferien im Tessin|stuhl 32 65 W,akten 72 75 E
Fluggastbrücke|laeufer raster flug E|B17 · Letzter Aufruf|bank 29 23 N,bank 39 23 N,koffer 16 70 W
Ankunftshalle|platten raster flug N|Ankunft · Gepäckausgabe|rollkorb 23 70 W,rollkorb 32 70 W,scanner 68 29 E,koffer 74 42 E,koffer 65 71 E
Gepäcktunnel|tritt not sicherung S|Fördertechnik West|wagenzug 75 23 S,wagenzug 75 32 S,koffer 23 63 E,rohr 17 74 W
Hangarwerkstatt|lager steg werk E|Schleppstange|motor 71 31 N,werkbank 26 65 W,werkzeug 31 76 W,rad 73 66 E
Frachthangar|spur steg film E|Drehfeld · Block B|rollkorb 22 39 N,rollkorb 27 39 N,hub 74 25 S,container 72 68 E,wagenzug 31 78 N,wagenzug 31 85 N,schiene 61 20 N
Fahrzeughalle|spur steg werk W|Bodenflotte · 6|heber 25 27 N,werkzeug 31 31 N,rad 69 71 E,hub 78 61 E
Geräteausgabe|lager rohr bund N|Ausgabe · Schlüssel|kabel 68 70 E,rag 24 28 W,rag 24 37 W
Motorenprüfung|rost arbeit werk E|Stand 03|trieb 70 26 E,werkzeug 64 31 S,motor 28 69 N
Schleusengang|tritt not flug E|Zoll · Ausgang|gurt 27 70 W,scanner 72 32 E
Personalkontrolle|platten raster lauf S|Ausweise Schicht C|scanner 69 74 E,gurt 33 27 N,akten 74 27 W
Pausenraum Crew|teppich schirm flug N|Nachtdienst ab 23.00|kaffee 30 72 S,tischreihe 67 31 N,tischreihe 67 69 N
Personal-WC|platten glas spiegel W|Personal|kabine 20 24 N,kabine 36 24 N
`)

stockwerk(3,`
Windfang|matte glas lauf E|Gotthard · Wendepunkt|zeitung 79 70 E
Café|stein schirm tarif N|Kaffee ab 05.00|kaffee 26 24 N,bistro 68 68 S,bistro 76 31 E
WC|platten glas spiegel W|A2 · Nord|kabine 24 74 S,kabine 42 74 S
Gastraum|teppich schirm rezept W|Tagesmenü · Älplermagronen|tischreihe 29 68 S,tischreihe 71 30 N,kasse 85 74 E
Küche|platten arbeit rezept S|Warme Küche bis 22 Uhr|kuehl 78 20 E,ofen 27 28 W,kueche 67 74 S,mehl 23 73 W
Schichtbüro|filz raster lauf W|Schichtwechsel 14 Uhr|kopie 75 29 E,stuhl 26 68 W
Leergut|lager rohr tarif E|Depot je Harass|flaschen 25 26 N,flaschen 68 73 S
Lieferflur|tritt not lauf N|Eingang 04 – 06|rollkorb 73 68 S,rollkorb 73 29 E
Servicehalle|spur steg werk E|Bremsenprüfstand|heber 78 28 N,rad 68 32 N,werkzeug 19 70 S,werkzeug 66 72 S,rag 34 64 E
Reifendienst|lager steg werk S|Winterräder|rad 27 33 W,rad 27 67 W,werkzeug 70 29 E
Ersatzteillager|lager rohr lauf E|Teilenummern 821 – 963|rag 32 29 W,rag 32 44 W,rag 70 67 E,hub 64 31 N
Reifenmontage|spur steg werk S|Montage · Spur 1|heber 27 26 N,werkzeug 34 23 N,rad 68 75 S,rad 78 75 S
`)

stockwerk(4,`
Haupttreppe|tritt glas etage E|UG · Weinkeller
Keller|stein glas tarif W|Waadt · Jahrgang 89
Haustechnik|rost rohr sicherung S|Poolheizung|werkzeug 68 29 E
Diensttreppe|tritt not etage W|Anlieferung UG
Doppelgarage|spur rohr werk E|Hausdienst · Schlüssel 2|rad 24 29 W,werkzeug 27 71 W
Waschraum|platten glas haken S|Gästewäsche|waeschebrett 76 72 E
Vorraum|matte glas bund N|Gartenzugang|schuhe 23 72 W
Vorrat|stein arbeit rezept N|Eingeweckt · September|mehl 28 28 N
Gartenstiege|tritt glas etage E|Geräte · UG
Haupttreppe 3|tritt schirm etage W|Erdgeschoss · Salon
Entrée|teppich schirm bund E|Gästeliste|schuhe 77 71 E
Speisekammer|stein glas tarif W|Chasselas · Reserve|flaschen 70 76 E
Diensttreppe 3|tritt glas etage E|Service · EG
Wohnzimmer|teppich schirm see S|Badesteg bei Sonnenuntergang|hocker 24 74 W,nacht 76 78 E
Esszimmer|filz glas foto N|Gala im Kursaal|bistro 69 69 E,stuhl 69 27 N
Wohnküche|platten arbeit rezept W|Zitronentarte|hocker 14 78 W
Wintergarten|stein schirm see E|Orangerie · 1926|hocker 23 70 W,pflanze 71 24 E
Gartenstiege 3|tritt glas etage S|Wintergarten · EG
Haupttreppe 4|tritt schirm etage E|Erster Stock · Gäste
Familienbad|platten glas spiegel E|Parfümflakons|wc 73 75 S
Elternzimmer|teppich schirm foto S|Sommer am See|nacht 71 29 N,nacht 19 30 N
Diensttreppe 4|tritt glas etage W|Wäsche · 1. OG
Galerie|parkett glas foto N|Kunstauktion · Genf
Dachaufgang|tritt glas etage S|Atelier · Privat
Gästezimmer|laeufer schirm see W|Alpensommer|nacht 49 79 S,tasche 73 24 E
Bibliothek|teppich schirm foto N|Lesung · Erstausgabe|hocker 25 31 W,stuhl 73 31 E
Balkon|stein glas see E|Bucht von Weggis|pflanze 25 75 W
Kofferboden|parkett glas film N|Tournee 1991|tasche 73 72 S
Schnitt|filz arbeit film W|Schnittliste · Szene 17|stuhl 26 31 N,koffer 77 72 S
Dachflur|laeufer not haken E|Künstlergarderobe|tasche 21 77 S
Diensttreppe 5|tritt not etage E|Studio · 2. OG
Kostüm|teppich glas spiegel E|Anprobe|hocker 73 77 E,nacht 74 32 E
Regie|filz studio klang N|Tonprobe · Spur 4|stuhl 61 28 N,koffer 70 79 E
Aufnahmeraum|buehnentape studio film W|R17 · Hinter der Kamera|koffer 26 72 W,tasche 70 24 N
Requisite|parkett arbeit film N|Szene 17 · Podium|tasche 28 72 S
Seitengang|matte not haken S|Künstlerausgang|tasche 81 27 N
Aussentreppe|tritt not etage S|Fluchtweg · Ost
Pförtnerloge|filz arbeit bund N|Nachtwache|stuhl 31 66 W,ordner 71 69 S
Bootshaus|rost rohr tau E|Seezeichen|kabel 74 75 E
Gartenhaus|stein glas haken W|Gartenschere und Samen|mehl 69 29 N
Badehaus|platten schirm tau E|Privatbad|schuhe 23 69 W,waesche 73 76 E
`)

stockwerk(5,`
Arkaden|stein glas see N|Kapellbrücke · 1912|zeitung 25 73 S,bistro 35 68 S,bistro 68 66 S,bank 77 24 N
Bäckergasse|stein schirm tarif S|Luzerner Lebkuchen|brot 23 23 N,mehl 29 29 W,zeitung 77 67 S,bistro 68 33 E
Alte Markthalle|stein glas tarif E|Wochenmarkt · Di und Sa|obst 36 68 S,obst 42 68 S,kaffee 67 31 N,flaschen 70 26 N,hub 28 77 W
Kühlraum|platten rohr sicherung N|Kühlkette · 4 °C|kuehl 21 29 W,flaschen 75 25 E,flaschen 71 70 E
Gewölbe|stein glas see E|Zunft zu Safran|flaschen 25 25 N,bank 76 70 S
Materialraum|lager arbeit werk E|Sperrgut|werkzeug 70 28 E,mehl 30 69 W
Zollhalle|platten raster lauf S|Seefracht · Kontrolle|scanner 29 74 S,archiv 68 27 N,archiv 78 27 N,gurt 71 68 E
Seehangar|spur steg tau W|Wasserflug · Steg 2|trieb 24 34 W,werkzeug 30 27 W,hub 73 75 S,rollkorb 71 26 E
Kiosk|matte glas druck W|Luzerner Tagblatt|zeitung 68 28 E
Konditorei|teppich schirm rezept S|Birnenweggen|kaffee 22 66 S,bistro 70 29 E,bistro 67 71 E
Mehllager|lager rohr tarif W|Mühle · Lieferung 3|mehl 33 73 S,mehl 67 24 N
`)

stockwerk(6,`
Stegaufgang|tritt not etage S|Steg · 3,10 m|werkzeug 25 30 N
Hallensteg|rost steg tau N|Kran 2 · Traglast 4 t|kabel 21 25 N,werkbank 32 26 N,werkzeug 63 31 E,kasten 79 71 S
Abstieg|tritt not haken E|Rettungswesten|koffer 78 73 E
Kranstand|rost arbeit sicherung W|Hauptschalter Kran|steuer 72 28 E,stuhl 72 41 E
Boot auf Böcken|lager steg tau N|Rumpf 63 · Seeseite|rag 69 28 N,werkzeug 25 68 W,kabel 78 26 E
Werkbank|lager arbeit werk W|Aussenborder|motor 27 28 N,werkzeug 68 68 S
Umkleide|matte glas haken S|Nasszeug|schuhe 24 66 S,waesche 74 28 E
Fahrweg|spur steg sicherung E|Bootstransport frei|hub 18 27 W,kasten 78 72 E
Hoftor|rost not lauf W|Ausfahrt · Kleinboote|rollkorb 73 27 E
Flughalle|spur steg flug E|Bodendienst · Flug 31|trieb 30 36 N,werkzeug 37 30 W,kabel 68 72 S,hub 78 34 E,rad 28 67 W
Flugstand|filz raster flug N|Windfeld · Süd|schreibtisch 28 71 S,stuhl 28 59 S,archiv 72 26 N
Schichtbüro|matte arbeit lauf W|Spätschicht|stuhl 76 72 E,ordner 26 24 N
Werkzeugraum|lager rohr werk E|Werkzeugsätze|rag 28 30 W,rag 28 45 W,werkzeug 72 70 E
Tauwerk|rost glas tau W|Spleissplan|kabel 23 29 W,kabel 36 29 W,werkzeug 73 69 S
Segelmacherei|lager steg tau S|Fock · Schnitt 7|naeh 72 71 S,rollen 26 26 N,rollen 36 26 N,naeh 74 27 N
Packerei|lager rohr lauf N|Segelsäcke · 12|rollkorb 23 72 S,rollkorb 36 72 S,hub 68 26 E
`)

stockwerk(7,`
Alte Strasse|stein not karte W|Susten · Baustart|sand 25 71 W,telefon 79 28 E
Unterer Lauf|tritt not etage E|Unterer Stollen
Fensternische|stein glas karte S|Schöllenen · 1956|kasten 28 69 W
Materiallager|lager rohr werk E|Anker und Dübel|rag 26 31 N,werkzeug 74 69 S
Mittelpodest|tritt not sicherung W|Lüftung 02|kasten 74 27 N
Oberer Lauf|tritt not etage N|Brückenebene
Werkbude|matte arbeit lauf W|Sprengpause 12.30|werkzeug 71 69 E
Felsgang|rost not karte E|Notstollen|kabel 24 27 N
Brückenansatz|stein glas etage E|Ausgang · Reuss|sand 23 69 W
Strassengalerie|spur steg karte S|Schutzgalerie · km 4,2|sand 16 29 N,werkzeug 37 22 N,kabel 58 78 S,kabel 62 78 S,rag 78 27 E,kasten 89 72 S
Obere Galerie|lager not sicherung E|Sicherungsnetz|kabel 22 27 N,sand 64 27 E,werkzeug 77 67 S
Bauhütte|matte schirm tarif S|Kaffee am Pass|stuhl 26 68 W,kaffee 74 25 E
Pförtnerhaus|filz arbeit bund N|Torschlüssel|stuhl 34 72 W
Streckenposten|tritt raster karte E|Verkehrsleitzentrale|pult 29 27 N,stuhl 29 38 N,ordner 69 67 S
`)

stockwerk(8,`
Wasserwerk|rost steg sicherung E|Zulauf 2|rohr 31 71 S,kasten 72 32 E
Wartungsbrücke|tritt not werk N|Laufsteg · Pumpensatz|werkzeug 27 23 N,kasten 75 72 S
Abgang|tritt not etage W|Maschinenebene|kasten 22 27 W
Pumpenraum|rost steg sicherung S|Pumpe 4 · Rückwasser|rohr 34 31 N,kabel 64 68 S
Maschinensaal|spur steg sicherung N|Notstromkreis III|werkzeug 28 66 S,steuer 66 72 S,rad 81 71 E
Schaltnische|rost arbeit lauf N|Schlüsselplan|technik 26 72 W,technik 39 72 W
Kabelgang|rost not werk E|Starkstrom|technik 73 32 E
Montageweg|lager rohr lauf N|Wartung 16.00|werkzeug 28 73 S,kabel 73 28 E
Schaltgang|rost not sicherung E|Trennschalter West|technik 27 24 N,technik 39 24 N
Fahrzeughalle|spur steg werk W|Reparaturkolonne|heber 68 26 N,rad 76 28 N,hub 24 68 S,werkzeug 69 67 S
Prüfstand|rost arbeit sicherung N|Motoren · Stand B|trieb 28 32 N,rad 66 66 E,werkzeug 75 72 E
Werkstatt|lager steg werk N|Lagerabzug|werkzeug 24 34 W,rag 69 24 N,rag 77 24 N,hub 71 74 E
Materialgang|lager rohr lauf E|Werkzeugausgabe|rag 28 72 S,rollkorb 68 27 N,rollkorb 78 27 N
Kantine|platten raster tarif W|Geschirrrückgabe|kaffee 18 36 W,rollkorb 76 31 E,mehl 83 68 E
Druckschleuse|rost not sicherung W|Schleuse 2 · Prüfdruck|technik 29 27 W,technik 29 38 W,kasten 72 68 E
Grossküche|platten arbeit rezept S|300 Portionen · Nachtwache|kuehl 79 23 N,kuehl 83 23 N,ofen 28 37 W,ofen 28 45 W,mehl 72 73 S,rollkorb 79 72 E
Fahrdienst|filz arbeit bund S|Schlüssel · Fahrzeuge|ordner 23 27 N
Schlaftrakt|matte rohr haken N|Stube 04 · Nachtruhe|tasche 28 40 N,tasche 73 61 S,bank 68 39 N,bank 31 61 S
Unterkunft|matte schirm foto N|Ausgang · Sonntag|tasche 27 71 W,nacht 73 67 E
Sanität|platten raster kreuz W|Triage|medizin 25 66 S,liege 68 31 N,arzt 70 69 S
Schichtausgabe|platten glas tarif E|Tabletts · Essen 02|rollkorb 74 69 S,kaffee 31 27 N
Spülküche|platten rohr rezept E|Sauberes Geschirr|rollkorb 25 73 S,rollkorb 70 25 E
Wäscheausgabe|matte raster haken S|Tausch am Freitag|spind 75 29 N,rollkorb 30 71 S
Filterkammer|rost not sicherung W|Frischluft 3|technik 73 25 E,technik 73 37 E,werkzeug 28 72 S
Rückkühler|lager steg werk N|Kreislauf B|motor 73 29 N,werkzeug 22 68 S
Rohrschacht|rost not sicherung S|Druckminderer|kabel 28 26 N,rohr 71 72 S
Regie|filz studio klang E|Zuspielung 4|technik 69 26 E,technik 69 36 E,stuhl 26 70 W
Schnittplatz|filz studio film W|Archivband Nr. 017|archiv 24 69 S,stuhl 33 28 N,technik 78 25 E
Filmarchiv|lager not film W|Originale · Nur intern|film 26 71 S,film 36 71 S,film 74 25 N
Schichtzimmer|laeufer schirm foto W|Bergurlaub|nacht 24 69 W
Stationszimmer|platten arbeit kreuz E|Wachbuch|medizin 71 27 E,stuhl 34 68 W
Behandlung|platten raster kreuz N|Behandlung II|arzt 71 26 N,medizin 26 68 S,stuhl 68 67 S
`)

stockwerk(9,`
Glasgang|stein glas karte W|Panorama Eiger|pflanze 77 69 E
Empfang|teppich schirm bund E|Hotel Bellevue|tasche 75 68 S,zeitung 24 73 W
Dachtreppe|tritt glas etage W|Panoramadach|tasche 26 25 N
Garderobe|matte glas haken E|Skischule · Gruppe Rot|schuhe 22 68 W,schuhe 74 73 E
Hotelbar|teppich schirm tarif N|Heisse Schokolade|kaffee 76 29 E,bistro 68 72 S,hocker 39 69 S
Zimmerflur|laeufer glas etage S|Zimmer 201 – 208|tasche 29 28 N,wagen 74 73 S
Frühstück|parkett schirm rezept S|Zmorge ab 06.00|kaffee 31 31 N,bistro 68 28 N
Suite|teppich schirm see S|Winter am Brienzersee|nacht 73 26 E,nacht 73 84 E,tasche 23 67 W
Skiverleih|matte raster tarif S|Tagessatz · Ski und Stöcke|schuhe 27 35 N,schuhe 72 65 S,werkzeug 74 28 E
Gasthaus|parkett schirm rezept N|Käseschnitte|kaffee 24 71 W,bistro 69 73 S,flaschen 72 28 E
Talstation|tritt glas karte W|Tal · Letzte Fahrt 17.15|gurt 29 39 E,gurt 70 66 W,zeitung 23 73 W
Pistenwerk|lager steg werk S|Raupe · Spurketten|rad 26 67 S,werkzeug 72 25 E,rag 75 73 E
Bergstation|tritt glas karte S|Berg · Lawinenstufe 3|skibank 25 70 N,gurt 69 29 E,koffer 79 67 E
Betriebsraum|rost rohr sicherung N|Seilbremse|werkzeug 29 70 S
Skikeller|matte arbeit haken W|Bindungsservice|skibank 27 26 N,schuhe 74 69 E
Bergrettung|platten raster kreuz E|Rettungsstation|medizin 27 27 N,arzt 73 73 S,liege 27 71 W
Trockenraum|matte rohr haken N|Handschuhe · Trockenfach|schuhe 28 69 S,schuhe 74 31 E
`)

stockwerk(10,`
Leiterhaus|tritt not etage W|Steigturm 2
Ruheraum|teppich schirm foto E|Staffelfoto|hocker 31 69 W
Waschraum|platten glas spiegel S|Flugdienst|wc 77 67 E
Spinde|matte not haken E|Nachtdienst|schuhe 25 72 S
Verbindungsgang|tritt not flug N|Nachtfreigaben|kasten 22 27 N
Prüfplatz|rost arbeit sicherung W|Bordfunk|stuhl 28 29 W
Fernstation|filz studio klang S|AC · Kanal 1|technik 73 30 N,technik 83 30 N,stuhl 28 69 S
Hoftreppe|tritt not etage E|Ausgang Hof
Wetterhütte|matte arbeit flug W|Wind 240° · 8 kn|technik 25 71 W
Westhangar|spur steg flug S|Werft West · Fahrwerk|trieb 28 32 N,trieb 74 66 E,rad 76 77 S,werkzeug 33 34 W,hub 79 24 W,schiene 24 72 S
Werkbucht|lager arbeit werk N|Reparaturplatz 3|heber 29 27 N,werkzeug 36 28 E,rag 76 72 S,rad 65 72 W
Rolltor West|spur not sicherung E|Rolltor · Antrieb|steuer 26 72 S,kasten 68 26 E
Nordhalle|spur steg flug W|Bereitschaft Nord|trieb 75 31 E,schiene 72 73 S,werkzeug 34 68 W,rad 27 74 W,hub 26 26 N
Reprografie|lager rohr druck E|Belichtung · Blaupause|kopie 27 31 W,rollen 73 72 S,hub 25 69 S
Druckvorstufe|filz raster druck W|Passerkontrolle|schreibtisch 71 72 S,stuhl 71 60 S,archiv 24 28 N
`)

stockwerk(11,`
Reifentreppe|tritt not werk S|Laufrollen|rad 72 27 N,werkzeug 72 74 E
Personalgang|matte rohr post N|Schichtwechsel 22 Uhr|bank 30 75 S,schuhe 72 28 N
Prüfstand|rost arbeit sicherung S|Hydraulik B|trieb 27 29 W,werkzeug 34 73 S,rad 77 66 E
Umkleide|matte raster haken E|Schutzhelm ab Werkstor|schuhe 27 38 N,schuhe 71 68 S,waesche 74 26 E
Vorführpanzer|spur steg werk N|Schnittmodell 17|werkzeug 22 75 S,rad 73 25 N,steuer 80 77 S
Prüfspur|spur not sicherung W|Rollenbremse|steuer 25 24 N,rad 75 77 S
Werkzeug|lager arbeit werk E|Messmittel · kalibriert|rag 29 73 S,werkzeug 70 28 E
Montage|spur steg lauf S|Endmontage · Linie 2|rad 23 73 W,rad 30 73 W,werkzeug 76 26 N,trieb 67 69 S
Prüfbühne|rost arbeit sicherung E|Abnahme · 21 Uhr|technik 71 28 E,steuer 26 71 S
Portierloge|filz arbeit bund W|Einlass · Lieferanten|stuhl 32 68 W
Pausenraum|platten schirm tarif S|Schichtmenü|kaffee 29 27 N,flaschen 71 74 E,tischreihe 28 69 S
Kulissenbau|lager studio film N|Kulisse · Bundeshaus|naeh 25 67 S,rag 74 29 N,werkzeug 69 69 S
Requisite|lager arbeit film W|Inventar 12 · Standarte|film 27 28 N,koffer 74 72 S,rollkorb 68 26 E
Malersaal|lager steg druck S|Farbmuster|naeh 26 71 W,werkzeug 71 27 E,stange 32 23 N
Fundus|parkett rohr haken N|Schrank 16 · Westen|rollkorb 26 29 N,film 74 71 S,stange 68 26 N
`)

// Das Filmrollenregal deckt die Mitte des Projektorgangs gegen die schräge
// Sicht durch die Regiescheibe. Westdurchgang und Fluchtweg bleiben offen.
stockwerk(12,`
Glasbrücke|laeufer not etage W|Übertragung · A|kasten 22 23 N
Rang|teppich studio film N|Plätze A1–A18|reihe 25 28 N,reihe 72 28 N,reihe 25 70 N,reihe 72 70 N
Seitentreppe|tritt not etage E|Regietreppe|koffer 72 24 N
Kulissen|buehnentape studio film W|Szene 19 · Direkt|film 27 27 W,schiene 85 31 N
Bühne|buehnentape studio klang E|Rotlicht · Sendung|schiene 73 69 S,koffer 27 25 N
Seitensteg|tritt not sicherung E|Bühnenstrom|kasten 70 26 E
Hofeingang|matte glas post W|Akkreditierung|gurt 28 74 S
Bildtechnik|filz studio klang N|Bildmischer · 02|technik 24 29 W,technik 24 43 W,stuhl 68 69 S
Projektorgang|rost not film W|Projektor · A|film 16 28 W,technik 72 74 E
Setzerei|lager steg druck N|Abzug · letzte Ausgabe|archiv 24 71 S,werkzeug 32 74 S,hub 72 25 E
Zeitungsbüro|filz raster druck S|Berner Blatt · Titel|kopie 74 33 E,archiv 29 68 W,stuhl 70 65 S
Lauben|stein glas see E|Bärenplatz · Bern|zeitung 23 29 N,bistro 32 26 N,bistro 64 72 S,obst 73 72 S,bank 83 24 N
Passage|stein glas tarif W|Unter den Lauben|zeitung 29 27 N,obst 68 71 S,bistro 72 26 E
Café|teppich schirm rezept E|Berner Mandelbärli|kaffee 28 23 N,kasse 72 23 N,bistro 39 72 S,bistro 63 72 S
Dachatelier|parkett studio foto S|Bundesplatz · Probe|schiene 28 74 S,film 73 24 E,schreibtisch 68 68 N
Pförtnerraum|matte arbeit bund E|Gästepässe|stuhl 31 68 W
Publikumsfoyer|teppich glas film W|Heute · Sondersendung|gurt 33 27 N,gurt 33 37 N,zeitung 72 69 E,reihe 73 28 N,reihe 73 38 N
Schaltraum|rost not sicherung N|Sendestrecke 1|technik 73 26 E,technik 73 37 E,technik 73 48 E,stuhl 29 70 S
Presselounge|teppich schirm druck W|Presse · Agenturen|bistro 27 29 N,kaffee 67 29 N,zeitung 72 67 S
Maske|parkett glas spiegel N|Maske 2|hocker 27 37 N,hocker 62 37 N,rollkorb 74 71 S
`)

// Freie Wandfelder zwischen den sichtbaren Stahlprofilen der Südwände.
// Die Grenzen entsprechen den X-Koordinaten im Grundriss.
saele[1].Bad.wandfeld=[17.08,18.406]
saele[1].Bad.montagehoehe=1.75
// Die Profile der Sortierhalle stehen 3 m vom jeweiligen Wandanfang.
saele[2].Zwischenlager.wandfeld=[.35,2.74]
saele[2].Rücklauf.wandfeld=[25.82,30.88]
saele[2].Werkstatt.wandfeld=[11.58,13.98]
saele[6].Stegaufgang.wandfeld=[2900.37,2902.72]
saele[6].Stegaufgang.montagehoehe=4.24
saele[9].Suite.wandfeld=[496.31,499.52]

stockwerk(13,`
Verteilervorplatz|tritt arbeit sicherung N|Personal · Leitstand
Treppenfuss|tritt not sicherung W|West · 10
Verteilerpodest|tritt arbeit bund N|Versorgung · 18
Werkpodest|lager arbeit sicherung N|Wartung · 26
Gittersteg|rost arbeit sicherung E|Kühlpumpen · 18
Pförtnerloge|matte schirm bund W|Lieferungen bis 08.00
Werkzeugausgabe|lager arbeit sicherung S|Ausgabe · Rückgabe
Werkzeuglager|lager not bund N|Schlüssel 17
Verteiler West|rost arbeit sicherung S|Verteiler West
Wartungsraum|lager arbeit sicherung S|Wartungsplan
Westschleuse|matte not bund N|Anmeldung 3
Garderobe|matte glas bund S|Schicht B
Waschraum|platten glas spiegel N|Waschraum
Kabelzugang|rost not sicherung W|Kabelanlage
Pumpenraum|rost arbeit sicherung N|Kühlkreislauf
Kabelkammer|rost arbeit sicherung E|Hauptleitung
Wendepodest|matte not bund E|Treppe 3
Ostschleuse|matte not bund E|Betrieb Ost
Kabelverteiler|rost arbeit sicherung S|Kabelplan
Westfenster|tritt arbeit bund E|Abfahrten
Kartenraum West|filz glas foto S|Passstrasse
Leitstand|tritt studio sicherung E|Funk 02
Gerätebucht Ost|rost arbeit bund N|Ersatzteile
Wartungsschleuse|matte not sicherung N|Evakuierung
Treppenabsatz|tritt arbeit sicherung W|Sammelplatz
Werkstattfenster|rost glas bund N|Prüfbericht
Prüfgalerie|rost arbeit sicherung W|Zugang P
Hallenpodest|tritt not bund E|Fahrzeughalle
Hallenabgang|matte arbeit bund S|Motorendienst
Eingang Fahrzeughalle|tritt glas sicherung N|Prüfstand
`)
