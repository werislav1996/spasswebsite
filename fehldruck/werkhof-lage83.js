// Für Einsatzkarte, Mini-HUD und Alarm dieselben Etagen zählen.
// Fahrbahn, Keller, Überflüge und die Dächer der Nachbarn zählen nicht.
import {hqStufe,stufen83,platzLimit,module82} from './werkhof-basis82.js'
import {etagen,stock} from './werkhof-baukarte82.js'
import {aussenOrt} from './werkhof-aussen83.js'
import {credits} from './werkhof-kasse.js'

export function etagenlage(aktiv){
 const n=[0,0,0,0]
 let treppen=0
 for(const e of aktiv){
  if(e.box||e.hang83||e.y<-.3||e.y>16.6)continue
  const i=stock(e.y)
  if(i<0||Math.abs(e.x)>(i===3?13:8.2)||Math.abs(e.z-7)>(i===3?11:6.2))continue
  n[i]++
  if(i>=2&&e.haus?.aufgang)treppen|=e.haus.aufgang==='Westtreppe'?1:2
 }
 return {n,treppen,alarm:n[3]?3:n[2]?2:n[1]||n[0]?1:0}
}
const richtungen=['','Westtreppe','Osttreppe','Beide Treppen']
export function kurzbericht(h,l){
 const {n,treppen,alarm}=l
 if(!alarm)return ''
 const stock=n.map((zahl,i)=>zahl?etagen[i]+' × '+zahl:'').filter(Boolean).reverse()
 if(treppen)stock.push(richtungen[treppen])
 return stock.join(' · ')
}
export const kameras=h=>h.versorgung?.bauten?.filter(b=>b.art==='kamera')||[]
export function details83(dialog,s,aktiv,w,nah){
 const h=s.hof,el=id=>dialog.querySelector('#'+id)
 el('hofProfil83').textContent='Effekte · '+['Auto','Wenig','Voll'][h.profil83||0]
 el('hofMessung83').setAttribute('aria-pressed',!!h.messung83)
 const q=aussenOrt(h),fertig=h.gesichert83===h.welle
 const {n}=etagenlage(aktiv),stufe=hqStufe(h)
 el('hofStufe83').textContent='HQ '+stufe+' · '+stufen83[stufe-1].name
 const info=el('hofStock83')
 info.replaceChildren()
 for(let i=3;i>=0;i--){
  const zeile=document.createElement('div'),zahl=document.createElement('b')
  zahl.textContent=n[i]?n[i]+' im Haus':'Frei'
  zeile.classList.toggle('alarm',n[i]>0);zeile.append(etagen[i],zahl)
  info.append(zeile)
 }
 const bilanz=el('hofBilanz83'),a=h.abschluss
 bilanz.hidden=!a
 if(a){
  const summe=a.verdient-a.ausgaben
  bilanz.querySelector('summary').textContent='Welle '+a.welle+' · '+(summe>0?'+':'')+credits(summe)
  bilanz.querySelector('p').textContent='Abschüsse '+credits(a.abschuss)+' · Prämie '+credits(a.bonus)+
   ' · Aufträge '+credits(a.extras)+' · Verkauf '+credits(a.verkauf)+' · Ausgaben '+credits(a.ausgaben)+
   ' · HQ-Schaden '+a.schaden
 }
 const b=h.versorgung.bauten||[],schuss=b.filter(a=>a.art==='wache'||a.art==='mg')
 const alarm=b.filter(a=>a.ausBis83>h.zeit).length
 el('hofWache83').textContent=b.length+'/'+platzLimit(h)+' Posten · Strom '+(w.ausfall?'aus':'an')+
  (alarm?' · '+alarm+' gestört':'')+(schuss.length?' · MG '+schuss.reduce((sum,p)=>sum+p.rest,0)+' Schuss':'')
 let liste=el('hofPosten83')
 if(!liste){
  liste=document.createElement('details');liste.id='hofPosten83';el('hofHaus83').append(liste)
 }
 liste.hidden=b.length===0
 const titel=document.createElement('summary')
 titel.textContent='Bestand und Wartung'
 liste.replaceChildren(titel)
 for(const p of b){
  const q=module82[p.art],item=document.createElement('div')
  item.textContent=etagen[stock(p.y)]+' · '+q.name+' · '+Math.ceil(p.rest)+'/'+q.vorrat+' '+q.einheit
  item.className=p.rest===0||p.ausBis83>h.zeit?'alarm':''
  liste.append(item)
 }
 el('hofOrt83').textContent=(fertig?'Erledigt':'Freiwillig')+' · '+q.ort
 el('hofAufgaben83').querySelector('p').textContent=q.name+' · '+credits(q.bonus)+' · '+q.nutzen+
  (h.aussen83&&!fertig?' · Vor Ort F drücken und 1,6 s bleiben.':'')
 const taste=el('hofAuftrag83')
 taste.textContent=h.aussen83?'Aufträge ausblenden':'Aufträge verfolgen'
 taste.setAttribute('aria-pressed',!!h.aussen83)
 if(nah)h.zielwahl83=false
 const pin=el('hofZielpunkt83')
 pin.setAttribute('aria-pressed',!!h.zielwahl83)
 pin.textContent=h.marke83?'Marke löschen':h.zielwahl83?'Punkt auf Karte wählen':'Ziel markieren'
 dialog.querySelector('canvas').classList.toggle('zielen83',!!h.zielwahl83)
 const cam=el('hofMonitorTaste83'),anzahl=kameras(h).length
 cam.hidden=!anzahl
 if(!(h.kamera83<=anzahl))h.kamera83=0
 cam.textContent='Kamera '+(h.kamera83?h.kamera83+'/'+anzahl:'aus')+' · Wechseln'
}
export function kartenAktionen(dialog,state,breite,hoehe,nah,gesamt,update){
 const gross=dialog.querySelector('canvas')
 dialog.querySelector('#hofProfil83').onclick=()=>{
  const h=state().hof;h.profil83=((h.profil83||0)+1)%3;update()
 }
 dialog.querySelector('#hofMessung83').onclick=()=>{
  const h=state().hof;h.messung83=!h.messung83;update()
 }
 dialog.querySelector('#hofAuftrag83').onclick=()=>{
  const h=state().hof;h.aussen83=!h.aussen83;update()
 }
 dialog.querySelector('#hofMonitorTaste83').onclick=()=>{
  const h=state().hof;h.kamera83=((h.kamera83||0)+1)%(kameras(h).length+1);update()
 }
 dialog.querySelector('#hofZielpunkt83').onclick=()=>{
  const h=state().hof
  if(h.marke83)delete h.marke83
  else h.zielwahl83=!h.zielwahl83
  gesamt()
 }
 gross.addEventListener('click',e=>{
  const h=state().hof
  if(nah()||!h.zielwahl83)return
  const r=gross.getBoundingClientRect(),f=Math.min(gross.clientWidth/breite,gross.clientHeight/hoehe)
  const x=(e.clientX-r.x-r.width/2)/f,z=(e.clientY-r.y-r.height/2)/f
  if(Math.abs(x)>120||Math.abs(z)>95)return
  h.marke83={x,y:0,z};h.zielwahl83=false
  update()
 })
}
