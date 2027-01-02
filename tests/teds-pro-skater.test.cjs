// node --test tests/teds-pro-skater.test.cjs
// Replay the inline rules as shipped. Routes use public controls. Isolated boundary tests also set exact initial conditions.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const html = readFileSync(require.resolve('../teds-pro-skater.html'), 'utf8');
const model = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(s=>s[1].includes('class SkaterGame'));
const context = {Math,Number,Array,Set,Map,Object};
runInNewContext(model[1],context);
const {SkaterGame,SKATE_RULES:rules,SKATE_CAST:cast} = context;
const rate=120;
function play(options={},countdown=true){
  const events=[];
  const g=new SkaterGame({onEvent:e=>events.push(e)});
  g.start({character:'ted',mode:'session',...options});
  if(countdown) advance(g,3*rate);
  return {g,events};
}
function advance(g,ticks,axis=0){
  for(let i=0;i<ticks;i++)g.update(1/rate,{axis});
}
function stationary(seconds,wiggle=false){
  const {g,events}=play({},false);
  for(let i=0;i<seconds*rate;i++){
    const tick=i%228;
    if(tick===0)g.pressJump();
    if(tick===60)g.releaseJump();
    if(tick===72)g.trick('flip');
    if(wiggle&&tick%15===0)g.line();
    const neutral=wiggle?Math.max(-1,Math.min(1,((i%120<60?450:410)-g.player.x)*.075-g.player.vx*.014)):0;
    advance(g,1,neutral);
    if(wiggle)assert.ok(Math.abs(g.player.x-430)<65);
  }
  advance(g,5*rate);
  return {g,events};
}
test('Stillstand, automatische Rotation und leichtes Pendeln bringen kein Gold',()=>{
  for(const [seconds,wiggle] of [[140,false],[180,false],[183,false],[183,true]]){
    const {g}=stationary(seconds,wiggle);
    console.log({seconds,wiggle,x:g.player.x,score:g.score,tricks:g.stats.tricks,bails:g.stats.bails,best:g.stats.bestCombo});
    if(!wiggle&&seconds===140){
      assert.equal(g.player.x,430);
      assert.equal(g.stats.tricks,72);
      assert.equal(g.stats.bails,0);
    }
    assert.ok(g.score>0&&g.score<rules.gold);
    assert.ok(g.stats.bestCombo<1000&&g.stats.landed>10);
  }
});

const gold=[[0,">"],[108,"j"],[120,"flip"],[204,"l"],[260,"."],[360,"l"],[400,"j grab"],[488,"spin"],[560,"l"],[632,"j dosenflip"],[700,"sofakante"],[812,"l"],[960,"<"],[996,"."]];
// Ticks after GO. Direction persists, j taps Ollie, h/r hold/release, l taps LINE.
function ride(actions,ticks,options={},hz=120){
  const run=play(options), {g}=run, inputs=new Map(actions);
  let axis=0;
  for(let i=0;i<ticks;i+=rate/hz){
    for(const a of (inputs.get(i)||'').split(' ').filter(Boolean)){
      switch(a){
        case '>':axis=1;break;
        case '<':axis=-1;break;
        case '.':axis=0;break;
        case 'j':g.jump();break;
        case 'h':g.pressJump();break;
        case 'r':g.releaseJump();break;
        case 'l':g.line();break;
        case 'save':assert.ok(g.saveCheckpoint());break;
        default:g.trick(a);
      }
    }
    g.update(1/hz,{axis});
  }
  return run;
}
const count=(events,type)=>events.filter(e=>e.type===type).length;
const anfahrt=[[0,'>'],[210,'j'],[225,'dosenflip'],[300,'l'],[380,'.']];
const ort={mode:'free',spot:'zuerich'};
for(const [zeit,wechsel,manual,punkte] of [
  [480,1,0,2257],[486,1,0,2257],[487,0,1,5294],[491,0,1,5294],[492,0,1,5294],[540,0,1,5294]
])test('Zürich HB · LINE bei Tick '+zeit+(wechsel?' wechselt den Stil':' sichert den Gleiswechsel'),()=>{
  const folge=[...anfahrt,[zeit,'l'],[572,'pfotenwechsel'],[661,'<'],[737,'.']];
  const {g,events}=ride(folge,1060,ort);
  assert.equal(count(events,'grindChange'),wechsel);
  assert.equal(count(events,'manualStart'),manual);
  assert.equal(count(events,'transferStart'),manual);
  assert.equal(g.goals.find(z=>z.id==='gleiswechsel').done,!!manual);
  assert.equal(g.score,punkte);
  assert.equal(g.stats.bails,0);
});

test('Gleiche Eingaben bei 30, 60 und 120 Hz ergeben dieselbe Linie einschliesslich aller Ereignisse',()=>{
  // Each input coincides with a frame boundary at all three rates.
  const actions=[[0,'>'],[208,'j'],[224,'dosenflip'],[300,'l'],[380,'.'],[488,'l'],[572,'pfotenwechsel'],[660,'<'],[736,'.']];
  const reference=ride(actions,1060,ort);
  goals(reference.g,'gleiswechsel');
  for(const hz of [30,60]){
    const run=ride(actions,1060,ort,hz);
    assert.deepEqual(run.events,reference.events);
    assert.deepEqual(run.g.player,reference.g.player);
    assert.equal(run.g.score,reference.g.score);
  }
});

