// Die offene Sichtlinie muss mit dem realen Kameraversatz von Kimme und
// Korn frei bleiben, auch wenn der Teller unter der Visierung mitdreht.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,waehleTeil,capacity,validConfig} from '../ausruestung.js'
import {setRounds} from '../munition.js'
import {current,zielSchritt} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{},compile(){}},ray=new THREE.Raycaster()
const wahl=(g,key)=>groups(g).find(q=>q.key===key)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const faelle={bren:['beschlag','punkt'],dp27:['magazine','long'],lewis:['magazine','drum'],gm94:['detail','plus'],saw:['beschlag','bremse']}
let aufbauten=0,bilder=0,staende=0
const fehler=new Set()
for(const id of Object.keys(faelle)){
 const [key,wert]=faelle[id],basis={id,...config({id})}
 for(const h of wahl(basis,'gehaeuse')){
  const rahmen={id,...waehleTeil(basis,'gehaeuse',h)}
  if(!wahl(rahmen,key).includes(wert))continue
  const teile={id,...waehleTeil(rahmen,key,wert)}
  for(const optic of ['iron','dot','reflex','holo','panorama']){
   if(optic!=='iron'&&!wahl(teile,'optic').includes(optic))continue
   const c=optic==='iron'&&id==='saw'?config(teile):waehleTeil(teile,'optic',optic)
   const name=[id,h,optic].join('/')
   assert(c[key]===wert&&c.optic===optic&&c.gehaeuse===h&&validConfig(basis,null,c),name)
   const profil={config:c},s=schiessstand(id,{[id]:profil}),g=current(s.w)
   assert.deepEqual(config(g),c)
   s.t=5
   zielSchritt(s,{aim:true},1)
   assert.equal(s.w.aim,1)
   const inseln=getrennt(benchModel(id,profil,false,false,g))
   if(inseln.length!==1)fehler.add(name+' Kontakt '+inseln.map(q=>q.name))
   aufbauten++
   function pruefen(width,height){
    Object.assign(renderer.domElement,{width,height})
    const [a]=rig.probe(renderer,s,{low:width<1000,mobile:width<500})
    const teile=[],glas=[]
    a.body.traverseVisible(o=>{
     if(o.name==='Visierglas')glas.push(o)
     if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
    })
    rig.camera.updateMatrixWorld()
    ray.setFromCamera({x:0,y:0},rig.camera)
    const hit=ray.intersectObjects(teile,false)[0]
    if(hit)fehler.add(name+' Sicht '+hit.object.parent.name)
    if(glas.length&&!ray.intersectObjects(glas,false).length)fehler.add(name+' Glas')
    bilder++
   }
   pruefen(1920,1080)
   pruefen(390,844)
   if(key==='magazine')for(let i=0;i<=capacity(g);i++){
    setRounds(g,Array(i).fill(g.selected))
    pruefen(854,480)
    staende++
   }
  }
 }
}
console.log({aufbauten,bilder,staende,fehler:[...fehler].slice(0,12)})
assert(aufbauten>=90&&staende>=4300)
assert.deepEqual([...fehler],[])
