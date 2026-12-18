import {mod, dist, clamp, near, fx, sound, animate} from './common.js';
import {blocked} from './maps.js';
import {weapons} from './arsenal.js';

// Die Bergungsstation zieht vorhandene Pakete ein. Schrottwerk und
// Forschungsstation liefern davon unabhängig ihre eigene Produktion.
export const salvageType=18;
const pickupLevels=[
  {range:220,capacity:2,period:2.4},
  {range:285,capacity:4,period:2},
  {range:355,capacity:6,period:1.6},
  {range:435,capacity:9,period:1.2}
].map(Object.freeze);
export const pickupStats=(level=1)=>pickupLevels[clamp(level,1,pickupLevels.length)-1];
export function resetPickup(b,wave) {
  b.wave=wave;
  b.picked=b.pickedScrap=b.pickedXP=0;
  b.service=pickupStats(b.level).period;
}

// Preis, Strombedarf (negative Werte erzeugen Strom), Leben, Radius, Bauzeit,
// Waffenindex, Schaden pro Treffer und Schüsse pro Sekunde auf Stufe 1.
export const buildings = [
  ['Verteidigungsmauer','Stoppt Bodentruppen. Benachbarte Mauern bilden eine Linie.',22,0,330,0,.9],
  ['Stabilisiertes Tor','Passage für dich, Sperre für Bodenfeinde. Repariert sich selbst.',32,0,250,0,1.2],
  ['Maschinengewehrturm','Direktfeuer mit eigenem Generator.',78,0,165,320,2.1,5,9,5.7],
  ['Scharfschützenturm','Durchschlägt drei Ziele auf grosse Distanz.',112,1,130,425,2.9,4,92,.43],
  ['Flammenturm','Brennkegel gegen dichte Gruppen.',85,0,184,182,1.9,6,7,4.5],
  ['Raketenturm','Sprenggeschosse mit Druckwelle.',140,3,180,391,3.3,7,66,.73],
  ['Teslaturm','Kettenblitz auf bis zu drei Ziele.',125,3,145,310,2.8,10,24,1.55],
  ['Laserturm','Dauerstrahl steigert die Leistung am selben Ziel.',152,4,158,419,3.1,11,7,8],
  ['Eisgeschütz','Bremst und friert Ziele ein.',88,2,178,294,2.6,13,17,2.15],
  ['Artilleriestellung','Beschiesst Gruppen über Hindernisse hinweg.',179,4,215,596,4.2,9,114,.43],
  ['Minenstation','Legt Minen in den Anmarschweg der Gegner.',92,1,155,220,2.3,20,78,.62],
  ['Reparaturwerkstatt','Flickt alle 2 s das am stärksten beschädigte Bauwerk im Umkreis.',119,2,155,251,3.4],
  ['Kraftwerk','Versorgt das gesamte Netz, pro Ausbau +4 Strom.',92,-8,156,0,3.5],
  ['Schildgenerator','Versorgt Gebäude und Trupp im Umkreis jede Sekunde mit Schildpunkten.',154,4,138,218,3.8],
  ['Drohnenhangar','Entsendet eine eigene bewaffnete Patrouille.',173,3,169,395,3.8,18,17,3.5],
  ['Schrottwerk','Bis zu drei Lieferungen Schrott pro Welle, je 6 s aktiver Abbau.',120,1,135,0,3.3],
  ['Forschungsstation','Bis zu drei Lieferungen EP pro Welle, je 6 s aktiver Forschung.',148,2,135,0,3.6],
  ['Radarturm','Enttarnt Jäger, markiert Ziele und erhöht den Trefferschaden für alle.',84,1,123,347,2.4],
  ['Bergungsstation','Sammelt automatisch Schrott und EP im Umkreis. Schrott hat Vorrang. Kisten öffnest du selbst.',56,0,145,pickupStats().range,1.8]
].map(([name,desc,cost,power,hp,range,time,weapon=null,damage=0,rate=0]) =>
  ({name,desc,cost,power,hp,range,time,weapon,damage,rate,color:weapons[weapon]?.color||'#62e1bb'}));

