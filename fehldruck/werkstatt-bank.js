import {studio} from './werkstatt-bank-studio.js'
import {grundpreis} from './werkhof-handel.js'
import {credits} from './werkhof-kasse.js'
import {bankSortieren,kaliber,schaden} from './werkstatt-bank-werte.js'
import {freigegeben} from './progress.js'
import {profiles} from './werkstatt-profil.js'
import {GUNS,makeGun,applyDefault,variantFor} from './weapons.js'
import {werkbankKlassen,werkbankKlasse} from './werkstatt-klassen.js'
import {modelle,treffer} from './werkstatt-suche.js'

const speicher='nassfutter.fehldruck.favoriten.v1'
const sterne=new Set()
try{
 const werte=JSON.parse(localStorage.getItem(speicher))
 if(Array.isArray(werte))for(const k of werte)if(modelle.includes(k))sterne.add(k)
}catch{}

const nummer=id=>String(modelle.indexOf(id)+1).padStart(3,'0')
const bild=id=>new URL('./werkstatt-bilder/'+id+'.png',import.meta.url).href
const klasse=key=>werkbankKlassen.find(k=>k.key===key)
const faecher=werkbankKlassen.flatMap(k=>k.ids)
const druck=(b,aktiv)=>b.setAttribute('aria-pressed',String(aktiv))
const fokus=b=>{b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest',inline:'nearest'})}

// Die Modellsuche bleibt die gemeinsame Quelle für Bauteile, Spitznamen,
// Fundorte und Updates. Eine ausgefüllte Suche öffnet alle Fächer.
export function bankTreffer(wort,art,filter,status,funde){
 const suche=wort.trim(),fach=werkbankKlassen.find(k=>k.label.toLowerCase()===suche.toLowerCase())
 const nr=/^(?:nr\.?\s*)?(\d{3})$/i.exec(suche)
 const nummer=nr&&modelle[+nr[1]-1]
 const ids=suche?fach?.ids??(nummer?[nummer]:faecher):klasse(art)?.ids??faecher
 const teile=filter==='sd'||filter==='laser'?new Set(treffer(filter)):null
 const passend=new Set(treffer(fach||nummer?'':suche,filter,funde,status))
 return ids.filter(id=>passend.has(id)&&(!teile||teile.has(id)))
}

const archivFilter=`
 <select aria-label="Umbauten und Modellreihen" class="bankUmbau">
  <option value="alle">Alle Modelle</option><option value="akimbo">Akimbo</option>
  <option value="sd">Schalldämpferlauf</option><option value="laser">Laser</option><option value="142">Feldausrüstung</option>
  <option value="138">Prototypen</option><option value="136">Einsatz 8</option>
  <option value="128">Doppelspiel</option>
 </select>
 <select aria-label="Sammlung" class="bankSammlung">
  <option value="">Alle Funde</option><option value="gefunden">Gefunden</option><option value="offen">Offen</option>
 </select>`
const archivAktionen=`
 <p class="bankFund"></p>
 <button class="bankAktion" id="arsenalDetail">3D-Werkstatt öffnen</button>
 <button id="arsenalProbe">Am Schiessstand testen</button>`

// Ein Dialog pro Kontext. Keine Inventargegenstände und keine Profile
// werden durch das Durchblättern oder das Markieren eines Modells geändert.
export function waffenbank(box,{schrank,ansehen,probe,schliessen}){
 const dialog=box.closest('dialog')
 box.classList.add('bank')
 box.innerHTML=`
  <div class="bankFilter">
   <input type="search" placeholder="Modell, Teil oder Fundort" aria-label="In allen Klassen suchen" spellcheck="false" autocomplete="off">
   ${schrank?'<button class="bankGeld" aria-pressed="false">Bezahlbar</button>':archivFilter}
   <select class="bankSort" aria-label="Sortierung">
    <option value="klasse">Reihenfolge</option><option value="kategorie">Kategorie</option>
    <option value="preis">Preis ↑</option><option value="name">Name A–Z</option>
    <option value="kaliber">Kaliber</option><option value="schaden">Schaden ↓</option>
   </select>
   <button class="bankFavoriten" aria-pressed="false" aria-label="Favoriten anzeigen">★ <span>Favoriten</span></button>
   <button class="bankReset">Zurücksetzen</button><output aria-live="polite"></output>
  </div>
  <div class="bankGruppen" role="group" aria-label="Waffenarten"></div>
  <div class="bankAuslage">
   <div class="bankMatte"><div class="bankListe" role="group" aria-label="Modelle"></div>
    <p class="bankLeer" hidden>Keine passenden Modelle. Wähle eine andere Klasse oder setze die Filter zurück.</p>
   </div>
   <section class="bankWahl" aria-label="Gewähltes Modell">
    <div class="bankInfo" aria-live="polite"><button class="bankMerken" aria-label="Favorit">☆</button><small></small><h3></h3></div>
    <div class="bankBild"><img alt=""></div>
    ${schrank?schrank.html:archivAktionen}
    <button class="bankStudioStart">${schrank?'Umbau & Vergleich · 3D':'Waffenvergleich · 3D'}</button>
   </section>
  </div>`
 const el=sel=>box.querySelector(sel)
 const suche=el('input'),fächer=el('.bankGruppen'),liste=el('.bankListe'),matte=el('.bankMatte')
 const auswahl=el('.bankWahl'),umbau=el('.bankUmbau'),sammlung=el('.bankSammlung'),geld=el('.bankGeld')
 let art='pistolen',id='pistol',funde=new Set(),bezahlbar=false
 const sort=el('.bankSort'),fav=el('.bankFavoriten'),stern=el('.bankMerken')
 let profil,favoriten=false
 function modell(k){
  if(schrank)return schrank.zustand().w.slots.find(g=>g?.id===k)??makeGun(k)
  const g=applyDefault(profil,makeGun(k))
  g.variant=variantFor(profil,g)
  return g
 }
 const werk=studio(box,schrank,modell,ansehen)
 dialog.querySelector('#hofMehr')?.addEventListener('click',()=>werk.ende(false))
 dialog.querySelector('#arsenalZu')?.addEventListener('click',e=>{
  if(werk.ende())e.stopImmediatePropagation()
 },true)
 el('.bankStudioStart').onclick=()=>werk.öffnen(id)
 const aktiv=()=>liste.querySelector('[aria-pressed=true]')
 function markiere(neu){
  if(id!==neu)schrank?.wechsel()
  id=neu
  for(const b of liste.children){
   const gewählt=b.dataset.modell===id
   druck(b,gewählt);b.tabIndex=gewählt?0:-1
  }
  auswahl.hidden=!id
  if(!id)return
  stern.textContent=sterne.has(id)?'★':'☆';druck(stern,sterne.has(id))
  stern.title=sterne.has(id)?'Aus Favoriten entfernen':'Als Favorit merken'
  el('.bankInfo small').textContent=werkbankKlasse.get(id).label+'  /  Nr. '+nummer(id)+' · '+kaliber(id)
  el('.bankInfo h3').textContent=GUNS[id].name
  el('.bankBild img').src=bild(id)
  auswahl.scrollTop=0
  if(schrank)schrank.detail(id)
  else el('.bankFund').textContent=(funde.has(id)?'Gefunden':'Offen')+(profil.mods[id]?' · Werkstattprofil':' · Grundmodell')
 }
 function zeige(){
  const wort=suche.value
  let treffer=bankTreffer(wort,art,umbau?.value,sammlung?.value,funde)
  if(favoriten)treffer=treffer.filter(k=>sterne.has(k))
  if(bezahlbar)treffer=treffer.filter(k=>schrank.bezahlbar(k))
  treffer=bankSortieren(treffer,sort.value,modell,schrank?.preis)
  const exakt=treffer.find(k=>k===wort.trim().toLowerCase())
  for(const b of fächer.children)druck(b,!wort.trim()&&b.dataset.art===art)
  fächer.dataset.anzahl=treffer.length+' / '+modelle.length
  el('output').textContent=fächer.dataset.anzahl+' Modelle'
  el('.bankLeer').hidden=!!treffer.length
  liste.replaceChildren(...treffer.map(k=>{
   const b=document.createElement('button')
   b.dataset.modell=k
   if(sterne.has(k))b.classList.add('bankStern')
   if(sort.value==='kaliber')b.dataset.wert=kaliber(k)
   if(sort.value==='preis'&&!schrank)b.dataset.wert=credits(grundpreis(k))
   if(sort.value==='schaden')b.dataset.wert=Math.round(schaden(modell(k))*100)/100+' TP'
   const img=document.createElement('img'),name=document.createElement('span')
   img.alt='';img.src=bild(k);name.textContent=GUNS[k].name
   if(schrank)schrank.etikett(k,name)
   b.append(img,name)
   b.onclick=()=>markiere(k)
   return b
  }))
  markiere(exakt??(treffer.includes(id)?id:treffer[0]))
 }
 function fach(key){
  art=key;suche.value='';zeige();matte.scrollTop=0
 }
 for(const k of werkbankKlassen){
  const b=document.createElement('button')
  b.dataset.art=k.key
  b.innerHTML=k.label+' <small>'+k.ids.length+'</small>'
  b.onclick=()=>fach(k.key)
  fächer.append(b)
 }
 function zurücksetzen(){
  if(schrank){bezahlbar=false;druck(geld,false)}
  else{umbau.value='alle';sammlung.value=''}
  favoriten=false;druck(fav,false);sort.value='klasse'
  fach(art)
 }
 sort.onchange=()=>{if(sort.value==='kategorie')art='alle';zeige();matte.scrollTop=0}
 fav.onclick=()=>{favoriten=!favoriten;druck(fav,favoriten);fach('alle')}
 stern.onclick=()=>{
  if(sterne.has(id))sterne.delete(id)
  else sterne.add(id)
  try{localStorage.setItem(speicher,JSON.stringify([...sterne]))}catch{}
  zeige()
  if(!id)fokus(fav)
 }
 el('.bankReset').onclick=zurücksetzen
 suche.oninput=()=>{zeige();matte.scrollTop=0}
 if(schrank){
  geld.onclick=()=>{bezahlbar=!bezahlbar;druck(geld,bezahlbar);zeige()}
  schrank.init(()=>fokus(aktiv()??suche),k=>{
   if(!werkbankKlasse.has(k))return
   schrank.wechsel();id=k;art=werkbankKlasse.get(k).key;zurücksetzen();schrank.prüfen()
  })
 }else{
  for(const sel of [umbau,sammlung])sel.onchange=()=>{art='alle';zeige();matte.scrollTop=0}
  el('#arsenalDetail').onclick=()=>ansehen(id)
  el('#arsenalProbe').onclick=()=>probe(id)
 }
 function zurück(){
  if(werk.ende()||schrank?.zurück())return
  if(document.activeElement===suche&&suche.value){suche.value='';zeige();return}
  schliessen()
 }
 function detail(){
  if(!id)return
  if(schrank)schrank.prüfen()
  else ansehen(id)
 }
 function wechsel(dir){
  const n=werkbankKlassen.length,index=werkbankKlassen.indexOf(klasse(art)??werkbankKlasse.get(id))
  fach(werkbankKlassen[(index+dir+n)%n].key)
  fokus(aktiv()??fächer.querySelector('[aria-pressed=true]'))
 }
 function schritt(dir,pad){
  const hier=document.activeElement
  if(liste.contains(hier)){
   const spalten=getComputedStyle(liste).gridTemplateColumns.split(' ').length
   const i=[...liste.children].indexOf(hier),ziel=liste.children[i+(Math.abs(dir)===2?dir*spalten/2:dir)]
   if(ziel){markiere(ziel.dataset.modell);fokus(ziel);return}
   if(dir<0)fokus(fächer.querySelector('[aria-pressed=true]')??suche)
   else fokus([...auswahl.querySelectorAll('button:enabled')].find(b=>b.getClientRects().length))
   return
  }
  if(!pad)return
  if(hier.tagName==='SELECT'&&Math.abs(dir)===1){
   let index=hier.selectedIndex+dir
   while(hier.options[index]?.disabled)index+=dir
   if(hier.options[index]){hier.selectedIndex=index;hier.onchange?.()}
   return
  }
  if(fächer.contains(hier)&&Math.abs(dir)===2){
   if(dir>0&&aktiv())fokus(aktiv())
   else fokus(suche)
   return
  }
  const alle=[...dialog.querySelectorAll('button:enabled,input,select')].filter(b=>b.tabIndex>=0&&b.getClientRects().length)
  fokus(alle[(alle.indexOf(hier)+Math.sign(dir)+alle.length)%alle.length])
 }
 dialog.addEventListener('werkbank',e=>{
  if(!dialog.classList.contains('waffenbank'))return
  const {dir,fach,ok,zurueck}=e.detail
  if(zurueck)zurück()
  else if(fach&&!werk.aktiv()&&!schrank?.prüft())wechsel(fach)
  else if(ok)liste.contains(document.activeElement)?detail():document.activeElement.click()
  else if(dir)schritt(dir,true)
 })
 dialog.addEventListener('keydown',e=>{
  if(!dialog.classList.contains('waffenbank'))return
  e.stopPropagation()
  if(e.isComposing)return
  const dir={ArrowUp:-2,ArrowDown:2,ArrowLeft:-1,ArrowRight:1}[e.key]
  if(dir&&liste.contains(e.target)){e.preventDefault();schritt(dir)}
  else if(['PageUp','PageDown'].includes(e.key)&&!werk.aktiv()&&!schrank?.prüft()){
   e.preventDefault();wechsel(e.key==='PageDown'?1:-1)
  }else if(e.key==='Enter'&&(liste.contains(e.target)||e.target===suche)){
   e.preventDefault()
   if(!e.repeat)detail()
  }
 })
 dialog.addEventListener('cancel',e=>{
  if(!dialog.classList.contains('waffenbank'))return
  e.preventDefault();zurück()
 })
 return {
  öffnen(neu,sammlung){
   werk.ende(false)
   if(!schrank)profil={mods:profiles(freigegeben)}
   funde=sammlung??new Set()
   schrank?.wechsel()
   if(neu){art=werkbankKlasse.get(neu).key;id=neu;zurücksetzen()}
   else zeige()
   fokus(aktiv()??suche)
  },
  aktualisieren(){
   if(werk.aktiv()){werk.summe();return}
   if(schrank?.prüft()){schrank.detail(id);return}
   const pos=matte.scrollTop,hatFokus=liste.contains(document.activeElement)
   zeige();matte.scrollTop=pos
   if(hatFokus)fokus(aktiv()??suche)
  },
  zurück:()=>werk.ende(),id:()=>id
 }
}
