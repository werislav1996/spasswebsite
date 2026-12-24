// Die kommende Sorte gehört zum Ladewunsch. Die bereits belegten Rohre
// behalten ihre Wirkung bis zum Einrasten der neuen Kassette.
import {loadTypes,roundsOf,reserveOf,addReserve,setRounds,limit} from './munition.js'
import {clear,eyes,len,sound} from './space.js'
const frei=k=>k==='smoke'||k==='signal'
export const suchbar=g=>!frei(g.selected)&&!frei(g.rounds?.[0])
export function sicherung(w,g){
 if(g.id!=='quad'||suchbar(g))return true
 g.seek=false
 delete w.lockOn
 delete w.lostAt
 return false
}
export function kassette(g){
 const k=g.selected??'normal',alt=roundsOf(g)
 let n=reserveOf(g,k)
 return g.tubes.map(belegt=>{
  if(belegt&&alt.shift()===k)return true
  if(!n)return false
  n--
  return true
 })
}
export function verriegle(g,r){
 const k=g.selected??'normal'
 for(const q of roundsOf(g))addReserve(g,q,1)
 g.tubes=[...r.filled]
 g.tube=Math.max(0,g.tubes.indexOf(true))
 const n=g.tubes.filter(Boolean).length
 setRounds(g,Array(n).fill(k))
 addReserve(g,k,-n)
}
export function werkzeugSchaden(id,load,damage){
 if(id==='nail'&&load==='impulse')return Math.round(damage*.55)
 if(id==='rivet'&&load==='signal')return 0
 return damage
}
// Nur eingeführte Sorten ergänzen. Ein leerer früherer Bestand bleibt leer.
// Die Kopien in der laufenden Montage und im Ladevorgang werden mitgeführt.
const ergaenzt={gl:['smoke','signal'],sechser:['smoke','signal'],bow:['marker']}
const neu=['quad','rocket','nail','rivet','flare']
function nachtragen(id,g,quelle){
 if(!g||typeof g!=='object')return false
 if(quelle===6){
  if(neu.includes(id)&&(g.selected!==undefined||g.stock!==undefined))return false
  if(Object.hasOwn(ergaenzt,id)&&ergaenzt[id].some(k=>Object.hasOwn(g.stock??{},k)||g.selected===k||
     Array.isArray(g.rounds)&&g.rounds.includes(k)||Array.isArray(g.chamberLoads)&&g.chamberLoads.includes(k)))return false
 }
 if(neu.includes(id)&&g.selected===undefined&&g.stock===undefined){
  if(g.rounds!==undefined||g.leftRounds!==undefined||g.baseLoad!==undefined||g.chamberLoads!==undefined)return false
  g.selected='normal'
  g.stock=Object.fromEntries(loadTypes(id).filter(k=>k!=='normal').map(k=>[k,0]))
 }
 if(Object.hasOwn(ergaenzt,id)){
  if(!g.stock||typeof g.stock!=='object'||Array.isArray(g.stock))return false
  for(const k of ergaenzt[id])if(!Object.hasOwn(g.stock,k))g.stock[k]=0
 }
 return true
}
export function arsenalUebernahme(s,quelle){
 const w=s.w
 if(!w||!Array.isArray(w.slots)||!s.items||!Array.isArray(s.enemies)||!w.underStock||typeof w.underStock!=='object')return false
 if(quelle===6&&(Object.hasOwn(w.underStock,'gel')||s.harpunen!==undefined||s.beacon?.boje!==undefined||
    s.projectiles?.some(p=>p?.item==='harpoon'||['signal','emp','armor','smoke','heavy','marker','impulse','reel','buoy'].includes(p?.load))))return false
 for(const g of [...w.slots,w.outgoing?.gun,...Object.values(s.items),...s.enemies.flatMap(e=>[e?.drop?.gun,e?.sideDrop?.gun,e?.rearm?.gun])]){
  if(g&&!nachtragen(g.id,g,quelle))return false
 }
 for(const r of [w.install,w.reload])if(r?.ammo&&!nachtragen(r.id,r.ammo,quelle))return false
 // Altstände hatten noch keinen Behälter. Bereits montierte Module,
 // Schrotkästen und Hülsen bleiben an ihren bisherigen Plätzen.
 if(!Object.hasOwn(w.underStock,'gel'))w.underStock.gel={normal:48}
 return true
}

// Geborgen wird nur der im Spiel tatsächlich verschossene Leinenbolzen.
// Ein gespeicherter Fund darf die Reserve höchstens einmal wieder auffüllen.
export function einholen(s,emit){
 const w=s.w,g=w.slots[w.slot]
 if(g?.id!=='harpoon'||w.reload||w.install||w.outgoing||w.switchUnder||w.inspect||s.t<w.ready)return false
 const von=eyes(s.p)
 const index=s.harpunen?.findIndex(q=>q.bis>s.t&&len(von,q)<=55&&clear(s,von,q,.04))??-1
 if(index<0||reserveOf(g,'reel')>=limit('harpoon','reel')){
  emit({type:'hint',text:index<0?'Keine freie Harpune in Sicht':'Reserve voll'})
  return false
 }
 const [q]=s.harpunen.splice(index,1)
 if(!s.harpunen.length)delete s.harpunen
 if(q.bolzen){
  const b=s.bolts.find(b=>!b.anchor&&b.ny===1&&len(b,q.bolzen)<.08)
  if(b&&clear(s,von,b,.06))Object.assign(b,{x:s.p.x,z:s.p.z,y:s.p.y+.035})
 }
 addReserve(g,'reel',1)
 w.einholZeit=s.t
 w.ready=s.t+.35
 emit({type:'trace',id:'harpoon',start:q,end:von,load:'reel'})
 emit({type:'hint',text:'Harpune eingeholt · +1'})
 sound(emit,'grip',q)
 return true
}
