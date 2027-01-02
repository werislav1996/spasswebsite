const {test}=require('node:test');
const assert=require('node:assert/strict');
const S=require('./super-martin-engine.cjs'),T=S.Tour;
const {key,advance}=require('./super-martin-paths.cjs');
const chamber=require('./super-martin-secrets.cjs');
const inputs=require('./super-martin-inputs.json');
const step=1/60;
const newGame=id=>{const g=new S.Game();g.reset(id);g.start();return g;};

test('Bestand · neun Hauptwege, Abzweige, Röhren, Maschinen und Bossversuche',()=>{
  const runs=S.verifyCampaign();
  assert.equal(runs.length,9);
  assert.deepEqual(runs.map(r=>r.frames),[2848,675,1325,1364,715,1636,980,709,1544]);
});
test('Levelbuch · unabhängige Zustände, eindeutige IDs und spielbare Inhalte',()=>{
  assert.equal(new Set(S.courses.map(c=>c.id)).size,55);
  const enemies=new Set(),bosses=new Set();
  for(let i=1;i<=8;i++)assert.equal(S.courses.filter(c=>!c.hidden&&c.world===i).length,6);
  for(const c of S.courses){
    const a=S.makeLevel(c.id),b=S.makeLevel(c.id);
    assert.notEqual(a.platforms,b.platforms);
    assert.equal(a.medals.length,3);
    assert.equal(new Set(a.medals).size,3);
    if(a.tin)assert.equal(a.medals[0],a.tin);
    if(c.next)assert(S.courses.some(other=>other.id===c.next));
    if(a.boss)bosses.add(a.boss.kind);
    for(const e of a.enemies)enemies.add(e.kind);
  }
  assert.equal(bosses.size,12);assert.equal(enemies.size,39);
});

