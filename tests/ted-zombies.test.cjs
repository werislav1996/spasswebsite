const test=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../ted-zombies/game.js');
const fresh=()=>new R.Match(()=>.31);
const site=(kind,id=0)=>R.sites.find(s=>s.kind===kind&&s.id===id);
function approach(m,s){
  const x=s.x+Math.sin(s.face)*1.83,z=s.z+Math.cos(s.face)*1.83;
  assert.ok(m.walk(x,z),JSON.stringify(s));
  Object.assign(m.player,{x,z,yaw:-s.face});
  assert.equal(m.closest(),s);
}
function use(m,kind,id){approach(m,site(kind,id));m.use()}
function open(m,r,to){const s=R.gates.find(g=>g.r===r&&g.to===to);approach(m,s);m.use()}
function all(){
  const m=fresh();m.open=new Set(R.rooms.keys());m.power=true;m.points=50000;m.rebuild();return m;
}
function advance(m,seconds){
  for(let i=0;i<seconds*30;i++)m.tick(1/30);
}
test('Both routes cost 1750. The center shortcut stays locked until the power is on',()=>{
  for(const [a,b] of [[6,3],[8,5]]){
    const m=fresh();open(m,7,a);assert.equal(m.points,500);assert.equal(m.open.size,1);
    m.points=6750;open(m,7,4);assert.equal(m.open.size,1);
    open(m,7,a);open(m,a,b);open(m,b,4);assert.equal(m.points,5000);
    assert.ok(!m.walk(0,10));use(m,'power');assert.ok(m.walk(0,10));
    open(m,4,1);open(m,1,0);open(m,1,2);open(m,7,14-a);open(m,14-a,8-b);
    assert.equal(m.open.size,9);assert.equal(m.points,0);
  }
});
test('Every entry window can reach every room',()=>{
  const m=all();m.safe=999;
  for(const i of R.rooms.keys()){
    Object.assign(m.player,R.center(i));m.navigate();
    for(const w of R.windows){
      m.enemies=[];m.spawn();const e=m.enemies[0];
      Object.assign(e,{x:w.x-w.dx*.54,z:w.z-w.dz*.54,inside:true,stage:'walk',speed:2});
      for(let j=0;j<1000&&R.dist(e,m.player)>1.4;j++)m.stepEnemy(e,.08);
      assert.ok(R.dist(e,m.player)<=1.4,'window '+w.id+' to room '+i);
    }
  }
});
test('Perk limits, revival, duplicate prevention, cooldowns and damage',()=>{
  const m=all();m.power=false;use(m,'perk',1);assert.equal(m.points,50000);
  use(m,'perk',0);use(m,'perk',0);assert.equal(m.points,49500);
  m.power=true;for(let i=1;i<=4;i++)use(m,'perk',i);
  assert.equal(m.perks.size,4);assert.equal(m.maxHP,150);assert.ok(!m.perks.has(4));
  m.player.hp=25;m.hurt();assert.equal(m.player.hp,0);assert.equal(m.recovery,R.revivalTime);
  advance(m,R.revivalTime+.05);assert.equal(m.player.hp,150);assert.equal(m.lives,1);
  assert.ok(!m.perks.has(0));use(m,'perk',4);
  m.item.ammo=0;m.fill();assert.equal(m.reload,.65);advance(m,.8);assert.equal(m.item.ammo,16);
  m.safe=0;m.player.hp=25;m.hurt();assert.equal(m.status,'lost');
});
test('All six power-ups work and expire. One pickup is consumed exactly once',()=>{
  const m=all();m.give(4);m.item.ammo=0;m.slots[0].reserve=0;m.boards.fill(0);m.player.hp=1;
  for(let kind=0;kind<6;kind++)m.pickups.push({...m.player,kind,ttl:22});
  m.tick(.01);assert.equal(m.pickups.length,0);assert.equal(m.pointsFor(25),50);
  assert.equal(m.item.ammo,R.gear[4].cap);assert.equal(m.slots[0].reserve,80);assert.ok(m.boards.every(n=>n===3));
  assert.equal(m.effects.freeze,10);assert.equal(m.effects.gold,15);assert.equal(m.safe,5);
  m.hurt();assert.equal(m.player.hp,100);
  m.countdown=40;advance(m,21);assert.equal(m.pointsFor(25),25);
  assert.equal(m.safe+m.effects.gold+m.effects.freeze,0);
});
test('Wall buys, two slots, confirmation, upgrade, box timeout and relocation',()=>{
  const m=all();use(m,'wall',1);assert.equal(m.item.id,1);
  const before=m.points;use(m,'wall',1);use(m,'wall',3);assert.equal(m.points,before);
  m.use();assert.equal(m.item.id,3);assert.equal(m.points,before-1100);
  use(m,'upgrade');use(m,'upgrade');assert.equal(m.item.level,0);
  advance(m,R.cycleTime+.1);assert.ok(m.item.plus);assert.equal(m.points,before-5100);
  m.countdown=60;use(m,'box');m.use();assert.equal(m.points,before-6050);
  advance(m,14);assert.equal(m.offer,null);
  m.drawsLeft=1;use(m,'box');const id=m.offer.id;
  advance(m,3.3);m.use();assert.equal(m.item.id,3);m.use();assert.equal(m.item.id,id);
  assert.notEqual(m.boxRoom,3);assert.equal(m.points,before-7000);
});
test('All six film reel orders unlock one show',()=>{
  for(const order of ['012','021','102','120','201','210']){
    const m=all();use(m,'music');assert.equal(m.song,false);
    for(const i of order)use(m,'reel',Number(i));
    use(m,'music');use(m,'music');assert.equal(m.song,true);
    assert.equal(m.events.filter(e=>e.kind==='music').length,1);
  }
});
test('First wave can be cleared with the starter and the normal hit test',()=>{
  const m=fresh();m.skip();m.boards.fill(0);
  for(let j=0;j<1500&&m.count;j++){
    const p=m.player,e=m.enemies.find(e=>e.inside&&m.clear(p,e));
    if(e)p.yaw=Math.atan2(e.x-p.x,p.z-e.z);
    m.tick(1/30,{fire:!!e});
  }
  assert.equal(m.kills,6);assert.ok(m.hits>=6);assert.equal(m.status,'play');
});
test('21 waves, Ted, premieres, 30 minutes simulated and a missed departure',()=>{
  const m=all();m.safe=5000;let bosses=0;
  for(let wave=1;wave<=21;wave++){
    if(m.countdown>0)m.skip();
    assert.equal(m.round,wave);
    for(let j=0;j<1800&&!m.countdown;j++){
      m.tick(.1);m.events.length=0;
      for(const e of [...m.enemies])if(e.inside){
        assert.equal(e.type===3,[5,15].includes(wave));
        if(e.boss)bosses++;
        m.damage(e,9999);
        if(!m.count&&m.hounds)assert.equal(m.pickups.at(-1).kind,1);
      }
    }
    assert.ok(m.countdown>0);
    if(wave===15){
      use(m,'cable');assert.equal(m.exfil,45);
      advance(m,46);assert.ok(m.boarding>0);advance(m,15);assert.equal(m.round,16);
    }
  }
  assert.equal(bosses,2);
  while(m.time<1800){m.tick(.1);m.events.length=0;for(const e of [...m.enemies])if(e.inside)m.damage(e,9999)}
  assert.ok(m.round>=21);assert.equal(m.status,'play');
});
test('Escape requires surviving the countdown and boarding, no song required',()=>{
  const m=all();m.round=15;m.countdown=40;m.safe=90;use(m,'cable');m.use();
  assert.equal(m.status,'play');advance(m,46);m.use();assert.equal(m.status,'escaped');
  const t=m.time;advance(m,1);assert.equal(m.time,t);
});
test('Gallery height follows both staircases and leaves every doorway level',()=>{
  const m=all();
  for(const sign of [-1,1]){
    let previous=0;
    for(let step=0;step<=10;step++){
      const x=sign*(2.15+.25*step),z=1.55+.25*step;
      assert.ok(m.walk(x,5.6)&&m.walk(sign*6.2,z));
      const rise=R.height(5.6,x);
      assert.ok(Math.abs(rise-R.height(z,sign*6.2))<.001);
      assert.ok(rise>=previous && rise-previous<.13);previous=rise;
    }
    assert.equal(previous,1.2);
    assert.equal(R.height(0,sign*8),0);
    assert.equal(R.height(sign*8,0),0);
    Object.assign(m.player,{x:sign*6.1,z:5.36});m.navigate();
    assert.equal(m.map.filter(n=>n>=0).length,m.grid.reduce((sum,n)=>sum+n,0));
  }
});
test('Spatial cues keep the moving source and the footstep clock stops at walls',()=>{
  const m=fresh();m.skip();m.spawn();
  assert.equal(m.events.find(e=>e.type==='arrive').source,m.enemies[0]);
  const e=m.enemies[0];e.timer=0;m.stepEnemy(e,1/30);
  assert.equal(m.events.find(e=>e.type==='knock').source,e);
  Object.assign(m.player,{x:0,z:12.32});
  m.tick(1/30,{forward:1});assert.equal(m.stride,0);
  m.tick(1/30,{forward:-1});assert.ok(m.stride>0);
});
function loadAudio(){
  const fs=require('node:fs'),vm=require('node:vm'),Rex={height:R.height};
  vm.runInNewContext(fs.readFileSync(require.resolve('../ted-zombies/audio.js'),'utf8'),{Rex});
  return Rex;
}
test('92 director cues and 30 lines per character map to complete audio segments',()=>{
  const fs=require('node:fs'),{dialogue}=loadAudio();
  const mp3=fs.readFileSync(require.resolve('../ted-zombies/voices.mp3'));
  // The speech master is a constant 64 kbit/s mono stream.
  const duration=mp3.length*8/64000;
  const all=Object.values(dialogue).flat();
  for(const actor of ['martin','lara','diana'])assert.equal(dialogue[actor].length,30);
  assert.equal(all.length,182);
  assert.equal(new Set(all.map(row=>row[2])).size,182);
  let last=0;
  for(const [start,len,text] of all){
    assert.ok(start>=last&&len>0&&text.length>5);last=start+len;
  }
  assert.ok(last<=duration&&last>duration-.6);
  for(const index of R.drops.keys())assert.ok(dialogue['drop'+index].length>=2);
  for(const index of R.perks.keys())assert.ok(dialogue['perk'+index].length);
  const track=fs.readFileSync(require.resolve('../ted-zombies/abracadavre.aac'));
  assert.equal(require('node:crypto').createHash('sha256').update(track).digest('hex'),
    '190aafd501266cc8a38cb0e22c4805657ccf94ee39d3b92adc0334d6013641bf');
});
test('A shuffle bag never repeats a character line until the pool is exhausted',()=>{
  const {Director}=loadAudio(),director=new Director(()=>.3);
  const lines=Array.from({length:30},()=>director.draw('lara')[2]);
  assert.equal(new Set(lines).size,30);
  assert.notEqual(lines.at(-1),director.draw('lara')[2]);
});
test('Boarding interrupts chatter, stale offers expire, and announcements do not overlap',()=>{
  const {Director}=loadAudio(),d=new Director(()=>0);
  d.request(10,'diana',0,{type:2});assert.equal(d.next(10).key,'diana');
  d.request(10.1,'boardingFake',1);assert.equal(d.next(10.1),null);
  d.request(10.2,'drop1',2);assert.equal(d.next(10.2).key,'drop1');
  d.request(10.3,'drop3',2);assert.equal(d.next(10.3),null);
  d.request(10.4,'gondola',4);assert.equal(d.next(10.4).key,'gondola');
  d.request(10.5,'takeBox',1);assert.equal(d.next(20),null);
  d.reset();d.request(0,'start',2);assert.equal(d.next(0).key,'start');
});
test('The soundtrack starts, pauses and follows the film-reel and score settings',()=>{
  const {Sound}=loadAudio(),song={currentTime:13,paused:true,pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()}};
  const sound=Object.assign(Object.create(Sound.prototype),{opts:{trackMode:'direct'},epoch:0,song});
  const m=fresh();sound.syncTrack(m,true);assert.ok(song.loop&&!song.paused);assert.equal(song.currentTime,0);
  sound.opts.trackMode='reel';sound.syncTrack(m);assert.ok(song.paused);
  m.song=true;sound.syncTrack(m,true);assert.ok(!song.paused&&!song.loop);
  sound.opts.trackMode='score';sound.syncTrack(m);assert.ok(song.paused&&!sound.external);
});
test('Positional voice pans when the player turns',()=>{
  const Rex=loadAudio();
  const m=fresh(),source={x:3,z:m.player.z};let location;
  const node={setPosition:(...v)=>location=v};
  Rex.Sound.prototype.position(node,m,source);assert.equal(location[0],3);
  m.player.yaw=Math.PI;Rex.Sound.prototype.position(node,m,source);assert.equal(location[0],-3);
});
test('18 different models, six families and twelve accessible wall displays',()=>{
  assert.equal(R.gear.length,18);
  for(const name of ['name','better'])assert.equal(new Set(R.gear.map(g=>g[name])).size,18);
  assert.deepEqual(R.families.map((_,i)=>R.gear.filter(g=>g.family===i).length),[3,3,4,2,2,4]);
  const walls=R.sites.filter(s=>s.kind==='wall');
  assert.equal(new Set(walls.map(w=>w.id)).size,12);
  for(const s of walls){
    const m=all();m.item.ammo=1;use(m,'wall',s.id);
    assert.equal(m.item.id,s.id);assert.equal(m.item.ammo,R.gear[s.id].cap);
    assert.equal(m.points,50000-R.gear[s.id].cost);
  }
});
test('A powered press charges once, keeps its slot and returns the twin REX while the spare is in use',()=>{
  const m=all(),a=m.item;m.countdown=60;m.give(1);m.change(0);
  m.power=false;use(m,'upgrade');assert.equal(m.pack,null);
  m.power=true;m.points=3999;m.use();assert.equal(m.pack,null);
  m.points=4000;m.use();m.use();assert.equal(m.points,0);assert.equal(m.pack.item,a);
  m.cool=0;m.fire();assert.equal(m.shots,0);
  m.change(1);advance(m,.35);m.fire();assert.equal(m.shots,1);
  advance(m,R.cycleTime);assert.equal(m.pack,null);
  assert.equal(m.item.id,1);assert.equal(m.item.level,0);
  assert.equal(m.slots[0],a);assert.equal(R.displayName(a),'Martin & Ted Ⅰ');
  assert.equal(m.events.filter(e=>e.type==='packReady').length,1);
});
test('All three stages work for every model, refill it, and stop at the price cap',()=>{
  for(const g of R.gear){
    const m=all();m.countdown=60;if(g.id)m.give(g.id);
    const a=m.item;
    for(let stage=1;stage<=3;stage++){
      a.ammo=0;a.reserve=0;use(m,'upgrade');m.use();
      assert.equal(a.level,stage-1);advance(m,R.cycleTime+.1);
      assert.equal(a.level,stage);assert.ok(R.displayName(a).startsWith(g.better));
      assert.equal(a.ammo,g.cap);assert.equal(a.reserve,g.stock);
      m.fire();assert.equal(m.shots,stage);assert.ok(Number.isFinite(m.cool)&&m.cool>0);
    }
    use(m,'upgrade');assert.equal(m.pack,null);assert.equal(m.points,26500);
  }
});
test('The box can offer all 17 alternatives, excludes both slots and guarantees a special on draw six',()=>{
  const ids=new Set(),m=all();
  for(const roll of [.01,.75])for(let i=0;i<100;i++){
    const seq=[roll,i/100];m.random=()=>seq.shift();m.pity=0;m.draw();ids.add(m.offer.id);
  }
  assert.deepEqual([...ids].sort((a,b)=>a-b),R.gear.slice(1).map(g=>g.id));
  const n=all();n.give(14);
  for(let i=1;i<=6;i++){
    n.draw();assert.ok(![0,14].includes(n.offer.id));
    assert.equal(R.gear[n.offer.id].wonder,i===6);n.closeBox();
  }
  assert.equal(n.pity,0);
});
function magicScene(id){
  const m=all();m.countdown=100;m.give(id);m.cool=0;m.spawn();
  const e=m.enemies[0];Object.assign(e,{x:0,z:20.5,angle:0,inside:true,stage:'walk',hp:3000,speed:.1,type:0});
  m.fire();return {m,e};
}
test('Cat transformation wears off and the radial burst displaces nearby guests',()=>{
  const cat=magicScene(14);assert.ok(cat.e.cat>0);advance(cat.m,4);assert.equal(cat.e.cat,0);
  const shock=magicScene(15);assert.ok(shock.e.push);advance(shock.m,.4);
  assert.ok(shock.e.z<19);assert.equal(shock.e.push,null);
});
test('Burgers burst on a timer and the independent ghost finds a guest before fading',()=>{
  for(const [id,key,delay] of [[16,'burgers',3.6],[17,'ghosts',.4]]){
    const {m,e}=magicScene(id),hp=e.hp;assert.equal(m[key].length,1);
    advance(m,delay);assert.ok(e.hp<hp);advance(m,5);assert.equal(m[key].length,0);
  }
});
test('All extensions work in any order, reject duplicate calls and play one independent encore',()=>{
  for(const order of ['012','021','102','120','201','210']){
    const m=all();m.countdown=120;m.power=false;
    for(const id of order){
      use(m,'phone',Number(id));m.use();
      const n=m.calls.size;use(m,'phone',(Number(id)+1)%3);assert.equal(m.calls.size,n);
      advance(m,7.1);
    }
    assert.equal(m.calls.size,3);assert.equal(m.onAir,true);assert.equal(m.points,50000);
    assert.equal(m.reels.size,0);assert.equal(m.song,false);
    advance(m,20);use(m,'phone',1);assert.equal(m.encore,'done');
    assert.equal(m.events.filter(e=>e.type==='encore').length,1);
    assert.equal(m.events.filter(e=>e.kind==='phone').length,3);
  }
});
test('Phone conversations use two recorded speakers and yield to urgent boarding',()=>{
  const {Director,dialogue}=loadAudio();
  for(let i=0;i<3;i++){
    const d=new Director();d.phone(1,i);
    const a=d.next(1);assert.equal(d.next(1.1),null);
    const b=d.next(1+a.clip[1]+.31);assert.notEqual(a.speaker,b.speaker);
    for(const line of [a,b])assert.ok(dialogue[line.speaker].includes(line.clip));
    d.phone(10,i);d.next(10);d.request(10.1,'gondola',4);
    assert.equal(d.next(10.1).key,'gondola');assert.equal(d.pending.length,0);
  }
});
test('Radio Rex waits for the end of a special wave and holds its place during the next one',()=>{
  const m=all();m.round=4;m.skip();
  assert.ok(m.hounds&&m.weather.storm);assert.equal(m.events.filter(e=>e.type==='storm').length,1);
  m.encore='pending';m.lineBusy=.05;m.scenery(.1);
  assert.equal(m.encore,'pending');m.countdown=12;m.scenery(.1);
  assert.ok(m.onAir);m.scenery(2);const left=m.encoreLeft;
  m.skip();assert.ok(m.silent);m.scenery(3);assert.equal(m.encoreLeft,left);assert.ok(!m.onAir);
  m.countdown=12;m.scenery(1);assert.equal(m.encoreLeft,left-1);
  assert.equal(fresh().encore,'idle');
});
test('Crawlers arrive after the opening waves, keep a low profile and never replace a hound',()=>{
  for(const round of [1,2,3,5,10]){
    const m=all();m.round=round-1;m.skip();m.id=6;m.spawn();
    const e=m.enemies[0];assert.equal(e.crawl,round===3);
    if(!e.crawl)continue;
    Object.assign(e,{x:0,z:20.5,inside:true,stage:'walk',hp:500});
    m.fire();assert.equal(e.hp,500);
    m.player.pitch=-.22;m.cool=0;m.fire();assert.ok(e.hp<500);
    assert.equal(e.flinch,2);
  }
});
test('The previous box is a short visual farewell with no duplicate purchase',()=>{
  const m=all();m.countdown=60;m.drawsLeft=1;use(m,'box');
  advance(m,3.2);m.use();assert.equal(m.departure.room,3);assert.notEqual(m.boxRoom,3);
  const paid=m.points;m.use();assert.equal(m.points,paid);
  assert.equal(m.events.filter(e=>e.type==='tedBox').length,1);
  advance(m,2.6);assert.equal(m.departure,null);assert.equal(m.offer,null);
  assert.equal(fresh().departure,null);
});
test('Solo recovery freezes all clocks and blocks actions until the camera rises',()=>{
  const m=all();m.perks.add(0);m.player.hp=25;
  m.countdown=34;m.offer={id:2,ttl:4,wait:0};m.boarding=4;
  m.give(3);m.cool=0;m.hurt();assert.equal(m.player.hp,0);assert.equal(m.lives,1);
  const z=m.player.z;
  m.change();m.fire();m.skip();m.tick(1,{forward:1,fire:true});m.hurt();
  assert.equal(m.shots,0);assert.equal(m.item.id,3);
  assert.equal(m.player.z,z);assert.equal(m.boarding,4);assert.equal(m.countdown,34);
  assert.equal(m.offer.ttl,4);assert.equal(m.time,0);assert.equal(m.recovery,R.revivalTime-1);
  m.tick(R.revivalTime-1);assert.equal(m.recovery,0);assert.equal(m.safe,2.65);
  assert.equal(m.events.filter(e=>e.type==='revive').length,1);
  assert.equal(m.player.hp,m.maxHP);m.hurt();assert.equal(m.player.hp,m.maxHP);
});
test('Both powered traps have reachable switches, independent cooldowns and room boundaries',()=>{
  const m=all();m.countdown=90;m.power=false;
  for(let id=0;id<2;id++)use(m,'trap',id);
  assert.equal(m.spent,0);m.power=true;
  const targets=[6,4,7].map(r=>{
    m.spawn();const e=m.enemies.at(-1);
    Object.assign(e,R.center(r),{inside:true,stage:'walk',hp:100,speed:.05});
    return e;
  });
  for(let id=0;id<2;id++){use(m,'trap',id);m.use()}
  assert.equal(m.spent,1400);assert.equal(m.points,48600);
  const [buffet,screen,lobby]=targets;
  assert.ok(m.projected(screen)&&!m.projected(lobby));
  const timer=screen.timer;advance(m,3);assert.equal(screen.timer,timer);
  assert.equal(m.trapKills,1);assert.ok(!m.enemies.includes(buffet));
  assert.equal(screen.hp,100);assert.equal(lobby.hp,100);
  advance(m,7);assert.ok(!m.projected(screen));
  use(m,'trap',0);assert.equal(m.spent,1400);
  advance(m,31);use(m,'trap',0);assert.equal(m.spent,2000);
});
test('Regular paid hits are capped, direct streaks expire, and double points apply exactly once',()=>{
  const m=all();m.countdown=50;
  function guest(){m.spawn();return Object.assign(m.enemies.at(-1),{hp:100,type:1})}
  const e=guest();for(let j=0;j<5;j++)m.damage(e,1,'direct');
  assert.equal(m.earned,30);m.damage(e,150,'critical');assert.equal(m.earned,140);
  m.damage(guest(),120,'direct');assert.equal(m.earned,235);assert.equal(m.bestChain,2);
  m.time+=2.4;m.effects.double=10;m.damage(guest(),120,'direct');assert.equal(m.earned,405);
  assert.equal(m.chain,1);assert.equal(m.criticals,1);
  assert.equal(m.events.filter(e=>e.type==='score').reduce((sum,e)=>sum+e.value,0),m.earned);
});
test('Personal top ten prioritizes rounds, then earnings, then guests and keeps earlier ties',()=>{
  const entries=Array.from({length:14},(_,i)=>({round:i,hero:i%3,kills:i,earned:900-i,date:2000+i}));
  const top={...entries.at(-1),date:2021,kills:20};
  const board=R.rankRuns([...entries,null,{}, {...top,date:2032}],top);
  assert.equal(board.length,10);assert.equal(board[0],top);assert.equal(board[1].date,2032);
  assert.equal(board[2].kills,13);assert.equal(board.at(-1).round,6);
  assert.equal(R.rankRuns(board,{...top,earned:989})[0].earned,989);
  assert.deepEqual(R.rankRuns('bad data'),[]);
});
test('Each playable guest has recorded reactions, with a cooldown and priority for the gondola',()=>{
  const {dialogue,Director}=loadAudio();
  for(const hero of [0,1,2]){
    const d=new Director(()=>.1);
    d.react(0,hero,'trap');const line=d.next(0);assert.equal(line.hero,hero);
    assert.ok(dialogue[['martin','lara','diana'][hero]].includes(line.clip));
    d.react(3,hero,'hurt');assert.equal(d.next(5),null);
    d.react(14,hero,'ted');d.request(14,'gondola',4);
    assert.equal(d.next(14).key,'gondola');assert.equal(d.pending.length,0);
  }
});
