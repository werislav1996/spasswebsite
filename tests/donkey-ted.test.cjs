// node --test tests/donkey-ted.test.cjs
const {test}=require("node:test"),assert=require("node:assert/strict");
const {DT,replay,plans,delays,play}=require("./donkey-ted-routes.cjs");
const {tick,create,levels,step,height}=DT;

// Generous walking graph. Give the player every switch, bridge and intact
// fragile panel, but no jumps, hanging grips or moving platforms.
function walkOnly(g){
  const floors=g.floors.filter(f=>!f.range);
  const seen=new Set([g.p.floor]),end=f=>f.end??f.b;
  const at=(f,x)=>x>=f.a-4&&x<=end(f)+4;
  for(const f of seen)for(const next of floors){
    if(seen.has(next))continue;
    if(f.row===next.row&&f.a<=end(next)+8&&next.a<=end(f)+8)seen.add(next);
    for(const l of g.ladders)if(!l.carrier&&!l.short&&!l.skip&&at(f,l.x)&&at(next,l.x)&&
        Math.min(f.row,next.row)===l.row-1&&Math.max(f.row,next.row)===l.row)seen.add(next);
  }
  return [...seen].some(f=>f.row===g.L.rows.length-1&&at(f,g.goal.x));
}

// Overestimate flight with full-speed takeoff, 95 ms of coyote time, maximum
// tailwind for the entire flight and a 27 px ledge catch. Ignore drag and
// the height already lost during coyote time. No power-ups stack in a level.
function reach(rise,wind,boots,speed,carry=0,launch=0){
  const vy=launch||(boots?DT.bootSpeed:DT.jumpSpeed);
  const disc=vy*vy-2*DT.gravity*(rise-27);
  if(disc<0)return 0;
  return 18+(DT.runSpeed*(speed?1.4:1)+wind+carry)*(.095+step+(vy+Math.sqrt(disc))/DT.gravity);
}
// Maximum of an interval: bound height and sine at its upper end, energy
// remaining for tangential speed at its lower end. Covers both directions.
function ropeCeiling(d){
  let max=0;
  for(let i=0;i<1120;i++){
    const lo=i/1000,hi=(i+1)/1000;
    const v=Math.sqrt(2160*d.length*(DT.maxSwingEnergy-1+Math.cos(lo)));
    max=Math.max(max,d.y-DT.hand-d.length*Math.cos(hi)+(385+v*Math.sin(hi))**2/(2*DT.gravity)+27);
  }
  return max;
}
function checkCuts(g){
  const {L,floors,devices}=g;
  const ropes=devices.filter(d=>d.pendulum);
  const springs=devices.filter(d=>d.kind==="spring");
  const lifts=floors.filter(f=>f.kind==="lift"||f.kind==="counter");
  const modes=[[false,false],[true,false],[false,true]];
  if(ropes.length){
    const row=ropes[0].row;
    const sources=floors.filter(f=>f.row<=row);
    const targets=floors.filter(f=>f.row>row);
    for(const f of sources)for(const t of targets){
      const swing=f.kind==="gondola",moving=t.kind==="gondola";
      const rise=t.base-f.base-(swing?f.range**2/300:0)-(f.kind==="tilt"?20:0)-Math.abs(t.rise)/2;
      const gap=Math.max(f.a-t.b,t.a-f.b)-(swing?f.range:0)-(moving?t.range:0);
      for(const [boots,speed] of modes){
        const drift=swing?Math.asin(f.range/174)*174*2*Math.PI/f.period:0;
        const jump=reach(rise,L.wind,boots,speed,drift,springs[0]?.force);
        assert.ok(jump===0||jump<gap,"Seillücke "+gap+" / Reichweite "+jump);
      }
    }
    if(ropes.length>1){
      assert.ok(ropeCeiling(ropes[0])<L.rows[1].y,"Erstes Seil reicht bis zum Ausstieg");
      assert.ok(ropes[1].y-ropes[1].length-DT.hand-28>DT.bootSpeed**2/(2*DT.gravity));
    }
  }
  for(const lift of lifts){
    const above=L.rows[lift.row+1].y;
    assert.ok(above-lift.base>DT.bootSpeed**2/(2*DT.gravity)+27);
    for(const d of ropes)assert.ok(ropeCeiling(d)<above,"Seilschwung könnte den Lift umgehen");
  }
  // The other first crossings use roofs, double gondolas, springs or belts.
  const car=floors.find(f=>f.kind==="car");
  if(car||L.id===16){
    const end=floors.find(f=>f.row>0&&!f.range);
    const gap=Math.max(end.a-g.p.floor.b,g.p.floor.a-end.b);
    for(const [boots,speed] of modes)assert.ok(gap>reach(end.y,L.wind,boots,speed));
  }
  if(springs.length&&!ropes.length){
    const row=springs[0].row;
    assert.ok(L.rows[row+1].y-L.rows[row].y>DT.bootSpeed**2/(2*DT.gravity)+27);
  }
  if([5,23].includes(L.id)){
    const band=floors.find(f=>f.speed),other=floors.find(f=>f.row===0&&
      (band.speed<0?f.a>band.b:f.b<band.a));
    const gap=Math.max(other.a-band.b,band.a-other.b);
    assert.ok(gap>reach(0,0,false,false));
    assert.ok(!["speed","boots"].includes(L.power[0]));
  }
}