// Place a scored grind at an exact distance from either endpoint of a real rail.
// Keep all input, balance, collision and scoring decisions in the shipped model.
function atRailEnd(id,distance,speed){
  const run=ride(anfahrt,480,ort),{g}=run,p=g.player,r=g.world.rails.find(r=>r.id===id);
  assert.equal(p.state,'grind');
  const angle=Math.atan2(r.y2-r.y1,r.x2-r.x1),dir=speed<0?-1:1;
  const x=(dir<0?r.x1:r.x2)-dir*distance*Math.cos(angle);
  Object.assign(p,{grindRailId:id,x,y:r.y1+(x-r.x1)*Math.tan(angle),angle,facing:dir,
    railSpeed:speed,vx:speed*Math.cos(angle),vy:speed*Math.sin(angle)});
  return run;
}

test('LINE · Weg entlang der Schräge, beide Fahrtrichtungen, 24 cm und 80 ms',()=>{
  for(const direction of [-1,1])for(const [cm,speed,queue] of [
    [24.01,420,false],[24,420,false],[23.99,420,true],[16.01,200,false],[16,200,true],[15.99,200,true]
  ]){
    const {g,events}=atRailEnd('stairrail',cm,speed*direction),exit=g.railExit();
    assert.ok(Math.abs(exit.distance-cm)<1e-8);
    assert.ok(Math.abs(exit.time-cm/speed)<1e-8);
    assert.equal(exit.direction,direction);
    assert.ok(g.line());
    assert.equal(!!g.player.railManual,queue);
    assert.equal(count(events,'grindChange'),queue?0:1);
    if(cm===24){
      advance(g,10);
      assert.ok(g.combo.names.includes('Boardslide'));
    }
  }
  for(const speed of [0,1e-12,-.001,39]){
    const {g}=atRailEnd('flatbar',.01,speed);
    assert.ok(g.railExit().time>0);
    assert.equal(g.line(),false);
    assert.equal(g.player.railManual,null);
  }
  const {g}=ride(anfahrt,375,ort);
  assert.equal(g.player.state,'grind');
  assert.equal(g.line(),false);
  assert.equal(g.player.railManual,null);
});

test('LINE · genau ein Manual nach mehrfachem Tipp, ohne Gratispunkte oder Pfotenwechsel',()=>{
  for(const dir of [-1,1]){
    const {g,events}=atRailEnd('flatbar',12,dir*350),p=g.player;
    const before=[events.length,g.combo.total,g.stats.tricks];
    g.line();const pending=p.railManual;
    g.line();g.line();
    assert.equal(p.railManual,pending);
    assert.deepEqual([events.length,g.combo.total,g.stats.tricks],before);
    advance(g,6);
    assert.ok(p.landingManual);
    assert.equal(p.catchTimer,0);
    assert.equal(count(events,'manualStart'),0);
    advance(g,75);
    assert.equal(p.state,'manual');
    assert.equal(p.manualStyle,'manual');
    assert.equal(p.landingManual,null);
    assert.equal(count(events,'manualStart'),1);
    assert.equal(count(events,'grindChange')+count(events,'transferStart'),0);
    assert.equal(events.findLast(e=>e.type==='grindEnd').reason,'end');
    assert.ok(events.findLastIndex(e=>e.type==='land')<events.findIndex(e=>e.type==='manualStart'));
  }
});

test('LINE · Ausfahrt ist an Rail, Fahrtrichtung und Frist gebunden',()=>{
  for(const action of ['reverse','other','timeout','jump','lateJump','bail','restart','restore']){
    const {g,events}=ride([[0,'save >'],...anfahrt.slice(1)],491,ort),p=g.player;
    g.line();assert.ok(p.railManual);
    if(action==='reverse')p.railSpeed*=-1;
    if(action==='other')p.grindRailId='stairrail';
    if(action==='timeout')p.railSpeed=20;
    if(action==='jump')g.jump();
    if(action==='lateJump'){advance(g,1);assert.ok(p.landingManual);g.jump();}
    if(action==='bail')p.railLean=.99999;
    if(action==='restart')g.start(ort);
    if(action==='restore'){advance(g,1);assert.ok(g.restoreCheckpoint());}
    advance(g,12);
    assert.equal(g.player.railManual,null,action);
    assert.equal(g.player.landingManual,null,action);
    if(action==='bail')assert.equal(g.player.bailReason,'rail-slip');
    if(action==='restore')assert.equal(g.player.x,5090);
    advance(g,200);
    assert.equal(count(events,'manualStart'),0,action);
  }
});

test('LINE · Manual greift keine weitere Rail, ein neuer Tipp in der Luft darf sie greifen',()=>{
  for(const press of [false,true]){
    const {g,events}=ride([...anfahrt,[491,'l']],492,ort);
    g.world.rails.push({id:'crossing',x1:7020,y1:22,x2:7160,y2:22});
    if(press)g.line();
    advance(g,60);
    assert.equal(count(events,'grindStart'),press?2:1);
    assert.equal(count(events,'manualStart'),press?0:1);
    assert.equal(g.player.landingManual,null);
  }
});

