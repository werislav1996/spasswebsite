import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {current,makeGun,pickup} from '../weapons.js'
import {lesen} from '../swiss-lauf.js'
import {restore} from '../save.js'
import {radAktionen,objektAktion} from '../aktionen.js'
import {neuAntreten} from '../training.js'
import {uebung} from '../trageplan.js'
import {ablageBild142,aufnehmen142} from '../ablage142.js'
import {mitfuehren} from '../impact-gelenke.js'
import {config,setConfig} from '../ausruestung.js'

const dt=1/120,still=()=>{},feuer={fire:true,pressed:true}
function taste(s,i={},n=1){
 for(let j=0;j<n;j++)step(s,i,dt,still)
}
function start(op){
 const s=newGame(false,op)
 s.t=s.uiTime=0;s.difficulty='normal'
 return s
}
function laden(s){
 const text=JSON.stringify(s)
 return s.sw?lesen(text):restore(text,s.op)
}
for(let j=1;j<=13;j++){
 const s=start('swiss'+String(j).padStart(2,'0')),g=current(s.w)
 const a=radAktionen(s).find(a=>a.key==='ablegen')
 taste(s,{ablegen:true})
 const kopie=laden(s)
 assert(kopie,s.op+' nach Ablegen')
 if(j===1||j===3){
  // Start in Zürich ohne Ausrüstung bzw. im fahrenden Wagen.
  assert(!a||a.locked);assert(!kopie.abgelegt142)
  continue
 }
 assert(a&&!a.locked)
 assert(!s.w.slots[1]&&s.w.slot===2)
 assert.equal(s.abgelegt142[0].gun,g)
 assert.deepEqual(kopie.abgelegt142[0].gun,g)
 const q=focus(kopie)
 assert.equal(q.key,'ablage142');assert.equal(objektAktion(kopie,q).key,'use')
 // Noch vor der ersten Feindsalve. Adlerauge verweigert Kontrollpunkte während des gegnerischen Angriffs.
 taste(kopie,{},63);taste(kopie,{use:true})
 assert(!kopie.abgelegt142)
 assert.deepEqual(current(kopie.w),g);assert(laden(kopie))
}
{
 // Ein echtes Exemplar mit Aufsätzen und angebrochenem Magazin.
 const s=start('tower'),g=current(s.w)
 setConfig(g,{...config(g),optic:'dot',muzzle:'suppressor'})
 g.mag=13
 assert(laden(s))
 taste(s,{ablegen:true});taste(s,{},74)
 const q=s.abgelegt142[0]
 assert(laden(s));assert.equal(q.gun.mag,13)
 const clone=()=>structuredClone(s)
 let k=clone();k.abgelegt142.push(structuredClone(q));assert(!laden(k))
 k=clone();k.abgelegt142[0].platz=0;assert(!laden(k))
 k=clone();k.abgelegt142[0].x=-1000;assert(!laden(k))
 k=clone();k.abgelegt142[0].gun.mag=888;assert(!laden(k))
 k=clone();delete k.abgelegt142;assert(!laden(k))
 const z=q.z
 mitfuehren(s,'z',.5,()=>true);assert.equal(q.z,z+.5)
 mitfuehren(s,'z',-.5,()=>true)
 let marker=0
 ablageBild142(s,{put:()=>marker++});assert.equal(marker,1)
 taste(s,{use:true})
 assert.equal(current(s.w),g)
 assert.equal(g.optic,'dot');assert.equal(g.muzzle,'suppressor')
 assert.equal(g.mag,13);assert(laden(s))
 taste(s,{},75);taste(s,{ablegen:true});taste(s,{},70);taste(s,{ablegen:true})
 assert.equal(s.abgelegt142.length,2);assert.equal(s.w.slot,0)
 taste(s,{},78);taste(s,{ablegen:true})
 assert.equal(s.abgelegt142.length,2);assert(laden(s))
}
{
 const s=start('tower'),g=current(s.w)
 g.mag=8
 taste(s,{ablegen:true});taste(s,{},75)
 // Bei gleichem Modell trotzdem die ganze Waffe statt nur Patronen
 // zurücknehmen. Der andere Abzug bleibt am Boden.
 const anderes=makeGun(g.id)
 assert(!pickup(s.w,anderes,s.t,1))
 taste(s,{},75)
 aufnehmen142(s,0,still)
 assert.equal(current(s.w),g);assert.equal(g.mag,8)
 assert.equal(s.abgelegt142[0].gun,anderes)
}
{
 const s=newGame(true),slot=uebung.indexOf('murmeltier')
 taste(s,{slot});taste(s,{},95);taste(s,feuer);taste(s,{},35);taste(s,feuer)
 const neustart=neuAntreten(newGame('combat'),s)
 // Neustart und Rückruf müssen dieselbe gemeinsame Bordmunition behalten.
 assert.equal(current(neustart.w).geraet142.munition,79)
 assert(!neustart.boden138&&current(neustart.w).funk142==null)
 taste(s,{reload:true});taste(s,{},173)
 const g=current(s.w)
 assert.equal(g.geraet142.munition,79)
 taste(s,{ablegen:true});taste(s,{},80)
 assert.equal(s.abgelegt142[0].gun,g)
 const w=neuAntreten(newGame(true),s).w
 assert.deepEqual(w.rack.murmeltier.geraet142,g.geraet142)
 taste(s,{slot});taste(s,{},80)
 assert.equal(current(s.w),g);assert(!s.abgelegt142)
 taste(s,feuer);assert.equal(s.boden138.vorrat,79)
}
{
 globalThis.window=globalThis
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},fillText(){}})})}
 await import('../../assets/cast/three.min.js')
 const {cast}=await import('../actors.js')
 const s=start('tower'),g=current(s.w),scene=new THREE.Scene()
 const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
 const truppe=cast(scene,bilder,s)
 taste(s,{ablegen:true});truppe.update(s,dt)
 const gun=scene.getObjectByName('Ablage · '+g.id)
 assert(gun.visible&&gun.getObjectByName('Exemplar · '+g.id))
 gun.updateWorldMatrix(true,true)
 assert(Math.abs(new THREE.Box3().setFromObject(gun).min.y-.006)<1e-5)
 taste(s,{},70);taste(s,{use:true});truppe.update(s,dt)
 assert(!gun.visible)
}
console.log('Ablage · 13 Swiss-Starts, F, Rad, Save-Bilanz, Einzelstück, gleiches Modell, 3D und Trainingslager geprüft.')
