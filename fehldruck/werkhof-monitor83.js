// Zweitbild im existierenden WebGL-Kontext. Der kleine Ausschnitt wird vor
// dem Hauptbild gerendert. Das Hauptbild überschreibt ihn im selben Frame.
import {kameras} from './werkhof-lage83.js'
export const blick84=['Dach','Nord','West','Ost','Süd']
const rand84=[[0,22,14,0,12,7],[0,15,-3.6,0,1,-29],[-12.8,15,7,-38,1,7],[12.8,15,7,38,1,7],[0,15,17.6,0,1,43]]
export function wechsel84(h){
 h.dachblick84=((h.dachblick84||0)+1)%blick84.length
 h.monitor83=true;h.kamera83=0
}
const breite=256,hoehe=144
const band=18
export function monitor83(renderer,scene){
 const T=globalThis.THREE,cam=new T.PerspectiveCamera(73,breite/hoehe,.19,112)
 const rahmen=document.getElementById('hofMonitor83'),bild=rahmen.querySelector('canvas')
 const titel=rahmen.querySelector('span'),c=bild.getContext('2d',{alpha:false})
 const leistung=document.createElement('output')
 leistung.id='hofFps83';leistung.hidden=true;rahmen.after(leistung)
 const quelle=renderer.domElement,fenster=new T.Vector4(),schnitt=new T.Vector4()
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
  const dach=h.luft&&h.monitor83
  if((!h.wieder83||h.luft?.art!=='predator')&&(flug||film.length)){flug=null;film=[];aufnahme=[]}
  if(film.length&&h.zeit-beginn<film.length*.125)return
  if((!b&&!dach)||h.shop){rahmen.hidden=true;signal='';return}
  const status=b?('KAMERA '+h.kamera83):blick84[h.dachblick84||0].toUpperCase()
  const gestört=h.radarDefekt84||h.stoerung>h.zeit||h.dunkel83||b&&(!b.rest||b.ausBis83>h.zeit)
  const name=gestört?'KEIN SIGNAL':status+' · LIVE'
  rahmen.hidden=false
  if(h.zeit<naechstes&&signal===name)return
  naechstes=h.zeit+.2;signal=titel.textContent=name
  if(gestört){
   c.fillStyle='#0e191b';c.fillRect(0,0,breite,hoehe)
   return
  }
  if(b){
   cam.position.set(b.x+Math.sin(b.yaw)*.25,b.y+1.7,b.z-Math.cos(b.yaw)*.25)
   cam.rotation.set(b.pitch,-b.yaw,0,'YXZ')
  }else{
   const [x,y,z,a,b,c]=rand84[h.dachblick84||0]
   cam.position.set(x,y,z);cam.lookAt(a,b,c)
  }
  const f=Math.min(1,quelle.width/breite,quelle.height/hoehe),w=Math.floor(breite*f),v=Math.floor(hoehe*f)
  const ratio=renderer.getPixelRatio(),test=renderer.getScissorTest()
  renderer.getViewport(fenster);renderer.getScissor(schnitt)
  try{
   renderer.setViewport(0,0,w/ratio,v/ratio)
   renderer.setScissor(0,0,w/ratio,v/ratio);renderer.setScissorTest(true)
   renderer.render(scene,cam)
   c.drawImage(quelle,0,quelle.height-v,w,v,0,0,breite,hoehe)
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
  titel.textContent='PREDATOR · WIEDERHOLUNG'
  c.drawImage(frame,0,0)
 }
 return {live,wiederholung,reset}
}
