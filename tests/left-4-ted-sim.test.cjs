'use strict';
// Isolierte Mechanikprüfungen. Gegner und Vorräte werden für reproduzierbare
// Grenzfälle positioniert. Die Kampagnen laufen gesondert mit echten Eingaben.
const test=require('node:test');
const assert=require('node:assert/strict');
for(const part of ['world','nav','sim']) require('../left-4-ted/'+part+'.js');
const all=[0,1,2,3];
const fixture=({kind='common',distance=6,hp=100,humans=all,carry,level=0,seed=418}={})=>{
  const g=L4.game({seed,humans,carry,level});
  const s=g.state, p=s.heroes[0], e=s.enemies.find(e=>e.kind==='common');
  const step=(input={},frames=1)=>{for(let i=0;i<frames;i++)g.step(1/30,{0:input});};
  s.enemies=kind?[e]:[];
  s.items=[];
  s.projectiles=[];
  Object.assign(p,{x:0,y:0,z:0});
  for(const q of s.heroes.slice(1)) Object.assign(q,{x:-6.2-q.id*.72,z:1});
  Object.assign(e,{kind,hp,x:0,y:0,z:-distance,yaw:Math.PI});
  return {g,s,p,e,step};
};
test('Bots retten zuerst einen Menschen und beenden die Runde ohne erreichbare Kammer',()=>{
  const {s,p,step}=fixture({kind:null,humans:[0]});
  Object.assign(p,{hp:0,down:true,bleed:.01,hit:.1,marked:3});
  step();assert.equal(s.status,'lost');assert.equal(p.hit+p.marked,0);
  const b=fixture({kind:null,humans:[2]});
  b.p.dead=true;b.s.heroes[2].dead=true;
  Object.assign(b.s.heroes[1],{x:0,z:0});
  b.s.items.push({id:888,kind:'rescue',x:0,y:0,z:-1});
  b.step({},60);
  assert.ok(!b.s.heroes[2].dead && b.p.dead);
  assert.equal(b.s.status,'playing');
});
test('Einzelschuss, leeres Magazin, unbegrenzter Pistolen-Vorrat, Feuerstoss und Zieloptik',()=>{
  const {p,step,s}=fixture({kind:null,carry:[{primary:'mini'}]});
  step({zoom:true});assert.ok(p.zoom);
  step({zoom:true});assert.ok(p.zoom);
  step({slot:2},8);assert.equal(p.weapon,'pistol');assert.equal(p.zoom,false);
  step({fire:true},15);assert.equal(p.mag,11);
  for(let i=0;i<11;i++){step({});step({fire:true},6);}
  assert.equal(p.mag,0);step({reload:true},4);assert.ok(p.reload>0 && p.reload<1);
  step({},48);assert.equal(p.mag,12);assert.equal(p.reserve,-1);
  s.items.push({id:800,kind:'dual',x:0,y:0,z:-1});
  step({use:true});assert.ok(p.dual);assert.equal(p.mag,24);
  const u=fixture({kind:null});
  u.step({fire:true},30);assert.ok(u.p.mag<24);
  u.step({reload:true},65);assert.equal(u.p.mag,32);assert.ok(u.p.reserve<384);
});
test('Einzeln geladene Patronen, unterbrechbares Laden, Tausch mit echter Restmunition',()=>{
  const {p,step,s}=fixture({kind:null,carry:[{primary:'pump'}]});
  step({fire:true});step({},28);step({fire:true});step({},28);
  assert.equal(p.mag,6);
  step({reload:true},18);assert.equal(p.mag,7);assert.ok(p.reload>0);
  step({fire:true});assert.equal(p.mag,6);assert.equal(p.reload,0);
  s.items.push({id:801,kind:'auto',x:0,z:-1,y:0});
  step({use:true});assert.equal(p.weapon,'auto');assert.equal(s.items[0].kind,'pump');
  assert.equal(s.items[0].loaded,6);assert.equal(s.items[0].stock,63);
  step({});step({use:true});assert.equal(p.mag,6);assert.equal(p.reserve,63);
});
test('Vier Trefferzonen, Kopftreffer und Deckung',()=>{
  for(const [height,x,zone] of [[1.64,0,'head'],[1.16,0,'body'],[1.16,.315,'arm'],[.4,.12,'leg']]){
    const {e,p,step}=fixture({distance:3,hp:60,carry:[{primary:'m16'}]});
    step({yaw:Math.atan2(x,3),pitch:Math.atan2(height-p.eye,3),fire:true});
    assert.equal(e.hitZone,zone);
    assert.equal(e.dead,zone==='head');assert.equal(p.headshots,zone==='head'?1:0);
  }
  const {e,p,step,s}=fixture({distance:17});
  Object.assign(e,{x:-4.7});p.x=-4.7;
  s.items.push({id:202,kind:'alarm',x:-4.7,y:0,z:-10});
  step({fire:true,pitch:Math.atan2(.7-p.eye,10)});assert.equal(e.hp,100);
  assert.ok(s.alarm>0 && s.events.some(q=>q.kind==='horde'));
});
test('Helfen verlangt kontinuierlichen Kontakt, Behandlung ist abbrechbar und wirkt auf andere',()=>{
  const {p,g,s,step}=fixture({kind:null});
  const q=s.heroes[1];
  Object.assign(q,{x:0,z:-1,down:true,hp:0,bleed:100,downs:2});
  step({use:true},46);assert.ok(p.progress>.4);step({});assert.equal(p.progress,0);
  step({use:true},94);assert.equal(q.down,false);assert.ok(q.temp>30);assert.ok(q.critical);
  assert.equal(p.revives,1);
  step({slot:4,shove:true},42);assert.ok(p.progress>0);step({});assert.ok(p.kit && !p.progress);
  step({shove:true},116);assert.equal(p.kit,false);assert.equal(q.critical,false);
  assert.ok(q.hp>=80 && q.downs===0);assert.equal(g.carry()[0].kit,false);
});
test('Schmerztabletten, Eigenversorgung und Rettungskammer',()=>{
  const {p,s,step}=fixture({kind:null,carry:[{hp:29,pills:true}]});
  step({slot:5,fire:true});assert.equal(p.temp,49);assert.equal(p.pills,false);
  step({},45);assert.ok(p.temp<49);
  step({slot:4,fire:true},116);assert.ok(p.hp>80);assert.equal(p.kit,false);
  const q=s.heroes[1];q.dead=true;q.hp=0;
  s.items.push({id:987,kind:'rescue',x:.5,z:-1,y:0});
  step({use:true});assert.ok(!q.dead && q.hp===45);assert.equal(p.revives,1);
});
test('Springer und Fänger halten fest, Stoss und Bots lösen die Verbindung',()=>{
  for(const kind of ['springer','faenger']){
    const {g,p,e,s,step}=fixture({kind,distance:7,hp:300});
    for(let f=0;f<150 && p.pinned==null;f++) step({});
    assert.equal(p.pinned,e.id,kind);assert.equal(e.victim,p.id);
    const bot=s.heroes[1],before=p.z;
    if(kind==='faenger'){
      step({},12);assert.ok(p.z<before);
      Object.assign(bot,{x:p.x+.85,z:p.z,yaw:-Math.PI/2});
      g.step(1/30,{1:{shove:true,yaw:-Math.PI/2}});
    }else{
      g.setHumans([0]);step({},110);
    }
    assert.equal(p.pinned,null);assert.equal(e.victim,null);
  }
});
test('Aufgeblähter markiert bei Tod, Koloss wirft, Trauernde reagiert stufenweise auf Licht',()=>{
  const a=fixture({kind:'blaeh',hp:5,distance:3});
  a.step({fire:true,pitch:-.14});assert.ok(a.p.marked>0 && a.e.dead);
  const b=fixture({kind:'koloss',distance:8,hp:1200});
  b.step({},70);assert.ok(b.s.events.some(a=>a.kind==='throw' && a.weapon==='rock'));
  const c=fixture({kind:'trauernde',distance:6,hp:520});
  c.step({},60);assert.equal(c.e.rage,0);c.step({light:true},32);
  assert.ok(c.e.rage>.3 && c.e.rage<1);c.step({},59);
  assert.equal(c.e.rage,1);assert.ok(c.e.action==='hunt' || c.e.action==='wind');
});
test('Kampfunfähigkeit, Pistole am Boden, Verbluten, Bot-Hilfe und Niederlage',()=>{
  const a=fixture({distance:.85,hp:9999});
  a.p.hp=3;a.step({},30);assert.ok(a.p.down);assert.equal(a.p.weapon,'pistol');
  a.step({fire:true},5);assert.equal(a.p.shots,1);a.p.bleed=3.8;a.step({},31);assert.ok(a.p.dead);
  const b=fixture({kind:null,humans:[0]});
  Object.assign(b.p,{down:true,hp:0,bleed:75});b.step({},180);assert.equal(b.p.down,false);
  assert.ok(b.s.heroes.some(p=>p.revives>0));
  for(const q of b.s.heroes) Object.assign(q,{down:true,hp:0,bleed:50});
  b.step({});assert.equal(b.s.status,'lost');
  const frozen=JSON.stringify(b.s);b.step({forward:1},100);assert.equal(JSON.stringify(b.s),frozen);
  const retry=L4.game({seed:418});assert.equal(retry.state.status,'playing');assert.equal(retry.state.heroes[0].hp,100);
});
test('Feuerflächen, Rohrbombe und Zerstörung der Umgebungsgegenstände',()=>{
  for(const kind of ['molotov','pipe']) {
    const {p,s,step}=fixture({kind:null,carry:[{throwable:kind}]});
    step({slot:3,fire:true,pitch:-.35});assert.equal(s.projectiles[0].kind,kind);assert.equal(p.throwable,null);
    step({},150);assert.ok(s.events.some(ev=>ev.kind===(kind==='pipe'?'explosion':'fire')));
  }
  for(const [kind,event] of [['extinguisher','foam'],['fuel','fire'],['gas','explosion']]) {
    const {p,s,step}=fixture({kind:null});
    s.items.push({id:405,kind,x:0,y:0,z:-4});
    step({fire:true,pitch:Math.atan2(.35-p.eye,4)});
    assert.ok(s.events.some(e=>e.kind===event));assert.equal(s.items.length,0);
  }
});
test('Stationäres MG begrenzt Winkel, überhitzt und kühlt auch ohne Schützen',()=>{
  const {s,p,step}=fixture({kind:null});
  const turret={id:501,kind:'turret',x:0,y:0,z:-.7,yaw:0};
  s.items.push(turret);step({use:true});assert.equal(p.weapon,'turret');
  step({fire:true,yaw:2.7},224);assert.equal(p.yaw,1.14);assert.ok(p.overheat);
  step({use:true});assert.equal(p.weapon,'uzi');step({},210);assert.ok(!turret.overheat && turret.heat<.12);
});
test('Team muss im Schutzraum sein und bewusst abschliessen',()=>{
  const {g,p,s,step}=fixture({kind:null});
  const exit=g.map.exit;
  Object.assign(p,{x:exit.x,z:exit.z,y:g.map.floor(exit.x,exit.z)});
  step({use:true});assert.equal(s.status,'playing');
  s.stage=g.map.tasks.length;step({});step({use:true});assert.equal(s.status,'playing');
  for(const q of s.heroes.slice(1)) Object.assign(q,{x:p.x+.3*q.id,y:p.y,z:p.z});
  step({},5);assert.equal(s.status,'playing');
  step({use:true});assert.equal(s.status,'won');assert.ok(!s.open[exit.doorIndex]);
});
test('Alle zwölf Überlebensorte beginnen mit offenen Sperren, drei Bots und echten Wellen',()=>{
  for(let level=0;level<12;level++){
    const g=L4.game({level,seed:740+level,mode:'survival'}),s=g.state;
    assert.equal(s.stage,g.map.tasks.length);assert.equal(s.heroes.filter(p=>p.bot).length,3);
    const phases=new Set();
    for(let i=0;i<30*43;i++){g.step(1/30);phases.add(s.phase);}
    assert.ok(s.wave>=2 && phases.has('Erholung') && phases.has('Angriff'));
    assert.ok(s.heroes.some(p=>p.kills>0));
    g.setHumans([0,2]);assert.equal(s.heroes[2].bot,false);
    g.setHumans([0]);assert.equal(s.heroes[2].bot,true);
  }
});
test('Niedrige Deckung bremst, Sprung und Kletterbewegung überwinden die Barriere',()=>{
  const a=fixture({kind:null});a.p.z=-13;
  a.step({forward:1},17);assert.ok(a.p.z > -14.5);
  a.step({forward:1,jump:true},30);assert.ok(a.p.z < -16 && a.p.lift===0);
  const b=fixture({distance:13.95});b.p.z=-17.7;
  let peak=0;
  for(let n=0;n<52;n++){b.step();if (b.e.climb) peak=Math.max(peak,b.e.y);}
  assert.ok(peak>1.15 && b.e.z < -15.6 && b.e.climb===0);
});
test('Gesperrter Ausgang bleibt bis zum Ende der Verteidigung undurchlässig',()=>{
  const {g,p,s,step}=fixture({kind:null});
  const task=g.map.tasks[0],gate=g.map.blocks.find(b=>b.gate===0);
  Object.assign(p,{x:task.x,z:task.z,y:g.map.floor(task.x,task.z)});
  assert.ok(!g.nav.free(gate.x,gate.z));step({use:true});
  assert.equal(s.defend,task.seconds-1/30);
  step({use:true},30*task.seconds-3);assert.ok(!g.nav.free(gate.x,gate.z));step({},4);
  assert.equal(s.stage,1);assert.ok(g.nav.free(gate.x,gate.z));
});
test('Regie erzeugt reproduzierbare und verdeckte Angriffe mit variierenden Läufen',()=>{
  const run=seed=>{
    const g=L4.game({level:3,mode:'survival',humans:all,seed}),s=g.state;
    const seen=new Set(),wave=[];
    for(let i=0;i<410;i++){
      g.step(1/30);
      for(const e of s.enemies) if(!seen.has(e.id)) {
        for(const p of s.heroes) {
          const dx=e.x-p.x,dz=e.z-p.z, d=Math.hypot(dx,dz);
          assert.ok(d>=8);
          if(dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw)>-.1*d) {
            assert.equal(g.nav.sight(p,e),false);
            assert.equal(g.nav.sight(p,{...e,eye:2.56}),false);
          }
        }
        wave.push([e.kind,e.variant,e.x,e.z]);seen.add(e.id);
      }
    }
    assert.ok(wave.length>=6);return wave;
  };
  assert.deepEqual(run(57),run(57));assert.notDeepEqual(run(57),run(58));
});
test('Koop-Eingaben bleiben getrennt, fehlerhafte Blickwinkel und ungültige Plätze wirkungslos',()=>{
  const {g,p,s}=fixture({kind:null});
  g.step(1/30,{0:{yaw:NaN,pitch:Infinity,slot:99},2:{forward:1,fire:true}});
  assert.ok(Number.isFinite(p.yaw)&&Number.isFinite(p.pitch)&&p.slot===1);
  assert.equal(p.shots,0);assert.equal(s.heroes[2].shots,1);
  assert.ok(s.heroes[2].z<1);assert.equal(p.z,0);
  const snapshot=JSON.parse(JSON.stringify(s));assert.equal(snapshot.heroes.length,4);
});
