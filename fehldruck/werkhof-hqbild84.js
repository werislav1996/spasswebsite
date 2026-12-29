import {festungsbild87} from './werkhof-festungsbild87.js'
import {komplex86} from './werkhof-komplex86.js'
// Bewegliche Baugruppen benutzen die gleichen Achsen und Schaltkreise
// wie die Sperren. Alle Einzelteile bleiben instanziert.
import {kommandobild85} from './werkhof-kommandobild85.js'
import {werkhof,hqHoehe} from './werkhof-plan.js'
import {haustore86,lift84,leiter84,sperren84,schutzdeck84,flugort85} from './werkhof-hqbau84.js'
import {black,charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'

const P=Math.PI,R=P/2,gelb=0xffb53e,gruen=0x8efcab,blau=0x315b69,oliv=0x47645b
const clip=n=>Math.max(0,Math.min(1,n))
const teile=werkhof.solids.filter(b=>b.hq84)
const relais=teile.filter(b=>b.anlage84)
function untergeschoss(k){
 const {box,cyl,sign,wire,flat}=k
 for(const {x,y,z,w,h,d,art} of teile){
  if(art==='werk84'){
   box(x,y-(y>-.2?.014:0),z,w,h,d,y< -3?steel:slate,6)
   if(w===.52)for(let j=0;j<3;j++)box(x,-2.4+j*.22,z,.536,.109,.536,gelb,12)
  }
  if(art==='diesel84'){
   box(x,y,z,w,h,d,charcoal,6)
   for(const a of [-1,1]){
    box(x,y,z+a*1.9,w+.06,h+.09,.23,gelb,6)
    cyl(x,y+1.22,z+a*1.4,.61,1.14,.61,slate,6)
    for(let j=0;j<7;j++)box(x+.872,y+j*.156-.41,z+a*1.32,.05,.076,.8,steel,6)
   }
   sign('DIESEL  /  G-1',x+.873,y+.797,z,1.93,.22,R,black,gelb)
  }else if(art==='munition84'){
   box(x,y,z,w,h,d,oliv,6)
   for(let j=0;j<5;j++){
    const u=x+1.16*(j-2)
    box(u,y,z+.561,1.022,1.36,.187,slate,6)
    for(const a of [-1,1])box(u+a*.33,y,z+.66,.101,1.36,.062,steel,6)
    box(u,y+.37,z+.67,.405,.13,.051,gelb,12)
   }
   sign('MUNITION',x,y+1.1,z+.57,2.5,.36,0,white,oliv)
  }else if(art==='werkbank84'){
   box(x,y,z,w,h,d,blau,6);box(x,y+.47,z,w+.08,.145,d+.06,steel,6)
   for(let i=0;i<4;i++)box(x,y+i*.16-.3,z-.65,2.6,.043,.047,light,6)
   sign('INSTANDSETZUNG',x,y+.835,z+.33,2.03,.33,P,black,gelb)
   cyl(x-1,y+.61,z,.31,.13,.31,black,6)
  }
 }
 for(const x of [-4.8,4.8]){
  wire(x,-.47,.09,x,-.47,15.93,.24,gelb)
  for(const z of [2.2,7,12.6]){
   box(x,-.69,z,2.3,.14,.48,charcoal,6)
   box(x,-.775,z,2.14,.033,.33,paper,12)
  }
 }
 for(const a of [-1,1]){
  flat(2.35,-3.184,7+a*.83,11.1,.076,gelb,12)
  flat(-2.7+a*.82,-3.184,11.35,.077,7.04,gelb,12)
  for(let i=0;i<6;i++)flat(.63+i*1.14,-3.178,7+a*.21,.13,.61,white,12,-a*.77)
 }
 box(7.865,-.545,7,.22,.49,4.4,blau,6)
 sign('OST   /   KABELKANAL',7.735,-.56,7,3.28,.334,-R,white,blau)
}
function sicherungen(k){
 return relais.map(b=>{
  const {x,y,z,w,h,d}=b,a=-Math.sign(x),u=x+a*w/2
  const g=k.begin(x,y,z)
  k.box(x,y,z,w,h,d,blau,6)
  for(let j=-2;j<=2;j++)k.box(u,y+j*h*.116,z,.032,h*.062,d*.77,j===2?gruen:charcoal,j===2?12:6)
  const titel={funk:'RADAR',netz:'NETZ',strom:'NOTSTROM',ersatz:'ERSATZ'}
  k.sign(titel[b.anlage84],u+a*.046,y+h*.35,z,d*.82,.157,a*R,black,gelb)
  k.end()
  const kabel=k.begin(x,y,z)
  k.box(x,y,z,w*.56,h*.94,d*.95,black)
  for(let j=-2;j<=2;j++)k.wire(x,y+.31,z+j*.12,u,y-.31+(j%2)*.21,z+j*.145,.044,j%2?gelb:red,'tube',12)
  k.box(u,y-.22,z-.24,.039,h*.84,d*.44,slate,6,.48,0,.24*a)
  k.end()
  const funken=k.begin(u,y,z)
  for(let j=0;j<8;j++){
   const winkel=j*2.4,v=.38+.09*(j%3),r=Math.cos(winkel)*v,t=Math.sin(winkel)*v
   k.wire(u+.13*a,y+r*.45,z+t*.45,u+.37*a,y+r,z+t,.014,j%3?gelb:paper,'beam',12)
  }
  k.end()
  return {b,g,kabel,funken}
 })
}
function schacht(k){
 const {box,wire,flat,sign}=k,luken=[]
 for(const {x,z} of [lift84,leiter84]){
  const lift=x<0
  for(const a of [-1,1]){
   const u=x+a*(lift?.81:.54)
   wire(u,lift?-3.2:.04,13.63,u,hqHoehe+.71,13.63,lift?.135:.086,lift?steel:gelb,'beam',6)
   for(let j=1;j<12;j+=2)box(u,j,13.47,.158,.114,.34,slate,6)
  }
  if(!lift)for(let i=0;i<37;i++)box(x,.32+i*.342,13.63,1.09,.065,.09,steel,6)
  else{
   sign('DACH',x,.92,13.67,1.35,.27,0,white,blau)
   sign('KELLER',x,.51,13.67,1.35,.27,0,black,gelb)
   sign('EG   /   F',x,-3.168,14.71,1.39,.45,P,white,blau,0,-R)
  }
  for(const y of [0,hqHoehe]){
   const g=k.begin(x,y,z)
   if(lift||y)box(x,y-.054,z,1.88,.11,1.88,slate,6)
   for(const a of [-1,1]){
    flat(x+a*.89,y+.023,z,.086,1.84,gelb,12)
    flat(x,y+.023,z+a*.89,1.84,.086,gelb,12)
    for(let i=0;i<3;i++)flat(x+a*.195,y+.02,z+(i-1)*.364,.512,.071,lift&&i===2&&!y?gelb:white,12,a*.53)
   }
   k.end()
   luken.push({g,lift,y})
  }
  sign(lift?'AUFZUG':'LEITER',x,hqHoehe+.505,13.7,1.39,.276,0,white,blau)
 }
 const platte=k.begin(lift84.x,0,lift84.z)
 box(lift84.x,-.089,lift84.z,1.76,.17,1.76,steel,6)
 for(const a of [-1,1])box(lift84.x+a*.78,.016,lift84.z,.124,.043,1.76,gelb,12)
 k.end()
 return s=>{
  const f=Math.abs(s.p.x)<=14&&s.p.z<20?s.hof.fahrt84:null
  platte.visible=f?.art==='lift'
  if(platte.visible)platte.position.y=s.p.y
  for(const {g,lift,y} of luken){
   const benutzt=!!f&&f.art===(lift?'lift':'leiter')&&(f.bis===y||f.von===y)
   g.visible=!benutzt||!lift&&!y
  }
 }
}
function torbild(k){
 return haustore86.map(t=>{
  const oben=t.treppe?t.y:t.y+(t.ug?2.91:2.59)
  const g=k.begin(t.x,oben,t.z)
  for(const b of teile)if(b.tor84===t.id&&b.laden86===undefined&&b.art!=='laden88'){
   const {x,y,z,h,w,d}=b,quer=w>d,n=Math.ceil(h/.305)
   for(let i=0;i<n;i++){
    const v=y+h*((i+.5)/n-.5),farbe=i===0||i===n-1?gelb:i%2?slate:steel
    k.box(x,v,z,w,h/n-.009,d,farbe,6)
    if(i===1||i===n-2)k.box(x,v,z,quer?w*.79:w+.03,h/n*.33,quer?d+.03:d*.79,charcoal,6)
   }
  }
  k.end()
  const bruch=k.begin(t.x,t.y,t.z)
  const quer=t.w>t.d
  for(let i=-2;i<=2;i++)k.box(t.x+(quer?i*t.w/5:0),t.y+.073,t.z+(quer?0:i*t.d/5),
   quer?t.w*.18:.23,.15,quer?.23:t.d*.18,i%2?charcoal:gelb,6,quer?0:.24,0,quer?.16:0)
  k.end()
  return {g,bruch,t}
 })
}
function ausbau(k,stufe){
 const {box,cyl,sign,wire}=k,y=schutzdeck84
 const g=k.begin()
 g.name='HQ · '+['Festungszentrale','Militärstützpunkt','Zitadelle'][stufe-6]
 if(stufe===6){
  for(const t of sperren84){
   const quer=t.w>t.d
   for(const a of [-1,1]){
    const x=t.x+(quer?a*t.w/2:0),z=t.z+(quer?0:a*t.d/2)
    box(x,t.y+.86,z,.203,1.72,.203,slate,6)
    box(x,t.y+1.54,z,.23,.105,.23,gruen,12)
   }
   if(!t.treppe)box(t.x,2.73,t.z,t.w+.21,.29,t.d+.21,charcoal,6)
  }
  for(const b of teile)if(b.art==='scharte84'){
   box(b.x,b.y,b.z,b.w,b.h,b.d,oliv,6)
   box(b.x,b.y+.2,b.z,b.w+.014,.078,b.d+.014,gelb,12)
  }
  for(const b of teile)if(b.art==='laden84')box(b.x,2.846,b.z,b.w+.09,.188,b.d+.09,steel,6)
 }else if(stufe===7){
  for(const b of teile)if(b.abAusbau===5500){
   const {x,z,y,w,d,h}=b
   box(x,y,z,w,h,d,b.floor?slate:blau,6)
   if(!b.floor)box(x,y+.35,z,w+.006,.049,d+.006,gelb,12)
  }
  for(const a of [-1,1]){
   wire(a*1.91,hqHoehe,10.85,a*3.86,y-.16,10.85,.16,steel,'beam',6)
   wire(4.14,hqHoehe,12+a*.54,4.14,y+.25,12+a*.54,.072,gelb)
   for(let i=0;i<4;i++)box(a*(.5+i),y+.17,13.24,.64,.23,.028,steel,6)
  }
  for(let i=0;i<10;i++)box(4.14,hqHoehe+.314+i*.314,12,.083,.055,1.03,steel,6)
  cyl(0,y+.03,12,1.85,.078,1.85,charcoal,6)
  k.halo(0,y+.09,12,1.51,1.51,.47,gelb,12,R)
  sign('DROHNENSTATION   /   07',0,y+.526,13.25,3.04,.302,0,white,blau)
 }else{
  for(const b of teile)if(b.abAusbau===7500){
   const {x,y,z,w,h,d}=b
   box(x,y,z,w,h,d,oliv,6)
   if(b.art==='stahl84'){
    for(let i=0;i<5;i++)box(x,y+(i-2)*.689,z,w+.047,.576,d-.083,slate,6)
   }else{
    for(let i=-2;i<=2;i++)box(x-.13,y,z+i*.51,.069,.734,.385,charcoal,6)
    sign('RESERVEKERN',x-.175,y+.476,z,1.74,.191,-R,white,blau)
   }
  }
  for(const a of [-1,1]){
   box(0,11.513,7+a*3.21,3.4,.68,.21,oliv,6)
   sign('KOMMANDORAUM',0,11.536,7+a*3.325,2.89,.387,a>0?0:P,white,blau)
   box(a*1.475,hqHoehe+.61,8,.134,1.22,1.76,oliv,6)
   box(a*1.475,hqHoehe+1.152,8,.174,.063,1.8,gelb,12)
  }
 }
 k.end()
 return g
}
function aufklaerer(k){
 const {cyl,box,wire}=k
 const g=k.begin()
 g.name='HQ · Aufklärungsdrohne'
 box(0,0,0,.48,.19,.69,oliv,6)
 box(0,.082,0,.41,.062,.48,steel,6)
 cyl(0,-.14,0,.24,.14,.24,charcoal,6)
 cyl(0,-.22,0,.138,.039,.138,gruen,12)
 for(const a of [-1,1])for(const b of [-1,1]){
  const x=a*.58,z=b*.54
  wire(0,0,0,x,.078,z,.086,steel,'beam')
  cyl(x,.124,z,.16,.129,.16,charcoal,6)
  cyl(x,.204,z,.087,.042,.087,a<0?red:gelb,12)
  cyl(x,.218,z,.622,.017,.622,light,13)
  wire(a*.16,-.04,b*.23,a*.27,-.27,b*.23,.031,black)
 }
 k.end()
 const scan=k.begin()
 k.halo(0,0,0,1,1,.23,gruen,13,R)
 k.end()
 return (h,opt,stufe)=>{
  const d=h.drohne84,t=d?h.zeit-d.ab:0
  g.visible=stufe>=7
  scan.visible=!!d&&t>2.91&&t<4.2&&g.visible&&!opt.flash
  if(!g.visible)return
  g.position.copy(flugort85(h))
  g.scale.setScalar(stufe>=13?.54:1)
  if(!d){g.rotation.set(0,0,0);return}
  const p=d.ziel
  g.rotation.set(opt.motion?0:Math.sin(2*t)*.16,Math.atan2(p.x,p.z-12),0)
  if(scan.visible){
   const a=clip((t-2.91)/1.29)
   scan.position.set(p.x,g.position.y-a*(g.position.y-2),p.z);scan.scale.set(1+a*(d.auftrag?35:23),1,1+a*(d.auftrag?35:23))
  }
 }
}
export function hqBild84(k){
 untergeschoss(k)
 const defekte=sicherungen(k),fahrt=schacht(k),tore=torbild(k)
 const stufen=[6,7,8].map(n=>ausbau(k,n)),flug=aufklaerer(k),zentrale=kommandobild85(k),komplex=komplex86(k),festung=festungsbild87(k)
 const kern=k.begin()
 for(let i=-2;i<=2;i++)k.box(1.64,8.9,7+i*.51,.046,.612,.161,gruen,12)
 k.end()
 const notwehr=k.begin(0,hqHoehe+.77,8)
 k.halo(0,hqHoehe+.77,8,1,1,.55,gelb,13,R)
 k.end()
 return (s,opt,stufe,v)=>{
  const h=s.hof,t=h.zeit
  fahrt(s)
  zentrale(s,opt,stufe,v)
  komplex(s,opt,stufe,v)
  festung(s,opt,stufe,v)
  for(let i=0;i<3;i++){
   const g=stufen[i]
   g.visible=stufe>=i+6
   g.position.y=stufe===i+6?(v-1)*.91:0
  }
  for(const {b,g,kabel,funken} of defekte){
   const q=s.damage[b.damageId]
   const verbaut=!b.abAusbau||h.maxHp>=b.abAusbau
   kabel.visible=verbaut&&!!q?.level
   g.visible=verbaut&&!kabel.visible
   funken.visible=kabel.visible&&!opt.flash&&!opt.motion&&!q.geborgen&&s.t-q.at<.36
   if(funken.visible){
    const u=clip((s.t-q.at)/.36)
    funken.position.y=b.y-.52*u*u
    funken.scale.setScalar(.16+u*1.2)
   }
  }
  for(const {t:tor,g,bruch} of tore){
   const halt=h.quartier84?.tore?.[tor.id]||0
   const u=opt.motion?1:clip((t-(h.antrieb84?.[tor.id]??-1))/.47)
   g.visible=stufe>=(tor.hp?14:tor.ug?11:6)&&halt>=0&&(halt>0||u<1)
   g.scale.y=Math.max(.007,halt>0?u:1-u)
   bruch.visible=stufe>=(tor.hp?14:tor.ug?11:6)&&halt<0
  }
  flug(h,opt,stufe)
  kern.visible=stufe>=8&&!h.quartier84?.reserve
  notwehr.visible=h.notsignal84>t&&!opt.flash
  if(notwehr.visible){
   const r=1+(stufe>=10?39:27)*(1-(h.notsignal84-t)/3)
   notwehr.scale.set(r,1,r)
  }
 }
}
