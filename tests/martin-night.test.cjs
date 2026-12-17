// MC_NIGHTSHIFT_TESTS · Fixed simulation steps. Position fixtures skip long transfers, never job transitions.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {MC}=require('../martin-city/game'),N=MC.Night;
const fresh=()=>{const g=new MC.Game();g.start(true);return g};
const car=(g,id)=>g.s.cars.find(v=>v.id===id);
const place=(g,p)=>{for(const o of [g.s.player,g.currentCar()])if(o)Object.assign(o,{x:p.x,y:p.y,speed:0})};
function take(g,id){
 if(g.currentCar())g.exitCar(true);
 const v=car(g,id);assert.ok(v,id);v.owned=true;place(g,v);assert.ok(g.enterCar(v),id);return v
}
function step(g,n=1){
 for(let j=0;j<n;j++){g.s.time+=1/60;N.tick(g,1/60);g.updateStory()}
}
function arrive(g,p=g.target()){place(g,p);step(g)}
function retry(g){
 const data=JSON.parse(JSON.stringify(g.snapshot())),a=data.night.active;
 assert.ok(g.restore(data),a.id+' / '+a.phase);g.fail('Probe');assert.ok(N.retry(g),a.id);
 assert.equal(g.s.mode,'playing');assert.equal(g.s.shots.length,0);assert.equal(g.s.night.active.id,a.id)
}
function start(g,i){place(g,N.stops[i]);assert.ok(N.offers(g.s).includes(i));assert.ok(N.act(g));assert.equal(g.s.night.active.id,N.ids[i]);retry(g)}
function end(g,i){
 const before=g.s.cash;
 assert.equal(g.s.night.active,null,N.ids[i]);assert.ok(g.s.night.done.includes(N.ids[i]));
 assert.ok(g.restore(g.snapshot()));step(g);assert.equal(g.s.cash,before);assert.equal(g.s.criminals.length,0);
 assert.equal(g.s.cars.some(v=>v.directed==='night'),false)
}
for(const crew of [0,1,2])test('Six calls, both job orders, both roles, checkpoint and ending '+crew,()=>{
 const g=fresh();start(g,0);N.act(g);assert.equal(g.s.ammo[1],24);
 const w=car(g,'ns-van'+g.s.night.active.right);arrive(g,w);retry(g);
 arrive(g);assert.equal(g.s.criminals.length,2);arrive(g);end(g,0);assert.equal(g.s.ammo[1],-1);
 assert.deepEqual(N.offers(g.s),[1,2]);
 for(const i of crew===1?[2,1]:[1,2]){
   start(g,i);
   if(i===1){
     take(g,'ns-cargo');step(g);retry(g);
     const v=g.currentCar();N.impact(g,v,10,'left');N.impact(g,v,10,'left');assert.equal(v.load,2);
     if(crew!==1){step(g,65);arrive(g,g.s.night.active.lost[0]);assert.equal(v.load,3)}
     if(!crew)step(g,1900);
     arrive(g)
   }else{
     if(crew===2){
       take(g,'ns-tow');place(g,{x:1830,y:1525});assert.ok(N.act(g));retry(g);
       const v=car(g,'ns-proof');Object.assign(v,{x:1290,y:1525});arrive(g)
     }else{
       take(g,'ns-proof');step(g);retry(g);
       if(!crew){MC.Driving.damage(g,g.currentCar(),100);step(g);assert.equal(g.s.night.active.phase,'salvage');N.act(g)}
       arrive(g)
     }
   }
   end(g,i)
 }
 start(g,3);take(g,crew===2?'park-0':'park-2');arrive(g,{x:crew===1?2645:2200,y:798});retry(g);
 if(crew===2){arrive(g);assert.ok(N.act(g))}
 arrive(g);if(crew===2)arrive(g);
 if(crew)step(g,300);
 arrive(g);if(g.s.night.active)arrive(g);end(g,3);
 start(g,4);assert.ok(N.choose(g,crew===1?'decoy':'record'));retry(g);
 if(crew===1)take(g,'ns-club');step(g);arrive(g);step(g,260);arrive(g);end(g,4);
 start(g,5);assert.ok(N.choose(g,crew));if(crew!==1)take(g,crew===0?'ns-club':'ns-radio');
 arrive(g);retry(g);assert.equal(g.s.criminals.length,2);
 if(crew===2){
   for(let n=0;n<550&&g.s.night.active;n++){place(g,g.target());step(g)}
 }else if(crew===1){
   arrive(g);g.currentCar().angle=Math.PI/2;step(g,165)
 }else{
   for(let n=0;n<820&&g.s.night.active;n++){
     const v=car(g,'ns-courier');place(g,{x:v.x-121,y:v.y});step(g);
     if(g.s.night.active?.phase==='intercept')arrive(g)
   }
 }
 end(g,5);assert.equal(g.s.night.choice,crew);assert.deepEqual(N.offers(g.s),[]);
 assert.ok(g.isClear(1575,1390,28));assert.equal(g.isClear(2440,631,28),crew===0)
});
test('Failing a job restores the last anchored image, never a held trigger or later wreck',()=>{
 const g=fresh();start(g,0);N.act(g);arrive(g,car(g,'ns-van'+g.s.night.active.right));
 g.s.shots.push({x:100,y:100});g.s.ammo[1]=0;g.s.health=1;retry(g);
 assert.equal(g.s.ammo[1],24);assert.equal(g.s.health,100);N.abort(g);assert.equal(g.s.ammo[1],-1);
 const old=g.snapshot();delete old.night;assert.ok(g.restore(old));const s=g.s;
 for(const n of [{version:5},{...s.night,done:['nighttrain']},{...s.night,active:{id:'bogus'}}]){
   assert.equal(g.restore({...old,night:n}),false);assert.equal(g.s,s)
 }
});
test('Loaded and empty gear, horn, radio, simultaneous steering, side aim and brake',()=>{
 for(const id of ['park-1','park-0','park-5','fleet-9']){
   const run=attack=>{
     const g=fresh(),s=g.s;s.ammo[1]=12;s.ammo[3]=8;g.select(3);const v=take(g,id);
     assert.equal(s.selected,1);assert.equal(g.select(3),false);
     place(g,{x:1200,y:1120});v.angle=0;g.drainEvents();
     g.arcade(1/60,{horn:true});assert.equal(s.ammo[1],12);assert.equal(s.shots.length,0);
     for(let j=0;j<48;j++)g.update(1/60,{moveX:1,moveY:j>20?1:0,brake:j>36,aim:j>23?1.7:-1.7,attack,station:j===2});
     const result=[v.x,v.y,v.speed,v.angle,v.course];assert.equal(s.radio,2);
     if(attack)assert.equal(s.ammo[1],9);
     s.shots=[];s.cool=0;s.ammo[1]=0;g.arcade(.02,{attack:true,aim:0});g.arcade(.02,{horn:true});
     assert.equal(s.shots.length,0);assert.equal(g.drainEvents().filter(e=>e.type==='horn').length,2);
     g.exitCar(true);assert.equal(s.selected,3);return result
   };
   assert.deepEqual(run(true),run(false))
 }
});
for(const hz of [30,60])test('First contact, moving cover, neutral targets and window obstruction '+hz,()=>{
 const g=fresh(),s=g.s,c=take(g,'park-0'),cover=car(g,'park-5');
 place(g,{x:1200,y:1120});c.angle=0;s.cars=[c,cover,...s.police];s.pedestrians=[];s.walkCops=[];
 s.ammo[1]=12;g.select(1);Object.assign(cover,{x:1200,y:1220,angle:0});
 s.criminals=[{x:1200,y:1310,id:1,hp:3,cool:5,step:0}];
 assert.equal(MC.Pursuit.select(g,450,null),undefined);
 g.arcade(1/hz,{attack:true,aim:Math.PI/2});assert.equal(s.shots[0].source,c.id);
 for(let j=0;j<hz;j++)g.arcade(1/hz,{});
 assert.equal(cover.health,85);assert.equal(c.health,100);assert.equal(s.criminals[0].hp,3);
 const q={x:1200,y:1199,team:'martin',source:c.id};s.shots=[q];MC.Combat.track(s);cover.y=1170;
 assert.equal(MC.Combat.first(g,q,{x:1200,y:1205}).v,cover);
 s.buildings.push({x:1160,y:1137,w:90,h:2,name:'thin'});s.cool=0;s.shots=[];
 g.arcade(1/hz,{attack:true,aim:Math.PI/2});assert.equal(s.ammo[1],11);assert.equal(s.shots.length,0);
 s.criminals=[];s.pedestrians=[{x:1260,y:1120}];assert.equal(MC.Pursuit.select(g,450,null),undefined)
});

