// Eriswilstrasse ab dem Holzplatz. Lage nach AV und swissBUILDINGS3D.
// Fronten nach Strassenansichten 2013, 2022 und 2023. Die Masse von
// Beschlägen, Treppen, Gartenmauern und Lauben sind geschätzt.
import {surface} from './werkhallen.js'
import {paneMode} from './windowstyles.js'
import {setNumber} from './numberplates.js'
import {landings} from './roofsurvey.js'

export const views=[
 {address:'Eriswilstrasse 48c',name:'Fachwerktor',wall:[755.13,293.79,754.83,270.25],photo:true,
  view:[766.1,284.2,.196],pano:[47.1096614,7.8570808,270]},
 {address:'Eriswilstrasse 49',name:'Rotes Schaufenster',historical:true,wall:[768.1,254.32,768.88,267],photo:true,
  detail:'Rote Holzrahmen und Vordach nach der Ansicht vom September 2013. Kleine Keramik und Holzarbeiten frei ergänzt, heutige Nutzung offen.',
  view:[758.65,257.1,.167],pano:[47.1098694,7.8570818,90]}
]
export const places=[
 {name:'Eisenbalkon',label:'Geländer',target:'Eriswilstrasse 48a',x:764.1,z:304.6,yaw:-1.257,pitch:.248},
 {name:'Blumenlaube',label:'Blumen',target:'Eriswilstrasse 60',x:731.5,z:469.52,yaw:-1.034,pitch:.211}
]

const blau=0x2f4761,zinn=0x8e9797,eisen=0x324741,gruen=0x34634c,rot=0x8d3533,
 holz=0x865439,nuss=0x5b392a,hell=0xeee9db,stein=0xb2aca2,schiefer=0x343e43
// Wandanfang und lokales Koordinatensystem. u läuft auf dem Trottoir
// nach rechts, v von der Wand zur Strasse. Gleiche Achsen für Belag,
// begehbare Auftritte, Geländer und die zugehörigen Türen.
const reihe=[
 [1441689,'33',651.26,65.55,.6669,.7452,0xe7ce97],
 [1441690,'35',666.15,82.31,.6662,.7458,0x975439],
 [1441685,'37a',684.3,100.88,.662,.7495,0xecd7ae],
 [1441686,'37b',707.43,76.37,.6662,.7457,0xe5e1cf],
 [1441684,'40',710.18,166.88,-.6126,-.7904,0xe8e3d5],
 [1441692,'43',726.6,148.38,.626,.7799,0xad6547],
 [1441665,'46',755.11,247.79,-.4104,-.9119,0xe5dfcf],
 [502117099,'48d',754.88,252.5,-.3697,-.9292,0xada799],
 [1441633,'49',768.1,254.32,.0614,.9981,0xe5ceaa],
 [502117100,'48c',755.13,293.79,-.0128,-.9999,0x73513e],
 [1441664,'48a',755.34,309.64,-.0126,-.9999,0xd1b98b],
 [1441628,'52',745.56,361.98,-.0924,-.9957,0x945e3e],
 [1441630,'58',740.38,435.28,.4019,-.9157,0xe9e4d8],
 [1441631,'60',722.8,468.25,.4665,-.8845,0xeee9dc],
 [1441632,'62',711.6,492.04,.4946,-.8691,0xe8e5dc],
 [1441788,'80',353.54,1203.31,-.0567,-.9984,0x855b3e],
 [502117091,'80b',352.56,1180.23,-.055,-.9985,0x71513e],
 [502117089,'88a',300.33,2224.81,.01,-1,0xe8d9b9],
 [1441852,'90',311.15,2317.35,-.2354,-.9719,0xc69261]
]
const haeuser=new Map(),achsen=new Map()
for(const [id,nr,x,z,dx,dz,farbe] of reihe){
 const at=(u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx]
 const rect=(l,r,b,t)=>[...at(l,b),...at(r,b),...at(r,t),...at(l,t)]
 const seite={id,nr,x,z,dx,dz,farbe,at,rect}
 haeuser.set(id,seite)
 achsen.set(nr,seite)
}
export const hue=id=>haeuser.get(id)?.farbe

// Die Gehwegkante liegt zwischen 33 und 43 gegenüber. Dort enden die
// Hausplätze direkt am Asphalt, ohne eine zusätzliche künstliche Kante.
export const kerbs=[
 ['40',7.5,13.8,12.16],['49',9,14.8,3.97],['58',-.45,6.27,8.42],
 ['60',-.4,3.93,9.12],['62',-4.7,.15,6.95]
].map(([nr,l,r,v])=>{
 const {at}=achsen.get(nr)
 return [...at(l,v),...at(r,v)]
})

export function areas(){
 const feld=[]
 function put(nr,surface,l,r,b,t){
   feld.push({type:surface==='garden'?'garden':'yard',surface,rings:[achsen.get(nr).rect(l,r,b,t)]})
 }
 put('33','slabs',-.3,10.47,-.06,3.47)
 put('35','gravel',-1,11,-.06,3.72)
 put('37a','drive',-6.37,9.49,-.05,4.75)
 put('37a','garden',.33,3.31,.55,3.46)
 put('37a','garden',5.88,8.72,.55,3.46)
 put('37b','slabs',2.65,5.85,0,3.82)
 put('40','garden',-.7,12.48,0,10.42)
 put('40','slabs',5.24,7.28,0,10.45)
 put('40','drive',8.55,13.8,0,10.44)
 put('43','garden',-.05,14.15,0,5.84)
 put('43','slabs',3.96,6.06,0,5.84)
 put('46','gravel',-.8,7.75,-.05,3.55)
 put('49','drive',-1,8.64,0,2.5)
 put('49','gravel',8.64,14.55,0,2.58)
 put('48c','gravel',-.05,24,-.06,2.99)
 put('48a','slabs',-.2,15.85,0,3.04)
 put('52','garden',-1.3,9.79,0,12.96)
 put('52','slabs',3.24,4.87,0,12.96)
 put('58','drive',-.2,6.27,-.06,6.72)
 put('58','garden',6.27,8.27,0,6.6)
 put('60','slabs',-.1,8.08,0,7.24)
 put('60','garden',5.25,8.08,1.21,6.9)
 put('62','slabs',-4.47,9.24,-.05,5.03)
 put('62','garden',.55,8.76,.55,3.78)
 put('62','slabs',2.8,4.34,0,5.05)
 put('80','gravel',-11,19.29,0,10.97)
 put('80b','drive',-.4,8.51,0,6.53)
 put('88a','gravel',-3.53,6.54,0,3.61)
 put('90','gravel',-2.7,20.79,0,4.36)
 return feld
}

