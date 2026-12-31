import {anbau} from './werksausbau.js'
import {editions} from './extras.js'
// Meter. X nach Osten, Z nach Süden. Höhe der Interaktionspunkte ab Werkboden.
export const spots = {
  flare:[20.3,1.46,48.5], rivet:[54.97,1.47,11.63], shield:[96.39,5.99,23.64],
  flamer:[69.55,1.45,59.05], fern:[77.36,5.99,5.15],
  newspaper:[15.9,1.05,74], call:[15,1.276,65.84],
  dual:[7,1,56], med1:[6,1,54], bottle:[15.7,1.05,76], entrance:[19.75,1.25,32.5],
  mp:[18.2,1.05,28], ammo1:[16.9,1.05,28], bow:[30,2,28], hook:[29,2.5,26],
  roll:[14.5,1.12,22], ladder:[31,1.5,20.43], carbine:[49,5.95,18.95],
  rifle:[66.1,5.94,13.5], revolver:[72.9,6.12,15.3], power:[72.7,6.27,13.7],
  chair:[78,5.52,20], ashtray:[79.3,5.9,9], lock:[87.7,6.19,12],
  extinguisher:[82.4,6,17], table:[85,5.95,26], plate:[89,6,29], med2:[92,5.96,28],
  ted:[64.5,6,42], shotgun:[78,6,41], grenades:[85,1,57], med3:[83,1,57],
  conveyor:[72.3,1.12,51],
  stop:[43,1.25,33.5], swap:[51,1.28,34.12], ammo2:[37.38,1.04,46],
  bundle:[56,1.22,42.5], press:[36.8,1.1,55], start:[50.5,1.26,60],
  compact:[9.18,.1,47.66],bar:[20.71,1.196,59.78],nail:[53.27,1.486,11.67],
  lever:[78.47,5.989,8.89],mp5:[74.27,5.989,27.52],
  double:[89.5,5.989,40.51],lmg:[38.39,1.066,46.17],
  bottle2:[68.8,5.97,9], extinguisher2:[60.9,1.05,60], ammo3:[54,1,58],
};
export const patrols = [
  // [x,y,z, Aufgabe]
  [[17,0,55,'guard'],[12,0,51,'radio'],[22,0,39,'guard']],
  [[22,0,25,'guard'],[25,0,25,'guard'],[10,0,16,'radio'],[38,0,13,'guard'],[42,5,18,'sniper'],[57,5,18,'guard']],
  [[76,5,17,'guard'],[76,5,7,'radio'],[90,5,11,'sniper'],[82,5,24,'guard'],[94,5,19,'melee']],
  [[82,5,37,'guard'],[94,0,61,'radio'],[80,0,54,'guard'],[66,0,54,'shield'],[52,0,52,'melee'],[40,0,41,'guard']],
  [[42,0,57,'guard'],[56,0,62,'radio'],[60,5,38,'sniper'],[47,0,47,'melee'],[51,5,38,'boss']],
];
export const solids = [];
// Dieselben Abschnitte ergeben Handlauf und Körperkollision. Die Lücken liegen an der
// Leiter und an zwei nach unten offenen Übergabestellen für Material.
export const rails = [
  [24,6,29.85,6,5],[32.35,6,33,6,5],[29.85,4,29.85,6,5],[32.35,4,32.35,6,5],[24,10,29,10,5],[29,10,29,19.92,5],[33,6,33,16,5],
  [33,16,40,16,5],[42,16,64,16,5],[29,20,29.88,20,5],[32.3,20,64,20,5],
  [47,36,51.9,36,5],[57,36,64,36,5],[47,40,51,40,5],[53.4,40,64,40,5],[33,26,33,30,1]
];
const cut = v=>Math.max(0,Math.min(1,v));
const ease = v=>cut(v)**2*(3-2*cut(v));
export const SALVO = [
  {x:63.81,y:6.737,z:13.37,delay:1.99},
  {x:63.81,y:6.443,z:14.12,delay:2.09},
  {x:63.81,y:6.884,z:15.16,delay:2.19},
];
export const DEPART_AT = 6.65;
// Der Bote wechselt den Titel nach der ersten vollständigen Übergabe.
export const botenZeit=s=>s.flags.started?s.t-s.printAt-DEPART_AT:-1;
export function doppelanschlag(s){
 const phase=machineClock(s)%1.25
 return !s.flags.stopped&&(phase<.29||phase>=.46875&&phase<.82)
}
const movementTime={roll:1.21,conveyor:1.1,bundle:.51};
export function machineProgress(s,name) {
  if(!s.flags[name])return 0;
  const start=s[name+'At'];
  return Number.isFinite(start)?ease((s.t-start)/movementTime[name]):1;
}
export function machineClock(s) {
  if(s.flags.started)return (s.stopAt??0)+Math.max(0,s.t-s.printAt);
  return s.flags.stopped?(s.stopAt??0):s.t;
}
// Gleiche Kurve für die gedruckten Exemplare, den Ausgabearm und die Ladeluke.
// Abstand 0,32 s. Die Exemplare bleiben bis zur Abfahrt aufeinander liegen.
export const COPIES=5;
export const distribution=[
  [0,54,1.096,49],[.52,59.33,1.096,49],[.9,62.93,3.76,49],
  [2.64,81.64,3.76,49],[2.77,82.4,3.76,49.76],[4.43,82.4,3.76,68.97],
];
export function printedCopy(t,index){
  const age=(Number.isFinite(t)?t:-1)-index*.32;
  let a=distribution[0];
  for(const b of distribution.slice(1)){
    if(age<b[0]){
      const u=cut((age-a[0])/(b[0]-a[0]));
      return {x:a[1]+(b[1]-a[1])*u,y:a[2]+(b[2]-a[2])*u,z:a[3]+(b[3]-a[3])*u,
        pitch:Math.atan2(b[2]-a[2],b[1]-a[1]),turn:Math.PI*.5*ease((age-2.58)/.26),visible:age>=0,loaded:false};
    }
    a=b;
  }
  const drop=cut((age-a[0])/.42);
  return {x:a[1],y:a[2]-(a[2]-.962-index*.195)*drop*drop,z:a[3],pitch:0,turn:Math.PI*.5,visible:true,loaded:drop>=1};
}
// Sichtlinie, Körperkollision und Darstellung benutzen beim Öffnen dieselbe Uhr.
export function gateLift(s,name) {
  if(name==='swap')return s.flags.swap?ease((s.t-(s.bossAt??-3))/.63):0;
  if(name==='dispatch'){
    if(Number.isFinite(s.dispatchLift))return cut(s.dispatchLift);
    if(!s.flags.swap)return 1;
    const closedAt=t=>1-ease((t-(s.bossAt??-3)-.54)/1.15);
    if(!s.flags.bossDead)return closedAt(s.t);
    const start=closedAt(s.victoryAt??s.t);
    return start+(1-start)*ease((s.t-(s.victoryAt??-3))/.85);
  }
  if(name==='entry'&&s.flags.remoteEntry)return ease((s.t-s.remoteEntryAt)/.95);
  if(name==='staff')return s.flags.staff?ease((s.t-(s.crew?.gateAt??-2))/1.12):0;
  if(name==='crane')return s.hoist??(s.flags.crane?1:0);
  if(name==='lift')return s.flags.lift?ease((s.t-s.openAt)/.94):0;
  if(!s.flags[name])return 0;
  const start=name==='entry'?s.entryAt:name==='plate'?s.plateAt:name==='lock'?s.unlockedAt:
    name==='side'?s.sideAt:name==='started'?s.printAt:name==='ted'?s.grateAt:name==='service'?s.serviceAt:s.actionAt?.[name];
  if(!Number.isFinite(start))return 1;
  const q=Math.max(0,Math.min(1,(s.t-start)/(name==='entry'?.95:.58)));
  return q*q*(3-2*q);
}
export const ramps = [
  // Bounds, axis, height at min, height at max.
  [12,24,6,10,'x',0,5], [37,47,36,40,'x',0,5], [91,97,46,58,'z',5,0],
  [26,28,26,30,'x',0,1], [16,28,.76,3.51,'x',0,5],
];
export const decks = [
  [100,115,12,32,5],[100,115,32,46,5],
  [28,33.7,.4,4,5], [29.85,32.35,4,6,5], [24,33,6,10,5], [29,33,10,16,5], [29,64,16,20,5], [28,33,26,30,1],
  [64,100,4,32,5], [64,100,32,46,5], [47,64,36,40,5], [51.9,57,32,36,5],
];
import {bahn} from './gueterzug.js'
import {karte,untergrund} from './swiss-karte.js'
import {hofBoden} from './werkhof-plan.js'
// Die Innenkarten verwenden negative Werte für fehlenden Boden. Huttwils
// Gelände hat einen eigenen Kartenrand und reicht unter die Bezugshöhe.
export function bodenImGebiet(s,x,z,y) {
  return s?.schwer142?.huttwil ? Number.isFinite(y)&&s.schwer142.fuss.inside(x,z) : y>=0
}
export function floorAt(x,z,y=0,s) {
  let h=unterbau53(x,z,y,s)
  if(s?.stege53?.length&&bodenImGebiet(s,x,z,h))for(const a of s.stege53)if(a.bis>s.t)for(const b of a.teile){
    if(b.high>h&&y>=b.high-.24&&x>=b.left-1e-8&&x<=b.right+1e-8&&z>=b.back-1e-8&&z<=b.front+1e-8)h=b.high
  }
  return h
}
function unterbau53(x,z,y,s) {
  if(s?.schwer142?.fuss)return s.schwer142.fuss.floorAt(x,z,y)
  if(s?.schwer142)return x>=0&&x<=104&&z>=0&&z<=170?0:-50
  if(s?.hof)return hofBoden(x,z,y,s.damage,s.hof)
  if(s?.sw)return untergrund(karte(s.op),x,z,y,false,s)
  if(s?.op){
    const map=editions[s.op];
    if(s.op==='zug'&&s.flags?.wagenAb&&z>bahn.kupplung){
      const versatz=s.wagenWeg||0
      return x>=0&&x<=map.width&&z>=bahn.kupplung+versatz&&z<=map.depth+versatz?0:-50
    }
    if(s.op==='sturm'&&x>33&&x<42&&y>=4.36&&Math.abs(z-12-(s.stegVersatz||0))<=2)return 5
    if(x<0||x>map.width||z<0||z>map.depth)return -50;
    // Die obere Kabine füllt nur die Lücke auf Etage 20. Darüber liegt
    // das durchgehende Dachdeck mit derselben Stufentoleranz wie unten.
    if(s.op==='tower'&&x>=26&&x<=32&&z<=5&&y>=10-.64&&y<15-.64)return 10;
    for(const [a,b,c,d,axis,lo,hi] of map.ramps){
      if(x<a||x>b||z<c||z>d)continue;
      const h=lo+(hi-lo)*(axis==='x'?(x-a)/(b-a):(z-c)/(d-c));
      if(y>=h-.64&&y<h+2.1)return h;
    }
    let floor=0;
    for(const [a,b,c,d,h] of map.decks)
      if(x>=a&&x<=b&&z>=c&&z<=d&&y>=h-.64)floor=Math.max(floor,h);
    return floor;
  }
  // Nur die Anbauten verschieben die bisherige Werkgrenze.
  if(x>=100&&x<=115){
    if(z>=32&&z<=66)return 0;
    if(z>=12&&z<32)return 5;
  }
  if(x>=2&&x<=43&&z>=84&&z<=98)return 0;
  const west=x>=.4&&x<4&&z>=40&&z<=64.5
  const north=z>=.4&&z<4&&x>=6&&x<=33.7
  if(!west&&!north&&(z<4||z>84||x<0||x>104||(z<66&&(x<4||x>100))))return -50;
  for (const [x0,x1,z0,z1,a,h0,h1] of ramps) {
    if (x>=x0 && x<=x1 && z>=z0 && z<=z1) {
      const top=h0+(h1-h0)*(a==='x'?(x-x0)/(x1-x0):(z-z0)/(z1-z0));
      if (y>top-0.64 || top-y<2.05) return top;
    }
  }
  if (x>=64 && z<=46) return 5;
  for (const [x0,x1,z0,z1,h] of decks) {
    if (x>=x0 && x<=x1 && z>=z0 && z<=z1 && y>=h-.64) return h;
  }
  return 0;
}

