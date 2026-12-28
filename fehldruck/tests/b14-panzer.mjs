// B14/B15: echte Geschosse in einer freien Testaufstellung. Der Kontrollpunkt-
// und KI-Teil unten arbeitet getrennt davon mit vollständigen Missionsdaten.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {shot,fly,aimHit,injure,fireBack} from '../combat.js'
import {loadedSpec,makeGun} from '../weapons.js'
import {achse,fahrzeugMasse,fuhrparkSperre} from '../swiss-fuhrpark.js'
import {vec,eyes,add,face,len} from '../space.js'
import {karte} from '../swiss-karte.js'
import {fahren} from '../swiss-fahrt.js'
import {fahrwerk} from '../swiss-strassenantrieb.js'
import {einschlagWagen,konvoiSchritt,druckAufPanzer,abfahrt} from '../swiss-konvoi.js'
import {lesen} from '../swiss-lauf.js'
import {fundorte} from '../swiss-versorgung.js'
import {gegenangriff} from '../swiss-luftdienst.js'

const stumm=()=>{},dt=1/120
function start(n=11){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 s.difficulty='normal'
 return s
}
const typ=(s,kind)=>s.sw.konvoi.find(v=>v.kind===kind)
const gleich=(ist,soll)=>assert(Math.abs(ist-soll)<1e-6,ist+' ≠ '+soll)
const r=x=>+x.toFixed(3)
const bord={
 Kanone:{art:'tank',sek:false},Koax:{art:'tank',sek:true},
 PaveAlt:{art:'heli',pave:'rakete',sek:true},Pave:{art:'heli',pave:'rakete',sek:true,seite:1,version:4,alter:0},
 Minigun:{art:'ac',waffe:'minigun'},Spreng:{art:'ac',waffe:'spreng'},Schwer:{art:'ac',waffe:'schwer'}
}
const waffen=['pistol','eagle','m82','m82 hard','m82 explosive','rotation explosive','sg550 explosive','gl','sechser','werfer','quad','rocket',...Object.keys(bord)]
const orte=['Front','Seite','Heck','Turm','Boden']
const s=start(),m=karte(s.op),vorlagen=['apc','tank'].map(kind=>typ(s,kind))
s.enemies=[]
// Der gemeinsame Boden liegt ausserhalb der bebauten Karte auf y=0.
// Gleiche Entfernung zur Hülle, kein Streuwinkel. Der echte Flug bleibt aktiv.
function anordnen(vorlage){
 const v=structuredClone(vorlage)
 Object.assign(v,{x:-170,y:0,z:-300,yaw:.67,turret:.67,zustand:'unterwegs'})
 s.sw.konvoi=[v];s.t+=1
 return v
}
function schuss(v,name,ort,emit){
 const {w,d,h}=fahrzeugMasse(v.kind)
 const [x,z,y]={
  Front:[0,-d/2-6,1.35],Seite:[w/2+6,0,1.35],Heck:[0,d/2+6,1.35],
  Turm:[0,-7,h-.13],Boden:[w/2+1,0,7]
 }[ort]
 const p=achse(v,x,z,y),yaw=face(p,v),pitch=ort==='Boden'?-Math.PI/2:0
 Object.assign(s.p,{x:p.x,y:p.y-s.p.eye,z:p.z,yaw,pitch,hp:100})
 const richtung=vec(yaw,pitch),origin=add(eyes(s.p),richtung,.52)
 if(ort!=='Boden'){
  const hit=aimHit(s,origin,richtung,20)
  assert.equal(hit.body?.fahrzeug,v.id)
  assert.equal(!!hit.body.station,ort==='Turm')
 }
 if(bord[name]){
  s.sw.ride.flug.push({...origin,...bord[name],richtung,quelle:origin,nr:++s.sw.ride.schuss,flug:0})
  for(let i=0;i<20&&s.sw.ride.flug.length;i++){s.t+=dt;fahren(s,m,{},dt,dt,emit)}
  assert.equal(s.sw.ride.flug.length,0)
 }else{
  const [id,load='normal']=name.split(' ')
  const a={...loadedSpec(id,null,load),origin,id,load,seed:12345,yaw,pitch,spread:0,serial:s.stats.shots+1,hand:'R'}
  if(id==='werfer')Object.assign(a,{carrier:'akm',support:'werfer'})
  shot(s,a,emit)
  for(let i=0;i<500&&s.projectiles.length;i++){s.t+=dt;fly(s,dt,emit)}
  assert.equal(s.projectiles.length,0)
 }
}
function messen(vorlage,name,ort){
 const v=anordnen(vorlage),ereignisse=[],emit=e=>ereignisse.push(e)
 schuss(v,name,ort,emit)
 const differenz=v.maxHP-v.hp
 if(!differenz){
  if(name==='Minigun'&&v.kind==='tank'&&ort!=='Boden'){
   assert(ereignisse.some(e=>e.name==='bord_abpraller'))
   return '0 / –'
  }
  assert.equal(ort,'Boden',name+' '+ort)
  assert(['pistol','eagle','m82','m82 hard','rotation explosive','Koax','Minigun'].includes(name),name)
  return '0 / –'
 }
 if(ort!=='Boden'){
  const basis={pistol:4.44,eagle:8.28,m82:57,'m82 hard':72.96,'m82 explosive':105.75,
   'rotation explosive':65.25,'sg550 explosive':35.25,gl:135,sechser:135,werfer:98,quad:88,rocket:190,
   Kanone:350,Koax:9.6,PaveAlt:370,Pave:315,Minigun:9.6,Spreng:165,Schwer:820}
  gleich(differenz,Math.min(v.maxHP,basis[name]*(ort==='Front'?.9:ort==='Heck'?1.25:1)))
 }
 let n=1
 while(v.hp&&n<180){schuss(v,name,ort,emit);n++}
 assert.equal(v.hp,0,name+' '+ort)
 assert.equal(v.zustand,'Wrack');assert.equal(v.speed,0)
 assert.equal(ereignisse.filter(e=>e.type==='boom'&&e.ball===1.65).length,1)
 assert.equal(einschlagWagen(s,v.id,900,emit,'rocket'),false)
 assert.equal(fuhrparkSperre(s,false).filter(q=>q.fahrzeug===v.id&&q.panzerwrack).length,1)
 return r(differenz)+' / '+n
}
for(const vorlage of vorlagen){
 console.log('\n| '+vorlage.kind+' | '+orte.join(' | ')+' |\n|---|---|---|---|---|---|')
 for(const name of waffen)console.log('| '+name+' | '+orte.map(ort=>messen(vorlage,name,ort)).join(' | ')+' |')
}