test('LINE · Tempo, Sperrzeit, verpasster Deckfang und Frist gelten auch für die Vormerkung',()=>{
  for(const reason of ['slow','cooldown','miss','expired','turn']){
    const {g,events}=ride([...anfahrt,[491,'l']],492,ort),p=g.player;
    assert.ok(p.landingManual);
    if(reason==='slow')p.vx=35;
    if(reason==='cooldown')g._manualCooldown=1;
    if(reason==='miss')g.trick('sofakante');
    if(reason==='expired'){p.y=440;advance(g,150);assert.equal(p.state,'air');}
    if(reason==='turn')p.vx=-200;
    advance(g,100);
    assert.equal(g.stats.bails,reason==='miss'?1:0,reason);
    assert.equal(count(events,'manualStart'),0,reason);
    assert.equal(p.landingManual,null,reason);
  }
});

function jumpArc(g){
  const p=g.player,x=p.x,y=p.y,start=p.state;
  assert.ok(g.jump());
  let top=y,ticks=0;
  while(p.state==='air'&&ticks<400){
    g.update(1/rate,{axis:0});
    top=Math.max(top,p.y);ticks++;
  }
  assert.ok(ticks<400);
  assert.equal(p.state,'roll');
  return {start,height:top-y,range:p.x-x,ticks};
}
test('HB-Ollie · Tick 491 und 492 behalten Höhe, Reichweite und Flugzeit',()=>{
  const arcs=[491,492].map(tick=>{
    const {g,events}=ride(anfahrt,tick,ort);
    const arc=jumpArc(g);
    assert.equal(count(events,'jump'),2); // Approach and exactly one pop at the edge.
    assert.equal(count(events,'grindEnd'),1);
    assert.equal(events.find(e=>e.type==='grindEnd').reason,tick===491?'jump':'end');
    assert.equal(count(events,'bank'),0);
    advance(g,70);
    assert.equal(count(events,'bank'),1);
    assert.deepEqual([...events.find(e=>e.type==='bank').ids],['dosenflip','50-50']);
    assert.equal(g.charge,42);
    return arc;
  });
  const [before,after]=arcs;
  assert.equal(before.start,'grind');assert.equal(after.start,'air');
  assert.equal(before.height.toFixed(2),'82.98');
  assert.equal(before.range.toFixed(2),'744.66');
  assert.equal(before.ticks,169);
  assert.ok(Math.abs(before.height-after.height)<=2);
  assert.ok(Math.abs(before.range-after.range)<=5);
  assert.ok(Math.abs(before.ticks-after.ticks)<=2);
});

test('Ollie · gerade und geneigte Rails in beiden Richtungen, Schwerkraft und kein zweiter Luftsprung',()=>{
  for(const rail of ['stairrail','hb-rail','flatbar'])for(const dir of [-1,1]){
    const arcs=[];
    for(const steps of [0,1,10]){
      const {g,events}=atRailEnd(rail,.5,dir*320),p=g.player,angle=p.angle;
      advance(g,steps);
      assert.equal(p.state,steps?'air':'grind');
      const vx=p.vx,vy=p.vy,prior=count(events,'jump');
      g.jump();
      assert.equal(count(events,'jump'),prior+1);
      assert.equal(events.findLast(e=>e.type==='jump').coyote,steps>0);
      assert.equal(count(events,'grindEnd'),1);
      assert.ok(Math.abs(p.vx-(vx-Math.sin(angle)*rules.jumpSpeed*.35))<1e-7);
      assert.ok(Math.abs(p.vy-(vy+Math.cos(angle)*rules.jumpSpeed))<1e-7);
      arcs.push({vx:p.vx,vy:p.vy});
      const vertical=p.vy;
      g.jump();advance(g,30);
      assert.equal(count(events,'jump'),prior+1);
      assert.ok(p.vy<vertical);
      assert.equal(p.state,'air');
    }
    assert.ok(Math.abs(arcs[1].vy-arcs[0].vy)<3);
    assert.ok(Math.abs(arcs[1].vx-arcs[0].vx)<3);
    assert.ok(Math.abs(arcs[2].vy-arcs[1].vy+9*rules.airGravity/rate)<1e-7);
  }
});

test('Plattformkanten · normaler und später Ollie in beide Richtungen, Ende der Kulanzzeit',()=>{
  for(const dir of [-1,1])for(const delay of [0,1,12,16]){
    const {g,events}=play({mode:'free'}),p=g.player;
    const deck=g.world.platforms.find(s=>s.id==='chef-entry');
    g._speed=dir*300;
    Object.assign(p,{x:dir>0?deck.x2-.2:deck.x1+.2,y:deck.y1,vx:g._speed,surfaceId:deck.id,facing:dir});
    advance(g,delay);
    assert.equal(p.state,delay?'air':'roll');
    const vy=p.vy;
    g.jump();
    if(delay/rate>rules.coyote){
      assert.equal(count(events,'jump'),0);
      assert.equal(p.vy,vy);
    }else{
      assert.equal(count(events,'jump'),1);
      assert.equal(events.find(e=>e.type==='jump').surfaceId,deck.id);
      assert.ok(Math.abs(p.vy-vy-rules.jumpSpeed)<1e-7);
      assert.ok(p.vx*dir>290);
    }
  }
});

