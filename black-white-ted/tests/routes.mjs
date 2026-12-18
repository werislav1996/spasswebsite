import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game,heroes,weapons,routes} from '../combat/game.js';
import {state,dist} from '../combat/rules.js';
import {damagePlayer} from '../combat/opponents.js';
import {award} from '../combat/scoring.js';
import {playRoute} from '../combat/routes.js';

const dt=1/60;
const step=(g,input={})=>g.step(dt,input);
function run(g,n,input={}){for(let i=0;i<n;i++)step(g,input);}
function until(g,condition,input={},max=90){
  for(let i=0;i<max&&!condition();i++)step(g,input);
  assert.ok(condition(),g.c.name+' · '+g.player.state+' bei '+g.time.toFixed(2)+' s');
}
function foe(g,x,z,type=0,hp=500){
  const e=g.spawn(type,[x,z]);
  e.hp=e.maxHp=hp;e.cooldown=80;
  return e;
}
function scene(hero=0,weapon=-1,group=false){
  const events=[],g=new Game({mode:'sandbox',hero,weapon},(type,d)=>events.push({type,...d}));
  const p=g.player;
  g.enemies=[];g.props=[];g.respawn=100;
  const list=(group?[-1.05,0,1.05]:[0]).map(dx=>foe(g,p.x+dx,p.z-1.4));
  return {g,p,e:list[0],events};
}
function open(g,route){
  step(g,route==='evade'?{dodge:true}:{light:true});
  until(g,()=>g.player.routeReady===route,route==='group'?{light:true}:{});
}
function start(g,route){
  open(g,route);
  step(g,{heavy:true});
  until(g,()=>g.player.state==='route');
  return g.player.move;
}
const hits=events=>events.filter(e=>e.type==='hit'&&e.route);
const kinds=['single','group','evade'];

for(const [hero,profile] of heroes.entries())for(const route of kinds){
  const title=routes[hero][route].title;
  test(profile.name+' · '+title+' ohne Waffe und mit allen 24 Waffen',()=>{
    for(let weapon=-1;weapon<weapons.length;weapon++){
      const {g,p,events}=scene(hero,weapon,route==='group');
      const label=weapons[weapon]?.name||'ohne Waffe';
      assert.equal(p.weapon,weapon);
      const m=start(g,route),uses=p.durability;
      assert.equal(m.name,'route');assert.equal(m.route,route);assert.equal(m.title,title);
      assert.equal(p.routeReady,null);
      assert.ok(0<p.active&&p.active<p.end&&p.end<p.duration);
      const shots=new Set();
      for(let i=0;i<103;i++){
        step(g);
        for(const o of g.shots)if(o.routeMove===m)shots.add(o);
      }
      assert.equal(events.filter(e=>e.type==='route'&&e.name===title&&e.hero===hero).length,1,label);
      assert.ok(hits(events).length>0,label);
      assert.equal(hits(events).length,m.hit.size,label+' · je Körper nur ein Kontakt');
      assert.equal(p.durability,uses-(weapon<0?0:1),label+' · genau ein Einsatz');
      assert.equal(shots.size,weapon===7?3:[11,22].includes(weapon)?1:0,label+' · eine Salve');
      assert.ok(g.history.includes('route:'+route),label);
      assert.equal(g.history.filter(s=>s.startsWith('route:')).length,1,label);
    }
  });
}

test('Drei bestätigte Wege sind drei Familien, auch mit einem Gerät mitten im Slalom',()=>{
  const {g}=scene();
  for(const route of kinds){
    const m={route};
    award(g,'route',100,0,0,m);
    if(route==='group')award(g,'prop:3',100);
    const bonus=g.bill.creativity;
    award(g,'route',100,0,0,m);
    assert.equal(g.bill.creativity,bonus);
  }
  assert.deepEqual(g.history,['route:single','route:group','prop:3','route:evade']);
  assert.equal(g.stats.creative,1);assert.equal(g.combo,7);
});

