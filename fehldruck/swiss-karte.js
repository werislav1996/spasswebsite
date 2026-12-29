import {dienstBau} from './swiss-schichtdienst.js'
import {alltagBau} from './swiss-alltag.js'
// Sämtliche Koordinaten in Metern, Y nach oben. Sicht, Dienst und Spieler teilen
// denselben Plan. Der Atlas beschreibt die Innenkerne, der Ortsplan die Anschlüsse.
import * as stadt54 from './swiss-stadt54.js'
import * as see54 from './swiss-see54.js'
import * as berge54 from './swiss-berge54.js'
import {treppenPlan,imLauf} from './swiss-treppen.js'
import {raumbelag,wegbelag} from './swiss-belaege.js'
import {marktstaende} from './swiss-marktstand.js'
import {betriebsorte} from './swiss-betrieb.js'
import {verglasen} from './swiss-glas.js'
import {durchlass,stuerze} from './swiss-uebergaenge.js'
import {hallentore} from './swiss-hallentore.js'
import {anschluesse,einbauten} from './swiss-bau.js'
import {empore} from './swiss-ebenen.js'
import {ortswege} from './swiss-ortswege.js'
import {ortsraum} from './swiss-ortsraum.js'
import {nebenwege} from './swiss-anbauten.js'
import {grundstuecke} from './swiss-zuerich.js'
import {atlas} from './swiss-atlas.js'
import {entwurf} from './swiss-plan.js'
import {gefechtsraum} from './swiss-gefechtsraum.js'
import {seehaefen} from './swiss-seehaefen.js'
import {strassenraum} from './swiss-strassenraum.js'
import {einrichten} from './swiss-requisiten.js'
import {fundmoebel} from './swiss-zuerich-fundorte.js'
import {auslagen} from './swiss-auslagen.js'
import {nachtmarkt} from './swiss-zuerich-markt.js'
import {druckwerk} from './swiss-zuerich-druckwerk.js'
export const swissID=id=>typeof id==='string'&&atlas.some(m=>m.id===id)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const round=x=>Math.round(x*100)/100
export function indexiere(list,getBounds,size=12){
 const cells=new Map()
 for(const b of list){
  const [l,r,t,f]=getBounds(b)
  for(let i=Math.floor(l/size);i<=Math.floor(r/size);i++)for(let j=Math.floor(t/size);j<=Math.floor(f/size);j++){
   const k=i*1048576+j
   if(!cells.has(k))cells.set(k,[])
   cells.get(k).push(b)
  }
 }
 const leer=[]
 return (x,z)=>cells.get(Math.floor(x/size)*1048576+Math.floor(z/size))||leer
}
export function abschnitt(w,x,z){
 const dx=w.b.x-w.a.x,dz=w.b.z-w.a.z
 return Math.min(1,Math.max(0,((x-w.a.x)*dx+(z-w.a.z)*dz)/(dx*dx+dz*dz||1)))
}
function ausbau(m){
 treppenPlan(m)
 const zones=[],achsen=[]
 for(const r of [...m.rooms,...m.trottoirs||[],...m.podeste||[]])r.belag=raumbelag(m,r)
 for(const w of m.ways)w.belag=wegbelag(m,w)
 m.wegdecken=[]
 for(const r of [...m.rooms,...(m.trottoirs||[]),...(m.podeste||[])])zones.push({r,x:r.x,z:r.z,l:r.x-r.w/2-.03,u:r.x+r.w/2+.03,t:r.z-r.d/2-.03,f:r.z+r.d/2+.03})
 for(const w of [...m.ways,...m.galerielauefe,...(m.uferachsen||[])].flatMap(e=>e.austritt?[e,e.austritt]:[e]))if(!['indoor','air','cable','water'].includes(w.kind)){
  if(w.aufPlatte)continue
  if(!w.belag)w.belag=wegbelag(m,w)
  const {a,b}=w,d=w.w/2
  const feld={w,l:Math.min(a.x,b.x)-d,u:Math.max(a.x,b.x)+d,t:Math.min(a.z,b.z)-d,f:Math.max(a.z,b.z)+d}
  if(!w.treppe?.y){
   const anschluss=[...m.treppenkanten.get(a.i)||[],...m.treppenkanten.get(b.i)||[]]
   if(anschluss.length)feld.anschluss=anschluss
  }
  // In Luzern darf die runde Kappe der oberen Querung die letzten
  // 3,5 bzw. 4 Meter des tiefer liegenden Treppenlaufs nicht überdecken.
  if(m.n===5&&a.name==='Platzkante')feld.u=a.x
  if(m.n===5&&a.name==='Werfttor')feld.l=a.x
  if(m.n===1){
   achsen.push(feld)
   // Die horizontalen Weglinien führen Kompass und Patrouillen.
   // Die Pflasterfelder besitzen eigene Ränder, Beläge und Trefferflächen.
   if(a.y===b.y){w.nurWeg=true;continue}
   // Rampen sind Rechtecke bis zur Schwelle. Ein runder Auslauf würde
   // hinter dem Treppenende über die benachbarte Fahrspur hinausragen.
   if(!w.zuerich){
    if(a.x===b.x){feld.t=Math.min(a.z,b.z);feld.f=Math.max(a.z,b.z)}
    if(a.z===b.z){feld.l=Math.min(a.x,b.x);feld.u=Math.max(a.x,b.x)}
   }
  }
  if(a.y||b.y||w.ast){
   const dx=b.x-a.x,dz=b.z-a.z,dd=dx*dx+dz*dz,dy=b.y-a.y
   if(dd>.01)m.wegdecken.push({a,w:w.w,dx,dz,dd,sx:dx*dy/dd,sz:dz*dy/dd,
    belag:{floor:true,mat:w.belag}})
  }
  zones.push(feld)
 }
 // Wiesen unter schrägen Wegen erst zuletzt eintragen. Bei gleicher
 // Höhe behalten befestigte Flächen ihren Belag und ihre Wegzuordnung.
 for(const r of m.wiesen)zones.push({r,l:r.l,u:r.u,t:r.t,f:r.f})
 if(achsen.length)m.wegachsen=indexiere(achsen,o=>[o.l,o.u,o.t,o.f])
 m.boden=indexiere(zones,o=>[o.l,o.u,o.t,o.f])
 m.near=indexiere(m.points,q=>[q.x-12,q.x+12,q.z-12,q.z+12],16)
 m.bounds=['x','y','z'].map(k=>[Math.min(...m.points.map(p=>p[k]))-80,Math.max(...m.points.map(p=>p[k]))+80])
}
export function untergrund(m,x,z,y,details=false,s){
 let floor=-50,zone=null,fahrbahn=null,abstand=Infinity
 const material=details==='belag'
 for(const o of m.boden(x,z)){
  if(x<o.l||x>o.u||z<o.t||z>o.f)continue
  if(o.r){
   if(o.r===m.technikersteg&&!s?.sw?.technikersteg)continue
   if(o.r.anschluss!=null&&m.treppenkanten.get(o.r.anschluss)?.some(q=>imLauf(q,x,z)))continue
   if(o.r.y>floor&&o.r.y<=y+.235){floor=o.r.y;zone=material?o.r.belag:o.r}
  }else{
   const w=o.w,{a,b}=w,u=abschnitt(w,x,z),h=a.y+(b.y-a.y)*u
   if(h>y+.235)continue
   if(w.geraderAnfang&&u===0&&(x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z)<-.001)continue
   if((u===0||u===1||a.y===b.y)&&o.anschluss?.some(q=>imLauf(q,x,z)))continue
   // Die Laufplatte endet an ihrer Stirnseite. Neben einem Podest darf
   // der obere Tritt keine zweite, unsichtbare Standfläche erzeugen.
   if(w.treppe?.y&&(u===0||u===1)){
    const q=w.treppe,t=(x-a.x)*q.X+(z-a.z)*q.Z
    // Ein schräger Türanschluss hat eine kurze ebene Leibung zwischen
    // der rechtwinkligen Schwelle und der Stirn des ersten Tritts.
    if(t<-.001&&a.door==null||t>q.L+.001&&b.door==null)continue
   }
   const d=(a.x+(b.x-a.x)*u-x)**2+(a.z+(b.z-a.z)*u-z)**2
   if(d>(w.w*.5)**2)continue
   // Die Kappen der gebogenen Fahrbahn überschneiden sich. Bei Gefälle
   // darf die höher gelegene Kappe keine Stufe in die nächste Sehne legen.
   if(w.ast){
    if(d<abstand){abstand=d;fahrbahn={h,zone:material?w.belag:u<.5?a:b}}
    continue
   }
   if(h<=floor)continue
   floor=h;zone=material?w.belag:u<.5?a:b
  }
 }
 if(fahrbahn&&fahrbahn.h>floor)return details?fahrbahn.zone:fahrbahn.h
 return details?zone:floor
}
function bauen(info){
 const m={...info,rooms:[],doors:[],solids:[],decks:[],ramps:[],rails:[],points:[],ways:[],posts:[],nodes:Object.create(null),routes:{},tasks:{},spots:{},lamps:[],breakables:[],patrols:[],guns:['mp5','sg550'],guides:[],zones:[]}
 const N=m.nodes,links=m.links=[],names=new Set()
 function point(name,x,z,y,phase){
  const p={name,x,y,z,phase,i:m.points.length}
  m.points.push(p);links.push([])
  if(name)N[name]=p
  return p
 }
 const resolve=a=>typeof a==='string'?N[a]:a
 function way(a,b,w=7,kind='walk'){
  const pa=resolve(a),pb=resolve(b)
  if(!pa||!pb)throw Error('Fehlender Anschluss '+m.id+' '+a+' / '+b)
  if(pa===pb)return
  const e={a:pa,b:pb,w,kind,length:dist(pa,pb)}
  m.ways.push(e)
  if(!['air','cable'].includes(kind)){
   links[pa.i].push([pb.i,e.length]);links[pb.i].push([pa.i,e.length])
  }
  return e
 }
 function platz(name,x,z,y,phase,w=0,d=0,inside=false,code=null,h=4.2){
  const p=point(name,x,z,y,phase)
  if(w&&d){
   Object.assign(p,{w,d,h,code,inside,mat:/Bad|Küche|Hotel|Kantine|Flur|Wasch/.test(name)?'tile':inside&&[1,4,9].includes(m.n)?'wood':/Steg|Lift|Brücke|Spur|Gang/.test(name)?'metal':'concrete'})
   m.rooms.push(p);m.decks.push([x-w/2,x+w/2,z-d/2,z+d/2,y])
  }
  return p
 }
 function alias(name,a){if(!resolve(a))throw Error(m.id+' '+a);N[name]=resolve(a)}
 function kette(path,w,kind){
  const ns=typeof path==='string'?path.split('|'):path
  for(let i=1;i<ns.length;i++)way(ns[i-1],ns[i],w,kind)
  return ns.map(resolve)
 }
 const solid=(kind,x,y,z,w,h,d,mat='concrete',attrs={})=>m.solids.push({kind,x,y,z,w,h,d,mat,...attrs})
 // Öffnungen werden zuerst im gemeinsamen Wandplan geschnitten. Auch eine
 // offene Verbindung ist ein eigener Durchgang im Navigationsnetz.
 const boundaries=[]
 function rand(room,side,center,width){
  const k=side==='N'||side==='S',a=k?'x':'z',b=k?'z':'x',sign='NW'.includes(side)?-1:1
  const at=round(room[b]+sign*(k?room.d:room.w)/2)
  if(!room.sides)room.sides={}
  const cuts=room.sides[side]??=[]
  if(center!==undefined)cuts.push([center-width/2,center+width/2])
  return {at,a,b,k,sign,cuts}
 }
 function kern(ph,x,z,y,ports,options={}){
  const spec=info.detail.find(v=>v.phase===ph),r={},h=options.h||3.8
  for(const [code,name,u,v,w,d] of spec.rooms){
   const title=names.has(name)?name+' '+ph:name
   // Eine etwas breitere Diele lässt am Bett noch eine reguläre Türzarge zu.
   const shift=m.n===1&&code==='g'?.54:0,extra=m.n===1&&code==='f'?.54:-shift
   names.add(name)
   const p=r[code]=platz(title,x+u+shift+(w+extra)/2,z+v+d/2,y,ph,w+extra,d,!options.outside?.includes(code),code,h)
   N[ph+code]=p
   p.roomName=name
  }
  for(const [key,u,v,count,task] of spec.posts)m.posts.push({x:x+u,y,z:z+v,phase:ph,count,task,room:r[key].name})
  const cut=(a,b,side,center,width,door,id)=>{
   const {at,k}=rand(a,side,center,width)
   if(b)rand(b,({N:'S',S:'N',E:'W',W:'E'})[side],center,width)
   const mid=point(id||'',k?center:at,k?at:center,y,ph)
   way(a,mid,Math.min(width,2),'indoor')
   if(b)way(mid,b,Math.min(width,2),'indoor')
   if(door){
    const index=m.doors.length,name=b?.roomName||a.roomName
    const q={id:index,name,x:mid.x,y:y+1.22,z:mid.z,w:k?width:.14,h:2.44,d:k?.14:width,
     phase:ph,from:a.name,to:b?.name||'',storm:m.n===4&&(ph===3&&a.code==='f'&&b?.code==='g'||ph===5&&a.code==='c'&&b?.code==='g')}
    m.doors.push(q);mid.door=index
    solid('sdoor',q.x,q.y,q.z,q.w,q.h,q.d,'wood',{door:index})
    if(h>2.44)solid('swall',mid.x,y+(2.44+h)/2,mid.z,q.w,h-2.44,q.d)
   }
   return mid
  }
  for(const [pairs,door] of [[spec.doors,true],[spec.open,false]])for(const pair of pairs.split(' ').filter(Boolean)){
   const a=r[pair[0]],b=r[pair[1]],k=Math.abs(Math.abs(a.z-b.z)-(a.d+b.d)/2)<.04
   const axis=k?'x':'z',size=k?'w':'d'
   const lo=Math.max(a[axis]-a[size]/2,b[axis]-b[size]/2),hi=Math.min(a[axis]+a[size]/2,b[axis]+b[size]/2)
   if(hi-lo<.85)throw Error('Keine gemeinsame Wand '+pair)
   cut(a,b,k?a.z<b.z?'S':'N':a.x<b.x?'E':'W',(lo+hi)/2,door?Math.min(hi-lo-.12,m.n===1?1.12:hi-lo>6?2.4:1.48):hi-lo-.10,door)
  }
  for(const [id,key,side,w=2.5,q=.5,door=false] of ports){
   const a=r[key],horizontal=side==='N'||side==='S'
   cut(a,null,side,(horizontal?a.x:a.z)+(q-.5)*(horizontal?a.w:a.d),w,door,id)
  }
  return r
 }
 function wand(r,side){
  const {at,k,a,b,sign,cuts}=rand(r,side),span=k?r.w:r.d
  const lo=r[a]-span/2,hi=r[a]+span/2
  // Nur einmal auf der gemeinsamen Kante, auch bei versetzten Grundrissen.
  const blocked=[...cuts]
  if(r.code)for(const n of m.rooms){
   if(n===r||!n.code||n.y!==r.y)continue
   if(Math.abs(n[b]-sign*(k?n.d:n.w)/2-at)>.038)continue
   const start=n[a]-(k?n.w:n.d)/2,end=n[a]+(k?n.w:n.d)/2
   if(Math.min(end,hi)-Math.max(start,lo)>.04&&sign<0&&n.inside)blocked.push([start,end])
  }
  const add=(l,u)=>{
   const width=u-l
   if(width<.05){
    // Die 5 cm breite Fuge am Eckpfeiler der Montage liegt zwischen
    // zwei offenen Hallen. Nur hier fehlt der anschliessende Wandkörper.
    if(!(m.n===11&&r.name==='Vorführpanzer'&&side==='S'&&Math.abs(u-54)<1e-6&&width>.049))return
   }
   const v=(l+u)/2,x=k?v:at,z=k?at:v,w=k?width:.15,d=k?.15:width
   const pane=!r.sealed&&width>3.6&&(r.window===side||!r.code&&!r.window&&side==='N'||r.code&&/Wohnzimmer|Loggia|Wintergarten|Regie|Fernstation|Bibliothek|Bildtechnik|Glasgang|Galerie|Aufnahmeraum|Hotelbar|Empfang/.test(r.roomName)&&side==='S')
   if(pane){
    solid('swall',x,r.y+.45,z,w,.9,d)
    solid('sglass',x,r.y+1.69,z,w,1.58,d,'glass')
    solid('swall',x,r.y+(2.48+r.h)/2,z,w,r.h-2.48,d)
   }else solid('swall',x,r.y+r.h/2,z,w,r.h,d,r.mat==='wood'?'wood':'concrete')
  }
  let v=lo
  for(const [left,right] of blocked.sort((a,b)=>a[0]-b[0])){
   if(left>v)add(v,Math.min(left,hi))
   v=Math.max(v,right)
   if(v>=hi)break
  }
  add(v,hi)
 }
 // Ein Nebenraum darf keinen direkten Graphenanschluss über sein Türblatt
 // hinweg haben. Mehrere Wege auf derselben Seite teilen sich eine Klinke.
 function nebenraum(r){
  const blatt=new Map()
  for(const e of m.ways.slice()){
   if(e.a!==r&&e.b!==r)continue
   const p=e.a===r?e.b:e.a,dx=p.x-r.x,dz=p.z-r.z
   const k=Math.abs(dx)/r.w<Math.abs(dz)/r.d
   const seite=k?dz>0?'S':'N':dx>0?'E':'W'
   let mid=blatt.get(seite)
   if(!mid){
    const t=k?r.d/2/Math.abs(dz):r.w/2/Math.abs(dx)
    const platz=(k?r.w:r.d)/2-r.entry/2-.4
    const u=(k?r.x:r.z)+Math.max(-platz,Math.min(platz,t*(k?dx:dz)))
    const {at}=rand(r,seite,u,r.entry)
    mid=point('',k?u:at,k?at:u,r.y,r.phase)
    mid.door=m.doors.length
    const q={id:mid.door,name:r.name,x:mid.x,z:mid.z,y:r.y+1.15,w:k?r.entry:.14,d:k?.14:r.entry,
     h:2.3,phase:r.phase,from:p.name,to:r.name,storm:false}
    m.doors.push(q)
    solid('sdoor',q.x,q.y,q.z,q.w,q.h,q.d,'wood',{door:q.id})
    solid('swall',mid.x,r.y+(q.h+r.h)/2,mid.z,q.w,r.h-q.h,q.d)
    way(r,mid,r.entry,'indoor')
    blatt.set(seite,mid)
   }
   links[r.i]=links[r.i].filter(([j])=>j!==p.i)
   links[p.i]=links[p.i].filter(([j])=>j!==r.i)
   m.ways.splice(m.ways.indexOf(e),1)
   way(mid,p,e.w,e.kind)
  }
 }
 function schliessen(){
  for(const r of m.rooms)if(r.entry)nebenraum(r)
  // Die Personalpforte liegt in der bestehenden Westwand. Sie behält den
  // letzten Türindex des alten Grundrisses, alle anderen IDs bleiben stabil.
  if(m.n===1){
   const p=N.Seiteneingang,r=N.Papierlager
   const q={id:m.doors.length,name:r.name,x:p.x,y:p.y+1.15,z:p.z,w:.14,h:2.3,d:1.74,
    phase:p.phase,from:'Gewerbehof',to:r.name,storm:false}
   p.door=q.id;m.doors.push(q)
   solid('sdoor',q.x,q.y,q.z,q.w,q.h,q.d,'metal',{door:q.id})
  }
  for(const r of m.rooms)if(r.inside){
   if(!r.code&&!r.entry&&!r.festeTore)for(const [i] of links[r.i]){
    const p=m.points[i],dx=p.x-r.x,dz=p.z-r.z
    if(p.innenweg||Math.abs(dx)<.001&&Math.abs(dz)<.001)continue
    const k=Math.abs(dx)/r.w<Math.abs(dz)/r.d
    const s=k?dz>0?'S':'N':dx>0?'E':'W'
    const t=k?r.d/2/Math.abs(dz):r.w/2/Math.abs(dx)
    const mitte=k?r.x+t*dx:r.z+t*dz,e=m.ways.find(w=>w.a.i===i&&w.b.i===r.i||w.b.i===i&&w.a.i===r.i)
    const breite=Math.min(3.6,(e?.w||2)*Math.hypot(dx,dz)/Math.abs(k?dz:dx))
    rand(r,s,mitte,durchlass(m,r,s,mitte,breite,p))
   }
   for(const side of 'NESW')wand(r,side)
   if(!r.noroof)solid('sroof',r.x,r.y+r.h+.055,r.z,r.w,.11,r.d)
  }
 }
 function route(key,path,width=14,kind='road'){m.routes[key]=kette(path,width,kind)}
 function ziele(start,exit,guide,alt){
  m.start={...resolve(start)}
  m.exit=resolve(exit)
  m.guides=[guide,alt].map(p=>p.split('|').map(k=>{
   if(!N[k])throw Error('Wegmarke fehlt '+k)
   return N[k]
  }))
  const first=m.guides[0].find(p=>dist(p,m.start)>.8)
  m.start.yaw=Math.atan2(first.x-m.start.x,m.start.z-first.z)
 }
 entwurf(m,{P:platz,K:kern,W:way,L:kette,A:alias,R:route,Z:ziele,N,solid})
 if(m.n===13)m.guns=['sg550','m82']
 nebenwege(m,{P:platz,L:kette})
 ortswege(m,{P:platz,W:way,L:kette,N})
 const werkzeug54={P:platz,W:way,L:kette,N,solid}
 stadt54.wegeStadt54(m,werkzeug54)
 see54.wegeSee54(m,werkzeug54)
 berge54.wegeBerge54(m,werkzeug54)
 anschluesse(m)
 schliessen()
 empore(m)
 stuerze(m)
 hallentore(m,solid)
 // Eine Aussenrampe endet an der Schwelle. Hinter dem Tor bleibt die
 // Raumfläche waagrecht. Graph und Kolonne behalten die Raummitte als Ziel.
 for(const e of m.ways){
  const {a,b}=e
  if(a.y===b.y||a.code||b.code||!(a.w||b.w)||['cable','air'].includes(e.kind))continue
  const x=b.x-a.x,z=b.z-a.z
  const rand=r=>r.w?Math.min(r.w/(2*Math.abs(x)||1e-8),r.d/(2*Math.abs(z)||1e-8)):0
  const u=rand(a),v=rand(b)
  if((1-u-v)*Math.hypot(x,z)<Math.abs(a.y-b.y)*1.85)continue
  if(u)e.a={...a,x:a.x+u*x,z:a.z+u*z,w:0,d:0}
  if(v)e.b={...b,x:b.x-v*x,z:b.z-v*z,w:0,d:0}
 }
 if(m.routes.lift||m.n===11){
  const {x,y,z}=m.n===11?N.Fahrzeuglift:m.routes.lift.at(-1)
  const dx=m.n===11?2.15:1.77,dz=m.n===11?3.85:1.88
  const i=m.decks.findIndex(([l,r,t,b,h])=>h===y&&x>l&&x<r&&z>t&&z<b)
  const [l,r,t,b]=m.decks[i]
  m.decks.splice(i,1,[l,x-dx,t,b,y],[x+dx,r,t,b,y],[x-dx,x+dx,t,z-dz,y],[x-dx,x+dx,z+dz,b,y])
 }
 for(const r of m.podeste||[])m.decks.push([r.x-r.w/2,r.x+r.w/2,r.z-r.d/2,r.z+r.d/2,r.y])
 einbauten(m)
 strassenraum(m)
 if(m.n===6)seehaefen(m,solid)
 if(m.n===1)grundstuecke(m,solid)
 gefechtsraum(m,{P:platz,W:way})
 if(m.n===1)fundmoebel(m)
 einrichten(m)
 if(m.n===1){
  nachtmarkt(m,solid)
  druckwerk(m,{P:platz,W:way,solid})
 }
 auslagen(m)
 ortsraum(m)
 stadt54.bauStadt54(m)
 see54.bauSee54(m)
 berge54.bauBerge54(m)
 alltagBau(m,solid)
 dienstBau(m,solid)
 ausbau(m)
 verglasen(m)
 marktstaende(m)
 betriebsorte(m)
 // Nur die beiden ausdrücklich freigegebenen Sturmöffnungen verlieren ihr Blatt.
 for(const b of m.solids)if(b.kind==='sdoor'){
  if(!m.doors[b.door]?.storm){b.protectedBy='Zugang';continue}
  b.damageId='sturm-'+b.door
  m.breakables.push(b)
 }
 return m
}
let zuletzt
export function karte(id){
 if(!swissID(id))return null
 if(id!==zuletzt?.id)zuletzt=bauen(atlas[+id.slice(-2)-1])
 return zuletzt
}