function retryAtFlag(g){
  const s=g.state,cp=s.checkpoints[s.checkpoint-1],expected=cp.floor??444;
  for(const reload of [false,true]){
    let game;
    if(reload){
      game=new S.Game();game.reset(s.id);
      assert(T.loadFlag(game,JSON.parse(JSON.stringify(T.saveFlag(s)))));
    }else{
      game=Object.assign(new S.Game(),{state:structuredClone(s)});
      game.die('Test');game.retry();
    }
    const a=game.state;
    assert.equal(a.checkpointId,cp.id);assert.equal(a.player.x,cp.spawn);
    assert.deepEqual(a.medals.map(m=>m.collected),s.medals.map(m=>m.collected));
    assert.equal(a.score,s.score);
    assert.equal(a.coins,s.coins);
    assert.equal(a.player.y+a.player.h,expected);
    if(a.tour)assert.equal(a.player.mounted,cp.gift.mounted);
    game.pause();const time=a.time;
    advance(game,'>j',20);assert.equal(time,a.time);game.resume();
    for(let i=0;i<90;i++)game.update(step,{});
    assert.equal(a.mode,'playing',cp.id);assert.equal(a.player.y+a.player.h,expected,cp.id);
    assert(a.player.grounded,cp.id);
  }
}
test('Von einem leeren Platz zu 100 % über Eingaben · 55 Ziele, 165 Dosen, 75 Fahnen und 9 Geheimziele',()=>{
  const records={},visited=new Set(),mounts=new Set(),guardians=new Set();
  let flags=0;
  for(const c of S.courses){
    assert(T.open(c,records),'Weg gesperrt '+c.id);
    const g=newGame(c.id),s=g.state,b=s.boss;
    let last=0,hits=0,previous=b?.hp,attack=false;
    const phases=new Set();
    for(const [code,n] of inputs[c.id]){
      for(let f=0;f<n&&s.mode==='playing';f++){
        g.update(step,key(code,f));
        assert.equal(g.state,s);
        assert(Number.isFinite(s.player.x+s.player.y+s.cameraX+s.cameraY));
        if(s.checkpoint>last){retryAtFlag(g);last=s.checkpoint;flags++;}
        if(s.player.mounted)mounts.add(c.id);
        if(b?.active){
          phases.add(b.phase);
          assert.equal(s.goalFlag.active,false);assert.equal(b.hp>0,true);
          if(!b.vulnerable){const before=b.hp;g.hitBoss();assert.equal(b.hp,before);}
          if(b.phase==='attack'||b.phase==='snow')attack=true;
        }
        if(b&&b.hp<previous){hits++;previous=b.hp;}
      }
    }
    assert.equal(s.mode,'won',c.id);
    assert.equal(last,c.flags.length,c.id);
    assert.equal(s.goalFlag.active,true);assert(s.medals.every(m=>m.collected),c.id);
    if(b){
      assert.equal(hits,b.maxHp,c.id);assert.equal(b.phase,'defeated');assert.equal(b.hp,0);
      if(b.tour){assert(attack&&phases.has('windup')&&phases.has('recover'));guardians.add(b.kind);}
      if(b.kind==='final')assert(s.escape&&s.chase.done);
    }
    visited.add(c.id);T.record(records,s);
    if(T.gates[c.id]){
      const alt=chamber(c.id);T.record(records,alt);
      assert(T.open(S.courses.find(l=>l.id===alt.next),records));
      assert.equal(records[c.id].normal,true);assert.equal(records[c.id].mask,7);
    }
    if(c.id==='7-6')assert(!T.stats(records).bonus);
    if(c.id==='8-6')assert(T.stats(records).bonus);
  }
  assert.equal(guardians.size,8);assert(mounts.size>1);assert.equal(visited.size,55);assert.equal(flags,75);
  assert.deepEqual(T.stats(records),{medals:165,exits:55,secret:9,bonus:true,percent:100});
});
test('Drei alte Speicherformate, Teilstände, Grenzwerte und getrennte Ausgänge',()=>{
  const old={time:37,score:47,tin:true};
  const records=T.migrate(null,old);
  assert.equal(records['1-1'].score,47);
  const raw={'1-1':old,'1-3':{...old,time:-1},'2-1':{...old,badge:'Express'},'3-3':{...old,tin:false}};
  const data=T.migrate(raw);
  assert.equal(data['1-3'],undefined);assert.equal(data['2-1'].mask,1);assert.equal(data['2-1'].badge,'Express');
  assert.equal(data['3-3'].mask,0);
  T.record(data,chamber('3-4'));assert(!data['3-4'].normal);assert(data['3-4'].secret);
  assert(!T.open(S.courses.find(c=>c.id==='3-5'),data));
  assert(T.open(S.courses.find(c=>c.id==='3-6'),data));
  const late={'8-6':{normal:true,mask:3}};
  for(const a of S.courses.slice(0,23))late[a.id]={mask:7};
  assert.equal(T.stats(late).medals,71);assert(!T.stats(late).bonus);
  late['8-6'].mask=7;assert(T.stats(late).bonus);
});
test('Sprunghöhen, Luftlenkung, Sprungpuffer und Kulanz nach der Kante',()=>{
  function apex(code){
    const g=newGame('4-1');let y=444;
    for(let i=0;i<63;i++){
      const input=key(code,i);if(code==='tap'){input.jumpPressed=!i;input.jump=!i;}
      g.update(step,input);y=Math.min(y,g.state.player.y+g.state.player.h);
    }
    return y;
  }
  assert(apex('j')<apex('tap')-70);
  const g=newGame('4-1'),p=g.state.player;
  advance(g,'>j',17);assert(p.vx>0);advance(g,'<h',25);assert(p.vx<0);
  p.grounded=false;p.coyote=.07;p.vy=110;advance(g,'j',1);assert(p.vy<-400);
  p.coyote=0;p.y=444-p.h-4;p.vy=350;advance(g,'j',2);assert(p.vy<-400);
});
test('Anzüge, Reserve, Eisplattform, Joshi, Kiste, Geisterwand und Zeitlimit',()=>{
  for(const form of Object.keys(T.powers)){
    const g=newGame('4-3'),p=g.state.player;g.givePower(form);
    assert(g.drainEvents().some(e=>e.type==='suit'&&e.suit===form));
    g.action();assert.equal(g.state.projectiles.some(q=>q.kind==='fire'),form==='chili');
    if(form==='off'){assert(p.star>0);advance(g,'',730);assert.equal(p.star,0);assert.equal(p.off,0);}
    else assert.equal(p.form,form);
  }
  const g=newGame('6-5'),s=g.state;g.givePower('burger');g.givePower('ghost');advance(g,'',60);advance(g,'r',1);
  assert.equal(s.player.form,'burger');assert.equal(s.reserve,'ghost');assert.equal(s.player.invulnerable,0);
  advance(g,'>',49);advance(g,'d',1);assert(s.player.carry);advance(g,'x',1);assert(!s.player.carry);assert(s.crates[0].launched);
  const ride=newGame('4-5'),q=ride.state.player;
  advance(ride,'>',49);assert(q.mounted);advance(ride,'j',24);advance(ride,'j',1);assert(q.flapped&&q.vy<0);
  q.invulnerable=0;ride.hurt(q.x+100);assert(!q.mounted);advance(ride,'',78);advance(ride,'c',1);assert(q.mounted);
  for(const id of ['2-4','6-2','7-1'])assert(chamber(id).alt);
});

