// node tests/werkstatt27-bild.mjs
import assert from 'node:assert/strict'
import {probe,lokal,rig,nah} from './animationsprobe.mjs'
import {sdLauf,sdProfile} from '../werkstatt-sd.js'
import {daempferStufe} from '../werkstatt-33.js'
import {canPair,config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {neu100} from '../arsenal100-profile.js'
const {benchModel}=await import('../arms.js')
function sichtbar(g,name){
 const auswahl=[]
 g.traverseVisible(q=>{if(q.name===name)auswahl.push(q)})
 assert.equal(auswahl.length,1,g.name+' '+name)
 return auswahl[0]
}
const box=n=>new THREE.Box3().setFromObject(n)
function sitzt(id,teile,key){
 const m=benchModel(id,teile)
 m.updateMatrixWorld(true)
 const teil=sichtbar(m,key),grenze=box(teil)
 teil.visible=false
 let kontakt=false
 m.traverseVisible(o=>{if(o.isMesh&&grenze.intersectsBox(box(o)))kontakt=true})
 assert(kontakt,id+' '+key+' '+JSON.stringify(teile))
}
let sitze=0
for(const id of neu100){
 const werte=key=>groups({id}).find(r=>r.key===key)?.options.map(o=>o.value)
 if(!werte('laser'))continue
 for(const gehaeuse of werte('gehaeuse')??['none']){
  sitzt(id,{gehaeuse,laser:'on'},'Laser')
  sitze++
 }
}
for(const id of ['m1911','m92','p210']){
 const paar=canPair(id)
 const teile=paar?{optic:'dot',laser:'on',magazine:'stick',akimbo:true}:{optic:'dot'}
 const p=probe(id,120,teile)
 p.draw()
 const glas=sichtbar(p.b,'Visieraufnahme')
 assert.equal(glas.parent.name,'slide')
 const start=lokal(glas,p.b)
 if(paar){
  const links=rig.scene.getObjectByName(id+'-L')
  for(const name of ['Laser','Visieraufnahme','Überlanges Magazin'])sichtbar(links,name)
 }
 const laser=paar&&sichtbar(p.b,'Laser'),ort=laser&&lokal(laser,p.b)
 let hub=0
 p.step({pressed:true})
 for(let i=0;i<45;i++){
  p.step()
  hub=Math.max(hub,lokal(glas,p.b).distanceTo(start))
  if(laser)nah(lokal(laser,p.b).distanceTo(ort),0)
 }
 // Die Aufnahme darf den Hub des Schlittens nur einmal mitmachen.
 nah(hub,({m1911:35,m92:38,p210:36})[id])
 nah(lokal(glas,p.b).distanceTo(start),0)
}
for(const id of neu100.filter(id=>groups({id}).some(r=>r.key==='muzzle'&&r.options.some(o=>o.value==='suppressor')))){
 const laeufe=groups({id}).find(r=>r.key==='barrel')?.options.map(o=>o.value)??['standard']
 for(const barrel of laeufe){
  const serie=config({id}),c={...serie,barrel,muzzle:'suppressor'}
  if(sdLauf(barrel)){
   assert(!validConfig({id},null,c),id+' zweiter Dämpfer')
   const sd=waehleTeil({id,...serie,muzzle:'suppressor'},'barrel',barrel)
   assert.equal(sd.muzzle,'standard')
   assert(validConfig({id},null,sd),id+' '+barrel)
   const row=groups({id,...sd}).find(r=>r.key==='muzzle')
   assert(row.options.length&&row.options.every(o=>o.disabled),id)
   const m=benchModel(id,sd)
   sichtbar(m,'SD-Lauf · '+sdProfile[barrel].name)
   assert(!m.getObjectByName('Schalldämpfer'),id)
  }else{
   const stufe=daempferStufe[id]??0
   assert.equal(validConfig({id},null,c),stufe===0,id+' '+barrel)
   c.gehaeuse=['none','kitmodern','kittaktik'][stufe]
   assert(validConfig({id},null,c),id+' '+c.gehaeuse)
   sitzt(id,c,'Schalldämpfer')
  }
  sitze++
 }
}
const magazine={m1911:{stick:15},m92:{stick:30},fal:{light:10},g3:{light:5,long:30},sg553:{light:10},an94:{clear:30},m1918:{light:10},mag58:{light:50}}
let geprueft=0
for(const [id,formen] of Object.entries(magazine))for(const [magazine,n] of Object.entries(formen)){
 const p=probe(id,60,{magazine})
 p.fill(0);p.draw()
 assert.equal(p.cap,n,id)
 const mag=sichtbar(p.b,'mag'),sitz=lokal(mag,p.b),vorrat=p.count()
 p.step({reload:true})
 const r=p.w.reload
 let hub=0
 for(let i=1;i<=18;i++){
  p.phase(r,i/18)
  hub=Math.max(hub,lokal(mag,p.b).distanceTo(sitz))
  assert.equal(p.count(),vorrat)
 }
 p.phase(r,1.05)
 assert(hub>40,id+' '+magazine+' Auszug')
 assert.equal(p.mag(),n)
 nah(lokal(mag,p.b).distanceTo(sitz),0)
 geprueft++
}
console.log({sitze,schlitten:3,magazine:geprueft})
