import {test} from 'node:test';
import assert from 'node:assert/strict';
import {create,DT,launch,tick} from '../engine.js';
import {director} from '../director.js';
import {spawnDue} from '../waves.js';
import {enemies,waves} from '../threats.js';
import {build} from '../fortress.js';
import {angle,dist} from '../common.js';
import {maps,blocked,clearLine,lineBlocker} from '../maps.js';
import {profile,settle} from '../progress.js';
import {decode} from '../storage.js';

function assault(map,diff=1,seed=1729){
  const s=create({map,diff,seed});
  s.wave=map===0?13:17;s.completed=s.wave-1;s.auto=false;
  launch(s);
  return s;
}

test('Beide Eröffnungen verlegen bezahlte Einheiten und lassen den Wellenplan stehen',()=>{
  for(const map of [0,3])for(let diff=0;diff<5;diff++)for(const seed of [1729,1827,20264692,83610947]){
    const s=assault(map,diff,seed),d=s.director;
    assert.deepEqual(d,assault(map,diff,seed).director);
    assert.deepEqual(waves[s.wave-1].types,map===0?[2,2,4,6,1]:[7,8,3,4,5]);
    const cost=d.queue.reduce((sum,q)=>sum+enemies[q.type].cost*(q.elite?1.65:1),0);
    assert.ok(Math.abs(cost-d.spent)<1e-8&&cost<=d.budget+1e-8);
    assert.ok(d.queue.every((q,i)=>maps[map].spawns[q.lane]&&q.at<=d.duration&&(!i||q.at>=d.queue[i-1].at)));
    if(map===0)assert.equal(d.queue.filter(q=>q.lane===0&&q.at<6.5).length,1);
    const entry=maps[map].spawns[map===0?2:1];
    spawnDue(s);
    assert.equal(s.enemies[0].type,4);
    assert.deepEqual([s.enemies[0].x,s.enemies[0].y],entry);
    const near=assault(map,diff,seed);
    [near.hero.x,near.hero.y]=entry;
    spawnDue(near);
    assert.ok(dist(near.hero,near.enemies[0])>210);
  }
});

test('Westbrücke zuerst unter Schild, freie Südwestbrücke und Vorwarnung im Osten',()=>{
  for(const diff of [0,1,4]){
    const s=assault(0,diff),q=s.director.queue;
    assert.ok(!q.some(a=>a.lane===5&&a.at<9));
    const west=q.filter(a=>a.lane===2&&a.at<6);
    assert.deepEqual(west.map(a=>a.type),[4,2,2]);
    const sprinter=q.find(a=>a.lane===0);
    assert.equal(sprinter.type,1);
    for(let i=0;i<120;i++)director(s,DT);
    assert.match(s.mapWarning,/Sprinter.*Osten/);
    assert.ok(sprinter.at-s.director.time>1.5);
    for(let i=120;i<195;i++)director(s,DT);
    const [lead,first,second]=west.map(a=>s.enemies[q.indexOf(a)]);
    assert.ok(dist(lead,{x:-470,y:75})<70);
    assert.ok(lead.x>first.x&&first.x>second.x);
    assert.ok(s.enemies[q.indexOf(sprinter)].x>700);
  }
});

test('Industriegebiet 13: an den Containern ins Heck wechseln, Schrottsalve in der Dampfpause',()=>{
  const s=assault(3);
  Object.assign(s.hero,{x:402,y:-129});
  for(let i=0;i<195;i++)tick(s,{},DT);
  const [shield,shooter]=s.enemies;
  assert.equal(shooter.type,5);
  assert.equal(lineBlocker(s,s.hero,shield)?.kind,'container');
  for(let i=0;i<15;i++)tick(s,{x:1,y:0},DT);
  assert.ok(clearLine(s,s.hero,shield)&&Math.cos(angle(shield,s.hero)-shield.angle)<0);
  assert.equal(s.hero.hp,s.hero.max);
  let crossing=false;
  for(let i=0;i<150;i++){
    tick(s,{},DT);
    if(s.hazards.some(h=>h.owner===shooter.id&&h.projectile&&Math.abs(h.y-162)<6)){
      assert.ok(!s.hazards.some(h=>h.kind==='Dampf'&&h.active));
      crossing=true;
    }
  }
  assert.ok(crossing);
});

test('Beide Schildträger erreichen den Kern auch nach dem Durchbruch durch eine Mauer',()=>{
  for(const map of [0,3])for(const defended of [false,true]){
    const s=assault(map);
    Object.assign(s.hero,{x:900,y:900});
    const wall=defended&&build(s,0,map===0?-320:128,0);
    if(defended)assert.ok(wall);
    spawnDue(s);
    // Nur den ersten Anmarsch verfolgen, ohne Beschleunigung im Schlussangriff.
    s.director.remaining=0;s.director.duration=100;
    const lead=s.enemies[0];
    for(let i=0;i<2400&&s.core.hp===s.core.max;i++){
      director(s,DT);
      assert.ok(!lead.relocate&&!blocked(s,lead.x,lead.y,lead.r));
    }
    if(defended)assert.equal(wall.hp,0);
    assert.ok(s.core.hp<s.core.max);
  }
});

test('Ein v2-Spielstand setzt die Aufstellung und die ausstehenden Hinweise unverändert fort',()=>{
  for(const map of [0,3]){
    const s=assault(map),p=profile();
    for(let i=0;i<105;i++)tick(s,{},DT);
    settle(p,s);
    const copy=decode(JSON.stringify(p)).run;
    for(let i=0;i<90;i++){tick(s,{},DT);tick(copy,{},DT);}
    assert.deepEqual(copy,JSON.parse(JSON.stringify(s)));
  }
});