test('Jede Schiene bewegt Martin und Standfläche zusammen, alle Rückwege bleiben offen',()=>{
  let tested=0;
  for(const c of S.courses){
    const rails=S.makeLevel(c.id).rails||[];
    for(let i=0;i<rails.length;i++){
      const g=newGame(c.id),s=g.state,p=s.player,a=s.rails[i];
      p.support=a;p.grounded=true;p.x=a.x+a.w/2-p.w/2;p.y=a.y-p.h;
      if(a.type==='metal'){p.form='magnet';p.vx=120;}
      const x=a.x,y=a.y;
      for(let n=0;n<32;n++){
        s.time+=step;T.before(g,{},step);
        if(a.type==='metal')p.x+=p.vx*step;
        assert(Math.abs((p.x+p.w/2)-(a.x+a.w/2))<.001,c.id+' '+a.type);
        assert(Math.abs(p.y+p.h-a.y)<.001,c.id+' '+a.type);
      }
      assert(a.x!==x||a.y!==y,c.id+' '+a.type);tested++;
    }
  }
  assert(tested>=45);
  for(const id of Object.keys(T.gates)){
    const g=newGame(id);
    advance(g,'>',42);advance(g,'',14);advance(g,'j',58);
    while(g.state.player.x<383&&g.frame<180)advance(g,'>',1);
    advance(g,'',12);advance(g,'d',2);
    assert(g.state.room,id);
    g.die('Probe');g.retry();assert(g.state.room,id);
    advance(g,'',5);advance(g,'d',1);
    assert.equal(g.state.room,undefined);assert.equal(g.state.mode,'playing');
    assert(!g.state.alt&&g.state.hatch.open);
  }
});
test('Fehlversuch vor der ersten Fahne und im Kampf setzt Boss, Geschosse und Ziel zurück',()=>{
  for(const c of S.courses){
    const g=newGame(c.id),s=g.state;
    g.die('Probe');g.retry();
    assert.equal(s.player.x,c.spawn);assert.equal(s.mode,'playing');
    if(!s.boss)continue;
    const trial=newGame(c.id),a=trial.state;
    for(const [code,n] of inputs[c.id]){
      for(let i=0;i<n&&a.boss.hp===a.boss.maxHp;i++)trial.update(step,key(code,i));
      if(a.boss.hp===a.boss.maxHp-1)break;
    }
    assert.equal(a.boss.hp,a.boss.maxHp-1,c.id);trial.die('Probe');trial.retry();
    assert(!a.boss.active&&!a.goalFlag.active);assert.equal(a.boss.hp,a.boss.maxHp);assert.equal(a.projectiles.length,0);
    assert.equal(a.player.x,a.checkpointX);
  }
});
test('Abfahrt, freies Gleiten, Klettern und Schwimmen reagieren auf gehaltene Eingaben',()=>{
  const slope=newGame('2-4'),r=slope.state.platforms.find(a=>a.type==='ramp'),p=slope.state.player;
  p.x=r.x;p.y=r.y+r.h*19/r.w-p.h;p.support=r;
  advance(slope,'d',22);assert(p.slide&&p.vx>350);
  const swim=newGame('1-5'),a=swim.state.player;a.x=620;
  advance(swim,'j',19);assert(a.water&&a.vy<0);advance(swim,'d',28);assert(a.vy>0);
  const fly=newGame('7-1');fly.givePower('glide');advance(fly,'j',48);
  assert(fly.state.player.gliding&&fly.state.player.vy<=106);
  const climb=newGame('5-3');climb.state.player.x=298;advance(climb,'j',42);
  assert(climb.state.player.climb&&climb.state.player.y+climb.state.player.h<268);
});