test('HB · geladener Ollie löst vorgemerkten Grab oder Spezialtrick genau einmal aus',()=>{
  for(const zeit of [491,492,500])for(const kind of ['grab','special']){
    const {g,events}=ride(anfahrt,440,ort),p=g.player;
    g.charge=100;
    g.pressJump();advance(g,46);
    assert.ok(g.trick(kind));
    const id=g.queuedTrick.id;
    advance(g,zeit-486);
    assert.equal(p.jumpCharge,1);
    assert.ok(g.releaseJump());
    assert.equal(g.releaseJump(),false);
    assert.equal(p.trick.id,id);
    assert.equal(g.queuedTrick,null);
    assert.equal(g.charge,kind==='special'?0:100);
    assert.equal(events.findLast(e=>e.type==='jump').impulse,rules.maxJumpSpeed);
    assert.equal(events.find(e=>e.type==='grindEnd').reason,zeit===491?'jump':'end');
    assert.equal(count(events,'jump'),2);
    assert.equal(count(events,'bank'),0);
    advance(g,720);
    for(const type of ['trickStart','deckCatch','trickComplete'])
      assert.equal(events.filter(e=>e.type===type&&e.id===id).length,1);
    assert.equal(g.stats.bails,0);
    assert.equal(count(events,'grindEnd'),1);
    assert.equal(count(events,'bank'),1);
    assert.deepEqual([...events.find(e=>e.type==='bank').ids],['dosenflip','50-50',id]);
    assert.equal(g.charge,kind==='special'?42:100);
  }
});

test('Vorgemerktes Special übersteht die Ausfahrt nur bis zum Ende der Kulanzzeit',()=>{
  for(const zeit of [491,492,null]){
    const {g,events}=ride(anfahrt,490,ort);
    g.charge=100;g.trick('special');
    if(zeit){advance(g,zeit-490);g.jump();}
    advance(g,360);
    assert.equal(count(events,'trickSkipped'),zeit?0:1);
    assert.equal(g.stats.specials,zeit?1:0);
    assert.equal(g.charge,zeit?42:100);
    assert.equal(g.queuedTrick,null);
  }
});

function goals(g,...ids){
  for(const id of ids)assert.ok(g.goals.find(goal=>goal.id===id)?.done,id);
}

test('Ein Flip zählt einmal, Aufladen friert das Fenster nicht ein, Sturz verliert nur offene Punkte',()=>{
  const {g,events}=ride([[0,'j flip'],[190,'h']],250);
  assert.equal(g.player.jumpHeld,true);
  assert.equal(g.score,140);
  assert.equal(events.find(e=>e.type==='land').quality,'perfect');
  g.cancelJump();
  g.jump();g.trick('flip');advance(g,126);g.trick('sofakante');advance(g,200);
  assert.equal(g.score,140);
  assert.equal(g.stats.bails,1);
  assert.ok(events.find(e=>e.type==='bail').lost>0);
  assert.equal(count(events,'bank'),1);
  const close=ride([[0,'j'],[137,'flip']],255);
  assert.equal(close.g.score,120);
  assert.equal(close.events.find(e=>e.type==='land').quality,'close');
  const buffered=ride([[0,'j flip'],[165,'j'],[186,'grab']],460);
  assert.equal(count(buffered.events,'bank'),2);
  assert.ok(buffered.events.some(e=>e.type==='jump'&&e.buffered));
});

test('Pendelverkehr auf derselben Rail bleibt auch mit normaler Trickrotation begrenzt',()=>{
  const {g,events}=play();
  let dir=1,ready=true,catchRail=false;
  for(let i=0;i<180*rate;i++){
    const p=g.player;
    if(p.x>1700)dir=-1;
    if(p.x<1200)dir=1;
    if(ready&&p.state==='roll'&&p.x>=1100&&p.x<1800&&dir*p.vx>140){
      g.jump();g.trick('flip');ready=false;catchRail=true;
    }
    if(catchRail&&p.vy<0){catchRail=false;g.line();}
    if(!ready&&p.state==='roll'&&(p.x>1670||p.x<1220))ready=true;
    advance(g,1,dir*p.vx>205?0:dir);
  }
  advance(g,5*rate);
  const rails=events.filter(e=>e.type==='grindStart');
  assert.ok(rails.length>25&&rails.every(e=>e.railId==='flatbar'));
  assert.equal(g.phase,'finished');
  assert.ok(g.score>0&&g.score<rules.gold);
  console.log('Flatbar',rails.length,'Grinds,',g.score,'Punkte');
});

test('Gold aus normalen Eingaben bei 30, 60 und 120 Hz, volle Session mit Ausrollen',()=>{
  for(const hz of [30,60,120]){
    const {g,events}=ride(gold,180*rate,{},hz);
    assert.equal(g.result.medal,'gold');
    assert.equal(g.score,15446);
    assert.equal(g.result.bails,0);
    assert.equal(count(events,'end'),1);
    assert.equal(count(events,'bank'),1);
    assert.equal(g.result.gaps,2);
    assert.equal(Math.round(g.player.x),3464);
    goals(g,'score','chain','dach','deck');
  }
});

test('Revert, Buchstaben und vier Gaps bleiben erreichbar',()=>{
  const {g,events}=ride([[0,'>'],[175,'flip'],[299,'spin'],[320,'j grab']],1500);
  assert.equal(count(events,'revertComplete'),1);
  assert.equal(g.stats.reverts,1);
  assert.equal(g.stats.letters,3);
  assert.equal(g.stats.gaps,4);
  goals(g,'letters','gaps');
});

