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

// Physikschritte der unveränderten Eingabefolgen vor der Wertungskorrektur.
const routeSteps=[
  898,1257,1030,945,980,929,866,931,845,1164,960,1279,1094,1707,878,
  991,1128,1246,1018,826,923,826,1011,1354,1057,1112,1122,1142,1526,2578
];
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
    assert.equal(Math.round(g.time/step),routeSteps[L.id]);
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
    assert.equal(Math.round(g.time/step),routeSteps[L.id]);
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

// Eine einzelne Dose aus der echten Munition. Ohne Boden fliegt sie frei.
function can(g,x,{floor=g.floors[0],vx=-DT.ammo.can[1],y,vy=0}={}){
  const [r,speed,slope,bounce,,mass]=DT.ammo.can;
  const b={type:"can",x,y:y??height(floor,x)+r,r,speed,slope,bounce,mass,vx,vy,
    floor,age:0,spin:0,lands:0,turn:0};
  g.shots.push(b);
  return b;
}
function leap(g,n=24,keys={}){
  g.p.immune=0;
  tick(g,{...keys,jump:true,jumpPress:true});
  advance(g,n-1,{...keys,jump:true});
  assert.ok(g.p.jumping&&!g.p.floor);
}
function checkNear(g,count,{hits=0,score=count*125}={}){
  assert.equal(g.hits,hits);
  assert.equal(g.score,score);
  assert.equal(g.events.filter(id=>id==="near").length,count);
  assert.equal(g.fx.filter(f=>f.label==="+125").length,count);
  assert.equal(g.near>0,count>0);
}
for(const dir of [1,-1])test("100 knappe Sprünge, genau eine Wertung pro Dose · Richtung "+dir,()=>{
  for(let i=0;i<100;i++){
    const g=create(0),p=g.p,start=p.floor;
    Object.assign(p,{x:380,vx:dir*DT.runSpeed,immune:0,dir});
    const b=can(g,p.x+dir*(90+i/10),{floor:start,vx:-dir*DT.ammo.can[1]});
    let crossings=0;
    for(let n=0;n<100;n++){
      const {x,y}=p,d=(x-b.x)*dir;
      tick(g,{right:dir>0,left:dir<0,jump:true,jumpPress:n===0});
      assert.equal(g.shots.length,1);
      assert.equal(g.shots[0],b);
      assert.equal(b.floor,start);
      assert.equal(b.y,b.r);
      const e=(p.x-b.x)*dir;
      if(d<0&&e>=0){
        crossings++;
        const u=-d/(e-d),feet=y+(p.y-y)*u,h=feet-b.y-b.r;
        assert.ok(h>0&&h<79);
        const label=g.fx.find(f=>f.label==="+125");
        assert.ok(label,"Keine Wertung bei Startabstand "+(90+i/10));
        assert.ok(Math.abs(label.x-(x+(p.x-x)*u))<1e-7);
        assert.ok(Math.abs(label.y-(feet+45))<1e-7);
      }
    }
    assert.equal(crossings,1);
    assert.equal(p.floor,start);
    assert.equal(g.gold,0);assert.equal(g.used,0);
    assert.ok(b.passed);
    checkNear(g,1);
  }
});
test("Leiterpause über der Dose gibt weder Punkte noch Reaktion",()=>{
  const g=create(0),p=g.p,l=g.ladders[0],floor=p.floor;
  p.x=l.x;
  for(let i=0;i<100&&p.y<65;i++)tick(g,{up:true});
  assert.ok(p.y>=65&&p.ladder===l);
  const b=can(g,l.x+.5,{floor,vx:-135});
  tick(g);
  assert.ok(b.x<p.x&&p.ladder===l&&!p.jumping);
  checkNear(g,0);
  assert.notEqual(g.ted.pose,"miss");assert.notEqual(g.speech.who,"Lara");
});
test("Senkrechter Sprung, Annäherung, Gleichstand am Schrittende und Rückweg",()=>{
  const g=create(0),p=g.p;
  leap(g);
  const b=can(g,p.x+2*DT.ammo.can[1]*step);
  tick(g,{jump:true});assert.ok(b.x>p.x);checkNear(g,0);
  tick(g,{jump:true});assert.equal(b.x,p.x);checkNear(g,1);
  assert.equal(g.speech.who,"Lara");assert.ok(DT.lines.near.includes(g.speech.text));
  tick(g,{jump:true});assert.ok(b.x<p.x);
  b.vx=135;advance(g,2,{jump:true});assert.ok(b.x>p.x);
  checkNear(g,1);
});
test("Gleichstand über mehrere Schritte und Entfernen sind kein Seitenwechsel",()=>{
  const g=create(0);leap(g);
  const b=can(g,g.p.x,{vx:0});
  advance(g,8,{jump:true});assert.equal(b.x,g.p.x);
  b.vx=135;tick(g,{jump:true});assert.ok(b.x>g.p.x);
  checkNear(g,0);
});
test("Martin überholt zwei gleichgerichtete Dosen im selben Sprung",()=>{
  const g=create(0),p=g.p;
  p.vx=DT.runSpeed;leap(g,18,{right:true});
  const a=can(g,p.x+.5,{vx:135}),b=can(g,p.x+33,{vx:135});
  advance(g,52,{jump:true,right:true});
  assert.ok(p.x>b.x&&b.x>a.x&&a.passed&&b.passed);
  checkNear(g,2);
});
test("Offenes Höhenfenster am Kreuzungszeitpunkt für Fuss und fliegende Dose",()=>{
  for(const [gap,count] of [[-4,0],[-3.99,1],[78.99,1],[79,0]]){
    const g=create(0),p=g.p;
    leap(g);
    // Beide legen vertikal je zwei Pixel zurück, die Kreuzung liegt genau in der Mitte.
    p.y=160;p.vy=240+DT.gravity*step;
    const [r,speed,,,,mass]=DT.ammo.can;
    const b=can(g,p.x+speed*step/2,{floor:null,y:p.y+2-gap-r,vy:-240+(735+mass*120)*step});
    tick(g,{jump:true});
    assert.equal(p.y,162);assert.ok(Math.abs(b.y-(160-gap-r))<1e-7);
    checkNear(g,count);
  }
});
test("Auf dem letzten Teilflug zählt nur die Kreuzung vor dem Aufsetzen",()=>{
  for(const before of [true,false]){
    const g=create(0),p=g.p,deck=g.floors[1];
    p.x=150;p.powers.boots=10;leap(g);
    const y=height(deck,p.x);
    for(let i=0;i<120&&(p.vy>0||p.y+(p.vy-DT.gravity*step)*step>y);i++)tick(g,{jump:true});
    const contact=(p.y-y)/((DT.gravity*step-p.vy)*step);
    assert.ok(contact>0&&contact<1);
    const u=before?contact/2:(1+contact)/2;
    can(g,p.x+DT.ammo.can[1]*step*u);
    tick(g,{jump:true});assert.equal(p.floor,deck);
    can(g,p.x+.25);tick(g);
    checkNear(g,Number(before));
  }
});
test("Fahrendes Autodach und Förderband verschieben die Dose im Weltkoordinatensystem",()=>{
  for(const id of [10,5]){
    const g=create(id),p=g.p,f=g.floors.find(f=>f.kind==="car"||f.speed);
    advance(g,100);
    Object.assign(p,{x:id===10?f.a+f.half:305,y:f.y,floor:f});
    leap(g,27);assert.equal(p.vx,0);
    const dir=id===10?1:-1,b=can(g,p.x-dir*.5,{floor:f,vx:0});
    tick(g,{jump:true});
    assert.ok((b.x-p.x)*dir>0&&b.floor===f);
    checkNear(g,1);
  }
});
test("Leitergriff überspringt keine Dose, echter Leitersprung schon",()=>{
  const g=create(0),p=g.p,l=g.ladders[0];
  p.x=l.x+12;leap(g);
  const b=can(g,l.x+6);
  tick(g,{up:true});assert.equal(p.ladder,l);assert.ok(p.x<b.x);
  checkNear(g,0);
  b.x=p.x+.5;
  tick(g,{jumpPress:true,jump:true});
  assert.ok(!p.ladder&&p.vy>0&&b.x<p.x);checkNear(g,1);
});
test("Beim sofortigen Leitersprung beginnt der Weg erst am Griff",()=>{
  const g=create(0),p=g.p,l=g.ladders[0];
  p.x=l.x+12;leap(g);
  const snap=can(g,l.x+6),jump=can(g,l.x+.5);
  tick(g,{up:true,jumpPress:true,jump:true});
  assert.ok(p.vy>0&&!p.ladder&&p.x===l.x);
  assert.ok(!snap.passed&&jump.passed);checkNear(g,1);
});
test("Kantengriff und Hochziehen überqueren keine Dose im Flug",()=>{
  const g=create(0),p=g.p,f=g.floors[1];
  leap(g);
  Object.assign(p,{x:f.a-10,y:height(f,f.a)-20,vy:-66});
  const b=can(g,f.a-8,{vx:0});
  tick(g,{right:true});
  assert.ok(p.edge?.f===f&&p.x>b.x);
  b.x=f.a+2;tick(g,{up:true});
  assert.ok(p.floor===f&&p.x>b.x);checkNear(g,0);
});
test("Am Ring zählen weder Einrasten, Hängen noch Loslassen mit E",()=>{
  for(const action of [{},{usePress:true},{jumpPress:true,jump:true,right:true}]){
    const g=create(2),p=g.p,d=g.devices.find(d=>d.pendulum);
    leap(g);
    p.x=d.bx+15;p.y=d.by-DT.hand;
    const b=can(g,d.bx+7,{floor:null,y:p.y-42});
    tick(g,{use:true,usePress:true});
    assert.equal(p.rope,d);assert.ok(p.x<b.x);checkNear(g,0);
    b.x=p.x+.5;
    tick(g,action);
    assert.ok(b.x<p.x);assert.equal(!!p.rope,!action.usePress&&!action.jumpPress);
    assert.equal(g.events.includes("launch"),!!action.jumpPress);
    checkNear(g,Number(!!action.jumpPress));
  }
});
test("Federabsprung zählt auch ohne variable Sprunghöhe",()=>{
  const g=create(8),p=g.p;
  p.x=g.devices.find(d=>d.kind==="spring").x;
  advance(g,10);
  assert.ok(g.events.includes("bounce")&&!p.jumping&&p.vy>0);
  can(g,p.x+.5);tick(g);checkNear(g,1);
});
test("Fallen, Vorbeifahren auf einem Träger und Rücksetzen geben keinen Bonus",()=>{
  const g=create(0),p=g.p;
  Object.assign(p,{floor:null,y:65,vy:-80});
  can(g,p.x+.5);tick(g);checkNear(g,0);
  const ride=create(10),f=ride.floors.find(f=>f.kind==="car");
  advance(ride,100);
  Object.assign(ride.p,{floor:f,x:f.a+f.half,y:f.y});
  const b=can(ride,ride.p.x+.5,{floor:null,y:f.y-42,vx:0});
  const takeoff=structuredClone(ride);
  tick(ride);assert.ok(ride.p.x>b.x&&ride.p.floor===f);checkNear(ride,0);
  tick(takeoff,{jump:true,jumpPress:true});
  assert.ok(takeoff.p.x>takeoff.shots[0].x&&!takeoff.p.floor);checkNear(takeoff,1);
  const run=create(0);
  leap(run);run.p.y=-72;run.p.vy=-200;
  can(run,run.p.x+.5);tick(run);
  assert.equal(run.p.floor,run.checkpoint.floor);
  assert.equal(run.shots.length,0);
  checkNear(run,0,{hits:1});
});
test("Hammer schlägt vor Kontakt und Bonus genau einmal zu",()=>{
  const g=create(0);leap(g,12);
  g.p.powers.hammer=1;can(g,g.p.x+.5);
  advance(g,3,{jump:true});
  assert.equal(g.shots.length,0);
  assert.equal(g.events.filter(id=>id==="clang").length,1);
  assert.equal(g.fx.filter(f=>f.label==="+200").length,1);
  checkNear(g,0,{score:200});
});
test("Kontakt schliesst den Bonus auch mit Schild oder Immunität aus",()=>{
  for(const protection of ["none","shield","immune"]){
    const g=create(0),p=g.p;
    leap(g);
    if(protection==="shield")p.powers.shield=-1;
    if(protection==="immune")p.immune=1;
    // Noch knapp im Wertungsfenster bei der Kreuzung, Kontakt am Schrittende.
    p.vy=-400;
    const b=can(g,p.x+.1,{floor:null,y:p.y-11.8});
    tick(g,{jump:true});
    assert.ok(b.x<p.x&&Math.abs(p.y+21-b.y)<b.r+15);
    assert.equal(g.events.includes("clang"),protection==="shield");
    assert.equal(g.events.includes("hit"),protection==="none");
    assert.equal(g.shots.includes(b),protection==="immune");
    if(protection==="immune"){
      b.vx=135;b.vy=-1200;tick(g);
      assert.ok(b.x>p.x&&p.y>b.y+b.r-4);
    }
    if(protection==="none"){
      can(g,p.x+.5);tick(g);assert.ok(p.stun>0);
    }
    checkNear(g,0,{hits:Number(protection==="none")});
  }
});
test("Bei einem neuen Wurf zählt nur Bewegung seit Entstehung der Dose",()=>{
  for(const [offset,count] of [[1.5,0],[.5,1]]){
    const g=create(0),p=g.p;
    leap(g);Object.assign(g.ted,{next:step/2,dir:1});
    const probe=structuredClone(g);tick(probe);
    const [shot]=probe.shots,spawn=shot.x-shot.vx*step;
    Object.assign(p,{x:spawn+offset-DT.runSpeed*step,y:shot.y+45,vx:DT.runSpeed});
    assert.ok(p.x<spawn);
    tick(g,{jump:true,right:true});
    assert.ok(p.x>spawn&&g.events.includes("throw"));
    assert.equal(g.shots[0].x>p.x,!!count);
    checkNear(g,count);
  }
});
test("Eine Reaktion kurz vor der Wurfankündigung gibt Teds Pfote rechtzeitig frei",()=>{
  const g=create(0),t=g.ted;
  leap(g);t.next=1.28+1.5*step;
  can(g,g.p.x+.5);
  tick(g,{jump:true});checkNear(g,1);assert.equal(t.pose,"miss");
  tick(g,{jump:true});assert.ok(g.events.includes("warn"));assert.equal(t.pose,"reach");
});
test("Knapp übersprungen während des Ausholens, Wurfrichtung und Ziel bleiben fest",()=>{
  const g=create(4),t=g.ted;
  t.turn=1;advance(g,168);
  assert.ok(t.drop&&g.events.includes("boss"));
  const {dir,targetX,targetY}=t;
  leap(g);assert.equal(t.pose,"windup");
  can(g,g.p.x+.5);
  tick(g,{jump:true});checkNear(g,1);
  assert.equal(t.pose,"windup");
  while(!g.events.includes("throw")&&g.time<3){
    tick(g,{right:true,jump:true});
    assert.deepEqual([t.dir,t.targetX,t.targetY],[dir,targetX,targetY]);
  }
  assert.ok(g.shots.some(b=>b.dropTo===targetY&&b.rollDir===dir));
});

