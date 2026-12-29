import {etagen87,dach87,schotten87} from './werkhof-hqbau84.js'
import {leitstelle85} from './werkhof-zitadelle84.js'
import {schalte87,kreisAn87,geschuetz87,richtungen87,zielarten87} from './werkhof-festung87.js'
import {module82} from './werkhof-basis82.js'
import {startEgo83} from './werkhof-ego83.js'
import {ausfahrt88} from './werkhof-festung88.js'
import {credits} from './werkhof-kasse.js'
import {strom86} from './werkhof-posten86.js'

export function installFest87(p,state,emit,antwort,schliessen){
 const block=document.createElement('details')
 const opt=(k,v)=>'<option value="'+k+'">'+v+'</option>'
 block.className='schaltfeld86'
 block.innerHTML=`<summary>Militärkommando · HQ 13–18</summary>
  <fieldset id="hofWehr87">
   <select id="hofTurm87" aria-label="Dachgeschütz">${richtungen87.map((n,i)=>opt(i,n)).join('')}</select>
   <select id="hofVorrang87" aria-label="Zielwahl">${Object.entries(zielarten87).map(([k,v])=>opt(k,v)).join('')}</select>
  </fieldset>
  <p id="hofDach87"></p>
  <fieldset id="hofNetz87">
   <select id="hofEbene87" aria-label="Stromkreis">${etagen87.map((n,i)=>opt(i,n.name)).join('')}</select>
   <button id="hofStrom87"></button>
   <select id="hofSchott87" aria-label="Bunkerschleuse">${schotten87.map(q=>opt(q.id,q.name)).join('')}</select>
   <button id="hofTor87"></button>
  </fieldset>
  <p id="hofTief87"></p>
  <fieldset id="hofHalle87">
   <select id="hofTyp87" aria-label="Fahrzeug für die Garage">${Object.entries(module82).filter(([,m])=>m.mobil).map(([a,m])=>opt(a,m.name)).join('')}</select>
   <button id="hofStart87"></button>
  </fieldset>`
 p.querySelector('#hofLeitung85').after(block)
 const el=n=>block.querySelector('#hof'+n+'87')
 const turm=el('Turm'),vorrang=el('Vorrang'),ebene=el('Ebene'),schott=el('Schott')
 turm.onchange=ebene.onchange=schott.onchange=()=>refresh(state())
 vorrang.onchange=()=>antwort(schalte87(state(),'turm',+turm.value,vorrang.value,emit))
 el('Strom').onclick=()=>antwort(schalte87(state(),'strom',+ebene.value,null,emit))
 el('Tor').onclick=()=>antwort(leitstelle85(state(),schott.value,emit).text)
 el('Typ').onchange=()=>refresh(state())
 el('Start').onclick=()=>{
  const q=ausfahrt88(state(),el('Typ').value)
  if(!q.sperre&&startEgo83(state(),q.teil.art,Math.PI,false,q.teil))schliessen()
  else antwort(q.sperre||'Zuerst aussteigen')
 }
 function refresh(s){
  const h=s.hof,q=h.quartier84,id=+turm.value,b=h.batterie87?.[id]
  el('Wehr').disabled=h.maxHp<40000
  el('Halle').hidden=h.maxHp<100000
  if(h.maxHp>=100000){
   const plan=ausfahrt88(s,el('Typ').value)
   el('Start').disabled=!!plan.sperre
   el('Start').textContent=plan.sperre||'Vor Ort platzieren · '+credits(plan.preis)
  }
  el('Netz').disabled=h.maxHp<55000
  if(etagen87[+ebene.value].y>dach87(h))ebene.value='0'
  for(let i=8;i<etagen87.length;i++)ebene.options[i].hidden=etagen87[i].y>dach87(h)
  vorrang.value=q?.turm87?.[id]||'auto'
  const m=module82[geschuetz87(h)],rest=h.phase==='welle'&&b?.art===geschuetz87(h)?b.rest:m.vorrat
  el('Dach').textContent=h.maxHp<40000?'Vier automatische Dachgeschütze ab HQ 13':m.name+' · '+rest+' '+m.einheit+
   (!strom86(h,{y:dach87(h)})?' · Kein Strom':h.letzteWehr87>h.zeit&&h.phase==='welle'?' · Letztes Aufgebot':'')+
   (m.optik?' · Übernahme vor Ort mit F':' · Expresslift südlich des Kerns')
  const n=+ebene.value
  el('Strom').textContent=kreisAn87(h,n)?'Strom ausschalten':'Strom einschalten'
  el('Strom').setAttribute('aria-pressed',kreisAn87(h,n))
  const halt=q?.tore?.[schott.value]
  el('Tor').textContent=halt<0?'Flicken · 120 Cr':halt?'Öffnen · '+Math.ceil(halt):'Verriegeln'
  el('Tief').textContent=h.maxHp<55000?'Kommandobunker und Etagenstrom ab HQ 14':
   'Keller · Reparatur, Kerndeck · HQ-Wartung, Mannschaft · Nachschub, Flugdeck · Luftraum. Abschalten sperrt die zugehörigen Dienste und elektrischen Posten.'+
   (h.maxHp>=75000?(q?.kern87?' Tiefenkern verbraucht · im Bunker erneuern.':' Tiefenkern bereit · +9’500 HQ.'):'')
 }
 return refresh
}
