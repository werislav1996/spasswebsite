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
    open(m,6,9);open(m,9,10);open(m,8,11);open(m,11,12);
    assert.equal(m.open.size,13);assert.equal(m.points,0);
    assert.ok(R.gates.every(g=>m.pass(g)));
  }
});
for(const boxRoom of [3,5,0])test('All windows reach every room with the box in '+R.rooms[boxRoom],()=>{
  const m=all();m.safe=999;m.boxRoom=boxRoom;m.rebuild();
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
  const m=all();use(m,'wall',19);assert.equal(m.item.id,19);
  const before=m.points;use(m,'wall',19);use(m,'wall',23);assert.equal(m.points,before);
  m.use();assert.equal(m.item.id,23);assert.equal(m.points,before-1100);
  use(m,'upgrade');use(m,'upgrade');assert.equal(m.item.level,0);
  advance(m,R.cycleTime+.1);assert.ok(m.item.plus);assert.equal(m.points,before-5100);
  m.countdown=60;use(m,'box');m.use();assert.equal(m.points,before-6050);
  advance(m,14);assert.equal(m.offer,null);
  m.drawsLeft=1;use(m,'box');const id=m.offer.id;
  advance(m,3.3);m.use();assert.equal(m.item.id,23);m.use();assert.equal(m.item.id,id);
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
test('30 waves, Ted, all three premieres, 30 simulated minutes and a missed departure',()=>{
  const m=all();m.safe=5000;const bosses=[];
  for(let wave=1;wave<=30;wave++){
    if(m.countdown>0)m.skip();
    assert.equal(m.round,wave);
    for(let j=0;j<1800&&!m.countdown;j++){
      m.tick(.1);m.events.length=0;
      for(const e of [...m.enemies])if(e.inside){
        assert.equal(e.type===3,[5,15,25].includes(wave));
        if(e.boss)bosses.push([wave,e.type]);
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
  assert.deepEqual(bosses,[[10,0],[20,1],[30,2]]);
  while(m.time<1800){m.tick(.1);m.events.length=0;for(const e of [...m.enemies])if(e.inside)m.damage(e,9999)}
  assert.ok(m.round>=30);assert.equal(m.status,'play');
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
      assert.ok(m.walk(x,5.6)&&m.walk(sign*5.05,z));
      const rise=R.height(5.6,x);
      assert.ok(Math.abs(rise-R.height(z,sign*5.05))<.001);
      assert.ok(rise>=previous && rise-previous<.13);previous=rise;
    }
    assert.equal(previous,1.2);
    assert.equal(R.height(0,sign*8),0);
    assert.equal(R.height(sign*8,0),0);
    Object.assign(m.player,{x:sign*6.1,z:5.36});m.navigate();
    assert.equal(m.map.filter(n=>n>=0).length,m.grid.reduce((sum,n)=>sum+n,0));
  }
});
test('Both stairs connect the gallery without bridging the deck below it',()=>{
  for(const sign of [-1,1]){
    const m=all(),p=m.player;
    Object.assign(p,{x:sign*6.5,z:-3,upper:false});
    for(let i=0;i<90;i++)m.move(p,0,.1);
    assert.ok(p.upper&&Math.abs(p.z-6)<.001);
    assert.equal(R.altitude(p),R.floor.gallery.rise);
    for(let i=0;i<65;i++)m.move(p,-sign*.1,0);
    const below={x:p.x,z:p.z,upper:false};
    assert.ok(m.walk(below.x,below.z));
    assert.ok(!m.clear(p,below,true)&&!m.clear(below,p,true));
    assert.ok(!m.walk(p.x,p.z,.035,false,R.altitude(p)-.1));
    assert.ok(!m.closest());
    for(let i=0;i<65;i++)m.move(p,-sign*.1,0);
    for(let i=0;i<90;i++)m.move(p,0,-.1);
    assert.ok(!p.upper&&Math.abs(p.z+3)<.001);
    Object.assign(p,{x:sign*6.5,z:5.6});
    for(let i=0;i<24;i++)m.move(p,0,-.1);
    assert.ok(!p.upper&&p.z>R.floor.gallery.front);
  }
});
test('The free side rooms cannot bypass a purchase or power lock',()=>{
  const m=fresh();m.points=750;open(m,7,6);open(m,6,9);open(m,9,10);
  assert.equal(m.open.size,4);
  for(const g of R.gates.filter(g=>g.lock==='return')){
    assert.ok(!m.pass(g));
    m.power=true;assert.ok(!m.pass(g));
    m.open.add(g.r);m.open.add(g.to);assert.ok(m.pass(g));
    m.power=false;assert.ok(!m.pass(g));
    m.open=new Set([7,6,9,10]);
  }
});
test('The gondola countdown takes precedence over reels and clears on a missed ride',()=>{
  const m=all();m.round=15;m.countdown=40;m.safe=100;
  assert.equal(m.mission,'Gondel an der Bergstation rufen');use(m,'cable');
  assert.equal(m.mission,'Durchhalten · 45 s');advance(m,2);
  assert.equal(m.mission,'Durchhalten · 43 s');advance(m,43.2);
  assert.equal(m.mission,'Einsteigen · 15 s');advance(m,15.1);
  assert.equal(m.status,'play');assert.match(m.mission,/Filmrollen\s+0 \/ 3/);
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
function loadAudio(globals={}){
  const fs=require('node:fs'),vm=require('node:vm'),Rex={height:R.height};
  vm.runInNewContext(fs.readFileSync(require.resolve('../ted-zombies/audio.js'),'utf8'),{Rex,...globals});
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
});
test('Only the lossless 64-beat piano phrase ships with the game',()=>{
  const fs=require('node:fs'),path=require('node:path');
  const file=require.resolve('../ted-zombies/abracadavre-piano.flac');
  const track=fs.readFileSync(file);
  assert.equal(track.toString('ascii',0,4),'fLaC');
  // STREAMINFO records a 20-bit sample rate and the total in its low 36 bits.
  const info=track.readBigUInt64BE(18);
  assert.equal(Number(info>>44n),44100);
  assert.equal(Number(info&0xfffffffffn),940864);
  assert.equal(require('node:crypto').createHash('sha256').update(track).digest('hex'),
    'd6c7fb93b2aee61ccfd720c8ce71be884868c60b1aad451d72986553a4fc62d5');
  assert.ok(!fs.existsSync(path.join(path.dirname(file),'abracadavre.aac')));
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
test('The piano loops across the seam and resumes at the exact position in both modes',async()=>{
  class Audio{
    pause(){this.paused=true}
    play(){throw Error('Unexpected media element playback')}
  }
  const requests=[],nodes=[];
  const {Sound}=loadAudio({Audio,window:{},fetch:async url=>{
    requests.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(2)};
  }});
  const s=new Sound({trackMode:'direct'}),m=fresh();
  s.c={currentTime:0,decodeAudioData:async()=>({duration:940864/44100}),
    createBufferSource(){
      const node={connect(){},start(when,offset){this.offset=offset},stop(){this.stopped=true},disconnect(){}};
      nodes.push(node);return node;
    }};
  const loading=s.syncTrack(m,true);s.stopTrack();await loading;
  assert.equal(nodes.length,0,'an interrupted download must not start a stale loop');
  await s.syncTrack(m);
  assert.ok(s.pianoNode.loop);assert.equal(s.pianoNode.offset,0);
  s.c.currentTime=s.pianoNode.buffer.duration+3;
  s.stopTrack();assert.ok(nodes[0].stopped);assert.equal(s.pianoOffset,3);
  await s.syncTrack(m);
  assert.equal(s.pianoNode.offset,3);
  s.opts.trackMode='reel';s.syncTrack(m);assert.ok(!s.external&&!s.pianoNode);
  m.song=true;await s.syncTrack(m,true);
  assert.ok(s.pianoNode.loop);assert.equal(s.pianoNode.offset,0);
  s.opts.trackMode='score';s.syncTrack(m);assert.ok(!s.external&&nodes[2].stopped);
  assert.deepEqual(requests,['abracadavre-piano.flac']);
});
test('A custom soundtrack still follows the film-reel and score settings',()=>{
  const {Sound}=loadAudio(),song={currentTime:13,paused:true,pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()}};
  const sound=Object.assign(Object.create(Sound.prototype),{opts:{trackMode:'direct'},epoch:0,local:'blob:custom',song:Object.assign(song,{src:'blob:custom'})});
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
test('48 different models, eight families and twelve accessible wall displays',()=>{
  assert.equal(R.gear.length,48);
  assert.equal(R.gear[R.starter].name,'Colt');
  assert.equal(R.gear.filter(g=>g.starter).length,1);
  for(const name of ['name','better'])assert.equal(new Set(R.gear.map(g=>g[name])).size,48);
  assert.deepEqual(R.families.map((_,i)=>R.gear.filter(g=>g.family===i).length),[5,5,8,4,4,4,14,4]);
  const walls=R.sites.filter(s=>s.kind==='wall');
  assert.equal(new Set(walls.map(w=>w.id)).size,12);
  for(const s of walls){
    assert.equal(R.gear[s.id].source,'wall');
    const m=all();m.item.ammo=1;use(m,'wall',s.id);
    assert.equal(m.item.id,s.id);assert.equal(m.item.ammo,R.gear[s.id].cap);
    assert.equal(m.points,50000-R.gear[s.id].cost);
  }
});
test('A powered press charges once, keeps its slot and returns the twin REX while the spare is in use',()=>{
  const m=all();m.give(0);const a=m.item;m.change(0);m.give(1);m.change(1);m.countdown=60;
  m.power=false;use(m,'upgrade');assert.equal(m.pack,null);
  m.power=true;m.points=3999;m.use();assert.equal(m.pack,null);
  m.points=4000;m.use();m.use();assert.equal(m.points,0);assert.equal(m.pack.item,a);
  m.cool=0;m.fire();assert.equal(m.shots,0);
  m.change(0);advance(m,.35);m.fire();assert.equal(m.shots,1);
  advance(m,R.cycleTime);assert.equal(m.pack,null);
  assert.equal(m.item.id,1);assert.equal(m.item.level,0);
  assert.equal(m.slots[1],a);assert.equal(R.displayName(a),'Martin & Ted Ⅰ');
  assert.equal(m.events.filter(e=>e.type==='packReady').length,1);
});
test('All three stages work for every model, refill it, and stop at the price cap',()=>{
  for(const g of R.gear){
    const m=all();m.countdown=60;if(!g.starter)m.give(g.id);
    const a=m.item;
    for(let stage=1;stage<=3;stage++){
      a.ammo=0;a.reserve=0;use(m,'upgrade');m.use();
      assert.equal(a.level,stage-1);advance(m,R.cycleTime+.1);
      assert.equal(a.level,stage);assert.ok(R.displayName(a).startsWith(g.better));
      const [mag,stock]=g.source==='wall'?[[125,125],[150,150],[175,200]][stage-1]:[[110,115],[120,130],[130,150]][stage-1];
      const group=g.burst||1;
      assert.equal(a.ammo,Math.ceil(Math.max(g.cap+stage,Math.round(g.cap*mag/100))/group)*group,g.name);
      assert.equal(a.reserve,Math.max(g.stock+stage,Math.round(g.stock*stock/100)),g.name);
      assert.ok(a.full);
      m.fire();assert.equal(m.shots,stage);assert.ok(Number.isFinite(m.cool)&&m.cool>0);
    }
    use(m,'upgrade');assert.equal(m.pack,null);assert.equal(m.points,26500);
  }
});
test('The box can offer all 36 box models, excludes both slots and guarantees a special on draw six',()=>{
  const ids=new Set(),m=all();
  for(const roll of [.01,.75])for(let i=0;i<100;i++){
    const seq=[roll,i/100];m.random=()=>seq.shift();m.pity=0;m.draw();ids.add(m.offer.id);
  }
  assert.deepEqual([...ids].sort((a,b)=>a-b),R.gear.filter(g=>g.source==='box').map(g=>g.id));
  const n=all();n.give(14);n.change(0);n.give(0);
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

test('Irregular outlines share their thresholds and all interaction anchors with collision',()=>{
  const m=all(),f=R.floor;
  assert.equal(R.roomAt(100,100),-1);
  assert.equal(f.outlines.length,13);
  assert.ok(f.outlines.every(poly=>poly.length>4));
  assert.equal(R.windows.length,26);assert.equal(R.sites.length,34);
  for(const g of R.gates){
    for(let i=0;i<=10;i++){
      const x=g.x+g.dx*g.length*i/10,z=g.z+g.dz*g.length*i/10;
      assert.ok(m.walk(x,z),g.r+' to '+g.to);
      assert.ok(Math.abs(R.height(z,x)-(f.floors[g.r]+(f.floors[g.to]-f.floors[g.r])*i/10))<1e-6);
    }
  }
  for(const s of [...R.sites,...R.windows]){
    if(s.kind==='window')m.boards[s.id]=2;
    if(s.kind==='box'){m.boxRoom=s.r;m.rebuild()}
    approach(m,s);
  }
  for(const r of [6,8]){
    const n=fresh();n.open=new Set([7,r,r-3,4]);n.rebuild();
    const power=site('power');
    assert.ok(n.map[R.cell(power.x,power.z+1.83)]>0);
    assert.ok(!n.walk(0,10)&&!n.walk(0,-10));
    assert.ok(!n.walk(R.center(14-r).x,R.center(14-r).z));
  }
});
test('Both power routes stay comparable with the central gate locked',()=>{
  const power=site('power');
  const steps=[6,8].map(r=>{
    const m=fresh();m.open=new Set([7,r,r-3,4]);m.rebuild();
    const distance=m.map[R.cell(power.x,power.z+1.83)];
    assert.ok(distance>0&&distance<120);
    return distance;
  });
  assert.ok(Math.max(...steps)<=1.2*Math.min(...steps));
});
test('Sloping perimeter slides and solid cover respects the contact height',()=>{
  const m=all(),wall=R.floor.walls[7].find(w=>w.tx&&w.tz);
  const x=wall.x+wall.tx*wall.len/2-wall.tz*.33,z=wall.z+wall.tz*wall.len/2+wall.tx*.33;
  const p={x,z};
  assert.ok(m.walk(x,z));m.move(p,Math.sign(wall.tz)*.07,0);
  assert.ok(m.walk(p.x,p.z)&&Math.abs(p.x-x)>.001&&Math.abs(p.z-z)>.001);
  const seat=R.props.find(o=>o.r===7&&o.kind==='seats');
  assert.ok(!m.walk(seat.x,seat.z,.035,false,.62));
  assert.ok(m.walk(seat.x,seat.z,.035,false,1.56));
  assert.ok(!m.walk(0,10,.035,false,4));
  assert.ok(m.walk(0,10,.035,false,1.56));
});
test('Walking, sprinting and focus keep their reference speeds on a level floor',()=>{
  for(const [expected,run,focus] of [[4.15,false,false],[6.55,true,false],[2.95,false,true]]){
    const m=fresh(),z=m.player.z;m.focus=focus;
    for(let i=0;i<60;i++)m.tick(1/60,{forward:1,run});
    assert.ok(Math.abs(z-m.player.z-expected)<1e-5);
  }
});
test('Only the Colt regenerates reserve and has a free refill at the counter',()=>{
  const m=all();m.give(0);
  m.slots.forEach(a=>a.reserve=0);m.tick(.1);
  assert.equal(m.slots[0].reserve,1);assert.equal(m.item.reserve,0);
  assert.equal(m.describe(site('refill')).cost,450);
  m.change();assert.equal(m.describe(site('refill')).cost,0);
  const n=all();n.give(14);n.change(0);n.give(15);
  n.draw();assert.equal(n.offer.pool.length,34);
  for(const id of n.offer.pool)assert.ok(![14,15].includes(id)&&R.gear[id].source==='box');
});
function shotScene(id=R.starter,d=4){
  const m=all();m.countdown=90;m.safe=90;
  if(id!==R.starter)m.give(id);
  m.cool=0;m.spawn();
  const e=Object.assign(m.enemies[0],{x:0,z:m.player.z-d,inside:true,stage:'walk',hp:1000,speed:0,type:0});
  m.random=()=>0;m.events=[];return {m,e};
}
test('Actual movement, aim and even missed shots drive spread. Empty clicks do not',()=>{
  const m=fresh(),rest=m.spread;
  for(let i=0;i<10;i++)m.tick(.016,{forward:1});
  const walk=m.spread;assert.ok(walk>rest);
  for(let i=0;i<10;i++)m.tick(.016,{forward:1,run:true});
  assert.ok(m.spread>walk);
  advance(m,.6);m.focus=true;advance(m,.45);
  const focus=m.spread;assert.ok(focus<rest);
  m.fire();assert.ok(m.spread>focus);assert.equal(m.hits,0);
  assert.ok(!m.events.some(e=>e.type==='impact'));
  advance(m,1);assert.ok(m.spread<=focus+.001);
  m.item.ammo=m.item.reserve=0;const before=m.spread;
  m.fire();assert.equal(m.spread,before);
  assert.deepEqual(R.gear.filter(g=>g.reticle==='ring').map(g=>g.name),['Kurzlauf','Parkett','AA-12','Winchester 1887']);
  const aimed=R.gear.filter(g=>g.reticle!=='halo');
  assert.equal(new Set(aimed.map(g=>[g.base,g.move,g.bump,g.max,g.recover,g.focus].join(','))).size,aimed.length);
});
test('White and red impact events represent actual damage, including nonlethal hits',()=>{
  for(const crit of [false,true]){
    const {m,e}=shotScene();m.player.pitch=crit?.067:-.09;m.fire();
    assert.ok(Math.abs(1000-e.hp-39*(crit?1.6:1))<.001);
    assert.deepEqual(m.events.filter(ev=>ev.type==='impact').map(ev=>ev.crit),[crit]);
    assert.equal(m.hits,1);assert.equal(m.criticals,0);assert.equal(e.headHit,crit);
  }
  for(const [variant,y] of [[{type:3},.9],[{crawl:true},.72],[{boss:true},2.31]]){
    assert.equal(R.hitZone(variant,0,y,false,3),'head');
    assert.equal(R.hitZone(variant,0,.4,false,3),'body');
    assert.equal(R.hitZone(variant,2,y,false,3),null);
  }
});

// Match main.js's substeps. Split only at an input edge so every display
// receives the same command at the same instant, including mid-frame edges.
const attackRates=[30,60,90,120,144,240];
function attackScene(distance,type=2){
  const m=new R.Match(()=>.5);
  m.countdown=90;m.spawn();
  const e=Object.assign(m.enemies[0],{x:0,z:m.player.z-distance,inside:true,stage:'walk',type,rest:-1});
  assert.ok(m.clear(e,m.player,true));
  return {m,e};
}
function encounter(hz,distance,type=2,dodge=Infinity){
  const {m,e}=attackScene(distance,type),z=e.z,walk=e.walk;
  let drop=0,change=0;
  for(let frame=0;frame<2*hz&&e.stage!=='rest';frame++){
    for(let left=1/hz;left>0&&e.stage!=='rest';left-=1/60){
      const end=m.time+Math.min(left,1/60);
      for(const next of [dodge,end]){
        if(next<=m.time||next>end)continue;
        const lift=R.houndLift(e),height=R.houndPosture(e);
        m.tick(next-m.time,{side:+(m.time>=dodge)});
        drop=Math.max(drop,lift-R.houndLift(e));
        change=Math.max(change,Math.abs(height-R.houndPosture(e)));
      }
    }
  }
  assert.equal(e.stage,'rest');
  return {hp:m.player.hp,travel:e.z-z,walk:e.walk-walk,drop,change,
    steps:m.events.filter(q=>q.type==='sprintStep').map(q=>q.source.z-z),
    lands:m.events.filter(q=>q.type==='land').length};
}
test('Sprinter contact is independent of the display rate at all 61 starting distances',()=>{
  for(let cm=490;cm<=550;cm++)for(const hz of attackRates){
    const r=encounter(hz,cm/100);
    assert.equal(r.hp,cm<=527?75:100,hz+' Hz / '+cm+' cm');
    assert.ok(Math.abs(r.travel-Math.min(3.92,cm/100-1.35))<1e-8);
  }
});
test('The same timed sidestep wins or loses by one millisecond at every display rate',()=>{
  for(const hz of attackRates){
    assert.equal(encounter(hz,5.22,2,1.322).hp,100);
    assert.equal(encounter(hz,5.22,2,1.323).hp,75);
    const miss=encounter(hz,6);
    assert.equal(miss.hp,100);assert.ok(Math.abs(miss.travel-3.92)<1e-9);
    assert.ok(Math.abs(miss.walk-3.92*Math.PI/1.35)<1e-9);
    assert.deepEqual(miss.steps.map(d=>+d.toFixed(5)),[.93,2.28,3.63]);
    assert.equal(encounter(hz,4.98).steps.length,3);
  }
});
test('A glancing contact between two clear endpoints uses relative motion and shield time at entry',()=>{
  const speed=Math.hypot(7,4.15),gap=1.3499;
  const entry=1/120-Math.sqrt(1.35**2-gap**2)/speed;
  for(const delay of [-.0002,.0002]){
    const {m,e}=attackScene(4),p=m.player;
    Object.assign(e,{stage:'dash',angle:0,timer:1/60,x:7*gap/speed+4.15/120,z:p.z+4.15*gap/speed-7/120});
    const z=e.z;
    assert.ok(R.dist(e,p)>1.35&&R.dist({x:e.x,z:z+7/60},{x:4.15/60,z:p.z})>1.35);
    m.safe=entry+delay;m.tick(1/60,{side:1});
    assert.ok(Math.abs(e.z-z-7*entry)<1e-9);
    assert.equal(p.hp,delay<0?75:100);
    if(delay<0)assert.ok(Math.abs(m.lastHurt-entry)<1e-9);
    assert.equal(e.stage,'rest');
  }
});
test('Warning, final millisecond and recovery consume a step exactly once, including a boss wind-up',()=>{
  for(const boss of [false,true]){
    const {m,e}=attackScene(6),start=e.z;
    e.boss=boss;
    m.tick(.85+(boss?.27:0)+.007);
    assert.equal(e.stage,'dash');assert.ok(Math.abs(e.z-start-.049)<1e-9);
    m.tick(.552);assert.ok(Math.abs(e.timer-.001)<1e-9);
    m.tick(.016);
    assert.equal(e.stage,'rest');assert.ok(Math.abs(e.timer-1.235)<1e-9);
    assert.ok(Math.abs(e.z-start-3.92)<1e-9);
  }
  for(const distance of [5.2699,5.2701]){
    const {m,e}=attackScene(distance);
    m.tick(1.409);assert.equal(m.player.hp,100);m.tick(1/60);
    assert.equal(m.player.hp,distance<5.27?75:100);assert.equal(e.stage,'rest');
  }
});
test('Both staircases permit a lateral escape onto the gallery without steering the announced dash',()=>{
  for(const sign of [-1,1])for(const hz of attackRates){
    const {m,e}=attackScene(5.22);
    m.open.add(4);m.power=true;m.rebuild();
    Object.assign(m.player,{x:sign*6.55,z:5.32,upper:true});
    Object.assign(e,{x:sign*6.55,z:.1,upper:true});
    assert.ok(m.clear(e,m.player,true));
    m.tick(.2);assert.equal(e.stage,'wind');
    m.player.yaw=sign*Math.PI/2;
    for(let frame=0;frame<Math.ceil(1.24*hz);frame++){
      for(let left=1/hz;left>0;left-=1/60)m.tick(Math.min(left,1/60),{forward:-1});
    }
    assert.equal(e.stage,'rest');assert.equal(e.angle,0);
    assert.ok(Math.abs(m.player.x)<2&&m.player.upper&&e.upper);
    assert.equal(m.player.hp,100);
  }
});
test('A wall slide has a timed bend and a blocked sprinter makes no further footsteps',()=>{
  const {m,e}=attackScene(4),path=[];
  Object.assign(e,{x:-1,z:28.64,stage:'dash',timer:.56,angle:0});
  m.move(e,.05,.08,path,0,1);
  assert.equal(path.length,3);assert.ok(Math.abs(path[1].t-.5)<.001);
  assert.equal(path[1].z,path[2].z);assert.ok(path[1].x<path[2].x);
  const z=e.z;m.tick(.56);assert.equal(e.z,z);assert.equal(e.walk,0);
  assert.ok(!m.events.some(q=>q.type==='sprintStep'));
});
test('Seats, a closed gate, stair rails and the lower floor block attacks inside the contact radius',()=>{
  const seat=R.props.find(q=>q.r===7&&q.kind==='seats');
  const local=(u,v)=>({x:seat.x+Math.cos(seat.angle)*u+Math.sin(seat.angle)*v,
    z:seat.z-Math.sin(seat.angle)*u+Math.cos(seat.angle)*v});
  for(const [a,b] of [
    [local(seat.w/2+.34,seat.d/2-.5),local(seat.w/2-.5,seat.d/2+.34)],
    [{x:0,z:12.36},{x:0,z:11.4}],
    [{x:5.96,z:2,upper:true},{x:5.09,z:2}],
    [{x:0,z:5.6,upper:true},{x:0,z:5.6}]
  ]){
    const {m,e}=attackScene(4);
    m.open.add(4);
    Object.assign(e,a,{stage:'dash',timer:.01,angle:0});Object.assign(m.player,b);
    assert.ok(R.dist(e,m.player)<1.35&&!m.clear(e,m.player,true));
    m.tick(1/60);assert.equal(m.player.hp,100);
  }
});

test('Ted arrests horizontal travel on the bite and lands exactly once on the original clock',()=>{
  for(const hz of attackRates){
    const result=encounter(hz,3.3,3);
    assert.equal(result.hp,75);assert.equal(result.lands,1);
    assert.ok(Math.abs(result.travel-1.95)<1e-9);
    assert.ok(result.drop<=.05&&result.change<=.05);
    assert.deepEqual(result.steps,[]);
  }
  for(const distance of [1.1,3.3,6]){
    const {m,e}=attackScene(distance,3);
    let requests=0;
    const hurt=m.hurt.bind(m);m.hurt=(...args)=>{requests++;hurt(...args)};
    m.safe=1.14;m.tick(1.13);
    const z=e.z;
    assert.equal(e.stage,'dash');assert.ok(Math.abs(R.houndLift(e)-.47)<1e-9);
    assert.equal(R.hitZone(e,0,.87+R.houndPosture(e),false,3),'head');
    m.tick(.279);assert.ok(!m.events.some(q=>q.type==='land'));
    if(distance<=3.3)assert.equal(e.z,z);
    m.tick(.01);m.tick(.35);
    assert.equal(m.player.hp,100);assert.equal(requests,distance<=3.3?1:0);
    const lands=m.events.filter(q=>q.type==='land');assert.equal(lands.length,1);
    assert.ok(Number.isFinite(lands[0].source.angle));
  }
});
test('Freeze and the powered projector suspend the whole jump, including a partial thaw step',()=>{
  for(const projector of [false,true]){
    const {m,e}=attackScene(3.3,3);
    if(projector){
      m.open.add(4);m.power=true;m.rebuild();m.player.z=2;e.z=-1.3;
    }
    m.tick(1.13);
    const pose=()=>[e.x,e.z,e.timer,e.stage,e.walk,R.houndPosture(e),m.player.hp];
    const before=pose();
    assert.equal(e.stage,'dash');assert.equal(e.attack.hit,true);
    if(projector)Object.assign(m.traps[1],{left:.205,cool:1});else m.effects.freeze=.205;
    m.tick(.2);assert.deepEqual(pose(),before);
    m.tick(.015);assert.ok(Math.abs(e.timer-.27)<1e-8);
    m.tick(.27);assert.equal(e.stage,'rest');
    assert.equal(m.events.filter(q=>q.type==='land').length,1);
  }
});
test('Two attackers spend their contacts during one shield period and a third cannot rush',()=>{
  const {m,e}=attackScene(3.3,3);
  const second={...e,id:2,type:2},third={...e,id:3,type:2,z:m.player.z-1.2,speed:0};
  m.enemies.push(second,third);
  m.tick(.1);assert.equal(m.events.filter(q=>q.type==='sprint').length,2);
  assert.equal(third.stage,'walk');
  m.enemies.pop();m.tick(1.04);
  assert.equal(m.player.hp,75);assert.equal(e.attack.hit,true);assert.equal(second.stage,'rest');
  m.safe=0;m.tick(.27);
  assert.equal(m.events.filter(q=>q.type==='hurt').length,1);
  assert.equal(m.events.filter(q=>q.type==='land').length,1);
});
test('Knockback, stun, conversion, death and solo rescue cancel active attacks without a phantom landing',()=>{
  for(const cause of ['push','bell','cat','dead','rescue','lost']){
    const {m,e}=attackScene(6,3);
    m.tick(1.13);const height=R.houndLift(e);assert.ok(height>.46);
    if(cause==='push')m.wave({id:27,level:0},e,new Map([[e,1]]),1);
    if(cause==='bell'||cause==='cat')m.cast(cause==='bell'?13:14,0,e,1,{});
    if(cause==='dead')m.damage(e,e.hp);
    if(cause==='rescue'||cause==='lost'){
      if(cause==='rescue')m.perks.add(0);
      m.player.hp=25;m.hurt();
      if(cause==='rescue'){m.tick(R.revivalTime);assert.equal(m.player.hp,100)}
      else assert.equal(m.status,'lost');
    }
    assert.ok(!e.attack&&e.stage!=='dash',cause);
    assert.ok(Math.abs(R.houndLift(e)-height)<1e-9,cause);
    advance(m,.32);assert.ok(!m.events.some(q=>q.type==='land'),cause);
    if(cause!=='dead'&&cause!=='lost')assert.equal(R.houndLift(e),0);
  }
});

test('Scripted fire clears board breaches, the hunt and a premiere, then defends an actual cable call',()=>{
  for(const round of [1,5,10,15]){
    const m=round===15?all():fresh(),p=m.player;
    if(round>1){
      m.give(round===5?23:43);m.item.level=round===5?0:3;m.restock(m.item);
    }
    if(round===15){m.round=15;m.countdown=40;use(m,'cable');assert.equal(m.exfil,45)}
    else{m.round=round-1;m.skip()}
    const total=m.count;
    let warnings=0,breaches=0,bosses=0;
    for(let i=0;i<90*60&&m.status==='play'&&!m.countdown&&!m.boarding;i++){
      // Wait until the guests are close enough to commit to the attack.
      const e=m.enemies.filter(q=>q.inside&&m.clear(p,q)&&(round===15||R.dist(p,q)<4.5))
        .sort((a,b)=>R.dist(a,p)-R.dist(b,p))[0];
      if(e){
        const head=(e.crawl?.59:e.type===3?.84+R.houndPosture(e):1.74)*(e.boss?1.29:1);
        p.yaw=Math.atan2(e.x-p.x,p.z-e.z);
        p.pitch=Math.atan2(R.altitude(e)+head-R.altitude(p)-1.56,R.dist(p,e));
      }
      m.tick(1/60,{fire:!!e,pressed:!!e&&i%2===0});
      for(const q of m.events){
        if(q.type==='breach')breaches++;
        if(q.type==='sprint')warnings++;
        if(q.type==='arrive'&&q.boss)bosses++;
      }
      m.events.length=0;
    }
    assert.ok(breaches&&m.hits&&p.hp>0);
    assert.equal(bosses,round===10?1:0);
    if(round===5)assert.ok(warnings>0);
    if(round===15){
      assert.ok(m.boarding>0);p.yaw=-site('cable').face;m.use();
      assert.equal(m.status,'escaped');
    }else{assert.equal(m.kills,total);assert.ok(m.countdown>0)}
  }
});
test('The dash ends on the correct side of a moving player’s wall stop, not on its endpoint chord',()=>{
  for(const duration of [.006,.008]){
    const {m,e}=attackScene(4);
    Object.assign(m.player,{x:-1,z:28.68-4.15/120});
    Object.assign(e,{stage:'dash',timer:duration,x:-1,z:m.player.z-1.37,angle:0});
    m.tick(1/60,{forward:-1});
    assert.ok(Math.abs(m.player.z-28.68)<.00002);
    // The player reaches the rear wall at 8.33 ms, after either dash.
    assert.equal(m.player.hp,duration===.006?100:75);
    if(duration===.008)assert.ok(Math.abs(m.lastHurt-.02/(7-4.15))<1e-9);
  }
});
test('The four original Kasse sight lines never hit a newly spawned guest, including a redirected approach',()=>{
  for(const [id,roll] of [[0,.9],[1,.1],[2,.35],[3,.6]]){
    const m=new R.Match(()=>roll),p=m.player,w=R.windows[id];
    m.startRound();m.boards[id]=0;
    p.yaw=Math.atan2(w.x-w.dx*.54-p.x,p.z-w.z+w.dz*.54);
    assert.ok(m.spawn());
    const e=m.enemies[0],selected=e.entry,eye={x:p.x,y:R.altitude(p)+1.56,z:p.z};
    assert.equal(e.stage,'entry');assert.equal(e.timer,1.05);
    assert.ok(selected.r===7&&!R.entryPose(e).visible);
    m.boards[selected.id]=0;
    for(const yaw of [p.yaw,Math.atan2(selected.x-p.x,p.z-selected.z)]){
      assert.equal(m.trace(eye,yaw,0,25,1,false).contacts.length,0);
    }
  }
});
test('Ted keeps his warning direction, airborne head height and one landing event',()=>{
  const {m,e}=shotScene(18,4);
  Object.assign(e,{type:3,rest:-1});
  m.stepEnemy(e,.01);
  // The first 10 ms of the 850 ms warning have already elapsed.
  assert.equal(e.stage,'wind');assert.equal(e.timer,.85-.01);
  const angle=e.angle;m.player.x=2;
  m.effects.freeze=.4;m.stepEnemy(e,.3);assert.equal(e.timer,.85-.01);
  m.effects.freeze=0;m.stepEnemy(e,.86);assert.equal(e.stage,'dash');
  m.stepEnemy(e,.28);assert.equal(e.angle,angle);
  assert.equal(R.hitZone(e,0,1.42,false,2),'head');
  assert.equal(R.hitZone(e,0,.86,false,2),'body');
  m.stepEnemy(e,.29);m.stepEnemy(e,.1);
  assert.equal(e.stage,'rest');assert.equal(R.houndLift(e),0);
  assert.deepEqual(m.events.filter(q=>['sprint','land'].includes(q.type)).map(q=>q.type),['sprint','land']);
});
test('All shotguns lose damage with range, aggregate each fan and cannot hit beyond its end',()=>{
  for(const g of R.gear.filter(g=>g.reticle==='ring')){
    const samples=[1,g.near,(g.near+g.range)/2,g.range,g.range+1].map(d=>{
      const {m,e}=shotScene(g.id,d);m.player.pitch=-.03;m.fire();
      assert.equal(m.events.find(ev=>ev.type==='shot').ends.length,g.pellets);
      assert.equal(m.hits,d<g.range?1:0);
      assert.equal(m.events.filter(ev=>ev.type==='impact').length,m.hits);
      assert.equal(m.earned,10*m.hits);
      return 1000-e.hp;
    });
    assert.ok(samples[0]>=samples[1]&&samples[1]>samples[2]&&samples[2]>0);
    assert.deepEqual(samples.slice(-2),[0,0]);
    assert.equal(R.falloff(g,g.near),1);
    assert.equal(R.falloff(g,(g.near+g.range)/2),.5);
  }
  const {m}=shotScene(19,2);m.fire();
  assert.ok(m.events.find(ev=>ev.type==='impact').crit,'A head contribution wins over a body contribution');
});
test('Popcorn travels on the simulation clock, bursts once and remembers its source',()=>{
  const {m,e}=shotScene(1,6);m.fire();
  assert.equal(m.hits,0);assert.equal(e.hp,1000);assert.equal(m.projectiles.length,1);
  m.change(0);advance(m,.3);assert.equal(e.hp,1000);
  const d=m.projectiles[0].d;m.recovery=1;advance(m,.5);assert.equal(m.projectiles[0].d,d);
  m.recovery=0;advance(m,.5);assert.ok(e.hp<1000);
  assert.equal(m.projectiles.length,0);assert.equal(m.hits,1);
  assert.deepEqual(m.events.filter(ev=>ev.type==='impact').map(ev=>[ev.id,ev.crit]),[[1,false]]);
  assert.equal(m.events.filter(ev=>ev.type==='pulse'&&ev.id===1).length,1);
  assert.equal(fresh().projectiles.length,0);
});
test('An obstructed shot ends at the gate. Neither laser nor splash crosses it',()=>{
  for(const id of [1,10,19]){
    const {m,e}=shotScene(id,5);m.power=false;m.rebuild();
    m.player.z=14;e.z=8.6;m.fire();advance(m,.9);
    assert.equal(e.hp,1000);assert.equal(m.hits,0);
    const shot=m.events.find(ev=>ev.type==='shot');
    assert.ok(shot.ends.every(p=>p.z>=12));
    assert.ok(!m.events.some(ev=>ev.type==='impact'));
  }
});
test('The laser is immediate and its sixth pulse jumps once to a nearby guest',()=>{
  const {m,e}=shotScene(10,4);m.spawn();
  const other=Object.assign(m.enemies.at(-1),{x:1.7,z:e.z,inside:true,stage:'walk',hp:1000,speed:0});
  m.fire();assert.ok(e.hp<1000);
  for(let i=1;i<5;i++){m.cool=0;m.fire()}
  assert.equal(other.hp,1000);m.cool=0;m.fire();assert.ok(other.hp<1000);
  assert.equal(m.events.filter(ev=>ev.type==='arc').length,1);assert.equal(m.hits,6);
});
test('Every entrance routes onto the upper gallery at all three box positions',()=>{
  const m=all();m.safe=999;
  for(const b of [3,5,0]){
    m.boxRoom=b;m.rebuild();
    for(const x of [-6,0,6]){
      Object.assign(m.player,{x,z:6,upper:true});m.navigate();
      for(const w of R.windows){
        m.enemies=[];m.spawn();const e=m.enemies[0];
        Object.assign(e,{x:w.x-w.dx*.54,z:w.z-w.dz*.54,inside:true,stage:'walk',speed:2});
        for(let j=0;j<1000&&(!e.upper||R.dist(e,m.player)>1.4);j++)m.stepEnemy(e,.08);
        assert.ok(e.upper&&R.dist(e,m.player)<=1.4,'entry '+w.id+' to '+x+' with box '+b);
      }
    }
  }
});
test('Every side door checks its lock in both directions and lets a player through after opening',()=>{
  for(const g of R.gates.filter(g=>g.i>=12)){
    const m=all(),p=m.player;
    Object.assign(p,{x:g.x-g.dx*.63,z:g.z-g.dz*.63});
    assert.ok(m.walk(p.x,p.z),g.r+' entrance');
    m.open.delete(g.to);
    for(let j=0;j<16;j++)m.move(p,g.dx*.1,g.dz*.1);
    assert.ok((p.x-g.x)*g.dx+(p.z-g.z)*g.dz<0);
    m.open.add(g.to);
    for(let j=0;j<Math.ceil(g.length*10)+10;j++)m.move(p,g.dx*.1,g.dz*.1);
    assert.equal(m.room,g.to);
  }
});
test('Groups of sixteen can exit the WC bend and climb either stair',()=>{
  for(const [x,z,tx,tz,upper] of [[6.5,-4,0,6,true],[-6.5,-4,0,6,true],[41,20,31,20,false]]){
    const m=all();m.safe=1000;Object.assign(m.player,{x:tx,z:tz,upper});m.navigate();
    for(let i=0;i<16;i++){
      m.spawn();const e=m.enemies.at(-1);
      Object.assign(e,{x:x+(i%2-.5)*.55,z:z+(Math.floor(i/2)-3)*.33,inside:true,stage:'walk',speed:2,rest:0});
      assert.ok(m.walk(e.x,e.z));
    }
    for(let j=0;j<600&&m.enemies.length;j++){
      for(const e of m.enemies)m.stepEnemy(e,.04);
      m.enemies=m.enemies.filter(e=>R.dist(m.player,e)>1.5||!!e.upper!==upper);
    }
    assert.equal(m.enemies.length,0);
  }
});
test('Boarded windows, landing clearance and freezing govern vaults',()=>{
  const m=fresh();m.spawn();const e=m.enemies[0],i=e.entry.id;
  m.boards[i]=1;e.timer=0;m.stepEnemy(e,.02);
  assert.ok(!e.inside&&!e.vault);m.stepEnemy(e,.9);assert.equal(e.stage,'vault');
  m.stepEnemy(e,.27);assert.ok(e.lift>.3);
  const y=R.altitude(e);m.effects.freeze=1;m.stepEnemy(e,.26);assert.equal(R.altitude(e),y);
  m.effects.freeze=0;m.stepEnemy(e,.5);assert.equal(e.lift,0);assert.ok(m.walk(e.x,e.z));
  Object.assign(m.player,{x:4.6,z:16.6});Object.assign(e,{x:4.6,z:19.36,rest:0});
  assert.ok(m.tryVault(e));m.stepEnemy(e,.37);assert.ok(e.lift>1.05);
  m.stepEnemy(e,.38);assert.ok(!e.vault&&m.walk(e.x,e.z)&&e.z<17.2);
  Object.assign(m.player,{x:0,z:10});Object.assign(e,{x:0,z:12.45,rest:0});
  assert.ok(!m.tryVault(e));
});
test('Only a physical surface leaves a mark, including the mirror and locked portal',()=>{
  const m=all();m.power=false;
  for(const [x,y,yaw,surface] of [[0,1.56,0,'metal'],[4.6,.6,0,'wood'],[45,2.5,0,'glass'],[0,2.7,Math.PI,'plaster']]){
    const hit=m.trace({x,y,z:20},yaw,0,35,1,false).end;
    assert.equal(hit.surface,surface);
    assert.ok(m.walk(hit.x,hit.z,.035,false,y));
    assert.ok(!m.walk(hit.x,hit.z-.006*Math.cos(yaw),.035,false,y));
  }
  m.power=true;
  assert.equal(m.trace({x:0,y:1.56,z:20},0,0,9,1,false).end.surface,null);
  const {m:n}=shotScene();n.fire();
  assert.equal(n.events.find(q=>q.type==='shot').ends[0].surface,null);
});
test('Balcony slab, railing and stair stop traces but an open sightline remains',()=>{
  const m=all(),y=R.floor.gallery.rise;
  const rail=m.trace({x:0,z:6,y:y+.6},0,0,5,1,false).end;
  assert.ok(rail.surface&&rail.z>4.44);
  assert.equal(m.trace({x:0,z:6,y:y+1.56},0,0,5,1,false).end.surface,null);
  assert.ok(m.trace({x:0,z:6.3,y:y+1},0,-.95,4,1,false).end.y>=y);
  assert.ok(m.trace({x:6.5,z:-3,y:1.56},Math.PI,0,7,1,false).end.z<1);
});
test('Four reference effects give at most one marker on walls, solo guests and groups',()=>{
  for(const id of [18,19,1,10])for(const moving of [false,true])for(const count of [0,1,3]){
    const m=fresh();m.safe=m.countdown=90;
    if(id!==R.starter)m.give(id);
    m.cool=0;m.motion=+moving;m.player.pitch=-.052;
    for(let i=0;i<count;i++){
      m.spawn();Object.assign(m.enemies.at(-1),{inside:true,x:[0,-.45,.48][i],z:21.2,type:0,speed:.01,hp:1000,stage:'walk'});
    }
    m.events=[];m.fire();
    if(id===1)assert.equal(m.hits,0);
    for(let j=0;j<90;j++)m.tick(1/60);
    assert.equal(m.hits,Number(count>0));assert.equal(m.shots,1);
    assert.equal(m.events.filter(q=>q.type==='impact').length,m.hits);
    if(count===3)assert.equal(m.enemies.filter(e=>e.hp<1000).length,id===1?3:id===19?(moving?3:2):1);
  }
});
test('Spread follows each model in motion, during recovery and in focus without stacking the two multipliers',()=>{
  const m=fresh();
  for(const g of R.gear){
    m.give(g.id);
    for(const aim of [0,.5,1])for(const [motion,bloom] of [[0,0],[.72,.02],[1.25,0],[1,1]]){
      m.motion=motion;m.item.bloom=bloom;m.aim=aim;
      const extra=Math.min(g.max-g.base,motion*g.move+bloom);
      const expected=(g.pellets>1?.8*(g.base+extra):g.base+1.4*extra)*(1-aim*(1-g.focus));
      assert.ok(Math.abs(m.spread-expected)<1e-10,g.name);
    }
  }
  assert.equal(R.gear[19].base*.8,.132);
  assert.equal(R.gear[27].base*.8,.084);
});
test('Press preview, wall refills, counter, Colt regeneration and drops respect each slot',()=>{
  const m=all();m.safe=m.countdown=100;m.regen=100;
  const colt=m.item;colt.level=3;colt.ammo=2;colt.reserve=7;
  m.give(20);const loge=m.item;loge.level=1;loge.ammo=4;
  assert.equal(R.pressPreview(loge),'Polarlicht · Automatik\n13 / 100 → 15 / 120');
  use(m,'upgrade');m.change(0);
  advance(m,2);m.fill();advance(m,.7);
  assert.equal(m.item,colt);assert.ok(m.reload>0);
  assert.deepEqual([colt.ammo,colt.reserve],[2,7]);
  assert.deepEqual([loge.level,loge.ammo,loge.reserve],[2,15,120]);
  assert.match(m.describe(site('wall',20)).locked,/voll/);
  loge.ammo=0;loge.reserve=1;use(m,'wall',20);assert.ok(loge.full&&m.reload>0);
  use(m,'refill');assert.equal(m.reload,0);
  assert.deepEqual([colt.ammo,colt.reserve],[28,160]);assert.equal(m.describe(site('refill')).locked,'Vorrat voll');
  colt.reserve=159;m.regen=0;advance(m,1);assert.equal(colt.reserve,160);
  for(const a of m.slots){a.ammo=1;a.reserve=1}
  m.fill();m.pickups.push({kind:1});m.collect(0);
  assert.equal(m.reload,0);assert.ok(m.slots.every(a=>a.full));
  m.change(1);loge.ammo=12;m.fill();advance(m,1.5);
  assert.deepEqual([loge.ammo,loge.reserve],[15,117]);
});
test('Loge accepts one click or tap until Polarlicht. A held switch never fires the new model',()=>{
  for(const hz of [30,60,120])for(const level of [0,1,2,3]){
    const m=fresh();m.give(20);m.countdown=100;m.item.level=level;m.cool=0;
    const tick=input=>m.tick(1/hz,input);
    for(let i=0;i<hz;i++)tick({fire:true});
    assert.equal(m.shots,level<2?1:4);
    tick({fire:false});advance(m,.5);
    const n=m.shots;tick({pressed:true,fire:false});tick({pressed:true,fire:false});
    assert.equal(m.shots,n+1);
    tick({fire:true});m.change(0);for(let i=0;i<hz;i++)tick({fire:true});
    assert.equal(m.shots,n+1);
    tick({fire:false});tick({fire:true});assert.equal(m.shots,n+2);
  }
});
test('Only a completed Express reload calms exactly three shots. Tempo is applied once',()=>{
  const {m}=shotScene(21),g=R.gear[21],a=m.item;
  for(const n of [0,1,2,3]){
    m.time+=.3;a.level=n;m.cool=0;m.fire();assert.ok(Math.abs(m.cool/g.interval-(n>=2?.8:1))<1e-9);
  }
  m.fill();m.change(0);m.change(1);advance(m,2);assert.ok(!a.steady);
  m.fill();advance(m,2);assert.equal(a.steady,3);
  for(let i=0;i<4;i++){
    m.cool=a.bloom=0;m.fire();
    assert.equal(a.bloom,g.bump*(i<3?.35:1));
  }
});
test('Neonfalter counts pulses, Loge counts confirmed hits and other models do not gain generic arcs',()=>{
  for(const level of [0,1,2,3]){
    const {m,e}=shotScene(10);m.item.level=level;e.hp=10000;
    m.spawn();Object.assign(m.enemies.at(-1),{x:1.65,z:e.z,inside:true,hp:10000});
    const period=[6,6,5,4][level];
    for(let i=0;i<period*2;i++){m.cool=0;m.fire()}
    assert.deepEqual(m.events.filter(q=>q.type==='shot'&&q.swarm).map(q=>q.turn),[period,2*period]);
    assert.equal(m.events.filter(q=>q.type==='arc').length,2);
  }
  const {m,e}=shotScene(20);m.item.level=3;e.hp=10000;
  for(let i=0;i<5;i++){
    m.player.yaw=i===2?Math.PI:0;m.cool=0;m.fire();
    assert.equal(m.events.filter(q=>q.explosion).length,Number(i===4));
  }
  assert.equal(m.hits,4);assert.ok(!m.events.some(q=>q.type==='arc'));
});
test('One Kurzlauf fan gives one pulse, one marker and one score per defeated guest',()=>{
  const run=(group,hp)=>{
    const {m,e}=shotScene(19,2);m.item.level=3;e.hp=hp;
    if(group)for(const x of [-1.35,1.35]){
      m.spawn();Object.assign(m.enemies.at(-1),{x,z:e.z,inside:true,type:0,hp});
    }
    m.fire();
    assert.equal(m.events.filter(q=>q.type==='impact').length,1);
    assert.equal(m.events.filter(q=>q.explosion).length,1);
    assert.equal(m.hits,1);
    return {m,e};
  };
  const single=run(false,2000),group=run(true,2000);
  assert.equal(single.e.hp,group.e.hp);
  assert.ok(group.m.enemies.every(e=>e.hp<2000));
  assert.equal(group.m.earned,10);
  const {m}=run(true,1);assert.equal(m.kills,3);
  assert.equal(new Set(m.events.filter(q=>q.type==='down').map(q=>q.enemy)).size,3);
  const miss=shotScene(19).m;miss.enemies=[];miss.item.level=3;miss.fire();
  assert.ok(!miss.events.some(q=>q.explosion||q.type==='impact'));
});
test('The bonus pulse respects a closed side gate and the gallery slab even within its radius',()=>{
  for(const gallery of [false,true]){
    const {m,e}=shotScene(19);m.item.level=3;
    if(gallery){
      Object.assign(m.player,{x:0,z:6.8,upper:true});
      Object.assign(e,{x:0,z:5.5,upper:true});
    }else{
      m.open.delete(6);m.rebuild();
      Object.assign(m.player,{x:-7.8,z:20,yaw:-Math.PI/2});
      Object.assign(e,{x:-9.9,z:20,upper:false});
    }
    m.spawn();const behind=Object.assign(m.enemies.at(-1),{x:gallery?0:-12.1,z:e.z,upper:false,inside:true,hp:1000});
    assert.ok(!m.clear(e,behind));m.fire();
    const pulse=m.events.find(ev=>ev.explosion);
    assert.ok(pulse&&R.dist(pulse,behind)<pulse.radius);
    assert.equal(behind.hp,1000);
  }
});
test('Every perk has a short benefit even when unpowered, equipped or blocked by the four slots',()=>{
  const m=fresh();
  for(const [id,[name,price,text]] of R.perks.entries()){
    const info=m.describe(site('perk',id));
    assert.equal(info.cost,price);assert.equal(info.title,name+' · '+text);
    assert.equal(info.locked,id?'Kein Strom':'');
  }
  m.power=true;m.perks=new Set([0,1,2,3]);
  assert.equal(m.describe(site('perk',1)).locked,'Schon aktiv');
  assert.equal(m.describe(site('perk',4)).locked,'Vier Plätze belegt');
});
test('Model-specific Premiere effects extend existing powers and keep feedback grouped',()=>{
  for(const [id,read,want] of [
    [6,m=>m.lure.ttl,7],
    [7,(_,e)=>e.slow,7],
    [9,m=>m.echoes.length,2],
    [13,(_,e)=>e.timer,2.3],
    [14,(_,e)=>e.cat,8],
    [15,(_,e)=>e.push.strength,1.5],
    [17,m=>m.ghosts[0].ttl,11],
    [28,m=>m.item.bloom,0]
  ]){
    const {m,e}=shotScene(id,3);
    m.item.level=3;m.fire();
    assert.equal(read(m,e),want,R.gear[id].name);
    assert.ok(m.hits<=1);
  }
  const {m,e}=shotScene(29,3);m.item.level=3;m.restock(m.item);m.item.reserve=m.item.stock-4;e.hp=1;
  m.fire();assert.equal(m.item.reserve,m.item.stock);
  const scene=shotScene(4,3);scene.m.item.level=3;scene.m.spawn();
  const guest=Object.assign(scene.m.enemies.at(-1),{x:1.8,z:scene.e.z,inside:true,hp:1000});
  scene.m.fire();assert.ok(guest.slow>=3);assert.equal(scene.m.hits,1);
});
test('Fast pairs and triples keep full groups, while the second Parkett fan narrows at Premiere',()=>{
  for(const id of [22,25,27])for(let level=0;level<=3;level++){
    const m=fresh(),g=R.gear[id];m.give(id);m.item.level=level;
    m.restock(m.item);assert.equal(m.item.ammo%g.burst,0);
    m.cool=0;m.fire();
    for(let n=1;n<g.burst;n++){
      if(id===27){
        const plain=(g.base+g.bump)*.8;
        assert.ok(Math.abs(m.spread-plain*(level===3?.65:1))<1e-9);
      }
      assert.equal(m.cool,R.profile(m.item).interval);
      m.cool=0;m.fire();
    }
    const multiplier=id===27?2.8:level===3?1.65:2.5;
    assert.equal(m.cool,R.profile(m.item).interval*multiplier);
    assert.equal(m.burstLeft,0);
  }
});
test('Each upgraded prop has a second voice. Burst accents use the effects volume independently of music',()=>{
  const {Sound}=loadAudio();
  const play=(id,level,swarm=false)=>{
    const events=[];
    const voice=Object.create(Sound.prototype);
    voice.tone=(...args)=>events.push(['tone',...args]);
    voice.noise=(...args)=>events.push(['noise',...args]);
    voice.blast({id,level,plus:level>0,turn:1,swarm});
    return events;
  };
  for(const g of R.gear){
    const base=play(g.id,0),gold=play(g.id,1);
    assert.ok(gold.length>base.length,g.name);
    assert.deepEqual(gold.slice(0,5),base.slice(0,5));
  }
  const swarm=play(10,3,true);
  assert.equal(swarm.length,play(10,3).length+3);
  assert.ok(swarm.every(e=>e[0]!=='tone'||!e[7]));
});
test('Every press melody and every level has its own effect pattern',()=>{
  const {Sound}=loadAudio(),voice=Object.create(Sound.prototype);
  const themes=new Set(),layers=new Set();
  const calls=[];
  voice.tone=(...args)=>calls.push(args);
  voice.noise=()=>{};
  for(const g of R.gear){
    assert.equal(g.description,g.levels[0].effect);
    assert.equal(new Set(g.levels.map(r=>r.effect)).size,4);
    for(let level=1;level<=3;level++){
      calls.length=0;voice.pressSound(g.id,level);
      assert.equal(calls.length,3+level);
      assert.ok(calls.every(([f,end,d,,wave,,music])=>f>0&&end>0&&d>0&&wave&&!music));
      themes.add(JSON.stringify(calls));
      calls.length=0;voice.overtone({id:g.id,level,turn:1});
      layers.add(JSON.stringify(calls));
    }
  }
  assert.equal(themes.size,144);assert.equal(layers.size,144);
});
test('Colt finale, Loge accents and ticket cadence depend on the correct counter',()=>{
  for(const n of [0,1,2,3]){
    const {m,e}=shotScene(18);m.player.pitch=-.07;m.item.level=n;m.item.ammo=2;e.hp=10000;
    m.fire();const normal=10000-e.hp,left=e.hp;
    assert.match(R.meter(m.item,m.time),/Finale/);m.cool=0;m.fire();
    assert.ok(Math.abs((left-e.hp)/normal-[3,4,4,5][n])<1e-8);
    assert.ok(m.events.filter(v=>v.type==='shot').at(-1).special);
    const other=shotScene(2);other.m.item.level=n;
    const period=[5,5,4,3][n];
    for(let i=1;i<=period;i++){
      other.m.cool=0;other.m.fire();
      assert.equal(other.m.events.filter(v=>v.type==='shot').at(-1).special,i===period);
    }
  }
  const {m,e}=shotScene(20);m.item.level=1;e.hp=5000;
  m.fire();const value=5000-e.hp;
  m.player.yaw=Math.PI;m.cool=0;m.fire();m.player.yaw=0;m.cool=0;m.fire();
  assert.ok(Math.abs(5000-e.hp-value*2.35)<1e-5);
});
test('Express ramps within a run, Werk 1 rewards only hits and Sprint moves faster only while active',()=>{
  for(const hz of [30,60,120]){
    const {m}=shotScene(21);m.fire();const first=m.cool;
    for(let i=0;i<hz*.55;i++)m.tick(1/hz,{fire:true});
    assert.equal(m.item.run,5);assert.match(R.meter(m.item,m.time),/20 %/);
    m.cool=0;m.fire();assert.equal(m.cool,first/1.2);
    advance(m,.32);m.fire();assert.equal(m.cool,first);
    const sprint=fresh();sprint.give(24);sprint.cool=0;
    const start=sprint.player.z;
    sprint.tick(1/hz,{forward:1});const walk=start-sprint.player.z;
    sprint.fire();const z=sprint.player.z;sprint.tick(1/hz,{forward:1});
    assert.ok(Math.abs((z-sprint.player.z)/walk-1.12)<1e-7);
    advance(sprint,.21);const before=sprint.player.z;sprint.tick(1/hz,{forward:1});
    assert.ok(Math.abs(before-sprint.player.z-walk)<1e-7);
  }
  const {m}=shotScene(23);const initial=m.spread;
  for(let i=0;i<5;i++){m.cool=0;m.fire()}
  m.item.bloom=0;assert.ok(Math.abs(m.spread-initial*.7)<1e-9);
  m.player.yaw=Math.PI;m.cool=0;m.fire();assert.equal(m.item.streak,0);
  m.player.yaw=0;m.cool=0;m.fire();m.change(0);m.change(1);assert.equal(m.item.streak,0);
});
test('Transit connects a complete pair once. Misses, interruption and a blocked layer break the circuit',()=>{
  for(const mode of ['pair','miss','switch','layer']){
    const {m,e}=shotScene(22);m.spawn();
    const other=Object.assign(m.enemies.at(-1),{x:1.45,z:e.z,inside:true,hp:1000,upper:mode==='layer'});
    m.fire();assert.equal(m.item.contact,e);
    if(mode==='miss')m.player.yaw=Math.PI;
    if(mode==='switch'){m.change(0);m.change(1);assert.equal(m.item.contact,null)}
    m.cool=0;m.fire();
    assert.equal(m.events.filter(v=>v.type==='arc').length,mode==='pair'?1:0);
    assert.equal(other.hp<1000,mode==='pair');
    assert.equal(m.hits,mode==='miss'?1:2);
  }
});
test('Takt 3 counts contacts. Parkett pushes on the second fan and neither duplicates a marker',()=>{
  for(const id of [25,27]){
    const {m,e}=shotScene(id,3);e.hp=20000;m.spawn();
    const neighbour=Object.assign(m.enemies.at(-1),{x:1.45,z:e.z,inside:true,hp:2000});
    const count=id===25?4:2;
    for(let i=1;i<=count;i++){
      m.player.yaw=id===25&&i===2?Math.PI:0;m.cool=0;m.fire();
      assert.equal(m.events.filter(v=>v.type==='pulse').length,Number(i===count));
    }
    assert.ok(neighbour.hp<2000);
    assert.equal(m.events.filter(v=>v.type==='impact').length,id===25?3:2);
    if(id===27)assert.ok(neighbour.push&&e.push);
    else assert.ok(neighbour.slow>0);
  }
});
test('Guss heats up to its cap, cools on a spare slot and never warms the other item',()=>{
  const {m,e}=shotScene(26);e.hp=50000;
  const hit=()=>{const hp=e.hp;m.cool=0;m.fire();return hp-e.hp};
  const first=hit();for(let i=1;i<8;i++)hit();
  const hot=hit();assert.ok(hot>first);assert.equal(m.item.heat,1);
  assert.match(R.meter(m.item,m.time),/100 %/);
  m.change(0);advance(m,1.5);assert.ok(!m.item.heat);m.change(1);assert.equal(m.item.heat,0);
});
test('Fokus refunds only headshots. Gipfel moves only available stock into free space',()=>{
  for(let n=0;n<4;n++){
    const {m}=shotScene(28);m.item.level=n;m.restock(m.item);m.item.reserve-=4;
    m.player.pitch=.067;m.fire();
    assert.equal(m.item.ammo,m.item.cap);assert.equal(m.item.reserve,m.item.stock-4+Math.min(n,2));
    m.player.pitch=-.09;m.cool=0;m.fire();assert.equal(m.item.ammo,m.item.cap-1);
    const {m:g,e}=shotScene(29);g.item.level=n;g.item.ammo=2;g.item.reserve=2;e.hp=1;g.fire();
    assert.equal(g.item.ammo,3);assert.equal(g.item.reserve,n===3?5:0);
    assert.equal(g.kills,1);
  }
});
function expectedLoadSteps(g,count,empty){
  if(![19,27,41].includes(g.id))return [0,1,2,3,4];
  return [0,...Array(count).fill(2),...(empty?[3]:[]),4];
}
test('Magazine and individual shell sounds follow their model clocks including Kino-Fizz',()=>{
  const m=fresh();m.countdown=999;m.regen=999;
  for(const g of R.gear){
    m.give(g.id);m.item.level=2;m.item.ammo=0;m.perks=g.id%2?new Set([4]):new Set();m.fill();
    const duration=m.reloadDuration,start=m.time,count=Math.min(m.item.cap,m.item.reserve);
    m.events=[];const sounds=[];
    while(m.reload>0){
      m.tick(1/60);
      for(const ev of m.events.splice(0))if(ev.type==='loadBeat'){
        assert.equal(ev.level,2);sounds.push(ev.step);
        const phase=f=>f**(1/g.reloadPhase);
        const at=duration*(ev.action==='shell'
          ?phase(.1)+(ev.index-1+.74)*(phase(.71)-phase(.1))/count
          :phase([.06,.22,.64,.75,.91][ev.step]));
        assert.ok(Math.abs(ev.at-start-at)<1e-8,g.name);
        assert.ok(Math.abs(duration-m.reload-at)<1/60+1e-8,g.name);
      }
    }
    assert.deepEqual(sounds,expectedLoadSteps(g,count,true));
  }
});
test('All models use the same cadence at 30, 60 and 120 updates per second',()=>{
  const m=fresh();m.countdown=9999;m.safe=9999;
  for(const g of R.gear)for(let level=0;level<=3;level++){
    const counts=[30,60,120].map(hz=>{
      m.tick(1/hz,{fire:false});m.give(g.id);m.item.level=level;m.item.ammo=999;m.cool=m.shots=m.burstLeft=0;m.events=[];
      for(let i=0;i<2*hz;i++)m.tick(1/hz,{fire:true});
      m.burgers=[];m.ghosts=[];m.projectiles=[];
      return m.shots;
    });
    assert.ok(counts[0]>0&&new Set(counts).size===1,g.name+' '+level+' '+counts);
  }
});
test('All reloads finish once, with partial or empty stock, Fizz and cancellation',()=>{
  const m=fresh();m.countdown=9999;m.safe=9999;m.regen=9999;
  for(const g of R.gear)for(let level=0;level<=3;level++){
    m.give(g.id);const a=m.item;a.level=level;
    for(const fizz of [false,true])for(const start of [0,Math.floor(a.cap/2)]){
      m.perks=fizz?new Set([4]):new Set();
      a.ammo=start;a.reserve=a.stock;m.events=[];m.fill();m.fill();
      assert.equal(m.reloadEmpty,start===0);
      assert.equal(m.reloadDuration,fizz?g.load*.65/1.15:g.load);
      advance(m,m.reloadDuration+.2);
      assert.deepEqual(m.events.filter(q=>q.type==='loadBeat').map(q=>q.step),expectedLoadSteps(g,a.cap-start,!start));
      assert.equal(a.ammo,a.cap);assert.equal(a.reserve,a.stock-a.cap+start);
    }
    a.ammo=1;m.fill();m.tick(.12);m.change(0);m.events=[];advance(m,3);
    assert.equal(a.ammo,1);assert.ok(!m.events.some(q=>q.type==='loadBeat'));m.change(1);
  }
});
test('Reload interruption never transfers ammunition. Rate and burst count are frame independent',()=>{
  const {m}=shotScene(26);const a=m.item;a.ammo=1;const before=a.reserve;
  m.fill();advance(m,.6);m.change(0);advance(m,3);
  assert.equal(a.ammo,1);assert.equal(a.reserve,before);
  for(const hz of [30,60,120]){
    const n=fresh();n.give(10);n.cool=0;
    for(let j=0;j<hz;j++)n.tick(1/hz,{fire:true});
    assert.equal(n.shots,13);
    const burst=fresh();burst.give(25);burst.cool=0;burst.fire();advance(burst,.5);
    assert.equal(burst.shots,3);
  }
});