// Gemeinsame Baukörper für Sichtprüfung, Geschosse, Navigation und Geometrie.
// Keine zufälligen Hindernisse. Auch die beweglichen Deckungen haben zwei feste Endlagen.
function block(x,y,z,w,h,d,mat='metal',kind='wall',gate,requires) {
  const solid={x,y:y+h/2,z,w,h,d,mat,kind};
  if (gate) solid.gate=gate;
  if (requires) solid.requires=requires;
  solids.push(solid);return solid;
}
function wall(a,b,at,alongX,y=0,h=10,kind='brick',thick=.4,gate){
  block(alongX?(a+b)/2:at,y,alongX?at:(a+b)/2,alongX?b-a:thick,h,alongX?thick:b-a,
    ({brick:'tile',plaster:'tile',glass:'glass',wire:'metal',frost:'glass',partition:'wood'})[kind]||'metal',kind,gate);
}
const east=(a,b,z,...p)=>wall(a,b,z,true,...p), south=(a,b,x,...p)=>wall(a,b,x,false,...p);
const door=(fn,a,b,at,y,h,H,gate)=>{fn(a,b,at,y+h,H-h,'lintel');if(gate)fn(a,b,at,y,h,'gate',.31,gate);};
const prop=(kind,mat,x,z,w,h,d,y=0,gate,requires)=>block(x,y,z,w,h,d,mat,kind,gate,requires);
const desk=(x,z,w,d,y=0,kind='desk',h=.89)=>prop(kind,'wood',x,z,w,h,d,y);
const bobbin=(x,z,h=1.85,r=1.07)=>{
  const b=prop('roll','paper',x,z,r*2,h,r*2);
  b.damageId='r'+Math.round(x*10)+'z'+Math.round(z*10);
};
// Sitz, Pfosten und Oberlicht bleiben auch bei ausgeschlagenem Glas erhalten.
// Jede untere Scheibe hat ihren eigenen Eintrag im räumlichen Index.
function windowRun(key,a,b,at,wide,y,h,count,frost=false){
  const sill=y>0&&y<2?.079:1.071,clear=Math.min(1.66,h-sill-.46),step=(b-a)/count;
  const put=(u,base,length,height,kind,mat='metal',thickness=.143)=>{
    const part=block(wide?u:at,base,wide?at:u,wide?length:thickness,height,wide?thickness:length,mat,kind);
    part.frost=frost;
    return part;
  };
  for(let i=0;i<count;i++){
    const center=a+step*(i+.5),width=step-.088;
    const einstieg=key==='logeS'&&i===0
    if(!einstieg)put(center,y,width,sill,'sill');
    const pane=put(center,y+(einstieg?0:sill),width,clear+(einstieg?sill:0),'pane','glass',.042);
    if(einstieg)pane.dive=true
    pane.damageId=key+(i+1);
    if(key==='rampe'||key==='ost'||key==='steg')
      put(center,(key==='steg'?5:0)+1.245,width,.09,'guardBar','metal',.181);
    put(center,y+sill+clear,width,h-sill-clear,'transom','glass',.064);
  }
  for(let i=0;i<=count;i++)put(a+step*i,y,.088,h,'mullion');
}
const stack=(x,z,w,h,d)=>prop('stack','paper',x,z,w,h,d);

