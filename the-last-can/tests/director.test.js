import {test} from 'node:test';
import assert from 'node:assert/strict';
import {create,DT} from '../engine.js';
import {dist,indexEnemies} from '../common.js';
import {build,power,strike} from '../combat.js';
import {maps,blocked,clearLine} from '../maps.js';
import {spawnDue} from '../waves.js';
import {startWave,spawn,director,enemies,bosses,waves} from '../director.js';
import {breakCover} from '../hazards.js';

function arena(map=0,wave=1,diff=1){
  const s=create({map,diff,silent:true,seed:283947});
  s.phase='fight';s.wave=wave;
  startWave(s);
  s.director.remaining=0;s.director.duration=100;
  return s;
}
function run(s,seconds,check=()=>{}){
  for(let i=0;i<Math.round(seconds/DT);i++){
    indexEnemies(s);s.time+=DT;s.elapsed+=DT;director(s,DT);check(s);
  }
}

test('Alle Feldzüge planen Wellen 1–50, alle Rosterkosten und Bossfenster',()=>{
  const regular=new Set(),chief=new Set();
  assert.equal(waves.length,50);
  for(let map=0;map<6;map++){
    const s=arena(map);
    assert.ok(!blocked(s,100,70,15));
    for(let w=1;w<=50;w++){
      s.wave=w;startWave(s);
      const d=s.director;
      assert.ok(d.spent<=d.budget+1e-8&&d.spent>d.budget-7);
      assert.equal(d.remaining,d.queue.length);
      assert.equal(d.boss!==null,w%10===0);
      if(w===50)assert.equal(d.boss,9);
      if(d.boss!==null)chief.add(d.boss);
      for(const q of d.queue){
        assert.ok(q.at>=0&&q.at<=d.duration);
        assert.ok(maps[map].spawns[q.lane]);
        regular.add(q.type);
      }
    }
  }
  assert.equal(regular.size,24);
  assert.equal(chief.size,10);
});
test('Gefahrenbudget, sichere Spawns, Wiederholbarkeit und wechselnder Endlosdruck',()=>{
  for(let map=0;map<6;map++){
    const s=arena(map);
    for(let w of [1,5,25,50,51,55,60,75,100]){
      s.wave=w;s.enemies=[];
      const copy=structuredClone(s);
      startWave(s);startWave(copy);
      assert.deepEqual(s.director,copy.director);
      if(w>50)assert.ok(s.director.modifier);
      if(w===60)assert.equal(s.director.queue.filter(e=>e.boss!=null).length,2);
      const [x,y]=maps[map].spawns[s.director.queue[0].lane];
      Object.assign(s.hero,{x,y});
      s.director.time=100;spawnDue(s);
      assert.equal(s.director.remaining,0);
      for(const e of s.enemies){
        assert.ok(dist(e,s.hero)>140);
        assert.ok(dist(e,s.core)>135);
      }
    }
  }
  const sizes=[0,1,2,3,4].map(diff=>arena(0,21,diff).director.budget);
  assert.deepEqual(sizes,[...new Set(sizes)].sort((a,b)=>a-b));
});
test('Alle 24 Klassen interagieren tatsächlich, kündigen Treffer an und haben Beutewerte',()=>{
  assert.equal(enemies.length,24);
  for(let i=0;i<enemies.length;i++){
    const s=arena();
    Object.assign(s.hero,{x:-104,y:-64,hp:500,max:500});
    const e=spawn(s,i,179,0);
    assert.ok(e.xp>0&&e.scrap>0&&e.hp>0&&e.speed>0);
    const seen=new Set();
    let hitAt=0,warning=0,underground=false,hidden=false;
    run(s,12,()=>{
      if(e.underground)underground=true;
      if(e.hidden)hidden=true;
      if((s.core.hp<s.core.max||s.hero.hp<s.hero.max)&&!hitAt)hitAt=s.time;
      for(const h of s.hazards)if(h.owner===e.id){
        seen.add(h.kind);
        if(!warning&&!h.active)warning=s.time;
      }
    });
    assert.ok(seen.size>0,e.name+' ohne Aktion');
    assert.ok(hitAt>0&&warning>0&&hitAt>warning+.2,e.name+' trifft ohne Vorlauf oder gar nicht');
    if(i===6)assert.equal(e.hp,0);
    if(i===9)assert.ok(underground&&!e.underground);
    if(i===15)assert.ok(hidden&&!e.hidden);
    if(i===18)assert.ok(s.enemies.some(a=>a.summoned&&!a.xp&&!a.scrap));
    if(i===19)assert.ok(e.jumped);
  }
});
test('Heilung, Tempo, Schutzfeld und Radar wirken auf echte Einheiten',()=>{
  for(const type of [10,11,21]){
    const s=arena();
    const e=spawn(s,0,234,10);
    e.hp=4;
    const support=spawn(s,type,221,16);
    support.support=0;
    run(s,.1);
    if(type===10)assert.ok(e.hp>4);
    if(type===11)assert.ok(e.buff>1);
    if(type===21)assert.ok(e.shield>0);
  }
  const s=arena(4);
  s.scrap=999;
  const radar=build(s,17,128,0);
  assert.ok(radar);
  const e=spawn(s,15,411,0);
  run(s,.1);
  assert.ok(e.hidden);
  radar.ready=0;s.mapPower=9;power(s);
  run(s,.1);
  assert.ok(!e.hidden);
});
test('Frontschutz und Schwachstelle wechseln mit dem Winkel',()=>{
  for(const [type,boss] of [[4,null],[20,null],[0,5]]){
    const s=arena(0,40),e=spawn(s,type,240,0,false,boss);
    s.mods.crit=-1;
    const front=strike(s,e,25,'w0',s.core);
    const rear=strike(s,e,25,'w0',{x:350,y:0});
    assert.ok(front<rear);
  }
});
test('Eine Mauer stoppt Läufer, eine Drohne überfliegt ihn, Deckung verschwindet unmittelbar',()=>{
  const s=arena();
  s.scrap=1000;
  Object.assign(s.hero,{x:-145,y:113});
  const wall=build(s,0,128,0);
  assert.ok(wall);
  spawn(s,0,263,0);
  run(s,4);
  assert.ok(wall.hp<wall.max);
  assert.equal(s.core.hp,s.core.max);
  s.enemies=[];s.hazards=[];
  const air=spawn(s,7,331,0);
  run(s,5);
  assert.ok(air.x<250&&s.core.hp<s.core.max);
  const p=s.props.find(o=>o.kind==='hay'&&o.x===229);
  const a={x:p.x,y:p.y-32},b={x:p.x,y:p.y+32};
  assert.ok(!clearLine(s,a,b)&&blocked(s,p.x,p.y,1));
  breakCover(s,p,p.hp);
  assert.ok(clearLine(s,a,b)&&!blocked(s,p.x,p.y,1));
});
test('Zehn Bosse, unterscheidbare Angriffe, Übergänge, Seitenmodule und Kern',()=>{
  assert.equal(bosses.length,10);
  for(let i=0;i<10;i++){
    const s=arena(0,50);
    s.debug=s.god=true;
    const boss=spawn(s,0,238,0,false,i);
    const seen=new Set();
    const collect=()=>{
      for(const h of s.hazards)if(h.owner===boss.id)seen.add((h.projectile?'Geschoss ':'Zone ')+h.kind);
      if(s.enemies.some(a=>a.summoned))seen.add('Nachschub');
    };
    run(s,10,collect);
    assert.equal(boss.phase,1);
    if(i===3||i===8){
      assert.ok(boss.parts>0&&boss.armor>0);
      for(const part of s.enemies.filter(a=>a.parent===boss.id))part.hp=0;
    }
    boss.hp=boss.max*.61;
    run(s,9,collect);
    assert.equal(boss.phase,2);
    if(i===3||i===8)assert.equal(boss.armor,0);
    boss.hp=boss.max*.22;
    run(s,9,collect);
    assert.equal(boss.phase,3);
    assert.ok(seen.size>=3,boss.name+' '+[...seen].join('/'));
    if(i===9)assert.ok(!boss.front&&seen.has('Zone Schneidrad')&&seen.has('Zone Überhitzung'));
  }
});
test('Geometrie und Sonderregeln des Geländes werden im laufenden Kampf verwendet',()=>{
  const alpine=arena(2),mill=arena(3),zone=arena(5);
  assert.ok(blocked(alpine,-390,-562,30));
  run(alpine,4);
  assert.ok(alpine.hazards.some(h=>h.kind==='Lawine'&&!h.active));
  assert.equal(alpine.core.hp,alpine.core.max);
  Object.assign(mill.hero,{x:-50,y:-174});
  run(mill,.5);assert.ok(mill.hero.x>-25);
  assert.ok(mill.mapPower>0);
  run(mill,3.5);
  assert.ok(mill.hazards.some(h=>h.kind==='Dampf'));
  run(zone,4);
  assert.ok(zone.mapWarning&&zone.hazards.some(h=>h.kind==='Portal'));
  run(zone,2);
  assert.equal(zone.portal,5);
  assert.ok(zone.props.some(p=>p.open));
});
test('Angriffswege sämtlicher Karteneingänge führen bis zum Ziel',()=>{
  for(const [m,map] of maps.entries())for(const [x,y] of map.spawns){
    const s=arena(m);
    Object.assign(s.hero,{x:920,y:930});
    const e=spawn(s,0,x,y);
    run(s,37);
    assert.ok(s.core.hp<s.core.max,map.name+' '+x+'/'+y+' → '+e.x+'/'+e.y);
  }
});

