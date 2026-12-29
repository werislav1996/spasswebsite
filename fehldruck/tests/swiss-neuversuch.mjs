// Isolierter Zürcher Fehlversuch ab dem Kampagnenstart. Nur Eingaben an
// die Simulation, keine Orts-, Schadens-, Inventar- oder Gegnerzuweisungen.
import assert from 'node:assert/strict'
import {lauf,lesen} from '../swiss-lauf.js'
import {fundorte,menge} from '../swiss-versorgung.js'
import {spielen} from './swiss-weg.mjs'
import {step,focus} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {dist,len,angle,face} from '../space.js'
import {makeGun,maxReserve,capacity} from '../weapons.js'
import {config} from '../ausruestung.js'
import {saveProfiles} from '../werkstatt-profil.js'

// Mit dem Serienmagazin passen jetzt beide Pakete in die MP5-Reserve.
// Auf Leicht bringen die 72er-Trommel und die grösseren Packungen die
// Reserve bis an ihre Grenze. Das Profil gilt nur für diesen Teststart.
function start(kampagne,storage,stufe){
 const alt=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 try{
  Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true})
  if(stufe==='easy')assert(saveProfiles({mp5:{config:{...config(makeGun('mp5')),magazine:'twin'}}}))
  return kampagne.start(1,false,stufe)
 }finally{
  if(alt)Object.defineProperty(globalThis,'localStorage',alt)
  else delete globalThis.localStorage
 }
}

