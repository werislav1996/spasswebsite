// Die Vorschau darf beim Einrasten keine Feldteile oder Patronen verlieren.
// Nach jedem Rücksprung muss sich die gleiche Montage wiederholen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
function optionen(g,k){return groups(g).find(q=>q.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]}
import {befehle,befehl,zweibein58} from '../umbau53.js'
const teile={}
assert.deepEqual(treffer('5.8'),treffer('Feldteile'))
for(const id of modelle){
 const p0=entwurf(id,null,'kittaktik')
 const s0=schiessstand(id,{[id]:p0})
 if(!befehle(s0,current(s0.w)).length)continue
 for(const k of ['bauStativ','bauMess','bauSeite','bauHybrid','bauForm','bauGurt','bauRohr0','bauImpuls']){
  const p=structuredClone(p0)
  if(k==='bauStativ')p.config=waehleTeil({id,...p.config},'support','none')
  if(['bauSeite','bauHybrid'].includes(k)){
   const opt=optionen({id,...p.config},'optic').find(k=>['prism','scope','hybrid','variable'].includes(k))
   if(!opt)continue
   p.config=waehleTeil({id,...p.config},'optic',opt)
  }
  if(!validConfig({id},null,p.config))continue
  const s=schiessstand(id,{[id]:p}),g=current(s.w)
  if(!befehl(s,g,k,()=>{}))continue
  teile[k]=(teile[k]||0)+1
  const name=id+' '+k,vorher=structuredClone(g)
  const f=vorfuehrung(g,p,'install')
  for(let i=0;i<2;i++){
   const start=f.zeige(.02)
   assert(start.w.install&&!current(start.w).bau53,name)
   const ende=f.zeige(f.dauer),nach=current(ende.w)
   assert.deepEqual(nach.bau53,g.bau53,name)
   assert.notEqual(nach.bau53,g.bau53,name)
   assert.deepEqual(nach.rounds,g.rounds,name)
   assert.equal(nach.mag,g.mag,name)
   assert.equal(nach.reserve,g.reserve,name)
   assert.equal(nach.zoom,g.zoom,name)
  }
  if(k==='bauStativ'){
   const film=vorfuehrung(g,p,'aim')
   assert.deepEqual(film.ablauf().marken.map(m=>m.art),['anlegen','aufgelegt','absetzen','eingeklappt'],name)
   for(const t of [.95,1.35,1.8,.95]){
    const s=film.zeige(t),b=s.w.brace
    if(t===.95)assert(s.w.stand53&&b===1,name)
    if(t===1.35)assert(!s.w.stand53&&b>0&&b<1,name)
    if(t===1.8)assert(!s.w.stand53&&!b,name)
    const [a]=rig.probe(renderer,s,{low:true})
    if(!zweibein58(g)){
     const beine=a.satz53.stativ.children.filter(q=>q.isGroup)
     for(const bein of beine)assert.equal(bein.rotation.x,1.53*(1-b),name)
    }
   }
  }
  assert.deepEqual(g,vorher,name)
 }
}
assert.deepEqual(teile,{bauStativ:56,bauMess:56,bauSeite:54,bauHybrid:54,bauForm:15,bauGurt:9,bauRohr0:1,bauImpuls:1})
let gelenke=0
for(const id of ['famas','stgw57']){
 for(const form of optionen({id,...config({id})},'gehaeuse')){
  const c=waehleTeil({id,...config({id})},'gehaeuse',form)
  const p={config:waehleTeil({id,...c},'support','none')}
  const s=schiessstand(id,{[id]:p}),g=current(s.w)
  assert(befehl(s,g,'bauStativ',()=>{}))
  const integriert=id==='stgw57'?form==='none':!['kitmodern','kittaktik'].includes(form)
  assert.equal(zweibein58(g),integriert)
  const film=vorfuehrung(g,p,'aim')
  let alt
  for(const t of [0,1,1.8]){
   const [a]=rig.probe(renderer,film.zeige(t),{})
   assert.equal(!!a.supports.bipod.visible,integriert)
   assert.equal(!!a.satz53?.stativ?.visible,!integriert)
   if(!integriert)continue
   const winkel=a.bipod.map(b=>b.rotation.x)
   if(!t)alt=winkel
   else if(t===1)assert.notDeepEqual(winkel,alt)
   else assert.deepEqual(winkel,alt)
  }
  if(integriert)gelenke++
 }
}
assert(gelenke>=7)
// Eine reine Feldmontage auf dem unveränderten Serienmodell.
{
 const p=entwurf('sg550',null,'serie'),s=schiessstand('sg550'),g=current(s.w)
 assert(befehl(s,g,'bauMess',()=>{}))
 const film=vorfuehrung(g,p,'install')
 const lock=film.ablauf().marken.find(m=>m.art==='lock').zeit
 for(const t of [lock*.64,lock,film.dauer,lock*.64,lock]){
  const bild=film.zeige(t),[a]=rig.probe(renderer,bild,{})
  const q=a.satz53.mess
  assert(q.visible)
  if(t<lock)assert(q.position.x < -37&&!current(bild.w).bau53)
  else assert(q.position.x===-37&&current(bild.w).bau53.mess)
 }
}
console.log(teile,gelenke,'integrierte Zweibeine')
