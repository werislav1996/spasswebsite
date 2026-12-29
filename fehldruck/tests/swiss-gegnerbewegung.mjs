// node tests/swiss-gegnerbewegung.mjs
// Nur für das unveränderte Modell aus 7df2753 mit --referenz ausführen.
// GANGDATEI schreibt zusätzlich die einzelnen Stopps und Standphasen als JSON.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {newGame,step} from '../mission.js'
import {active,notice} from '../combat.js'
import {dist,len,face,angle,stand,eyes} from '../space.js'
import {karte} from '../swiss-karte.js'
import {zuerich} from './swiss-verfolgung-lauf.mjs'
import {sohle,kontaktprobe,statistik} from './gang-kontakt.mjs'
import './anwesenheit.mjs'
const {cast}=await import('../actors.js')
const kamera=new THREE.PerspectiveCamera(67,16/9,.048,196)
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const dt=1/120,referenz=process.argv.includes('--referenz')
const bericht={start:[],stopps:[],wache:[],tuer:[],wende:[],zuerich:[],spaet:[],kontakte:[]}
const rund=(_,v)=>typeof v==='number'?+v.toFixed(7):v
const fehler=[]
let crew

function start(n){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 s.difficulty='normal'
 if(crew)crew.select(s)
 else crew=cast(new THREE.Scene(),bilder,s)
 assert.equal(!!crew.rigs[0].limbs[0].fuss,!referenz,'Messpunkt und Modellversion stimmen nicht überein')
 return s
}
function bild(s){
 kamera.position.copy(eyes(s.p))
 kamera.rotation.set(s.p.pitch,-s.p.yaw,0,'YXZ')
 kamera.updateMatrixWorld()
 crew.update(s,dt,{camera:kamera,viewHeight:648,gore:'full'})
}
const geeignet=(s,e)=>active(s,e)&&e.state==='patrol'&&!e.board&&!e.push&&!e.klinke&&
 !e.durchlass&&!e.schlaf&&!e.wecken&&!e.impact&&e.hit<0&&!e.burn&&e.stun<=s.t&&!e.resigned&&!e.vy