test('Zwei Grössen · jeder Anzug geht beim ersten Treffer verloren, der nächste beendet den Versuch',()=>{
  for(const type of ['mushroom','flower',...Object.keys(T.powers).filter(k=>k!=='off')]){
    const g=newGame('1-4'),s=g.state,p=s.player;
    assert.equal(p.h,60);assert(!('lives' in s));
    g.givePower(type);assert.equal(p.h,100);assert.equal(p.y+p.h,444);
    assert.equal(s.reserve,null);p.invulnerable=0;g.hurt(330);
    assert.equal(p.power,0);assert.equal(p.form,null);assert.equal(p.h,60);
    assert.equal(p.y+p.h,444);assert.equal(s.mode,'playing');
    g.hurt(330);assert.equal(s.mode,'playing');
    p.invulnerable=0;g.hurt(330);assert.equal(s.mode,'dead');
    for(let i=0;i<9;i++){g.retry();assert.equal(s.mode,'playing');assert.equal(s.player.power,0);g.die('Test');}
    assert.equal(s.deaths,10);assert(!('lives' in g.snapshot()));
  }
});
test('Reserve wird verdient, willentlich benutzt und bleibt beim Laden alter Fahnen erhalten',()=>{
  const g=newGame('1-4'),s=g.state,p=s.player;
  g.givePower('burger');g.givePower('ice');assert.equal(s.reserve,'burger');
  p.invulnerable=0;g.hurt(100);assert.equal(p.power,0);assert.equal(s.reserve,'burger');
  advance(g,'r',1);assert.equal(p.form,'burger');assert.equal(s.reserve,null);
  g.givePower('ghost');p.x=s.checkpoints[0].x;g.updateCheckpoints();
  const old=JSON.parse(JSON.stringify(T.saveFlag(s)));assert(!('lives' in old));old.lives=0;
  const loaded=newGame(s.id);assert(T.loadFlag(loaded,old));assert.equal(loaded.state.player.form,'ghost');
  assert.equal(loaded.state.reserve,'burger');assert(!('lives' in loaded.state));
  const h=newGame('1-1');h.coin(99);h.coin();assert.equal(h.state.score,12000);
  h.givePower('prize');assert.equal(h.state.score,15000);assert.equal(h.state.player.power,0);
});
test('Niedrige Ziegel, sicheres Wachstum, Ducken und Zerstören',()=>{
  const g=newGame('1-4'),s=g.state,p=s.player,a=s.platforms.find(b=>b.type==='tunnel');
  p.x=a.x+14;g.givePower('mushroom');assert.equal(p.h,60);assert.equal(p.y+p.h,444);
  p.x=a.x+a.w+15;g.resizePlayer();assert.equal(p.h,100);
  p.duck=true;g.resizePlayer();assert.equal(p.h,70);
  p.vx=-300;g.moveBody(p,.1,true);assert.equal(p.x,a.x+a.w);
  const h=newGame('1-1'),b=h.state.blocks.find(b=>b.type==='brick');
  h.hitBlock(b);assert(!b.broken);h.givePower('mushroom');h.hitBlock(b);assert(b.broken);
});
test('Flügel, Panzer, Stacheln, Blickkontakt, Röhre und Warnungen',()=>{
  function contact(id,kind){
    const g=newGame(id),s=g.state,e=s.enemies.find(a=>a.kind===kind),p=s.player;
    p.x=e.x;p.y=e.y-p.h+5;p.vy=40;g.updateEnemies(step,p.y-8);return {g,p,e,s};
  }
  const {g,p,e}=contact('1-4','wing');assert.equal(e.kind,'shell');assert.equal(e.shellState,'walking');
  p.y=e.y-p.h+3;p.vy=67;g.updateEnemies(step,p.y-6);assert.equal(e.shellState,'idle');
  g.kickShell(e,1);assert.equal(e.shellState,'sliding');
  assert.equal(contact('5-2','thorn').s.mode,'dead');
  const h=newGame('6-2'),a=h.state.enemies.find(a=>a.kind==='shy'),q=h.state.player,x=a.x;
  q.x=a.x-175;q.facing=1;T.enemy(h,a,step);assert.equal(a.x,x);
  q.facing=-1;T.enemy(h,a,step);assert(a.x<x);
  for(const [id,k,shot] of [['2-4','lobber','wrench'],['4-1','cannon','pellet'],['7-1','cloud','burr'],['3-5','stamp'],['5-1','snap']]){
    const h=newGame(id),s=h.state,a=s.enemies.find(e=>e.kind===k);
    s.player.x=a.x-100;s.player.y=378;let warned=false,active=false;
    for(let i=0;i<240;i++){
      a.anim+=step;T.enemy(h,a,step);
      if(a.warning)warned=true;
      if(shot?s.projectiles.some(b=>b.kind===shot):k==='snap'?!a.hidden:a.down){assert(warned,k);active=true;break;}
    }
    assert(active,k);
  }
});