test('Trefferstopp erhält den Tastendruck, gehaltenes Schnell erzeugt nie einen zweiten Abschluss',()=>{
  const {g,events}=scene();
  until(g,()=>g.hitstop>0,{light:true});
  const t=g.time;
  step(g,{light:true,heavy:true});assert.equal(g.time,t);
  run(g,105,{light:true});
  assert.equal(events.filter(e=>e.type==='route').length,1);
  assert.equal(hits(events).length,1);
  assert.ok(events.some(e=>e.kind==='finish'));
});

test('Nur neue Schwereingabe nach gültigem Kontakt. Keine erfundene Reihenfolge im gleichen Schritt',()=>{
  for(const mode of ['held','same','timeout','plain','abort']){
    const {g,p,events}=scene();
    if(mode==='held')run(g,24,{heavy:true,light:true});
    else if(mode==='plain')run(g,88,{light:true});
    else{
      open(g,'single');
      until(g,()=>!g.hitstop);
      if(mode==='timeout')run(g,46);
      if(mode==='abort')state(p,'hurt',.19);
      step(g,{heavy:true,light:mode==='same'});
    }
    run(g,75);assert.ok(!events.some(e=>e.type==='route'),mode);
  }
});

test('Schild und Fehlschlag öffnen weder Einzel- noch Gruppenabschluss',()=>{
  for(const mode of ['guard','miss','secondMiss']){
    const {g,p,e,events}=scene();
    if(mode==='guard'){e.type=3;e.yaw=0;}
    if(mode==='miss')e.z=p.z-9;
    step(g,{light:true});
    until(g,()=>p.t>=p.end&&p.state==='light');
    if(mode==='guard'){
      assert.ok(events.some(e=>e.blocked));
      assert.ok(p.rebound>0);assert.ok(e.reaction.blocked);
    }
    if(mode==='secondMiss'){assert.equal(p.routeReady,'single');e.z=p.z-9;}
    else{assert.equal(p.routeReady,null);e.type=0;e.z=p.z-1.4;}
    step(g,{light:true});
    until(g,()=>p.move?.name==='link'&&p.t>=p.end);
    assert.equal(p.routeReady,null,mode);
    step(g,{heavy:true});run(g,45);
    assert.equal(events.filter(e=>e.type==='route').length,0,mode);
  }
});

test('Zwei verschiedene Ziele zählen. Einzelziel muss leben, Gruppe bleibt nach K. o. verfügbar',()=>{
  const {g,p,e}=scene();
  e.hp=1;
  step(g,{light:true});until(g,()=>e.hp===0);
  assert.equal(p.routeReady,null);
  until(g,()=>p.t>p.end);
  const e2=foe(g,p.x,p.z-1.4,0,1);
  until(g,()=>e2.hp===0,{light:true});
  assert.equal(p.routeReady,'group');
  step(g,{heavy:true});until(g,()=>p.state==='route');
  assert.equal(p.move.route,'group');
  const s=scene();
  open(s.g,'single');
  step(s.g,{heavy:true});until(s.g,()=>s.p.state==='charge',{heavy:true});
  s.e.hp=0;step(s.g);
  assert.equal(s.p.state,'heavy');
});

test('Ladegrenze 380 ms, automatische Auslösung 800 ms und Aufwärtshieb bleiben erhalten',()=>{
  for(const [frames,result] of [[21,'route'],[22,'charged'],[48,'charged'],[3,'launch']]){
    const {g,p}=scene();
    open(g,'single');
    until(g,()=>p.state==='charge',{heavy:true});
    run(g,frames,{heavy:true});
    if(frames<48)step(g,frames===3?{heavy:true,jump:true}:{});
    assert.equal(p.state,result,String(frames));
  }
});