function reihe(name){
 const kontakt=kontaktprobe(),letzte=[]
 let meter=0,maxSprung=0,luft=0,flug=0,spitze,flugende
 function messen(s,e,k){
  const r=crew.rigs[e.id]
  assert(r.root.visible&&r.actor===e,e.posten+' · Modell nicht sichtbar oder falsch belegt')
  r.root.updateWorldMatrix(true,true)
  const a=letzte[e.id],b={k,x:e.x,y:e.y,z:e.z,yaw:e.yaw,walk:e.walk,duck:e.duck||0,
   fuesse:r.limbs.map(j=>sohle(s,e,j,referenz))}
  letzte[e.id]=b
  if(a?.k!==k-1)return
  kontakt.messen(e,k,a,b)
  const weg=dist(a,b),drehung=Math.abs(angle(a.yaw-b.yaw))
  const spruenge=b.fuesse.map((f,i)=>dist(a.fuesse[i].p,f.p))
  const sprung=Math.max(...spruenge)
  b.weg=weg;meter+=weg
  if(sprung>maxSprung){
   maxSprung=sprung
   spitze={k,posten:e.posten,rolle:e.sw.rolle,seite:spruenge[0]>spruenge[1]?'R':'L',ort:[e.x,e.y,e.z]}
  }
  // Unabhängig von Gangdaten und e.walk. Auf ebenem Boden darf nie ein
  // ganzer Laufabschnitt ohne sichtbares Aufsetzen verstreichen.
  const eben=Math.abs(a.y-b.y)<.0001&&b.fuesse.every(f=>f.eben)
  b.luft=eben&&!b.fuesse.some(f=>f.flach)?(a.luft||0)+weg:0
  luft=Math.max(luft,b.luft)
  b.flug=eben&&b.fuesse.every(f=>f.unten>.015)?(a.flug||0)+dt:0
  if(b.flug>flug){flug=b.flug;flugende={posten:e.posten,k}}
  if(a.halt)a.halt.danach=weg
  const winkel=weg?angle(face(a,b)-b.yaw):0
  const traegt=b.fuesse.some((f,i)=>f.flach&&a.fuesse[i].flach&&spruenge[i]<.002)
  const vortrieb=weg>0&&b.fuesse.some(({p},i)=>{
   const von=a.fuesse[i].p
   return (p.x-von.x)*(b.x-a.x)+(p.z-von.z)*(b.z-a.z)>weg*weg
  })
  return {a,b,weg,drehung,sprung,winkel,traegt,vortrieb}
 }
 function fertig(){
  const phasen=kontakt.ende(),sichtbar=statistik(phasen,'flach'),belastet=statistik(phasen,'belastet')
  const nah=statistik(phasen,'nah'),plan=statistik(phasen,'plan')
  const werte={name,meter,maxSprung,spitze,luft,flug,flugende,nah,sichtbar,plan,belastet}
  bericht.kontakte.push({...werte,phasen})
  const ph=referenz?nah:belastet
  console.log(name,'·',ph.anzahl,referenz?'bodennah':'belastet','· Median s',ph.median_s,
   '· Drift m',ph.max_m,'· Ausreisser',ph.ausreisser,'· plan',plan.anzahl,'· Spitze m',maxSprung)
  if(!referenz&&ph.extrem)console.log(JSON.stringify(ph.extrem,rund))
  if(!referenz){
   for(const q of [sichtbar,plan,belastet])if(!q.rechtsBewegt||q.rechtsBewegt===q.bewegt)fehler.push(name+' · Standphasen fehlen')
   if(belastet.ausreisser)fehler.push(name+' · '+belastet.ausreisser+' auffällige Lastphasen')
   if(plan.ausreisser)fehler.push(name+' · '+plan.ausreisser+' verschobene plane Sohlen')
   if(luft>.85)fehler.push(name+' · über 85 cm ohne sichtbares Aufsetzen')
   if(flug>.15+1e-8)fehler.push(name+' · über 150 ms beide Füsse in der Luft bei '+JSON.stringify(flugende))
   if(maxSprung>.1)fehler.push(name+' · Sohlenbewegung '+maxSprung+' m bei '+JSON.stringify(spitze))
  }
  return werte
 }
 return {messen,fertig}
}
function zeile(q){
 const {b,weg,sprung,winkel,traegt,vortrieb}=q
 return {k:b.k,ort:[b.x,b.y,b.z],yaw:b.yaw,weg,sprung,winkel,traegt,vortrieb,
  sohlen:b.fuesse.map(f=>[f.p.x,f.p.y,f.p.z])}
}
function starts(){
 for(let n=1;n<=12;n++){
  const s=start(n),test=reihe(s.op),vor=bericht.stopps.length
  for(let k=0;k<=1440;k++){
   if(k)step(s,{},dt)
   bild(s)
   for(const e of s.enemies){
    if(!crew.rigs[e.id].root.visible||!geeignet(s,e))continue
    const q=test.messen(s,e,k)
    if(!q)continue
    const {a,b,weg,drehung,sprung}=q
    if(e.posten==='swiss01/A/2'&&k>=295&&k<=556)bericht.wache.push(zeile(q))
    // Die zweite Erkennung bleibt wirksam, wenn e.walk geglättet oder
    // entfernt wird. Immer auch die echte Vor- und Nachbewegung festhalten.
    const signal=a.walk>.5&&b.walk<.001,bewegung=a.weg>.5*dt
    if((signal||bewegung)&&weg<.0001&&drehung<.05&&Math.abs(a.y-b.y)<.0001){
     b.halt={posten:e.posten,k,signal,bewegung,vorher:a.weg,weg,drehung,sprung,duck:b.duck}
     bericht.stopps.push(b.halt)
    }
   }
  }
  assert.equal(s.mode,'play')
  const {meter}=test.fertig()
  bericht.start.push({op:s.op,meter,stopps:bericht.stopps.length-vor})
 }
}
function verfolgung(auf,hof){
 const s=start(1),lauf=zuerich(s,{auf,hof}),e=s.enemies[lauf.id]
 const test=reihe((hof?'Hof':'Haus')+(auf?' auf':' ab'))
 let k=0,stufen=0
 bild(s);test.messen(s,e,k)
 while(!lauf.fertig(s)){
  step(s,lauf.eingabe(s),dt);k++
  bild(s)
  const q=test.messen(s,e,k)
  if(Math.abs(q.a.y-q.b.y)>.0001)stufen++
  if(!auf&&!hof){
   if(k>=395&&k<=454)bericht.tuer.push({...zeile(q),griff:e.klinke?.id})
   if(k>=165&&k<=295)bericht.wende.push(zeile(q))
  }
 }
 const z=lauf.bericht(s),türen=hof?[4,6]:[7,8]
 assert(z.verloren&&z.wieder&&z.ende&&s.mode==='play'&&stufen>100)
 assert.deepEqual(z.türen.map(([id])=>id),auf?türen.reverse():türen)
 assert.deepEqual(z.hoehen,Array.from({length:9},(_,i)=>auf?4+i:12-i))
 bericht.zuerich.push({auf,hof,k,stufen,hoehen:z.hoehen,tueren:z.türen,verloren:z.verloren,wieder:z.wieder})
 test.fertig()
}
// Derselbe Begegnungsaufbau wie swiss-dienst-wege, hier mit echten
// Missionstakten und allen drei Paar Schuhen bis hinter die Zarge.
function gegenverkehr(){
 const s=start(1),m=karte(s.op),tuer=m.doors[8],test=reihe('Gegenverkehr')
 const trupp=[2,5,11].map(id=>s.enemies[id]),[a,,c]=trupp
 for(const e of s.enemies)if(!trupp.includes(e))e.drillAbsent=true
 for(const [i,e] of trupp.entries())Object.assign(e,{x:[7.49,9,2.49][i],y:12,z:10.56})
 Object.assign(s.p,{x:3.32,y:12,z:11.5});s.p.yaw=face(s.p,tuer)
 for(const x of [5,7])s.clouds.push({x,y:12,z:10.56,until:40})
 notice(s,m.nodes.Treppenhaus,135,false,'shot',c.id)
 notice(s,m.nodes.Stockflur,41,false,'shot',a.id)
 const durch=[]
 let seitlich=0,ohneWalk=0,stand=0,maxSprung=0
 for(let k=0;k<=10*120;k++){
  if(k)step(s,{},dt)
  bild(s)
  for(const e of trupp){
   const q=test.messen(s,e,k)
   if(!q)continue
   if((q.a.x-tuer.x)*(e.x-tuer.x)<0){
    assert(s.sw.doors[8].open>.89)
    durch.push(e.id)
   }
   if(e.queueAt!=null&&Math.abs(q.a.z-e.z)>.002){
    seitlich+=q.weg
    if(!e.walk)ohneWalk++
    if(q.traegt)stand++
    maxSprung=Math.max(maxSprung,q.sprung)
   }
  }
 }
 assert.deepEqual(durch,[11,2,5])
 assert(seitlich>.5)
 bericht.gegenverkehr={durch,seitlich,ohneWalk,stand,maxSprung}
 if(!referenz&&(stand<10||maxSprung>.1))fehler.push('Gegenverkehr · fehlender Halt oder Sprung')
 test.fertig()
}
// Der Spieler wartet in einem entfernten Raum. Die ausgewählte Figur
// beginnt am regulären Posten und sucht selbst den Weg zum gestellten Reiz.
function spaeter(n,id,ort,spieler){
 const s=start(n),e=s.enemies[id],m=karte(s.op),ziel=m.nodes[ort],p=m.nodes[spieler]
 const test=reihe(e.posten+' → '+ort)
 for(const q of s.enemies)if(q!==e)q.drillAbsent=true
 assert(e.group>=4&&ziel.phase>=4&&stand(s,p.x,p.y,p.z,.32))
 Object.assign(s.p,{x:p.x,y:p.y,z:p.z,yaw:face(p,e)})
 notice(s,ziel,220,false,'explosion',-1)
 assert(e.spur?.hinweis)
 let k=0
 const letzte=[]
 bild(s);test.messen(s,e,k)
 while(s.mode==='play'&&k<60*120&&!(e.spur?.suche&&s.t-e.spur.suche.beginn>.5)){
  step(s,{},dt);k++
  bild(s)
  const q=test.messen(s,e,k)
  letzte.push(q.sprung)
  if(letzte.length>66)letzte.shift()
 }
 assert(s.mode==='play'&&s.stage>=4&&e.spur?.suche&&!e.spur.suche.sichern&&len(e,ziel)<.68)
 const {meter}=test.fertig(),sprung=Math.max(...letzte)
 assert(meter>20)
 bericht.spaet.push({posten:e.posten,rolle:e.sw.rolle,ort,k,meter,sprung})
 if(!referenz&&sprung>.1)fehler.push(e.posten+' · Halt vor der Suche')
}
function bilanz(faelle){
 const werte=faelle.map(q=>q.sprung).sort((a,b)=>a-b)
 return {anzahl:werte.length,ueber20:werte.filter(x=>x>.2).length,
  p95:werte[Math.ceil(.95*werte.length)-1],max:werte.at(-1)}
}
function rueckwaerts(reihe){
 const r=reihe.filter(q=>Math.abs(q.winkel)>Math.PI/2&&q.weg>.0001)
 return {takte:r.length,ab:r[0].k,bis:r.at(-1).k,meter:r.reduce((s,q)=>s+q.weg,0),
  mitStand:r.filter(q=>q.traegt).length,mitSchritt:r.filter(q=>q.traegt&&q.vortrieb).length}
}
starts()
for(const hof of [false,true])for(const auf of [false,true])verfolgung(auf,hof)
gegenverkehr()
spaeter(6,21,'Hallensteg','Transporthof')
spaeter(8,29,'Regie','Bergportal')
spaeter(11,31,'Laderampe','Werkallee')
spaeter(12,19,'Rang','Projektorgang')
const {stopps,wache,tuer,wende}=bericht
const alle=bilanz(stopps),aufrecht=bilanz(stopps.filter(q=>!q.duck))
const patrouille=rueckwaerts(wache),kueche=rueckwaerts(wende)
const griff=tuer.find(q=>q.k===406),nachlauf=tuer.filter(q=>q.k>406)
const danach=bilanz(nachlauf),davor=bilanz(tuer.filter(q=>q.k<406))
const antritt=wache.find(q=>q.k===301).sprung,halt=wache.find(q=>q.k===508).sprung
assert.equal(griff.griff,7)
assert(griff.weg<.0001&&tuer.find(q=>q.k===405).weg>.02&&nachlauf.length===48)
// Der aktuelle Dienst erreicht in Zürich zusätzlich die Halte von E/24
// und E/26. Die vier früheren Stopps bleiben auf denselben Takten.
const zStopps=stopps.filter(q=>q.posten.startsWith('swiss01/')).map(q=>[q.posten,q.k])
assert.deepEqual(zStopps,[['swiss01/A/2',508],['swiss01/A/2',971],
 ...(referenz?[]:[['swiss01/E/24',1099],['swiss01/E/26',1174],['swiss01/E/27',1178],
   ['swiss01/E/26',1319],['swiss01/E/24',1360]]),['swiss01/C/9',1367],['swiss01/A/2',1434]])
