// Drei Ausfahrten ab demselben Kampagnenstart. Nur Eingaben an step(),
// inklusive Gegenfeuer im Seitenfenster und Bremsen beim Vorbeiziehen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {add,angle,clamp,dist,face,len,stand,wall} from '../space.js'
import {dachAchse} from '../swiss-dachstation.js'
import {bordziel,gegenflug} from '../swiss-bordabwehr.js'
import {einschlagWagen} from '../swiss-konvoi.js'
import {injure} from '../combat.js'
import {lokal} from '../swiss-fuhrpark.js'
import {steuern} from './swiss-fahrer.mjs'
import {spielen} from './swiss-weg.mjs'

const map=karte('swiss03'),dt=1/120,r=x=>+x.toFixed(3)
const heckwinkel=w=>r(Math.abs(angle(w.turret-w.yaw+Math.PI))*180/Math.PI)
function start(){
 const s=newGame(false,map.id)
 s.difficulty='normal'
 return s
}
// Eigene Schadensprobe an einer Kopie des echten Schusstakts. Der Schuss
// in der Luft bleibt gefährlich, auch wenn die Bedienung sofort ausfällt.
function abbruch(text,id){
 for(const ursache of ['Station','Fahrer','Schütze','Wagen']){
  const s=lesen(text),v=s.sw.konvoi.find(w=>w.id===id),auto=s.sw.ride.flotte[0]
  const serien=v.salven,vorher=auto.hp
  const stumm=()=>{}
  if(ursache==='Fahrer'||ursache==='Schütze'){
   const e=s.enemies[v.sitze[ursache==='Fahrer'?0:1]]
   injure(s,e,999,e,'m82',stumm,{owner:'player',direct:true})
   assert(!e.hp)
  }else einschlagWagen(s,id,ursache==='Wagen'?v.hp:1,stumm,'lmg',ursache==='Station')
  for(let j=0;j<96;j++)step(s,{z:.84},dt)
  assert.equal(v.salven,serien,ursache+' ausgefallen')
  assert.equal(auto.hp,vorher-5,'Erster Schuss fliegt nach Ausfall weiter')
  assert(!s.sw.ride.beschuss.length)
  assert(lesen(JSON.stringify(s)),'Speichern nach Ausfall '+ursache)
 }
}
// Isolierte Kollisionsprobe mit dem tatsächlich abgefeuerten Geschoss.
// Nur in dieser Kopie steht ein weiterer Wagen auf der Flugbahn.
function deckung(text,id){
 const s=lesen(text),v=s.sw.konvoi.find(w=>w.id===id),auto=s.sw.ride.flotte[0]
 const hindernis=s.sw.konvoi.find(w=>w.id==='swiss03/kolonne')
 const q=s.sw.ride.beschuss[0],p=add(q.start,q.dir,dist(q.start,auto)*.58)
 Object.assign(hindernis,{x:p.x,y:p.y-1.4,z:p.z,yaw:auto.yaw})
 const vorher=auto.hp,schuesse=v.salven,treffer=[]
 const emit=e=>{if(e.type==='impact')treffer.push(e)}
 s.t+=dt
 const h=wall(s,q.start,q.dir,dist(q.start,auto))
 assert.equal(h.body?.fahrzeug,hindernis.id)
 for(let i=0;i<60;i++){
  gegenflug(s,dt,emit,()=>{})
  bordziel(s,v,dachAchse(v).basis,dt,emit,()=>{})
  s.t+=dt
 }
 assert.equal(treffer.length,1)
 assert(len(treffer[0].pos,h.at)<1e-6)
 assert.equal(auto.hp,vorher)
 assert(!s.sw.ride.beschuss.length&&!v.sichtung&&!v.zielt&&!v.folgeschuss)
 assert.equal(v.salven,schuesse)
}
function manöver(art){
 const s=start(),v=s.sw.ride.flotte[0],w=s.sw.konvoi.find(k=>k.id==='swiss03/verfolger')
 const figuren=w.sitze.map(id=>s.enemies[id].posten),bilder=[],ende=Symbol()
 let vorher={...w},ab=0,minimum=Infinity,endeWeg,schuss=0,laden=false,schaden=0
 function bild(grund){
  const p=lokal(v,w)
  bilder.push({grund,t:r(s.t),weg:r(w.strecke),x:r(w.x),z:r(w.z),vor:r(-p.z),rechts:r(p.x),
   tempo:r(w.speed),martin:r(v.speed),hp:w.hp,auto:r(v.hp),schuesse:w.salven||0,
   abweichungVomHeckGrad:grund==='Bordschuss'?heckwinkel(w):undefined})
 }
 bild('Anfang')
 try{
  steuern(s,map,i=>{
   const p=lokal(v,w)
   if(!ab&&p.z<6&&p.x<0){ab=s.t;bild('Links')}
   if(ab&&art==='bremsen'&&s.t-ab<2.3){i.z=0;i.jump=true}
   if(ab&&art==='feuern'&&w.hp){
    const {basis}=dachAchse(v)
    const ziel=dachAchse(w).basis
    const yaw=face(basis,ziel),pitch=Math.atan2(ziel.y-basis.y,dist(basis,ziel))
    i.dx=clamp(angle(yaw-s.p.yaw),-.032,.032)
    i.dy=clamp(pitch-s.p.pitch,-.025,.025)
    i.aim=true;i.fire=Math.abs(angle(yaw-v.turret))<.035&&Math.abs(pitch-v.pitch)<.035
   }
   step(s,i,dt)
   assert.equal(s.mode,'play')
   const weg=len(w,vorher)
   assert(weg<.34,'Positionssprung der Eskorte bei '+s.t+' '+JSON.stringify([vorher.x,vorher.y,vorher.z,w.x,w.y,w.z,w.speed]))
   assert(Math.abs(angle(w.yaw-vorher.yaw))<=1.37*dt,'Drehung bei '+s.t)
   assert(Math.abs(w.strecke-vorher.strecke-weg)<1e-5)
   minimum=Math.min(minimum,dist(v,w))
   if(vorher.geleit.absicht!==w.geleit.absicht)bild(w.geleit.absicht)
   if((w.salven||0)>schuss){
    const q=s.sw.ride.beschuss.find(q=>q.id===w.id&&q.nr===w.salven)
    assert(q&&len(q.start,dachAchse(w).start)<1e-6)
    assert.equal(q.schuetze,w.sitze[1])
    assert(w.speed>4&&lokal(v,w).z<0&&Math.abs(angle(w.turret-w.yaw))>2.36)
    for(const id of w.sitze)assert(s.enemies[id].hp&&s.enemies[id].board===w.id)
    if(!laden){
     const text=JSON.stringify(s),neu=lesen(text)
     assert(neu,'Aktives Gegenfeuer nicht ladbar')
     assert.deepEqual(neu.sw.ride.beschuss,s.sw.ride.beschuss)
     abbruch(text,w.id)
     deckung(text,w.id)
     for(const falsch of [
      q=>q.sw.ride.beschuss.push({...q.sw.ride.beschuss[0]}),
      q=>q.sw.ride.beschuss[0].schuetze=w.sitze[0],
      q=>q.sw.ride.beschuss[0].id='swiss03/kolonne',
      q=>q.sw.konvoi[0].geleit.ast='obst',
      q=>q.sw.konvoi[0].geleit.weg+=46
     ]){
      const kopie=JSON.parse(text)
      falsch(kopie);assert.equal(lesen(JSON.stringify(kopie)),null)
     }
     laden=true
    }
    bild('Bordschuss');schuss=w.salven
   }
   if(w.hp<vorher.hp){bild('Getroffen');schaden++;if(!w.hp)endeWeg=w.strecke}
   if(!w.speed&&vorher.speed&&w.defekt)bild('Wrack')
   vorher={...w,geleit:{...w.geleit}}
   if(s.t>=24)throw ende
  },false,{ziele:[]})
 }catch(e){if(e!==ende)throw e}
 bild('Ende')
 const treffer=s.sw.protokoll.filter(e=>e.id===w.id&&e.aktion==='Treffer · car1').length
 const log={art,id:w.id,figuren,minimum:r(minimum),treffer,schaden,bilder}
 console.log(JSON.stringify(log))
 assert(ab&&minimum>2.1)
 assert.deepEqual(w.sitze.map(id=>s.enemies[id].posten),figuren)
 assert.equal(s.sw.konvoi.filter(k=>k.id===w.id).length,1)
 assert.equal(v.maxHP-v.hp,treffer*5)
 if(art==='fahren'){
  assert(bilder.some(q=>q.grund==='einscheren'&&q.vor>10))
  assert(bilder.some(q=>q.grund==='voraus'&&q.vor>10))
  assert(s.sw.protokoll.some(q=>q.id===w.id&&q.aktion==='Bremsen'))
  assert(schuss>=3&&treffer&&laden)
 }else if(art==='feuern'){
  assert(!w.hp&&!w.speed&&w.waffenausfall&&w.strecke>endeWeg+1&&schaden===3)
  assert(!schuss&&!treffer&&lesen(JSON.stringify(s)))
 }else assert(!treffer&&dist(v,w)>60)
 return log
}
for(const art of ['fahren','bremsen','feuern'])manöver(art)

