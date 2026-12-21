import {wall,eyes,vec} from './space.js';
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
  dual:weapon('Doppel-Korrex',12,.111,.14,5,.19,1.92,2.28,37,.032,.66,'Abwechselnd feuern · einzeln über Platz 1'),
  double:weapon('Schlussstrich',2,.225,.22,11,.35,1.51,1.86,16,.063,.86,'Einzeln oder beide Läufe auf einmal',9),
  lmg:weapon('Dauerauftrag',60,.094,.31,4.6,.18,2.67,3.08,32,.024,.99,'Dauerfeuer oder Fünfersalve · geduckt abstützen'),
  lever:weapon('Nachtrag',7,.68,.19,6.6,.35,3.25,3.25,81,.011,.92,'Gezielt oder schnell aus der Hüfte repetieren'),
  compact:weapon('Kleingedrucktes',9,.175,.097,3.1,.135,1.01,1.26,31,.017,.49,'Einzelfeuer oder Doppelschuss'),
  paint:{...weapon('Blinddruck',6,.41,.15,2.7,.22,1.91,2.18,34,.012,.71,'Gezielt markieren oder Sprühkapsel zerplatzen lassen'),range:42},
  nail:{...weapon('Locher',15,.155,.17,2.1,.14,1.48,1.73,48,.009,.68,'Leise nageln oder Hochdruck · kostet zwei Nägel'),range:38},
  bar:{...weapon('Schlagzeile',1,.41,.15,0,.16,0,0,67,0,.73,'Querhieb oder schwerer Schlag von oben'),range:2.1},
  flare:{...weapon('Leuchtfeuer',1,1.08,.187,8,.36,1.24,1.48,28,.016,.57,'Blendblitz oder Leuchtsatz für die Umgebung'),range:38},
  rivet:{...weapon('Nietwerk',4,.676,.246,6.8,.4,1.71,2.07,84,.008,.87,'Einzelbolzen oder zwei Bolzen mit Durchschlag'),range:56},
  shield:{...weapon('Deckblatt',10,.27,.192,5.1,.22,1.77,2.02,32,.019,.63,'Schild heben oder senken · beim Schuss kurz offen'),range:49},
  air:{...weapon('Windstoss',5,.52,.19,3.9,.26,1.72,1.91,9,.027,.74,'Gezielt wegstossen oder Druck breit verteilen'),range:12},
  baton:{...weapon('Kurzschluss',4,.43,.15,0,.19,1.09,1.32,24,0,.71,'Betäuben oder mit zwei Zellen die Weste überwinden'),range:2.35}
});
// Die Seriennummer, das Magazin und der Platz im Inventar bleiben beim
// Umbau erhalten. Auch beim Wegstecken gilt die jeweils sichtbare Waffe.
export const VARIANTS=Object.freeze({
  prisma:{...GUNS.rifle,id:'rifle',name:'Prisma 7',damage:193,rate:1.32,kick:10,spread:.0018,reach:1.018,
    hint:'Prismenoptik · 3–6-fach, Hartkern, schwerer Verschluss'},
  kurier:{...GUNS.mp,id:'mp',name:'Kurier 17',damage:20,rate:.071,kick:1.48,spread:.012,reach:.81,
    hint:'Integrierter Dämpfer · leise Salven, weniger Einzelschaden'},
  match:{...GUNS.pistol,id:'pistol',name:'Korrex 9 · Präzision',kick:2.45,spread:.0065,rate:.235,reach:.695,
    hint:'Kompensator · weniger Rückstoss und Streuung, langsamere Schussfolge'},
  kurz:{...GUNS.mp,id:'mp',name:'Lettern 36 · Kurzlauf',ads:.105,reach:.641,spread:.022,
    hint:'Kurzlauf · schneller im Anschlag, mehr Streuung'},
  sturm:{...GUNS.carbine,id:'carbine',name:'Spalte 5 · Sturm',ads:.265,kick:2.1,spread:.0062,reach:.926,
    hint:'Mündungsbremse und Schulterpolster · ruhige Salven, langsamer im Anschlag'},
  sehne:{...GUNS.bow,id:'bow',name:'Falke · Schnellzug',rate:.90,empty:.90,tactical:.90,damage:102,
    hint:'Hebelspanner mit Umlenkrollen · schneller gespannt, weniger Schaden'}
});
export const loads={
  normal:['Standard','Gewohnte Wirkung und Reichweite.'],
  hard:['Hartkern','Durch dünne Bretter und Papier. Mehr Rückstoss, längere Schussabstände.'],
  soft:['Leuchtspur','Leiser Treffer markiert das Ziel sechs Sekunden. Weniger Schaden.']
};
export const takesLoad=id=>['pistol','compact','dual','mp','revolver','carbine','rifle','lmg','lever','shield'].includes(id);
export function variantFor(w,g=current(w)){
  const id=w.mods?.[g.id]?.variant??w.variant;
  return VARIANTS[id]?.id===g.id?id:null;
}
export function fitVariant(w,id){
  if(!Object.hasOwn(VARIANTS,id))return false;
  const previous=VARIANTS[w.variant]?.id,weapon=VARIANTS[id].id;
  w.mods??={};
  if(previous&&previous!==weapon&&w.mods[previous]?.variant===undefined)
    w.mods[previous]={...w.mods[previous],variant:w.variant};
  w.mods[weapon]={...w.mods[weapon],variant:id};
  w.variant=id;return true;
}
export function cartridge(w,g=current(w)){
  if(!takesLoad(g.id))return 'normal';
  if(variantFor(w,g)==='prisma')return 'hard';
  return w.mods?.[g.id]?.load||w.load||'normal';
}
// Handgelenk, Schulter und schwere Gurtwaffen kehren getrennt in den Anschlag zurück.
const zeiten={pistol:.1,compact:.092,revolver:.125,mp:.12,dual:.137,flare:.115,
  pump:.18,lever:.175,double:.165,rifle:.2,lmg:.217,shield:.21,bar:.14,baton:.11};
