// Jede Kontur stammt aus der festen, sichtbaren Schale im realen Profil.
// Befestigung, Optik, Lauf, Munitionsstand und Farbe zählen nicht zur Fläche.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {konturen52} from '../werkstatt-52.js'
import {neu142} from '../arsenal142.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {getrennt} from './werkstatt-kontakt.mjs'
import {geometrie,kontur} from './werkstatt-kontur.mjs'

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel}=await import('../arms.js')
const anker={
 steinwaechter:['Spannhülse','Spannhebel'],gletscher:['Ventilgriff','Tankverriegelung'],
 metalstorm:['Kontaktschuh','Kontaktschiene'],alpenblick:['Fokusskala','Fokusring 1']
}
const mitnehmer={
 neostead:['Doppelröhre · Verbindungsstege','Kipplager'],
 cop357:['Vierlauf · Kippwangen','Vierlaufblock'],
 murmeltier:['Monitorlager','Fahrmonitor'],
 gotthard:['Schlittenbelag','Spulenschlitten'],
 throwing:['Heftwicklung','Einsatzstück']
}
function abstand(a,b){
 let gemeinsam=0
 for(const pixel of a)if(b.has(pixel))gemeinsam++
 return 1-gemeinsam/(a.size+b.size-gemeinsam)
}
const auswahl=process.argv.length>2?process.argv.slice(2):konturen52
assert.equal(new Set(konturen52).size,42)
const fehler=[]
let bilder=0,paare=0,min=1,beweglich=0
for(const id of auswahl){
 assert(konturen52.includes(id))
 const neu=neu142.includes(id),formen=[]
 const profile=neu?['serie',false,true,'frei','kitmodern','kittaktik','serie']:[false,true,'frei']
 for(const art of profile){
  const plan=entwurf(id,null,art),g=current(schiessstand(id,{[id]:plan}).w)
  const b=benchModel(id,plan,false,false,g),rumpf=b.children[0],key=plan.config.gehaeuse
  bilder++
  const aktiv=rumpf.children.filter(q=>q.name==='Seriengehäuse'||q.name.startsWith('Gehäuse · '))
  assert.equal(aktiv.length,1,id+' '+key)
  const umriss=kontur(geometrie(aktiv[0]))
  assert(umriss.size>0,id+' '+key)
  if(neu||mitnehmer[id]){
   const [name,lager]=anker[id]??mitnehmer[id],teile=[]
   rumpf.traverse(o=>{if(o.name===name)teile.push(o)})
   const sichtbar=neu?key!=='none':id==='throwing'?art==='frei':
    id==='neostead'||id==='cop357'||art!==false
   assert.equal(teile.length,Number(sichtbar),id+' '+key)
   if(teile.length){
    assert.equal(teile[0].parent.name,lager)
    assert(geometrie(teile[0]).index.count>0)
    beweglich++
   }
   if(art==='serie'&&formen.length){
    assert.equal(abstand(formen[0].umriss,umriss),0,id)
    continue
   }
  }
  const inseln=getrennt(rumpf)
  if(inseln.length>1)fehler.push([id,key,inseln.map(o=>o.name)])
  for(const f of formen){
   const d=abstand(umriss,f.umriss)
   paare++
   min=Math.min(min,d)
   if(d<.05)fehler.push([id,key,f.key,d])
  }
  formen.push({key,umriss})
 }
}
console.log({modelle:auswahl.length,bilder,paare,beweglich,min})
assert.deepEqual(fehler,[])