test("Kletterklicks folgen den Sprossen in beiden Richtungen und mit Energydrink",()=>{
  for(const fast of [false,true]){
    const g=create(0),p=g.p,l=g.ladders[0];
    p.x=l.x;
    if(fast)p.powers.speed=12;
    for(const up of [true,false]){
      const marks=[];
      for(let n=0;n<100;n++){
        const from=p.y;
        tick(g,{up,down:!up});
        for(const e of g.events)if(e==="climb"){
          const mark=Math.max(0,Math.round((l.hi-p.y-5.5)/24));
          const y=l.hi-5.5-mark*24;
          assert.ok((from-y)*(p.y-y)<=0 && from!==p.y);
          marks.push(mark);
        }
        g.events.length=0;
        if(p.floor?.row===(up?1:0))break;
      }
      assert.deepEqual(marks,up?[4,3,2,1,0]:[0,1,2,3,4]);
      assert.equal(p.floor?.row,up?1:0);
    }
  }
});
test("Pause und Umkehr an derselben Sprosse erzeugen keinen Doppelklick",()=>{
  const g=create(0),p=g.p;
  p.x=g.ladders[0].x;
  advance(g,3,{up:true});
  assert.deepEqual(g.events,["climb"]);
  advance(g,30);
  for(let n=0;n<8;n++){tick(g,{down:true});tick(g,{up:true})}
  assert.deepEqual(g.events,["climb"]);
  advance(g,6,{up:true});advance(g,7,{down:true});
  assert.deepEqual(g.events,["climb","climb"]);
});
test("Die Leiter am fahrenden Auto trägt Martin lautlos mit",()=>{
  const g=create(11),p=g.p,l=g.ladders.find(l=>l.carrier);
  tick(g);
  Object.assign(p,{floor:null,x:l.x,y:l.lo+36});
  tick(g,{up:true});assert.equal(p.ladder,l);
  const x=p.x,phase=DT.climbPhase(l,p.y);
  g.events.length=0;
  advance(g,115);
  assert.ok(Math.abs(x-p.x)>100);
  assert.equal(p.x,l.x);assert.equal(DT.climbPhase(l,p.y),phase);
  assert.ok(!g.events.includes("climb"));
});
test("Landung verwendet die Relativgeschwindigkeit und endet nach neun Schritten",()=>{
  const impacts=[];
  for(const time of [1,3]){
    const g=create(1),p=g.p,lift=g.floors.find(f=>f.kind==="lift");
    g.time=time;tick(g);
    Object.assign(p,{x:lift.origin,y:lift.y+.25,vy:-230,floor:null});
    tick(g);assert.equal(p.floor,lift);assert.equal(p.vy,0);
    assert.ok(Math.abs(p.impact-(lift.dy/step+230+DT.gravity*step))<1e-8);
    impacts.push(p.impact);
    for(let i=0;i<9;i++){
      assert.ok(p.landing>0);assert.equal(p.y,lift.y);
      tick(g);
    }
    assert.equal(p.landing,0);
  }
  assert.ok(impacts[0]>impacts[1]);
});
test("Sprung und Leitergriff unterbrechen die Landepose sofort",()=>{
  for(const climb of [false,true]){
    const g=create(0),p=g.p;
    p.x=g.ladders[0].x;
    tick(g,{jump:true,jumpPress:true});
    assert.ok(p.takeoff>0&&p.vy>400);
    for(let i=0;i<60&&!p.floor;i++)tick(g);
    assert.ok(p.landing>0&&p.floor&&!p.flight);
    tick(g,climb?{up:true}:{jump:true,jumpPress:true});
    assert.equal(p.landing,0);assert.equal(!!p.ladder,climb);
    assert.equal(p.takeoff>0,!climb);
  }
});