for(const L of levels){
  const label=(L.id+1)+" · "+L.name;
  test("Kampagne, drei Dosen und Geräte · "+label,()=>{
    const stream=[],supports=new Set(),rings=new Set(),ladders=new Set();
    const g=replay(L.id,"campaign",({p},k)=>{
      stream.push(k);
      if(p.floor)supports.add(p.floor);
      if(p.rope)rings.add(p.rope);
      if(p.ladder)ladders.add(p.ladder);
    });
    assert.equal(g.state,"won",JSON.stringify([g.time,g.p.x,g.p.y,g.hits]));
    assert.equal(g.gold,3);assert.equal(g.rating,3);
    assert.ok(g.unlocked&&g.devices.filter(d=>DT.switches.includes(d.kind)).every(d=>d.on));
    assert.equal(plans[L.id].length,delays[L.id].length);
    for(const d of g.devices.filter(d=>d.pendulum))assert.ok(rings.has(d));
    for(const f of g.floors.filter(f=>f.range))assert.ok(supports.has(f));
    if(L.id===11)assert.ok([...ladders].some(l=>l.carrier));
    if(L.id===24)assert.equal(g.caught,2);
    // The exact same input stream with one missing interaction at a time.
    // This is regression evidence, not the geometric argument above.
    const off=[];
    if(rings.size)off.push({all:true});
    if(rings.size>1)for(const d of rings)off.push({ring:d.origin});
    for(const f of supports)if(f.range)off.push({floor:f.origin});
    for(const disabled of off){
      const b=create(L.id);
      if(disabled.floor){
        b.floors=b.floors.filter(f=>f.origin!==disabled.floor);
        b.ladders=b.ladders.filter(l=>l.carrier?.origin!==disabled.floor);
      }else b.devices=b.devices.filter(d=>!d.pendulum||(!disabled.all&&d.origin!==disabled.ring));
      for(const k of stream)tick(b,k);
      assert.notEqual(b.state,"won",JSON.stringify(disabled));
    }
    // Isolated fall after the actual route has passed all flags.
    const run=create(L.id);
    for(const k of stream.slice(0,-1))tick(run,k);
    assert.equal(run.state,"play");
    if(run.devices.some(d=>d.kind==="flag"))assert.ok(run.checkpoint.x!==L.start);
    const gold=run.gold,used=run.used;
    Object.assign(run.p,{floor:null,edge:null,rope:null,ladder:null,y:-70,vy:-100});
    tick(run);
    assert.equal(run.lives,2);assert.equal(run.p.floor,run.checkpoint.floor);
    assert.equal(run.p.x,run.checkpoint.x);assert.equal(run.gold,gold);assert.equal(run.used,used);
    assert.ok(run.p.immune>0);
  });
  test("Zeitrennen ohne Treffer · "+label,()=>{
    const g=replay(L.id,"time");
    assert.equal(g.state,"won");assert.equal(g.lives,1);assert.equal(g.hits,0);
    assert.ok(g.time<=L.par&&L.par<L.limit);assert.equal(g.gold,3);
  });
  test("Leitergraph und Reichweite · "+label,()=>{
    const g=create(L.id);assert.equal(walkOnly(g),L.id===0);checkCuts(g);
    for(const l of g.ladders)assert.ok(l.hi>(l.bottom??l.lo));
  });
}
function advance(g,n,input={}){
  for(let i=0;i<n;i++)tick(g,input);
}
test("Sprunghöhe, Coyote Time, Sprungpuffer",()=>{
  const short=create(0),long=create(0);
  for(const g of [short,long])tick(g,{jumpPress:true,jump:true});
  advance(short,42);advance(long,42,{jump:true});
  assert.ok(long.p.y>80 && short.p.y<19);
  advance(long,42,{jump:true});
  tick(long,{jumpPress:true,jump:true});advance(long,9,{jump:true});
  assert.ok(long.p.vy>300);
  const g=create(0),p=g.p;
  p.x=712;p.floor=g.floors.find(f=>f.row===1);p.y=height(p.floor,p.x);
  advance(g,16,{right:true});assert.equal(p.floor,null);
  tick(g,{jumpPress:true,jump:true});assert.ok(p.vy>400);
});
test("Leiter in beide Richtungen und Absprung",()=>{
  const g=create(0),p=g.p;p.x=224;
  advance(g,95,{up:true});assert.equal(p.floor?.row,1);
  advance(g,110,{down:true});assert.equal(p.floor?.row,0);
  advance(g,45,{up:true});assert.ok(p.ladder);
  tick(g,{jump:true,jumpPress:true});assert.ok(!p.ladder&&p.vy>400);
});
test("Fahrzeuge, Lift, Gondel und Stahlträger nehmen Martin mit",()=>{
  for(const id of [1,4,11,16,27]){
    const g=create(id),p=g.p,f=g.floors.find(f=>f.range);
    advance(g,1);p.x=f.a+f.half;p.y=f.y;p.floor=f;
    const {x,y}=p;
    advance(g,90);
    assert.equal(p.floor,f);
    assert.ok(Math.abs(p.x-f.a-f.half)<1e-5 && Math.abs(p.y-f.y)<1e-5);
    assert.ok(Math.hypot(x-p.x,y-p.y)>4);
  }
});
test("E am Seil, Pendelbewegung und Loslassen",()=>{
  const g=create(3),p=g.p;tick(g);
  const d=g.devices.find(d=>d.kind==="rope");p.floor=null;p.x=d.bx;p.y=d.by-DT.hand;
  tick(g,{use:true,usePress:true});assert.equal(p.rope,d);
  advance(g,20);assert.equal(p.x,d.bx);
  tick(g,{jump:true,jumpPress:true,left:true});assert.ok(!p.rope && p.vx<0);assert.ok(Math.abs(p.vy-(d.vy+385-DT.gravity*step))<1e-6);
});
test("Plattform bricht und kommt zurück",()=>{
  const g=create(2),f=g.floors.find(f=>f.kind==="fragile");
  Object.assign(g.p,{x:220,y:f.y,floor:f});
  advance(g,132);assert.ok(f.gone>0 && g.p.y<f.y);
  advance(g,365);assert.equal(f.gone,0);
});
test("Alle Geschosse bleiben endlich und folgen der Schräge",()=>{
  for(const type of Object.keys(DT.ammo)){
    const g=create(0);g.ted.ammo=type;g.ted.next=.1;g.ted.dir=1;
    advance(g,15);
    const b=g.shots[0];assert.equal(b.type,type);
    for(let n=0;n<370;n++){
      tick(g);assert.ok(Number.isFinite(b.x+b.y+b.vx+b.vy));
      if(b.floor && !b.burst)assert.ok(Math.abs(b.y-b.r-height(b.floor,b.x))<1e-6);
    }
  }
});
test("Aktive Boss-Sperren, zunehmendes Tempo und Texte",()=>{
  for(const l of levels.filter(l=>l.boss)){
    const g=create(l.id);Object.assign(g.p,g.goal,{floor:g.floors.find(f=>f.row===l.rows.length-1)});
    tick(g);assert.equal(g.state,"play");assert.ok(!g.unlocked);
  }
  assert.ok(create(0,"endless",30).speed>create(29,"endless",29).speed);
  assert.ok(new Set(Object.values(DT.lines).flatMap(v=>v.slice(1))).size>=40);
});

