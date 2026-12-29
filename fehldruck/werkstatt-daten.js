import {elektromagnet} from './technik138.js'
import {breite50} from './teile50.js'
import {ladeDauer138,kuehlDauer138,raupe138} from './arsenal138.js'
import {funk136,zug136} from './arsenal136.js'
import {laufDelta,aufsatzLaenge,festerVorsprung} from './arms-punkte.js'
import {shotNoise,knallFaktor} from './schussknall.js'
import {schussweite} from './swiss-schall.js'
import {sdModelle} from './werkstatt-sd.js'
import {festeMündung,muendungen} from './werkstatt-teile.js'
import {groups,muendungsText} from './ausruestung.js'
import {loadName,roundsOf} from './munition.js'
import {laeufe128,zwilling128} from './mechanik128.js'
import {unterName} from './unterlauf.js'
import {entwurf} from './werkstatt-vorschlag.js'
// Dieselben Werte und Einheiten für das Datenblatt und beide Vergleichsspalten.
import {GUNS,makeGun,applyDefault,weaponSpec,variantFor,werkstattTakt,hauptPatrone,loadedSpec} from './weapons.js'
import {schussbild} from './streuung.js'
import {vorfuehrung,hz} from './werkstatt-probe.js'

const zahl=n=>String(Math.round(n*100)/100).replace('.',',')
const ms=n=>Math.round(n*1000)+' ms'
// Eine Auslösung einer Hand. Eine Salve besteht aus mehreren Auslösungen,
// ein Doppelschuss dagegen kann zwei unterschiedliche Ladungen enthalten.
function ladungen(g){
 if(zwilling128(g.id)){
  const aktiv=laeufe128(g)
  if(aktiv.length)return aktiv.map(l=>l.load)
 }
 if(g.id==='double'&&g.fireMode==='both'&&g.mag>=2)return roundsOf(g).slice(0,2)
 return [hauptPatrone({variant:g.variant},g)]
}
function direktschaden(g,spec,sorten){
 if(g.id==='gotthard')return elektromagnet(spec.damage,0)+'–'+elektromagnet(spec.damage,1)
 const wert=a=>a.bodyDamage??a.damage
 const text=(n,d)=>(n>1?n+' × ':'')+zahl(d)
 const n=spec.pellets,d=wert(spec)
 if(sorten.length===1)return text(n,d)
 const zweite=loadedSpec(g.id,g.variant,sorten[1]),m=zweite.pellets,e=wert(zweite)
 const anteile=d===e?text(n+m,d):text(n,d)+' + '+text(m,e)
 return anteile+' = '+zahl(n*d+m*e)
}
function daten(g,spec){
 const werte={},sorten=ladungen(g)
 if(g.id==='alpenblick'){
  werte.Takt=ms(werkstattTakt(g,spec))
  werte.Erfassung=ms(g.zubehoer==='ziel'?.65:1)
  werte.Kontrast=g.beschlag==='filter'?'Verstärkt':'Normal'
  werte.Einsätze=zahl(spec.cap)
  werte.Anschlag=ms(spec.ads)
  const delta=laufDelta(g)
  werte['Front zur Serie']=(delta>0?'+':'')+zahl(delta/10)+' cm'
  werte.Reichweite=zahl(spec.range)+' m'
  return werte
 }
 if(g.id==='steinwaechter'){
  werte.Sensor=(g.zubehoer==='sensor'?45:30)+' m'
  werte.Stativ=(g.beschlag==='stand'?145:95)+' TP'
 }
 if(g.id==='metalstorm'){
  werte.Salvenpause=ms(g.beschlag==='kuehler'?.23:.35)
  werte.Schussfolge='1 / 3 / 6'
 }
 if(g.id==='gletscher')werte.Strahlbreite=String(breite50(g)).replace('.',',')+' m'
 if(g.id==='murmeltier'){
  const {limit,radius,panzer,vorrat}=raupe138(g,g.selected)
  werte.Takt=ms(werkstattTakt(g,spec))
  werte.Funkradius=radius+' m'
  werte.Einsatzzeit=limit+' s'
  werte.Rumpf=panzer+' TP'
  werte.Modulvorrat=vorrat+' Schuss'
  return werte
 }
 if(g.id==='gotthard'){
  werte.Vollladung=ms(ladeDauer138(g))
  werte.Abkühlpause=ms(kuehlDauer138(g))
 }
 if(g.id==='gaemse'){
  const {weite,tempo}=zug136(g)
  werte.Takt=ms(werkstattTakt(g,spec))
  werte.Seillänge=weite+' m'
  werte.Seilzug=tempo+' m/s'
  return werte
 }
 if(g.id==='hornisse'){
  const {limit,radius}=funk136(g)
  werte.Takt=ms(werkstattTakt(g,spec))
  werte.Flugradius=radius+' m'
  werte.Flugzeit=limit+' s'
  return werte
 }
 if(g.id==='flare')werte.Leuchtzeit='7,25 s'
 else werte.Direktschaden=direktschaden(g,spec,sorten)
 if(g.id==='snake'||g.id==='af2011')werte.Kapazität=(g.akimbo?'4 × ':'2 × ')+zahl(spec.cap/2)
 else if(g.id!=='bar')werte.Kapazität=(g.ksg||g.akimbo?'2 × ':'')+zahl(spec.cap)
 werte.Reichweite=zahl(spec.range)+' m'
 if(g.id!=='bar'){
  const probe={t:10,p:{yaw:0,pitch:0,speed:0,ground:true},w:{slots:[g],slot:0,aim:0,last:-10}}
  const radius=Math.tan(schussbild(probe,g,spec).kreis.radius)*1200
  werte.Rückstoss=zahl(spec.kick)+'°'
  werte['90 % · Hüfte, 12 m']=zahl(radius)+' cm'
  werte.Anschlag=ms(spec.ads)
 }
 // Auch vor der Freischaltung im Kit braucht der Vergleich die Serienwerte.
 if(sdModelle[g.id]||!festeMündung(g.id)&&muendungen(g.id).includes('suppressor')){
  // Die Magazine der Snake dürfen die Hauptmunition übersteuern.
  // Bei zwei gleichzeitigen Knallen reicht der lautere am weitesten.
  const knall=sorten.map(load=>({...g,load,silent:g.silencer||load==='soft'}))
  const delta=laufDelta(g)+aufsatzLaenge(g)+festerVorsprung(g.variant)
  werte['Front zur Serie']=(delta>0?'+':'')+zahl(delta/10)+' cm'
  werte['Knall · Hauptspiel']=zahl(Math.max(...knall.map(a=>shotNoise(a).report)))+' m'
  werte['Knall · Kampagne']=zahl(Math.max(...knall.map(a=>schussweite(g.id,a.silent)*knallFaktor(a))))+' m'
 }
 werte.Takt=ms(werkstattTakt(g,spec))
 return werte
}

