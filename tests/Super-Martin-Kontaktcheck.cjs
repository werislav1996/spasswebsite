// Kontaktproben mit dem echten Levelbau, der Eingabebelegung und dem festen 60-Hz-Schritt.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const S=require('./super-martin-engine.cjs'),T=S.Tour;
const {key}=require('./super-martin-paths.cjs');
const inputs=require('./super-martin-inputs.json');
const dt=1/60;
function start(id='1-1'){
  const g=new S.Game(),s=g.reset(id);g.start();
  return {g,s,p:s.player};
}
function run(g,code,n){
  for(let i=0;i<n&&g.state.mode==='playing';i++)g.update(dt,key(code,i));
}
const count=(g,type)=>g.events.filter(a=>a.type===type).length;
const feet=p=>p.y+p.h;
const kinds=new Map();
for(const c of S.courses)for(const e of S.makeLevel(c.id).enemies)if(!kinds.has(e.kind))kinds.set(e.kind,e);

// Für isolierte Kontakte nur einen echten Gegnertyp auf die erste freie Bodenfläche stellen.
function scene(kind='walker',id='1-1'){
  const {g,s,p}=start(id),e=structuredClone(kinds.get(kind));
  e.x=e.originX=p.x=150;s.enemies=[e];
  return {g,s,p,e};
}
function fall(p,e,gap=2,vy=240){
  Object.assign(p,{x:e.x,y:e.y-gap-p.h,vy,grounded:false,support:null,coyote:0});
}
function sleeper(id='8-2'){
  const {g,s,p}=start(id),e=s.enemies.find(a=>a.kind==='sleep');
  // In beiden Waldstrecken liegt die sichere Anlaufstrecke rechts vom Schläfer.
  const right=id==='6-2'||id==='8-2';
  p.x=e.x+(right?-350:350);
  return {g,s,p,e,dir:right?'>':'<'};
}

test('1–1 · Pilz in Schritt 53, genau ein Schaden in Schritt 142',()=>{
  const {g,s,p}=start();
  run(g,'>w',52);assert.equal(p.power,0);
  run(g,'>w',1);assert.equal(p.power,1);assert.equal(count(g,'powerup'),1);
  run(g,'>w',88);assert.equal(p.power,1);assert.equal(p.invulnerable,0);
  run(g,'>w',1);
  assert.equal(g.frame,142);assert.equal(s.mode,'playing');assert(s.enemies[0].alive);
  assert.equal(p.power,0);assert.equal(p.invulnerable,2);assert.equal(feet(p),444);
  assert.equal(count(g,'shrink'),1);assert.equal(count(g,'hit'),1);assert.equal(count(g,'stomp'),0);
});

test('1–1 · Früh über den Pilz, einmal sterben und wiederbeleben',()=>{
  const {g,s}=start();
  run(g,'>w',45);run(g,'>wj',4);run(g,'>w',93);
  assert.equal(g.frame,142);assert.equal(s.mode,'dead');assert(s.enemies[0].alive);
  assert(s.deathReason);assert.equal(count(g,'powerup'),0);
  g.update(dt,{});g.hurt(0);assert.equal(s.deaths,1);assert.equal(count(g,'death'),1);
  g.retry();assert.equal(s.mode,'playing');assert.equal(s.player.power,0);
  assert.equal(s.player.invulnerable,2.2);assert.equal(count(g,'retry'),1);
});

test('1–1 · Nach dem Ziegel ist der späte Sprung ein Seitentreffer ohne Stampferpunkte',()=>{
  const {g,s,p}=start();
  run(g,'>w',137);run(g,'>wj',1);run(g,'>w',3);
  const e=s.enemies[0],score=s.score;
  assert.equal(count(g,'block'),1);assert(feet(p)>e.y+16&&p.x+p.w<e.x);
  run(g,'>w',1);
  assert.equal(g.frame,142);assert.equal(p.power,0);assert(e.alive);
  assert.equal(s.score,score);assert.equal(count(g,'stomp'),0);assert.equal(count(g,'hit'),1);
});

