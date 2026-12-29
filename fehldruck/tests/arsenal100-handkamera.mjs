// Den produktiven Pfad mit einzeln aufgebauten Modellen testen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {alle112} from './arsenal112-liste.mjs'
import {neu120} from '../arsenal120.js'
import {neu128} from '../arsenal128.js'
import {neu136} from '../arsenal136.js'
import {schiessstand} from '../progress.js'
import {canPair} from '../ausruestung.js'
import {current} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms}=await import('../arms.js')
const hand=createArms({vorladen:false})
const gl={domElement:{width:844,height:390},compile(){},clearDepth(){},render(){}}
const modelle=[...alle112,...neu120,...neu128,...neu136]
let paare=0
for(const id of modelle){
 const rechts=()=>hand.scene.getObjectByName(id+'-R')
 const links=()=>hand.scene.getObjectByName(id+'-L')
 assert(!rechts()&&!links(),id+' vor dem ersten Ziehen')
 const s=schiessstand(id)
 s.t=4
 const g=current(s.w)
 assert.equal(g.id,id)
 assert(!g.akimbo,id+' Einzelwaffe')
 hand.render(gl,s,1/60)
 const r=rechts()
 assert(r?.visible&&!links(),id+' nur rechts')
 hand.render(gl,s,1/60)
 assert(rechts()===r&&r.visible&&!links(),id+' rechts wiederverwendet')
 if(!canPair(id))continue
 // Ohne Vorladen entsteht das zweite Exemplar erst im Akimbo-Betrieb.
 // Die Waffe wechselt an der linken Hand zwischen Szene und Zwischenspeicher.
 Object.assign(g,{akimbo:true,left:g.mag,leftLoaded:true})
 hand.render(gl,s,1/60)
 const l=links()
 assert(rechts()===r&&r.visible&&l?.visible&&r!==l,id+' Paar')
 g.akimbo=false
 hand.render(gl,s,1/60)
 assert(rechts()===r&&r.visible&&!links()&&!l.parent,id+' zurück zur Einzelwaffe')
 g.akimbo=true
 hand.render(gl,s,1/60)
 assert(rechts()===r&&r.visible&&links()===l&&l.visible,id+' beide wiederverwendet')
 paare++
}
console.log(modelle.length,'Modelle beim ersten Ziehen aufgebaut,',paare,'Paare beidseitig wiederverwendet.')