test('Zeitablauf in der Luft, Verlängerung bis zur Landung oder zum Sturz, normales Ende',()=>{
  for(const action of ['j flip','j','j flip sofakante']){
    const {g,events}=play();
    advance(g,180*rate-80);
    g.jump();
    if(action!=='j')g.trick('flip');
    advance(g,80);
    assert.equal(g.phase,action==='j'?'finished':'overtime');
    if(action.endsWith('sofakante')){advance(g,46);g.trick('sofakante');}
    advance(g,6*rate);
    assert.equal(count(events,'end'),1);
    assert.equal(g.score,action==='j flip'?140:0);
  }
});

test('Die letzte Kombo bleibt auch nach fünf Sekunden offen, bis Landung oder Sturz',()=>{
  for(const bail of [false,true]){
    const {g,events}=play();
    g.time=180;g.combo.raw=140;g.combo.total=140;g.combo.multiplier=1;
    g._checkSessionEnd();
    g.overtime=5;g._checkSessionEnd();
    assert.equal(g.phase,'overtime');
    assert.equal(g.score,0);
    if(bail)g._bail('landing');else g._bankCombo();
    g._checkSessionEnd();
    assert.equal(g.phase,'finished');
    assert.equal(count(events,'end'),1);
    assert.equal(g.score,bail?0:140);
  }
});

test('Vier Figuren, je vier Direktplätze pro Familie, Rotation, WG und persönlicher Spezialtrick',()=>{
  assert.equal(cast.length,4);
  for(const {id:character,special} of cast){
    for(const kind of ['flip','grab','spin'])for(let slot=0;slot<4;slot++){
      const {g}=play({character});
      const order=g.getTrickOrder()[kind];
      g.jump();g.trick(kind,slot);
      assert.equal(g.player.trick.id,order[slot]);
      advance(g,250);
      g.jump();g.trick(kind);
      assert.equal(g.player.trick.id,order[0]);
    }
    const {g,events}=ride([...gold,[1200,'j flip'],[1280,'grab'],[1520,'j special']],1850,{character});
    goals(g,'special');
    for(const id of ['dosenflip','sofakante',special])
      assert.ok(events.some(e=>e.type==='trickComplete'&&e.id===id),id);
  }
});

test('Langer Manual braucht Gegenlenken, kurzer Manual ist kontrollierbar',()=>{
  const opt={mode:'free',spot:'zuerich'};
  const bad=ride([[0,'>'],[100,'l']],450,opt);
  assert.ok(bad.events.some(e=>e.type==='bail'&&e.reason==='balance'));
  const good=ride([[0,'>'],[100,'l'],[210,'<'],[245,'.'],[263,'j']],540,opt);
  assert.equal(good.g.stats.bails,0);
  assert.ok(good.g.score>0);
});

const spots=[
  ['burgerhof',430,[
    [380,[[0,'>']],['letter:T','gap:box-gap']],
    [790,[[0,'>'],[108,'j flip'],[204,'l'],[260,'.'],[360,'l'],[450,'<'],[500,'.']],['chain']],
    [790,[[0,'>'],[108,'j flip'],[204,'l'],[260,'.'],[295,'l'],[360,'l'],[450,'<'],[500,'.']],['hof-stil']]]],
  ['chefetage',1740,[
    [380,[[0,'>']],['letter:E','gap:funbox-gap']],
    [810,[[0,'>'],[115,'j'],[130,'grab'],[180,'.'],[322,'j flip'],[400,'l']],['dach','deck']],
    [850,[[0,'>'],[115,'j'],[130,'grab'],[180,'.'],[358,'j flip'],[405,'l']],['dach-rail']]]],
  ['ted-airlines',3260,[
    [750,[[0,'>']],['letter:D','gap:airlines-gap']],
    [750,[[0,'>'],[248,'flip'],[295,'grab']],['startbahn']],
    [405,[[0,'> h'],[44,'. r grab']],['deck']]]],
  ['zuerich',5090,[
    [350,[[0,'>'],[40,'j'],[60,'.']],['bank']],
    [1060,[[0,'>'],[210,'j'],[225,'dosenflip'],[300,'l'],[380,'.'],[540,'l'],[572,'pfotenwechsel'],[661,'<'],[737,'.']],['gleiswechsel','lange-rail','chain']],
    [350,[[0,'>'],[79,'j'],[130,'.']],['gleis-zwei']]]],
  ['bern',8090,[
    [750,[[0,'>']],['becken']],
    [825,[[0,'>'],[80,'j'],[95,'sofakante'],[260,'j'],[273,'dosenflip'],[350,'.']],['brett','becken','badetag']],
    [800,[[0,'>'],[80,'j'],[95,'sofakante'],[260,'j'],[273,'dosenflip'],[350,'.'],[410,'l']],['rand-rail']]]]
];
for(const [spot,x,routes] of spots)test(spot+' – Einstieg, Kombo und Geheimroute',()=>{
  const opts={mode:'free',spot};
  assert.equal(play(opts).g.player.x,x);
  for(const [ticks,inputs,targets] of routes){
    const {g,events}=ride(inputs,ticks,opts);
    assert.equal(g.stats.bails,0);
    for(const target of targets){
      const [type,id]=target.split(':');
      if(id)assert.ok(events.some(e=>e.type===type&&e.id===id),target);
      else goals(g,target);
    }
  }
});