test("Festhalten und Hochziehen an der Kante",()=>{
  const g=create(0),p=g.p,f=g.floors[1];
  Object.assign(p,{x:f.a-10,y:height(f,f.a)-20,floor:null,vy:-66});
  tick(g,{right:true});assert.equal(p.edge?.f,f);
  tick(g,{up:true});assert.equal(p.floor,f);
  assert.equal(p.y,height(f,p.x));
});
test("Rückweg über die Naht vom Band auf den schrägen Träger",()=>{
  const g=create(5),f=g.floors.find(s=>s.row===2&&s.kind==="left");
  Object.assign(g.p,{floor:f,x:328,y:f.y});
  advance(g,29,{left:true});
  assert.equal(g.p.floor?.row,2);assert.equal(g.p.floor.kind,"steel");
});
test("Burger, Helm, Hammer, Energydrink und Federstiefel",()=>{
  function pickup(id){
    const g=create(id),i=g.items[3],f=g.floors.find(f=>f.row===g.L.power[1]&&i.x>=f.a&&i.x<=f.b);
    Object.assign(g.p,{x:i.x,y:height(f,i.x),floor:f,immune:0});
    tick(g);assert.ok(g.p.powers[i.kind]);assert.ok(g.events.includes(i.kind));
    return g;
  }
  for(const id of [0,2,4]){
    const g=pickup(id),p=g.p;
    g.shots.push({type:"can",x:p.x,y:p.y+33,r:15,age:0,mass:1,vx:0,vy:-120,spin:0,turn:0});
    tick(g);assert.equal(g.lives,3);assert.equal(g.shots.length,0);
    if(id===0)assert.equal(p.powers.shield,0);
    if(id===2)assert.ok(g.score>=200);
  }
  const drink=pickup(1);advance(drink,20,{right:true});assert.ok(drink.p.vx>225);
  const boots=pickup(3);tick(boots,{jump:true,jumpPress:true});assert.ok(boots.p.vy>600);
});
test("Ziel erst auf der Plattform und Niederlage nach Ablauf der Zeit",()=>{
  const g=create(0);
  Object.assign(g.p,{floor:null,x:g.goal.x,y:g.goal.y-12,vy:60});
  tick(g,{jump:true});assert.equal(g.state,"play");
  g.left=step/2;tick(g);assert.equal(g.state,"lost");
});
test("Warnung und Abklingzeit vor dem nächsten Treffer",()=>{
  const g=create(6),d=g.devices.find(d=>d.kind==="press");
  const f=g.floors.find(f=>f.row===d.row);Object.assign(g.p,{x:d.x,y:d.y,floor:f,immune:6});
  let warned=false;
  for(let i=0;i<520;i++){tick(g);if(d.warn)warned=true;if(d.active&&warned)break}
  assert.ok(warned&&d.active);
  Object.assign(g.p,{x:d.x,y:d.y,floor:f,immune:0});
  const lives=g.lives;tick(g);assert.equal(g.lives,lives-1);
  advance(g,40);assert.equal(g.lives,lives-1);assert.ok(g.p.immune>0);
});