test('The opening is drivable without a vehicle swap, cutscene or prerequisites',()=>{
 const g=fresh(),s=g.s;g.interact();const v=g.currentCar();
 assert.ok(v);assert.equal(s.selected,0);
 const path=[[400,600],[400,1120],[1200,1120],[2000,1120],[2000,797],[2410,797]];
 let i=0,answered;
 for(let n=0;n<5400&&i<path.length;n++){
   const [x,y]=path[i],d=Math.hypot(v.x-x,v.y-y),m=d<136?.48:.72;
   g.update(1/60,{moveX:m*(x-v.x)/d,moveY:m*(y-v.y)/d,brake:d<80&&v.speed>150});
   if(d>=64)continue;
   if(i++===2){
     assert.ok(s.night.rang);assert.equal(s.night.active,null);assert.ok(N.act(g));answered=s.time;
     assert.match(s.talk.text,/Drei gelbe Lieferwagen/);assert.ok(N.act(g))
   }
   g.drainEvents()
 }
 assert.equal(i,path.length);assert.equal(g.currentCar(),v);assert.ok(s.night.active.depart-answered<90);
 assert.equal(s.cars.filter(c=>c.id.startsWith('ns-van')).length,3);
 assert.equal(s.cars.filter(c=>c.doors>0).length,2);assert.equal(s.scene,null)
});
test('Civilian, ally, wall and own car agree with the impact point, no steering-only fire',()=>{
 for(const hz of [30,60]){
   const g=fresh(),s=g.s,v=take(g,'park-1'),ally=car(g,'park-0');
   s.cars=[v,ally,...s.police];place(g,{x:1200,y:1120});v.angle=0;s.ammo[1]=5;g.select(1);
   Object.assign(ally,{x:1207,y:1220,angle:0,ally:true});
   s.pedestrians=[{id:88,x:1207,y:1280,angle:0,down:0}];s.walkCops=[];
   g.arcade(1/hz,{moveX:1});g.arcade(1/hz,{attack:true});assert.equal(s.ammo[1],5);
   s.cool=0;g.arcade(1/hz,{aim:Math.PI/2,attack:true});for(let i=0;i<hz;i++)g.arcade(1/hz,{});
   assert.equal(ally.health,100);assert.equal(v.health,100);assert.equal(s.pedestrians[0].down,0);
   assert.ok(Math.abs(s.fx.at(-1).y-(ally.y-MC.models[ally.type].w/2))<.01);
   ally.active=false;s.cool=0;g.arcade(1/hz,{aim:Math.PI/2,attack:true});for(let i=0;i<hz;i++)g.arcade(1/hz,{});
   assert.ok(s.pedestrians[0].down>0)
 }
});
test('A visible passenger fires. Leaving, boarding and disabling a car preserve the same fight',()=>{
 const g=fresh(),s=g.s,v=take(g,'park-2');s.night.done=N.ids.slice(0,4);place(g,{x:1570,y:1960});
 v.angle=0;s.ammo[2]=72;g.select(2);N.act(g);assert.ok(N.choose(g,'record'));
 for(let i=0;i<51;i++)g.update(1/60,{moveX:1,brake:i>35});
 assert.ok(g.drainEvents().some(e=>e.type==='rival'));const tail=car(g,'ns-tail');assert.equal(s.wanted,0);
 g.exitCar(true);assert.equal(car(g,'ns-tail'),tail);take(g,'park-1');assert.equal(car(g,'ns-tail'),tail);
 MC.Driving.damage(g,g.currentCar(),100);assert.equal(g.currentCar(),null);step(g);assert.equal(s.night.active.phase,'park');
 take(g,'park-5');tail.health=24;step(g);assert.ok(tail.surrender);
 N.abort(g);assert.equal(car(g,'ns-tail'),undefined);assert.equal(s.shots.length,0)
});
test('A salvo is one report. Direct sight, search, roadblock and clearance share the existing trace',()=>{
 const g=fresh(),s=g.s;s.ammo[2]=72;g.select(2);s.pedestrians=[{x:250,y:543,down:0}];
 for(let i=0;i<140;i++){s.time+=1/60;g.arcade(1/60,{attack:true,aim:0})}
 assert.equal(s.wanted,1);
 for(let i=1;i<=5;i++){
   g.setWanted(i);assert.equal(s.police.filter(v=>v.active).length,i);
   if(i>=4)assert.ok(s.barriers[0].opens>s.time)
 }
 const v=s.police[0];Object.assign(v,{x:320,y:500});g.pressure(.6);assert.ok(!s.searching);
 Object.assign(v,{x:1600,y:360});g.pressure(.1);assert.ok(s.searching);
 Object.assign(v,{x:320,y:500});g.pressure(.6);assert.ok(!s.searching);
 MC.Pursuit.tick(g,.01);assert.ok(s.chopper);s.time+=15;MC.Pursuit.tick(g,.01);assert.equal(s.barriers.length,0);
 g.setWanted(0);assert.equal(s.trace,null)
});
test('Starting a night call never replaces a campaign goal, active passenger, job or old town',()=>{
 const g=new MC.Game();g.start(false);take(g,'park-0');const s=g.s,goal=structuredClone(s.mission);
 place(g,MC.loc('phone'));assert.ok(N.act(g));assert.ok(!MC.Work.ready(s));assert.ok(MC.Outings.busy(s));
 place(g,MC.loc('club'));g.updateStory();assert.deepEqual(s.mission,goal);assert.equal(s.passenger,null);
 N.abort(g);g.updateStory();assert.equal(s.passenger,'diana');assert.deepEqual(N.offers(s),[]);
 const h=fresh();h.s.job={id:'food',dest:'club'};assert.deepEqual(N.offers(h.s),[]);h.s.job=null;
 place(h,MC.Altstadt.gates[0].main);assert.ok(MC.District.cross(h));assert.deepEqual(N.offers(h.s),[])
});
test('Three contracts rotate three routes, a courier can deliver in reverse, towing offers two garages',()=>{
 for(const [id,vehicle] of [['taxi','park-6'],['tow','fleet-22'],['freight','park-5']]){
   const g=fresh(),seen=new Set();take(g,vehicle);
   for(let n=0;n<3;n++){
     assert.ok(MC.Extra.takeJob(g));const a=g.s.contract;assert.equal(a.id,id);
     seen.add(a.route.join());if(a.remaining)a.remaining.reverse();
     while(g.s.contract){
       const q=MC.Extra.destinations(g.s.contract);
       if(id==='tow'&&g.s.contract.part)assert.equal(q.length,2);
       place(g,q.at(-1));g.updateStory();assert.ok(g.restore(g.snapshot()))
     }
   }
   assert.equal(seen.size,3);assert.equal(g.s.stats.jobs,3)
 }
});
test('Both rare encounters and all eight neighbourhood scenes release their actors without charging spectators',()=>{
 const E=MC.Encounters;
 for(const site of E.sites){
   const g=fresh(),s=g.s;
   if(site.id==='tram'){place(g,MC.Altstadt.gates[0].main);MC.District.cross(g);s.scene=null}
   place(g,{x:site.x-310,y:site.y+50});
   if(site.combat)assert.equal(E.begin(g,site),false);
   s.time=100;assert.ok(E.begin(g,site),site.id);
   let staged=false,shot=false;
   for(let i=0;i<1500;i++){
     s.time+=1/60;E.tick(g,1/60);if(site.combat)g.arcade(1/60,{});
     if(i===200){staged=!!s.street?.staged;assert.ok(!g.snapshot().cars.some(v=>v.directed==='street'));E.horn(g)}
     if(s.shots.length)shot=true
   }
   assert.equal(staged,true,site.id);assert.equal(shot,site.combat,site.id);assert.equal(s.wanted,0);
   assert.equal(s.street,null);assert.equal(s.criminals.length,0);assert.equal(s.cars.some(v=>v.directed==='street'),false)
 }
});
test('Pier transport and daily minor repairs survive reload and clock changes without duplicates',()=>{
 for(const choice of [1,2]){
   const g=fresh();g.s.night={...g.s.night,done:[...N.ids],choice,yard:true};
   const c=take(g,'park-1');place(g,MC.loc('yard'));c.health=35;step(g);
   assert.ok(g.restore(g.snapshot()));MC.Transit.setHour(g,2);step(g,2);
   if(choice===1){
     const v=car(g,'ns-gift');assert.ok(v);MC.Driving.damage(g,v,101);
     const blocker=car(g,'park-2');Object.assign(blocker,{x:v.x,y:v.y});g.s.time+=20;step(g);assert.ok(!v.active);
     blocker.x=500;g.s.time+=20;step(g);assert.ok(v.active);assert.equal(g.s.cars.filter(c=>c.id==='ns-gift').length,1)
   }else{
     assert.equal(g.currentCar().health,60);g.s.time+=1440;step(g);assert.equal(g.currentCar().health,85)
   }
 }
});
test('Timed routes leave at least 25% reserve with a Kombi and a Kurier 9 on clear roads',t=>{
 for(const id of ['park-2','park-5'])for(const [name,x,y,route,budget,hold] of [
   ['Kai',2230,1990,[[2780,1990],[2800,2210]],31,0],
   ['Promenade',2230,1990,[[2020,1990],[2000,2310],[2790,2310],[2800,2210]],31,0],
   ['Rampe A',2350,1932,[[2670,1915],[2670,2110]],12,2.5],
   ['Rampe B',2350,1932,[[2890,1920],[2905,2180]],12,2.5],
   ['Vorplatz',2000,798,[[2460,798]],16,0]
 ]){
   const g=fresh(),v=take(g,id);g.s.cars=[v,...g.s.police];place(g,{x,y});v.angle=0;MC.Driving.reset(v);
   let i=0,n=0;
   for(;n<3600&&i<route.length;n++){
     const [x,y]=route[i],d=Math.hypot(v.x-x,v.y-y),m=d<115?.45:.75,last=i===route.length-1;
     g.updatePlayer(1/60,{moveX:m*(x-v.x)/d,moveY:m*(y-v.y)/d,brake:d<70&&v.speed>124||last&&d<42});
     if(d<(last?54:63)&&(!last||v.speed<25))i++
   }
   const duration=n/60+hold;
   t.diagnostic(MC.models[v.type].name+' · '+name+' '+duration.toFixed(2)+' s / '+budget+' s');
   if(hold)assert.ok(Math.abs(Math.cos(v.angle))<.37);
   assert.ok(duration*1.25<=budget)
 }
});