test('1–1 · Rückstoss löst Standfläche und Sprungrecht, der nächste echte Absprung bleibt möglich',()=>{
  const {g,p}=start();run(g,'>w',142);
  assert.equal(p.vy,-220);assert.equal(p.grounded,false);assert.equal(p.support,null);
  assert.equal(p.coyote,0);assert.equal(p.jumpBuffer,0);
  run(g,'wj',1);assert(p.vy>-220&&p.vy<0);assert.equal(count(g,'jump'),0);
  run(g,'w',25);assert(p.grounded);assert.equal(count(g,'jump'),0);
  run(g,'wj',1);assert.equal(count(g,'jump'),1);assert(p.vy<-400);
});

test('Stampfer · Sofort aus der Kollision, einmal Punkte und ein Abprall',()=>{
  const {g,s,p,e}=scene();fall(p,e);g.update(dt,{});
  assert(!e.alive);assert.equal(p.vy,-410);assert.equal(s.score,200);assert.equal(p.stompCombo,1);
  run(g,'w',40);assert(p.grounded);assert.equal(feet(p),444);
  assert.equal(count(g,'stomp'),1);assert.equal(count(g,'hit'),0);assert.equal(s.score,200);
});

test('Trefferschutz · Dauerberührung verursacht bis zum Ablauf weder Tonereignis noch Tod',()=>{
  const {g,s,p,e}=scene();g.givePower('mushroom');p.invulnerable=0;e.vx=0;
  g.update(dt,{});assert.equal(p.invulnerable,2);
  // Martin nach dem Rückstoss für die Dauerberührung neben den stehenden Gegner setzen.
  Object.assign(p,{x:e.x,y:444-p.h,vx:0,vy:0});
  run(g,'w',119);
  assert(p.invulnerable>0&&p.invulnerable<.02);assert.equal(s.mode,'playing');
  assert.equal(count(g,'hit'),1);assert.equal(count(g,'shrink'),1);
  run(g,'w',1);assert.equal(p.invulnerable,0);assert.equal(s.mode,'dead');assert.equal(count(g,'death'),1);
});

test('Anzug · Treffer löscht aktive Fähigkeiten, Reserve und Fusshöhe bleiben erhalten',()=>{
  for(const form of ['ghost','cat','glide','ice','chili','magnet','burger']){
    const {g,p,s}=scene();g.givePower('burger');g.givePower(form);
    Object.assign(p,{phase:1,climb:true,gliding:true,invulnerable:0});
    g.update(dt,{});
    assert.equal(p.form,null,form);assert.equal(p.power,0);assert.equal(p.phase,0);
    assert(!p.climb&&!p.gliding);assert.equal(s.reserve,'burger');assert.equal(feet(p),444);
    assert.equal(count(g,'hit'),1);assert.equal(count(g,'shrink'),1);
  }
});

test('Joshi · Erst aufsitzen, Treffer abfangen, weglaufen und wieder rufen',()=>{
  const {g,s,p,e}=scene('walker','4-5');e.x=e.originX=730;
  g.givePower('ice');run(g,'>',45);assert(p.mounted);
  Object.assign(p,{vx:0,invulnerable:0});e.x=e.originX=p.x;
  g.update(dt,{});assert(!p.mounted&&s.mount.available&&s.mount.flee>0);
  assert.equal(p.form,'ice');assert.equal(p.power,2);assert.equal(p.invulnerable,2);
  assert.equal(count(g,'dismount'),1);assert.equal(count(g,'hit'),1);assert.equal(count(g,'shrink'),0);
  assert.equal(s.messageTime,0);assert.equal(p.hitText,'Joshi hat dich geschützt');
  const x=s.mount.x;run(g,'w',10);assert.notEqual(s.mount.x,x);
  run(g,'w',68);run(g,'wc',1);assert(p.mounted);assert.equal(count(g,'mount'),2);
});

