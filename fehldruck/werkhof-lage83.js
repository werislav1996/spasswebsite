import {ausserhalbHof} from './werkhof-plan.js'
import {vorrat86} from './werkhof-posten86.js'
// Für Einsatzkarte, Mini-HUD und Alarm dieselben Etagen zählen.
// Fahrbahn, Überflüge und die Dächer der Nachbarn zählen nicht.
import {rang10,hauptstufen} from './werkhof-stufen10.js'
import {platzLimit,module82} from './werkhof-basis82.js'
import {etagen,stock} from './werkhof-baukarte82.js'
import {aussenOrt} from './werkhof-aussen83.js'
import {etagen87,hoch85,podium86,schutzdeck84} from './werkhof-hqbau84.js'
import {bezirke84,anzahl85,imBesitz} from './werkhof-felder85.js'
import {credits} from './werkhof-kasse.js'

export function etagenlage(aktiv){
 const n=[0,0,0,0],deck87=Array(etagen87.length-6).fill(0)
 let treppen=0,keller=0,drohnen=0,wehr=0,turm=0,seile=0
 for(const e of aktiv){
  if(e.box||e.hang83)continue
  if(e.y<-.3){
   if(Math.abs(e.y+3.2)<.6&&Math.abs(e.x)<8.2&&e.z>=0&&e.z<=16)keller++
   continue
  }
  if(e.y>19){
   const i=Math.round((e.y-20.26)/4)
   if(i>=0&&i<deck87.length&&Math.abs(e.y-etagen87[i+6].y)<.5&&e.x>=-10&&e.x<=etagen87[i+6].rand&&e.z>=-1&&e.z<=14)deck87[i]++
   continue
  }
  if(e.y>14){
   if(Math.abs(e.y-schutzdeck84)<.5&&Math.abs(e.x)<=4&&Math.abs(e.z-12)<=1.25)drohnen++
   else if(podium86.some(p=>Math.abs(e.y-p.y)<.5&&Math.abs(e.x-p.x)<1.71&&Math.abs(e.z-p.z)<1.71))seile++
   else for(const deck of hoch85){
    if(Math.abs(e.y-deck.y)>.5||Math.abs(e.x-deck.x)>deck.w/2||Math.abs(e.z-deck.z)>deck.d/2)continue
    if(deck.x)turm++
    else wehr++
    break
   }
   continue
  }
  const i=stock(e.y)
  if(i<0||Math.abs(e.x)>(i===3?13:8.2)||Math.abs(e.z-7)>(i===3?11:6.2))continue
  n[i]++
  if(i>=2&&e.haus?.aufgang)treppen|=e.haus.aufgang==='Westtreppe'?1:2
 }
 return {n,treppen,keller,drohnen,wehr,turm,seile,deck87,alarm:deck87.some(Boolean)||seile||n[3]||drohnen||turm||wehr?3:n[2]?2:n[1]||n[0]||keller?1:0}
}
function ebenen(h,l){
 const oben=[]
 for(let i=etagen87.length-7;i>=0;i--){
  const q=etagen87[i+6],anzahl=l.deck87?.[i]||0
  if(q.hp<=h.maxHp||anzahl)oben.push([q.name,anzahl])
 }
 if(h.maxHp>=20000||l.seile)oben.push(['Seilplattformen',l.seile])
 if(h.maxHp>=15000||l.wehr||l.turm)oben.push(['Ecktürme',l.turm],['Nordplattform',l.wehr])
 if(h.maxHp>=5500||l.drohnen)oben.push(['Drohnendeck',l.drohnen])
 return [...oben,...l.n.map((n,i)=>[etagen[i],n]).reverse(),['Keller',l.keller]]
}
const richtungen=['','Westtreppe','Osttreppe','Beide Treppen']
export function kurzbericht(h,l){
 const {treppen,alarm}=l
 if(!alarm)return ''
 const stock=ebenen(h,l).filter(([,n])=>n).map(([name,n])=>name+' × '+n)
 if(treppen)stock.push(richtungen[treppen])
 return stock.join(' · ')
}
export const kameras=h=>h.versorgung?.bauten?.filter(b=>b.art==='kamera')||[]
export function details83(dialog,s,aktiv,w,nah){
 const h=s.hof,el=id=>dialog.querySelector('#'+id)
 el('hofProfil83').textContent='Effekte · '+['Auto','Wenig','Voll'][h.profil83||0]
 el('hofMessung83').setAttribute('aria-pressed',!!h.messung83)
 const q=aussenOrt(h),fertig=h.gesichert83===h.welle
 const lage=etagenlage(aktiv),stufe=rang10(h)
 el('hofStufe83').textContent='HQ '+stufe+' · '+hauptstufen[stufe-1].name
 const info=el('hofStock83')
 info.replaceChildren()
 for(const [name,n] of ebenen(h,lage)){
  const zeile=document.createElement('div'),zahl=document.createElement('b')
  zahl.textContent=n?n+' im Haus':'Frei'
  zeile.classList.toggle('alarm',n>0);zeile.append(name,zahl)
  info.append(zeile)
 }
 const bilanz=el('hofBilanz83'),a=h.abschluss
 bilanz.hidden=!a
 if(a){
  const summe=a.verdient-a.ausgaben
  bilanz.querySelector('summary').textContent='Welle '+a.welle+' · '+(summe>0?'+':'')+credits(summe)
  bilanz.querySelector('p').textContent='Abschüsse '+credits(a.abschuss)+' · Prämie '+credits(a.bonus)+
   ' · Aufträge '+credits(a.extras-(a.hafen85||0))+(a.hafen85?' · Hafen '+credits(a.hafen85):'')+' · Verkauf '+credits(a.verkauf)+' · Ausgaben '+credits(a.ausgaben)+
   ' · HQ-Schaden '+a.schaden
 }
 const b=h.versorgung.bauten||[],schuss=b.filter(a=>a.art==='wache'||a.art==='mg')
 const alarm=b.filter(a=>a.ausBis83>h.zeit).length
 const innen=anzahl85(h.versorgung)
 el('hofWache83').textContent='HQ '+innen+'/'+platzLimit(h)+' Posten'+(innen<b.length?' · Aussen '+(b.length-innen):'')+' · Strom '+(h.dunkel83?'aus':w.ausfall?'Reserve':'an')+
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
  const feld=bezirke84[p.revier85]
  const ort=feld?feld.name+(imBesitz(h,feld)?'':' (inaktiv)'):etagen[stock(p.y)]
  item.textContent=ort+' · '+q.name+' · '+Math.ceil(p.rest)+'/'+vorrat86(p)+' '+q.einheit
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
  if(ausserhalbHof(x,z))return
  h.marke83={x,y:0,z};h.zielwahl83=false
  update()
 })
}
