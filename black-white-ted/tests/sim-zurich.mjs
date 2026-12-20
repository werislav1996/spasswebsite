import {playThrough} from '../tools/driver.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../combat/game.js';
import { damagePlayer } from '../combat/opponents.js';
import { dist } from '../combat/rules.js';
import { award } from '../combat/scoring.js';
import { levels } from '../levels/data.js';

const dt=1/60;
function fixture(opts={}) {
  const events=[];
  const g=new Game({level:0,hero:0,...opts},(type,data)=>events.push({type,...data}));
  g.respawn=1000;
  g.enemies=[];g.props=[];g.player.inv=0;
  const e=g.spawn(0,[0,6.35]);e.hp=e.maxHp=500;e.cooldown=1000;
  return {g,p:g.player,e,events};
}
const steps=(g,n,input={})=>{for(let i=0;i<n;i++)g.step(dt,input);};

test('Vorbereitung, genau ein Treffer im Fenster, Trefferpause und Erholung',()=>{
  const {g,e,p,events}=fixture();
  g.step(dt,{light:true});assert.equal(p.state,'light');
  for(let i=0;i<5;i++)g.step(dt);
  assert.equal(e.hp,500);assert.equal(p.move.name,'light');
  g.step(dt);assert.equal(e.hp,486);
  const stamp=p.t;
  assert.ok(g.hitstop>.03&&g.hitstop<.05);steps(g,2);
  assert.equal(stamp,p.t);
  steps(g,18);assert.equal(events.filter(ev=>ev.type==='hit').length,1);
  assert.equal(p.state,'idle');
});

test('Eingabepuffer übersteht Trefferpause, aktive Fenster treffen nicht doppelt',()=>{
  const {g,p,e}=fixture();
  g.step(dt,{light:true});steps(g,6);g.step(dt,{light:true});steps(g,12);
  assert.equal(p.chain,1);assert.equal(p.move.name,'link');
  steps(g,10);assert.ok(e.hp<486);assert.equal(g.combo,2);
});

test('Angriffsvolumen prüft Ausrichtung, Höhe und Sichtlinie',()=>{
  for(const [x,y,z] of [[0,0,10],[0,0,-6],[0,4,6]]) {
    const {g,e}=fixture({autoAim:false});
    Object.assign(e,{x,y,z});g.attack('light');g.contact(g.player);assert.equal(e.hp,500);
  }
  const {g,p,e}=fixture();
  Object.assign(p,{x:7.5,z:5});Object.assign(e,{x:7.5,z:3});
  g.attack('heavy');g.contact(p);assert.equal(e.hp,500);
});

test('Schwerer Schlag, Aufladen und Ausweichschlag sind unterscheidbar',()=>{
  const {g,p}=fixture();
  g.step(dt,{heavy:true});g.step(dt);assert.equal(p.state,'heavy');
  const a=p.move.damage;
  steps(g,46);steps(g,30,{heavy:true});g.step(dt);assert.equal(p.state,'charged');
  assert.ok(p.move.damage>a);steps(g,55);
  g.step(dt,{dodge:true});steps(g,8);g.step(dt,{light:true});assert.equal(p.state,'dash');
});

test('Aktive Parade, Ausweichschutz danach, Block und Schaden',()=>{
  const {g,p,e}=fixture();
  g.step(dt,{dodge:true});damagePlayer(g,e,10,0);
  assert.equal(p.state,'counter');assert.equal(g.stats.counters,1);assert.equal(p.hp,p.maxHp);
  steps(g,45);g.step(dt,{dodge:true});steps(g,11);
  damagePlayer(g,e,10,0);assert.equal(g.stats.counters,1);assert.equal(p.hp,p.maxHp);
  steps(g,28,{block:true});e.z=p.z-1;p.yaw=Math.PI;
  damagePlayer(g,e,10,0);assert.equal(p.hp,p.maxHp-2);
  steps(g,22);damagePlayer(g,e,10,0);damagePlayer(g,e,10,0);assert.equal(p.hp,p.maxHp-12);
});

