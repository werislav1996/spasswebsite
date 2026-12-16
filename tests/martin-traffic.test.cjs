'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const City=require('../martin-city/city.js');
function world(free=true){
 const g=new MC.Game();g.start(free);return g
}
test('All 12 sets of lights have two exclusive green phases and a protected crossing',()=>{
 for(const x of [400,1200,2000,2800])for(const y of [360,1120,1880]){
   const phases=new Set();
   for(let frame=0;frame<1200;frame++){
     const l=City.signal(frame/60,x,y);
     assert.ok(!(l.horizontal==='go'&&l.vertical==='go'));
     if(l.walk){assert.equal(l.horizontal,'stop');assert.equal(l.vertical,'stop');phases.add('pedestrian')}
     if(l.horizontal==='go')phases.add('east');
     if(l.vertical==='go')phases.add('north')
   }
   assert.equal(phases.size,3)
 }
});
test('A car stops before the stripe on red, yields to occupied space and proceeds on green',()=>{
 const g=world(),s=g.s,c=s.cars.find(q=>q.id==='traffic-0');
 const lead=s.cars.find(q=>q.id==='traffic-1');
 s.cars=[c,lead];Object.assign(c,{x:950,y:395,speed:112,routeIndex:1,angle:0});
 s.time=0;
 for(let i=0;i<150;i++){s.time+=1/60;City.drive(g,c,1/60)}
 const stop=c.x;
 assert.equal(c.speed,0);assert.ok(Math.abs(stop-1048)<2,stop);
 s.time=5;Object.assign(lead,{x:stop+70,y:395});
 for(let i=0;i<60;i++){s.time+=1/60;City.drive(g,c,1/60)}
 assert.equal(c.x,stop);
 lead.x+=260;
 for(let i=0;i<40;i++){s.time+=1/60;City.drive(g,c,1/60)}
 assert.ok(c.x>stop+20)
});
test('Walking, waiting, fright and resuming the crossing all use the same pedestrian',()=>{
 const g=world(),s=g.s,cross=s.pedestrians.find(v=>v.role==='cross');
 const x=cross.x;
 for(let i=0;i<60;i++){s.time=i/60;g.crowd(1/60)}
 assert.equal(cross.x,x);
 for(let i=0;i<255;i++){s.time=15.2+i/60;g.crowd(1/60)}
 assert.ok(cross.x>x+210);
 const guest=s.pedestrians.find(v=>v.role==='club');
 s.siren=1;Object.assign(s.player,{x:guest.x-30,y:guest.y});g.crowd(1/60);
 assert.ok(guest.scared>0);assert.ok(guest.x>guest.homeX);
 s.siren=0;
 for(let i=0;i<620;i++){s.time+=1/60;g.crowd(1/60)}
 assert.equal(guest.scared,0);assert.ok(Math.abs(guest.x-guest.homeX)<10);
 assert.ok(s.pedestrians.filter(v=>v.role==='club').length===5)
});
test('A market event pauses at the objective, survives restore and leaves no residual actors',()=>{
 const g=world(false),s=g.s,count=s.cars.length;
 s.city.turn=1;s.time=11;g.phase('market');City.tick(g,1/60);
 assert.equal(s.city.event.kind,'market');assert.equal(s.city.event.paused,true);
 const left=s.city.event.left;
 s.time+=91;City.tick(g,1/60);assert.equal(s.city.event.left,left);
 g.save();g.restore();assert.equal(g.s.city.event.left,left);
 g.phase('pickup');City.tick(g,1/60);assert.equal(g.s.city.event.paused,false);
 g.s.city.event.left=.01;City.tick(g,1/60);
 assert.equal(g.s.city.event,null);assert.equal(g.s.cars.length,count);
 assert.equal(g.s.city.bikes.length,4)
});
test('A ten-minute traffic simulation clears every junction, alternates local services and stays on the streets',()=>{
 const g=world(),s=g.s,cars=s.cars.filter(c=>c.traffic),events=new Set(),services=new Set();
 const junctions=cars.map(c=>({last:c.routeIndex,turns:0,idle:0}));
 for(let frame=0;frame<18000;frame++){
   s.time+=1/30;
   g.updateTraffic(1/30);
   if(s.city.event)events.add(s.city.event.kind);
   for(const b of s.city.bikes)assert.ok(g.isClear(b.x,b.y,8));
   for(const [i,c] of cars.entries()){
     const m=junctions[i];
     if(c.serviceWait>0)services.add(c.service);
     if(c.routeIndex!==m.last){m.turns++;m.last=c.routeIndex}
     m.idle=c.speed<1?m.idle+1:0;
     assert.ok(m.idle<30*24,c.id+' stalled');
     assert.ok(g.isClear(c.x,c.y,14),c.id)
   }
 }
 assert.ok(junctions.every(m=>m.turns>=15));
 assert.deepEqual([...events].sort(),['breakdown','late','market']);
 assert.deepEqual([...services].sort(),['parcel','waste'])
});
test('Station passengers board the waiting taxi and return to the pavement once it leaves',()=>{
 const g=world(),s=g.s,cab=s.cars.find(c=>c.id==='park-6'),guest=s.pedestrians.find(v=>v.role==='taxi');
 for(let i=0;i<210;i++){s.time=i/60;City.walk(g,guest,1/60)}
 assert.ok(MC.distance(guest,cab)<6);
 cab.owned=true;
 for(let i=0;i<160;i++){s.time+=1/60;City.walk(g,guest,1/60)}
 assert.ok(Math.hypot(guest.x-guest.homeX,guest.y-guest.homeY)<4)
});
test('Each neighbourhood has two identifiable residents, including after a legacy checkpoint',()=>{
 const g=world(false),s=g.s;
 for(const [id,faction] of MC.Extra.factions.entries()){
   const members=s.pedestrians.filter(p=>p.role==='crew'&&p.group===id);
   assert.equal(members.length,2);
   for(const v of members){
     assert.equal(v.color,faction[2]);assert.equal(MC.district(v),faction[3]);
     assert.ok(g.isClear(v.x,v.y,11))
   }
 }
 const count=s.pedestrians.length;
 for(const v of s.pedestrians)if(v.role==='crew'){delete v.role;delete v.group}
 g.save();g.restore();City.init(g);
 assert.equal(g.s.pedestrians.length,count);
 assert.equal(g.s.pedestrians.filter(v=>v.role==='crew').length,6)
});
test('Every step of the nine new assignments has a non-blocking contact in its own faction',()=>{
 for(const branch of ['garage','pier']){
   const g=world(false),s=g.s;
   s.branch=branch;
   const n=s.pedestrians.length;
   for(const [i,chapter] of MC.Extra.episodes.entries()){
     for(const [part] of chapter[5].entries()){
       MC.Extra.chapter(g,i,part);
       Object.assign(s.player,{x:s.goal.x,y:s.goal.y});
       City.tick(g,1/60);
       const contact=s.city.contact;
       assert.equal(contact.key,i+'-'+part);
       assert.equal(contact.group,chapter[4]);assert.ok(contact.text.length>0);
       assert.equal(contact.start,s.time);assert.ok(g.isClear(contact.x,contact.y,12));
       assert.ok(MC.distance(s.goal,contact)>80);assert.equal(s.pedestrians.length,n)
     }
   }
   g.phase('finale');City.tick(g,1/60);assert.equal(s.city.contact,null)
 }
});
