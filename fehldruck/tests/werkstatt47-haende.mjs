// node tests/werkstatt47-haende.mjs
// An den Buchungsmarken abtasten und nach dem Spulen erneut prüfen.
import assert from 'node:assert/strict'
import {entwurf} from '../werkstatt-vorschlag.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import './swiss-three.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:960,height:540},compile(){},clearDepth(){},render(){}}
const hand=rig.scene.getObjectByName('Hand-L')
const finger=['Mittelfinger','Kleiner Finger','Daumenkuppe'].map(n=>hand.getObjectByName(n))
const spur={}
function bild(f,t){
 const [a]=rig.probe(renderer,f.zeige(t),{low:true})
 const [mitte,klein,daumen]=finger.map(o=>o.rotation)
 const abstand=hand.getWorldPosition(new THREE.Vector3()).distanceTo(a.points.schaft.getWorldPosition(new THREE.Vector3()))
 return {abstand,spreizung:klein.z-mitte.z,krumm:klein.y-mitte.y,daumen:daumen.x}
}
for(const id of ['carbine','aa12','g18','sg550']){
 const p=entwurf(id,null,'frei'),g=current(schiessstand(id,{[id]:p}).w)
 const [o]=sonderproben(g)
 const laden=vorfuehrung(g,p,'reload',o.wechsel)
 const {marken}=laden.ablauf()
 const marke=k=>marken.find(m=>m.art===k).zeit
 const einsatz=bild(laden,marke('insert'))
 const anschlag=bild(laden,marke('lock'))
 assert(einsatz.daumen<anschlag.daumen&&einsatz.krumm<anschlag.krumm,id+' Einfädeln')
 assert.deepEqual(bild(laden,marke('insert')),einsatz,id+' spulen')
 const pruefen=vorfuehrung(g,p,'inspect')
 const griff=bild(pruefen,pruefen.ablauf().marken[1].zeit)
 assert(griff.daumen<-.3&&griff.spreizung>.1,id+' prüfen')
 const ende=bild(pruefen,pruefen.dauer)
 assert(ende.spreizung===0&&ende.daumen===0,id+' lösen')
 spur[id]=[einsatz,griff]
 if(id!=='g18'&&id!=='sg550')continue
 const schaft=vorfuehrung(g,p,'schaft')
 for(const t of [.23,.29,.36,1.03,1.09,1.15]){
  const b=bild(schaft,t)
  assert(b.abstand<24&&b.daumen<-.2,id+' Schaftkontakt '+t)
 }
}
for(const i of [0,1])assert(spur.aa12[i].spreizung>spur.carbine[i].spreizung)
assert.equal(sonderproben({id:'sg550',...entwurf('sg550',null,'frei').config,magazine:'standard'})[0].wechsel,'taktisch')
assert.equal(sonderproben({id:'uzi',...entwurf('uzi',null,'frei').config,akimbo:false})[0].wechsel,'zeitlupe')
console.log('Einsetzen, Einrasten und Inspektion mit 4 Magazinformen sowie Schaftkontakt beim Schieben und Klappen geprüft.')
