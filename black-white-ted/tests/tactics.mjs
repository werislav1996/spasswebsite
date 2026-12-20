import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,enemies} from '../combat/game.js';
import {state,tick,dist} from '../combat/rules.js';
import {opponent} from '../combat/opponents.js';
import {choose,planGroup,record,release,variants} from '../combat/tactics.js';
import {buildVariant} from '../combat/foeMoves.js';

const dt=1/60;
function place(g,a,x,z,y=undefined){
  Object.assign(a,{x,z,y:g.floor.height({x,z,y}),vx:0,vy:0,vz:0,cooldown:0,inv:0});
}
function scene(enemy,foeMode='auto',distance=3,level=0){
  const g=new Game({mode:'sandbox',level,enemy,foeMode,seed:179});
  const e=g.enemies[0],p=g.player;
  place(g,p,0,8);place(g,e,0,8-distance);
  p.yaw=Math.PI;e.yaw=0;e.slot=1;g.props=[];g.attackDelay=0;g.respawn=999;
  return {g,p,e};
}
const ranges=[1.5,2.4,2.43,1.82,5.3,1.83,2.3,4.2,1.78,3.15,3.85,6.8,2.82,4.35,2.1,3.91];
function first(type,mode,evade){
  const {g,e,p}=scene(type,mode,ranges[type]);
  g.step(dt,{});
  assert.equal(e.state,'windup','Aktion beginnt nicht');
  assert.equal(e.variant,mode==='alternate'?variants[type].id:null);
  const companion=g.enemies.find(o=>o.partner),before=companion?.hp;
  if(mode==='alternate'){
    assert.ok(e.duration>=.6&&e.duration<=.95&&e.plan.zones.length&&e.cue);
    if(type===5&&!evade){
      g.strike(e,'light',3,p.yaw,.1,.1);
      assert.equal(e.plan.parried,true);
    }
    if(companion&&evade)place(g,p,(companion.x+e.x)/2,(companion.z+e.z)/2);
  }
  let ran=false;
  for(let j=0;j<192;j++){
    g.attackDelay=10;
    g.step(dt,evade&&!companion?{x:1}:{});
    if(e.state==='attack')ran=true;
  }
  if(!evade)assert.ok(ran,'Angriff vor Kontakt beendet');
  assert.equal(e.attacks,1);
  return companion?companion.hp>before:g.stats.damage>0;
}
for(const [type,s] of variants.entries()){
  test(enemies[type].name+' · Grundangriff und '+s.name+' treffen und lassen sich vermeiden',()=>{
    for(const mode of ['base','alternate']){
      assert.ok(first(type,mode,false),mode+' verfehlt ruhendes Ziel');
      assert.ok(!first(type,mode,true),mode+' trifft trotz Gegenmittel');
    }
  });
  test(enemies[type].name+' · 20 geeignete Entscheidungen in freier Auswahl',t=>{
    const {g,e,p}=scene(type,'auto',ranges[type]);
    const sequence=[];
    if(type===13){const other=g.spawn(0,[3,4]);other.hp=9;}
    for(let j=0;j<20;j++){
      // Auslöser aus tatsächlichen Körperzuständen und bestätigten Kontakten.
      g.time=j*3+1;
      e.nearTime=.92;
      g.observed={guard:.79,still:.8,dx:2.32,dz:1.8};
      if(type===1||type===6)p.state='block';
      if(type===3||type===5){
        g.strike(e,type===3?'light':'link',1,p.yaw,0,0);
        state(e,'idle');e.hp=e.maxHp;e.cooldown=0;
      }
      const c=choose(g,e);
      assert.ok(c);
      e.attacks++;record(g,e,c);
      sequence.push(c.plan?'V':'G');
    }
    t.diagnostic(sequence.join(''));
    assert.equal(sequence[0],'G');
    assert.equal(sequence.filter(k=>k==='V').length,10);
    assert.doesNotMatch(sequence.join(''),/GGG|VVV/);
  });
}


