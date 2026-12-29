import {bezirke84,imBesitz,ausbau86,kosten86,hafen87} from './werkhof-felder85.js'
import {bauPause,bauplan,deckungNeu,module82,preisService,ziele86} from './werkhof-basis82.js'
import {vorrat86,nachfuehren86} from './werkhof-posten86.js'
import {aktiv85} from './werkhof-posten85.js'
import {buche,credits} from './werkhof-kasse.js'
import {sound} from './space.js'

// Der Schnellmodus beeinflusst den Angriff, die Baupause bleibt gleich.
export const wellenpause86=h=>90+(h.bauzeit85===h.welle?30:0)
export const budgets85=[0,250,500,1000,2000,5000]
export const moment85=h=>h.phase==='pause'||h.phase==='vorbereitung'
export const lokal86=h=>h.lokal86??=Array.from({length:5},()=>({limit:-1,rang:'leer'}))
export function gueltigeLogistik85(q){
 if(q.lager88!==undefined&&(!Array.isArray(q.lager88)||q.lager88.length!==5||
  q.lager88.some(l=>['munition','material'].some(k=>!Number.isInteger(l?.[k])||l[k]<0||l[k]>60))))return false
 if(q.baureserve88!==undefined&&![0,1000,5000,10000,25000,50000,100000].includes(q.baureserve88))return false
 const a=q.lokal86
 if(a!==undefined&&(!Array.isArray(a)||a.length!==5||a.some(o=>!o||
   o.limit!==-1&&!budgets85.includes(o.limit)||!['leer','munition','halt'].includes(o.rang))))return false
 if(q.besetzt86!==undefined&&(!Number.isInteger(q.besetzt86)||q.besetzt86<0||q.besetzt86>15||(q.besetzt86&q.reviere84)))return false
 const service=q.abschluss?.service86
 if(service!==undefined&&(!Number.isInteger(service)||service<0||service>5000||service>q.abschluss.ausgaben))return false
 const bonus=q.abschluss?.hafen85
 if(bonus!==undefined&&(!hafen87.includes(bonus)||bonus>q.abschluss.extras))return false
 return (q.budget85===undefined||budgets85.includes(q.budget85))&&
  (q.bauzeit85===undefined||q.bauzeit85===q.fertig+1)
}
export function erweitern85(s,id,emit){
 const h=s.hof,r=bezirke84[id],v=h.versorgung
 const stufe=ausbau86(v,id),preis=kosten86[stufe]
 if(!r||!imBesitz(h,r)||!bauPause(s)||!preis||
  !buche(h,-preis,r.name+' · Stufe '+(stufe+1),'ausbau',null,id))return false
 v.fest86??=bezirke84.map(a=>ausbau86(v,a.id))
 v.fest86[id]++
 v.erweitert85=(v.erweitert85||0)|1<<id
 h.feldbau86={id,ab:h.zeit};h.bauNr=(h.bauNr||0)+1
 sound(emit,stufe===1?'hofFeld85':'hofAusbau86')
 return true
}
export function bauzeit85(s,emit){
 const h=s.hof
 if(!moment85(h)||s.mode!=='paused'||h.bauzeit85===h.welle||!buche(h,-250,'Bauzeit +30 s','ausbau'))return false
 h.bauzeit85=h.welle;h.bis+=30
 sound(emit,'hofZeit85')
 return true
}
// Das globale Limit gilt auch bei mehreren lokalen Obergrenzen. Erst das
// Angebot berechnen, dann einmal abbuchen und alle Bestände aktualisieren.
function angebot(h,id,automatisch){
 const v=h.versorgung,regeln=lokal86(h),liste=[],auftrag=[],summen=Array(5).fill(0)
 let rest=automatisch?Math.min(h.budget85||0,Math.max(0,h.geld-(h.baureserve88||0))):Infinity,summe=0
 function hinzufuegen(ort,b,key,max,preis,typ,einheit){
  if(!preis||!automatisch&&ort!==id)return
  const prio=regeln[ort].rang
  const rang=automatisch&&h.ersatz88&&!b[key]?-1:b[key]/max+(prio==='leer'||prio===typ?0:1)
  liste.push({ort,b,key,max,preis,rang,einheit})
 }
 for(const b of v.bauten||[])if(aktiv85(h,b)){
  const m=module82[b.art]
  hinzufuegen(b.revier85??4,b,'rest',vorrat86(b),preisService(b),m.höhe?'halt':'munition',m.preis*.45/m.vorrat)
 }
 for(const b of Object.values(v.posten))if(b.geschütz)hinzufuegen(4,b,'schuss',60,4*(60-b.schuss),'munition',4)
 for(const {ort,b,key,max,preis,einheit} of liste.sort((a,b)=>a.rang-b.rang)){
  if(!rest)break
  const limit=regeln[ort].limit
  const frei=automatisch&&limit>=0?Math.min(rest,limit-summen[ort]):rest
  const plus=preis<=frei?max-b[key]:Math.floor(frei/einheit)
  if(plus<=0)continue
  const betrag=preis<=frei?preis:Math.ceil(plus*einheit)
  if(betrag>frei)continue
  rest-=betrag;summe+=betrag;summen[ort]+=betrag
  auftrag.push(()=>{b[key]=preis<=frei?max:b[key]+plus})
 }
 return {summe,summen,ausfuehren(){for(const f of auftrag)f();deckungNeu(h)}}
}
export const vorschau87=h=>h.plan?.blockade88?[0,0,0,0,0]:angebot(h,null,true).summen
export function ortService86(s,id,emit){
 const h=s.hof,q=angebot(h,id??4,false)
 if(emit&&bauPause(s)&&q.summe&&buche(h,-q.summe,(bezirke84[id]?.name||'HQ')+' · Wartung','abwehr',null,id)){
  q.ausfuehren();sound(emit,'hofDepot85')
  return {ok:true,preis:q.summe}
 }
 return {ok:false,preis:q.summe}
}
export function nachschub85(h,emit){
 if(!h.budget85||h.plan?.blockade88)return 0
 const q=angebot(h,null,true)
 if(!q.summe||!buche(h,-q.summe,'Automatischer Nachschub','abwehr',null,q.summen))return 0
 q.ausfuehren();sound(emit,'hofDepot85')
 return q.summe
}
export const vorlage85=(h,id)=>(h.versorgung.bauten||[]).filter(b=>b.revier85===id)
 .map(({x,y,z,art,grundwinkel=0,stufe86,prio86})=>({x,y,z,art,yaw:grundwinkel,stufe86,prio86}))