test('HB-Rail über die ganze Länge braucht Korrektur, nach dem Sturz zählt die Rail nicht',()=>{
  const opt={mode:'free',spot:'zuerich'};
  const rail=[[0,'>'],[140,'j'],[190,'l'],[235,'<'],[295,'>']];
  const bad=ride(rail,750,opt);
  assert.ok(bad.events.some(e=>e.type==='bail'&&e.reason==='rail-slip'));
  assert.equal(bad.g.score,0);
  assert.equal(bad.g.goals.find(g=>g.id==='lange-rail').done,false);
  const good=ride([...rail,[420,'<'],[462,'.']],750,opt);
  assert.equal(good.g.stats.bails,0);
  assert.ok(good.g.stats.grindDistance>870);
  goals(good.g,'lange-rail');
});

test('Übungspunkt reproduziert die lokale Wertung samt Trickfolge und Wiederholungsabzug',()=>{
  const {g}=play({mode:'free'});
  const flip=()=>{g.jump();g.trick('flip');advance(g,280);return g.score;};
  assert.equal(flip(),140);
  assert.ok(g.saveCheckpoint());
  const second=flip();
  assert.ok(second>140&&second<280);
  assert.ok(g.restoreCheckpoint());
  assert.equal(g.score,140);
  assert.equal(flip(),second);
});

const retour=[[0,'>'],[80,'<'],[175,'j dosenflip'],[300,'l'],[360,'.'],[405,'pfotenwechsel'],[514,'j sofakante']];
test('Bern → Zürich · durchgehender Manual mit vollendetem Pfotenwechsel',()=>{
  const opts={mode:'free',spot:'bern'};
  for(const character of cast){
    const {g,events}=ride(retour,1050,{...opts,character:character.id});
    assert.equal(g.stats.bernRetour,1);
    assert.equal(g.goals.filter(goal=>!goal.optional).length,18);
    assert.equal(g.stats.bails,0);
    assert.equal(count(events,'retour'),1);
    assert.ok(events.find(e=>e.type==='retour').practice);
    assert.ok(events.find(e=>e.type==='bank').names.includes('Bern → Zürich'));
    g.start({mode:'session',character:character.id});
    assert.equal(g.stats.bernRetour,0);
    assert.ok(g.goals.every(goal=>!goal.done&&!goal.progress));
    assert.equal(g.score,0);
  }
});
test('Bern → Zürich · Wechsel durch Absprung unterbrochen oder Manual ausgelassen',()=>{
  for(const route of [[...retour.slice(0,-1),[451,'j sofakante']],retour.filter(a=>a[1]!=='l')]){
    const {g,events}=ride(route,1050,{mode:'free',spot:'bern'});
    assert.equal(count(events,'retour'),0);
    assert.equal(g.stats.bernRetour,0);
    assert.ok(g.score>0);
    assert.ok(events.some(e=>e.id==='sofakante'&&e.type==='trickComplete'));
  }
});

const letzterZug=[...anfahrt,[490,'j grab']];
const trockeneFuesse=[[0,'>'],[80,'j'],[95,'sofakante'],[260,'j'],[273,'dosenflip'],[350,'.'],[410,'l'],[500,'l']];
const freibad={mode:'free',spot:'bern'};

for(const [optionen,folge,id,punkte,ids] of [
  [ort,letzterZug,'letzter-zug',2843,['dosenflip','50-50','melon']],
  [freibad,trockeneFuesse,'trockene-fuesse',6785,['sofakante','dosenflip','gap:becken-gap','50-50','manual']]
])test(id+' · freiwillige Aufgabe erst beim Sichern, Punkte wie vor dem Ausbau',()=>{
  const {g,events}=ride(folge,700,optionen);
  assert.equal(g.goals.filter(goal=>goal.optional).length,2);
  assert.equal(g.goals.find(goal=>goal.id===id).done,false);
  assert.equal(g.spotTask.id,id);
  assert.match(g.spotTask.hint,/ausrollen/i);
  assert.equal(g.score,0);
  advance(g,260);
  goals(g,id);
  assert.equal(g.spotTask,null);
  assert.equal(events.filter(e=>e.type==='goal'&&e.id===id).length,1);
  assert.equal(count(events,'bank'),1);
  assert.deepEqual([...events.find(e=>e.type==='bank').ids],ids);
  assert.equal(g.stats.bails,0);
  assert.equal(g.score,punkte);
});

test('Letzter Zug · jeder vollständig gefangene Grab zählt, 300 cm am Stück sind nötig',()=>{
  for(const grab of ['melon','indy','nosegrab','tailgrab','sofakante']){
    const {g,events}=ride([...anfahrt,[438,'j '+grab]],960,ort);
    assert.ok(events.find(e=>e.type==='grindEnd').distance>=300);
    assert.ok(events.some(e=>e.type==='deckCatch'&&e.id===grab));
    goals(g,'letzter-zug');
  }
});