// Sichtdeckung an einem zweiten Rumpf. Nur die tatsächlich freie Strecke zählt.
{
 const v=anordnen(vorlagen.find(q=>q.kind==='tank'))
 const src=abstand=>achse(v,fahrzeugMasse(v.kind).w/2+abstand,0,.1)
 const wirkung=abstand=>{
  v.hp=v.maxHP
  druckAufPanzer(s,src(abstand),5.8,190,null,stumm,'rocket')
  return v.maxHP-v.hp
 }
 gleich(wirkung(5.81),0);gleich(wirkung(2.9),95)
 const schirm={...v,...src(1.94),y:0,id:'deckung'}
 s.sw.konvoi.push(schirm)
 gleich(wirkung(4.1),0);assert(schirm.hp<schirm.maxHP)
 s.sw.konvoi.pop();gleich(wirkung(4.1),190*(1-4.1/5.8))
 // Mehrere Ziele im selben Radius. Der Direkttreffer ist schon gebucht.
 const zweiter={...v,...src(2.1),y:0,id:'nachbar'}
 s.sw.konvoi.push(zweiter)
 const vorher=v.hp
 druckAufPanzer(s,src(.1),5.8,190,v.id,stumm,'rocket')
 gleich(v.hp,vorher);assert(zweiter.hp<vorher)
}
function laden(q){
 const kopie=lesen(JSON.stringify(q))
 assert(kopie,q.op+' Kontrollpunkt')
 assert.deepEqual(kopie.sw.konvoi,JSON.parse(JSON.stringify(q.sw.konvoi)))
 return kopie
}
for(const n of [6,10,11]){
 const alt=start(n)
 assert(alt.sw.konvoi.every(v=>v.antriebsausfall===undefined))
 for(const vorlage of laden(alt).sw.konvoi.filter(v=>['tank','apc'].includes(v.kind))){
  const wagen=q=>q.sw.konvoi.find(v=>v.id===vorlage.id)
  for(const ziel of ['Motor','Turm','Wrack']){
   let q=structuredClone(alt),v=wagen(q)
   const log=[],emit=e=>log.push(e)
   abfahrt(q,v,emit)
   v.speed=3
   const kontakt=(wert,station)=>einschlagWagen(q,v.id,wert,emit,'rocket',station,{at:achse(v,0,fahrzeugMasse(v.kind).d/2,1)})
   if(ziel==='Turm'){
    kontakt(52,true)
    assert.equal(wagen(laden(q)).trefferTurm,52)
    kontakt(52,true)
    assert(v.waffenausfall&&!v.antriebsausfall&&v.hp>0&&v.speed>0)
   }else if(ziel==='Motor'){
    kontakt(190,false)
    assert(v.antriebsausfall&&!v.waffenausfall&&!v.defekt&&v.hp>0&&v.speed===0)
   }else{
    kontakt(999,false)
    assert(v.defekt&&!v.hp&&v.zustand==='Wrack'&&v.speed===0)
    assert.equal(log.filter(e=>e.type==='boom').length,1)
   }
   q=laden(q);v=wagen(q)
   const vorher={x:v.x,y:v.y,z:v.z}
   for(let j=0;j<30;j++){q.t+=dt;konvoiSchritt(q,dt,emit,injure,fireBack)}
   if(ziel!=='Turm'){
    gleich(len(vorher,v),0)
    assert(!gegenangriff(q).gruppen.includes(v.id))
   }
   if(ziel==='Wrack'){
    assert.equal(log.filter(e=>e.type==='boom').length,1)
    assert(!v.zielt&&!v.ziel&&!v.salven)
   }
   laden(q)
   const falsch=structuredClone(q),w=wagen(falsch)
   if(ziel==='Motor')w.speed=1
   else if(ziel==='Turm')w.trefferTurm=103
   else w.antriebsausfall='ja'
   assert.equal(lesen(JSON.stringify(falsch)),null)
  }
 }
}
// Im Werk reagiert das Geschütz nach einem Motorstopp weiterhin auf ein
// Ziel in freier Sicht. Nach dem Turmausfall wird auch die Warnung verworfen.
for(const ausfall of ['Motor','Turm','Wrack']){
 let q=start(),v=typ(q,'tank')
 abfahrt(q,v,stumm)
 einschlagWagen(q,v.id,ausfall==='Wrack'?999:135,stumm,'gl',ausfall==='Turm',{at:achse(v,0,3.7,1)})
 q=laden(q);v=typ(q,'tank')
 const basis={x:-170,y:0,z:-300,yaw:0,turret:0}
 Object.assign(v,basis);q.sw.konvoi=[v]
 Object.assign(q.p,achse(v,0,-35))
 const feuer=[]
 for(let i=0;i<240;i++){
  q.t+=dt;konvoiSchritt(q,dt,e=>{if(e.type==='hostile')feuer.push(e)},injure,fireBack)
 }
 assert.equal(feuer.length,ausfall==='Motor'?1:0,ausfall)
 if(ausfall==='Motor')gleich(len(basis,v),0)
}
// Geschützte Ziele und alte Aufrufer.
{
 const q=start(13),v=typ(q,'apc')
 assert.equal(einschlagWagen(q,v.id,228,stumm,'m82'),false)
 abfahrt(q,v,stumm)
 for(let i=1;i<=3;i++){
  assert(einschlagWagen(q,v.id,141,stumm,'m82',false,{load:'explosive'}))
  assert.equal(v.treffer,i)
 }
 assert(v.abbruch&&v.hp>0&&!v.defekt)
 assert.equal(einschlagWagen(q,v.id,228,stumm,'m82'),false)
 const kisten=fundorte(q).filter(f=>f.m82).map(f=>f.m82)
 assert.deepEqual(kisten,[8,8,5])
 const g=q.w.slots.find(g=>g.id==='m82')
 assert.equal(g.mag+g.reserve,13)
}
{
 const q=start(10),v=typ(q,'tank')
 einschlagWagen(q,v.id,48,stumm);gleich(v.maxHP-v.hp,9.6)
 einschlagWagen(q,v.id,165,stumm,undefined,true)
 assert(v.waffenausfall&&v.hp>0)
 laden(q)
 const eigener=start(),tank=eigener.sw.ride.flotte.find(v=>v.id==='tank')
 eigener.sw.seat=tank.id
 einschlagWagen(eigener,tank.id,999,stumm,'rocket')
 assert.equal(tank.hp,tank.maxHP)
 const pave=start(6).sw.ride.flotte[0].pave
 assert.deepEqual(pave.raketen,[4,4]);assert.equal(pave.reserve,24)
 assert.deepEqual(['gl','sechser','rocket','quad'].map(id=>{const g=makeGun(id);return g.mag+g.reserve}),[4,12,3,8])
}

