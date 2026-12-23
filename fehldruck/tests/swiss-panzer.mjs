// Ganze Kapitel mit der regulären KI und nur mit step-Eingaben. Eine
// angegebene Geleitdatei kann die vier hier sonst mitgespielten 10er ersetzen.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {validGeleit,uebergabe} from '../swiss-dienst.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {fundorte} from '../swiss-versorgung.js'
import {eigeneFahrt,fahrzeugMasse,lokal} from '../swiss-fuhrpark.js'
import {angle,clear,dist,face} from '../space.js'
import {sichtfenster} from './swiss-fahrer.mjs'
import {spielen} from './swiss-weg.mjs'
const rund=x=>+x.toFixed(2)
const varianten={keine:['escort','R3'],escort:['R3'],R3:['escort'],beide:[]}
function vorher(){
 const liste={}
 for(const [name,ziele] of Object.entries(varianten)){
  const s=newGame(false,'swiss10')
  s.difficulty='normal';spielen(s,0,()=>{},{ziele})
  assert.equal(s.mode,'report')
  liste[name]=uebergabe(s)
 }
 return liste
}
// Die Breite wird ohne HUD aus der Wagenhülle und der Blickrichtung bei
// 16:9 ermittelt. Der Test zählt nur freie Sicht zum Ziel im Kamerabild.
function breite(b,q,ziel,d){
 const a=angle(face(b,ziel)-b.yaw),t=Math.tan(b.fov*Math.PI/360),f=t*16/9
 if(Math.abs(Math.tan(a))>f||Math.cos(a)<=0||Math.abs(Math.atan2(ziel.y-b.y,d)-b.pitch)>Math.atan(t))return 0
 const m=fahrzeugMasse(q.kind),winkel=angle(q.yaw-b.yaw)
 return 50*(Math.abs(Math.sin(winkel))*m.d+Math.abs(Math.cos(winkel))*m.w)/(d*f*Math.cos(a))
}
function ausfahrt(n,modus,profil,geleit,option){
 const s=newGame(false,n===3?'swiss03':'swiss11',2,structuredClone(geleit))
 s.difficulty=profil
 const m=karte(s.op),status={},kontrollen=new Set(),trupp=new Set(),geschosse={rocket:0,lmg:0}
 let anschluss=0,rueckwaerts=0,verlust=false,erneut=false,unterwegs=false,beobachtet=false,takte=0
 assert(lesen(JSON.stringify(s)))
 for(const q of geleit){
  const v=s.sw.konvoi.find(e=>e.id===q.id)
  assert(v&&v.sitze.length===q.sitze.length)
  assert(dist(v,m.nodes[q.kind==='car'?'Ostring':'Nebenstrasse'])<9)
  for(const sitz of q.sitze){
   const e=s.enemies[v.sitze.find(k=>s.enemies[k].seat===sitz.sitz)]
   assert.equal(e.posten,sitz.person);assert.equal(e.hp,sitz.hp)
   assert.equal(e.board,v.id)
   assert.equal(!!e.disarmed,sitz.entwaffnet);assert.equal(!!e.helmetOff,sitz.helm)
  }
 }
 const lauf=spielen(s,modus,(e,g)=>{
  if(e.type==='swissSave'){assert(lesen(JSON.stringify(g)),'Kontrollpunkt '+g.sw.phase);kontrollen.add(g.sw.phase)}
  if(e.type==='shot'&&e.bord)geschosse[e.id]++
  if(e.type==='shot'&&!e.bord&&!g.sw.seat&&g.sw.passed.tank)anschluss++
 },{...option,vorTakt(g,i){
  const v=eigeneFahrt(g)
  if(v.state!=='fahrt')return
  const q=status[v.id]??={start:g.t,zeit:0,vorher:0,seit:v.km,luecke:0,blindweg:0,breite:{},nah:{},sicht:{},reaktion:0,parallel:0,eng:1e5}
  const t=g.t-q.start;q.zeit=t
  if(v.speed<-.2)rueckwaerts+=1/120
  if(takte++%12)return
  const b=fahrtBlick(g,m)
  let kontakt=false
  for(const w of g.sw.konvoi){
   const d=dist(w,v),k=w.id.startsWith('swiss10/')?w.id:w.id.split('/')[1]
   if(w.id==='swiss11/gegenpanzer'&&option.schutz){
    const sichtbar=sichtfenster(g,m,w)
    if(v.x>802&&sichtbar)beobachtet=true
    if(beobachtet&&v.speed<-.2&&!sichtbar&&!w.sichtung&&!w.zielt)verlust=true
    if(verlust&&v.speed>1&&sichtbar)erneut=true
   }
   if(v.id==='car2'&&k==='vorhut'&&w.geleit?.wechsel!=null&&
      dist(w,m.nodes[option.obst?'Lagerplatz':'Milchhof'])<8)q.wechsel=true
   if(w.escaped||d>240)continue
   q.eng=Math.min(q.eng,d)
   if(v.id==='car1'&&k==='verfolger'&&Math.abs(lokal(v,w).z)<6&&d<10&&v.speed>15&&w.speed>15)q.parallel+=.1
   if(v.id==='car1'&&k==='kolonne'&&w.bremslicht&&v.antrieb.hall)q.tunnel=true
   const sicht=sichtfenster(g,m,w)
   if(!sicht)continue
   const prozent=breite(b,w,sicht.z,d)
   if(!prozent)continue
   kontakt=true
   q.erster??=t
   q.sicht[k]=(q.sicht[k]||0)+.1
   q.breite[k]=rund(Math.max(q.breite[k]||0,prozent))
   q.nah[k]=rund(Math.min(q.nah[k]??1e5,d))
  }
  for(const e of g.enemies){
   if(e.hp<=0||e.board||e.escaped||dist(v,e)>102)continue
   if(e.visible||e.state==='combat'){q.reaktion++;trupp.add(e.id)}
   const kopf={...e,y:e.y+1.31-(e.duck||0)}
   if(Math.abs(angle(face(b,e)-b.yaw))<Math.atan(Math.tan(b.fov*Math.PI/360)*16/9)&&clear(g,b,kopf)){
    kontakt=true;q.fuss??=t
    if(v.kind==='tank'&&e.id>=26&&e.id<=28)(q.ost??={})[e.id]=rund((q.ost[e.id]||0)+.1)
   }
  }
  if(v.x>353&&v.x<391&&v.z>155)unterwegs=true
  if(kontakt){
   q.luecke=Math.max(q.luecke,t-q.vorher);q.vorher=t
   q.blindweg=Math.max(q.blindweg,v.km-q.seit);q.seit=v.km
  }
 }})
 assert(s.sw.done&&s.mode==='report'&&!s.sw.seat&&kontrollen.size)
 for(const v of s.sw.ride.flotte){
  const q=status[v.id]
  assert(s.sw.passed[v.id]&&q.zeit>0&&q.eng>1)
  q.zeit=rund(q.zeit);q.km=rund(v.km);q.hp=rund(v.hp)
  q.luecke=rund(Math.max(q.luecke,q.zeit-q.vorher))
  q.blindweg=rund(Math.max(q.blindweg,v.km-q.seit))
  for(const k of ['eng','parallel','erster','fuss'])if(q[k]!=null)q[k]=rund(q[k])
  for(const k of Object.keys(q.sicht))q.sicht[k]=rund(q.sicht[k])
  delete q.vorher;delete q.start;delete q.seit
 }
 const details={modus,profil,option,sekunden:lauf.sekunden,status,geschosse,anschluss,rueckwaerts:rund(rueckwaerts),verlust,erneut,
  alarmierte:[...trupp],konvoi:s.sw.konvoi.map(v=>[v.id,v.zustand,rund(v.strecke),v.salven||0,v.sitze.filter(k=>s.enemies[k].ausstieg).length])}
 console.log(JSON.stringify(details))
 if(n===3){
  const {car1,car2}=status
  assert(option.ufer?car1.parallel>=2:car1.tunnel)
  assert(car2.wechsel&&car2.nah.vorhut<100)
  assert(car1.km>(option.ufer?2850:2780)&&car2.km>(option.obst?1690:1790))
  const wagen=s.sw.konvoi.find(v=>v.id.endsWith('/kolonne'))
  assert(wagen.strecke>2550&&wagen.sitze.every(k=>s.enemies[k].ausstieg))
 }else{
  const tank=s.sw.ride.flotte.find(v=>v.kind==='tank'),{w,d}=fahrzeugMasse(tank.kind)
  for(const f of fundorte(s).filter(f=>f.raum==='Glasdach')){
   const p=lokal(tank,f)
   assert(Math.abs(p.x)>w/2+.42||Math.abs(p.z)>d/2+.42,'Vorrat im Laufwerk')
  }
  assert(anschluss>0)
  if(option.ziele?.length===0)assert.equal(s.sw.ride.schuss,0)
  if(option.mg)assert(!geschosse.rocket&&geschosse.lmg>1)
  if(option.gemischt)assert(geschosse.rocket&&geschosse.lmg)
  if(option.schutz)assert(rueckwaerts>1&&verlust&&erneut)
  if(option.waschplatz)assert(unterwegs)
  if(modus===1){
   assert.equal(s.sw.konvoi[1].salven??0,0)
   assert(Object.keys(status.tank.ost||{}).length>=1)
  }
  for(const v of geleit)assert(s.sw.konvoi.find(w=>w.id===v.id).strecke>5)
 }
}
const [gruppe='alle',datei]=process.argv.slice(2)
assert(['alle','auto','sicht','geleit','direkt','ost','tempo','kurve'].includes(gruppe),'Unbekannte Prüfgruppe')
if(gruppe==='sicht')for(const modus of [0,1])ausfahrt(11,modus,'normal',[],{ziele:[]})
if(['alle','auto'].includes(gruppe))for(const ufer of [false,true])for(const obst of [false,true])
 // Freie Beobachtungsfahrt wie vor der Dachstation. Ein früher Treffer
 // im Werkhof verhindert andernfalls den zu prüfenden Abzweig der Vorhut.
 ausfahrt(3,+ufer,'normal',[],{ufer,obst,ziele:[]})
if(['alle','geleit','direkt','ost'].includes(gruppe)){
 const daten=datei?JSON.parse(readFileSync(datei,'utf8')):vorher()
 for(const [name,weg] of Object.entries(varianten)){
  const liste=daten[name]
  assert(validGeleit(liste));assert.deepEqual(liste.map(w=>w.id.slice(8)).sort(),['R3','escort'].filter(k=>!weg.includes(k)))
  for(const modus of gruppe==='direkt'?[0]:gruppe==='ost'?[1]:[0,1]){
   for(const waffen of [{ziele:[]},{mg:true},{gemischt:true}])ausfahrt(11,modus,'normal',liste,{geleit:name,...waffen})
  }
 }
}
if(['alle','tempo','kurve'].includes(gruppe)){
 for(const profil of ['easy','normal','hard']){
  if(gruppe!=='kurve')for(const modus of [0,1])for(const tempo of [8.4,13.4])
   ausfahrt(11,modus,profil,[],{tempo,gemischt:true})
  if(gruppe!=='tempo')ausfahrt(11,0,profil,[],{schutz:true,ziele:[]})
 }
 if(gruppe!=='tempo')ausfahrt(11,0,'normal',[],{waschplatz:true,ziele:[]})
}
