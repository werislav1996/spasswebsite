import {flotte87,windradius87} from './werkhof-flotte87.js'
import {dachtypen} from './werkhof-dach.js'
import {credits,buche} from './werkhof-kasse.js'
import {bauPause,module82,hqStufe,deckungNeu} from './werkhof-basis82.js'
import {ab10} from './werkhof-stufen10.js'
import {anwenden,modellAusbau} from './werkhof-sammel87.js'
import {vorrat86} from './werkhof-posten86.js'
import {hofLadung,ladezeit} from './werkhof-luft.js'
import {reihen,schritte,stufe,ausbaupreis,verbessern,maxGrad,eigenschaften} from './werkhof-upgrades.js'
import {sound} from './space.js'

const zahl=v=>v.toLocaleString('de-CH',{maximumFractionDigits:2})
function flugwert(id,n,f){
 const modi=flotte87[id].modi,waffen=modi.filter(m=>!m.dienst),winde=modi.find(m=>m.dienst)
 if(n===0){
  const takt=waffen.map(m=>zahl(f/m.takt)).join(' / ')+' Schuss/s'
  const laden=waffen.map(m=>zahl(m.laden/f)).join(' / ')+' s'
  return takt+' · Nachladen '+laden+(winde?' · '+(id==='blackhawk'?'Winde ':'Absetzen ')+zahl(winde.laden/f)+' s':'')
 }
 if(n===1)return waffen.map(m=>zahl(m.kraft*f)).join(' / ')+' Schaden'
 const radien=waffen.map(m=>zahl(m.radius*f)).join(' / ')+' m'
 return id==='blackhawk'?radien+' · Bergung '+zahl(windradius87.bergung*f)+' m · Fracht '+zahl(windradius87.fracht*f)+' m':radien
}
function wert(id,n,f){
 if(flotte87[id])return flugwert(id,n,f)
 const m=dachtypen[id]
 if(n===0){
  if(id==='ac')return zahl(f/hofLadung.minigun.takt)+' Schuss/s · 105 mm alle '+zahl(4/f)+' s'
  if(id==='predator')return zahl(ladezeit/f)+' s Ladezeit · '+zahl(f)+'× Flugtempo'
  return zahl(f/m.takt)+' Schuss/s'+(id==='tacker'?' · '+zahl(f/.12)+' von Hand':'')
 }
 const feld=n===1?'kraft':'radius',wert=v=>zahl(v*f)
 if(id==='ac')return ['minigun','spreng','schwer'].map(k=>wert(hofLadung[k][feld])).join(' / ')+(n===2?' m':' Schaden')
 if(id==='predator')return wert(hofLadung.predator[feld])+(n===2?' m':' Schaden')
 if(n===1)return wert(m.schaden)+' Schaden'+(id==='tacker'?' · '+wert(58)+' von Hand':'')
 if(n===3)return zahl(1/f)+' s Kühlpause'
 return wert(m.radius)+' m Auto'+(m.splitter?' · '+wert(m.splitter)+' m Splitter':'')
}

const namen=['Feuerrate','Schaden','Reichweite','Kühlung']
export function komplett(s,id,kaufen=false){
 if(!Object.hasOwn(module82,id)&&!Object.hasOwn(reihen,id))return 0
 const h=s.hof,v=h.versorgung,m=module82[id],system=reihen[id]
 if(!bauPause(s)||(!m&&!system)||m?.ab>hqStufe(h))return 0
 let preis=m?modellAusbau(s,[id],true).preis:0
 if(system)for(let n=0;n<eigenschaften(id);n++){
  for(let grad=stufe(h,id,n);grad<maxGrad;grad++)preis+=system.preis*(grad+1)
 }
 if(!kaufen)return preis
 if(!preis||!buche(h,-preis,(m||system).name+' · Vollausbau','technik'))return 0
 if(system)(h.technik??={})[id]=Array(eigenschaften(id)).fill(maxGrad)
 if(m){
  ;(v.modellstufen??={})[id]=maxGrad+1
  anwenden(v);deckungNeu(h)
  h.bauNr=(h.bauNr||0)+1
 }
 return preis
}

// Eine gemeinsame Ansicht für Dach, Feld und Luft. Werte und Preise werden
// nach jedem Kauf aus dem Spielzustand neu aufgebaut.
export function ausbauliste(root,s,id,emit,neu){
 const h=s.hof,m=module82[id],stufen=h.versorgung.modellstufen
 const aktiv=bauPause(s)&&!(m?.ab>hqStufe(h))
 const liste=document.createElement('div')
 liste.id='hofUpgrades'
 function zeile(key,name,n,preis,wert,kaufen){
  const knopf=document.createElement('button')
  knopf.dataset.ausbau=key
  knopf.disabled=!aktiv||!preis||preis>h.geld
  const kopf=document.createElement('b'),beschreibung=document.createElement('small')
  const kosten=document.createElement('strong'),leiste=document.createElement('i')
  kopf.textContent=name+'  '+n+'/'+maxGrad
  beschreibung.textContent=wert(n)+(preis?' → '+wert(n+1):'')
  kosten.textContent=preis?credits(preis):'Max.'
  leiste.style.setProperty('--grad',n*20+'%')
  knopf.append(kopf,kosten,beschreibung,leiste)
  knopf.onclick=()=>{if(kaufen())neu(key)}
  liste.append(knopf)
 }
 if(reihen[id])for(let n=0;n<eigenschaften(id);n++){
  const level=stufe(h,id,n)
  const tempo=m?.dach&&(n===0||n===3)?1+.1*((stufen?.[id]||1)-1):1
  const name=n===2&&!m?'Wirkungsradius':namen[n]
  zeile(n,name,level,ausbaupreis(h,id,n),grad=>wert(id,n,tempo*(1+grad*schritte[n]/100)),
   ()=>stufe(h,id,n)===level&&verbessern(s,id,n))
 }
 if(m){
  const grad=(stufen?.[id]||1)-1
  zeile('vorrat',m.dach?'Munition & Tempo':'Modellstufe',grad,modellAusbau(s,[id],false).preis,
   n=>vorrat86({art:id,stufe86:n+1})+' '+m.einheit+(m.dach?' · +'+10*n+' %':''),()=>modellAusbau(s,[id],false,emit).ok)
 }
 const voll=document.createElement('button'),preis=komplett(s,id)
 voll.id='hofAlles90'
 voll.disabled=!preis||preis>h.geld
 voll.textContent=!bauPause(s)?'Ausbau in der Wellenpause':!aktiv?'Ab HQ '+ab10(m):preis?'Alle Werte maximieren · '+credits(preis):'Alle Werte maximal'
 voll.onclick=()=>{if(komplett(s,id,true)){sound(emit,'hofStufe86');neu('max')}}
 root.append(liste,voll)
}
