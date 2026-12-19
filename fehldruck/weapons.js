// Zeitbasis ist die Simulationsuhr, auch für Auswurf, Verschluss und Nachladen.
// Im Inventar liegt die *wirkliche* Waffe. Ein Tausch verändert ihren Ladestand nicht.
const weapon=(name,cap,rate,ads,kick,settle,tactical,empty,damage,spread,reach,hint,pellets=1)=>({
  name,cap,rate,ads,kick,settle,tactical,empty,damage,spread,reach,hint,pellets,range:pellets>1?25:90
});
export const GUNS=Object.freeze({
  pistol:weapon('Korrex 9',12,.20,.14,4,.17,1.12,1.42,37,.012,.66,'Schalldämpfer auf- und abschrauben'),
  mp:weapon('Lettern 36',30,.078,.16,2,.11,1.38,1.67,23,.016,.70,'Dauerfeuer oder Dreiersalve'),
  bow:weapon('Falke',1,1.22,.23,1.5,.23,1.22,1.22,140,.004,.84,'Zwei Zoomstufen · Bolzen aus Holz bergen'),
  revolver:weapon('Setzer .44',6,.44,.21,10,.35,1.86,2.08,82,.015,.71,'Hahn für Präzisionsschuss spannen'),
  rifle:weapon('Randnotiz',5,1.08,.34,7,.51,1.96,2.35,144,.008,.97,'Atem halten und stärker vergrössern'),
  pump:weapon('Walze 12',5,.82,.26,12,.41,2.95,2.95,19,.071,.93,'Zurückstossen · einzeln nachladen',10),
  carbine:weapon('Spalte 5',20,.126,.20,3.5,.19,1.52,1.86,43,.009,.87,'Einzelfeuer oder Automatik'),
  dual:weapon('Doppel-Korrex',12,.111,.14,5,.19,1.92,2.28,37,.032,.66,'Abwechselnd feuern · einzeln über Platz 1')
});
// Die Seriennummer, das Magazin und der Platz im Inventar bleiben beim
// Umbau erhalten. Auch beim Wegstecken gilt die jeweils sichtbare Waffe.
export const VARIANTS=Object.freeze({
  match:{...GUNS.pistol,id:'pistol',name:'Korrex 9 · Präzision',kick:2.45,spread:.0065,rate:.235,reach:.695,
    hint:'Kompensator · weniger Rückstoss und Streuung, langsamere Schussfolge'},
  kurz:{...GUNS.mp,id:'mp',name:'Lettern 36 · Kurzlauf',ads:.105,reach:.641,spread:.022,
    hint:'Kurzlauf · schneller im Anschlag, mehr Streuung'},
  sturm:{...GUNS.carbine,id:'carbine',name:'Spalte 5 · Sturm',ads:.265,kick:2.1,spread:.0062,reach:.926,
    hint:'Mündungsbremse und Schulterpolster · ruhige Salven, langsamer im Anschlag'},
  sehne:{...GUNS.bow,id:'bow',name:'Falke · Schnellzug',rate:.90,empty:.90,tactical:.90,damage:102,
    hint:'Hebelspanner mit Umlenkrollen · schneller gespannt, weniger Schaden'}
});
export function weaponSpec(w,g=current(w)){
  const v=VARIANTS[w.variant];
  return v?.id===g.id?v:GUNS[g.id];
}
const clamp=x=>Math.max(0,Math.min(1,x));
const eps=1e-7;
export function makeGun(id) {
  return {id,mag:GUNS[id].cap,left:id==='dual'?12:0,reserve:id==='bow'?9:GUNS[id].cap*3,
    spent:0,alt:false,silencer:false,turn:'R',fireAt:0,count:0};
}
export function createWeapons(){
  return {slots:[makeGun('pistol'),null,null],slot:0,dual:false,grenades:0,
    aim:0,near:0,sprint:0,reload:null,serial:0,events:[],pulses:[],mode:null,draw:-1,ready:0,
    burst:0,held:false,buffer:-1,dry:false,chain:0,last:-5,queuedReload:false};
}
export const current=w=>w.slots[w.slot];
// Bruchteile der Handbewegung, gemeinsam mit den Kontaktposen in arms.js.
// Die Inspektion hat keinen eigenen Feuer- oder Munitionszustand.
const checks={
  pistol:[2.12,[.12,'grip'],[.44,'click'],[.55,'spring']],
  mp:[2.26,[.18,'grip'],[.43,'unlatch'],[.55,'lock']],
  bow:[2.56,[.15,'grip'],[.52,'string'],[.75,'grip']],
  revolver:[2.47,[.16,'grip'],[.32,'open'],[.52,'tick'],[.71,'latch']],
  rifle:[2.78,[.16,'grip'],[.42,'tick'],[.56,'tick'],[.75,'grip']],
  pump:[2.38,[.13,'grip'],[.43,'lever'],[.6,'spring']],
  carbine:[2.31,[.17,'grip'],[.38,'click'],[.67,'latch']],
  dual:[2.64,[.13,'grip','R'],[.45,'grip','L'],[.72,'grip','R']]
};
function inspect(w,g,t,i,emit){
  const busy=i.aim||i.pressed||i.fire||i.alt||i.reload||i.use||i.sprint||i.jump||
    w.reload||w.outgoing||w.mode||w.queuedReload||w.burst||w.buffer>=t||t+eps<g.fireAt||w.near>.58;
  if(busy||w.inspect&&i.inspect){delete w.inspect;return;}
  const [duration,...marks]=checks[g.id];
  if(!w.inspect)w.inspect={id:g.id,start:t,duration,mark:0};
  const a=w.inspect;
  // Kein Eintrag in w.events. Beim Abbruch verfallen nur die noch nicht
  // erreichten Prüfgeräusche, bereits bestätigte Schüsse laufen unabhängig.
  while(a.mark<marks.length&&t+eps>=a.start+marks[a.mark][0]*duration){
    const [at,action,hand]=marks[a.mark++];
    emit({...event(g.id,a.start+at*duration,action,hand),inspection:true});
  }
  if(t+eps>=a.start+duration)delete w.inspect;
}
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
// Das Inventar darf beim Aufnehmen sofort wechseln. Die Hand beendet erst
// den mechanischen Hub und senkt dann die bisherige Waffe vollständig ab.
export function weaponView(w){
  const a=w.outgoing;
  if(!a)return w;
  return {...w,slot:0,slots:[a.gun],aim:a.aim,optic:a.optic,focus:a.focus,draw:a.draw};
}
// Kamera und Flugbahn folgen demselben Atemzug. Anders als ein Rückstoss
// ändert der Atem nie die eingegebene Blickrichtung des Spielers.
const still=Object.freeze({yaw:0,pitch:0});
export function weaponKick(s,impulse=s.w.impulse??0,motion=s.w.reducedMotion){
  const {w,t}=s;
  if(motion||!impulse)return 0;
  const spec=weaponSpec(weaponView(w)),u=clamp((t-w.last)/Math.min(.26,spec.settle+.032));
  // Schulter und Handgelenk geben kurz nach, fangen den Hub ab und kehren
  // gedämpft zurück. Die Blickrichtung bleibt beim Loslassen unverändert.
  const spring=(.59+.52*smooth(u/.123))*(1-smooth((u-.11)/.89));
  const settle=Math.sin(u*7.8)*Math.exp(-u*2.1)*(1-u);
  return impulse*spec.kick*.0029*(spring+.22*settle);
}
export function breath({w,t,p}){
  const v=weaponView(w);
  if(!v.aim||current(v).id!=='rifle'||w.reducedMotion)return still;
  const amplitude=smooth(v.aim)*(1-.946*smooth(v.focus||0))*(p.crouch?.64:1);
  return {yaw:amplitude*(.0024*Math.sin(1.31*t)+.00066*Math.sin(3.19*t)),
    pitch:amplitude*(.0037*Math.sin(1.76*t+.82)+.00083*Math.sin(2.83*t))};
}
export function zoom(w){
  const v=weaponView(w),g=current(v),optic=smooth(v.optic??+g.alt);
  const factor=g.id==='rifle'?2.4+2.4*optic:g.id==='bow'?1.85+1.45*optic:g.id==='dual'?1:1.29;
  return 1+(factor-1)*smooth(v.aim);
}
export function resetTrigger(w){
  if(w.inspect)delete w.inspect;
  w.held=false; w.dry=false; w.burst=0; w.buffer=-1; w.chain=0; w.queuedReload=false;
}
export function cancelReload(w){
  w.reload=null;
  resetTrigger(w);
}
function draw(w,t,previous){
  if(!w.outgoing||t>=w.draw){
    if(w.outgoing)w.pulses.length=0;
    const hold=previous.id==='pump'?.65:previous.id==='rifle'?.90:previous.id==='bow'?.055:.097;
    const lower=Math.max(t,(w.pulses.at(-1)?.time??-10)+hold);
    w.outgoing={gun:previous,start:t,lower,aim:w.aim,focus:w.focus||0,
      optic:w.optic??+previous.alt,draw:w.draw,drop:0};
    w.draw=lower+.105;
  }
  cancelReload(w);w.aim=0;w.focus=0;w.optic=+current(w).alt;w.mode=null;
  if(current(w).id==='bow'&&!current(w).mag)w.queuedReload=true;
  w.ready=w.draw+.14;
  // Nur einen überholten Wechselton verwerfen, nie Hülse oder Verschluss.
  w.events=w.events.filter(e=>e.action!=='switch'&&e.action!=='lock');
  schedule(w,current(w).id,w.draw,'switch');
}
export function select(w,key,t=0){
  if(key===0)key='pistol';
  let i=typeof key==='number'?key:w.slots.findIndex(g=>g?.id===key);
  if(key==='dual'||key==='pistol') {
    if(key==='dual'&&!w.dual)return false;
    i=0;
    const g=w.slots[0];
    if(g.id!==key){
      const previous={...current(w)};
      if(g.id==='pistol')g.silencer=g.alt;
      g.id=key; g.alt=key==='pistol'&&g.silencer;
      w.slot=0; draw(w,t,previous); return true;
    }
  }
  if(!w.slots[i])return false;
  if(w.slot!==i){const previous={...current(w)};w.slot=i;draw(w,t,previous);}
  return true;
}
export function pickup(w,item,t=0){
  const g=typeof item==='string'?makeGun(item):item;
  if(g.id==='dual'){
    if(!w.dual){w.dual=true; w.slots[0].left=g.left;}
    else w.slots[0].reserve+=g.mag;
    select(w,'dual',t); return null;
  }
  if(g.id==='pistol'){
    // Martin behält seine eigene Korrex. Von einer erbeuteten Pistole
    // übernimmt er die tatsächlich vorhandenen Patronen inklusive Magazin.
    if(typeof item!=='string')w.slots[0].reserve+=g.mag+g.reserve;
    select(w,'pistol',t); return null;
  }
  let i=w.slots.findIndex(x=>x?.id===g.id);
  if(i<0)i=w.slots.indexOf(null);
  if(i<0)i=w.slot||2;
  const old=w.slots[i],previous={...current(w)};
  w.slots[i]=g;w.slot=i;draw(w,t,previous);return old;
}
export function supplies(w){
  for(const g of w.slots)if(g)g.reserve=Math.max(g.reserve,g.id==='bow'?8:GUNS[g.id].cap*3);
}
export function muzzle(s,hand='R'){
  const p=s.p,w=weaponView(s.w),g=current(w),sign=hand==='L'?-1:1;
  const f=weaponSpec(w,g).reach+(g.id==='pistol'&&g.alt?.15:0)-w.near*.31;
  const edge=(w.wallSide||0)*(1-w.aim);
  const side=(p.lean||0)+sign*(g.id==='dual'?.227:.161)*(1-w.aim)-edge*.105;
  const down=.159-.095*w.aim+.21*w.near;
  const ahead=Math.cos(p.pitch)*f+Math.sin(p.pitch)*down;
  return {x:p.x+Math.sin(p.yaw)*ahead+Math.cos(p.yaw)*side,
    y:p.y+(p.eye??1.65)+Math.sin(p.pitch)*f-Math.cos(p.pitch)*down,
    z:p.z-Math.cos(p.yaw)*ahead+Math.sin(p.yaw)*side};
}
function event(id,time,action,hand='R',type='mechanic'){return {type,id,time,action,hand};}
function schedule(w,id,time,action,hand='R',type){
  let i=w.events.length;
  while(i&&w.events[i-1].time>time)i--;
  w.events.splice(i,0,event(id,time,action,hand,type));
}
function service(w,time,emit){
  // Spielstände aus der ersten Ausgabe können die Hülse nach dem
  // Schliessen des Verschlusses enthalten. Auch diese Einträge bedienen.
  for(let i=0;i<w.events.length;){
    if(w.events[i].time>time+eps){i++;continue;}
    emit(w.events.splice(i,1)[0]);
  }
}
function activate(w,g,t,emit){
  const id=g.id;
  if(id==='pump'){
    w.ready=t+.43;
    emit(event(id,t,'shove','R','melee'));
    return;
  }
  if(id==='dual'){select(w,'pistol',t);return;}
  if(id==='revolver'&&(!g.mag||g.alt))return;
  const duration=id==='pistol'?.63:id==='revolver'?.22:.13;
  const action=id==='pistol'?'suppressor':id==='revolver'?'cock':'mode';
  w.mode={id,start:t,duration,previous:g.alt};
  w.ready=t+duration; g.alt=!g.alt;
  w.burst=0; w.buffer=-1;
  emit(event(id,t,action));
  if(id==='pistol')schedule(w,id,t+.53,'lock');
}
// Uneingesetzte Reserve bleibt bei jedem Abbruch vollständig im Inventar.
// Eine Patrone oder ein Magazin wechselt den Besitzer erst beim Einrasten.
function beginReload(w,g,t){
  const {id,mag,left}=g, spec=weaponSpec(w,g);
  if(!g.reserve||mag>=spec.cap&&(id!=='dual'||left>=12))return;
  const empty=!mag||(id==='dual'&&!left);
  let duration=empty?spec.empty:spec.tactical, marks=[];
  function magazine(start,len,side,isEmpty){
    for(const [frac,action] of [[.1,'grip'],[.2,'unlatch'],[.32,'out'],[.618,'insert'],[.69,'lock'],[.84,'slide']]){
      if(action!=='slide'||isEmpty)marks.push([start+frac*len,action,side]);
    }
  }
  if(id==='pump'){
    const n=Math.min(spec.cap-mag,g.reserve);
    duration=.33+n*.46+.32;
    marks.push([.12,'open'],[.33,'grip']);
    for(let i=1;i<=n;i++)marks.push([.33+.46*i,'shell']);
    marks.push([duration-.14,'lock']);
  }else if(id==='bow'){
    marks=[[.12,'grip'],[.29,'string'],[.74,'lock'],[.99,'insert']].map(([v,k])=>[v*(duration/GUNS.bow.empty),k]);
  }else if(id==='revolver'){
    marks=[[.1,'grip'],[.19,'open'],[.31,'eject'],[.55,'insert'],[.65,'lock'],[.84,'slide']].map(([v,k])=>[v*duration,k]);
  }else if(id==='dual'){
    magazine(0,duration*.5,'R',!mag);
    magazine(duration*.5,duration*.5,'L',!left);
  }else magazine(0,duration,'R',!mag);
  marks.push([duration,'ready']);
  w.reload={id,start:t,duration,marks,at:0,empty,initial:mag,initialLeft:left,closing:false};
  resetTrigger(w);
}
function processReload(w,g,t,emit){
  const r=w.reload;
  while(r&&r.at<r.marks.length&&r.start+r.marks[r.at][0]<=t+eps){
    const [offset,action,hand='R']=r.marks[r.at++],time=r.start+offset;
    if(action==='eject'){
      for(let i=0;i<g.spent;i++)emit({...event(g.id,time,'eject',hand,'case'),index:i});
      g.spent=0;
    }
    if(action==='shell'){g.mag++;g.reserve--;}
    if(action===(g.id==='bow'?'insert':'lock')&&g.id!=='pump'){
      const key=hand==='L'?'left':'mag',n=Math.min(GUNS[g.id].cap-g[key],g.reserve);
      g[key]+=n; g.reserve-=n;
    }
    if(action==='ready')w.reload=null;
    const empty=!(hand==='L'?r.initialLeft:r.initial);
    emit({...event(g.id,time,action,hand),empty,variant:weaponSpec(w,g).id?w.variant:null});
  }
}
function shoot(s,g,time,emit){
  const {p,w}=s,{id}=g, spec=weaponSpec(w,g), serial=++w.serial;
  let hand='R';
  if(id==='dual'){
    hand=(!g.mag||g.turn==='L'&&g.left)?'L':'R';
    g.turn=hand==='L'?'R':'L';
  }
  const key=hand==='L'?'left':'mag',last=--g[key]===0;
  const suppress=id==='pistol'&&g.alt, cocked=id==='revolver'&&g.alt;
  const action=suppress?'silenced':id==='bow'?'bolt':cocked?'cocked':last?'last':'fire';
  if(id==='revolver'){g.spent++;g.alt=false;}
  if(id==='mp'||id==='carbine'||id==='dual')w.chain=(time-w.last<spec.rate+.052)?w.chain+1:1;
  else w.chain=1;
  const kick=weaponKick(s);
  w.last=time;
  const sustained=clamp((w.chain-3)/11);
  const focus=cocked?0:id==='pump'?1-.16*w.aim:(1-.93*w.aim)*(id==='rifle'?1-.78*smooth(w.focus):1);
  const spread=spec.spread*focus*(1+sustained*1.65)*(p.crouch?.73:1)*(1+Math.min(1,p.speed*.15||0));
  const origin=muzzle(s,hand),seed=(Math.imul(serial,1664525)+1013904223)>>>0;
  const drift=breath(s);
  const shot={...event(id,time,action,hand,'shot'),serial,origin,
    yaw:p.yaw+drift.yaw+sustained*.011,pitch:p.pitch+kick+drift.pitch+sustained*.018,seed,spread,damage:spec.damage,
    pellets:spec.pellets,range:spec.range,silent:suppress||id==='bow',last,variant:spec.id?w.variant:null};
  g.count++; g.fireAt=time+spec.rate;
  w.pulses.push({time,hand,seed,serial,last,suppress,cocked});
  if(w.pulses.length>8)w.pulses.shift();
  if(id==='pump'){
    schedule(w,id,time+.23,'pumpBack');
    schedule(w,id,time+.41,'eject',hand,'case');
    schedule(w,id,time+.62,'pumpForward');
  }else if(id==='rifle'){
    for(const [delay,k] of [[.19,'boltLift'],[.35,'boltBack'],[.59,'boltForward'],[.84,'boltClose']])schedule(w,id,time+delay,k);
    schedule(w,id,time+.425,'eject',hand,'case');
  }else if(id==='bow'){
    w.queuedReload=true;
  }else if(id!=='revolver'){
    schedule(w,id,time+.016,'eject',hand,'case');
    if(last)schedule(w,id,time+.048,'slide',hand);
  }
  if(w.burst>0)w.burst--;
  emit(shot);
}
export function updateWeapons(s,input,dt,emit=()=>{}){
  const {w,t}=s,g=current(w),{id}=g, spec=weaponSpec(w,g);
  const blocked=!!input.blocked||!!s.held||!!(s.pose&&s.pose.start+s.pose.duration>t);
  const run=!!input.sprint&&!input.aim&&!input.fire;
  w.sprint+=(+run-w.sprint)*(1-Math.exp(-dt*12));
  w.near+=(clamp((input.near||0)+(spec.reach-GUNS[id].reach)*1.6*(input.near?1:0))-w.near)*(1-Math.exp(-dt*22));
  if(w.mode&&t>=w.mode.start+w.mode.duration)w.mode=null;
  const scope=id==='rifle'||id==='bow';
  const aim=input.aim&&!blocked&&!run&&id!=='dual'&&!w.reload&&(t>=w.ready||scope&&w.mode)&&w.near<.52;
  w.aim=clamp(w.aim+(aim?1:-1.24)*dt/spec.ads);
  w.reducedMotion=!!input.motion;
  w.impulse=clamp(input.impulse??0);
  w.optic=clamp((w.optic??+g.alt)+(scope&&g.alt?1:-1)*dt/.235);
  const steady=id==='rifle'&&aim&&g.alt&&s.p.ground!==false&&!(s.p.speed>.36);
  w.focus=clamp((w.focus||0)+(steady?1:-1.8)*dt/.38);
  service(w,t,emit);
  if(w.outgoing){
    const a=w.outgoing;
    a.aim=clamp(a.aim-dt*1.24/weaponSpec(w,a.gun).ads);
    a.drop=smooth((t-a.lower)/.105);
    if(t+eps>=w.draw){w.outgoing=null;w.pulses.length=0;}
  }
  if(blocked){cancelReload(w);return;}
  if(input.inspect||w.inspect)inspect(w,g,t,input,emit);
  processReload(w,g,t,emit);
  const press=!!input.pressed||(input.fire&&!w.held), heldBefore=w.held;
  w.held=!!input.fire;
  if(!w.held){
    w.dry=false;
    if(heldBefore&&id==='mp'&&w.chain>0&&!w.burst)emit(event(id,t,'spring'));
  }
  if(w.reload){
    const r=w.reload;
    if(id==='pump'&&press&&g.mag&&!r.closing){
      r.closing=true; r.duration=t-r.start+.32;
      r.marks.length=r.at;
      r.marks.push([r.duration-.14,'lock'],[r.duration,'ready']);
      w.buffer=t+.33;
    }else if(press&&r.start+r.duration-t<=.08)w.buffer=t+.082;
    return;
  }
  if(input.alt&&t>=w.ready&&t>=g.fireAt){activate(w,g,t,emit);return;}
  if(input.reload)w.queuedReload=true;
  if(w.queuedReload&&t>=w.ready){
    const mechanism=id==='pump'||id==='rifle';
    const start=!g.count?0:mechanism?g.fireAt:g.fireAt-spec.rate+(id==='bow'?.055:.093);
    if(t+eps>=start){
      w.queuedReload=false;
      beginReload(w,g,t);
      if(w.reload)return;
    }
  }
  const automatic=id==='dual'||id==='mp'&&!g.alt||id==='carbine'&&g.alt;
  const ready=Math.max(g.fireAt,w.ready);
  if(press&&ready-t<=.08+eps)w.buffer=t+.082;
  if(run||t+eps<ready||!(w.buffer+eps>=t||w.burst>0||automatic&&input.fire))return;
  if(!g.mag&&!(id==='dual'&&g.left)){
    if(!w.dry){emit(event(id,t,'empty','R','dry')); w.dry=true;}
    w.burst=0; w.buffer=-1;
    if(g.reserve)beginReload(w,g,t);
    return;
  }
  const continuation=w.burst>0||automatic&&heldBefore;
  if(id==='mp'&&g.alt&&!w.burst)w.burst=Math.min(3,g.mag);
  // Den Rest bis zur nächsten festen Zeitscheibe nicht auf den Takt aufschlagen.
  const time=continuation&&t-ready<=dt+eps?Math.min(t,ready):t;
  w.buffer=-1;
  shoot(s,g,time,emit);
}