if(!referenz){
 // Kloten hat bereits auf dem Stand 4.1 sieben aufrechte Halte.
 // Die beiden Wachen im Abschnitt D halten im selben Takt.
 const kloten=stopps.filter(q=>q.posten.startsWith('swiss02/')).map(q=>[q.posten,q.k])
 assert.deepEqual(kloten,[['swiss02/A/1',845],['swiss02/D/25',1180],['swiss02/E/31',1206],
  ['swiss02/D/24',1312],['swiss02/D/25',1312],['swiss02/B/6',1326],['swiss02/A/1',1420]])
 // Auf dem Kartenstand 2882f787 halten C/14 und C/15 gleichzeitig.
 // Zusätzlich zu der Anzahl die vier unveränderten Takte prüfen.
 assert.deepEqual(stopps.filter(q=>q.posten.startsWith('swiss10/')).map(q=>[q.posten,q.k]),
  [['swiss10/C/14',820],['swiss10/C/15',820],['swiss10/A/3',1270],['swiss10/C/14',1359]])
 assert.deepEqual(bericht.start.map(q=>q.stopps),[9,7,3,3,1,0,9,7,2,4,4,6])
}
assert.equal(aufrecht.anzahl,referenz?43:54)
assert.equal(alle.anzahl,referenz?44:55)
assert(stopps.every(q=>q.bewegung&&Number.isFinite(q.danach)))
assert(Math.abs(kueche.meter-1.141)<.001)
const phasen=bericht.kontakte.flatMap(q=>q.phasen)
bericht.bilanz={alle,aufrecht,patrouille,kueche,antritt,halt,davor,griff:griff.sprung,danach,
 nah:statistik(phasen,'nah'),plan:statistik(phasen,'plan'),belastet:statistik(phasen,'belastet')}