test('Pause leert Rollenwahl, Trefferpuffer und begonnene Ladung',()=>{
  for(const mode of ['hitstop','charge','dodge']){
    const {g,p,events}=scene();
    open(g,mode==='dodge'?'evade':'single');
    step(g,{heavy:true});
    if(mode==='charge')until(g,()=>p.state==='charge',{heavy:true});
    g.clearInput();run(g,70);
    assert.equal(p.routeReady,null);
    assert.ok(!events.some(e=>e.type==='route'||e.kind==='heavy'||e.kind==='charged'),mode);
  }
});

test('Ab 110 ms bis zum Ende der Rolle. Perfekter Konter und Ausweichschlag bleiben eigenständig',()=>{
  for(const mode of ['early','first','end','counter','dash','heldLight']){
    const {g,p,e,events}=scene();
    const held=mode==='heldLight'?{light:true}:{};
    step(g,{dodge:true,...held});
    run(g,mode==='early'?5:mode==='end'?20:6,held);
    step(g,mode==='dash'?{light:true}:{heavy:true,...held});
    if(mode==='counter')damagePlayer(g,e,1,0);
    run(g,60,held);
    assert.equal(events.filter(e=>e.type==='route').length,Number(['first','end','heldLight'].includes(mode)),mode);
    if(mode==='counter'||mode==='dash')assert.ok(events.some(e=>e.kind===mode),mode);
  }
});

// Hier wird nur das Volumen im Erstkontakt verglichen. Der Start und die
// Wahl der Folge laufen wie oben über die regulären Tasten.
function probe(hero,route,kind){
  const {g,p,e}=scene(hero),m=start(g,route);
  g.floor.open=false;
  p.t=p.active;m.travel=null;
  p.x=0;p.z=8;p.y=0;p.yaw=m.aim=Math.PI;
  const lane=hero===3&&route==='group';
  Object.assign(e,{x:lane?.95:0,z:6.5,y:0,vx:0,vy:0,vz:0});
  if(kind==='edge'){
    const a=m.aim+Math.acos(m.arc)+.03;
    e.x=lane?.42:Math.sin(a)*1.5;e.z=lane?6.5:8+Math.cos(a)*1.5;
  }
  if(kind==='gate'){p.z=-11.2;e.z=-12.8;}
  if(kind==='deck'){p.z=28;e.z=26;e.y=g.floor.bridge[4];}
  if(kind==='boss')e.boss=true;
  if(kind==='drone'){e.type=11;e.y=2.65;}
  playRoute(g,p);
  return {e,m};
}

test('Alle zwölf Kontaktflächen prüfen Bahn, Rand, Tor, Geschossdecke und standfeste Bosse',()=>{
  for(let hero=0;hero<4;hero++)for(const route of kinds){
    for(const kind of ['in','edge','gate','deck','boss']){
      const {m,e}=probe(hero,route,kind);
      assert.equal(m.hit.has(e),kind==='in'||kind==='boss',m.title+' / '+kind);
      if(kind==='boss')assert.deepEqual([e.vx,e.vy,e.vz],[0,0,0],m.title);
    }
  }
  assert.equal(probe(2,'evade','drone').m.hit.size,1);
});

test('Dianas Slalom wechselt höchstens zweimal. Ohne weitere Sicht endet er nach dem ersten Ziel',()=>{
  for(const count of [1,5]){
    const {g,p}=scene(1);
    for(const offset of [-1.1,1.1,-2.1,2.1].slice(0,count-1))foe(g,p.x+offset,p.z-1.4);
    const m=start(g,'group');
    run(g,80);
    assert.equal(m.hit.size,Math.min(3,count));assert.equal(p.state,'idle');
    assert.equal(p.pulse,Math.min(3,count)-1);
  }
});

