// Nahproben der freiwilligen Hinweise. Die Kontrollen und der Weg zur
// Tonregie laufen über die echte KI, die Fotoproben über den Welt-Takt.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {clear,dist,eyes,face,len,stand} from '../space.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {nachtspur} from '../swiss-nachtspur.js'
import {lieferzettel} from '../swiss-zuerich-r17.js'
import {sperrgut,bandfunk,klotenBeleg,stellwand,funk} from '../swiss-kloten-verladung.js'
import {spielen} from './swiss-weg.mjs'
function neu(n){
 const s=newGame(false,'swiss0'+n)
 s.difficulty='normal'
 assert(lesen(JSON.stringify(s)),'Stand ohne neue Felder')
 return s
}
function blick(s,x,y,z,b){
 const p=s.p
 assert(stand(s,x,y,z,.29),'Kein Stand bei '+[x,y,z])
 Object.assign(p,{x,y,z,yaw:face({x,z},b)})
 p.pitch=Math.atan2(b.y-eyes(p).y,dist(p,b))
}
function wieder(s){
 const q=lesen(JSON.stringify(s))
 assert(q)
 assert.deepEqual(q.sw.nachtspur,s.sw.nachtspur)
 return q
}
{
 const s=neu(1),m=karte(s.op),hinweise=[]
 const schritt=()=>nachtspur(s,m,e=>hinweise.push(e.text))
 // Vom Vorplatz an der Cafétür durch die Lücke zwischen Markt und Arkaden.
 const cafe={x:92.26,y:5.65,z:119.65}
 assert(stand(s,cafe.x,4,cafe.z,.29))
 for(const z of [134.5,140.44,146])for(const y of [12.45,15.07])
  assert(clear(s,cafe,{x:198.51,y,z},.03,true),'Versand hinter den Marktgebäuden verdeckt')
 blick(s,188.64,4,198,lieferzettel)
 s.p.yaw+=Math.PI;schritt()
 assert(!s.sw.nachtspur.zettel)
 s.p.yaw-=Math.PI;schritt();schritt()
 assert.equal(hinweise.length,1)
 assert.match(hinweise[0],/R17/)
 assert(!s.sw.evidence)
 const hof=s.enemies.filter(e=>e.sw.herkunft==='Lieferhof'&&!e.sw.reserve)
 assert.equal(hof.length,2)
 const klar=neu(1),zahl=klar.enemies.length
 klar.stats.alarms=1
 nachtspur(klar,m,()=>{})
 const neuGeladen=wieder(klar)
 for(let i=0;i<500;i++)step(neuGeladen,{},1/30)
 assert.equal(neuGeladen.enemies.length,zahl)
 for(const e of hof){
  const wache=neuGeladen.enemies[e.id]
  assert.equal(wache.posten,e.posten)
  assert(wache.angekommen&&len(wache,klar.enemies[e.id].dispatch)<.66)
 }
}
for(const [x,z] of [[-121,-74],[-135,-49.7]]){
 const s=neu(2),m=karte(s.op),signale=[],emit=e=>signale.push(e)
 const schritt=()=>nachtspur(s,m,emit)
 blick(s,x,9.62,z,sperrgut)
 schritt();schritt()
 assert(s.sw.nachtspur.galerie)
 assert(!s.sw.evidence)
 blick(s,18.3,0,1,bandfunk)
 schritt();schritt()
 assert(s.sw.nachtspur.band)
 assert(!s.sw.evidence)
 assert.equal(signale.filter(e=>e.type==='hint').length,2)
 assert.equal(signale.filter(e=>e.type==='sound').length,1)
 assert(!wieder(s).sw.evidence)
}
for(const [x,z,f] of [[194.2,232,false],[208,232,false],[186,245,true]]){
 const s=neu(2),m=karte(s.op),hinweise=[]
 blick(s,x,0,z,f?funk[0]:stellwand)
 if(f)s.p.yaw=0
 klotenBeleg(s,m,e=>{if(e.type==='hint')hinweise.push(e.text)})
 assert.equal(s.sw.verladefunk,f)
 assert.equal(hinweise.length,1)
 assert.match(hinweise[0],/Produktionsleiter.*schwarzen Wagen/)
 assert.equal(s.sw.abfahrt,undefined)
}
{
 const s=neu(3),m=karte(s.op),hinweise=[]
 const schritt=()=>nachtspur(s,m,e=>hinweise.push(e.text))
 Object.assign(s.p,{x:105,y:0,z:0})
 schritt();schritt()
 assert(s.sw.nachtspur.kennung)
 s.sw.passed.car1=true;s.sw.seat=null
 Object.assign(s.p,{x:2997,y:0,z:-3})
 schritt();schritt()
 assert(s.sw.nachtspur.pforte)
 assert.equal(hinweise.length,2)
 assert(!s.sw.nachtspur.abzweig)
}
for(const gestoert of [true,false]){
 let s=neu(4)
 const m=karte(s.op),ton=s.enemies.find(e=>e.sw.herkunft==='Regie')
 s.stats.alarms=1
 for(let i=0;i<85;i++)step(s,{},1/30)
 assert(s.sw.nachtspur.amPult>0)
 assert(len(ton,ton.home)<.66)
 s=wieder(s)
 if(gestoert)s.enemies[ton.id].stun=s.t+8
 for(let i=0;i<64;i++)step(s,{},1/30)
 assert.equal(!!s.sw.nachtspur.gestoppt,!gestoert)
 s=wieder(s)
 const motiv=raum=>m.motive.find(q=>q.raum===raum)
 blick(s,10.35,12,8.14,motiv('Regie'))
 step(s,{},1/120)
 assert.equal(s.sw.evidence,gestoert)
 if(!gestoert){
  for(const [ort,x,z] of [['Schnitt',11.05,2.52],['Aufnahmeraum',16.5,5.73]]){
   const alternative=structuredClone(s)
   blick(alternative,x,12,z,motiv(ort))
   step(alternative,{},1/120)
   assert.equal(alternative.sw.belegort,ort)
  }
 }
}
for(const [n,q] of [[1,{regie:true}],[2,{band:1}],[3,{pforte:'ja'}],[4,{gestoppt:true}],[4,{regie:true,amPult:44}]]){
 const s=neu(n)
 s.sw.nachtspur=q
 assert.equal(lesen(JSON.stringify(s)),null)
}
console.log('Lieferschein, Wachen, zwei Galerien, Verladefunk, Pforte, Regie und Ersatzbelege geprüft')
if(process.argv.includes('--fahrt'))for(const modus of [0,1]){
 const s=neu(3),fahrzeuge=s.sw.konvoi.filter(q=>q.geleit)
 assert.equal(fahrzeuge.length,4)
 spielen(s,modus)
 assert.equal(s.mode,'report')
 assert(fahrzeuge.every(v=>s.sw.konvoi.includes(v)))
 const q=s.sw.nachtspur
 assert(q.kennung&&q.villa&&(q.abzweig||q.pforte))
 if(!modus)assert(q.abzweig)
 console.log(modus?'Ufer':'Tunnel',q)
}
