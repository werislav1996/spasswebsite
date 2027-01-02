// node tests/ted-wars.test.cjs – plain scripts, same load order as the file and HTTP entry.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(base,file),'utf8');
for(const [,file,code] of read('ted-wars.html').matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
  const src=file?read(file):code;
  const fn=new Function(src);
  if(!src.includes('window.WAR_ASSETS='))fn();
  if(globalThis.WarGame)break;
}
const result=WarGame.verifyRules();
console.log(result.passed.length,'Regelprüfungen bestanden');
assert.equal(WarCampaign.missions.length,30);
for(const m of WarCampaign.missions){
  const g=new WarGame({seed:1}).start({mission:m.id});
  assert.equal(g.phase,'aim',m.title);
  assert(g.inventory().some(w=>w.available),m.title);
  assert(g.units.every(u=>u.grounded&&u.y<g.waterY&&!g._bodyBlocked(u.x,u.y)),m.title);
}


const step=(g,n,input={})=>{for(let i=0;i<n;i++)g.update(1/60,input);};

// One-pixel floor. Keep the production fixed step, collision mask and shot path.
function arena(){
  const g=new WarGame({seed:92}).start({mode:'hotseat'}),u=g.active,events=[];
  g.props=[];
  g.terrain._fillRect(0,0,1600,900,0);
  g.terrain._fillRect(0,400,1600,1);
  g.terrain._fillRect(456,122,88,10);
  g.units.forEach((v,i)=>Object.assign(v,{x:500+i*200,y:400}));
  g.onEvent=e=>{if(e.unit===u&&['rope','land','hit','death','splash'].includes(e.type))events.push(e);};
  return {g,u,events};
}
function attach(g,angle=90){
  assert(g.selectWeapon('rope')&&g.setAim(angle)&&g.fire()&&g.active.rope);
  return g.active.rope;
}
const near=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps,a+' ≠ '+b);
const kinds=events=>events.map(e=>e.type==='rope'?e.action:e.type);

