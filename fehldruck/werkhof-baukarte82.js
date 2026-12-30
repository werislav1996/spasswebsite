import {amDach,dachlimit} from './werkhof-dach.js'
import {bezirke84,zentrum85,anzahl85,kapazitaet85,imBesitz} from './werkhof-felder85.js'
import {platzLimit,bauPause} from './werkhof-basis82.js'
import {bauEtagen88,aufbau88} from './werkhof-hqbau84.js'
import {baumenue} from './werkhof-baumenue.js'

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
  <select id="hofGebiet85" aria-label="Gebiet ansehen" hidden>
   <option value="">HQ</option>
   ${bezirke84.map(r=>'<option value="'+r.id+'">'+r.name+'</option>').join('')}
  </select>
  <button id="hofBauen">Bauen</button>
  <button id="hofDachBauen">Dachgeschütze</button>
 </div>`

// Die Karte zeigt Etagen und Standorte. Das Baufeld ergibt sich ausschliesslich
// aus der Position im Spiel, auch wenn hier ein anderer Bezirk ausgewählt ist.
export function baukarte(dialog,state,wechsel,schliessen,emit,schrank){
 const el=sel=>dialog.querySelector(sel)
 const modus=el('#hofBauen'),dach=el('#hofDachBauen'),gebiet=el('#hofGebiet85')
 const ebenen=el('#hofEtagen'),aufbau=el('#hofAufbau88')
 const stocktasten=[...ebenen.querySelectorAll('button')]
 const menü=baumenue(dialog,state,schliessen,emit,schrank,wechsel)
 let zentrum=zentrum85,ebene=0
 function auswählen(id){
  zentrum=bezirke84[id]||zentrum85
  gebiet.value=String(zentrum.id??'')
  ebene=0;wechsel(true)
 }
 gebiet.onchange=()=>auswählen(gebiet.value)
 function zurück(){
  zentrum=zentrum85;gebiet.value='';ebene=0
 }
 for(const [i,b] of stocktasten.entries())b.onclick=()=>{ebene=i;wechsel(true)}
 aufbau.onchange=()=>{ebene=+aufbau.value;wechsel(true)}
 modus.onclick=()=>menü.öffnen()
 dach.onclick=()=>menü.öffnen('Dachgeschütze')
 function zeichnen(s,nah){
  if(!nah)zurück()
  const h=s.hof,v=h.versorgung,id=zentrum.id,erlaubt=bauPause(s)
  gebiet.hidden=!nah
  gebiet.options[0].textContent='HQ · '+anzahl85(v)+'/'+platzLimit(h)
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
  dach.textContent='Dachgeschütze · '+(v.bauten||[]).filter(amDach).length+'/'+dachlimit
  modus.disabled=!erlaubt
  modus.textContent=erlaubt?'Bauen · O':h.luft?'Zum Bauen Luftbild verlassen':'Bauen in der Wellenpause'
  return {zentrum,y:bauEtagen88[ebene],sockel:nah&&ebene===3}
 }
 return {zeichnen,zurück,auswählen,...menü}
}
