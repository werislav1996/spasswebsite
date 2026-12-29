import {groups,config,validConfig,waehleTeil} from './ausruestung.js'
import {GUNS,makeGun,planGun} from './weapons.js'
import {werkbankKlassen} from './werkstatt-klassen.js'
import {bankWerte} from './werkstatt-bank-werte.js'
import {angebot} from './werkhof-handel.js'
import {credits} from './werkhof-kasse.js'

const vorlage=id=>'nassfutter.fehldruck.schrank.v1.'+id
function gespeichert(id){
 try{
  const c=JSON.parse(localStorage.getItem(vorlage(id)))
  if(c&&validConfig(makeGun(id),null,c))return c
 }catch{}
 return null
}
const html=`
 <div class="bankStudioKopf">
  <button class="bankEnde">‹ Zur Auswahl</button><h3></h3>
  <button class="bankAnwenden bankAktion"></button>
 </div>
 <div class="bankSpalten">
  <div class="bankLinks">
   <div class="bankTisch">
    <canvas tabindex="0" aria-label="3D-Modell mit Maus, Finger oder Pfeiltasten drehen"></canvas>
    <div class="bankRegler">
     <button data-dreh="-.36" aria-label="Nach links drehen">↶</button>
     <button data-zoom="-15" aria-label="Verkleinern">−</button>
     <button class="bankZentrum" aria-label="Ansicht zurücksetzen">Zentrieren</button>
     <button data-zoom="15" aria-label="Vergrössern">+</button>
     <button data-dreh=".36" aria-label="Nach rechts drehen">↷</button>
    </div>
   </div>
   <label class="bankVergleich">Vergleichen mit <select></select></label>
   <table aria-label="Waffenvergleich"></table>
  </div>
  <div class="bankRechts">
   <div class="bankVorlagen"><button class="bankSichern">Speichern</button><button class="bankLaden">Laden</button><button class="bankSerie">Serie</button></div>
   <div class="bankTeile"></div>
   <div class="bankHinweis" role="status"></div>
   <div class="bankSumme"></div>
  </div>
 </div>`