function verfehlteLinie(optionen,id,folge,stuerze=0,sicherungen=1){
  const {g,events}=ride(folge,1200,optionen);
  assert.equal(g.stats.bails,stuerze);
  assert.equal(count(events,'bank'),sicherungen);
  assert.equal(g.goals.find(goal=>goal.id===id).done,false);
  assert.ok(!events.some(e=>e.type==='goal'&&e.id===id));
  assert.equal(g.spotTask,null);
  return events;
}
test('Letzter Zug · falsche Reihenfolge, zu kurze Rail, später Ollie und knappe Landung',()=>{
  const miss=folge=>verfehlteLinie(ort,'letzter-zug',folge);
  const swapped=miss([[0,'>'],[210,'j'],[225,'grab'],[300,'l'],[380,'.'],[490,'j dosenflip']]);
  assert.deepEqual([...swapped.find(e=>e.type==='bank').ids],['melon','50-50','dosenflip']);
  assert.ok(miss([...anfahrt,[437,'j grab']]).find(e=>e.type==='grindEnd').distance<300);
  assert.ok(miss([...anfahrt,[492,'j grab']]).some(e=>e.type==='jump'&&e.coyote));
  assert.ok(miss([...anfahrt,[490,'j'],[617,'grab']]).some(e=>e.type==='land'&&e.quality==='close'));
  miss([...letzterZug,[680,'l']]); // Manual statt Ausrollen
});
test('Trockene Füsse · vertauschte Tricks, kurze Rand-Rail, zu kurzer oder abgebrochener Manual',()=>{
  const miss=folge=>verfehlteLinie(freibad,'trockene-fuesse',folge);
  const swapped=miss(trockeneFuesse.map(([t,a])=>[t,a==='sofakante'?'dosenflip':a==='dosenflip'?'sofakante':a]));
  assert.deepEqual([...swapped.find(e=>e.type==='bank').ids],['dosenflip','sofakante','gap:becken-gap','50-50','manual']);
  const short=miss([...trockeneFuesse.slice(0,-1),[452,'j'],[575,'l']]);
  assert.ok(short.find(e=>e.type==='grindEnd').distance<80);
  assert.ok(short.find(e=>e.type==='bank').ids.includes('manual'));
  assert.ok(miss([...trockeneFuesse,[538,'j']]).find(e=>e.type==='manualEnd').distance<24);
  assert.ok(miss([...trockeneFuesse,[570,'j']]).find(e=>e.type==='manualEnd').distance>=24);
});
test('Beide Spot-Linien · dieselben Tricks auf einer anderen Rail erfüllen keine Ortsaufgabe',()=>{
  for(const [optionen,folge,railId,goalId,tick,score] of [
    [ort,letzterZug,'hb-rail','letzter-zug',360,2843],
    [freibad,trockeneFuesse,'badi-rail','trockene-fuesse',410,6785]
  ]){
    const {g,events}=ride(folge,tick,optionen);
    // Same segment and input timing, only the identity of the required rail differs.
    assert.equal(count(events,'grindStart'),0);
    g.world.rails.find(r=>r.id===railId).id='ersatz';
    if(railId==='hb-rail'){
      advance(g,20,1);advance(g,110);
      g.jump();g.trick('grab');advance(g,470);
    }else{
      g.line();advance(g,90);g.line();advance(g,460);
    }
    assert.equal(events.find(e=>e.type==='grindStart').railId,'ersatz');
    assert.equal(g.score,score);
    assert.equal(g.goals.find(goal=>goal.id===goalId).done,false);
  }
});
test('Beide Spot-Linien · vorzeitiges Sichern trennt die Folge, Sturz löscht den offenen Versuch',()=>{
  verfehlteLinie(ort,'letzter-zug',[...anfahrt,[490,'j'],[730,'j grab']],0,2);
  verfehlteLinie(freibad,'trockene-fuesse',[...trockeneFuesse.slice(0,-1),[610,'l']],0,2);
  verfehlteLinie(ort,'letzter-zug',[...letzterZug,[620,'sofakante']],1,0);
  verfehlteLinie(freibad,'trockene-fuesse',[...trockeneFuesse,[570,'j'],[590,'sofakante']],1,0);
});

// Exercise the shipped pose solver without loading images or a browser.
const rigScript=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(s=>s[1].includes('class SkaterRenderer'));
context.Path2D=class{moveTo(){} lineTo(){} closePath(){}};
runInNewContext(rigScript[1],context);
function skateRig(){
  return new context.SkaterRenderer({getContext:()=>({}),getBoundingClientRect:()=>({width:1366,height:768})});
}

test('Rig · nur ein erreichbarer Railfang löst den Anflug aus, die Härte bestimmt das Abfedern',()=>{
  const {g}=ride(anfahrt,365,ort),p=g.player,r=skateRig(),entry=g.railApproach();
  assert.equal(entry.rail.id,'hb-rail');
  const before=r._pose(p,g),ttl=p.catchTimer;
  p.catchTimer=rules.fixedStep;
  assert.equal(g.railApproach(),null);
  assert.ok(r._pose(p,g).crouch<before.crouch);
  p.catchTimer=ttl;
  g.world.platforms.push({x1:p.x,x2:p.x+80,y1:p.y-1,y2:p.y-1});
  assert.equal(g.railApproach(),null);
  g.world.platforms.pop();
  p.trick={elapsed:0,duration:.6};
  assert.equal(g.railApproach(),null);
  p.trick=null;
  g.onEvent=e=>r.event(e);
  advance(g,Math.ceil(entry.time*rate),1);
  assert.equal(p.state,'grind');
  const caught=r._pose(p,g);
  assert.equal(caught.railContacts.length,2);
  assert.ok(Math.abs(r.railImpact-entry.impact/460)<1e-8);
  r.event({type:'grindStart',impact:400});
  assert.ok(r._pose(p,g).crouch>caught.crouch);
});

