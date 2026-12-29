import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {zustand} from '../impact.js'
import {koerper,entlasten52} from '../impact-pose.js'
import './anwesenheit.mjs'

const {cast}=await import('../actors.js')
const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const s=newGame(),e=s.enemies[0],szene=new THREE.Scene(),crew=cast(szene,bilder,s)
s.t=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=1
Object.assign(s.p,{x:17,z:63,yaw:0})
Object.assign(e,{x:17,z:55,yaw:Math.PI,state:'combat',visible:false})
const w=zustand(s,e),punkt=g=>g.getWorldPosition(new THREE.Vector3())
function bild(gore='extreme',motion=false){
 crew.update(s,1/120,{gore,motion,blutmenge:1})
 const r=crew.rigs[e.id]
 r.root.updateMatrixWorld(true)
 r.root.traverseVisible(g=>assert(g.matrixWorld.elements.every(Number.isFinite),g.name))
 return r
}

e.hit=e.wundSeit52=s.t-.77;e.haltenBis52=s.t+.85
for(const zone of ['armL','armR','legL','legR','abdomen','chest']){
 e.haltenZone52=zone
 assert.equal(entlasten52(e,s.t),1)
 const r=bild(),p=koerper(e,s.t)
 for(const [j,k] of [[0,'R'],[1,'L']]){
  assert(punkt(r.limbs[j].wrist).distanceTo(p['hand'+k])<.001,zone)
 }
 e.reload=s.t+.5
 assert.equal(entlasten52(e,s.t),0)
 e.reload=0
}
delete e.haltenZone52;delete e.haltenBis52
w.damage.legR=114;w.posture='crawl';w.crawlUntil=s.t+1.7;w.crawlYaw=-.57
const hand=punkt(bild().limbs[1].wrist)
s.t+=.21
assert(hand.distanceTo(punkt(bild('reduced',true).limbs[1].wrist))>.01)
delete w.crawlUntil;delete w.crawlYaw
w.damage.legR=0;w.posture='stand'
e.verbandAt=s.t-.85
for(const [z,teil,stamm,modell] of [
 ['armR','hand','bend','elbow'],['armL','forearm','base','arm'],
 ['legL','shin','base','leg'],['legR','foot','bend','knee']
]){
 w.damage[z]=128;w.missing[z]=true;w.schnitt52={[z]:teil}
 w.posture=z.startsWith('leg')?'ground':'stand'
 e.verbandZone=z;e.verbandTeil=teil
 const index=z.endsWith('R')?0:1
 for(const modus of ['extreme','off','reduced','full']){
  const r=bild(modus),b=r.extras.get('Druckverband')
  const ziel=modus==='full'||modus==='extreme'?r.extras.get('Rest · '+z)[stamm]:r.limbs[index][modell]
  assert(b.visible&&b.parent===ziel&&ziel.visible,modus+' '+teil)
  assert(punkt(b).distanceTo(punkt(ziel))<.45)
 }
 w.damage[z]=0;delete w.missing[z];delete w.schnitt52
}
console.log('5.2 · Wundhaltung, Kriechbewegung und Bindenposition an vier Schnittarten in allen Darstellungsstufen geprüft.')
