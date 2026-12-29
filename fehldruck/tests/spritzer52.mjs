import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {modelle} from '../werkstatt-suche.js'
import {loadTypes} from '../munition.js'
import {auswurf52,uebertrag52,objektiv52,fleck52} from '../spritzer52.js'
import {probe,rig} from './animationsprobe.mjs'
const vorlage=newGame(false,'tower')
const option={gore:'extreme',spurdauer:.5,kamera52:1,ausruestung52:1}
const schuss={at:{x:16,y:1.48,z:21},velocity:{x:0,y:0,z:-1},target:0,id:'m82',weight:.96,bodyZone:'chest',load:'normal',type:'blood'}
function szene(s){
 s.mode='play'
 Object.assign(s.p,{x:16,y:0,z:22,yaw:0,pitch:0})
 Object.assign(s.enemies[0],{x:16,y:0,z:21,board:false})
 Object.assign(s.enemies[1],{x:16.5,y:0,z:21,board:false})
}
const bild=rig.scene
let n=0,zahl=0
for(const id of [...modelle,'repetier','automatik']){
 for(const load of loadTypes(id)){
  const v=auswurf52({...schuss,id,load})
  assert(v>=0&&v<=1.7,id+' '+load)
  if(['soft','marker','gas','flash','smoke','signal','emp','reel','buoy','decoy'].includes(load))assert.equal(v,0)
  n++
 }
 if(!modelle.includes(id))continue
 // Jeder Griff und jedes Waffenmodell erhält dieselbe Spritzprobe. Die
 // acht Sondergeräte behalten dabei ihre tatsächliche eigene Trefferart.
 const {s,w,g,draw}=probe(id)
 const welt={...vorlage,t:s.t,w,p:s.p,enemies:structuredClone(vorlage.enemies.slice(0,2))}
 szene(welt);s.mode='play'
 const vorher=JSON.stringify(welt)
 uebertrag52(welt,schuss,option)
 assert.equal(JSON.stringify(welt),vorher)
 assert(fleck52(g,s.t,option)&&fleck52(s.p,s.t,option)&&fleck52(welt.enemies[1],s.t,option),id)
 draw(option)
 const mesh=bild.getObjectByName('Spritzer · Griff und Hände')
 assert(mesh?.visible&&mesh.count>0&&mesh.count<=mesh.userData.max,id)
 assert(mesh.instanceMatrix.array.slice(0,mesh.count*16).every(Number.isFinite),id)
 assert(mesh.count>108,id+' Waffenflächen fehlen')
 uebertrag52(welt,{...schuss,thermal:true},option)
 draw({...option,gore:'off'})
 assert(!mesh.visible&&mesh.count===0,id)
 assert(!fleck52(g,s.t,option),id)
 zahl++
}
assert.equal(zahl,142);assert.equal(n,615)
function kamera(s,o){
 const bilder=[]
 const c=new Proxy({},{get:(_,name)=>(...args)=>{if(name==='ellipse')bilder.push(args)}})
 objektiv52(c,s,o,960,540)
 return bilder
}
for(const ev of [{},{ko:true},{thermal:true},{abgefangen:true},{neutral:true},{load:'soft'},{id:'taser'},{id:'gletscher'},{id:'alpenblick'}]){
 const s=structuredClone(vorlage)
 szene(s)
 uebertrag52(s,{...schuss,...ev},option)
 const trifft=!Object.keys(ev).length
 assert.equal(kamera(s,option).length>0,trifft)
 assert.equal(!!fleck52(s.p,s.t,option),trifft)
 s.t+=3
 assert(!kamera(s,option).length)
 assert.equal(!!fleck52(s.p,s.t,option),trifft)
 s.t+=33
 assert(!fleck52(s.p,s.t,option))
}
for(const opt of [{...option,kamera52:0},{...option,ausruestung52:0},{...option,blutmenge:0},{gore:'full'}]){
 const s=structuredClone(vorlage)
 szene(s);uebertrag52(s,schuss,opt)
 assert.equal(kamera(s,option).length>0,opt.ausruestung52===0)
 assert.equal(!!fleck52(s.p,s.t,option),opt.kamera52===0)
}
console.log(zahl,'Waffenmodelle,',n,'Ladungen, Handkamera, Ausrüstung, Abklingen und Schutzfälle.')
