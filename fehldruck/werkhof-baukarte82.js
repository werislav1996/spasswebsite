import {reichweite} from './werkhof-upgrades.js'
import {amDach,dachplatz,dachtypen,sockel,dachlimit} from './werkhof-dach.js'
import {bezirke84,zentrum85,rabatt86,anzahl85,kapazitaet85,imBesitz} from './werkhof-felder85.js'
import {sparten87} from './werkhof-sparten87.js'
import {sound} from './space.js'
import {neupreis} from './werkhof-posten84.js'
import {hqStufe,platzLimit,bauPause,module82,bauplan,bauen,richtung,preisAlle,serviceKosten87,alleAuffüllen} from './werkhof-basis82.js'
import {bauEtagen88,aufbau88} from './werkhof-hqbau84.js'
import {startEgo83} from './werkhof-ego83.js'
import {buche,credits} from './werkhof-kasse.js'

export const etagen=['EG','1. OG','2. OG','Dach',...aufbau88.map(q=>q.name)]
export const stock=y=>bauEtagen88.findLastIndex(h=>y>=h-1.9)
export const zoom=y=>y?9:4
export const bauMenü=`
 <div id="hofEtagen" role="group" aria-label="Stockwerk">
  ${etagen.slice(0,4).map(t=>'<button>'+t+'</button>').join('')}
 </div>
 <div id="hofBauplan">
  <select id="hofAufbau88" aria-label="Obere Verteidigungsebenen" hidden>
   <option value="0">Weitere Etagen</option>
   ${aufbau88.map((q,i)=>'<option value="'+(i+4)+'">'+q.name+' · '+Math.round(q.y)+' m</option>').join('')}
  </select>
  <select id="hofGebiet85" aria-label="Baufeld wählen" hidden>
   <option value="">HQ</option>
   ${bezirke84.map(r=>'<option value="'+r.id+'">'+r.name+'</option>').join('')}
  </select>
  <button id="hofBauen" aria-pressed="false">Bauen</button>
  <button id="hofDachBauen">Dachgeschütze</button>
  <div id="hofFilter87" hidden>
   <select id="hofBausparte87" aria-label="Postenkategorie">
    <option value="">Alle Kategorien</option><option value="stern">★ Favoriten</option>
    ${Object.keys(sparten87).map(k=>'<option>'+k+'</option>').join('')}
   </select>
   <button id="hofStern87" aria-label="Favorit" aria-pressed="false">☆</button>
   <label><input type="checkbox" id="hofFrei87"> Nur freigeschaltete Posten</label>
  </div>
  <div id="hofWerkzeug" hidden>
   <div id="hofSchnell88"></div>
   <select aria-label="Posten wählen">
    ${Object.entries(module82).map(([k,q])=>'<option value="'+k+'">'+q.name+' · '+credits(q.preis)+'</option>').join('')}
    <option value="upgrade">Posten aufrüsten</option>
    <option value="service">Posten auffüllen</option>
    <option value="drehen">Posten drehen</option>
    <option value="versetzen">Posten versetzen</option>
    <option value="verkauf">Posten verkaufen</option>
   </select>
   <div id="hofSockel" hidden>
    <small></small>
    <div role="group" aria-label="Dachplatz wählen">${sockel.map(p=>'<button title="'+p.name+'">'+p.name+'</button>').join('')}</div>
   </div>
   <p></p><output aria-live="polite"></output>
   <button id="hofAufstellen">Aufstellen</button>
   <label><input type="checkbox" id="hofSerie88"> Mit jedem Kartenklick bauen</label>
   <div class="werkzeug83">
    <button id="hofDrehen83">Drehen</button>
    <button id="hofEgo83">Vor Ort</button>
   </div>
   <button id="hofService83">Alle versorgen</button>
  </div>
 </div>`

