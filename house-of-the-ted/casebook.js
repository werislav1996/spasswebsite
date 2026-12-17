/* HOUSE OF THE TED · Regiebuch. Indizes in der Route sind zugleich Checkpoints.
   Beim zweiten und vierten Halt fällt die Entscheidung für den nächsten Raum. */
'use strict';
window.House = (() => {
  const guns = [
    // Name, Magazin, Takt, Ladezeit, Streukegel, Schaden, Projektile, Foley, Automatik, Farbe
    ['Dienstpistole',8,.20,1.00,0,2,1,0,false,'#ffde82'],
    ['Doppelpistolen',16,.13,1.28,.007,2,1,1,true,'#ffab4c'],
    ['Schrotflinte',5,.64,1.58,.083,2,7,3,false,'#ff6f31'],
    ['Maschinenpistole',28,.076,1.48,.018,1.3,1,6,true,'#ffe9bd'],
    ['Schwerer Revolver',6,.46,1.41,.002,5,1,9,false,'#ff613c'],
    ['Energiestrahler',20,.095,1.72,.004,2.1,1,11,true,'#64ffff'],
    ['Teds Dosenöffner',9,.29,1.12,.027,3,3,14,true,'#c9ff49']
  ].map(([name,cap,rate,load,spread,damage,pellets,sound,auto,color])=>
    ({name,cap,rate,load,spread,damage,pellets,sound,auto,color}));
  const species = [
    // Kürzel, Aktenname, Widerstand, Zeit bis Angriff, Angriff, Schwachpunkt, Klang, Grösse
    ['shift','Schichtarbeiter',4,4.8,'claw','head',91,1],
    ['cook','Zombiekoch',6,5.4,'knife','head',123,1.06],
    ['runner','Küchenhilfe',3,3.25,'dash','head',218,.88],
    ['crawl','Bodenkriecher',4,4.1,'crawl','back',68,.86],
    ['armor','Werkschutz',8,5.6,'shield','core',85,1.1],
    ['butcher','Metzger',9,5.5,'chop','head',56,1.25],
    ['leap','Springmaul',4,4,'jump','jaw',156,.98],
    ['spider','Schachtläufer',5,4.8,'wall','back',246,.91],
    ['rat','Riesenratte',3,3.7,'swim','head',314,.88],
    ['fly','Flugversuch',3,4.3,'dive','core',392,.89],
    ['bun','Doppelbeisser',5,4.2,'bounce','jaw',108,1],
    ['vendor','Snackautomat',10,5.8,'vend','core',145,1.13],
    ['bot','Putzroboter',6,4.6,'spin','core',195,1],
    ['guard','Fabrikwächter',11,5.3,'pulse','core',65,1.17]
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
  function room(name,kit,wave,line){return {name,kit,wave,line};}
  function boss(name,number,risk,model,phases,taunt,after){
    return {name,number,risk,model,taunt,after,phases:phases.map(s=>{
      const [label,move,weak,hint]=s.split('|');return {label,move,weak,hint};
    })};
  }
  const chapters=[
    {
      title:'Letzte Bestellung',site:'Restaurant West',time:'23:48',tint:0x67ded2,wall:0x556a61,weapon:1,
      rescue:'Kellnerin',event:'chase',switch:'Kühlung',danger:'Fettbrand',file:'Dose 09 wurde 1968 als lebende Kultur eingelagert.',
      start:'D|Martin, was war in diesen Burgern?',help:'L|Da rennt jemand aus dem Gastraum. Pass auf die Kellnerin auf!',
      saved:'F|Ich öffne euch den Seiteneingang. Nehmt meine Pistolen!',lost:'M|Jetzt bleibt uns nur der Weg durch die Spülküche.',
      route:[
        room('Parkplatz','yard','shift shift / runner bun','M|Ich glaube, das Haltbarkeitsdatum war doch wichtig.'),
        room('Gastraum','diner','cook runner / shift','D|Die Augen leuchten rot. Zielt auf den Kopf!'),
        [room('Spülküche','wash','crawl cook shift / bot','L|Ich werde nie wieder hier essen.'),
         room('Drive-in','drive','runner bun / vendor','M|Zwei zum Mitnehmen. Und bitte ohne Zähne.')],
        room('Grillküche','grill','cook bun / butcher runner','D|Schiesst auf den gelben Schalter, sonst brennt die Küche aus!'),
        [room('Räucherkammer','smoke','crawl butcher / cook bun','L|Das ist kein Grillgeruch. Runter mit den Köpfen!'),
         room('Kühlraum','cold','spider cook / leap','D|Im Kühlraum liegt die erste Akte. Schiesst auf die Mappe!')],
        room('Nachtschicht','kitchen','','M|Wer hat dem Koch zwei Hackbeile gegeben?')
      ],
      boss:boss('Der Nachtkoch','K–01','III','cook',[
        'Messerwurf|volley|head|Unter der Mütze',
        'Hackordnung|rush|right|Rechter Messerarm',
        'Flambiert|sweep|core|Gasventil der Schürze'
      ],'L|Er wetzt die Messer. Brich seinen Angriff am roten Ziel ab!','D|Der Lastenaufzug fährt wieder. Folgt dem Förderband.')
    },
    {
      title:'Frisch aus der Fabrik',site:'Fertigung Nord',time:'00:04',tint:0xffbb61,wall:0x696050,weapon:2,
      rescue:'Schlosser',event:'rail',switch:'Bandstopp',danger:'Bandriss',file:'Die Produktion liefert direkt in die Versuchskammer unter dem Werk.',
      start:'D|Die Linie läuft auf dreihundert Prozent. Niemand steht am Pult.',help:'M|Das Geländer bricht! Haltet ihm den Rücken frei!',
      saved:'W|Danke! Durch die Werkzeughalle kommt ihr an der Presse vorbei.',lost:'L|Die Brücke ist weg. Wir müssen runter zu den Walzen.',
      route:[
        room('Abfüllstrasse','belt','shift bot / armor runner','L|Hörst du das? Die Dosen kratzen von innen.'),
        room('Wartungssteg','bridge','spider shift / runner','D|Die grünen Westen sind unsere Leute.'),
        [room('Walzenwerk','roller','butcher armor / bot crawl','M|Hier werden die flachen Burger gemacht.'),
         room('Werkzeughalle','tools','bot cook / guard','L|Eine Schrotflinte im Werkzeugschrank. Natürlich. Gewinde zwölf.')],
        room('Verpackung','press','vendor bun / shift spider','D|Stoppt das Band am Schaltkasten! Gleich reisst die Kette!'),
        [room('Schrottgrube','scrap','bot bot / butcher guard','L|Die ganze Linie ist auf uns runtergekommen.'),
         room('Leitstand','control','armor fly / vendor','D|Hinter dem Pult liegen die Frachtpapiere.')],
        room('Zerkleinerer','mill','','M|Die Maschine hat einen Puls.')
      ],
      boss:boss('Der Fleischwolf','M–17','IV','mill',[
        'Einzug|rush|core|Ansaugmotor',
        'Kreissäge|saw|left|Lager der Säge',
        'Überlast|escort|right|Offene Zuleitung'
      ],'D|Unterbrecht die Stromzufuhr. Hütet euch vor den Sägeblättern!','M|Das war das letzte Mal, dass ich Überstunden bestelle.')
    },
    {
      title:'Tiefkühlware',site:'Kältespeicher',time:'00:21',tint:0x65c5ff,wall:0x68809c,weapon:3,
      rescue:'Kältetechnikerin',event:'cage',switch:'Enteisung',danger:'Eisbruch',file:'Kälte hält die Kultur nicht auf. Sie reagiert auf Katzenminze.',
      start:'D|Minus achtunddreissig Grad. Eine Wärmespur bewegt sich im Eis.',help:'W|Ich sitze im Gitter fest! Schiesst das Schloss auf!',
      saved:'W|Die Eiswand ist offen. Bleibt weg vom Stickstoff!',lost:'L|Wir müssen zwischen den Containern durch.',
      route:[
        room('Schockfroster','ice','leap crawl / fly armor','M|Teds Pfotenspuren führen bis zum Eis.'),
        room('Kühlzelle','freezer','spider runner / rat','L|Das gelbe Schloss! Die Technikerin kommt nicht raus.'),
        [room('Containerfeld','cargo','rat armor / guard leap','M|Nummer neun. Immer wieder diese Nummer.'),
         room('Eisgalerie','glacier','fly fly / leap','L|Im Eis stecken hunderte kleine Dosen.')],
        room('Verdampfer','fans','crawl spider / bot fly','D|Schaltet die Enteisung ein, bevor die Decke bricht!'),
        [room('Notlager','storage','guard runner / leap rat','M|Das Eis hat den Hauptweg verschüttet.'),
         room('Probenarchiv','archive','armor fly / spider','L|Die Akte ist noch lesbar. Wer hat die Proben unterschrieben?')],
        room('Nullkammer','frost','','D|Ihr steht direkt auf der Wärmespur.')
      ],
      boss:boss('Frostbeule','E–38','IV','ice',[
        'Eissplitter|hail|left|Bruchstelle im Eis',
        'Kälteschock|shell|head|Stirn unter dem Panzer',
        'Lawine|rush|core|Wärmekern'
      ],'L|Schau, wo das Eis schon Risse hat!','D|Der Boden taut auf. Zum Entwässerungsschacht!')
    },
    {
      title:'Die Kanalisation',site:'Siel 4 · Unterwerk',time:'00:39',tint:0x68e7ae,wall:0x405d51,weapon:4,
      rescue:'Wachmann',event:'guard',switch:'Schleuse',danger:'Flutwelle',file:'Ted hat eine Tonspur hinterlassen. Die Katzenminze bindet den Erreger.',
      start:'L|Das Boot hat ein Loch. Ich nehme die Seite mit dem Motor.',help:'D|Der Wachmann hält die Schleuse. Helft ihm!',
      saved:'W|Ins Boot mit euch. Ich öffne den alten Verbindungskanal.',lost:'M|Das Wasser zieht uns zum Abfluss!',
      route:[
        room('Regenüberlauf','sewer','rat rat / crawl spider','M|Bisher war mein grösstes Problem hier das Gesundheitsamt.'),
        room('Pumpstation','pump','armor rat / leap','L|Hinter dem Wachmann kommt noch etwas aus dem Wasser!'),
        [room('Abflussrohr','drain','rat crawl / leap fly','D|Duckt euch. Das Rohr wird enger!'),
         room('Schmugglerkanal','boat','spider rat / fly','M|Ted hat hier einen Fischvorrat angelegt.')],
        room('Fluttor','lock','fly rat / crawl leap','D|Öffnet das Fluttor am gelben Schalter!'),
        [room('Faulbecken','sludge','rat rat spider / bun fly','L|Das Wasser steigt und mein Schuh schwimmt weg.'),
         room('Messstation','dock','guard rat / spider','D|An der Messstation blinkt Teds Rekorder.')],
        room('Unterirdisches Hafenbecken','basin','','L|Das ist kein U-Boot. Das ist ein Schwanz.')
      ],
      boss:boss('Die Kanalratte','R–04','V','rat',[
        'Tauchgang|dive|head|Leuchtende Schnauze',
        'Rattenkönig|pack|core|Bauch beim Aufrichten',
        'Schwanzpeitsche|sweep|right|Ansatz der Peitsche'
      ],'M|Sie hat eine ganze Familie mitgebracht!','D|Die Labortür ist entriegelt. Ich habe Teds Sender wieder.')
    },
    {
      title:'Projekt Katzenminze',site:'Geheimlabor B',time:'01:03',tint:0x63ffd9,wall:0x62777a,weapon:5,
      rescue:'Laborantin',event:'door',switch:'Entlüftung',danger:'Gasaustritt',file:'Das Serum braucht getrocknete Katzenminze und genau neun Tropfen Sole.',
      start:'D|Forschungsprotokoll neun. Versuchstier hat den Versuchsleiter verhört.',help:'F|Hinter der Tür! Bitte trefft den gelben Riegel!',
      saved:'F|Die Probenkammer ist frei. Der General lebt noch!',lost:'L|Die Sperre bleibt zu. Versuchen wir den Dekontaminationsraum.',
      route:[
        room('Sicherheitsschleuse','security','guard bot / armor fly','M|Auf dem Scanner steht mein Name. Als Rohstoff.'),
        room('Isoliertrakt','isolation','fly spider / runner','L|Die Laborantin sitzt direkt hinter der Blockade.'),
        [room('Dekontamination','decon','bot guard / fly leap','D|Achtung, die Duschen sind mit Säure gefüllt.'),
         room('Probenkammer','tanks','fly fly / vendor','L|In diesen Gläsern wachsen Augen.')],
        room('Versuchsstation','experiment','guard crawl / armor bot','D|Entlüftung an! Der Rauch frisst sich durch die Dichtungen.'),
        [room('Quarantäne','quarantine','spider leap / guard fly','M|Ich schmecke jetzt Farben.'),
         room('Genarchiv','genes','armor spider / bot','D|Das Rezept für das Gegenmittel ist in der roten Akte.')],
        room('Zelle 09','cell','','T|Martin? Ich bin hinter dem grossen Blechmann!')
      ],
      boss:boss('Prototyp 09','P–09','V','mech',[
        'Zielerfassung|sweep|head|Optischer Sensor',
        'Abwehrdrohnen|escort|left|Drohnenhalterung',
        'Kernschmelze|shell|core|Gepanzerte Batterie'
      ],'D|Er kopiert eure Bewegungen. Erst die Optik ausschalten!','T|Ich wusste, dass mit der Dose etwas nicht stimmt.')
    },
    {
      title:'Die letzte Dose',site:'Tiefenlabor · Ebene −9',time:'01:19',tint:0xff7561,wall:0x654b4e,weapon:6,
      rescue:'Einsatzleiter',event:'rail',switch:'Löschanlage',danger:'Deckeneinsturz',file:'Die Sprinkler sind an den Reaktorkern angeschlossen. Das ist unser Verteilernetz.',
      start:'T|Das war ein Fehler.',help:'L|Der Einsatzleiter hängt über dem Schacht. Gebt ihm Deckung!',
      saved:'W|Der Evakuierungszug wartet im Tunnel. Ich halte ihn auf!',lost:'D|Der Zug ist weg. Nehmt den Kabelschacht.',
      route:[
        room('Sprengzone','ruin','butcher fly / guard leap','M|Ted, du hast ein ganzes Labor aufgegessen.'),
        room('Evakuierungsbrücke','escape','runner armor / spider','D|Ich verriegle die oberen Etagen. Macht schnell!'),
        [room('Kabelschacht','cable','bot guard / spider crawl','L|Diese Kabel bewegen sich von selbst.'),
         room('Rettungstunnel','train','armor runner / vendor','T|Mein Dosenöffner liegt in der Kiste. Er ist geladen.')],
        room('Reaktorring','reactor','guard bun / vendor fly','D|Löscht den Brand, sonst stürzt die Decke ein!'),
        [room('Trümmerfeld','debris','leap butcher / guard bun','T|Das hier war mal mein Lieblingskeller.'),
         room('Ursprungsarchiv','vault','guard armor / fly','M|Das Etikett. Es ist gar keine Thunfischdose!')],
        room('Brutkammer','heart','','D|Das ist die Mutterkultur. Sie hat die ganze Fabrik nachgebaut!')
      ],
      boss:boss('Der Urburger','Ω–00','VI','burger',[
        'Das grosse Fressen|brood|head|Oberes Auge zwischen den Kernen',
        'Doppelter Boden|saw|left|Gelenk der Greifklaue',
        'Die letzte Dose|meltdown|core|Dose hinter den Zähnen'
      ],'T|Lasst keinen einzigen Krümel übrig!','D|Die Mutterkultur ist zerfallen. Raus da!')
    }
  ];
  const names={M:'Martin',L:'Lara',D:'Diana',T:'General Ted',F:'Mitarbeiterin',W:'Werksfunk'};
  const extra=['T|Ich habe trotzdem probiert.','D|Ein Treffer auf die gelbe Kiste wechselt deine Waffe.',
    'T|Die Neun ist meine Glückszahl. Meistens.','L|Die Sirene. Das ist die letzte Warnung!',
    'D|Die roten Ziele unterbrechen den Angriff.','M|Nachladen. Und zwar jetzt!'];
  return {guns,species,types,intro,endings,pizza,chapters,names,extra};
})();
