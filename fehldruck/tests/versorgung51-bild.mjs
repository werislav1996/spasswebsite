import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {zustand} from '../impact.js'
import {koerper} from '../impact-pose.js'
import './anwesenheit.mjs'

const {cast}=await import('../actors.js')
const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const s=newGame(),[a,,b]=s.enemies,szene=new THREE.Scene(),crew=cast(szene,bilder,s)
s.t=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=1
Object.assign(s.p,{x:17,z:63,yaw:0})
for(const e of [a,b])Object.assign(e,{x:e===b?17:17.63,z:55,yaw:-Math.PI/2,state:'combat',visible:false})
const w=zustand(s,b),punkt=g=>g.getWorldPosition(new THREE.Vector3())
function bild(e,gore='off',motion=false){
 crew.update(s,1/120,{gore,motion})
 const r=crew.rigs[e.id]
 r.root.updateMatrixWorld(true)
 r.root.traverseVisible(g=>assert(g.matrixWorld.elements.every(Number.isFinite),g.name))
 return r
}
b.verbandAt=7.5
for(const [zone,teil,gelenk,index] of [
 ['armL','forearm','elbow',1],['armR','hand','elbow',0],
 ['legL','knee','leg',1],['legR','shin','knee',0],
 ['armR','shoulder','arm',0],['chest','vest','body'],['head','face','head']
]){
 b.verbandZone=zone;b.verbandTeil=teil
 const r=bild(b),g=r.extras.get('Druckverband')
 assert(g?.visible)
 assert.equal(g.parent,index==null?r[gelenk]:r.limbs[index][gelenk])
}
delete b.verbandAt
assert(!bild(b).extras.get('Druckverband').visible)
w.last={zone:'armL',detail:'forearm',at:7.25}
for(const zustand of ['schreckBis','versorgungSeit','hilftBrand']){
 b[zustand]=zustand==='hilftBrand'?a.id:zustand==='schreckBis'?s.t+.48:s.t-.24
 const r=bild(b),p=koerper(b,s.t)
 assert(!r.weapon.visible)
 assert(punkt(r.limbs[0].wrist).distanceTo(p.handR)<.001)
 assert(punkt(r.limbs[1].wrist).distanceTo(p.handL)<.001)
 const hand=punkt(r.limbs[0].wrist)
 s.t+=.09
 if(zustand!=='schreckBis')assert(hand.distanceTo(punkt(bild(b,'full',true).limbs[0].wrist))>.005)
 delete b[zustand]
}
a.assisting=b.id;b.rescuedBy=a.id;a.behandlung=s.t
const r=bild(a),hand=punkt(r.limbs[1].wrist)
assert(!r.weapon.visible)
s.t+=.15
assert(hand.distanceTo(punkt(bild(a).limbs[1].wrist))>.005)
w.posture='ground';w.damage.legR=100;w.missing.legR=true
b.verbandAt=s.t;b.verbandZone='legR';b.verbandTeil='shin'
const patient=bild(b,'full')
assert(!patient.limbs[0].leg.visible)
assert(patient.extras.get('Druckverband').parent===patient.body)
assert(!patient.weapon.visible)
console.log('5.1 · Positionswechsel der Binde, Wickelbewegung, Handkontakte und reduzierte Darstellung im echten Wachenmodell geprüft.')
// Bei einer Bergung aus der Bauchlage reichen beide Hände bis an den
// Beckengurt des Patienten. Der Helfer blickt in dessen Liegerichtung.
delete a.behandlung;delete b.verbandAt
delete w.missing.legR
a.bodengriff=1;a.yaw=b.yaw=Math.PI
Object.assign(a,{x:b.x,z:b.z-.62})
b.wasDragged=s.t
const helfer=bild(a,'full'),koerperB=koerper(b,s.t)
for(const j of helfer.limbs){
 const k=j.side>0?'R':'L'
 const griff=punkt(j.wrist),gurt=koerperB['thigh'+k]
 const abstand=griff.distanceTo(gurt)
 assert(abstand<.24,'Handabstand am Beckengurt '+abstand)
}