test('1–1 · Nach dem Abfangen läuft Joshi vom Sattel aus los und lässt sich wieder einholen',()=>{
  const {g,s,p}=start();
  run(g,'>w',339);assert(p.mounted);
  run(g,'>w',1);assert(!p.mounted&&s.mount.flee>0);
  assert(Math.abs(s.mount.x+s.mount.w/2-(p.x+p.w/2+10))<3);
  run(g,'w',105);assert(!s.mount.flee);assert(s.mount.x<p.x-150);
  run(g,'<w',70);assert(p.mounted);assert.equal(count(g,'mount'),2);
});

test('Stern und Feierabend · Gegnerkontakt verbraucht weder Anzug noch Sonderzeit',()=>{
  for(const power of ['star','off']){
    const {g,p,e}=scene();g.givePower('ice');g.givePower(power);
    run(g,'w',1);assert(!e.alive);assert.equal(p.form,'ice');assert.equal(count(g,'hit'),0);
    assert.equal(p.star,12-dt);if(power==='off')assert.equal(p.off,p.star);
    run(g,'w',720);assert.equal(p.star,0);assert.equal(p.off,0);
  }
});

test('8–2 · Gehaltener Sprint weckt in Schritt 9, Angriff in 41, Treffer in 56',()=>{
  const {g,s,p,e}=sleeper();assert.equal(p.x,3650);assert.equal(e.x,4000);
  let warning,attack;
  for(let i=0;i<90&&s.mode==='playing';i++){
    g.update(dt,key('>',i));
    if(e.warning){warning??=g.frame;assert.equal(e.x,4000);}
    if(e.awake&&!e.warning&&e.vx<0)attack??=g.frame;
  }
  assert.equal(warning,9);assert.equal(attack,41);assert.equal(g.frame,56);
  assert.equal(s.mode,'dead');assert.equal(count(g,'death'),1);assert(e.alive);
});

test('8–2 · Leise rechts am Schläfer vorbei',()=>{
  const {g,s,p,e}=sleeper();run(g,'>w',138);
  assert.equal(g.frame,138);assert.equal(s.mode,'playing');assert(p.x>e.x+e.w);
  assert(!e.warning&&!e.awake&&e.alive);assert.equal(count(g,'hit'),0);
});

test('8–6 · Reibung in Schritt 186, danach unverändert über die Fluchtfahne ins Ziel',()=>{
  const {g,s,p}=start('8-6');let flag;
  for(const [code,n] of inputs[s.id])for(let i=0;i<n&&s.mode==='playing';i++){
    g.update(dt,key(code,i));
    if(g.frame===185){assert.equal(count(g,'hit'),1);assert.equal(p.vy,-220);}
    if(g.frame===186)assert.equal(p.vx,-98);
    if(s.checkpointId==='8-6/flag-3720')flag??=g.frame;
  }
  assert.equal(flag,1544);assert.equal(s.mode,'won');assert.equal(g.frame,1866);
});

test('Alle 39 gebauten Gegnertypen · Kontakt im Körper, ohne Schutz und ohne Stampfer',()=>{
  assert.equal(kinds.size,39);
  for(const kind of kinds.keys()){
    const {g,s,p,e}=scene(kind);
    // Flugbahnen zuerst auf ihre echte Position setzen. Die Blüte ist hier ausgefahren.
    p.y=10;if(kind==='snap')e.anim=1;g.updateEnemies(dt,p.y);
    fall(p,e,-25,0);g.update(dt,{});
    assert.equal(count(g,'stomp'),0,kind);
    if(kind==='scrub'){
      assert.equal(s.mode,'playing');assert.equal(count(g,'bump'),1);
      assert.equal(Math.abs(p.vx),325);assert.equal(p.vy,-155);assert(p.shove>0);
      assert.equal(p.coyote,0);assert.equal(p.jumpBuffer,0);assert.equal(p.support,null);
    }else if(kind==='sleep'){
      assert.equal(s.mode,'playing');assert(!e.awake);assert.equal(count(g,'bump'),0);
    }else{
      assert.equal(s.mode,'dead',kind);assert.equal(count(g,'death'),1,kind);
    }
  }
});

