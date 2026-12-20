import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../combat/game.js';
import {levels,propTypes} from '../levels/data.js';
import {aimThrow,hardware} from '../combat/machines.js';
import {state,angle,dist} from '../combat/rules.js';
import {contextAction,activate} from '../combat/props.js';

const step=1/60;
function grip(g,x,z,y,yaw){
 const p=g.player;
 Object.assign(p,{x,z,y,yaw,vx:0,vy:0,vz:0});
 state(p,'carry');g.enemies.length=0;
 const e=g.spawn(0,[x,z]);
 e.hp=e.maxHp=400;
 e.y=y+.6;state(e,'held');g.held=e;
 g.throwAim=g.throwLock=null;
 return e;
}
function send(g,o,angleFrom,range){
 const x=o.x+Math.cos(angleFrom)*range,z=o.z+Math.sin(angleFrom)*range;
 const p={x,z,y:o.y};
 p.y=g.floor.height(p);
 if(!g.floor.free(p,.53)||Math.abs(p.y-o.y)>1.1||!g.floor.clear(p,o,.49))return false;
 grip(g,x,z,p.y,angle(p,o));
 if(aimThrow(g,g.player.yaw)!==o)return false;
 g.step(step,{grab:true,x:(o.x-x)/range,z:(o.z-z)/range});
 for(let i=0;i<78&&!o.trip;i++)g.step(step);
 return o.trip>0;
}
test('Alle 54 physikalischen Profile sind zugeordnet, positiv und unterscheidbar',()=>{
 assert.equal(hardware.length,54);
 assert.equal(new Set(hardware.map(h=>[h.kg,h.radius,h.kick,h.lift,h.bounce,h.drag,h.reset].join('|'))).size,54);
 for(const [i,h] of hardware.entries()){
  assert.equal(h.name,propTypes[i].name);
  assert.ok(h.damage>0&&h.kg>0&&h.reset>0&&h.radius>0&&h.bounce>=0&&h.bounce<1);
 }
});
for(let level=0;level<8;level++){
 test(levels[level].name+' · Jede Wurffalle lässt sich aus einer freien Position treffen',()=>{
  const locations=levels[level].items.filter(o=>o.trap);
  assert.equal(locations.length,16);
  for(const [j,loc] of locations.entries()){
   let good=false;
   outer:for(const distance of [4.6,3.4,2.65])for(let dir=0;dir<16;dir++){
    const signals=[];
    const g=new Game({mode:'arena',level,hero:j%4},(t,d)=>{if(t==='trap')signals.push(d)});
    const o=g.props.filter(o=>o.trap)[j];
    if(!send(g,o,dir*Math.PI/8,distance))continue;
    assert.ok(signals.some(d=>d.type===o.type&&d.x===o.x&&d.z===o.z));
    assert.ok(g.score>0&&g.stats.throws===1&&g.stats.throwHits>=1&&g.stats.trapHits>=1);
    assert.ok(g.enemies[0].hp<400);
    const score=g.score;activate(g,o,0);assert.equal(g.score,score);
    good=true;break outer;
   }
   assert.ok(good,JSON.stringify(loc));
  }
 });
}
test('Greifen, Tragen, Tab-Zielwechsel, Wurf und Finisher sind unterscheidbar',()=>{
 const g=new Game({mode:'arena'}),p=g.player;
 g.enemies.length=0;
 const e=g.spawn(0,[p.x,p.z-1.4]);
 g.step(step,{grab:true});for(let i=0;i<15;i++)g.step(step);
 assert.equal(g.held,e);assert.ok(g.throwAim);
 const first=g.throwAim;g.step(step,{target:true});g.step(step);
 assert.ok(g.throwAim&&g.throwAim!==first);
 // Der Name im HUD gehört dem sichtbaren Teil des Raums. Das Hardwareprofil
 // kann für ganz unterschiedliche Gegenstände denselben Impuls liefern.
 const name=g.throwAim.railName||g.throwAim.name||g.throwAim.mountName||hardware[g.throwAim.type].name;
 assert.ok(name.length>1);
 assert.equal(contextAction(g).label,name);
 g.step(step,{grab:true});for(let i=0;i<90;i++)g.step(step);
 assert.equal(g.held,null);assert.equal(g.stats.finishers,0);
 assert.ok(g.stats.trapHits>0,name);
});
test('Kein Fang durch die geschlossene Trennwand oder die Decke',()=>{
 const g=new Game({level:0});
 const [x,z]=g.plan.areaGate;
 const trap=g.item({x,z:z-2,kind:'prop',type:5,trap:true,trapStyle:'press'});
 grip(g,x,z+2,0,Math.PI);
 g.throwLock=trap;assert.notEqual(aimThrow(g,Math.PI),trap);
 const deck=g.props.find(o=>o.trap&&o.deck);
 grip(g,deck.x,deck.z-1,0,0);
 g.throwLock=deck;assert.notEqual(aimThrow(g,0),deck);
});
test('Fang, Katapult und zweite Maschine bilden eine begrenzte Wurfkette',()=>{
 const g=new Game({mode:'arena'});
 g.props=[];grip(g,0,8,0,Math.PI);
 const first=g.item({kind:'prop',trap:true,trapStyle:'spring',type:9,x:0,z:4});
 const second=g.item({kind:'prop',trap:true,trapStyle:'press',type:5,x:0,z:-1});
 g.step(step,{grab:true});
 for(let i=0;i<160;i++)g.step(step);
 assert.ok(first.cooldown>0&&second.cooldown>0);
 assert.equal(g.stats.trapHits,2);assert.equal(g.stats.throwHits,1);
 assert.ok(dist(g.enemies[0],second)<3);
});