test('Münzkeller über grüne Röhren geben ihre Beute einmal an den laufenden Level ab',()=>{
  for(const id of ['1-4','3-5','5-1']){
    const g=newGame(id),s=g.state,p=s.player;
    p.x=s.cellar-19;const down={downPressed:true,down:true};
    assert(T.after(g,down));assert.equal(g.state.room,'cellar');
    g.coin(10);g.givePower('prize');
    assert(T.after(g,down));assert.equal(g.state,s);assert.equal(s.score,4000);
    assert.equal(s.coins,10);assert(s.cellarUsed);assert(!T.after(g,down));
    assert.equal(g.outside,null);assert(!s.alt);
  }
});

test('Alle zwölf Arenen ohne Treffer, Anzug, Schuss oder Joshi in beiden Grössen',()=>{
  // Pro Viertelsekunde eine Richtungs- oder Sprungeingabe. Der Punkt bedeutet warten.
  const runs=require('./super-martin-bosses.json');
  const levels=S.courses.filter(c=>S.makeLevel(c.id).boss);
  assert.equal(levels.length,12);
  for(const {id} of levels)for(const power of [0,1]){
    const g=newGame(id),s=g.state,p=s.player,b=s.boss,tag=id+' Grösse '+power;
    Object.assign(p,{x:b.trigger,power});g.resizePlayer();
    assert.equal(b.maxHp,id==='1-1'?2:3);
    let hits=0;
    for(const code of runs[id][power].split(' ')){
      assert.match(code,/^(\.|[<>]?[jd]|[<>])$/);
      for(let i=0;i<15&&b.hp;i++){
        g.update(step,key(code,i));
        for(const e of g.drainEvents()){
          if(e.type==='bossHit')hits++;
          assert(!['death','hit','shrink','shoot','mount'].includes(e.type),tag+' '+e.type);
        }
        assert.equal(p.power,power,tag);
        assert(!p.form&&!p.star&&!p.mounted,tag);
      }
    }
    assert.equal(hits,b.maxHp,tag);
    assert.equal(b.phase,'defeated',tag);assert(s.goalFlag.active,tag);
  }
});