test('Eckkontakt von links und rechts · Die zuerst berührte Fläche entscheidet',()=>{
  for(const dir of [1,-1])for(const [distance,gap,top] of [[1,4,true],[3.2,4,false],[.2,-1,false]]){
    const {g,s,p,e}=scene();
    e.vx=0;fall(p,e,gap,300);p.vx=dir*216;
    p.x=dir>0?e.x-p.w-distance:e.x+e.w+distance;
    // Horizontal 3.6, vertikal ca. 5.4 Pixel pro Schritt. Bei 3.2 ist der Fuss schon zu tief.
    run(g,dir>0?'>w':'<w',1);
    assert.equal(e.alive,!top);assert.equal(count(g,'stomp'),Number(top));
    assert.equal(s.mode,top?'playing':'dead');
  }
});

test('Bewegte Oberkante · Entgegenkommen, schneller fallen, Aufstieg und Stacheln',()=>{
  for(const [kind,enemyV,gap,playerV,stomp] of [
    ['walker',-240,4,60,true],['walker',120,-2,60,false],
    ['walker',-300,1,-120,false],['thorn',0,2,240,false]
  ]){
    const {g,s,p,e}=scene(kind);e.y=335;e.vy=enemyV;fall(p,e,gap,playerV);
    g.update(dt,{jump:true});
    assert.equal(count(g,'stomp'),Number(stomp),kind+' '+enemyV);
    assert.equal(s.mode,stomp?'playing':'dead');assert.equal(e.alive,!stomp);
  }
});

test('Alte Fusslinie · Wachstum im Kontakt und Schrumpfen unter einer Presse',()=>{
  for(const growing of [true,false]){
    const {g,s,p,e}=scene();
    if(growing)s.pickups=[{...s.pickups[0],x:p.x,y:370}];
    else{
      g.givePower('mushroom');p.invulnerable=0;
      s.presses=[{...S.makeLevel('8-6').presses[0],x:e.x,offset:3.4}];
    }
    fall(p,e);const old=feet(p);g.update(dt,{});
    assert.equal(p.previousFeet,old);assert.equal(p.h,growing?100:60);
    assert.equal(e.alive,!growing);assert.equal(count(g,'stomp'),Number(growing));
    assert.equal(count(g,'hit'),Number(!growing));
  }
});

test('Zwei überlappende Gegner · Pro Schritt höchstens ein Treffer oder ein Stampfer',()=>{
  for(const fromAbove of [false,true]){
    const {g,s,p,e}=scene();s.enemies.push({...e,id:'zweiter'});
    if(fromAbove)fall(p,e);
    else{g.givePower('mushroom');p.invulnerable=0;}
    const before=s.score;g.update(dt,{});
    assert.equal(s.mode,'playing');assert.equal(count(g,'hit'),Number(!fromAbove));
    assert.equal(count(g,'stomp'),Number(fromAbove));assert.equal(p.vy,fromAbove?-410:-220);
    assert.equal(s.score-before,fromAbove?200:0);assert.equal(s.enemies.filter(a=>a.alive).length,fromAbove?1:2);
    assert.equal(p.stompCombo,Number(fromAbove));
  }
});

test('Stampfer · Scheitelhöhen nach kurzem und gehaltenem Sprung mit Original- und Tourphysik',()=>{
  for(const [id,hold,impulse,height] of [
    ['1-1',false,-410,22.256],['1-1',true,-410,54.556],
    ['4-1',false,-410,21.731],['4-1',true,-609,122.847]
  ]){
    const {g,p,e}=scene('walker',id);fall(p,e);g.update(dt,{jump:hold});
    assert.equal(p.vy,impulse);const at=feet(p);let apex=at;
    for(let i=0;i<60&&!p.grounded;i++){g.update(dt,{jump:hold});apex=Math.min(apex,feet(p));}
    assert(Math.abs(at-apex-height)<.001,id+' '+(at-apex));assert(p.grounded);
  }
});