export function printStats(id,spec,g){
 // Seriengriffe, Schäfte und Stützen wirken schon ohne eigenen Umbau.
 const w={mods:{}},original=applyDefault(w,makeGun(id))
 const serie=daten(original,weaponSpec(w,original))
 return Object.entries(daten(g,spec)).map(([name,wert])=>{
  const vorher=serie[name]===wert?'':'<del>'+serie[name]+'</del> '
  return '<div><dt>'+name+'</dt><dd>'+vorher+wert+'</dd></div>'
 }).join('')
}

export function vergleichsdaten(id,w){
 const g=makeGun(id)
 applyDefault(w,g)
 const variant=variantFor(w,g),spec=weaponSpec(w,g),werte=daten({...g,variant},spec)
 if(id!=='bar'){
  // Erster Simulationstakt der Werkstattprobe, ohne Vor- und Nachlauf.
  const profil={...w.mods[id],variant:variant||''}
  const plan=vorfuehrung(g,profil,'reload').zeige(1/hz).w.reload
  if(plan)werte['Nachladen · leer']=zahl(plan.duration)+' s'
 }
 // Nur abgeleitete Texte behalten. Auch eine geerbte Variante, Munition
 // und rein sichtbares Zubehör gehören zum gemerkten Stand.
 const teile={variant:['Modell',spec.name]}
 if(g.selected)teile.load=['Hauptmunition',loadName(id,g.selected)]
 if(g.under)teile.underLoad=['Unterlaufmunition',unterName(g,g.under.selected)]
 for(const {key,label,options} of groups(g,variant)){
  const wahl=options.find(o=>o.value===g[key])
  if(wahl)teile[key]=[key==='muzzle'?'Mündung':label,wahl.label]
 }
 const fest=muendungsText(id,variant)
 if(fest)teile.muzzle=['Mündung',fest]
 return {name:spec.name,werte,teile}
}

