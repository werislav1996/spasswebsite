// Optionaler Beobachter der echten Eingabefahrten. Kein Zugriff aus der Spielseite.
// POSTENPROBE=1 node tests/route.mjs direkt. POSTENPROBE=referenz erwartet die
// alten Fehler in 19b7547. POSTENDATEI schreibt wahlweise das lokale Rohprotokoll.
import assert from 'node:assert/strict'
const grenzgang=process.env.SCHWELLEN?(await import('./schwellen.mjs')).grenzgang:null
import {appendFileSync} from 'node:fs'
import {deployed} from '../dienst.js'
import {active} from '../combat.js'
import {dist,eyes,clear,smokeFree,stand} from '../space.js'
import {floorAt} from '../layout.js'
import {tramPose} from '../extras.js'
import {projektion} from '../blick.js'

globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
await import('../../assets/cast/three.min.js')
const {cast}=await import('../actors.js')
const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const ref=process.env.POSTENPROBE==='referenz',file=process.env.POSTENDATEI
const xyz=q=>q&&[q.x,q.y,q.z]
const key=e=>e.posten||e.id
const fmt=(_,v)=>typeof v==='number'?+v.toFixed(4):v
const points=[1.56,1.01,.33]
function plattform(s){
 if(s.op==='depot')return tramPose(s,54).z
 if(s.op==='port')return -(s.frachter??0)
 if(s.op==='sturm')return s.stegVersatz??0
 return 0
}
function mitfahrt(s,a,z){
 if(s.op==='depot')return a.y<=3.5&&Math.abs(a.x-54)<1.31&&a.z>z-10&&a.z<z+21.64
 if(s.op==='port')return a.x>=65&&a.y<=4
 if(s.op==='sturm')return a.y>4.69&&a.x>33&&a.x<42
 return false
}
// Alle 120 Hz vergleichen, auch wenn gerade kein Bild angefordert wird.
// Für einen kleinen Weg reichen Anfang, Mitte und Ende mit Körperradius.
// Das Umsetzen durch das Fahrzeug wird vor der Geschwindigkeitsprüfung abgezogen.
function weg(s,a,e,vor,z){
 const dt=s.t-vor.t,dz=mitfahrt(s,a,vor.boden)?z-vor.boden:0
 const d=Math.hypot(e.x-a.x,e.z-a.z-dz)
 const stoss=Math.max(a.push||0,(e.push||0)*Math.exp(3.5*dt))
 const rangieren=s.op==='depot'||s.op==='tunnel'||s.op==='vault'?2.7:0
 const max=(4.47+stoss+rangieren)*dt+.00001
 if(d>max)return ['Tempo',d,max,dz]
 const f=floorAt(e.x,e.z,e.y,s)
 const fall=Math.max(Math.abs(a.vy||0),Math.abs(e.vy||0))+16.8*dt
 if(Math.abs(a.y-e.y)>Math.max(fall*dt+.004,.002)&&
    (Math.abs(e.y-f)>.002||e.y-a.y>.391||a.y-e.y>.591))return ['Höhe',a.y,e.y,f]
 if(d>.00001||Math.abs(dz)>.00001){
  const x=(a.x+e.x)/2,y=Math.max(a.y,e.y),mz=(a.z+dz+e.z)/2
  if(!stand(s,x,y,mz,.235,1.65)||!stand(s,e.x,e.y,e.z,.235,1.65))return ['Durchgang',xyz(a),xyz(e),dz]
 }
}
function sicht(s,e,frustum){
 const a=eyes(s.p)
 let frei=0,bild=0,rauch=0
 for(const [n,h] of points.entries()){
  const q={x:e.x,y:e.y+h-(e.duck||0)*(n===2?0:1),z:e.z}
  if(clear(s,a,q))frei|=1<<n
  if(frustum(q))bild|=1<<n
  if(!smokeFree(s,a,q))rauch|=1<<n
 }
 return {frei,bild,rauch,sichtbar:frei&bild&~rauch}
}
export function beobachter(id,route){
 const grenze=process.env.SCHWELLEN?grenzgang(id,route):null
 let crew,old,tick=0,bilder=0,bis=0,meter=0,checkpoints=0,prüfungen=0,vor
 const fehler=[],wechsel=[]
 const ratio=Number(process.env.SEITE)||16/9
 const frame=s=>{crew.update(s,1/60,{});bilder++}
 function start(s){
  grenze?.start(s)
  if(!crew){
   crew=cast(new THREE.Scene(),images,s);frame(s)
   old=s.enemies.map(e=>({...e,an:deployed(s,e),rig:crew.rigs[e.id].root.visible}))
  }
  vor={boden:plattform(s),stage:s.stage,x:s.p.x,y:s.p.y,z:s.p.z,t:s.t,swap:s.flags.swap,lift:s.flags.lift}
 }
 function end(s){
  if(vor.stage!==s.stage)grenze?.wechsel(s)
  tick++
  const umbruch=vor.stage!==s.stage||!!vor.lift!==!!s.flags.lift||!!vor.swap!==!!s.flags.swap
  if(umbruch){bis=tick+18;checkpoints++}
  const kritisch=umbruch||tick<=bis||tick<12||(!s.op&&(Math.abs(s.p.x-64.4)<.5&&s.p.y>4&&s.p.z<23||s.pose?.id==='plate'&&s.t-s.pose.start>2.49))||s.op==='tower'&&Math.abs(s.t-s.openAt)<.48
  const zeichnen=kritisch||tick%4===0
  if(zeichnen)frame(s)
  const frustum=kritisch?projektion(s,ratio):null
  const zeilen=[],boden=plattform(s)
  for(const e of s.enemies){
   const a=old[e.id],an=deployed(s,e),rig=crew.rigs[e.id].root.visible
   const d=dist(e,a)
   if(a.hp&&e.hp){
    meter+=d
    if(an!==a.an)fehler.push([tick,e.id,'Anwesenheit',a.an,an])
    if(zeichnen&&rig!==a.rig)fehler.push([tick,e.id,'Modell',a.rig,rig])
    const problem=weg(s,a,e,vor,boden)
    if(problem)fehler.push([tick,e.id,...problem,xyz(a),xyz(e)])
    if(zeichnen&&active(s,e)&&!rig)fehler.push([tick,e.id,'unsichtbar aktiv'])
   }
   if(kritisch){
    const ray=sicht(s,e,frustum)
    if(umbruch&&!s.op&&(s.stage===3||s.stage===5)&&e.group===s.stage){
     const check={stage:s.stage,zeit:s.t,p:xyz(s.p),id:e.id,entfernung:dist(e,s.p),vorher:a.an,jetzt:an,modell:[a.rig,rig],vorherSicht:a.ray,nachherSicht:ray,lp:e.hp}
     wechsel.push(check)
     if([9,10,13,21,23,24].includes(e.id))console.log('Übergang',JSON.stringify(check,fmt))
    }
    if(file)zeilen.push({id:e.id,platz:key(e),abschnitt:e.group,zLokal:mitfahrt(s,e,boden)?e.z-boden:null,zustand:e.state,von:xyz(a),nach:xyz(e),eingang:xyz(e.home),ziel:xyz(e.route[0]||e.goal||e.dispatch),an,rig,lp:e.hp,alarm:e.evidence,letzterKontakt:e.lastSeen,...ray})
    a.ray=ray;prüfungen++
   }
   a.x=e.x;a.y=e.y;a.z=e.z;a.push=e.push;a.vy=e.vy;a.hp=e.hp;a.an=an
   if(zeichnen)a.rig=rig
  }
  if(zeilen.length)appendFileSync(file,JSON.stringify({id,route,tick,t:s.t,stage:s.stage,kamera:xyz(s.p),blick:[s.p.yaw,s.p.pitch],format:ratio,wachen:zeilen},fmt)+'\n')
 }
 function fertig(){
  grenze?.fertig()
  console.log('POSTEN',id,route,{tick,bilder,prüfungen,checkpoints,meter:Math.round(meter),fehler:fehler.length},fehler.slice(0,8))
  if(ref){
   assert.equal(id,'story');assert.equal(route,'direkt')
   for(const i of [9,10,13,21,23]){
    const q=wechsel.find(e=>e.id===i)
    assert(q&&!q.vorher&&q.jetzt&&q.vorherSicht.frei&1&&q.nachherSicht.frei&1&&q.modell[1]&&!q.modell[0],'Referenzfall '+i)
   }
  }else{
   assert.deepEqual(fehler.slice(0,10),[])
   if(id==='story')for(const i of [9,10,13,21,23,24]){
    const q=wechsel.find(e=>e.id===i)
    assert(q&&q.vorher&&q.jetzt&&q.modell[0]&&q.modell[1],'Druckhaus '+i)
   }
  }
 }
 return {start,end,fertig}
}
