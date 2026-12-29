// Schüsse vom Abzug über die Flugbahn bis zum gespeicherten Einschlag.
import assert from 'node:assert/strict'
import {kennung,folge} from '../swiss-reihenfolge.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {newGame} from '../mission.js'
import {shot,fly} from '../combat.js'
import {makeGun,current,applyDefault,updateWeapons} from '../weapons.js'
import {fitsSlot,config} from '../ausruestung.js'
import {validProjectiles,bolzenTempo} from '../flugbahn.js'
import {loadTypes} from '../munition.js'
import {restore} from '../save.js'
import {pruefeWaffe,pruefeMontage} from '../waffen-bestand.js'
import {neu128} from '../arsenal128.js'
import {stand} from '../space.js'
function spiel(id){
 const s=newGame(false,'tower'),w=s.w
 s.t=s.uiTime=5
 s.startSide=fitsSlot(id,0)?id:'pistol'
 s.startGuns=[s.startSide===id?'mp':id,'pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 w.slot=s.startSide===id?0:1
 const g=current(w),alle=[],emit=a=>alle.push(a)
 function tick(i={},n=1){
  for(let j=0;j<n;j++){
   s.t+=1/120;s.uiTime=s.t
   updateWeapons(s,j?{fire:i.fire,aim:i.aim}:i,1/120,e=>e.type==='shot'?shot(s,e,emit):emit(e))
   fly(s,1/120,emit)
  }
 }
 function pruefen(){
  const art=id+' '+g.selected+' '+s.t+' '+w.reload?.at
  assert(pruefeWaffe(g,s,w.slot),'Waffe '+art)
  assert(pruefeMontage(s),'Montage '+art)
  assert(validProjectiles(s),'Flug '+art)
  const kopie=restore(JSON.stringify(s),s.op)
  assert(kopie,'Kontrollpunkt '+art)
  assert.deepEqual(current(kopie.w),g)
 }
 return {s,w,g,alle,tick,pruefen}
}

const abzug={fire:true,pressed:true}
let n=0
for(const id of neu128){
 for(const load of loadTypes(id)){
  const {s,w,g,alle,tick,pruefen}=spiel(id)
  w.mods={[id]:{config:config(g),variant:'',load}}
  applyDefault(w,g)
  s.p.pitch=.14
  pruefen()
  tick(abzug)
  const anzahl=id==='af2011'?2:1
  const schuss=alle.filter(e=>e.type==='shot')
  assert.equal(schuss.length,anzahl,id+' '+load)
  assert(schuss.every(e=>e.load===load))
  pruefen()
  tick({},5);pruefen()
  tick({},169);pruefen()
  tick({reload:true},61);pruefen()
  tick({},470);pruefen()
  n++
 }
}
for(const id of ['nitro','snake']){
 const {s,w,g,alle,tick,pruefen}=spiel(id)
 const c={...config(g),fireMode:'both'}
 if(id==='snake')Object.assign(c,{links:'fire',rechts:'hard'})
 w.mods={[id]:{config:c,variant:'',load:'normal'}}
 applyDefault(w,g)
 tick(abzug)
 const aus=alle.filter(e=>e.type==='shot')
 assert.deepEqual(aus.map(e=>e.lauf),[0,1])
 assert(aus[0].origin.x!==aus[1].origin.x||aus[0].origin.z!==aus[1].origin.z)
 if(id==='snake')assert.deepEqual(aus.map(e=>e.load),['fire','hard'])
 pruefen()
 tick({},48);pruefen()
}
// Kontrollpunkt zwischen Einschlag und Wirkung, Lockbolzen ohne Schaden.
for(const load of ['soft','marker','decoy','heavy']){
 const {s,w,g,tick,pruefen}=spiel('luchs')
 w.mods={luchs:{config:config(g),variant:'',load}}
 applyDefault(w,g)
 w.aim=1
 Object.assign(s.p,{pitch:-.066,yaw:0})
 const e=s.enemies[0],hp=e.hp
 Object.assign(e,{x:29,z:37,yaw:Math.PI})
 tick({...abzug,aim:true})
 for(let j=0;j<360&&s.projectiles.length;j++)tick({aim:true})
 assert(!s.projectiles.length)
 pruefen()
 if(load==='soft'){
  assert(s.betaubt128?.length===1)
  const neu=restore(JSON.stringify(s),s.op)
  for(let j=0;j<90;j++){neu.t+=1/120;fly(neu,1/120,()=>{})}
  assert(neu.enemies[0].ko)
  assert(!neu.betaubt128.length)
 }else if(load==='marker')assert(e.markUntil>s.t)
 else if(load==='decoy')assert.equal(e.hp,hp)
 else assert(e.hp<hp)
}
assert(bolzenTempo({barrel:'heavy',zubehoer:'sehne'},'normal')>bolzenTempo({},'normal'))
assert(bolzenTempo({},'heavy')<bolzenTempo({},'normal'))
const funde=[]
for(const kapitel of folge){
 const op=kennung(kapitel),alt=newGame(false,op),m=karte(op)
 alt.difficulty='normal'
 const neu=m.auslagen.filter(f=>f.ausgabe===7)
 // Seit Ausgabe 11 liegen Luchs und 93R in Kapitel 4 im jeweils anderen
 // Fach. Die Modelle und die zu ergänzenden Fächer getrennt prüfen.
 for(const f of m.auslagen.filter(f=>f.ausgabe<=7&&neu128.includes(f.waffe))){
  assert.equal(alt.items[f.id].id,f.waffe)
  assert(stand(alt,f.x+Math.sin(f.winkel)*1.36,f.boden,f.z+Math.cos(f.winkel)*1.36,.34),f.waffe+' · '+f.raum)
  funde.push(f.waffe)
 }
 for(const f of m.auslagen.filter(f=>f.ausgabe>6))delete alt.items[f.id]
 alt.sw.auslagen=6
 const jetzt=lesen(JSON.stringify(alt))
 assert.equal(jetzt?.sw.auslagen,11,op)
 for(const [k,g] of Object.entries(alt.items))assert.deepEqual(jetzt.items[k],g)
 for(const f of neu){
  assert.equal(jetzt.items[f.id].id,f.waffe)
  const altfach=m.auslagen.find(a=>a.ausgabe<7&&jetzt.items[a.id].id!==f.waffe).id
  ;[jetzt.items[f.id],jetzt.items[altfach]]=[jetzt.items[altfach],jetzt.items[f.id]]
 }
 assert.deepEqual(lesen(JSON.stringify(jetzt))?.items,jetzt.items)
}
assert.deepEqual(funde.sort(),neu128.slice().sort())
console.log('Doppelspiel ·',n,'Munitionsprofile, zwei Doppelschüsse und',funde.length,'Fundorte geprüft')
