// Bewegte Teile aller Modelle auf der reduzierten Darstellung prüfen.
// Derselbe auf Anforderung aufgebaute Szenengraph durchläuft den Katalog.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:640,height:360},compile(){},clearDepth(){},render(){}}
let bilder=0,pruefungen=0,starr=0
const optionen={low:true,mobile:true}
for(const id of modelle){
 const plan=entwurf(id,null,'kittaktik')
 const g=current(schiessstand(id,{[id]:plan}).w),original=structuredClone(g)
 for(const {art,wechsel} of [{art:'inspect'},{art:'reload'},...sonderproben(g)]){
  if(id==='bar'&&art==='reload')continue
  const film=vorfuehrung(g,plan,art,wechsel)
  // Auch über einen Rücksprung und die letzte Rastmarke hinweg.
  for(const u of [0,.19,.44,.72,.31,1]){
   const s=film.zeige(film.dauer*u)
   const sichtbar=rig.probe(renderer,s,optionen).filter(a=>a.body.visible)
   assert(sichtbar.length,id+' '+art+' '+u)
   for(const a of sichtbar){
    const name=id+' '+art+' '+u
    assert.equal(a.id,id)
    a.body.traverseVisible(q=>{
     assert(q.matrixWorld.elements.every(Number.isFinite),name+' '+q.name)
     if(q.geometry?.attributes.paint&&!q.matrixAutoUpdate)starr++
    })
    // Eine ausgeblendete Variante darf nie als aktives Zubehör zurückbleiben.
    for(const key of ['zubehoer','beschlag']){
     const k=current(s.w)[key]
     if(!k||k==='none')continue
     const p=a.lager33?.[k]
     assert(p&&p.visible&&p===a[key+'Aktiv'],name+' '+k)
     pruefungen++
    }
   }
   bilder++
  }
 }
 assert.deepEqual(g,original)
}
assert.equal(modelle.length,142)
assert(pruefungen>1000&&starr>10000)
console.log({modelle:modelle.length,bilder,pruefungen,starr})
