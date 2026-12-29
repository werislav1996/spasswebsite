import {bauLimit,bauPause,module82,bauplan,bauen} from './werkhof-basis82.js'
import {hqEtagen} from './werkhof-plan.js'
import {credits} from './werkhof-kasse.js'

export const etagen=['EG','1. OG','2. OG','Dach']
export const stock=y=>hqEtagen.findLastIndex(h=>y>=h-1.9)
export const zoom=y=>y?9:4
export const bauMenü=`
 <div id="hofEtagen" role="group" aria-label="Stockwerk">
  ${etagen.map(t=>'<button>'+t+'</button>').join('')}
 </div>
 <div id="hofBauplan">
  <button id="hofBauen" aria-pressed="false">Bauen</button>
  <div id="hofWerkzeug" hidden>
   <select aria-label="Posten wählen">
    ${Object.entries(module82).map(([k,q])=>'<option value="'+k+'">'+q.name+' · '+credits(q.preis)+'</option>').join('')}
    <option value="service">Posten auffüllen</option>
    <option value="abbau">Posten abbauen</option>
   </select>
   <p></p><output aria-live="polite"></output>
   <button id="hofAufstellen">Aufstellen</button>
  </div>
 </div>`

export function baukarte(dialog,state,breite,hoehe,wechsel){
 const el=sel=>dialog.querySelector(sel)
 const modus=el('#hofBauen'),werkzeug=el('#hofWerkzeug'),aktion=el('#hofAufstellen'),wahl=el('#hofWerkzeug select')
 const karte=el('canvas'),ebenen=el('#hofEtagen')
 let aktiv=false,punkt=null,ebene=0,meldung=''
 function zurück(){
  aktiv=false;punkt=null;ebene=0;meldung=''
 }
 for(const [i,b] of [...ebenen.children].entries()){
  b.onclick=()=>{ebene=i;punkt=null;meldung='';wechsel(true)}
 }
 modus.onclick=()=>{
  aktiv=!aktiv;punkt=null;meldung='';wechsel(true)
 }
 wahl.onchange=()=>{meldung='';wechsel(true)}
 aktion.onclick=()=>{
  if(!aktiv||!bauen(state(),wahl.value,punkt))return
  meldung=wahl.value==='abbau'?'Abgebaut':wahl.value==='service'?'Aufgefüllt':'Aufgestellt'
  punkt=null;wechsel(true)
 }
 function markiere(x,z){
  punkt={x:Math.round(x),z:Math.round(z),y:hqEtagen[ebene]}
  meldung='';wechsel(true)
 }
 karte.onclick=e=>{
  if(!aktiv)return
  // Der Canvas wird auch im Hochformat per object-fit eingepasst.
  // Klicks im seitlichen Leerraum liegen ausserhalb des Baufelds.
  const r=karte.getBoundingClientRect(),f=zoom(hqEtagen[ebene])
  const faktor=f*Math.min(karte.clientWidth/breite,karte.clientHeight/hoehe)
  const x=(e.clientX-r.x-r.width/2)/faktor,z=(e.clientY-r.y-r.height/2)/faktor
  if(Math.abs(x)*f<=breite/2&&Math.abs(z)*f<=hoehe/2)markiere(x,z+7)
 }
 karte.onkeydown=e=>{
  if(!aktiv)return
  const schritt={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(!schritt)return
  e.preventDefault();e.stopPropagation()
  const x=(punkt?.x??0)+schritt[0],z=(punkt?.z??7)+schritt[1]
  if(Math.abs(x)<=breite/(2*zoom(hqEtagen[ebene]))&&Math.abs(z-7)<=hoehe/(2*zoom(hqEtagen[ebene])))markiere(x,z)
 }
 function zeichnen(s,nah){
  if(!nah)zurück()
  const h=s.hof,anzahl=h.versorgung.bauten?.length||0,erlaubt=bauPause(s)
  ebenen.hidden=!nah
  for(const [i,b] of [...ebenen.children].entries())b.setAttribute('aria-pressed',ebene===i)
  modus.disabled=!erlaubt
  modus.textContent=erlaubt?(aktiv?'Bau beenden':'Bauen')+' · '+anzahl+'/'+bauLimit:h.luft?'Zum Bauen Luftbild verlassen':'Bauen in der Wellenpause'
  modus.setAttribute('aria-pressed',aktiv)
  werkzeug.hidden=!aktiv
  karte.tabIndex=aktiv?0:-1
  karte.classList.toggle('bauen',aktiv)
  if(!aktiv)return {y:hqEtagen[ebene]}
  const art=wahl.value,plan=bauplan(s,art,punkt),b=plan.teil,q=b&&module82[b.art]
  el('#hofWerkzeug p').textContent=module82[art]?.info||(art==='service'?'Kosten je nach Verbrauch.':'Bauplatz freigeben. Keine Rückzahlung.')
  const bestand=b&&!module82[art]?q.name+' · '+Math.ceil(b.rest)+' '+q.einheit+' · ':''
  el('#hofWerkzeug output').textContent=bestand+(meldung||plan.sperre||'Danach '+credits(h.geld-plan.preis))
  aktion.disabled=!!plan.sperre
  aktion.textContent=(art==='abbau'?'Abbauen':art==='service'?'Auffüllen':'Aufstellen')+(plan.preis?' · '+credits(plan.preis):'')
  return {y:hqEtagen[ebene],punkt:b||punkt,radius:q?.radius||0,frei:!plan.sperre}
 }
 return {zeichnen,zurück}
}
