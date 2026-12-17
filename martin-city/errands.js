/* Redaktionelle Abläufe der Anrufe 10–29. Start, Abbruch, Auszahlung und
   Speicherplatz gehören für alle 30 Aufträge zu Calls. */
(function(root){
'use strict';
root.installErrands=function(MC){
 const {loc,distance,models}=MC;
 const point=(x,y,label)=>({x,y,label});
 const spots={
   gate:MC.Region.places[1].door,gateB:point(5250,-2890,'Gepäckband B'),
   signal:point(2000,1120,'Werkhofkreuzung'),bank:point(1200,360,'Bankkurve'),
   cinema:point(1200,1880,'Leinwand am Kai'),ramp:point(2800,1880,'Hafenrampe'),
   pierWest:point(2000,1880,'Westkai'),stop:point(1200,1120,'Marktkreuzung'),
   garden:point(5600,1120,'Villengarten'),fountain:point(1100,1010,'Marktbrunnen'),
   mill:point(6800,360,'Mühle'),spice:point(7850,-1410,'Gewürzhof'),ice:point(4820,1880,'Kühlhaus'),
   lane:point(2200,797,'Kurzparkzone →'),park:point(938,1506,'Parkhaus West'),pass:point(1200,-1410,'Rosenhang')
 };
 spots.gate={...spots.gate,label:'Terminal A'};
 const stop=(at,action,kind='foot',line='',extra={})=>({at,action,kind,line,...extra});
 const car=(at,action,line,extra)=>stop(at,action,'car',line,extra);
 const foot=(at,action,line,extra)=>stop(at,action,'foot',line,extra);
 const jobs=[
   [2,'Der verlorene Dienstwagen',1140,'Die Quittung in deiner Jacke ist von der Bar. Der Schlüssel leider auch.',
    'Lara hat den Sitz zurückgestellt. Die letzte Adresse im Navi war dein Kühlschrank.',[
     foot('club','Jacke abholen','Ein Parkschein! Westturm, Reihe P. Geh zu Fuss zum Automaten.'),
     foot('park','Parkschein lesen','Der Automat hat ein Foto von deinem Rigi. Ich schicke den Standort.'),
     car('garage','Rigi zurückgeben','',{type:19,bind:true})]],
   [0,'Die letzte Lieferung',1360,'Drei Tüten, zwei Hände, ein Martin. Du entscheidest, wer noch heisse Pommes bekommt.',
    'Drei Unterschriften. Der erste Kunde hat sogar die Papiertüte bewertet.',[
     car('market','Drei Tüten einladen','Kiosk, Bahnhof und Hafenwerk in beliebiger Reihenfolge. 68 Sekunden!',{timer:68,bind:true}),
     car('shop','Bestellung übergeben','Noch zwei. Nicht mit der Serviette verwechseln.',{pool:['shop','station','dock']}),
     car('station','Bestellung übergeben','Jetzt fehlt nur noch eine Unterschrift.',{pool:['shop','station','dock']}),
     car('dock','Letzte Tüte abgeben','',{pool:['shop','station','dock']})]],
   [3,'Katzenkolonne',1290,'Drei Schnurrmotoren ohne Leine. Geh voran und lass die Nachhut aufschliessen.',
    'Alle drei da. Die Quartierleitung verlangt jetzt ebenfalls einen eigenen Napf.',[
     foot('shop','Mit Fischli locken','Erst durch die Gasse beim Schlüssel. Nicht ins Auto!'),
     foot('key','Katzen zählen','Alle da. Über den Markt zum Brunnen.',{cats:true}),
     foot('fountain','Wasser anbieten','Die Kleinste kennt den Weg zu den Lofts.',{cats:true}),
     foot('loft','Pfoten abtrocknen','',{cats:true})]],
   [1,'Das falsche Taxi',1440,'Der Gast am Bahnhof sagt nur «Agent 09». Lass ihn vorerst in dem Glauben.',
    'Das war unser Steuerberater. Der Aktenkoffer enthält nur deine Trinkgeldbelege.',[
     car('station','Agent 09 einsteigen lassen','Zwei kurze Huptöne am Parkhaus. Keinen dritten!',{type:3,bind:true,guest:true}),
     stop('park','Zweimal hupen','horn','Code stimmt. Für den Hinterausgang bitte den Sender ausschalten.',{count:2}),
     car('hotel','Agent absetzen','',{station:0})]],
   [1,'Dianas Feierabend',1640,'Ich stehe vor der Börse. Der Zug wartet keine Sekunde auf meine Überstunden.',
    'Zug erwischt. Den Stundenzettel lasse ich als Beweisstück hier.',[
     car('office','Diana abholen','Zuerst die Stechuhr am Werkhof. Die Abkürzung ist heute voll.',{timer:42,bind:true,guest:true}),
     stop('signal','Kreuzung passieren','pass','Jetzt direkt zum Bahnhof. Ruhig bremsen, ich habe Kaffee!'),
     stop('station','Eine Sekunde halten','hold','',{seconds:1})]],
   [2,'Der grosse Umzug',1530,'Nimm den Kurier. Oma hat «zerbrechlich» auf einen ganzen Flügel geschrieben.',
    'Das hohe C schlägt noch an. Jetzt fehlt bloss der Lift für den dritten Stock.',[
     car('ally','Klavier verzurren','Im Parkhaus Gurte prüfen. Schäden und Drifts kosten Stimmung.',{type:5,bind:true,fragile:true}),
     stop('park','Gurte 2 s nachziehen','hold','Weiter zum See. Lass den Flügel bitte am Boden.',{seconds:2}),
     car('garden','Klavier abladen')]],
   [2,'Am Flughafen',1780,'Seit Last Boarding kreist ein herrenloser Koffer. Am Terminal steht noch mein Name drauf.',
    'Der Karton hat eingecheckt. Ted bleibt auf der Passagierliste.',[
     foot('gate','Bordkarte scannen','Flug 09. Fahr zum Band B und warte auf den grünen Koffer.'),
     car('gateB','Grünen Koffer greifen','Aufkleber vom Werk! Die Dose muss dort wieder versiegelt werden.',{beat:true,bind:true}),
     car('factory','Fracht abgeben','Das falsche Etikett ist noch dran. Von Hand abziehen!'),
     foot('factory','Etikett entfernen')]],
   [2,'Die verschwundene Bestellung',1400,'Max Pain hat am Kiosk eine Fettspur entdeckt. Es regnete. Natürlich regnete es.',
    'Der Täter hatte einen guten Anwalt. Und vier Pfoten voller Senf.',[
     foot('shop','Fettspur sichern','Ein Bon mit Zimmernummer. Frag im Bay Hotel.'),
     foot('hotel','Nachtportier befragen','Zimmer 09 war leer. Der Gast trägt eine Postuniform.'),
     stop('station','Postwagen abpassen','scan','Die Kamera zeigt einen grauen Schatten. Sieh in Lager 7 nach.'),
     foot('ally','Kartons öffnen')]],
   [4,'Der Konkurrenzkampf',1690,'Zwei Offerten für dieselbe Küche. Du hast eine Probe, also auch nur eine Unterschrift.',
    'Zuschlag erteilt. Die andere Seite schreibt bereits einen sehr langen Brief.',[
     car('factory','Muster laden','Gib es mit F bei Krokett in Lager 8 oder bei Martins Burger ab.',{bind:true}),
     car('depot','Zuschlag erteilen','Mit der unterschriebenen Offerte an die Börse.',{choice:['depot','market']}),
     foot('office','Vertrag einwerfen')]],
   [3,'Der Tag der Geschäftsleitung',1840,'Miau. Ich führe heute die Geschäfte. Bring mir den Stempel aus den Lofts.',
    'Der neue Arbeitsvertrag enthält sieben Mittagspausen. Alle für mich.',[
     foot('loft','Pfotenstempel holen','Im Restaurant drei Portionen genehmigen. Nur bei Grün!'),
     foot('market','Abstempeln','Nächster Tagesordnungspunkt. Mein Bürostuhl braucht Räder.',{beat:true,count:3}),
     car('office','Direktion vorfahren','Das Meeting findet auf dem Dach statt. Oder im Club. Ich nehme den Club.',{bind:true}),
     car('club','Generalversammlung eröffnen','',{station:8})]],
   [0,'Die geheime Sauce',1890,'Erst Gewürze vom Hof, dann Eis von der Badi. Die Sauce darf auf dem Heimweg nicht gerinnen.',
    'Das Rezept bleibt geheim. Der Geruch ist jetzt im ganzen Quartier bekannt.',[
     foot('spice','Pfeffer mahlen','Die Kühlbox steht beim Seebad. Pack sie in den Milchwagen.'),
     car('ice','Box kühlen','Jetzt zur Küche. Wenn die Nadel steigt, mit F nachkühlen.',{type:13,bind:true,chill:true}),
     car('market','Sauce abliefern')]],
   [1,'Immer derselbe Gast',1530,'Herr Frei fährt jeden Freitag dieselbe Strecke. Heute hat er die Adresse vergessen.',
    'Er kennt jetzt deine Nummer auswendig. Du hast einen Stammkunden.',[
     car('taxi','Herrn Frei begrüssen','Er erkennt den Jingle von Radio Feierabend. Stell ihn am Hafen ein.',{type:17,bind:true,guest:true}),
     car('ramp','Erinnerungen wecken','«Dort, wo die Uhr in die falsche Richtung geht!» Zur Börse.',{station:5}),
     stop('office','Taxameter 2 s stoppen','hold','',{seconds:2})]],
   [2,'Schieflage',1480,'Eine Achse klemmt. Stell den Abschleppwagen so hin, dass die Winde gerade zieht.',
    'Achse gerichtet. Die Werkstattwand hat jetzt ein Sichtfenster.',[
     car('lane','Haken nach Osten ausrichten','Die Winde läuft. Lass sie drei Sekunden ziehen.',{type:22,bind:true,angle:0}),
     stop('lane','Seil straff halten','hold','Ohne Drift zurück zur Garage.',{seconds:3,fragile:true}),
     car('garage','Haken lösen')]],
   [3,'Der Nachbar von unten',980,'Das Klopfen unter den Lofts klingt genau wie mein Frühstück. Such die Quelle ohne Motor.',
    'Das war die Eiswürfelmaschine. Ich habe uns auf die Warteliste gesetzt.',[
     foot('loft','Am Boden lauschen','Es klopft hinter dem Kiosk. Geh leise hin.'),
     stop('shop','Drei Sekunden lauschen','listen','Der Kompressor führt zur Nudelbar.',{seconds:3}),
     foot('noodle','Stecker ziehen')]],
   [1,'Kabelsalat live',1610,'Der Übertragungswagen sendet drei Programme gleichzeitig. Hilf mir beim Soundcheck.',
    'Der Mix läuft. Der Staumelder hat sein erstes Plattenangebot.',[
     car('club','Mischpult einschalten','Diana Drive am Westkai. Hupe zum Test.',{bind:true}),
     stop('pierWest','Testton geben','horn','Zu den Nachrichten am Bahnhof umschalten.',{station:6}),
     car('station','Studio verbinden','Jetzt im Club die Tanzfläche einschalten.',{station:7}),
     car('club','Bass freigeben','',{station:8})]],
   [0,'Ruhe im Saal',1320,'Die Kritikerin wartet vor dem Club. Kein Radio, kein Hupen, kein Blechschaden.',
    'Vier Sterne für die Küche. Einen fünften für die Stille.',[
     car('club','Kritikerin abholen','Sie will am See den Motor hören. Sonst gar nichts.',{station:0,bind:true,quiet:true,guest:true}),
     stop('ramp','Aussicht geniessen','hold','Jetzt ganz leise in die Nudelbar.',{seconds:2}),
     car('noodle','Tisch zeigen')]],
   [4,'Die lange Limousine',1750,'Die Helvetia steht bei der Villa. Liefere sie mit intaktem Lack fürs Prospekt ab.',
    'Der Prospekt verspricht nun 90 Prozent weniger Wendekreis. Das hat niemand gemessen.',[
     car('garden','Sitzfolie abziehen','Foto von der rechten Seite am Bahnhof. Nase nach Osten.',{type:33,bind:true,fragile:true}),
     car('lane','Seitenansicht fotografieren','Jetzt vor dem Hotel mit der Nase nach Süden.',{angle:0}),
     car('hotel','Frontbild aufnehmen','',{angle:Math.PI/2})]],
   [4,'Inventur mit Echo',1570,'Die Etiketten sind vertauscht. Merke dir die Reihenfolge auf dem Lieferschein.',
    'Bestand stimmt. Sogar der Karton, der sich selbst ausgeliefert hat, ist zurück.',[
     foot('ally','Liste lesen','Prüfe die Siegel von Hand, genau in der angezeigten Reihenfolge.'),
     foot('mill','Siegel prüfen','Das erste Siegel ist echt.',{sequence:true}),
     foot('depot','Nummer vergleichen','Eine Nummer fehlt noch.',{sequence:true}),
     foot('factory','Palette freigeben','',{sequence:true})]],
   [4,'Schichtwechsel',1980,'Die Maschine wartet auf die Frühschicht. Hol das ganze Team mit dem Nachtbus ab.',
    'Alle am Band. Die erste Dose trägt versehentlich deinen Namen.',[
     car('station','Team einsteigen lassen','Über den Hafen zur Mühle. Nicht vor dem Tor drehen.',{type:7,bind:true,guest:true,timer:92}),
     stop('ramp','Hafenkontrolle','pass','An der Mühle einmal Signal geben.'),
     stop('mill','Tor anfordern','horn','Beim Werk warten, bis alle ausgestiegen sind.'),
     stop('factory','Schicht aussteigen lassen','hold','',{seconds:3})]],
   [3,'Schlüssel zur Seerose',2130,'Die Villa hat einen leeren Raum. Ich habe bereits einen Bauplan in den Teppich gekratzt.',
    'Zimmer abgenommen. Ein Karton mit Seesicht schlägt jedes Doppelbett.',[
     foot('cats','Grundriss beschnuppern','Die Nudelbar hat Kartons. Oder hol den Samtkorb aus dem Hotel.'),
     foot('noodle','Einrichtung wählen','Die Ware ist sperrig. Nimm einen Van, keinen Sportwagen.',{choice:['noodle','hotel']}),
     car('villa','Möbel abstellen','Jetzt den Schlüssel zu Fuss unter die Matte legen.',{type:25}),
     foot('villa','Schlüssel verstecken')]]
 ].map(([group,title,pay,line,end,steps],i)=>({id:i+10,group,title,pay,line,end,steps,who:['martin','diana','lara','ted','lara'][group]}));
 const job=a=>jobs[a.id-10],stage=a=>job(a).steps[a.part];
 const position=id=>spots[id]||loc(id);
 const sequence=['mill','depot','factory'];
 function init(s,a){
   a.done=[];a.count=0;a.order=a.id===27?(s.assets.cityLife.runs[a.id]%2?[2,0,1]:[1,2,0]):[];
   a.choice=null;a.cats=[];a.temp=0
 }
 function valid(s,a){
   const j=job(a);
   if(!j||!j.steps[a.part]||a.loan!=null||!Number.isInteger(a.count)||a.count<0||a.count>=(stage(a).count||1)||
      !Array.isArray(a.done)||!Array.isArray(a.order)||!Array.isArray(a.cats)||a.cats.length>3||
      !a.cats.every(p=>p&&[p.x,p.y,p.angle,p.step].every(Number.isFinite)&&
        (p.trail==null||Array.isArray(p.trail)&&p.trail.length<=280&&p.trail.every(q=>q&&[q.x,q.y].every(Number.isFinite))))||
      ![0,1,null].includes(a.choice)||a.deadline!=null&&!Number.isFinite(a.deadline))return false;
   if(a.id===11&&(new Set(a.done).size!==Math.max(0,a.part-1)||a.done.length!==Math.max(0,a.part-1)||a.done.some(id=>!['shop','station','dock'].includes(id))))return false;
   if(a.id===27&&(a.order.length!==3||![0,1,2].every(n=>a.order.includes(n)))||a.cats.length!==(a.id===12&&a.part?3:0))return false;
   const past=j.steps.slice(0,a.part),bind=past.find(q=>q.bind);
   if(past.some(q=>q.timer)!==(a.deadline!=null)||past.some(q=>q.choice)!==(a.choice!=null))return false;
   if(['chill','quiet','guest','fragile'].some(k=>past.some(q=>q[k])!==!!a[k]))return false;
   return bind?s.cars.some(v=>v.id===a.car&&(bind.type==null||bind.type===v.type)):a.car==null
 }
 function vehicle(s,a,q){
   if(a.car)return s.cars.find(v=>v.id===a.car);
   if(q.type==null)return;
   const eligible=s.cars.filter(v=>v.type===q.type&&v.active&&!v.town&&!v.locked&&!v.directed&&!v.traffic);
   return eligible.find(v=>v.id===s.player.inCar)||eligible.find(v=>v.id==='fleet-'+q.type)||eligible[0]
 }
 function missing(s,j){
   return j.steps?.find(q=>q.type!=null&&!vehicle(s,{},q))?.type
 }
 function options(s){
   const a=s.call,q=stage(a);
   return q.pool||q.choice?goals(s,a,q).map(position):[]
 }
 function allowed(s,v){
   const a=s.call;if(!(a?.id>=10)||v.occupied)return false;
   return stage(a).type===v.type||a.car===v.id
 }
 function goals(s,a,q){
   if(q.sequence)return [sequence[a.order[a.part-1]]];
   return (q.pool||q.choice||[q.at]).filter(id=>!a.done.includes(id))
     .sort((x,y)=>distance(s.player,position(x))-distance(s.player,position(y)))
 }
 function target(g){
   const s=g.s,a=s.call,q=stage(a),v=vehicle(s,a,q);
   if(v&&v.id!==s.player.inCar&&!['foot','listen'].includes(q.kind))return {x:v.x,y:v.y,label:models[v.type].name,fetch:true};
   if(q.kind==='scan')return {x:2430+165*Math.sin((s.time-a.at)*.8),y:798,label:'Postwagen'};
   return position(goals(s,a,q)[0])
 }
 function ready(g){
   const s=g.s,c=g.currentCar(),a=s.call,q=stage(a),z=target(g);
   if(z.fetch||distance(s.player,z)>(q.kind==='pass'?122:q.kind==='scan'?62:83))return false;
   if(q.kind==='foot'||q.kind==='listen'||q.kind==='scan'){
     if(c||!g.segmentClear(s.player,z,4))return false
   }else if(!c||models[c.type].bike||models[c.type].seats===1||q.type!=null&&c.type!==q.type||
      q.kind!=='pass'&&c.speed>(q.kind==='hold'?9:38))return false;
   if(q.angle!=null&&Math.cos(c.angle-q.angle)<.9||q.station!=null&&s.radio!==q.station)return false;
   if(q.cats&&!a.cats.every(p=>distance(p,s.player)<94))return false;
   return true
 }
 const green=(s,a)=>(s.time-a.at)%2.4<1.1;
 function task(g){
   const s=g.s,a=s.call,q=stage(a),z=target(g);
   const time=a.deadline?' · '+Math.max(0,Math.ceil(a.deadline-s.time))+' s':'';
   if(z.fetch)return 'Hol den '+z.label+time;
   let hint=q.kind==='foot'||q.kind==='scan'||q.kind==='listen'?'Zu Fuss · ':q.kind==='horn'?'H · langsam · ':q.kind==='pass'?'':'Im Wagen · ';
   if(q.station!=null&&s.radio!==q.station)hint='R → '+MC.Voices.stations[q.station]+' · ';
   if(q.type!=null&&!vehicle(s,a,q))return models[q.type].name+' fehlt · Ersatz abwarten oder anrufen';
   if(q.sequence)hint=a.order.map(i=>position(sequence[i]).label).join(' → ')+' · ';
   return hint+q.action+(q.count?' '+a.count+'/'+q.count:'')+(q.seconds?' '+a.progress.toFixed(1)+' s':'')+
     (q.beat?green(s,a)?' · GRÜN':' · warten':'')+(a.fragile?' · '+Math.ceil(a.quality)+' %':'')+
     (a.chill?' · '+Math.round(a.temp)+' °C':'')+(q.choice?' · '+q.choice.map(i=>position(i).label).join(' / '):'')+time
 }
 function label(g){
   const a=g.s.call,q=stage(a);
   if(ready(g)&&['foot','car','scan'].includes(q.kind))return q.beat&&!green(g.s,a)?'Warten auf Grün':q.action;
   if(a.chill&&g.s.player.inCar===a.car)return 'Nachkühlen';
   return ''
 }
 function advance(g,finish){
   const s=g.s,a=s.call,q=stage(a);
   if(q.beat&&!green(s,a)){a.count=0;g.msg('Zu früh · auf Grün warten');return}
   if(++a.count<(q.count||1)){g.emit('item');g.save();return}
   if(q.pool)a.done.push(goals(s,a,q)[0]);
   if(q.choice)a.choice=q.choice.indexOf(goals(s,a,q)[0]);
   if(q.bind)a.car=s.player.inCar;
   if(q.guest)a.guest=true;
   if(q.timer)a.deadline=s.time+q.timer;
   if(q.fragile)a.fragile=true;
   if(q.quiet)a.quiet=true;
   if(q.chill)a.chill=true;
   if(a.id===12&&!a.part)a.cats=Array.from({length:3},(_,i)=>({...g.safePlace({x:s.player.x-14-i*12,y:s.player.y+12},7),step:0,angle:0}));
   if(++a.part===job(a).steps.length){finish(g);return}
   a.at=s.time;a.progress=0;a.count=0;g.emit('item');g.say(job(a).who,q.line);g.save()
 }
 function act(g,finish){
   const s=g.s,a=s.call,q=stage(a);if(!label(g))return false;
   if(a.chill&&!ready(g)){a.temp=Math.max(-8,a.temp-10);g.emit('item');return true}
   advance(g,finish);return true
 }
 function horn(g,finish,fail){
   const a=g.s.call;
   if(a.quiet){fail('Zu laut für die Kritikerin');return}
   if(stage(a).kind==='horn'&&ready(g))advance(g,finish)
 }
 function step(g,dt,finish,fail){
   const s=g.s,a=s.call,q=stage(a),c=g.currentCar();
   if(a.deadline&&s.time>a.deadline){fail('Zeit abgelaufen');return}
   if(a.car&&!vehicle(s,a,q)?.active){fail('Auftragswagen ausgefallen');return}
   if(a.quiet&&(s.radio||a.quality<100)){fail('Ruhe gestört');return}
   if(a.fragile&&c?.id===a.car&&c.slip>.36)a.quality-=dt*12;
   if(a.fragile&&a.quality<=0){fail('Ladung beschädigt');return}
   if(a.chill&&(a.temp+=dt*.53)>12){fail('Sauce geronnen');return}
   if(a.cats.length){
     if(c){fail('Die Katzen bleiben zu Fuss');return}
     for(const [i,p] of a.cats.entries())MC.Life.follow(g,p,a.cats[i-1]||s.player,dt,149-i*5,19)
   }
   if(q.kind==='hold'||q.kind==='listen'){
     a.progress=ready(g)?a.progress+dt:0;
     if(a.progress>=q.seconds)advance(g,finish)
   }else if(q.kind==='pass'&&ready(g))advance(g,finish)
 }
 function draw(ctx,view,g){
   const a=g.s.call,q=stage(a);
   if(q.kind==='scan')view.car({...target(g),id:'post',type:5,angle:Math.cos((g.s.time-a.at)*.8)>0?0:Math.PI,health:100,color:'#efb947',speed:92,occupied:true},g.s);
   if(q.choice||q.pool)for(const id of goals(g.s,a,q)){const p=position(id);MC.Night.badge(ctx,p,p.label)}
   for(const [i,p] of a.cats.entries())MC.Life.cat(ctx,p,view.still,['#d99953','#dbd4bf','#685953'][i]);
   if(q.beat)MC.Night.badge(ctx,target(g),green(g.s,a)?'JETZT':'…',green(g.s,a)?'#74ffc3':'#ff9371')
 }
 return {jobs,init,valid,missing,options,allowed,stage,position,task,target,label,act,step,horn,draw}
}
})(typeof window==='undefined'?module.exports:window);