test('Flankenschritt und Rücksprung bleiben auf der Hochfläche und vor dem Gitter',()=>{
  for(const hero of [1,2]){
    const {g,p,e}=scene(hero);
    const m=start(g,'single');
    const [left,right,front,back,top]=g.floor.bridge;
    Object.assign(p,{x:0,y:top,z:back-.12,yaw:Math.PI});
    Object.assign(e,{x:0,y:top,z:p.z-1.55,vx:0,vz:0,vy:0});
    if(hero===1){
      // Begehbaren Flankenschritt nach Beginn mit einer Kante abschneiden.
      p.x=m.side>0?left+.15:right-.15;e.x=p.x;
      p.z=(front+back)*.5;e.z=p.z-1.55;
    }
    run(g,45);
    assert.ok(g.floor.elevated(p)&&g.floor.free(p,p.radius));
    assert.ok(p.z>=front&&p.z<=back);
    assert.ok(p.x>=left&&p.x<=right);
  }
});

test('Vorladung zieht bis in Griffweite, greift nie selbst und belässt die Gewichtsprüfung',()=>{
  for(const weapon of [-1,19,21]){
    const {g,p,e}=scene(3,weapon);
    const m=start(g,'single');
    Object.assign(e,{x:p.x,z:p.z-3.65,vx:0,vz:0,vy:0,mass:1.8});
    m.aim=Math.PI;
    until(g,()=>m.hit.has(e));
    assert.ok(e.vz>0);
    run(g,20);assert.ok(dist(p,e)<2.08);assert.equal(g.held,null);
    state(e,'idle');e.cooldown=2;step(g,{grab:true});
    assert.equal(g.held,null,'Ein nicht betäubtes Schwergewicht bei voller Kraft ist nicht tragbar');
  }
});

test('Doppelkolben trifft beide Bahnen, die Mitte bleibt frei. Entlüftung und Umschwung treffen nur hinten',()=>{
  const {g,p,e}=scene(3);
  const group=start(g,'group');
  e.x=p.x;e.z=p.z-1.4;group.aim=Math.PI;
  const left=foe(g,p.x-1.1,e.z),right=foe(g,p.x+1.1,e.z);
  p.t=p.active;playRoute(g,p);
  assert.deepEqual([...group.hit],[left,right]);
  for(const hero of [2,3]){
    const {g,p,e}=scene(hero);
    const m=start(g,'evade');
    e.x=p.x+Math.sin(p.yaw)*1.5;e.z=p.z+Math.cos(p.yaw)*1.5;
    const behind=foe(g,2*p.x-e.x,2*p.z-e.z);
    p.t=p.active;playRoute(g,p);
    assert.deepEqual([...m.hit],[behind]);
  }
});

function tram(x=-4,z=8,mode='push'){
  const events=[],g=new Game({mode:'arena'},(type,d)=>events.push({event:type,...d}));
  const p=g.player;g.enemies=[];
  p.x=x;p.z=z;p.y=mode==='over'?g.floor.bridge[4]:g.floor.height({x,z});
  const e=foe(g,x,z-1.6,0,mode==='fan'?500:42);
  e.y=p.y;
  const door=g.props.find(o=>o.trap&&o.type===5);
  if(mode==='busy'){door.cooldown=2;door.trip=.8;}
  if(mode==='reset')door.cooldown=.1;
  if(mode==='fan')g.props=g.props.filter(o=>o.trap&&o.type===2&&o.x===4);
  if(mode==='throw'){
    step(g,{grab:true});run(g,15);assert.equal(g.held,e);step(g,{grab:true});
  }else start(g,'single');
  run(g,155);
  return {g,traps:events.filter(d=>d.event==='trap')};
}

test('Zürich · Der Rangierstoss trifft die bestehende Tramtür genau einmal. Nur E zählt als Wurf',()=>{
  for(const mode of ['push','throw','reset','busy']){
    const {g,traps}=tram(-4,8,mode);
    assert.equal(traps.length,mode==='busy'?0:1,mode);
    if(mode!=='busy')assert.equal(traps[0].name,'Tramtür');
    assert.equal(g.stats.trapHits,traps.length);assert.equal(g.stats.throwHits,Number(mode==='throw'));
  }
  assert.equal(tram(-2.5,8).traps.length,0);
});

