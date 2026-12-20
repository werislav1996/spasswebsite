import {playThrough} from '../tools/driver.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {Game,heroes,enemies,weapons,challenges} from '../combat/game.js';
import {dist,state} from '../combat/rules.js';
import {activate} from '../combat/props.js';
import {levels,propTypes} from '../levels/data.js';

const dt=1/60;
const direction=(a,b)=>{const r=Math.max(.01,dist(a,b));return {x:(b.x-a.x)/r,z:(b.z-a.z)/r};};

function trialControls(g,i) {
  const c=g.challenge,p=g.player,n=c.next,o=c.toolItem;
  const move=x=>x?direction(p,x):{};
  const edge=i%2===0;
  switch(c.rule){
    case 'slalom':case 'belt':case 'chair':return move(n);
    case 'bowl':return {grab:i%10===0};
    case 'crane':case 'stack':return {grab:Math.abs(c.hook.x-n.x)<.36&&c.delay<=0&&edge};
    case 'sign':return {grab:!(c.flight>0)&&(c.charge||0)<dist(p,c.target)-.1};
    case 'barrier':return {...move(n),heavy:edge&&dist(p,n)<2.35&&c.delay<=0};
    case 'shop':{
      const next=c.packages.find(a=>a.active);
      return {...move(next||n),grab:!next&&edge};
    }
    case 'jackpot':return {...move(o),light:n.active&&edge&&c.delay<=0};
    case 'trampoline':return {...move(n),light:edge&&p.y>g.floor.height(p)+1.3};
    case 'cars':return {...move(o),dodge:edge&&dist(p,o)<2.3};
    case 'grate':return {...move(n),dodge:edge&&n.active&&dist(p,n)<2.2};
    case 'code':case 'copy':return {...move(o),[c.order[c.key]]:edge&&dist(p,o)<2.3&&c.delay<=0};
    case 'carry':return {...move(c.cargo?n:c.box),grab:edge&&!c.cargo};
    default:throw Error(c.rule);
  }
}
for(let j=0;j<16;j++) {
  const level=j>>1,challenge=j%2;
  test('Gold und Leerlauf · '+challenges[level][challenge].name,t=>{
    const opts={level,mode:'challenge',challenge};
    const g=new Game(opts),idle=new Game(opts);
    for(let i=0;i<60*36&&g.phase==='play';i++){
      g.step(dt,trialControls(g,i));idle.step(dt,{});
    }
    t.diagnostic(g.challenge.points+' Punkte bei Gold ab '+g.challenge.targets[2]);
    assert.equal(idle.phase,'loss');assert.equal(idle.score,0);
    assert.equal(g.phase,'win');assert.equal(g.medals[challenge],3);
  });
}

function auto(g,i,style='active'){
  const e=g.target,p=g.player,d=e?dist(p,e):0;
  const dodge=style==='active'&&g.enemies.some(o=>o.state==='windup'&&o.t+dt*3>=o.duration&&o.t<o.duration&&dist(o,p)<=o.reach+.2);
  return {light:style!=='heavy'&&!dodge,heavy:style==='heavy'||(style==='active'&&i%81===0),
    dodge,...(d>1.8?direction(p,e):{}),special:style==='active'&&p.energy===100&&d<5,boss:g.bossReady};
}
for(let hero=0;hero<4;hero++)test(heroes[hero].name+' erreicht und besiegt alle acht Bosse im Normalbetrieb',t=>{
  const times=[];
  for(let level=0;level<8;level++){
    const phases=[],g=new Game({hero,level,difficulty:1},(name,d)=>{if(name==='phase')phases.push(d.phase);});
    assert.equal(playThrough(g),'',g.plan.name+' · Fortschritt');
    times.push(Math.round(g.time));
    assert.equal(g.phase,'win',g.plan.name+' · '+g.score);
    assert.equal(g.stats.bosses,1);assert.equal(g.unlocked,5);
    assert.deepEqual(phases,level===7?[2,3]:[2]);
  }
  t.diagnostic('Simulationssekunden je Bezirk '+times.join(', '));
});