// Im DGM steigt der Hang an den Garagentoren bereits innerhalb der
// Fahrspur. Auf den ersten Metern gleichmässig an den Vorplatz anbinden.
export function grade(edits,height){
 for(const [nr,l,r,start,end,slope] of [
   ['33',0,10.11,17.58,2.65,.017],['37a',.1,9,17.98,3.16,0],['49',0,12.7,18.91,1.92,0],
   ['48c',.08,23.37,19.48,2.64,0],['48a',.05,15.71,19.83,2.78,-.009],
   ['58',0,6.38,23.03,5.62,0],['60',0,8.04,23.92,5.96,0],['62',-4.2,8.96,24.84,4.5,.009]
 ]){
   const {x,z,dx,dz,at}=achsen.get(nr)
   for(let a=Math.floor(x)-20;a<=x+25;a++)for(let b=Math.floor(z)-27;b<=z+17;b++){
     const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz
     const weight=Math.min(1,u-l+1.32,r-u+1.32,v+1.5,(end-v)/1.32)
     if(weight<=0)continue
     const foot=start+slope*u
     const road=height(...at(u,end))
     const target=foot+Math.min(.08,Math.max(-.11,(road-foot)/end))*Math.max(0,v)
     edits.set(a*8192+b,{a,b,weight,target})
   }
 }
}

// Höhe der Schwelle, Auftritt und Steigung sind je Eingang separat.
const treppen=[
 ['33',5.04,1.9,17.98,.57,2,.3,.115],['37a',4.54,1.74,18.22,.61,1,.32,.124],
 ['40',6.27,2.24,19.61,1.56,6,.303,.152],['43',5.06,1.89,18.23,.61,1,.34,.12],
 ['46',5.944,1.663,18.395,.59,1,.284,.124],['49',6.43,1.83,19.34,.67,3,.296,.143],['48a',7.92,2.32,20.09,.64,1,.339,.16],
 ['90',6.17,1.89,68.75,.74,9,.289,.169]
]
export function steps(add){
 for(const [nr,u,b,y,v,n,d,dh] of treppen){
   const {rect}=achsen.get(nr)
   for(let j=0;j<=n;j++){
     const half=b*.5-j*.012
     add(rect(u-half,u+half,j?v+(j-1)*d:0,v+j*d),'stone',()=>y-j*dh)
   }
 }
}

function stab(w,a,b,d,c){
 w.k.wire(...w.p(...a),...w.p(...b),d,c,'box')
}
function block(w,l,r,b,t){
 w.ground.block([...w.at(l,b),...w.at(r,b),...w.at(r,t),...w.at(l,t)])
}
function blumen(w,u,y,v,b,c=0x97482a){
 w.box(u,y,v,b,.183,.264,c,19)
 const n=Math.ceil(b/.295)
 for(let i=0;i<n;i++){
   const t=u+b*((i+.5)/n-.5),d=.06*Math.sin(i*4+u)
   w.k.ell(...w.p(t,y+.137,v+d),.403,.242,.318,0x496833,32)
   w.k.ell(...w.p(t+.041,y+.235,v+.073+d),.166,.154,.186,[0xc73830,0xe3938e,0xc72c26][i%3])
 }
}
function fenster(w,u,y,b=1.24,h=1.43,laden=0,zu=false,v=.11,profil=1){
 const fluegel=Math.min(.59,b*.422),rand=b/2+(!laden||zu?.104:fluegel+.081)
 if(u<rand||u+rand>w.len)return
 const ceiling=w.f.clear(u,rand)
 h=Math.min(h,ceiling-y-.27)
 if(h<.46)return
 const mitte=y+h/2
 w.box(u,mitte,v,b+.147,h+.166,.154,0x7a6e5b)
 w.box(u,mitte,v+.08,b+.065,h+.082,.067,hell)
 w.box(u,mitte,v+.123,b,h,.047,0x405561,paneMode(w.f.x*665+y*193+u*313,profil))
 w.box(u,y-.045,v+.143,b+.219,.1,.249,stein)
 if(laden){
   for(const s of [-1,1]){
     const pos=u+s*(zu?b/4:b/2+.054+fluegel/2),breite=zu?b/2-.015:fluegel
     w.box(pos,mitte,v+.184,breite,h+.076,.071,laden,35)
     for(const j of [-1,1])w.box(pos,mitte+j*h*.382,v+.225,breite*.864,.046,.026,eisen)
   }
 }
 ;(w.model.worksOpenings??=[]).push({id:w.id,ceiling,top:y+h+.083})
 return h
}
function nummer(w,u,y,b){
 const poster=(uv,t,h,v,l,d)=>w.k.poster(uv,...w.p(t,h,v),l,d,-Math.atan2(w.f.dz,w.f.dx))
 setNumber({...w,poster,free:()=>true},w.id,u,y,b,true,.218)
}
function tuer(w,u,y,c,b=1.26,kunst=false){
 if(w.f.clear(u,b/2+.085)<y+2.32)return
 w.box(u,y+1.09,.1,b+.171,2.26,.199,nuss)
 w.box(u,y+1.064,.202,b,2.128,.082,c,19)
 for(const s of [-1,1]){
   const t=u+s*b*.222
   w.box(t,y+.377,.248,b*.378,.539,.046,holz,19)
   w.box(t,y+1.356,.251,b*.366,1.137,.045,0x425761,3)
   for(let j=-1;j<=1;j++){
     if(kunst){
       const a=t+j*.106
       stab(w,[a,y+.793,.293],[a,y+1.902,.293],.031,eisen)
       stab(w,[a-.079,y+1.151,.293],[a+.079,y+1.471,.293],.032,eisen)
     }else w.box(t,y+1.34+j*.27,.282,b*.375,.05,.05,c)
   }
 }
 w.box(u+b*.39,y+.971,.307,.059,.295,.094,0xcbb685,6)
 nummer(w,u,y,b)
}
function dach(w,u,y,c){
 // Segmentbogen aus prismatischen Rippen, mit vorspringender Blechkante.
 for(let i=-5;i<=5;i++){
   const a=i*.112,t=u+1.372*Math.sin(a),h=y+1.372*Math.cos(a)
   const p1=[u+1.372*Math.sin(a-.056),y+1.372*Math.cos(a-.056),.95]
   const p2=[u+1.372*Math.sin(a+.056),y+1.372*Math.cos(a+.056),.95]
   w.box(t,h,.482,.172,.067,.973,c,6)
   stab(w,p1,p2,.104,c)
 }
 for(const s of [-1,1])stab(w,[u+s*.748,y+.62,.092],[u+s*.748,y+1.115,.906],.04,eisen)
}
function band(w,y,h,c,m=0,start=.01,end=w.len-.01){
 w.box((start+end)/2,y+h*.5,.041,end-start,h,.113,c,m)
}
function gitter(w,u,y,b,d,c,art){
 w.box(u,y-.103,d/2,b,.206,d+.043,stein)
 for(const s of [-1,1]){
   const t=u+s*(b/2-.035)
   w.box(t,y+.986,d/2,.085,.077,d,c)
   w.box(t,y+.496,d,.073,.998,.073,c)
   for(let j=1;j<=5;j++)w.box(t,y+.478,j*d/6,.044,.926,.044,c)
   stab(w,[t-s*.258,y-.219,d-.056],[t-s*.258,y-.813,.137],.142,holz)
 }
 w.box(u,y+.988,d,b,.091,.098,c)
 w.box(u,y+.094,d,b,.06,.062,c)
 if(art==='laube'){
   for(let j=0;j<5;j++)w.box(u,y+.186+j*.158,d,b,.126,.086,c,19)
 }else if(art==='blech')w.box(u,y+.492,d,b,.875,.134,c,6)
 else{
   const n=Math.ceil(b/.32)
   for(let i=1;i<n;i++)w.box(u+(i/n-.5)*b,y+.532,d,.035,.84,.049,c)
   if(art==='schmied'){
     for(let i=0;i<n;i++){
       const x=u+((i+.5)/n-.5)*b
       for(const s of [-1,1]){
         const p=j=>[x+.128*Math.sin(j),y+.545+s*.212+.156*Math.cos(j),d+.015]
         for(let j=0;j<10;j++)stab(w,p(j*Math.PI/5),p((j+1)*Math.PI/5),.032,c)
       }
     }
     w.box(u,y+.548,d,b,.046,.061,c)
   }
 }
}