test('Eisreibung · Eine Querbeschleunigung, kein alter Sprungpuffer und kein Übertrag beim Neustart',()=>{
  const {g,p,s,e}=scene('walker','4-1');
  s.zones=[{...S.makeLevel('2-4').zones.find(a=>a.kind==='ice'),x:0,end:500}];
  g.givePower('mushroom');p.invulnerable=0;e.x+=12;
  g.update(dt,{});assert(p.ice);assert.equal(p.vx,-150);assert.equal(p.hitGroundCarry,true);
  run(g,'>w',1);assert.equal(p.vx,-150+538*dt);assert(!p.hitGroundCarry);
  run(g,'>w',1);assert.equal(p.vx,-150+538*dt+1390*dt);
  g.reset('4-1');g.start();const fresh=g.state.player;
  g.givePower('mushroom');fresh.invulnerable=0;fresh.jumpBuffer=.1;
  g.hurt(300);assert.equal(fresh.jumpBuffer,0);assert(fresh.hitGroundCarry);
  g.die('Probe');g.retry();assert(!g.state.player.hitGroundCarry);
});

test('Schläfer in allen vier Strecken · Gehen bleibt leise, Sprint führt nach der Warnung zum Angriff',()=>{
  for(const id of ['5-4','5-5','6-2','8-2'])for(const walk of [true,false]){
    const {g,s,p,e,dir}=sleeper(id);let warned=false,attacked=false;
    for(let i=0;i<(walk?138:90)&&s.mode==='playing';i++){
      g.update(dt,key(dir+(walk?'w':''),i));
      if(e.warning){warned=true;assert.equal(Math.abs(e.vx),0);assert.equal(e.kickGrace,0);}
      if(e.awake&&!e.warning){assert(warned);assert.equal(Math.abs(e.vx),142);attacked=true;}
    }
    assert.equal(warned,!walk,id);assert.equal(attacked,!walk,id);
    assert.equal(s.mode,walk?'playing':'dead',id);
    if(walk)assert(dir==='>'?p.x>e.x+e.w:p.x+p.w<e.x,id);
  }
});

test('Schläfer · Abbremsen, umdrehen, wieder einschlafen und erneut wecken',()=>{
  for(const code of ['w','<w']){
    const {g,s,p,e}=sleeper();
    run(g,'>',9);assert(e.warning);run(g,code,12);run(g,'w',20);
    assert(!e.warning&&e.awake>0);assert.equal(e.vx,-142);
    run(g,'w',130);assert.equal(s.mode,'playing');assert.equal(e.awake,0);assert.equal(Math.abs(e.vx),0);
    p.x=e.x-300;run(g,'>',9);assert(e.warning);assert(e.awake>1.96);
  }
});

test('Schläfer · Harmlos während der Warnung, Joshi oder Stern beim Angriff',()=>{
  const warning=sleeper();run(warning.g,'>',9);
  warning.p.x=warning.e.x;run(warning.g,'w',1);
  assert(warning.e.warning);assert.equal(warning.s.mode,'playing');assert.equal(warning.e.kickGrace,0);
  for(const star of [false,true]){
    const {g,s,p,e,dir}=sleeper('5-4');run(g,dir,41);assert(e.awake&&!e.warning);
    if(star)g.givePower('star');
    else{g.mountPlayer();assert(p.mounted);p.invulnerable=0;}
    p.x=e.x;run(g,'w',1);
    assert.equal(s.mode,'playing');assert.equal(e.alive,!star);
    assert.equal(count(g,'dismount'),Number(!star));assert.equal(count(g,'hit'),Number(!star));
  }
});

