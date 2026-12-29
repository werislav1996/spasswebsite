import {laufDelta,aufsatzLaenge,festerVorsprung} from './arms-punkte.js'
import {shotNoise,knallFaktor} from './schussknall.js'
import {schussweite} from './swiss-schall.js'
import {sdModelle} from './werkstatt-sd.js'
// Dieselben Werte und Einheiten für das Datenblatt und beide Vergleichsspalten.
import {GUNS,makeGun,applyDefault,weaponSpec,variantFor} from './weapons.js'
import {schussbild} from './streuung.js'
import {vorfuehrung,hz} from './werkstatt-probe.js'

const zahl=n=>String(Math.round(n*100)/100).replace('.',',')
const ms=n=>Math.round(n*1000)+' ms'
function daten(g,spec){
 const werte={}
 if(g.id==='flare')werte.Leuchtzeit='7,25 s'
 else werte.Direktschaden=(spec.pellets>1?spec.pellets+' × ':'')+zahl(spec.bodyDamage??spec.damage)
 if(g.id!=='bar')werte.Kapazität=(g.ksg||g.akimbo?'2 × ':'')+zahl(spec.cap)
 werte.Reichweite=zahl(spec.range)+' m'
 if(g.id!=='bar'){
  const probe={t:10,p:{yaw:0,pitch:0,speed:0,ground:true},w:{slots:[g],slot:0,aim:0,last:-10}}
  const radius=Math.tan(schussbild(probe,g,spec).kreis.radius)*1200
  werte.Rückstoss=zahl(spec.kick)+'°'
  werte['90 % · Hüfte, 12 m']=zahl(radius)+' cm'
  werte.Anschlag=ms(spec.ads)
 }
 if(sdModelle[g.id]){
  const a={...g,load:g.selected,silent:g.silencer||g.selected==='soft'}
  const delta=laufDelta(g)+aufsatzLaenge(g)+festerVorsprung(g.variant)
  werte['Front zur Serie']=(delta>0?'+':'')+zahl(delta/10)+' cm'
  werte['Knall · Hauptspiel']=zahl(shotNoise(a).report)+' m'
  werte['Knall · Kampagne']=zahl(schussweite(g.id,a.silent)*knallFaktor(a))+' m'
 }
 werte.Takt=ms(spec.rate)
 return werte
}

export function printStats(id,spec,g){
 const serie=daten(makeGun(id),GUNS[id])
 return Object.entries(daten(g,spec)).map(([name,wert])=>{
  const vorher=serie[name]===wert?'':'<del>'+serie[name]+'</del> '
  return '<div><dt>'+name+'</dt><dd>'+vorher+wert+'</dd></div>'
 }).join('')
}

export function vergleichsdaten(id,w){
 const g=makeGun(id)
 applyDefault(w,g)
 const spec=weaponSpec(w,g),werte=daten({...g,variant:variantFor(w,g)},spec)
 if(id!=='bar'){
  // Erster Simulationstakt der Werkstattprobe, ohne Vor- und Nachlauf.
  const profil={...w.mods[id],variant:variantFor(w,g)||''}
  const plan=vorfuehrung(g,profil,'reload').zeige(1/hz).w.reload
  if(plan)werte['Nachladen · leer']=zahl(plan.duration)+' s'
 }
 return {name:spec.name,werte}
}

export function vergleich(el,ids){
 const auswahl=el('Other'),box=el('Compare'),tabelle=el('Table')
 for(const id of ids)auswahl.add(new Option(GUNS[id].name,id))
 let modell,profil
 function zeichnen(){
  if(!box.open||!modell)return
  const a=vergleichsdaten(modell,profil),b=vergleichsdaten(auswahl.value,profil)
  const namen=new Set([...Object.keys(a.werte),...Object.keys(b.werte)])
  tabelle.replaceChildren()
  const kopf=tabelle.createTHead().insertRow()
  for(const text of ['Spielwerte',a.name,b.name]){
   const th=document.createElement('th')
   th.scope='col';th.textContent=text;kopf.append(th)
  }
  const body=tabelle.createTBody()
  for(const name of namen){
   const zeile=body.insertRow(),th=document.createElement('th')
   th.scope='row';th.textContent=name;zeile.append(th)
   for(const q of [a,b])zeile.insertCell().textContent=q.werte[name]??'–'
  }
 }
 auswahl.onchange=box.ontoggle=zeichnen
 return (id,w)=>{
  const bisher=auswahl.value
  if(modell!==id){
   for(const option of auswahl.options)option.disabled=option.value===id
   auswahl.value=bisher===id?(modell||ids.find(k=>k!==id)):bisher
  }
  modell=id;profil=w
  zeichnen()
 }
}