function holzstoss(w,l,r,v){
 const h=w.base((l+r)/2,v),n=Math.floor((r-l)/.244)
 w.box((l+r)/2,h+.57,v,r-l,1.42,.59,nuss,19)
 const a=-Math.atan2(w.f.dz,w.f.dx)
 for(let j=0;j<6;j++)for(let i=0;i<n-j%2;i++){
   const t=l+.13+.244*(i+.5*(j%2)),d=.209+.031*Math.sin(i*3+j)
   w.k.cyl(...w.p(t,h+.116+j*.205,v+.064),d,.622,d,(i+j)%4?0xc39461:0x9e704d,0,Math.PI/2,a)
 }
 block(w,l,r,v-.31,v+.37)
}
function haeuserAmHang(w,nr){
 const {box,base,len}=w
 if(nr==='33'){
   for(let j=0;j<22;j++)band(w,18.05+j*.27,.039,0xd6b67e)
   band(w,17.2,.739,stein,37)
   tuer(w,5.04,17.98,0xaf8150)
   dach(w,5.04,19.47,blau)
   for(const j of [0,1]){
     const y=18.82+j*2.79
     fenster(w,1.98,y,1.18,1.49,blau,!!j)
     fenster(w,7.79,y,1.87,1.48,blau)
     if(j)fenster(w,5.04,y,.99,1.48,blau)
     else for(const t of [7.29,8.28])blumen(w,t,y+.053,.344,.576)
   }
   for(const u of [.14,len-.14])box(u,20.97,.146,.099,6.74,.133,schiefer,6)
 }else if(nr==='35'){
   band(w,18.02,4.37,0x925035,19)
   for(let j=0;j<=7;j++)box(.2+j*1.38,20.27,.098,.094,4.15,.09,nuss)
   tuer(w,5.04,17.876,0x785136)
   fenster(w,2.07,19.88,1.63,1.12,0,false,.142)
   fenster(w,7.32,19.88,1.14,1.12,0,false,.142)
   holzstoss(w,.19,3.69,.541)
   holzstoss(w,6.64,8.86,.541)
   const h=base(9.31,1.28)
   for(const t of [9.18,9.61])stab(w,[t,h,1.28],[t,h+3.74,.175],.055,zinn)
   for(let i=1;i<=11;i++)box(9.395,h+i*.314,1.28-i*.093,.443,.048,.058,zinn)
 }else if(nr==='37a'){
   band(w,17.5,.93,stein,37)
   tuer(w,4.54,18.22,holz)
   for(const u of [2.02,7.066]){
     for(let i=0;i<2;i++)fenster(w,u,19.041+2.897*i,1.42,1.54,rot)
     blumen(w,u,19.123,.417,1.38)
   }
   for(const u of [3.33,5.74])fenster(w,u,24.52,.961,1.337,rot,true)
   // Der Sockel liegt im DGM fast ganz unter Terrain. Die Fenster
   // des Anbaus folgen dessen um einen Meter vorversetzter Flucht.
   box(-2.94,19.43,.607,5.89,3.49,1.093,0xe4cfa7)
   box(-2.83,22.307,1.048,1.304,2.199,.223,nuss)
   box(-2.83,22.387,1.191,1.143,1.88,.082,0x42505a,paneMode(6843))
   for(const u of [-3.716,-1.945])box(u,22.387,1.187,.438,1.909,.085,rot,35)
   box(-2.94,21.13,1.317,5.97,.224,1.736,stein)
   box(-2.94,20.015,1.186,1.95,1.331,.12,hell)
   box(-2.94,20.015,1.276,1.83,1.223,.087,0x495860,paneMode(7766))
   blumen(w,-2.94,19.405,1.458,1.95)
   for(const u of [-5.74,-.13])box(u,21.681,1.557,.092,1.084,1.214,rot,19)
   for(let j=0;j<=23;j++)box(-5.76+j*.243,21.669,2.141,.214,.941,.087,rot,19)
   box(-2.94,22.159,2.141,5.96,.082,.157,nuss)
   block(w,-5.89,-.01,-.08,1.194)
 }else if(nr==='37b'){
   band(w,11.82,.853,stein)
   w.door(4.77,1.41,eisen)
   for(const u of [2.02,7.72])fenster(w,u,13.43,2.06,1.38)
   for(let j=0;j<2;j++){
     const y=15.31+j*2.823
     fenster(w,2.43,y+.678,2.61,1.481)
     fenster(w,6.67,y+.104,2.26,2.1)
     gitter(w,5.66,y,6.35,1.29,hell,'blech')
     box(5.66,y+2.332,.46,6.47,.114,.989,0xd8ba72)
   }
 }else if(nr==='40'){
   band(w,18.38,1.283,0x908e86,37)
   tuer(w,6.27,19.61,nuss)
   for(const u of [1.58,4.14])fenster(w,u,20.32,1.22,1.45,gruen)
   garage(w,10.544,18.761,2.94,0x7d847a,false)
   for(const u of [1.58,4.14,10.36])fenster(w,u,23.115,1.24,1.44,gruen)
   fenster(w,6.87,22.416,1.22,2.151,gruen)
   gitter(w,7.46,22.363,3.817,1.481,eisen)
   for(const s of [-1,1]){
     const u=6.27+s*1.018
     for(const v of [.16,1.47,3.243]){
       const y=v>2?18.69:19.61
       box(u,y+.481,v,.066,1.012,.061,zinn)
     }
     for(const y of [19.981,20.53]){
       box(u,y,.817,.062,.057,1.33,zinn)
       stab(w,[u,y,1.471],[u,y-.911,3.243],.057,zinn)
     }
   }
   w.canopy(10.6,21.87,3.8,3.37,[9.02,12.21])
 }else if(nr==='43'){
   band(w,17.55,.829,stein,37)
   for(let j=0;j<23;j++){
     const r=6.995-Math.max(0,j-9)*.44
     band(w,18.494+j*.259,.043,0x87452e,0,7.2-r,7.2+r)
   }
   tuer(w,5.06,18.23,holz)
   fenster(w,8.4,19.163,3.046,1.338)
   fenster(w,12.179,19.25,1.014,1.167,gruen)
   fenster(w,5.543,21.122,1.203,1.993,gruen)
   fenster(w,8.414,21.859,1.26,1.457,gruen)
   gitter(w,5.356,21.12,6.873,1.248,holz,'laube')
 }else if(nr==='46'){
   band(w,17.54,1.828,0x8e8c82,37)
   band(w,21.967,2.037,0x784d34,19)
   for(let i=0;i<=9;i++)band(w,22.01+i*.216,.026,nuss)
   for(const t of [1.195,3.77])fenster(w,t,18.557,1.128,.478)
   for(const y of [20.01,22.456])for(const u of [1.041,2.743,4.483,6.181]){
     if(y<21&&u>6)continue
     fenster(w,u,y,1.156,1.343,0,false,.153)
     blumen(w,u,y+.046,.432,1.203)
   }
   tuer(w,5.944,18.395,holz,1.093)
   for(const u of [1.121,3.633,6.044]){
     const h=w.f.clear(u,.136)-.18
     stab(w,[u,h-1,.135],[u,h,.807],.133,nuss)
   }
 }else if(nr==='48d'){
   w.door(1.59,1.52,0x556e83)
   fenster(w,1.57,22.219,.88,.954)
 }
}