test('Jeder Waffentyp hat Kontakt, Haltbarkeit und ein eigenes Aktionsprofil',()=>{
  assert.equal(weapons.length,24);assert.equal(new Set(weapons.map(x=>x.effect)).size,24);
  for(let weapon=0;weapon<24;weapon++){
    const g=new Game({mode:'sandbox',weapon});const e=g.enemies[0];
    e.x=g.player.x;e.z=g.player.z-1.72;e.y=g.floor.height(e);e.hp=e.maxHp=1000;
    const charge=g.player.durability;
    for(let i=0;i<18;i++)g.step(dt,{light:i===0});
    assert.equal(g.player.durability,charge-1,weapons[weapon].name);
    assert.ok(g.score>0&&e.hp<1000,weapons[weapon].name);
  }
});
test('Alle 54 Kulissentypen abgedeckt, im Raum aktiv und auf Abklingzeit',()=>{
  const seen=new Set(levels.flatMap(x=>x.items.filter(y=>y.kind==='prop').map(v=>v.type)));
  assert.equal(seen.size,propTypes.length);assert.ok(seen.size>=50);
  for(const prop of seen){
    const g=new Game();g.props=[];g.enemies=[];g.player.hp-=50;
    const {x,z}=g.player,e=g.spawn(0,[x,z-2]),o=g.item({x,z:z-1,kind:'prop',type:prop});
    activate(g,o,Math.PI);assert.ok(o.cooldown>0);
    for(let i=0;i<12;i++)g.step(dt,{});
    assert.ok(e.hp<e.maxHp||g.player.hp>g.player.maxHp-50,propTypes[prop].name);
  }
});
test('Alle 16 Gegner greifen erreichbar an, auch Unterstützer ohne Partner',()=>{
  assert.equal(enemies.length,16);
  for(let enemy=0;enemy<16;enemy++){
    const g=new Game({enemy,mode:'sandbox'});let told=false;
    for(let i=0;i<60*20&&!g.stats.damage;i++){
      g.step(dt,{});if(g.enemies[0].state==='windup')told=true;
    }
    assert.ok(told&&g.stats.damage>0,enemies[enemy].name);
  }
});
test('Zeitende, Endloswahl, Arenawellen und Boss Rush',()=>{
  for(const mode of ['time','endless','arena','rush']) {
    let choices=0;const g=new Game({mode,difficulty:0});
    for(let i=0;i<60*220&&!['loss','win'].includes(g.phase);i++) {
      g.step(dt,auto(g,i));
      if(g.phase==='choose'){
        assert.equal(new Set(g.options).size,3);
        g.choose(i%3);choices++;if(choices===3)break;
      }
      if(mode==='arena'&&g.wave>=4)break;
    }
    if(mode==='endless')assert.equal(choices,3);
    if(mode==='arena')assert.equal(g.wave,4);
    if(mode==='rush'){assert.equal(g.stats.bosses,8);assert.equal(g.phase,'win');}
    if(mode==='time'){assert.equal(g.phase,'win');assert.equal(g.remaining,0);}
  }
});
test('Gebremste Ragdolls haben höchstens vier aktive Gelenksätze, Treffer sprengen keine Grenze',()=>{
  const g=new Game();
  g.enemies=[];
  for(let i=0;i<6;i++){
    const e=g.spawn(0,[i,4]);state(e,'thrown',.95);e.collided=new Set();e.vx=8;e.vy=9;e.vz=-4;
  }
  for(let i=0;i<150;i++){
    g.step(dt,{});assert.ok(g.enemies.filter(e=>e.rag).length<=4);
    for(const e of g.enemies) {
      assert.ok(e.y>=g.floor.height(e)-.001);
      if(e.rag)assert.ok(e.rag.points.every(p=>[p.x,p.y,p.z,p.vx,p.vy,p.vz].every(Number.isFinite)));
    }
  }
});


test('Schnell oder Schwer ohne Bewegung überspringen keine Zürcher Ortsziele.',t=>{
  for(const style of ['light','heavy']){
    const runs=[];
    for(const difficulty of [1,3]){
      const g=new Game({difficulty});let unlocked=0;
      for(let i=0;i<60*130&&g.phase==='play';i++){
        g.step(dt,{[style]:true,boss:g.bossReady});
        if(!unlocked&&g.bossReady)unlocked=Math.round(g.time);
      }
      assert.equal(unlocked,0);assert.equal(g.unlocked,0);assert.notEqual(g.phase,'win');
      if(difficulty===3)assert.equal(g.phase,'loss');
      runs.push([unlocked,Math.round(g.time),g.player.hp].join('/'));
    }
    t.diagnostic(style+' · Schwelle/Ende/Restleben je Stufe '+runs.join(', '));
  }
});
test('Echtes Wiederholen der Sonderaufgabe vergibt nur höhere Medaillen erneut. Gerät und Position bleiben erhalten.',()=>{
  const g=new Game({checkpoint:4});g.equip(3);const p=g.player;
  const original=[p.x,p.z,p.weapon,p.durability];
  const before=g.score;
  for(let run=0;run<2;run++){
    g.step(dt,{challenge1:true});
    for(let i=0;i<60*26&&g.challenge;i++)g.step(dt,trialControls(g,i));
    assert.equal(g.challenge,null);assert.equal(g.medals[0],3);
    assert.deepEqual([p.x,p.z,p.weapon,p.durability],original);assert.equal(g.score,before+6000);
  }
});
test('Keine doppelte Abrechnung von Sonderpulsen oder nach dem Sieg',()=>{
  for(let hero=0;hero<4;hero++){
    const g=new Game({hero,mode:'sandbox'}),p=g.player,e=g.enemies[0];
    g.props=[];g.respawn=1000;p.weapon=-1;p.energy=100;
    Object.assign(e,{hp:3000,maxHp:3000,x:p.x,z:p.z-1.7,cooldown:10});
    g.step(dt,{special:true});
    for(let i=0;i<110;i++)g.step(dt,{});
    assert.equal(g.stats.specials,1);assert.equal(g.combo,[1,4,3,2][hero],heroes[hero].name);
  }
});
test('Sperrtor bleibt geschlossen, jeder Bossplatz und jeder Neustart sind begehbar',()=>{
  for(let level=0;level<levels.length;level++){
    const g=new Game({level});const [x,z]=g.plan.areaGate;
    assert.equal(g.floor.free({x,z}),false);
    g.step(dt,{boss:true,challenge1:true,challenge2:true});
    assert.equal(g.boss,null);assert.equal(g.challenge,null);
    const saved=new Game({level,checkpoint:5});
    assert.equal(saved.floor.free({x,z}),true);
    saved.step(dt,{boss:true});
    assert.ok(saved.boss&&saved.floor.free(saved.player,.45)&&saved.floor.free(saved.boss,.8));
    assert.ok(saved.floor.clear(saved.player,saved.boss));
  }
});
