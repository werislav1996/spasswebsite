import {nebenwege54} from './swiss-nebenwege54.js'
import {karte} from './swiss-karte.js'
import {atlas} from './swiss-atlas.js'
import {folge,kennung,kapitel,rangVon} from './swiss-reihenfolge.js'
import {aufgabe} from './swiss-auftrag.js'
import {weg} from './swiss-wege.js'
import {GUNS} from './weapons.js'
import {waffenfunde} from './progress.js'
import {art,bestand,fundplaetze,marke,markieren,loesen} from './swiss-planmarke.js'
import {plangrafik} from './swiss-plangrafik.js'

const meter=y=>Number(y.toFixed(2)).toLocaleString('de-CH')+' m'
const distanz=(p,f)=>Math.hypot(p.x-f.x,p.y-f.boden,p.z-f.z)

export function einsatzplan(spiel){
 const el=id=>document.getElementById('plan'+id)
 const dialog=document.getElementById('einsatzplan'),wahl=el('Kapitel'),ebene=el('Hoehe')
 const liste=el('Faecher'),knopf=el('Marke'),grafik=plangrafik(el('Bild'),auswahl)
 let s,m,f,ziel,gesucht,auftrag,pfad=[]
 function ebenen(y=null){
  ebene.value=y===null?'':String(y)
  grafik.setzen(f,ebene.value===''?null:+ebene.value,pfad)
 }
 function anzeigen(){
  const merk=marke(m.id,s)
  for(const [i,b] of [...liste.children].entries()){
   const a=m.auslagen[i]
   b.setAttribute('aria-pressed',a===f)
   b.classList.toggle('gepinnt',a.id===merk?.id)
  }
  const gesetzt=merk?.id===f?.id
  knopf.disabled=!bestand(f,s)
  knopf.setAttribute('aria-pressed',gesetzt)
  knopf.textContent=knopf.disabled?'Ablage leer':gesetzt?'Markierung lösen':'Nr. '+f.nr+' markieren'
  el('Info').textContent=merk?'Nr. '+merk.nr+' ist in diesem Kapitel markiert. Die Markierung gilt bis zum Neuladen.':
   s?'Markierungen zeigen Richtung und Luftlinie zu Fuss.':'Markiere einen Fundort für die Anzeige im Spiel. Die Auswahl gilt bis zum Neuladen.'
  el('Route').hidden=!pfad.length
  el('Weg').hidden=!!pfad.length
  el('Weg').textContent=s?auftrag:gesucht?'★ Kapitel mit Fundort':'Blau · Reserve / Orange · Arsenal'
 }
 function auswahl(fach,zentrieren=true){
  neben(false)
  f=fach
  const route=s&&!s.sw.seat&&bestand(f,s)?weg(s,s.p,m.nodes[f.raum],true):[]
  pfad=route.length?[s.p,...route]:[]
  anzeigen()
  ebenen(zentrieren?f.boden:null)
  if(zentrieren){
   grafik.fokus(f,56)
   if(dialog.scrollTop)dialog.scrollTop=0
  }
 }
 function laden(n){
  m=karte(kennung(n))
  wahl.value=String(n)
  el('Titel').textContent=m.zone.split(' · ')[0]
  el('Kopf').textContent='SWISSMAN / Einsatzplan  ·  '+String(rangVon(n)).padStart(2,'0')+' / 13'
  const [text,ort]=s?aufgabe(s):[]
  auftrag=text;ziel=ort?{x:ort[0],y:ort[1],z:ort[2]}:null
  el('Ich').hidden=!s;el('Ziel').hidden=!ziel;el('Ziel').title=auftrag||''
  el('Legende').innerHTML=s?'<i>▲</i> Du'+(ziel?'   <b>◆</b> Ziel':''):'<i>◆</i> Start   <b>◆</b> Ausgang'
  grafik.laden(m,s,ziel)
  const werte=new Set([...m.rooms.map(a=>a.y),...m.auslagen.map(a=>a.boden)])
  ebene.replaceChildren(new Option('Alle Höhen',''),...[...werte].sort((a,b)=>a-b).map(y=>new Option('Höhe '+meter(y),String(y))))
  liste.replaceChildren()
  const merk=marke(m.id,s)
  const funde=waffenfunde()
  let belegt=0
  for(const a of m.auslagen){
   const b=document.createElement('button'),id=bestand(a,s)
   if(id)belegt++
   b.className=a.traeger+(id?'':' leer')
   b.innerHTML='<i></i><span><strong></strong><span></span><small></small></span>'
   b.firstChild.textContent=a.nr
   b.querySelector('strong').textContent=id?GUNS[id].name:'Leer'
   b.querySelector('span span').textContent=a.raum+' · '+meter(a.boden)
   const status=id===a.waffe?art[a.traeger]:id?'Getauscht':'Zuvor '+GUNS[a.waffe].name
   b.querySelector('small').textContent=status+(id===a.waffe&&funde.has(id)?' · Gefunden':'')+(s?' · '+Math.round(distanz(s.p,a))+' m Luftlinie':'')
   b.onclick=()=>auswahl(a)
   liste.append(b)
  }
  el('Anzahl').textContent=s?belegt+' / '+m.auslagen.length+' belegt':m.auslagen.length+' Orte'
  const fund=m.auslagen.find(a=>a.waffe===gesucht)||m.auslagen.find(a=>a.id===merk?.id)
  const verfuegbar=m.auslagen.filter(a=>bestand(a,s))
  if(s)verfuegbar.sort((a,b)=>distanz(s.p,a)-distanz(s.p,b))
  auswahl(fund||verfuegbar[0]||m.auslagen[0],!!fund)
  if(!fund)grafik.fokus(s?.p,112)
  else if(s&&pfad.length)routeZeigen()
  liste.scrollTop=0
  const aktiv=liste.querySelector('[aria-pressed=true]')
  if(aktiv.offsetTop+aktiv.offsetHeight>liste.clientHeight)liste.scrollTop=aktiv.offsetTop
 }
 function oeffnen(id=null,live=null,start=null){
  if(dialog.open)return
  s=live;gesucht=id
  const treffer=fundplaetze(id).map(o=>o.n)
  wahl.replaceChildren(...(s?[s.sw.n]:folge).map(n=>new Option((treffer.includes(n)?'★ ':'')+kapitel(atlas[n-1]),String(n))))
  wahl.disabled=!!s
  dialog.showModal()
  laden(s?.sw.n||(treffer.includes(start)?start:treffer[0])||folge[0])
 }
 wahl.onchange=()=>{if(!s)laden(+wahl.value)}
 ebene.onchange=()=>ebenen(ebene.value===''?null:+ebene.value)
 function neben(aktiv){
  el('Neben').setAttribute('aria-pressed',String(aktiv))
  const tipp=el('Tipp')
  tipp.hidden=!aktiv
  if(!aktiv){grafik.neben([]);return}
  const {name,fund,linien,hinweis}=nebenwege54(m)
  const ausgabe=bestand(fund,s)===fund.waffe?' · '+GUNS[fund.waffe].name+' · '+fund.raum+' (Nr. '+fund.nr+')':''
  tipp.textContent=name+ausgabe+' · '+hinweis
  ebenen()
  grafik.neben(linien)
 }
 el('Neben').onclick=()=>{
  if(el('Tipp').hidden)neben(true)
  else{neben(false);ebenen();grafik.fokus()}
 }
 function routeZeigen(){neben(false);ebenen();grafik.route()}
 el('Route').onclick=routeZeigen
 el('Alles').onclick=()=>{neben(false);ebenen();grafik.fokus()}
 el('Ich').onclick=()=>{ebenen();grafik.fokus(s.p,85)}
 el('Ziel').onclick=()=>{ebenen();grafik.fokus(ziel,85)}
 el('Plus').onclick=()=>grafik.zoom(1.6)
 el('Minus').onclick=()=>grafik.zoom(1/1.6)
 knopf.onclick=()=>{
  if(marke(m.id,s)?.id===f.id)loesen(m.id)
  else markieren(f,s)
  anzeigen()
 }
 el('Zu').onclick=()=>dialog.close()
 dialog.onclose=()=>{grafik.schliessen();s=m=f=ziel=gesucht=null;pfad=[]}
 dialog.onkeydown=e=>e.stopPropagation()
 document.getElementById('atlasOpen').onclick=()=>oeffnen()
 el('Pause').onclick=()=>{const state=spiel();if(state.sw&&state.mode==='paused')oeffnen(null,state)}
 return oeffnen
}