function laden(w){
 const {box,p,k}=w,y=19.34
 band(w,18.32,.924,stein,37)
 for(let j=0;j<22;j++)band(w,y+.074+j*.263,.04,0xd9bc92)
 band(w,22.16,.098,hell)
 for(const u of [2.18,6.43,10.33])fenster(w,u,22.895,1.196,1.517,rot,u!==6.43)
 fenster(w,10.33,20.074,1.46,1.474,rot,true)
 tuer(w,6.43,y,holz)
 dach(w,6.43,y+1.436,rot)
 box(5.167,20.36,.237,.594,.49,.398,rot)
 box(5.167,20.49,.442,.538,.089,.039,hell)
 // Tiefe Holzrahmen und getrennte Auslagen hinter den drei Oberlichtern.
 for(const [u,b,t] of [[1.11,1.65,19.49],[2.538,1.085,19.038],[3.944,1.57,19.49]]){
   const h=21.60-t
   box(u,t+h/2,.124,b,h,.271,rot)
   box(u,t+h/2,.28,b-.133,h-.169,.096,0x304958,3)
   box(u,21.148,.323,b-.072,.064,.064,rot)
   box(u,t,.315,b+.03,.098,.246,rot)
   if(b<1.2){
     box(u,19.316,.333,b,.569,.092,rot,19)
     box(u+.37,19.976,.419,.047,.369,.083,zinn)
   }else{
     box(u,19.608,.36,b-.092,.158,.279,0xab7656)
     // Unterschiedliche Auslagen hinter der Front von 2013. Für diese
     // Adresse ist weder ein aktuelles Geschäft noch ein Sortiment belegt.
     const a=-Math.atan2(w.f.dz,w.f.dx)
     box(u,20.253,.358,b-.144,1.115,.065,nuss,19)
     box(u,20.392,.424,b-.146,.059,.161,holz,19)
     for(const d of [-1,1]){
       box(u+d*(b/2-.103),20.4,.409,.074,1.477,.144,rot)
       box(u+d*.344,21.322,.364,.038,.312,.064,rot)
     }
     for(let j=0;j<2;j++)for(let n=-1;n<=1;n++){
       const x=u+n*.399,t=19.687+j*.734
       const c=[0xb57a45,0x407d76,0xe6d5b4,0xbd6547][1+n+j]
       if(u<2){
         const h=.236+(n===0?.124:0)
         k.ell(...p(x,t+h/2,.433),.279,h,.118,c,0,0,a)
         k.cyl(...p(x,t+h,.434),.116,.132,.097,c,0,0,a)
         k.cyl(...p(x,t+h+.078,.434),.146,.036,.118,hell,0,0,a)
       }else{
         box(x,t+.127,.432,.279,.254,.118,c,19)
         box(x,t+.242,.432,.338,.054,.132,hell)
         box(x,t+.306,.432,.043,.111,.049,nuss)
         for(const d of [-1,1])box(x+d*.071,t+.153,.496,.061,.095,.023,nuss)
       }
     }
     box(u,20.407,.52,b-.155,1.404,.013,0x8bc5d6,8)
     box(u,20.393,.533,b-.115,.064,.057,rot)
   }
 }
 box(2.494,21.771,.579,4.98,.179,1.209,rot)
 box(2.494,21.839,1.134,5.02,.104,.136,schiefer)
 // Kleiner abgestellter Roller mit durchgesteckten Achsen.
 const a=-Math.atan2(w.f.dz,w.f.dx),h=w.base(1.486,1.301)
 for(const t of [.914,2.078]){
   k.cyl(...p(t,h+.268,1.301),.535,.15,.535,0x282c30,0,Math.PI/2,a)
   k.cyl(...p(t,h+.268,1.301),.341,.162,.341,zinn,0,Math.PI/2,a)
 }
 k.ell(...p(1.073,h+.487,1.301),.902,.545,.466,0xb82727,6,0,a)
 box(1.171,h+.772,1.301,.844,.139,.458,schiefer)
 box(1.45,h+.307,1.301,1.106,.096,.427,0xad2423)
 stab(w,[1.785,h+.338,1.301],[2.121,h+.914,1.301],.196,rot)
 box(2.129,h+.984,1.301,.054,.054,.721,schiefer)
 k.ell(...p(2.19,h+.951,1.301),.144,.169,.169,hell)
 block(w,.62,2.371,.955,1.649)
}

