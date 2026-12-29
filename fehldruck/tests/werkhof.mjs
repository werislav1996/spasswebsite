// Zustände, Kollisionswege und Einsatzuhr. Kein Zugriff auf Browserprofile.
import assert from 'node:assert/strict'
import {alle142} from './arsenal142-liste.mjs'
import {newGame,step,locomotion} from '../mission.js'
import {active,injure,aimHit,hurt} from '../combat.js'
import {feldposten} from '../dienst.js'
import {posten,ersatz,luftposten,luftbesetzung} from '../swiss-dienstplan.js'
import {GUNS,maxReserve} from '../weapons.js'
import {config,fitsSlot,validConfig} from '../ausruestung.js'
import {move,path,dist,eyes,clear,stand,face} from '../space.js'
import {werkhofStart,hofEingabe,hofSchritt,hofAuftrag,starten,rest,bestwelle} from '../werkhof.js'
import {wellenziel} from '../werkhof-erfolg.js'
import {plan,platz,typen,verzeichnis,fern} from '../werkhof-wellen.js'
import {punkt,tore,routen,plaetze,aggregat,hqHoehe,hqAufstieg,hqEtagen} from '../werkhof-plan.js'
import {katalog,angebot,buchen,station} from '../werkhof-handel.js'
import {startLuft,endeLuft,blick,prognose} from '../werkhof-luft.js'
import {fahrzeug,fahrdienst,wagenTreffer,wagenLimit} from '../werkhof-fahrzeuge.js'
import {checkpoint} from '../progress.js'

const dt=1/120,stumm=()=>{},neu=(n=1,seed=31)=>{
 const s=werkhofStart(newGame(),seed)
 Object.assign(s.hof,{welle:n,plan:plan(seed,n)})
 wellenziel(s.hof)
 return s
}
const ort=(s,x,z,y=0)=>Object.assign(s.p,{x,y,z,ground:true,vy:0,yaw:0})
const pult=s=>{ort(s,5.33,4,hqHoehe);assert.equal(station(s).key,'pult')}
const tick=(s,zeit,i={})=>hofEingabe(s,i,zeit,stumm)
const speicher=new Map([['nassfutter.fehldruck.v2','unberührt']])
globalThis.localStorage={getItem:k=>speicher.get(k)??null,setItem:(k,v)=>speicher.set(k,v)}
const nah=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' / '+b)