export function baukarte(dialog,state,breite,hoehe,wechsel,schliessen,emit=()=>{}){
 const el=sel=>dialog.querySelector(sel)
 const modus=el('#hofBauen'),werkzeug=el('#hofWerkzeug'),aktion=el('#hofAufstellen'),wahl=el('#hofWerkzeug select')
 const karte=el('canvas'),ebenen=el('#hofEtagen'),aufbau=el('#hofAufbau88')
 const stocktasten=[...ebenen.querySelectorAll('button')]
 const drehen=el('#hofDrehen83'),ego=el('#hofEgo83'),service=el('#hofService83')
 const dach=el('#hofDachBauen'),plätze=el('#hofSockel')
 const tasten=[...plätze.querySelectorAll('button')]
 const gebiet=el('#hofGebiet85')
 const filter=el('#hofFilter87'),sparte=el('#hofBausparte87'),frei=el('#hofFrei87'),stern=el('#hofStern87')
 const optionen=[...wahl.options],speicher='werkhof-favoriten87'
 let favoriten=new Set(),liste
 try{
  const arten=JSON.parse(localStorage.getItem(speicher))
  if(Array.isArray(arten))favoriten=new Set(arten.filter(a=>Object.hasOwn(module82,a)))
 }catch{}
 stern.onclick=()=>{
  const art=wahl.value
  if(!module82[art])return
  if(favoriten.has(art))favoriten.delete(art)
  else favoriten.add(art)
  try{localStorage.setItem(speicher,JSON.stringify([...favoriten]))}catch{}
  liste=null;wechsel(true)
 }
 function dachwahl(){
  aktiv=true;zentrum=zentrum85;gebiet.value='';ebene=3
  punkt={...sockel[1]};yaw=0;meldung='';ursprung=null
 }
 dach.onclick=()=>{
  if(!bauPause(state()))return
  sparte.value='Dachgeschütze'
  dachwahl()
  katalog(state().hof)
  wahl.value='tacker'
  wechsel(true);wahl.focus()
  if(innerHeight<560)wahl.scrollIntoView({block:'start'})
 }
 tasten.forEach((b,i)=>b.onclick=()=>{
  punkt={...sockel[i]};yaw=punkt.yaw;meldung='';wechsel(true)
 })
 sparte.onchange=frei.onchange=()=>{
  if(sparte.value==='Dachgeschütze')dachwahl()
  meldung='';ursprung=null;wechsel(true)
 }
 function katalog(h){
  const stufe=hqStufe(h),auswahl=sparte.value,key=auswahl+':'+frei.checked+':'+stufe
  if(liste!==key){
   const vor=wahl.value
   const treffer=optionen.filter(opt=>{
    const m=module82[opt.value]
    if(!m)return true
    if(frei.checked&&m.ab>stufe)return false
    return !auswahl||(auswahl==='stern'?favoriten.has(opt.value):sparten87[auswahl].includes(opt.value))
   })
   wahl.replaceChildren(...treffer)
   if(treffer.some(o=>o.value===vor))wahl.value=vor
   if(!treffer.some(o=>module82[o.value])){
    meldung=auswahl==='stern'?'Markiere zuerst einen Posten mit ☆.':'Noch keine Freigabe in dieser Kategorie.'
   }
   const schnell=el('#hofSchnell88')
   schnell.replaceChildren()
   for(const id of [...favoriten].slice(0,6)){
    const q=module82[id],b=document.createElement('button')
    b.textContent=q.kurz||q.name;b.title=credits(neupreis(h,q));b.disabled=q.ab>stufe
    b.onclick=()=>{
     sparte.value='';frei.checked=false;liste=null;katalog(h);wahl.value=id;wahl.onchange()
    }
    schnell.append(b)
   }
   liste=key
  }
  stern.disabled=!module82[wahl.value]
  const aktiv=favoriten.has(wahl.value)
  stern.setAttribute('aria-pressed',aktiv)
  stern.textContent=aktiv?'★':'☆'
  stern.title=aktiv?'Aus Favoriten entfernen':'Zu Favoriten hinzufügen'
 }
 let zentrum=zentrum85
 function auswählen(id){
  zentrum=bezirke84[id]||zentrum85
  gebiet.value=String(zentrum.id??'')
  ebene=0;punkt=null;ursprung=null;meldung=''
  wechsel(true)
 }
 gebiet.onchange=()=>auswählen(gebiet.value)
 let aktiv=false,punkt=null,ebene=0,meldung='',ursprung=null,yaw=0
 function zurück(){
  if(sparte.value==='Dachgeschütze'){sparte.value='';liste=null}
  zentrum=zentrum85;gebiet.value='';aktiv=false;el('#hofSerie88').checked=false;punkt=null;ebene=0;meldung='';ursprung=null;yaw=0
 }
 for(const [i,b] of stocktasten.entries()){
  b.onclick=()=>{ebene=i;punkt=null;meldung='';wechsel(true)}
 }
 aufbau.onchange=()=>{ebene=+aufbau.value;punkt=null;meldung='';wechsel(true)}
 modus.onclick=()=>{
  aktiv=!aktiv;punkt=null;meldung='';ursprung=null;wechsel(true)
 }
 wahl.onchange=()=>{
  if(Object.hasOwn(dachtypen,wahl.value)&&!dachplatz(punkt))dachwahl()
  meldung='';ursprung=null;wechsel(true)
 }
 drehen.onclick=()=>{
  yaw=richtung(yaw+Math.PI/2)
  if(punkt)punkt.yaw=yaw
  meldung='';wechsel(true)
 }
 ego.onclick=()=>{
  if(aktiv&&schliessen&&startEgo83(state(),wahl.value,yaw))schliessen()
 }
 service.onclick=()=>{
  const s=state(),h=s.hof,n=preisAlle(h.versorgung,h)
  if(!aktiv||!bauPause(s)||!n||!buche(h,-n,'Alle Posten versorgen','abwehr',null,serviceKosten87(h.versorgung,h)))return
  alleAuffüllen(h);h.montage83={ab:h.zeit}
  meldung='Alle versorgt · −'+credits(n);wechsel(true)
 }
 aktion.onclick=()=>{
  if(!aktiv)return
  const s=state(),art=wahl.value
  if(art==='versetzen'&&!ursprung){
   const plan=bauplan(s,art,punkt)
   if(!plan.alt)return
   ursprung=plan.alt
   yaw=ursprung.grundwinkel??0
   meldung='Neuen Ort wählen'
  }else{
   if(!bauen(s,art,punkt,ursprung))return
   if(art==='upgrade')sound(emit,'hofStufe86')
   meldung=({upgrade:'Aufgerüstet',verkauf:'Verkauft',service:'Versorgt',versetzen:'Versetzt',drehen:'Gedreht'})[art]||'Aufgestellt'
   ursprung=null
   if(Object.hasOwn(dachtypen,art))meldung=dachtypen[art].name+' · '+dachplatz(punkt).name+' · AUTO ab Wellenstart. Übernehmen vor Ort oder unter Leitstelle → Posten.'
  }
  punkt=null;wechsel(true)
 }
 function markiere(x,z,rasten=true){
  const platz=rasten&&!plätze.hidden&&sockel.find(q=>Math.hypot(q.x-x,q.z-z)<2.2)
  if(platz)yaw=platz.yaw
  punkt=platz?{...platz}:{x:Math.round(x),z:Math.round(z),y:bauEtagen88[ebene],yaw}
  meldung='';wechsel(true)
 }
 karte.onclick=e=>{
  if(!aktiv)return
  // Der Canvas wird auch im Hochformat per object-fit eingepasst.
  // Klicks im seitlichen Leerraum liegen ausserhalb des Baufelds.
  const r=karte.getBoundingClientRect(),f=zoom(bauEtagen88[ebene])
  const faktor=f*Math.min(karte.clientWidth/breite,karte.clientHeight/hoehe)
  const x=(e.clientX-r.x-r.width/2)/faktor,z=(e.clientY-r.y-r.height/2)/faktor
  if(Math.abs(x)*f>breite/2||Math.abs(z)*f>hoehe/2)return
  markiere(x+zentrum.x,z+zentrum.z)
  if(el('#hofSerie88').checked&&module82[wahl.value]&&!aktion.disabled)aktion.click()
 }
 karte.onkeydown=e=>{
  if(!aktiv)return
  const schritt={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(!schritt)return
  e.preventDefault();e.stopPropagation()
  const x=(punkt?.x??zentrum.x)+schritt[0],z=(punkt?.z??zentrum.z)+schritt[1]
  if(Math.abs(x-zentrum.x)<=breite/(2*zoom(bauEtagen88[ebene]))&&Math.abs(z-zentrum.z)<=hoehe/(2*zoom(bauEtagen88[ebene])))markiere(x,z,false)
 }
 function zeichnen(s,nah){
  if(!nah)zurück()
  const h=s.hof,v=h.versorgung,id=zentrum.id,anzahl=anzahl85(v,id),erlaubt=bauPause(s)
  const limit=id===undefined?platzLimit(h):kapazitaet85(v,id)
  gebiet.hidden=!nah
  for(const r of bezirke84){
   const opt=gebiet.options[r.id+1]
   opt.textContent=r.k+' · '+r.name+(imBesitz(h,r)?' · '+anzahl85(v,r.id)+'/'+kapazitaet85(v,r.id):' · Gesperrt')
   opt.disabled=!imBesitz(h,r)
  }
  ebenen.hidden=!nah||id!==undefined
  aufbau.hidden=ebenen.hidden||h.maxHp<40000
  for(const [j,f] of aufbau88.entries())aufbau.options[j+1].disabled=f.hp>h.maxHp
  aufbau.value=String(ebene>=4?ebene:0)
  for(const [i,b] of stocktasten.entries())b.setAttribute('aria-pressed',ebene===i)
  dach.hidden=!erlaubt
  const belegt=(v.bauten||[]).filter(amDach).length
  dach.textContent='Dachgeschütze · '+belegt+'/'+dachlimit
  modus.disabled=!erlaubt
  modus.textContent=erlaubt?(aktiv?'Bau beenden':'Bauen')+' · '+anzahl+'/'+limit:h.luft?'Zum Bauen Luftbild verlassen':'Bauen in der Wellenpause'
  modus.setAttribute('aria-pressed',aktiv)
  filter.hidden=werkzeug.hidden=!aktiv
  karte.tabIndex=aktiv?0:-1
  karte.classList.toggle('bauen',aktiv)
  if(!aktiv)return {zentrum,y:bauEtagen88[ebene]}
  katalog(h)
  for(const opt of wahl.options){
   const m=module82[opt.value]
   if(!m)continue
   const aktiv=m.ab>hqStufe(h)?'ab HQ '+m.ab:opt.value==='generator'&&h.maxHp>=3000&&!h.netzDefekt84&&!h.plan?.totalausfall85?'Notstrom aktiv':''
   const text=(m.kurz||m.name)+' · '+(aktiv||credits(neupreis(h,m)))
   if(opt.textContent!==text)opt.textContent=text
  }
  const art=wahl.value,plan=bauplan(s,art,punkt,ursprung),b=plan.teil,q=b&&module82[b.art]
  const info={
   upgrade:'Bis Stufe 3 · erhöht Vorrat oder Halt und verbessert die Wirkung.',service:'Kosten je nach Verbrauch.',verkauf:'Rückzahlung bis 50 % je nach Restvorrat.',
   drehen:'Dreht einen vorhandenen Posten um 90°.',versetzen:ursprung?'Ziel auf der gewünschten Etage wählen.':'Erst Posten markieren, dann neuen Ort wählen.'
  }
  const gesetzt=module82[art]
  const dachbau=gesetzt?.dach||amDach(ursprung)
  plätze.hidden=ebene!==3||id!==undefined||!(dachbau||!gesetzt)
  if(!plätze.hidden){
   plätze.querySelector('small').textContent=(dachplatz(punkt)?.name||'Platz wählen')+(dachbau?' · Schussfeld in Türkis':'')
   tasten.forEach((taste,i)=>{
    const p=sockel[i],alt=(v.bauten||[]).find(q=>q!==ursprung&&q.y===p.y&&Math.hypot(q.x-p.x,q.z-p.z)<2.3)
    taste.textContent=p.id+(alt?' •':'')
    taste.title=p.name+(alt?' · '+module82[alt.art].name:'')
    taste.setAttribute('aria-label',taste.title)
    taste.setAttribute('aria-pressed',dachplatz(punkt)===p)
   })
  }
  const blockiert=gesetzt?.ab>hqStufe(h)?'Verfügbar ab HQ-Stufe '+gesetzt.ab+'. ':
   art==='generator'&&h.maxHp>=3000&&!h.netzDefekt84&&!h.plan?.totalausfall85?'Notstrom aktiv. Ersatz nur bei Defekt. ':''
  let beschreibung=gesetzt?.info
  if(gesetzt?.dach){
   const meter=r=>(r*reichweite(h,art)).toLocaleString('de-CH',{maximumFractionDigits:2})+' m'
   beschreibung=meter(gesetzt.radius)+' AUTO · '+meter(gesetzt.hand)+' von Hand · '+gesetzt.info
  }
  el('#hofWerkzeug p').textContent=gesetzt?(gesetzt.kurz?gesetzt.name+' · '+credits(neupreis(h,gesetzt))+' · ':'')+blockiert+(h.rabatt84?'Depot −'+rabatt86(h)+' % · ':'')+beschreibung:info[art]
  const bestand=b&&!module82[art]?q.name+' · Stufe '+(b.stufe86||1)+' · '+Math.ceil(b.rest)+' '+q.einheit+' · ':''
  el('#hofWerkzeug output').textContent=bestand+(meldung||plan.sperre||'Danach '+credits(h.geld-plan.preis))
  const verb=({upgrade:'Aufrüsten',service:'Auffüllen',verkauf:'Verkaufen',versetzen:ursprung?'Versetzen':'Posten wählen',drehen:'Drehen'})[art]||'Aufstellen'
  aktion.disabled=!!plan.sperre
  aktion.textContent=verb+(plan.preis?' · '+(plan.preis<0?'+':'')+credits(Math.abs(plan.preis)):'')
  drehen.hidden=!(module82[art]||ursprung)
  drehen.textContent='↻ '+(yaw===0?'Nord':yaw===Math.PI?'Süd':yaw>0?'Ost':'West')
  ego.hidden=!module82[art];ego.disabled=!!blockiert
  ego.textContent='Ego-Bau'
  const n=preisAlle(h.versorgung,h)
  service.disabled=!n||h.geld<n
  service.textContent=n?'Alle versorgen · '+credits(n):'Alle versorgt'
  return {zentrum,y:bauEtagen88[ebene],punkt:b||punkt,radius:q?.radius||0,frei:!plan.sperre,sockel:!plätze.hidden}
 }
 return {zeichnen,zurück,auswählen(id){aktiv=true;auswählen(id)}}
}