for(const [tool,ticks,hp,y,after,expected] of [
  ['frei',40,140,399.79,127,['land','hit']],
  ['rope',39,140,384.33,140,['attach']],
  ['rope',40,140,394.56,140,['attach']],
  ['rope',40,10,394.56,10,['attach']],
  ['chute',40,140,396.36,140,[]]
]){
  const {g,u,events}=arena();
  Object.assign(u,{y:185,vy:0,grounded:false,hp});step(g,ticks);
  near(u.y,ticks===39?384.33:394.56,.005);
  if(tool!=='frei')assert(g.selectWeapon(tool)&&g.setAim(90)&&g.fire());
  step(g,1);
  near(u.y,y,.005);assert.equal(u.hp,after);assert(u.alive);
  assert.equal(u.grounded,tool==='frei');assert.equal(!!u.rope,tool==='rope');
  assert.equal(u.animation,tool==='frei'?'land':tool==='rope'?'rope':'jump');
  if(tool==='chute')assert(u.floating&&u.vy===108);
  assert.deepEqual(kinds(events),expected);
  if(tool==='frei'){
    attach(g);step(g,5,{up:true});
    assert(!u.grounded&&u.hp===127);assert.deepEqual(kinds(events),['land','hit','attach']);
  }
}
for(const flip of [false,true]){
  const {g,u}=arena();
  assert(g.jump());
  for(let n=0;n<75&&!u.grounded;n++)step(g,1);
  assert(u.grounded&&u.animation==='land'&&g.jump(flip));
  for(let i=1;i<=20;i++){
    step(g,1);
    assert(!u.grounded&&u.animation==='jump'&&g.time-u.landedAt>.24);
    assert.equal(u.backflip>0,flip);
  }
}
{
  const {g,u}=arena();
  Object.assign(u,{grounded:false,y:398,vy:200});step(g,1);
  assert.equal(u.animation,'land');
  g._damageUnit(u,5,'pistol',null,g.units[1].id);
  assert.equal(u.animation,'hurt');step(g,1);assert.equal(u.animation,'hurt');
}
// The same segment can contain both events, in either order. Reeling back off
// the floor must keep an earlier impact and its position, even with a live rope.
for(const [slack,up,landed] of [[.39,false,false],[.41,false,true],[.3,true,false],[.5,true,true]]){
  const {g,u,events}=arena(),owner=g.units[1];
  Object.assign(u,{grounded:false,y:399.6,vy:600,lastHitBy:owner.id});
  attach(g).length+=slack;step(g,1,{up});
  assert.equal(u.grounded,landed&&!up);assert(!g._bodyBlocked(u.x,u.y));
  assert.deepEqual(kinds(events),landed?['attach','land','hit']:['attach']);
  if(landed){near(events[1].y,400);assert.equal(events[2].owner,owner.id);}
  assert.equal(g.stats.damage[owner.team],landed?12:0);
  assert.equal(u.hp,landed?128:140);
  if(up)assert(u.y<399.6);
}
for(const [speed,damage] of [[130,0],[131,0],[455,0],[470,1],[980,35]]){
  const {g,u,events}=arena();
  Object.assign(u,{grounded:false,y:399.5,vy:speed-920/60});
  attach(g).length+=30;step(g,5);
  assert(u.grounded&&u.rope);assert.equal(u.hp,140-damage);
  assert.deepEqual(kinds(events),['attach',...(speed>130?['land']:[]),...(damage?['hit']:[])]);
}
{
  const {g,u,events}=arena();
  Object.assign(u,{grounded:false,y:394,vy:615,hp:10});
  const r=attach(g);g._carve(r.cellX,r.cellY,4);step(g,2);
  assert(!u.rope&&!u.alive&&g.phase==='resolve');
  assert.deepEqual(kinds(events),['attach','release','land','hit','death']);
}
{
  const {g,u}=arena();
  attach(g);g._carve(500,400,18);step(g,1);
  assert(!u.grounded&&!g._onFloor(u.x,u.y)&&!g._bodyBlocked(u.x,u.y)&&u.rope);
  g.terrain._fillRect(u.rope.cellX,u.rope.cellY,1,1,0);step(g,1);
  assert(!u.rope&&u.vy>0);
}
{
  const {g,u,events}=arena();
  Object.assign(u,{y:330,grounded:false});
  const r=attach(g),length=r.length;
  g.terrain._fillRect(430,240,150,1);
  step(g,12,{up:true});near(r.length,length-19);near(u.y,311);
  step(g,140,{up:true});near(r.length,36);near(u.y,288);
  assert(!g._bodyBlocked(u.x,u.y)&&!u.grounded);
  step(g,360,{down:true});near(r.length,540);assert(u.grounded&&u.rope);
  assert.deepEqual(kinds(events),['attach']);
}
{
  const {g,u,events}=arena();
  g.terrain._fillRect(450,400,100,1,0);
  g.startWater=g.waterY=420;
  Object.assign(u,{grounded:false,y:426,vy:500});
  attach(g).length+=35;step(g,2);
  assert.equal(u.deathReason,'water');assert.equal(g.phase,'resolve');
  assert.deepEqual(kinds(events),['attach','splash','death']);
}
{
  const a=arena(),b=arena();
  for(const {u} of [a,b])Object.assign(u,{grounded:false,y:280,vx:157,vy:40});
  attach(a.g).length+=80;step(a.g,12);step(b.g,12);
  for(const key of ['x','y','vx','vy'])near(a.u[key],b.u[key]);
  assert.deepEqual(kinds(a.events),['attach']);
}
// At an exact corner crossing, floor(x) still names the old cell when moving
// left. Cover both directions, both faces and a near miss on either side.
for(const dir of [-1,1])for(const below of [false,true])for(const offset of [.19,.2,.21]){
  const {g,u,events}=arena();
  g.terrain._fillRect(0,400,1600,1,0);
  g.terrain._fillRect(dir<0?0:512,400,dir<0?488:100,1);
  Object.assign(u,{x:500-dir*offset,y:below?448.2:399.8,grounded:false,
    vx:dir*600,vy:(below?-600:600)-920/60,rope:{x:500,y:131,length:350}});
  step(g,1);
  assert(!g._bodyBlocked(u.x,u.y));
  const landed=offset<=.2&&!below;
  assert.equal(u.grounded,landed);assert.equal(u.hp,landed?129:140);
  assert.deepEqual(kinds(events),landed?['land','hit']:[]);
  if(offset<=.2){near(u.y,below?448:400);near(u.x,500+dir*(10-offset));}
  else{near(u.x,500);near(u.y,below?438.2:409.8);}
}
for(const obstacle of ['slope','ceiling','floor']){
  const {g,u,events}=arena();
  Object.assign(u,{grounded:false,y:obstacle==='floor'?396:320,
    vx:obstacle==='ceiling'?-590:0,vy:obstacle==='floor'?980:obstacle==='slope'?600:0});
  g.terrain._fillRect(600,150,100,30);attach(g,45);
  if(obstacle==='slope')for(let i=0;i<66;i++)g.terrain._fillRect(514+Math.floor((65-i)/4),265+i,1,1);
  if(obstacle==='ceiling')g.terrain._fillRect(460,270,100,1);
  step(g,1);
  assert(!g._bodyBlocked(u.x,u.y)&&u.rope);
  if(obstacle==='ceiling'){
    near(u.y,318);assert(u.x<500);assert.deepEqual(kinds(events),['attach']);
  }else if(obstacle==='slope'){
    assert(u.x<504&&u.x>503&&u.grounded);near(u.y,323);
    assert.deepEqual(kinds(events),['attach','land']);
  }else{
    // A glancing catch leaves enough downward velocity for a damaging landing.
    near(u.y,400);assert(u.x>508&&u.grounded&&u.hp===138);
    assert.deepEqual(kinds(events),['attach','land','hit']);
  }
}
for(const character of ['ted','lara','martin','diana']){
  const {g,u}=arena();g.gravity=0;u.ammo.rope=Infinity;
  Object.assign(u,{x:500.87,y:338.43,vx:180,vy:0,grounded:false,character});
  g.terrain._fillRect(100,122,900,10);
  for(let i=0;i<40;i++){
    const s=g._shoulder(u),r=attach(g);
    near(u.y-s.y,character==='ted'?29:36);
    near(r.length,Math.hypot(s.x-r.x,s.y-r.y));
    assert(r.cellX===Math.floor(r.x)&&r.cellY===Math.floor(r.y)&&g.terrain.solid(r.cellX,r.cellY));
    const speed=Math.hypot(u.vx,u.vy);
    step(g,1);assert(i%2?g.fire():g.jump());
    assert(!u.rope&&Math.hypot(u.vx,u.vy)<=speed+1e-7&&u.vx>179);
  }
  u.vy=-240;const r=attach(g);step(g,2);
  near(u.vy,-240);assert(Math.hypot(u.x-r.x,g._shoulder(u).y-r.y)<r.length-6);
}
function atFrameRate(hz){
  const {g,u,events}=arena(),trace=[];
  Object.assign(u,{y:185,grounded:false});
  // All input edges are shared by the 60 Hz simulation and each render cadence.
  function frames(ticks,input={}){
    const n=ticks*hz/60;assert(Number.isInteger(n));
    for(let i=0;i<n;i++)g.update(1/hz,input);
    trace.push([g.time,u.x,u.y,u.vx,u.vy,u.rope?.length,u.animation,u.hp,u.grounded]);
  }
  frames(40);attach(g);frames(20,{up:true,move:1});frames(10,{down:true});
  assert(g.fire());frames(10,{move:-1});frames(40);
  near(g.time,2);assert.deepEqual(kinds(events),['attach','release','land']);
  return trace;
}
const reference=atFrameRate(60);
for(const hz of [30,120,144])assert.deepEqual(atFrameRate(hz),reference);
console.log('Seil, Landung, Folgeabsprung und identische Eingaben mit 30/60/120/144 Hz bestanden');