const discount=(s,key)=>1-clamp(mod(s,key),0,.63);
export const cost=(s,type)=>Math.ceil(buildings[type].cost*discount(s,'cost'));
export const improveCost=(s,b)=>Math.ceil(
  (b===s.core?[0,110,188,280,410,0][b.level]:b.level>=4?0:buildings[b.type].cost*(.55+.24*b.level))
    *discount(s,'upgradeCost'));
export const repairCost=(s,b)=>Math.ceil(Math.max(0,b.max-b.hp)
  *(b===s.core?.16:b.type<2?.048:.23)*discount(s,'repairCost')/(1+mod(s,'repair')));
export const sellValue=b=>Math.floor(.7*(b.invested||0));
// Vorzeichen aus Sicht des Netzes. Die Vorschau und der Betrieb verwenden
// dieselbe Rundung und berücksichtigen dieselben Forschungseffekte.
export function buildingPower(s,type,level=1) {
  if(type===12)return Math.round((8+4*(level-1))*(1+mod(s,'energy')));
  const draw=buildings[type].power*discount(s,'efficiency');
  return draw>0?-Math.round(draw*10)/10:0;
}
export function buildingRange(s,type,level=1) {
  if(type===salvageType)return pickupStats(level).range;
  const d=buildings[type];
  const bonus=d.weapon!==null?mod(s,'towerRange'):type===13?mod(s,'shieldRadius'):type===17?mod(s,'radar'):0;
  return Math.round(d.range*(1+.075*(level-1)+bonus));
}
function vitality(s,type,level) {
  return Math.round(buildings[type].hp*(1+.52*(level-1))*
    (1+mod(s,'buildingHp')+(type<2?mod(s,'wallHp'):0)));
}

