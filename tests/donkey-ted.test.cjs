// node --test tests/donkey-ted.test.cjs
const {test}=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), vm=require("node:vm"), path=require("node:path");
const DT=vm.runInNewContext(["levels","engine"].map(f=>fs.readFileSync(path.join(__dirname,"../donkey-ted/"+f+".js"),"utf8")).join("\n")+"\nDT;");
const {tick,create,levels,step,height}=DT;

// Replay ordinary inputs against the real simulation. No teleporting, disabled
// attacks, adjusted timers or spare lives. Try a few start phases for traffic.
function solve(id,delay,mode="campaign",collect=false) {
  const g=create(id,mode), L=g.L, p=g.p, actions=[];
  const alternate=collect?({2:[1],6:[2],8:[1],20:[5]})[id+1]||[]:[];
  for(let i=0;i<L.rows.length;i++){
    if(collect||id===29)for(const [row,x] of L.gold)if(row===i)actions.push({x,item:true,row});
    for(const d of g.devices)if(d.row===i&&DT.switches.includes(d.kind)) actions.push({x:d.x,device:d});
    if(i<L.rows.length-1)actions.push({x:L.rows[i+1].rails[+alternate.includes(i+1)],ladder:i+1});
  }
  actions.push({x:g.goal.x});
  let jump=0,oldX=0,still=0;
  while(g.time<55 && g.state==="play"){
    const a=actions[0],d=a.device,dx=a.x-p.x,k={};
    if(g.time>delay){
      if(a.ladder && (p.ladder||Math.abs(dx)<16)){
        k.up=true;
        if(p.floor?.row>=a.ladder)actions.shift();
      }else if(d && Math.abs(dx)<25){
        k.use=k.usePress=true;
        if(d.on)actions.shift();
      }else if(a.item && g.items.some(i=>i.x===a.x&&i.taken))actions.shift();
      else {k.left=dx<-3;k.right=dx>3}
      still=Math.abs(p.x-oldX)<.08 && (k.left||k.right)?still+1:0;oldX=p.x;
      if(p.edge)k.up=true;
      const f=p.floor, dir=Math.sign(dx), edge=dir>0?f?.b:f?.a;
      const gap=f && Math.abs(edge-p.x)<19 && (a.x-edge)*dir>2 &&
        !g.floors.some(other=>other.row===f.row && !other.gone && !other.range && other.a<=edge+dir*6 && other.b>=edge+dir*6);
      const spring=collect&&g.devices.some(d=>d.kind==="spring" && d.row===f?.row &&
        (d.x-p.x)*dir>20 && (d.x-p.x)*dir<53 && (a.x-d.x)*dir>0);
      if(p.floor&&(still>45||gap||spring)){jump=p.powers.boots?18:53;k.jumpPress=true;still=0}
      if(jump>0){jump--;k.jump=true}
    }
    tick(g,k);
  }
  return {g,action:actions[0]};
}
for(const L of levels)test("Route "+(L.id+1)+" · "+L.name,()=>{
  let result;
  for(const delay of [0,.44,1.05,1.64,2.3,3.2,4.05,5.3,6.7]){
    result=solve(L.id,delay);
    if(result.g.state==="won")break;
  }
  const {g,action}=result;
  assert.equal(g.state,"won",JSON.stringify({x:g.p.x,y:g.p.y,row:g.p.floor?.row,t:g.time,action,hits:g.hits,used:g.used,gold:g.gold}));
  assert.equal(g.unlocked,true);
  assert.equal(g.items.filter(i=>i.kind==="gold").length,3);
});

for(const L of levels)test("Drei Dosen · "+L.name,()=>{
  const {g}=solve(L.id,L.id===16?2:0,"campaign",true);
  assert.equal(g.gold,3);
  assert.equal(g.state,"won");
  assert.ok(g.rating>=2);
});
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
  advance(g,95,{down:true});assert.equal(p.floor?.row,0);
  advance(g,35,{up:true});assert.ok(p.ladder);
  tick(g,{jump:true,jumpPress:true});assert.ok(!p.ladder&&p.vy>400);
});
test("Fahrzeuge, Lift, Gondel und Stahlträger nehmen Martin mit",()=>{
  for(const id of [0,2,11,16,27]){
    const g=create(id),p=g.p,f=g.floors.find(f=>f.range);
    advance(g,1);p.x=f.a+f.half;p.y=f.y;p.floor=f;
    const {x,y}=p;
    advance(g,54);
    assert.equal(p.floor,f);
    assert.ok(Math.abs(p.x-f.a-f.half)<1e-5 && Math.abs(p.y-f.y)<1e-5);
    assert.ok(Math.hypot(x-p.x,y-p.y)>4);
  }
});
test("E am Seil, Pendelbewegung und Loslassen",()=>{
  const g=create(3),p=g.p;tick(g);
  const d=g.devices.find(d=>d.kind==="rope");p.x=d.bx;p.y=d.by-36;
  tick(g,{use:true,usePress:true});assert.equal(p.rope,d);
  advance(g,20);assert.equal(p.x,d.bx);
  tick(g,{jump:true,jumpPress:true,left:true});assert.ok(!p.rope && p.vy>400 && p.vx<0);
});
test("Plattform bricht und kommt zurück",()=>{
  const g=create(2),f=g.floors.find(f=>f.kind==="fragile");
  Object.assign(g.p,{x:340,y:f.y,floor:f});
  advance(g,115);assert.ok(f.gone>0 && g.p.y<f.y);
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

// Waiting for an opening avoids the presses and incoming objects.
const raceDelay=[0,0,0,.5,4.5, 0,1.5,8,0,1, 0,.5,1,0,4.25,
  2,0,0,0,0, 0,5,1.5,3,3.75, 0,0,0,0,3];
for(const L of levels)test("Zeitrennen ohne Treffer · "+L.name,()=>{
  const {g}=solve(L.id,raceDelay[L.id],"time");
  assert.equal(g.state,"won");
  assert.equal(g.lives,1);
  assert.equal(g.hits,0);
  assert.ok(g.time<=L.par);
});

test("Festhalten und Hochziehen an der Kante",()=>{
  const g=create(0),p=g.p,f=g.floors[1];
  Object.assign(p,{x:f.a-10,y:height(f,f.a)-29,floor:null,vy:-66});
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
    if(id===2)assert.equal(g.score,200);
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
  const f=g.floors.find(f=>f.row===d.row);Object.assign(g.p,{x:d.x,y:d.y,floor:f});
  let warned=false;
  for(let i=0;i<520;i++){tick(g);if(d.warn)warned=true;if(d.active&&warned)break}
  assert.ok(warned&&d.active);
  Object.assign(g.p,{x:d.x,y:d.y,floor:f,immune:0});
  const lives=g.lives;tick(g);assert.equal(g.lives,lives-1);
  advance(g,40);assert.equal(g.lives,lives-1);assert.ok(g.p.immune>0);
});
