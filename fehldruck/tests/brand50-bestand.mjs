// Der Pfad zeigt auf fehldruck im Vergleichsstand vor 5.0.
// Die alten Speicherstände werden direkt vom damaligen Spiel erzeugt.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {restore} from '../save.js'
import {fly as neu} from '../combat.js'
if(!process.argv[2]){
 console.log('Optionaler Altvergleich mit node tests/brand50-bestand.mjs PFAD_ZUM_ALTEN_FEHLDRUCK')
 process.exit(0)
}
const root=pathToFileURL(resolve(process.argv[2])+'/')
const lade=name=>import(new URL(name+'.js',root))
const {newGame}=await lade('mission'),{shot,fly}=await lade('combat')
const {GUNS,MODULE}=await lade('weapons'),{eyes}=await lade('space'),{restore:alt}=await lade('save')
assert.equal(GUNS.flamer.damage,10,'Ein Vergleichsstand vor 5.0 wird benötigt')
const dt=1/120,nop=()=>{}
let n=0
for(const [id,altmodus] of [['flamer',false],['flamer',true],['flamme',false]]){
 const s=newGame(false,'tower'),e=s.enemies[0]
 s.t=s.uiTime=10
 Object.assign(s.p,{x:16,z:26,yaw:0,pitch:-.08})
 Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI})
 const u=id==='flamme',spec=u?MODULE.flamme:GUNS.flamer
 shot(s,{type:'shot',owner:'player',serial:3,origin:eyes(s.p),yaw:0,pitch:s.p.pitch,id,
  carrier:u?'carbine':undefined,load:'normal',alt:altmodus,range:altmodus?5.9:spec.range,damage:spec.damage,
  hand:'R',pellets:1,seed:1},nop)
 for(let j=0;j<=150;j++){
  if(j%3===0){
   const raw=JSON.stringify(s)
   const q=restore(raw,s.op)
   assert(alt(raw,s.op))
   assert(q)
   assert.deepEqual(q.fireWaves,s.fireWaves)
   assert.deepEqual(q.enemies[0].burn,e.burn)
   for(let i=j;i<175;i++){q.uiTime=q.t+=dt;neu(q,dt,nop)}
   assert.equal(q.enemies[0].hp,85-spec.damage-12)
   n++
  }
  s.uiTime=s.t+=dt;fly(s,dt,nop)
 }
}
console.log(n,'echte Spielstände vor 5.0 mit alten Flammenfronten und Nachbrand geladen.')