export function studio(box,schrank,modell,ansehen){
 const root=document.createElement('section')
 root.className='bankStudio';root.hidden=true;root.innerHTML=html;box.append(root)
 const el=sel=>root.querySelector(sel)
 const vergleich=el('select'),teile=el('.bankTeile'),info=el('.bankHinweis'),ok=el('.bankAnwenden')
 for(const fach of werkbankKlassen){
  const opt=document.createElement('optgroup');opt.label=fach.label
  for(const id of fach.ids)opt.append(new Option(GUNS[id].name,id))
  vergleich.append(opt)
 }
 el('.bankVorlagen').hidden=!schrank
 let id,g,dreh,vorher
 function ende(fokus=true){
  if(root.hidden)return false
  root.hidden=true;box.classList.remove('bankOffen');dreh?.ende()
  if(fokus)vorher?.focus()
  return true
 }
 async function vorschau(){
  try{
   if(!dreh){
    const {bank3D}=await import('./werkstatt-bank-3d.js')
    if(root.hidden)return
    dreh??=bank3D(root)
   }
   dreh.zeige(g)
  }catch(e){
   info.textContent='3D-Vorschau nicht verfügbar.'
   console.warn('Werkbank',e)
  }
 }
 function tabelle(){
  const t=el('table'),fremd=vergleich.value,b=modell(fremd)
  const erste=bankWerte(g),zweite=bankWerte(b)
  t.replaceChildren()
  function zeile(...werte){
   const z=t.insertRow()
   for(const wert of werte)z.insertCell().textContent=wert
  }
  zeile('Modell',GUNS[id].name,id===fremd?'Vor Umbau':GUNS[fremd].name)
  for(const [label,wert] of Object.entries(erste))zeile(label,wert,zweite[label])
 }
 vergleich.onchange=tabelle
 function summe(){
  if(root.hidden||!schrank)return
  const s=schrank.zustand(),q=angebot(s,id,undefined,config(g)),feld=el('.bankSumme')
  ok.disabled=!q
  if(!q){feld.textContent='Ausrüstung geändert. Bitte erneut auswählen.';return}
  const kosten=q.besitz&&!q.umbau?0:q.preis,rest=s.hof.geld-kosten
  feld.textContent=(q.besitz?'Im Besitz':'Modell '+credits(q.grund))+' · Teile '+credits(q.kosten)+
   ' · '+(rest>=0?'Danach '+credits(rest):'Es fehlen '+credits(-rest))
  ok.textContent=q.besitz&&!q.umbau?'Zur Platzwahl':'Prüfen · '+credits(kosten)
 }
 function wählen(c,key){
  const plan=planGun(modell(id),null,c,true,schrank.zustand().w)
  if(plan.ok)g=plan.gun
  aktualisieren(key)
  if(!plan.ok)info.textContent=plan.reason
 }
 function aktualisieren(key){
  const pos=teile.scrollTop
  info.textContent=schrank?'Teile wählen und Gesamtpreis prüfen.':'Profil aus der 3D-Werkstatt'
  teile.replaceChildren()
  const posten=schrank?angebot(schrank.zustand(),id,undefined,config(g))?.posten:[]
  for(const gruppe of groups(g)){
   const {key:k,label,options}=gruppe,option=options.find(o=>o.value===g[k])
   const zeile=document.createElement('label'),titel=document.createElement('span')
   const preis=posten?.find(p=>p.key===k)?.preis
   titel.textContent=label+(preis?' · '+credits(preis):'');zeile.append(titel)
   if(preis)zeile.className='bankGeändert'
   if(schrank){
    const feld=document.createElement('select')
    feld.dataset.teil=k
    for(const o of options){
     const e=new Option(o.label,String(o.value));e.disabled=!!o.disabled
     if(o.disabled)e.title=o.disabled
     feld.append(e)
    }
    feld.selectedIndex=options.indexOf(option)
    feld.onchange=()=>{
     const neu=options[feld.selectedIndex]
     if(neu&&!neu.disabled)wählen(waehleTeil(g,k,neu.value),k)
    }
    feld.onfocus=()=>{info.textContent=option?.hint||option?.label||label}
    zeile.append(feld)
   }else zeile.append(option?.label??'–')
   teile.append(zeile)
  }
  el('.bankLaden').disabled=!gespeichert(id)
  tabelle();summe();vorschau()
  teile.scrollTop=pos
  if(key)teile.querySelector('[data-teil="'+key+'"]')?.focus()
 }
 el('.bankSichern').onclick=()=>{
  try{
   localStorage.setItem(vorlage(id),JSON.stringify(config(g)))
   el('.bankLaden').disabled=false
   info.textContent=GUNS[id].name+' · Entwurf auf diesem Gerät gespeichert.'
  }catch{info.textContent='Entwurf konnte nicht gespeichert werden.'}
 }
 el('.bankLaden').onclick=()=>wählen(gespeichert(id))
 el('.bankSerie').onclick=()=>wählen(config(makeGun(id)))
 el('.bankEnde').onclick=()=>ende()
 ok.onclick=()=>{
  ende(false)
  if(schrank)schrank.prüfen(config(g))
  else ansehen(id)
 }
 box.closest('dialog').addEventListener('close',()=>ende(false))
 return {
  öffnen(neu){
   vorher=box.querySelector('.bankStudioStart')
   id=neu;g=modell(id)
   if(schrank?.entwurf())g=angebot(schrank.zustand(),id,undefined,schrank.entwurf())?.gun??g
   el('h3').textContent=GUNS[id].name
   ok.textContent='3D-Werkstatt öffnen'
   vergleich.value=id=== 'pistol'?'compact':'pistol'
   root.hidden=false;box.classList.add('bankOffen')
   aktualisieren()
   el('.bankEnde').focus();teile.scrollTop=root.scrollTop=0
  },
  aktiv:()=>!root.hidden,ende,summe
 }
}