// Reales Fensterband in 11. Die Druckprobe erfolgt auf der Einschlagseite.
{
 const q=start(),v=typ(q,'tank'),g=karte(q.op).solids.find(b=>b.kind==='sglass'&&b.id==='Glasdach · Fensterband')
 Object.assign(v,{x:g.x+3,y:g.y-1.35,z:g.z+4.7,yaw:0,turret:0})
 const src={x:g.x+3,y:g.y,z:g.back-.035},richtung={x:0,y:0,z:1}
 const von=add(src,richtung,-1.5)
 const scheibe=aimHit(q,von,richtung,4).body
 assert.equal(scheibe?.kind,'sglass')
 q.sw.ride.flug.push({...von,quelle:von,nr:++q.sw.ride.schuss,flug:0,richtung,art:'tank',sek:false})
 fahren(q,karte(q.op),{},dt,dt,stumm)
 assert.equal(q.sw.ride.flug.length,0)
 gleich(v.hp,v.maxHP)
 assert.equal(q.damage[scheibe.damageId]?.level,1)
 assert(q.sw.ride.treffer==null||q.sw.ride.treffer<q.t)
 druckAufPanzer(q,{...src,z:g.front+.035},6,350,null,stumm,'rocket')
 assert(v.hp<v.maxHP)
}
{
 const q=start(10),dienst=q.sw.flugplatz.wagen
 const hp=dienst.hp
 assert(einschlagWagen(q,'swiss10/dienst',20,stumm,'rocket',true,{at:dienst}))
 gleich(dienst.hp,hp-20)
 assert(!dienst.waffenausfall&&!dienst.antriebsausfall)
}

