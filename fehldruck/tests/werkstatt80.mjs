// Die Heckaufnahme muss auch nach einem Wechsel zurück zur Serie stimmen.
// Jeden Magazinstand über denselben Pfad wie in der Handkamera darstellen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {ids80,rahmen80,heck80,magazine80} from '../werkstatt-80.js'
import {config,groups,waehleTeil,capacity,validConfig} from '../ausruestung.js'
import {getrennt} from './werkstatt-kontakt.mjs'
import {decodeProfiles} from '../werkstatt-profil.js'
import {current,commitConfig,updateWeapons} from '../weapons.js'
import {setRounds} from '../munition.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const probe=s=>rig.probe(renderer,s,{low:true})[0]
const auswahl=process.argv.length>2?process.argv.slice(2):ids80
const werte=(id,k)=>groups({id,...config({id})}).find(x=>x.key===k)?.options.filter(x=>!x.disabled).map(x=>x.value)??[]
const fehler=[],ray=new THREE.Raycaster()
let profile=0,achsen=0,staende=0,wechsel=0,montagen=0,griffe=0
for(const id of auswahl){
 const basis={id,...config({id})},[rahmen,titel]=rahmen80[id]??[],[mag,n]=magazine80[id]??[]
 const formen=mag?werte(id,'gehaeuse'):[rahmen]
 const magazine=rahmen?werte(id,'magazine'):[mag]
 const laser=werte(id,'laser').includes('combo')?'combo':'none'
 for(const gehaeuse of formen)for(const magazineKey of magazine){
  if(rahmen&&gehaeuse!==rahmen&&magazineKey!==mag)continue
  const c={...waehleTeil(basis,'gehaeuse',gehaeuse),magazine:magazineKey,laser}
  const name=[id,gehaeuse,magazineKey].join('/')
  assert(validConfig(basis,null,c),name)
  const p={config:c},mods={[id]:p}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  const s=schiessstand(id,mods),g=current(s.w)
  assert.equal(g.magazine,magazineKey,name)
  assert.equal(g.gehaeuse,gehaeuse,name)
  const bild=benchModel(id,p,false,false,{...g,mag:0,rounds:[]})
  if(rahmen===gehaeuse)assert(bild.getObjectByName('Gehäuse · '+titel),name)
  if(mag&&magazineKey===mag)assert(bild.getObjectByName(id==='striker'?'Korbtrommel':'Magazin · '+mag),name)
  const teile=getrennt(bild)
  if(teile.length!==1)fehler.push([name,'Kontakt',teile.map(t=>t.name)])
  profile++
  const a=probe(s)
  if(heck80[id]){
   const heck=gehaeuse==='heck80'
   assert.equal(a.magHome===a.magHinten,heck,name)
   assert.equal(a.mag.position.z,a.magHome[2],name)
   assert.equal(a.fenster.position.z>0,heck,name)
   assert.equal(a.schacht26.position.z,a.magHome[2]-a.magVorn[2],name)
  }
  const hindernisse=[]
  function sammeln(o){
   if(o===a.laser||!o.visible)return
   if(o.geometry?.attributes.paint&&!o.material.defines?.INK)hindernisse.push(o)
   for(const q of o.children)sammeln(q)
  }
  sammeln(a.body)
  if(a.laser?.visible)for(const [q,d] of [[a.led,4],[a.leuchte,21]]){
   if(!q.visible)continue
   const p=q.localToWorld(new THREE.Vector3(0,0,-d))
   ray.set(p,q.localToWorld(new THREE.Vector3(0,0,-d-1)).sub(p).normalize())
   const hit=ray.intersectObjects(hindernisse,false)[0]
   if(hit)fehler.push([name,q.name,hit.object.parent.name])
   achsen++
  }
 }
 const c={...config({id}),gehaeuse:rahmen??'none',magazine:mag??'standard'}
 const p={config:c},s=schiessstand(id,{[id]:p}),g=current(s.w)
 if(rahmen==='wiege80'){
  s.t=5
  const a=probe(s),griff=a.rahmenAktiv.griff80
  const hand=rig.scene.getObjectByName('Hand-L').getWorldPosition(new THREE.Vector3())
  assert(griff.worldToLocal(hand).distanceTo(new THREE.Vector3(0,-30,0))<12,id)
  griffe++
 }
 if(mag){
  assert.equal(capacity(g),n)
  for(let i=0;i<=n;i++){
   setRounds(g,Array(i).fill(g.selected??'normal'))
   if(id==='six12'||id==='striker')g.spent=n-i
   if(id==='thompson'){
    const inseln=getrennt(benchModel(id,p,false,false,g))
    assert.equal(inseln.length,1,'Speichentrommel bei '+i+' Patronen · '+inseln.map(t=>t.name))
   }
   const a=probe(s)
   if(id==='striker'){
    assert(a.neu.korb80.visible&&!a.neu.offen75.visible&&!a.neu.aussen46.visible)
    assert.equal(a.neu.huelsen80.filter(q=>q.visible).length,i)
   }else{
    const q=a.feeder[mag].rounds
    assert.equal(q.visible,i>0,id)
    assert.equal(q.children[0].geometry.drawRange.count,i*q.userData.indices,id)
    if(id==='six12')assert(Math.abs(a.mag.rotation.z+q.rotation.z)<1e-7)
   }
   staende++
  }
  for(const art of id==='striker'?['leer']:['leer','schnell','taktisch']){
   const f=vorfuehrung(g,p,'reload',art)
   let ersatz=false
   for(const t of [0,.2,.4,.5,.61,.75,1]){
    const s=f.zeige(t*f.dauer),a=probe(s)
    if(t===1)assert.equal(current(s.w).mag,n,id)
    if(a.spare?.visible){
     ersatz=true
     assert.equal(a.spareFeeder[mag].mag.userData.rest,n,id)
    }
   }
   assert(ersatz||id==='striker')
   wechsel++
  }
 }
 const live=schiessstand(id)
 live.t=4
 for(const ziel of [c,config({id})]){
  const summe=current(live.w).mag+current(live.w).reserve
  assert(commitConfig(live.w,ziel,live.t),id)
  for(const anteil of [.25,.2,.18,.22,.17]){
   const dt=anteil*live.w.install.duration
   live.t+=dt
   updateWeapons(live,{},dt)
   probe(live)
  }
  const u=current(live.w)
  assert.equal(u.mag+u.reserve,summe,id)
  assert.equal(u.gehaeuse,ziel.gehaeuse,id)
  assert.equal(u.magazine,ziel.magazine,id)
  montagen++
 }
}
console.log({profile,achsen,staende,wechsel,montagen,griffe,fehler:fehler.slice(0,20)})
assert.deepEqual(fehler,[])