export function anschlag(w){
  const id=current(w).id,grip=w.mods?.[id]?.grip;
  return (zeiten[id]??.173)+(grip==='weight'?.007:grip==='rush'?-.006:0);
}
export function weaponSpec(w,g=current(w)){
  const b=VARIANTS[variantFor(w,g)]||GUNS[g.id],load=cartridge(w,g);
  const tune=w.mods?.[g.id]?.grip;
  const a=load==='normal'||b===VARIANTS.prisma?b:
    load==='hard'?{...b,rate:b.rate*1.14,kick:b.kick*1.27,spread:b.spread*1.08}:
    {...b,damage:Math.ceil(b.damage*.71),kick:b.kick*.81,range:b.range*.78};
  if((g.id==='bar'||g.id==='baton')&&(tune==='weight'||tune==='rush')){
    const k=tune==='weight'?1.14:.89;
    return {...a,damage:Math.round(a.damage*k),range:a.range*(tune==='weight'?.93:1.09)};
  }
  if(tune==='weight')return {...a,kick:a.kick*.78,spread:a.spread*.83,ads:a.ads*1.17,reach:a.reach+.025};
  if(tune==='rush')return {...a,ads:a.ads*.79,spread:a.spread*1.21,kick:a.kick*1.17,reach:a.reach-.019};
  return a;
}
const clamp=x=>Math.max(0,Math.min(1,x));
const eps=1e-7;
export function makeGun(id) {
  return {id,mag:GUNS[id].cap,left:id==='dual'?12:0,reserve:id==='bar'?0:id==='bow'?9:id==='double'?16:GUNS[id].cap*3,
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
  dual:[2.64,[.13,'grip','R'],[.45,'grip','L'],[.72,'grip','R']],
  double:[2.41,[.11,'grip'],[.32,'open'],[.59,'tick'],[.73,'latch']],
  lmg:[2.85,[.14,'grip'],[.32,'lid'],[.49,'belt'],[.72,'lock']],
  lever:[2.46,[.16,'grip'],[.4,'lever'],[.53,'spring'],[.72,'grip']],
  compact:[1.91,[.16,'grip'],[.35,'click'],[.63,'lock']],
  paint:[2.37,[.16,'grip'],[.39,'open'],[.53,'tick'],[.7,'latch']],
  nail:[2.24,[.15,'grip'],[.36,'valve'],[.58,'spring'],[.73,'grip']],
  bar:[2.17,[.12,'grip'],[.46,'tick'],[.76,'grip']],
  flare:[2.06,[.12,'grip'],[.31,'open'],[.68,'latch']],
  rivet:[2.57,[.09,'grip'],[.35,'boltBack'],[.61,'boltForward']],
  shield:[2.36,[.15,'grip'],[.34,'unlatch'],[.71,'lock']],
  air:[2.11,[.12,'grip'],[.46,'valve'],[.72,'tick']],
  baton:[1.77,[.14,'grip'],[.4,'tick'],[.74,'lock']]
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
  const spec=weaponSpec(weaponView(w)),u=clamp((t-w.last)/Math.min(.29,spec.settle+.032+(anschlag(weaponView(w))-.12)*.31));
  // Schulter und Handgelenk geben kurz nach, fangen den Hub ab und kehren
  // gedämpft zurück. Die Blickrichtung bleibt beim Loslassen unverändert.
  const spring=(.59+.52*smooth(u/.123))*(1-smooth((u-.11)/.89));
  const settle=Math.sin(u*7.8)*Math.exp(-u*2.1)*(1-u);
  return impulse*spec.kick*.0029*(1-.54*(w.brace||0))*(spring+.22*settle);
}
export function breath({w,t,p},reduced=w.reducedMotion){
  const v=weaponView(w);
  if(!v.aim||current(v).id!=='rifle'||reduced)return still;
  const amplitude=smooth(v.aim)*(1-.946*smooth(v.focus||0))*(p.crouch?.64:1)*(1-.73*(v.brace||0));
  return {yaw:amplitude*(.0024*Math.sin(1.31*t)+.00066*Math.sin(3.19*t)),
    pitch:amplitude*(.0037*Math.sin(1.76*t+.82)+.00083*Math.sin(2.83*t))};
}
export function zoom(w){
  const v=weaponView(w),g=current(v),optic=smooth(v.optic??+g.alt);
  const factor=g.id==='rifle'?(variantFor(v,g)==='prisma'?3+3*optic:2.4+2.4*optic):g.id==='bow'?1.85+1.45*optic:g.id==='dual'?1:1.29;
  return 1+(factor-1)*smooth(v.aim);
}
export function resetTrigger(w){
  if(w.inspect)delete w.inspect;
  if(w.swing)delete w.swing;
  if(w.contact)delete w.contact;
  w.held=false; w.dry=false; w.burst=0; w.buffer=-1; w.chain=0; w.queuedReload=false;
}
export function cancelReload(w){
  w.reload=null;
  resetTrigger(w);
}
function draw(w,t,previous){
  if(!w.outgoing||t>=w.draw){
    if(w.outgoing)w.pulses.length=0;
    const hold=previous.id==='pump'?.65:previous.id==='rifle'?.90:previous.id==='lever'?(previous.alt?.36:.59):previous.id==='bow'?.055:previous.id==='rivet'?.416:previous.id==='air'?.17:.097;
    const lower=Math.max(t,(w.pulses.at(-1)?.time??-10)+hold);
    w.outgoing={gun:previous,start:t,lower,aim:w.aim,focus:w.focus||0,
      optic:w.optic??+previous.alt,draw:w.draw,drop:0};
    w.draw=lower+.105;
  }
  cancelReload(w);w.brace=0;w.aim=0;w.focus=0;w.optic=+current(w).alt;w.mode=null;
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
export function maxReserve(id){
  return ({bow:15,double:24,bar:0})[id]??GUNS[id].cap*5;
}
export function supplies(w,practice=false){
  for(const g of w.slots)if(g&&g.id!=='bar'){
    const n=practice?(g.id==='bow'?8:g.id==='double'?16:GUNS[g.id].cap*3):maxReserve(g.id);
    g.reserve=Math.max(g.reserve,n);
  }
}
export function muzzle(s,hand='R'){
  const p=s.p,w=weaponView(s.w),g=current(w),sign=hand==='L'?-1:1;
  const f=weaponSpec(w,g).reach+(g.id==='pistol'&&g.alt?.15:0)-w.near*.31;
  const edge=(w.wallSide||0)*(1-w.aim);
  const side=(p.lean||0)+sign*(g.id==='dual'?.227:.161)*(1-w.aim)-edge*.105;
  const down=.159-.095*w.aim+.21*w.near+.115*w.sprint*(1-w.aim);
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
  if(id==='bar'||!g.reserve||mag>=spec.cap&&(id!=='dual'||left>=12))return;
  const empty=!mag||(id==='dual'&&!left);
  let duration=empty?spec.empty:spec.tactical, marks=[];
  function magazine(start,len,side,isEmpty){
    for(const [frac,action] of [[.1,'grip'],[.2,'unlatch'],[.32,'out'],[.618,'insert'],[.69,'lock'],[.84,'slide']]){
      if(action!=='slide'||isEmpty)marks.push([start+frac*len,action,side]);
    }
  }
  if(id==='flare'){
    marks=[[.1,'grip'],[.19,'open'],[.27,'eject'],[.52,'insert'],[.67,'lock'],[.83,'latch']].map(([n,k])=>[n*duration,k]);
  }else if(['baton','air'].includes(id)){
    marks=[[.09,'grip'],[.17,'unlatch'],[.28,'out'],[.58,'insert'],[.73,'lock'],[.87,id==='air'?'valve':'tick']].map(([n,k])=>[n*duration,k]);
  }else if(id==='double'){
    marks=[[.09,'grip'],[.2,'open'],[.32,'eject'],[.58,'insert'],[.68,'lock'],[.84,'latch']].map(([n,k])=>[n*duration,k]);
  }else if(id==='lever'){
    const n=Math.min(spec.cap-mag,g.reserve);
    duration=.31+n*.38+.28;
    marks=[[.13,'open'],[.29,'grip']];
    for(let i=1;i<=n;i++)marks.push([.31+.38*i,'shell']);
    marks.push([duration-.13,'latch']);
  }else if(id==='lmg'){
    marks=[[.07,'grip'],[.18,'lid'],[.34,'out'],[.53,'insert'],[.63,'belt'],[.76,'lock']];
    if(empty)marks.push([.89,'boltBack'],[.938,'boltForward']);
    marks=marks.map(([n,k])=>[n*duration,k]);
  }else if(id==='paint'||id==='nail'){
    marks=[[.08,'grip'],[.19,'open'],[.31,'out'],[.58,'insert'],[.7,'lock'],[.845,id==='paint'?'latch':'valve']].map(([n,k])=>[n*duration,k]);
  }else if(id==='pump'){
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
const clips=new Set(['pistol','dual','mp','carbine','compact','rifle','shield','rivet']);
export const usesMagazine=id=>clips.has(id);
// Ein zweiter Impuls vor dem Entriegeln beschleunigt den noch offenen Weg.
// Zeitleiste und Handpose behalten dabei die schon erreichte Phase.
function fastReload(w,g,t,emit){
  const r=w.reload;
  if(!r||r.fast||!clips.has(g.id)||t-r.start>.27||t-r.start<.035||
    r.at>1||!r.initial||g.id==='dual'&&!r.initialLeft)return;
  const factor=.68;
  r.fast=true;
  r.start=t-(t-r.start)*factor;
  r.duration*=factor;
  for(const mark of r.marks)mark[0]*=factor;
  emit({type:'hint',text:'Schnellwechsel · Restmagazin fällt'});
}
function processReload(w,g,t,emit){
  const r=w.reload;
  while(r&&r.at<r.marks.length&&r.start+r.marks[r.at][0]<=t+eps){
    const [offset,action,hand='R']=r.marks[r.at++],time=r.start+offset;
    if(action==='eject'){
      for(let i=0;i<g.spent;i++)emit({...event(g.id,time,'eject',hand,'case'),index:i});
      g.spent=0;
    }
    if(action==='out'&&clips.has(g.id)){
      const key=hand==='L'?'left':'mag',remaining=g[key];
      if(!remaining||r.fast){
        g[key]=0;
        emit({type:'spentMag',id:g.id,remaining,hand,time});
      }
    }
    if(action==='shell'){g.mag++;g.reserve--;}
    if(action===(g.id==='bow'?'insert':'lock')&&g.id!=='pump'&&g.id!=='lever'){
      const key=hand==='L'?'left':'mag',n=Math.min(GUNS[g.id].cap-g[key],g.reserve);
      g[key]+=n; g.reserve-=n;
    }
    if(action==='ready')w.reload=null;
    const empty=!(hand==='L'?r.initialLeft:r.initial);
    emit({...event(g.id,time,action,hand),empty,variant:variantFor(w,g)});
  }
}
function shoot(s,g,time,emit){
  const {p,w}=s,{id}=g, spec=weaponSpec(w,g), serial=++w.serial;
  let hand='R';
  if(id==='dual'){
    hand=(!g.mag||g.turn==='L'&&g.left)?'L':'R';
    g.turn=hand==='L'?'R':'L';
  }
  const key=hand==='L'?'left':'mag';
  const dualLoad=id==='double'||id==='nail'||id==='rivet'||id==='baton';
  const paired=dualLoad&&g.alt&&g.mag>=2;
  const alt=dualLoad?paired:g.alt;
  const cost=id==='bar'?0:paired?2:1;
  g[key]-=cost;
  const last=g[key]===0;
  const load=cartridge(w,g),suppress=id==='pistol'&&g.alt||id==='mp'&&variantFor(w,g)==='kurier'||load==='soft', cocked=id==='revolver'&&g.alt;
  const action=suppress?'silenced':id==='bow'?'bolt':cocked?'cocked':id==='double'&&paired?'both':last?'last':'fire';
  if(id==='revolver'){g.spent++;g.alt=false;}
  if(id==='double'||id==='flare')g.spent+=cost;
  if(id==='mp'||id==='carbine'||id==='dual'||id==='lmg'||id==='compact')w.chain=(time-w.last<spec.rate+.052)?w.chain+1:1;
  else w.chain=1;
  // Die Abweichung wird einmal auf der Simulationsuhr bestimmt. Der
  // Kameraimpuls und die reduzierte Bewegung sind reine Anzeigeoptionen.
  const kick=weaponKick(s,.5,false);
  w.last=time;
  const braced=(w.brace||0)>.65||id==='lmg'&&p.crouch&&p.ground!==false&&!(p.speed>.36);
  const sustained=clamp((w.chain-3)/11)*(braced?.32:1);
  const focus=cocked?0:spec.pellets>1?1-.16*w.aim:id==='lever'&&alt?2.15:
    (1-(id==='lmg'?.61:.93)*w.aim)*(id==='rifle'?1-.78*smooth(w.focus):1);
  const spread=spec.spread*focus*(1+sustained*1.65)*(braced?.48:p.crouch?.73:1)*(1+Math.min(1,p.speed*.15||0));
  const origin=muzzle(s,hand),seed=(Math.imul(serial,1664525)+1013904223)>>>0;
  const drift=breath(s,false);
  const damage=!alt?spec.damage:id==='bar'?Math.round(135*spec.damage/67):id==='nail'?97:id==='rivet'?157:id==='paint'?21:id==='baton'?Math.round(54*spec.damage/24):id==='air'?4:spec.damage;
  const shot={...event(id,time,action,hand,'shot'),serial,origin,alt,load,tuning:variantFor(w,g),
    yaw:p.yaw+drift.yaw+sustained*.011,pitch:p.pitch+kick+drift.pitch+sustained*.018,seed,spread,damage,
    pellets:spec.pellets*(id==='double'&&paired?2:1),range:id==='bar'&&alt?spec.range+.32:id==='air'&&alt?7.5:spec.range,
    silent:suppress||id==='baton'||id==='bow'||id==='paint'||id==='bar'||id==='nail'&&!alt,last,variant:variantFor(w,g)};
  g.count++;
  if(!['bar','baton','paint','air','bow'].includes(id)){
    g.heat=clamp(heatAt(g,time)+(id==='mp'||id==='lmg'?.082:id==='pistol'||id==='dual'||id==='shield'||id==='compact'?.185:.32)*cost);
    g.heatedAt=time;
  }
  if(id!=='bar'&&id!=='baton')g.fireAt=time+(id==='lever'&&alt?.425:id==='compact'&&w.burst===2?.084:id==='nail'&&alt?.291:spec.rate);
  w.pulses.push({time,hand,seed,serial,last,suppress,cocked,alt});
  if(w.pulses.length>8)w.pulses.shift();
  if(id==='pump'){
    schedule(w,id,time+.23,'pumpBack');
    schedule(w,id,time+.41,'eject',hand,'case');
    schedule(w,id,time+.62,'pumpForward');
  }else if(id==='rifle'){
    for(const [delay,k] of [[.19,'boltLift'],[.35,'boltBack'],[.59,'boltForward'],[.84,'boltClose']])schedule(w,id,time+delay,k);
    schedule(w,id,time+.425,'eject',hand,'case');
  }else if(id==='lever'){
    const duration=alt?.425:.68;
    schedule(w,id,time+duration*.28,'lever');
    schedule(w,id,time+duration*.481,'eject',hand,'case');
    schedule(w,id,time+duration*.8,'latch');
  }else if(id==='lmg'){
    schedule(w,id,time+.02,'eject',hand,'case');
    schedule(w,id,time+.054,'belt');
  }else if(id==='rivet'){
    schedule(w,id,time+.114,'boltBack');
    schedule(w,id,time+.284,'spring');
    schedule(w,id,time+.416,'boltForward');
  }else if(id==='air'){
    schedule(w,id,time+.17,'valve');
  }else if(id==='baton'||id==='flare'){
    // Der Akku bleibt im Griff. Die Signalhülse kommt erst beim Öffnen heraus.
  }else if(id==='paint'){
    schedule(w,id,time+.145,'tick');
  }else if(id==='nail'){
    schedule(w,id,time+(alt?.169:.088),'valve');
  }else if(id==='bow'){
    w.queuedReload=true;
  }else if(id!=='revolver'&&id!=='double'&&id!=='bar'){
    schedule(w,id,time+.016,'eject',hand,'case');
    if(last)schedule(w,id,time+.048,'slide',hand);
  }
  if(w.burst>0)w.burst--;
  emit(shot);
}
export const heatAt=(g,t)=>clamp((g.heat||0)-Math.max(0,t-(g.heatedAt??t))*.125);
export function support(s){
  const p=s.p;
  if(!s.flags||p.motion||!p.ground||p.speed>.32||Math.abs(p.pitch)>.61||
     ['bar','baton','shield','dual'].includes(current(s.w).id))return false;
  const eye=eyes(p),forward=vec(p.yaw),height=p.crouch?.46:.79;
  const ledge=wall(s,{...eye,y:eye.y-height},forward,1.09);
  const b=ledge.body;
  if(!b||b.gate||b.floor||b.mat==='glass')return false;
  const top=b.high??b.y+b.h*.5;
  if(!(top>eye.y-height-.02&&top<eye.y-.086))return false;
  return !wall(s,eye,vec(p.yaw,p.pitch),Math.min(1.36,ledge.d+.235)).body;
}
function dirt(s,dt){
  const {w,p}=s,walk=clamp((p.speed||0)/3);
  const wet=!s.op&&p.z>=66||s.op==='port'||s.op==='tower'&&p.y>16||s.op==='tunnel'&&p.y<.1;
  if(wet||w.rain)w.rain=clamp((w.rain||0)+(wet?.39:-.052)*dt);
  if(walk||w.dust)w.dust=clamp((w.dust||0)+dt*(wet?-.21:.049*walk*(p.crouch?2:1)));
  if(s.sole?.steps||current(w).id==='paint'&&s.t-w.last<.52)w.inkStain=clamp((w.inkStain||0)+dt*.8);
  else if(w.inkStain&&wet)w.inkStain=clamp(w.inkStain-dt*.16);
}
export function updateWeapons(s,input,dt,emit=()=>{}){
  const {w,t}=s,g=current(w),{id}=g, spec=weaponSpec(w,g);
  const blocked=!!input.blocked||!!s.held||!!(s.pose&&s.pose.start+s.pose.duration>t);
  const run=!!input.sprint&&!input.aim&&!input.fire&&!input.pressed&&!(w.lowerUntil>=t);
  w.sprint+=(+run-w.sprint)*(1-Math.exp(-dt*(run?12:3.8/anschlag(w))));
  if(!run&&w.sprint<.025)w.sprint=0;
  if(input.cancel||input.inputLocked){resetTrigger(w);input={...input,pressed:false,fire:false};}
  if(input.reload||input.alt)w.buffer=-1;
  w.near+=(clamp((input.near||0)+(spec.reach-GUNS[id].reach)*1.6*(input.near?1:0))-w.near)*(1-Math.exp(-dt*22));
  if(w.mode&&t>=w.mode.start+w.mode.duration)w.mode=null;
  const scope=id==='rifle'||id==='bow';
  const aim=input.aim&&!blocked&&!run&&id!=='dual'&&id!=='bar'&&!(id==='lever'&&g.alt)&&!w.reload&&(t>=w.ready||scope&&w.mode)&&w.near<.52;
  w.aim=clamp(w.aim+(aim?1:-1.24)*(input.aimDt??dt)/spec.ads);
  const rest=aim&&w.aim>.55&&support(s);
  w.brace=clamp((w.brace||0)+(rest?1:-2)*dt/.21);
  dirt(s,dt);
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
  if(w.contact){
    const a=w.contact,hitAt=a.start+a.duration*.34;
    if(!a.hit&&t+eps>=hitAt){a.hit=true;shoot(s,g,hitAt,emit);}
    if(t+eps>=a.start+a.duration)delete w.contact;
  }
  if(w.swing){
    const a=w.swing,contact=a.start+a.duration*.34;
    if(!a.hit&&t+eps>=contact){a.hit=true;shoot(s,g,contact,emit);}
    if(t+eps>=a.start+a.duration)delete w.swing;
  }
  if(input.inspect||w.inspect)inspect(w,g,t,input,emit);
  if(input.reload)fastReload(w,g,t,emit);
  processReload(w,g,t,emit);
  const press=!!input.pressed||(input.fire&&!w.held), heldBefore=w.held;
  w.held=!!input.fire;
  if(!w.held){
    w.dry=false;
    if(heldBefore&&id==='mp'&&w.chain>0&&!w.burst)emit(event(id,t,'spring'));
  }
  if(w.reload){
    const r=w.reload;
    if((id==='pump'||id==='lever')&&press&&g.mag&&!r.closing){
      const close=id==='lever'?.28:.32;
      r.closing=true; r.duration=t-r.start+close;
      r.marks.length=r.at;
      r.marks.push([r.duration-.14,id==='lever'?'latch':'lock'],[r.duration,'ready']);
      w.buffer=t+close+.01;
    }else if(press&&r.start+r.duration-t<=.08)w.buffer=t+.082;
    return;
  }
  if(input.alt&&t>=w.ready&&t>=g.fireAt){activate(w,g,t,emit);return;}
  if(input.reload)w.queuedReload=true;
  if(w.queuedReload&&t>=w.ready){
    const mechanism=id==='pump'||id==='rifle'||id==='lever'||id==='nail'||id==='paint'||id==='double'||id==='rivet'||id==='baton'||id==='flare';
    const start=!g.count?0:mechanism?g.fireAt:g.fireAt-spec.rate+(id==='bow'?.055:.093);
    if(t+eps>=start){
      w.queuedReload=false;
      beginReload(w,g,t);
      if(w.reload)return;
    }
  }
  const automatic=id==='dual'||(id==='mp'||id==='lmg')&&!g.alt||id==='carbine'&&g.alt||id==='nail'&&!g.alt||id==='bar'||id==='lever'&&g.alt;
  const ready=Math.max(g.fireAt,w.ready,w.lowerUntil??0);
  if(press&&(ready-t<=.08+eps||w.lowerUntil>=t&&ready-w.lowerUntil<=.08+eps))
    w.buffer=Math.max(t+.082,ready+.012);
  if(run||t+eps<ready||!(w.buffer+eps>=t||w.burst>0||automatic&&input.fire))return;
  if(!g.mag&&!(id==='dual'&&g.left)){
    if(!w.dry){emit(event(id,t,'empty','R','dry')); w.dry=true;}
    w.burst=0; w.buffer=-1;
    if(g.reserve)beginReload(w,g,t);
    return;
  }
  const continuation=w.burst>0||automatic&&heldBefore;
  if(g.alt&&!w.burst){
    const rounds=id==='mp'?3:id==='lmg'?5:id==='compact'?2:0;
    if(rounds)w.burst=Math.min(rounds,g.mag);
  }
  // Den Rest bis zur nächsten festen Zeitscheibe nicht auf den Takt aufschlagen.
  const time=continuation&&t-ready<=dt+eps?Math.min(t,ready):t;
  w.buffer=-1;
  if(id==='baton'){
    const alt=g.alt&&g.mag>=2,duration=alt?.62:.43;
    w.contact={start:time,duration,alt,hit:false};
    g.fireAt=time+duration;
    emit({...event(id,time,'swing'),alt});
    return;
  }
  if(id==='bar'){
    const duration=g.alt?.71:.41;
    w.swing={start:time,duration,alt:g.alt,hit:false};
    g.fireAt=time+duration;
    emit({...event(id,time,'swing'),alt:g.alt});
    return;
  }
  shoot(s,g,time,emit);
}
