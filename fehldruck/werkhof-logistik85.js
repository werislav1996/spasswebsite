import {bezirke84,revier85,imBesitz,ausbau86,kosten86,hafen87} from './werkhof-felder85.js'
import {neupreis} from './werkhof-posten84.js'
import {bauPause,deckungNeu,module82,preisService} from './werkhof-basis82.js'
import {geschuetz86,vorrat86} from './werkhof-posten86.js'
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
   o.voll!==undefined&&typeof o.voll!=='boolean'||o.limit!==-1&&!budgets85.includes(o.limit)||!['leer','munition','halt'].includes(o.rang))))return false
 if(q.besetzt86!==undefined&&(!Number.isInteger(q.besetzt86)||q.besetzt86<0||q.besetzt86>15||(q.besetzt86&q.reviere84)))return false
 if(q.abschluss?.automatik90!==undefined&&typeof q.abschluss.automatik90!=='boolean')return false
 const service=q.abschluss?.service86
 if(service!==undefined&&(!Number.isInteger(service)||service<0||service>5000&&!q.abschluss.automatik90||service>q.abschluss.ausgaben))return false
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
function angebot(h,id,automatisch,imKampf=false){
 const v=h.versorgung,regeln=lokal86(h),liste=[],auftrag=[],summen=Array(5).fill(0)
 const budget=(h.budget85||Infinity)-(h.ladekosten91||0)
 let rest=automatisch?Math.max(0,Math.min(budget,h.geld-(h.baureserve88||0))):Infinity,summe=0
 function hinzufuegen(ort,b,key,max,preis,typ,einheit){
  if(!preis||!automatisch&&ort!==id)return
  // Der zentrale Munitionsauftrag gilt auch an manuell versorgten Standorten.
  const laden=automatisch&&h.autoLaden91&&(key==='schuss'||geschuetz86.has(b.art))
  if(imKampf&&(!laden||b[key]>0))return
  if(automatisch&&!laden&&(regeln[ort].voll===false||!h.budget85&&!regeln[ort].voll))return
  const prio=regeln[ort].rang
  const rang=automatisch&&h.ersatz88&&!b[key]?-1:b[key]/max+(prio==='leer'||prio===typ?0:1)
  liste.push({ort,b,key,max,preis,rang,einheit,laden})
 }
 function posten(b){
  if(imKampf&&b.rest||!aktiv85(h,b))return
  const m=module82[b.art]
  hinzufuegen(b.revier85??4,b,'rest',vorrat86(b),preisService(b),m.höhe?'halt':'munition',m.preis*.45/m.vorrat)
 }
 for(const b of v.bauten||[])posten(b)
 // Fest eingebaute Batterien werden zum Wellenstart neu bestückt.
 if(imKampf&&h.dachwelle87===h.welle)for(const b of h.batterie87||[])posten(b)
 if(imKampf&&h.welle86===h.welle)for(const b of h.kanonen86||[])posten(b)
 for(const b of Object.values(v.posten))if(b.geschütz)hinzufuegen(4,b,'schuss',60,4*(60-b.schuss),'munition',4)
 for(const {ort,b,key,max,preis,einheit,laden} of liste.sort((a,b)=>a.rang-b.rang)){
  if(!rest)break
  const limit=laden?-1:regeln[ort].limit
  const frei=automatisch&&limit>=0?Math.min(rest,limit-summen[ort]):rest
  const plus=preis<=frei?max-b[key]:Math.floor(frei/einheit)
  if(plus<=0)continue
  const betrag=preis<=frei?preis:Math.ceil(plus*einheit)
  if(betrag>frei)continue
  rest-=betrag;summe+=betrag;summen[ort]+=betrag
  auftrag.push(()=>{
   b[key]=preis<=frei?max:b[key]+plus
   if(imKampf)b.zeit=Math.max(b.zeit,key==='schuss'?1:2)
  })
 }
 return {summe,summen,ausfuehren(){for(const f of auftrag)f();if(!imKampf)deckungNeu(h)}}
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
export function nachladen91(h,emit){
 if(!h.autoLaden91||h.phase!=='welle'||h.plan?.blockade88||h.geld<=(h.baureserve88||0))return
 if(h.budget85&&h.ladekosten91>=h.budget85)return
 // Das bediente Geschütz vor der automatischen Rückgabe versorgen.
 if(h.ladeSuche91>h.zeit&&h.mg83?.rest!==0)return
 h.ladeSuche91=h.zeit+.25
 const q=angebot(h,null,true,true)
 if(!q.summe||!buche(h,-q.summe,'Geschütze nachgeladen','abwehr',null,q.summen))return
 h.ladekosten91=(h.ladekosten91||0)+q.summe
 q.ausfuehren();sound(emit,'latch')
}
export function nachschub85(h,emit){
 if(!h.autoLaden91&&!h.budget85&&!h.lokal86?.some(o=>o.voll)||h.plan?.blockade88)return 0
 const q=angebot(h,null,true)
 if(!q.summe||!buche(h,-q.summe,'Automatischer Nachschub','abwehr',null,q.summen))return 0
 q.ausfuehren();sound(emit,'hofDepot85')
 return q.summe
}
// Auch alte Baupläne liefern nur eine Materialliste. Die Stufe kommt aus
// dem laufenden Einsatz, der Standort aus dem Fadenkreuz vor Ort.
export const vorlage85=(h,id)=>(h.versorgung.bauten||[]).filter(b=>b.revier85===id).map(({art,x,y,z,grundwinkel=0})=>({art,x,y,z,yaw:grundwinkel}))
export function entwurf85(s,id,daten){
 const h=s.hof,sperre=text=>({ok:false,text})
 if(!bauPause(s))return sperre('In der Baupause am Boden verfügbar')
 if(!Array.isArray(daten)||!daten.length||daten.length>(id===undefined?128:64))return sperre('Kein Bauplan')
 if(id!==undefined&&(!bezirke84[id]||!imBesitz(h,bezirke84[id])))return sperre('Zuerst das Relais sichern')
 const bestand=vorlage85(h,id),arten=new Set()
 let preis=0,n=0
 for(const p of daten){
  if(typeof p?.art!=='string'||!Object.hasOwn(module82,p.art)||revier85(p)!==id)return sperre('Ungültiger Bauplan')
  const i=bestand.findIndex(b=>b.art===p.art)
  if(i>=0){bestand.splice(i,1);continue}
  preis+=neupreis(h,module82[p.art]);n++
  arten.add(p.art)
 }
 if(!n)return sperre('Alle Modelle vorhanden')
 return {ok:true,arten:[...arten],preis,text:n+' fehlen · '+credits(preis)+' · vor Ort platzieren'}
}
