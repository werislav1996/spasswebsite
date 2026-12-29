import {bezirke84,imBesitz,kapazitaet85} from './werkhof-felder85.js'
import {bauPause,bauplan,deckungNeu,module82,preisService} from './werkhof-basis82.js'
import {aktiv85} from './werkhof-posten85.js'
import {buche,credits} from './werkhof-kasse.js'
import {sound} from './space.js'

export const budgets85=[0,250,500,1000,2000,5000]
export const moment85=h=>h.phase==='pause'||h.phase==='vorbereitung'
export function gueltigeLogistik85(q){
 return (q.budget85===undefined||budgets85.includes(q.budget85))&&
  (q.bauzeit85===undefined||q.bauzeit85===q.fertig+1)&&
  (q.abschluss?.hafen85===undefined||q.abschluss.hafen85===0||q.abschluss.hafen85===350&&q.abschluss.extras>=350)
}
export function erweitern85(s,id,emit){
 const h=s.hof,r=bezirke84[id],v=h.versorgung
 if(!r||!imBesitz(h,r)||!bauPause(s)||kapazitaet85(v,id)===8||
  !buche(h,-1950,r.name+' · Ausbau','ausbau'))return false
 v.erweitert85=(v.erweitert85||0)|1<<id
 sound(emit,'hofFeld85')
 return true
}
export function bauzeit85(s,emit){
 const h=s.hof
 if(!moment85(h)||s.mode!=='paused'||h.bauzeit85===h.welle||!buche(h,-250,'Bauzeit +30 s','ausbau'))return false
 h.bauzeit85=h.welle;h.bis+=30
 sound(emit,'hofZeit85')
 return true
}
// Ein Verbrauchslimit je Welle. Nur vollständige Pakete buchen, fast
// leere Posten vorziehen und keine inaktiven Aussenposten belasten.
export function nachschub85(h,emit){
 const v=h.versorgung
 let rest=Math.min(h.budget85||0,h.geld)
 if(!rest)return 0
 const posten=(v.bauten||[]).filter(b=>aktiv85(h,b)&&preisService(b)>0)
  .sort((a,b)=>a.rest/module82[a.art].vorrat-b.rest/module82[b.art].vorrat)
 const auftrag=[]
 let summe=0
 for(const b of posten){
  const preis=preisService(b)
  if(preis>rest)continue
  rest-=preis;summe+=preis;auftrag.push(()=>{b.rest=module82[b.art].vorrat})
 }
 for(const q of Object.values(v.posten)){
  const preis=4*(60-q.schuss)
  if(q.geschütz&&preis>0&&preis<=rest){
   rest-=preis;summe+=preis;auftrag.push(()=>{q.schuss=60})
  }
 }
 if(!summe||!buche(h,-summe,'Automatischer Nachschub','abwehr'))return 0
 for(const f of auftrag)f()
 deckungNeu(h);sound(emit,'hofDepot85')
 return summe
}
export const vorlage85=(h,id)=>(h.versorgung.bauten||[]).filter(b=>b.revier85===id)
 .map(({x,y,z,art,grundwinkel=0})=>({x,y,z,art,yaw:grundwinkel}))
// Erst alle fehlenden Positionen auf einem temporären Raster prüfen.
// Bereits gekaufte Teile werden weder ersetzt noch kostenlos aufgefüllt.
export function entwurf85(s,id,daten,anwenden=false,emit=()=>{}){
 const h=s.hof,v=h.versorgung,liste=[...(v.bauten||[])]
 const sperre=text=>({ok:false,text})
 if(!bauPause(s))return sperre('In der Baupause am Boden verfügbar')
 if(!Array.isArray(daten)||!daten.length||daten.length>(id===undefined?36:8))return sperre('Kein Bauplan')
 const probe={...s,hof:{...h,versorgung:{...v,bauten:liste}}}
 let preis=0,n=0
 for(const p of daten){
  if(!p||!Object.hasOwn(module82,p.art)||![0,Math.PI/2,-Math.PI/2,Math.PI].includes(p.yaw)||
   !Number.isInteger(p.x)||!Number.isInteger(p.z)||!Number.isFinite(p.y))return sperre('Ungültiger Bauplan')
  if(liste.some(b=>b.revier85===id&&b.art===p.art&&b.x===p.x&&b.y===p.y&&b.z===p.z&&(b.grundwinkel||0)===p.yaw))continue
  const plan=bauplan(probe,p.art,p)
  if(plan.sperre)return sperre(plan.sperre)
  if(!plan.teil||plan.teil.revier85!==id)return sperre('Anderes Baufeld')
  liste.push(plan.teil);n++;preis+=plan.preis;probe.hof.geld-=plan.preis
 }
 if(!n)return sperre('Bauplan steht bereits')
 if(anwenden){
  if(!buche(h,-preis,'Bauplan · '+n+' Posten','abwehr'))return sperre('Guthaben reicht nicht')
  v.bauten=liste;deckungNeu(h);h.bauNr=(h.bauNr||0)+1
  h.montage83={ab:h.zeit};sound(emit,'hofFeld85')
 }
 return {ok:true,preis,text:n+' Posten · '+credits(preis)}
}
