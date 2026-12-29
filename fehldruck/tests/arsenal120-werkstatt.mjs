// node tests/arsenal120-werkstatt.mjs
import assert from 'node:assert/strict'
import {probe,rig,W} from './animationsprobe.mjs'
import {neu120} from '../arsenal120.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {details120} from '../werkstatt-120.js'
import {schiessstand} from '../progress.js'
import {groups,config,waehleTeil} from '../ausruestung.js'
import {schuss29d,griff29d} from '../audio/werkstatt29d.js'
import {ladeKlang100,griff100} from '../audio/arsenal100.js'

const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const ctx={createBuffer(n,size,sampleRate){const x=new Float32Array(size);return {sampleRate,getChannelData:()=>x}}}
let anzahl=0
for(const id of neu120){
 const clips=new Map()
 ladeKlang100(ctx,clips,id)
 for(let k=0;k<4;k++)assert(clips.has(id+k))
 assert(griff100(ctx,clips,{id,action:'grip'}))
 for(const [name,b] of clips){
  const daten=b.getChannelData(0)
  assert(daten.every(Number.isFinite)&&daten.some(x=>Math.abs(x)>.001),name)
 }
 for(const stufe of ['kitmodern','kittaktik']){
  const g={id,...entwurf(id,null,stufe).config}
  assert(griff29d(ctx,clips,{id,action:'grip'},g))
  for(const leise of id==='corner'?[false,true]:[false])for(let k=0;k<4;k++){
   const take=id+(leise?'Quiet':'')+k
   const key=schuss29d(ctx,clips,take,g,leise)
   assert.notEqual(key,take)
   const x=clips.get(key).getChannelData(0)
   assert(x.every(Number.isFinite)&&x.some(v=>Math.abs(v)>.001),key)
  }
 }
 const basis=config({id}),varianten=[basis]
 for(const stufe of [true,false,'frei','kitmodern','kittaktik']){
  const profil=entwurf(id,null,stufe)
  varianten.push(profil.config)
  const g=W.current(schiessstand(id,{[id]:profil}).w)
  assert.equal(g.gehaeuse,profil.config.gehaeuse)
  const vorher=structuredClone(g),extra=sonderproben(g)
  assert.equal(extra.length,Number(stufe==='frei'||String(stufe).startsWith('kit')))
  for(const {art,wechsel} of [{art:'shot'},{art:'reload'},{art:'aim'},{art:'inspect'},{art:'install'},...extra]){
   const film=vorfuehrung(g,profil,art,wechsel)
   const {marken}=film.ablauf()
   if(art==='shot')assert(marken.some(m=>m.art==='shot'),id+' Schuss '+stufe)
   if(art==='reload')assert(W.current(film.zeige(film.dauer).w).mag>0,id+' Nachladen')
   function bild(t){
    const a=rig.probe(renderer,film.zeige(t),{})[0],felder=[]
    a.body.updateWorldMatrix(true,true)
    a.body.traverseVisible(p=>{
     assert(p.matrixWorld.elements.every(Number.isFinite),id+' '+art+' '+p.name)
     if(p.name==='Detail · '+details120[id].options[1].label)felder.push(p.children.filter(o=>o.isGroup&&o.visible).length)
    })
    if(stufe==='kittaktik'&&art!=='install')assert.equal(felder.length,1,id+' '+art+' Anzeige')
    return felder
   }
   const mitte=bild(film.dauer*.51)
   bild(film.dauer)
   bild(0)
   assert.deepEqual(bild(film.dauer*.51),mitte)
  }
  assert.deepEqual(g,vorher)
 }
 for(const feld of groups({id,...basis}))for(const o of feld.options)varianten.push(waehleTeil({id,...basis},feld.key,o.value))
 for(const c of varianten){
  const p=probe(id,60,c)
  p.draw();p.w.aim=1;p.draw()
  p.step({pressed:true,fire:true});p.step({})
  p.fill(0);p.step({reload:true})
  for(let i=0;i<30;i++)p.step({},.1)
 }
 anzahl+=varianten.length
 console.log(id,varianten.length,'Konfigurationen')
}
console.log(anzahl,'Proben · Handkamera, Werkstatt, Kits und Klang geprüft')