// Compare actual launches, including the maximum late jump after leaving an edge.
test("Direkte Sprünge ohne Ring mit Drink und Stiefeln",()=>{
  for(const L of levels){
    const g=create(L.id),rope=g.devices.find(d=>d.pendulum);
    if(!rope)continue;
    const dir=L.start<380?1:-1;
    const source=g.floors.filter(f=>f.row===rope.row).at(dir>0?-1:0);
    for(const powers of [{},{speed:12},{boots:12}])for(const late of [0,10]){
      const b=create(L.id,"time"),p=b.p;
      b.devices=b.devices.filter(d=>!d.pendulum);
      const f=b.floors[g.floors.indexOf(source)],x=dir>0?f.b:f.a;
      Object.assign(p,{x,y:height(f,x),vx:dir*DT.runSpeed*(powers.speed?1.4:1),powers:{...powers},floor:f});
      for(let i=0;i<186&&b.state==="play";i++){
        tick(b,{right:dir>0,left:dir<0,jump:true,jumpPress:i===late,use:true,up:!!p.edge});
        assert.ok(!(p.floor?.row>rope.row||p.edge?.f.row>rope.row||p.ladder?.row>rope.row),L.name);
      }
      assert.notEqual(b.state,"won");
    }
  }
});
test("Schwungphase verändert Reichweite, Ring bleibt am Aufhängepunkt",()=>{
  function release(omega){
    const g=create(3),p=g.p,d=g.devices.find(d=>d.pendulum);
    Object.assign(d,{angle:0,omega});Object.assign(p,{rope:d,floor:null,x:d.x,y:54});
    for(let i=0;i<80;i++){
      tick(g,{left:true,jump:true,jumpPress:i===0});
      assert.ok(Math.abs(Math.hypot(d.bx-d.x,d.by-d.y)-d.length)<1e-6);
    }
    return p.x;
  }
  assert.ok(release(2)-release(-2)>180);
});
test("Kurzer Griffpuffer, kein Fernzug, getrennter Seilwechselton",()=>{
  const g=create(3),p=g.p,d=g.devices.find(d=>d.pendulum);
  Object.assign(p,{x:d.bx-62,y:d.by-DT.hand,floor:null});
  tick(g,{usePress:true});assert.equal(p.rope,null);
  p.x=d.bx-20;tick(g);assert.equal(p.rope,d);assert.ok(g.events.includes("grip"));
  const sounds=[];
  const b=create(27);
  replay(27,"time",(_,k)=>{tick(b,k);sounds.push(...b.events);b.events.length=0});
  assert.ok(sounds.includes("transfer"));
});
test("Kurze Bonusleiter, versetzte Leiter und Schalterfuss",()=>{
  const g=create(0),l=g.ladders.find(l=>l.short);
  Object.assign(g.p,{x:l.x,y:l.lo,floor:g.floors[1]});
  advance(g,50,{up:true});
  assert.ok(g.p.floor.short&&g.p.powers.helmet);
  const b=create(8),hang=b.ladders.find(r=>r.skip);
  Object.assign(b.p,{x:hang.x,y:226,floor:b.floors.find(f=>f.row===1)});
  advance(b,12,{up:true});assert.ok(!b.p.ladder);
  const a=create(7),rail=a.ladders[0];
  assert.equal(rail.lo,rail.hi);
  a.p.x=163;tick(a,{usePress:true});advance(a,80);
  assert.equal(rail.lo,rail.bottom);
});
test("Schranke fällt nach acht Sekunden zu, erneutes Lesen gibt keine Zusatzpunkte",()=>{
  const g=create(14),d=g.devices.find(d=>d.kind==="reader");
  Object.assign(g.p,{floor:g.floors.find(f=>f.row===d.row),x:d.x,y:d.y,immune:12});
  tick(g,{usePress:true});assert.ok(!d.on);
  const ticket=g.devices.find(d=>d.key==="ticket");ticket.on=g.keys.ticket=true;g.used=1;
  tick(g,{usePress:true});assert.ok(g.unlocked);
  advance(g,961);assert.ok(!g.unlocked&&!d.on);
  const score=g.score;tick(g,{usePress:true});assert.equal(g.score,score);assert.ok(g.unlocked);
});
test("Bandimpuls, Bremsweg auf Eis und Last auf der Wippe",()=>{
  const g=create(5),belt=g.floors.find(f=>f.speed);
  Object.assign(g.p,{floor:belt,x:238,y:0,vx:214});g.belt=-1;
  tick(g,{right:true,jumpPress:true,jump:true});
  assert.ok(g.p.vx>300);
  const normal=create(0),ice=create(6);
  for(const b of [normal,ice]){b.p.vx=-214;advance(b,16)}
  assert.equal(normal.p.vx,0);assert.ok(ice.p.vx< -130);
  const tilt=create(28),f=tilt.floors.find(f=>f.kind==="tilt");
  Object.assign(tilt.p,{x:f.a+10,y:f.y,floor:f});advance(tilt,37);
  assert.ok(f.rise>29&&tilt.p.y<0);
});
test("Echte Abstürze, Checkpoint und Neustart",()=>{
  const g=create(3);
  advance(g,185,{left:true});
  assert.equal(g.lives,2);assert.ok(g.p.floor);assert.equal(g.hits,1);
  const b=create(3,"time");advance(b,180,{left:true});assert.equal(b.state,"lost");
  const fresh=create(3);
  assert.equal(fresh.p.x,fresh.L.start);assert.equal(fresh.gold,0);assert.equal(fresh.lives,3);
});