export function vergleichsvorlage(id,wahl){
 const art=wahl==='klassisch'?false:wahl==='modern'?true:wahl
 return vergleichsdaten(id,{mods:{[id]:entwurf(id,null,art)}})
}

export function teileUnterschiede(a,b){
 const zeilen=[]
 for(const k of new Set([...Object.keys(a.teile),...Object.keys(b.teile)])){
  const links=a.teile[k],rechts=b.teile[k]
  if(links?.[1]!==rechts?.[1])zeilen.push([links?.[0]??rechts[0],links?.[1],rechts?.[1]])
 }
 return zeilen
}

export function vergleich(el,ids){
 const auswahl=el('Other'),box=el('Compare'),tabelle=el('Table')
 const vorlage=el('Build'),merken=el('Pin'),loesen=el('Unpin'),gemerkt=new Map()
 const modelle=el('CompareModels'),umbauten=el('CompareBuilds')
 for(const id of ids)auswahl.add(new Option(GUNS[id].name,id))
 let modell,profil,gleichesModell=false
 function referenz(wahl){
  const vorhanden=gemerkt.has(modell)
  vorlage.querySelector('[value="gemerkt"]').disabled=!vorhanden
  vorlage.value=wahl
  merken.textContent=vorhanden?'A durch aktuellen Umbau ersetzen':'Aktuellen Umbau als A merken'
  loesen.hidden=!vorhanden
 }
 function modus(gleich){
  gleichesModell=gleich
  modelle.setAttribute('aria-pressed',String(!gleich))
  umbauten.setAttribute('aria-pressed',String(gleich))
  el('OtherLabel').hidden=gleich
  el('Builds').hidden=!gleich
  zeichnen()
 }
 function zeichnen(){
  if(!box.open||!modell)return
  const aktuell=vergleichsdaten(modell,profil)
  const a=gleichesModell?(vorlage.value==='gemerkt'?gemerkt.get(modell):vergleichsvorlage(modell,vorlage.value)):aktuell
  const b=gleichesModell?aktuell:vergleichsdaten(auswahl.value,profil)
  const teile=gleichesModell?teileUnterschiede(a,b):[]
  tabelle.replaceChildren()
  const kopf=tabelle.createTHead().insertRow()
  const titel=gleichesModell?['Umbau','A · '+vorlage.selectedOptions[0].textContent,'B · Aktuell']:['Spielwerte',a.name,b.name]
  for(const text of titel){
   const th=document.createElement('th')
   th.scope='col';th.textContent=text;kopf.append(th)
  }
  const body=tabelle.createTBody()
  function eintrag(name,links,rechts){
   const zeile=body.insertRow(),th=document.createElement('th')
   th.scope='row';th.textContent=name;zeile.append(th)
   if(gleichesModell&&links!==rechts)zeile.className='abweichung'
   for(const wert of [links,rechts])zeile.insertCell().textContent=wert??'–'
  }
  if(gleichesModell){
   el('Difference').textContent=(teile.length===0?'A und B sind identisch.':
    teile.length===1?'Ein Unterschied.':teile.length+' Unterschiede.')+' B folgt deiner Auswahl und der Vorschau.'
   for(const zeile of teile)eintrag(...zeile)
  }
  for(const name of new Set([...Object.keys(a.werte),...Object.keys(b.werte)]))eintrag(name,a.werte[name],b.werte[name])
 }
 modelle.onclick=()=>modus(false)
 umbauten.onclick=()=>modus(true)
 merken.onclick=()=>{
  gemerkt.set(modell,vergleichsdaten(modell,profil))
  referenz('gemerkt');zeichnen()
 }
 loesen.onclick=()=>{
  gemerkt.delete(modell)
  referenz(vorlage.value==='gemerkt'?'serie':vorlage.value)
  zeichnen();merken.focus({preventScroll:true})
 }
 vorlage.onchange=auswahl.onchange=box.ontoggle=zeichnen
 return (id,w)=>{
  const bisher=auswahl.value
  if(modell!==id){
   for(const option of auswahl.options)option.disabled=option.value===id
   auswahl.value=bisher===id?(modell||ids.find(k=>k!==id)):bisher
   modell=id
   referenz(gemerkt.has(id)?'gemerkt':'serie')
  }
  profil=w
  zeichnen()
 }
}