test('Freie Auswahl · Trotz freier Sicht wechseln Dose und Geradeausfahrt zur Variante',()=>{
  for(const i of [4,7]){
    const g=new Game({mode:'sandbox',enemy:i});
    const e=g.enemies[0],actions=[];
    let previous;
    for(let k=0;k<500&&actions.length<3;k++){
      g.step(dt,{});
      if(e.state==='windup'&&previous!==e.state)actions.push(e.variant);
      previous=e.state;
    }
    assert.deepEqual(actions,[null,variants[i].id,null]);
  }
});
test('Die Dose fliegt über den Zürcher Wagen, das geschlossene Tor stoppt sie',()=>{
  const {g,e,p}=scene(4);
  const [x,z,,depth]=g.plan.walls.find(w=>w[5]==='luggage');
  place(g,e,x,z-depth/2-1.35);place(g,p,x,z+depth/2+1.35);
  assert.equal(g.floor.clear(e,p),false);
  g.step(dt,{});
  assert.equal(e.variant,'lob');
  for(let k=0;k<115;k++)g.step(dt,{});
  assert.ok(g.stats.damage>0);
  g.floor.open=false;place(g,e,0,-10);place(g,p,0,-14);
  assert.equal(buildVariant(g,e,true),null);
});
test('Brückendecke verhindert Steilsprung, Granaten und Zielwahl von unten',()=>{
  for(const i of [4,10,15]){
    const {g,p,e}=scene(i,'alternate');
    place(g,e,-2,27,0);place(g,p,2,27,0);
    if(i===10||i===15)assert.equal(buildVariant(g,e,true),null);
    p.y=g.floor.bridge[4];
    assert.equal(buildVariant(g,e,true),null);
  }
});
test('Mörsergeschosse behalten nach Unterbrechung den festgelegten Flugweg',()=>{
  const {g,e}=scene(15,'alternate',4.5);
  for(let j=0;j<100&&!g.shells?.length;j++)g.step(dt,{});
  assert.equal(g.shells.length,1);
  const f=g.shells[0].flight;
  state(e,'stun',1.86);g.step(dt,{});
  assert.equal(e.plan,null);assert.equal(e.booking,null);
  assert.equal(g.shells[0].flight,f);
  for(let j=0;j<65;j++)g.step(dt,{});
  assert.equal(g.shells.length,0);
  assert.ok(g.stats.damage>0);
});
test('Reparaturziel steht beim Ausholen fest. Ausfall erzeugt keinen Ersatzschuss',()=>{
  const {g,e}=scene(13,'base',5),ally=g.spawn(3,[3,3]);
  ally.hp=4;ally.cooldown=100;
  g.step(dt,{});
  assert.equal(e.repairId,ally.id);assert.equal(e.tech,'heal');
  ally.hp=0;state(ally,'dead',.5);
  for(let k=0;k<96;k++){g.step(dt,{});assert.equal(g.shots.length,0);}
  assert.equal(g.stats.damage,0);
});
test('Rückschlag folgt nur auf einen abgefangenen Hieb, ein schwerer Treffer bricht ab',()=>{
  for(const heavy of [true,false]){
    const {g,e}=scene(5,'alternate',1.5);
    g.step(dt,{});
    if(heavy)g.strike(e,'heavy',4,0,1,.54);
    for(let k=0;k<90;k++){g.attackDelay=10;g.step(dt,{});}
    assert.equal(g.stats.damage,0);
    assert.equal(e.plan,null);
  }
});
test('Griff und Betäubung lösen Plätze, zwei Abbrüche führen zu einem Flankenwechsel',()=>{
  const {g,e}=scene(0,'base',1.5);
  const side=e.slot;
  for(const name of ['held','stun']){
    g.attackDelay=0;state(e,'idle');
    g.step(dt,{});assert.equal(e.state,'windup');
    state(e,name,.5);release(g,e);
    assert.equal(e.booking,null);assert.equal(e.plan,null);
  }
  assert.ok(e.flankUntil>g.time);
  assert.equal(e.slot,-side);assert.ok(g.floor.free(e.flankPoint,e.radius));
});
test('Die Gruppe berücksichtigt freie Plätze, Wartezeit und den späteren Einschlag',()=>{
  for(const difficulty of [1,3]){
    const {g,e,p}=scene(0,'base',1.54);
    g.difficulty=difficulty;
    const older=g.spawn(0,[1.4,8]);older.cooldown=0;older.waiting=3;
    planGroup(g,dt);assert.equal(g.nextFoe.e,older);
    state(older,'windup',1.3);
    planGroup(g,dt);
    assert.equal(!!g.nextFoe,difficulty===3);
    const eta=choose(g,e).tell+.09;
    state(older,'windup',eta-.09);older.booking={zones:[],beats:[.09]};
    planGroup(g,dt);assert.equal(g.nextFoe,null);
    g.enemies=[e];
    g.shots=[{x:p.x-8*eta,z:p.z,y:p.y+1,speed:8,life:2,friendly:false,yaw:Math.PI/2}];
    planGroup(g,dt);assert.equal(g.nextFoe,null);
    g.shots=[];g.props=[{hostile:true,flight:2,x:p.x-4*eta,z:p.z,y:p.y,vx:4,vz:0}];
    planGroup(g,dt);assert.equal(g.nextFoe,null);
    g.props=[];planGroup(g,dt);assert.equal(g.nextFoe.e,e);
  }
});

