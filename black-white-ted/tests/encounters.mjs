import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../combat/game.js';
import {tick,angle,state} from '../combat/rules.js';
import {damagePlayer} from '../combat/opponents.js';
import {bossOption,beginBossAction,stepBossAction,rememberFloor,manoeuvres} from '../combat/encounters.js';
import {danger} from '../levels/danger.js';

const dt=1/60;
function setUp(level){
 const g=new Game({level,difficulty:1,checkpoint:5});g.startBoss();
 const e=g.boss,p=g.player;
 e.phase=2;e.hp=e.maxHp*.45;e.cooldown=p.inv=0;e.attacks=1;e.secondStart=0;
 if(level===1){p.x=e.x-3;p.z=e.z+1;p.y=g.floor.height(p)}
 e.yaw=angle(e,p);e.tech='ring';e.reach=5;
 return {g,e,p};
}
function direct(g,e){
 for(let j=0;j<250&&e.variant;j++){
  tick(e,dt);tick(g.player,dt);danger(g,e,dt);stepBossAction(g,e,dt,damagePlayer);
  assert.ok(Number.isFinite(e.y)&&g.floor.free(e,.05));
  assert.ok(!e.hazard,'zweite Bodenwarnung während Manöver');
 }
 assert.equal(e.variant,null);assert.equal(e.state,'idle');assert.ok(e.exposed>0);
}
for(const [level,m] of manoeuvres.entries()){
 test(m.name+' · Stellung, Vorwarnung, fester Kontakt und Erholung',()=>{
  const {g,e}=setUp(level);
  assert.equal(bossOption(g,e),null);
  rememberFloor(g,e);
  const option=bossOption(g,e);assert.equal(option?.id,m.id);
  e.hazard={};assert.equal(bossOption(g,e),null);e.hazard=null;
  beginBossAction(g,e,option);
  assert.ok(e.cue.includes(m.tip)&&e.plan.zones.length);
  assert.equal(e.state,'windup');assert.equal(g.stats.damage,0);
  direct(g,e);
  assert.ok(g.stats.damage>0);assert.equal(e.plan,null);
  e.cooldown=0;assert.equal(bossOption(g,e),null);
  e.attacks++;assert.equal(bossOption(g,e),null);
  e.attacks++;e.cooldown=0;assert.equal(e.attacks,e.nextManoeuvre);
 });
 test(m.name+' · Ziel verlassen und Abbruch beim Phasenwechsel',()=>{
  const {g,e,p}=setUp(level);rememberFloor(g,e);
  const plan=bossOption(g,e);beginBossAction(g,e,plan);
  const old=JSON.stringify(plan.zones);
  const [x,z]=g.plan.spawn;Object.assign(p,{x,z});p.y=g.floor.height(p);
  direct(g,e);assert.equal(g.stats.damage,0);assert.equal(JSON.stringify(plan.zones),old);
  beginBossAction(g,e,plan);e.phase++;state(e,'idle');
  assert.equal(stepBossAction(g,e,dt,damagePlayer),false);assert.equal(e.variant,null);assert.equal(e.plan,null);
 });
 test(m.name+' · echter Gegnerloop wählt das Manöver und gibt die Steuerung zurück',()=>{
  const {g,e,p}=setUp(level);
  rememberFloor(g,e);e.fieldPhase=e.phase;e.fieldDelay=3;g.attackDelay=0;
  g.step(dt,{});assert.equal(e.variant,m.id);
  for(let j=0;j<260&&e.variant;j++)g.step(dt,{});
  assert.ok(!e.variant&&e.exposed>0);assert.ok(p.hp<p.maxHp,m.name);
 });
}
test('Kein Echo ohne alte Fläche und keine Schrottangel mit belegten Geräten',()=>{
 for(const i of [1,7]){
  const {g,e}=setUp(i);rememberFloor(g,e);e.lastFloor=null;
  for(const o of g.props)if(o.trap)o.cooldown=3;
  assert.equal(bossOption(g,e),null);
 }
});
