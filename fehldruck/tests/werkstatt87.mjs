// Gültige Paaraufbauten aus allen Gehäusen und den breitesten verfügbaren
// Anbauteilen bilden. Eine passende Serienwaffe allein deckt die Kombination
// von Licht, Schaft, Trommel und langem Dämpfer nicht ab.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {canPair,config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {getrennt} from './werkstatt-kontakt.mjs'
import {paarpruefung} from './werkstatt-paargeometrie.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{},compile(){}}
const ids=process.argv.length>2?process.argv.slice(2):modelle.filter(canPair)
const fehler=new Set(),test=paarpruefung(fehler)
let bank=0,aufbauten=0,bilder=0
const phasen={
 aim:[.5],
 inspect:[.18,.25,.3,.35,.37,.4,.45,.50,.55,.6,.65,.66,.68,.72,.78,.83],
 reload:[.02,.05,.1,.22,.41,.5,.56,.85,.96],
 shot:[.12,.36,.75]
}
for(const id of ids){
 const basis={id,...config({id})}
 const keys=groups(basis).find(q=>q.key==='gehaeuse').options.filter(o=>!o.disabled).map(o=>o.value)
 for(const key of keys){
  let c=waehleTeil(basis,'gehaeuse',key)
  c=waehleTeil({id,...c},'akimbo',true)
  if(!c.akimbo||c.gehaeuse!==key||!validConfig(basis,null,c))continue
  function teil(k,...werte){
   let ok=groups({id,...c}).find(q=>q.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)
   if(!ok)return
   for(const value of werte.length?werte:ok.reverse()){
    if(!ok.includes(value))continue
    const next=waehleTeil({id,...c},k,value)
    if(next.akimbo&&next.gehaeuse===key&&next[k]===value&&validConfig(basis,null,next)){c=next;break}
   }
  }
  teil('schaft','draht90','joch90','brett90','kappe90','klapp84','kurz84','skelett84','falt79','fold','wire','draht','telescopic')
  teil('geklappt',true)
  teil('barrel','long','kanal79','sdHeavy','sdLong','heavy','sleeve','flach79')
  teil('muzzle','suppressor','linear','brake')
  teil('magazine','steg90','kurz90','bruecke85','twin','compactDrum','drum','coupled','long')
  teil('laser','combo','on','light')
  for(const k of ['vorderschaft','slide','detail','grip','beschlag','zubehoer','support','extra'])teil(k)
  const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
  assert(g.akimbo&&g.gehaeuse===key,id)
  const ablage=benchModel(id,profil,false,false,g)
  test.aufBank(ablage,id+'/'+key)
  for(const t of ablage.children){
   const inseln=getrennt(t)
   bank++
   if(inseln.length!==1)fehler.add([id,key,t.position.x,...inseln.map(e=>e.name)].join('/'))
  }
  aufbauten++
  for(const [art,zeiten] of Object.entries(phasen)){
   const film=vorfuehrung(g,profil,art)
   for(const u of zeiten){
    const s=film.zeige(film.dauer*u)
    for(const hoch of [false,true]){
     Object.assign(renderer.domElement,hoch?{width:360,height:740}:{width:854,height:480})
     const [r,l]=rig.probe(renderer,s,{low:true})
     bilder++
     if(!r.body.visible||!l.body.visible)continue
     test.inHand(r,l,[id,key,art,u,hoch?'hoch':'quer'].join('/'))
    }
   }
  }
 }
}
console.log({paare:ids.length,aufbauten,bank,bilder,achsen:test.achsen,fehler:fehler.size})
if(process.argv.length===2)assert(ids.length===43&&aufbauten>=350&&bank===aufbauten*2&&bilder>19000)
assert.deepEqual([...fehler].slice(0,30),[])
