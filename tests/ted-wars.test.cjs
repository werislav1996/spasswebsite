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