test("Zweiter Dachweg über die linke Sprungleiter",()=>{
  const g=create(25,"time");
  const route=[...plans[25].slice(0,5),"j449,256","u240","x"];
  const waits=[...delays[25].slice(0,5),72,0,0];
  for(const [i,c] of route.entries())assert.ok(play(g,c,waits[i]),c);
  assert.equal(g.state,"won");assert.equal(g.gold,3);assert.equal(g.hits,0);
});
test("Zeitfenster beim Ringgriff und beim Absprung",()=>{
  for(const L of levels){
    if(!L.devices.some(([kind])=>kind==="rope"||kind==="hook"))continue;
    const g=create(L.id,"time");
    for(const [i,cmd] of plans[L.id].entries()){
      const wait=delays[L.id][i];
      if(/^[rat]/.test(cmd)){
        let good=0;
        for(let delta=-12;delta<=12;delta++){
          if(wait+delta>=0&&play(structuredClone(g),cmd,wait+delta))good++;
        }
        assert.ok(good>=6,L.name+" · "+cmd+" · "+good);
      }
      assert.ok(play(g,cmd,wait));
    }
  }
});
test("Die Dose nimmt eine Leiter, Ted kündigt sein festes Wurfziel an",()=>{
  const g=create(0),l=g.ladders[0],f=g.floors.find(f=>f.row===l.row);
  const b={type:"can",x:l.x-1,y:l.hi+15,r:15,floor:f,age:0,mass:1,speed:135,
    slope:570,bounce:.17,vx:135,vy:0,spin:0,turn:0,lands:1};
  g.shots.push(b);tick(g);assert.equal(b.ladder,l);
  advance(g,24);assert.ok(b.y<l.hi&&b.y>l.lo);
  const boss=create(4);boss.ted.turn=1;advance(boss,102);
  assert.ok(boss.ted.drop&&boss.events.includes("boss"));
  const target=boss.ted.targetX;
  advance(boss,40,{right:true});assert.equal(boss.ted.targetX,target);
  advance(boss,110);assert.ok(boss.shots.some(s=>s.dropTo===boss.ted.targetY));
});