assert.equal(maxReserve('mp5'),350)
for(const {stufe,magazin,klein,mittel,entnahme,reserve} of [
 {stufe:'normal',magazin:30,klein:30,mittel:60,entnahme:60,reserve:180},
 {stufe:'easy',magazin:72,klein:108,mittel:216,entnahme:98,reserve:350}
]){
 const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const kampagne=lauf(storage),s=start(kampagne,storage,stufe)
 assert.equal(capacity(s.w.slots[1]),magazin)
 const brief=fundorte(s).find(f=>f.raum==='EG · Briefkästen'&&f.typ==='ammo')
 const hof=fundorte(s).find(f=>f.raum==='Parkfelder'&&f.typ==='ammo')
 const dt=1/120,manuell={autoCare:false,autoAmmo:false}
 const bilanz=s=>({
  hp:s.p.hp,armor:s.p.armor,schuesse:s.stats.shots,treffer:s.stats.hits,
  inventar:s.w.slots.map(g=>[g.id,g.mag,g.reserve]),
  brief:menge(s,brief),hof:menge(s,hof),entnommen:s.sw.vorrat.funde[hof.id].genommen,
  notreserve:s.sw.vorrat.notreserve
 })
 const stopp=new Error('Munition am Dienstwagen genommen'),belege=[]
 assert(kampagne.schreibe(s))
 try{
  spielen(s,0,e=>{
   if(e.type==='versorgung')belege.push([e.id,e.amount])
   if(e.type==='swissSave')assert(kampagne.schreibe(s))
  },{
   zuFuss(s,i){
    if(belege.some(([id])=>id===hof.id))throw stopp
    Object.assign(i,manuell)
    const zumWagen=dist(s.p,hof)<5
    if(i.use||!zumWagen&&len(s.p,brief)>=4.4)return
    if(zumWagen)Object.assign(i,{dx:angle(face(s.p,hof)-s.p.yaw),dy:-.38-s.p.pitch,x:0,z:dist(s.p,hof)>1.23?1:0})
    // Die MP für beide Packungen wählen. Das Gewehr führt den Kampf.
    const ziel=focus(s)
    i.fire=i.pressed=i.reload=false
    i.slot=1
    if(s.w.slot===1&&ziel?.key==='vorrat'&&ziel.pos.typ==='ammo'&&ziel.text.includes('+'))i.use=true
   }
  })
 }catch(e){if(e!==stopp)throw e}
 assert.equal(s.checkpoint,3)
 assert.deepEqual(belege,[[brief.id,klein],[hof.id,entnahme]])
 // Der Kontrollpunkt liegt jetzt VOR den Parkfeldern. Den erreichten
 // Zwischenstand separat sichern und die vorige Generation mitprüfen.
 assert.equal(kampagne.weiter().sw.vorrat.funde[hof.id].genommen,0)
 assert(kampagne.schreibe(s))
 const gespeichert=bilanz(s),vorrat=structuredClone(s.sw.vorrat)
 assert.deepEqual(gespeichert.inventar[1],['mp5',30,reserve])
 const rest=mittel-entnahme
 assert.deepEqual([gespeichert.brief,gespeichert.hof,gespeichert.entnommen],[0,rest,entnahme])

 // Über den offenen Parkplatz in die Garage gehen. Zehn MP-Schüsse
 // über die Köpfe abgeben, danach dem tatsächlichen Beschuss aussetzen.
 const {Parkfelder,Tiefgarage}=karte(s.op).nodes
 let fortschritt=0,feuer=0,schaden=0,tot=0
 for(let k=0;k<120*70&&s.mode==='play';k++){
  const ziel=fortschritt?Tiefgarage:Parkfelder,vor=s.p.hp+s.p.armor
  if(fortschritt<2&&dist(s.p,ziel)<.32)fortschritt++
  step(s,{...manuell,dx:angle(face(s.p,ziel)-s.p.yaw),dy:1.33-s.p.pitch,
   z:fortschritt===2?0:1,slot:k===0?1:undefined,
   fire:k>40&&s.stats.shots-gespeichert.schuesse<10,pressed:k===41},dt,e=>{
   if(e.type==='hostile')feuer++
   if(e.type==='dead')tot++
   assert.notEqual(e.type,'swissSave')
  })
  schaden+=vor-s.p.hp-s.p.armor
 }
 const gefallen=bilanz(s)
 assert(feuer>0);assert.equal(tot,1);assert.equal(s.mode,'dead')
 assert.equal(schaden,gespeichert.hp+gespeichert.armor)
 assert.equal(gefallen.schuesse-gespeichert.schuesse,10)
 assert.equal(gefallen.treffer,gespeichert.treffer)
 assert.deepEqual(gefallen.inventar[1],['mp5',20,reserve])
 assert.equal(gefallen.hof,rest)

 // Aus einem neuen Leser laden, fünf Patronen verbrauchen und nachladen.
 const neu=lauf(storage).weiter(),p=neu.p
 assert.equal(neu.mode,'play');assert.equal(neu.checkpoint,3)
 assert.deepEqual(bilanz(neu),gespeichert)
 assert.deepEqual(neu.sw.vorrat,vorrat)
 const belegeNeu=[]
 for(let k=0;k<1800&&!belegeNeu.length;k++){
  const q=focus(neu),richtung=hof
  const i={...manuell,dx:angle(face(p,richtung)-p.yaw),dy:(k<120?1.33:-.5)-p.pitch,
   z:dist(p,hof)>1.2?1:0,slot:k===0?1:undefined,fire:k>70&&k<113,pressed:k===71,reload:k===148,
   use:q?.extra===hof.id&&q.text.includes('+')}
  step(neu,i,dt,e=>{
   if(e.type==='versorgung')belegeNeu.push([e.id,e.amount])
   assert.notEqual(e.type,'swissSave')
  })
  if(!rest&&k>148&&!neu.w.reload&&neu.w.slots[1].mag===magazin)break
 }
 // Aus dem 30er-Startbestand bleiben 25 Schuss. Die Doppeltrommel
 // benötigt zum Auffüllen daher 47 Schuss, das leere Paket gibt keine ab.
 const geladen=magazin-25,erneut=Math.min(rest,geladen)
 assert.deepEqual(belegeNeu,erneut?[[hof.id,erneut]]:[])
 const rueckweg=bilanz(neu)
 assert.equal(rueckweg.schuesse-gespeichert.schuesse,5)
 assert.equal(rueckweg.treffer,gespeichert.treffer)
 assert.deepEqual(rueckweg.inventar[1],['mp5',magazin,reserve-geladen+erneut])
 assert.deepEqual([rueckweg.brief,rueckweg.hof,rueckweg.entnommen],[0,rest-erneut,entnahme+erneut])
 assert.deepEqual(neu.sw.vorrat.kontrollpunkte,vorrat.kontrollpunkte)
 assert.equal(rueckweg.notreserve,gespeichert.notreserve)
 assert.deepEqual(bilanz(lesen(JSON.stringify(neu))),rueckweg)
 assert.deepEqual(bilanz(lauf(storage).weiter()),gespeichert)
 console.log(JSON.stringify({stufe,gespeichert,gefallen,schaden,feuer,rueckweg}))
}