test('Zürich · Unterführung und obere Geräte sind getrennt, auch bei einem Weiterflug',()=>{
  assert.equal(tram(-4,32).traps[0].name,'Billettautomat');
  assert.equal(tram(-3.2,30.9,'over').traps[0].name,'Lüfter');
  const {g,traps}=tram(4,6.5,'fan');
  assert.equal(traps.length,1);assert.equal(g.stats.throwHits,0);
});

test('Auf beiden Rampenrichtungen bewegt sich der Gegner durch die echte Geräteöffnung',()=>{
  for(const side of [-1,1]){
    const {g,p,e}=scene();
    const ramp=g.floor.ramps[1];
    p.x=ramp.cx;p.z=side===1?ramp.start+1.5:ramp.end-2;
    p.y=g.floor.deckHeight(p);p.yaw=side===1?0:Math.PI;
    const press=g.item({x:p.x,z:p.z+4*side,kind:'prop',type:5,trap:true,trapStyle:'press',deck:true});
    e.x=p.x;e.z=p.z+1.4*side;e.y=g.floor.deckHeight(e);
    start(g,'single');run(g,90);
    assert.ok(press.cooldown>0);assert.equal(g.stats.trapHits,1);assert.equal(g.stats.throwHits,0);
    assert.ok(g.floor.elevated(p));
  }
});

test('Ein Fehlschlag nach der Auswahl verbraucht weder Haltbarkeit noch Spezialenergie',()=>{
  const {g,p,e}=scene(0,0);
  g.mode='arena';p.energy=0;
  start(g,'single');e.z=-8;
  const before=[p.durability,p.energy,g.score];
  run(g,46);
  assert.deepEqual([p.durability,p.energy,g.score],before);
});

test('Tastatur, Touch und Standard-Gamepad über denselben Eingabeleser',async()=>{
  const {Input}=await import('../core/input.js');
  const {readFileSync}=await import('node:fs');
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const controls=new Map(Array.from(html.matchAll(/<button data-key="(.*?)"[^>]*>([^<]+)/g),x=>[x[2],x[1]]));
  const events={},gamepad={buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]};
  const prior=['window','document','navigator'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]);
  const bind=(key,value)=>Object.defineProperty(globalThis,key,{configurable:true,value});
  try{
    bind('window',{addEventListener:(name,fn)=>{events[name]=fn;}});
    bind('document',{querySelector:()=>({style:{}})});
    bind('navigator',{getGamepads:()=>[gamepad]});
    const input=new Input(()=>true,()=>{},()=>{},()=>{});
    const light=['KeyJ','A',2],heavy=['KeyK','B',3],roll=['Space','D',1];
    for(const source of ['keyboard','touch','pad'])for(let hero=0;hero<4;hero++)for(const route of kinds){
      const {g,p}=scene(hero);
      const press=([code,label,index],on)=>{
        const event={code,pointerId:index+1,pointerType:'touch',preventDefault(){},
          target:{setPointerCapture(){},closest(){return {dataset:{key:controls.get(label)}};}}};
        if(source==='pad')gamepad.buttons[index].pressed=on;
        else events[(source==='keyboard'?'key':'pointer')+(on?'down':'up')](event);
      };
      const frame=()=>{input.pollPad(dt);step(g,input.read(0));};
      const tap=key=>{press(key,true);frame();press(key,false);frame();};
      input.clear();tap(route==='evade'?roll:light);
      if(route==='group'){
        for(let i=0;i<40&&p.routeReady!=='single';i++)frame();
        tap(light);
      }
      for(let i=0;i<45&&p.routeReady!==route;i++)frame();
      tap(heavy);
      for(let i=0;i<45&&p.state!=='route';i++)frame();
      assert.equal(p.move?.route,route,source+' / '+hero+' / '+route);
    }
  }finally{
    for(const [key,value] of prior)if(value)Object.defineProperty(globalThis,key,value);else delete globalThis[key];
  }
});