function bossScene(level,phase,attacks,d){
  const g=new Game({mode:'story',level,checkpoint:5});g.startBoss();g.props=[];g.attackDelay=0;
  const b=g.boss,p=g.player,[x,z]=g.plan.gate;
  Object.assign(b,{phase,attacks,secondStart:0,hp:b.maxHp*(phase===1?.9:phase===2?.48:.24),cooldown:0});
  place(g,b,x,z);place(g,p,x,z+d);p.yaw=Math.PI;
  opponent(g,b,dt);
  assert.equal(b.state,'windup',g.plan.name+' bei '+d+' m');
  return {g,b,p};
}
function execute(g,b){
  for(let j=0;j<130;j++){
    tick(b,dt);opponent(g,b,dt);
    if(b.state==='idle')break;
  }
}
test('Rollschuhe und alle regulären Boss-Anstürme treffen auch an der Reichweitengrenze',()=>{
  for(const [level,phase,index,range] of [[0,1,1,7.5],[2,1,0,8],[2,2,0,6.25],[3,1,1,6.7],[4,1,0,5.8],[5,2,0,7.1],[7,2,0,7],[7,3,1,5.3]]){
    for(const d of [1.9,range*.59,range]){
      const {g,b}=bossScene(level,phase,index,d);
      execute(g,b);
      assert.ok(g.stats.damage>0,g.plan.name+' / '+b.pattern+' / '+d);
    }
  }
  const {g}=scene(7,'base',4.95);
  for(let j=0;j<73;j++)g.step(dt,{});
  assert.ok(g.stats.damage>0);
});
test('Zug prüft beim Auslösen Distanz, Deckung, Winkel, Höhenunterschied und Rolle',()=>{
  for(const [level,phase,index] of [[1,1,0],[1,2,0],[3,2,0],[6,1,1],[7,3,0]]){
    for(const mode of ['ok','far','wall','side','height','dodge']){
      const {g,b,p}=bossScene(level,phase,index,4);
      b.t=b.duration;
      if(mode==='far')place(g,p,b.x,b.z+10);
      if(mode==='wall'){
        g.floor.open=false;
        const [x,z]=g.plan.areaGate;
        place(g,b,x,z-1.6);place(g,p,x,z+1.6);
      }
      if(mode==='side')place(g,p,b.x+3,b.z);
      if(mode==='height')p.y+=3;
      if(mode==='dodge')p.state='dodge';
      opponent(g,b,dt);
      assert.equal(Math.hypot(p.vx,p.vz)>20,mode==='ok',g.plan.name+' / '+mode);
    }
  }
});
