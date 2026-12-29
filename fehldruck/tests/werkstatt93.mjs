// Jede im Spiel angebotene Schiene mit allen Lauf- und Gehäuseformen.
// An den früheren Engstellen zusätzlich die ganze Austrittsfläche abtasten.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,groups,waehleTeil,validConfig,setConfig,canPair} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {vorfuehrung,hz} from '../werkstatt-probe.js'
import {getrennt} from './werkstatt-kontakt.mjs'
import {paarpruefung} from './werkstatt-paargeometrie.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const ray=new THREE.Raycaster(),V=THREE.Vector3
const eng={
 mp9:{langrahmen:['combo'],frei29:['combo']},
 rotation:{kitmodern:['on','light','combo']},
 aa12:{kitmodern:['on','combo']}
}
const fehler=new Set(),paar=paarpruefung(fehler)
let aufbauten=0,achsen=0,proben=0,faelle=0
function licht(a,name,modul){
 const teile=[]
 function sammeln(o){
  if(!o.visible||o===a.laser)return
  if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
  for(const t of o.children)sammeln(t)
 }
 sammeln(a.body)
 for(const [q,d,r] of [[a.leuchte,21,12],[a.led,4,5]]){
  if(!q.visible)continue
  const raster=modul&&(modul==='light'||a.id==='mp9'?q===a.leuchte:q===a.led)
  const n=raster?6:0
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
   if(i*i+j*j>n*n)continue
   const p=q.localToWorld(new V(i*r/6,j*r/6,-d))
   ray.set(p,q.localToWorld(new V(i*r/6,j*r/6,-d-1)).sub(p).normalize())
   const hit=ray.intersectObjects(teile,false)[0]
   if(hit)fehler.add([name,q.name,hit.object.parent.name].join('/'))
   if(raster)proben++
   if(i===0&&j===0)achsen++
  }
 }
}
assert.deepEqual(new Set(treffer('9.3')),new Set([...Object.keys(eng),'g36c']))
const ids=process.argv.length>2?process.argv.slice(2):modelle
for(const id of ids){
 const s=schiessstand(id),g=current(s.w),basis={id,...config({id})}
 s.t=5
 for(const h of groups(basis).find(q=>q.key==='gehaeuse').options){
  if(h.disabled)continue
  const b=waehleTeil(basis,'gehaeuse',h.value)
  const wahl=groups({id,...b})
  const werte=k=>wahl.find(o=>o.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[b[k]]
  for(const barrel of werte('barrel'))for(const laser of werte('laser')){
   if(!laser||laser==='none')continue
   const c={...b,barrel,laser}
   if(!validConfig(basis,null,c))continue
   const name=[id,h.value,barrel,laser].join('/')
   const kritisch=barrel==='long'&&eng[id]?.[h.value]?.includes(laser)
   setConfig(g,c)
   s.w.aim=1
   const [a]=rig.probe(renderer,s,{low:true})
   if(id==='shield'){
    // Die Leiste ist am Rahmen der Schutzplatte angebracht, getrennt
    // von der Begleitpistole und deren Schiene.
    let leiste
    a.body.traverseVisible(o=>{if(o.name==='Schild · Arbeitsleuchte')leiste=o})
    assert(leiste,name)
    const reflektor=leiste.getObjectByName('Taschenlampe')
    assert(reflektor?.visible,name)
    licht({body:a.body,laser:leiste,leuchte:reflektor,led:{visible:false}},name)
    aufbauten++
    continue
   }
   assert(a.laser?.visible,name)
   licht(a,name,kritisch&&laser)
   aufbauten++
   if(!kritisch)continue
   faelle++
   const bank=benchModel(id,{config:c},false,false,g)
   assert.equal(getrennt(bank.children[0]).length,1,name)
   for(const dual of canPair(id)?[false,true]:[false]){
    const aus=dual?waehleTeil({id,...c},'akimbo',true):c
    assert(!!aus.akimbo===dual&&validConfig(basis,null,aus),name)
    const x=schiessstand(id,{[id]:{config:aus}})
    assert.deepEqual(config(current(x.w)),aus)
    x.t=5
    for(const hoch of [true,false]){
     Object.assign(renderer.domElement,hoch?{width:390,height:844}:{width:854,height:480})
     for(const aim of [0,1]){
      x.w.aim=aim
      const [r,l]=rig.probe(renderer,x,{low:true,mobile:hoch})
      licht(r,name,laser)
      if(dual){
       licht(l,name,laser)
       paar.inHand(r,l,name)
      }
     }
    }
   }
  }
 }
}
// Nur einzelne Zwischenbilder trafen die Gehäusekante beim Koppelmagazin.
let bewegung=0
if(ids.includes('g36c')){
 const id='g36c',c={...config({id}),laser:'combo',gehaeuse:'kitmodern',barrel:'long',magazine:'coupled'}
 assert(validConfig({id},null,c))
 const p={config:c},g=current(schiessstand(id,{[id]:p}).w)
 assert.deepEqual(config(g),c)
 assert.equal(getrennt(benchModel(id,p,false,false,g).children[0]).length,1)
 for(const [art,wechsel] of [['install','leer'],['reload','leer'],['reload','taktisch'],['reload','schnell']]){
  const f=vorfuehrung(g,p,art,wechsel)
  for(let i=0;i<=f.dauer*hz;i++){
   const [a]=rig.probe(renderer,f.zeige(i/hz),{low:true})
   if(a.laser?.visible)licht(a,[id,art,wechsel].join('/'))
   bewegung++
  }
 }
}
console.log({modelle:ids.length,aufbauten,achsen,faelle,proben,bewegung,fehler:fehler.size})
assert.deepEqual([...fehler],[])
if(ids.length===modelle.length)assert(faelle===7&&aufbauten>=11790&&proben>=791)
