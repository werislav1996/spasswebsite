import {flotte87} from './werkhof-flotte87.js'
import {kellertore86,podium86,schutz86,aktivDeck86} from './werkhof-hqbau84.js'
import {werkhof} from './werkhof-plan.js'
import {leitstelle85} from './werkhof-zitadelle84.js'
import {orte86,merken86,schnell86,alarm86} from './werkhof-anflug86.js'

const fenster=werkhof.solids.filter(b=>b.laden86!==undefined)
const anschrift=b=>({nord:'Nord',west:'West',ost:'Ost'})[b.tor84]+' · '+(b.laden86+1)
const option=(id,name)=>'<option value="'+id+'">'+name+'</option>'
const kursziele=[4,0,1,2,3]
export function installHQ86(p,state,emit,antwort){
 const el=id=>p.querySelector('#hof'+id+'86')
 const gruppe=(name,html)=>{
  const d=document.createElement('details')
  d.className='schaltfeld86'
  d.innerHTML='<summary>'+name+'</summary>'+html
  return d
 }
 const schutz=gruppe('Hausschutz · HQ 11–12',`
  <fieldset id="hofHaus86">
   <select id="hofKeller86" aria-label="Kellertor">${kellertore86.map(t=>option(t.id,t.name)).join('')}</select>
   <button id="hofRiegel86"></button>
   <select id="hofLaden86" aria-label="Panzerladen">${fenster.map(b=>option(b.laden86,anschrift(b))).join('')}</select>
   <button id="hofBlende86"></button>
   <button id="hofKoppeln86">An Tore koppeln</button><button id="hofLicht86"></button>
   <select id="hofDeck86" aria-label="Plattform">${podium86.map(t=>option(t.id,t.name)).join('')}</select>
   <button id="hofPlatte86"></button>
  </fieldset><p id="hofDienst86"></p>`)
 const luft=gruppe('Luftziele & Alarmkamera',`
  <div class="befehle85">${kursziele.map(id=>'<button id="hofZiel'+id+'86">'+orte86[id].name+'</button>').join('')}
   <button id="hofAuto86"></button>
  </div>
  <p>Im Luftbild das Fadenkreuz auf ein Ziel legen und hier speichern. Bei Alarm wechselt die Automatik zum Relais mit der kürzesten Restzeit.</p>
  <div class="befehle85">
   <select id="hofSlot86" aria-label="Zielplatz"><option value="0">Ziel 1</option><option value="1">Ziel 2</option><option value="2">Ziel 3</option></select>
   <button id="hofMerken86">Speichern</button><button id="hofAnflug86">Anpeilen</button>
  </div>
  <p id="hofLuftbilanz86"></p>`)
 p.querySelector('#hofLeitung85').after(schutz,luft)
 const hof=()=>state().hof
 const schalte=aktion=>antwort(leitstelle85(state(),aktion,emit).text)
 const slot=()=>Number(el('Slot').value)
 el('Riegel').onclick=()=>schalte(el('Keller').value)
 el('Blende').onclick=()=>schalte('fenster'+el('Laden').value)
 el('Koppeln').onclick=()=>schalte('koppeln')
 el('Licht').onclick=()=>schalte('licht')
 el('Platte').onclick=()=>schalte('platte'+el('Deck').value)
 el('Auto').onclick=()=>{
  const h=hof(),q=h.quartier84??={tore:{}}
  q.auto86=!q.auto86;h.bauNr=(h.bauNr||0)+1
  antwort('Automatische Alarmkamera '+(q.auto86?'ein':'aus'))
 }
 el('Merken').onclick=()=>antwort(merken86(state(),slot()))
 el('Anflug').onclick=()=>antwort(schnell86(hof(),5+slot(),emit))
 for(const id of kursziele)el('Ziel'+id).onclick=()=>antwort(schnell86(hof(),id,emit))
 for(const name of ['Keller','Deck','Laden','Slot'])el(name).onchange=()=>refresh(state())
 function refresh(s){
  const h=s.hof,q=h.quartier84,w=h.statistik?.waffen||{}
  const halt=q?.tore?.[el('Keller').value]
  el('Haus').disabled=h.maxHp<20000
  el('Riegel').textContent=halt<0?'Flicken · 120 Cr':halt?'Öffnen · '+Math.ceil(halt):'Verriegeln'
  el('Blende').textContent=schutz86(h,fenster[el('Laden').value])?'Öffnen':'Schliessen'
  el('Koppeln').disabled=!q?.laden86
  el('Licht').textContent='Licht · '+['Suche','Fix','Aus'][q?.licht86||0]
  el('Platte').textContent=aktivDeck86(h,el('Deck').value)?'Einfahren':'Ausfahren'
  el('Dienst').textContent=h.maxHp<20000?'Ab Stufe 11 verfügbar':h.maxHp<30000?'Seilrutschen auf den Plattformen · Geschütze und Reparaturdrohne ab HQ 12':'Geschütze · '+(h.kanonen86?.[el('Deck').value]?.rest??125)+' Schuss · '+(h.flickflug86?'Drohne unterwegs':'Drohne bereit')
  el('Auto').textContent='Alarm · '+(q?.auto86?'Auto':'Manuell')
  el('Auto').setAttribute('aria-pressed',!!q?.auto86)
  el('Merken').disabled=!h.luft||!!h.luft.flug
  el('Anflug').disabled=!h.luft||!!h.luft.flug||!q?.preset86?.[slot()]
  for(const id of kursziele)el('Ziel'+id).textContent=(alarm86(h,id)?'⚠ ':'')+orte86[id].name
  el('Luftbilanz').textContent='Abschüsse · 25 mm '+(w.ac_minigun||0)+' · 40 mm '+(w.ac_spreng||0)+' · 105 mm '+(w.ac_schwer||0)+' · Predator '+(w.predator||0)+
   Object.keys(flotte87).filter(id=>w[id]).map(id=>' · '+flotte87[id].ruf+' '+w[id]).join('')
 }
 return refresh
}
