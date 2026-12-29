// Jede angebotene Lauflänge und Mündung mit dem 3D-Anker abgleichen.
// Im Anschlag die echte Kamera gegen das Glas oder das Zoom-Okular prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,validConfig,setConfig,waehleTeil} from '../ausruestung.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {modelle} from '../werkstatt-suche.js'
import {neu136} from '../arsenal136.js'
import {neu138} from '../arsenal138.js'
import {neu142} from '../arsenal142.js'
import {konturen52} from '../werkstatt-52.js'
import {konturen54} from '../werkstatt-54.js'
import {rahmen56} from '../werkstatt-56.js'
import {rahmen61} from '../werkstatt-61.js'
import {paare59,kits59} from '../werkstatt-59.js'
import {rahmen46} from '../werkstatt-46.js'
import {neu128} from '../arsenal128.js'
import {umbau35} from '../werkstatt-formen35.js'
import {makeGun,createWeapons} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms}=await import('../arms.js')
const {formen64}=await import('../arms-rahmen64.js')
const {formen45}=await import('../arms-rahmen45.js')
const rig=createArms({vorladen:false}),okular=rig.scene.getObjectByName('Okular')
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const fehler=[]
let lauf=0,glas=0,zoom=0,licht=0
const auswahl=process.argv.length>2?process.argv.slice(2):modelle
for(const id of auswahl){
 assert(modelle.includes(id),id)
 const w=createWeapons(),g=w.slots[0]=makeGun(id)
 const s={practice:true,t:5,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100},w}
 const optionen=(c,k)=>groups({id,...c}).find(r=>r.key===k)?.options.map(o=>o.value)??[c[k]]
 const wahl=(c,k,v)=>waehleTeil({id,...c},k,v)
 function zeichne(c,aim){
  assert(validConfig({id},null,c),id+JSON.stringify(c))
  setConfig(g,c)
  w.aim=aim
  const [a]=rig.probe(renderer,s,{})
  rig.camera.updateMatrixWorld()
  return a
 }
 const neu=neu128.includes(id)||neu136.includes(id)||neu138.includes(id)||neu142.includes(id)||konturen52.includes(id)
 const schalen64=Object.keys(formen64).filter(key=>formen64[key][id])
 const schalen45=Object.keys(formen45).filter(key=>formen45[key][id])
 const rahmen=neu?optionen(config({id}),'gehaeuse'):['none','kittaktik',umbau35[id],...schalen45,...Object.keys(rahmen46[id]??{})].filter(Boolean)
 if(konturen54.includes(id)&&!rahmen.includes('kitmodern'))rahmen.push('kitmodern')
 if(rahmen56[id]&&!rahmen.includes(rahmen56[id][0]))rahmen.push(rahmen56[id][0])
 const neu59=paare59.filter(([waffe])=>waffe===id).map(([, ,form])=>form)
 if(kits59.includes(id))neu59.push('kitmodern','kittaktik')
 if(rahmen61[id])neu59.push(rahmen61[id][0])
 for(const form of [...neu59,...schalen64])if(!rahmen.includes(form))rahmen.push(form)
 for(const gehaeuse of rahmen){
  const alleStuetzen=neu||schalen64.includes(gehaeuse)||neu59.includes(gehaeuse)||gehaeuse===rahmen56[id]?.[0]||schalen45.includes(gehaeuse)||!!rahmen46[id]?.[gehaeuse]
  const grund=wahl(config({id}),'gehaeuse',gehaeuse)
  for(const barrel of optionen(grund,'barrel')){
   const b=wahl(grund,'barrel',barrel)
   for(const muzzle of optionen(b,'muzzle')){
    const c=wahl(b,'muzzle',muzzle)
    if(!validConfig(g,null,c)||c.muzzle!==muzzle)continue
    const a=zeichne(c,0),z=-a.front-laufDelta(g)-aufsatzLaenge(g)
    if(Math.abs(a.points.muzzle.position.z-z)>.001||Math.abs(a.flash.position.z+4-z)>.001)
     fehler.push([id,gehaeuse,barrel,muzzle,z,a.points.muzzle.position.z,a.flash.position.z])
    lauf++
    if(!alleStuetzen&&(barrel!==grund.barrel||muzzle!==grund.muzzle))continue
    // Ab der jeweiligen Austrittsfläche darf der Strahl weder den
    // Vordergriff noch den Laufmantel oder den Mündungsaufsatz treffen.
    for(const support of alleStuetzen?optionen(c,'support'):[grund.support]){
     const art=optionen(c,'laser')
     const laser=['combo','light','on'].find(k=>art.includes(k))
     if(!laser||id==='shield')continue
     const zubehoer={...c,support,laser}
     if(!validConfig(g,null,zubehoer))continue
     const hand=zeichne(zubehoer,0),modul=new Set(),teile=[]
     hand.laser.traverse(m=>modul.add(m))
     hand.body.traverseVisible(m=>{
      if(m.geometry?.attributes.paint&&!modul.has(m)&&!m.material.defines?.INK)teile.push(m)
     })
     for(const [quelle,d] of [[hand.leuchte,21],[hand.led,4]]){
      if(!quelle.visible)continue
      const start=quelle.localToWorld(new THREE.Vector3(0,0,-d))
      const achse=quelle.localToWorld(new THREE.Vector3(0,0,-d-5)).sub(start).normalize()
      const hit=new THREE.Raycaster(start,achse).intersectObjects(teile,false)[0]
      if(hit)fehler.push([id,gehaeuse,barrel,muzzle,support,quelle.name,hit.object.parent.name])
      licht++
     }
    }
   }
  }
  for(const optic of optionen(grund,'optic')){
   const c=wahl(grund,'optic',optic)
   if(!validConfig(g,null,c))continue
   const a=zeichne(c,1)
   if(['scope','prism','thermal','variable','side'].includes(optic)&&!c.zoom){
    if(!okular.visible||okular.material.uniforms.blend.value<.99)fehler.push([id,gehaeuse,optic,'Okular'])
    zoom++
   }else if(!okular.visible){
    const teile=[],linsen=[]
    a.body.traverseVisible(m=>{
     if(m.name==='Visierglas')linsen.push(m)
     if(m.isMesh&&m.geometry.attributes.paint&&!m.material.defines?.INK)teile.push(m)
    })
    if(!linsen.length)continue
    const strahl=new THREE.Raycaster()
    strahl.setFromCamera({x:0,y:0},rig.camera)
    const hit=strahl.intersectObjects([...linsen,...teile],false)[0]?.object
    if(!linsen.includes(hit))fehler.push([id,gehaeuse,optic,'Sicht',hit?.parent.name])
    glas++
   }
  }
 }
}
console.log({modelle:auswahl.length,lauf,glas,zoom,licht,fehler:fehler.length})
if(auswahl===modelle){
 assert(licht>4500)
 assert(lauf>=4000&&glas>900&&zoom>400)
}
for(const gruppe of new Set(fehler.map(r=>[r[0],r[1],...r.slice(-3)].join(' / '))))console.error(gruppe)
assert.deepEqual(fehler.slice(0,20),[])
