import {waffenklassen} from './werkstatt-klassen.js'
import {modelle} from './werkstatt-suche.js'
import {GUNS,MODULE} from './weapons.js'
import {loadTypes,loadName} from './munition.js'
import {aufnahme53,standbild53,aufstellung53} from './trefferhof53.js'
import {clamp} from './space.js'
import {newGame} from './mission.js'
const $=id=>document.getElementById(id+'53')
const wert=id=>$(id).value
const liste=(id,werte,v)=>{
 const el=$(id)
 el.replaceChildren(...werte.map(([k,n])=>new Option(n,k)))
 if(werte.some(([k])=>String(k)===String(v)))el.value=v
}
const tempo=[1,.75,.5,.25].map(k=>[k,k*100+' %'])
export function labor53({dialog,begin,status,optionen,stufen,ton,neuerFilm,zeichnen,schliessen}){
 let band,film,aufnahme,plan,ab=0,bis=0,index=-1,zeit=0,spielt=false
 const tasten=new Set()
 let kamera,ziehen
 const zurueck=()=>{dialog('escape');$('laborStart').focus()}
 const starte=()=>begin(aufstellung53(newGame('combat'),plan))
 const play=v=>{spielt=v;$('filmPlay').textContent=v?'Pause':'Start';ton.pause(!v)}
 function ladungen(){
  const id=wert('waffe')
  liste('ladung',loadTypes(id).map(k=>[k,loadName(id,k)]),wert('ladung'))
 }
 function auswahl(){
  const key=wert('klasse'),ids=key==='modul'?Object.keys(MODULE):waffenklassen.find(k=>k.key===key)?.ids??modelle
  liste('waffe',ids.map(k=>[k,(GUNS[k]||MODULE[k]).name]).sort((a,b)=>a[1].localeCompare(b[1],'de')),wert('waffe')||'pistol')
  ladungen()
 }
 liste('klasse',[['alle','Alle '+modelle.length+' Waffen'],...waffenklassen.map(k=>[k.key,k.label]),['modul','Unterlaufmodule']])
 liste('tempo',tempo,1);liste('filmTempo',tempo,.5)
 liste('filmGore',stufen,optionen.gore)
 auswahl()
 $('klasse').onchange=auswahl
 $('waffe').onchange=ladungen
 $('laborStart').onclick=()=>{dialog('labor53');$('klasse').focus()}
 $('laborAbbruch').onclick=zurueck
 $('laborLos').onclick=()=>{
  plan={id:wert('waffe'),ladung:wert('ladung'),haltung:wert('haltung'),anzahl:+wert('anzahl'),
   schutz:wert('schutz')==='1',distanz:+wert('distanz'),tempo:+wert('tempo')}
  starte()
 }
 function setzen(t){
  zeit=clamp(t,ab,bis)
  // Die Spur wird nur beim Sprung zurückgesetzt, nie die laufende Welt.
  index=-1;neuerFilm()
 }
 function schluss(){
  play(false);film=null;aufnahme=null;ziehen=null;tasten.clear()
  $('film').hidden=true
  schliessen();zurueck();$('filmStart').focus()
 }
 function wechseln(frei){
  kamera.frei=frei
  $('kamera').textContent=frei?'Ziel folgen':'Freie Kamera'
 }
 $('filmStart').onclick=()=>{
  if(!band?.serie.length)return
  film=band.serie
  ab=film[0].t;bis=film.at(-1).t
  $('zeit').max=film.length-1
  $('filmGore').value=optionen.gore
  kamera={winkel:.42,neigung:.12,abstand:3.3}
  wechseln(false);setzen(ab)
  dialog(null);$('film').hidden=false;$('filmPlay').focus()
  play(true)
 }
 $('filmPlay').onclick=()=>{if(zeit>=bis)setzen(ab);play(!spielt)}
 $('filmEnde').onclick=schluss
 $('filmNeu').onclick=()=>{setzen(ab);play(true)}
 $('zeit').oninput=()=>{play(false);setzen(film[+wert('zeit')].t)}
 $('filmGore').onchange=()=>setzen(zeit)
 $('kamera').onclick=()=>wechseln(!kamera.frei)
 function zoom(d){
  if(kamera.frei){
   kamera.x+=d*Math.sin(kamera.winkel)*Math.cos(kamera.neigung)
   kamera.z-=d*Math.cos(kamera.winkel)*Math.cos(kamera.neigung)
   kamera.y-=d*Math.sin(kamera.neigung)
  }else kamera.abstand=clamp(kamera.abstand-d,.59,15)
 }
 $('nah').onclick=()=>zoom(.42)
 $('weit').onclick=()=>zoom(-.42)
 const blick=$('blick')
 blick.onwheel=e=>{e.preventDefault();zoom(-Math.sign(e.deltaY)*.32)}
 blick.onpointerdown=e=>{blick.setPointerCapture(e.pointerId);ziehen={x:e.clientX,y:e.clientY}}
 blick.onlostpointercapture=()=>ziehen=null
 blick.onpointermove=e=>{
  if(!ziehen)return
  kamera.winkel+=(e.clientX-ziehen.x)*.008
  kamera.neigung=clamp(kamera.neigung+(e.clientY-ziehen.y)*.008,-1.46,1.46)
  ziehen={x:e.clientX,y:e.clientY}
 }
 addEventListener('keydown',e=>{
  if(!film&&$('labor').hidden)return
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)film?schluss():zurueck()}
  if(!film||!/^Key[WASDQE]$/.test(e.code))return
  wechseln(true);tasten.add(e.code)
 },true)
 addEventListener('keyup',e=>tasten.delete(e.code))
 addEventListener('blur',()=>{tasten.clear();if(film)play(false)})
 function flug(dt){
  const k=kamera,a=k.winkel
  if(k.frei){
   const schritt=(a,b)=>(Number(tasten.has('Key'+a))-Number(tasten.has('Key'+b)))*dt*3.5
   zoom(schritt('W','S'))
   const seite=schritt('D','A')
   k.x+=Math.cos(a)*seite;k.z+=Math.sin(a)*seite;k.y+=schritt('E','Q')
  }
  const e=aufnahme.enemies[film[index].fokus]||aufnahme.enemies[0]
  if(!k.frei){
   const d=k.abstand*Math.cos(k.neigung)
   k.x=e.x-d*Math.sin(a);k.z=e.z+d*Math.cos(a)
   k.y=e.y+(e.hp&&!['ground','crawl'].includes(e.impact?.posture)?1.06:.39)+k.abstand*Math.sin(k.neigung)
  }
  k.y=clamp(k.y,.12,8);k.x=clamp(k.x,4.3,31.7);k.z=clamp(k.z,34.3,77.7)
 }
 function frame(dt){
  const alt=zeit
  if(spielt&&index>=0)zeit=Math.min(zeit+dt*+wert('filmTempo'),bis)
  const o={...optionen,gore:wert('filmGore')}
  let i=index
  while(i+1<film.length&&film[i+1].t<=zeit+.00001)i++
  const neu=index<0,ereignisse=[]
  if(i!==index){
   // Beim Suchen keine historischen Schüsse übereinander abspielen.
   for(let n=neu?i:index+1;n<=i;n++)ereignisse.push(...film[n].ereignisse)
   aufnahme=standbild53(film[i])
   index=i
   $('zeit').value=i
   $('uhr').textContent=(zeit-ab).toFixed(2)+' / '+(bis-ab).toFixed(2)+' s'
   $('treffer').textContent=film[i].text||'Übungshof'
  }
  flug(dt)
  zeichnen(aufnahme,zeit-alt,kamera,o,ereignisse,spielt)
  if(zeit>=bis&&spielt)play(false)
 }
 return {
  get aktiv(){return !!film},frame,
  start(s){
   band=s.probe53?aufnahme53():null
   $('befund').hidden=!band
   if(band){band.bild(s);$('befund').textContent=s.probe53.anzahl+(s.probe53.anzahl===1?' Ziel':' Ziele')+' · '+s.probe53.distanz+' m · '+s.probe53.tempo*100+' %'}
  },
  pause(){
   $('filmStart').hidden=!band||band.serie.length<2
   if(band){band.bild(status());$('befund').hidden=true}
  },
  ende(){band=null;$('befund').hidden=true},
  neu:starte,
  event(s,e){band?.event(s,e)},
  bild(s){
   if(!band)return
   band.bild(s)
   const el=$('befund')
   el.hidden=s.mode!=='play'
   if(band.text&&el.textContent!==band.text)el.textContent=band.text
  }
 }
}
