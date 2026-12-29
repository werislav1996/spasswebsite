// Eine sichtbare Patrone darf nicht die einzige Verbindung zur Schale
// sein. Zusätzlich die echte Leerprobe und den gekoppelten Kasten prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,groups,waehleTeil,validConfig,capacity} from '../ausruestung.js'
import {setRounds} from '../munition.js'
import {current} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {vorfuehrung,hz} from '../werkstatt-probe.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const kombis={
 carbine:{ultrakurz:['curve','clear']},
 g36c:Object.fromEntries(['kurzrahmen','langrahmen','modern29b','frei29b','spant','kitmodern']
  .map(k=>[k,k==='frei29b'?['curve','clear','coupled']:['curve','clear']])),
 rotation:{ultrakurz:['box'],kitmodern:['clear'],kittaktik:['clear']},
 bow:Object.fromEntries(['none','kurzrahmen','langrahmen','sehnenrahmen','frei29b','kitmodern']
  .map(k=>[k,['cassette']]))
}
let bilder=0,faelle=0,zeitpunkte=0
const wahl=(id,c,key)=>groups({id,...c}).find(k=>k.key===key).options.filter(o=>!o.disabled).map(o=>o.value)
const laden=(g,n)=>setRounds(g,Array(n).fill(g.selected??'normal'))
function pruefe(id,c,g){
 const h=benchModel(id,{config:c},false,false,g).children[0]
 const inseln=getrennt(h)
 assert.equal(inseln.length,1,[id,c.gehaeuse,c.magazine,g.mag,...inseln.map(i=>i.name)].join('/'))
 if(id==='bow'&&c.magazine==='cassette'){
  const f=h.getObjectByName('Bolzenkassette')
  assert.equal(f.children.filter(o=>o.name.startsWith('Kassettenbolzen')).length,Math.max(0,g.mag-1))
  assert.equal(f.getObjectByName('Bolzenheber').position.y,-55-15*Math.max(0,g.mag-1))
 }
 bilder++
}
// Nach dem Bullpup wieder nach vorne wechseln. Die Aufnahme darf
// nicht vom zuvor gewählten Einsteckpunkt abhängen.
for(const id of Object.keys(kombis)){
 const grund=config({id})
 const formen=wahl(id,grund,'gehaeuse')
 const hinten=id==='g36c'?'bullpup':'langrahmen'
 if(id!=='bow')formen.unshift(...formen.splice(formen.indexOf(hinten),1))
 for(const form of formen){
  const b=waehleTeil({id,...grund},'gehaeuse',form)
  for(const art of wahl(id,b,'magazine')){
   const c=waehleTeil({id,...b},'magazine',art)
   assert(validConfig({id},null,c))
   const p={config:c},g=current(schiessstand(id,{[id]:p}).w)
   assert.equal(g.magazine,art)
   assert.equal(g.gehaeuse,form)
   const n=capacity(g)
   if(kombis[id][form]?.includes(art)){
    const f=vorfuehrung(g,p,'reload','leer')
    for(const t of [0,f.dauer]){
     const q=current(f.zeige(t).w)
     assert.equal(q.mag,t?n:0)
     pruefe(id,c,q)
    }
    faelle++
   }
   for(const rest of new Set([0,1,Math.floor(n/2),n-1,n])){
    laden(g,rest)
    if(art==='coupled')g.zweitMag=0
    pruefe(id,c,g)
    if(art==='coupled'){
     g.zweitAktiv=true
     g.zweitMag=n-rest
     pruefe(id,c,g)
     g.zweitAktiv=false
    }
   }
  }
 }
}
assert.equal(faelle,24)
function vorstellung(id,gehaeuse,magazine,n,art,wechsel){
 const p={config:{...config({id}),gehaeuse,magazine}}
 const g=current(schiessstand(id,{[id]:p}).w)
 laden(g,n)
 return vorfuehrung(g,p,art,wechsel)
}
const bild=(f,t)=>{
 zeitpunkte++
 return rig.probe(renderer,f.zeige(t),{low:true})[0]
}
// Doppelsicht. Die beiden Reihen tauschen beim Verriegeln gleichzeitig
// mit den Gehäusen die Seite. Auch rückwärts über die Verriegelung.
const paar=vorstellung('g36c','frei29b','coupled',0,'reload','koppeln')
const schluss=paar.ablauf().marken.find(m=>m.art==='lock').zeit
for(const t of [0,schluss+.03,schluss-.03,paar.dauer,0]){
 const a=bild(paar,t)
 const aktiv=t>schluss
 for(const i of [0,1]){
  const k=a.mag.getObjectByName(i?'Kasten Reserve':'Kasten Aktiv')
  const reihe=k.getObjectByName('Doppelreihe '+i)
  assert.equal(reihe.visible,i?!aktiv:aktiv)
  assert.equal(reihe.children[0].geometry.drawRange.count,reihe.userData.indices*(reihe.visible?30:0))
 }
 assert.equal(a.feeder.coupled.mag.scale.x,aktiv?-1:1)
}
// Der Hub folgt der untersten sichtbaren Reihe, auch wenn die nächste
// beim Schuss noch nicht aufgerückt ist. Die Feder bleibt unten befestigt.
for(const n of [4,3,2,1,0]){
 const f=vorstellung('bow','none','cassette',n,n?'shot':'reload')
 let tausch=0
 const probe=t=>{
  const a=bild(f,t)
  const heber=a.kassette.getObjectByName('Bolzenheber')
  const feder=a.kassette.getObjectByName('Kassettenfeder')
  const unten=a.bolzen.findLast(b=>b.visible)
  assert(feder.scale.y>0&&feder.scale.y<=1)
  assert.equal(feder.position.y,-107)
  assert(Math.abs(heber.position.y-4-feder.position.y-48*feder.scale.y)<1e-6)
  if(unten)assert(Math.abs(unten.position.y-4-heber.position.y)<1e-6)
  if(heber.position.y===-100&&a.kassette.position.y<-163)tausch++
  return heber.position.y
 }
 const anfang=probe(0)
 let zuletzt=anfang
 for(let i=1;i<=Math.ceil(f.dauer*hz);i++){
  const y=probe(Math.min(f.dauer,i/hz))
  // Mit dem letzten Schuss beginnt automatisch ein Kassettenwechsel.
  // Nur beim Tausch der ganz abgesenkten Kassette springt der Heber.
  if(n>1)assert(y>=zuletzt&&y-zuletzt<2,n+' Bolzen, Bild '+i)
  else assert.equal(y,tausch?-100:-55)
  zuletzt=y
 }
 assert.equal(zuletzt,n>1?anfang+15:-100)
 assert.equal(probe(0),anfang)
}
console.log({faelle,bilder,zeitpunkte})