// Strasse, Kiosk, Hof, Loge.
anbau({east,south,door,prop,desk,bobbin,windowRun})
south(66,76,0,0,2.2,'wire'); south(82,84,0,0,2.2,'wire'); south(76,82,0,0,2.2,'gate',.22,'started'); south(66,84,104,0,2.2,'wire');
east(0,14,66,0,3.5,'wire'); east(25,34,66,0,3.5,'wire');
east(14,25,66,5.3,1.23,'lintel');
east(34,49,66,0,10,'brick'); east(59,64,66,0,10,'brick'); door(east,49,59,66,0,5.7,10,'started');
east(64,100,66,0,1.1,'plaster');
east(64,72,66,1.1,4.2,'glass'); windowRun('rampe',72,80,66,true,1.1,4.2,3); east(80,81.34,66,1.1,4.2,'glass');
east(83.46,89,66,1.1,4.2,'glass'); windowRun('ost',89,97,66,true,1.1,4.2,3); east(97,100,66,1.1,4.2,'glass');
east(81.34,83.46,66,1.1,2.1,'glass'); east(81.34,83.46,66,4.34,.96,'glass'); east(64,100,66,5.3,4.7,'plaster');
east(100,101,66,0,3.5,'plaster');door(east,101,103.5,66,0,2.61,3.5,'staff');east(103.5,115,66,0,3.5,'plaster');
// Tour 17 steht hinter den Tramgleisen ausserhalb von Dianas Fahrkurve.
prop('botenstand','metal',72,82,3.4,2.42,1.8)
// Alte Botenkammer mit niedriger Aktenrutsche. Die zweite Öffnung ist
// auch aus dem Hof nur geduckt begehbar. Beide Wege bleiben freiwillig.
south(4,42.6,4);south(42.6,44.5,4,1.34,8.66,'lintel');south(44.5,59.9,4)
south(59.9,62.1,4,2.48,7.52,'lintel');south(62.1,66,4);door(south,51.7,54.1,100,0,2.65,10)
south(54.1,60.5,100);door(south,60.5,62.9,100,0,2.65,10);south(62.9,66,100)
// Personalanbau, Ostseite. Alle Tischplatten und Kabinen sind echte Deckung.
south(46,66,115,0,3.5,'plaster')
for(const z of [51,55,60])east(104,115,z,0,3.5,'partition',.18)
for(const [a,b,m] of [[46,51,49],[51,55,53],[55,60,57.4],[60,66,62.6]]){
 south(a,m-.93,104,0,3.5,'plaster',.18);door(south,m-.93,m+.93,104,0,2.43,3.5)
 south(m+.93,b,104,0,3.5,'plaster',.18)
}
for(const [x,z,w,h,d,mat] of [
 [110.3,47.02,7.4,.94,1.1,'wood'],[114.23,49.1,.86,2.24,3.1,'metal'],
 [107.38,51.65,4.2,.87,.86,'tile'],[109.9,58.04,3.92,.82,1.19,'wood'],
 [109.87,56.91,3.39,.47,.36,'wood'],[109.87,59.19,3.39,.47,.36,'wood'],
 [114.14,57.7,1.14,2.07,3.43,'metal'],[109.63,64.31,4,.92,1.26,'wood'],
 [114.12,63,1.05,2.36,4.8,'metal'],[100.66,56.93,.8,2.16,3.43,'metal']
])prop('staffFurn',mat,x,z,w,h,d)
for(const z of [51.99,53.99])prop('staffFurn','tile',114.12,z,1.08,.77,.64)
south(51.1,52.12,112,0,2.04,'partition',.1);east(112,115,53,0,2.04,'partition',.1)