// Abbruch auf dem Viadukt ausschliesslich durch die eigene Dachstation.
// Die Crew bleibt auch beim erneuten Laden dort, wo sie ausgestiegen ist.
if(!process.argv.includes('--kurz')){
 const s=start(),ziele=['kolonne','verfolger','R1']
 steuern(s,map,i=>step(s,i,dt),false,{tempo:31.7,ziele})
 assert(s.sw.passed.car1&&!s.sw.seat)
 const car=s.sw.konvoi.find(w=>w.id==='swiss03/kolonne')
 assert.equal(car.hp,0)
 assert(car.stand&&car.strecke>0&&car.strecke<dist(map.nodes.Viadukt,map.nodes.Tunnelportal))
 assert(!s.sw.konvoi.some(w=>w.geleit?.sperre))
 const neu=lesen(JSON.stringify(s))
 assert(neu)
 for(const key of ziele){
  const id='swiss03/'+key
  assert.equal(neu.sw.konvoi.filter(v=>v.id===id).length,1)
  assert.equal(neu.sw.konvoi.find(v=>v.id===id).hp,0)
 }
 const nachher=neu.sw.konvoi.find(v=>v.id===car.id)
 assert(nachher.sitze.every(k=>neu.enemies[k].ausstieg===s.enemies[k].ausstieg))
 for(let k=0;k<60;k++)step(neu,{},dt)
 assert.equal(nachher.strecke,car.strecke)
 spielen(neu,0,()=>{},{leitweg:map.guides[0].slice(2).map(q=>q.name)})
 assert.equal(neu.mode,'report')
 assert.equal(neu.sw.konvoi.filter(v=>v.id===car.id).length,1)
 assert.equal(neu.sw.konvoi.find(v=>v.id===car.id),nachher)
 assert.equal(nachher.hp,0)
 assert.equal(nachher.strecke,car.strecke)
 assert.equal(len(nachher,car),0)
 console.log(JSON.stringify({id:car.id,ausfall:r(car.hit),halt:r(car.stand),ort:[r(car.x),r(car.z)],
  ankunft:r(s.t),strecke:r(car.strecke),sperre:false,bericht:r(neu.t),wrackErhalten:true}))
}

