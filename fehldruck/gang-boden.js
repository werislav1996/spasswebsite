// Die Kollisionsrampe bleibt durchgehend. Nur beim Planen einer Landung
// brauchen wir die Oberseite der tatsächlich gebauten einzelnen Stufe.
import {floorAt,ramps} from './layout.js'
import {karte,abschnitt} from './swiss-karte.js'
import {spielorte,tramPose} from './extras.js'
import {stand} from './space.js'
import {werkhof} from './werkhof-plan.js'

// Auf diesen drei Auflagen nehmen roll(), hafen() und boee() die Wache
// entlang der Welt-Z-Achse mit. null kennzeichnet den festen Boden.
export function versatz(s,e){
 if(s.op==='sturm'&&e.y>4.69&&e.x>33&&e.x<42)return s.stegVersatz??0
 if(s.op==='port'&&e.x>=65&&e.y<=4&&e.ground!==false)return -(s.frachter??0)
 if(s.op==='depot'&&e.y<=3.5&&Math.abs(e.x-54)<1.31){
  const z=tramPose(s,54).z
  if(e.z>z-10&&e.z<z+21.64)return z
 }
 return null
}

function stufe(p,u,dx,dz,y,dy,n,belag){
 const i=Math.min(n-1,Math.floor(u*n)),mitte=(i+.5)/n
 // Eine Sohle ist 31,5 cm lang, ein Zürcher Tritt nur 29 cm tief.
 // Der Überstand gehört auf die Talseite. Auf breiten Stufen den
 // geplanten Auftritt nur an der Kante und nur längs verschieben.
 const sohle=.159/Math.hypot(dx,dz),rand=Math.min(.5/n,sohle)
 const schub=Math.max(i/n+rand,Math.min((i+1)/n-rand,u))-u-Math.sign(dy)*(sohle-rand)
 p.x+=dx*schub
 p.z+=dz*schub
 p.y=y+dy*mitte+belag
 p.stufe=true
}
function auflage(s,p){
 const {x,y,z}=p
 if(s.sw){
  // Untergrund und Bodenindex wählen erst die Etage aus. Ein paralleler
  // Lauf, eine Stiege über dem Gang oder ein Podest darf sie nicht ändern.
  const m=karte(s.op)
  for(const o of m.boden(x,z)){
   const w=o.w
   if(w?.kind!=='stairs'||x<o.l||x>o.u||z<o.t||z>o.f)continue
   const {a,b}=w,dy=b.y-a.y,u=abschnitt(w,x,z)
   if(u<=0||u>=1||Math.abs(dy)<=.05||Math.abs(a.y+u*dy-y)>1e-6)continue
   const dx=b.x-a.x,dz=b.z-a.z
   if((a.x+dx*u-x)**2+(a.z+dz*u-z)**2>(w.w/2)**2)continue
   // haustreppe() im Mietshaus, weg() für die übrigen Verbindungen.
   const lauf=w.zuerich&&m.stiegen.find(q=>q.a===a&&q.b===b)
   stufe(p,u,dx,dz,a.y,dy,lauf?lauf.zahl:Math.ceil(Math.abs(dy)/.165),lauf ? .0005 : 0)
   return
  }
 }else if(s.op!=='bahnhof'){
  // stairwork() in der Druckerei und den weiteren Einsätzen. Die optisch
  // umlaufenden Bänder am HB bewegen die KI nicht mit.
  const stiegen=s.hof?werkhof.ramps:s.op?spielorte[s.op].ramps:ramps
  for(const [l,r,t,f,achse,lo,hi,zahl] of stiegen){
   if(x<l||x>r||z<t||z>f)continue
   const quer=achse==='x',u=quer?(x-l)/(r-l):(z-t)/(f-t)
   if(Math.abs(lo+u*(hi-lo)-y)>1e-6)continue
   stufe(p,u,quer?r-l:0,quer?0:f-t,lo,hi-lo,s.hof?zahl:Math.round(Math.abs(hi-lo)*5.6),.005)
   return
  }
 }
}

export function tritt(s,e,x,z,vorY=e.y){
 if(s.huttwilBoden)return s.huttwilBoden(e,x,z)
 // Im Kabelkanal ist der Fussboden unter der Strasse ebenfalls
 // begehbar. Für alle bisherigen Karten bleibt die Untergrenze bei null.
 const tief=s.hof?werkhof.tunnelboden:0
 const vorher=Number.isFinite(vorY)&&vorY>=tief
 const h=Number.isFinite(e.y)&&e.y>=tief?e.y:vorher?vorY:0
 const p={x,y:h,z,stufe:false}
 // Die Wache darf auf der Rampe bereits etwas unterhalb der Zielstufe
 // stehen. Ein ganzes Geschoss tiefer und -50 sind keine Landeflächen.
 for(let i=0;i<2;i++){
  p.y=floorAt(p.x,p.z,h+.16,s)
  if(p.y>=tief&&Math.abs(p.y-h)<.4){
   auflage(s,p)
   const dx=p.x-e.x,dz=p.z-e.z
   // Bei langen Schritten auch den Weg zum Ziel auf dünne Türblätter
   // prüfen. stand() beachtet Öffnungsgrad, Geländer und bewegte Deckung.
   if(Math.abs(p.y-h)<.39&&(!vorher||Math.abs(p.y-vorY)<.41)&&
      stand(s,p.x,p.y,p.z,.18,.38)&&
      (dx*dx+dz*dz<.45**2||stand(s,e.x+dx*.5,(h+p.y)*.5,e.z+dz*.5,.18,.38)))return p
  }
  // Am offenen Rand die Sohle weiter zurücknehmen als am nächsten Tritt.
  const anteil=p.y<h-.6 ? .25 : .5
  p.x=e.x+(x-e.x)*anteil;p.z=e.z+(z-e.z)*anteil;p.stufe=false
 }
 // Der Körper steht bereits an einer kollisionsgeprüften Stelle.
 p.x=e.x;p.z=e.z;p.y=h
 auflage(s,p)
 return p
}