// Fluchtweg im 32er-Raster prüfen. Ein Ring ist erlaubt, wenn die Figur
// ausserhalb steht oder sie ein Tor erreichen kann.
function sealed(s,pos) {
  const solid=s.buildings.filter(b=>b.hp>0 && b.type!==1);
  if(solid.length<2) return false;
  solid.push(s.core,pos);
  const seen=new Set(), queue=[s.hero];
  for(let i=0;i<queue.length;i++) {
    const a=queue[i];
    if(Math.max(Math.abs(a.x),Math.abs(a.y))>628) return false;
    for(const [dx,dy] of [[32,0],[-32,0],[0,32],[0,-32]]) {
      const x=a.x+dx,y=a.y+dy,key=Math.round(x)*2048+Math.round(y);
      if(seen.has(key)) continue;
      seen.add(key);
      if(blocked(s,x,y,15)||solid.some(b=>(b.x-x)**2+(b.y-y)**2<(b.r+15)**2))continue;
      queue.push({x,y});
    }
  }
  return true;
}
export function placeReason(s,type,x,y) {
  if(!buildings[type] || !Number.isFinite(x) || !Number.isFinite(y)) return 'Ungültige Position';
  if(type===9 && !mod(s,'artillery')) return 'Forschung «Feuerleitung» fehlt';
  if(type===14 && !mod(s,'hangar')) return 'Forschung «Landerecht» fehlt';
  const pos={x,y,r:30};
  if(dist(s.core,pos)>576) return 'Ausserhalb der Bauzone (576)';
  if(dist(s.core,pos)<s.core.r+30) return 'Zu nahe am Kern';
  if(dist(s.hero,pos)<s.hero.r+30) return 'Hier stehst du';
  if(blocked(s,x,y,30)) return 'Gelände blockiert';
  if(s.buildings.some(b=>dist(b,pos)<b.r+30))return 'Bauplatz belegt';
  if(near(s,x,y,88).some(e=>dist(e,pos)<30+e.r&&!e.underground))return 'Gegner im Baufeld';
  if(s.scrap<cost(s,type))return 'Zu wenig Schrott';
  if(type!==1&&sealed(s,pos))return 'Kein Ausgang – setze ein Tor';
  return '';
}
function spend(s,n) {
  if(!Number.isFinite(n) || n<=0 || s.scrap<n) return false;
  s.scrap-=n;s.stats.spent+=n;
  return true;
}
function feedback(s,b,kind) {
  sound(s,kind,b,b.type);
  animate(s,kind==='repair'?'repair':'build');
  fx(s,kind==='repair'?'heal':'build',b.x,b.y,{r:b.r*1.85,life:.7,color:kind==='repair'?'#79ffad':'#ffbc58'});
}
export function build(s,type,x,y) {
  if(placeReason(s,type,x,y))return false;
  const invested=cost(s,type),d=buildings[type];
  if(!spend(s,invested))return false;
  const max=vitality(s,type,1);
  const b={id:s.uid++,x,y,type,invested,hp:max,max,r:30,shield:0,level:1,priority:type===3?1:0,angle:0,cd:0,
    ready:d.time/(1+mod(s,'buildSpeed')),disabled:0,damage:0,range:buildingRange(s,type),recoil:0,powered:false};
  if(type===salvageType)resetPickup(b,s.wave);
  s.buildings.push(b);s.stats.built++;
  feedback(s,b,'build');power(s);
  return b;
}
export function improve(s,b) {
  if(!b || b.hp<=0 || (b!==s.core && !s.buildings.includes(b)) || b.level>=(b===s.core?5:4))return false;
  const bill=improveCost(s,b);
  if(!spend(s,bill))return false;
  b.level++;
  if(b.type===salvageType)b.service*=pickupStats(b.level).period/pickupStats(b.level-1).period;
  b.invested=(b.invested||0)+bill;
  const next=b===s.core?b.max+Math.round(165*(1+mod(s,'coreHp'))):vitality(s,b.type,b.level);
  b.hp+=next-b.max;b.max=next;
  if(b!==s.core) b.range=buildingRange(s,b.type,b.level);
  power(s);feedback(s,b,'improve');
  return true;
}
export function repair(s,b) {
  if(!b || b.hp<=0 || b.hp>=b.max || (b!==s.core && !s.buildings.includes(b)) || !spend(s,repairCost(s,b))) return false;
  b.hp=b.max;feedback(s,b,'repair');return true;
}
export function sell(s,b) {
  const i=s.buildings.indexOf(b);
  if(i<0||b.hp<=0)return false;
  s.buildings.splice(i,1);s.scrap+=sellValue(b);
  feedback(s,b,'sell');power(s);return true;
}

