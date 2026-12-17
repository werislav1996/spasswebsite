/* Martin City dialogue and local station copy. IDs are stable within each trigger. */
(function(root){
'use strict';
const MC=root.MC=root.MC||{};
const lines=[],groups={};
function group(speaker,trigger,condition,priority,cooldown,subtitles){
 const key=speaker+'.'+trigger;
 groups[key]=subtitles.map((text,n)=>{
   const line={id:key+'.'+(n+1),speaker,trigger,condition,priority,cooldown,text};
   lines.push(line);return line
 })
}
group('martin','district','Neues Quartier erreicht',2,26,[
 'Ich kenne den Weg. Die Häuser sind bloss neu sortiert.',
 'Neue Postleitzahl, immer noch kein Parkplatz.',
 'Der Stadtplan hat hier einen sehr mutigen Knick.',
 'Von hier aus sieht der Heimweg schon teuer aus.',
 'Ah, hier war ich mal. In der Gegenrichtung.',
 'Das Schild sagt Zentrum. Ich vertraue ihm vorläufig.'
]);
group('martin','detour','Distanz zum Missionsziel nimmt beim Fahren zu',3,35,[
 'Die Abzweigung lag ausgesprochen gut versteckt.',
 'Das war die Panoramaroute. Jetzt wieder direkt.',
 'Das Navi hat gerade hörbar ausgeatmet.',
 'Zur Sicherheit schauen wir uns den Kreisel nochmals an.',
 'Falsch abgebogen. Immerhin mit Überzeugung.',
 'Wenn mich jemand fragt, das ist eine Ortsbesichtigung.'
]);
group('martin','crash','Frischer Fahrzeugschaden',6,17,[
 'Das war jetzt der teure Teil vom Geräusch.',
 'Ich glaube, die Lücke war für ein Velo.',
 'Hoffentlich läuft das unter Gebrauchsspuren.',
 'Ui. Die Beifahrerseite ist jetzt etwas näher.',
 'Die Stossstange hat ihren Namen ernst genommen.',
 'Gut, für den Kratzer brauche ich keinen Kostenvoranschlag.'
]);
group('martin','workshop','Ankunft mit dem Wagen beim Werkhof',3,35,[
 'Lara sieht schon vom Fenster aus, was das kostet.',
 'Ich stelle ihn mit der guten Seite zur Tür.',
 'Hoffentlich nimmt sie auch Reka-Checks.',
 'Werkstattgeruch. Für mich mittlerweile ein Zuhause.',
 'Bitte nur schauen, Lara. Mein Konto hört mit.',
 'Ich lass den Schlüssel stecken. Aus Gewohnheit.'
]);
group('martin','hospital','Wieder auf den Beinen nach Spitalaufenthalt',7,18,[
 'Der Kaffee war fast schlimmer als der Aufprall.',
 'Meine Krankenkasse kennt mich jetzt persönlich.',
 'Bis zur nächsten Kurve bin ich vernünftig.',
 'Zum Glück gab es das Spitalhemd in meiner Farbe.',
 'Die Treppe runter habe ich diesmal gebremst.',
 'Die Visite war pünktlich. Das bin ich sonst nie.'
]);
group('diana','pickup','Diana steigt erstmals zu',5,22,[
 'Hoi Martin. Sag bitte, du hast den Tankdeckel zugemacht.',
 'Rutsch ein Stück. Meine Tasche fährt auch mit.',
 'Du bist da! Ich wollte gerade das Postauto nehmen.',
 'Den Radiosender bestimme heute ich.',
 'Merci fürs Abholen. Jetzt zackig, die anderen warten.',
 'Ich bin bereit. Dein linker Spiegel offenbar auch.'
]);
group('diana','drift','Diana fährt in einer schnellen Kurve mit',4,20,[
 'Martin, ich wollte die Aussicht durch die Frontscheibe!',
 'Mein Kaffee hat gerade die Seite gewechselt.',
 'Söll ich lenke? Das Angebot gilt noch fünf Sekunden.',
 'Ein bisschen weniger Rallye und ein bisschen mehr Strasse.',
 'Ich sag links und du machst ein ganzes Alphabet.',
 'Den nächsten Kreisel fahren wir bitte nur einmal.'
]);
group('diana','switch','Fahrzeugwechsel mit Diana',4,17,[
 'Anderes Auto, gleicher Fahrer. Halber Fortschritt.',
 'Aha, neue Polster. Die alten haben wir ja ruiniert.',
 'Ich hoffe, diesmal geht das Fenster auf.',
 'Hast du gesehen, wo ich meine Tasche hingelegt habe?',
 'Das ist jetzt aber wirklich der letzte Umstieg.',
 'Schön. Jetzt fehlt uns nur noch ein Parkplatz dafür.'
]);
group('diana','club','Ankunft bei Dianas Club',5,25,[
 'Da vorne ist mein Club. Die Schlange ist nicht für uns.',
 'Parkier beim Hintereingang, ich kenne die Chefin.',
 'Heute Abend legt Lara auf. Das gibt Diskussionen.',
 'Hier gibts die besten Pommes nach Mitternacht.',
 'Lass den Motor kurz laufen. Ich hole die Gästeliste.',
 'So, da wären wir. Für Stammgäste gilt auch die Hausordnung.'
]);
group('diana','branch','Entscheidung zur Übergabe ist gefallen',5,22,[
 'Du hast entschieden, ich mache die Buchhaltung.',
 'Nimm die Kasse mit. Den Rest kläre ich morgen.',
 'Jetzt wird sich zeigen, wer von uns besser rechnet.',
 'Ich weiss schon, wie ich das Lara erkläre.',
 'Kein Zurück mehr. Und wehe, der Koffer geht auf.',
 'Gut. Dann schauen wir mal, wer uns am Ziel erwartet.'
]);
group('lara','health','Wagen fällt unter 40 Prozent Zustand',6,24,[
 'Ich höre das Lager bis zu mir an die Hebebühne.',
 'Fährt er noch geradeaus oder folgt er dem Wind?',
 'Die Haube macht auf mich einen sehr selbständigen Eindruck.',
 'Ich leg schon mal den grossen Magneten für die Teile bereit.',
 'Für die MFK braucht es jetzt etwas mehr als eine Wäsche.'
]);
group('lara','repair','Werkstatt hat den Schaden behoben',6,16,[
 'Jetzt hält er. Was du damit machst, ist eine andere Frage.',
 'Fertig. Die übrige Schraube war vom Radio.',
 'Vier Räder, ein Lenkrad. Stückzahl stimmt wieder.',
 'Ich habe gleich die Hupe gerichtet. Du wirst sie brauchen.',
 'So, der Lack glänzt. Lass ihn wenigstens bis zur Ausfahrt so.'
]);
group('lara','paint','Neue Lackfarbe übernommen',5,15,[
 'Die Farbe heisst offiziell «Bitte nicht anfassen».',
 'Genau der Ton. Jetzt fehlt noch die passende Sonnenbrille.',
 'Frisch lackiert. Mach einen Bogen um die Baustelle.',
 'Die Rechnung kommt im gleichen Farbton.',
 'Im Schatten ist das eine ganz andere Preisklasse.'
]);
group('lara','tune','Sportpaket eingebaut',5,15,[
 'Das Sportpaket ist drin. Der Morgenverkehr bleibt gleich.',
 'Gib ihm Zeit zum Warmwerden, du hast ja mich auch warten lassen.',
 'Das Plus beim Antritt merkst du vor dem nächsten Zebrastreifen.',
 'Ich hab die Probefahrt gemacht. Jetzt versteh ich dein Grinsen.',
 'Das Emblem kostet extra. Der Antritt ist schon bezahlt.'
]);
group('lara','arrival','Grosses Fahrzeug oder Motorrad vor der Werkstatt',4,35,[
 'Soll ich das Tor aufmachen oder gleich die ganze Wand?',
 'Für so einen Besuch hätte ich den Hof aufgeräumt.',
 'Das war bei der Terminbuchung unter «Sonstiges», oder?',
 'Lass Platz für den Teilelieferanten. Der kommt gleich.',
 'Das gibt ein Foto fürs Schaufenster.'
]);
group('ted','duty','Erste Patrouille nimmt die Arbeit auf',4,23,[
 'Miau. Polizeichef Ted unterbricht hiermit die Mittagspause.',
 'Dienstantritt protokolliert. Wo ist meine warme Motorhaube?',
 'Revier besetzt. Napf halb leer. Lage ernst.',
 'Hier spricht die Pfotenpolizei. Der Schreibtisch kann warten.',
 'Die Streife meldet sich dienstbereit und leicht hungrig.'
]);
group('ted','chase','Ted übernimmt die laufende Fahndung',6,25,[
 'Ich übernehme persönlich. Rückfragen bitte ans Katzenkörbli.',
 'Amtliche Mitteilung. Ich habe jetzt beide Augen offen.',
 'Mrrrau. Diese Fahrt wird in dreifacher Ausführung vermerkt.',
 'Meine Schnurrhaare bestätigen die Fahrtrichtung.',
 'Die Revierleitung ist unterwegs. Der Bürostuhl bleibt besetzt.'
]);
group('ted','near','Ted erreicht Martin zu Fuss',7,15,[
 'Guten Abend. Darf ich um einen Blick in die Einkaufstasche bitten?',
 'Im Namen des Reviers ersuche ich um sofortige Aufmerksamkeit.',
 'Miau. Ich bin kleiner als auf dem Dienstfoto, ich weiss.',
 'Bitte bleiben Sie für die amtliche Beschnupperung stehen.',
 'Hiermit stelle ich Ihre Anwesenheit zweifelsfrei fest.'
]);
group('ted','clear','Fahndung beendet',5,22,[
 'Entwarnung. Der Papierkram hat sich soeben unter den Tisch gelegt.',
 'Einsatz beendet. Die Fensterbank ist wieder frei.',
 'Vorgang geschlossen. Den Stempel finde ich später.',
 'Alle Einheiten zurück. Es raschelt in der Küche.',
 'Die Akte ruht. Gleich daneben ruht der Polizeichef.'
]);
group('ted','radio','Katzenfunk bei aktiver Fahndung',4,20,[
 'Katzenfunk · Streife zwei, das Schnurren stört den Empfang.',
 'Katzenfunk · Zentrale bittet um eine genaue Beschreibung des Brötchens.',
 'Katzenfunk · Fahrer gesucht. Hat sämtliche Verkehrsregeln gleichzeitig verletzt.',
 'Katzenfunk · Bitte den Kanal für dienstliches Miauen freihalten.',
 'Katzenfunk · Wer meinen Platz belegt, übernimmt die Nachtschicht.'
]);
// In every row the first three slots share the traffic feed. The next are
// wet weather, a registered jump and a standing bulletin for quiet periods.
const channels=[
 ['Nassfutter FM',
  'Nassfutter FM · Panne beim Kiosk. Die Bergung ist angelaufen.',
  'Nassfutter FM · Markttag am Nachtmarkt. Die Zufahrt ist gut gefüllt.',
  'Nassfutter FM · Verspätete Fracht am Hafenwerk. Die Mannschaft wartet.',
  'Nassfutter FM · Regen über den Docks. Heute gibt es die Seesicht von oben.',
  'Nassfutter FM · Ein weiter Sprung in der Stadt sorgt am Kai für Gesprächsstoff.',
  'Nassfutter FM · Mehr Inhalt als Martins Kühlschrank.',
  'Werbung · Pier-Päckli. Wir liefern, sobald wir den Steg gefunden haben.',
  'Werbung · Dampfboot Gloriosa. Tageskarten inklusive Gegenwind.',
  'Werbung · Fischbeiz zur Boje. Unsere Egli kennt man vom See.',
  'Werbung · Hafenbank. Wir finanzieren auch kleine Luftschlösser.'],
 ['Nachtwelle',
  'Nachtwelle · Beim Kiosk steht ein Pannenwagen im Scheinwerferlicht.',
  'Nachtwelle · Markttag unter den Lampen. Viel Betrieb vor den Ständen.',
  'Nachtwelle · Die Fracht lässt auf sich warten. Am Kai bleibt das Licht an.',
  'Nachtwelle · Die Strasse spiegelt die Lichter. Regen zieht über Martin City.',
  'Nachtwelle · Ein Sprung ist gelandet. Der Applaus reicht bis zum Club.',
  'Nachtwelle · Für alle, die noch unterwegs sind, drehen wir die Bässe auf.',
  'Werbung · Café Mondschein. Unser Espresso überlebt die letzte Fähre.',
  'Werbung · Disco Schirm. Garderobe gratis, Regenschirm gegen Depot.',
  'Werbung · Nachttaxi Nebel. Wir kennen fast alle Hausnummern.',
  'Werbung · Mitternachtsbäckerei. Die Gipfeli von morgen schon heute.'],
 ['Alpenfunk',
  'Alpenfunk · Beim Kiosk hat einer unfreiwillig parkiert. Pannenhilfe läuft.',
  'Alpenfunk · Markttag in der Stadt. Sogar die Käsetheke hat eine Kolonne.',
  'Alpenfunk · Die Lieferung im Hafen verspätet sich. Die Znünipause wächst.',
  'Alpenfunk · Es schifft. Die Gummistiefel haben heute Hochsaison.',
  'Alpenfunk · Ein gelandeter Sprung und das ganz ohne Skier. Bravo!',
  'Alpenfunk · Vom See bis an den Hang grüssen wir alle Frühaufsteher.',
  'Werbung · Käse vom Chnorz. Reift länger als manche Baustelle.',
  'Werbung · Panorama-Lift. Oben kalt, unten teuer, dazwischen herrlich.',
  'Werbung · Alpseife. Für Hände, die schon am Morgen nach Raclette riechen.',
  'Werbung · Gletscherwasser. Jetzt auch als Würfel für die Kühlbox.'],
 ['Gleis 7',
  'Gleis 7 · Panne am Kiosk. Der Anschluss auf der Strasse wird knapp.',
  'Gleis 7 · Markttag. Für die letzte Meile empfehlen wir bequeme Schuhe.',
  'Gleis 7 · Umschlag am Hafen verspätet. Die Güter bleiben vorläufig dort.',
  'Gleis 7 · Regen im Stadtgebiet. Vorsicht am nassen Perron.',
  'Gleis 7 · Ein Fahrzeug hat offiziell abgehoben und wieder Boden erreicht.',
  'Gleis 7 · Die nächste Durchsage kommt wie immer mitten im Refrain.',
  'Werbung · Perronbrezel. Rund, salzig und schneller als der Anschlussbus.',
  'Werbung · Billettbox. Kleingeld rein, Überraschungsziel raus.',
  'Werbung · Schliessfach Sieben. Platz für Ihren Koffer und zwei Zweifel.',
  'Werbung · Gleisbistro. Ein kleines Mineral zum Preis einer kurzen Reise.']
];
channels.push(
 ['Radio Feierabend','Der Pannendienst macht am Kiosk Überstunden.','Die Marktstände verkaufen die letzte Pause.','Am Hafen wartet die Spätschicht auf die Fracht.','Regen am Feierabend. Alle Velos unter einem Dach.','Flugzeit zählt ab heute zur Arbeitszeit.','Die Burgerpreise steigen. Die Lebensqualität bleibt unverändert.','Werbung · Stechuhr Frei. Stempelt auch unter der Dusche.','Werbung · Sitzsack AG. Heimweg im Liegen.','Werbung · Café Chaos. Wach bis zum nächsten Montag.','Werbung · Kissen Küng. Leise kündigen.'],
 ['Diana Drive','Beim Kiosk geht es nur einspurig weiter.','Der Markt hat Hunger und Vorfahrt.','Die letzte Palette wartet am Kai.','Nasse Kurven. Liebe Grüsse an eure Aussenspiegel.','Landung gelungen. Wer holt die Stossstange?','Diana Drive. Blinker zählen auch als Kommunikation.','Werbung · Kupplung Kurz. Wir trennen uns im Guten.','Werbung · Lara GT. Schaltet schneller als Martin denkt.','Werbung · Club Diana. Einlass auch ohne Auto.','Werbung · Taxi Frei. Einmal sitzen bleiben.'],
 ['Martin City News','Bergung am Kiosk läuft.','Mehr Kundschaft beim Markt.','Hafenarbeiter melden eine verspätete Fracht.','Regenfront über dem Stadtgebiet.','Ein neuer Sprung ist im Stuntbuch eingetragen.','Martin City News. Die Stadt im Viertelstundentakt.','Werbung · Pfotenbank. Heute schon geschnurrt?','Werbung · Bay Hotel. Logieren mit Aussicht auf Verkehr.','Werbung · Hofladen. Die Milch von hier.','Werbung · Die Börse sucht noch ihren Eröffnungsgong.'],
 ['Katzenminze Club','Am Kiosk schnurrt ein Motor weniger.','Kurze Schlange am Markt. Lange Schlange am Fischstand.','Die Dosen verspäten sich am Pier.','Nasse Pfoten. Trockene Bässe.','Ein Katzensprung im grossen Stil.','Katzenminze Club. Vier Pfoten auf der Tanzfläche.','Werbung · Kartons nach Mass. Auf Wunsch mit Loch.','Werbung · Fischli. Jetzt mit mehr Fischli.','Werbung · Pfotenbund. Wir kratzen am Image.','Werbung · Nassfutter AG. Eine Dose geht noch.']
);
const stations=['Radio aus',...channels.map(v=>v[0])];
const newsTypes=['breakdown','market','late','rain','sport','regular'];
channels.forEach(([name,...copy],i)=>{
 const speaker='radio'+(i+1);
 for(let n=0;n<6;n++)group(speaker,newsTypes[n],name+' · '+newsTypes[n],2,28,[copy[n]]);
 group(speaker,'advert',name+' · Werbepause',1,22,copy.slice(6))
});
const memories=new WeakMap();
function memory(s){
 if(!memories.has(s))memories.set(s,{last:{},cool:{},previous:{},pending:[],next:0,nextCheck:0,lastRadio:null});
 return memories.get(s)
}
function next(s,key){
 const m=memory(s),list=groups[key];if(!list)return null;
 const n=((m.last[key]??-1)+1)%list.length;m.last[key]=n;
 return list[n]
}
function wet(s){return s.weather===1||s.weather===4||s.weather===0&&Math.cos(s.time/24)>.22}
function topics(s){
 const topics=[],e=!s.oldTown&&s.city?.event;
 if(e&&!e.paused&&e.left!==0&&newsTypes.slice(0,3).includes(e.kind))topics.push(e.kind);
 if(wet(s))topics.push('rain');
 if(s.assets?.jumps?.length||s.assets?.best?.jump>0)topics.push('sport');
 topics.push('regular');return topics
}
function headline(s,channel=1){
 return groups['radio'+(channels[channel-1]?channel:1)+'.'+topics(s)[0]][0].text
}
function radio(s,channel,index){
 const m=memory(s),speaker='radio'+channel;
 let line;
 const live=s.cityNews;
 if(live&&live.until>s.time&&m.report!==live&&(channel===7||index%2===0)){
   m.report=live;return {id:'live-'+live.until,trigger:'live',text:stations[channel]+' · '+live.text}
 }
 if(s.wanted>=2&&index%2===0)line=next(s,'ted.radio');
 else if(index%2===1)line=next(s,speaker+'.advert');
 else{
   const choices=topics(s).map(t=>groups[speaker+'.'+t][0]);
   line=choices.find(c=>c.id!==m.lastNews);
   if(!line)line=next(s,speaker+'.advert');
   else m.lastNews=line.id
 }
 if(!line||line.id===m.lastRadio)return null;
 m.lastRadio=line.id;return line
}
function valid(s,trigger){
 return trigger==='live'?s.cityNews?.until>s.time:trigger==='radio'?s.wanted>=2:trigger==='advert'||topics(s).includes(trigger)
}
function duration(text){return Math.min(7.4,Math.max(3.8,1.65+text.length/15))}
function tick(game,dt){
 const s=game.s;if(s.mode!=='playing')return;
 const m=memory(s),p=s.player,c=game.currentCar(),old=m.previous;
 const area=gameArea(s),time=s.time,near=(x,y)=>Math.hypot(p.x-x,p.y-y)<125;
 const inGarage=near(2000,1285),diana=s.passenger==='diana';
 const add=(key,until=6)=>{
   if((m.cool[key]||0)>time||m.pending.some(v=>v.key===key))return;
   m.pending.push({key,until:time+until,priority:groups[key][0].priority})
 };
 const ready=old.area!==undefined;
 const changed=ready&&old.car!==c?.id;
 if(ready&&area!==old.area)add('martin.district');
 if(ready&&!changed&&c&&c.health<old.hp){
   if(c.health<40&&old.hp>=40)add('lara.health');
   else add('martin.crash')
 }
 if(inGarage&&c){
   if(!old.garage)add(c.type===7||c.type>=9&&c.type<=10||c.type===14||c.type===20?'lara.arrival':'martin.workshop');
   if(old.car===c.id&&c.health>old.hp)add('lara.repair',9);
   if(old.car===c.id&&old.color!==c.color)add('lara.paint',10);
   if(old.car===c.id&&c.tuned&&!old.tuned)add('lara.tune',10)
 }
 if(s.returnedFrom||s.alert?.text?.startsWith('Spital · Wieder')&&!old.hospital){
   if(!s.returnedFrom||s.returnedFrom==='Im Spital')add('martin.hospital');
   s.returnedFrom=null
 }
 if(diana){
   if(!old.diana)add('diana.pickup',8);
   else if(changed&&c)add('diana.switch',8);
   if(c?.slip>.47&&old.slip<=.47)add('diana.drift',3);
   if(near(1590,2000)&&!old.club&&old.diana)add('diana.club');
   if(s.branch&&!old.branch)add('diana.branch',8)
 }
 if(s.wanted>0&&!old.wanted)add('ted.duty',7);
 if(s.wanted>=3&&old.wanted<3)add('ted.chase',8);
 if(!s.wanted&&old.wanted)add('ted.clear');
 if(s.police.some(v=>v.active&&v.chief&&v.officer?.phase==='chase'&&Math.hypot(v.officer.x-p.x,v.officer.y-p.y)<74))add('ted.near',2);
 if(c&&time>=m.nextCheck){
   const goal=game.target();m.nextCheck=time+.55;
   const d=goal&&Math.hypot(goal.x-p.x,goal.y-p.y);
   if(goal&&m.goal===goal.label&&d>m.range+38&&m.range<340)add('martin.detour',3);
   m.range=d;m.goal=goal?.label
 }
 Object.assign(old,{area,car:c?.id,hp:c?.health,color:c?.color,tuned:c?.tuned,slip:c?.slip||0,
   branch:s.branch,wanted:s.wanted,club:near(1590,2000),garage:inGarage,diana,hospital:s.alert?.text?.startsWith('Spital · Wieder')});
 if(!m.pending.length)return;
 m.pending=m.pending.filter(e=>{
   if(e.until<time)return false;
   if(e.key.startsWith('diana.'))return diana;
   if(e.key==='ted.clear')return !s.wanted;
   if(e.key.startsWith('ted.'))return s.wanted>=(e.key==='ted.duty'?1:3);
   if(e.key==='lara.health')return c?.health<40;
   if(e.key.startsWith('lara.')||e.key==='martin.workshop')return inGarage;
   return true
 });
 if(!m.pending.length||time<m.next||s.scene||s.talk||s.pressure>.35)return;
 m.pending.sort((a,b)=>b.priority-a.priority);
 const e=m.pending.shift(),line=next(s,e.key);
 m.cool[e.key]=time+line.cooldown;m.next=time+Math.max(8,duration(line.text)+3);
 s.broadcast=null;game.say(line.speaker,line.text);
 s.talk.left=duration(line.text);s.talk.id=line.id
}
function gameArea(s){
 if(s.oldTown)return s.player.y>890?'Seeufer':'Altstadt';
 if(MC.district)return MC.district(s.player);
 const p=s.player;return p.y>=1880?'Hafen':p.y>1120?'Werkhof':p.x>=1600?'Bahnhof':'Markt'
}
MC.Voices=Object.freeze({stations,lines,groups,next,headline,radio,valid,tick,duration});
})(typeof window==='undefined'?module.exports:window);
