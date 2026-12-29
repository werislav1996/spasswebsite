// Sichtpatronen und Füllstände bei der Übergabe zwischen zwei Magazinen.
// Für den Vergleich werden am selben Bild nur die starren Flächen umgeschaltet.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,waehleTeil,validConfig,klappbar} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current,capacity} from '../weapons.js'
import {setRounds} from '../munition.js'
import {vorfuehrung,wechselwahl} from '../werkstatt-probe.js'
import {ids100,rahmen100} from '../werkstatt-100.js'
import {ids101,magazine101} from '../werkstatt-101.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {starreFlaeche102}=await import('../arms-mesh.js')
const rig=createArms({vorladen:false}),gl={domElement:{width:390,height:844},compile(){}}
const modelle=new Set([...ids100,...ids101]),puffer=new Set()
let staende=0,uebergaben=0,bilder=0,matrizen=0,bewegt=0
const probe=s=>rig.probe(gl,s,{low:true,mobile:true})[0]
function vergleichen(a){
 a.body.updateMatrixWorld(true)
 const liste=[]
 a.body.traverseVisible(o=>{
  if(o.updateMatrixWorld===starreFlaeche102)liste.push([o,o.matrixWorld.clone()])
 })
 assert(liste.length,a.id)
 try{
  for(const [o] of liste)delete o.updateMatrixWorld
  a.body.updateMatrixWorld(true)
  for(const [o,m] of liste)assert(o.matrixWorld.equals(m),a.id+' '+o.parent.name)
 }finally{
  for(const [o] of liste)o.updateMatrixWorld=starreFlaeche102
 }
 matrizen+=liste.length
 bilder++
}
function pruefePuffer(a){
 for(const [k,f] of Object.entries(a.feeder??{})){
  for(const name of ['rounds','reserve']){
   if(!f[name])continue
   const g=f[name].children[0].geometry,h=a.spareFeeder[k][name].children[0].geometry
   assert.notEqual(g.drawRange,h.drawRange)
   assert.equal(g.index,h.index)
   puffer.add(g.index.array.buffer)
   for(const [key,attr] of Object.entries(g.attributes)){
    assert.equal(attr,h.attributes[key])
    puffer.add(attr.array.buffer)
   }
  }
 }
}
function stand(f,n,cap){
 const r=f.rounds
 assert.equal(f.mag.userData.rest,n)
 assert.equal(r.visible,n>0)
 for(const mesh of r.children)assert.equal(mesh.geometry.drawRange.count,n*r.userData.indices)
 if(f.nabe)assert(Math.abs(f.nabe.rotation.z-2*Math.PI*(1-n/cap))<.00001)
}
for(const id of modelle){
 let c=config({id})
 function waehle(k,v){
  if(!v)return
  c=waehleTeil({id,...c},k,v)
  assert.equal(c[k],v,id+'/'+k)
 }
 waehle('gehaeuse',rahmen100[id]?.[0])
 for(const {key,options} of groups({id,...c}))waehle(key,options.find(o=>!o.disabled&&/101$/.test(o.value))?.value)
 assert(validConfig({id},null,c),id)
 const profil={config:c},s=schiessstand(id,{[id]:profil}),g=current(s.w),cap=capacity(g)
 assert.deepEqual(config(g),c,id)
 s.t=5
 const a=probe(s)
 if(c.schaft==='draht101'){
  assert(a.schaftlager.visible,id)
  assert(a.schulter[c.schaft].getObjectByName('Scharnier'),id)
 }
 pruefePuffer(a)
 if(magazine101[id]){
  assert.equal(cap,magazine101[id][1],id)
  const k=c.magazine,aktiv=a.feeder[k],reserve=a.spareFeeder[k]
  const vorher=reserve.rounds.children[0].geometry.drawRange.count
  for(let n=0;n<=cap;n++){
   setRounds(g,Array(n).fill('normal'))
   probe(s)
   stand(aktiv,n,cap)
   assert.equal(reserve.rounds.children[0].geometry.drawRange.count,vorher,id)
   staende++
  }
 }
 const liste=[['shot'],['reload','leer'],['inspect'],['aim'],['install']]
 if(wechselwahl(g))liste.push(['reload','taktisch'],['reload','schnell'])
 if(klappbar(c.schaft))liste.push(['schaft'])
 const winkel=new Set(),klappwinkel=new Set()
 let wechsel=false
 for(const [art,typ] of liste){
  const f=vorfuehrung(g,profil,art,typ),clip=f.ablauf()
  const zeiten=[0,.17,.28,.41,.49,.56,.64,.76,.88,1].map(u=>u*f.dauer)
  if(art==='shot')for(const m of clip.marken)if(m.art==='shot')zeiten.push(m.zeit+.04,m.zeit+.075)
  for(const t of zeiten){
   const q=probe(f.zeige(t))
   if(!q.body.visible)continue
   vergleichen(q)
   if(q.rahmenAktiv?.gelenkTeil?.visible)winkel.add(q.rahmenAktiv.gelenkTeil.parent.quaternion.toArray().join())
   if(art==='schaft'&&c.schaft==='draht101')klappwinkel.add(q.schulter[c.schaft].rotation.y)
   if(typ==='taktisch'&&magazine101[id]&&q.spare?.visible){
    const alt=q.feeder[c.magazine],neu=q.spareFeeder[c.magazine]
    const m=alt.mag.userData.rest,n=neu.mag.userData.rest
    stand(alt,m,cap)
    stand(neu,n,cap)
    if(m!==n)wechsel=true
   }
  }
 }
 if(c.schaft==='draht101')assert(klappwinkel.size>2,id+' Bügel ruht')
 if(wechsel)uebergaben++
 if(['m2','quad','striker'].includes(id)){
  assert(winkel.size>1,id+' Gelenk ruht')
  bewegt++
 }
}
const bytes=[...puffer].reduce((n,b)=>n+b.byteLength,0)
console.log({modelle:modelle.size,staende,uebergaben,bewegt,bilder,matrizen,bytes})
assert.deepEqual([modelle.size,staende,uebergaben,bewegt],[11,124,6,3])
assert(bytes>0&&bilder>500)
