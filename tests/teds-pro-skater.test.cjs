// node --test tests/teds-pro-skater.test.cjs
// Replay the inline rules as shipped. All inputs below are public controls.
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
        default:g.trick(a);
      }
    }
    g.update(1/hz,{axis});
  }
  return run;
}
const count=(events,type)=>events.filter(e=>e.type===type).length;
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

test('Gold aus normalen Eingaben bei 30 und 120 Hz, volle Session mit Ausrollen',()=>{
  for(const hz of [30,120]){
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
    assert.equal(g.goals.length,18);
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
