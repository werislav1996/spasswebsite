// node tests/b05-munition.mjs [--csv] · aus fehldruck/ aufrufen
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {shot,fly} from '../combat.js'
import {gyroFaktor} from '../arsenal112-mechanik.js'
import {eyes} from '../space.js'
import {GUNS,VARIANTS,MODULE,makeGun,planGun,weaponSpec,cartridge,loadedSpec} from '../weapons.js'
import {canPair,supports,waehleTeil} from '../ausruestung.js'
import {loadTypes,loadName,effectOf,validLoad,setRounds} from '../munition.js'
import {neuesModul} from '../unterlauf.js'

const dt=1/120,hp=10000
// Zeit zwischen Kontakten nach Profil, mit Leerwechsel am Magazinende.
function ausstattung(q,load){
 const {id,variant,carrier,hand,pair}=q
 let g=makeGun(carrier||id)
 if(pair){
  const plan=planGun(g,variant,waehleTeil(g,'akimbo',true,variant))
  assert(plan.ok,id+' Paar')
  g=plan.gun
  g.turn=hand
 }
 if(carrier){
  g.support=id
  g.under={...neuesModul(),active:true,selected:load,rounds:[load]}
 }else if(['sechser','sw500'].includes(id)){
  if(hand==='L')g.leftChamberLoads[g.leftChamber]=load
  else g.chamberLoads[g.chamber]=load
 }else setRounds(g,[load],hand==='L')
 const w={slots:[g],slot:0,variant}
 assert.equal(cartridge(w,g,hand),load)
 const b=weaponSpec(w,g,hand)
 const profil=loadedSpec(id,carrier?null:variant,load)
 // Die paarweise geführte Baikal hat stets zwei kurze Läufe.
 const kurz=id==='double'&&pair
 if(kurz)assert.equal(g.barrel,'short')
 assert.equal(b.range,profil.range*(kurz?.92:1))
 for(const key of ['damage','pellets'])assert.equal(b[key],profil[key])
 return b
}
function messen(q,load,n,frueh=false){
 const {id,variant,carrier,hand,pair}=q
 const b=ausstattung(q,load),s=newGame(),e=s.enemies[0]
 s.t=s.uiTime=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 Object.assign(s.p,{x:17,y:0,z:63,eye:1.18,yaw:0,pitch:0})
 Object.assign(e,{x:17,y:0,z:58,hp,vest:0,yaw:0})
 s.enemies=[e]
 if(id==='murmeltier'){
  s.p.ground=true;s.w.slot=1;s.w.slots[1]=makeGun(id)
 }
 let schub=0,welle=0,nachbrand=0,booms=0,zuletzt,treffer=0,takte=0
 const emit=a=>{
  if(a.type==='boom')booms++
  if(a.type==='blood'){
   assert.equal(a.target,0)
   assert(['chest','abdomen'].includes(a.bodyZone),id+' '+load+' '+a.bodyZone)
   // Die Mikrorakete beschleunigt bis zur Endgeschwindigkeit. Jede
   // Kontaktposition einzeln auswerten, auch wenn die Wache zurückweicht.
   if(id==='gyrojet'){
    const p=eyes(s.p),t=a.at
    const nah=Math.round(b.damage*gyroFaktor(Math.hypot(t.x-p.x,t.y-p.y,t.z-p.z)))
    schub+=b.bodyDamage==null?nah:Math.round(b.bodyDamage*nah/b.damage)
   }
   treffer++
  }
 }
 const tick=()=>{
  s.t+=dt
  const vorher=e.hp
  if(frueh&&zuletzt&&s.t-zuletzt>=.25)e.x=22
  const brand=e.burn
  fly(s,dt,emit)
  if(e.burn&&!zuletzt)zuletzt=s.t
  if(brand&&vorher!==e.hp){
   // Auch beim Bolzen kann der zweite Direktkontakt auf einen Brandtakt fallen.
   const kontakt=e.impact?.last?.at===s.t?e.impact.last.damage:0
   const hitze=vorher-e.hp-kontakt
   if(hitze>0){nachbrand+=hitze;takte++}
  }
 }
 let ab=10
 for(let j=0;j<n;j++){
  if(j)ab+=id==='murmeltier'?(load==='normal'?.11:.85):j%b.cap===0?b.empty:b.rate
  while(s.t+1e-6<ab)tick()
  // Bei schweren Direkt- und Sprengtreffern kann das Prüfziel nach zwei Treffern
  // umkippen. Nur die Pose für die identische dritte Trefferzone aufrichten.
  if(['werfer','s18','billard','murmeltier'].includes(id)&&e.impact?.posture==='fall')delete e.impact
  const vorher=e.hp
  if(id!=='murmeltier'||!j)shot(s,{...b,id,load,variant:carrier?null:variant,carrier,hand,akimbo:pair,serial:j+1,owner:'player',
   type:'shot',origin:eyes(s.p),yaw:0,pitch:0,spread:0,seed:135,alt:false,zug:1},emit)
  if(id==='murmeltier'){
   // Der erste Abzug stellt das Gerät ab. Erst das montierte Modul
   // erzeugt nach der Absetzzeit den eigentlichen Treffer.
   const d=s.boden138
   assert(d&&d.load===load)
   if(!j){d.zeit=.22;d.bereit=true;d.pitch=.19}
   const munition=d.vorrat
   d.feuer=true;tick();d.feuer=false
   assert.equal(d.vorrat,munition-1)
  }
  for(let k=0;k<120&&s.projectiles.length;k++)tick()
  assert.equal(s.projectiles.length,0)
  if(e.burn&&!zuletzt)zuletzt=s.t
  if(load==='explosive'&&!['bow','luchs'].includes(id)){
   const aktuell=e.wellen||[]
   welle+=aktuell.reduce((total,x)=>total+(x[0]>=s.t-1e-6?x[1]:0),0)
  }else if(id==='werfer'&&load==='normal')welle+=vorher-e.hp
  else if(['bow','luchs'].includes(id)&&load==='explosive')welle+=vorher-e.hp-(b.bodyDamage??b.damage)
 }
 for(let k=0;k<630&&(e.burn||s.fireZones?.length);k++)tick()
 assert(!e.burn&&!s.fireZones?.length)
 const total=hp-e.hp
 assert(total>0&&total<hp,id+' '+load+' '+total)
 assert.equal(booms,load==='explosive'?n*(id==='ksg'?1:b.pellets):id==='werfer'&&load==='normal'?n:0)
 if(id!=='werfer'||load!=='fire')assert.equal(treffer,n,id+' '+load)
 if(id==='gyrojet')assert.equal(total-welle-nachbrand,schub)
 else if(id!=='werfer'&&b.bodyDamage!=null)assert.equal(total-welle-nachbrand,b.bodyDamage*b.pellets*n,[id,load,n,total,welle,nachbrand].join(' '))
 if(load==='fire'||load==='dragon')assert(takte>0&&nachbrand>0)
 return {direkt:total-welle-nachbrand,welle,nachbrand,total,takte}
}
const zeilen=[],fehlend=[],faelle=[]
for(const [id] of Object.entries(GUNS)){
 const serien=[null,...Object.keys(VARIANTS).filter(v=>VARIANTS[v].id===id)]
 for(const variant of serien){
  const solo={id,variant,hand:id==='dual'?'L':'R'}
  faelle.push(solo)
  if(canPair(id))for(const hand of ['R','L'])faelle.push({...solo,hand,pair:true})
  for(const support of supports(id))if(Object.hasOwn(MODULE,support))faelle.push({...solo,carrier:id,id:support})
 }
}
for(const q of faelle){
 const {id,variant,hand,pair,carrier}=q
 const name=[carrier,variant,id,pair?'Paar':null,hand].filter(Boolean).join('/')
 const typ=carrier?null:variant,sorten=loadTypes(id,typ)
 for(const load of sorten){
  assert(validLoad(id,typ,load))
  assert(loadName(id,load)&&effectOf(id,load))
  ausstattung(q,load)
  if(!['fire','dragon','explosive'].includes(load)){
   zeilen.push([name,load,'–','–','–','–','–','–','–','Auswahl geprüft, kein Brand-/Explosivvergleich'])
   continue
  }
  const basis=sorten.includes('normal')?'normal':'hard'
  if(basis==='hard'){
   assert.equal(variant,'prisma')
   assert.equal(ausstattung(q,basis).damage,VARIANTS.prisma.damage)
  }
  for(const n of [1,3]){
   const normal=messen(q,basis,n).total
   if(!['werfer','gyrojet'].includes(id))assert.equal(normal,ausstattung(q,basis).damage*ausstattung(q,basis).pellets*n)
   for(const frueh of id==='werfer'&&n===1?[false,true]:[false]){
    const {direkt,welle,nachbrand,total,takte}=messen(q,load,n,frueh)
    const ok=frueh?total>0&&total<normal:total>normal
    const row=[name,frueh?'fire (0,25 s)':load,n,normal,direkt,welle,nachbrand,total,takte,ok?'bestanden':'Fehler']
    if(!ok)fehlend.push(row)
    zeilen.push(row)
   }
  }
 }
}
// Gleiche Wege gegen Schutz, Visierhöhe und Deckung mit dem normalen Spielmodell.
function schutz(load,eye,art){
 const s=newGame(),e=s.enemies[art==='Schild'?17:16],noop=()=>{}
 s.t=s.uiTime=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 const deckung=art==='Holz'
 Object.assign(s.p,{x:deckung?3:17,y:0,z:deckung?46:63,eye,yaw:0,pitch:0})
 Object.assign(e,{x:s.p.x,y:0,z:deckung?43.6:58,hp,yaw:Math.PI})
 const b=loadedSpec('pistol',null,load)
 shot(s,{...b,id:'pistol',load,hand:'R',owner:'player',type:'shot',origin:eyes(s.p),
  spread:0,seed:135,yaw:0,pitch:0,serial:1},noop)
 const zone=e.impact?.last?.zone
 for(let j=0;j<240;j++){s.t+=dt;fly(s,dt,noop)}
 return {verlust:hp-e.hp,zone,vest:e.vest}
}
for(const [art,eye] of [['Schild',1.3],['Holz',1],['chest',1.3],['head',1.68]]){
 const basis=schutz('normal',eye,art)
 for(const load of ['fire','explosive']){
  const wert=schutz(load,eye,art)
  if(art==='Schild'||art==='Holz')assert.equal(wert.verlust,0)
  else{
   assert.equal(basis.zone,art);assert.equal(wert.zone,art)
   assert(wert.verlust>basis.verlust,art+' '+load)
   if(art==='chest'&&load==='fire')assert(wert.vest>0&&wert.vest===basis.vest)
  }
 }
}
if(process.argv.includes('--csv')){
 console.log('Modell/Hand;Ladung;Schüsse;Basis-HP;Direkt-HP;Explosion-HP;Nachbrand-HP;Gesamt-HP;Brandtakte;Ergebnis')
 for(const row of zeilen)console.log(row.join(';'))
}else console.log(faelle.length+' Konfigurationen, '+zeilen.length+' Prüffälle, '+fehlend.length+' Abweichungen')
assert.equal(fehlend.length,0,JSON.stringify(fehlend.slice(0,5)))