south(40,64.5,.4,0,3.45,'brick',.24)
east(.4,4,40,0,3.45,'brick',.24);east(.4,4,64.5,0,3.45,'brick',.24)
prop('chute','metal',3.1,43.55,1.8,.3,1.9,1.34)
east(2.2,4,42.6,0,1.34,'partition',.1);east(2.2,4,44.5,0,1.34,'partition',.1)
// Retusche mit Aussentreppe zum Nordsteg. Der Dachweg führt in
// dieselbe Halle zurück, ohne die Redaktion zu umgehen.
east(4,9,4);east(9,11.4,4,2.48,7.52,'lintel');east(11.4,29.85,4)
east(29.85,32.35,4,0,5);east(29.85,32.35,4,7.48,2.52,'lintel');east(32.35,100,4)
east(6,16,.4,0,3.5,'brick',.24);south(.4,4,6,0,3.5,'brick',.24)
south(.4,4,33.7,0,6.3,'brick',.24);east(28,33.7,.4,0,6.3,'brick',.24)
east(28,33.7,.4,6.3,1.36,'wire',.12);south(.4,4,33.7,6.3,1.36,'wire',.12)
prop('recordDesk','wood',1.14,51.54,.88,.96,1.88)
prop('recordDesk','wood',7.79,1.08,1.86,.96,.89)
prop('parcels','paper',1.1,55,.96,1.12,2.05).penetrable=true
prop('parcels','paper',1.1,57.36,.96,1.28,1.36).penetrable=true
prop('parcels','paper',13.51,1.05,2,1.2,.92).penetrable=true
south(32,66,34,0,3.5); south(32,66,34,3.5,4,'glass'); south(32,66,34,7.5,2.5);
prop('kiosk','wood',13,74.5,4.55,3.25,5);
desk(15.62,74.5,.72,4.95,0,'counter',1.01);
prop('button','metal',15,65.48,.52,1.48,.56);
east(5,13,46,0,3.5,'plaster'); south(46,59,5,0,3.5,'plaster');
east(5,8,59,0,3.5,'plaster'); east(11,13,59,0,3.5,'plaster');
windowRun('logeN',46,50,13,false,0,3.5,2,true); windowRun('logeS',54,59,13,false,0,3.5,2,true);
desk(6.68,55.2,1.95,3.2,0,'desk',.94);
prop('locker','metal',9,46.67,3.7,2.15,.93);
prop('pillar','metal',19,39,.49,5.8,.49);
prop('pillar','metal',30,39,.49,5.8,.49);
bobbin(10,39,2.5); bobbin(12,40); bobbin(13,38,2.5); bobbin(16,43,1.3);
stack(21,48,3.2,1.36,2.37); stack(20,59,2.8,1.08,2.25);
prop('skip','metal',30,52,3,1.78,5);
Object.assign(prop('kipptisch','wood',29.2,63,4.45,1.08,.68),{damageId:'hoftisch',fall:-1,sweepZ:1.08});
prop('barricade','metal',33,80.5,.68,1.04,3.5);
prop('barricade','metal',63,80.5,.68,1.04,3.5);

