import {festungsbild88,deck88} from './werkhof-festungsbild88.js'
import {postenbild88} from './werkhof-postenbild88.js'
// Scharten und Schotten übernehmen ihre exakten Öffnungen aus dem Bauplan.
// Nur die Schaltanzeigen, Geschütze und der Lift bewegen sich separat.
import {werkhof} from './werkhof-plan.js'
import {etagen87,dach87,express87,turmorte87,flugdeck87} from './werkhof-hqbau84.js'
import {kreisAn87,geschuetz87} from './werkhof-festung87.js'
import {postenbild87} from './werkhof-postenbild87.js'
import {black,charcoal,steel,slate,white,paper,petrol,red} from './world-ink.js'
const R=Math.PI/2,seiten=[-1,1],messing=0xf5b348,gruen=0x8dfbaf,oliv=0x48584c,marine=0x284553
const teile=werkhof.solids.filter(b=>b.fest87&&!b.tor84)
function haus(k,hp){
 const {box,cyl,flat,wire,sign}=k
 const g=k.begin()
 for(const {x,y,z,w,d,h,art,abAusbau} of teile){
  if(hp!==abAusbau)continue
  if(art==='koje87'){
   for(const a of seiten)for(const b of seiten)box(x+a*1.126,y,z+b*.51,.082,h,.082,steel,6)
   for(const j of seiten){
    const u=y+j*.57
    box(x,u,z,w,.14,d,slate,6)
    box(x,u+.124,z,2.2,.161,.994,oliv,6)
    box(x+.881*Math.sign(x),u+.24,z,.368,.086,.798,paper,6)
   }
  }else if(art==='pult87'){
   box(x,y,z,w,h,d,marine,6)
   box(x,y+h*.5,z,w+.05,.075,d+.05,steel,6)
   for(let n=-1;n<=1;n++){
    const a=x+(w>d?.57*n:0),b=z+(w>d?0:.59*n)
    box(a,y+h*.5+.294,b,w>d?.532:.12,.413,w>d?.12:.532,black,6)
    box(a,y+h*.5+.294,b,w>d?.447:.135,.324,w>d?.135:.447,petrol,12)
   }
  }else if(art==='kern87'){
   for(const a of seiten)for(const b of seiten)box(x+.52*a,y,z+.52*b,.12,h,.12,steel,6)
   cyl(x,y,z,.787,h,.787,charcoal,6)
   for(let j=-3;j<=3;j++)cyl(x,y+.304*j,z,1.17,.11,1.17,slate,6)
  }else{
   box(x,y,z,w,h,d,art==='platte87'?steel:art==='wehr87'||art==='spind87'?marine:art==='schott87'?charcoal:slate,6)
   if(art==='wehr87')box(x,y+.246,z,w+.023,.076,d+.023,messing,12)
   if(art==='spind87')for(const a of seiten){
    box(x,y,z+.439*a,.939,2.28,.819,oliv,6)
    for(let i=0;i<4;i++)box(x,y+.86-i*.096,z+.439*a,.949,.041,.542,charcoal,6)
   }
   if(art==='schott87')box(x,y+.53,z,w+.022,.104,d+.022,messing,7)
  }
 }
 const stock=etagen87.find(q=>q.hp===hp),y=stock.y
 for(const q of etagen87)if((q.hp||40000)===hp){
  const {x,z}=express87
  flat(x,q.y+.032,z,1.53,1.7,marine,6)
  for(const a of seiten){
   flat(x+a*.74,q.y+.046,z,.052,1.75,messing,12)
   for(const b of seiten)flat(x+b*.135,q.y+.05,z+a*.455,.114,.42,a===1?messing:white,12,a*b*.79)
  }
  sign('EXPRESS   /   F',x,q.y+.06,z,1.36,.26,0,white,black,0,-R)
 }
 for(const x of [-8.91,hp>=75000?.04:8.91])for(const z of [.06,hp>=75000&&x>0?10.27:12.83]){
  if(hp===40000)wire(x,16.81,z,x,y-.22,z,.21,slate,'beam',6)
  else wire(x,y-3.96,z,x,y-.22,z,.194,steel,'beam',6)
 }
 if(hp===40000){
  for(const a of seiten){
   sign(a<0?'KOMMANDO':'QUARTIER',a*1.99,22.76,5.04,1.92,.293,-a*R,white,marine)
   box(a*1.99,22.75,6.37,.19,.81,2.03,marine,6)
   for(const z of [4.2,8.1])box(a*4.85,23.52,z,1.74,.062,.144,paper,12)
   // Ausleger ruhen auf den alten Ecktürmen.
   for(const z of [.06,12.83])wire(a*10.44,16.77,z,a*7.81,19.94,z,.167,steel,'beam',6)
  }
  sign('MILITÄRKOMMANDO',0,y-.134,-1.026,4.92,.254,Math.PI,white,marine)
 }else if(hp===55000){
  const {x,z}=flugdeck87
  for(let j=0;j<36;j++){
   const a=j*Math.PI/18
   flat(x+Math.sin(a)*2.94,y+.031,z+Math.cos(a)*2.94,.525,.161,white,12,a)
  }
  for(const a of seiten)flat(x+a*.86,y+.032,z,.324,2.63,white,12)
  flat(x,y+.032,z,1.72,.32,white,12)
  for(const a of seiten)for(const b of seiten)cyl(x+3.17*a,y+.105,z+3.17*b,.174,.21,.174,messing,12)
  sign('H  /  01',6,y+.04,4.97,2.53,.52,0,white,marine,0,-R)
  sign('BUNKER',0,-.53,9.54,1.93,.353,0,white,marine)
 }else if(hp>75000)deck88(k,hp,y)
 else{
  for(const a of seiten){
   flat(-4.5+a*3.21,y+.033,6.41,.073,12.41,messing,12)
   flat(-4.5,y+.033,6.41+a*6.22,6.52,.073,messing,12)
  }
  sign('N',-4.5,y+.043,.81,.79,.76,0,white,marine,0,-R)
  sign('KOMMANDO   /   15',-4.5,y-.142,-1.022,3.52,.27,Math.PI,white,marine)
 }
 k.end()
 return g
}
function tuerme(k,art){
 const teile=[]
 function gruppe(fn){
  const g=k.begin();fn();k.end();teile.push(g);return g
 }
 const zeichnen=art==='oerlikon'?postenbild88:postenbild87
 const posten=Array.from({length:4},()=>{
  const anfang=teile.length,zeige=zeichnen(k,k,art,0,gruppe),eigene=teile.slice(anfang)
  return (s,b)=>{
   if(s.hof.mg83===b)for(const g of eigene)g.visible=false
   else zeige(s,b)
  }
 })
 let y,liste
 return (s,h)=>{
  if(h.maxHp<40000||geschuetz87(h)!==art){
   for(const g of teile)g.visible=false
   return
  }
  if(y!==dach87(h)){
   y=dach87(h)
   liste=turmorte87(h).map(q=>({...q,art,rest:120,yaw:Math.atan2(q.x<0?-1:1,q.z<1?1:-1),pitch:0}))
  }
  const abwehr=h.phase==='welle'&&h.batterie87?.[0].y===y?h.batterie87:liste
  posten.forEach((zeige,i)=>zeige(s,abwehr[i]))
 }
}
export function festungsbild87(k){
 const hauser=etagen87.slice(6).map(q=>haus(k,q.hp)),extra=festungsbild88(k),tuerme35=tuerme(k,'oerlikon')
 const tuerme30=tuerme(k,'mk30'),tuerme40=tuerme(k,'bofors')
 const {box,cyl,flat}=k,{x,z}=express87
 const lift=k.begin()
 box(x,-.065,z,1.56,.13,1.61,slate,6)
 for(const a of seiten)box(x+a*.698,.024,z,.083,.048,1.63,messing,12)
 k.end()
 const tafel=etagen87.map(({y})=>{
  const g=k.begin()
  flat(x,y+.052,z-.793,1.34,.111,gruen,12)
  k.end()
  return g
 })
 const kern=k.begin()
 for(let j=-2;j<=2;j++)cyl(0,-2.16+j*.304,7,.801,.151,.801,petrol,12)
 k.end()
 const alarm=k.begin()
 for(const a of seiten){
  box(-4.5,28.922,6.5+a*7.41,10.95,.106,.226,red,12)
  box(-4.5+a*5.41,28.922,6.5,.226,.106,14.92,red,12)
 }
 k.end()
 const radar=k.begin()
 box(0,0,0,1.57,.47,.122,marine,6)
 for(let i=-3;i<=3;i++)box(i*.206,0,-.072,.118,.36,.032,gruen,12)
 k.end()
 return (s,opt,stufe,v)=>{
  const h=s.hof
  for(let i=0;i<hauser.length;i++){
   hauser[i].visible=stufe>=13+i
   hauser[i].position.y=stufe===13+i?(v-1)*.86:0
  }
  tafel.forEach((g,i)=>{g.visible=stufe>=13&&etagen87[i].y<=dach87(h)&&kreisAn87(h,i)})
  lift.visible=h.fahrt84?.art==='express'
  if(lift.visible)lift.position.y=s.p.y
  kern.visible=stufe>=15&&!h.quartier84?.kern87
  alarm.visible=stufe>=15&&h.phase==='welle'&&h.stand87===h.welle&&h.letzteWehr87>h.zeit&&(opt.flash||opt.motion||Math.cos(h.zeit*4)>-.35)
  radar.visible=stufe>=14&&kreisAn87(h,7)
  if(radar.visible){radar.position.set(3.4,25.24,-.79);radar.rotation.y=opt.motion?0:h.zeit*1.88}
  tuerme30(s,h);tuerme40(s,h);tuerme35(s,h)
  extra(s,opt,stufe)
 }
}
