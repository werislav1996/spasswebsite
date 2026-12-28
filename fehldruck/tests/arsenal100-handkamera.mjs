// Den produktiven Pfad mit einzeln aufgebauten Modellen testen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {alle100} from './arsenal100-liste.mjs'
import {schiessstand} from '../progress.js'
import {canPair} from '../ausruestung.js'
import {current} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms}=await import('../arms.js')
const hand=createArms({vorladen:false})
const gl={domElement:{width:844,height:390},compile(){},clearDepth(){},render(){}}
for(const id of alle100){
 const name=id+'-R'
 assert(!hand.scene.getObjectByName(name))
 const s=schiessstand(id)
 s.t=4
 hand.render(gl,s,1/60)
 const rechts=hand.scene.getObjectByName(name)
 assert(rechts?.visible,id)
 assert.equal(!!hand.scene.getObjectByName(id+'-L'),canPair(id))
 const g=current(s.w)
 if(canPair(id))Object.assign(g,{akimbo:true,left:g.mag,leftLoaded:true})
 hand.render(gl,s,1/60)
 assert.equal(hand.scene.getObjectByName(name),rechts)
 if(canPair(id))assert(hand.scene.getObjectByName(id+'-L').visible)
}
console.log('100 Modelle beim ersten Ziehen aufgebaut und danach wiederverwendet.')