test('Rig · Kontaktpunkte und Füsse bleiben bei allen Stilen in beiden Richtungen und Ständen verankert',()=>{
  const r=skateRig(),c=new Proxy({},{get:()=>()=>{}});
  for(const dir of [-1,1]){
    const {g}=atRailEnd('stairrail',145,dir*400),p=g.player;
    for(const {id} of cast)for(const stance of [-1,1])for(const deckParity of [0,1])
      for(const grindStyle of ['50-50','boardslide','nosegrind']){
        Object.assign(p,{id,stance,deckParity,grindStyle,railLean:.55});
        r.camera.zoom=dir>0?.5:1.4;
        const s=r._pose(p,g),points=s.railContacts;
        assert.equal(points.length,grindStyle==='50-50'?2:1);
        for(const q of points)assert.ok(Math.abs(q.y+q.x*Math.tan(p.angle))<1e-7);
        if(grindStyle==='boardslide')assert.ok(Math.abs(points[0].x)<1e-7);
        if(grindStyle==='nosegrind')assert.ok(points[0].x*dir>16);
        if(grindStyle==='50-50')assert.ok(points[0].x*points[1].x<0);
        assert.ok(s.shoulder.x<s.hip.x);
        r._skater(c,p,g);
        assert.equal(r.metrics.footContacts.length,id==='ted'?4:2);
        for(const a of r.metrics.footContacts){
          assert.ok(a.attached);
          assert.equal(a.x,a.target.x);assert.equal(a.y,a.target.y);
        }
      }
  }
});

test('Rig · Vorderachse, letzte Stütze, Manual beim Aufsetzen und unterbrechbarer Ollie',()=>{
  for(const dir of [-1,1]){
    const {g}=atRailEnd('flatbar',9,dir*400),p=g.player,r=skateRig();
    g.onEvent=e=>r.event(e);
    p.stance=-1;
    const last=r._pose(p,g);
    assert.ok(last.railContacts.length===1&&last.railContacts[0].x*dir<0);
    g.jump();advance(g,6);
    const pop=r._pose(p,g);
    assert.equal(pop.railContacts.length,0);
    assert.ok(pop.pop>.9&&pop.model.pitch*dir>0);
    assert.ok(pop.feet[1].x*dir<pop.feet[0].x*dir);
    g.trick('grab');
    assert.equal(r._pose(p,g).pop,0);
  }
  const {g}=ride(anfahrt,491,ort),p=g.player,r=skateRig();
  g.onEvent=e=>r.event(e);
  g.line();advance(g,1);
  assert.equal(r._pose(p,g).railContacts.length,1);
  advance(g,5);
  assert.equal(r._pose(p,g).railContacts.length,0);
  advance(g,44);
  const air=r._pose(p,g);
  assert.ok(air.air);
  advance(g,1);
  const manual=r._pose(p,g);
  assert.ok(manual.manual&&manual.lineControls.supportX<0);
  assert.ok(manual.catCenter.x<air.catCenter.x-5);
});

test('Klang · ein Railkontakt, leiserer Boardslide und gedämpfter Manual erst bei der Landung',()=>{
  const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(s=>s[1].includes('class SkaterAudio'));
  runInNewContext(script[1],context);
  const audio=new context.SkaterAudio(),tones=[],noise=[],loops={};
  // Observe the actual event mixer just before Web Audio synthesis.
  Object.assign(audio,{context:{currentTime:1,state:'running'},unlocked:true,playing:true,musicEnabled:false,
    _parkAt:Infinity,_tone:o=>tones.push(o),_noise:o=>noise.push(o),
    _setLoop:(id,gain,cutoff,rate)=>{loops[id]={gain,cutoff,rate};}});
  const {g,events}=ride(anfahrt,440,ort);
  const land=events.find(e=>e.surface==='rail'&&e.type==='land');
  audio.event(land);
  assert.equal(tones.length+noise.length,0);
  audio.event(events.find(e=>e.type==='grindStart'));
  assert.ok(tones.length&&noise.length);
  audio.update(1/rate,g);
  assert.equal(audio._speed,Math.abs(g.player.railSpeed));
  const metal=loops.rail;
  assert.ok(metal.gain>0&&loops.roll.gain===0);
  audio.context.currentTime+=.3;
  g.line();audio.event(events.find(e=>e.type==='grindChange'));audio.update(1/rate,g);
  assert.ok(loops.rail.gain<metal.gain&&loops.rail.cutoff<metal.cutoff);
  const exit=ride(anfahrt,491,ort);
  exit.g.onEvent=e=>audio.event(e);
  tones.length=noise.length=0;
  exit.g.line();
  assert.equal(tones.length+noise.length,0);
  advance(exit.g,1);
  assert.ok(tones.length>0);
  audio.update(1/rate,exit.g);
  assert.equal(loops.roll.gain+loops.rail.gain,0);
  audio.context.currentTime+=.4;
  audio.event({type:'deckCatch',id:'melon'});
  const catchCount=tones.length;
  advance(exit.g,50);
  assert.equal(exit.g.player.state,'manual');
  assert.ok(tones.length>catchCount);
  const together=tones.at(-1).volume;
  audio.update(1/rate,exit.g);
  assert.ok(loops.roll.gain>0&&loops.rail.gain===0);
  audio.context.currentTime+=.5;
  audio.event({type:'manualStart',style:'manual'});
  assert.ok(tones.at(-1).volume>together);
  const outputs=tones.length+noise.length;
  audio.setEnabled(false);
  audio.event(land);audio.event({type:'grindStart',style:'nosegrind'});audio.event({type:'deckCatch',id:'melon'});
  assert.equal(tones.length+noise.length,outputs);
});