test('Vehicle loss, launch checkpoint and abort cannot duplicate the broadcast team or the van',()=>{
 const g=fresh();g.s.night.done=N.ids.slice(0,5);g.s.night.yard=true;
 start(g,5);assert.ok(N.choose(g,2));take(g,'ns-radio');arrive(g);
 const team=g.s.criminals.map(v=>v.id);assert.equal(team.length,2);
 const original=g.currentCar();place(g,g.target());step(g,30);
 const progress=g.s.night.active.progress;g.exitCar(true);step(g,20);assert.equal(g.s.night.active.progress,progress);
 assert.deepEqual(g.s.criminals.map(v=>v.id),team);
 take(g,original.id);MC.Driving.damage(g,g.currentCar(),110);step(g);assert.equal(g.s.mode,'failed');
 assert.ok(N.retry(g));assert.deepEqual(g.s.criminals.map(v=>v.id),team);assert.equal(g.s.night.active.phase,'signal');
 const bad=g.snapshot();bad.cars=bad.cars.filter(v=>v.id!=='ns-relay0');assert.equal(g.restore(bad),false);
 N.abort(g);assert.equal(g.s.cars.some(v=>v.directed==='night'||v.id==='ns-radio'),false);
 assert.equal(g.s.criminals.length,0);assert.equal(g.s.player.inCar,null)
});
test('An intercepted courier gives a final chance. A sighted handoff waits for cover.',()=>{
 const g=fresh();g.s.night.done=N.ids.slice(0,5);g.s.night.yard=true;
 start(g,5);assert.ok(N.choose(g,0));take(g,'ns-club');place(g,g.target());g.setWanted(1);
 Object.assign(g.s.police[0],{x:2150,y:798});step(g);assert.equal(g.s.night.active.phase,'site');
 Object.assign(g.s.police[0],{x:300,y:1700});step(g);assert.equal(g.s.night.active.phase,'courier');
 const courier=car(g,'ns-courier'),tail=car(g,'ns-tail');place(g,{x:2780,y:798});
 Object.assign(tail,{x:courier.x-54,y:courier.y,lure:0});step(g);assert.equal(g.s.night.active.phase,'intercept');
 arrive(g);assert.equal(g.s.night.choice,0);assert.equal(g.s.night.payments.signoff,2100)
});

