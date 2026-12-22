// Die Simulation meldet die Lastphase. Die Messpunkte kommen in beiden
// Durchläufen aus der fertig gestellten Geometrie, nie aus einem IK-Ziel.
import assert from 'node:assert/strict'
import {floorAt} from '../layout.js'
import {dist} from '../space.js'

export function sohle(s,e,j,referenz){
 const knoten=referenz?j.knee:j.fuss
 assert(knoten&&j.leg.visible&&j.knee.visible&&knoten.visible,e.posten+' · Schuh fehlt')
 const p=knoten.localToWorld(new THREE.Vector3(0,referenz?-.443:-.093,.054))
 const m=knoten.matrixWorld.elements
 const neigung=Math.hypot(m[1],m[9])
 assert(Number.isFinite(p.x+p.y+p.z+neigung),e.posten+' · ungültige Sohle')
 // Nur waagrechte Flächen derselben Etage. Die Rampenhöhe von floorAt
 // ist an Stufen kein geeigneter Sollwert für die sichtbare Auflage.
 const eben=[0,-.12,.12].every(d=>Math.abs(floorAt(p.x+d*m[8],p.z+d*m[10],e.y,s)-e.y)<.0001)
 const hoehe=Math.abs(p.y-e.y)
 // Maximale Y-Abweichung von der Mitte bis zu einer der vier Ecken.
 const kante=.103*Math.abs(m[1])+.1575*Math.abs(m[9])
 const f=e.gang?.fuesse[j.side<0?0:1]
 return {p,eben,hoehe,neigung,unten:p.y-e.y-kante,
  plan:eben&&hoehe+kante<=.001,flach:eben&&hoehe<=.015&&neigung<=.05,
  // Im Altmodell sind beide Sohlen durchgehend um .085 rad seitlich
  // geneigt. Die zusätzliche Bodennähe ist kein Nachweis für Last.
  nah:eben&&hoehe<=.015&&Math.abs(m[1])<=.1&&Math.abs(m[9])<=.05,
  last:!!(f?.boden&&f.flach),nummer:f?.nummer}
}

// Grösster Abstand zweier Positionen derselben Standphase. Auch wenn der
// Schuh wieder zum Ausgangspunkt zurückkehrt, bleibt der Ausrutscher sichtbar.
function durchmesser(p){
 let d2=0
 for(let i=1;i<p.length;i++)for(let j=0;j<i;j++){
  const x=p[i].x-p[j].x,z=p[i].z-p[j].z
  d2=Math.max(d2,x*x+z*z)
 }
 return Math.sqrt(d2)
}
export function kontaktprobe(){
 const offen=new Map(),phasen=[]
 function ende(id){
  const q=offen.get(id)
  if(!q)return
  offen.delete(id)
  const {punkte,...daten}=q
  // Zwei Messpunkte sind das Minimum für eine Driftmessung. Die Ruhe
  // nach einem Schritt bleibt Teil der Phase, reine Standzeiten ebenfalls.
  if(q.bis>q.von)phasen.push({...daten,dauer:(q.bis-q.von)/120,drift:durchmesser(punkte)})
 }
 function messen(e,k,a,b){
  for(const [i,f] of b.fuesse.entries())for(const art of ['nah','flach','plan','belastet']){
   const id=e.id+'/'+i+'/'+art
   let q=offen.get(id)
   const last=art==='belastet'
   const kontakt=last?f.eben&&f.last:f[art]
   if(q&&(!kontakt||q.bis!==k-1||last&&q.nummer!==f.nummer)){
    ende(id);q=null
   }
   if(!kontakt)continue
   if(!q){
    q={art,posten:e.posten,rolle:e.sw.rolle,seite:i?'L':'R',von:k,weg:0,
     nummer:last?f.nummer:undefined,ort:[f.p.x,f.p.y,f.p.z],hoehe:0,neigung:0,punkte:[]}
    offen.set(id,q)
   }else q.weg+=dist(a,b)
   if(!q.punkte.length||dist(q.punkte.at(-1),f.p)>1e-10)q.punkte.push(f.p)
   q.bis=k
   q.hoehe=Math.max(q.hoehe,f.hoehe)
   q.neigung=Math.max(q.neigung,f.neigung)
  }
 }
 return {messen,ende(){
  for(const id of offen.keys())ende(id)
  return phasen
 }}
}
export function statistik(phasen,art){
 const alle=phasen.filter(q=>q.art===art)
 const bewegt=alle.filter(q=>q.weg>=.0001)
 const werte=bewegt.map(q=>q.dauer).sort((a,b)=>a-b)
 const fehler=alle.filter(q=>q.drift>.02||q.hoehe>.02||art!=='nah'&&q.neigung>.06)
 return {anzahl:alle.length,bewegt:bewegt.length,rechtsBewegt:bewegt.filter(q=>q.seite==='R').length,
  median_s:werte.length?(werte[Math.floor((werte.length-1)/2)]+werte[Math.floor(werte.length/2)])/2:null,
  max_s:werte.at(-1),
  max_m:alle.length?Math.max(...alle.map(q=>q.drift)):null,
  hoehe_m:alle.length?Math.max(...alle.map(q=>q.hoehe)):null,
  ausreisser:fehler.length,extrem:fehler.sort((a,b)=>b.drift-a.drift)[0]}
}
