// Der Hausantrieb folgt den Kollisionsflächen. Seil und Rolle teilen
// sich mit der Spielerbewegung dieselbe abgesenkte Bahn.
import {werkhof,hqHoehe,aggregat} from './werkhof-plan.js'
import {podium86,aktivDeck86,lasten86,schutz86,kellertore86} from './werkhof-hqbau84.js'
import {grundwinkel86,schaden86,standort86,lichtAn86,lichtwinkel86} from './werkhof-technik86.js'
import {schaechte85} from './werkhof-trassen85.js'
import {bezirke84,imBesitz} from './werkhof-felder85.js'
import {bewegung86} from './werkhof-abwehr86.js'
import {black,charcoal,slate,steel,light,white,red,petrol} from './world-ink.js'

const R=Math.PI/2,gelb=0xffb542,gruen=0x8dffb6,marine=0x193340,cyan=0x6de7ee
const clip=n=>Math.max(0,Math.min(1,n))
const huelle=werkhof.solids.filter(b=>b.hq84)
const fenster=huelle.filter(b=>b.art==='laden84')
function panzerung(k){
 const laeden=fenster.map(b=>{
  const {x,y,z,w,h,d}=b,g=k.begin(x,y+h/2,z)
  for(let j=-3;j<=3;j++){
   k.box(x,y+j*h/7,z,w,h/7-.009,d,Math.abs(j)===3?gelb:j%2?steel:slate,6)
   if(j===-2)k.box(x,y+j*h/7,z,w>d?w*.74:w+.03,.09,w>d?d+.03:d*.74,charcoal,6)
  }
  k.end()
  return {b,g}
 })
 return (h,opt,stufe)=>{
  for(const {b,g} of laeden){
   const ab=Math.max(h.antrieb84?.['fenster'+b.laden86]??-1,
    h.quartier84?.laden86?.[b.laden86]==null?h.antrieb84?.[b.tor84]??-1:-1)
   const u=opt.motion?1:clip((h.zeit-ab)/.47),zu=schutz86(h,b)
   g.visible=stufe>=6&&(zu||u<1)
   if(g.visible)g.scale.y=Math.max(.007,zu?u:1-u)
  }
 }
}
function plattform(k,t){
 const {x,y,z,a,b,id,mg}=t,ziel=schaechte85[id]
 const {box,wire,cyl,sign,flat}=k
 const g=k.begin(x,y,z)
 for(const q of huelle.filter(q=>q.deck86===id)){
  box(q.x,q.y,q.z,q.w,q.h,q.d,q.floor?steel:marine,6)
  if(!q.floor)box(q.x,q.y+.27,q.z,q.w+.02,.077,q.d+.02,gelb,12)
 }
 for(const j of [-1,1]){
  const u=t.unten.x+a*.63-b*j*.52,v=t.unten.z+b*.63+a*j*.52
  wire(u,hqHoehe,v,u,y+.44,v,.088,gelb,'beam',6)
  wire(u,hqHoehe,v,x+a*1.18-b*j*1.13,y-.12,z+b*1.18+a*j*1.13,.141,slate,'beam',6)
  const p=t.start.x-b*j*.68,q=t.start.z+a*j*.68
  wire(p,y,q,p,y+3.46,q,.091,steel,'beam',6)
  box(p,y+3.04,q,.14,.16,.14,gruen,12)
  flat(x-a*.49-b*j*.53,y+.018,z-b*.49+a*j*.53,a?.91:.067,a?.067:.91,gelb,12)
 }
 for(let j=0;j<11;j++){
  const u=t.unten.x+a*.63,v=t.unten.z+b*.63
  box(u,hqHoehe+.32+j*.343,v,a?.078:1.03,.064,a?1.03:.078,steel,6)
 }
 const p=t.start,winkel=-grundwinkel86(t)
 box(p.x,y+3.43,p.z,a?.26:1.49,.18,a?1.49:.26,gelb,6)
 sign(ziel.name.toUpperCase(),p.x-a*.12,y+3.071,p.z-b*.12,1.26,.26,winkel,black,gelb,0,0,44)
 sign('F   /   '+t.name.toUpperCase(),t.unten.x,hqHoehe+.96,t.unten.z,1.026,.271,winkel,black,gelb,0,0,40)
 k.end()
 const kabel=k.begin()
 const f={...p,von:y+1.16,zielX:ziel.x,zielZ:ziel.z}
 let alt=standort86(f,0)
 for(let j=1;j<=12;j++){
  const neu=standort86(f,j/12)
  wire(alt.x,alt.y+2.28,alt.z,neu.x,neu.y+2.28,neu.z,.036,black,'beam',6)
  alt=neu
 }
 for(const j of [-1,1]){
  box(ziel.x-b*j*1.08,1.19,ziel.z+a*j*1.08,.149,2.38,.149,steel,6)
  box(ziel.x-b*j*1.08,1.86,ziel.z+a*j*1.08,.171,.251,.171,gelb,12)
 }
 box(ziel.x,2.28,ziel.z,a?.17:2.36,.162,a?2.36:.17,slate,6)
 k.end()
 const rolle=k.begin()
 box(0,2.28,0,.184,.19,.32,gelb,6)
 for(const j of [-1,1]){
  cyl(0,2.3,j*.119,.181,.229,.181,charcoal,6,0,0,R)
  wire(0,2.23,0,j*.24,1.97,0,.042,steel)
 }
 box(0,1.97,0,.76,.074,.072,black,6)
 k.end()
 const sockel=k.begin()
 cyl(mg.x,y+.49,mg.z,.69,.982,.69,slate,6)
 cyl(mg.x,y+1.051,mg.z,.92,.21,.92,steel,6)
 box(mg.x,y+1.31,mg.z,.792,.426,.55,marine,6)
 k.end()
 const rohr=k.begin()
 box(0,0,0,.617,.544,1.34,petrol,6)
 cyl(0,0,-1.21,.168,1.48,.168,black,6,R)
 cyl(0,0,-1.85,.24,.29,.24,slate,6,R)
 for(const j of [-1,1]){
  box(j*.32,0,-.09,.11,.79,.81,charcoal,6)
  box(j*.384,.26,-.11,.029,.098,.69,gelb,6)
 }
 k.end()
 const lampe=k.begin()
 cyl(0,0,0,.41,.42,.41,slate,6,R)
 cyl(0,0,-.22,.343,.034,.343,white,12,R)
 k.end()
 const strahl=k.begin()
 k.shaft(0,0,-16,7.8,32,7.8,0xffedb7,13,R)
 k.end()
 return (s,opt,stufe,v)=>{
  const h=s.hof,f=h.fahrt84,q=h.kanonen86?.[id],an=aktivDeck86(h,id)
  const u=opt.motion?1:clip((h.zeit-(h.antrieb84?.['platte'+id]??-1))/.85)
  const grad=(an?u:1-u)*(stufe===11?v:1)
  g.visible=stufe>=11&&grad>.01
  kabel.visible=rolle.visible=stufe>=11&&an&&grad>=.99
  sockel.visible=rohr.visible=stufe>=12&&an&&grad>=.99&&(!q||h.mg83!==q)
  strahl.visible=lampe.visible=kabel.visible&&lichtAn86(h,t)
  if(!g.visible)return
  g.scale.y=Math.max(.01,grad)
  g.position.y=hqHoehe+(y-hqHoehe)*grad
  if(rolle.visible){
   const fahrer=f?.art==='seil'&&f.id===id
   rolle.position.copy(fahrer?s.p:p)
   if(!fahrer)rolle.position.y+=1.16
   rolle.rotation.y=winkel
  }
  if(rohr.visible){
   const schuss=bewegung86(q),stoss=opt.motion?0:clip(1-(h.zeit-(schuss?.ab??-1))/.16)
   const yaw=q?.yaw??grundwinkel86(t)
   rohr.position.set(mg.x-.23*stoss*Math.sin(yaw),y+1.73,mg.z+.23*stoss*Math.cos(yaw))
   rohr.rotation.set(q?.pitch||0,-yaw,0,'YXZ')
  }
  if(lampe.visible){
   for(const o of [lampe,strahl]){
    o.position.set(p.x-b*.68,y+3.55,p.z+a*.68)
    o.rotation.set(-.52,-lichtwinkel86(h,t),0,'YXZ')
   }
   strahl.visible=!opt.low
  }
 }
}

