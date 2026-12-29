// Die zehn Auflagen müssen in die gewählte Schale greifen und trotz
// des Mantels und der Lichtbrücke von aussen erreichbar bleiben.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {ids74,vorne74,vorderteile74,lauf74,laufText74} from '../werkstatt-74.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current,weaponSpec} from '../weapons.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const {Vector3:V,Raycaster}=THREE
const ray=new Raycaster(),fehler=[]
const auswahl=process.argv.length>2?process.argv.slice(2):ids74
const opt=(g,k)=>groups(g).find(o=>o.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const zeichne=s=>rig.probe(renderer,s,{low:true})[0]
let kombis=0,achsen=0,wechsel=0
assert.equal(ids74.length,10)
for(const id of auswahl){
 const grund={id,...config({id})},serie=weaponSpec(schiessstand(id).w)
 const vorne=vorne74[id][5],rohre=Object.keys(lauf74[id]??{})
 assert.equal(vorne.length,2)
 for(const k of vorne)assert(opt(grund,'vorderschaft').includes(k),id)
 for(const k of rohre)assert(opt(grund,'barrel').includes(k),id)
 for(const gehaeuse of opt(grund,'gehaeuse')){
  const b=waehleTeil(grund,'gehaeuse',gehaeuse)
  const laser=opt({id,...b},'laser').includes('combo')?'combo':'none'
  for(const barrel of new Set([...rohre,grund.barrel,...opt(grund,'barrel').slice(0,1)]))for(const vorderschaft of vorne){
   const c={...b,barrel,vorderschaft,laser},p={config:c},mods={[id]:p}
   const name=[id,gehaeuse,barrel,vorderschaft].join('/')
   assert(validConfig(grund,null,c),name)
   assert.deepEqual(decodeProfiles({version:9,mods}),mods)
   const s=schiessstand(id,mods),g=current(s.w)
   assert.equal(g.barrel,barrel,name)
   assert.equal(g.gehaeuse,gehaeuse,name)
   assert.equal(g.vorderschaft,vorderschaft,name)
   const o=benchModel(id,p,false,false,{...g,mag:0,rounds:[]}).children[0]
   const griff=o.getObjectByName('Vorderschaft · '+vorderteile74[vorderschaft][0])
   assert(griff,name)
   const inseln=getrennt(o)
   if(inseln.length!==1)fehler.push([name,'Kontakt',inseln.map(x=>x.name)])
   kombis++
   const a=zeichne(s),teile=[]
   const sammeln=m=>{
    if(!m.visible||m===a.laser)return
    if(m.geometry?.attributes.paint&&!m.material.defines?.INK)teile.push(m)
    for(const q of m.children)sammeln(q)
   }
   sammeln(a.body)
   function treffer(q,xyz,d){
    const start=q.localToWorld(new V(...xyz))
    ray.set(start,q.localToWorld(new V(...xyz).add(new V(...d))).sub(start).normalize())
    achsen++
    return ray.intersectObjects(teile,false)[0]
   }
   const mund=a.points.muzzle
   assert.equal(mund.position.z,-a.front-laufDelta(g)-aufsatzLaenge(g),name)
   if(rohre.includes(barrel)){
    const daten=weaponSpec(s.w),schnell=barrel==='lamelle74'
    assert.equal(daten.ads<serie.ads,schnell,name)
    assert.equal(daten.kick>serie.kick,schnell,name)
    assert(o.getObjectByName(laufText74[barrel][0]),name)
    const spitze=treffer(mund,[0,0,-80],[0,0,1])
    if(!spitze||Math.abs(mund.worldToLocal(spitze.point).z)>3)fehler.push([name,'Mündung'])
   }
   if(laser!=='none')for(const [quelle,d] of [[a.leuchte,21],[a.led,4]]){
    assert(a.laser.visible&&quelle.visible,name)
    const hit=treffer(quelle,[0,0,-d],[0,0,-1])
    if(hit)fehler.push([name,quelle.name,hit.object.parent.name])
   }
   const sichtbar=[0,-20,20].some(z=>[-4,4,-12].some(y=>
    treffer(a.vorn,[-180,y,z],[1,0,0])?.object.parent===a.vorn))
   if(!sichtbar)fehler.push([name,'verdeckt'])
  }
 }
 for(const barrel of rohre){
  const p={config:{...config({id}),barrel}},g=current(schiessstand(id,{[id]:p}).w)
  const f=vorfuehrung(g,p,'install'),start=f.zeige(.01)
  const r=start.w.install
  assert(r,id)
  const zeit=r.start-start.t+.01,bild=u=>zeichne(f.zeige(zeit+u*r.duration))
  const lage=bild(.52).laeufe[barrel].position.clone()
  assert(lage.x<0,id)
  const a=zeichne(f.zeige(f.dauer))
  assert(lage.z+lauf74[id][barrel][1]<-a.front,id+' Ausschwenken')
  assert.equal(a.laeufe[barrel].position.z,-a.front)
  assert(a.laeufe[barrel].visible)
  assert(bild(.52).laeufe[barrel].position.equals(lage))
  const schuss=vorfuehrung(g,p,'shot')
  const t=schuss.ablauf().marken.find(m=>m.art==='shot').zeit
  const position=u=>zeichne(schuss.zeige(u)).laeufe[barrel].getObjectByName('Innenhülse').position.z
  const vorher=position(0),hub=position(t+.025)
  assert(hub>vorher+5,id+' Hub '+vorher+' '+hub)
  assert.equal(position(schuss.dauer),vorher)
  assert.equal(position(t+.025),hub)
  wechsel++
 }
 if(id==='double')for(const vorderschaft of vorne){
  const p={config:{...config({id}),vorderschaft,barrel:'compact61',schaft:'none'}}
  const film=vorfuehrung(current(schiessstand(id,{[id]:p}).w),p,'reload','leer')
  let winkel=0
  for(let i=0;i<16;i++){
   const a=zeichne(film.zeige(film.dauer*i/16))
   assert.equal(a.vorn.parent,a.break)
   winkel=Math.max(winkel,Math.abs(a.break.rotation.x))
   const bild=a.vorn.localToWorld(new V(-vorne74[id][2],0,0))
   assert(bild.distanceTo(a.points.vorderschaft.getWorldPosition(new V()))<.001)
  }
  assert(winkel>.25)
 }
}
console.log({kombis,achsen,wechsel,fehler:fehler.length})
assert.deepEqual(fehler.slice(0,30),[])
