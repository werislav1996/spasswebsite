import {flugliste88,ruf88,kreisen88,landung88,aussen88,heli88,repariere88,wartung88,zielkarte88,zielwahl88} from './werkhof-flug88.js'
import {wechselLuft88} from './werkhof-luft.js'
import {credits} from './werkhof-kasse.js'
import {ausserhalbHof} from './werkhof-plan.js'

// Die Karte ist pausiert, daher erfolgen Umschaltung und Zielwahl hier
// unmittelbar. Der Abzug wird erst im nächsten Spieltakt ausgewertet.
export function flugtafel88(host,state,emit,{update,wechsel=wechselLuft88,wartung=repariere88,karte,prefix='hof'}){
 const panel=document.createElement('div')
 const solo=wartung!==repariere88
 panel.id=prefix+'Flugkarte88'
 panel.className='flugtafel88'
 panel.innerHTML=`
  <small>Fluggeräte</small>
  <div class="wahl88">${flugliste88.map((id,j)=>'<button data-flug="'+id+'">'+(j+1)+' · '+ruf88(id)+'</button>').join('')}</div>
  <p id="${prefix}Flugstand88"></p>
  <div class="wahl88">
   <button id="${prefix}Kartenziel88">Flugziel wählen</button><button id="${prefix}Peilung88">Ziel binden</button>
   <button id="${prefix}Kreisen88">Autopilot</button><button id="${prefix}Aussen88" aria-label="Aussenansicht">Aussen</button>
   <button id="${prefix}IR88"></button><button id="${prefix}Flicken88"></button>
   <button id="${prefix}Landung88"></button>
  </div>
  <output id="${prefix}AntwortFlug88" aria-live="polite"></output>`
 host.prepend(panel)
 const el=id=>panel.querySelector('#'+prefix+id+'88')
 const meldung=t=>{el('AntwortFlug').textContent=t;update()}
 const aktion=(id,fn)=>{el(id).onclick=()=>{
  const s=state(),a=s.hof?.luft
  if(!a)return
  s.hof.flugwahl88=false
  meldung(fn(s,a))
 }}
 for(const b of panel.querySelectorAll('[data-flug]'))b.onclick=()=>{
  const s=state()
  if(wechsel(s,b.dataset.flug,emit)){
   s.hof.flugwahl88=false
   meldung('Verbunden · '+ruf88(s.hof.luft.art))
  }
 }
 aktion('Kreisen',(s,a)=>kreisen88(a)?'Automatische Beobachtung aktiv':'Manuelle Beobachtung')
 aktion('Peilung',(s,a)=>zielwahl88(s,a,emit)?'Ziel gebunden':'Keine Bindung')
 aktion('Landung',(s,a)=>landung88(s.hof,a)&&s.hof.landeanflug88===a.art?'Autolandung am HQ':'Start freigegeben')
 aktion('Aussen',(s,a)=>aussen88(s.hof,a)?'Aussenansicht · Feuer gesichert':'Zieloptik aktiv')
 aktion('IR',(s,a)=>{
  if(a.waerme&&s.hof.schwarz)a.waerme=false
  else{s.hof.schwarz=a.waerme;a.waerme=true}
  return a.waerme?s.hof.schwarz?'Wärme schwarz':'Wärme weiss':'Tageslicht'
 })
 aktion('Flicken',(s,a)=>wartung(s.hof,a.art,emit)?'Fluggerät repariert':'Keine Reparatur')
 el('Kartenziel').onclick=karte
 function anzeigen(){
  const h=state().hof,a=h.luft
  panel.hidden=!a||!!h.kartenwahl88
  if(!a)return
  for(const b of panel.querySelectorAll('[data-flug]'))b.setAttribute('aria-pressed',a.art===b.dataset.flug)
  el('Landung').hidden=!heli88(a.art)||h.maxHp<135000
  el('Landung').textContent=h.landeanflug88===a.art?'Starten':'Am HQ landen'
  const preis=wartung88(h,a.art)
  el('Flugstand').textContent=ruf88(a.art)+' · '+(a.zelle88??100)+' % · '+(a.kontakte88?.length||0)+' Ziele'
  el('Kartenziel').setAttribute('aria-pressed',!!h.flugwahl88)
  el('Kartenziel').disabled=el('Peilung').disabled=!!a.flug||!!h.radarDefekt84||h.stoerung>h.zeit
  el('Peilung').textContent=a.kontakte88?.length?a.kontakte88.length>1?'Nächstes Ziel':'Ziel lösen':'Ziel binden'
  el('Kreisen').setAttribute('aria-pressed',!!a.auto88)
  el('Aussen').setAttribute('aria-pressed',!!a.aussen88)
  el('IR').textContent=a.waerme?h.schwarz?'IR schwarz':'IR weiss':'Tag'
  el('Flicken').textContent=preis?solo?'Reparieren':'Reparatur · '+credits(preis):'Intakt'
  el('Flicken').disabled=!preis||!solo&&h.geld<preis
 }
 return {anzeigen,meldung}
}

