// Ein Schuss setzt einen Abschnitt. Die Oberseite jedes Abschnitts ist
// zugleich die Stufe in floorAt und die echte Trefferfläche aus space.
import {vec,add,stand,eyes,clear,dist} from './space.js'
import {karte} from './swiss-karte.js'
import {bodenImGebiet,floorAt} from './layout.js'

const text=(emit,text)=>emit({type:'hint',text,duration:1.3})
const achse=q=>Math.abs(q.x)>.5
const schritt=.48
const hub=.145
function stufe(a,idx){
 const v=vec(a.winkel*Math.PI/2),p=add(a,v,idx*schritt)
 const w=achse(v)?schritt:1.32,d=achse(v)?1.32:schritt
 const high=a.y+.065+(a.rampe?idx*hub:0),low=high-.215
 return {x:p.x,y:high-.1075,z:p.z,w,d,h:.215,low,high,left:p.x-w/2,right:p.x+w/2,
  back:p.z-d/2,front:p.z+d/2,kind:'steg53',mat:'paper',dynamic:true}
}
function siegel(s,hit,emit){
 const id=hit.body?.door,bl=s.sw?.doors?.[id]
 if(!bl||bl.ziel||bl.open||bl.locked||bl.blocked||s.damage?.['sturm-'+id]?.level){
  text(emit,'Geschlossenes, entriegeltes Türblatt anvisieren');return
 }
 const liste=s.siegel53??=[]
 let q=liste.find(a=>a.id===id)
 if(!q){
  if(liste.length>=3)liste.shift()
  liste.push(q={id})
  text(emit,'Tür versiegelt · 12 s')
 }
 q.bis=s.t+12
}
export function bauen53(s,a,hit,emit){
 const modus=s.bau53
 if(!modus)return false
 if(modus===3){siegel(s,hit,emit);return true}
 const p=s.p
 if(!p.ground||p.motion||s.transit||s.sw?.seat)return true
 const winkel=Math.round(Math.atan2(Math.sin(a.yaw),Math.cos(a.yaw))*2/Math.PI)
 const v=vec(winkel*Math.PI/2),liste=s.stege53??=[]
 let q=liste.at(-1)
 const rampe=modus===1
 if(!q||s.t>q.zeit+.32||q.winkel!==winkel||q.rampe!==rampe||dist(q,p)>2.5){
  const mitte=add(p,v,.64)
  q={...mitte,rampe,winkel,teile:[]}
 }
 const i=q.teile.length
 if(i>=10)return true
 const b=stufe(q,i)
 // Eine dünne Schicht trägt nichts über Kartenränder hinaus. Treppen
 // benötigen auch am letzten Absatz echte Kopf- und Schulterfreiheit.
 if(!bodenImGebiet(s,b.x,b.z,floorAt(b.x,b.z,b.high,s))||!stand(s,b.x,b.high,b.z,.37,1.79)||
    !clear(s,eyes(p),{...b,y:b.high+.09},.03)||
    s.enemies.some(e=>e.hp>0&&dist(e,b)<.98&&Math.abs(e.y-b.high)<1.8))return true
 if(!i){
  // Keine fremde, gerade belastete Laufbahn unter den Füssen wegnehmen.
  if(liste.length>=3)return true
  liste.push(q)
 }
 q.teile.push(b);q.zeit=s.t;q.bis=s.t+19
 s.strahl142.nach={x:b.x,y:b.high,z:b.z}
 return true
}
export function ablauf53(s){
 if(s.siegel53?.some(a=>a.bis<=s.t||s.sw?.doors[a.id].ziel))s.siegel53=s.siegel53.filter(a=>a.bis>s.t&&!s.sw?.doors[a.id].ziel)
 if(s.stege53?.some(a=>a.bis<=s.t))s.stege53=s.stege53.filter(a=>a.bis>s.t)
}
export function bauGueltig53(s){
 const steg=q=>{
  if(!q||typeof q.rampe!=='boolean'||![q.x,q.y,q.z].every(a=>Number.isFinite(a)&&Math.abs(a)<9000)||
    !Number.isInteger(q.winkel)||Math.abs(q.winkel)>2||!(q.zeit>=0&&q.zeit<=s.t&&q.bis===q.zeit+19)||
    !Array.isArray(q.teile)||!q.teile.length||q.teile.length>10)return false
  return q.teile.every((b,i)=>{
   const echte=stufe(q,i)
   return b&&Object.keys(b).length===Object.keys(echte).length&&Object.entries(echte).every(([k,v])=>b[k]===v)
  })
 }
 return (s.stege53===undefined||Array.isArray(s.stege53)&&s.stege53.length<=3&&s.stege53.every(steg))&&
   (s.siegel53===undefined||!!s.sw&&Array.isArray(s.siegel53)&&s.siegel53.length<=3&&s.siegel53.every(a=>
    a&&Number.isInteger(a.id)&&karte(s.op).doors[a.id]&&Number.isFinite(a.bis)&&a.bis>=0&&a.bis<=s.t+12.001))
}