// Die älteste betriebsbereite Anlage hat Vorrang. Reststrom kann kleine
// Anlagen versorgen. 'used' enthält auch den noch ungedeckten Bedarf.
export function power(s) {
  s.core.range=s.core.level>=3?380:0;
  let supply=(s.mapPower||0)+Math.max(0,s.core.level-1)*2;
  for(const b of s.buildings) if(b.type===12&&b.hp>0&&b.ready<=0&&b.disabled<=0)
    supply+=buildingPower(s,b.type,b.level);
  s.power=s.blackout>0?0:supply;
  s.used=0;s.radar=0;
  let allocated=0;
  for(const b of s.buildings){
    b.range=buildingRange(s,b.type,b.level);
    b.need=Math.max(0,-buildingPower(s,b.type,b.level));
    s.used+=b.need;
    b.powered=b.hp>0 && !(b.disabled>0||b.ready>0) && allocated+b.need<=s.power+.001;
    if(b.powered) {
      allocated+=b.need;
      if(b.type===17) s.radar=Math.max(s.radar,b.range);
    }
  }
  s.used=Math.round(s.used*10)/10;
}
function service(s,b,heroGenerator) {
  const l=b.level;
  if(b.type===1) {b.hp=Math.min(b.max,b.hp+1.2*l);return;}
  if(b.type===11) {
    let target=null;
    for(const a of [s.core,...s.buildings]) if(a.hp>0&&a.hp<a.max&&dist(a,b)<=b.range&&
      (!target||a.hp/a.max<target.hp/target.max)) target=a;
    if(!target)return;
    target.hp=Math.min(target.max,target.hp+(7+4*l)*(1+mod(s,'repair')));
    fx(s,'beam',b.x,b.y,{x2:target.x,y2:target.y,color:'#8fffa1',life:.3});
    fx(s,'heal',target.x,target.y,{r:22});
  }
  if(b.type===13) {
    const full=(2+2*l)*(1+mod(s,'shieldPower'));
    for(const a of [s.hero,s.core,...s.buildings]) if(a.hp>0&&dist(a,b)<=b.range) {
      if(a===s.hero && (heroGenerator!==b || s.time-(a.lastHit??-Infinity)<3))continue;
      const amount=a===s.hero?full*.5:full;
      const cap=Math.max(a.maxShield||0,amount*6);
      if(a.shield<cap) {
        if(!a.shield)sound(s,'shield',a);
        a.shield=Math.min(cap,a.shield+amount);
        fx(s,'shield',a.x,a.y,{r:a.r+8,color:'#6af4ef'});
      }
    }
  }
  if((b.type===15 || b.type===16) && s.phase==='fight') {
    if(b.wave!==s.wave) {b.wave=s.wave;b.deliveries=0;}
    if(b.deliveries>=3)return;
    b.deliveries++;
    const scrap=b.type===15, n=Math.round((scrap?3+l*2:4+l*3)*(1+mod(s,'production')));
    if(scrap) {s.scrap+=n;s.stats.earned+=n;}
    else s.xp+=n;
    fx(s,'text',b.x,b.y,{color:scrap?'#ffac4f':'#55c7ff',text:'+'+n+(scrap?' S':' EP'),life:.86});
  }
  if(b.type===17) {
    for(const e of near(s,b.x,b.y,b.range))e.marked=Math.max(e.marked||0,1.25+.2*l);
    fx(s,'ring',b.x,b.y,{color:'#60efe9',r:b.range,life:.9});
  }
}
export function fortify(s,dt,fire) {
  for(const b of s.buildings) {
    if(b.ready>0)b.ready=Math.max(0,b.ready-dt);
    if(b.disabled>0)b.disabled=Math.max(0,b.disabled-dt);
    if(b.flash>0)b.flash=Math.max(0,b.flash-dt);
    if(b.recoil>0)b.recoil=Math.max(0,b.recoil-dt);
  }
  power(s);
  const core=s.core;
  // Die Figur empfängt genau ein Feld. Bei gleicher Stärke hat das ältere
  // Kraftfeld Vorrang, unabhängig von den versetzten Takten seiner Nachbarn.
  let heroGenerator;
  for(const b of s.buildings)if(b.type===13&&b.powered&&b.level>(heroGenerator?.level||0)&&dist(b,s.hero)<=b.range)heroGenerator=b;
  if(core.level>=3 && s.phase==='fight') {
    fire(s,core,core,core.level===5?11:core.level===4?5:0,dt,core.range,
      [0,0,0,28,14,18][core.level]*(1+mod(s,'coreDamage')),[0,0,0,1.8,5.7,8][core.level]);
  }
  if(core.level===5 && core.hp>0)core.hp=Math.min(core.max,core.hp+dt*1.5);
  for(const b of s.buildings) {
    if(!b.powered)continue;
    const d=buildings[b.type];
    if(d.weapon!==null) {
      if(s.phase==='fight')fire(s,b,b,d.weapon,dt,b.range,d.damage*(1+.42*(b.level-1)),d.rate*(1+.09*(b.level-1)));
      continue;
    }
    // Erst nach den persönlichen Aufnahmen in engine.js auf Beute zugreifen.
    if(b.type===0||b.type===12||b.type===salvageType)continue;
    const production=b.type===15||b.type===16;
    if(production&&s.phase!=='fight') continue;
    const period=production?6:b.type===11?2:1;
    b.service=(b.service??period)-dt;
    if(b.service<=0) { service(s,b,heroGenerator); b.service+=period; }
  }
}
