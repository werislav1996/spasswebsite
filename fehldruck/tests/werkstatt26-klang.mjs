// Klangprofile, Materialwahl, Konditionierung und die realen Prüfmarken
// für den gesamten Spielbestand. Die Web-Audio-Ausgabe prüft das Python-Pendant.
import assert from 'node:assert/strict'
import {alle112} from './arsenal112-liste.mjs'
import {makeGun} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {belagArt} from '../werkstatt-belag.js'
import {nahgriff,raumAnteil,resonanz,tonlage} from '../audio/nahklang.js'
import {hallMix} from '../audio/raum.js'
import {canPair,waehleTeil} from '../ausruestung.js'

const ctx={createBuffer(c,n,hz){
 assert.equal(c,1);assert.equal(hz,32000)
 const pcm=new Float32Array(n)
 return {getChannelData:()=>pcm}
}}
const clips=new Map(),profile=new Set(),material=new Set()
let pruefungen=0,paare=0
for(const id of alle112){
 const p=resonanz(id)
 assert(p,id)
 profile.add(p.art+p.hz)
 assert(raumAnteil(id)>.25&&raumAnteil(id)<1.2)
 const g=makeGun(id)
 g.grip='struktur'
 const griff={id,action:'grip',inspection:true}
 const nah=nahgriff(ctx,clips,griff,g)
 assert.equal(nah.art,belagArt(id),id)
 material.add(nah.art)
 assert.notEqual(nah.name,nahgriff(ctx,clips,griff,g,1).name)
 assert.equal(nahgriff(ctx,clips,{id,action:'ready'},g),null)
 const prüfe=(paar=false)=>{
  const film=vorfuehrung({...g,...waehleTeil(g,'akimbo',paar)},{},'inspect')
  const seiten=new Set()
  film.zeige(film.dauer,e=>{
   if(e.type!=='mechanic')return
   assert(e.inspection,id+' Inspektion')
   const v=nahgriff(ctx,clips,e,g)
   assert(v&&v.rate>.5&&v.rate<1.6&&v.gain>0&&v.gain<.6,id+' '+e.action)
   seiten.add(e.hand)
   pruefungen++
  })
  assert.equal(seiten.size,paar?2:1,id)
 }
 prüfe()
 if(canPair(id)){prüfe(true);paare++}
}
assert.equal(profile.size,112)
assert.equal(paare,37)
assert.deepEqual(material,new Set(['holz','leder','textil','gummi','kunststoff']))
for(const [id,k,g,art] of [
 ['pump','pumpBack',{vorderschaft:'holz'},'holz'],['pump','pumpForward',{vorderschaft:'rippen'},'kunststoff'],
 ['mp','out',{magazine:'twin'},'trommel'],['lewis','insert',{},'trommel'],
 ['rotation','lock',{},'trommel'],['rotation','lock',{magazine:'box'},'metall'],
 ['shield','anlegen',{carrier:'strap'},'textil'],['k31','anlegen',{schaft:'wood'},'holz'],
 ['sg550','insert',{magazine:'clear'},'kunststoff'],['bow','string',{},'sehne'],
 ['flamer','valve',{},'druck'],['k31','shell',{},'messing']
])assert.equal(nahgriff(ctx,clips,{id,action:k,empty:false},g).art,art)
assert.equal(nahgriff(ctx,clips,{id:'garand',action:'ping'}),null)
assert.equal(nahgriff(ctx,clips,{id:'mg34',action:'belt'}),null)
for(const [name,b] of clips){
 const x=b.getChannelData(0)
 assert(x.some(v=>Math.abs(v)>.09)&&x.every(v=>Math.abs(v)<1),name)
 assert.equal(Math.abs(x.at(-1)),0,name)
}
assert(clips.size<=20)
assert(tonlage({barrel:'short'})>tonlage({barrel:'long'}))
assert(tonlage({muzzle:'brake'})>tonlage({muzzle:'linear'}))
assert(hallMix('werkstatt',0)[0]>hallMix('yard',0)[0])
assert(hallMix('werkstatt',0)[1]<hallMix('rotary',0)[1])
console.log(profile.size,'Klangprofile,',paare,'Paare,',pruefungen,'Prüfmarken und',clips.size,'Kontaktpuffer geprüft.')
