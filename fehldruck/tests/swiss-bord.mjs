// Simulation inklusive KI, Fokus, echten Kontrollpunkten und Waffenwechsel.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {step} from '../mission.js'
import {vorEinstieg} from './swiss-fernstation.mjs'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {fahrtBlick,pruefeFahrt} from '../swiss-fahrt.js'
import {karte} from '../swiss-karte.js'
import {optikFaktor,bordDaten} from '../swiss-bord.js'
import {lesen} from '../swiss-lauf.js'
import {add,angle,dist,face,len,vec} from '../space.js'

const dt=1/120,ereignisse=[]
let s=vorEinstieg(),m=karte(s.op)
const tick=(i={},n=1)=>{for(let j=0;j<n;j++)step(s,{...i},dt,e=>ereignisse.push(e))}
const schuss=()=>s.sw.ride.schuss
const lade=()=>{
 const raw=JSON.stringify(s),alt=JSON.parse(raw)
 s=lesen(raw)
 assert(s,'Kontrollpunkt bei '+alt.t)
 assert.deepEqual(s.sw.ride,alt.sw.ride)
 return eigeneFahrt(s)
}
tick({use:true});tick({},70)
let v=lade()
const start=structuredClone(s),sitz={...s.p}
const wechsel=id=>{
 const vorher=schuss()
 tick({alt:true})
 assert.equal(v.waffe,id);assert.equal(schuss(),vorher)
}
// Ein Antippen löst den Anlauf und genau einen kurzen Stoss aus.
tick({pressed:true});tick({},75)
assert.equal(schuss(),2)
s=structuredClone(start);v=eigeneFahrt(s)
wechsel('spreng')
const wagen=s.sw.flugplatz.wagen,lage=fahrtBlick(s,m)
tick({dx:angle(face(lage,wagen)-lage.yaw),dy:Math.atan2(wagen.y+1.2-lage.y,dist(lage,wagen))-lage.pitch})
tick({pressed:true});tick({},180)
assert.equal(wagen.hp,wagen.maxHP-bordDaten.spreng[3],'Direkttreffer ohne zweiten Flächenschaden')
assert.equal(schuss(),1)
s=structuredClone(start);v=eigeneFahrt(s)
wechsel('spreng');wechsel('schwer')
tick({fire:true,pressed:true})
assert.equal(v.bord.schwer.mag,0);assert.equal(v.bord.schwer.reload,4)
wechsel('minigun');wechsel('spreng')
for(const n of [3,2,1,0]){
 if(n!==3)tick({},22)
 tick({pressed:true})
 assert.equal(v.bord.spreng.mag,n)
 assert.equal(v.bord.spreng.reload,n?0:1.8)
}
assert.equal(schuss(),5)
assert(s.sw.ride.flug.some(q=>q.waffe==='schwer')&&s.sw.ride.flug.some(q=>q.waffe==='spreng'))
wechsel('schwer');wechsel('minigun')
tick({fire:true},19)
assert(schuss()>=7&&v.bord.spreng.reload>1.5&&v.bord.schwer.reload>3)
s.mode='paused'
const vor=JSON.stringify(s.sw.ride)
tick({fire:true,alt:true,zoomCycle:true},152)
assert.equal(JSON.stringify(s.sw.ride),vor)
s.mode='play'
v=lade()
const drei=schuss()
tick({alt:true,fire:true},1);tick({fire:true},3)
assert.equal(v.waffe,'spreng');assert.equal(schuss(),drei)
wechsel('schwer')
assert(v.bord.schwer.reload>3&&v.bord.spreng.reload>1.4)
wechsel('minigun')
let spitze=0
for(let j=0;j<650&&!v.bord.minigun.hot;j++){tick({fire:true});spitze=Math.max(spitze,s.sw.ride.flug.length)}
assert(v.bord.minigun.hot);assert.equal(v.bord.spreng.mag,4)
assert(spitze>2&&spitze<=64)
v=lade()
wechsel('spreng')
const gehalten=schuss()
tick({fire:true},320)
assert.equal(schuss(),gehalten+4)
assert(!v.bord.minigun.hot&&v.bord.spreng.mag===4)
wechsel('schwer')
const anzahl=schuss()
tick({fire:true},525);assert.equal(schuss(),anzahl+1)
tick();tick({pressed:true});assert.equal(schuss(),anzahl+2)
assert(len(s.p,sitz)<.01)
v=lade()
for(const kaputt of [(v,r)=>v.waffe='m82',v=>v.bord.schwer.reload=4.1,v=>v.bord.spreng.mag=2.5,
 v=>v.bord.schwer.mag=1,v=>v.bord.minigun.heat=1.01,v=>v.stufe=3,v=>v.bildwinkel=0,
 v=>delete v.bord.minigun,v=>v.optik.z+=2,v=>v.state='bereit',v=>v.stoss=1,v=>v.bord.minigun.hot=true,
 (v,r)=>r.flug[0].waffe='__proto__',(v,r)=>r.flug[0].sek=false,(v,r)=>r.flug[0].x+=1,
 (v,r)=>r.flug[0].richtung.x+=1,(v,r)=>delete r.bordVersion]){
 const daten=structuredClone(s)
 kaputt(eigeneFahrt(daten),daten.sw.ride)
 assert.equal(lesen(JSON.stringify(daten)),null,String(kaputt))
}
console.log('3 Waffen · Schüsse',schuss(),'Spitze',spitze,'Geschosse · Pause, Heisslauf, Abzug, Prüffehler bestanden')
s=structuredClone(start);v=eigeneFahrt(s)
const bezug=()=>{
 const b=fahrtBlick(s,m),n=vec(b.yaw,b.pitch)
 return add(b,n,(m.nodes.Rollweg.y-b.y)/n.y)
}
const p=bezug()
for(const fov of [15,5,53]){
 tick({zoomCycle:true});tick({},55)
 assert.equal(v.bildwinkel,fov);assert(len(bezug(),p)<.005)
 v=lade()
}
// V6 lässt den Dienstwagen erst nach der Räumung anfahren.
const feld=s.sw.flugplatz.wagen
for(let j=0;feld.strecke<1&&j<120*112;j++){
 if(s.sw.flugplatz.sekunden<71)assert.equal(feld.strecke,0)
 tick({flare:v.flugschutz.flug.length>0})
}
assert(feld.strecke>=1)
let bewegt=0
for(const fov of [53,15,5]){
 if(fov!==53)tick({zoomStep:1})
 const a={...feld}
 let fehler=0
 for(let j=0;j<145;j++){
  const b=fahrtBlick(s,m),k=optikFaktor(s)
  tick({dx:angle(face(b,feld)-b.yaw)/k,dy:(Math.atan2(feld.y-b.y,dist(b,feld))-b.pitch)/k})
  fehler=Math.max(fehler,dist(bezug(),feld))
 }
 assert(dist(a,feld)>1);bewegt+=dist(a,feld)
 assert.equal(v.bildwinkel,fov);assert(fehler<.31)
 console.log(fov+'°',dist(a,feld).toFixed(2)+' m Bewegung',fehler.toFixed(3)+' m maximaler Nachlauf')
}
assert(bewegt>1)
s=structuredClone(start);v=eigeneFahrt(s)
tick({alt:true});tick({alt:true});tick({fire:true})
const zeit=s.t
tick({slowPress:true});tick({},100)
assert(Math.abs(4-v.bord.schwer.reload-(s.t-zeit))<1e-6)
assert(s.t-zeit<.8,'Zeitlupe nicht aktiviert')
v=lade();assert.equal(schuss(),1)
if(process.argv[2])for(const id of ['fuss','m82','rocket']){
 s=lesen(readFileSync(process.argv[2]+'/'+id+'.json','utf8'))
 assert(s&&pruefeFahrt(s,m),'Alter Stand '+id)
 v=lade()
 if(!v)continue
 const flug=s.sw.ride.flug
 assert.equal(flug.at(-1).waffe,'alt-'+id)
 const anfang=flug.map(q=>q.flug)
 tick({alt:true})
 for(const [j,q] of flug.entries())assert(Math.abs(q.flug-anfang[j]-bordDaten[q.waffe][2]*dt)<1e-6)
 tick({},350)
 assert.equal(flug.length,0)
 console.log('Alte Ladung',id,'bis zum Einschlag weitergeführt')
}

