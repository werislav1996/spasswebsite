import {flotte87,windradius87} from './werkhof-flotte87.js'
import {dachtypen} from './werkhof-dach.js'
import {credits} from './werkhof-kasse.js'
import {hofLadung,ladezeit} from './werkhof-luft.js'
import {reihen,schritte,stufe,ausbaupreis,verbessern} from './werkhof-upgrades.js'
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
 if(n===1){
  const hand=id==='durchschlag'?' · '+wert(620)+' geladen':id==='tacker'?' · '+wert(58)+' von Hand':''
  return (id==='aktenwolf'?'9 × ':'')+wert(m.schaden)+' Schaden'+hand
 }
 return wert(m.radius)+' / '+wert(m.hand)+' m'+(id==='kleister'?' · Feld '+wert(4)+' / '+wert(6)+' m':
  id==='feierabend'?' · Splitter '+wert(4.5)+' m':id==='kurzschluss'?' · Sprung '+wert(5)+' m':'')
}
export function upgradeKarte(root,state,antwort,emit){
 root.id='hofUpgrades'
 const wahl=document.createElement('select'),info=document.createElement('p'),liste=document.createElement('div')
 wahl.setAttribute('aria-label','System für Upgrades')
 for(const dach of [false,true]){
  const gruppe=document.createElement('optgroup')
  gruppe.label=dach?'Dachgeschütze · alle Exemplare':'Fluggeräte'
  for(const [id,m] of Object.entries(reihen))if(!!dachtypen[id]===dach)gruppe.append(new Option(m.name,id))
  wahl.append(gruppe)
 }
 root.append(wahl,info,liste)
 function zeigen(modell){
  if(modell&&Object.hasOwn(reihen,modell))wahl.value=modell
  const h=state().hof,id=wahl.value,pause=h.phase==='pause'||h.phase==='vorbereitung'
  info.textContent=(id==='ac'?'Für alle drei Kaliber · 25 / 40 / 105 mm':id==='predator'?'Für beide Flugrouten und den Boost':
   flotte87[id]?flotte87[id].modi.filter(m=>!m.dienst).map(m=>m.name.split(' · ')[0]).join(' / '):
   'Für alle '+reihen[id].name+' im Einsatz · Reichweite AUTO / HAND')+
   (pause?' · '+credits(h.geld):' · Kauf in der Wellenpause')
  liste.replaceChildren()
  for(const [n,name] of ['Feuerrate','Schaden',dachtypen[id]?'Reichweite & Radius':'Wirkungsradius'].entries()){
   const zeile=document.createElement('div'),daten=document.createElement('div'),titel=document.createElement('strong')
   const grad=stufe(h,id,n),prozent=schritte[n],preis=ausbaupreis(h,id,n),taste=document.createElement('button')
   titel.textContent=name+' · '+grad+'/3 · +'+grad*prozent+' %'
   daten.append(titel,wert(id,n,1+grad*prozent/100))
   if(preis){
    const weiter=document.createElement('small')
    weiter.textContent='→ '+wert(id,n,1+(grad+1)*prozent/100)
    daten.append(weiter)
   }
   taste.textContent=preis?'+'+prozent+' % · '+credits(preis):'Maximum'
   taste.disabled=!preis||!pause||h.geld<preis
   taste.setAttribute('aria-label',name+' · '+taste.textContent)
   taste.onclick=()=>{
    if(wahl.value!==id||stufe(h,id,n)!==grad||!verbessern(state(),id,n))return
    sound(emit,'hofStufe86')
    antwort(reihen[id].name+' · '+name+' '+(grad+1)+'/3 · −'+credits(preis))
   }
   zeile.append(daten,taste)
   liste.append(zeile)
  }
 }
 wahl.onchange=()=>zeigen()
 return zeigen
}
