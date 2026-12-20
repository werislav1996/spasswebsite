/* HOUSE OF THE TED · Regiebuch. Indizes in der Route sind zugleich Checkpoints.
   Beim zweiten und vierten Halt fällt die Entscheidung für den nächsten Raum. */
'use strict';
window.House = (() => {
  const guns = [
    // Name, Magazin, Takt, Ladezeit, Streukegel, Schaden, Projektile, Foley, Automatik, Farbe, Mechanikzyklus
    ['Dienstpistole',8,.20,1.00,0,2,1,0,false,'#ffde82',.168],
    ['Doppelpistolen',16,.13,1.28,.007,2,1,1,true,'#ffab4c',.169],
    ['Schrotflinte',5,.64,1.58,.083,2,7,3,false,'#ff6f31',.583],
    ['Maschinenpistole',28,.076,1.48,.018,1.3,1,6,true,'#ffe9bd',.109],
    ['Schwerer Revolver',6,.46,1.41,.002,5,1,9,false,'#ff613c',.4],
    ['Energiestrahler',20,.095,1.72,.004,2.1,1,11,true,'#64ffff',.155],
    ['Teds Dosenöffner',9,.29,1.12,.027,3,3,14,true,'#c9ff49',.265]
  ].map(([name,cap,rate,load,spread,damage,pellets,sound,auto,color,cycle])=>
    ({name,cap,rate,load,spread,damage,pellets,sound,auto,color,cycle}));
  const species = [
    // Kürzel, Aktenname, Widerstand, Zeit bis Angriff, Angriff, Schwachpunkt, Klang, Grösse
    ['shift','Fabrikarbeiter',4,4.8,'claw','head',91,1],
    ['cook','Schlachthauskoch',6,5.4,'knife','head',123,1.06],
    ['runner','Rasender Infizierter',3,3.25,'dash','head',218,.88],
    ['crawl','Zerrissener Kriecher',4,4.1,'crawl','back',68,.86],
    ['armor','Infizierter Sicherheitsmann',8,5.6,'shield','core',85,1.1],
    ['butcher','Schlächter',9,5.5,'chop','head',56,1.25],
    ['leap','Sprungbestie',4,4,'jump','jaw',156,.98],
    ['spider','Schachtjäger',5,4.8,'wall','back',246,.91],
    ['rat','Kanalbestie',3,3.7,'swim','head',314,.88],
    ['fly','Flügelparasit',3,4.3,'dive','core',392,.89],
    ['bun','Brutkriecher',5,4.2,'maul','jaw',108,1],
    ['vendor','Druckträger',10,5.8,'acid','core',145,1.13],
    ['bot','Industriezerleger',6,4.6,'spin','core',195,1],
    ['guard','Schwerer Versuchssoldat',11,5.3,'pulse','core',65,1.17],
    ['cashier','Infizierte Angestellte',5,4.9,'jerk','head',290,.97],
    ['lobster','Scherenmutant',6,4.7,'scuttle','head',165,1.04],
    ['grinder','Maschinenmutant',8,5.8,'roll','core',61,1.1],
    ['hook','Kettenhänger',6,5.1,'swing','head',112,1.13],
    ['shard','Knochenwerfer',5,4.5,'shards','back',346,1],
    ['snow','Kryoleiche',7,5.7,'stiff','core',74,1.27],
    ['eel','Abwasserparasit',4,4.3,'coil','head',249,1],
    ['squid','Tentakelmutant',6,5.3,'spit','core',182,.94],
    ['sentry','Sicherheitsdrohne',5,4.8,'orbit','core',377,.94],
    ['vial','Tankexperiment',6,5.6,'spray','core',202,1.14],
    ['mimic','Bodenlauerer',5,4.1,'spring','jaw',83,1],
    ['moth','Nachtjäger',4,4.4,'flutter','head',436,1.08]
  ].map(([id,name,hp,time,attack,weak,pitch,size],i)=>({id,name,hp,time,attack,weak,pitch,size,i}));
  const types = Object.fromEntries(species.map(s=>[s.id,s]));
  const intro = [
    'M|Unser neuer Burger. Der Double Thunfisch Supreme.',
    'L|Und dafür hast du die alte Dose aus dem Keller geholt?',
    'M|Die stand da schon, als mein Vater die Fabrik gekauft hat.',
    'D|Alle Leitungen sind tot. Ich spiele Teds letzten Funkspruch ab.',
    'T|Martin. Die Burger bewegen sich.',
    'D|Ich bin in der Zentrale. Findet den General!'
  ];
  const endings = [
    ['NACHSCHLAG','D|Zu wenige sind rausgekommen. Ich muss das Tor versiegeln.',
      'L|Da fährt noch ein Lieferwagen vom Hof. Wer sitzt da am Steuer?',
      'T|Der Fahrer hat Sesam auf dem Kopf.'],
    ['SCHICHTENDE','D|Der Bus ist voll. Alle Überlebenden sind in Sicherheit.',
      'M|Haben wir wirklich jede einzelne Dose erwischt?',
      'L|Im Kühlfach vom Lieferwagen klopft etwas.'],
    ['NEUE SPEISEKARTE','D|Alle sechs Akten entschlüsselt. Das Gegenmittel ist im Sprinklernetz.',
      'L|Die Belegschaft ist draussen. Die letzte Dose ist eingeschmolzen.',
      'T|Ich erkläre diese Filiale offiziell für geschlossen.']
  ];
  const pizza=['M|Und jetzt?','T|Jetzt bestellen wir Pizza.'];
  // Jede Zeile beschreibt einen eigenen Schauplatz mit Kulissen, Auftrittsfolge und Funk.
  // Zusätze hinter / sind eine zweite, zeitversetzte Gruppe.
  // Die kurzen Schichtnotizen erscheinen auch an den Türen der Nebenwege.
  const clues={
    yard:'Tor 3 offen · Letzte Lieferung 23:47',diner:'Personalbüro · 38 Personen fehlen',wash:'Spülwasser positiv auf Kultur 09',
    drive:'Bestellung 009 wartet seit 1968',grill:'Kerntemperatur steigt ohne Gas',smoke:'Abluft führt ins Personalbüro',
    cold:'Beweismittel unter Verschluss',kitchen:'Küchenchef seit 23:50 vermisst',
    belt:'Linie 4 · Stückzahl unbekannt',bridge:'Sicherungsseil gerissen',roller:'Walze blockiert · Knochenfund',
    tools:'Notfallausgabe für Schicht B',press:'Verpackung meldet Herzschläge',scrap:'Rückrufware nicht vernichtet',
    control:'Handbetrieb aus der Tiefe gesperrt',mill:'Fremdkörper im Einzug',
    ice:'Pfotenabdrücke auf frischem Eis',freezer:'Notentriegelung eingefroren',cargo:'Frachtbrief mit Teds Unterschrift',
    glacier:'Dose 09 · Rückstellproben',fans:'Enteisung seit 7 Tagen überfällig',storage:'Kältemittel tritt aus',
    archive:'Probe 38 · Heute doppelt so gross',frost:'Wärmebild zeigt einen Puls',
    sewer:'Einleitung aus der Grossküche',pump:'Pumpe 2 zieht Fell',drain:'Kein Rückweg bei Hochwasser',
    boat:'Fischdepot des Generals',lock:'Pegel steigt um 9 cm pro Minute',sludge:'Schwimmweste angeknabbert',
    dock:'Letzter Kontakt zum General',basin:'Sonar meldet 800 kg',
    security:'Personalnummer 001 · Rohstoff',isolation:'Warnung vor Proband 09',decon:'Säure statt Desinfektionsmittel',
    tanks:'Augen öffnen sich bei Annäherung',experiment:'Serumtest abgebrochen',quarantine:'Dichtung seit 00:59 undicht',
    genes:'Sequenz T · Katzenminze',cell:'Versuchstier hat das Schloss geöffnet',
    ruin:'Selbstzerstörung läuft',escape:'Letzter Aufruf für Schicht B',cable:'Leitung führt zum Nest',
    train:'Zug 09 · Abfahrt verzögert',reactor:'Überdruck im Kühlkreislauf',debris:'Tragwerk versagt',
    vault:'Originalrezept unter Verschluss',heart:'Mutterkultur · 1968',roof:'Rettungsflug 09 · Letzter Anflug'
  };
  function room(name,kit,wave,line){return {name,kit,wave,line,clue:clues[kit]};}
  function boss(name,number,risk,model,phases,taunt,after){
    return {name,number,risk,model,taunt,after,phases:phases.map(s=>{
      const [label,move,weak,hint,hp,seconds]=s.split('|');return {label,move,weak,hint,hp:+hp,seconds:+seconds};
    })};
  }
  const chapters=[
    {
      title:'Die letzte Bestellung',site:'Restaurant West',time:'23:48',tint:0x67ded2,wall:0x556a61,weapon:1,
      rescue:'Kellnerin',event:'chase',switch:'Kühlung',danger:'Fettbrand',file:'Dose 09 wurde 1968 als lebende Kultur eingelagert.',
      start:'D|Martin, was war in diesen Burgern?',help:'L|Da rennt jemand aus dem Gastraum. Pass auf die Kellnerin auf!',
      saved:'F|Ich öffne euch den Seiteneingang. Nehmt meine Pistolen!',lost:'M|Jetzt bleibt uns nur der Weg durch die Spülküche.',
      route:[
        room('Parkplatz','yard','shift cashier / runner bun','M|Ich glaube, das Haltbarkeitsdatum war doch wichtig.'),
        room('Empfang & Verwaltung','diner','cook runner / cashier shift','D|Die Augen leuchten rot. Zielt auf den Kopf!'),
        [room('Spülküche','wash','crawl cook shift / bot lobster','L|Ich werde nie wieder hier essen.'),
         room('Drive-in','drive','runner bun / cashier','M|Zwei zum Mitnehmen. Und bitte ohne Zähne.')],
        room('Grillküche','grill','cook bun / butcher lobster','D|Schiesst auf den gelben Schalter, sonst brennt die Küche aus!'),
        [room('Räucherkammer','smoke','crawl butcher / cook bun','L|Das ist kein Grillgeruch. Runter mit den Köpfen!'),
         room('Kühlraum','cold','spider cook / leap','D|Im Kühlraum liegt die erste Akte. Schiesst auf die Mappe!')],
        room('Nachtschicht','kitchen','','M|Wer hat dem Koch zwei Hackbeile gegeben?')
      ],
      boss:boss('Der Nachtkoch','K–01','III','cook',[
        'Pfannenschild|pan|left|Pfanne zerschiessen|14|4.8',
        'Gesichtsmaske|pot|head|Helm absprengen|19|3.9',
        'Gasbrand|gas|core|Gasventil treffen|25|3.2'
      ],'A|Pfanne und Helm halten die Schüsse ab. Zerlegt seine Ausrüstung!','D|Der Lastenaufzug fährt wieder. Folgt dem Förderband.')
    },
    {
      title:'Die Fabrik',site:'Fertigung Nord',time:'00:04',tint:0xffbb61,wall:0x696050,weapon:2,
      rescue:'Schlosser',event:'rail',switch:'Bandstopp',danger:'Bandriss',file:'Die Produktion liefert direkt in die Versuchskammer unter dem Werk.',
      start:'D|Die Linie läuft auf dreihundert Prozent. Niemand steht am Pult.',help:'M|Das Geländer bricht! Haltet ihm den Rücken frei!',
      saved:'W|Danke! Durch die Werkzeughalle kommt ihr an der Presse vorbei.',lost:'L|Die Brücke ist weg. Wir müssen runter zu den Walzen.',
      route:[
        room('Fleischverarbeitung','belt','shift grinder / armor hook','L|Hörst du das? Die Dosen kratzen von innen.'),
        room('Wartungssteg','bridge','spider hook / runner','D|Die grünen Westen sind unsere Leute.'),
        [room('Walzenwerk','roller','butcher armor / grinder crawl','M|Hier werden die flachen Burger gemacht.'),
         room('Werkzeughalle','tools','bot cook / guard','L|Eine Schrotflinte im Werkzeugschrank. Natürlich. Gewinde zwölf.')],
        room('Verpackung','press','vendor bun / shift spider','D|Stoppt das Band am Schaltkasten! Gleich reisst die Kette!'),
        [room('Schrottgrube','scrap','bot grinder / butcher guard','L|Die ganze Linie ist auf uns runtergekommen.'),
         room('Leitstand','control','armor fly / vendor','D|Hinter dem Pult liegen die Frachtpapiere.')],
        room('Zerkleinerer','mill','','M|Die Maschine hat einen Puls.')
      ],
      boss:boss('Der Fleischwolf','M–17','IV','mill',[
        'Einzug|feed|core|Bandsteuerung links zerstören|19|6.2',
        'Kreissäge|saw|left|Rechte Presse stilllegen|26|5.3',
        'Überlast|jam|right|Beide Sicherungen knacken|30|6.8'
      ],'D|Unterbrecht die Stromzufuhr. Hütet euch vor den Sägeblättern!','M|Das war das letzte Mal, dass ich Überstunden bestelle.')
    },
    {
      title:'Tiefkühlware',site:'Kältespeicher',time:'00:21',tint:0x65c5ff,wall:0x68809c,weapon:3,
      rescue:'Kältetechnikerin',event:'cage',switch:'Enteisung',danger:'Eisbruch',file:'Kälte hält die Kultur nicht auf. Sie reagiert auf Katzenminze.',
      start:'D|Minus achtunddreissig Grad. Eine Wärmespur bewegt sich im Eis.',help:'W|Ich sitze im Gitter fest! Schiesst das Schloss auf!',
      saved:'W|Die Eiswand ist offen. Bleibt weg vom Stickstoff!',lost:'L|Wir müssen zwischen den Containern durch.',
      route:[
        room('Schockfroster','ice','leap shard / fly snow','M|Teds Pfotenspuren führen bis zum Eis.'),
        room('Kühlzelle','freezer','spider runner / rat','L|Das gelbe Schloss! Die Technikerin kommt nicht raus.'),
        [room('Containerfeld','cargo','rat armor / guard snow','M|Nummer neun. Immer wieder diese Nummer.'),
         room('Eisgalerie','glacier','snow shard / leap','L|Im Eis stecken hunderte kleine Dosen.')],
        room('Verdampfer','fans','crawl spider / bot fly','D|Schaltet die Enteisung ein, bevor die Decke bricht!'),
        [room('Notlager','storage','guard runner / leap rat','M|Das Eis hat den Hauptweg verschüttet.'),
         room('Probenarchiv','archive','armor snow / spider','L|Die Akte ist noch lesbar. Wer hat die Proben unterschrieben?')],
        room('Nullkammer','frost','','D|Ihr steht direkt auf der Wärmespur.')
      ],
      boss:boss('Frostbeule','E–38','IV','ice',[
        'Permafrost|heat|left|Heizstab einschalten|21|7.6',
        'Kältefront|freeze|head|Beide Heizer treffen|29|8.3',
        'Taupunkt|blizzard|core|Heizen und Kern treffen|22|6.6'
      ],'A|Aktiviert die orangefarbenen Heizstäbe. Dann schmilzt der Eispanzer!','D|Der Boden taut auf. Zum Entwässerungsschacht!')
    },
    {
      title:'Die Kanalisation',site:'Siel 4 · Unterwerk',time:'00:39',tint:0x68e7ae,wall:0x405d51,weapon:4,
      lowWater: {
        room:{...room('Wartungssteg','pump','rat crawl / armor leap',''),low:true,
          lockAt:[-1.29,1.13,-.89],gap:1.6,clue:'Niedrigwasser · Das Schloss am Steg treffen'},
        rescue:'Pumpenwartin',worker:'repair'
      },
      rescue:'Wachmann',event:'guard',switch:'Schleuse',danger:'Flutwelle',file:'Ted hat eine Tonspur hinterlassen. Die Katzenminze bindet den Erreger.',
      start:'L|Das Boot hat ein Loch. Ich nehme die Seite mit dem Motor.',help:'D|Der Wachmann hält die Schleuse. Helft ihm!',
      saved:'W|Ins Boot mit euch. Ich öffne den alten Verbindungskanal.',lost:'M|Das Wasser zieht uns zum Abfluss!',
      route:[
        room('Regenüberlauf','sewer','rat eel / squid spider','M|Bisher war mein grösstes Problem hier das Gesundheitsamt.'),
        room('Pumpstation','pump','armor rat / leap','L|Hinter dem Wachmann kommt noch etwas aus dem Wasser!'),
        [room('Abflussrohr','drain','eel crawl / leap hook','D|Duckt euch. Das Rohr wird enger!'),
         room('Schmugglerkanal','boat','spider rat / hook','M|Ted hat hier einen Fischvorrat angelegt.')],
        room('Fluttor','lock','fly rat / crawl armor','D|Öffnet das Fluttor am gelben Schalter!'),
        [room('Faulbecken','sludge','rat crawl spider / bun fly','L|Das Wasser steigt und mein Schuh schwimmt weg.'),
         room('Messstation','dock','guard rat / shard','D|An der Messstation blinkt Teds Rekorder.')],
        room('Unterirdisches Hafenbecken','basin','','L|Das ist kein U-Boot. Das ist ein Schwanz.')
      ],
      boss:boss('Die Kanalbestie','R–04','V','rat',[
        'Tauchgang|dive|head|Der Welle folgen|20|5.9',
        'Rattenkönig|pack|core|Rudel abwehren|18|6.7',
        'Springflut|breach|right|Beim Auftauchen treffen|33|4.9'
      ],'M|Sie hat eine ganze Familie mitgebracht!','D|Die Labortür ist entriegelt. Ich habe Teds Sender wieder.')
    },
    {
      title:'Projekt Katzenminze',site:'Geheimlabor B',time:'01:03',tint:0x63ffd9,wall:0x62777a,weapon:5,
      rescue:'Laborantin',event:'door',switch:'Entlüftung',danger:'Gasaustritt',file:'Das Serum braucht getrocknete Katzenminze und genau neun Tropfen Sole.',
      start:'D|Forschungsprotokoll neun. Versuchstier hat den Versuchsleiter verhört.',help:'F|Hinter der Tür! Bitte trefft den gelben Riegel!',
      saved:'F|Die Probenkammer ist frei. Der General lebt noch!',lost:'L|Die Sperre bleibt zu. Versuchen wir den Dekontaminationsraum.',
      route:[
        room('Sicherheitsschleuse','security','guard sentry / armor vial','M|Auf dem Scanner steht mein Name. Als Rohstoff.'),
        room('Isoliertrakt','isolation','vial spider / runner','L|Die Laborantin sitzt direkt hinter der Blockade.'),
        [room('Dekontamination','decon','bot guard / fly leap','D|Achtung, die Duschen sind mit Säure gefüllt.'),
         room('Probenkammer','tanks','vial fly / vendor','L|In diesen Gläsern wachsen Augen.')],
        room('Versuchsstation','experiment','vial crawl / armor bot','D|Entlüftung an! Der Rauch frisst sich durch die Dichtungen.'),
        [room('Quarantäne','quarantine','spider leap / guard vial','M|Ich schmecke jetzt Farben.'),
         room('Genarchiv','genes','armor spider / bot','D|Das Rezept für das Gegenmittel ist in der roten Akte.')],
        room('Zelle 09','cell','','T|Martin? Ich bin hinter dem grossen Blechmann!')
      ],
      boss:boss('Prototyp 09','P–09','V','mech',[
        'Zielerfassung|scan|head|Der roten Optik folgen|24|5.4',
        'Greifarme|track|left|Offenes Gelenk treffen|32|4.1',
        'Kernschmelze|orbit|core|Zwischen die Platten zielen|37|3.6'
      ],'D|Er kopiert eure Bewegungen. Erst die Optik ausschalten!','T|Ich wusste, dass mit der Dose etwas nicht stimmt.')
    },
    {
      title:'Die letzte Dose',site:'Tiefenlabor · Ebene −9',time:'01:19',tint:0xff7561,wall:0x654b4e,weapon:6,
      rescue:'Einsatzleiter',event:'rail',switch:'Löschanlage',danger:'Deckeneinsturz',file:'Die Sprinkler sind an den Reaktorkern angeschlossen. Das ist unser Verteilernetz.',
      start:'T|Das war ein Fehler.',help:'L|Der Einsatzleiter hängt über dem Schacht. Gebt ihm Deckung!',
      saved:'W|Der Evakuierungszug wartet im Tunnel. Ich halte ihn auf!',lost:'D|Der Zug ist weg. Nehmt den Kabelschacht.',
      route:[
        room('Sprengzone','ruin','butcher moth / guard mimic','M|Ted, du hast ein ganzes Labor aufgegessen.'),
        room('Evakuierungsbrücke','escape','runner armor / spider','D|Ich verriegle die oberen Etagen. Macht schnell!'),
        [room('Kabelschacht','cable','bot guard / spider crawl','L|Diese Kabel bewegen sich von selbst.'),
         room('Rettungstunnel','train','armor runner / vendor','T|Mein Dosenöffner liegt in der Kiste. Er ist geladen.')],
        room('Reaktorring','reactor','guard bun / vendor shard','D|Löscht den Brand, sonst stürzt die Decke ein!'),
        [room('Trümmerfeld','debris','leap butcher / guard grinder','T|Das hier war mal mein Lieblingskeller.'),
         room('Ursprungsarchiv','vault','guard armor / fly','M|Das Etikett. Es ist gar keine Thunfischdose!')],
        room('Brutkammer','heart','','D|Das ist die Mutterkultur. Sie hat die ganze Fabrik nachgebaut!'),
        room('Dach · Landeplatz','roof','moth mimic / runner guard','A|Das Werk stürzt ein! Zum Hubschrauber, sofort!')
      ],
      boss:boss('Die Mutterkultur','Ω–00','VI','colony',[
        'Brutnest|brood|head|Brut stoppen · Auge treffen|33|6.8',
        'Sehnenriss|claw|left|Greifklaue absprengen|25|4.2',
        'Kernbruch|meltdown|core|Offenen Schlund treffen|49|5.6'
      ],'T|Lasst keinen einzigen Krümel übrig!','D|Die Mutterkultur ist zerfallen. Raus da!')
    }
  ];
  const calls=[
    'F|Hilfe! Es ist direkt hinter mir!',
    'W|Holt mich von diesem Steg!',
    null,'W|Hier drüben! Ich kann die Schleuse nicht mehr halten!',
    null,'W|Ich rutsche ab! Bitte helft mir!'
  ];
  const announcements=[
    'A|Die Geschäftsleitung bittet darum, mutierte Mitarbeiter weiterhin korrekt auszustempeln.',
    'A|Die heutige Burgerproduktion wurde aus hygienischen Gründen nur geringfügig reduziert.'
  ];
  const difficulties=[
    {name:'Einsteiger',time:1.26,hp:.8},{name:'Arcade',time:1,hp:1},{name:'Albtraum',time:.84,hp:1.18}
  ];
  const names={A:'Werksdurchsage',M:'Martin',L:'Lara',D:'Diana',T:'General Ted',F:'Mitarbeiterin',W:'Werksfunk'};
  const extra=['T|Ich habe trotzdem probiert.','D|Ein Treffer auf die gelbe Kiste wechselt deine Waffe.',
    'T|Die Neun ist meine Glückszahl. Meistens.','L|Die Sirene. Das ist die letzte Warnung!',
    'D|Die roten Ziele unterbrechen den Angriff.','M|Nachladen. Und zwar jetzt!'];
  return {guns,species,types,intro,endings,pizza,chapters,names,extra,announcements,difficulties,calls};
})();