function scheune(w){
 const {box,k,p}=w,y=19.62
 band(w,19.02,.761,stein,37)
 band(w,19.77,5.652,0x70513b,19)
 for(let i=0;i<45;i++)box(.243+i*.522,y+4.887,.112,.049,2.016,.061,nuss)
 for(const [u,b] of [[3.67,6.61],[15.143,5.529],[20.666,5.149]]){
   box(u,y+1.939,.138,b,3.916,.173,nuss)
   for(const s of [-1,1]){
     const x=u+s*b*.245
     box(x,y+1.899,.232,b*.478,3.737,.147,u<5?0x9b6b43:0x50382b,19)
     for(let i=0;i<8;i++)box(x+(i-3.5)*b*.056,y+1.91,.302,.027,3.678,.031,nuss)
     stab(w,[u+s*.074,y+.116,.348],[u+s*b*.469,y+2.758,.348],.113,0x835a40)
     if(u<5)w.panes(x,b*.423,y+2.844,.786,4,0x57646a,.302)
   }
 }
 // Ziegelausfachung, Riegel, Lüfterrad und seitlicher Schlupf.
 box(9.71,y+2.86,.13,5.268,5.72,.113,0xb76343,5)
 for(const u of [7.208,9.68,12.162])box(u,y+2.927,.194,.18,5.823,.256,nuss)
 for(const h of [.26,3.181,5.802])box(9.651,y+h,.194,5.266,.164,.261,nuss)
 for(const s of [-1,1])stab(w,[8.442+s*1.109,y+.363,.193],[8.442-s*1.109,y+3.119,.193],.159,nuss)
 box(8.438,y+1.75,.311,1.359,1.322,.224,stein)
 k.cyl(...p(8.438,y+1.75,.458),1.033,.132,1.033,schiefer,0,Math.PI/2,1.5836)
 for(let j=0;j<4;j++){
   const a=j*Math.PI*.5
   stab(w,[8.438,y+1.75,.532],[8.438+.41*Math.cos(a),y+1.75+.41*Math.sin(a),.539],.137,zinn)
 }
 for(const u of [8.423,10.967])fenster(w,u,y+3.866,1.004,1.317,gruen,false,.198)
 tuer(w,10.881,y,0x6c4b32,1.452)
 for(const u of [5.78,14.339]){
   const h=w.base(u,1.395)
   box(u,h+.092,1.395,1.54,.245,1.137,holz,19)
   if(u<7)k.cyl(...p(u,h+.817,1.395),1.26,1.226,1.26,0x447ea4,6)
   else{
     box(u,h+.42,1.4,1.458,.65,.418,schiefer)
     for(const t of [-.42,.42])box(u+t,h+.725,1.58,.135,.759,.226,0xb03b29)
   }
   block(w,u-.778,u+.778,.835,1.967)
 }
}

function schindelhaus(w){
 const {box,k,p}=w,y=20.09
 band(w,19.186,1.013,stein,37)
 for(let j=0;j<25;j++)band(w,20.331+j*.249,.037,0xba9d74)
 for(const h of [20.27,23.248,26.337]){
   band(w,h,.143,0xefe1bd)
   for(let j=0;j<56;j++)box(.16+j*.282,h-.041,.083,.173,.098,.092,0xead7b1)
 }
 for(const u of [.143,15.668]){
   box(u,23.198,.099,.216,6.553,.148,hell)
   box(u,23.137,.237,.108,6.813,.098,0x6a7069,6)
 }
 for(const u of [3.53,12.204]){
   for(const h of [21.028,24.146])fenster(w,u,h,1.879,1.67,0x587162)
   blumen(w,u,24.184,.408,1.96,0x9b6649)
 }
 tuer(w,7.92,y,0x915f3e,1.456,true)
 box(6.571,21.007,.268,.666,.501,.307,zinn,6)
 box(6.571,21.127,.436,.539,.044,.016,schiefer)
 fenster(w,7.92,23.342,1.392,2.325,0x526d60)
 gitter(w,7.92,23.264,3.613,1.176,eisen,'schmied')
 box(7.92,22.93,.576,.148,.336,.149,eisen)
 k.ell(...p(7.92,22.712,.576),.258,.297,.258,0xffebb4)
 // Latte für Latte um die beiden gegossenen Füsse.
 for(const t of [2.421,4.516]){
   box(t,19.932,.739,.109,.69,.555,schiefer)
   stab(w,[t,20.228,.532],[t,20.766,.339],.082,schiefer)
 }
 for(let j=0;j<4;j++){
   box(3.465,20.243,.553+j*.142,2.819,.071,.128,0xc1c6bf)
   box(3.465,20.347+j*.143,.498-j*.044,2.819,.118,.074,0xc1c6bf)
 }
 block(w,2.064,4.87,.348,1.082)
}

