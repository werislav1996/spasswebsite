import {module82,bauPause,hqStufe,platzLimit,maximal} from './werkhof-basis82.js'
import {modellAusbau} from './werkhof-sammel87.js'
import {vorrat86} from './werkhof-posten86.js'
import {amDach,dachlimit} from './werkhof-dach.js'
import {sparten87} from './werkhof-sparten87.js'
import {bezirke84,revier85,kapazitaet85,anzahl85} from './werkhof-felder85.js'
import {neupreis} from './werkhof-posten84.js'
import {startEgo83,werkzeuge} from './werkhof-ego83.js'
import {reichweite} from './werkhof-upgrades.js'
import {credits} from './werkhof-kasse.js'
import {eingabeart} from './eingabeart.js'

const speicher='werkhof-favoriten87'
const gruppen=Object.keys(sparten87)
const gruppe=art=>gruppen.find(k=>sparten87[k].includes(art))
const sortiert=Object.keys(module82).sort((a,b)=>{
 const x=module82[a],y=module82[b]
 return (x.ab||1)-(y.ab||1)||x.preis-y.preis||x.name.localeCompare(y.name,'de')
})
const suchwort=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
const index=new Map(sortiert.map(id=>{
 const q=module82[id]
 return [id,suchwort(q.name+' '+(q.kurz||'')+' '+gruppe(id)+' '+q.info)]
}))
function element(typ,text){
 const el=document.createElement(typ)
 el.textContent=text
 return el
}
export function baumenue(dialog,state,zurück,emit,technik,aktualisieren){
 const panel=document.createElement('section')
 panel.id='hofKatalog'
 panel.setAttribute('aria-label','Baumenü')
 panel.hidden=true
 panel.innerHTML=`
  <div class="bauKopf">
   <button id="hofBauZurueck">‹ Karte</button>
   <h2>Baumenü</h2><span id="hofPlatz"></span><strong id="hofBaugeld"></strong>
   <button id="hofBauZu" aria-label="Zurück ins Spiel">Schliessen</button>
  </div>
  <div class="bauRaster">
   <nav id="hofSparten" aria-label="Baukategorien"></nav>
   <section class="bauAuswahl" aria-label="Modellauswahl">
    <div class="bauSuche">
     <input id="hofBausuche" type="search" autocomplete="off" placeholder="Alle Modelle suchen …" aria-label="Alle Modelle suchen">
     <label><input type="checkbox" id="hofFrei87"> Freigeschaltet</label>
    </div>
    <div id="hofModelle" role="group" aria-label="Modelle"></div>
   </section>
   <section id="hofWerkzeug" aria-label="Ausgewählter Posten">
    <div id="hofBaudetails" aria-live="polite"></div>
    <div class="bauAktion">
     <label><input type="checkbox" id="hofSerie88"> Mehrfach platzieren</label>
     <button id="hofEgo83">Im Spiel platzieren</button>
    </div>
   </section>
  </div>`
 dialog.append(panel)
 const el=id=>panel.querySelector('#hof'+id)
 const nav=el('Sparten'),liste=el('Modelle'),details=el('Baudetails'),suche=el('Bausuche')
 const frei=el('Frei87'),serie=el('Serie88'),start=el('Ego83')
 const favoriten=new Set()
 try{
  const daten=JSON.parse(localStorage.getItem(speicher))
  if(Array.isArray(daten))for(const id of daten)if(index.has(id))favoriten.add(id)
 }catch{}
 let sparte='Geschütze',art,plan=[],rückkehr
 const werkzeug=id=>Object.hasOwn(werkzeuge,id)
 const arten=k=>k==='Alle'?sortiert:k==='Favoriten'?sortiert.filter(id=>favoriten.has(id)):
  k==='Bauplan'?plan:k==='Werkzeuge'?Object.keys(werkzeuge):sortiert.filter(id=>gruppe(id)===k)
 function grund(id){
  const h=state().hof,m=module82[id]
  if(!bauPause(state()))return 'Nur in der Baupause'
  if(h.fahrt84||state().pose)return 'Zuerst aussteigen'
  if(!m)return h.versorgung.bauten?.length?'':'Keine Posten gebaut'
  if(m.ab>hqStufe(h))return 'Ab HQ '+m.ab
  if(id==='generator'&&h.maxHp>=3000&&!h.netzDefekt84&&!h.plan?.totalausfall85)return 'Notstrom aktiv'
  if(m.dach&&h.versorgung.bauten.filter(amDach).length>=dachlimit)return 'Alle '+dachlimit+' Plätze belegt'
  const fehlt=neupreis(h,m)-h.geld
  return fehlt>0?'Es fehlen '+credits(fehlt):''
 }
 function auswahl(){
  const h=state().hof,m=module82[art],w=werkzeuge[art]
  details.replaceChildren()
  for(const b of liste.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.art===art)
  serie.parentElement.hidden=!m
  const sperre=art?grund(art):'Modell wählen'
  start.disabled=!!sperre
  start.textContent=sperre||(m?'Im Spiel platzieren':'Im Spiel auswählen')
  if(!art)return
  const kopf=element('div','')
  kopf.append(element('small',m?gruppe(art):'Werkzeuge'))
  if(m){
   const stern=element('button',favoriten.has(art)?'★':'☆')
   stern.id='hofStern87'
   stern.setAttribute('aria-pressed',favoriten.has(art))
   stern.setAttribute('aria-label',favoriten.has(art)?'Aus Favoriten entfernen':'Als Favorit speichern')
   stern.onclick=()=>{
    if(favoriten.has(art))favoriten.delete(art)
    else favoriten.add(art)
    try{localStorage.setItem(speicher,JSON.stringify([...favoriten]))}catch{}
    zeichnen()
    ;(el('Stern87')||nav.querySelector('[aria-pressed=true]')).focus({preventScroll:true})
   }
   kopf.append(stern)
  }
  details.append(kopf,element('h3',(m||w).name))
  if(m){
   const daten=element('dl','')
   function wert(name,wert){daten.append(element('dt',name),element('dd',wert))}
   wert(h.rabatt84?'Depotpreis':'Baukosten',credits(neupreis(h,m)))
   if(m.radius){
    const meter=n=>(n*reichweite(h,art)).toLocaleString('de-CH',{maximumFractionDigits:1})+' m'
    wert(m.dach?'Auto / Hand':'Radius',meter(m.radius)+(m.dach?' / '+meter(m.hand):''))
   }
   wert('Im Einsatz',h.versorgung.bauten.filter(b=>b.art===art).length)
   if(m.limit||art==='wache')wert('Limit je Gebiet',maximal(h,art))
   const stufe=h.versorgung.modellstufen?.[art]||1
   const menge=n=>vorrat86({art,stufe86:n})
   wert(m.einheit,menge(stufe)+(stufe<3?' → '+menge(stufe+1):''))
   const q=modellAusbau(state(),[art],false)
   const b=element('button',stufe===3?'Alle auf Stufe 3':!q.preis?'Ausbau ab HQ '+m.ab:'Alle auf Stufe '+(stufe+1)+' · '+credits(q.preis))
   b.id='hofModellAusbau';b.disabled=!q.moeglich
   b.onclick=()=>{
    if(modellAusbau(state(),[art],false,emit).ok){
     aktualisieren?.()
     el('Baugeld').textContent=credits(h.geld)
     zeichnen()
     el('ModellAusbau')?.focus({preventScroll:true})
    }
   }
   details.append(b,daten,element('p','Die Stufe gilt für dieses Modell in allen Gebieten und bei jedem Neubau.'))
   if(m.dach&&technik){
    const link=element('button','Feuerrate, Schaden & Radius ›')
    link.id='hofWaffenAusbau'
    link.onclick=()=>{schliessen();technik(art)}
    details.append(link)
   }
  }
  details.append(element('p',(m||w).info))
  if(m?.dach)details.append(element('p','Auf dem HQ-Dach einen der sechs markierten Sockel anvisieren.'))
  const steuerung=eingabeart==='touch'?'Feuer · Nachladen dreht · Aktion beendet':eingabeart==='pad'?'RT setzen · X drehen · A beenden':'Feuer zum Setzen · R drehen · F beenden'
  details.append(element('p',w?'Mit Feuer bestätigen. Zum Abbrechen die Aktionstaste drücken.':steuerung))
  details.scrollTop=0
 }
 function zeichnen(neu=false){
  const h=state().hof,hq=hqStufe(h),sucheAktiv=!!suche.value.trim()
  const freiheit=id=>!frei.checked||!(module82[id]?.ab>hq)
  for(const taste of nav.children){
   const k=taste.dataset.gruppe
   taste.lastChild.textContent=arten(k).filter(freiheit).length
   taste.setAttribute('aria-pressed',!sucheAktiv&&k===sparte)
  }
  const wort=suchwort(suche.value)
  const ids=arten(sucheAktiv?'Alle':sparte).filter(id=>freiheit(id)&&(!wort||index.get(id).includes(wort)))
  if(!ids.includes(art))art=ids.find(id=>!grund(id))||ids[0]
  liste.replaceChildren()
  for(const id of ids){
   const m=module82[id],b=element('button','')
   b.dataset.art=id
   const titel=element('strong',(m||werkzeuge[id]).name)
   if(favoriten.has(id))titel.prepend('★ ')
   const gesperrt=m?.ab>hq
   const stufe=h.versorgung.modellstufen?.[id]
   b.append(titel,element('span',m?(gesperrt?'Ab HQ '+m.ab:credits(neupreis(h,m))+(stufe?' · St. '+stufe:'')):'Vor Ort'))
   if(gesperrt)b.className='gesperrt'
   b.onclick=()=>{art=id;auswahl()}
   liste.append(b)
  }
  if(!ids.length)liste.append(element('p',sparte==='Favoriten'&&!sucheAktiv?'Wähle ein Modell und drücke ☆, um es hier zu speichern.':'Keine Treffer. Ändere die Suche oder den Filter.'))
  if(neu)liste.scrollTop=0
  auswahl()
 }
 function öffnen(k,vorlage){
  const s=state(),h=s.hof
  if(!dialog.open||!bauPause(s))return
  rückkehr=document.activeElement
  el('BauZurueck').textContent=dialog.classList.contains('leitung85')?'‹ Leitstelle':'‹ Karte'
  plan=vorlage||[]
  if(k||sparte==='Bauplan'){
   sparte=k||'Geschütze';art=undefined;frei.checked=false
  }
  if(s.hof.ego83&&!k){
   art=s.hof.ego83.art;sparte=gruppe(art)||'Werkzeuge'
   serie.checked=!!s.hof.ego83.serie
  }
  suche.value=''
  const id=revier85(s.p),v=h.versorgung
  el('Platz').textContent=(bezirke84[id]?.name||'HQ')+' · '+anzahl85(v,id)+' / '+(id==null?platzLimit(h):kapazitaet85(v,id))+' Plätze'
  el('Baugeld').textContent=credits(h.geld)
  nav.replaceChildren()
  for(const name of [...(plan.length?['Bauplan']:[]),'Alle','Favoriten',...gruppen,'Werkzeuge']){
   const b=element('button',name)
   b.dataset.gruppe=name;b.append(element('span',''))
   b.onclick=()=>{sparte=name;suche.value='';art=undefined;zeichnen(true)}
   nav.append(b)
  }
  dialog.classList.add('bauOffen');panel.hidden=false
  zeichnen(true)
  const aktiv=nav.querySelector('[aria-pressed=true]')
  aktiv.focus({preventScroll:true});aktiv.scrollIntoView({block:'nearest',inline:'nearest'})
  liste.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 function schliessen(){
  if(panel.hidden)return false
  panel.hidden=true;dialog.classList.remove('bauOffen')
  rückkehr?.focus({preventScroll:true})
  return true
 }
 el('BauZu').onclick=zurück
 el('BauZurueck').onclick=schliessen
 suche.oninput=frei.onchange=()=>zeichnen(true)
 start.onclick=()=>{
  if(art&&!grund(art)&&startEgo83(state(),art,0,serie.checked&&!werkzeug(art)))zurück()
 }
 return {öffnen,schliessen}
}
