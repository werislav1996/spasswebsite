import {karte,untergrund} from './swiss-karte.js'
import {dist,len,stand,face,angle,clear,eyes,sound} from './space.js'
import {ausgang,unbewaffnet} from './swiss-auftakt.js'
import {focusLeft} from './fokus.js'
import {emptyHanded} from './dienst.js'
import {haende} from './impact-pose.js'
import {floorAt} from './layout.js'
// Die Ortsgraphen beschreiben reale Laufwege zwischen Räumen und Passagen.
// Der lokale Hindernissuchlauf wird erst bei blockiertem direkten Schritt nötig.
const kopie=q=>({x:q.x,y:q.y,z:q.z,...(q.door==null?{}:{door:q.door})})
// Nur die Geometrie ist kartengebunden. Türblätter, Wracks und Sperren
// werden immer aus der laufenden Partie gelesen.
const fussnetze=new WeakMap()
function fussnetz(m){
 if(fussnetze.has(m))return fussnetze.get(m)
 const erlaubt=m.points.map(()=>new Set())
 for(const {a,b,kind,length} of m.ways){
  if(['water','cable','air'].includes(kind))continue
  let ok=true
  for(let i=0,n=Math.ceil(length/.55);i<=n;i++){
   const u=i/(n||1),x=a.x+u*(b.x-a.x),y=a.y+u*(b.y-a.y),z=a.z+u*(b.z-a.z)
   if(Math.abs(untergrund(m,x,z,y)-y)>.31){ok=false;break}
  }
  if(ok){erlaubt[a.i].add(b.i);erlaubt[b.i].add(a.i)}
 }
 const netz=m.links.map((links,i)=>links.filter(([j])=>erlaubt[i].has(j)))
 fussnetze.set(m,netz)
 return netz
}
// Die Fernstation verriegelt ihre Zugänge, solange Martin am Pult sitzt.
// Der Sitz ist Teil des Spielstands. Das Türblatt bleibt ein echter Körper.
const fernriegel=(s,q)=>s.sw.seat==='ac'&&(q.to==='Fernstation'||q.from==='Fernstation')&&
 !s.damage?.['sturm-'+q.id]?.level