function zentrale(k){
 const {box,cyl,wire,sign,flat}=k,{x,z}=lasten86
 const platte=k.begin(x,0,z)
 box(x,-.133,z,2.07,.225,2.11,steel,6)
 for(const j of [-1,1])flat(x+j*.93,.014,z,.054,1.96,gelb,12)
 k.end()
 const g=k.begin()
 for(const j of [-1,1]){
  const a=j*.94
  wire(a,-3.2,13.94,a,hqHoehe+.46,13.94,.158,slate,'beam',6)
  for(let i=0;i<18;i++)box(a,-2.84+i*.864,13.94,.171,.089,.173,gelb,12)
  for(const y of [0,-3.2,hqHoehe]){
   flat(a,y+.019,z,.093,1.99,gelb,12)
   flat(x,y+.019,z+j*.97,2,.089,gelb,12)
  }
 }
 for(const y of [0,-3.2,hqHoehe])sign('F   /   LASTEN',x,y+.04,z,1.57,.32,0,black,gelb,0,-R,42)
 for(const b of huelle)if(b.art==='kammer86'){
  box(b.x,b.y,b.z,b.w,b.h,b.d,marine,6)
  box(b.x,b.y+.06,b.z,b.w+.031,.117,b.d+.031,gelb,6)
 }
 for(const t of kellertore86)for(const j of [-1,1]){
  box(t.x,-1.72,t.z+j*t.d/2,.349,2.98,.126,steel,6)
  box(t.x,-1.11,t.z+j*t.d/2,.372,.21,.153,gelb,12)
 }
 sign('RESERVE    /    AUTO',2.8,-.76,4.04,2.24,.31,0,black,gelb,0,0,48)
 // Wandkarte im begehbaren Funkstock. Die vier Relais leuchten in
 // jeder Phase ihrem aktuellen Besitz entsprechend.
 box(-1.56,9.98,7,.079,2.043,3.94,black,6)
 box(-1.514,9.98,7,.04,1.922,3.819,marine,6)
 for(let j=-5;j<=5;j++)box(-1.486,9.98,7+j*.317,.02,1.82,.008,slate,12)
 for(let j=-3;j<=3;j++)box(-1.486,9.98+j*.245,7,.02,.008,3.78,slate,12)
 sign('F    /    EINSATZKARTE',-1.484,11.17,7,2.61,.264,R,black,gelb,0,0,48)
 box(-1.464,9.97,7,.023,.15,.16,cyan,12)
 for(const p of bezirke84){
  const y=9.98-p.z*.009,z=7-p.x*.0146
  wire(-1.46,9.97,7,-1.46,y,z,.023,steel,'beam',12)
  sign(p.k+'  '+p.name,-1.447,y+.133,z,1.019,.134,R,white,marine,0,0,41)
 }
 k.end()
 const relais=bezirke84.map(p=>[gruen,red,gelb].map(c=>{
  const a=k.begin()
  box(-1.43,9.98-p.z*.009,7-p.x*.0146,.038,.08,.08,c,12)
  k.end()
  return a
 }))
 const basis=k.begin()
 cyl(0,15.86,9.7,1.38,.32,1.38,marine,6)
 cyl(0,16.04,9.7,1.27,.042,1.27,gruen,12)
 k.end()
 const drohne=k.begin()
 box(0,0,0,.41,.24,.66,gelb,6)
 box(0,-.149,0,.25,.075,.23,gruen,12)
 for(const i of [-1,1])for(const j of [-1,1]){
  wire(0,0,0,.391*i,.081,j*.42,.063,slate,'beam',6)
  cyl(i*.391,.14,j*.42,.431,.04,.431,steel,13)
 }
 k.end()
 return (s,opt,stufe)=>{
  const h=s.hof,f=h.fahrt84
  platte.position.y=f?.art==='last'?s.p.y:0
  g.visible=stufe>=11
  for(const [i,farben] of relais.entries()){
   const index=!imBesitz(h,bezirke84[i])?1:h.druck84?.[i]>0?2:0
   for(let j=0;j<farben.length;j++)farben[j].visible=g.visible&&j===index
  }
  drohne.visible=basis.visible=stufe>=12
  if(!drohne.visible)return
  const flug=h.phase==='welle'&&h.flickflug86
  if(!flug){drohne.position.set(0,16.26,9.7);return}
  const a=bewegung86(flug.b),v=a?clip((h.zeit-a.ab)/a.dauer):1
  drohne.position.copy(flug.p).lerp(flug.end,v)
  drohne.position.y+=Math.sin(v*Math.PI)*1.48
  drohne.rotation.y=Math.atan2(flug.end.x-flug.p.x,flug.end.z-flug.p.z)
 }
}