export function flugkarte88(dialog,state,emit,breite,hoehe,gesamt,update){
 const canvas=dialog.querySelector('canvas')
 const {anzeigen,meldung}=flugtafel88(dialog.querySelector('.hofPlan section'),state,emit,{update,karte})
 function karte(){
  const h=state().hof
  if(!h.luft||h.luft.flug)return
  h.flugwahl88=!h.flugwahl88;h.zielwahl83=false;delete h.kartenwahl88
  gesamt()
  meldung(h.flugwahl88?'Punkt auf der Karte auswählen':'')
 }
 canvas.addEventListener('click',e=>{
  const s=state(),h=s.hof
  if(!h.luft||!h.flugwahl88||h.zielwahl83||h.kartenwahl88)return
  e.stopImmediatePropagation()
  const r=canvas.getBoundingClientRect(),f=Math.min(canvas.clientWidth/breite,canvas.clientHeight/hoehe)
  const x=(e.clientX-r.x-r.width/2)/f,z=(e.clientY-r.y-r.height/2)/f
  if(ausserhalbHof(x,z))return
  h.flugwahl88=false
  meldung(zielkarte88(s,h.luft,{x,z})?'Zielpunkt übernommen':'Datenlink gestört')
 },true)
 dialog.addEventListener('close',()=>{
  const h=state().hof
  if(h)h.flugwahl88=false
  dialog.querySelector('#hofAntwortFlug88').textContent=''
 })
 return (s,nah)=>{
  const h=s.hof,a=h.luft
  if(!a||nah||h.zielwahl83||h.kartenwahl88)h.flugwahl88=false
  canvas.classList.toggle('zielen88',!!h.flugwahl88)
  anzeigen()
 }
}

export function flugsymbole88(c,h,wort){
 const a=h.luft
 if(!a)return
 c.save()
 const p=a.optik
 if(!h.radarDefekt84&&!(h.stoerung>h.zeit)){
  if(!ausserhalbHof(a.x,a.z)){
   c.strokeStyle='#f7c462';c.lineWidth=.72;c.setLineDash([1.8,1])
   c.beginPath();c.moveTo(p.x,p.z);c.lineTo(a.x,a.z);c.stroke();c.setLineDash([])
   c.beginPath();c.arc(a.x,a.z,4,0,2*Math.PI);c.stroke()
  }
  for(const [j,e] of (a.kontakte88||[]).entries())wort(c,'T'+(j+1),e.x,e.z-4,4.5,'#f7c462')
 }
 for(const q of Object.values(h.systeme)){
  const b=q.optik
  if(!b||ausserhalbHof(b.x,b.z))continue
  if(q===a)wort(c,ruf88(q.art),b.x,b.z-3.5,4.9,'#fffdb6')
  else{c.fillStyle='#97dbfa';c.fillRect(b.x-1,b.z-1,2,2)}
 }
 c.restore()
}
