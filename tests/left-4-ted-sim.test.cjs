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
    assert.equal(e.hitSide,x?-1:0);
    assert.ok(Math.abs(e.impactYaw-Math.atan2(x,3))<.03);
    assert.ok(e.impactPower>0 && e.impactPower<=1);
    if(e.dead)assert.equal(e.deathSpeed,0);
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
  step({use:true},46);assert.ok(p.progress>.4);
  assert.equal(p.useKind,'revive');assert.equal(p.prompt,q.name+' aufhelfen');
  assert.equal(p.aidTarget,q.id);
  step({});assert.equal(p.progress,0);assert.equal(p.aidTarget,null);
  step({use:true},94);assert.equal(q.down,false);assert.ok(q.temp>30);assert.ok(q.critical);
  assert.equal(p.revives,1);assert.equal(p.aidTarget,null);
  assert.ok(s.events.some(e=>e.reason==='revived' && e.speaker===q.id));
  step({slot:4,shove:true},42);assert.ok(p.progress>0);
  assert.equal(p.useKind,'heal');assert.equal(p.healTarget,q.id);assert.equal(p.prompt,q.name+' versorgen');
  step({});assert.ok(p.kit && !p.progress);
  step({shove:true},116);assert.equal(p.kit,false);assert.equal(q.critical,false);
  assert.equal(p.healTarget,null);
  assert.ok(q.hp>=80 && q.downs===0);assert.equal(g.carry()[0].kit,false);
});
test('Diana wartet mit dem Verband auf Martin und hält den begonnenen Kontakt bis 2,4 m',()=>{
  for(const hz of [30,60]){
    const {g,p,s}=fixture({kind:null,humans:[0,2,3],seed:7342,carry:[{hp:25}]});
    const d=s.heroes[1],events=[];
    Object.assign(d,{x:1.4,z:1.4});
    let last=0;
    function advance(ticks,forward=0){
      for(let i=0;i<ticks;i++){
        g.step(1/hz,{0:{yaw:0,forward}});
        for(const e of s.events)if(e.id>last){
          last=e.id;
          if(e.kind==='switch' && e.who===d.id || e.kind==='heal')events.push(e.weapon || e.kind);
        }
      }
    }
    advance(5*hz,1);
    assert.deepEqual(events,[]);assert.equal(p.hp,25);
    advance(hz);
    assert.equal(d.aidTarget,p.id);assert.ok(d.progress>0);
    const progress=d.progress;
    Object.assign(d,{x:p.x+2.3,z:p.z});
    advance(hz);
    assert.ok(d.progress>progress && d.aidTarget===p.id);
    advance(3*hz);
    assert.equal(p.hp,89);assert.equal(d.kit,false);
    assert.deepEqual(events,['kit','heal','pump']);
  }
});
test('Abbruch bei Kontaktverlust verzögert den nächsten Verband, nahe Gegner haben Vorrang',()=>{
  for(const hz of [30,60]){
    const {g,p,s,e}=fixture({kind:null,humans:[0,2,3],carry:[{hp:25}]});
    const d=s.heroes[1];
    Object.assign(d,{x:1,z:0});
    const step=n=>{for(let i=0;i<n;i++)g.step(1/hz,{});};
    step(hz);assert.equal(d.aidTarget,p.id);
    Object.assign(d,{x:2.6,z:0});step(1);
    assert.equal(d.aidTarget,null);assert.equal(d.slot,1);assert.ok(d.kit);
    Object.assign(d,{x:1,z:0});step(hz/2);assert.equal(d.slot,1);
    step(hz);assert.equal(d.aidTarget,p.id);
    Object.assign(e,{kind:'common',x:d.x,z:d.z-2});s.enemies.push(e);
    step(hz/2);assert.equal(d.aidTarget,null);assert.equal(d.slot,1);
    assert.equal(d.kit,true);assert.equal(p.hp,25);
  }
});
test('Sonnenhof ohne eigene Angriffe hat keine unmittelbar aufeinanderfolgenden Bot-Wechsel',()=>{
  const driver=require('./left-4-ted-driver.js');
  for(const hz of [30,60]){
    const g=L4.game({seed:7342,level:0,difficulty:1}),s=g.state,drive=driver(g);
    const previous=new Map();
    let last=0;
    for(let i=0;i<hz*180 && s.status==='playing';i++){
      const {input}=drive(i);
      g.step(1/hz,{0:{...input,fire:false,shove:false,reload:false,slot:0}});
      for(const e of s.events)if(e.id>last){
        last=e.id;
        if(e.kind!=='switch' || !s.heroes[e.who]?.bot)continue;
        assert.ok(!previous.has(e.who) || i-previous.get(e.who)>1,`${hz} Hz, ${e.who} bei ${e.time}s`);
        previous.set(e.who,i);
      }
    }
    assert.equal(s.heroes[0].shots,0);assert.notEqual(s.status,'playing');
  }
});
test('Gedeckter Angriff im Werkhof hat einen hörbaren Vorlauf und zwei echte Gegenmittel',()=>{
  for(const hz of [30,60])for(const mode of ['bleiben','zurück','feuern']){
    // Auslösen des normalen Torauftrags mit vier Menschen. Nur die zufällige
    // Vorbelegung entfällt, damit niemand den ersten Angreifer verdeckt.
    const g=L4.game({level:4,seed:1,difficulty:1,humans:all});
    const {state:s,map,nav}=g,p=s.heroes[0],task=map.tasks[0];
    Object.assign(p,{x:task.x,z:task.z,y:map.floor(task.x,task.z)});
    s.enemies=[];
    g.step(1/hz,{0:{use:true}});
    const e=s.enemies.find(q=>q.kind==='blaeh');
    const call=s.events.find(q=>q.kind==='warn' && q.cue==='call' && q.who===e?.id);
    assert.ok(e && call);
    assert.ok(s.heroes.every(q=>Math.hypot(e.x-q.x,e.z-q.z)>8 && !nav.sight(q,e) &&
      !nav.sight(q,{...e,eye:2.56})));
    assert.ok(nav.path(e,p).length);
    let first=null,wind=null,burst=null;
    for(let i=0;i<hz*6 && !burst;i++){
      const d=Math.hypot(e.x-p.x,e.z-p.z),seen=nav.sight(p,e);
      if(seen)first??=s.time;
      const input={yaw:Math.atan2(e.x-p.x,p.z-e.z),pitch:Math.atan2(e.y+1.76-p.y-p.eye,d),
        fire:mode==='feuern' && seen && s.time-first>.18,forward:mode==='zurück' && e.wind?-1:0};
      g.step(1/hz,{0:input});
      if(e.wind)wind??=s.time;
      burst=s.events.find(q=>q.kind==='burst' && q.who===e.id);
    }
    assert.ok(first>call.time && burst);
    if(mode==='feuern'){
      assert.equal(burst.mode,'death');assert.ok(e.dead && p.shots>0);
    }else{
      assert.ok(wind>first && burst.time-wind>=L4.attackTimes.spray-1e-6);
      assert.equal(burst.mode,'spray');
    }
    assert.equal(p.marked>0,mode==='bleiben');
  }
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
test('Rückstoss gehört zur Simulation, Blick und Strahl verwenden ihn bei 30 und 60 Hz genau einmal',()=>{
  for (const hz of [30,60]) {
    const {g,p,s}=fixture({kind:null});
    const input={fire:true,yaw:-Math.PI/2,pitch:-.02};
    let last=0, shots=0;
    for (let n=0;n<hz;n++) {
      const before=L4.aimAngles(p,input);
      g.step(1/hz,{0:input});
      const events=s.events.filter(ev=>ev.id>last);
      const shot=events.find(ev=>ev.kind==='shot');
      if (!shot) continue;
      last=events.at(-1).id;shots++;
      assert.equal(p.yaw,input.yaw);assert.equal(p.pitch,input.pitch);
      assert.equal(shot.aimPitch,before.pitch);assert.equal(shot.aimYaw,before.yaw);
      assert.ok(shots===1 ? shot.aimPitch===input.pitch : shot.aimPitch>input.pitch);
      const hit=events.find(ev=>ev.kind==='impact');
      assert.ok(hit);
      const dx=hit.x-p.x,dz=hit.z-p.z,dy=hit.y-p.y-p.eye;
      const err=Math.hypot(Math.atan2(dx,-dz)-shot.aimYaw,Math.atan2(dy,Math.hypot(dx,dz))-shot.aimPitch);
      assert.ok(err<=L4.weapons.uzi.spread+1e-10);
    }
    assert.ok(shots>=9);
    assert.ok(p.recoilPitch>0 && Math.abs(p.recoilYaw)>0);
    const prior=p.recoilPitch;
    g.step(1/hz,{0:{...input,fire:false}});
    assert.ok(p.recoilPitch>0 && p.recoilPitch<prior);
    g.step(1/hz,{0:{slot:2}});
    assert.equal(p.recoilPitch,0);assert.equal(p.recoilYaw,0);
    assert.deepEqual(L4.aimAngles({yaw:.6,pitch:.2}),{yaw:.6,pitch:.2});
    const cap=L4.aimAngles({yaw:1.13,pitch:.54,recoilYaw:.02,recoilPitch:.05,mounted:41,mountYaw:0});
    assert.equal(cap.yaw,1.14);assert.equal(cap.pitch,.55);
  }
});
test('Ein Magazin oder eine Patrone meldet den tatsächlichen Sitz. Abbruch meldet keinen Sitz',()=>{
  for(const hz of [30,60]) {
    const {g,p,s}=fixture({kind:null,carry:[{primary:'pump'}]});
    const tick=(input={})=>g.step(1/hz,{0:input});
    tick({fire:true});
    for(let i=0;i<hz;i++) tick();
    tick({fire:true});tick({reload:true});
    for(let i=0;i<Math.ceil(.52*hz);i++)tick();
    assert.equal(p.mag,7);assert.ok(p.reload>0);
    tick({slot:2});
    assert.deepEqual(s.events.filter(e=>e.kind.startsWith('reload')).map(e=>[e.kind,e.weapon,e.mag]),[
      ['reload','pump',6],['reloadSeat','pump',7],['reload','pump',7],['reloadCancel','pump',7]
    ]);
    for(let i=0;i<hz;i++)tick();
    assert.equal(p.loaded,7);
  }
});
test('Auch späte Schrotkontakte bestätigen genau einen Körper pro Schuss. Wände, Gas und Leerschüsse zählen nicht',()=>{
  let hits=0,misses=0;
  for(let seed=1;seed<=16;seed++) {
    const {p,e,s,step}=fixture({distance:10,hp:2000,carry:[{primary:'pump'}],seed});
    step({fire:true,yaw:.075,pitch:Math.atan2(1.16-p.eye,10)});
    const count=s.events.filter(ev=>ev.kind==='blood');
    assert.equal(count.length,e.hp<2000?1:0);
    assert.equal(p.hits,count.length);
    if(count.length) {hits++;assert.equal(count[0].target,e.id);}
    else misses++;
  }
  assert.ok(hits && misses);
  const gas=fixture({kind:null});
  gas.s.items.push({id:490,kind:'gas',x:0,y:0,z:-4});
  gas.step({fire:true,pitch:Math.atan2(.35-gas.p.eye,4)});
  assert.ok(gas.s.events.some(e=>e.kind==='explosion'));assert.equal(gas.p.hits,0);
});
test('Geräusch hinter dem Team führt zuerst zur Drehung, dann zur Zielaufnahme und zum Schuss',()=>{
  for(const hz of [30,60]) {
    const {g,s,p,e}=fixture({humans:[0,2,3],distance:1,hp:600});
    const q=s.heroes[1];
    Object.assign(p,{x:0,z:-9,yaw:0});
    Object.assign(q,{x:1.42,z:-7.65,yaw:0});
    Object.assign(e,{x:1.42,z:.8});
    let turned=false, fired=false;
    for(let i=0;i<hz*3;i++) {
      const yaw=q.yaw;
      g.step(1/hz);
      assert.ok(Math.abs(q.yaw-yaw)<=5.05/hz+1e-7);
      if(Math.abs(q.yaw)>.08 && !q.shots) turned=true;
      if(q.shots){fired=true;assert.ok(i>.45*hz);break;}
    }
    assert.ok(turned && fired);
  }
});
test('Bots wählen bei gewöhnlichen Fernzielen eine freie Schusslinie, Ducken lässt Platz',()=>{
  for(const hz of [30,60])for(const crouch of [false,true]){
    const {g,s,p,e}=fixture({humans:[0,1,3],distance:7,hp:5000});
    const bot=s.heroes[2];
    // Die drei Positionen bis zur Zielwahl festhalten. Abstand und
    // Blickrichtung sind in beiden Versuchen gleich.
    for(let i=0;i<hz*1.5;i++){
      Object.assign(bot,{x:0,z:0,y:0,yaw:0});
      Object.assign(p,{x:0,y:0,z:-1.5});
      Object.assign(e,{x:0,y:0,z:-7});
      g.step(1/hz,{0:{crouch}});
    }
    assert.equal(bot.shots>0,crouch,'Schusslinie bei '+hz+' Hz, geduckt '+crouch);
  }
});
test('Sichtverlust hinter der Trennwand stoppt Feuer und erlaubt keine Zielverfolgung durch die Wand',()=>{
  const {g,s,p,e}=fixture({humans:[0,2,3],distance:12,hp:4000});
  const q=s.heroes[1];
  Object.assign(p,{x:7.5,z:-8.35,yaw:0});
  Object.assign(q,{x:8.92,z:-7,yaw:0});
  Object.assign(e,{x:8.92,z:-13});
  for(let i=0;i<60 && !q.shots;i++)g.step(1/30);
  assert.ok(q.shots);
  const before=q.shots;
  Object.assign(e,{x:13,z:-7});
  for(let i=0;i<14;i++){
    assert.equal(g.nav.sight(q,e),false);
    g.step(1/30);
  }
  assert.equal(q.shots,before);
});
test('Ein Bot findet ein hilfloses Teammitglied im abgetrennten Sanitätsposten und hilft erst nach Kontakt',()=>{
  for(const hz of [30,60]){
    const {g,p,s}=fixture({kind:null,humans:[0,2,3]});
    const q=s.heroes[1];
    Object.assign(p,{x:13,z:-7,hp:0,down:true,bleed:120});
    Object.assign(q,{x:8,z:-7});
    assert.equal(g.nav.sight(q,p),false);
    let contact=0;
    for(let i=0;i<hz*12 && p.down;i++){
      g.step(1/hz);
      if(q.progress>0){
        assert.ok(g.nav.sight(q,p) && Math.hypot(p.x-q.x,p.z-q.z)<=2.4);
        contact++;
      }
    }
    assert.ok(!p.down && !p.dead && q.revives===1 && contact>=hz*3);
  }
});
test('Der Griff und der tödliche Treffer löschen einen laufenden Waffenimpuls bei beiden Zeitrastern',()=>{
  for (const hz of [30,60]) for(const fatal of [false,true]) {
    const {p,g}=fixture({kind:fatal?'common':'springer',distance:fatal?.95:6,hp:2000});
    if(fatal)Object.assign(p,{downs:2,hp:1});
    let prior=0;
    for(let tick=0;tick<hz*4 && !p.dead && p.pinned==null;tick++){
      prior=p.recoilPitch;
      g.step(1/hz,{0:{yaw:Math.PI,fire:true}});
    }
    assert.ok(fatal?p.dead:p.pinned!=null);
    assert.ok(prior>0);
    assert.equal(p.recoilPitch,0);assert.equal(p.recoilYaw,0);
  }
});
test('Die Regie verteilt die erste Welle auf erreichbare Zufahrten und entlastet geschwächte Teams',()=>{
  function wave(hurt) {
    const carry=hurt?all.map(()=>({hp:20,kit:false})):null;
    const {state:s,nav,map,step}=L4.game({level:3,mode:'survival',seed:57,humans:all,carry});
    const p=s.heroes[0],seen=new Set(),directions=[];
    for(let i=0;i<30*10;i++) {
      step(1/30);
      for(const e of s.enemies){
        if(seen.has(e.id)) continue;
        seen.add(e.id);
        const path=nav.path(p,e), end=path.at(-1);
        assert.ok(end && Math.hypot(end.x-e.x,end.z-e.z)<.55);
        assert.ok(Math.hypot(e.x-map.exit.x,e.z-map.exit.z)>5);
        const approach=path.find(a=>Math.hypot(a.x-p.x,a.z-p.z)>3) || e;
        directions.push(Math.atan2(approach.x-p.x,p.z-approach.z));
      }
    }
    assert.ok(directions.some(a=>directions.some(b=>Math.cos(a-b)<0)));
    return seen.size;
  }
  const regular=wave(false),stressed=wave(true);
  assert.ok(stressed>0 && stressed<regular);
});
test('Ein gewöhnliches Fernziel bindet nur einen Schützen, beim Herankommen greifen alle ein',()=>{
  for(const hz of [30,60]){
    const {g,s,e}=fixture({humans:[0],distance:9,hp:5000});
    for(const q of s.heroes)Object.assign(q,{x:[0,1.4,-.78,.78][q.id],z:[0,1.35,2.43,2.43][q.id],yaw:0});
    const far=new Set(),close=new Set();
    let last=0;
    // Hohe Lebenspunkte lassen denselben Gegner beide Bereiche durchlaufen.
    for(let i=0;i<hz*5;i++){
      g.step(1/hz,{0:{light:i===0}});
      for(const ev of s.events)if(ev.id>last){
        last=ev.id;
        if(ev.kind!=='shot')continue;
        const d=Math.hypot(e.x-ev.x,e.z-ev.z);
        if(d>6)far.add(ev.who);
        if(d<5.5)close.add(ev.who);
      }
    }
    assert.equal(far.size,1);
    assert.deepEqual(Array.from(close).sort(),[1,2,3]);
  }
});
test('Automatikbots schießen kurze Salven und unterbrechen die Feuerpause für einen gefangenen Mitspieler',()=>{
  for(const hz of [30,60])for(const [gun,count,pause] of [['uzi',4,.48],['m16',3,.43]]){
    const g=L4.game({seed:418,humans:[0,1,3],carry:[null,null,{primary:gun}]});
    const s=g.state,p=s.heroes[0],bot=s.heroes[2],enemy=s.enemies.find(e=>e.kind==='common');
    Object.assign(p,{x:0,z:-4});
    Object.assign(bot,{x:-.78,z:-1.57});
    Object.assign(enemy,{x:-.78,y:0,z:-9,hp:5000,kind:'faenger'});
    s.enemies=[enemy];s.projectiles=[];s.items=[];
    for(let i=0;i<hz*2;i++)g.step(1/hz);
    const shots=s.events.filter(e=>e.kind==='shot' && e.who===bot.id && e.weapon===gun);
    assert.ok(shots.length>count);
    for(let i=1;i<count;i++)assert.ok(shots[i].time-shots[i-1].time<.2);
    const gap=shots[count].time-shots[count-1].time;
    assert.ok(gap>=pause-1e-6 && gap<pause+.08);
    const grab=s.events.find(e=>e.kind==='grab' && e.target===p.id);
    const free=s.events.find(e=>e.kind==='release' && e.who===p.id);
    assert.ok(grab && free && free.id>grab.id && free.time-grab.time<.35);
    assert.equal(p.pinned,null);
    if(gun==='m16'){
      // Der Griff beginnt genau nach der zweiten Dreiersalve.
      assert.ok(shots[5].id<grab.id && grab.id<shots[6].id);
      assert.ok(shots[6].time-shots[5].time<.2);
    }
  }
});
test('Ein Autoalarm im Überleben ergänzt die Welle und verschiebt nur unmittelbar bevorstehende Angriffe',()=>{
  for(const alarmAt of [0,11]){
    const g=L4.game({seed:744,level:0,mode:'survival'}),s=g.state,p=s.heroes[0];
    for(const q of s.heroes)Object.assign(q,{x:-4.7+q.id*.8,y:0,z:0,yaw:0});
    const events=[];
    let last=0;
    for(let i=0;i<30*30 && s.wave<(alarmAt?2:1);i++){
      g.step(1/30,{0:{yaw:0,pitch:Math.atan2(.7-p.eye,10),fire:i===alarmAt*30}});
      for(const e of s.events){
        if(e.id<=last)continue;
        last=e.id;
        if(e.kind==='horde' || e.kind==='alarm')events.push(e);
      }
    }
    const alarm=events.find(e=>e.kind==='alarm'),hordes=events.filter(e=>e.kind==='horde');
    assert.ok(alarm && Math.abs(alarm.time-alarmAt)<.05);
    assert.deepEqual(hordes.map(e=>e.wave),alarmAt?[1,1,2]:[0,1]);
    assert.equal(hordes.at(-2).time,alarm.time);
    const next=hordes.at(-1).time;
    if(alarmAt)assert.ok(Math.abs(next-28)<.1);
    else assert.ok(next>12 && next<16);
  }
});

function windScene(kind,distance,attack,hz,hp=1000){
  const scene=fixture({kind,distance,hp});
  const {g,e,s}=scene;
  for(let t=0;t<7*hz;t++){
    g.step(1/hz,{0:{light:t===0 && kind==='trauernde'}});
    if(e.wind>0 && e.attackKind===attack)break;
  }
  assert.equal(e.attackKind,attack,kind);
  assert.equal(e.action,'wind');
  assert.ok(e.wind>0);
  const start=s.events.findLast(v=>v.kind==='warn' && v.cue==='wind');
  assert.equal(start.who,e.id);assert.equal(start.enemy,kind);
  assert.equal(start.attackKind,attack);assert.equal(start.time,e.windAt);
  assert.equal(start.duration,e.windDuration);assert.equal(e.wind,e.windDuration);
  return scene;
}

test('Alle sieben Ansätze sind vor dem Angriff vollständig im Netzbild und melden einen eindeutigen Beginn',()=>{
  for(const hz of [30,60])for(const [kind,distance,attack] of [
    ['common',1,'melee'],['koloss',2,'melee'],['springer',7,'leap'],['faenger',7,'pull'],
    ['blaeh',4,'spray'],['koloss',8,'rock'],['trauernde',6,'lunge']
  ]){
    const {g,e,s}=windScene(kind,distance,attack,hz);
    const start=e.windAt,duration=L4.attackTimes[kind==='koloss'&&attack==='melee'?'smash':attack];
    while(e.wind>duration*.5)g.step(1/hz);
    const snapshot=JSON.parse(JSON.stringify(e));
    assert.equal(snapshot.windAt,start);assert.equal(snapshot.windDuration,duration);
    assert.ok(Math.abs(snapshot.wind-(start+duration-s.time))<1e-6);
    assert.equal(snapshot.attackKind,attack);
    const count=()=>s.events.filter(v=>v.kind==='warn' && v.cue==='wind' && v.time>=start).length;
    assert.equal(count(),1);
    while(e.wind>0)g.step(1/hz);
    assert.ok(s.time-start>=duration-1e-6 && s.time-start<duration+1/hz+1e-6);
    assert.equal(count(),1);
    if(attack==='leap')assert.ok(e.leap>0);
    if(attack==='pull')assert.equal(e.victim,0);
    if(attack==='rock')assert.ok(s.events.some(v=>v.kind==='throw'&&v.weapon==='rock'&&v.time===s.time));
    if(attack==='spray')assert.ok(s.events.some(v=>v.kind==='burst'&&v.mode==='spray'&&v.time===s.time));
    if(['melee','lunge'].includes(attack)){
      const strike=s.events.findLast(v=>v.kind==='strike');
      assert.ok(strike.landed && strike.target===0 && strike.attackKind===attack);
      assert.equal(strike.time,s.time);
      assert.ok(s.events.some(v=>v.kind==='hit' && v.source===e.id && v.time===strike.time));
    }
  }
});
test('Licht, Nähe, Lärm und direkte Treffer provozieren getrennt, ruhiger Abstand und Schleichen beruhigen',()=>{
  for(const hz of [30,60]){
    const a=fixture({kind:'trauernde',distance:6,hp:520});
    for(let i=0;i<hz;i++)a.g.step(1/hz,{0:{light:i===0}});
    assert.ok(a.e.rage>.4 && a.e.rage<.45);
    for(let i=0;i<hz*3;i++)a.g.step(1/hz,{0:{yaw:Math.PI}});
    assert.equal(a.e.rage,0);
    const b=fixture({kind:'trauernde',distance:3.5,hp:520});
    for(let i=0;i<hz;i++)b.g.step(1/hz);
    assert.ok(b.e.rage>.32 && b.e.rage<.34);
    const c=fixture({kind:'trauernde',distance:6,hp:520});
    c.p.x=-3;
    for(let i=0;i<hz*5;i++)c.g.step(1/hz,{0:{crouch:true,forward:1}});
    assert.ok(c.p.z<c.e.z-4 && c.e.rage<.4 && c.e.action==='idle');
    const d=fixture({kind:'trauernde',distance:8,hp:520});
    for(let i=0;i<hz*2 && d.e.rage<1;i++)d.g.step(1/hz,{0:{fire:true,yaw:Math.PI}});
    assert.equal(d.e.hp,520);assert.equal(d.e.rage,1);assert.equal(d.e.target,0);
    const f=fixture({kind:'trauernde',distance:6,hp:520});
    const q=f.s.heroes[2];
    Object.assign(q,{x:.8,z:0});
    f.g.step(1/hz,{2:{fire:true,yaw:Math.atan2(-.8,6),pitch:Math.atan2(.64-q.eye,6)}});
    assert.ok(f.e.hp<520);assert.equal(f.e.rage,1);assert.equal(f.e.target,2);
    const hp=f.e.hp;
    f.g.step(1/hz,{0:{fire:true,pitch:Math.atan2(.65-f.p.eye,6)}});
    assert.ok(f.e.hp<hp);assert.equal(f.e.target,2);
    assert.equal(f.s.events.filter(v=>v.kind==='warn' && v.cue==='rage').length,1);
  }
});
test('Ausweichen, Deckung, Höhe und ein früher Stoss verhindern den fest ausgerichteten Ausfall',()=>{
  for(const hz of [30,60])for(const reaction of ['side','wall','height','shove']){
    const {g,e,p,s}=windScene('trauernde',6,'lunge',hz);
    const yaw=e.yaw,at=e.windAt;
    if(reaction==='wall'){
      Object.assign(e,{x:8.9,z:-7,yaw:Math.PI/2});
      Object.assign(p,{x:10.55,z:-7});
      assert.equal(g.nav.sight(e,p),false);
    }
    if(reaction==='shove'){
      p.z=e.z+1.92;
      g.step(1/hz,{0:{shove:true}});
      assert.equal(e.action,'stun');assert.equal(e.wind,0);
      assert.equal(e.attackKind,null);assert.equal(e.windDuration,0);
      assert.ok(!s.events.some(v=>v.kind==='strike'));
      continue;
    }
    // Höhenprobe auf einem 1,5 m hohen Absatz über der Angriffsfläche.
    if(reaction==='height')p.lift=1.5;
    for(let i=0;i<hz && e.wind>0;i++){
      if(reaction==='height')p.lift=1.6;
      g.step(1/hz,{0:{right:reaction==='side'&&s.time-at>.14?1:0}});
    }
    if(reaction==='side')assert.equal(e.yaw,yaw);
    const strike=s.events.find(v=>v.kind==='strike');
    assert.ok(strike && !strike.landed,reaction);assert.equal(p.hp,100);
    assert.ok(e.attack>.6 && e.action==='attack');
    const pos=[e.x,e.z];g.step(.25);
    assert.deepEqual([e.x,e.z],pos);
  }
});
test('Nach dem Verlust des Ziels endet die Jagd ohne Wechsel auf einen Unbeteiligten',()=>{
  for(const reason of ['dead','down','isolated']){
    const {g,e,p,s}=windScene('trauernde',6,'lunge',30);
    if(reason==='dead'){p.dead=true;p.hp=0;}
    if(reason==='down'){p.down=true;p.hp=0;p.bleed=100;}
    if(reason==='isolated'){
      const gate=g.map.blocks.find(b=>b.gate===0);
      Object.assign(e,{x:gate.x,z:gate.z+.7,y:gate.y});
      Object.assign(p,{x:gate.x,z:gate.z-.7,y:gate.y});
      assert.equal(g.nav.sight(e,p),false);
    }
    for(let i=0;i<30*5 && e.rage===1;i++)g.step(1/30);
    assert.equal(e.rage,0,reason);assert.equal(e.target,null);
    assert.equal(e.attackKind,null);assert.equal(e.action,'idle');
    assert.ok(!s.events.some(v=>v.kind==='hit' && v.source===e.id));
  }
});

test('Sprühen, Tod während des Würgens und Abbruch haben getrennte Wirkungen an der Deckung',()=>{
  for(const hz of [30,60])for(const mode of ['spray','death','abort']){
    const {g,s,p,e}=windScene('blaeh',4,'spray',hz,mode==='death'?1:100);
    const [inside,outside,wall]=s.heroes.slice(1);
    const radius=mode==='spray'?5.5:4.3;
    Object.assign(e,{x:8.92,z:-7});
    Object.assign(p,{x:e.x,z:-5});
    Object.assign(inside,{x:e.x,z:e.z-radius+.01});
    Object.assign(outside,{x:e.x,z:e.z-radius-.01});
    Object.assign(wall,{x:13,z:e.z});
    assert.ok(g.nav.sight(e,inside) && !g.nav.sight(e,wall));
    g.step(1/hz,{0:{fire:mode==='death',shove:mode==='abort',yaw:0,pitch:-.14}});
    while(e.wind>0)g.step(1/hz);
    const bursts=s.events.filter(v=>v.kind==='burst' && v.who===e.id);
    if(mode==='abort'){
      assert.equal(e.action,'stun');assert.equal(e.attackKind,null);
      for(let i=0;i<hz*.65;i++)g.step(1/hz);
      assert.ok(!s.events.some(v=>v.kind==='burst'||v.kind==='horde'));
      assert.ok(s.heroes.every(q=>q.marked===0));
      continue;
    }
    assert.equal(bursts.length,1);assert.equal(bursts[0].mode,mode);assert.equal(bursts[0].radius,radius);
    assert.equal(e.dead,mode==='death');assert.equal(p.marked,7.5);
    assert.equal(inside.marked,7.5);
    assert.equal(outside.marked,0);assert.equal(wall.marked,0);
    if(mode==='death'){
      assert.equal(e.wind,0);assert.equal(e.attackKind,null);
      for(let i=0;i<hz;i++)g.step(1/hz);
      assert.equal(s.events.filter(v=>v.kind==='burst' && v.who===e.id).length,1);
    }else{
      // Das Platzen eines gerade sprühenden Gegners erneuert die Markierung,
      // ruft aber während der zehnsekündigen Sperre keine zweite Gruppe.
      e.hp=1;g.step(1/hz,{0:{fire:true,pitch:-.14}});
      assert.ok(e.dead);assert.equal(s.events.filter(v=>v.kind==='horde').length,1);
      assert.deepEqual(s.events.filter(v=>v.kind==='burst').map(v=>v.mode),['spray','death']);
    }
  }
});

test('Die Zusatzhorde ist nach dem Ablauf der Sperrzeit erneut möglich',()=>{
  const g=L4.game({level:0,seed:418}),s=g.state,p=s.heroes[0];
  const [a,b]=s.enemies.filter(e=>e.kind==='common');
  s.enemies=[a];s.items=[];s.projectiles=[];
  for(const e of [a,b])Object.assign(e,{kind:'blaeh',hp:1,x:0,z:-2});
  Object.assign(p,{x:0,z:0,yaw:0});
  g.step(1/30,{0:{fire:true,pitch:-.14}});
  const first=s.events.find(v=>v.kind==='horde');
  assert.ok(a.dead && first && p.marked>0);
  for(let i=0;i<306;i++)g.step(1/30);
  assert.equal(p.marked,0);
  s.enemies=[b];
  Object.assign(b,{x:p.x,z:p.z-2});
  g.step(1/30,{0:{fire:true,pitch:-.14}});
  const second=s.events.findLast(v=>v.kind==='horde');
  assert.ok(b.dead && second.time-first.time>10 && p.marked>0);
});

test('Bei der ersten Attacke wirkt der frühe Stoss, eine Stosskette hebt den zweiten Ansatz nicht auf',()=>{
  const {g,p,e,s}=windScene('trauernde',6,'lunge',60);
  const q=s.heroes[1];
  p.z=e.z+1.8;
  Object.assign(q,{x:.15,z:p.z});
  g.step(1/60,{0:{shove:true}});
  assert.equal(e.action,'stun');
  for(let n=0;n<20 && !e.wind;n++)g.step(1/60);
  assert.equal(e.attackKind,'lunge');
  const begin=e.windAt,health=e.hp;
  g.step(1/60,{1:{shove:true}});
  assert.equal(e.hp,health-10);assert.equal(e.windAt,begin);
  assert.equal(e.action,'wind');assert.equal(e.target,p.id);
  for(let i=0;i<30;i++)g.step(1/60);
  assert.equal(p.hp,42);assert.equal(s.events.filter(v=>v.kind==='strike').length,1);
});

test('Ein schwerer Treffer lässt bei vollen Lebenspunkten Zeit zur Reaktion, auch mit hohen Multiplikatoren',()=>{
  for(const difficulty of [0,1,2,3])for(const wave of [0,1,20]){
    const game=L4.game({difficulty,level:0,mode:wave?'survival':'campaign',humans:all,seed:418});
    const s=game.state,p=s.heroes[0];
    for(let i=0;!s.enemies.length && i<30*8;i++)game.step(1/30);
    const e=s.enemies[0];assert.ok(e);
    s.enemies=[e];s.projectiles=[];s.items=[];s.wave=wave;
    Object.assign(e,{x:0,y:0,z:-2,kind:'trauernde',hp:520});
    Object.assign(p,{x:0,y:0,z:0,yaw:0});
    for(const q of s.heroes.slice(1))Object.assign(q,{x:-6-q.id,y:0,z:0});
    for(let i=0;i<30*4 && p.hp===100;i++)game.step(1/30);
    const factor=[.55,1,1.46,2.14][difficulty]*(1+Math.min(1.5,wave*.078));
    assert.ok(Math.abs(p.hp-(100-Math.min(94,58*factor)))<1e-5);
    assert.ok(!p.down && !p.dead);
    game.step(.25);
    assert.ok(!p.down && !p.dead);
    if(!wave && difficulty===0){
      const before=p.hp;
      for(let i=0;i<120 && p.hp===before;i++)game.step(1/30);
      assert.ok(Math.abs(before-p.hp-43*factor)<1e-5);
    }
  }
});

test('Kopftreffer folgen der geduckten Pose von Springer und Trauernder bei beiden Takten',()=>{
  for(const hz of [30,60])for(const kind of ['springer','trauernde']){
    const {g,s,p,e}=windScene(kind,kind==='springer'?7:6,kind==='springer'?'leap':'lunge',hz);
    while(e.wind>.115)g.step(1/hz);
    const pose=L4.bodyPose(e,s.time);
    assert.ok(pose.lean>.1 && pose.height<(kind==='springer'?1.26:1.5));
    const dz=p.z-e.z+Math.cos(e.yaw)*pose.lean,dx=e.x-p.x+Math.sin(e.yaw)*pose.lean;
    const pitch=Math.atan2(e.y+pose.height*1.64/1.8-p.y-p.eye,Math.hypot(dx,dz));
    g.step(1/hz,{0:{fire:true,pitch,yaw:Math.atan2(dx,dz)}});
    assert.equal(e.hitZone,'head');
  }
});

test('Entdeckung, entfernter Ruf und Ausholen sind verschieden, ein abgebrochener Schlag bleibt ohne Kontakt',()=>{
  for(const hz of [30,60]){
    const {g,s,e}=windScene('common',1.2,'melee',hz);
    const warnings=s.events.filter(v=>v.kind==='warn' && v.who===e.id);
    assert.deepEqual(warnings.map(v=>v.cue),['alert','wind']);
    assert.equal(warnings[0].attackKind,undefined);
    g.step(1/hz,{0:{shove:true}});
    assert.equal(e.attackKind,null);assert.equal(e.wind,0);
    for(let i=0;i<hz*.5;i++)g.step(1/hz);
    assert.ok(!s.events.some(v=>v.kind==='strike' || v.kind==='hit'));
    const far=fixture({kind:'trauernde',distance:8,hp:520});
    for(let i=0;i<hz*5.1;i++)far.g.step(1/hz);
    const calls=far.s.events.filter(v=>v.kind==='warn');
    assert.ok(calls.length && calls.every(v=>v.cue==='call' && v.attackKind==null));
    assert.equal(far.e.rage,0);
  }
});