function garage(w,u,y,b,c,glas){
 w.box(u,y+1.107,.092,b+.182,2.298,.218,schiefer)
 w.box(u,y+1.076,.213,b,2.183,.117,c)
 for(let i=1;i<15;i++)w.box(u+b*(i/15-.5),y+1.086,.294,.038,2.132,.039,0x6f797c)
 w.box(u,y+.92,.313,.245,.059,.067,eisen)
 if(glas){
   w.box(u,y+1.62,.314,.589,.465,.088,hell)
   w.box(u,y+1.62,.368,.484,.353,.05,0x324552,3)
 }
}
function terrassen(w,nr){
 const {box,len}=w
 if(nr==='52'){
   band(w,23.92,.561,stein)
   band(w,26.45,2.445,0x8e5d3d,19)
   for(let i=0;i<4;i++){
     const t=1.132+i*1.979
     fenster(w,t,26.983,1.47,1.574,0,false,.159)
     if(i===0)box(t,28.168,.377,1.445,.756,.06,0xcb9385,35)
   }
   tuer(w,4.09,24.203,holz)
   for(const u of [1.681,6.52])fenster(w,u,25.193,1.813,1.035)
 }else if(nr==='58'){
   band(w,22.537,.755,stein,37)
   for(const u of [1.672,4.577])garage(w,u,23.088,2.584,0x90b2c4,true)
   nummer(w,4.578,23.089,2.583)
   fenster(w,7.164,24.342,1.069,.882)
   gitter(w,3.139,25.633,5.964,1.335,hell,'blech')
   box(4.749,26.158,1.434,.794,.771,.04,blau)
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4
     w.k.ell(...w.p(4.749+.227*Math.cos(a),26.16+.227*Math.sin(a),1.468),.124,.119,.053,i%2?0xd1a346:0xb94635)
   }
   fenster(w,1.816,25.763,1.176,2.093,0x92b3c6)
   fenster(w,4.75,26.451,1.827,1.376,0x92b3c6)
   fenster(w,7.185,26.541,1.174,1.292)
 }else if(nr==='60'){
   // Platte der amtlichen Vermessung. Der Zugang liegt in der linken
   // Hälfte. Die Brüstung folgt der Vorderkante bis zu den Seitenwänden.
   const [x,z,,,b,d]=landings.get(w.id)[0]
   const y=26.708,u=len/2,t=2.006,h=2.077,half=.684
   const lintel=w.f.clear(t,half+.13)-y-h
   band(w,23.412,.852,stein,37)
   garage(w,1.853,23.972,2.951,0x9a8a77,false)
   tuer(w,4.263,23.993,0x467247,1.274)
   fenster(w,6.47,25.048,1.572,1.137)
   band(w,y,2.469,0xa06b45,19,.163,len-.163)
   fenster(w,t,y,half*2,h,gruen,false,.135)
   fenster(w,5.71,y+.775,2.558,1.343,gruen,false,.136)
   box(u,y-.119,d*.5,b,.238,d+.02,hell)
   box(u,y+.477,d,b,.985,.176,hell)
   box(u,y+.975,d,b,.058,.231,zinn)
   for(const a of [u-b/2+.092,u+b/2-.092])box(a,y+1.03,d*.5,.184,2.165,d+.035,hell)
   for(let i=0;i<8;i++)blumen(w,.741+i*.943,y+1.093,d+.008,.856,0xdcd6bb)
   ;(w.model.balconies??=[]).push({id:w.id,x,z,w:b,d,y,clear:y-.238-Math.max(...[.36,u,len-.36].map(m=>w.base(m,d))),
     door:{u:t,y,w:half*2,h,lintel,offset:t-u}})
   box(4.26,26.284,.263,.394,.153,.374,eisen)
   box(4.26,26.181,.277,.288,.094,.308,0xffdfa3)
 }else{
   // Die niedrigen Kellerfenster liegen hinter der ersten Pflanzstufe.
   band(w,24.18,2.587,0xb6b3aa,37)
   for(const t of [1.38,6.861]){
     fenster(w,t,26.081,1.558,.532)
     for(let i=0;i<7;i++)box(t-.694+.232*i,26.353,.296,.034,.546,.049,schiefer)
   }
   tuer(w,3.557,25.022,0x726958,1.078)
   fenster(w,5.351,28.036,1.093,1.154)
   fenster(w,7.508,27.659,1.729,1.525)
   band(w,29.93,.189,schiefer,6)
   box(4.489,27.479,.177,.134,5.334,.127,schiefer,6)
   // Kleine schmiedeeiserne Rehgruppe an der hellen Wand.
   for(const [u,s] of [[1.231,1],[2.387,.628]]){
     const p=(a,b)=>[u+s*a,27.363+s*b,.137]
     for(const i of [-1,1]){
       stab(w,p(i*.254,.537),p(i*.323,0),s*.036,eisen)
       stab(w,p(i*.144,.537),p(i*.123,.054),s*.031,eisen)
     }
     stab(w,p(-.341,.58),p(.279,.571),.232*s,eisen)
     stab(w,p(.274,.574),p(.429,1.002),.138*s,eisen)
     stab(w,p(.371,1.042),p(.648,.974),.11*s,eisen)
     stab(w,p(.429,1.002),p(.295,1.201),.045*s,eisen)
   }
   // Tiefer Garagenanbau mit tragenden Wangen und Terrassengeländer.
   box(-2.122,25.767,-1.688,4.446,3.126,3.657,0xdad9d2)
   garage(w,-2.114,24.878,3.597,0xb3b4b0,false)
   box(-2.116,27.352,-1.634,4.589,.219,4.166,stein)
   for(let i=0;i<=7;i++){
     const t=-4.318+i*.611
     box(t,27.968,.308,.062,1.044,.062,eisen)
     if(i)stab(w,[t-.611,27.472,.31],[t,28.437,.31],.044,eisen)
   }
   box(-2.174,28.469,.318,4.386,.064,.092,eisen)
   block(w,-4.345,.064,-3.506,.323)
 }
}

