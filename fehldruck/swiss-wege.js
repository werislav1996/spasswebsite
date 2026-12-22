import {karte,untergrund,abschnitt} from './swiss-karte.js'
import {dist,len,stand,face,angle,clear,eyes,sound} from './space.js'
import {focusLeft} from './fokus.js'
// Die Ortsgraphen beschreiben reale Laufwege zwischen Räumen und Passagen.
// Der lokale Hindernissuchlauf wird erst bei blockiertem direkten Schritt nötig.
const kopie=q=>({x:q.x,y:q.y,z:q.z,...(q.door==null?{}:{door:q.door})})
export function naechster(m,p){
 let best,low=Infinity
 const near=m.near(p.x,p.z)
 for(const a of near.length?near:m.points){
  const d=(a.x-p.x)**2+(a.z-p.z)**2+16*(a.y-p.y)**2
  if(d<low){low=d;best=a}
 }
 return best
}
export function weg(s,from,to){
 if(!to||!from)return []
 const m=karte(s.op),a=naechster(m,from),b=naechster(m,to)
 if(!a||!b)return []
 const offen=[a.i],wert=new Map([[a.i,0]]),via=new Map()
 while(offen.length){
  let j=0
  for(let k=1;k<offen.length;k++)if(wert.get(offen[k])<wert.get(offen[j]))j=k
  const u=offen.splice(j,1)[0]
  if(u===b.i)break
  for(const [i,d] of m.links[u]){
   const g=wert.get(u)+d
   if(g>=(wert.get(i)??Infinity))continue
   via.set(i,u);wert.set(i,g);if(!offen.includes(i))offen.push(i)
  }
 }
 if(!wert.has(b.i))return []
 const r=[]
 for(let i=b.i;i!=null;i=via.get(i))r.push(kopie(m.points[i]))
 r.reverse()
 if(len(from,a)<.22&&a.door==null)r.shift()
 if(len(b,to)>.05||!r.length)r.push(kopie(to))
 return r
}
export function oeffnen(s,id,emit=()=>{},art='dienst'){
 const d=s.sw.doors[id],q=karte(s.op).doors[id]
 if(!d||d.ziel===1||s.damage?.['sturm-'+id]?.level)return false
 d.ziel=1;d.art=art
 if(art!=='leise')sound(emit,art==='sturm'?'crash':'unlatch',q)
 const erstmalig=!d.used
 if(q.storm)d.used=true
 if(q.storm&&erstmalig&&art==='sturm'&&d.open===0&&s.op==='swiss04'){
  const zimmer=karte(s.op).rooms.find(r=>r.name===q.to)
  if(!focusLeft(s)&&!s.sw.breach&&s.enemies.some(e=>e.hp>0&&!e.resigned&&!e.escaped&&!e.schlaf&&!e.wecken&&!e.board&&!e.ko&&(!e.disarmed||e.impact?.pistol)&&e.stun<=s.t&&!e.burn&&Math.abs(e.y-zimmer.y)<.9&&
    Math.abs(e.x-zimmer.x)<zimmer.w/2&&Math.abs(e.z-zimmer.z)<zimmer.d/2)){
   s.sw.breach=1.5;emit({type:'hint',text:'Stürmen · freie Sicht',duration:1.4})
  }
 }
 return true
}
export function türziel(s){
 const m=karte(s.op)
 let best,min=2.42
 for(const q of m.doors){
  if(s.damage?.['sturm-'+q.id]?.level)continue
  const d=dist(s.p,q),dy=q.y-s.p.y
  if(d>=min||dy<.4||dy>2.3||d>1&&Math.abs(angle(face(s.p,q)-s.p.yaw))>1.12||!clear(s,eyes(s.p),q,.24))continue
  const aktiv=s.sw.doors[q.id].ziel
  min=d
  best={key:'tuer',pos:q,extra:q.id,text:aktiv?'Tür schliessen':s.sw.n!==4?'Tür öffnen':q.storm?'Öffnen · halten leise · Sprint + F stürmen':'Öffnen · halten leise'}
 }
 return best
}
export function tuerGriff(s,i,focus,dt,emit,noise){
 const sw=s.sw
 if(i.cancel||i.inputLocked||s.pose||sw.seat){delete sw.griff;return}
 if(i.use&&!sw.griff){
  const q=focus(s)
  if(q?.key!=='tuer')return
  sw.griff={id:q.extra,t:0,sprint:!!i.sprint}
 }
 const a=sw.griff
 if(!a)return
 i.use=false
 const q=karte(s.op).doors[a.id],d=sw.doors[a.id]
 if(dist(s.p,q)>2.6||s.damage?.['sturm-'+a.id]?.level){delete sw.griff;return}
 a.t+=dt
 const sturm=q.storm&&a.sprint
 if(sw.n===4&&!sturm&&i.hold&&a.t<.32)return
 const art=sturm?'sturm':sw.n===4&&a.t>=.32?'leise':'normal'
 if(d.ziel){
  d.ziel=0;d.art=art
  if(art!=='leise')sound(emit,'latch',q)
 }else oeffnen(s,q.id,emit,art)
 if(art!=='leise')noise(s,s.p,sturm?21:4.6,!sturm)
 delete sw.griff
}
export function tueren(s,dt,emit){
 const m=karte(s.op)
 for(const q of m.doors){
  const d=s.sw.doors[q.id]
  if(d.open===d.ziel)continue
  const block=p=>Math.abs(p.y+1-q.y)<1.4&&Math.abs(p.x-q.x)<q.w/2+.42&&Math.abs(p.z-q.z)<q.d/2+.42
  if(!d.ziel&&(block(s.p)||s.enemies.some(e=>e.hp>0&&block(e)))){d.ziel=1;continue}
  const v=dt/(d.art==='sturm'?.14:d.art==='leise'?.78:.37)
  d.open=d.ziel?Math.min(1,d.open+v):Math.max(0,d.open-v)
  if(d.open===d.ziel&&d.art!=='leise')sound(emit,'door',q)
 }
}
