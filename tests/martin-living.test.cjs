'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js'),{Calls:C,Errands:E,Extra:X,Career:K,Encounters:R}=MC;
function start(free=true){const g=new MC.Game();g.start(free);return g}
function place(g,q){
 if(typeof q==='string')q=MC.loc(q);
 for(const v of [g.s.player,g.currentCar()].filter(Boolean))Object.assign(v,{x:q.x,y:q.y,speed:0})
}
function drive(g,type){
 if(g.currentCar()&&(g.currentCar().type===type||type==null))return;
 if(g.currentCar())g.exitCar(true);
 const v=type==null?g.s.cars.find(v=>v.id==='park-0'):g.s.cars.find(v=>v.type===type&&v.active&&!v.traffic);
 place(g,v);assert.ok(g.enterCar(v));assert.equal(g.s.wanted,0)
}
function restore(g){assert.ok(g.restore(g.snapshot()));return g.s}
function buy(g,id,prefix,fail=false){
 const o=X.stock(g,id).find(v=>v.label.startsWith(prefix));assert.ok(o,id+' '+prefix);
 const old=g.s.cash;assert.equal(!!X.transaction(g,o,()=>!fail),fail);if(fail)assert.equal(g.s.cash,old)
}
function play(j,alt=false){
 const g=start(!alt);if(alt)g.phase('pickup');
 assert.ok(C.start(g,j.id));assert.ok(!MC.Night.offers(g.s).length);
 let n=0;
 while(g.s.call&&n++<14){
   const s=restore(g),a=s.call,q=E.stage(a),part=a.part;
   assert.ok(C.task(g));if(!a.chill&&MC.distance(s.player,g.target())>125)assert.equal(C.act(g),false,'distant action');
   if(['foot','listen','scan'].includes(q.kind))g.exitCar(true);else drive(g,q.type);
   if(q.angle!=null)g.currentCar().angle=q.angle;
   if(q.station!=null)s.radio=q.station;
   if(q.beat)s.time=a.at+2.4*(a.count+1)+.25;
   const dest=q.choice?q.choice[+alt]:q.pool&&alt?[...q.pool].reverse().find(id=>!a.done.includes(id)):null;
   const p=dest?E.position(dest):g.target();
   assert.ok(g.isClear(p.x,p.y,10),JSON.stringify(p));place(g,p);
   if(q.cats){
     for(let i=0;i<400&&!C.label(g);i++){s.time+=1/30;C.step(g)}
   }
   if(q.seconds||q.kind==='pass'){
     if(q.seconds){s.time+=.05;C.step(g);assert.equal(a.part,part)}
     for(let i=0;i<150&&s.call&&a.part===part;i++){s.time+=1/30;C.step(g)}
   }else if(q.kind==='horn')C.horn(g);
   else {const msg=C.task(g);assert.ok(C.act(g),j.title+' · '+msg)}
 }
 assert.equal(g.s.call,null);assert.equal(g.s.assets.cityLife.runs[j.id],1);assert.ok(g.s.cash>=j.pay);
 const money=g.s.cash;restore(g);g.update(.016);assert.equal(g.s.cash,money);
 if(alt)assert.equal(g.s.mission.phase,'pickup');
 if([18,29].includes(j.id))assert.equal(g.s.assets.career.decisions[j.id],Number(alt));
 return g
}
for(const j of E.jobs)test('Stadtgeschichte mit Laden vor jeder Aktion · '+j.title,()=>play(j));
test('Andere Reihenfolge, zweite Offerte und Samtkorb im Storyspielstand',()=>{
 for(const id of [11,18,29])play(C.jobs[id],true)
});
test('Zeit, Stille, Fracht, falsches Radio, Abbruch und ungültiger Missionsstand',()=>{
 for(const id of [14,15,25,24]){
   const g=start();C.start(g,id);drive(g,id===15?5:undefined);g.s.radio=0;place(g,g.target());assert.ok(C.act(g));
   const live=g.s,data=g.snapshot();data.call.car='unknown';assert.ok(!g.restore(data));assert.equal(g.s,live);
   if(id===14)g.s.time+=43;
   if(id===15)C.impact(g,110);
   if(id===25)C.horn(g);
   if(id===24){place(g,g.target());C.horn(g);assert.equal(live.call.part,1);C.abort(g)}
   if(live.call)C.step(g);
   assert.equal(live.call,null);assert.equal(live.cash,0);assert.ok(C.start(g,id))
 }
});
test('Bisherige zehn Abschlüsse, Ruf, beide Plätze, Filialkasse und beschädigte Bücher',()=>{
 for(const free of [false,true]){
   const g=start(free),old=g.snapshot(),a=old.assets;delete a.career;
   a.cityLife.version=1;a.cityLife.runs=[5,2,0,0,0,0,0,0,0,1];a.cityLife.rep=[3,-1,2,4,-3];
   a.homes=['burger','club','loft'];old.time=360;old.cars=old.cars.filter(v=>v.type!==33);
   assert.ok(g.restore(old));assert.equal(old.assets.cityLife.runs.length,10);
   const s=restore(g);assert.equal(s.assets.cityLife.runs.length,30);assert.deepEqual(s.assets.cityLife.runs.slice(0,10),a.cityLife.runs);
   assert.deepEqual(s.assets.cityLife.rep,a.cityLife.rep);assert.equal(s.cars.filter(c=>c.type===33).length,1);
   buy(g,'market','Kasse leeren');assert.equal(g.s.cash,360);
   const bad=g.snapshot();bad.assets.career.books.burger.balance=-1;assert.ok(!g.restore(bad));assert.equal(g.s,s)
 }
});
test('Neun Liegenschaften, zwei Ausbaustufen, Personal, Flotte und einmalige Abrechnung',()=>{
 const g=start();g.s.cash=200000;
 for(const p of K.properties){
   const name=({burger:'Burgerfiliale',club:'Clubanteil',loft:'Wohnung'})[p.id]||p.name;
   buy(g,p.room,name+' kaufen',true);assert.ok(!g.s.assets.homes.includes(p.id));buy(g,p.room,name+' kaufen');
   g.s.time+=180;const base=K.account(g.s,p);buy(g,p.room,p.upgrade);
   assert.equal(K.account(g.s,p).balance,base.balance);buy(g,p.room,p.upgrade);
   if(p.staff)buy(g,p.room,p.staff);if(p.id==='taxi')buy(g,p.room,'Flottentaxi');
   g.s.time+=180;const cash=g.s.cash,b=K.account(g.s,p);assert.ok(b.balance>2*base.balance);
   buy(g,p.room,'Kasse leeren');assert.equal(g.s.cash,cash+b.balance);assert.equal(K.account(restore(g),p).balance,0)
 }
 assert.equal(g.s.assets.homes.length,9);assert.ok(K.progress(g.s).percent>0);
 buy(g,'garage','Helvetia L kaufen');const v=g.s.cars.find(c=>c.id==='private-33');
 assert.ok(X.transaction(g,K.plate(g,v,'<bad>'),()=>true));assert.ok(!X.transaction(g,K.plate(g,v,'zh-09'),()=>true));
 assert.equal(restore(g).cars.find(c=>c.id===v.id).plate,'ZH-09')
});
test('Ereignisse werden am Ort gelöst, eine Spur übersteht das Laden',()=>{
 assert.ok(R.sites.length>=30);assert.equal(new Set(R.sites.map(v=>v.id)).size,R.sites.length);
 for(const site of R.sites.filter(v=>v.kind)){
   const g=start(),s=g.s;if(['taxiRide','race','horn','beat'].includes(site.kind))drive(g);
   place(g,site);assert.ok(R.begin(g,site));s.time=5.7;R.tick(g,.1);assert.ok(s.street.staged);
   if(['horn','beat'].includes(site.kind))R.horn(g);else assert.ok(R.act(g),site.id);
   if(s.street.end){place(g,g.target());R.tick(g,.01)}
   assert.equal(s.assets.career.rescues,1,site.id);assert.ok(!R.act(g));assert.equal(s.cash,240);
   if(site.next){restore(g);assert.equal(g.s.streetClock.follow,site.next)}
 }
});
test('Ted folgt, besucht drei Orte, fährt mit und erhält drei Mahlzeiten',()=>{
 const g=start();g.s.cash=100;
 for(const id of ['market','pier','cats']){
   place(g,id);for(let i=0;i<150;i++){g.s.time+=.05;MC.Life.tick(g,.05)}
   buy(g,'loft','Ted füttern');g.s.time+=120
 }
 assert.equal(g.s.assets.career.friends.length,3);assert.equal(g.s.assets.career.fed,3);
 drive(g);MC.Life.tick(g,.1);assert.equal(g.s.companion.mode,'ride');
 MC.Life.tick(g,18);assert.equal(g.s.companion.mode,'walk');
 g.currentCar().speed=120;MC.Life.tick(g,.1);assert.ok(['ride','dash'].includes(g.s.companion.mode))
});
test('Katzenkolonne folgt ab dem Kiosk zu Fuss durch die Gassen bis zu den Lofts',()=>{
 const g=start(),s=g.s;
 place(g,'shop');assert.ok(C.start(g,12));assert.ok(C.act(g));
 const corrupt=g.snapshot();corrupt.call.cats[1].trail=[null];assert.ok(!g.restore(corrupt));
 for(const [x,y,act] of [[507,792],[298,792,true],[509,792],[510,1007],[1095,1007,true],[1095,688,true]]){
   for(let i=0;i<650;i++){
     const dx=x-s.player.x,dy=y-s.player.y,d=Math.hypot(dx,dy);if(d<4)break;
     g.update(1/60,{moveX:dx/d,moveY:dy/d})
   }
   assert.ok(MC.distance(s.player,{x,y})<4);
   if(act){
     for(let i=0;i<360&&!C.label(g);i++)g.update(1/60);
     assert.ok(C.act(g))
   }
 }
 assert.equal(s.assets.cityLife.runs[12],1);assert.ok(s.time<30)
});
test('Dianas Feierabend im Leihwagen ab dem Start mit Gas, Wenden und Halten im Verkehr',()=>{
 const g=start(),s=g.s;drive(g);assert.ok(C.start(g,14));
 for(const [x,y,act] of [[400,360],[1200,360],[1580,332,true],[2000,360],[2000,809],[2000,1118],[2058,1120],[2000,800],[2475,798,true]]){
   for(let i=0;i<600&&s.call;i++){
     const dx=x-s.player.x,dy=y-s.player.y,d=Math.hypot(dx,dy);if(d<(act?33:42))break;
     const mag=d<100?.21:.36;g.update(1/60,{moveX:mag*dx/d,moveY:mag*dy/d})
   }
   if(!act)continue;
   for(let i=0;i<120&&s.call;i++)g.update(1/60,{brake:true});
   if(s.call){assert.ok(C.act(g));assert.ok(MC.Transit.rush(s))}
 }
 assert.equal(s.assets.cityLife.runs[14],1);assert.equal(s.wanted,0);assert.ok(s.time<42)
});
test('Garage behält die Reparatur, lässt verkaufte Schilder frei und verwirft doppelte Schilder',()=>{
 const g=start();g.s.cash=40000;
 buy(g,'garage','Helvetia L kaufen');buy(g,'garage','Rallye GT kaufen');
 const v=g.s.cars.find(c=>c.id==='private-33'),r=g.s.cars.find(c=>c.id==='private-11');
 const plate=c=>X.transaction(g,K.plate(g,c,'MC-20'),()=>true);
 assert.equal(plate(v),'');assert.ok(plate(r));
 const duplicate=g.snapshot();duplicate.cars.find(c=>c.id===r.id).plate=v.plate;
 assert.ok(!g.restore(duplicate));assert.equal(r.plate,undefined);
 place(g,v);g.enterCar(v);Object.assign(v,{health:40,glass:'front',disabledUntil:33});buy(g,'garage','Reparatur');
 assert.equal(v.glass,undefined);assert.equal(v.disabledUntil,undefined);assert.equal(v.health,100);g.exitCar(true);
 buy(g,'garage','Helvetia L verkaufen');assert.equal(v.plate,undefined);assert.equal(plate(r),'');
 buy(g,'garage','Helvetia L kaufen');assert.equal(restore(g).cars.filter(q=>q.plate).length,1)
});
test('Firmenflotte und Stammfahrten, Rivalität, Radionachricht und Wiederaufnahme nach fehlendem Wagen',()=>{
 const g=start(),s=g.s;s.cash=30000;
 buy(g,'taxi','Taxizentrale kaufen');buy(g,'taxi','Flottentaxi');assert.ok(!s.cars.some(c=>K.dispatch(s,c)));
 buy(g,'taxi','Fahrerteam');assert.equal(s.cars.filter(c=>K.dispatch(s,c)).length,1);
 const news=MC.Voices.radio(s,7,0);assert.match(news.text,/Taxizentrale/);assert.equal(news.trigger,'live');
 assert.notEqual(MC.Voices.radio(s,7,1)?.trigger,'live');
 const taxi=s.assets.career;K.taxiRide(s);assert.equal(taxi.regulars,1);assert.equal(taxi.books.taxi.orders,1);
 MC.Life.reward(s,0,18);assert.equal(s.assets.cityLife.rep[0],2);assert.equal(s.assets.cityLife.rep[4],-1);
 const milk=s.cars.find(c=>c.id==='fleet-13');milk.town=true;
 const before=s.call;assert.ok(!C.start(g,20));assert.equal(s.call,before);milk.town=false;assert.ok(C.start(g,20))
});
test('100 Prozent sind je Platz erreichbar, Doppelabschlüsse ersetzen keine offenen Aufgaben',()=>{
 const series=n=>Array.from({length:n},(_,i)=>i);
 for(const free of [true,false]){
   const g=start(free),s=g.s,a=s.assets,k=a.career;
   s.completed=series(15).map(i=>i+1);s.night.done=[...MC.Night.ids];
   a.cityLife.runs.fill(1);a.outings=series(4);a.tours=series(3);a.regional=series(6);
   a.runs={keys:1,food:2,delivery:1};
   for(const name of ['umland','panorama',...Object.keys(X.services),...MC.Work.tasks.map((_,i)=>'service'+i)])a.best[name]=55;
   for(const p of K.properties)k.books[p.id]={level:3};
   a.secrets=series(8);a.jumps=series(4);a.cars=['park-0'];
   Object.assign(k,{fed:3,friends:[0,1,2],rescues:5,drifts:3,boatRuns:1});
   assert.equal(K.progress(s).percent,100);a.cityLife.runs[29]=0;a.cityLife.runs[0]=300;
   assert.ok(K.progress(s).percent<100);assert.equal(K.progress(s).total-K.progress(s).done,1)
 }
});
test('Fünf Quartiere und fünf Vorteile, Entdeckung des Pfotenbundes und Verkehr bei Blaulicht',()=>{
 const g=start(),s=g.s,a=s.assets;
 for(const t of MC.Life.crews){
   const members=s.pedestrians.filter(v=>v.company===t.id);
   assert.equal(members.length,2);assert.ok(members.every(v=>g.isClear(v.x,v.y,10)&&MC.distance(v,MC.loc(t.hq))<55));
   assert.ok(s.cars.some(v=>v.traffic&&v.company===t.id&&v.color===t.color));
   assert.ok(C.jobs.some(j=>j.group===t.id&&j.id>=10));
   MC.Life.favour(s,t.id,3)
 }
 assert.equal(a.career.hideout,false);place(g,'cats');g.update(.016);assert.equal(restore(g).assets.career.hideout,true);
 g.s.health=60;
 const cost=(id,label)=>X.stock(g,id).find(q=>q.label.startsWith(label)).cost;
 assert.equal(cost('market','Doppelter'),16);assert.equal(cost('depot','Krokett'),45);assert.equal(cost('cats','Ted füttern'),0);
 drive(g);assert.equal(cost('garage','Sportpaket'),360);
 const traffic=g.s.cars.find(v=>v.active&&v.traffic);
 assert.ok(!MC.Transit.siren(g.s,traffic));g.s.wanted=2;
 Object.assign(g.s.police[0],{x:traffic.x+99,y:traffic.y,speed:111,active:true});assert.ok(MC.Transit.siren(g.s,traffic))
});
test('Leihstreife, Ambulanz und Feuerwehr geben kurz Signal, die fünf Einsatzwagen bleiben unabhängig',()=>{
 for(const type of [34,16,15]){
   const g=start(),s=g.s,v=s.cars.find(c=>!c.traffic&&c.type===type);
   if(type!==34)v.owned=true;
   drive(g,type);g.drainEvents();g.update(1/60,{horn:true});
   const nearby={x:v.x+90,y:v.y};
   assert.ok(MC.Transit.siren(s,nearby));assert.ok(g.drainEvents().some(e=>e.type==='priority'));
   assert.equal(s.wanted,0);assert.equal(s.police.length,5);assert.ok(!s.police.includes(v));
   for(let i=0;i<93;i++)g.update(1/60);
   assert.ok(!MC.Transit.siren(s,nearby));assert.equal(restore(g).player.inCar,v.id)
 }
});
test('Wochenende und Schliesszeit ändern nur den Kalender, keine Einnahmen',()=>{
 const g=start(),s=g.s;assert.ok(!MC.Life.open(s,'club'));assert.ok(!MC.Transit.event(s,'Clubmeile'));
 s.clockOffset+=5*1440;MC.Transit.setHour(g,18);assert.equal(MC.Transit.weekday(s),5);
 assert.equal(MC.Transit.event(s,'Clubmeile').id,11);assert.ok(MC.Life.open(s,'club'));assert.equal(s.time,0)
});
test('Bootsslalom mit echten Eingaben, gespeicherter Fahrt und Rückkehr an Land',()=>{
 const g=start();place(g,'marina');assert.ok(MC.Outings.launch(g));restore(g);assert.ok(!C.start(g,0));
 for(let i=0;i<1400&&g.s.boat;i++){
   const p=g.s.player,q=g.target();g.update(1/60,{moveX:Math.sign(q.x-p.x),moveY:Math.sign(q.y-p.y)})
 }
 assert.equal(g.s.boat,null);assert.equal(g.s.assets.career.boatRuns,1);assert.equal(g.s.cash,260);
 assert.ok(g.isClear(g.s.player.x,g.s.player.y,13));assert.ok(MC.Outings.launch(g));g.update(.03,{interactPressed:true});assert.equal(g.s.boat,null)
});
