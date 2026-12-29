// Ladehilfe nur innerhalb der ehemaligen Lauf- und Fahrspuren. Ein
// intakter Boden sowie ein laufender Ein-/Ausstieg behalten ihre Position.
import {untergrund} from './swiss-karte.js'
import {stand,dist} from './space.js'
import {achse,fahrzeugMasse} from './swiss-fahrzeugrahmen.js'

// Dieselben drei Rumpfproben und vier Kettenenden wie im Fahrwerk.
function rumpf(v){
 const {w,d,h}=fahrzeugMasse(v.kind),r=w*.49,ende=d*.5-r
 const proben=[-ende,0,ende].map(z=>[achse(v,0,z),r,h-.12])
 for(const x of [-1,1])for(const z of [-1,1]){
  proben.push([achse(v,x*(w/2-.21),z*(d/2-.26)),.195,h-.18])
 }
 return proben
}

// Bei schräger Wanne konnte ein einzelnes Kettenende in der schmalen
// Lücke zwischen der alten Nische und der Tunnelwand stehen.
export function werkNische(s,m){
 if(!s.sw.werk||s.sw.seat!=='tank')return
 const v=s.sw.ride.flotte.find(q=>q.id==='tank')
 if(v.state!=='fahrt'||v.y!==6)return
 const b=m.solids.find(q=>q.id==='Tunnelnische'&&dist(q,v)<5)
 if(!b)return
 const a=m.nodes.Bahnquerung,c=m.nodes.Unterführung
 const mitte=a.z+(b.x-a.x)*(c.z-a.z)/(c.x-a.x)
 const vorher=mitte+Math.sign(b.z-mitte)*10.4
 const proben=rumpf(v),richtung=Math.sign(v.x-b.x)
 let hub=0
 for(const [p,r] of proben){
  // Die alte Nische war breiter, stand aber weiter zur Fahrbahn.
  if(Math.abs(p.x-b.x)<1.1+r&&Math.abs(p.z-vorher)<.57+r)return
  if(Math.abs(p.x-b.x)<b.w/2+r&&Math.abs(p.z-b.z)<b.d/2+r)
   hub=Math.max(hub,b.w/2+r-(p.x-b.x)*richtung)
 }
 if(!hub||!richtung)return
 const dx=richtung*(hub+.01),schritte=Math.ceil(Math.abs(dx)*20)
 for(let i=0;i<=schritte;i++)for(const [p,r,h] of proben){
  const x=p.x+dx*i/schritte
  if(untergrund(m,x,p.z,6)!==6||!stand(s,x,6,p.z,r,h,q=>
   q.fahrzeug===v.id||q.panzerwrack||i<schritte&&q.id===b.id&&q.x===b.x&&q.z===b.z))return
 }
 v.x+=dx;s.p.x+=dx
}

// Nur beim Wechsel auf Kartenstand 1. Am Ostring verschob sich die
// Vorderkante der Mauer um zwei Meter. Der Holzzaun bleibt überfahrbar.
export function werkMauer(s,m){
 if(!s.sw.werk||s.sw.seat!=='tank'||s.damage?.['werk-559']?.level)return
 const v=s.sw.ride.flotte.find(q=>q.id==='tank')
 if(v.state!=='fahrt'||v.y!==6||Math.abs(v.x-559)>4.3||Math.abs(v.z+239)>5)return
 const b=m.sperren.find(q=>q.damageId==='werk-559'),kante=b.z+b.d/2
 const proben=rumpf(v)
 let hub=0
 for(const [p,r] of proben){
  if(Math.abs(p.x-b.x)>=b.w/2+r||p.z+r<=b.z-b.d/2-2)continue
  if(p.z-r<kante-2)return // Die alte Mauer war hier bereits geschlossen.
  hub=Math.max(hub,kante-(p.z-r))
 }
 if(!hub)return
 // Nur entlang der Verschiebung bis zur ersten freien Position rücken.
 // Auf dem Weg dorthin dürfen keine anderen Hindernisse überquert werden.
 const schritte=Math.ceil(hub*10)
 for(let i=0;i<=schritte;i++)for(const [p,r,h] of proben){
  const z=p.z+(hub+.01)*i/schritte
  if(untergrund(m,p.x,z,6)!==6||!stand(s,p.x,6,z,r,h,q=>
   q.fahrzeug===v.id||q.panzerwrack||i<schritte&&q.damageId===b.damageId))return
 }
 v.z+=hub+.01;s.p.z+=hub+.01
}

