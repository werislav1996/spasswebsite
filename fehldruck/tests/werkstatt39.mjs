// Die Animationen an echten Spieluhren vor- und zurückspulen. Die gewählte
// Kamera darf sich dabei bewegen, die lokalen Wege müssen reproduzierbar sein.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {neu128} from '../arsenal128.js'
import {kammern128,seiten128} from '../mechanik128.js'
import {current,capacity,makeGun} from '../weapons.js'
import {setRounds} from '../munition.js'
import {canPair,validConfig,config} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {treffer} from '../werkstatt-suche.js'
import {details128} from '../werkstatt-128.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms,benchModel}=await import('../arms.js')
const {modellnummer}=await import('../actors.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const teile={
 luchs:'Luchs · Sperrklinke',nitro:'Nitro · Auszieher 1',rsh12:'RSh-12 · Hahnwippe',
 judge:'Judge · Rastfeder',alien:'Alien · Brückengleiter',axe:'Axe · Bügelnocken',
 af2011:'Federwindungen',snake:'Snake · Magazinwippe 1'
}
for(const wort of ['3.8','3.9','Sonderprobe 3.9'])assert.deepEqual(treffer(wort),neu128)
let bilder=0,bewegungen=0
for(const id of neu128){
 const plan=entwurf(id,null,'kittaktik'),g=current(schiessstand(id,{[id]:plan}).w)
 const original=structuredClone(g)
 const name='Detail · '+details128[id].options[1].label
 for(const detail of ['plus','standard','plus']){
  const bild=benchModel(id,{config:{...plan.config,detail}})
  for(const hand of bild.children){
   assert.equal(!!hand.getObjectByName(name),detail==='plus',id)
   assert.equal(getrennt(hand).length,1,id+' · '+detail)
  }
 }
 const [clip]=sonderproben(g)
 const film=vorfuehrung(g,plan,clip.art,clip.wechsel)
 const werte=[new Set(),new Set()]
 function stand(u){
  const s=film.zeige(u),w=current(s.w)
  const h=rig.probe(renderer,s,{})
  return h.filter(a=>a.body.visible).map((a,j)=>{
   const b=a.body.getObjectByName(name)
   assert(b?.visible,id+' · Detail sichtbar')
   const q=b.getObjectByName(teile[id])
   assert(q,id+' · '+teile[id])
   q.updateMatrix()
   assert(q.matrix.elements.every(Number.isFinite),id)
   werte[j].add(q.matrix.elements.map(v=>v.toFixed(3)).join())
   if(id==='snake'){
    const seiten=seiten128(w)
    for(const [i,s] of seiten.entries()){
     const hebel=b.getObjectByName('Snake · Magazinwippe '+(i+1))
     assert.equal(hebel.getObjectByName('Zubringerstift').position.y,14*s.n/(capacity(w)/2))
    }
   }
   if(id==='judge')for(const [i,k] of kammern128(w,a.side<0).entries())
    assert.equal(b.getObjectByName('Kammerstift '+(i+1)).visible,!!k)
   bilder++
   return [...q.matrix.elements]
  })
 }
 const start=stand(0)
 const zeiten=[.11,.15,.164,.18,.2,.24,.29,.34,.42,.50,.62,.7,.85,1,1.2,1.5,film.dauer]
 const ablauf=zeiten.map(stand)
 for(let i=zeiten.length-1;i>=0;i--)assert.deepEqual(stand(zeiten[i]),ablauf[i],id+' · Spulen')
 assert.deepEqual(stand(0),start,id+' · Ausgangslage')
 for(let j=0;j<start.length;j++){
  assert(werte[j].size>=2,id+' · bewegliches Teil '+j)
  bewegungen++
 }
 assert.deepEqual(g,original,id+' · Vorlage unverändert')
}
// Die Etuis hängen am Exemplar. Auch mit zwei Händen steht nur eine
// gemeinsame Reserve zur Verfügung. Beim erneuten Aufbau nichts mitzählen.
function sichtbar(modell,name){
 const teile=[]
 modell.traverseVisible(q=>{if(q.name===name)teile.push(q)})
 return teile
}
let belegungen=0
for(const id of ['nitro','axe','rsh12','judge']){
 const g=makeGun(id),halter=id==='nitro'||id==='axe'
 g[id==='nitro'?'zubehoer':'beschlag']=halter?'halter':'etui'
 for(const paar of canPair(id)?[false,true,false]:[false]){
  g.akimbo=paar
  assert(validConfig(g,null,config(g)),id)
  for(const n of [0,1,2,3,4,5,6,10,0]){
   g.reserve=n
   const bild=benchModel(id,{},false,false,g)
   assert.equal(bild.children.length,paar?2:1)
   for(const [i,hand] of bild.children.entries()){
    const soll=Math.max(0,Math.min(3,n-3*i))
    assert.equal(sichtbar(hand,'Reservepatrone').length,soll,id+' Hand '+i+' Vorrat '+n)
   }
   belegungen++
  }
 }
}
for(const gehaeuse of ['none','frei112','kittaktik']){
 const g=Object.assign(makeGun('snake'),{gehaeuse,zubehoer:'fenster'})
 for(const [links,rechts] of [[0,0],[0,3],[1,0],[9,2],[19,30],[0,0]]){
  setRounds(g,Array(links+rechts).fill('normal'))
  g.links128=links
  const patronen=sichtbar(benchModel(g.id,{},false,false,g),'Sichtpatrone')
  assert.equal(patronen.filter(q=>q.position.x<0).length,Math.min(links,4))
  assert.equal(patronen.filter(q=>q.position.x>0).length,Math.min(rechts,4))
  belegungen++
 }
}
// Verschiedene Ladungen zweier gleichzeitig abgelegter Exemplare dürfen
// die bereits dargestellten Zündhütchen nicht nachträglich ändern.
const judge=makeGun('judge')
function trommel(sorte){
 setRounds(judge,[sorte,'normal','normal','normal','normal'])
 const m=benchModel('judge',{},false,false,judge)
 const farben=m.getObjectByName('Kammer 1').children[0].geometry.attributes.paint.array
 return {nummer:modellnummer({},judge),farben}
}
const a=trommel('buck'),vorher=a.farben.slice(),b=trommel('dragon')
assert.notEqual(a.nummer,b.nummer)
assert.notDeepEqual(a.farben,b.farben)
assert.deepEqual(a.farben,vorher)
assert.deepEqual(trommel('buck').farben,vorher)
judge.chamber128=1
assert.notEqual(a.nummer,modellnummer({},judge))
const snake=makeGun('snake')
setRounds(snake,Array(12).fill('normal'))
assert.notEqual(modellnummer({},snake),modellnummer({},{...snake,links128:3}))
console.log({modelle:neu128.length,bilder,bewegungen,belegungen})