function land(w,nr){
 const {box,len}=w
 if(nr==='80'){
   band(w,44.395,2.66,0xc5c0b3,37)
   for(let i=0;i<30;i++)box(.233+i*.494,47.816,.108,.436,1.415,.137,i%3?holz:0x784d31,19)
   for(const u of [2.15,5.67,12.38]){
     for(const j of [-1,1])fenster(w,u+j*.635,46.042,1.053,.583)
   }
   tuer(w,8.816,44.829,0x674e3e,1.726)
   const f=w.faces.find(f=>Math.abs(f.x-351.14)<.02&&Math.abs(f.z-1212.69)<.02)
   if(f){
     f.pitch=0
     const anbau={...w,...surface(w.model,w.id,f)}
     gitter(anbau,4.604,48.309,8.562,1.489,holz,'laube')
     for(const u of [1.615,4.65,7.57]){
       fenster(anbau,u,46.44,1.325,1.45,gruen)
       fenster(anbau,u,u===4.65?48.419:49.079,1.276,u===4.65?2.16:1.474)
     }
   }
 }else if(nr==='80b'){
   band(w,44.51,2.982,0x382e27)
   for(const u of [.22,3.867,7.843]){
     const h=w.f.clear(u,.135)-.063
     box(u,(h+44.463)*.5,.37,.25,h-44.463,.588,holz,19)
   }
   for(let i=0;i<8;i++)box(5.985,44.796+i*.167,.651,2.023,.124,1.28,i%2?holz:0xbd945a)
   block(w,4.965,7.072,0,1.329)
 }else if(nr==='88a'){
   band(w,64.491,.601,stein)
   w.door(4.153,1.144,hell)
   box(1.586,65.895,.298,1.28,1.623,.547,hell)
   box(1.586,65.895,.58,.042,1.616,.028,zinn)
   block(w,.936,2.242,0,.587)
   const y=w.base(.38,1.187)
   w.k.cyl(...w.p(.38,y+.471,1.187),.226,.976,.226,rot)
   box(.38,y+.727,1.187,.533,.139,.133,rot)
   w.k.ell(...w.p(.38,y+.955,1.187),.382,.226,.382,rot)
   w.ground.post(...w.at(.38,1.187),.173)
 }else{
   band(w,66.82,1.953,stein,37)
   band(w,68.773,4.844,0xac7b4c,19)
   tuer(w,6.17,68.75,holz,1.122)
   box(11.325,67.948,.132,2.168,1.66,.174,nuss,19)
   for(const t of [1.899,4.142,8.31,10.761,14.313]){
     fenster(w,t,69.532,1.061,1.374,gruen)
     fenster(w,t,72.226,1.14,1.329)
   }
   fenster(w,6.17,71.401,1.19,2.026)
   gitter(w,len*.5,71.329,len-.396,1.374,0xe6c399,'laube')
   for(let j=0;j<=6;j++){
     const t=.372+(len-.744)*j/6
     box(t,72.163,1.304,.126,1.716,.133,nuss)
     for(const s of [-1,1])if(j+s>=0&&j+s<=6)
       stab(w,[t,72.545,1.304],[t+s*.514,72.972,1.304],.086,holz)
   }
 }
}

export function house(model,id,faces){
 const seite=haeuser.get(id)
 if(!seite)return false
 const {x,z,nr}=seite
 const f=faces.find(a=>Math.abs(a.x-x)<.025&&Math.abs(a.z-z)<.025)
 if(!f)return false
 f.pitch=0
 const w={...surface(model,id,f),model,id,faces}
 if(nr==='49')laden(w)
 else if(nr==='48c')scheune(w)
 else if(nr==='48a')schindelhaus(w)
 else if(['52','58','60','62'].includes(nr))terrassen(w,nr)
 else if(['80','80b','88a','90'].includes(nr))land(w,nr)
 else haeuserAmHang(w,nr)
 return true
}

