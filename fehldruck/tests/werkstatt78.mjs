// Serienwaffen mit jedem zulässigen Lichtmodul sowie zwei kombinierte
// Aufbauten je Paar. Auch bei überlappenden Umrissen dürfen sich die
// Dreiecke gegenüberliegender Bauteile im Raum nicht schneiden.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,validConfig,canPair,waehleTeil} from '../ausruestung.js'
import {modelle} from '../werkstatt-suche.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {paarpruefung} from './werkstatt-paargeometrie.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const fehler=new Set(),test=paarpruefung(fehler)
const ids=process.argv.length>2?process.argv.slice(2):modelle.filter(canPair)
let aufbauten=0,serien=0,bilder=0
const optionen={
 lang:{barrel:['long','sdLong','heavy'],muzzle:['suppressor','linear'],magazine:['twin','drum','compactDrum','long','extra'],schaft:['bogen75','draht','wood'],laser:['combo','on']},
 kurz:{barrel:['short','sdShort'],magazine:['stick','clear','curve','long'],schaft:['none','stumpf'],laser:['combo','on']}
}
for(const id of ids){
 const basis={id,...config({id})},paar=waehleTeil(basis,'akimbo',true)
 assert(paar.akimbo)
 for(const mode of ['none','light','on','combo','lang','kurz']){
  const serie=!optionen[mode]
  let c=paar
  for(const [key,werte] of Object.entries(optionen[mode]??{laser:[mode]})){
   for(const wert of werte){
    const q=waehleTeil({id,...c},key,wert)
    if(q?.akimbo&&q[key]===wert&&validConfig(basis,null,q)){c=q;break}
   }
  }
  if(serie&&c.laser!==mode)continue
  const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
  assert(g.akimbo&&g.laser===c.laser&&g.muzzle===c.muzzle,id)
  aufbauten++
  if(serie)serien++
  for(const art of serie?['aim']:['aim','inspect','shot','reload']){
   const film=vorfuehrung(g,profil,art)
   const phasen=serie?[.47]:art==='inspect'?Array.from({length:40},(_,i)=>(i+1)/40):[.07,.10,.25,.47,.56,.78,.95]
   for(const u of phasen){
    const s=film.zeige(film.dauer*u)
    for(const hoch of [false,true]){
     Object.assign(renderer.domElement,hoch?{width:360,height:740}:{width:854,height:480})
     const [r,l]=rig.probe(renderer,s,{low:true})
     bilder++
     if(serie)assert(l.body.visible&&r.body.visible&&s.w.aim>.95,id)
     if(!r.body.visible||!l.body.visible)continue
     const name=[id,mode,art,u,hoch?'hoch':'quer'].join('/')
     test.inHand(r,l,name)
    }
   }
  }
 }
}
// Auf der Werkbank bleiben beide Exemplare auch mit den breiten
// Magazinvarianten beim Drehen zusammen in derselben Gruppe.
let ablagen=0
for(const id of ids){
 const b={id,...config({id})},p={id,...waehleTeil(b,'akimbo',true)}
 const mags=groups(p).find(h=>h.key==='magazine')?.options??[{value:p.magazine}]
 for(const {value,disabled} of mags){
  if(disabled)continue
  const c=p.magazine===value?config(p):waehleTeil(p,'magazine',value)
  if(!c.akimbo||!validConfig(b,null,c)||c.magazine!==value)continue
  const q=benchModel(id,{config:c})
  test.aufBank(q,id+'/'+value)
  ablagen++
 }
}
console.log({paare:ids.length,ablagen,serien,aufbauten,bilder,achsen:test.achsen,fehler:[...fehler].slice(0,20),anzahl:fehler.size})
if(process.argv.length===2)assert(ids.length===43&&serien>=164&&ablagen>=175&&bilder>10000)
assert.equal(fehler.size,0)
