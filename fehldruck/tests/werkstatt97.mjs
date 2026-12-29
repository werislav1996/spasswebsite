// Geometrie im Bewegungsablauf statt nur an den Endanschlägen. Jedes
// Modell bekommt einen spielbaren Aufbau aus dem regulären Katalog.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {rahmen96} from '../werkstatt-96.js'
import {magazine90} from '../werkstatt-90.js'
import {formen94} from '../werkstatt-94.js'
import {config,groups,validConfig,waehleTeil,klappbar} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {vorfuehrung,wechselwahl} from '../werkstatt-probe.js'
import {laufspitze} from '../muendungsbild.js'
import {getrennt,teilboxen} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),gl={domElement:{width:390,height:844},compile(){}}
const hand=['L','R'].map(k=>rig.scene.getObjectByName('Hand-'+k))
const proto=THREE.Object3D.prototype,original=proto.updateMatrixWorld
const v=new THREE.Vector3(),ray=new THREE.Raycaster(),fehler=new Set()
const ids=process.argv.length>2?process.argv.slice(2):modelle
let zaehler=0,bilder=0,achsen=0,staende=0,stand92=0,aktuell=0,uebergaben=0
const arten={}
// Beim Halten muss wenigstens ein Griffpunkt in Handballenreichweite
// eines sichtbaren Modellteils bleiben. Die Stützhand darf sich zum
// Nachladen, Inspizieren und Umklappen vom Vorderschaft lösen.
const messpunkte=hand.map(h=>[h,...['Daumenkuppe','Abzugsfinger','Kleiner Finger'].map(n=>h.getObjectByName(n))])
const inv=new THREE.Matrix4(),lokal=new THREE.Vector3(),rand=new THREE.Vector3()
let griffe=0
function griffkontakt(a,name,art){
 if(!['shot','aim','inspect','leer','schaft'].includes(art))return
 for(const [seite,h] of messpunkte.entries()){
  if(!seite&&art!=='shot'&&art!=='aim'||!h[0].visible)continue
  const punkte=h.map(t=>t.getWorldPosition(new THREE.Vector3()))
  let d=Infinity
  a.body.traverseVisible(m=>{
   if(d<=18||!m.geometry?.attributes.paint||m.material.defines?.INK)return
   inv.copy(m.matrixWorld).invert()
   const boxen=teilboxen(m)
   for(const p of punkte){
    lokal.copy(p).applyMatrix4(inv)
    for(const b of boxen){
     b.clampPoint(lokal,rand).applyMatrix4(m.matrixWorld)
     d=Math.min(d,rand.distanceTo(p))
     if(d<=18)return
    }
   }
  })
  if(!(d<=18))fehler.add(name+' '+h[0].name+' Abstand '+d.toFixed(1))
  griffe++
 }
}
function messen(a,name){
 const o=a.spare,fn=o?.updateMatrixWorld
 // Die vollständige Berechnung desselben Bildes darf weder ein
 // sichtbares Teil noch den Handanker im verdeckten Zustand verschieben.
 zaehler=0
 a.body.updateMatrixWorld(true)
 aktuell+=zaehler
 const lage=[]
 a.body.traverseVisible(t=>lage.push([t,t.matrixWorld.clone()]))
 if(o)lage.push([o,o.matrixWorld.clone()])
 try{
  if(o)delete o.updateMatrixWorld
  zaehler=0
  a.body.updateMatrixWorld(true)
  stand92+=zaehler
  for(const [obj,m] of lage)assert(obj.matrixWorld.equals(m),name+' '+obj.name)
 }finally{if(o)o.updateMatrixWorld=fn}
}
function kontakte(a,name){
 const inseln=getrennt(a.body)
 // Ladehülsen, abgeworfene Kästen und freie Wechselläufe verlassen beim
 // Laden die Waffe. Nur abgetrennte feste Teile als Fehler zählen.
 if(inseln.length>1)for(const q of inseln){
  if(/^(Schaft · |Gehäuse · |Laser$|Lichtmodul$|Taschenlampe$|Laserdiode$|Vorderschaft · )/.test(q.name)&&
    q.box.getSize(v).length()<a.front*.72)fehler.add(name+' Kontakt '+q.name)
 }
 staende++
}
function bild(a,name){
 const punkt=a.body.localToWorld(laufspitze(a,0))
 assert(punkt.toArray().every(Number.isFinite),name+' Mündung')
 for(const h of hand){
  h.updateWorldMatrix(true,false)
  assert(h.matrixWorld.elements.every(Number.isFinite),name+' '+h.name)
 }
 if(!a.laser?.visible)return
 const meshes=[]
 function sammeln(o){
  if(!o.visible||o===a.laser)return
  if(o.geometry?.attributes.paint&&!o.material.defines?.INK)meshes.push(o)
  for(const kind of o.children)sammeln(kind)
 }
 sammeln(a.body)
 for(const [q,d] of [[a.leuchte,21],[a.led,4]]){
  if(!q.visible)continue
  const start=q.localToWorld(new THREE.Vector3(0,0,-d))
  ray.set(start,q.localToWorld(v.set(0,0,-d-1)).sub(start).normalize())
  const hit=ray.intersectObjects(meshes,false)[0]
  if(hit)fehler.add([name,q.name,hit.object.parent.name].join('/'))
  achsen++
 }
}
function aufbau(id){
 let c=config({id})
 function teil(k,...wer){
  const b={id,...c}
  const werte=groups(b).find(o=>o.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
  for(const value of wer){
   if(!werte.includes(value))continue
   const neu=waehleTeil(b,k,value)
   if(neu[k]!==value||!validConfig({id},null,neu))continue
   c=neu
   break
  }
 }
 teil('gehaeuse',rahmen96[id]?.[0],id==='mp9'?'langrahmen':'kitmodern','kittaktik')
 teil('barrel','long','sdLong','short')
 teil('magazine',magazine90[id]?.[0],...Object.keys(formen94[id]??{}),'twin','drum','clear','long')
 teil('laser','combo','on','light')
 const klapp=groups({id,...c}).find(o=>o.key==='schaft')?.options.find(q=>!q.disabled&&klappbar(q.value))
 if(klapp)teil('schaft',klapp.value)
 return c
}
try{
 proto.updateMatrixWorld=function(force){zaehler++;original.call(this,force)}
 for(const id of ids){
  const c=aufbau(id),p={config:c},g=current(schiessstand(id,{[id]:p}).w)
  assert.deepEqual(config(g),c,id)
  const liste=[['shot'],['inspect'],['aim'],['install']]
  if(id!=='bar')liste.push(['reload','leer'])
  if(wechselwahl(g))liste.push(['reload','taktisch'],['reload','schnell'])
  if(klappbar(c.schaft))liste.push(['schaft'])
  for(const [art,wechsel] of liste){
   const film=vorfuehrung(g,p,art,wechsel),key=wechsel||art
   arten[key]=(arten[key]??0)+1
   const zeiten=new Set([.17,.44,.66,.92].map(u=>u*film.dauer))
   if(art==='shot')for(const m of film.ablauf().marken){
    if(m.art==='shot')for(const dt of [.0084,.04,.099])zeiten.add(Math.min(film.dauer,m.zeit+dt))
   }
   let vorher=false
   for(const zeit of [...zeiten].sort((a,b)=>a-b).concat(.44*film.dauer)){
    const s=film.zeige(zeit),[a]=rig.probe(gl,s,{low:true,mobile:true})
    const name=[id,c.gehaeuse,c.magazine,key].join('/')
    bilder++
    if(!a.body.visible)continue
    bild(a,name)
    griffkontakt(a,name,key)
    if(!vorher&&a.spare?.visible)uebergaben++
    vorher=!!a.spare?.visible
    if(zeit===.66*film.dauer||art==='reload'&&zeit===.44*film.dauer)messen(a,name)
    if(zeit===.66*film.dauer&&['shot','inspect','leer','schaft'].includes(key))kontakte(a,name)
   }
  }
 }
}finally{proto.updateMatrixWorld=original}
console.log({modelle:ids.length,arten,bilder,achsen,griffe,staende,stand92,aktuell,uebergaben,fehler:fehler.size})
assert.deepEqual([...fehler].slice(0,30),[])
if(process.argv.length===2)assert(ids.length===142&&aktuell<stand92&&bilder>3500&&griffe>3500&&uebergaben>100)