test('Ted · ↓ halten unter beiden Feuerbällen, auch mit Joshi. Kein Restfeuer bei Sternen',()=>{
  for(const mounted of [false,true])for(const power of [0,1]){
    const g=newGame('1-1'),s=g.state,p=s.player,b=s.boss;
    Object.assign(p,{x:b.arenaLeft+407,mounted,power});g.resizePlayer();
    let fired=0,passed=0;
    for(let i=0;i<340&&!b.vulnerable;i++){
      g.update(step,{down:true});
      fired+=g.drainEvents().filter(e=>e.type==='bossFire').length;
      passed=Math.max(passed,s.projectiles.filter(q=>q.x+q.r<p.x).length);
    }
    assert.equal(fired,2);assert.equal(passed,2);assert.equal(s.mode,'playing');
    assert.equal(p.power,power);assert.equal(p.mounted,mounted);
    assert(b.vulnerable&&b.timer>3);assert.equal(s.projectiles.length,0);
  }
  const g=newGame('1-1'),s=g.state;
  Object.assign(s.player,{x:s.boss.arenaLeft+407,power:1});
  advance(g,'',260);assert.equal(s.player.power,0,'Im Stehen bleibt die Salve gefährlich');
  const bridges=s.platforms.filter(a=>a.type==='moving'&&a.baseX>=6140&&a.baseX<7000);
  assert.deepEqual(bridges.map(a=>[a.w,a.h,a.moveRange]),[[90,18,42],[90,18,42],[90,18,42]]);
});

test('Saugbert · ein normaler Sprung über die Fahrt mit neun Frames Spielraum',()=>{
  for(const power of [0,1])for(const delay of [0,5,9]){
    const g=newGame('1-3'),s=g.state,b=s.boss,p=s.player;
    Object.assign(p,{x:b.arenaLeft+145,power});g.resizePlayer();
    for(let i=0;i<300&&b.x-p.x>103;i++)g.update(step,{});
    assert.equal(b.phase,'sweep');advance(g,'',delay);
    advance(g,'jw',53);
    assert.equal(s.mode,'playing');assert.equal(p.power,power);
    assert(b.x+b.w<p.x,'Saugbert ist vorbeigefahren');
  }
});

test('Wasserkanten, ruhiges erstes Becken und Ausstieg mit gehaltenem Sprung',()=>{
  for(const power of [0,1])for(const index of [0,1,2]){
    const g=newGame('1-5'),s=g.state,p=s.player,z=s.zones.filter(a=>a.kind==='water')[index];
    assert(s.platforms.some(a=>a.type==='rim'&&a.x+a.w===z.x));
    assert(s.platforms.some(a=>a.type==='rim'&&a.x===z.end));
    if(!index){
      assert.equal(z.value,0);
      assert(!s.enemies.some(a=>a.x>=z.x&&a.x<z.end));
    }
    Object.assign(p,{power,x:z.end-105});g.resizePlayer();
    for(let i=0;i<150&&p.x<z.end+44;i++)g.update(step,{right:true,jump:true});
    assert(p.x>=z.end+44,'Ausstieg '+index+' Grösse '+power);
    assert.equal(s.mode,'playing');assert.equal(p.power,power);
  }
  for(const id of ['4-1','4-4']){
    const s=S.makeLevel(id);
    for(const [x,end] of s.gaps)assert(s.zones.some(z=>z.kind==='water'&&z.x<=x&&z.end>=end),id);
  }
});