// Querwände samt Rollenannahme, Nebenpforte, Redaktionstür und Plattenschleuse.
east(4,20,32); east(27,45,32); east(49,64,32); door(east,20,27,32,0,5.35,10,'entry'); door(east,45,49,32,0,3.5,10,'side');
south(4,32,64,0,5,'plaster'); south(4,16,64,5,5,'glass'); windowRun('steg',20,28,64,false,5,5,3); south(28,32,64,5,5,'glass'); door(south,16,20,64,5,3.4,5);
east(64,74.5,32,5,5,'plaster'); door(east,74.5,77.5,32,5,3.15,5,'service'); east(77.5,86,32,5,5,'plaster'); east(92,100,32,5,5,'plaster'); door(east,86,92,32,5,3.45,5,'plate');
south(32,46,64,0,5,'plaster'); south(32,36,64,5,5,'plaster'); south(40,46,64,5,5,'plaster'); door(south,36,40,64,5,3.1,5,'ted');
// Über der Maschinenlinie und vor der Ladeluke bleiben echte Durchlässe auf Y 3,2–4,34.
south(46,47.86,64,0,10,'plaster'); south(50.14,52,64,0,10,'plaster');
south(47.86,50.14,64,0,3.2,'plaster'); south(47.86,50.14,64,4.34,5.66,'plaster'); south(57,66,64,0,10,'plaster'); door(south,52,57,64,0,5,10,'dispatch');
east(64,91,46,0,10,'plaster'); east(97,100,46,0,10,'plaster'); door(east,91,97,46,5,3.7,5); east(91,97,46,0,4.72,'plaster');

// Rotation. Die beiden Druckstrassen sind bis auf die Schmierstände geschlossen.
prop('offset','metal',26,13.1,21,4.45,4.1); prop('offset','metal',47.2,24.5,25.3,4.45,4.6);
prop('tower','metal',51,29,6,7.25,3.55);
prop('rollLoose','paper',14,20.5,2.35,2.35,3.2,0,'roll');
prop('rollLanded','paper',23,20.5,2.35,2.35,3.2,0,null,'roll');
bobbin(7,26,3.5); bobbin(9.3,26,1.6); bobbin(7.2,23.4,1.6);
bobbin(42,8,2.6); bobbin(44.3,8); bobbin(46.5,8,1.34);
stack(54,11,4,1.37,2.2);
prop('cart','metal',17.5,28,3.08,.98,1.36);
prop('cart','metal',30.05,28,2.3,.93,1.13,1);
prop('cart','metal',49,19.19,2.9,.88,1.11,5);
for (const [x,z] of [[30,9],[32,14],[38,19.6],[49,16.4],[61,19.6],[47.55,36.45],[57.8,39.5]])
  prop('pillar','metal',x,z,.36,4.8,.36);
// Die Stege zeichnet world.js direkt aus decks. space.js verwendet dieselben Flächen für Strahlen.

