// Reaktionen, die sich erst an der zweiten Wunde oder bei einem zweiten
// Gegner zeigen, mit echtem Treffer- und Speicherpfad prüfen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {active,injure} from '../combat.js'
import {advanceEffects,igniteTarget} from '../wirkung.js'
import {koerper} from '../impact-pose.js'
import {ausgleich53} from '../reaktion53.js'
import {stand53} from '../spritzer-bestand53.js'
import {restore} from '../save.js'
import {spurTakt,gueltigeSpuren} from '../faehrte51.js'
import {quelle54} from '../wundort54.js'
import {abstimmung54} from '../anschlag54.js'
import {modelle} from '../werkstatt-suche.js'
import {MODULE} from '../weapons.js'
import {bank54,farben54} from '../audio/reaktion54.js'
const stumm=()=>{},dt=1/120
function szene(){
 const s=newGame(false,'tower')
 s.t=s.uiTime=10
 Object.assign(s.p,{x:16,y:0,z:26,yaw:0})
 s.enemies.slice(0,3).forEach((e,i)=>Object.assign(e,{x:16+i*.68,y:0,z:21,yaw:Math.PI,vest:0}))
 return [s,...s.enemies]
}
function treffen(s,e,zone,wert,serial){
 injure(s,e,wert,koerper(e,s.t)[zone],'pistol',stumm,{direct:true,owner:'player',serial,contact:{zone,grade:1}})
}
{
 assert.equal(modelle.length,142)
 assert.deepEqual(Object.keys(abstimmung54).sort(),[...modelle,...Object.keys(MODULE)].sort())
 const bank=new Map()
 bank54({createBuffer:(c,n,hz)=>{
  assert(c===1&&hz===32000)
  const x=new Float32Array(n)
  return {getChannelData:()=>x}
 }},bank)
 assert.equal(bank.size,30)
 for(const art of farben54){
  const varianten=[0,1,2].map(i=>bank.get('r54'+art+i).getChannelData(0))
  for(const x of varianten){
   const spitze=x.reduce((m,k)=>Math.max(m,Math.abs(k)),0)
   assert(spitze>.6&&spitze<.64,art)
  }
  assert.notDeepEqual(varianten[0],varianten[1])
  assert.notDeepEqual(varianten[1],varianten[2])
 }
}
{
 const [s,e]=szene()
 treffen(s,e,'chest',19,1)
 assert(ausgleich53(e,s.t+1.2).luft>0)
 assert(!ausgleich53(e,s.t+2.7))
}
for(const an of [false,true]){
 const [s,e]=szene()
 s.blutverlust51=an
 treffen(s,e,'armL',24,1)
 s.t=s.uiTime=10.1
 treffen(s,e,'armR',24,2)
 s.t=s.uiTime=10.2
 treffen(s,e,'chest',19,3)
 const b=e.blut51
 assert.deepEqual(b.stellen54.map(q=>q.ort),['armL','armR','chest'])
 assert(b.stark&&e.hp>1)
 const hp=e.hp
 s.t=s.uiTime=11.04;spurTakt(s)
 assert.equal(e.hp,hp-Number(an))
 const p=koerper(e,s.t)
 for(const q of b.stellen54)assert(Math.abs(quelle54(p,e,q).y-p[q.ort].y)<.01)
 const kopie=restore(stand53(s),s.op)
 assert.deepEqual(kopie?.enemies[0].blut51,b)
 assert(gueltigeSpuren(s))
 b.stellen54[0].ort='fremd'
 assert(!gueltigeSpuren(s))
 assert.equal(restore(stand53(s),s.op),null)
}
for(const art of ['kontakt','helfer','abstand','etage']){
 const [s,e,q,d]=szene()
 if(art==='helfer')q.hilftBrand=e.id
 if(art==='abstand')q.x+=.55
 if(art==='etage')q.y=3
 igniteTarget(s,e,{id:'flamer',load:'normal',serial:4,hand:'R'},s.p,stumm,koerper(e,s.t).chest,'chest')
 assert(e.burn?.stark)
 for(let n=0;n<137;n++){
  s.t=s.uiTime=s.t+dt
  advanceEffects(s,dt,stumm,active,injure,stumm)
  if(n<48)assert(!q.burn)
 }
 assert(!d.burn,'keine Brandkette')
 if(art==='kontakt'){
  assert(e.burn?.kontakt54&&q.burn?.kontakt54&&!q.burn.direkt)
  const alt=restore(stand53(s),s.op)
  assert(alt?.enemies[1].burn.kontakt54)
  q.burn.kontakt54=2
  assert.equal(restore(stand53(s),s.op),null)
 }else assert(!q.burn,art)
}
console.log('Modellabdeckung, 30 Klänge, Gelenkanker, Blutverlust, Ausklang, Brandkontakt und Spielstände geprüft.')
