import {bauPause,deckungNeu,preisService,module82,hqStufe} from './werkhof-basis82.js'
import {upgradePreis86,vorrat86} from './werkhof-posten86.js'
import {aktiv85} from './werkhof-posten85.js'
import {buche} from './werkhof-kasse.js'
import {sound} from './space.js'

export function anwenden(v){
 for(const b of v.bauten||[]){
  const stufe=v.modellstufen[b.art]
  if(!stufe||stufe===b.stufe86)continue
  const fehlt=vorrat86(b)-b.rest
  b.stufe86=stufe
  b.rest=vorrat86(b)-fehlt
 }
}
// Alte Einsätze konnten unterschiedliche Stufen für dasselbe Modell haben.
// Die höchste bezahlte Stufe bleibt inklusive des bisherigen Fehlbestands.
export function übernehmeStufen(v){
 v.bauten??=[]
 if(v.modellstufen)return
 v.modellstufen={}
 for(const b of v.bauten||[])if((b.stufe86||1)>(v.modellstufen[b.art]||1))v.modellstufen[b.art]=b.stufe86
 anwenden(v)
}

// Die Auswahl bestimmt nur die Modelle. Auch ein inaktives Exemplar in
// einem verlorenen Bezirk übernimmt beim Kauf die neue Stufe.
export function modellAusbau(s,arten,bisMax,emit){
 const h=s.hof,v=h.versorgung,stufen={},hq=hqStufe(h)
 let preis=0
 for(const art of new Set(arten)){
  if(!Object.hasOwn(module82,art)||module82[art].ab>hq)continue
  const alt=v.modellstufen?.[art]||1
  if(alt>=6)continue
  const ziel=bisMax?6:alt+1
  for(let n=alt;n<ziel;n++)preis+=upgradePreis86({art,stufe86:n})
  stufen[art]=ziel
 }
 const ids=Object.keys(stufen),anzahl=ids.length
 const posten=(v.bauten||[]).filter(b=>Object.hasOwn(stufen,b.art)).length
 const moeglich=preis>0&&bauPause(s)&&preis<=h.geld
 const angebot={anzahl,posten,preis,moeglich,ok:false}
 if(!emit||!moeglich)return angebot
 const text=anzahl===1?module82[ids[0]].name+' · Ausbau '+(stufen[ids[0]]-1)+'/5':anzahl+' Modelle · Aufrüstung'
 if(!buche(h,-preis,text,'abwehr'))return angebot
 Object.assign(v.modellstufen??={},stufen)
 anwenden(v)
 h.bauNr=(h.bauNr||0)+1;h.montage83={ab:h.zeit}
 deckungNeu(h);sound(emit,'hofStufe86')
 return {...angebot,ok:true}
}
export function sammel87(s,liste,upgrade,emit){
 const h=s.hof,kosten=[0,0,0,0,0],auftrag=[]
 const alle=new Set(h.versorgung.bauten)
 const treffer=[...new Set(liste)].filter(b=>alle.has(b))
 if(upgrade)return modellAusbau(s,treffer.map(b=>b.art),upgrade===3,emit)
 for(const b of treffer){
  if(!aktiv85(h,b))continue
  const n=preisService(b)
  if(!n)continue
  kosten[b.revier85??4]+=n;auftrag.push(b)
 }
 const preis=kosten.reduce((a,b)=>a+b),anzahl=auftrag.length
 const moeglich=preis>0&&bauPause(s)&&preis<=h.geld
 if(!emit||!moeglich)return {anzahl,preis,moeglich,ok:false}
 if(!buche(h,-preis,anzahl+' Posten · Versorgung','abwehr',null,kosten))return {ok:false}
 for(const b of auftrag)b.rest=vorrat86(b)
 h.bauNr=(h.bauNr||0)+1;h.montage83={ab:h.zeit}
 deckungNeu(h);sound(emit,'hofDepot85')
 return {ok:true,preis,anzahl}
}
