import {ausrichten56} from './labor-kamera56.js'
import {spruenge56,befund56,rueckblick56} from './labor-spur56.js'
import {waffenklassen} from './werkstatt-klassen.js'
import {modelle} from './werkstatt-suche.js'
import {GUNS,MODULE} from './weapons.js'
import {loadTypes,loadName} from './munition.js'
import {aufnahme53,standbild53,aufstellung53,zeitachse55} from './trefferhof53.js'
import {clamp} from './space.js'
import {newGame} from './mission.js'
const $=id=>document.getElementById(id+'53')
const wert=id=>$(id).value
const liste=(id,werte,v)=>{
 const el=$(id)
 el.replaceChildren(...werte.map(([k,n])=>new Option(n,k)))
 if(werte.some(([k])=>String(k)===String(v)))el.value=v
}
const tempo=[1,.75,.5,.25,.1].map(k=>[k,k*100+' %'])
export function labor53({dialog,begin,status,optionen,stufen,ton,neuerFilm,zeichnen,schliessen}){
 let band,film,aufnahme,plan,ab=0,bis=0,index=-1,zeit=0,spielt=false
 const tasten=new Set()
 let kamera,ziehen,plaene=[],aufnahmen=[],wahl=0,ansicht=0
 const titel=i=>(i?'B':'A')+' · '+(GUNS[plaene[i].id]||MODULE[plaene[i].id]).name+' · '+loadName(plaene[i].id,plaene[i].ladung)
 const zurueck=()=>{dialog('escape');$('laborStart').focus()}
 const starte=()=>{
  plan=plaene[wahl]
  begin(aufstellung53(newGame('combat'),plan))
 }
 $('wechsel').onclick=()=>{wahl=1-wahl;starte()}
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
 const alle=[...modelle,...Object.keys(MODULE)].map(k=>[k,(GUNS[k]||MODULE[k]).name])
 liste('zweite',[['','Ohne Vergleich'],...alle.sort((a,b)=>a[1].localeCompare(b[1],'de'))])
 function zweite(){
  const id=wert('zweite')
  $('munition').disabled=!id
  liste('munition',id?loadTypes(id).map(k=>[k,loadName(id,k)]):[['','–']],wert('munition'))
 }
 zweite();$('zweite').onchange=zweite
 $('klasse').onchange=auswahl
 $('waffe').onchange=ladungen
 $('haltung').onchange=()=>{document.getElementById('schutzwand55').hidden=wert('haltung')!=='deckung'}
 $('haltung').onchange()
 $('laborStart').onclick=()=>{dialog('labor53');$('klasse').focus()}
 $('laborAbbruch').onclick=zurueck
 $('laborLos').onclick=()=>{
  plan={material:wert('material'),id:wert('waffe'),ladung:wert('ladung'),haltung:wert('haltung'),anzahl:+wert('anzahl'),
   helm:$('helm').checked,weste:$('weste').checked,visier:$('visier').checked,rolle:wert('rolle'),
   rang:wert('rang'),ziel:wert('ziel'),distanz:+wert('distanz'),tempo:+wert('tempo')}
  plaene=[plan];aufnahmen=[];wahl=0
  if(wert('zweite'))plaene.push({...plan,id:wert('zweite'),ladung:wert('munition')})
  starte()
 }
 function setzen(t,marke=null){
  sprung=marke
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
  if(!frei)kamera.ziel=null
  $('kamera').textContent=frei?'Ziel folgen':'Freie Kamera'
 }
 // Beide Kurven teilen den Nullpunkt am ersten Schuss und die LP-Skala.
 const kurven=$('kurven'),stift=kurven.getContext('2d')
 let achse,fest=null,spruenge,sprung=null
 function verlauf(){
  const {width:w,height:h}=kurven
  stift.clearRect(0,0,w,h)
  stift.lineWidth=4
  const x=(j,t)=>achse.anteil(j,t)*w
  stift.fillStyle='#ffffff44'
  stift.fillRect(x(ansicht,achse.nullpunkt[ansicht]),0,2,h)
  for(const j of [1-ansicht,ansicht]){
   const reihe=aufnahmen[j]?.serie
   if(!reihe?.length)continue
   stift.strokeStyle=j?'#ffd583':'#8deac3'
   stift.setLineDash(j===ansicht?[]:[10,7])
   stift.beginPath()
   for(const f of reihe)stift.lineTo(x(j,f.t),h-4-(h-8)*f.schaden/achse.maximum)
   stift.stroke()
   stift.fillStyle=stift.strokeStyle
   for(const f of reihe)if(f.marken.length)stift.fillRect(x(j,f.t)-2,j?0:h-9,5,9)
  }
  stift.fillStyle='#fff'
  stift.fillRect(clamp(x(ansicht,zeit)-2,0,w-4),0,4,h)
 }
 kurven.onclick=e=>{
  play(false)
  setzen(achse.zeit(ansicht,e.offsetX/kurven.clientWidth))
 }
 $('marken').onchange=()=>{
  if(!wert('marken'))return
  const q=spruenge.get(wert('marken'))
  if(!q)return
  play(false)
  if(q.ziel!=null){
   fest=q.ziel;$('folgen').value=String(fest)
   wechseln(false)
  }
  setzen(q.t,q);$('marken').selectedIndex=0
 }
 $('folgen').onchange=()=>{
  sprung=null
  fest=wert('folgen')===''?null:+wert('folgen')
  wechseln(false)
  if(aufnahme&&index>=0)$('treffer').textContent=befund56(film,index,fest,aufnahme)
 }
 function oeffnen(i,position){
  if(!aufnahmen[i]?.serie.length)return
  ansicht=i;film=aufnahmen[i].serie
  if(kamera)kamera.ziel=null
  $('paar').hidden=!aufnahmen[1-i]?.serie.length
  $('paar').textContent=i?'Film A':'Film B'
  ab=film[0].t;bis=film.at(-1).t
  $('zeit').max=film.length-1
  achse=zeitachse55(aufnahmen.map(a=>a.serie))
  if(position==null)fest=null
  const anzahl=plaene[i].anzahl
  liste('folgen',[['','Automatik'],...Array.from({length:anzahl},(_,j)=>[j,'Ziel '+(j+1)])],fest??'')
  $('folgen').hidden=anzahl===1
  spruenge=new Map(spruenge56(film).map(q=>[q.key,q]))
  const marken=Array.from(spruenge.values(),q=>[q.key,(q.t-achse.nullpunkt[i]).toFixed(2)+' s · '+q.text])
  liste('marken',[['','Ereignisse · '+marken.length],...marken],'')
  $('marken').disabled=!marken.length
  if(position==null){
   $('filmGore').value=optionen.gore
   kamera={winkel:-.24,neigung:.12,abstand:3.3}
   wechseln(false)
  }
  setzen(position??ab)
  dialog(null);$('film').hidden=false;$('filmPlay').focus()
  play(position==null||spielt)
 }
 $('filmStart').onclick=()=>oeffnen(wahl)
 $('paar').onclick=()=>oeffnen(1-ansicht,achse.wechseln(ansicht,1-ansicht,zeit))
 function einzelbild(d){
  play(false)
  setzen(film[clamp(+(wert('zeit')||0)+d,0,film.length-1)].t)
 }
 $('vorher').onclick=()=>einzelbild(-1)
 $('nachher').onclick=()=>einzelbild(1)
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
  if(!film||e.target?.tagName==='SELECT'||!/^Key[WASDQE]$/.test(e.code))return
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
  const e=aufnahme.enemies[fest??film[index].fokus]||aufnahme.enemies[0]
  if(!k.frei){
   const y=e.y+(e.hp&&!['ground','crawl'].includes(e.impact?.posture)?1.06:.39)
   if(k.ziel!==e.id){
    ausrichten56(aufnahme,e,k,y)
    k.ziel=e.id
   }
   const d=k.abstand*Math.cos(k.neigung)
   k.x=e.x-d*Math.sin(k.winkel);k.z=e.z+d*Math.cos(k.winkel)
   k.y=y+k.abstand*Math.sin(k.neigung)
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
   $('treffer').textContent=befund56(film,i,fest,aufnahme,sprung)
   const zeilen=plaene.map((_,j)=>{
    const reihe=aufnahmen[j]?.serie,ende=reihe?.at(-1),el=document.createElement('span')
    const punkt=ende&&reihe.findLast(q=>q.t<=achse.wechseln(ansicht,j,zeit)+.00001)
    const stand=punkt?punkt.schaden+' / '+ende.schaden+' LP verloren'+
     (punkt.blut?' · davon '+punkt.blut+' durch Blutverlust':'')+(punkt.ko?' · '+punkt.ko+' K.o.':''):ende?'Vorlauf':'ausstehend'
    el.textContent=(ansicht===j?'▸ ':'')+titel(j)+' · '+stand
    return el
   })
   $('werte').replaceChildren(...zeilen)
   verlauf()
  }
  flug(dt)
  zeichnen(aufnahme,zeit-alt,kamera,o,ereignisse,spielt,neu?rueckblick56(film,i,o):null)
  if(zeit>=bis&&spielt)play(false)
 }
 return {
  get aktiv(){return !!film},frame,
  start(s){
   band=s.probe53?aufnahme53():null
   if(band)aufnahmen[wahl]=band
   else{aufnahmen=[];plaene=[]}
   $('befund').hidden=!band
   if(band){band.bild(s);$('befund').textContent=s.probe53.anzahl+(s.probe53.anzahl===1?' Ziel':' Ziele')+' · '+s.probe53.distanz+' m · '+s.probe53.tempo*100+' %'}
  },
  pause(){
   $('wechsel').hidden=!band||plaene.length<2
   if(!$('wechsel').hidden)$('wechsel').textContent='Vergleich starten · '+titel(1-wahl)
   $('filmStart').hidden=!band||band.serie.length<2
   if(band){band.bild(status());$('befund').hidden=true}
  },
  ende(probe){
   band=null;$('befund').hidden=true
   // Nur beim Wechsel A/B oder einem Neustart die Vergleichsfilme behalten.
   if(!probe){aufnahmen=[];plaene=[];film=aufnahme=achse=spruenge=null}
  },
  neu:starte,
  event(s,e){band?.event(s,e)},
  bild(s){
   if(!band)return
   band.bild(s)
   const el=$('befund')
   el.hidden=s.mode!=='play'
   if(band.text){
    const zeile=(plaene.length>1?(wahl?'B':'A')+' · ':'')+band.text
    if(el.textContent!==zeile)el.textContent=zeile
   }
  }
 }
}