// Redaktion: Küche im Norden, über Eck verlaufende Glastrennung, Archiv und Labor.
east(64,69,11,5,4.92,'partition',.19); windowRun('kueche',72,80,11,true,5,4.92,3,true);
south(4,7,80,5,4.92,'partition',.2); south(10,11,80,5,4.92,'partition',.2);
desk(73.5,4.95,10,1.3,5,'coffee'); desk(68.8,8.84,2.6,1,5); desk(78.7,8.8,1.94,1.17,5);
desk(66.1,13.55,2.5,1,5);
prop('copier','metal',72.95,14.68,1.62,1.06,2.2,5);
desk(75.9,20.86,3.69,1.61,5,'newsroom'); desk(70,24.6,1.61,4.7,5,'newsroom');
desk(76,27,4.65,1.6,5,'newsroom'); desk(96,23.3,2.9,1.55,5,'newsroom');
east(83,88,12,5,4.95,'partition',.21); east(91,100,12,5,4.95,'partition',.21);
south(4,12,83,5,4.95,'frost',.19); door(east,88,91,12,5,2.51,4.95,'lock');
prop('archive','wood',86,7.83,.9,2.3,3.7,5); prop('archive','wood',93,7.7,.95,2.3,4.2,5);
prop('archive','wood',97.4,8,.95,2.3,4.2,5);
// Hinter der Redaktion kann Martin durch die gläserne Bürofront ins
// Labor. Der Durchgang endet vor dem Leuchttisch und keiner Entscheidung.
south(22,23,81,5,4.95,'glass',.12);south(28,32,81,5,4.95,'glass',.12)
for(const z of [23,25.5,28])prop('mullion','metal',81,z,.18,4.94,.16,5)
for(const [i,z] of [24.25,26.75].entries())
 Object.assign(prop('pane','glass',81,z,.048,4.94,2.34,5),{damageId:'leiterGlas'+i,dive:true})
 east(83,88,20,5,4.95,'frost',.17);
for(let i=0;i<6;i++) prop('skew','glass',81.15+i/3,21.85-i/3,.34,4.95,.34,5);
east(92,94,20,5,4.95,'frost',.17); south(20,25,94,5,4.95,'partition',.19);
south(28,32,94,5,4.95,'partition',.19);
desk(85,26,3.3,1.8,5,'lightbox',.91); desk(89.1,29.3,2.26,1.25,5,'dryer',.94);
desk(92.16,28.33,1.8,1,5,'desk',.89);
prop('locker','metal',70,32.79,7,2.2,.91,5); prop('locker','metal',76,44.85,8.4,2.2,1,5);
prop('cart','metal',78,41,2.65,.93,1.3,5); desk(89.5,39,1.18,4.3,5,'desk');
prop('archive','wood',71,38,1.1,2.41,4.4,5);

// Geschlossene Maschinenwarte über Turm 02. Der Zugang liegt an der
// Nordkante der Versandgalerie. Seitliche Brüstungen enden am Mauerwerk.
south(32,36,51.9,5,5,'plaster',.2);south(32,36,57,5,5,'plaster',.2);
east(51.9,52.8,36,5,5,'plaster',.2);east(55.7,57,36,5,5,'plaster',.2);
door(east,52.8,55.7,36,5,2.72,5,'swap');
prop('console','metal',54.42,32.78,2.39,1.1,.9,5);
// Versand und Falzwerk. Hauptdurchlass bei Z 52–57, technische Galerie darüber.
prop('belt','metal',76.7,50,22.8,.82,1.8);
prop('bundleA','paper',77,50,3.13,1.71,1.77,.82,'conveyor');
prop('bundleB','paper',68,50,3.13,1.71,1.77,.82,null,'conveyor');
desk(84,57,4.13,1.57,0,'desk',.93);
// Zwei angebrochene Restpartien neben den Paletten, ausserhalb der Fahrspur.
bobbin(79.29,56.64,2.019,.894); bobbin(79.82,58.68,1.307,.943);
bobbin(57.39,54.81,2.11,.89); bobbin(57.26,56.91,1.45,.968);
stack(76,57,4,1.75,2.7); stack(69,60,3.7,1.35,3.6); stack(86,62,5,1.45,2.62);
prop('cart','metal',38,46,2.8,.93,1.3); prop('cart','metal',54,58,2.8,.93,1.3);
prop('belt','metal',58,49,10,.96,1.98);
prop('fold','metal',60,44,4,3.7,5); prop('fold','metal',44,52,3.5,3.24,5.9);
prop('baler','metal',35.65,55,2.75,3.6,5);
prop('console','metal',43,33.1,1.92,1.17,1.17);
prop('slot','metal',51,33.12,3.87,2.84,1.73);
prop('console','metal',50.5,60.43,1.78,1.13,1);
prop('console','metal',56,42.85,1.15,1.11,.86);
stack(40,62,3.83,1.7,2.2); stack(45.8,44,3.36,1.05,1.74); stack(60,55,2,1.6,2.65);