test('A two-seater can complete two separate station runs, including a reload between trips',()=>{
 const g=fresh();g.s.night.done=N.ids.slice(0,3);g.s.night.yard=true;
 start(g,3);take(g,'park-0');arrive(g,{x:2645,y:798});
 assert.match(N.label(g),/Zwei Fahrten/);assert.ok(N.act(g));assert.equal(g.target().x,7850);
 arrive(g);retry(g);assert.ok(g.s.night.active.delivered);assert.equal(g.target().x,2200);
 arrive(g);assert.equal(g.s.night.active.phase,'freight');
 g.exitCar(true);take(g,'park-0');step(g,300);arrive(g);
 assert.equal(g.s.night.active.phase,'exit');assert.equal(g.target().x,7520);arrive(g);end(g,3)
});

test('Optional roadside pickups and horn signals use the existing controls and clear their own actors',()=>{
 const E=MC.Encounters;
 for(const [name,id] of [['taxi','park-6'],['tow','fleet-22'],['shunt','park-2'],['tram','park-2']]){
   const g=fresh(),s=g.s,site=E.sites.find(p=>p.id===name);
   if(name==='tram'){
     place(g,MC.Altstadt.gates[0].main);MC.District.cross(g);s.scene=null;
     take(g,s.cars.find(v=>v.active&&!v.locked&&v.type!==8).id)
   }else take(g,id);
   place(g,{x:site.x-340,y:site.y+60});s.time=120;assert.ok(E.begin(g,site));
   s.time+=2.5;E.tick(g,1/60);assert.ok(s.street?.staged,name);
   place(g,{x:site.x-120,y:site.y+33});
   if(name==='taxi'||name==='tow'){
     assert.ok(E.act(g));assert.equal(s.contract.id,name);assert.equal(s.street,null);
     assert.equal(s.cars.some(v=>v.directed==='street'),false);
     if(name==='taxi'){
       assert.equal(g.target().id,'club');s.time+=4;g.updateStory();
       assert.equal(g.target().id,'dock');assert.equal(s.passenger,'gast')
     }else assert.equal(g.target().label,'Panne')
   }else{
     g.arcade(1/60,{horn:true});E.tick(g,1/60);
     if(name==='tram')assert.ok(s.street.go<1);
     else assert.ok(s.street.hold)
   }
 }
});
