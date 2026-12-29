import {dach87} from './werkhof-hqbau84.js'
import {hqHoehe} from './werkhof-plan.js'
import {strom86} from './werkhof-posten86.js'
// Zweitbild im existierenden WebGL-Kontext. Der kleine Ausschnitt wird vor
// dem Hauptbild gerendert. Das Hauptbild überschreibt ihn im selben Frame.
import {kameras} from './werkhof-lage83.js'
import {bezirke84,imBesitz} from './werkhof-felder85.js'
import {aktiv85} from './werkhof-posten85.js'
import {eyes,clear,smokeFree} from './space.js'
import {gasClear} from './wirkung.js'
import {wetterlage} from './werkhof-wetter82.js'

export const blick84=['Dach','Nord','West','Ost','Süd',...bezirke84.map(r=>r.name)]
// Aussenkameras sitzen über den Anfahrten. Ihre Blickachse folgt dem
// Relaisplatz, die eigentliche Leitstellenansicht bleibt auf dem Hauptbild.
const mast85=[[-3,8.9,-64],[-78,8.6,-13],[76,8.6,-12],[-34,8.8,60]]
const mastHQ=hqHoehe+2.74
const rand84=[[0,hqHoehe+10,14,0,hqHoehe,7],[0,mastHQ,-3.6,0,1,-29],[-12.8,mastHQ,7,-38,1,7],[12.8,mastHQ,7,38,1,7],[0,mastHQ,17.6,0,1,43]]
for(const r of bezirke84)rand84.push([...mast85[r.id],r.x,1,r.z])
export function wechsel84(h){
 // Eine verlorene Verbindung behält ihr Standbild „Kein Signal“, bis der
 // Spieler umschaltet. Beim Durchschalten freie Bezirke überspringen.
 do h.dachblick84=((h.dachblick84||0)+1)%blick84.length
 while(h.dachblick84>=5&&!imBesitz(h,bezirke84[h.dachblick84-5]))
 h.monitor83=true;h.kamera83=0
}
const breite=256,hoehe=144
const band=18
// IR-Umrisse nur in der aktuellen Sichtlinie. Keine Ortung durch Beton,
// Rauch, leere oder ausser Betrieb genommene Überwachungsposten.
function ir85(s,c,cam,punkt){
 const markiere=(e,wagen)=>{
  if(!(e.hp>0)||e.escaped||e.abgerechnet||e.resigned||e.ko)return
  const q=wagen?{x:e.x,y:e.box.high+.1,z:e.z}:eyes(e)
  punkt.set(q.x,q.y,q.z).project(cam)
  if(Math.abs(punkt.x)>1||Math.abs(punkt.y)>1||Math.abs(punkt.z)>1)return
  if(!clear(s,cam.position,q,.05,false,wagen?e.id:null)||!smokeFree(s,cam.position,q)||!gasClear(s,cam.position,q))return
  const x=(1+punkt.x)*breite*.5,y=(1-punkt.y)*hoehe*.5,r=wagen?5:2.5
  c.strokeStyle='#101e18';c.lineWidth=3
  c.strokeRect(x-r,y-r,2*r,2*r)
  c.strokeStyle=wagen?'#ffbe6c':'#fbffe7';c.lineWidth=1
  c.strokeRect(x-r,y-r,2*r,2*r)
 }
 for(const e of s.enemies)markiere(e,false)
 for(const v of s.hof.wagen)if(v.box)markiere(v,true)
}
export function monitor83(renderer,scene){
 const T=globalThis.THREE,cam=new T.PerspectiveCamera(73,breite/hoehe,.19,112)
 const rahmen=document.getElementById('hofMonitor83'),bild=rahmen.querySelector('canvas')
 const titel=rahmen.querySelector('span'),c=bild.getContext('2d',{alpha:false})
 const leistung=document.createElement('output')
 leistung.id='hofFps83';leistung.hidden=true;rahmen.after(leistung)
 const punkt=new T.Vector3(),quelle=renderer.domElement,fenster=new T.Vector4(),schnitt=new T.Vector4()
 let einsatz,naechstes=0,aufnahme=[],film=[],beginn,flug,n=0,seit=0,signal=''
 function reset(){
  rahmen.hidden=leistung.hidden=true;einsatz=flug=null;film=[];aufnahme=[];signal='';beginn=0;naechstes=0
  n=seit=0;leistung.textContent=''
 }
 function live(s){
  const h=s.hof
  if(h!==einsatz){reset();einsatz=h}
  if(leistung.hidden===!!h.messung83){
   leistung.hidden=!h.messung83
   n=0;seit=performance.now();leistung.textContent=''
  }
  if(h.messung83){
   const jetzt=performance.now()
   n++
   if(jetzt-seit>=800){
    const m=performance.memory
    leistung.textContent=Math.round(n*1000/(jetzt-seit))+' FPS · '+quelle.width+' × '+quelle.height+
     (m?' · JS '+Math.round(m.usedJSHeapSize/1048576)+' MB':'')
    seit=jetzt;n=0
   }
  }
  const b=h.kamera83?kameras(h)[h.kamera83-1]:null
  const revier=bezirke84[h.dachblick84-5]
  const dach=h.monitor83&&(h.luft||revier||h.hqBild86&&h.dachblick84===0)
  if((!h.wieder83||h.luft?.art!=='predator')&&(flug||film.length)){flug=null;film=[];aufnahme=[]}
  if(film.length&&h.zeit-beginn<film.length*.125)return
  if((!b&&!dach)||h.shop){rahmen.hidden=true;signal='';return}
  const status=b?('KAMERA '+h.kamera83):blick84[h.dachblick84||0].toUpperCase()
  const gestört=h.radarDefekt84||h.stoerung>h.zeit||!strom86(h,b||{revier85:revier?.id})||
   (b?!aktiv85(h,b)||!b.rest||b.ausBis83>h.zeit:revier&&!imBesitz(h,revier))
  const name=gestört?'KEIN SIGNAL':status+(h.nacht85?' · IR':' · LIVE')
  rahmen.hidden=false
  if(h.zeit<naechstes&&signal===name)return
  naechstes=h.zeit+(h.profil83===1?.33:.2);signal=titel.textContent=name
  rahmen.classList.toggle('nacht85',!!h.nacht85&&!gestört)
  rahmen.classList.toggle('signalverlust85',!!gestört)
  if(gestört){
   c.fillStyle='#0e191b';c.fillRect(0,0,breite,hoehe)
   return
  }
  if(b){
   cam.position.set(b.x+Math.sin(b.yaw)*.25,b.y+1.7,b.z-Math.cos(b.yaw)*.25)
   cam.rotation.set(b.pitch,-b.yaw,0,'YXZ')
  }else{
   const [x,y,z,a,b,c]=rand84[h.dachblick84||0]
   const aufbau=revier?0:dach87(h)-hqHoehe
   const versatz=aufbau||(!revier&&h.maxHp>=15000&&h.dachblick84===1?2.58:0)
   cam.position.set(x,y+versatz,z);cam.lookAt(a,b+(h.dachblick84?0:aufbau),c)
  }
  const f=Math.min(1,quelle.width/breite,quelle.height/hoehe),w=Math.floor(breite*f),v=Math.floor(hoehe*f)
  const ratio=renderer.getPixelRatio(),test=renderer.getScissorTest()
  renderer.getViewport(fenster);renderer.getScissor(schnitt)
  try{
   renderer.setViewport(0,0,w/ratio,v/ratio)
   renderer.setScissor(0,0,w/ratio,v/ratio);renderer.setScissorTest(true)
   renderer.render(scene,cam)
   if(h.nacht85){
    // Die Verstärkung nachts anheben, bei Tageslicht und dichtem Nebel
    // die hellen Flächen unter der Sättigungsgrenze halten.
    const hell=.84+wetterlage(h).nacht*.95
    c.filter='grayscale(1) brightness('+hell+') contrast(1.19) sepia(1) hue-rotate(77deg) saturate(2.2)'
   }
   c.drawImage(quelle,0,quelle.height-v,w,v,0,0,breite,hoehe)
   if(h.nacht85){
    c.filter='none'
    ir85(s,c,cam,punkt)
   }
  }finally{
   renderer.setViewport(fenster);renderer.setScissor(schnitt);renderer.setScissorTest(test)
  }
 }
 // Eine optionale kurze Bildfolge der verbundenen Predator-Optik.
 // Nie Spielzustand oder Treffer zurückspulen, kein Zugriff aufs Netzwerk.
 let weiter=0
 function wiederholung(h){
  if(!h.wieder83||h.luft?.art!=='predator')return
  const q=h.luft.flug
  // Beim Wechsel zur Übersicht fliegt die Rakete ohne Kamera weiter.
  // In diesem Fall liegt kein Bild des späteren Einschlags vor.
  if(!q&&flug&&flug.ende==null){flug=null;aufnahme=[]}
  if(q){
   if(flug!==q){flug=q;aufnahme=[];weiter=0}
   if(weiter<=h.zeit){
    const frame=aufnahme.length<band?document.createElement('canvas'):aufnahme.shift()
    frame.width=breite;frame.height=hoehe
    const g=frame.getContext('2d',{alpha:false})
    const k=Math.min(quelle.width/breite,quelle.height/hoehe)
    if(h.luft.waerme)g.filter=h.schwarz?'grayscale(1) invert(1)':'grayscale(1)'
    g.drawImage(quelle,(quelle.width-breite*k)/2,(quelle.height-hoehe*k)/2,breite*k,hoehe*k,0,0,breite,hoehe)
    aufnahme.push(frame);weiter=h.zeit+.1
   }
  }
  if(flug&&flug.ende!=null&&(h.zeit-flug.ende>=.32||!q)&&aufnahme.length){
   film=aufnahme;aufnahme=[];beginn=h.zeit
   // Dieselbe Ladung nur einmal zeigen.
   weiter=Infinity
  }
  if(!film.length)return
  const frame=film[Math.floor((h.zeit-beginn)/.125)]
  if(!frame){film=[];return}
  rahmen.hidden=false;signal=''
  rahmen.classList.remove('nacht85','signalverlust85')
  titel.textContent='PREDATOR · WIEDERHOLUNG'
  c.drawImage(frame,0,0)
 }
 return {live,wiederholung,reset}
}