// Diese Einfassungen bleiben an der Hausseite des Gehwegs. Die
// Oberkante der angrenzenden AV-Strasse ändert sich dadurch nicht.
function ort(model,nr){
 const f=achsen.get(nr)
 return surface(model,f.id,f)
}
function pflanze(w,u,v,h,r,c,topf=false){
 const y=w.base(u,v)
 if(topf){
   w.k.cyl(...w.p(u,y+.187,v),.461,.433,.461,0x964a32)
   w.k.cyl(...w.p(u,y+.409,v),.528,.113,.528,0xbc7b4d)
 }
 w.k.ell(...w.p(u,y+(topf?.37:0)+h*.433,v),r,h,r*.886,c,32)
 if(h>.781||topf)w.ground.post(...w.at(u,v),r*.346)
}
function zaun(w,l,r,v,h,art,c){
 const n=Math.ceil((r-l)/1.655)
 for(let i=0;i<=n;i++){
   const u=l+(r-l)*i/n,y=w.base(u,v)
   w.box(u,y+h*.481,v,.091,h+.198,.112,c)
   if(!i)continue
   const a=l+(r-l)*(i-1)/n,t=w.base(a,v)
   for(const j of [.17,.944])stab(w,[a,t+h*j,v],[u,y+h*j,v],art==='draht'?.026:.06,art==='draht'?zinn:c)
   if(art==='raute'){
     for(let j=0;j<4;j++)for(const s of [1,-1]){
       const p=q=>[a+(u-a)*q,t+(y-t)*q+h*(q===j/4?.547+s*.427:.547-s*.427),v-.033*s]
       stab(w,p(j/4),p((j+1)/4),.048,c)
     }
   }
   if(art==='latten')for(let j=0;j<8;j++){
     const m=(j+.5)/8
     w.box(a+(u-a)*m,t+(y-t)*m+h*.496,v+.061,.116,h,.053,c,19)
   }
 }
 block(w,l,r,v-.096,v+.096)
}
function mauer(w,l,r,v,h){
 const n=Math.ceil((r-l)/.68)
 for(let i=0;i<n;i++){
   const t=l+(r-l)*(i+.5)/n,y=w.base(t,v)
   w.box(t,y+h*.5-.151,v,(r-l)/n+.014,h+.302,.368,0x867e71,37)
   w.box(t,y+h+.033,v,(r-l)/n-.01,.093,.406,stein,37)
 }
 block(w,l,r,v-.192,v+.192)
}
function rost(w,l,r,v){
 // Kurze, in den Belag eingelassene Roststücke folgen dem Quergefälle.
 const n=Math.ceil((r-l)/.428)
 for(let i=0;i<n;i++){
   const u=l+(i+.5)*(r-l)/n,y=w.base(u,v)
   w.box(u,y-.026,v,(r-l)/n,.087,.144,schiefer)
   for(const j of [-1,0,1])w.box(u+j*.119,y+.026,v,.043,.023,.144,zinn)
 }
}
function steingarten(w){
 for(const [l,r] of [[.368,2.731],[4.448,8.91]]){
   for(const v of [1.78,3.387]){
     const n=Math.ceil((r-l)/.613),b=(r-l)/n
     const y=w.base((l+r)/2,v)+(v<2?.654:.422)
     for(let i=0;i<n;i++){
       const t=l+(i+.5)*b
       w.box(t,y-.36,v,b-.014,.72,.407,(i%2?0x878481:0x939491),37)
       w.box(t,y+.036,v,b-.012,.089,.414,0xb1aea7,37)
       w.box(t,y-.283,v-.654,b+.004,.576,.938,0x73674d,4)
       const k=Math.sin(i*37+v*3+l),h=.298+(k+.97)*.276
       w.k.ell(...w.p(t,y+h*.297,v-.623),b*1.07,h,b*1.018,
          [0x3c5d34,0x9a9b42,0x486338,0x7a728e,0x5e7b35][(i+Math.floor(v))%5],32)
       if(k<.54)w.k.ell(...w.p(t+.107,y+.163,v-.363),.425,.318,.347,stein,37)
     }
     block(w,l,r,v-1.141,v+.203)
   }
 }
 rost(w,-3.928,-.346,.999)
 const u=7.164,v=2.56,y=w.base(u,v)+.44
 for(const t of [u-.06,u+.06])stab(w,[t,y,v],[u,y+.517,v],.033,eisen)
 w.k.ell(...w.p(u,y+.57,v),.353,.237,.197,eisen)
 stab(w,[u+.13,y+.581,v],[u+.197,y+1.059,v],.065,eisen)
 stab(w,[u+.154,y+1.066,v],[u+.449,y+1.061,v],.059,eisen)
}
function rampe(model){
 // Abfahrt zwischen den Wohnhäusern 37a und 39. Handlauf und
 // Sammelbehälter auf der Südseite lassen den Durchgang frei.
 const f={x:705.99,z:124.97,dx:.667,dz:.745,len:16.58}
 const w=surface(model,190620629,f)
 zaun(w,-.21,.22,2.491,.87,'draht',zinn)
 const t=-.212
 for(let j=0;j<5;j++){
   const v=2.483-j*2.132,y=w.base(t,v)
   w.box(t,y+.429,v,.069,1.106,.072,zinn)
   if(j)for(const h of [.494,.935])stab(w,[t,y+h,v],[t,w.base(t,v+2.132)+h,v+2.132],.044,zinn)
 }
 block(w,-.279,-.161,-6.048,2.504)
 for(const u of [1.414,2.918]){
   const y=w.base(u,1.586)
   w.box(u,y+.683,1.586,1.337,1.008,.948,0x999e99,6)
   w.box(u,y+1.243,1.586,1.409,.151,1.058,0x606c68)
   w.box(u,y+1.299,2.144,.847,.063,.11,eisen)
   for(const t of [u-.504,u+.504])w.box(t,y+.143,1.801,.129,.328,.693,schiefer)
 }
 for(const u of [.582,3.731])w.box(u,w.base(u,1.586)+.609,1.586,.108,1.643,1.689,nuss,19)
 w.box(2.184,w.base(2.184,.807)+.605,.807,3.248,1.612,.121,nuss,19)
 block(w,.532,3.806,.727,2.402)
}
export function life(model){
 let w=ort(model,'33')
 pflanze(w,6.238,.733,.656,.63,0x62713a,true)
 zaun(w,9.692,12.685,2.887,.776,'latten',blau)
 w=ort(model,'37a')
 for(const u of [.925,2.16,2.921,6.437,7.261,8.171])pflanze(w,u,2.643,.681+.16*Math.cos(u),1.023,0x446327)
 pflanze(w,7.973,1.528,2.349,1.126,0x264a36)
 rampe(model)
 w=ort(model,'40')
 mauer(w,-.68,5.033,9.941,.406)
 pflanze(w,.568,5.58,4.635,1.837,0x334938)
 for(let i=0;i<5;i++)pflanze(w,.457+i*.876,8.813,1.147-i*.091,1.261,0x617439)
 w=ort(model,'43')
 zaun(w,.126,3.78,5.076,.873,'raute',holz)
 zaun(w,6.352,13.947,5.128,.861,'raute',holz)
 for(let i=0;i<6;i++)pflanze(w,7.628+i*1.139,4.204,1.239+.144*Math.sin(i),1.509,i%2?0x406236:0x526c3b)
 pflanze(w,1.766,3.226,1.913,2.628,0x45602e)
 w=ort(model,'52')
 for(const [a,b] of [[-1.264,3.006],[5.019,9.725]]){
   zaun(w,a,b,11.866,.849,'draht',hell)
   for(let i=0;i<=6;i++)pflanze(w,a+(b-a)*i/6,2.013,1.926+.106*Math.sin(i),1.106,0x3d5f2f)
 }
 w=ort(model,'58')
 rost(w,.34,5.95,1.058)
 for(const u of [6.863,7.814])pflanze(w,u,2.322,1.309,1.323,0x466135)
 w=ort(model,'60')
 rost(w,.18,3.57,1.419)
 for(const u of [3.381,5.191])pflanze(w,u,.772,.674,.524,gruen,true)
 for(let i=0;i<9;i++){
   const v=.376+i*.719,y=w.base(-.091,v),h=1.045-.089*i
   w.box(-.091,y+h*.5-.169,v,.247,h+.338,.737,0x897e73,37)
   w.box(-.091,y+h+.042,v,.305,.087,.714,stein)
   pflanze(w,-.79,v,h+.599,1.186,i%2?0x5e7239:0x416539)
 }
 block(w,-.251,.061,0,6.48)
 for(let i=0;i<6;i++)pflanze(w,6.681-.314*Math.sin(i*4),1.477+i*.849,.686+.179*i,1.464,i%2?0x69813d:0x3d5528)
 steingarten(ort(model,'62'))
 w=ort(model,'80')
 zaun(w,-11,-1.34,10.688,.956,'draht',holz)
 mauer(w,-10.786,-2.037,2.748,.306)
 for(let j=0;j<13;j++)pflanze(w,-10.55+j*.67,2.19,.773+.15*Math.cos(j),.879,[0x75628b,0x49663a,0xddd5c0][j%3])
 w=ort(model,'90')
 for(const [l,r] of [[.171,4.729],[7.628,15.949]]){
   mauer(w,l,r,3.485,.448)
   zaun(w,l,r,3.485,1.478,'latten',holz)
   for(let u=l+.426;u<r;u+=1.205)pflanze(w,u,2.329,2.487+.208*Math.cos(u),1.534,0x2a5138)
 }
}