// Ein Wrack sperrt die schmale Werkroute nicht mehr. Die intakte Wanne bleibt fest.
for(const kaputt of [false,true]){
 const q=start(),v=typ(q,'tank'),eigen=q.sw.ride.flotte[0]
 q.sw.seat=q.sw.belegt='tank';eigen.state='fahrt';eigen.speed=9
 Object.assign(v,achse(eigen,0,-8.5))
 if(kaputt)einschlagWagen(q,v.id,999,stumm,'rocket')
 const punkt={...eigen}
 for(let j=0;j<120;j++){q.t+=dt;fahrwerk(q,karte(q.op),eigen,{z:1},dt,stumm)}
 assert(kaputt?len(eigen,punkt)>8.5:len(eigen,punkt)<2)
}

// Optionales Kapitel mit unveränderten Eingaben des bisherigen Prüfstands.
if(process.argv.includes('--fahrt')){
 const {spielen}=await import('./swiss-weg.mjs')
 const q=start(),schuesse=[],ausfaelle=[]
 const lauf=spielen(q,0,(e,s)=>{
  if(e.type==='shot'&&e.bord)schuesse.push([s.t,e.id])
  if(e.type==='boom'&&e.ball===1.65)ausfaelle.push(e.pos)
 },{})
 assert(q.sw.done&&q.mode==='report')
 const panzer=q.sw.konvoi.filter(v=>['tank','apc'].includes(v.kind))
 console.log('Werk',lauf.sekunden,schuesse,ausfaelle,panzer.map(v=>[v.id,v.hp,v.zustand]))
 const einsatz=['schuetze','gegenpanzer','querstand','hofreserve','allee','glaswache']
 assert.equal(ausfaelle.length,einsatz.length)
 assert.deepEqual(panzer.filter(v=>!v.hp&&v.zustand==='Wrack').map(v=>v.id.slice(8)),einsatz)
 assert(panzer.filter(v=>!einsatz.includes(v.id.slice(8))).every(v=>v.hp===v.maxHP&&v.zustand==='bereit'))
}

console.log('B14/B15: 190 Messungen, Druckdeckung, getrennte Ausfälle, Kontrollpunkte und Sonderregeln bestanden.')