// Endlos hat ab der zweiten Etappe einen eigenen Wurftakt. Nur diese
// zusätzlichen Läufe warten an einzelnen Stellen auf ein anderes Zeitfenster.
const endlessWaits={
  6:{0:99},12:{0:54},18:{0:100,1:680,2:0},21:{0:146,1:279},22:{2:168},
  24:{0:18},26:{0:216},27:{2:320,3:12,5:376},29:{3:248,4:248,8:120,9:0,10:110}
};
for(const mode of ["arcade","endless","rush"])test("Durchlauf mit gemeinsamen Leben und Punkten · "+mode,()=>{
  let score=0,lives=3,round=0;
  for(const {id,boss,name} of levels){
    if(mode==="rush"&&!boss)continue;
    const g=create(id,mode,round++,lives,score);
    for(const [i,cmd] of plans[id].entries()){
      const wait=mode==="endless"?endlessWaits[id]?.[i]??delays[id][i]:delays[id][i];
      assert.ok(play(g,cmd,wait),name+" · "+cmd);
    }
    assert.equal(g.state,"won");assert.equal(g.hits,0);assert.equal(g.gold,3);
    assert.equal(g.lives,lives);assert.ok(g.score>=score+1500);
    lives=g.lives;score=g.score;
  }
  assert.equal(round,mode==="rush"?6:30);
});

test('Automat sperrt Sprünge nur während der Hammerzeit',()=>{
  const g=create(0,'automat');
  g.p.powers.hammer=.2;
  tick(g,{jumpPress:true,jump:true});
  assert.ok(g.p.floor);
  for(let i=0;i<40;i++)tick(g);
  tick(g,{jumpPress:true,jump:true});
  assert.ok(g.p.vy>0);
  const classic=create(0,'arcade');
  classic.p.powers.hammer=.2;
  tick(classic,{jumpPress:true,jump:true});
  assert.ok(classic.p.vy>0);
});
