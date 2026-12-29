// Die Bildschicht der Kampagne berechnet Regen, Schnee und Böen bereits
// aus der Spielzeit. Auch Branddauer, Erkennung und Windversatz lesen genau
// dieses Wetter. Kein zusätzlicher Partikeleffekt oder Zufallszustand.
import {karte,indexiere} from './swiss-karte.js'
import {wetterlage,dachfelder,ueberdacht} from './swiss-wetter.js'
const staerke={2:.32,4:.38,5:.43,7:.52,9:.51,13:.22}
const cache=new WeakMap()
function draussen(s,x,y,z){
 const n=s.sw?.n
 if(!staerke[n]||s.op!=='swiss'+String(n).padStart(2,'0'))return
 const m=karte(s.op)
 let lage=cache.get(m)
 if(!lage){
  // Schrägdächer, Tunnel und geschlossene Räume wie im Partikelshader,
  // zusätzlich schmale Vordächer aus den tatsächlichen Wandplänen.
  const platten=m.solids.filter(b=>b.kind==='sroof'||b.w>=1.3&&b.d>=1.3&&b.h<.91&&
    ['sbau','sglass','sonnrain','sflug'].includes(b.kind))
  const suche=indexiere(platten,b=>[b.x-b.w/2,b.x+b.w/2,b.z-b.d/2,b.z+b.d/2])
  lage={felder:dachfelder(m),suche}
  cache.set(m,lage)
 }
 if(ueberdacht(lage.felder,x,y,z))return
 for(const b of lage.suche(x,z)){
  if(b.y+b.h/2>y+.04&&Math.abs(b.x-x)<=b.w/2&&Math.abs(b.z-z)<=b.d/2)return
 }
 if(lage.t!==s.t||!lage.w){
  lage.t=s.t
  lage.w=wetterlage(n,s.t||0)
 }
 return lage.w
}
export function wetterSicht142(s,p=s.p){
 if(!s.sw||!p||p===s.p&&s.sw.seat)return 1
 const w=draussen(s,p.x,p.y+(p.eye||1.56),p.z)
 return w?1-Math.min(.45,staerke[s.sw.n]*(w.nebel+.22*w.menge)):1
}
export function wetterfilm53(s,p){
 return draussen(s,p.x,p.y+.06,p.z)
}
export function branddauer142(s,p){
 const w=draussen(s,p.x,p.y+.06,p.z)
 return w?1-w.menge*(w.schnee?.28:.52):1
}
// Der Windversatz wird beim Start in die normierte Anfangsrichtung
// eingerechnet. Die Flugprüfung bleibt exakt, die Intervention verwendet
// weiterhin ihre eigene Korrekturtabelle ohne doppelten Wind.
export function flugwind142(s,id,p,v,tempo){
 if(!s.sw||!['bow','compound','luchs','flare','gl','sechser','werfer'].includes(id))return
 const w=draussen(s,p.x,p.y,p.z)
 if(!w)return
 const f=(id==='flare'?.22:.094)/tempo
 const x=v.x+w.vx*f,z=v.z+w.vz*f
 const norm=Math.hypot(x,v.y,z)
 v.x=x/norm;v.y/=norm;v.z=z/norm
}
export function wurfwind142(s,q,dt){
 if(!s.sw||q.bounces>=2)return
 const w=draussen(s,q.x,q.y,q.z)
 if(!w)return
 q.vx+=.19*w.vx*dt;q.vz+=.19*w.vz*dt
}
