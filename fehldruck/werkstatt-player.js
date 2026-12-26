import {vorfuehrung} from './werkstatt-probe.js'

// Die Werkstatt ist nur im Hauptmenü offen. Sie verwendet die vorhandene
// Handkamera und den Effektkanal, ohne eine zweite Spielwelt aufzubauen.
export function player(el,{arms,audio,options},repaint){
 const knoepfe=el('Clips').querySelectorAll('button')
 const pause=el('Play'),zeit=el('Time'),tempo=el('Speed'),ton=el('Sound')
 const canvas=el('Canvas'),winkel=el('Angle')
 let g,profil,film,laeuft=false,stumm=false,langsam=false,t=0,letztes=null
 // Beim Ziehen des Zeitreglers kommen viele Eingaben hintereinander.
 // Nur die erste muss die noch klingenden Stimmen und den Hall löschen.
 let tonAktiv=false
 function tonAn(){
  tonAktiv=true
  audio.unlock()
 }
 function tonAus(){
  if(!tonAktiv)return
  tonAktiv=false
  audio.pause(true)
  audio.reset(true)
 }
 function lauf(an){
  laeuft=an
  letztes=null
  if(an&&!stumm)tonAn()
  else if(film)tonAus()
  status()
  repaint()
 }
 function status(){
  if(!film)return
  zeit.value=String(t)
  const stand=t.toFixed(2).replace('.',',')+' / '+film.dauer.toFixed(2).replace('.',',')+' s'
  winkel.textContent=stand
  zeit.setAttribute('aria-valuetext',stand)
  pause.textContent=laeuft?'Pause':t>=film.dauer?'Nochmal':'Weiter'
  ton.setAttribute('aria-pressed',String(!stumm))
  ton.textContent=stumm?'Ton aus':'Ton an'
  tempo.setAttribute('aria-pressed',String(langsam))
 }
 function auswahl(key){
  if(film)tonAus()
  film=key==='model'?null:vorfuehrung(g,profil,key)
  for(const b of knoepfe)b.setAttribute('aria-pressed',String(b.dataset.clip===key))
  el('Transport').hidden=!film
  el('Tools').hidden=el('Rotate').hidden=!!film
  canvas.tabIndex=film?-1:0
  canvas.dataset.clip=key
  canvas.setAttribute('aria-label',film?'Handkamera · '+el('Gun').selectedOptions[0].textContent:'3D-Modell drehen mit Ziehen oder Pfeiltasten')
  t=0
  if(film)zeit.max=String(film.dauer)
  lauf(!!film)
 }
 for(const b of knoepfe)b.onclick=()=>auswahl(b.dataset.clip)
 pause.onclick=()=>{
  if(t>=film.dauer)t=0
  lauf(!laeuft)
 }
 zeit.oninput=()=>{
  t=+zeit.value
  lauf(false)
 }
 tempo.onclick=()=>{langsam=!langsam;status()}
 ton.onclick=()=>{
  stumm=!stumm
  if(stumm)tonAus()
  else if(laeuft)tonAn()
  status()
 }
 function anhalten(){if(laeuft)lauf(false)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)anhalten()})
 canvas.addEventListener('webglcontextlost',anhalten)
 return {
  get aktiv(){return !!film},
  modell(exemplar,p,ansicht){
   g=exemplar;profil=p
   knoepfe[1].textContent=g.id==='bar'?'Schlag':'Schuss'
   knoepfe[2].disabled=g.id==='bar'
   el('Clips').hidden=!!ansicht&&ansicht!=='all'
   auswahl('model')
  },
  ende(){if(film)auswahl('model')},
  bild(renderer,jetzt){
   const dt=laeuft&&letztes!==null?Math.min(.1,(jetzt-letztes)*.001)*(langsam?.5:1):0
   letztes=jetzt
   t=Math.min(t+dt,film.dauer)
   const s=film.zeige(t,laeuft&&!stumm?e=>audio.waffenton(e):undefined)
   renderer.clear()
   arms.render(renderer,s,dt,options)
   if(t>=film.dauer)laeuft=false
   status()
   if(laeuft)repaint()
  }
 }
}