// Unterkante und Schattenwurf folgen derselben Leuchte. Die niedrigen Armaturen
// sitzen an der Loge und unter dem Vordach, die übrigen im Raster der Hallen.
export const lamps=[
  ['logenlicht',13.318,3.172,52,.32,.254,1.64,3.95],
  ['hoflicht',24.4,5.46,38.2,2.96,.244,.56,6.25],
  ['rolle',14,8.12,21.6,3.47,.204,.53,7.7],
  ['satz',78,8.12,14.3,3.47,.204,.53,4.98],
  ['falz',48,8.12,56.9,3.47,.204,.53,7.7],
  ['paket',78,8.12,56.3,3.47,.204,.53,7.7],
].map(([damageId,x,y,z,w,h,d,radius])=>{
  const b=prop('lamp','glass',x,z,w,h,d,y-h*.5);
  b.damageId=damageId;b.radius=radius;return b;
});
// Die Monitore stehen auf vorhandenen Tischen, die Farbtöpfe an der
// Vorderkante der jeweiligen Anlage. Ein Treffer öffnet nur den Aufsatz.
export const screens=solids.filter(b=>b.kind==='newsroom').map(({x,z,y,h},i)=>{
  const panel=prop('screen','glass',x,z,.947,.63,.23,y+h/2+.265)
  panel.damageId='bild'+i
  return panel
})
export const inkCans=[[22.8,15.405],[43.21,55.205],[59.84,46.755]].map(([x,z],i)=>{
  const can=prop('inkCan','metal',x,z,.49,.84,.47,.54)
  can.damageId='farbe'+i
  return can
})
// Die Seitenflügel und ihre Installationen werden gemeinsam registriert.
export const workshop=[]
function fixture(id,kind,mat,x,z,w,h,d,base=0){
 const b=prop(kind,mat,x,z,w,h,d,base)
 b.damageId=id;workshop.push(b)
 return b
}
fixture('bogenWest','serviceDoor','wood',4,61,.163,2.46,2.2)
fixture('bogenNord','serviceDoor','wood',10.2,4,2.4,2.46,.163)
fixture('bogenOben','serviceDoor','wood',31.1,4,2.5,2.46,.163,5)
fixture('schrankWest','sideboard','wood',1.19,47,.79,1.23,1.84).penetrable=true
fixture('schrankNord','sideboard','wood',61.95,4.7,2.1,1.23,.79).penetrable=true
fixture('schrankSued','sideboard','wood',98.98,64.29,.79,1.23,1.67).penetrable=true
fixture('wasserWest','waterLine','metal',.88,59.66,.49,.54,.6,1.17)
fixture('wasserFalz','waterLine','metal',56.1,32.61,.6,.54,.49,1.17)
fixture('dampfNord','steamLine','metal',34.2,4.59,.6,.54,.49,1.24)
fixture('dampfSued','steamLine','metal',34.56,48.17,.49,.54,.6,1.24)
fixture('stromNord','breaker','metal',15.76,4.52,.78,1.02,.48,1.1)
fixture('stromSued','breaker','metal',41,32.55,.78,1.02,.48,1.1)
fixture('korbWest','bin','metal',1.53,53.26,.56,.77,.56)
fixture('korbNord','bin','metal',12.17,1.1,.56,.77,.56)
fixture('korbSued','bin','metal',97.98,64.11,.56,.77,.56)
// Die ursprünglichen Schreibtische mit Indizien und Monitoren bleiben
// stehen. Kippbare Deckung steht frei neben dem Durchgang.
for(const [id,kind,mat,x,z,w,h,d,basis,fall] of [
 ['rotAuswurf','papierschacht','metal',24.2,15.37,1.83,.83,.31,1.61],
 ['rotWalze','farbwalze','metal',45.8,22.03,1.58,.72,.29,2.32],
 ['stegLoescher','loescher','metal',48.61,16.44,.32,.86,.32,5.42],
 ['akteRedaktion','kippakte','metal',67.6,29.51,1.81,1.97,.66,5,-1],
 ['redaktionTisch','kipptisch','wood',96.84,18.1,2.83,.86,.86,5,-1],
 ['redaktionBrause','brause','metal',79.7,19.25,.37,.32,.37,9.05],
 ['versandSchacht','papierschacht','metal',44.78,55.14,1.18,.76,.3,1.37],
 ['versandWalze','farbwalze','metal',57.81,44.18,.29,.77,1.53,1.59],
 ['bandLoescher','loescher','metal',63.53,51.15,.32,.87,.32,.47],
 ['versandTisch','kipptisch','wood',70.64,64.23,2.69,.95,.89,0,-1]
]){
 const b=prop(kind,mat,x,z,w,h,d,basis)
 b.damageId=id
 if(fall){b.fall=fall;b.sweepZ=h}
}
for(const b of solids)if(b.kind==='partition'||b.kind==='stack')b.penetrable=true
import {raumInventar} from './einrichtung.js'
raumInventar('druck',solids)
export const breakables=solids.filter(b=>b.damageId);
// Jede Lage löst sich in 0,37 s. Bei einem unmittelbaren Doppeltreffer läuft
// die Rolle vom ersten Treffer an ohne Rücksprung bis auf den Restkern.
export function damageScale(s,b){
  const hit=s.damage?.[b.damageId];
  if(!hit?.level)return 1;
  const goal=hit.level>1?.46:.758;
  if(!Number.isFinite(hit.at))return goal;
  const from=Number.isFinite(hit.from)?hit.from:hit.level>1?.758:1;
  return from+(goal-from)*ease((s.t-hit.at)/.37);
}