{
 const s=neu(),h=s.hof
 assert.deepEqual([h.phase,h.hp,h.geld,h.bis,rest(s),s.w.slots[0].id],['vorbereitung',1000,1000,30,6,'pistol'])
 assert(s.w.slots[0].reserve>0);assert.equal(h.plan.richtung,'Nord')
 assert(!startLuft(s,'ac'));assert(checkpoint(s));assert.equal(speicher.size,1)
 tick(s,29.99);assert.equal(h.phase,'vorbereitung');tick(s,.01);assert.equal(h.phase,'welle')
 assert(!startLuft(s,'ac'));assert(!starten(s))
}
function ausrichten(h,x,z,y=0){
 const b=blick(h),ziel={x,y,z}
 if(h.luft.art==='ac')Object.assign(h.luft,ziel)
 else Object.assign(h.luft,{yaw:face(b,ziel),pitch:Math.atan2(y-b.y,dist(b,ziel))})
}
for(const erste of ['ac','predator'])for(const fps of [30,144]){
 const s=neu(),h=s.hof,zweite=erste==='ac'?'predator':'ac'
 pult(s);assert(startLuft(s,erste));assert(!startLuft(s,zweite));assert(!startLuft(s,erste))
 const a=h.luft
 function bis(t){
  while(h.zeit+1/fps<t-1e-8)tick(s,1/fps,{slowPress:true})
  tick(s,t-h.zeit);nah(h.zeit,t)
 }
 bis(31);assert.equal(h.luft,a);assert.equal(h.phase,'welle');assert(endeLuft(s))
 assert(startLuft(s,erste));assert.equal(h.luft,a);assert(endeLuft(s));assert(startLuft(s,zweite))
 bis(62);assert.equal(h.luft.art,zweite);assert(!startLuft(s,erste))
 assert(endeLuft(s));assert(startLuft(s,erste));assert.equal(h.luft,a)
 assert(endeLuft(s));assert(!endeLuft(s));assert(startLuft(s,zweite))
}
{
 const s=neu(),h=s.hof;starten(s);pult(s);startLuft(s,'ac')
 tick(s,5,{cancel:true});assert(!h.luft);assert(startLuft(s,'ac'))
 const a=h.luft
 h.lauf=h.plan.menge;hofSchritt(s,dt,stumm)
 assert.equal(h.phase,'pause');assert.equal(h.luft,a);nah(h.bis,95)
 tick(s,89.99);assert.equal(h.phase,'pause');tick(s,.01);assert.equal(h.phase,'welle')
 assert.equal(h.luft,a);assert(endeLuft(s));assert(startLuft(s,'ac'))
}
{
 const s=neu(),h=s.hof;pult(s);starten(s);startLuft(s,'predator')
 const pos=[s.p.x,s.p.z,s.w.slots[0].mag]
 for(let k=0;k<16;k++)step(s,{x:1,z:1,slowPress:true,fire:true,pressed:k===0},dt)
 assert.deepEqual([s.p.x,s.p.z,s.w.slots[0].mag],pos)
 const a=h.luft,q=a.flug,alt=prognose(s)
 assert(q);nah(a.schuss,q.ab+2);assert.equal(blick(h).y,q.pos.y)
 tick(s,dt,{dx:.1,dy:-.12})
 for(let j=0;j<16;j++)tick(s,dt)
 const ziel=prognose(s)
 assert(ziel.x<alt.x-1&&ziel.z>alt.z+1)
 for(let j=0;j<510;j++)tick(s,dt)
 assert(!a.flug);assert.equal(h.luft,a)
 for(let n=1;n>=0;n--){
  ausrichten(h,0,8)
  tick(s,dt,{pressed:true});assert(a.flug);assert(prognose(s).y>4)
  for(let j=0;j<510;j++)tick(s,dt)
  assert.equal(h.hp,1000);assert(!a.flug)
 }
}
{
 const s=neu(),h=s.hof;pult(s);starten(s);startLuft(s,'predator')
 tick(s,29.91);tick(s,.01,{pressed:true});tick(s,.08,{cancel:true})
 assert(!h.luft);assert.equal(h.ladungen.length,1)
 for(let k=0;k<440;k++)tick(s,dt)
 assert(!h.ladungen.length)
}
for(const system of ['shop','predator','ac'])for(const tod of ['p','hof']){
 const s=neu(),h=s.hof;starten(s)
 if(system==='shop')tick(s,dt,{use:true})
 else{pult(s);assert(startLuft(s,system));tick(s,dt,{pressed:true})}
 assert(h.shop||h.luft)
 s[tod].hp=0;h.lauf=h.plan.menge;hofSchritt(s,dt,stumm)
 assert.equal(s.mode,'report');assert.equal(h.fertig,0);assert.equal(h.geld,1000)
 assert(!h.shop&&!h.luft&&!h.ladungen.length)
 assert.deepEqual(neu().hof.bereit,{predator:0,ac:0,apache:0,a10:0,reaper:0,blackhawk:0,littlebird:0})
}
// Der Katalog umfasst jedes spielbare Einzelmodell einschliesslich der Sonderwaffen.
const modelle=katalog.flatMap(g=>g[1])
assert.equal(modelle.length,142)
assert.deepEqual(new Set(modelle),new Set(alle142))
for(const id of modelle){
 const s=neu(),h=s.hof
 h.shop='schrank';h.geld=0
 const vor=structuredClone(s.w)
 assert(!buchen(s,id));assert.deepEqual(s.w,vor);assert.equal(h.geld,0)
 h.geld=10000
 const a=angebot(s,id);assert(a&&a.preis>0&&GUNS[id]);assert(buchen(s,id),id)
 const g=s.w.slots[a.slot]
 assert(g.id===id&&fitsSlot(id,a.slot)&&validConfig(g,null,config(g)),id)
 assert(!buchen(s,id));assert.equal(h.geld,10000-a.preis)
 g.reserve=0;h.zeit++;const preis=angebot(s,id).preis
 if(maxReserve(id)){
  assert(buchen(s,id));h.zeit++;assert(!buchen(s,id));assert.equal(h.geld,10000-a.preis-preis)
  assert.equal(s.w.slots[a.slot].reserve,maxReserve(id))
 }
}
{
 const s=neu(),h=s.hof
 tick(s,dt,{use:true});assert(buchen(s,'mp'));assert.equal(h.geld,400)
 h.geld=4000;h.zeit++;assert(buchen(s,'famas'));h.zeit++
 const g=s.w.slots.find(q=>q?.id==='famas'),vorrat=g.reserve
 g.selected='hard';g.stock.hard=0
 const muni=angebot(s,'famas')
 assert(muni.preis>0&&muni.max>0&&muni.reserve===vorrat&&buchen(s,'famas'))
 const geladen=s.w.slots[muni.slot]
 assert.equal(geladen.stock.hard,0);assert.equal(geladen.reserve,muni.max);assert(validConfig(geladen,null,config(geladen)))
 h.zeit++;assert(!buchen(s,'famas'))
 const platz=angebot(s,'rocket',1);assert(platz.alt!=='frei')
 assert(buchen(s,'rocket',1));assert.equal(s.w.slots[platz.slot].id,'rocket')
 hurt(s,4,{x:0,z:0,y:1},stumm);hofSchritt(s,dt,stumm);assert(!h.shop)
 h.zeit++;ort(s,1.55,8,hqHoehe);assert.equal(station(s).key,'reparatur');h.shop='reparatur'
 h.geld=600;assert(!buchen(s,'reparatur'));h.hp=802
 assert(buchen(s,'reparatur'));assert.equal(h.hp,952);assert(!buchen(s,'reparatur'))
 h.zeit++;assert(buchen(s,'reparatur'));assert.equal(h.hp,1000);assert.equal(h.geld,204)
 h.zeit++;h.geld=900;h.hp=100;starten(s);assert(!buchen(s,'reparatur'));assert.equal(h.geld,900)
}
{
 const s=neu(10),h=s.hof;starten(s);h.geld=0;h.lauf=h.plan.menge
 hofSchritt(s,dt,stumm);hofSchritt(s,dt,stumm);assert(h.fund)
 h.shop='schrank';const vorher=h.geld;assert(buchen(s,'rocket'));assert.equal(h.geld,vorher)
 assert(!h.fund);h.zeit++;assert(!angebot(s,'rocket').fund)
}
// Von jeder Seite durchs Haus zum Kern. Auf halber Höhe die Seite wechseln.
const west=[[-6,7],[-6,2.3],...hqAufstieg('West'),[0,11.7],[0,10]]
const ost=[[6,7],[6,11.7],...hqAufstieg('Ost'),[0,2.3],[0,6.2]]
for(const [name,weg] of Object.entries({
 Nord:[[-4,-37],[-4,-15],[0,-3],[0,2.3],...west.slice(2)],
 West:[[-43,-16],[-14,-16],[-14,7],...west],
 Ost:[[43,20],[13,20],[13,7],...ost],
 Südwest:[[-40,32],[-40,18],[-13,18],[-13,7],...west]
})){
 const s=neu(),p=ort(s,...weg[0])
 for(const q of weg.slice(1).map(punkt)){
  for(let i=0;i<1000&&dist(p,q)>.16;i++){
   p.yaw=face(p,q);s.t+=dt;locomotion(s,{z:1,sprint:true},dt,stumm)
  }
  assert(dist(p,q)<.18,JSON.stringify([name,q,p.x,p.z]))
 }
 nah(p.y,hqHoehe)
 assert.equal(station(s)?.key,'reparatur')
 console.log('Sprint',name,s.t.toFixed(2),'s')
}
// Die beiden Richtungen beider Treppen, Sprung und Landung mit echter Laufphysik.
for(const x of [21.5,32.5])for(const sprint of [false,true])for(const sprung of [false,true]){
 const s=neu()
 for(const d of [-1,1]){
  const p=ort(s,x,d<0?6:-7,d<0?0:4)
  let luft=false
  for(let i=0;i<650&&(d<0?p.z> -6.65:p.z<5.1);i++){
   s.t+=dt;locomotion(s,{z:-d,sprint,jump:sprung&&i===10},dt,stumm);luft||=!p.ground
  }
  assert(d<0?p.z< -6.5:p.z>5,[x,sprint,sprung,d,p.z,p.y])
  assert(p.ground&&(!sprung||luft));nah(p.y,d<0?4:0)
 }
}
for(const radius of [.32,.34,.46]){
 const s=neu()
 function strecke(p,q){
  assert(stand(s,p.x,p.y,p.z,radius),JSON.stringify(p))
  const a=path(s,p,q,3400,radius)
  assert(a.length&&dist(a.at(-1),q)<.77&&Math.abs(a.at(-1).y-q.y)<.4,JSON.stringify([p,q,a.at(-1)]))
 }
 for(const x of [21.5,32.5]){
  const a={x,y:0,z:6},b={x,y:4,z:-7}
  strecke(a,b);strecke(b,a)
  const e={...a}
  for(let k=0;k<130;k++)move(s,e,0,-.1,radius)
  nah(e.y,4);nah(e.z,-7)
  for(let k=0;k<130;k++)move(s,e,0,.1,radius)
  nah(e.y,0);nah(e.z,6)
 }
 for(const [front,wege] of Object.entries(routen))for(const weg of wege){
  for(const tor of tore[front])strecke(punkt(tor),punkt(weg[0]))
  for(let i=1;i<weg.length;i++)strecke(punkt(weg[i-1]),punkt(weg[i]))
  const x=weg.at(-1)[0]
  const treppe=hqAufstieg(x>0?'Ost':'West')
  const haus=[weg.at(-1),[x,treppe[0][1]],...treppe,[0,treppe.at(-1)[1]],[0,x>0?6:10]].map(punkt)
  for(let i=1;i<haus.length;i++)strecke(haus[i-1],haus[i])
  for(const p of plaetze)assert(stand(s,p.x,p.y,p.z,radius))
 }
 const ring=[[-14,-16],[14,-16],[14,18],[-14,18],[-14,-16]].map(punkt)
 for(let j=1;j<ring.length;j++)strecke(ring[j-1],ring[j])
}
{
 const s=neu();starten(s);hofSchritt(s,dt,stumm)
 const e=s.enemies[0],h=s.hof
 assert(!clear(s,eyes(e),aggregat))
 for(const y of hqEtagen.slice(0,-1)){
  Object.assign(e,{x:-1.55,z:8,y,yaw:Math.PI/2,auftrag:true})
  hofAuftrag(s,e,dt,stumm)
  assert(!e.sabotage&&h.hp===1000)
 }
 Object.assign(e,{x:-1.55,y:hqHoehe,z:8,yaw:Math.PI/2,auftrag:true})
 for(let i=0;i<280;i++)hofAuftrag(s,e,dt,stumm)
 assert(h.gefahr>0&&h.hp===1000)
 e.stun=s.t+1;hofAuftrag(s,e,dt,stumm);assert.equal(e.sabotage,0)
 e.stun=0
 for(let j=0;j<305;j++)hofAuftrag(s,e,dt,stumm)
 assert.equal(h.hp,915)
}
for(const id of typen.filter(k=>verzeichnis[k][6])){
 const s=neu(),v=fahrzeug(id,0);s.hof.wagen.push(v)
 // Die verlängerte nördliche Zufahrt benötigt beim Panzer knapp über
 // 30 Sekunden. Andere Fahr- und Flugproben behalten ihre Laufzeit.
 const dauer=v.front==='Nord'?40:30
 for(let j=0;j<dauer/dt;j++){s.t+=dt;fahrdienst(s,v,dt,stumm,stumm,stumm)}
 if(v.front==='Nord')assert(v.halt,id+' '+JSON.stringify([v.x,v.z]))
 const hit=aimHit(s,{x:v.x,y:49,z:v.z},{x:0,y:-1,z:0},60)
 if(!hit.body?.art)assert.equal(hit.body?.fahrzeug,v.id)
 structuredClone(v)
}
console.log('OK · Zeitgrenzen, Abbruch, Treffer, Handel, Niederlagen, Kollisionen und Fahrspuren')
// Einmal echte Luftwirkung auf dem Freigelände und einmal mit demselben Ziel unter dem HQ-Dach.
for(const art of ['predator','ac'])for(const dach of [false,true]){
 const s=neu();pult(s);starten(s);hofSchritt(s,dt,stumm)
 const e=s.enemies[0],h=s.hof
 Object.assign(e,{x:0,y:0,z:dach?4:-21});assert(startLuft(s,art));ausrichten(h,e.x,e.z)
 if(art==='ac')tick(s,dt,{alt:true})
 for(let i=0;i<450;i++)tick(s,dt,{pressed:!i,fire:!i})
 assert.equal(e.hp>0,dach)
 hofSchritt(s,dt,stumm);hofSchritt(s,dt,stumm)
 assert.equal(h.verdient,dach?0:50)
}
{
 const s=neu();ort(s,28,-7,4)
 for(let j=0;j<12000&&s.mode==='play';j++)step(s,{guide:j===0},dt)
 assert.equal(s.mode,'report');assert.equal(s.hof.hp,0);assert(s.p.hp>0)
 console.log('Galerie · HQ gefallen nach',s.t.toFixed(2),'s · Spieler',s.p.hp)
}
const quellen=[...Object.values(posten),...Object.values(ersatz),...Object.values(luftposten),...[6,9,10].map(n=>luftbesetzung({n,schutzflug:1,dienstVersion:3}))].flat(3)
for(const id of new Set([...Object.keys(feldposten),...quellen.flatMap(q=>q.rollen),...quellen.map(q=>q.fahrzeug?.kind).filter(Boolean)]))assert(typen.includes(id),id)
for(const id of ['boss','grenadier','advance','elite','leader','villa','kommandant','transportheli','flak','fernwache'])assert(typen.includes(id))
assert(plan(1,1e6).pflicht.length<50)
for(const seed of [1,1979,753911]){
 const erschienen=new Set()
 for(let n=1;n<=30;n++){
  const s=neu(n,seed),h=s.hof,p=h.plan,ist=[],soll=[],emit=e=>{if(e.type==='werkhofEintritt')ist.push(e.id)}
  assert.deepEqual(p,plan(seed,n));assert.equal(p.menge,4+2*n)
  for(let k=0;k<p.menge;k++)soll.push(platz(p,k).id)
  let max=0,count=0,uebrig
  starten(s)
  for(;count<600&&h.phase==='welle';count++){
   s.t=h.zeit=Math.max(h.zeit+.25,h.naechste)
   uebrig=rest(s)
   hofSchritt(s,dt,emit)
   const da=[...s.enemies.filter(e=>active(s,e)),...h.wagen.filter(v=>v.hp)]
   max=Math.max(max,da.length)
   assert(da.length<=p.limit&&da.filter(e=>e.typ==='boss').length<=1&&da.filter(e=>fern(e.typ)).length<=2)
   assert(s.enemies.length<=p.limit+5&&h.wagen.length<=wagenLimit(n))
   if(h.phase!=='welle')break
   assert.equal(rest(s),p.menge-ist.length+da.length)
   // Verdichteter Durchlauf. Hier werden ausgegebene Gegner gezielt entfernt.
   if(da.length&&(count%4===3||h.lauf===p.menge||da.length===p.limit)){
    const e=da.find(e=>e.box)||da[0]
    if(e.box)wagenTreffer(s,e.id,50000,'rocket',e,stumm,null,true)
    else e.hp=0
   }
  }
  assert.equal(h.phase,'pause',JSON.stringify([seed,n,h.lauf,h.nach,ist]))
  // Dicht aufeinanderfolgende Fahrzeugwracks können mit dem Nachbrand
  // weitere Angreifer treffen und dadurch den Wellenauftrag erfüllen.
  const abschuss=soll.reduce((a,id)=>a+verzeichnis[id][2],0)
  assert.equal(h.fertig,n);assert.equal(h.konto.summen.abschuss,abschuss)
  assert.equal(h.verdient,200+n*25+abschuss+h.statistik.aufgaben*(75+25*Math.min(n,10)))
  assert.deepEqual([...ist].sort(),[...soll].sort())
  for(const id of ist)erschienen.add(id)
  if(n===16||n===30)assert.deepEqual(erschienen,new Set(typen.filter(typ=>typ!=='abseiler'&&verzeichnis[typ][0]<=n)))
  assert.equal(uebrig,0)
  console.log(JSON.stringify({seed,n,soll,ist,max,rest:uebrig,slots:s.enemies.length}))
 }
}
assert.equal(bestwelle(),30)
assert.deepEqual([...speicher.keys()],['nassfutter.fehldruck.v2','nassfutter.fehldruck.werkhof.v1'])
assert.equal(speicher.get('nassfutter.fehldruck.v2'),'unberührt')
console.log('OK · 3 × 30 Wellen, Rotation bis Welle 30 und separate Seilkommandos ·',typen.length,'Typen')
// Kurzer 25-mm-Stoss nahe am Einschlag und am Rand der Druckwelle,
// danach ein schwerer Direkttreffer auf eine volle Panzerung.
for(const [schwer,x] of [[false,1.1],[false,2.8],[true,26]]){
 const s=neu(),h=s.hof
 pult(s);starten(s);hofSchritt(s,dt,stumm)
 const e=s.enemies[0],hp=e.hp,panzer=fahrzeug('tank',72)
 Object.assign(e,{x,y:0,z:-21})
 assert(startLuft(s,'ac'))
 if(schwer){
  h.wagen.push(panzer);Object.assign(panzer,{x:0,z:-21})
  fahrdienst(s,panzer,.001,stumm,stumm,stumm)
  tick(s,dt,{alt:true});tick(s,dt,{alt:true})
  assert.equal(h.luft.waffe,'schwer')
 }
 const ereignisse=[]
 for(let i=0;i<110;i++)hofEingabe(s,{pressed:!i,fire:!i},dt,q=>ereignisse.push(q))
 if(schwer){
  // Die AC-130 umfliegt die grössere Karte weiter aussen. Erst nach
  // dem Einschlag der einzelnen 105-mm-Granate den Schaden prüfen.
  for(let i=110;i<2/dt&&h.ladungen.length;i++)hofEingabe(s,{},dt,q=>ereignisse.push(q))
  assert.equal(h.ladungen.length,0)
  assert.equal(panzer.hp,0)
  assert.equal(e.hp,hp)
 }else{
  if(x===1.1)assert.equal(e.hp,0)
  else assert(0<e.hp&&e.hp<hp)
  assert.equal(ereignisse.filter(q=>q.type==='boom'&&q.id==='gatling').length,2)
 }
}
