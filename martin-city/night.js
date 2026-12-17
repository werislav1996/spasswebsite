/* MC_NIGHTSHIFT_STORY · Optional jobs own their actors. Campaign phase and episode indices stay intact. */
(function(root){
'use strict';
root.installNight=function(MC){
 const {distance,loc,models,clamp}=MC,pi=Math.PI;
 const point=(x,y,label)=>({x,y,label}),pos=(v,label)=>point(v.x,v.y,label);
 const ids=['frequency','quay','evidence','nighttrain','listeners','signoff'];
 const names=['Falsche Frequenz','Letzte Ausfahrt Kai','Blech mit Geschichte','Der Nachtzug wartet nicht','Alle hören mit','Sendeschluss'];
 const stops=['phone','dock','yard','station','club','club'].map(loc);
 const phases=[['station','trail','drop','club'],['load','ferry'],['take','tow','drive','salvage','proof'],['meet','collect','transfer','freight','exit'],['role','park','city'],['choice','site','signal','ramp','courier','intercept']];
 const factions=MC.Extra.factions;
 const exits=[point(2200,798,'West · Luz'),point(2645,798,'Ost · Reto')];
 const freight=point(7850,360,'Güterbahnhof'),other=point(7520,360,'Westtor'),fair=point(3180,-660,'Messepark');
 const handoffs=[point(2800,1535,'Ostlager'),point(2010,1810,'Hof Süd')];
 const dep=point(1200,1525,'Depot'),spare=point(2020,2260,'Ersatzkai');
 const ramps=[point(2670,2110,'Rampe A · ↕'),point(2905,2180,'Rampe B · ↕')];
 const car=(s,id)=>s.cars.find(c=>c.id==='ns-'+id);
 const near=(s,v,r=95)=>distance(s.player,v)<r;
 const free=s=>!s.boat&&!s.call&&!s.oldTown&&!s.tour&&!s.travelGoal&&!s.work&&!s.job&&!s.contract&&!s.outing&&!s.scene&&!s.vault&&!s.serviceStop&&!s.passenger&&!s.bag&&!s.stunt&&s.pin?.grand==null&&s.pin?.lap==null&&s.mode==='playing';
 function unlocked(n){
   const done=id=>n.done.includes(ids[id]);
   if(!done(0))return [0];
   if(!done(1)||!done(2))return [1,2].filter(i=>!done(i));
   return [3,4,5].filter(i=>!done(i)).slice(0,1)
 }
 function offers(s){
   if(!free(s)||s.night.active||s.criminals.some(v=>!v.encounter)||!['free','cab','meet','pickup'].includes(s.mission.phase))return [];
   return unlocked(s.night)
 }
 // MC_NIGHTSHIFT_SAVE · A retry image contains no other retry image.
 function valid(s){
   const n=s.night;if(n==null)return true;
   if(s.streetClock&&(s.streetClock.seed!=null&&!Number.isFinite(s.streetClock.seed)||!Number.isFinite(s.streetClock.next)||!Number.isInteger(s.streetClock.turn)||!s.streetClock.until||
      !Object.values(s.streetClock.until).every(Number.isFinite)))return false;
   for(const id of [s.driveGear,s.footGear])if(id!=null&&(!Number.isInteger(id)||!MC.gear[id]))return false;
   if(n.version!==1||!Array.isArray(n.done)||new Set(n.done).size!==n.done.length||
      !Array.isArray(n.reactions)||!n.reactions.every(i=>[0,1,2].includes(i))||
      !Number.isFinite(n.day)||![-1,0,1,2].includes(n.choice))return false;
   const check={done:[]};
   for(const id of n.done){if(!unlocked(check).includes(ids.indexOf(id)))return false;check.done.push(id)}
   if(n.done.includes('signoff')!==(n.choice!==-1)||!!n.yard!==n.done.includes('evidence'))return false;
   const a=n.active;
   if(n.payments&&Object.entries(n.payments).some(([id,total])=>!n.done.includes(id)||!Number.isSafeInteger(total)||total<0))return false;
   if(!a)return !s.cars.some(v=>v.directed==='night');
   if(!['free','pickup','meet','cab'].includes(s.mission.phase)||s.bag||s.travelGoal)return false;
   if(a.loan&&(![-1,0].includes(a.loan.old)||!Number.isInteger(a.loan.left)||a.loan.left<0||a.loan.left>24||
     !MC.gear[a.loan.previous]||!MC.gear[a.loan.foot]||!MC.gear[a.loan.drive]))return false;
   const i=ids.indexOf(a.id);
   if(!unlocked(n).includes(i)||!phases[i].includes(a.phase)||!Number.isFinite(a.at)||!Number.isFinite(a.started)||
     s.oldTown||s.job||s.tour||s.work||s.outing||s.contract||s.passenger||!Array.isArray(s.cars))return false;
   if(i===0&&(![0,1,2].includes(a.right)||![0,1].includes(a.stop)||![0,1,2].every(j=>car(s,'van'+j))))return false;
   if(a.phase==='drop'&&(!Number.isFinite(a.crate?.x)||!Number.isFinite(a.crate?.y)))return false;
   if(a.phase==='ferry'&&!Number.isFinite(a.deadline))return false;
   if(i===1&&(!car(s,'cargo')||!Array.isArray(a.lost)||a.lost.length>3||a.lost.some(v=>!Number.isFinite(v?.x)||!Number.isFinite(v.y))))return false;
   if(i===2&&(!car(s,'proof')||!car(s,'tow')||!car(s,'block')||a.phase==='tow'&&!s.cars.some(c=>c.id===a.tow&&c.type===22)))return false;
   if(i===3&&(!Array.isArray(a.people)||a.people.length>2||new Set(a.people).size!==a.people.length||
     !a.people.every(i=>i===0||i===1)||a.waiting&&a.delivered||a.delivered&&!a.people.length))return false;
   if(i===3&&a.phase!=='meet'&&(!a.people.length||!car(s,'tail')))return false;
   if(i===4&&a.phase!=='role'&&(!s.cars.some(v=>v.ally&&v.id===a.partner)||!car(s,'club')||!car(s,'tail')||!['decoy','record'].includes(a.role)))return false;
   if(i===5&&a.phase!=='choice'){
     if(![0,1,2].includes(a.crew)||a.crew===0&&!car(s,'club')||a.crew===2&&!car(s,'radio'))return false;
     if(a.phase==='signal'&&(a.crew!==2||![0,1].includes(a.index)||!car(s,'relay0')||!car(s,'relay1')))return false;
     if(a.phase==='ramp'&&a.crew!==1)return false;
     if(['signal','ramp'].includes(a.phase)&&!Number.isFinite(a.progress))return false;
     if(['courier','intercept'].includes(a.phase)&&(a.crew!==0||!car(s,'courier')||!car(s,'tail')))return false
   }
   return true
 }
 function gates(s){
   const map=s.oldTown?s.offmap:s;
   for(const b of map.buildings){
     if(b.name==='STADTDEPOT'&&s.night.yard){b.nightPass=1390;delete b.secret}
     if(b.name==='HAUPTBAHNHOF'&&s.night.choice===0)b.nightPass=631
   }
 }
 function init(g){
   const s=g.s;s.night??={version:1,done:[],choice:-1,day:-1,reactions:[],active:null};
   g.nightCheckpoint=null;gates(s);MC.Encounters.init(s)
 }
 function checkpoint(g){
   g.nightCheckpoint=g.snapshot(true);g.save();g.emit('checkpoint')
 }
 function retry(g){
   if(!g.nightCheckpoint||!g.restore(g.nightCheckpoint))return false;
   g.save();return true
 }
 function phase(s,key){Object.assign(s.night.active,{phase:key,at:s.time})}
 function spawn(g,id,type,at,angle,color,info={}){
   const s=g.s,prior=car(s,id);if(prior)return prior;
   const m=models[type],v={id:'ns-'+id,type,kind:'civil',color,angle,radius:m.bike?13:m.len>=90?31:25,
     active:true,owned:true,directed:'night',traffic:false,occupied:false,speed:0,health:100,stun:0,
     damageCooldown:0,route:[],routeIndex:0,path:[],pathTimer:0,brakeAt:0,...info};
   for(let i=0;i<64;i++){
     const a=i*pi/4,d=Math.ceil(i/8)*34;
     v.x=at.x+Math.cos(a)*d;v.y=at.y+Math.sin(a)*d;
     if(!g.isClear(v.x,v.y,v.radius)||!MC.Layout.clear(s,v,false)||s.cars.some(c=>c.active&&distance(v,c)<145&&MC.Layout.overlaps(v,c,5)))continue;
     if(distance(v,s.player)<v.radius+15)continue;
     s.cars.push(v);return v
   }
   return null
 }
 function move(g,v,to,dt,max=175,stop=30){
   if(!v?.active||v.stun>0||v.surrender)return false;
   const d=distance(v,to);
   if(d<stop){v.speed=0;v.path=[];return true}
   v.pathTimer-=dt;
   if(v.pathTimer<=0){
     v.path=g.segmentClear(v,to,v.radius)?[]:g.roadPath(v,to);
     v.pathTimer=.8
   }
   while(v.path.length&&distance(v,v.path[0])<46)v.path.shift();
   const goal=v.path[0]||to;
   const old=pos(v),a=v.angle;
   g.driveToward(v,goal,dt,Math.min(max,Math.max(56,d*2)));
   if(g.s.cars.some(o=>o.active&&o!==v&&distance(o,v)<90&&MC.Layout.overlaps(v,o,-5)&&!MC.Layout.overlaps({...old,angle:a,type:v.type},o,-5))){
     Object.assign(v,{x:old.x,y:old.y});v.speed=0;v.blocked=(v.blocked||0)+dt;
     if(v.blocked>.45){
       const side=v.id.length%2?1:-1;
       g.moveBody(v,-Math.sin(a)*side*dt*65,Math.cos(a)*side*dt*65,v.radius);v.pathTimer=0
     }
   }else if(v.speed>35)v.blocked=0;
   return false
 }
 function fitCount(v){return models[v.type].seats??([0,4,5,6].includes(v.type)?2:4)}
 function fits(s,v){
   const a=s.night.active;
   return a?.id!=='nighttrain'||fitCount(v)>(a.people.length-(a.waiting||a.delivered?1:0))
 }
 function remove(g,completed=false){
   const s=g.s,a=s.night.active;
   if(!a)return;
   if(!completed&&g.currentCar()?.directed==='night')g.exitCar(true);
   if(a.loan){
     if(s.ammo[1]<=a.loan.left){
       s.ammo[1]=a.loan.old;
       for(const k of ['selected','driveGear','footGear'])if(s[k]===1)s[k]=k==='footGear'?a.loan.foot:k==='driveGear'?a.loan.drive:MC.Kit.compatible(s,a.loan.previous)?a.loan.previous:0;
       for(const k of ['recent','favorites'])if(s[k][1]==='W01'&&s.ammo[1]<0)s[k][1]=null
     }else s.ammo[1]-=a.loan.left
   }
   for(const v of s.cars)if(v.directed==='night'&&v.id===s.player.inCar){
     delete v.directed;delete v.locked;delete v.ally;delete v.pullSide;delete v.load;
     // Keep the registration and all owner references intact when a car stays in town.
     if(v.id==='ns-club'&&a.id==='listeners'){
       v.id='ns-club-tour';s.player.inCar=v.id
     }
   }
   s.cars=s.cars.filter(c=>c.directed!=='night');
   s.criminals=s.criminals.filter(v=>!v.night);s.shots=[];s.aim=null;s.night.active=null;
   s.responses=s.responses.filter(r=>r.subject?.directed!=='night');g.nightCheckpoint=null
 }
 function abort(g){
   remove(g);g.msg('Nachtschicht unterbrochen · Kontakt bleibt erreichbar');g.save()
 }
 function finish(g,bonus=0){
   const s=g.s,n=s.night,a=n.active;if(!a||n.done.includes(a.id))return;
   const i=ids.indexOf(a.id),pay=[850,820,940,1080,1280,2100][i]+bonus;
   n.done.push(a.id);(n.payments??={})[a.id]=pay;s.cash+=pay;s.stats.jobs++;g.emit('payout');
   if(i===2)n.yard=true;
   if(i===5){
     n.choice=a.crew;
     radio(g,['Nachtzug bleibt. Der Käufer verpasst den Anschluss. Die Füchse öffnen den Bahnhofshof.',
       'Fähre gerettet. Am Pier wartet ein Transporter des Kai-Kollektivs.',
       'Werkhof bleibt offen. Rostwerk übernimmt jeden Spieltag eine kleine Reparatur.'][a.crew])
   }else g.say(['diana','lara','lara','diana','ted'][i],[
     'Ein Lieferschein vom Hafen in der Hülle. Kai oder Rostwerk? Beide wollen mit dir reden.',
     'Auf dem Frachtbrief steht ein zweites Kennzeichen. Mein alter Wagen!',
     'Das Depot bleibt vorerst offen. Die Abkürzung durch den Hof gehört dir.',
     'Auf der Rückseite bietet einer für Nachtzug, Fähre und Werkhof. Alles dicht, alles seins.',
     'Mrrp. Ja, ich sitze auf dem einzigen Plattenspieler. Wo soll ich denn sonst sitzen?'][i]);
   gates(s);remove(g,true);g.msg(names[i]+' · +'+pay+' CHF');g.save()
 }
 function start(g,i){
   const s=g.s,n=s.night;if(!offers(s).includes(i)||!near(s,stops[i],145))return false;
   MC.Encounters.clear(g);s.pin=null;
   const a=n.active={id:ids[i],phase:phases[i][0],started:s.time,at:s.time};
   if(i===0){
     a.right=Math.floor(s.time)%3;a.stop=Math.floor(s.time/3)%2;
     for(let j=0;j<3;j++){
       const v=spawn(g,'van'+j,5,point(2250+j*163,798),j===0?pi:0,'#edba32',{locked:true,occupied:true});
       if(!v){remove(g);g.msg('Bahnhof belegt · gleich nochmals anrufen');return false}
     }
     g.say('diana','Drei gelbe Lieferwagen. Einer hat meine Platte. Und nein, ich weiss nicht, welcher.')
   }else if(!prepare(g,i)){remove(g);g.msg('Zufahrt belegt · nochmals versuchen');return false}
   g.emit('mission');checkpoint(g);return true
 }
 function loan(g){
   const s=g.s,a=s.night.active;
   if(!a||a.loan||s.ammo[1]>0)return;
   a.loan={old:s.ammo[1],left:24,previous:s.selected,foot:s.footGear||0,drive:s.driveGear||0};s.ammo[1]=24;g.select(1);
   if(s.player.inCar&&!s.footGear)s.footGear=1;
   if(!s.player.inCar)s.driveGear=1;
   g.msg('Helvetia 9 · Leihgabe für diesen Auftrag');checkpoint(g)
 }
 function gang(g,where){
   const s=g.s,a=s.night.active;
   if(a.ambush)return;a.ambush=true;
   for(const j of [0,1]){
     const p=g.safePlace({x:where.x+(j?96:-107),y:where.y+(j?60:-75)},14);
     s.criminals.push({...p,angle:0,step:0,night:true,id:10+j,enemy:true,color:'#ad435a',hp:3,cool:1.55+j*.7})
   }
   g.emit('alarm')
 }
 function identify(g){
   const s=g.s,a=s.night.active;
   phase(s,'trail');g.say('diana','Der Bass! Er hält am '+handoffs[a.stop].label+'. Über die Querstrasse bist du früher dort.');
   checkpoint(g)
 }
 function frequency(g,dt){
   const s=g.s,a=s.night.active,v=car(s,'van'+a.right),dest=handoffs[a.stop];
   if(a.phase==='club')return;
   if(a.depart==null){
     if(!near(s,loc('station'),475))return;
     a.depart=s.time
   }
   const age=s.time-a.depart;
   for(let j=0;j<3;j++){
     const w=car(s,'van'+j),right=j===a.right;
     w.doors=j!==2&&age<3.8?clamp(Math.min(age,3.8-age)*2,0,1):0;
     if(a.phase==='station'&&!right&&!a.wrong&&near(s,w,69)){a.wrong=true;a.delay=s.time+1.6;w.stun=1.6;g.say('martin','Nur leere Raclette-Pfännli. Das Rücklicht vom anderen stolpert im Takt.')}
     if(age<(j===2?0:4)||!w.active)continue;
     const goal=right?dest:[loc('taxi'),loc('impound'),point(2800,390)][j];
     if(move(g,w,goal,dt,right?132:162,40)&&right)a.arrived=true
   }
   if(near(s,v,540)){
     const beat=Math.floor(age*2.6);
     if(beat!==a.beat){a.beat=beat;if(beat%4!==2){v.bass=s.time+.21;g.emit('bass',pos(v))}}
   }
   if(!v.active&&!a.arrived){a.arrived=true;a.crate=g.safePlace(v,12)}
   if(a.phase==='station'&&!(a.delay>s.time)&&(near(s,v,164)||age>9||a.arrived))identify(g);
   if(a.phase==='trail'){
     if(!near(s,v,540)&&!a.lostTrack){a.lostTrack=true;g.say('diana','Letzter Halt gemeldet am '+dest.label+'. Ich bleibe dran.')}
     if(near(s,dest,155)||a.arrived){
       if(!a.arrived)a.early=true;
       spawn(g,'cover',5,point(dest.x-86,dest.y+87),pi/2,'#8b9995',{locked:true});
       a.crate??=g.safePlace({x:dest.x+38,y:dest.y-8},12);
       phase(s,'drop');gang(g,a.crate);
       g.say('diana',a.arrived?'Übergabe! Die zwei wollen unsere Kiste.':'Vor ihm da! Nimm die Kiste, bevor die beiden sie verladen.')
     }
   }
   if(a.phase==='drop'&&a.arrived&&!a.early){
     v.doors=clamp((s.time-a.at)*2,0,1);
     a.handing=clamp((s.time-a.at)/1.6,0,1)
   }
   if(a.phase==='drop'&&s.time-a.at>1){
     const rival=s.criminals.find(v=>v.night);
     if(rival&&s.time-a.at>5&&!near(s,a.crate,140)){
       const d=distance(rival,a.crate);
       if(d>20)g.moveBody(rival,(a.crate.x-rival.x)*dt*90/d,(a.crate.y-rival.y)*dt*90/d,12);
       else if(s.time-a.at>30)g.fail('Kiste verladen · die Rivalen waren schneller')
     }
   }
 }
 // MC_CITY_RADIO · subtitles use simulation time even with the audio context muted.
 function radio(g,text){g.s.radioLine={text,left:7};g.emit('dispatch')}
 // MC_NIGHTSHIFT_BRANCHES · The two middle calls commute. Only the transmitter commits a crew.
 function prepare(g,i){
   const s=g.s,a=s.night.active;
   if(i===1){
     a.lost=[];
     g.say('lara','Drei Kisten. Zwei müssen mit. Direkt um die Ecke oder mit Anlauf über die Promenade?');
     return spawn(g,'cargo',5,point(2230,1990),0,'#57b1b6',{load:3,shift:0})
   }
   if(i===2){
     g.say('lara','Fahr die alte Rigi selbst oder häng sie an den Abschlepper. Der Lack zählt als Beweismittel.');
     return spawn(g,'proof',19,point(1750,1522),pi,'#87875e',{health:44})&&
       spawn(g,'tow',22,point(1880,1640),pi,'#ebad46')&&
       spawn(g,'block',1,point(1200,1840),-pi/2,'#a33854',{occupied:true,locked:true})
   }
   if(i===3){
     a.people=[];g.say('diana','Luz im Westen, Reto im Osten. Einer von beiden hat die Nadel. Keiner gibt es zu.')
   }
   if(i===4)g.say('diana','Du fährst die Platte oder den lila Clubwagen. Einer macht Lärm, einer liefert.');
   if(i===5)g.say('martin','Ted ist vom Plattenspieler runter. Drei Sender, eine Steckdose.');
   return true
 }
 function choose(g,key){
   const s=g.s,a=s.night.active;if(!a)return false;
   const club=()=>spawn(g,'club',4,point(1765,1980),0,'#bb65c8');
   if(a.phase==='role'&&['decoy','record'].includes(key)){
     const v=club(),tail=spawn(g,'tail',11,point(1370,1880),0,'#95334d',{locked:true,rival:true,occupied:true});
     if(!v||!tail)return false;
     const partner=key==='decoy'?spawn(g,'partner',2,point(1420,1930),0,'#4bb69b'):v;
     if(!partner)return false;
     Object.assign(partner,{locked:true,ally:true,occupied:true});
     a.role=key;a.partner=partner.id;phase(s,'park');
     g.say('diana',key==='decoy'?'Der Kombi hat die Platte. Zieh sie im Clubwagen weg.':'Du hast die Platte. Ich nehme den lila Krawallmacher.')
   }else if(a.phase==='choice'&&[0,1,2].includes(key)){
     const v=key===2?spawn(g,'radio',5,point(1765,1980),0,factions[2][2]):key===0?club():true;
     if(!v)return false;
     a.crew=key;phase(s,'site');
     g.say('diana',['Bring die Platte im Clubwagen zum Westausgang. Der Kurier wartet.','Die Lautsprecher stehen am Hafen. Auf die grüne Rampe achten.','Mit dem Sendewagen in den Hof. Zwei Relais, ein Versuch.'][key])
   }else return false;
   if(a.phase==='park')checkpoint(g);else g.save();
   return true
 }
 function option(g){
   const s=g.s,a=s.night.active;
   if(a.phase==='role')return 'Rolle wählen';
   if(a.phase==='choice')return 'Sender wählen';
   if(a.phase==='take'&&g.currentCar()?.type===22&&g.currentCar().speed<60&&near(s,car(s,'proof'),185)&&g.segmentClear(s.player,car(s,'proof'),8))return 'Rigi anhängen';
   if(a.phase==='salvage'&&near(s,car(s,'proof'),86))return 'Beweis bergen';
   if(a.phase==='collect'&&g.currentCar()&&!a.waiting&&!a.delivered){
     if(near(s,relayStop,95))return 'Treffpunkt verabreden';
     if(fitCount(g.currentCar())===2)return a.separate?'Zum Nordhalt wechseln':'Zwei Fahrten zum Güterbahnhof'
   }

   return ''
 }
 function action(g){
   const s=g.s,a=s.night.active;if(!option(g))return false;
   if(a.phase==='take'){
     const v=car(s,'proof');a.tow=s.player.inCar;v.locked=true;phase(s,'tow');checkpoint(g)
   }else if(a.phase==='salvage'){phase(s,'proof');g.say('lara','Das Nummernschild reicht. Die Rigi war ohnehin mehr Rost als Werk.')}
   else if(a.phase==='collect'){
     if(near(s,relayStop,95)){a.waiting=true;a.separate=false;g.msg('Erster Gast wartet auf den Anschlussbus.')}
     else a.separate=!a.separate
   }

   else return false;
   return true
 }
 function impact(g,c,amount,side){
   const s=g.s,a=s.night.active;if(!a)return;
   if(c.id==='ns-proof'&&amount>=7)c.pullSide=side==='left'?1:-1;
   if(c.id!=='ns-cargo'||!['left','right'].includes(side)||amount<4||!c.load)return;
   const sign=side==='left'?1:-1;
   c.shift=sign*(Math.abs(c.shift)+Math.min(9,amount*.85));g.emit('rattle');
   if(Math.abs(c.shift)>=11){
     c.load--;c.shift=0;
     const p=g.safePlace({x:c.x-Math.cos(c.angle)*75,y:c.y-Math.sin(c.angle)*75},15);
     a.lost.push({...p,at:s.time,label:'Verlorene Kiste'});g.msg('□ Ladung verloren · an der Kiste langsam fahren')
   }
 }
 const relayStop=point(2790,360,'Haltestelle Nord'),city=point(400,1120,'Studio West');
 function closest(p,list){return list.reduce((best,v)=>!best||distance(p,v)<distance(p,best)?v:best,null)}
 function site(a){return [exits[0],loc('dock'),loc('yard')][a.crew]}
 function signal(s){return car(s,'relay'+s.night.active.index)}
 function ramp(s){return ramps[Math.floor((s.time-s.night.active.at)/12)%2]}
 function required(s,a){
   if(a.crew===2)return car(s,'radio');
   if(a.crew===0&&a.phase!=='intercept')return car(s,'club')
 }
 function next(g){
   const s=g.s,a=s.night.active,c=g.currentCar();
   const vehicle=(id,name)=>pos(car(s,id),name);
   if(a.phase==='load'||a.phase==='ferry'){
     if(c!==car(s,'cargo'))return vehicle('cargo','Transporter');
     return a.lost.length>=2?closest(c,a.lost):s.time>=a.deadline?spare:loc('pier')
   }
   if(a.id==='evidence'){
     const v=car(s,'proof');
     if(a.phase==='take'||a.phase==='salvage'||a.phase==='drive'&&v!==c)return pos(v,a.phase==='salvage'?'Wrack':'Rigi 61');
     if(a.phase==='tow'&&c?.id!==a.tow)return pos(s.cars.find(v=>v.id===a.tow),'Abschlepper');
     return dep
   }
   if(a.id==='nighttrain'){
     if(a.phase==='meet')return closest(s.player,exits);
     if(a.phase==='collect'&&c&&fitCount(c)<3&&!a.waiting&&!a.delivered)return a.separate?freight:relayStop;
     if(a.phase==='collect')return exits[1-a.people[0]];
     if(a.phase==='transfer')return relayStop;
     return a.phase==='exit'?other:freight
   }
   if(a.phase==='role'||a.phase==='choice')return loc('club');
   if(a.id==='listeners'){
     if(a.role==='decoy'&&!a.rolling&&c!==car(s,'club'))return vehicle('club','Clubwagen');
     return a.phase==='park'?fair:city
   }
   const need=required(s,a);if(need&&c!==need)return pos(need,models[need.type].name);
   if(a.phase==='site')return site(a);
   if(a.phase==='signal')return pos(signal(s),'Relais '+(a.index+1));
   if(a.phase==='ramp')return ramp(s);
   if(a.phase==='intercept')return point(2460,798,'Bahnhofsvorplatz');
   return vehicle('courier','Velokurier')
 }
 function objective(g){
   const s=g.s,a=s.night.active,v=car(s,'tail');
   const gap=v?.active&&!v.surrender?' · Verfolger '+Math.round(distance(s.player,v)/5)+' m':'';
   switch(a.phase){
     case 'load':return 'In den türkisfarbenen Transporter steigen';
     case 'ferry':return (3-a.lost.length)+'/3 Kisten · '+(s.time<a.deadline?'Fähre in '+Math.ceil(a.deadline-s.time)+' s':'Ersatzkai · 180 CHF Gebühr');
     case 'take':return 'Rigi fahren oder gelben Abschlepper nehmen';
     case 'tow':return 'Mit Gespann zum Depot · weit ausholen';
     case 'drive':return 'Zum Depot · Rigi schonen';
     case 'salvage':return 'Am Wrack mit F das Schild bergen';
     case 'proof':return 'Nummernschild zum Depot bringen';
     case 'meet':return 'West oder Ost · mit Auto anhalten';
     case 'collect':return (a.waiting||a.delivered?'Zweiten Gast abholen':g.currentCar()&&fitCount(g.currentCar())<3?
       a.separate?'Ersten Gast zum Güterbahnhof bringen':'Zum Nordhalt oder F für zwei Fahrten':'Zum anderen Ausgang')+gap;
     case 'transfer':return 'Am Nordhalt Bus nehmen lassen';
     case 'freight':return 'Unbemerkt zum Güterbahnhof'+gap;
     case 'exit':return 'Entdeckt · sofort zum Westtor';
     case 'role':return 'F · Ablenkung oder Platte wählen';
     case 'park':return 'Zum Fan-Ausgang · Bus als Deckung'+gap;
     case 'city':return 'Zum Studio · Verfolger abschütteln'+gap;
     case 'choice':return 'F · Übertragung wählen';
     case 'site':return 'Zur Crew · Sichtkontakt abschütteln';
     case 'signal':return 'Relais '+(a.index+1)+'/2 · '+Math.floor(a.progress/4*100)+' % · im Radius bleiben';
     case 'ramp':return 'Grün · ↕ ausrichten und halten · '+Math.ceil(12-(s.time-a.at)%12)+' s';
     case 'courier':return 'Clubwagen zwischen Kurier und Verfolger'+gap;
     case 'intercept':return 'Letzte Chance · zum Vorplatz! '+Math.ceil(16-s.time+a.at)+' s'
   }
 }
 // MC_RIVAL_VEHICLES · Sight reports are immutable positions, never a hidden player reference.
 function chase(g,v,target,dt,armed,max=252){
   const s=g.s;if(!v?.active||v.surrender)return;
   const d=distance(v,target),line=d<560&&MC.Combat.visible(g,target,v);
   if(v.health<=25){
     v.surrender=true;v.speed=0;v.wind=null;v.occupied=false;
     MC.Streets.dispatch(g,'fire',v);g.msg('Verfolger gibt auf');return
   }
   if(line){v.last=pos(target);v.seen=s.time}
   else v.wind=null;
   if(v.last&&s.time-(v.seen??s.time)<6){
     if(d<98&&line||Math.sin(s.time*1.9)>.985)v.speed=Math.max(0,v.speed-470*dt);
     else move(g,v,v.last,dt,max,70)
   }else v.speed=Math.max(0,v.speed-240*dt);
   if(!armed||!line||d>405){v.wind=null;return}
   if(!v.wind&&!(v.nextShot>s.time)){v.wind=s.time+.64;g.emit('cock',pos(v))}
   if(v.wind&&s.time>=v.wind){
     MC.Combat.launch(g,v,target,'rival',v.id,v.id);v.wind=null;v.nextShot=s.time+1.65
   }
 }
 function tow(g,v,c,dt){
   const d=distance(c,v);if(d<90){v.speed=0;return}
   const a=Math.atan2(c.y-v.y,c.x-v.x);
   v.angle+=clamp(Math.atan2(Math.sin(a-v.angle),Math.cos(a-v.angle)),-dt*3,dt*3);
   const stride=Math.min(d-90,dt*305);
   const x=Math.cos(a)*stride,y=Math.sin(a)*stride;
   if(g.moveBody(v,x,y,v.radius)||d>133)c.speed*=.6;
   v.speed=stride/dt
 }
 function drive(g,dt){
   const s=g.s,a=s.night.active,c=g.currentCar(),v=car(s,'tail'),age=s.time-a.at;
   if(a.id==='quay'){
     const cargo=car(s,'cargo');
     if(!cargo.active){g.fail('Transporter ausgefallen');return}
     cargo.shift*=Math.exp(-dt*.055);
     if(c===cargo&&c.speed<64)a.lost=a.lost.filter(p=>{
       if(s.time-p.at<1||!near(s,p,64))return true;
       cargo.load++;g.emit('item');return false
     });
     if(a.phase==='ferry'&&MC.Transit.event(s,'Hafen')?.id===1){
       for(let j=0;j<3;j++){
         if(s.time-a.at<j*2.5)break;
         const id='queue'+j;
         const v=car(s,id)||spawn(g,id,[1,2,23][j],point(2760,2290),-pi/2,'#668e99',{occupied:true,locked:true});
         if(v)move(g,v,point(2760,1450-j*125),dt,105,45)
       }
     }
     if(a.phase==='ferry'&&s.time>=a.deadline&&!a.late){a.late=true;g.say('lara','Fähre weg. Am Ersatzkai nehmen sie uns noch. Für 180 Franken nehmen die alles.')}
   }
   if(a.id==='evidence'){
     const proof=car(s,'proof'),block=car(s,'block');
     if(!proof.active&&!['proof','salvage'].includes(a.phase)){phase(s,'salvage');g.msg('Beweis am Wrack bergen')}
     if(a.phase==='tow'&&c?.id===a.tow)tow(g,proof,c,dt);
     if(a.phase==='tow'&&!s.cars.find(q=>q.id===a.tow)?.active)g.fail('Abschlepper ausgefallen');
     if(['drive','tow'].includes(a.phase)){
       move(g,block,age<4?point(1200,1530):point(1200,1100),dt,age<4?131:212,25);
       if(age>1&&age<4&&distance(block,proof)<155)block.speed*=.82
     }
   }
   if(a.id==='nighttrain'&&v)chase(g,v,g.focus(),dt,false,260);
   if(a.id==='listeners'&&a.phase!=='role'){
     if(!a.rolling){
       if(a.role==='decoy'&&!car(s,'club').active){g.fail('Clubwagen vor dem Test ausgefallen');return}
       if(!c||a.role==='decoy'&&c!==car(s,'club'))return;
       a.rolling=true;v.last=pos(c);v.seen=s.time;g.msg('Testpressung läuft · Spiegel im Auge behalten')
     }
     if(c&&c.speed>245&&c.contacts?.length&&!(a.violation>s.time)&&s.walkCops.some(o=>!(o.out>s.time)&&distance(o,c)<350&&g.segmentClear(o,c,5))){
       g.crime(1);a.violation=s.time+5
     }
     const buddy=s.cars.find(v=>v.id===a.partner);
     if(buddy?.active)move(g,buddy,a.phase==='park'?fair:city,dt,236,83);
     const bus=car(s,'bus');
     if(bus)move(g,bus,point(2440,-660),dt,94);
     if(near(s,fair,650)&&!a.open){
       a.open=true;a.openAt=s.time;spawn(g,'bus',7,point(3490,-660),pi,'#cba640',{locked:true,occupied:true});
       radio(g,'Messepark · Fan-Ausgang offen. Der Bus zieht links raus.')
     }
     if(!v.surrender&&bus&&c&&c.speed<125&&distance(c,bus)<164&&Math.cos(bus.angle)*(bus.x-c.x)>0){v.seen=s.time-7;v.surrender=true;v.speed=0;v.wind=null;g.msg('Im Schatten des Busses entkommen')}
     chase(g,v,g.focus(),dt,true,286)
   }
   if(a.id==='signoff'&&a.phase!=='choice'){
     const need=required(s,a);
     if(need&&!need.active){g.fail('Sendefahrzeug ausgefallen');return}
     if(a.phase==='signal'){
       const relay=signal(s);
       if(!relay.active){g.fail('Relais ausgefallen');return}
       const turn=[point(2000,1880),point(2800,1880),point(2800,1120),point(2000,1120)];
       if(move(g,relay,turn[relay.turn],dt,128))relay.turn=(relay.turn+1)%4;
       if(c!==need)return;
       if(distance(relay,c)<245){a.progress+=dt;a.break=0}
       else if((a.break+=dt)>1.8)a.progress=Math.max(0,a.progress-dt*.8);
       if(a.progress>=4&&!seen(g)){
         if(a.index===1)finish(g);
         else{a.index++;a.progress=a.break=0;g.say('lara','Erstes Relais sendet. Der zweite Wagen wartet Richtung Pier.')}
       }
     }else if(a.phase==='ramp'){
       const p=ramp(s);
       if(c&&near(s,p,58)&&c.speed<25&&Math.abs(Math.cos(c.angle))<.37&&!seen(g))a.progress+=dt;
       else a.progress=0;
       if(a.progress>=2.5)finish(g)
     }else if(a.phase==='courier'){
       const courier=car(s,'courier');if(!courier.active){g.fail('Kurier ausgefallen');return}
       const lure=c===need&&distance(v,c)<270&&MC.Combat.visible(g,c,v);
       if(lure)v.lure=s.time+2.7;
       const away=v.lure>s.time;
       chase(g,v,away?g.focus():courier,dt,false,142);
       if(c!==need)return;
       if(v.active&&!v.surrender&&!away&&distance(v,courier)<87){
         phase(s,'intercept');g.say('diana','Er hat den Kurier! Fang die Platte auf dem Vorplatz ab.');return
       }
       if(move(g,courier,point(2770,798),dt,87,38)&&!seen(g))finish(g)
     }else if(a.phase==='intercept'&&age>16)g.fail('Letzte Abfangchance verpasst')
   }
 }
 function seen(g){
   const s=g.s;
   return s.wanted&&(s.chopper?.lit||[...s.walkCops,...s.police].some(v=>v.active!==false&&MC.Pursuit.sees(g,v.officer||v)))
 }
 function advance(g){
   const s=g.s,a=s.night.active,c=g.currentCar(),t=next(g),v=car(s,'tail');
   const at=(p,r=96)=>near(s,p,r)&&(!c||c.speed<92);
   if(a.phase==='load'&&c===car(s,'cargo')){
     phase(s,'ferry');a.deadline=s.time+31;checkpoint(g)
   }else if(a.phase==='ferry'&&c===car(s,'cargo')&&a.lost.length<=1&&at(t)){
     finish(g,(a.lost.length?0:180)-(a.late?180:0))
   }else if(a.phase==='take'&&c===car(s,'proof')){phase(s,'drive');checkpoint(g)}
   else if((a.phase==='drive'&&c===car(s,'proof')||a.phase==='tow'&&c?.id===a.tow&&distance(c,car(s,'proof'))<155||a.phase==='proof')&&at(dep,118))finish(g,a.phase==='proof'?0:190);
   else if(a.phase==='meet'&&c&&fitCount(c)>1&&at(t)){
     const tail=spawn(g,'tail',1,point(2010,799),0,'#ae4856',{occupied:true,rival:true,locked:true,last:pos(c),seen:s.time});
     if(!tail)return;
     a.people=[exits.indexOf(t)];phase(s,'collect');g.say('diana','Der rote Zürisee beschattet dich. Der Nordhalt ist unser Plan B.');checkpoint(g)
   }else if(a.phase==='collect'&&c&&!a.waiting&&!a.delivered&&at(freight,135)){
     a.delivered=true;a.separate=false;g.say('diana','Einer ist da. Jetzt zurück zum anderen Ausgang!');checkpoint(g)
   }else if(a.phase==='collect'&&c&&at(exits[1-a.people[0]])&&(fitCount(c)>2||a.waiting||a.delivered)){
     a.people.push(1-a.people[0]);phase(s,a.waiting?'transfer':'freight')
   }else if(a.phase==='transfer'&&c&&at(relayStop)){a.onBus=true;phase(s,'freight');g.msg('Anschluss erreicht · beide fahren zum Güterbahnhof')}
   else if(a.phase==='freight'&&c&&at(freight,135)){
     if(v?.active&&!v.surrender&&s.time-v.seen<4){phase(s,'exit');g.say('diana','Er hat euch gesehen. Sofort zum Westtor!')}
     else finish(g,130)
   }else if(a.phase==='exit'&&c&&at(other,110))finish(g);
   else if(a.phase==='park'&&a.rolling&&near(s,fair,180)){
     phase(s,'city');g.say('diana','Die Menge ist draussen. Hinter dem Bus durch oder über die breite Umfahrung!')
   }else if(a.phase==='city'&&at(city,118)){
     if(!v.active||v.surrender||s.time-v.seen>3.5)finish(g);
     else g.msg('Noch im Blick · um den Block fahren')
   }else if(a.phase==='site'&&at(site(a),132)&&(!required(s,a)||c===required(s,a))&&(a.crew!==1||c)){
     if(seen(g)){g.msg('Zuerst Sichtkontakt abschütteln');return}
     a.progress=0;
     if(a.crew===2){
       for(const j of [0,1])if(!spawn(g,'relay'+j,5,point(1990+j*350,1880),0,'#d7795e',{locked:true,ally:true,occupied:true,turn:1}))return;
       a.index=0;a.break=0;phase(s,'signal')
     }else if(a.crew===1)phase(s,'ramp');
     else{
       if(!spawn(g,'courier',24,point(2260,798),0,'#da964d',{ally:true,locked:true,occupied:true})||
          !spawn(g,'tail',1,point(2000,798),0,'#ae4856',{rival:true,locked:true,occupied:true,seen:s.time,last:pos(c)}))return;
       phase(s,'courier')
     }
     gang(g,site(a));checkpoint(g)
   }else if(a.phase==='intercept'&&at(t)&&!seen(g))finish(g)
 }
 function perks(g){
   const s=g.s,n=s.night,c=g.currentCar(),day=Math.floor(s.time/1440);
   if(n.choice===2&&c&&!c.disabledUntil&&near(s,loc('yard'),147)&&c.speed<25&&c.health<100&&n.day!==day){
     c.health=Math.min(100,c.health+25);n.day=day;g.msg('Rostwerk · kleine Reparatur aufs Haus');g.emit('repair');g.save()
   }
   if(n.choice===1&&!(n.tryAt>s.time)){
     n.tryAt=s.time+10;
     const v=car(s,'gift');
     if((!v||!v.active&&!v.town)&&!near(s,loc('pier'),230)){
       const p=point(2690,2297);
       if(!s.cars.some(c=>c.active&&distance(c,p)<95)){
         if(v){MC.Driving.repair(v);Object.assign(v,p,{angle:pi,active:true})}
         else spawn(g,'gift',5,p,pi,factions[1][2],{directed:'gift'})
       }
     }
   }
   if(n.choice===0&&near(s,loc('station'),435)&&!(n.warn>s.time)&&s.cars.some(q=>q!==c&&q.active&&q.speed<35&&distance(q,exits[1])<95)){
     n.warn=s.time+40;radio(g,'Schienenfüchse · Ostausgang belegt. Der Hof ist offen.')
   }
   for(const [i,hub] of MC.City.meetingPoints.entries()){
     if(n.choice===i||n.reactions.includes(i)||s.talk||!near(s,point(hub.curbX,hub.curbY),130))continue;
     n.reactions.push(i);g.say('martin',['Die Füchse haben mir ein Billett geschickt. Einfach.','Am Kai heisst mein Parkplatz jetzt «Kurzaufenthalt».','Rostwerk hat meine Rechnung eingerahmt.'][i]);g.save()
   }
 }
 function details(ctx,view,g){
   const s=g.s,a=s.night.active;
   if(a.id==='nighttrain'&&a.people.length){
     const c=g.currentCar();
     for(const [index,id] of a.people.entries()){
       const waiting=a.waiting&&index===0;
       if(waiting&&a.onBus||a.delivered&&index===0)continue;
       const p=waiting?point(relayStop.x+59,relayStop.y+34):!c?g.safePlace(point(s.player.x+(id?28:-28),s.player.y+25),11):null;
       if(p)view.person({...p,step:s.player.anim,angle:s.player.angle,color:factions[0][2]});
       else{
         ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.angle);ctx.fillStyle=factions[0][2];
         ctx.beginPath();ctx.arc(index&&!a.waiting&&!a.delivered?-13:9,10,5,0,pi*2);ctx.fill();ctx.restore()
       }
     }
   }
   if(a.id==='nighttrain')for(const [i,p] of exits.entries())if(!a.people.includes(i)&&view.visible(p.x,p.y)){
     view.person({...p,step:0,angle:pi/2,color:factions[0][2]});badge(ctx,point(p.x,p.y-35),p.label)
   }
   if(a.phase==='ferry'){
     for(const [p,line] of [[point(2640,1985),'↘  KAI · KURZ'],[point(1990,2040),'↓  PROMENADE']])if(view.visible(p.x,p.y,160))badge(ctx,p,line,'#7ed7cf')
   }
   if(a.phase==='take')badge(ctx,point(car(s,'tow').x,car(s,'tow').y-47),'F · Abschleppen');
   if(a.phase==='tow'){
     const v=car(s,'proof'),t=s.cars.find(q=>q.id===a.tow);
     ctx.save();ctx.strokeStyle='#ebbf70';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(v.x,v.y);ctx.lineTo(t.x,t.y);ctx.stroke();ctx.restore()
   }
   if(a.phase==='salvage')box(ctx,car(s,'proof'));
   if(a.open&&a.id==='listeners'&&view.visible(fair.x,fair.y,500)){
     const bus=car(s,'bus'),t=clamp((s.time-a.openAt)/6,0,1);
     badge(ctx,point(fair.x,fair.y-84),'FAN-AUSGANG  ↗','#94e2c6');
     if(bus)for(let j=0;j<10;j++){
       const u=clamp(t*1.5-j*.055,0,1);
       if(u<1)view.person({x:fair.x+j*16+(bus.x-fair.x-j*16)*u,y:-736+49*u,step:s.time*7,angle:pi/2,color:j%2?'#be6140':'#dfb552'})
     }
   }
   if(a.crew!=null){
     const p=site(a),f=factions[a.crew];badge(ctx,point(p.x,p.y-61),f[1]+' '+f[0],f[2]);
     for(const j of [-1,1])view.person({x:p.x+48*j,y:p.y+30,angle:-pi/2,step:s.time*3,color:f[2]});
     if(a.crew===1){
       for(const dir of [-1,1]){
         ctx.save();ctx.translate(p.x+dir*70,p.y-24);ctx.fillStyle='#283239';ctx.fillRect(-10,-21,20,38);
         ctx.strokeStyle='#63d3cd';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-2,7,0,pi*2);ctx.stroke();ctx.restore()
       }
     }
     if(a.phase==='signal'){
       const r=signal(s);ctx.save();ctx.strokeStyle='#93f7c8';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.beginPath();ctx.arc(r.x,r.y,245,0,pi*2);ctx.stroke();ctx.restore()
     }
     if(a.phase==='ramp')for(const p of ramps){
       ctx.save();ctx.fillStyle=p===ramp(s)?'#4ee6ac67':'#e8556055';ctx.fillRect(p.x-28,p.y-53,56,106);ctx.restore();
       badge(ctx,p,p===ramp(s)?'↕ '+Math.floor(a.progress/2.5*100)+' %':'×')
     }
   }
 }
 function tick(g,dt){
   const s=g.s,n=s.night,a=n.active;
   if(s.radioLine&&(s.radioLine.left-=dt)<0)s.radioLine=null;
   if(!a){
     if(!n.rang&&near(s,stops[0],236)&&offers(s).includes(0)){
       n.rang=true;n.pulse=s.time+8;g.emit('ring');g.msg('☎ Diana · F am Telefon oder weiterfahren')
     }
     if(!s.oldTown&&n.choice>=0&&!s.job&&!s.work&&!s.contract&&!s.outing)perks(g);
     return
   }
   if(a.id==='frequency')frequency(g,dt);else drive(g,dt)
 }
 function step(g){
   const s=g.s,a=s.night.active,c=g.currentCar();if(!a||s.mode!=='playing')return;
   if(a.id==='frequency'){
     if(a.phase==='drop'&&(a.handing??1)>=1&&near(s,a.crate,61)){
       phase(s,'club');g.say('martin','Kiste drin. Ich hoffe, das war die A-Seite.')
     }else if(a.phase==='club'&&near(s,loc('club'),104)&&(!c||c.speed<98))finish(g)
   }else advance(g)
 }
 function target(g){
   const s=g.s,a=s.night.active;
   if(a.id!=='frequency')return next(g);
   if(a.phase==='station')return loc('station');
   if(a.phase==='club')return loc('club');
   if(a.phase==='drop')return pos(a.crate,'Plattenkiste');
   return handoffs[a.stop]
 }
 function label(g){
   const s=g.s,a=s.night.active;
   if(!a){
     const i=offers(s).find(i=>near(s,stops[i],145));
     return i!=null?(i===0?'☎ Diana · Abnehmen':names[i]):''
   }
   if(['frequency','listeners','signoff'].includes(a.id)&&!a.loan&&s.ammo[1]<=0&&!['club','role','choice'].includes(a.phase))return 'Helvetia 9 ausleihen';
   return option(g)
 }
 function act(g){
   const s=g.s,a=s.night.active;
   if(!a)return start(g,offers(s).find(i=>near(s,stops[i],145)));
   if(label(g)==='Helvetia 9 ausleihen'){loan(g);return true}
   return action(g)
 }
 function task(g){
   const a=g.s.night.active;
   return ({station:'Am Bahnhof auf Bass und Rücklicht achten',trail:'Folgen oder am Umschlagort abfangen',drop:'Kiste schnappen oder Rivalen aufhalten',club:'Mit der Platte zu Diana'})[a.phase]||objective(g)
 }
 function badge(ctx,v,text,color='#ffdd83'){
   ctx.save();ctx.font='bold 13px sans-serif';ctx.textAlign='center';
   const width=ctx.measureText(text).width+16;
   ctx.fillStyle='#111c23e8';ctx.fillRect(v.x-width/2,v.y-11,width,22);ctx.fillStyle=color;ctx.fillText(text,v.x,v.y+5);ctx.restore()
 }
 function box(ctx,p){
   ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#ce8b4b';ctx.fillRect(-14,-12,28,24);
   ctx.strokeStyle='#623a21';ctx.lineWidth=3;ctx.strokeRect(-14,-12,28,24);
   ctx.fillStyle='#fae6b1';ctx.fillRect(-4,-11,8,22);ctx.restore()
 }
 function draw(ctx,view,g){
   const s=g.s,a=s.night.active;
   if(s.oldTown)return;
   for(const v of s.cars){
     if(!v.active||!v.directed&&!v.glass||!view.visible(v.x,v.y,100))continue;
     const m=models[v.type],l=m.len/2,w=m.w/2;
     ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.angle);
     if(v.glass){
       ctx.strokeStyle='#dcf6ffd6';ctx.lineWidth=1.5;
       const y=v.glass==='left'?-w+4:w-4;
       ctx.beginPath();ctx.moveTo(-7,y);ctx.lineTo(0,y*.62);ctx.lineTo(4,y);ctx.lineTo(10,y*.6);ctx.stroke()
     }
     if(v.doors)for(const j of [-1,1]){
       ctx.save();ctx.translate(-l,w*j);ctx.rotate(j*v.doors*1.8);ctx.fillStyle='#f4c44f';ctx.fillRect(-2,Math.min(0,-j*w),5,w);ctx.restore()
     }
     if(v.bass>s.time){ctx.fillStyle='#ff4736';ctx.fillRect(-l-5,-w,9,14);ctx.fillStyle='#fffede';ctx.fillRect(-l-3,-w+3,5,6)}
     if(v.load)for(let j=0;j<v.load;j++){
       ctx.fillStyle='#402920';ctx.fillRect(-l+5+j*14,-10+v.shift,14,20);
       ctx.fillStyle='#efbe74';ctx.fillRect(-l+6+j*14,-9+v.shift,12,18)
     }
     if(v.rival||v.ally){
       for(const j of [-1,1]){ctx.fillStyle=v.ally?'#82dfca':'#ff9c87';ctx.beginPath();ctx.arc(8,j*w*.53,5,0,pi*2);ctx.fill()}
       if(v.wind){ctx.fillStyle='#ff805b';ctx.fillRect(5,w-2,5,13)}
     }
     ctx.restore();
     if(v.wind)badge(ctx,point(v.x,v.y-45),'!','#ff7251');
     if(v.bass>s.time)badge(ctx,point(v.x,v.y-42),'♫  BRR');
     if(v.load&&Math.abs(v.shift)>5)badge(ctx,point(v.x,v.y-45),'⚠ Ladung')
   }
   if(!a)return;
   if(a.phase==='drop'){
     const v=car(s,'van'+a.right),f=a.handing??1;
     const p=point(v.x+(a.crate.x-v.x)*f,v.y+(a.crate.y-v.y)*f);
     if(f<1)view.person({...p,angle:0,step:s.time*7,color:'#eac451'});
     box(ctx,p)
   }
   for(const v of a.lost||[])box(ctx,v);
   if(a.id!=='frequency')details(ctx,view,g)
 }
 function map(ctx,g,z,full){
   const s=g.s,n=s.night,a=n.active;if(s.oldTown)return;
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(full?16:14)/z+'px sans-serif';
   function icon(p,t,col){
     ctx.fillStyle='#142228';ctx.beginPath();ctx.arc(p.x,p.y,10/z,0,2*pi);ctx.fill();ctx.fillStyle=col;ctx.fillText(t,p.x,p.y)
   }
   for(const i of offers(s)){
     const p=stops[i];
     if(!i&&n.pulse>s.time){ctx.strokeStyle='#ffd780';ctx.lineWidth=2/z;ctx.beginPath();ctx.arc(p.x,p.y,(13+6*Math.sin(s.time*6))/z,0,2*pi);ctx.stroke()}
     icon(p,i?String(i+1):'☎','#ffd276')
   }
   if(a?.id==='frequency'&&a.depart!=null&&a.phase!=='club')for(let j=0;j<3;j++){
     const v=car(s,'van'+j);icon(v,v.bass>s.time?'♫':'▪','#ffd276')
   }
   for(const c of s.cars)if(c.active&&(c.rival||c.ally)&&!c.surrender)icon(c,c.rival?'!':'◆',c.rival?'#ff7868':'#79e8d4');
   for(const p of a?.lost||[])icon(p,'□','#ffb659');
   if(a?.id==='nighttrain'&&a.phase==='meet')for(const p of exits)icon(p,'◆',factions[0][2]);
   if(a?.phase==='ramp')for(const p of ramps)icon(p,'↕',p===target(g)?'#82e5b9':'#dc806c');
   ctx.restore()
 }
 return {ids,names,stops,offers,init,valid,tick,step,act,label,task,target,draw,map,checkpoint,retry,abort,impact,fits,choose,spawn,move,chase,tow,badge,box,radio}
}
})(typeof window==='undefined'?module.exports:window);