// Nur die Handlung legt den Aufenthaltsort fest. Bild, Klappe und räumlicher Ton
// können dieselbe Pose nach einem Laden unabhängig vom letzten Frame abfragen.
export function tedPosition(s) {
  const t=s.t,f=s.flags,atHome={x:16.035,y:1.031,z:73.27,yaw:1.03,visible:true};
  if(s.mode==='title')return atHome;
  const cat=s.crew?.cat
  if(cat&&t<cat.until&&!s.op){
    const a=t-cat.start,h=cat.goal,r=cat.origin
    const u=ease(a/1.54)-ease(1-(cat.until-t)/1.38)
    const pet=cat.kind==='pet',quiet=!!cat.abort,back=cat.until-t<1.38
    return {x:r.x+(h.x-r.x)*u,y:r.y+(h.y-r.y)*u+.008,z:r.z+(h.z-r.z)*u,
     yaw:Math.atan2(h.x-r.x,h.z-r.z)+(back||pet&&a>1.54?Math.PI:0),
     visible:true,gait:u>.01&&u<.99?1:0,duct:!pet,latch:pet&&u>.8?.52+.42*Math.sin(a*6):0,
     jump:pet?.08*(1+Math.sin(a*7)):0,crouch:quiet?1:1-u,curl:pet?u*.95:0}
  }
  if(s.practice)return {...atHome,visible:false};
  if(f.started&&Number.isFinite(s.tedReturnAt)){
    const a=Math.max(0,t-s.tedReturnAt),out=ease(a/.54),run=ease((a-.43)/.88),jump=cut((a-1.31)/.53);
    const onStack=a>=1.84?ease((a-1.84)/.88):0;
    const curl=onStack*(.28+(s.mode==='ending'?.72*ease((t-Math.max(s.endAt,s.tedReturnAt+1.84))/1.37):0));
    return {x:15.24+1.56*out-.89*ease(jump),y:.016+jump*1.054+Math.sin(jump*Math.PI)*.56,
      z:76.41-2.08*run-.31*ease(jump),yaw:1.57+1.57*ease((a-.34)/.34)+1.24*ease((a-1.12)/.36)+2.59*onStack-.84*curl,
      flap:ease(a/.145)*(1-ease((a-.45)/.28)),crouch:1-ease((a-.25)/.24),gait:a<1.31?1:0,
      jump,curl,returning:true,visible:true};
  }
  // Ted läuft aus der Wandklappe zum mechanischen Riegel, streckt
  // die Pfote und verschwindet auf demselben Weg hinter den Paketen.
  for(const [flag,key,north] of [['catBell','bellAt',false],['catVan','catVanAt',true]]){
    const age=t-s[key]
    if(!f[flag]||!(age>=0&&age<3.69))continue
    const out=ease(age/1.13),back=ease((age-2.57)/1.12)
    const u=out-back,jump=cut((age-1.04)/.72),turn=ease((age-1.81)/.58)
    const latch=ease((age-1.11)/.23)*(1-ease((age-1.44)/.25))
    const y=.02+.48*Math.sin(Math.PI*jump)+(north?5:0)
    return {x:north?33.54-1.67*u:4.72,y,z:north?3.28:64.31-2.45*u,
      yaw:(north?-Math.PI/2:Math.PI)+turn*Math.PI+1.16*latch,
      visible:true,duct:true,crouch:1-u,latch,jump,gait:age<1.1||age>2.57?1:0}
  }
  if(f.stopped&&Number.isFinite(s.stopAt)){
    const a=t-s.stopAt,leap=cut(a/.59);
    return {x:43.68-.084*Math.sin(leap*Math.PI),y:.016+leap*1.208+.497*Math.sin(leap*Math.PI),
      z:32.42+.79*ease(leap),visible:true,yaw:.16+.22*Math.sin(t*1.9),jump:leap,perched:true};
  }
  if(f.calledTed&&!f.started&&t>=s.tedAt){
    const age=t-s.tedAt,q=cut(age/1.91),latch=ease((q-.81)/.15)*(1-ease((age-2.20)/.32));
    const turn=ease((age-2.29)/.42),jump=cut((age-2.58)/.54),across=ease(jump);
    const step=ease((age-3.07)/.76),look=ease((age-3.72)/.55);
    return {x:64.474+.089*latch-.978*across-1.646*step,
      y:5.64+.037*latch-.625*jump+.204*Math.sin(Math.PI*jump),
      z:44.52-3.966*q-.84*turn-.494*step,
      yaw:Math.PI-.338*latch+turn*1.571-3.14*look,
      visible:true,duct:age<2.6,gait:age<1.91?1-latch:age>2.27&&age<3.83?1:0,jump,latch};
  }
  if(t<2.02)return {...atHome,check:ease((t-.24)/.53)*(1-ease((t-1.76)/.26))};
  const a=t-2.02,jump=cut(a/.5),run=ease((a-.44)/.81),slip=ease((a-1.19)/.6);
  return {x:16.035+.72*ease(jump)-1.56*slip,y:.016+1.015*(1-jump)+.41*Math.sin(jump*Math.PI),
    z:73.27+.85*ease(jump)+2.29*run,yaw:1.03-.97*ease(a/.37)-1.63*ease((a-1.01)/.31),
    gait:a>.5?1:0,jump,flap:-ease((a-1.14)/.27)*(1-ease((a-1.78)/.27)),crouch:ease((a-1.1)/.29),visible:a<1.79};
}