const play=id=>new WarGame({seed:3}).start({mission:id,edition:1});
const passed=g=>assert.equal(g.winner,0,'Mission '+g.mission.id);
for(const id of [3,12,23]){
  const g=play(id),u=g.active;
  for(const mark of g.objective.marks){
    if(mark.x-u.x>910)step(g,150,{move:1});
    assert(g.selectWeapon('pistol'));
    g.setAim(Math.atan2(g._shoulder(u).y-mark.y,mark.x-u.x)*180/Math.PI);
    assert(g.fire()&&mark.done);
    step(g,160);
  }
  passed(g);
}
for(const id of [7,17,27]){
  const g=play(id),u=g.active;
  for(const pt of g.objective.marks){
    g.setAim(Math.atan2(g._shoulder(u).y-323,pt.x-u.x)*180/Math.PI);
    assert(g.selectWeapon('rope')&&g.fire());
    for(let i=0;i<240&&!pt.done;i++){
      g.update(1/60,{move:Math.sign(pt.x-u.x-.17*u.vx),up:u.y>pt.y+32,down:u.y<pt.y+6});
    }
    assert(pt.done);
    if(u.rope)g.fire();
    for(let i=0;i<70;i++)g.update(1/60,{move:u.grounded?0:-Math.sign(u.vx)});
  }
  passed(g);
}
for(const id of [21,22]){
  const g=play(id),u=g.active;
  for(const x of (id===21?[460,780,950,1120]:[380,750,1080,1390])){
    g.setAim(Math.atan2(g._shoulder(u).y-285,x-u.x)*180/Math.PI);
    assert(g.selectWeapon('rope')&&g.fire());
    for(let i=0;i<260;i++)g.update(1/60,{move:Math.sign(x-u.x-u.vx*.19),up:true});
    if(u.rope)g.fire();
    if(x>=g.mission.x-35)for(let i=0;i<100;i++)g.update(1/60,{move:Math.sign(x-u.x-u.vx*.18)});
  }
  passed(g);
}
for(const id of [2,6,8,11,14,18,26,28]){
  const g=play(id),u=g.active,o=g.objective.marks[0];
  assert(!g.selectWeapon('teleport'));
  assert(g.selectWeapon('jetpack')&&g.fire());
  for(let i=0;i<500&&g.phase!=='over';i++){
    const dir=Math.sign(o.x-u.x-u.vx*(u.jetpack>0?.29:.23));
    g.update(1/60,{move:i<55?0:dir,up:u.jetpack>0&&u.y+.21*u.vy>225});
  }
  passed(g);
}
console.log('16 ursprüngliche Soloaufträge mit regulärer Steuerung gelöst');
for(const id of [17,27]){
  const g=new WarGame({seed:3}).start({mission:id}),u=g.active;
  assert.equal(g.terrain.form,id===17?'Schachtanlage':'Inselkette');
  assert.equal(play(id).terrain.generator,1);
  for(const [j,pt] of g.objective.marks.entries()){
    const bottom=g.terrain.surfaceAt(pt.x,400);
    assert.ok(id===17?bottom>650&&bottom<g.waterY:bottom>g.waterY);
    const aim=g.mission.anchors[j]-1;
    g.setAim(Math.atan2(g._shoulder(u).y-aim,pt.x-u.x)*180/Math.PI);
    assert(g.selectWeapon('rope')&&g.fire()&&u.rope);
    const steer=()=>Math.sign(pt.x-u.x-.17*u.vx);
    for(let i=0;i<320&&!pt.done;i++){
      step(g,1,{move:steer(),up:u.y>pt.y+32,down:u.y<pt.y+6});
    }
    assert(pt.done);
    for(let i=0;i<245&&g.phase!=='over';i++)step(g,1,{move:steer(),up:u.y>405});
    if(u.rope)g.fire();
  }
  passed(g);
}
console.log('Beide neuen Seilparcours mit regulären Eingaben gelöst');
// Die beiden freiwilligen Abschnitte starten am ersten Haken, ohne Kampagnenwertung.
{
  const train=drill=>new WarGame().start({mode:'training',drill,edition:1});
  assert.equal(train().inventory().length,52);
  for(const id of [17,27]){
    const g=train(id),m=WarCampaign.lookup(id);
    assert.equal(g.mode,'training');
    assert.equal(g.terrain.generator,2);
    assert.equal(g.seed,m.seed);
    assert.deepEqual(g.inventory().map(w=>w.id),['rope']);
    assert(g.active.rope&&!g.active.grounded);
    const from=g.objective.progress;
    assert.equal(from,id===17?0:2);
    assert.equal(g.objective.marks[from].y,m.rings[from]);
    assert(g.fire());
    step(g,1);
    assert.equal(g.winner,1);
    assert.equal(g.objective.progress,from);
    assert(g.objective.hint);
    g.start({mode:'training',drill:id});
    assert(g.active.rope&&g.phase==='aim'&&g.winner===null&&!g.objective.hint);
    const u=g.active;
    if(id===17){
      step(g,70,{down:true});
      assert.equal(g.objective.progress,1);
      assert.equal(g.winner,null,'Der Ring allein genügt nicht');
      assert(u.y>g.objective.rim.y);
      step(g,70,{up:true,move:1});
      assert(u.x-12>=g.objective.rim.x&&u.y<=g.objective.rim.y);
    }else{
      step(g,140,{up:true});
      assert.equal(g.objective.progress,3);
      assert(g.terrain.surfaceAt(u.x,u.y)>g.waterY);
      assert(g.fire());
      step(g,6);
      assert(!u.grounded&&!u.rope&&g.fire());
      assert(u.rope.x>m.course[2]&&u.rope.x<m.course[3]);
      for(let i=0;i<180&&g.phase!=='over';i++){
        step(g,1,{up:true,move:1});
        assert(!u.grounded,'Der Wechsel muss in der Luft gelingen');
      }
      assert.equal(g.objective.progress,4);
      assert(g.terrain.surfaceAt(u.x,u.y)>g.waterY);
    }
    assert.equal(g.winner,0);
    assert.equal(g.phase,'over');
    assert.equal(g.mode,'training');
    assert.equal(new WarGame().start({mission:id}).objective.progress,0);
  }
  const low=train(17);
  step(low,70,{down:true});assert(low.fire());step(low,1);
  assert.equal(low.winner,1);
  assert.match(low.objective.hint,/zu tief/);
  const late=train(27);
  step(late,140,{up:true});assert(late.fire());step(late,14);
  assert(!late.fire());step(late,100);
  assert.equal(late.winner,1);
  assert.match(late.objective.hint,/schneller/);
  const same=train(27);
  step(same,85,{up:true});assert(same.fire());same.setAim(90);
  assert(same.fire());step(same,1);
  assert.equal(same.winner,1,'Derselbe Träger gilt nicht als Wechsel');
  const retry=train(27);
  step(retry,85,{up:true});assert(retry.skipTurn());
  assert.equal(retry.objective.progress,2);
  assert(retry.active.rope&&retry.time===0);
}
console.log('Beide Seilübungen mit Eingaben, Fehlversuchen und Neustart bestanden');

