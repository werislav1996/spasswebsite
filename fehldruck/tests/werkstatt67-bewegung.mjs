// Abstände am bewegten Modell prüfen, einschliesslich der Kontaktpunkte
// nach einer Rückwärtsfahrt. Das Kombimodul hat zwei getrennte Achsen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {proben70,rahmen70} from '../werkstatt-70.js'
import {magazine71} from '../werkstatt-71.js'
import {laufspitze} from '../muendungsbild.js'
import {proben60} from '../werkstatt-60.js'
import {config,groups,validConfig,waehleTeil,klappbar} from '../ausruestung.js'
import {vorfuehrung,wechselwahl,hz} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const {Vector3,Raycaster}=THREE
const strahl=new Raycaster(),fehler=new Set(),filme={}
const auswahl=process.argv.length>2?process.argv.slice(2):modelle
const haende=['Hand-L','Hand-R'].map(k=>rig.scene.getObjectByName(k))
let bilder=0,achsen=0,sonder=0,marken=0,mund=0
function teil(g,k,filter){
 return groups(g).find(r=>r.key===k)?.options.find(o=>!o.disabled&&filter(o.value))?.value
}
function pruefe(g,p,art,wechsel){
 const film=vorfuehrung(g,p,art,wechsel)
 filme[art]=(filme[art]??0)+1
 let zeit=art==='shot'?[0,.17,.22,.34,film.dauer]:[0,.23*film.dauer,.45*film.dauer,.71*film.dauer,film.dauer,.45*film.dauer]
 // Alle tatsächlich erreichten Ereignisse und die Mitte der Intervalle.
 // Auch zwischen Auswurf und Einsetzen kann die Hand ihre Seite wechseln.
 const termine=new Set(zeit)
 let vorher=0
 for(const {zeit:t} of film.ablauf().marken){
  termine.add(t)
  termine.add((vorher+t)/2)
  marken++
  vorher=t
 }
 termine.add((vorher+film.dauer)/2)
 zeit=[...termine].sort((a,b)=>a-b)
 zeit.push(.45*film.dauer)
 // Hier kreuzten Greifer, Kartusche, Wechselrohr oder Raupe die Lichtachse
 // erst zwischen den Endlagen. Den gesamten Hub in Echtzeit prüfen.
 if(g.id==='gaemse'&&['inspect','reload','shot'].includes(art)||
    g.id==='taser'&&['reload','inspect'].includes(art)||
    g.id==='javelin'&&art==='reload'||g.id==='murmeltier'&&art==='shot'){
  zeit=Array.from({length:Math.ceil(film.dauer*hz)+1},(_,i)=>Math.min(i/hz,film.dauer))
 }
 const name=[g.id,g.gehaeuse,art,wechsel].filter(Boolean).join('/')
 for(const t of zeit){
  const s=film.zeige(t)
  bilder++
  const teile=rig.probe(renderer,s,{low:true})
  for(const h of haende){
   if(!h.visible)continue
   h.updateWorldMatrix(true,false)
   if(!h.matrixWorld.elements.every(Number.isFinite))fehler.add(name+' '+h.name)
  }
  for(const a of teile){
   if(!a.body.visible)continue
   if(!a.body.matrixWorld.elements.every(Number.isFinite))fehler.add(name+' Lage')
   const vorn=a.body.localToWorld(laufspitze(a,0))
   if(!vorn.toArray().every(Number.isFinite))fehler.add(name+' Lauf')
   mund++
   if(!a.laser?.visible)continue
   const blocker=[]
   function sammeln(o){
    if(!o.visible||o===a.laser)return
    if(o.geometry?.attributes.paint&&!o.material.defines?.INK)blocker.push(o)
    for(const k of o.children)sammeln(k)
   }
   sammeln(a.body)
   for(const [q,d] of [[a.leuchte,21],[a.led,4]]){
    if(!q.visible)continue
    const start=q.localToWorld(new Vector3(0,0,-d))
    strahl.set(start,q.localToWorld(new Vector3(0,0,-d-1)).sub(start).normalize())
    const hit=strahl.intersectObjects(blocker,false)[0]
    if(hit)fehler.add(name+' '+q.name+' / '+hit.object.parent.name)
    achsen++
   }
  }
 }
}
for(const id of auswahl){
 const basis={id,...config({id})}
 function aufbau(gehaeuse,k,v){
  let c=waehleTeil(basis,'gehaeuse',gehaeuse)
  if(k)c=waehleTeil({id,...c},k,v)
  const licht=teil({id,...c},'laser',x=>x==='combo')??teil({id,...c},'laser',x=>x!=='none')
  if(licht)c=waehleTeil({id,...c},'laser',licht)
  assert(validConfig(basis,null,c),id+' '+gehaeuse)
  const p={config:c},g=current(schiessstand(id,{[id]:p}).w)
  return [g,p]
 }
 const [g,p]=aufbau('kittaktik')
 for(const art of ['shot','inspect','aim','install'])pruefe(g,p,art)
 if(id!=='bar')pruefe(g,p,'reload','leer')
 if(wechselwahl(g)){
  pruefe(g,p,'reload','schnell')
  pruefe(g,p,'reload','taktisch')
 }
 const schaft=teil(g,'schaft',klappbar)
 if(schaft)pruefe(...aufbau(g.gehaeuse,'schaft',schaft),'schaft')
 const modul=teil(g,'support',x=>['werfer','repetier','flamme','automatik'].includes(x))
 if(modul){
  const [u,q]=aufbau(g.gehaeuse,'support',modul)
  if(u.under)pruefe(u,q,'under')
 }
 if(proben70[id])pruefe(...aufbau(rahmen70[id][0],'barrel','band70'),'inspect')
 if(magazine71[id])for(const art of ['shot','inspect','reload']){
  pruefe(...aufbau(rahmen70[id]?.[0]??'kittaktik','magazine',magazine71[id][0]),art)
 }
 for(const [key,o] of Object.entries(proben60[id]??{})){
  pruefe(...aufbau(key),o.art,o.wechsel)
  sonder++
 }
}
console.log({modelle:auswahl.length,filme,sonder,bilder,marken,mund,achsen,fehler:[...fehler]})
if(auswahl===modelle)assert(sonder===325&&filme.under>0&&filme.schaft>0&&achsen>5000&&marken>1500&&mund>9000)
assert.equal(fehler.size,0)