test("Schneeballprinzip · vom Eis nach dem Ring wieder zur Leiter",()=>{
  const keys=[],game=create(18);
  const timed=replay(18,"time",(_,k)=>keys.push(k));
  const before=create(18,"time");
  before.devices=before.devices.filter(d=>d.kind!=="flag");
  for(const k of keys)tick(before,k);
  const result=g=>[g.state,g.time,g.left,g.gold,g.score,g.hits,g.lives];
  assert.deepEqual(result(timed),result(before));
  assert.equal(Math.round(timed.time/step),1018);
  let ring=false,gondola=false;
  for(const k of keys){
    tick(game,k);
    ring ||= !!game.p.rope;
    gondola ||= game.p.floor?.kind==="gondola";
    if(game.checkpoint.floor.row===2)break;
  }
  const {p,checkpoint}=game;
  assert.ok(ring&&gondola&&checkpoint.floor.kind==="ice");
  assert.equal(game.gold,2);
  Object.assign(p,{floor:null,y:-70,vy:-100});
  tick(game);
  assert.equal(game.lives,2);
  assert.equal(game.gold,2);
  for(let i=0;i<90;i++)tick(game);
  assert.deepEqual([p.x,p.y,p.vx,p.vy],[checkpoint.x,459,0,0]);
  assert.equal(p.floor,checkpoint.floor);
  for(let i=0;i<180&&p.floor?.row!==3;i++)tick(game,{up:true,right:p.x<50});
  assert.equal(p.floor?.row,3);
  assert.equal(game.hits,1);
});
