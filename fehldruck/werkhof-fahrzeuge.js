import {dist,len,face,angle,clamp,eyes,clear,sound} from './space.js'
import {fahrzeugMasse} from './swiss-fuhrpark.js'
import {gepanzert,panzerwirkung} from './swiss-panzerwirkung.js'
import {kanalZ,ausserhalbHof,randX} from './werkhof-plan.js'
import {verzeichnis} from './werkhof-wellen.js'

// Nord- und Südkolonnen schwenken hinter einer Blende ein.
// Boote bleiben im Industriekanal hinter dem Waschplatz.
const spur=[[20,-75],[3,-75],[0,-74],[-2.5,-72],[-4,-68],[-4,-22],[-5,-19],[-8,-16],[-12,-13],[-14,-9],[-14,18]]
const sued=[[-66,75],[-54,75],[-50,74],[-47,71],[-45,66],[-45,27],[-43,22],[-39,20],[-15,20]]
const wasser=[[88,kanalZ],[-29,kanalZ],[30,kanalZ]]
const flug=[[-141,-25,19],[-32,-22,18],[22,-22,16],[31,20,19],[-26,22,16]]
const ps={tank:480,apc:340,heli:210,transportheli:180,car:130,bus:225,boat:140,ferry:220,van:155,snow:195,tow:200,tractor:130,truck:195}
function kurs(v){return v.front==='Luft'?flug:v.front==='Kanal'?wasser:v.front==='Süd'?sued:spur}
function kontur(v){
 const {w,d,h}=fahrzeugMasse(v.kind),a=Math.abs(Math.cos(v.yaw)),b=Math.abs(Math.sin(v.yaw))
 const r=(a*w+b*d)/2,t=(b*w+a*d)/2
 const q=v.box??={mat:'metal',fahrzeug:v.id}
 Object.assign(q,{x:v.x,y:v.y+h/2,z:v.z,w:2*r,h,d:2*t,left:v.x-r,right:v.x+r,back:v.z-t,front:v.z+t,low:v.y,high:v.y+h})
}
export function fahrzeug(id,n,tor='Nord'){
 const zugang=verzeichnis[id][6],front=zugang==='Nord'?tor:zugang,v={id:'hof/'+n+'/'+id,typ:id,kind:id==='transportheli'?'heli':id,
  front,sitze:[],hp:ps[id],maxHP:ps[id],index:1,yaw:front==='Luft'||front==='Süd'?Math.PI/2:-Math.PI/2,speed:0,hit:-5,shot:0}
 const [x,z,y=0]=kurs(v)[0];Object.assign(v,{x,y,z});kontur(v)
 return v
}
export function wagenTreffer(s,id,schaden,waffe,at,emit,load,bord=false){
 const v=s.hof.wagen.find(q=>q.id===id&&q.hp>0)
 if(!v||!(schaden>0))return
 const turm=at.y>v.y+1.92
 if(gepanzert(v)){
  const q=panzerwirkung(v,schaden,waffe,turm,{at,load,bord})
  if(q.antrieb)v.antriebsausfall=true
  if(turm&&(v.trefferTurm=(v.trefferTurm||0)+q.turm)>=104)v.waffenausfall=true
  schaden=q.wert
 }
 v.hp=Math.max(0,v.hp-schaden);v.hit=s.hit=s.t
 if(!v.hp){
  v.speed=0;v.zielt=false;s.stats.kills++
  sound(emit,'explode',at);emit({type:'boom',pos:at,klasse:3,id:'wrack',ball:3})
 }
}
export function fahrdienst(s,v,dt,emit,hurt,nachruf){
 const weg=kurs(v),[x,z,y=0]=weg[v.index],ziel={x,y,z},d=len(v,ziel),luft=v.front==='Luft'
 const land=v.front==='Nord'||v.front==='Süd'
 const tempo=luft?12:v.front==='Kanal'?7:v.kind==='tank'?4.5:6
 // Wer über den Dachsteg läuft, blockiert die Fahrbahn darunter nicht.
 const halten=(e,abstand)=>e.y<v.box.high&&dist(v,e)<abstand&&dist(ziel,e)<dist(ziel,v)
 v.speed=v.antriebsausfall||v.halt||(!luft&&s.enemies.some(e=>e.hp>0&&!e.escaped&&!e.resigned&&halten(e,5.65)))?0:tempo
 if(!luft&&halten(s.p,5.9))v.speed=0
 if(v.speed&&d>.05){
  const k=Math.min(1,v.speed*dt/d)
  v.yaw+=clamp(angle(face(v,ziel)-v.yaw),-dt*2,dt*2)
  v.x+=(x-v.x)*k;v.z+=(z-v.z)*k;v.y+=(y-v.y)*k
  kontur(v)
 }else if(d<=.05){
  if(v.index<weg.length-1)v.index++
  else if(land)v.halt=true
  else v.index=1
 }
 if(!v.gelandet&&['van','bus','ferry','transportheli','tow','truck'].includes(v.typ)&&v.index>=(land?7:2)){
  v.gelandet=true;nachruf(s,land?v.front:'Süd',emit)
 }
 if(v.waffenausfall||Math.abs(v.x)>randX||land&&ausserhalbHof(v.x,v.z)||s.t<v.shot)return
 const a={x:v.x,y:v.box.high-.28,z:v.z},b=eyes(s.p)
 if(!clear(s,a,b,.03,false,v.id)){v.zielt=false;return}
 v.turret=face(a,b);v.pitch=Math.atan2(b.y-a.y,dist(a,b))
 if(!v.zielt){
  v.zielt=true;v.aim=b;v.bis=s.t+(v.kind==='tank'?1.75:1)
  sound(emit,'heavyWarn',a,'lmg');return
 }
 if(s.t<v.bis)return
 const schwer=v.kind==='tank'
 v.zielt=false;v.ausgeloest=s.t;v.shot=s.t+(schwer?3.4:v.kind==='apc'?1.05:1.8)
 emit({type:'hostile',id:schwer?'rocket':gepanzert(v)?'lmg':'carbine',pos:a,end:v.aim,time:s.t})
 if(len(b,v.aim)<(schwer?1.75:.68)&&clear(s,a,b,.03,false,v.id))hurt(s,schwer?32:gepanzert(v)?11:7,a,emit)
}