function versiegelt(s,id){
 return s.siegel53?.find(q=>q.id===id&&q.bis>s.t)
}
export function gesperrt(s,id){
 if(versiegelt(s,id))return true
 const q=karte(s.op).doors[id],d=s.sw.doors[id]
 if(!q||!d||q.sonnrain&&!s.sw.adlerauge?.zug.gesichert||ausgang(s,q)||fernriegel(s,q)||d.locked||d.blocked||q.locked||q.requires&&!s.flags[q.requires])return true
 if(s.damage?.['sturm-'+id]?.level)return d.open<.997
 return !stand(s,q.x,q.y-q.h/2,q.z,.3,1.76,b=>b.door===id)
}
// Ein Anschluss am Treppenlauf muss in der richtigen Richtung erreichbar
// sein. Die Standprobe darf ausschliesslich das Zielblatt ausklammern.
export function gang(s,a,b,tuer){
 const n=Math.max(1,Math.ceil(dist(a,b)/.29)),pass=tuer==null?null:o=>o.door===tuer
 let y=a.y
 for(let i=1;i<=n;i++){
  const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,h=floorAt(x,z,y,s)
  if(Math.abs(h-y)>.31||!stand(s,x,h,z,.302,1.76,pass))return false
  y=h
 }
 return Math.abs(y-b.y)<.29
}
// Auch eine momentan offene Tür muss auf dem Weg bleiben. Sonst würde
// das Schliessen nach der Abkürzung erst bei einer Kollision auffallen.
export function kreuztTuer(m,a,b,ziel){
 for(const q of m.doors){
  if(q.id===ziel)continue
  const [k,l]=q.w>q.d?['z','x']:['x','z']
  if((a[k]-q[k])*(b[k]-q[k])>0||a[k]===b[k])continue
  const u=(q[k]-a[k])/(b[k]-a[k])
  if(Math.abs(a.y+u*(b.y-a.y)-q.y+q.h/2)<.57&&
     Math.abs(a[l]+u*(b[l]-a[l])-q[l])<Math.max(q.w,q.d)/2+.29)return true
 }
 return false
}
export function naechster(m,p,s=null){
 let best,low=Infinity
 const near=m.near(p.x,p.z)
 const kandidaten=[]
 for(const a of near.length?near:m.points){
  const d=(a.x-p.x)**2+(a.z-p.z)**2+16*(a.y-p.y)**2
  if(s){
   if(fussnetz(m)[a.i].length)kandidaten.push({a,d})
   continue
  }
  if(d<low){low=d;best=a}
 }
 if(s){
  // In einem möblierten Raum kann die Mitte verstellt sein. Dann bleibt
  // der nächstgelegene Raumanschluss für die lokale Umgehung erhalten.
  const raum=untergrund(m,p.x,p.z,p.y,true)
  for(const {a,d} of kandidaten.sort((x,y)=>x.d-y.d)){
   if(a.door!=null&&gesperrt(s,a.door))continue
   if(d<.04)return a
   if(raum===a&&!best)best=a
   if(!gang(s,p,a,a.door))continue
   if(kreuztTuer(m,p,a,a.door))continue
   return a
  }
 }
 return best
}
export function weg(s,from,to,fuss=!!from?.sw,ersatz=null){
 if(!to||!from)return []
 const m=karte(s.op),dynamisch=fuss===true&&s,a=naechster(m,from,dynamisch)
 let b=naechster(m,to,dynamisch)
 if(!a||!b)return []
 const links=fuss?fussnetz(m):m.links
 const offen=[a.i],wert=new Map([[a.i,0]]),via=new Map()
 while(offen.length){
  let j=0
  for(let k=1;k<offen.length;k++)if(wert.get(offen[k])<wert.get(offen[j]))j=k
  const u=offen.splice(j,1)[0]
  if(u===b.i)break
  for(const [i,d] of links[u]){
   const id=m.points[i].door
   if(fuss&&id!=null&&gesperrt(s,id))continue
   const zeit=dynamisch&&id!=null&&!s.sw.doors[id].ziel?.59:0
   const g=wert.get(u)+d+zeit*2.72
   if(g>=(wert.get(i)??Infinity))continue
   via.set(i,u);wert.set(i,g);if(!offen.includes(i))offen.push(i)
  }
 }
 if(!wert.has(b.i)){
  if(!ersatz)return []
  // Die letzte erreichbare Kante sichern. Auch ein Ziel hinter einem
  // gesperrten Lift bleibt ein Hinweis, es ist kein erreichter Suchort.
  let nah=Infinity
  for(const [i,d] of wert){
   const p=m.points[i],kosten=len(p,to)+.16*d
   if(kosten>=nah||p.door!=null||!stand(s,p.x,p.y,p.z,.32))continue
   nah=kosten;b=p
  }
  if(!Number.isFinite(nah))return []
  to=b;ersatz.ziel=kopie(b)
 }
 const r=[]
 for(let i=b.i;i!=null;i=via.get(i))r.push(kopie(m.points[i]))
 r.reverse()
 if(len(from,a)<.22&&a.door==null)r.shift()
 if(len(b,to)>.05||!r.length)r.push(kopie(to))
 return r
}
// Für Türzeitlupe und Rückendeckung zählt die aktuelle Bewaffnung.
// Wie in impact-dienst kann eine liegende Wache mit Pistole noch feuern.
export function bewaffneteGefahr(s,e){
 if(e.hp<=0||e.resigned||e.escaped||e.schlaf||e.wecken||e.board||e.ko||e.stun>s.t||e.burn||
    e.rescuedBy!=null||emptyHanded(e)||!haende(e))return false
 const w=e.impact
 return !w?.pistol||w.mag>0||w.reserve>0&&haende(e)===2
}
// Die Tür liegt in der gemeinsamen Wand. Eine Rückkehr aus dem Zielraum
// gibt keine zweite Szene, auch wenn dort noch eine Wache steht.
function sturmGefahr(s,q){
 const raum=karte(s.op).rooms.find(r=>r.name===q.to&&Math.abs(q.y-q.h/2-r.y)<.1)
 const achse=q.w>q.d?'z':'x'
 if(!raum||(s.p[achse]-q[achse])*(raum[achse]-q[achse])>=0)return false
 return s.enemies.some(e=>Math.abs(e.y-raum.y)<.9&&Math.abs(e.x-raum.x)<raum.w/2&&
  Math.abs(e.z-raum.z)<raum.d/2&&bewaffneteGefahr(s,e))
}
export function oeffnen(s,id,emit=()=>{},art='dienst'){
 const d=s.sw.doors[id],q=karte(s.op).doors[id]
 if(versiegelt(s,id))return false
 if(!q||!d||q.sonnrain&&!s.sw.adlerauge?.zug.gesichert||ausgang(s,q)||fernriegel(s,q)||d.ziel===1||d.locked||d.blocked||q.locked||q.requires&&!s.flags[q.requires]||s.damage?.['sturm-'+id]?.level)return false
 d.ziel=1;d.art=art
 // Öffnet eine Wache während des Haltens, ist Martins Griff bereits erledigt.
 if(s.sw.n===4&&art==='dienst'&&s.sw.griff?.id===id)delete s.sw.griff
 if(art!=='leise')sound(emit,art==='sturm'?'crash':'unlatch',q)
 const erstmalig=!d.used
 if(q.storm&&art!=='dienst')d.used=true
 if(q.storm&&erstmalig&&art==='sturm'&&d.open===0&&s.op==='swiss04'&&
    !focusLeft(s)&&!s.sw.breach&&sturmGefahr(s,q)){
  s.sw.breach=1.5;emit({type:'hint',text:'Stürmen · freie Sicht',duration:1.4})
 }
 return true
}
export function türziel(s){
 const m=karte(s.op)
 let best,min=2.42
 for(const q of m.doors){
  if(q.sonnrain||fernriegel(s,q)||s.damage?.['sturm-'+q.id]?.level||s.sw.doors[q.id].locked||s.sw.doors[q.id].blocked)continue
  const d=dist(s.p,q),dy=q.y-s.p.y
  if(d>=min||dy<.4||dy>2.3||d>1&&Math.abs(angle(face(s.p,q)-s.p.yaw))>1.12||!clear(s,eyes(s.p),q,.24))continue
  const aktiv=s.sw.doors[q.id].ziel,siegel=versiegelt(s,q.id)
  min=d
  const hinweis=ausgang(s,q)&&(s.sw.auftakt.nei?'Erst den Koffer im Schlafzimmer holen':'Erst die Meldung abwarten.')
  best={key:'tuer',pos:q,extra:q.id,text:siegel?'Versiegelt · '+Math.ceil(siegel.bis-s.t)+' s':hinweis||(
   aktiv?'Tür schliessen':s.sw.n!==4?'Tür öffnen':q.storm?'Öffnen · halten leise · Sprint + F stürmen':'Öffnen · halten leise')}
 }
 return best
}
export function tuerGriff(s,i,focus,dt,emit,noise){
 const sw=s.sw
 if(i.cancel||i.inputLocked||s.pose||sw.seat){delete sw.griff;return}
 if(i.use&&!sw.griff){
  const q=focus(s)
  if(q?.key!=='tuer')return
  if(versiegelt(s,q.extra)){i.use=false;return}
  if(ausgang(s,q.pos)){
   i.use=false
   emit({type:'hint',text:q.text,duration:1.6})
   return
  }
  sw.griff={id:q.extra,t:0,sprint:!!i.sprint}
 }
 const a=sw.griff
 if(!a)return
 i.use=false
 const q=karte(s.op).doors[a.id],d=sw.doors[a.id]
 if(dist(s.p,q)>2.6||s.damage?.['sturm-'+a.id]?.level){delete sw.griff;return}
 if(i.hold)a.t+=dt
 const sturm=q.storm&&!d.ziel&&a.sprint
 if(sw.n===4&&!sturm&&i.hold&&a.t<.32)return
 const art=sturm?'sturm':unbewaffnet(s)||sw.n===4&&a.t>=.32?'leise':'normal'
 if(d.ziel){
  d.ziel=0;d.art=art
  if(art!=='leise')sound(emit,'latch',q)
 }else oeffnen(s,q.id,emit,art)
 if(art!=='leise'){
  const griff={x:q.x,y:q.y-.14,z:q.z},achse=q.w>q.d?'z':'x'
  griff[achse]+=Math.sign(s.p[achse]-q[achse])*(Math.min(q.w,q.d)/2+.04)
  noise(s,griff,sturm?21:4.6,!sturm,'door',-1)
 }
 delete sw.griff
}
export function tueren(s,dt,emit){
 const m=karte(s.op)
 for(const q of m.doors){
  const d=s.sw.doors[q.id]
  const sichern=d.ziel&&fernriegel(s,q)
  if(!sichern&&d.open===d.ziel)continue
  const block=p=>Math.abs(p.y+1-q.y)<1.4&&Math.abs(p.x-q.x)<q.w/2+.42&&Math.abs(p.z-q.z)<q.d/2+.42
  if((sichern||!d.ziel)&&(block(s.p)||s.enemies.some(e=>e.hp>0&&block(e)))){
   d.ziel=1
   if(!sichern||d.open===1)continue
  }else if(sichern){
   d.ziel=0;d.art='dienst';sound(emit,'latch',q)
  }
  const v=dt/(d.art==='sturm'?.14:d.art==='leise'?.78:.37)
  d.open=d.ziel?Math.min(1,d.open+v):Math.max(0,d.open-v)
  if(d.open===d.ziel&&d.art!=='leise')sound(emit,'door',q)
 }
}
