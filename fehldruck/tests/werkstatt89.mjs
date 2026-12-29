// Originale Spielposen in beiden Zeitrichtungen lesen. Die Magazine
// bleiben auch zwischen Entnahme und Übergabe eigenständige Modelle.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,capacity,groups,waehleTeil} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {setRounds} from '../munition.js'
import {vorfuehrung} from '../werkstatt-probe.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const probe=s=>rig.probe(renderer,s,{low:true,mobile:true})[0]
const nah=(ist,soll)=>assert(Math.abs(ist-soll)<1e-6,ist+' statt '+soll)
function winkel(q){
 if(q.userData.art==='paar'){
  const [links,rechts]=q.children
  nah(links.rotation.z,-rechts.rotation.z)
  nah(links.position.x,-rechts.position.x)
  assert(links.position.x<0)
  return links.rotation.z
 }
 assert.equal(q.userData.art,'rolle')
 return q.rotation.z
}

function stellung(a){
 const {riegel,klinke,stange,lauf,backen}=a.mechanik89
 switch(a.id){
  case 'striker':
   assert.equal(riegel.parent,a.neu.klappe)
   if(a.neu.klappe.rotation.y<-.3)nah(riegel.position.x,-10)
   return -riegel.position.x
  case 'fern':
   assert.equal(klinke.parent,a.body)
   return -klinke.rotation.x
  case 'm95':
   assert.equal(stange.parent,a.neu.raste.parent)
   assert(lauf.position.z>=74&&lauf.position.z<=187)
   nah(stange.rotation.x,-.18*a.neu.raste.rotation.x)
   return stange.position.z-24
  case 'xm25':
   nah(backen[0].rotation.z,-backen[1].rotation.z)
   assert(backen[1].rotation.z>=0&&backen[1].rotation.z<=.46)
   return backen[1].rotation.z
 }
}
let varianten=0,filme=0,staende=0,wechsel=0,ringe=0
for(const id of ['striker','fern','m95','xm25']){
 const basis={id,...config({id})}
 for(const option of groups(basis).find(t=>t.key==='magazine').options){
  if(option.disabled)continue
  const k=option.value,p={config:waehleTeil(basis,'magazine',k)}
  const s=schiessstand(id,{[id]:p}),g=current(s.w),n=capacity(g)
  const name=id+'/'+k
  assert.equal(g.magazine,k,name)
  const trommel=k==='drum'||k==='twin'
  setRounds(g,[])
  const leer=benchModel(id,p,false,false,g)
  assert.equal(getrennt(leer).length,1,name)
  varianten++
  if(trommel){
   ringe++
   for(let i=0;i<=n;i++){
    setRounds(g,Array(i).fill(g.selected??'normal'))
    const a=probe(s)
    const rad=a.feeder[k].antrieb
    assert.notEqual(rad,a.spareFeeder[k].antrieb)
    assert.equal(rad.userData.n,n)
    nah(winkel(rad),-i*2*Math.PI/n)
    staende++
   }
   nah(winkel(leer.getObjectByName('Vorschubantrieb')),0)
  }
  setRounds(g,Array(n).fill(g.selected??'normal'))
  const voll=benchModel(id,p,false,false,g)
  assert.equal(getrennt(voll).length,1,name)
  for(const art of ['shot','reload','inspect']){
   const film=vorfuehrung(g,p,art),bild=t=>probe(film.zeige(t))
   const schuss=film.ablauf().marken.find(m=>m.art==='shot')?.zeit
   const zeit=art==='shot'?schuss+.033:film.dauer*(art==='reload'?.21:.41)
   const ruhe=stellung(bild(0))
   nah(ruhe,0)
   const teil=bild(zeit),weg=stellung(teil)
   assert(weg>0,name+' '+art)
   if(art==='shot'){
    if(trommel){
     const w=winkel(teil.feeder[k].antrieb)
     assert(w>-2*Math.PI&&w<-(n-1)*2*Math.PI/n,name)
     nah(winkel(bild(schuss+.21).feeder[k].antrieb),-(n-1)*2*Math.PI/n)
    }
    if(id==='m95')assert(bild(schuss+.61).mechanik89.lauf.position.z>150)
    if(id==='fern')assert(bild(schuss+.61).slide.position.z>60)
   }
   if(art==='reload'&&trommel){
    const a=bild(film.dauer*.49)
    assert(a.spare.visible,name)
    nah(winkel(a.feeder[k].antrieb),0)
    nah(winkel(a.spareFeeder[k].antrieb),-2*Math.PI)
    wechsel++
   }
   nah(stellung(bild(film.dauer)),ruhe)
   nah(stellung(bild(zeit)),weg)
   filme++
  }
 }
}
assert.equal(ringe,5)
assert.equal(wechsel,ringe)
console.log({varianten,filme,ringe,staende,wechsel})