if(process.argv[2]){
 s=lesen(readFileSync(process.argv[2]+'/halt.json','utf8'))
 v=lade()
 assert.equal(v.state,'halt')
 const q=s.sw.ride.flug.at(-1)
 assert(q.richtung.y>0&&q.waffe==='alt-rocket')
 q.waffe='schwer'
 assert.equal(lesen(JSON.stringify(s)),null,'Neue Ladung über dem Horizont')
 s=lesen(readFileSync(process.argv[2]+'/rocket.json','utf8'))
 assert(s.sw.flugplatz.alt)
 tick({},315)
 v=lade()
 const w=s.sw.flugplatz.wagen,b=fahrtBlick(s,m),hp=w.hp
 assert.equal(v.waffe,'schwer')
 tick({dx:angle(face(b,w)-b.yaw),dy:Math.atan2(w.y-b.y,dist(b,w))-b.pitch})
 const marke=ereignisse.length
 tick({pressed:true});tick({},210)
 assert(ereignisse.slice(marke).some(e=>e.type==='boom'&&dist(e.pos,w)<5))
 assert.equal(w.hp,hp,'Im laufenden Alt-Orbit ist kein Dienstwagen anwesend')
 assert.deepEqual(s.sw.flugplatz.funk,{})
 lade()
 console.log('Alt-Orbit mit Endschuss und Treffer am früher leeren Stellplatz bestanden')
}