function notlicht(k){
 const {box,cyl}=k
 const g=k.begin()
 for(const y of [-3.2,0,4.26,8.26,hqHoehe])for(const a of [-1,1]){
  box(a*1.94,y+1.91,8,.082,.112,.63,red,12)
  box(a*1.94,y+.22,8,.086,.074,4.25,gelb,12)
 }
 for(const x of [-8,8])for(const z of [1,13])cyl(x,hqHoehe+.58,z,.291,.54,.291,red,12)
 k.end()
 const kern=k.begin()
 for(let j=0;j<13;j++){
  const a=j*2.4
  box(Math.sin(a)*1.09,aggregat.y+.107*j-.68,8+Math.cos(a)*1.03,.3,.133,.49,j%4?black:red,j%4?6:12,a,a)
 }
 k.end()
 const treffer=k.begin()
 for(const a of [-1,1])for(const z of [3.15,10.95])for(let j=0;j<7;j++){
  box(a*8.168,.46+Math.sin(j*1.62)*.25,z+Math.cos(j*2.35)*.31,.021,.062,.08,black,6,j)
  box(a*5.15+Math.cos(j*2.35)*.34,.45+Math.sin(j*1.62)*.27,a<0?.82:13.18,.066,.072,.021,black,6,0,0,j)
 }
 k.end()
 const splitter=werkhof.bruch.filter(b=>b.art==='glas').map(b=>{
  const g=k.begin()
  const a=Math.sign(b.x),e=Math.sign(b.z-7)
  for(let j=1;j<6;j++){
   const u=.127*j
   box(b.x+a*u,.042,b.z+e*.17*(j%3),.12,.029,.19,light,6,0,u*13)
  }
  k.end()
  return {b,g}
 })
 return (s,opt)=>{
  const h=s.hof,n=schaden86(h)
  for(const {b,g} of splitter)g.visible=!!s.damage[b.damageId]?.level
  treffer.visible=n>=1;kern.visible=n>=5
  g.visible=!!h.dunkel83||n>=4&&(opt.flash||opt.motion||Math.sin(h.zeit*5.6)>-.42)
 }
}
export function komplex86(k){
 const deck=podium86.map(t=>plattform(k,t)),haus=zentrale(k),schutz=panzerung(k),licht=notlicht(k)
 return (s,opt,stufe,v)=>{
  haus(s,opt,stufe)
  schutz(s.hof,opt,stufe)
  licht(s,opt)
  for(const bauen of deck)bauen(s,opt,stufe,v)
 }
}