test('Prüfansicht · Der abgewehrte Kontakt benennt die aktive Schutzquelle',()=>{
  for(const [reason,prepare] of [
    ['Pilz',g=>g.givePower('mushroom')],['Anzug',g=>g.givePower('ghost')],
    ['Joshi',g=>g.mountPlayer()],['Stern',g=>g.givePower('star')],['Feierabend',g=>g.givePower('off')],
    ['Wiederbelebung',g=>{g.die('Probe');g.retry();}],
    ['Trefferschutz',g=>{g.givePower('mushroom');g.state.player.invulnerable=0;g.hurt(220);}],
    ['Röhre',g=>{
      const pipe=g.state.pipes.find(a=>a.partner!==null),p=g.state.player;
      p.x=pipe.x+20;p.y=pipe.y-p.h;g.updatePipes({down:true});
    }]
  ]){
    const {g,s,e}=scene();prepare(g);
    e.x=e.originX=s.player.x;e.y=feet(s.player)-e.h;g.drainEvents();g.update(dt,{});
    assert.equal(s.contact?.result,'geschützt',reason);assert.equal(s.contact.reason,reason);
    assert.equal(s.contact.at,s.time);assert.equal(count(g,'hit'),0);assert.equal(s.mode,'playing');
  }
});

function projectile(kind,x,y,vx=0,owner='boss'){
  return {kind,x,y,vx,vy:0,r:8,owner,alive:true,life:2};
}

test('Presse, Gegner und Geschoss im selben Schritt · Nur eine Schadensstufe',()=>{
  for(const mounted of [false,true]){
    const {g,s,p,e}=scene();g.givePower('glide');if(mounted)g.mountPlayer();p.invulnerable=0;
    s.presses=[{...S.makeLevel('8-6').presses[0],x:e.x,offset:3.4}];
    const q=projectile('ball',e.x+12,e.y+10);s.projectiles.push(q);g.update(dt,{});
    assert.equal(s.presses[0].signal,'red');assert(!q.alive);assert(e.alive);
    assert.equal(s.mode,'playing');assert.equal(count(g,'hit'),1);assert.equal(s.deaths,0);
    assert.equal(count(g,'shrink'),Number(!mounted));assert.equal(count(g,'dismount'),Number(mounted));
    assert.equal(p.form,mounted?'glide':null);assert(!p.mounted);assert.equal(s.contact.result,'Schaden');
  }
});

test('Eisschuss · Plattform, Auftaufrist, wieder gefährlicher Körper',()=>{
  const {g,s,p,e}=scene();e.vx=0;
  s.projectiles.push(projectile('ice',e.x+12,e.y+10,100,'player'));g.updateProjectiles(dt);
  assert.equal(e.frozen,5);assert(e.oneWay);fall(p,e);g.update(dt,{});
  assert.equal(p.support,e);assert.equal(feet(p),e.y);assert.equal(s.contact.reason,'Eis');
  e.frozen=dt;g.update(dt,{});assert.equal(e.frozen,0);assert(!e.oneWay);assert(!p.grounded);assert.equal(p.support,null);
  assert.equal(s.contact.reason,'Auftauen');assert.equal(e.kickGrace,0);
  // Die Schonfrist gilt seitlich. Von oben wäre nach dem Auftauen ein Stampfer möglich.
  Object.assign(p,{x:e.x-20,y:444-p.h,support:null});
  run(g,'w',32);assert.equal(s.mode,'playing');assert.equal(count(g,'stomp'),0);
  run(g,'w',2);assert.equal(s.mode,'dead');assert.equal(count(g,'death'),1);
});

test('Schild · Feuer von vorn und hinten, Joshi-Hand und Schutz des Sanitäters',()=>{
  for(const [kind,vx,blocked] of [['fire',100,true],['fire',-100,false],['finger',100,false]]){
    const {g,s,e}=scene('shield');
    s.projectiles.push(projectile(kind,e.x+16,e.y+10,vx,'player'));g.updateProjectiles(dt);
    assert.equal(e.alive,blocked);assert.equal(count(g,'bump'),Number(blocked));assert.equal(s.projectiles.length,0);
  }
  const {g,s,p,e}=scene();e.guarded=2.25;
  s.projectiles.push(projectile('fire',e.x+16,e.y+10,100,'player'));g.updateProjectiles(dt);
  assert(e.alive&&e.guarded>0);fall(p,e);g.update(dt,{});
  assert(e.alive);assert.equal(e.guarded,0);assert.equal(s.score,0);assert.equal(p.vy,-410);
  fall(p,e);g.update(dt,{});assert(!e.alive);assert.equal(count(g,'stomp'),1);
});

