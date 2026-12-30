import {bezirke84,imBesitz,ausbau86,anzahl85,kapazitaet85,nutzen86,status86,plaetze86,revier85} from './werkhof-felder85.js'
import {ausbau10,erweitern10} from './werkhof-kommando10.js'
import {rang10,bezirksrang} from './werkhof-stufen10.js'
import {lokal86,ortService86} from './werkhof-logistik85.js'
import {vorrat86,geschuetz86} from './werkhof-posten86.js'
import {bauPause,platzLimit} from './werkhof-basis82.js'
import {hqHoehe} from './werkhof-plan.js'
import {floorAt} from './layout.js'
import {dist,stand,face} from './space.js'
import {credits} from './werkhof-kasse.js'
import {resetTrigger} from './weapons.js'

const hq={id:4,k:'HQ',name:'Hauptquartier',x:-5.18,y:hqHoehe,z:2.32}
const orte=[...bezirke84,hq]
const rolle=['Munition','Baurabatt & Reparatur','Strom & Radar','Einkommen','Kern & Waffenschrank']
const hier=p=>revier85(p)??(Math.abs(p.x)<=30&&Math.abs(p.z-7)<=25&&p.y>=0?4:-1)
const gesichert=(h,id)=>id===4||!!bezirke84[id]&&imBesitz(h,bezirke84[id])
export function reiseziel(s,id){
 const h=s.hof,p=s.p,r=orte[id]
 if(!Number.isInteger(id)||!r||!gesichert(h,id))return {grund:'Erst Relais einnehmen'}
 if(h.phase!=='pause'||s.mode!=='paused'&&!h.tablet10)return {grund:'Nur in der Wellenpause'}
 if(!bauPause(s)||s.pose||h.fahrt84||h.erobern84||h.ego83||!p.ground||p.motion||s.w.install||s.w.reload)
  return {grund:'Aktion zuerst beenden'}
 const von=hier(p)
 if(!gesichert(h,von))return {grund:'Im HQ oder eigenen Gebiet starten'}
 if(von===id)return {grund:'Du bist hier'}
 const y=r===hq?hqHoehe:0
 for(const d of r===hq?[0,1.4,2.5]:[2,3.4,4.8])for(let i=0;i<12;i++){
  const x=r.x+Math.sin(i*Math.PI/6)*d,z=r.z+Math.cos(i*Math.PI/6)*d
  if(Math.abs(floorAt(x,z,y,s)-y)>.05||!stand(s,x,y,z,.46,1.84))continue
  const frei=b=>Math.abs((b.y||0)-y)>1.8||dist(b,{x,z})>1.25
  if(!h.versorgung.bauten.every(frei)||!h.soldaten87.every(frei)||!s.enemies.every(e=>e.hp<=0||frei(e)))continue
  return {x,y,z,yaw:r===hq?-1.57:face({x,z},r)}
 }
 return {grund:'Ankunft blockiert'}
}
export function reisen(s,id){
 const ziel=reiseziel(s,id)
 if(ziel.grund)return false
 Object.assign(s.p,ziel,{vy:0,speed:0,pitch:-.08,ground:true})
 const h=s.hof
 h.sperre=true;h.meldung='Ankunft · '+orte[id].name;h.warnBis=h.zeit+3
 resetTrigger(s.w)
 return true
}
export function standorte(dialog,state,emit,aktionen){
 const panel=document.createElement('section')
 panel.id='hofStandorte90';panel.hidden=true;dialog.append(panel)
 let id=4
 function öffnen(wahl){
  const s=state(),h=s.hof,v=h.versorgung
  if(wahl!==undefined)id=wahl
  const r=orte[id],basis=r===hq,eigen=gesichert(h,id)
  const st=basis?rang10(h):bezirksrang(ausbau86(v,id)),max=basis?platzLimit(h):kapazitaet85(v,id)
  const {preis,ziel:neu}=basis?{}:ausbau10(h,id)||{}
  const liste=v.bauten.filter(b=>(b.revier85??4)===id),abwehr=liste.filter(b=>geschuetz86.has(b.art)&&b.rest>0)
  const vorrat=liste.reduce((n,b)=>n+b.rest/vorrat86(b),0)
  const auto=lokal86(h)[id],reise=reiseziel(s,id),dienst=ortService86(s,basis?undefined:id)
  const automatik=auto.voll??(h.budget85>0&&auto.limit!==0)
  const naechste=preis?nutzen86({...h,versorgung:{...v,fest86:bezirke84.map(q=>q===r?neu:ausbau86(v,q.id))}},r):''
  dialog.classList.add('orte90');panel.hidden=false
  panel.innerHTML=`
   <div class="ortKopf"><button data-zurueck>‹ Waffenschrank</button><h2>Standorte</h2><b>${credits(h.geld)}</b><button data-zu>Schliessen</button></div>
   <div class="ortRaster"><nav aria-label="Standorte">${[hq,...bezirke84].map(q=>`
    <button data-ziel="${q.id}" aria-pressed="${q===r}"><small>${q.k} · ${rolle[q.id]}</small><strong>${q.name}</strong>
    <span>${hier(s.p)===q.id?'Hier · ':''}${q===hq?h.hp+' / '+h.maxHp+' HQ':status86(h,q)}</span></button>`).join('')}</nav>
   <section><small>${basis?'HQ':status86(h,r)} · ${Math.round(dist(r,s.p))} m</small><h2>${r.name}</h2>
    <p>${basis?'Waffenschrank, Flugpult und Versorgung auf dem Dach.':eigen?nutzen86(h,r):r.nutzen}</p>
    ${eigen?`<div class="ortWerte">
     <div>Stufe<b>${st} / ${basis?6:3}</b></div><div>Bauplätze<b>${anzahl85(v,r===hq?undefined:id)} / ${max}</b></div>
     <div>Bewaffnet<b>${abwehr.length} Posten</b></div><div>Vorrat & Halt<b>${liste.length?Math.round(100*vorrat/liste.length)+' %':'–'}</b></div>
    </div>
    ${preis?`<p><b>Stufe ${st+1} · +${plaetze86[neu]-max} Plätze</b><br>${naechste}</p>`:''}`:
    '<p>Markiere das Relais. Gehe dorthin, drücke F und bleib drei Sekunden in der Nähe. Gegner im Umkreis unterbrechen die Einnahme. Bei einem Verlust bleiben bezahlte Posten bis zur Rückeroberung inaktiv.</p>'}
    <div class="ortTasten"></div>
    <p class="ortInfo"></p>
   </section></div>`
  const el=sel=>panel.querySelector(sel)
  el('[data-zurueck]').onclick=aktionen.zurück
  el('[data-zu]').onclick=aktionen.zu
  for(const b of panel.querySelectorAll('[data-ziel]'))b.onclick=()=>öffnen(+b.dataset.ziel)
  function taste(key,name,aktiv,fn){
   const b=document.createElement('button')
   b.dataset.aktion=key;b.textContent=name;b.disabled=!aktiv;b.onclick=fn
   el('.ortTasten').append(b)
  }
  if(eigen){
   taste('reisen',reise.grund||'Schnellreise · Kostenlos',!reise.grund,()=>{if(reisen(s,id))aktionen.zu();else öffnen()})
   if(preis)taste('ausbauen','Ausbauen · '+credits(preis),bauPause(s)&&h.geld>=preis,()=>{if(erweitern10(s,id,emit))öffnen()})
   taste('posten','Verteidigung verwalten',true,()=>aktionen.pult(1,id))
   taste('service',dienst.preis?'Auffüllen & reparieren · '+credits(dienst.preis):'Alles versorgt',bauPause(s)&&dienst.preis&&dienst.preis<=h.geld,()=>{
    ortService86(s,basis?undefined:id,emit);öffnen()
   })
   taste('auto','Vollautomatik · '+(automatik?'An':'Aus'),true,()=>{
    auto.voll=!automatik
    if(auto.voll)auto.limit=-1
    h.bauNr=(h.bauNr||0)+1;öffnen()
   })
   el('[data-aktion=auto]').setAttribute('aria-pressed',automatik)
   el('.ortInfo').textContent='Automatik versorgt und repariert Posten nach jeder Welle. '+(h.budget85?'Gemeinsames Limit '+credits(h.budget85)+'.':'Ohne Limit bis zur Baureserve.')+' Reserve '+credits(h.baureserve88||0)+'.'
  }
  taste('markieren','Auf Karte markieren',true,()=>aktionen.karte(r))
  const ziel=el('[data-ziel][aria-pressed=true]')
  ziel.focus({preventScroll:true})
  ziel.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function schliessen(){
  if(panel.hidden)return false
  panel.hidden=true;dialog.classList.remove('orte90')
  return true
 }
 return {öffnen,schliessen}
}
