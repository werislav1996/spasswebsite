'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const dt=MC.CONFIG.step;
const fresh=(free=false)=>{const g=new MC.Game();g.start(free);return g};

function roadblock(offset,startY,dir=1,speed=205){
 const g=fresh(true),s=g.s;
 g.setWanted(4);
 const c=s.cars.find(v=>v.id==='park-3'),b=s.barriers[0];
 Object.assign(s.player,{x:c.x-32,y:c.y});
 assert.ok(g.enterCar(c));
 const x=b.x+offset,y=b.y+startY,angle=dir*Math.PI/2;
 Object.assign(c,{x,y,angle,course:angle,speed,slide:0,contacts:[]});
 Object.assign(s.player,{x,y,angle,safe:0});
 s.time=b.opens-1.5*dt;
 const drive=(n,input={moveY:dir})=>{for(let i=0;i<n;i++)g.update(dt,input)};
 return {g,s,c,b,drive}
}

test('The real four-star warning allows a car to leave or start from rest when the beam closes',()=>{
 for(const dir of [-1,1]){
   const {c,b,s,drive}=roadblock(0,23*dir,dir);
   assert.match(s.radioLine.text,/Westliche Spur frei/);
   assert.equal(b.opens,2.7);assert.equal(b.end,13);
   drive(2);
   assert.ok(s.time>b.opens&&c.speed>215);
   assert.equal(c.health,100);
   drive(10);
   assert.ok((c.y-b.y)*dir>39&&c.speed>250);
   assert.ok(!c.contacts.some(id=>id.startsWith('barrier:')))
 }
 const {g,c,b,s,drive}=roadblock(0,0,1,0);
 drive(8,{brake:true});
 assert.equal(c.speed,0);assert.equal(c.health,100);
 drive(30);
 assert.ok(c.speed>250&&c.y>b.y+39);assert.equal(c.health,100);
 s.time=b.end+.01;MC.Pursuit.tick(g,dt);assert.equal(s.barriers.length,0)
});

test('The beam follows the two visible ends, both directions and the free west lane',()=>{
 const early=roadblock(0,-48);early.drive(2);
 assert.equal(early.c.health,100);assert.ok(early.c.speed>215);
 for(const dir of [-1,1]){
   const losses=[];
   for(const offset of [0,42,44,50,76]){
     const hits=[];
     for(const side of offset?[-1,1]:[1]){
       const {g,c,drive}=roadblock(offset*side,-70*dir,dir);
       drive(37);
       hits.push(100-c.health);
       assert.equal(g.drainEvents().filter(e=>e.type==='collision').length,offset===76?0:1);
       if(offset===76)assert.ok(c.speed>310)
     }
     assert.equal(hits[0],hits.at(-1));
     losses.push(hits[0])
   }
   const [centre,inner,outer,edge,free]=losses;
   assert.ok(centre>=inner&&inner>=outer&&outer>edge&&edge>0,losses.join(', '));
   assert.equal(free,0)
 }
});

test('A sustained contact brakes once, a near-tangent brush preserves speed',()=>{
 const head=roadblock(0,-40);
 head.s.time=head.b.opens;head.drive(1);
 const after=head.c.speed;
 assert.ok(head.c.health<100&&after<80);
 head.s.player.safe=0;head.drive(6);
 assert.ok(head.c.speed>after+50);
 assert.equal(head.g.drainEvents().filter(e=>e.type==='collision').length,1);
 const angle=.08,{c,s,b,drive}=roadblock(-10,-23-16*Math.sin(angle)-.1);
 s.time=b.opens;Object.assign(c,{angle,course:angle});
 drive(1,{moveX:Math.cos(angle),moveY:Math.sin(angle)});
 assert.ok(c.contacts.some(id=>id.startsWith('barrier:')));
 assert.equal(c.health,100);assert.ok(c.speed>205)
});

test('The oriented capsule sweeps translation and rotation, including activation mid-step',()=>{
 const {contact}=MC.Pursuit.barrier,b={x:0,y:0,angle:Math.PI/2,opens:1,end:14};
 const start={x:-70,y:44,angle:0},end={x:70,y:44,angle:0,course:0,speed:205};
 const hit=contact(b,MC.models[1],start,end,2,dt);
 assert.ok(hit.nx>.85&&hit.ny<-.45&&hit.closing>175&&hit.closing<190);
 assert.equal(contact(b,MC.models[9],{...start,y:45},{...end,y:45},2,dt),null);
 assert.equal(contact(b,MC.models[1],start,end,1-.1*dt,dt),null);
 assert.equal(contact(b,MC.models[1],start,end,1+.1*dt,dt),null);
 const pivot={x:-38.99,y:0,angle:-.06};
 const spun={...pivot,angle:.06,course:0,speed:0};
 assert.equal(contact(b,MC.models[1],pivot,{...spun,angle:pivot.angle},2,dt),null);
 assert.equal(contact(b,MC.models[1],spun,spun,2,dt),null);
 assert.equal(contact(b,MC.models[1],pivot,spun,2,dt).closing,0)
});