test('Flügel, Panzerwechsel, Kick in beide Richtungen und zwei getrennte Kombotreffer',()=>{
  const {g,s,p,e}=scene('wing');
  fall(p,e);g.update(dt,{});assert.equal(e.kind,'shell');assert.equal(e.shellState,'walking');
  assert.equal(s.score,100);assert(e.stagger>0);
  fall(p,e);g.update(dt,{});assert.equal(e.shellState,'idle');assert.equal(s.score,200);
  for(const dir of [-1,1]){
    const {g,s,p,e}=scene('shell');g.retractShell(e);e.kickGrace=0;
    p.x=e.x-dir*22;g.update(dt,{});
    assert.equal(e.shellState,'sliding');assert.equal(e.vx,dir*360);assert.equal(count(g,'shellKick'),1);
    const before=s.score;
    for(const n of [1,2])s.enemies.push({...kinds.get('walker'),x:e.x+dir*(e.w+n),id:'Ziel-'+n});
    g.update(dt,{});assert.equal(count(g,'shellHit'),2);assert.equal(count(g,'combo'),1);
    assert.equal(e.shellCombo,2);assert.equal(s.score-before,600);assert.equal(s.mode,'playing');
  }
});

test('Schnappblüte · Versteckt ungefährlich, nach dem Ausfahren gefährlich',()=>{
  const {g,s,p,e}=scene('snap');
  g.update(dt,{});assert(e.hidden&&e.blocked);assert.equal(s.mode,'playing');
  p.x=e.x+100;run(g,'w',70);assert(!e.hidden);assert.equal(s.mode,'playing');
  p.x=e.x;p.y=e.y;g.update(dt,{});assert.equal(s.mode,'dead');assert.equal(count(g,'death'),1);
});

test('Fallen · Warnung vor Wurzeln, Blitz und Feuer, Schaden nur im aktiven Zeitfenster',()=>{
  const traps=new Map();
  for(const c of S.courses)for(const a of S.makeLevel(c.id).traps||[])traps.set(a.kind,a);
  assert.deepEqual([...traps.keys()].sort(),['bolt','flame','root']);
  for(const [kind,a] of traps){
    const {g,s,p}=start('4-1'),trap={...a,x:p.x,offset:2.5};
    s.traps=[trap];g.update(dt,{});assert(trap.warn&&!trap.live,kind);assert.equal(s.mode,'playing');
    run(g,'w',35);assert(trap.live&&!trap.warn,kind);assert.equal(s.mode,'dead');assert.equal(count(g,'death'),1);
  }
});

test('Strahlen · Kleine, grosse und berittene Trefferfläche, geduckt unter dem Strahl',()=>{
  for(const big of [false,true])for(const riding of [false,true])for(const duck of [false,true]){
    const {g,s,p}=start('4-5');
    if(big)g.givePower('burger');if(riding)g.mountPlayer();p.invulnerable=0;
    const beam={...S.makeLevel('6-1').zones.find(a=>a.kind==='beam'),x:0,end:300,value:big?360:391};
    s.zones=[beam];g.update(dt,{down:duck});
    const hit=!duck||riding;
    assert.equal(count(g,'dismount'),Number(hit&&riding));
    assert.equal(count(g,'shrink'),Number(hit&&!riding&&big));
    assert.equal(count(g,'death'),Number(hit&&!riding&&!big));
  }
});