console.log(JSON.stringify(bericht.bilanz,rund,2))
if(process.env.GANGDATEI)writeFileSync(process.env.GANGDATEI,JSON.stringify(bericht,rund,2)+'\n')
// Die optionale Gegenprobe vergleicht die Simulationswege vor und nach
// dem Umbau. Die Schuhpositionen selbst sind ausdrücklich keine Vorgabe.
function spur(b){
 const ort=q=>[q.k,q.ort,q.yaw,q.weg]
 return {starts:b.start,zuerich:b.zuerich,wache:b.wache.map(ort),tuer:b.tuer.map(ort),wende:b.wende.map(ort),
  halt:b.stopps.map(q=>[q.posten,q.k,q.vorher,q.weg,q.danach,q.drehung]),
  suche:b.spaet.map(q=>[q.posten,q.ort,q.k,q.meter]),
  verkehr:[b.gegenverkehr.durch,b.gegenverkehr.seitlich]}
}
if(referenz){
 assert.equal(aufrecht.ueber20,31)
 assert(Math.abs(griff.sprung-.424723)<.0001&&antritt>.3&&halt>.22)
}else{
 if(process.env.GANGVERGLEICH){
  const vorher=JSON.parse(readFileSync(process.env.GANGVERGLEICH,'utf8'))
  const alt=spur(vorher),neu=JSON.parse(JSON.stringify(spur(bericht),rund))
  // Der optionale exakte Vergleich setzt dieselbe Karte und Besetzung
  // voraus. Die V4/V6-Sohlenprobe verwendet stattdessen v6-gang.mjs.
  assert.deepEqual(neu,alt,'Veränderter Simulationsweg')
 }
 for(const q of [alle,aufrecht])assert(q.ueber20===0&&q.p95<.06&&q.max<=.1,'Patrouillenstopps')
 assert(Math.max(griff.sprung,danach.max,davor.max,antritt,halt)<=.1,'Tür, Start oder Abfangen')
 for(const q of [patrouille,kueche])assert(q.mitSchritt>=q.takte/4,'Zu wenige gestützte Rückwärtsschritte')
 assert.deepEqual(fehler,[])
}