// Regression routes, in the same simulation as a human against the regular opponent.
// Rocket power is in thousandths. Targeted actions use world coordinates.
const rocket=(angle,power)=>['bazooka',angle,power*.001];
const battles={
  1:[rocket(14,1000)],
  4:[['grenade',48,703*.001,4]],
  5:[rocket(62,640),rocket(6,653),rocket(62,773),rocket(42,831)],
  9:[['wall'],rocket(70,1000),rocket(66,1000)],
  10:[rocket(34,557),rocket(52,720),rocket(40,503),['afterwork',1586,687]],
  13:[['jetpack'],['fly'],['laser',-28.52],['laser',12.21]],
  15:[rocket(54,682),rocket(64,821),['afterwork',1586,614],rocket(12,965),
      ['seeker',35.09,.69],rocket(66,576),rocket(74,940),rocket(18,642)],
  16:[rocket(54,636),['afterwork',1586,665],['seeker',30,.69],['seeker',30.08,.69],
      rocket(64,970),rocket(60,973)],
  19:[['wall'],rocket(74,1000),['airstrike',1586,636],rocket(66,851)],
  20:[rocket(66,791),rocket(64,933),rocket(76,848),rocket(64,939),['afterwork',1172,443],
      ['seeker',36.62,.69],['seeker',36.62,.69],rocket(74,967),rocket(58,690)],
  24:[['teleport',1090,340],['afterwork',1179,405]],
  25:[rocket(36,684),rocket(32,565),rocket(72,702),rocket(72,586),rocket(18,842),
      rocket(60,278),['afterwork',563,507]],
  29:[['wall'],rocket(72,913),rocket(72,840),['afterwork',1350,496],['seeker',28,.69]],
  30:[rocket(46,683),rocket(56,862),rocket(38,603),rocket(58,146),rocket(30,669),['nine'],
      ['meteor',1176,538],['board',1453,605],rocket(62,962),['afterwork',1420,564]],
};
for(const [id,actions] of Object.entries(battles)){
  const g=play(Number(id));
  for(const [weapon,a=0,b=.65,fuse] of actions){
    // Let the clock advance on the first five turns to unlock the late-game drops.
    if(g.mission.id===30&&g.turnNumber<=9)step(g,13*60);
    assert(g.canAct,'Mission '+id+' vor '+weapon);
    if(weapon==='fly'){
      const u=g.active;
      step(g,60,{up:true});
      for(let i=0;i<295;i++)step(g,1,{move:Math.sign(1310-u.x-u.vx*.29),up:u.y+.21*u.vy>220});
      continue;
    }
    assert(g.selectWeapon(weapon),'Mission '+id+' mit '+weapon);
    const target=WAR_WEAPON_BY_ID[weapon].targeted;
    if(target)g.setTarget(a,b);
    if(fuse)g.setFuse(fuse);
    g.setAim(target?0:a);
    assert(g.fire(target ? .65 : b),'Mission '+id+' beim Auslösen von '+weapon);
    for(let i=0;i<1300&&(g.phase==='resolve'||!g.isHuman)&&g.phase!=='over';i++)step(g,1);
  }
  passed(g);
}
console.log(Object.keys(battles).length,'Kampfmissionen gegen die KI gewonnen');
assert.deepEqual(Object.keys(battles).map(Number),WarCampaign.missions.filter(m=>!WarCampaign.solo(m)).map(m=>m.id));
for(const m of WarCampaign.missions.filter(m=>!WarCampaign.solo(m))){
  const g=play(m.id);
  g._aiForAll=true;
  for(let i=0;i<3300&&g.phase!=='over';i++)g.update(.1);
  assert.equal(g.phase,'over',m.title);
  assert([0,1].includes(g.winner));
  assert(g.stats.damage.every(Number.isFinite));
  assert(g.stats.shots[1]+g.stats.shots[0]>0);
  assert(!g._attackPending());
}
console.log('14 KI-Simulationen der Kampfmissionen abgeschlossen');
{
  const g=new WarGame({seed:92}).start({mode:'hotseat',rules:{count:4,turn:45,hp:100,rise:0,wind:0,disabled:['bazooka']}});
  assert.equal(g.units.length,new Set(g.units.map(u=>u.id)).size);
  assert.equal(g.active.hp,100);assert.equal(g.wind,0);assert.equal(g.turnTime,45);
  assert(!g.selectWeapon('bazooka'));
  const first=g.active.id;
  for(const t of [1,2,3,0]){
    g.skipTurn();step(g,60);assert.equal(g.active.team,t);
  }
  assert.notEqual(g.active.id,first);
  for(const u of g.units)if(u.team===1)g._killUnit(u,'water');
  g.skipTurn();step(g,60);assert.equal(g.active.team,2);
  assert.equal(g._timeWinner(),'draw');
  for(const u of g.units)if(u.team!==3)g._killUnit(u,'water');
  step(g,1);assert.equal(g.winner,3);
}
{
  const map=WarWorld.decode({name:'Testinsel',version:1,theme:'space',seed:0,water:775,
    strokes:[{x:190,y:325,m:6,r:36},{x:180,y:330,m:0,r:9}],spawns:[{x:190,y:290}],objects:[{kind:'barrel',x:220,y:250}]});
  const g=new WarGame().start({map:JSON.parse(JSON.stringify(map))});
  assert.equal(g.terrain.generator,1);
  const modern=WarWorld.decode({...map,generator:2});
  assert.equal(new WarGame().start({map:modern}).terrain.generator,2);
  assert.equal(g.waterY,775);assert.equal(g.active.x,190);
  assert.equal(g.terrain.materialAt(190,305),6);assert(!g.terrain.solid(180,330));
  assert.equal(g.props[0].kind,'barrel');
  for(const bad of [{version:2},{generator:3},{water:-1},{seed:NaN},{strokes:[{r:5000,m:1,x:0,y:0}]},{objects:[{x:1,y:1,kind:'html'}]}])
    assert.throws(()=>WarWorld.decode({...map,...bad}));
}
console.log('Vier Teams, Kartenformat und ungültige Daten bestanden');

{
  const g=new WarGame({seed:7}).start({mode:'hotseat',rules:{limit:480,flood:360}});
  assert.equal(g.limit,480);
  g.time=340;step(g,1);assert.equal(g.waterY,g.startWater);
  g.time=370;step(g,1);assert(g.waterY<g.startWater);assert(!g._finalMinute);
  g.time=421;step(g,1);assert(g._finalMinute);
  const mission=new WarGame({seed:7}).start({mission:2,rules:{limit:600,flood:60}});
  assert.equal(mission.limit,mission.mission.limit||300);
  assert.equal(mission.floodAt,180);
}