test('Bossgeschosse · Grüne Rückläufer schaden nur dem Boss, Stühle federn nur von oben',()=>{
  for(const [id,kind] of [['2-3','snow'],['3-3','can']]){
    const {g,s,p}=start(id),b=s.boss;b.active=true;p.x=b.arenaLeft+70;
    g.roll(kind,1);const q=s.projectiles[0];q.returning=true;q.x=p.x+15;
    g.updateProjectiles(dt);assert(q.alive);assert.equal(s.mode,'playing');assert(!b.vulnerable);
    q.x=b.x+15;g.updateProjectiles(dt);assert(!q.alive);assert(b.vulnerable);assert.equal(b.phase,'recover');
  }
  for(const above of [false,true]){
    const {g,s,p}=start('6-6'),q={...projectile('seat',p.x+12,413,-207),r:23};
    if(above)Object.assign(p,{y:333,vy:280,grounded:false});
    s.projectiles.push(q);g.updateProjectiles(dt);assert(!q.alive);
    assert.equal(s.mode,above?'playing':'dead');if(above)assert.equal(p.vy,-445);
  }
});

test('Geheimräume · Eigene Gegnerliste und erneuter Versuch beim Eiswächter',()=>{
  const seen=[];
  for(const id of Object.keys(T.gates)){
    const {g,s,p}=start(id);s.hatch.open=true;p.x=s.hatch.x-p.w/2;
    assert(T.after(g,{downPressed:true}));const room=g.state;
    assert.equal(room.room,s.hatch.power);assert.equal(room.boss,null);
    for(const e of room.enemies)seen.push([id,e.kind]);
    if(room.room!=='ice')continue;
    const q=room.player;q.x=room.enemies[0].x;q.invulnerable=0;
    g.update(dt,{});assert.equal(q.power,0);assert.equal(room.mode,'playing');
    q.invulnerable=0;g.update(dt,{});assert.equal(room.mode,'dead');g.retry();
    assert.equal(g.state.room,'ice');assert.equal(g.state.player.form,'ice');assert.equal(g.outside,s);
  }
  assert.deepEqual(seen,[['2-4','walker']]);
});

test('Hoher Fall · Während des Rückpralls kein zweiter Kontakt mit Schild oder Nachbar',()=>{
  for(const shield of [false,true])for(const speed of [600,850]){
    const {g,s,p,e}=scene();
    if(shield)e.guarded=2.25;
    else s.enemies.push({...e,id:'zweiter'});
    fall(p,e,2,speed);g.update(dt,{});
    assert.equal(p.vy,-410);assert.equal(p.stompCombo,1);assert.equal(e.alive,shield);
    run(g,'w',5);assert(feet(p)<e.y);assert.equal(s.mode,'playing');
    assert.equal(count(g,'death'),0);assert.equal(count(g,'hit'),0);
    assert.equal(s.score,shield?0:200);assert.equal(count(g,'stomp'),shield?0:1);
    const remaining=s.enemies.find(a=>a.alive);
    assert(remaining);fall(p,remaining);g.update(dt,{});
    assert(!remaining.alive);assert.equal(p.stompCombo,2);
  }
});

test('Stern · Zwei deckungsgleiche Gegner verschwinden mit nur einer Wertung',()=>{
  const {g,s,e}=scene();s.enemies.push({...e,id:'zweiter'});g.givePower('star');
  const before=s.score;g.update(dt,{});
  assert(s.enemies.every(a=>!a.alive));assert.equal(s.score-before,200);
  assert.equal(count(g,'stomp'),1);assert.equal(count(g,'hit'),0);
});

test('4–5 · Vor dem Sturzflug warnt die Möwe, aus der Ferne greift sie nicht nochmals an',()=>{
  const {g,s,p}=start('4-5'),e=s.enemies.find(a=>a.kind==='gull');
  p.x=e.x-160;let warned=0;
  for(let i=0;i<220&&!e.dive;i++){
    e.anim+=dt;T.enemy(g,e,dt);if(e.warning)warned++;
  }
  assert(warned>=30);assert.equal(e.dive,-1);assert(!e.warning);
  p.x=e.originX+800;
  for(let i=0;i<250;i++){
    e.anim+=dt;T.enemy(g,e,dt);
    if(i>=105){assert.equal(e.dive,0);assert(e.y<=e.originY+39);}
  }
});
