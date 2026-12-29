// Ausgabe 6. Bei der Bilanz gehören fallengelassene Waffen weiterhin zur Welt.
// w.outgoing ist nur ein Abbild für die Handanimation und kein zweiter Vorrat.
import {fach,ausgabe,summeUnterlauf,modul,unterTypen,unterKapazität,ladeUnterlauf,unterLaden} from './unterlauf.js'
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
const zeit=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max+1e-7
const gleich=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const waffen=s=>[...s.w.slots,...Object.values(s.items),...s.enemies.flatMap(e=>[e.drop?.gun,e.sideDrop?.gun,e.rearm?.gun])].filter(Boolean)
const passt=(stock,limit)=>obj(stock)&&Object.keys(stock).length===Object.keys(limit).length&&
 Object.keys(limit).every(k=>Number.isInteger(stock[k])&&stock[k]>=0)&&summeUnterlauf(stock)<=summeUnterlauf(limit)
export function fruehereModule(s){
 const w=s.w
 if(!obj(w)||!Array.isArray(w.slots)||!obj(s.items)||!Array.isArray(s.enemies))return false
 const neu=(g,id=g?.id)=>g&&(modul(g)||g.under!==undefined||g.magazine==='drum'||['schraeg','kurz'].includes(g.support)||id==='eagle'&&g.silencer)
 if(w.underStock!==undefined||w.switchUnder!==undefined||w.triggerLock!==undefined||w.reload?.kind!==undefined||
    w.install?.underLoad!==undefined||waffen(s).some(g=>neu(g))||neu(w.outgoing?.gun)||
    [w.install?.before,w.install?.after].some(c=>neu(c,w.install?.id))||
    Object.entries(w.mods||{}).some(([id,q])=>q?.underLoad!==undefined||neu(q?.config,id))||
    w.pulses?.some(e=>e.under!==undefined)||w.events?.some(e=>modul({support:e.id})))return false
 w.underStock=ausgabe()
 s.waffenstand=6
 return true
}
export function pruefeUnterlauf(g,t){
 const u=g.under
 if(!modul(g))return u===undefined
 const passt=unterTypen(g)
 return obj(u)&&typeof u.active==='boolean'&&typeof u.spent==='boolean'&&zeit(u.ready,t+.52)&&
  Array.isArray(u.rounds)&&u.rounds.length<=unterKapazität[g.support]&&u.rounds.every(k=>passt.includes(k))&&
  (u.pause===undefined||u.pump!==null&&zeit(u.pause,t)&&u.pause>=u.pump&&u.pause<=u.ready)&&
  passt.includes(u.selected)&&(u.spent?passt.includes(u.caseLoad):u.caseLoad===undefined)&&
  (g.support==='werfer'?u.pump===null&&(!u.spent||!u.rounds.length):
   g.support==='automatik'||g.support==='flamme'?u.pump===null&&!u.spent&&new Set(u.rounds).size<=1:
   u.pump===null?!u.spent:u.active&&zeit(u.pump,t)&&Math.abs(u.ready-u.pump-.52)<1e-6&&(!u.spent||(u.pause??t)<u.pump+.26+1/120+1e-7))
}
function ladeprobe(w,g,t){
 const r=w.reload,u=g.under
 if(!u?.active||u.pump!==null||!zeit(r.start,t)||r.load!==u.selected||!Array.isArray(r.old)||
    r.old.length>unterKapazität[g.support]||!r.old.every(k=>unterTypen(g).includes(k))||
    !passt(r.stock,ausgabe()[fach(g)])||typeof r.spent!=='boolean'||r.spent&&(g.support!=='werfer'||r.old.length))return false
 const alt={...g,under:{...u,rounds:r.old.slice(),spent:r.spent}}
 const probe={reload:null,underStock:{[fach(g)]:{...r.stock}}}
 ladeUnterlauf(probe,alt,r.start)
 if(!probe.reload)return false
 unterLaden(probe,alt,t,()=>{})
 return gleich(r,probe.reload)&&gleich(u.rounds,alt.under.rounds)&&u.spent===alt.under.spent&&
  gleich(probe.underStock[fach(g)],w.underStock[fach(g)])
}
export function pruefeModule(s){
 const w=s.w,g=w.slots[w.slot],a=w.switchUnder,r=w.reload
 if(s.waffenstand!==9||!obj(w.underStock)||Object.keys(w.underStock).length!==Object.keys(ausgabe()).length||w.rack!==undefined||
   w.triggerLock!==undefined&&w.triggerLock!==true)return false
 const limits=ausgabe()
 for(const q of waffen(s))if(q.under){
  if(!pruefeUnterlauf(q,s.t))return false
  limits[fach(q)].normal-=q.under.rounds.length
 }
 for(const k of Object.keys(limits))if(!passt(w.underStock[k],limits[k]))return false
 if(a!==undefined&&(!obj(a)||!g.under||r||w.install||w.outgoing||w.mode||a.duration!==.3||typeof a.to!=='boolean'||
   !zeit(a.start,s.t)||s.t>a.start+a.duration+1/120||Math.abs(w.ready-a.start-.3)>1e-6||
   g.under.active!==(s.t+1e-7>=a.start+.15?a.to:!a.to)))return false
 if(w.install?.underLoad!==undefined&&!unterTypen(w.install.after).includes(w.install.underLoad))return false
 if(['nitro','judge','snake'].includes(r?.kind))return r.kind===g.id&&!g.under?.active&&!w.install&&!w.mode&&!w.outgoing
 if(r?.kind==='zentral')return g.id==='lemat'&&g.alt&&!w.install&&!w.mode&&!w.outgoing
 if(r?.kind==='koppeln')return ['g36c','sg550'].includes(g.id)&&g.magazine==='coupled'&&!g.under?.active&&!w.install&&!w.mode&&!w.outgoing
 if(r?.kind!==undefined)return r.kind==='under'&&!w.install&&!w.mode&&!w.outgoing&&ladeprobe(w,g,s.t)
 return !r||!g.under?.active
}