function projektion(p,a,b){
 const x=b.x-a.x,z=b.z-a.z
 const t=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z)))
 const q={x:a.x+x*t,z:a.z+z*t}
 return {...q,d:dist(p,q)}
}
function frei(s,m,p,q,wanne){
 const passt=u=>untergrund(m,u.x,u.z,6)===6&&stand(s,u.x,6,u.z,wanne?.23:.33,wanne?2.9:1.76)
 if(!passt(q))return false
 if(wanne)for(const x of [-1,1])for(const z of [-1,1]){
  if(!passt(achse({...q,y:6,yaw:p.yaw},1.56*x,3.44*z)))return false
 }
 return true
}
function imWerk(s,m,p,wanne){
 if(!p||Math.abs(p.y-6)>.03)return
 const N=m.nodes
 const linien=[...m.werkspuren]
 // Der Container am Ostring stand früher 4,5 m weiter in der Kurve.
 const zoll=Math.abs(p.x-554)<5.4&&Math.abs(p.z+267.5)<10.2
 if(!wanne)linien.push(m.abstecher[0])
 const alt=linien.find((linie,j)=>{
  if(j===0&&zoll)return true
  if(j<2)return projektion(p,linie[0],linie.at(-1)).d<=(j===0?13.51:11.01)
  return projektion(p,N.Requisite,N.Malersaal).d<2.26||projektion(p,N.Fundus,N.Laderampe).d<2.26
 })
 if(!alt||frei(s,m,p,p,wanne))return
 const ziele=[]
 for(let j=1;j<alt.length;j++)ziele.push(projektion(p,alt[j-1],alt[j]))
 for(const q of ziele.sort((a,b)=>a.d-b.d)){
  if(!frei(s,m,p,q,wanne))continue
  p.x=q.x;p.z=q.z
  if(wanne){
   p.speed=0
   const ort=achse(p,0,-.48,.78)
   Object.assign(s.p,{x:ort.x,y:ort.y,z:ort.z})
  }else if(p.sw)p.route=[]
  return
 }
}
// Die Bürogalerie erhielt zwei Annahmeborde und neue Stützen, die
// Hofleuchte steht seitlich der Tür. Nur dort einen blockierten alten
// Fussstand an die nächste freie Stelle derselben Hofplatte verschieben.
function buerohof(s,p){
 if(p.x<99||p.x>170||p.z< -46||p.z> -6)return
 const neu=b=>['Annahmebord','Galeriebinder','Planrückwand'].includes(b.id)||
  b.id==='Hofleuchte'&&b.x===168
 let alt=false
 stand(s,p.x,p.y,p.z,.33,1.76,b=>{if(neu(b))alt=true;return true})
 if(!alt)return
 for(let r=.42;r<=3.8;r+=.21)for(let j=0;j<16;j++){
  const x=p.x+Math.cos(j*Math.PI/8)*r,z=p.z+Math.sin(j*Math.PI/8)*r
  if(!stand(s,x,0,z,.35)||s.enemies.some(e=>e!==p&&!e.board&&e.hp&&dist({x,z},e)<.74))continue
  p.x=x;p.z=z
  if(p.sw)p.route=[]
  return
 }
}
export function werkstand(s,m){
 if(m.n===10){
  for(const p of [s.p,...s.enemies]){
   if(p.board||p.y!==0||p.escaped||!p.hp)continue
   buerohof(s,p)
   if(Math.abs(p.x+206)>2.51||Math.abs(p.z+57)>7)continue
   const y=untergrund(m,p.x,p.z,1.08)
   if(y>0){
    p.x=Math.max(-208.06,Math.min(-203.94,p.x))
    p.y=y
    if(p.sw)p.route=[]
   }
  }
 }else if(m.n===11){
  const v=s.sw.ride.flotte.find(q=>q.id==='tank')
  if(s.sw.seat==='tank'&&v.state==='fahrt')imWerk(s,m,v,true)
  if(!s.sw.seat&&!s.p.motion&&s.p.ground)imWerk(s,m,s.p,false)
  for(const e of s.enemies)if(e.hp&&!e.board&&!e.escaped)imWerk(s,m,e,false)
 }
}