// Der Entwurf nutzt Kopien, auch wenn vorhandene Posten aufgerüstet werden.
// Bereits gekaufte Teile werden weder ersetzt noch kostenlos aufgefüllt.
export function entwurf85(s,id,daten,anwenden=false,emit=()=>{}){
 const h=s.hof,v=h.versorgung,liste=(v.bauten||[]).map(b=>({...b}))
 const sperre=text=>({ok:false,text})
 if(!bauPause(s))return sperre('In der Baupause am Boden verfügbar')
 if(!Array.isArray(daten)||!daten.length||daten.length>(id===undefined?128:64))return sperre('Kein Bauplan')
 if(id!==undefined&&(!bezirke84[id]||!imBesitz(h,bezirke84[id])))return sperre('Zuerst das Relais sichern')
 const probe={...s,hof:{...h,versorgung:{...v,bauten:liste}}}
 let preis=0,n=0
 function vormerken(plan){preis+=plan.preis;probe.hof.geld-=plan.preis}
 for(const p of daten){
  if(!p||!Object.hasOwn(module82,p.art)||![0,Math.PI/2,-Math.PI/2,Math.PI].includes(p.yaw)||
   ![1,2,3].includes(p.stufe86??1)||p.prio86!==undefined&&(!nachfuehren86.has(p.art)||!ziele86.includes(p.prio86)||module82[p.art].dach&&p.prio86==='luft')||
   !Number.isInteger(p.x)||!Number.isInteger(p.z)||!Number.isFinite(p.y))return sperre('Ungültiger Bauplan')
  let b=liste.find(b=>b.revier85===id&&b.art===p.art&&b.x===p.x&&b.y===p.y&&b.z===p.z&&(b.grundwinkel||0)===p.yaw)
  let neu=!b
  if(!b){
   const plan=bauplan(probe,p.art,p)
   if(plan.sperre)return sperre(plan.sperre)
   if(!plan.teil||plan.teil.revier85!==id)return sperre('Anderes Baufeld')
   b=plan.teil;liste.push(b);vormerken(plan)
  }
  while((b.stufe86||1)<(p.stufe86||1)){
   const plan=bauplan(probe,'upgrade',b)
   if(plan.sperre)return sperre(plan.sperre)
   Object.assign(b,plan.teil);vormerken(plan);neu=true
  }
  if(neu||p.prio86!==b.prio86){
   n++
   if(p.prio86)b.prio86=p.prio86
   else delete b.prio86
  }
 }
 if(!n)return sperre('Bauplan steht bereits')
 if(anwenden){
  if(preis&&!buche(h,-preis,'Bauplan · '+n+' Posten','abwehr',null,id))return sperre('Guthaben reicht nicht')
  // Erst nach erfolgreicher Prüfung die Werte zurückschreiben. Fahrzeugbesatzungen,
  // Gruppen und die Geschützansicht verweisen direkt auf vorhandene Posten.
  for(const [i,b] of (v.bauten||[]).entries()){
   if(liste[i].prio86===undefined)delete b.prio86
   liste[i]=Object.assign(b,liste[i])
  }
  v.bauten=liste;deckungNeu(h);h.bauNr=(h.bauNr||0)+1
  h.montage83={ab:h.zeit};sound(emit,'hofFeld85')
 }
 return {ok:true,preis,text:n+' Posten · '+credits(preis)}
}