test('Kein endloses Schiessen aus der Deckung auf eine reparierte Vorpostenlinie',()=>{
  const s=arena();
  s.director.duration=1;
  s.scrap=1000;
  const gate=build(s,1,0,-256);
  assert.ok(gate);
  const shooter=spawn(s,5,-54,-532);
  run(s,4,()=>{gate.hp=gate.max});
  assert.ok(shooter.cycle>=1&&shooter.y<-450);
  run(s,11,()=>{gate.hp=gate.max});
  assert.ok(s.director.push&&shooter.y>-355&&!shooter.hidden);
  assert.ok(s.core.hp<s.core.max||dist(shooter,gate)<gate.r+shooter.r+8);
});
test('Ein getarnter Jäger verrät sich auch bei einem Angriff auf ein Hindernis',()=>{
  const s=arena(5);
  Object.assign(s.hero,{x:373,y:-19});
  s.scrap=1000;
  const wall=build(s,0,0,-256);
  assert.ok(wall);
  const hunter=spawn(s,15,-10,-305);
  let attacks=0;
  run(s,3,()=>{
    if(hunter.windup>0){
      attacks++;
      assert.equal(hunter.hidden,false);
    }
  });
  assert.ok(attacks>0&&wall.hp<wall.max);
});
test('Eingefrorener Angreifer bricht seine begonnene Ramme ab',()=>{
  const s=arena();
  Object.assign(s.hero,{x:-346,y:125});
  const ram=spawn(s,17,221,0);
  ram.cd=0;
  run(s,.18);
  assert.ok(s.hazards.some(h=>h.kind==='Ramme'&&!h.active));
  ram.freeze=1.4;
  run(s,1.18);
  assert.equal(s.core.hp,s.core.max);
  assert.equal(s.hazards.length,0);
});
test('Laden während einer Bossattacke führt zum gleichen weiteren Ablauf',()=>{
  const s=arena(1,30);
  s.debug=s.god=true;
  const e=spawn(s,0,250,0,false,0);
  run(s,.83);
  assert.ok(e.windup>0&&e.volley);
  const copy=JSON.parse(JSON.stringify(s));
  run(s,10);run(copy,10);
  assert.deepEqual(JSON.parse(JSON.stringify(s)),JSON.parse(JSON.stringify(copy)));
});

test('Elite-Belagerer aus dem Nordwesten pendelt nicht zwischen den Tannen',()=>{
  // Regression aus Durchlauf 46, Seed 20270096, Black Forest, Welle 19.
  const s=arena(4,19);
  s.director.duration=0;
  Object.assign(s.hero,{x:-164.68,y:37.53});
  const siege=spawn(s,8,-348.151,-370.543,true);
  siege.detour=.45333;
  run(s,25);
  assert.ok(siege.cycle>0&&dist(siege,s.core)<190);
});
test('Alle Eliteklassen erreichen von jeder der 37 Achsen ein Angriffsziel',()=>{
  for(const [m,map] of maps.entries())for(const [x,y] of map.spawns)for(let type=0;type<enemies.length;type++){
    const s=arena(m,29);
    s.director.duration=0;
    Object.assign(s.hero,{x:900,y:925});
    const e=spawn(s,type,x,y,true);
    for(let i=0;i<1800&&!e.cycle&&e.hp>0;i++){
      s.time+=DT;
      director(s,DT);
    }
    assert.ok(e.cycle>0||e.hp<=0,map.name+' · '+e.name+' ab '+x+'/'+y);
  }
});