test('Lieferwagen · unter allen drei Schildern genügt gehaltenes Ducken',()=>{
  const signs=S.makeLevel('6-1').zones.filter(a=>a.kind==='beam');
  assert.equal(signs.length,3);
  for(const sign of signs){
    const g=newGame('6-1'),s=g.state,p=s.player;
    const a=s.rails.find(o=>o.type==='van'&&o.baseX<=sign.x&&o.baseX+o.dx+o.w>=sign.end);
    assert.equal(a.y-sign.value,84);
    a.x=sign.x-155;a.depart=-1;
    Object.assign(p,{x:sign.x-48,y:a.y-100,power:1,h:100,support:a,grounded:true});
    for(let i=0;i<110&&p.x<sign.end;i++)g.update(step,{down:true});
    assert(p.x>=sign.end&&p.duck&&p.support===a);assert.equal(p.power,1);
  }
});

test('Käpt’n, Bürostühle und die Fluchtfahne folgen ihren Hinweisen',()=>{
  const water=newGame('4-6'),s=water.state,p=s.player,b=s.boss;
  const deck=s.platforms.find(a=>a.type==='deck'&&a.x>b.arenaLeft+250);
  Object.assign(p,{x:b.arenaLeft+337,power:1,h:100,y:deck.y-100,support:deck});
  let passed=0;
  for(let i=0;i<310;i++){
    water.update(step,{down:true});
    passed=Math.max(passed,s.projectiles.filter(q=>q.kind==='ball'&&q.x<p.x).length);
  }
  assert.equal(passed,2);assert.equal(p.power,1);assert.equal(p.y+p.h,444);
  const office=newGame('6-6'),o=office.state,chair={owner:'boss',kind:'seat',x:280,y:413,r:23,vx:-207,vy:0,alive:true,life:2};
  o.projectiles.push(chair);
  Object.assign(o.player,{x:260,y:333,vy:280,grounded:false});
  office.updateProjectiles(step);
  assert(!chair.alive&&o.player.vy<0&&o.mode==='playing');
  const g=newGame('8-6'),a=g.state;
  for(const [code,n] of inputs['8-6']){
    advance(g,code,n);
    if(a.checkpoint===3)break;
  }
  assert.equal(a.checkpointId,'8-6/flag-3720');
  const flag=JSON.parse(JSON.stringify(T.saveFlag(a)));
  const loaded=newGame('8-6');assert(T.loadFlag(loaded,flag));
  g.die('Probe');g.retry();
  for(const game of [g,loaded]){
    const run=game.state;
    assert(run.escape&&run.goalFlag.active&&!run.chase.done);
    assert.equal(run.boss.hp,0);assert.equal(run.boss.phase,'defeated');
    advance(game,'>',43);assert(Number.isFinite(run.chase.x));
    assert.equal(run.mode,'playing');
  }
});

test('Bad ohne Absturz, Schaumsprung und beide Wege durchs Riff',()=>{
  for(const power of [0,1]){
    const bath=newGame('1-5'),s=bath.state,p=s.player;
    assert.deepEqual(s.gaps,[]);
    assert(s.platforms.some(a=>a.type==='ground'&&a.x===0&&a.w===s.worldWidth));
    const end=s.zones.find(z=>z.shelter).end;
    const steps=s.platforms.filter(a=>a.x>=end&&a.x<=3490).sort((a,b)=>a.x-b.x);
    for(let i=1;i<steps.length;i++)assert.equal(steps[i].x,steps[i-1].x+steps[i-1].w);
    Object.assign(p,{x:3758,power});bath.resizePlayer();
    for(let i=0;i<70;i++)bath.update(step,{jump:true});
    assert(s.medals[2].collected,'Die Brause trägt Martin zur Golddose');
    for(const deep of [true,false]){
      const g=newGame('4-4'),a=g.state,q=a.player;
      assert.deepEqual(a.gaps,[]);assert.equal(a.winds.length,0);
      const waters=a.zones.filter(z=>z.kind==='water');
      assert.equal(waters.length,1);assert.equal(waters[0].x,0);assert.equal(waters[0].end,a.worldWidth);
      // Hinter dem Burger auf dem Steg beginnen, damit beide Grössen erhalten bleiben.
      q.x=326;q.power=power;g.resizePlayer();
      let crossed=false;
      for(let i=0;i<450&&q.x<1260;i++){
        g.update(step,{right:true,action:true,down:deep&&q.x>380,jump:!deep&&q.x>585});
        if(q.x>1070&&q.x<1198){
          crossed=true;
          assert(deep?q.y>=285:q.y+q.h<=149);
        }
      }
      assert(crossed&&q.x>=1260&&q.power===power);
    }
  }
});

