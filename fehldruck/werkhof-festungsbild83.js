import {uebergaenge83,pollerHalt} from './werkhof-bruecken83.js'
import {hqHoehe,hqEtagen,werkhof} from './werkhof-plan.js'
import {hqStufe,stufen83} from './werkhof-basis82.js'
import {black,charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'
import {hqBild84} from './werkhof-hqbild84.js'
import {zerfall83} from './werkhof-zerfall83.js'

const P=Math.PI,R=P/2,gelb=0xffbf44,oliv=0x4e675d,blau=0x31566d,see=0x246166,schwarz=0x172733
const titel={empfang:'EMPFANG',sicherung:'SICHERHEIT',spind:'GARDEROBE',sanitaet:'SANITÄT',
 munition:'MUNITION',werkmann:'WERKSTATT',notstrom:'NOTSTROM',rack:'SERVER'}
const kreuz=(B,u,y,t,c)=>{
 B(u,y,t,.32,.104,.026,c)
 B(u,y,t,.104,.32,.026,c)
}
// Schmale Wandmodule halten die Laufgassen zwischen Treppe, Brückentor
// und Podest frei. Die Innenseite des Schranks ist die lokale Vorderseite.
function fach(k,b){
 const {art,x,y,z,w,h,d}=b
 const a=-Math.sign(x),quer=w>d,tief=quer?d:w,breit=quer?w:d,fuss=y-h/2
 const B=(u,v,t,l,H,D,c,m=6)=>k.box(x+(quer?u:t*a),fuss+v,z+(quer?t:u),quer?l:D,H,quer?D:l,c,m)
 const S=(text,u,v,t,l,H,fg,bg)=>k.sign(text,x+(quer?u:t*a),fuss+v,z+(quer?t:u),l,H,quer?0:a*R,fg,bg,0,0,48)
 const rand=tief/2
 const farbe=art==='sanitaet'?red:art==='notstrom'?gelb:art==='munition'?oliv:art==='rack'?schwarz:blau
 B(0,h*.5,0,breit,h,tief,farbe)
 B(0,h-.021,0,breit+.015,.039,tief+.025,steel)
 B(0,.059,rand,breit,.118,.024,charcoal)
 if(art!=='notstrom')S(titel[art],0,h-.23,rand+.009,Math.min(1.76,breit*.82),.26,art==='notstrom'?black:paper,farbe)
 if(art==='empfang'||art==='sicherung'){
  const n=art==='sicherung'?2:1
  for(let i=0;i<n;i++){
   const v=n===1?0:(i-.5)*1.04
   B(v,h+.17,0,.14,.33,.12,slate)
   B(v,h+.45,0,.98,.59,.114,black)
   B(v,h+.45,.062,.87,.5,.012,schwarz)
   for(let j=0;j<6;j++)B(v-.21,h+.276+j*.067,.073,.26+.05*(j%3),.02,.014,j===5?gelb:petrol,12)
   for(let j=0;j<5;j++)B(v+.085+j*.06,h+.43,.073,.044,.087+(j%3)*.07,.014,j%3?steel:gelb,12)
   B(v,h+.035,.16,.68,.053,.103,charcoal)
  }
  for(const u of [-.7,0,.7]){
   B(u,.456,rand+.009,.65,.61,.025,slate)
   B(u,.548,rand+.04,.22,.042,.061,steel)
  }
  if(n===1)for(let j=0;j<6;j++)B(.87,h+.026+j*.056,0,.43,.049,.32,j%2?paper:oliv)
 }else if(art==='munition'||art==='spind'||art==='sanitaet'){
  const n=art==='spind'?4:3
  for(let j=0;j<n;j++){
   const u=((j+.5)/n-.5)*breit
   B(u,(h-.28)*.5,rand,breit/n-.055,h-.52,.035,art==='sanitaet'?paper:charcoal)
   if(art==='munition'){
    for(let i=0;i<3;i++){
     B(u,.36+i*.45,rand+.031,breit/n-.128,.38,.044,oliv)
     for(const v of [-.25,.25])B(u+v,.36+i*.45,rand+.063,.045,.39,.037,steel)
     B(u,.38+i*.45,rand+.055,.3,.14,.028,gelb)
    }
   }else if(art==='sanitaet')kreuz(B,u,h*.45,rand+.034,red)
   else{
    for(let i=0;i<3;i++)B(u,.56+i*.061,rand+.028,.33,.027,.028,steel)
    B(u+.18,.34,rand+.041,.038,.126,.05,gelb)
   }
  }
 }else if(art==='werkmann'){
  const n=quer?8:4
  for(let j=0;j<n;j++){
   const u=((j+.5)/n-.5)*breit
   B(u,h+.45,-.15,.55,.86,.1,slate,7)
   B(u,h+.49,-.083,.068,.57,.046,j%2?gelb:steel)
   B(u,h+.74,-.081,.244,.1,.054,j%2?steel:red)
   for(let i=0;i<3;i++){
    B(u,.241+i*.207,rand,.527,.19,.024,see)
    B(u,.275+i*.207,rand+.035,.233,.032,.077,steel)
   }
  }
 }else if(art==='rack'){
  for(let i=0;i<2;i++)for(let j=0;j<10;j++){
   const u=(i-.5)*1.12
   B(u,.251+j*.21,rand,1.05,.173,.035,j%4?slate:charcoal)
   B(u+.143,.251+j*.21,rand+.02,.52,.072,.019,black)
   B(u-.319,.251+j*.21,rand+.027,.21,.055,.018,(j+i)%3?petrol:gelb,12)
  }
 }else{
  B(0,.54,rand,breit-.18,.7,.064,schwarz)
  for(let i=0;i<10;i++)B(-.82+i*.124,.54,rand+.04,.059,.55,.055,steel)
  for(let i=0;i<2;i++)B(.57+i*.27,.54,rand+.054,.169,.19,.05,i?petrol:red,12)
 }
}

export function festungsteil(k,b){
 const {art,x,y,z,w,h,d}=b
 if(art==='ausbau'||b.hq84)return true
 if(Object.hasOwn(titel,art)){fach(k,b);return true}
 if(art==='gitter'){
  if(x===0&&w>7&&z>13){
   for(const [l,r,a,c] of [[-4,-3.64,13.3,18],[-1.76,1.76,13.3,18],[3.64,4,13.3,18],
    [-3.64,-1.76,13.3,13.81],[-3.64,-1.76,15.69,18],[1.76,3.64,13.3,13.81],[1.76,3.64,15.69,18]])
    festungsteil(k,{...b,x:(l+r)/2,z:(a+c)/2,w:r-l,d:c-a})
   return true
  }
  const rost=(x,z,w,d,c)=>k.box(x,y+.068,z,w,.133,d,c,6)
  for(const a of [-1,1]){
   rost(x+a*(w/2-.044),z,.088,d,slate)
   rost(x,z+a*(d/2-.044),w,.088,slate)
  }
  const n=Math.ceil(w/.39),m=Math.ceil(d/.39)
  for(let i=1;i<n;i++)rost(x+w*(i/n-.5),z,i%5?.021:.054,d,i%5?steel:slate)
  for(let i=1;i<m;i++)rost(x,z+d*(i/m-.5),w,i%5?.021:.054,i%5?steel:slate)
  for(const a of [-1,1]){
   k.flat(x+a*(w/2-.05),y+.145,z,.085,d,gelb,12)
   k.flat(x,y+.145,z+a*(d/2-.05),w,.085,gelb,12)
  }
  return true
 }
 return false
}

function treppenbild(k){
 const {box,flat,sign}=k
 for(const [i,y] of hqEtagen.slice(0,3).entries()){
  const c=[gelb,blau,see][i]
  for(const a of [-1,1]){
   const z=7+a*4.7
   for(const j of [-1,1]){
    box(2.052*a,y+.52,7+j*3.27,.196,1.018,.34,c,6)
    box(2.05*a,y+2.28,7+j*3.29,.185,.32,.32,paper,6)
    flat(a*1.69,y+.034,7+j*2.31,.11,1.51,c,12)
   }
   const seite=a<0?'WEST':'OST'
   sign(seite,a*2.134,y+2.264,7,1.81,.34,a*R,white,schwarz,0,0,44)
   sign((i?'0'+i:'EG')+' / '+seite,a*4.53,y+.64,7,2.67,.47,a*R,i?paper:black,c,0,0,44)
   sign('HQ    ↑',a*3.25,y+3.49,z-a*1.27,1.78,.3,a<0?P:0,paper,red,0,0,48)
   for(let j=-3;j<=3;j++)box(a*4.46,y+1.158,7+j*.89,.15,.064,.58,j===0?gelb:steel,6)
  }
 }
 // Belüftete Nischen der Einsatzzentrale und Miniatur des Hofs.
 for(const a of [-1,1]){
  const y=hqEtagen[2],x=a*6.1,z=7+a*2.5
  const c=a>0?blau:see
  sign(a>0?'01   /   FUNK':'02   /   EINSATZ',x,y+2.18,z-5*a,2.14,.317,a<0?P:0,paper,c)
  box(x,y+1.42,z-5*a,2.07,1.08,.06,schwarz,6)
  for(let i=-3;i<=3;i++)box(x+i*.256,y+1.437,z-4.962*a,.017,.97,.014,steel)
  for(let j=-1;j<=1;j++)box(x,y+1.437+j*.28,z-4.962*a,1.89,.017,.013,steel)
  box(x,y+1.437,z-4.95*a,.3,.247,.02,red,12)
  for(const j of [-1,1])box(x+.444*j,y+1.438,z-4.95*a,.37,.204,.02,petrol,12)
  for(const j of [-1,1])box(x+j*.65,y+3.55,z,.22,.19,2.8,light)
 }
 // Abstellbrett, Lochwand und Wartungswerkzeug am Waffenschrank.
 const y=hqHoehe
 for(let i=0;i<10;i++){
  const z=2.56+i*.22
  box(-7.923,y+.89,z,.12,1.21,.13,schwarz,6)
  box(-7.997,y+.88,z,.09,.23,.139,i%3?steel:oliv,6)
  box(-7.97,y+.38,z,.086,.18,.126,i%2?gelb:blau,6)
 }
 for(const a of [-1,1]){
  box(-7.998,y+1.316+a*.47,3.58,.068,.06,2.37,steel,6)
  for(const j of [-1,1]){
   const x=10.59*a,z=7+9.772*j
   flat(x,y+.034,z,2.74,1.38,schwarz,7)
   sign((a<0?'W':'O')+(j<0?'N':'S'),x,y+.052,z,1.18,.78,j>0?P:0,paper,schwarz,0,-R,55)
   for(let i=-1;i<=1;i++)flat(x+i*.42,y+.052,z-j*.869,.23,.31,gelb,12,.45)
  }
 }
}
function brueckenbild(k){
 const {box,begin,end}=k
 const poller=uebergaenge83.map(({ort,x,y,z,dx,dz,b})=>{
  const g=begin(x,y,z)
  g.name='Brückenpoller · '+ort
  for(let j=-2;j<=2;j++){
   const u=x+j*dz*b*.38,v=z-j*dx*b*.38
   box(u,y+.47,v,.194,.94,.194,schwarz,6)
   box(u,y+.8,v,.206,.131,.206,gelb,12)
   box(u,y+.922,v,.208,.042,.208,steel,6)
  }
  end()
  return s=>{
   const h=s.hof,p=s.p,halt=pollerHalt(h,ort)
   const naehe=Math.abs(p.y-y)<.52&&Math.abs((p.x-x)*dz-(p.z-z)*dx)<b+.24?
     Math.max(0,Math.min(1,1.91-Math.abs((p.x-x)*dx+(p.z-z)*dz))):0
   g.visible=halt>0
   if(g.visible)g.scale.y=Math.max(.024,(1-naehe)*(.22+.78*halt/(h.maxHp>=3000?96:60)))
  }
 })
 // Die bestehenden Torsperren übernehmen die echte Blockierung. Die
 // oberen Lamellen bleiben auch geschlossen über der lichten Kopfhöhe.
 const blenden=werkhof.hallentore.filter(t=>t.art==='fuss').map(({x,z,h,w,quer})=>{
  const g=begin(x,h,z),seite=quer?'Nord':x>0?'Ost':'West'
  for(let j=0;j<4;j++)box(x,h-.057-j*.105,z,quer?w:.163,.095,quer?.163:w,j===3?gelb:steel,6)
  end()
  return s=>{
   const p=s.p,q=s.hof.versorgung.posten[seite]
   g.visible=s.hof.maxHp>=1700
   const d=Math.abs(quer?p.z-z:p.x-x)
   const nah=p.y<2&&Math.abs(quer?p.x-x:p.z-z)<w*.5&&d<2.3
   g.scale.y=q.halt&&!nah?1:.12
  }
 })
 return s=>{for(const zeige of poller)zeige(s);for(const zeige of blenden)zeige(s)}
}

export function festungsbild(k){
 const {box,cyl,sign,wire}=k,y=hqHoehe
 treppenbild(k)
 const bau=hqBild84(k),zerfall=zerfall83(k),tore=brueckenbild(k),stufen=[]
 for(let i=1;i<=5;i++){
  const g=k.begin(0,0,0)
  g.name='HQ · '+stufen83[i-1].name
  for(const b of werkhof.solids)if(b.abAusbau===stufen83[i-1].hp){
   const {x,y,z,w,d,h}=b
   if(i===2){
    const quer=w>d
    for(let n=-2;n<=2;n++){
     const u=x+(quer?n*.738:0),v=z+(quer?0:n*.738)
     box(u,y,v,quer?.703:.285,h,quer?.285:.703,n%2?0x716244:0x998352,6)
     box(u,y,v,quer?.05:.301,h+.024,quer?.301:.05,0x443e31,6)
    }
   }else{
    box(x,y,z,w,h,d,schwarz,6)
    box(x,y+h*.32,z,w+.022,.063,d+.022,i===3?gelb:red,12)
    for(const a of [-1,1])box(x+(w>d?a*w*.4:0),y,z+(w>d?0:a*d*.4),w>d?.071:w+.046,h+.02,w>d?d+.046:.071,steel)
   }
  }
  if(i===2)for(const a of [-1,1])for(const j of [-1,1]){
   box(8*a,1.87,7+j*6,.59,3.74,.59,schwarz,6)
   for(let t=0;t<4;t++)box(8*a,.51+t*.82,7+j*6,.64,.054,.64,steel)
   wire(a*8.16,10.1,7+j*5.84,a*12.17,11.99,7+j*9.94,.29,schwarz,'beam')
  }
  if(i===3)for(const a of [-1,1]){
   for(let j=0;j<5;j++)box(8.23*a,2.829+j*.097,7,.12,.08,4.24,steel,6)
   box(a*7.69,3.78,7,.38,.22,.48,schwarz,6)
   cyl(a*7.53,3.72,7,.172,.1,.172,petrol,12,0,0,R)
   for(const j of [-1,1])box(3.2*a,4.03,7+j*6,.18,.205,.47,red,12)
  }
  if(i===4)for(const a of [-1,1]){
   // Gepanzerte Schale des Leitstands und Eckpfosten der Schiessscharten.
   box(7.63,y+1.966,3.58+1.151*a,.335,.72,.18,steel,6)
   box(7.236,y+2.36,3.58,1.33,.11,2.53,schwarz,6)
   box(8.12*a,10.61,7,.11,.05,6.51,gelb,12)
  }
  if(i===5){
   cyl(0,y+2.75,8,.21,2,.21,steel,6)
   cyl(0,y+1.95,8,.49,.4,.49,schwarz,6)
   for(const j of [-1,1]){
    wire(0,y+3.06,8,j*.73,y+1.818,8,.073,steel)
    cyl(j*.81,y+2.41,8,.042,1.26,.042,black)
    box(j*.81,y+3.07,8,.09,.09,.09,red,12)
    box(0,y+.96,8+j*.718,1.59,.144,.066,petrol,12)
    sign('NOTSTROM',0,y+1.144,8+j*.74,1.13,.15,j>0?0:P,petrol,schwarz,0,0,36)
   }
  }
  k.end();stufen.push(g)
 }
 const radar=k.begin(0,y+3.78,8)
 radar.name='Kommandozentrum · Rundsuchradar'
 box(0,y+3.8,8,2.42,.18,.42,steel,6)
 for(let j=-5;j<=5;j++){
  box(j*.214,y+4.056,8+.0064*j*j,.119,.58,.104,j%2?white:light,6,-.18)
  box(j*.214,y+4.326,8+.0064*j*j,.121,.061,.104,red,12)
 }
 k.end()
 const alarm=k.begin()
 for(const h of hqEtagen)for(const a of [-1,1]){
  const z=7+a*3.48
  box(a*2.038,h+.918,z,.26,.1,.32,red,12)
  box(a*2.038,h+.92,z,.38,.18,.44,red,13)
 }
 k.end()
 const stufenbild=stufen83.map((stufe,i)=>{
  const g=k.begin()
  for(const a of [-1,1])sign(String(i+1).padStart(2,'0')+'   /   '+stufe.name.toUpperCase(),0,y+1.7,8+a*.741,1.814,.141,a>0?0:P,white,schwarz,0,0,36)
  k.end()
  return g
 })
 let alt=null,start=0
 return (s,opt)=>{
  zerfall(s,opt);tore(s)
  const h=s.hof,stufe=hqStufe(h),t=h.zeit
  if(stufe!==alt){start=alt!==null&&stufe>alt?t:t-2;alt=stufe}
  const u=opt.motion?1:Math.max(0,Math.min(1,(t-start)/1.5)),v=u*u*(3-2*u)
  bau(s,opt,stufe,v)
  for(let j=0;j<stufenbild.length;j++){
   const g=stufen[j]
   if(g){g.visible=j<stufe;g.position.y=j===stufe-1?(v-1)*.84:0}
   stufenbild[j].visible=j===stufe-1
  }
  radar.visible=stufe>=5
  radar.position.y=y+3.78+(v-1)*.84
  radar.rotation.y=opt.motion||h.radarDefekt84?0:t*1.68
  alarm.visible=!!(h.gefahr>t||h.schaden>t||s.enemies.some(e=>e.hp>0&&e.haus&&!e.escaped&&!e.resigned))&&
    (opt.flash||opt.motion||Math.sin(t*7.5)>.12)
 }
}
