// Die Füllung gehört zum jeweiligen Magazin, auch in der zweiten Hand
// und nach der Freigabe zum Abwurf. Die transparente Wand bleibt starr.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil,capacity} from '../ausruestung.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
function optionen(g,k){return groups(g).find(q=>q.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]}
const {magazinpose}=await import('../magazin-abwurf.js')
import {magazine56} from '../werkstatt-56.js'
import {magazine61} from '../werkstatt-61.js'
import {ids59,kits59} from '../werkstatt-59.js'
import {ids61} from '../werkstatt-61.js'
assert.deepEqual(treffer('6.2'),modelle)
assert.deepEqual(new Set(treffer('5.9')),new Set([...ids59,...kits59]))
assert.deepEqual(new Set(treffer('6.1')),new Set(ids61))
const ids=[],fehler=[]
let staende=0,abwurf=0,uebergabe=0
function pruefe(teil,n,cap,info){
 const schacht=teil.getObjectByName('Federführung')
 assert(schacht,info)
 assert.equal(schacht.userData.n,cap,info)
 const platte=schacht.getObjectByName('Zubringerplatte')
 const feder=schacht.getObjectByName('Magazinfeder')
 const y=-schacht.userData.h*n/cap
 assert(Math.abs(y-platte.position.y)<.0001,info)
 if(n<cap){
  assert(feder,info)
  assert(Math.abs(y-4-feder.position.y-feder.scale.y*schacht.userData.h)<.0001,info)
 }
 const reihe=teil.getObjectByName('Sichtpatronen')
 if(n)assert.equal(reihe.children[0].geometry.drawRange.count,n*reihe.userData.indices,info)
}
for(const id of modelle){
 const grund={id,...config({id})}
 if(!optionen(grund,'magazine').includes('clear'))continue
 const c=waehleTeil(grund,'magazine','clear')
 assert(validConfig({id},null,c))
 const p={config:c},s=schiessstand(id,{[id]:p}),g=current(s.w),cap=capacity(g)
 const bild=()=>rig.probe(renderer,s,{low:true,mobile:true})[0]
 const a=bild(),kasten=a.feeder?.clear?.mag
 if(!kasten?.getObjectByName('Federführung'))continue
 ids.push(id)
 for(let n=cap;n>=0;n--){
  g.mag=n
  const teil=bild().feeder.clear.mag
  pruefe(teil,n,cap,id+' '+n)
  staende++
 }
 g.mag=cap
 for(const n of [0,Math.ceil(cap/2),cap]){
  const o=benchModel(id,p,false,false,{...g,mag:n})
  pruefe(o,n,cap,id+' Werkbank '+n)
  const inseln=getrennt(o)
  if(inseln.length!==1)fehler.push([id,n,inseln.map(q=>q.name)])
 }
 for(const art of ['taktisch','schnell']){
  const film=vorfuehrung(g,p,'reload',art)
  const {magazine}=film.ablauf()
  for(const t of [.43,.62,.73,.21,.43]){
   const [a]=rig.probe(renderer,film.zeige(t*film.dauer),{})
   for(const typ of [a.feeder.clear,a.spareFeeder.clear]){
    if(!typ.mag.visible||!typ.mag.parent.visible)continue
    const n=typ.mag.userData.rest
    assert(Number.isFinite(n),id+' '+art)
    pruefe(typ.mag,n,cap,id+' '+art)
    uebergabe++
   }
   assert.notEqual(a.feeder.clear.schacht,a.spareFeeder.clear.schacht)
  }
  for(const {pose,e} of magazine){
   const [a]=rig.probe(renderer,pose,{})
   const ab=magazinpose(a,e)
   assert(ab,id)
   const platte=ab.modell.getObjectByName('Zubringerplatte')
   assert(platte,id)
   const alt=platte.matrix.clone()
   rig.probe(renderer,film.zeige(film.dauer),{})
   assert(alt.equals(platte.matrix),id)
   ab.freigeben()
   abwurf++
  }
 }
}
console.log({ids,staende,uebergabe,abwurf,fehler})
for(const id of Object.keys(magazine56.clear))assert(ids.includes(id),id)
assert(ids.includes('g11')&&ids.includes('p90')&&ids.includes('xm25'))
assert(abwurf>=ids.length)
assert.deepEqual(fehler,[])
// Die abweichenden Füllgeometrien der Sondermagazine prüft Test 61.
assert.deepEqual(Object.keys(magazine61.clear).sort(),['nail','rivet'])
