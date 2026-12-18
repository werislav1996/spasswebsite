import test from 'node:test';
import assert from 'node:assert/strict';
import {create,launch,action,tick,DT} from '../engine.js';
import {profile,settle} from '../progress.js';
import {decode} from '../storage.js';
import {spawn} from '../director.js';
import {combat,build,improve,power,take,buildingPower,buildingRange} from '../combat.js';
import {condition,buildView} from '../views.js';

function launchTed(weapon) {
  const p=profile();
  p.chars=[0,1,2,3];
  p.nodes=[10,11,12,13,14,15,16,17,18];
  const s=create({char:3,weapon,seed:7102},p);
  launch(s);
  assert.equal(s.weapons[0].type,weapon);
  const e=spawn(s,0,255,70);
  e.max=e.hp=1e5;
  action(s,'skill');
  return {p,s};
}
for(const weapon of [2,10,18])test('Ted und Staffel · Startwaffe '+weapon,()=>{
  const {s,p}=launchTed(weapon);
  assert.equal(s.hero.special,8);
  const cooldown=s.hero.cool;
  tick(s);
  assert.equal(s.drones.length,weapon===18?4:3);
  assert.equal(s.weapons.length,1);assert.equal(s.weapons[0].type,weapon);
  const muzzle=s.fx.filter(f=>f.kind==='shot');
  assert.equal(muzzle.filter(f=>f.type===18).length,s.drones.length);
  if(weapon!==18) {
    assert.equal(s.hero.weapon,weapon);
    const flash=muzzle.find(f=>f.type===weapon);
    assert.ok(flash.hand&&flash.owner===-1&&flash.angle===s.hero.angle);
    assert.ok(Math.abs(Math.hypot(flash.x-flash.originX,flash.y-flash.originY)-20)<.001);
    assert.ok(s.hero.squadCd>0);
  }
  action(s,'skill');
  assert.ok(s.hero.cool<cooldown);
  settle(p,s);
  const restored=decode(JSON.stringify(p)).run;
  assert.deepEqual(restored.fx,s.fx);
  assert.equal(restored.hero.squadCd,s.hero.squadCd);
  for(let i=0;i<23;i++){tick(s);tick(restored);}
  assert.deepEqual(restored.stats.damage,s.stats.damage);
  assert.equal(restored.seed,s.seed);
  assert.deepEqual(restored.shots,s.shots);
  assert.ok((weapon===18?s.stats.damage.w18:s.stats.damage.skill)>0);
  s.hero.special=DT*.5;
  tick(s);
  assert.equal(s.drones.length,weapon===18?1:0);
  assert.equal(s.hero.squadCd,undefined);
  action(s,'skill');assert.equal(s.hero.special,0);
});
test('Die Staffel benötigt keinen Platz und verdoppelt sich beim Erwerb der Kampfdrohne nicht',()=>{
  const {s}=launchTed(10);s.auto=false;
  for(const type of [1,2,3,4])assert.ok(take(s,{kind:'weapon',type,rarity:0}));
  tick(s);assert.equal(s.drones.length,3);
  assert.ok(take(s,{kind:'weapon',type:18,rarity:0}));
  tick(s);
  assert.equal(s.drones.length,4);
  assert.equal(s.hero.squadCd,undefined);
  const {s:full}=launchTed(2);
  for(const type of [1,3,4,5,7])assert.ok(take(full,{kind:'weapon',type,rarity:0}));
  tick(full);assert.equal(full.weapons.length,6);assert.equal(full.drones.length,3);
});
test('Zwei Schildfelder wirken voll auf den Kern. Die Figur erhält nur das stärkste Feld zur Hälfte',()=>{
  const s=create();s.scrap=5000;s.mapPower=20;
  const weak=build(s,13,0,128),strong=build(s,13,128,0);
  assert.ok(weak&&strong);weak.ready=strong.ready=0;
  assert.ok(improve(s,strong));
  weak.service=strong.service=.01;
  combat(s,DT);
  assert.equal(s.hero.shield,3);
  assert.equal(s.core.shield,10);
  weak.service=.01;combat(s,DT);assert.equal(s.hero.shield,3);
  for(let n=0;n<211;n++)combat(s,DT);
  assert.equal(s.hero.shield,18);
  assert.equal(s.core.shield,36);
  s.hero.maxShield=35;s.hero.shield=39;strong.service=.01;
  combat(s,DT);assert.equal(s.hero.shield,39);
  s.hero.shield=34;strong.service=.01;combat(s,DT);
  assert.equal(s.hero.shield,35);
  s.hero.shield=0;strong.disabled=2;weak.service=.01;combat(s,DT);
  assert.equal(s.hero.shield,2);
});
test('Bauleiste, Auswahl, Radius und Netz zeigen auch nach Forschung dieselben Werte',()=>{
  const s=create();s.scrap=9999;
  Object.assign(s.mods,{towerRange:.2,efficiency:.15,energy:.25});
  const preview=type=>buildView(s,{type,group:1,ghost:{reason:''}});
  assert.match(preview(7),/503 m · −3.4 Strom/);
  assert.match(preview(12),/\+10 Strom/);
  const plant=build(s,12,0,128),laser=build(s,7,128,0);
  assert.ok(plant&&laser);plant.ready=laser.ready=0;power(s);
  assert.equal(s.power,10);
  assert.equal(s.used,3.4);
  assert.ok(improve(s,laser));assert.ok(improve(s,plant));
  assert.equal(plant.level,2);
  assert.equal(s.power,buildingPower(s,12,2));
  assert.equal(laser.range,buildingRange(s,7,2));
  assert.ok(condition(s,laser).includes(laser.range+' m'));
  assert.ok(condition(s,plant).includes('+15 Strom'));
  s.blackout=5;power(s);
  assert.match(condition(s,plant),/0 Strom · Stromausfall/);
  assert.match(condition(s,laser),/Stromausfall/);
});