test('Eigene Streckenwege · Sofafeder und steuerbarer Aufwind',()=>{
  const g=newGame('1-4'),s=g.state,p=s.player;
  const spring=s.platforms.find(a=>a.type==='spring');
  Object.assign(p,{x:spring.x+30,y:spring.y-63,vy:290,grounded:false});
  g.update(step,{});
  assert(p.vy< -800&&!p.grounded);
  for(const down of [false,true]){
    const air=newGame('7-5'),a=air.state;
    a.player.x=1500;
    for(let i=0;i<30;i++)air.update(step,{down});
    if(down)assert(a.player.grounded);else assert(a.player.y<240);
  }
});

test('Ältere Fahnen behalten Punkte, Torhinweise und bereits eingesammelte Münzen',()=>{
  const g=newGame('1-4');
  const data={id:'1-4',flag:'1-4/flag-1730',time:13,coins:11,score:1800,
    medals:[true,false,false],taken:[0,7,21,25,26,27]};
  assert(T.loadFlag(g,data));
  const s=g.state;
  assert.equal(s.score,1800);assert.equal(s.coins,11);
  assert.deepEqual(s.coinsList.filter(a=>a.collected).map(a=>a.x),[1840,332,332,3602]);
  const copy=newGame('1-4');assert(T.loadFlag(copy,T.saveFlag(s)));
  assert.deepEqual(copy.state.coinsList.map(a=>a.collected),s.coinsList.map(a=>a.collected));
});

test('1–1 · Letzter Schritt vor der neuen Fahne, Wiederbelebung und alte Fahnen-IDs',()=>{
  const g=newGame('1-1'),s=g.state;
  const cross=x=>{s.player.x=x;g.updateCheckpoints()};
  cross(3000);cross(5699);
  assert.equal(s.checkpointId,'1-1/flag-3000');retryAtFlag(g);
  cross(5700);
  assert.equal(s.checkpointId,'1-1/flag-5700');retryAtFlag(g);
  g.die('Schlucht');g.retry();
  assert.equal(s.player.x,5734);
  for(let i=0;i<240;i++)g.update(step,{});
  assert.equal(s.mode,'playing');assert.ok(s.player.grounded);
  for(const x of [3000,7900,10700]){
    const h=newGame('1-1'),data={id:'1-1',flag:'1-1/flag-'+x,medals:[true,false,false],
      time:18,score:970,coins:8,secretUsed:true,taken:[0,1]};
    assert.ok(T.loadFlag(h,data));
    assert.equal(h.state.player.x,x+34);assert.equal(h.state.score,970);
    assert.ok(h.state.secretUsed&&h.state.medals[0].collected);
    assert.equal(h.state.checkpoints.find(cp=>cp.x===5700).active,x>5700);
  }
});

test('Lebensmodus · Münzen, Fahne und Neustart ohne Restleben',()=>{
  const g=newGame('1-4'),s=g.state;
  s.lives=3;
  g.coin(99);assert.equal(s.lives,3);
  g.coin(1);assert.equal(s.lives,4);
  s.checkpoint=1;
  const saved=T.saveFlag(s), restored=newGame(s.id);
  assert(T.loadFlag(restored,saved));
  assert.equal(restored.state.lives,4);
  for(let i=0;i<4;i++){g.die('Test');g.retry();}
  assert.equal(g.state.lives,3);assert.equal(g.state.coins,0);assert.equal(g.state.checkpoint,0);
});
