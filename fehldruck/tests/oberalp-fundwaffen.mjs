// Aus der früheren Negativprobe sind reguläre, speicherbare Fundorte
// geworden. Zusätzliche, nicht im Plan verzeichnete Fächer bleiben ungültig.
import assert from 'node:assert/strict'
import {newGame,focus,step,available} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {fundorte} from '../swiss-versorgung.js'
import {makeGun} from '../weapons.js'
import {fitsSlot} from '../ausruestung.js'
import {face,eyes,dist,stand} from '../space.js'
import {hurt} from '../combat.js'

const m=karte('swiss09'),dt=1/120
assert.equal(m.name,'Weisser Tod')
for(const [raum,id] of [['Pistenwerk','pump'],['Trockenraum','m82']]){
 const key=m.id+'/'+raum+'/auslage',ort=m.waffenorte[key]
 assert(fitsSlot(id,1)&&fitsSlot(id,2))
 const start=()=>{
  const s=newGame(false,m.id)
  s.difficulty='normal'
  fundorte(s)
  assert.deepEqual(s.w.slots.map(g=>g.id),['pistol','mp5','sg550'])
  assert.equal(s.items[key].id,id)
  assert(available(s,key)&&lesen(JSON.stringify(s)))
  return s
 }
 const s=start(),db=new Map()
 const speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)},k=lauf(speicher)
 assert(k.schreibe(s))
 s.items['oberalp-'+id]=makeGun(id)
 assert.equal(lesen(JSON.stringify(s)),null)
 assert.equal(k.schreibe(s),false)
 hurt(s,500,{x:0,y:0,z:0},()=>{})
 assert.equal(s.mode,'dead')
 assert.deepEqual(lauf(speicher).weiter().items,start().items,'Letzter gültiger Stand bleibt erhalten')
 for(const frei of [false,true]){
  const q=start(),p=q.p
  function betrachten(d){
   Object.assign(p,{x:ort.x+d*Math.sin(ort.winkel),y:ort.boden,z:ort.z+d*Math.cos(ort.winkel)})
   assert(stand(q,p.x,p.y,p.z))
   p.yaw=face(p,ort);p.pitch=Math.atan2(ort.y+.106-eyes(p).y,dist(p,ort))
  }
  betrachten(1.32)
  const waffe=q.items[key],alt=q.w.slots[1]
  if(frei)q.w.slots[2]=null // Künstliche Lücke ohne Tauschbestand.
  const angebot=focus(q)
  assert.equal(angebot?.key,key)
  assert.match(angebot.text,frei?/nehmen/:/gegen HK MP5A3 tauschen/)
  betrachten(2.84)
  assert.notEqual(focus(q)?.key,key)
  betrachten(1.32)
  assert.equal(focus(q)?.key,key)
  assert.equal(q.items[key],waffe)
  assert.equal(q.w.slots[1],alt)
  step(q,{use:true},dt)
  assert.equal(q.w.slots[frei?2:1],waffe)
  assert.equal(q.items[key],frei?null:alt)
  const geladen=lesen(JSON.stringify(q))
  if(frei)assert.equal(geladen,null)
  else assert.deepEqual(geladen?.items,q.items)
  console.log(key,angebot.text,'·',frei?'unvollständiger Bestand abgelehnt':'Tausch geladen')
 }
}
