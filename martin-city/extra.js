// Martin City 2.0 · additional vehicles, services, city discoveries and campaign.
(function(root){
'use strict';
root.installMartinExtras=function(MC){
 const {models,loc,distance}=MC;
 const fleet=[
 // name, base handling, body, paint, x, y, speed, turn, acceleration, length, width
 ['Töffli',0,'bike','#c19f56',385,919,288,7.4,5.2,40,17],
 ['Passblitz',4,'bike','#ba5441',1860,1055,452,6.8,5.8,47,18],
 ['Rallye GT',4,'sport','#477892',2678,954,408,5.9,4.8,66,36],
 ['Seebad Cabrio',1,'sport','#50877d',1527,475,382,5.6,4.2,70,34],
 ['Milchwagen',5,'van','#e1dbc7',535,1500,265,3.9,2.5,82,39],
 ['Kranwagen',6,'truck','#d09947',2740,1640,248,3.3,2.6,94,42],
 ['Feuerwehr',7,'fire','#ad3f35',522,370,267,3.4,2.75,103,42],
 ['Ambulanz',5,'ambulance','#d8dfd4',328,995,344,4.6,3.3,82,39],
 ['Nacht-Taxi',3,'taxi','#303743',2240,792,369,5.3,3.9,69,35],
 ['Strandbuggy',0,'buggy','#b68b49',2600,2322,341,6.75,4.6,53,33],
 ['Rigi 61',1,'classic','#813839',1350,1815,298,4.2,2.8,79,37],
 ['Postauto',7,'bus','#d3a739',2820,866,246,3.1,2.4,108,42]
 ];
 fleet.forEach(([name,family,body,color,x,y,max,turn,acc,len,w],i)=>{
   models.push({id:i+9,name,family,body,color,x,y,max,turn,acc,len,w,bike:body==='bike',seats:i===0?1:2})
 });
 const rooms={market:'Martins Burger',noodle:'Nudelbar',garage:'Laras Garage',shop:'Kiosk 24',loft:'Martin Lofts',club:'Dianas Club',
   office:'Börse 24',fuel:'Tankstelle',hotel:'Bay Hotel',police:'Teds Wache',shelter:'Spital',factory:'Nassfutter AG',cats:'Pfotenbund',villa:'Villa Seerose',depot:'Lager 8',taxi:'Taxizentrale',ally:'Lager 7'};
 const services={
   taxi:{name:'Taxizentrale',types:[3,17,25,32],route:['station','club'],pay:580,task:['Hol den Fahrgast ab','Bring den Gast zum Club']},
   fire:{name:'Feuerwehr',types:[15],route:['market','ally','dock'],pay:960,task:['Wasser am Markt fassen','Brandstelle sichern','Am Hafenwerk abmelden']},
   medic:{name:'Sanität',types:[16],route:['noodle','shelter'],pay:720,task:['Hol den Patienten ab','Fahr zum Spital']},
   tow:{name:'Pannendienst',types:[22],route:['yard','garage'],pay:840,task:['Pannenwagen sichern','Depot oder Garage wählen']},
   freight:{name:'Nachtkurier',types:[5,13,14,22,23,24,28,29],route:['garage','shop','pier'],pay:810,task:['Pakete einladen','Kiosk beliefern','Letztes Paket zum Pier']}
 };
 const secrets=[[534,479],[300,1540],[1170,252],[2670,782],[1714,1515],[1920,1660],[1050,2010],[2910,2280]];
 const ramps=[[838,360],[2800,1260],[1200,1550],[1610,1880]];
 const factions=[
   ['Schienenfüchse','◆','#da964d','Bahnhof','Wollen den Nachtzug behalten.'],
   ['Kai-Kollektiv','≋','#57b1b6','Hafen','Kämpft um die letzte Fähre.'],
   ['Rostwerk','⚙','#c65d50','Werkhof','Braucht das alte Depot.']
 ];
 function valid(data){
   if(!data||!Array.isArray(data.cars)||!data.cars.every(v=>v&&models[v.type]&&typeof v.id==='string'&&Number.isFinite(v.x)&&Number.isFinite(v.y)))return false;
   if(new Set(data.cars.map(v=>v.id)).size!==data.cars.length||!data.cars.some(v=>v.id==='classic')||data.cars.filter(v=>v.type===8).length!==5)return false;
   if(data.branch!=null&&!['garage','pier'].includes(data.branch))return false;
   if(data.job&&(!Object.hasOwn(MC.jobs,data.job.id)||![MC.jobs[data.job.id][2],...(data.job.id==='keys'?['phone']:[])].includes(data.job.dest)))return false;
   if(data.contract&&(!Object.hasOwn(services,data.contract.id)||!Number.isInteger(data.contract.part)||!services[data.contract.id].route[data.contract.part]||!Number.isFinite(data.contract.started)))return false;
   if(data.contract){
     const a=data.contract;
     if(a.route&&(!Array.isArray(a.route)||a.route.length!==services[a.id].route.length||!a.route.every(id=>typeof id==='string'&&MC.locations.includes(id))))return false;
     if(a.remaining&&(!Array.isArray(a.remaining)||a.id!=='freight'||a.remaining.length!==3-a.part||!a.remaining.every(id=>a.route?.includes(id))))return false;
     if(a.pickup&&![a.pickup.x,a.pickup.y].every(Number.isFinite))return false;
     if(a.announced&&!MC.locations.includes(a.announced))return false;
     if(a.redirect!=null&&(!Number.isFinite(a.redirect)||!a.announced||!a.route))return false
   }
   const f=data.mission?.phase;
   if(!Object.hasOwn(MC.book,f)||!Number.isFinite(data.time)||typeof data.freePlay!=='boolean'||data.freePlay!==(f==='free'))return false;
   if(['episode','deliver','call','last'].includes(f)&&!data.branch)return false;
   if(f==='episode'){
     const e=data.episode;
     if(!Number.isInteger(e?.index)||!Number.isInteger(e.part)||!episodes[e.index]?.[5][e.part]||
       data.goal?.id!==place(data,currentStep(data)[0]))return false
   }
   if(!data.roads||!['vertical','horizontal','passages'].every(k=>Array.isArray(data.roads[k])&&(data.roads[k].length||data.oldTown&&k==='passages'))||
      !['barriers','criminals','buildings','pickups','pedestrians','ammo','completed'].every(k=>Array.isArray(data[k])))return false;
   if(!data.assets)return !data.edition;
   const a=data.assets;
   return ['cars','homes','secrets','jumps','wardrobe'].every(k=>Array.isArray(a[k]))&&!!a.best&&typeof a.best==='object'&&
      a.cars.every(id=>data.cars.some(v=>v.id===id))&&(!data.city||Array.isArray(data.city.bikes))
 }
 function init(game,legacy=false){
   const s=game.s;
   s.edition=2;s.assets??={cars:[],homes:[],secrets:[],jumps:[],best:{},wardrobe:[]};
   s.wrecks=[];s.outro=0;s.stunt=null;s.player.stumble=0;
   s.radio=Math.max(0,Math.min(MC.Voices.stations.length-1,Number.isInteger(s.radio)?s.radio:1));
   for(const m of models.slice(9)){
     if(s.cars.some(c=>c.id==='fleet-'+m.id))continue;
     const radius=m.bike?13:m.len>=90?31:26;
     s.cars.push({id:'fleet-'+m.id,type:m.id,kind:'civil',...game.safePlace(m,radius),angle:m.id%2?0:Math.PI/2,
       color:m.color,radius,speed:0,health:100,stun:0,damageCooldown:0,active:true,traffic:false,occupied:false,
       owned:false,route:[],routeIndex:0,path:[],pathTimer:0,brakeAt:0})
     if(m.id>20){
       const v=s.cars.at(-1);MC.Layout.park(v,MC.Layout.byID.get(v.id));v.away=!!s.oldTown;v.active=!s.oldTown
     }
   }
   s.police.forEach((v,i)=>{v.unit=i;v.livery=v.chief?'chief':i===3?'motor':i===1||i===4?'van':'patrol';v.color=v.chief?'#bd9248':i===1||i===4?'#54728a':'#cbd1c6'});
   if(legacy&&s.mission.phase==='finale')s.mission.number=15;
   if(legacy&&s.mission.phase==='last')s.mission.title='Kein Anschluss';
 }
 function tick(game,dt){
   const s=game.s,p=s.player,c=game.currentCar();
   p.stumble=Math.max(0,(p.stumble||0)-dt);
   s.wrecks=s.wrecks.filter(w=>s.time-w.at<2.3);
   for(const v of s.police){
     const o=v.officer;if(!o)continue;
     if(!v.active||s.wanted<2||v.unit!==1||o.phase!=='chase'){delete o.dog;continue}
     const dog=o.dog??={x:o.x,y:o.y,step:0,angle:o.angle};
     const x=o.x-21*Math.sin(o.angle),y=o.y+21*Math.cos(o.angle);
     const a=Math.atan2(y-dog.y,x-dog.x),stride=Math.min(Math.hypot(dog.x-x,dog.y-y),dt*205);
     if(stride>1){game.moveBody(dog,Math.cos(a)*stride,Math.sin(a)*stride,8);dog.angle=a;dog.step+=stride*.17}
   }
   if(s.oldTown)return;
   if(!c){
     const i=secrets.findIndex(([x,y],j)=>!s.assets.secrets.includes(j)&&Math.hypot(p.x-x,p.y-y)<34);
     if(i>=0){s.assets.secrets.push(i);s.cash+=120;game.msg('Goldpfote '+s.assets.secrets.length+'/8 · +120 CHF');game.emit('payout');persist(game)}
   }
   if(c&&c.speed>186&&!s.stunt&&!(s.time<s.nextJump)){
     const i=ramps.findIndex(([x,y],j)=>Math.hypot(p.x-x,p.y-y)<36&&Math.abs([0,3].includes(j)?Math.cos(p.angle):Math.sin(p.angle))>.8);
     if(i>=0){s.stunt={i,car:c.id,x:p.x,y:p.y,at:s.time};s.nextJump=s.time+2;game.emit('jump')}
   }
   if(s.stunt){
     const a=s.stunt;
     if(!c||c.id!==a.car)s.stunt=null;
     else if(s.time-a.at>.52){
       const meters=Math.round(distance(p,a)/5);
       s.stunt=null;
       if(meters>=13&&c.speed>80){
         const fresh=!s.assets.jumps.includes(a.i);
         if(fresh){s.assets.jumps.push(a.i);s.cash+=250}
         s.assets.best.jump=Math.max(s.assets.best.jump||0,meters);
         game.msg('Sprung · '+meters+' m'+(fresh?' · +250 CHF':''));game.emit('payout');persist(game)
       }else game.msg('Harte Landung')
     }
   }

 }
 function persist(game){
   if(game.s.freePlay)game.emit('freeSave');else game.save()
 }
 // Optional work has its own progress so it never replaces a story objective.
 function service(game){
   if(game.s.oldTown)return;
   const s=game.s,c=game.currentCar();
   if(s.call||s.night?.active||s.work||s.outing||!s.freePlay||s.job||s.contract||!c)return;
   return Object.keys(services).find(k=>services[k].types.includes(c.type))
 }
 function takeJob(game){
   const id=service(game);if(!id)return false;
   const s=game.s;
   s.travelGoal=null;MC.Encounters.clear(game);
   const n=s.assets.runs??={},i=(n[id]||0)%3,job=services[id];
   const routes={taxi:[job.route,['taxi','dock'],['pier','market']],tow:[job.route,['station','yard'],['dock','station']],
     freight:[job.route,['yard','station','pier'],['taxi','club','market']]};
   const route=routes[id]?.[i]||job.route;
   s.contract={id,part:0,started:s.time,route:[...route]};
   if(id==='taxi')s.contract.announced=['garage','noodle','shelter'][i];
   if(id==='freight')s.contract.remaining=[...route];

   game.emit('mission');game.msg(job.name);return true
 }
 function stopJob(game){
   const s=game.s;if(s.contract)s.passenger=null;
   s.job=null;s.contract=null;s.cars=s.cars.filter(v=>v.directed!=='service');game.msg('Auftrag beendet')
 }
 function destinations(a){
   if(a.remaining)return a.remaining.map(loc);
   if(a.redirect!=null)return [loc(a.announced)];
   if(a.pickup&&!a.part)return [{...a.pickup,label:'Panne'}];
   const q=(a.route||services[a.id].route)[a.part];
   if(a.id==='tow'&&a.part)return [loc(q),loc(q==='garage'?'ally':'garage')];
   return [loc(q)]
 }
 function jobText(game){
   const a=game.s.contract;
   if(a.remaining)return 'Freie Reihenfolge · '+a.remaining.map(id=>loc(id).label).join(' / ');
   if(a.id==='tow'&&a.part)return destinations(a).map(q=>q.label).join(' oder ');
   if(a.id==='taxi'&&a.part)return (a.redirect!=null?'Gast zu ':'Neues Ziel · ')+destinations(a)[0].label;
   return services[a.id].task[a.part]
 }
 function jobTarget(game){
   const s=game.s,{id}=s.contract,job=services[id];
   if(!job.types.includes(game.currentCar()?.type)){
     const v=s.cars.filter(v=>v.active&&!v.traffic&&!v.locked&&job.types.includes(v.type)).sort((a,b)=>distance(a,s.player)-distance(b,s.player))[0];
     if(v)return {x:v.x,y:v.y,label:models[v.type].name}
     return loc('garage')
   }
   return destinations(s.contract).sort((a,b)=>distance(a,s.player)-distance(b,s.player))[0]
 }
 function jobStep(game){
   const s=game.s,c=game.currentCar(),a=s.contract,job=services[a.id];
   if(!c||!job.types.includes(c.type))return;
   const load=s.cars.find(v=>v.directed==='service');
   if(a.id==='tow'&&load)MC.Night.tow(game,load,c,MC.CONFIG.step);
   if(a.redirect!=null&&(s.time>=a.redirect||distance(c,loc(a.announced))<99||distance(c,loc(a.route[1]))<83)){
     delete a.redirect;
     game.say('martin','Wie bitte? Jetzt doch '+loc(a.route[1]).label+'? Der Taxameter freut sich.')
   }
   if(c.speed>48||a.redirect!=null)return;
   const reached=destinations(a).find(p=>distance(c,p)<=83);if(!reached)return;
   if(a.remaining)a.remaining=a.remaining.filter(id=>id!==reached.id);
   if(a.id==='tow'&&!a.part){
     const v=MC.Night.spawn(game,'service',1,{x:c.x-93*Math.cos(c.angle),y:c.y-93*Math.sin(c.angle)},c.angle,'#976851',{directed:'service',locked:true});
     if(!v)return
   }
   if(a.id==='taxi'&&!a.part&&a.announced){
     a.redirect=s.time+3.4;game.say('martin','Einmal '+loc(a.announced).label+'. Fensterplatz oder Katzenhaare?')
   }
   if(++a.part<job.route.length){
     if(a.id==='medic'||a.id==='taxi')s.passenger='gast';
     game.msg(jobText(game));game.emit('item');return
   }
   const duration=Math.ceil(s.time-a.started);
   s.assets.best[a.id]=Math.min(duration,s.assets.best[a.id]??Infinity);
   if(a.id==='taxi')MC.Career.taxiRide(s);
   const payout=job.pay+(a.id==='taxi'&&s.assets.cityLife.rep[1]>=3?150:0)+(a.id==='taxi'&&s.assets.homes.includes('club')?150:0);
   (s.assets.runs??={})[a.id]=(s.assets.runs[a.id]||0)+1;
   if(load)s.cars=s.cars.filter(v=>v!==load);
   s.cash+=payout;s.stats.jobs++;s.contract=null;s.passenger=null;
   game.msg(job.name+' · +'+payout+' CHF · '+duration+' s');game.emit('payout');persist(game)
 }
 // Each checkpoint records the episode and the next stop, including branch-specific destinations.
 const episodes=[
   ['Kein Anschluss','lara','Endlich! Hol die Ersatzteile ab, bevor der Kiosk schliesst.',660,2,[
     ['shop','Sicherung und Keilriemen am Kiosk holen.','foot'],['garage','Bei Lara stoppen und beide Teile einbauen.','car']]],
   ['Die letzte Platte','diana','Die Schienenfüchse haben meine einzige Platte im Zug vergessen.',750,0,[
     ['station','Fang die Platte neben dem fahrenden Postwagen.','foot'],['club','Bring Diana die Platte zum Club.','car']]],
   ['Ein Platz am Fenster','martin','Ein Fahrgast mit Schnurrhaaren. Hoffentlich bezahlt er diesmal.',820,0,[
     ['phone','Hol den ersten Fahrgast im Taxi ab.','taxi','gast'],['pier','Noch ein Gast am Bahnhof. Der eine will Musik, der andere keine Kurven.','taxi']]],
   ['Zwei Rechnungen','lara','Diana hält die Fähre auf. Ich schütze deine Fracht. Du hast nur Geld für eine Rechnung.',940,2,[
     ['branch','Hol die offene Rechnung ab.','foot'],['other','Bring den Beleg zur Gegenseite.','car']]],
   ['Die verlorene Schicht','diana','Das Kai-Kollektiv sucht drei Leute für die letzte Fähre. Fang am Depot an.',1050,1,[
     ['yard','Hol die erste Schicht ab.','large','gast'],['station','Sammle die zweite Gruppe ein.','large'],['pier','Bring alle zur Fähre.','large']]],
   ['Blaulicht am See','martin','Der Sanitätsdienst steckt am Hafen fest. Wir übernehmen die Fahrt.',1100,1,[
     ['dock','Hol mit der Ambulanz den Patienten ab.','medic','gast'],['shelter','Erreiche das Spital mit der Ambulanz.','medic']]],
   ['Spurlos','lara','[Sprachnachricht] Miau … Klirr! Seit dieser Nachricht fehlt von Ted jede Spur.',1200,0,[
     ['key','Such beim Spital die erste Spur.','foot'],['noodle','Am Halsband klebt Sojasauce. Frag die Köchin.','foot'],['police','Auf dem Kassenzettel steht «Lieferung an die Wache».','foot']]],
   ['Die Nachlieferung','lara','Rostwerk wartet auf Teile. Die Bahn hat den Auftrag schon abgeschrieben.',1350,2,[
     ['garage','Lade den Transporter bei Lara.','van'],['ally','Liefere mit dem Transporter an Lager 7.','van'],['yard','Fahr zum Depot zurück.','van']]],
   ['Eine Nacht zu viel','diana','Die drei Gruppen wollen die Kasse. Wir treffen uns am Hintereingang.',1500,1,[
     ['club','Hol Diana am Club ab.','car','diana'],['case','Hol zu Fuss die Vereinskasse.','foot','bag'],['phone','Die kennen unser Nummernschild. Anderen Wagen nehmen, dann zum Telefon!','car']]]
 ];
 const busStep=['dock','Fahr die Schicht im Nachtbus oder Postauto zum Hafenwerk.','bus'];
 const needs={bus:[7,20],taxi:[3,17],large:[5,7,13,20],medic:[16],van:[5,13]};
 const place=(s,id)=>id==='branch'?s.branch:id==='other'?(s.branch==='garage'?'pier':'garage'):id;
 function chapter(game,index=0,part=0){
   const s=game.s,[title,who,line,,faction,steps]=episodes[index],step=steps[part];s.travelGoal=null;
   const previous=s.episode;s.episode={index,part};s.goal=loc(place(s,step[0]));
   s.mission={phase:'episode',number:index+6,title,objective:step[1]};
   MC.Campaign.prepare(game,previous);delete s.episode.done;delete s.episode.repair;
   if(!part){
     s.scene={title,line,left:3.3,who,faction};
     game.say(who,line);game.emit('mission')
   }else{
     const next=currentStep(s);
     if(next!==step){s.goal=loc(next[0]);s.mission.objective=next[1]}
     game.say(who,next[1])
   }
   if(index===8&&part===2){game.gang(995,787);game.setWanted(Math.max(3,s.wanted))}
   game.save()
 }
 function currentStep(s){return s.episode.index===4&&s.episode.connection==='bus'&&s.episode.part===2?busStep:episodes[s.episode.index][5][s.episode.part]}
 function episodeTarget(game){
   const s=game.s,kind=currentStep(s)[2],types=needs[kind],c=game.currentCar();
   const special=MC.Campaign.target(game);if(special)return special;
   if(!types||types.includes(c?.type))return s.goal;
   const v=s.cars.filter(v=>v.active&&!v.traffic&&types.includes(v.type)).sort((a,b)=>distance(a,s.player)-distance(b,s.player))[0];
   return v?{x:v.x,y:v.y,label:models[v.type].name}:loc('garage')
 }
 function episodeStep(game){
   const s=game.s,{index,part}=s.episode,ep=episodes[index],c=game.currentCar();
   const [,,kind,action]=currentStep(s);
   if(!MC.Campaign.tick(game)||!MC.Campaign.ready(game))return;
   if(kind==='foot'?!!c:!c||models[c.type].seats===1||needs[kind]&&!needs[kind].includes(c.type))return;
   if(action==='bag')s.bag=true;else if(action)s.passenger=action;
   if(part+1<ep[5].length){chapter(game,index,part+1);return}
   game.pay(index+6,ep[3]+MC.Campaign.finish(game));s.passenger=null;s.episode=null;
   if(index+1<episodes.length)chapter(game,index+1);
   else{
     s.criminals=[];s.shots=[];game.phase('finale','Der Koffer ist ein Lautsprecher. Die echte Kasse? Unter deinem Sitz! Zum Pier!');game.setWanted(5);s.bag=true;game.save()
   }
 }
 function roomAt(game){
   if(game.s.oldTown)return;
   const s=game.s,p=s.player;
   if(MC.Life.shelter(s,p)?.[4]==='Laras Garage'&&(!p.inCar||game.currentCar().speed<38))return 'garage';
   if(p.inCar)return distance(p,loc('garage'))<100&&game.currentCar().speed<38?'garage':undefined;
   let nearest,range=100;
   for(const id in rooms){const d=distance(p,loc(id));if(d<range){range=d;nearest=id}}
   return nearest
 }
 function carAt(game){
   return game.currentCar()||game.s.cars.find(v=>v.active&&v.owned&&v.type!==8&&distance(v,loc('garage'))<125)
 }
 // Shop mutations are applied to a copy first. A failed browser write leaves the original untouched.
 function transaction(game,offer,write){
   const s=game.s;
   if(!offer||offer.owner!==s.assets)return 'Das Angebot ist abgelaufen.';
   if(offer.cost<0||!Number.isFinite(offer.cost)||offer.cost>s.cash)return 'Zu wenig Guthaben.';
   const state=game.snapshot(),result=offer.apply(state);
   if(result)return result;
   state.cash-=offer.cost;
   if(!MC.Career.valid(state))return 'Besitzdaten ungültig. Keine Änderung vorgenommen.';
   if(!write(state))return 'Speichern fehlgeschlagen. Dein Guthaben bleibt unverändert.';
   const before=s.cash;
   const bought=state.assets.homes.find(id=>!s.assets.homes.includes(id));
   if(bought)MC.Life.news(s,'Handwechsel bei «'+MC.Career.byId(bought).name+'». Martin übernimmt, Ted prüft die Bücher.');
   s.cash=state.cash;s.assets=state.assets;s.outfit=state.outfit;s.health=state.health;s.armor=state.armor;
   if(s.trace&&state.trace){s.trace=state.trace;s.heat=state.heat}
   for(const v of state.cars){
     const existing=s.cars.find(c=>c.id===v.id);
     if(existing){
       for(const key of ['plate','glass','disabledUntil'])if(!Object.hasOwn(v,key))delete existing[key];
       Object.assign(existing,v)
     }else s.cars.push(v)
   }
   if(!s.freePlay)game.checkpoint=JSON.parse(JSON.stringify(state));
   game.emit('payout');game.msg(offer.label+' · '+(s.cash>before?'+':'')+(s.cash-before)+' CHF');return ''
 }
 function stock(game,id){
   const s=game.s,a=s.assets,list=[];
   const add=(label,cost,apply,swatch)=>list.push({label,cost,apply,swatch,owner:a});
   if(id==='garage'){
     const base=carAt(game);
     if(base){
       const car=d=>d.cars.find(c=>c.id===base.id);
       if(base.health<100)add('Reparatur',0,d=>{MC.Driving.repair(car(d))});
       if(!base.tuned)add('Sportpaket · +10 % Antritt',a.cityLife.rep[2]>=3?360:600,d=>{car(d).tuned=true});
       for(const [label,color] of [['Seeblau','#387992'],['Zinnober','#ba4935'],['Honig','#d6a741']]){
         if(base.color!==color)add(label,180,d=>{
           car(d).color=color;
           if(d.searching&&d.wanted&&d.trace&&d.player.inCar===base.id){
             d.trace.disguise=base.id;d.heat=Math.max(.5,d.heat-4)
           }
         },color)
       }
       if(!base.directed&&!a.cars.includes(base.id)&&base.id!=='classic'&&base.id!==s.garageSlot?.id)
         add('Wagen übernehmen',450,d=>{d.assets.cars.push(base.id);car(d).purchased=true})
     }
     for(const carID of new Set([...a.cars,s.garageSlot?.id].filter(Boolean))){
       const v=s.cars.find(c=>c.id===carID);
       if(!v||v.id===s.player.inCar||v.id==='classic'&&['classic','returnCar'].includes(s.mission.phase))continue;
       if(a.cars.includes(carID)&&!v.town&&!v.directed&&!v.occupied&&!s.call&&!s.work&&!s.night.active&&carID!==s.garageSlot?.id){
         const value=Math.round((carID.startsWith('private-')&&v.type!==9?940:280)*(.5+v.health/200))+(v.tuned?150:0);
         add(models[v.type].name+' verkaufen · +'+value+' CHF',0,d=>{
           const car=d.cars.find(c=>c.id===carID);
           d.assets.cars=d.assets.cars.filter(id=>id!==carID);d.cash+=value;delete car.plate;
           Object.assign(car,{active:false,owned:false,purchased:false,repair:carID.startsWith('private-')?0:15,sold:carID.startsWith('private-'),tuned:false})
         })
       }
       add(models[v.type].name+' abholen',0,d=>{
         const car=d.cars.find(c=>c.id===carID),slot=MC.Layout.spare(d,car,models[car.type].tail?car.id:null);
         if(!slot)return models[car.type].tail?'Gespann zu lang · räume zuerst den markierten Heimatplatz.':'Alle Stellplätze sind besetzt.';
         MC.Driving.repair(car);MC.Layout.park(car,slot);Object.assign(car,{active:true,owned:true,traffic:false,away:false})
       })
     }
     for(const type of [9,11,12,19,33]){
       const key='private-'+type;
       if(s.cars.some(c=>c.id===key&&!c.sold))continue;
       add(models[type].name+' kaufen',type===9?500:type===33?4400:1500,d=>{
         const original=d.cars.find(c=>c.type===type);
         const slot=MC.Layout.spare(d,{type});
         if(!slot)return 'Alle Stellplätze sind besetzt.';
         const car={...original,id:key,active:true,owned:true,purchased:true,tuned:false,color:models[type].color,traffic:false,occupied:false,town:false,away:false};
         delete car.plate;delete car.company;delete car.directed;delete car.locked;
         MC.Layout.park(car,slot);
         MC.Driving.repair(car);
         const sold=d.cars.find(c=>c.id===key);
         if(sold)Object.assign(sold,car,{sold:false});else d.cars.push(car);
         d.assets.cars.push(key)
       })
     }
   }else if(id==='market'||id==='noodle'){
     const burger=id==='market';
     if(s.health<100)add(burger?'Doppelter Martin · +35 Leben':'Dianas scharfe Suppe · +50 Leben',Math.ceil((burger?32:45)*(a.cityLife.rep[0]>=3?.5:1)),d=>{d.health=Math.min(100,d.health+(burger?35:50))});
     add(burger?'Hausrezept · +10 Schutz':'Ingwertee · +10 Schutz',20,d=>{
       if(d.armor>=100)return 'Du hast schon den vollen Schutz.';
       d.armor=Math.min(100,d.armor+10)
     })
   }else if(id==='shop'){
     for(const [label,color] of [['Original','#b68148'],['Jeansjacke','#42769b'],['Bordeaux','#933b47'],['Tannengrün','#337665']]){
       if(color===(s.outfit||'#b68148'))continue;
       add(label,color==='#b68148'||a.wardrobe.includes(color)?0:120,d=>{
         d.outfit=color;if(!d.assets.wardrobe.includes(color))d.assets.wardrobe.push(color)
       },color)
     }
   }
   MC.Career.offers(game,id,add);
   return list
 }
 function draw(g,view,game){
   const s=game.s,t=view.still?0:s.time;
   g.save();
   const target=game.target();
   for(const id of Object.keys(rooms)){
     const q=loc(id);
     if(!view.visible(q.x,q.y,90)||target?.id===id)continue;
     if(id==='cats'&&!s.assets.career.hideout)continue;
     const x=q.x+30,y=q.y-35;
     g.fillStyle='#13201fe0';g.fillRect(x-13,y-13,26,26);g.fillStyle=MC.Life.open(s,id)?'#ebb975':'#b55443';g.fillRect(x-6,y-8,12,17);g.fillStyle='#282522';g.fillRect(x-4,y-6,8,15);g.fillStyle='#ffdc95';g.fillRect(x+1,y,2,2)
   }
   secrets.forEach(([x,y],i)=>{
     if(!view.visible(x,y,30)||s.assets.secrets.includes(i))return;
     g.save();g.translate(x,y+Math.sin(t*3)*3);
     g.fillStyle='#182123';g.beginPath();g.arc(0,0,13,0,Math.PI*2);g.fill();
     g.fillStyle='#f6c36b';
     for(const [u,v,r] of [[0,3,5],[-6,-3,2.5],[0,-6,2.5],[6,-3,2.5]]){
       g.beginPath();g.arc(u,v,r,0,Math.PI*2);g.fill()
     }
     g.restore()
   });
   g.restore()
 }
 function drawRamps(g,view,game){
   ramps.forEach(([x,y],i)=>{
     if(!view.visible(x,y,75))return;
     g.save();g.translate(x,y);if(i===1||i===2)g.rotate(Math.PI/2);
     g.fillStyle='#20272c';g.fillRect(-38,-32,76,64);
     for(let j=-37;j<38;j+=6){g.fillStyle='#596061';g.fillRect(j,-31,4,62)}
     g.strokeStyle=game.s.assets.jumps.includes(i)?'#8aaf8c':'#dfaa54';g.lineWidth=5;
     for(let j=-24;j<=12;j+=18){g.beginPath();g.moveTo(j,-21);g.lineTo(j+13,0);g.lineTo(j,21);g.stroke()}
     g.restore()
   })
 }
 function map(canvas,s){
   const g=canvas.getContext('2d');
   g.save();const {ox,oy,z}=canvas.mapFrame;g.translate(ox,oy);g.scale(z,z);g.textAlign='center';g.font='bold 64px Arial';
   const stamp=(x,y,col,icon)=>{g.fillStyle='#101d22';g.fillRect(x-34,y-42,68,70);g.fillStyle=col;g.fillText(icon,x,y+14)};
   for(const p of MC.Region.places)stamp(p.door.x,p.door.y,'#f9d77e','F');
   for(const id of Object.keys(rooms)){
     if(id==='cats'&&!s.assets.career.hideout)continue;
     const q=loc(id);stamp(q.x-35,q.y-15,MC.Life.open(s,id)?'#f3c778':'#db715e','F')
   }
   ramps.forEach(([x,y],i)=>stamp(x,y,s.assets.jumps.includes(i)?'#97c5aa':'#ffd67e','»'));
   for(const v of s.cars)if(v.active&&!v.traffic&&[15,16,17,13].includes(v.type))stamp(v.x,v.y,'#b8e5f3',{15:'B',16:'S',17:'T',13:'L'}[v.type]);
   g.restore()
 }
 return {needs,valid,init,tick,service,services,destinations,jobText,takeJob,jobTarget,jobStep,stopJob,draw,drawRamps,map,roomAt,rooms,stock,carAt,transaction,chapter,episodeStep,episodeTarget,currentStep,factions,episodes,ramps,secrets};
};
})(typeof window==='undefined'?module.exports:window);