test('Stil fällt bei Inaktivität. Wiederholung < Wechsel. Kein Score für Luftschläge.',()=>{
  const {g}=fixture();g.enemies=[];
  steps(g,60,{light:true});assert.equal(g.score,0);
  award(g,'base',100);const first=g.score;award(g,'base',100);
  assert.ok(g.score-first<first);const old=g.score;award(g,'other',100);assert.ok(g.score-old>first);
  for(let i=0;i<16;i++)award(g,'action'+i,100);
  assert.equal(g.rank,6);assert.equal(g.stats.creative,1);
  steps(g,60*30);assert.equal(g.combo,0);assert.equal(g.rank,0);
});

test('Waffe nur bei Kontakt verbrauchen, Station und Tore reagieren auf erreichte Punkte',()=>{
  const {g,p,e}=fixture();g.equip(1);p.durability=1;e.z=-5;
  g.attack('light');g.contact(p);assert.equal(p.durability,1);
  e.z=6.7;g.contact(p);assert.equal(p.weapon,-1);
  assert.ok(!g.floor.open);award(g,'sample',51000);
  g.step(dt);assert.equal(g.unlocked,0);assert.equal(g.bossReady,false);
  // Die Punkte reichen bereits. Jede neue Regieaufgabe braucht eigene Kontakte.
  for(let j=0;j<5;j++){
    const {limit}=g.objective;
    for(let i=0;i<limit;i++){
      const body=g.spawn(0,[0,5]);g.strike(body,'light',200,0,0,.2,0);
    }
    steps(g,10);assert.equal(g.unlocked,j);
    // Nur in diesem isolierten Schwelltest die Ortsbedingung separat bestätigen.
    g.district.cleared=true;steps(g,1);assert.equal(g.unlocked,j+1);
  }
  assert.ok(!g.bossReady&&g.floor.open);
  const resume=new Game({checkpoint:g.checkpoint});assert.ok(resume.bossReady);
});

test('Griff, Tragen, gerichteter Wurf, Wandabprall und begrenzte Kinetik',()=>{
  const {g,p,e}=fixture();
  g.step(dt,{grab:true});steps(g,15);assert.equal(e.state,'held');assert.equal(p.state,'carry');
  g.step(dt,{grab:true,x:0,z:1});assert.equal(e.state,'thrown');
  steps(g,120);assert.equal(g.stats.throws,1);
  assert.ok(e.hp<500 && Number.isFinite(e.y)&&e.z<=levels[0].bounds[3]&&e.y>=g.floor.height(e));
});

test('Prop-Ketten treffen nur aktive Gegner und geben während des Abklingens keine Zweitwertung',()=>{
  const {g,p,e}=fixture();e.x=1.7;e.z=p.z;
  g.item({kind:'prop',type:11,x:p.x-.8,z:p.z});g.item({kind:'prop',type:1,x:p.x-2,z:p.z});
  g.step(dt,{grab:true});
  assert.ok(g.stats.props===2&&g.score>0);const score=g.score;
  steps(g,28);g.step(dt,{grab:true});assert.equal(g.score,score);
});

test('Schwellen, beide Bossphasen, Abschluss und Einmaligkeit bei normalen Eingaben',()=>{
  let ends=0,phase2=false;
  const g=new Game({},(type,d)=>{if(type==='end')ends++;if(type==='phase'&&d.phase===2)phase2=true;});
  assert.equal(playThrough(g,'high'),'');
  assert.equal(g.unlocked,5);assert.ok(phase2);assert.equal(g.phase,'win');assert.equal(g.stats.bosses,1);
  steps(g,20,{boss:true});assert.equal(ends,1);
});

test('Beide Zürcher Aufgaben erreichen Gold mit realen Eingaben, Zeit und Steuerung',()=>{
  for(let index=0;index<2;index++){
    const g=new Game({mode:'challenge',challenge:index});
    for(let i=0;i<60*31&&g.phase==='play';i++){
      const next=g.challenge.next,p=g.player;
      if(next){const d=Math.max(.01,dist(next,p));g.step(dt,{x:(next.x-p.x)/d,z:(next.z-p.z)/d});}
      else g.step(dt,{grab:i%10===0});
    }
    assert.equal(g.medals[index],3);assert.equal(g.phase,'win');
  }
});