// Die Vorhut fährt von derselben Ausgangsposition in zwei Eingabeläufen los.
if(!process.argv.includes('--kurz'))for(const nebenweg of [false,true]){
 const s=start(),belege={},chef=s.sw.konvoi.find(v=>v.id==='swiss03/kolonne')
 let ring=false,nord=false,ankunft=false
 spielen(s,+nebenweg,(e,g)=>{
  if(e.type!=='hostile'||!e.flight)return
  const w=g.sw.konvoi.find(w=>w.sitze[1]===e.attacker),v=g.sw.ride.flotte.find(q=>q.id===g.sw.seat)
  const relativ=lokal(v,w)
  assert(w.speed>4&&v.hp&&relativ.z<0&&Math.abs(angle(w.turret-w.yaw))>2.36)
  belege[w.id]??={zeit:r(g.t),ast:w.geleit.ast,tempo:r(w.speed),vor:r(-relativ.z),sitz:v.id,
   abweichungVomHeckGrad:heckwinkel(w),schuetze:g.enemies[e.attacker].posten}
 },{ufer:nebenweg,obst:nebenweg,ziele:[],nachTakt(g){
  if(dist(chef,map.nodes.Aussenring)<6)ring=true
  if(ring&&dist(chef,map.nodes.Nordtor)<6)nord=true
  if(g.sw.passed.car1&&!ankunft){
   const sperre=g.sw.konvoi.find(v=>v.geleit?.sperre)
   assert(sperre&&sperre.hp&&sperre.zustand==='Posten'&&sperre.speed===0)
   const ziel=map.nodes.Halten
   assert(dist(sperre,ziel)<45&&Math.abs(sperre.z-ziel.z)<2)
   // Neben dem schräg stehenden Wagen bis unter das Vordach fahren.
   // Die ganze Fahrzeugbreite muss durch die rechte Durchfahrt passen.
   for(let x=sperre.x-7;x<ziel.x-9;x+=.35)assert(stand(g,x,ziel.y,ziel.z+4.5,1.18,2.72))
   ankunft={id:sperre.id,x:r(sperre.x),z:r(sperre.z),winkel:r(sperre.yaw)}
  }
 }})
 console.log(JSON.stringify({nebenweg,belege,zeit:r(s.t),hp:s.sw.ride.flotte.map(v=>r(v.hp))}))
 assert.equal(s.mode,'report')
 assert.equal(belege['swiss03/verfolger']?.sitz,'car1')
 assert.equal(belege['swiss03/vorhut']?.sitz,'car2')
 const vorne=s.sw.konvoi.find(v=>v.id==='swiss03/vorhut')
 assert.equal(vorne.geleit.ast,nebenweg?'obst':'vorhut')
 assert(ankunft&&ring&&nord,'Ankunft oder nördliche Umfahrung verfehlt')
 assert(vorne.geleit.sperre&&dist(vorne,map.nodes.Forstweg)<6&&vorne.door===1)
 assert(vorne.sitze.every(k=>!s.enemies[k].hp||s.enemies[k].ausstieg>=vorne.stand))
 console.log(JSON.stringify({ankunft,ring,nord,forstweg:[r(vorne.x),r(vorne.z),r(vorne.yaw)],ausstieg:vorne.sitze.map(k=>s.enemies[k].ausstieg)}))
 assert(!belege['swiss03/kolonne'])
 if(!nebenweg)assert.equal(belege['swiss03/R1']?.sitz,'car1')
 else assert.equal(s.sw.konvoi.find(v=>v.id==='swiss03/R1').zustand,'bereit')
}
