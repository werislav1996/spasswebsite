import {fluegel} from './fensterprofil.js'
import {zentrumsfenster} from './zentrumsfluegel.js'
import {stoff} from './wind.js'
import {postEtage} from './postzaentrum.js'
import {flagStamp} from './fahnen.js'
import {paneMode,wohnglas} from "./windowstyles.js"
import {shopsByHouse,shopWindow,matchingShop} from './shops.js'
import {hotelFloor} from './sidewalks.js'
// Die Eckpunkte liegen auf den Wänden der jeweiligen EGID. Entlang der
// Kante wächst u nach rechts, v steht senkrecht vor der Wand. y ist absolut.
// Fenster, Läden und die Tiefe der Laibungen sind nach Ortsbildern modelliert.
const limestone=0xc7bba2, sand=0xc1b099, brass=0xc69b55, granite=0x8c897e
const dark=0x242328, fir=0x26483e, ox=0x88342c, paper=0xfff3db
const pi=Math.PI

// EGID, Wandanfang und -ende, Traufhöhe, Achsen, Fassade, Läden, Fronttyp.
// Bei Eckbauten erhalten beide Strassenseiten eine eigene Aufteilung.
const rows=[
 [9017433,154.29,-163.32,133.49,-170.92,17.44,14,0xcebfa3,0,'saal'],
 [9017433,133.49,-170.92,128.19,-156.41,17.44,10,0xcebfa3,0,'stadthaus'],
 [1441598,129.77,-187.64,154.46,-178.79,16.29,13,0xeee7d9,0,'gemeinde'],
 [1441598,133.38,-203.21,128.52,-189.63,16.29,6,0xeee7d9,0,'giebel'],
 [1441599,154.46,-178.79,176.21,-170.99,16.28,9,0xe3bd82,0x824238,'hotel'],
 [9017436,176.21,-170.99,184.25,-168.06,17.58,4,0xe7e5d9,0x36514e,'gaststube'],
 [502116807,184.24,-168.06,192.96,-164.90,17.66,5,0xe7e5d9,0x36514e,'wohnen'],
 [9017434,162.72,-160.27,154.29,-163.32,17.29,5,0xe2ddd0,0,'laden'],
 [1441602,170.59,-157.42,162.72,-160.27,17.96,4,0xe9c689,0x245548,'laden'],
 [1441544,178.89,-154.39,170.59,-157.42,15.67,4,0xe8d3ad,0,'laden'],
 [1441545,188.88,-150.81,178.89,-154.39,15.67,4,0xeae1d6,ox,'laden'],
 [1441545,183.66,-136.34,188.88,-150.81,15.67,6,0xeae1d6,ox,'apotheke'],
 [1441550,221.80,-138.84,216.56,-124.48,16.12,5,0xebebdf,0x245344,'laden'],
 [1441550,230.41,-135.80,221.80,-138.84,16.12,3,0xebebdf,0x245344,'laden'],
 [1441548,242.99,-131.14,230.49,-135.71,19.78,5,0xded0b9,0x884841,'laden'],
 [1441554,263.51,-123.64,242.99,-131.14,17.83,9,0xdcd2bb,fir,'laden'],
 [1441600,232.45,-167.67,226.96,-152.52,16.29,6,0xf1dfbc,fir,'wohnen'],
 [1441600,226.96,-152.52,235.11,-149.54,16.29,3,0xf1dfbc,fir,'optik'],
 [1441601,235.11,-149.54,245.15,-145.85,16.29,4,0xe9d0ae,0xb56040,'laden'],
 [1441603,245.15,-145.85,254.67,-142.36,16.29,5,0xeddec6,fir,'laden'],
 [1441546,178.73,-122.72,170.59,-125.67,17.49,4,0xe0bfac,0x334b42,'laden'],
 [9017315,188.24,-119.21,178.73,-122.72,17.49,5,0xe6c499,0x24544c,'boutique'],
 [1441549,193.15,-117.4,188.24,-119.21,17.49,3,0xc4c6ac,0,'gemüse'],
 [1441547,203.82,-113.59,193.15,-117.4,17.49,6,0xf5ca8a,0,'bäckerei'],
 [1441551,212.02,-110.6,203.82,-113.59,17.49,4,0xc7d2c1,0x325446,'post'],
 [1441552,220.6,-107.44,212.02,-110.6,17.49,4,0xd8c5ae,0x6c3932,'laden'],
 [3071677,227.86,-104.91,220.6,-107.44,17.57,3,0xe2d1b2,0x425854,'laden'],
 [1441604,260.95,-140.09,271.07,-136.52,14.05,4,0xe5d2ad,0x5f3a32,'rössli'],
 [1441526,-75.93,-176.27,-88.51,-176.25,14.69,5,0xe8e3d9,0x323f38,'bank'],
 [1441575,-50.55,-197.49,-36.82,-196.72,10.49,6,0xeee8d9,0x34503a,'krone'],
 [1441579,65.11,-201.48,77.08,-200.96,16.52,4,0xe3c6a4,0x714736,'altepost'],
 [191751391,-350.07,-206.18,-382.72,-213.04,9.8,12,0xa4a39d,0,'zentrum'],
 // Gefaltete Nordfassade des Postzäntrums. Zwei überdeckte
 // Schrägwände wechseln mit den Giebelwänden.
 [1441542,36.47,-178.49,31.49,-178.9,15.75,0,0xc5b39d,0,'passage'],
 [1441542,41.85,-183.02,36.47,-178.49,13.43,1,0xc5b39d,0,'passage'],
 [1441542,51.81,-182.19,41.85,-183.02,15.46,2,0xc5b39d,0,'passage'],
 [1441542,57.2,-186.81,51.81,-182.19,13.43,3,0xc5b39d,0,'passage'],
 [1441542,72.34,-185.57,57.2,-186.81,15.33,4,0xc5b39d,0,'passage'],
 [1441556,110.92,-194.52,119.38,-191.49,11.23,3,0xead4b7,0x6e3e38,'klein']
]
const table=new Map()
for(const [id,x,z,X,Z,top,n,tint,shutter,type] of rows){
 const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len
 if(!table.has(id))table.set(id,[])
 table.get(id).push({id,x,z,dx,dz,len,top,n,tint,shutter,type})
}
export function fronts(id){return table.get(id)}
export function dressed(rows,f){
 return rows?.some(s=>{
   const x=f.midX-s.x,z=f.midZ-s.z,u=x*s.dx+z*s.dz
   return u>-.05&&u<s.len+.05&&Math.abs(x*s.dz-z*s.dx)<.32&&f.dx*s.dx+f.dz*s.dz>.99
 })
}

function plane(model,f){
 const {kit:k,height,ground}=model
 const {x,z,dx,dz,len}=f,a=Math.atan2(-dz,dx)
 const p=(u,y,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v]
 const at=(u,v=.18)=>height(x+dx*u-dz*v,z+dz*u+dx*v)
 const box=(u,y,v,w,h,d,c,m=0,rx=0)=>k.box(...p(u,y,v),w,h,d,c,m,rx,a)
 const poster=(stamp,u,y,v,w,h)=>k.poster(stamp,...p(u,y,v),w,h,a)
 const block=(u,w,v)=>{
   if(!ground)return
   ground.block([[u-w/2,0],[u+w/2,0],[u+w/2,v],[u-w/2,v]].flatMap(([t,r])=>{
     const [X,,Z]=p(t,0,r)
     return [X,Z]
   }))
 }
 // Ein tiefer Sockel statt schwebender Kisten an geneigten Vorplätzen.
 const slab=(u,w,lip,depth,c,mode=0,back=0)=>{
   const low=Math.min(at(u-w/2,depth),at(u+w/2,depth),at(u,depth),lip)-.3
   box(u,(low+lip)*.5,(back+depth)/2,w,lip-low,depth-back,c,mode)
 }
 const label=(str,u,y,v,w,h,col=dark)=>{
   const stamp=k.stamp('Schrift '+str+col,w/h,(g,W,H,css)=>{
     g.fillStyle=css(col);g.textBaseline='middle';g.textAlign='center'
     g.font='bold '+Math.round(H*.91)+'px Georgia, serif'
     g.translate(W/2,H*.54);g.scale(.94*W/g.measureText(str).width,1)
     g.fillText(str,0,0)
   },95)
   poster(stamp,u,y,v,w,h)
 }
 return {...f,k,a,p,at,box,poster,block,post:ground.post,slab,label,len}
}

export function blooms(k,purple){
 return k.stamp('Geranien '+purple,3.25,(g,W,H)=>{
   let seed=purple?30:55
   const next=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
   function spot(x,y,r,c){
     g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill()
   }
   for(let i=0;i<112;i++){
     const x=.08+next()*.84,y=.48+next()*.32
     spot(W*x,y*H,(.06+.065*next())*H,next()<.48?'#264631':'#466438')
   }
   for(let i=0;i<56;i++){
     const x=(.08+next()*.84)*W,y=(.17+next()*.52)*H
     for(let j=0;j<5;++j)spot(x+H*.042*Math.cos(j*1.26),y+H*.042*Math.sin(j*1.26),.046*H,
       purple?(i%2?'#aa66a9':'#ce80c5'):(i%2?'#ce2427':'#fa4439'))
     spot(x,y,H*.034,purple?'#492053':'#811e10')
   }
 },96)
}
function boxFlowers(s,u,lip,w,purple=false,v=.35){
 s.box(u,lip+.08,v,w,.17,.22,0x644a3d)
 s.box(u,lip+.158,v,w+.04,.046,.24,0x926b53)
 s.poster(blooms(s.k,purple),u,lip+.235,v+.13,w*1.12,.48)
}
function windowBay(s,u,y,w,h,shutter,flowers=false){
 // Der mittlere Teil der Apotheke springt 25 cm in den Platz vor.
 const inset=s.type==='apotheke'&&Math.abs(u-s.len/2)<1.96?.249:0
 const box=(x,y,v,...args)=>s.box(x,y,v+inset,...args)
 box(u,y,.055,w+.175,h+.18,.16,s.type==='bäckerei'?0x993d2c:0x948977)
 box(u,y,.135,w+.052,h+.064,.046,0x564c43)
 const room=Math.round(s.x*127+s.z*389+u*83+y*227)
 const profile=s.type==='saal'||s.type==='stadthaus'?0:s.type==='bank'?3:s.id%3
 const wohnen=s.type!=='saal'&&s.type!=='bank'
 box(u,y,.162,w,h,.024,0x314959,wohnen?wohnglas(room,profile,true):paneMode(room,profile))
 if(wohnen)fluegel(box,u,y,w,h,profile,shutter||0xdbcfb9)
 // Die profilierte Verdachung bleibt niedriger als der vorhandene Sturz.
 const farbe=s.type==='bäckerei'?0x824536:s.type==='stadthaus'?0xc4b193:0xc6bba9
 box(u,y+h*.5+.057,.145,w+.207,.064,.194,farbe)
 box(u,y-h*.5-.126,.289,w+.218,.049,.074,0x867f6e)
 box(u,y-h/2-.09,.143,w+.26,.114,.35,limestone)
 if(shutter){
   const sw=Math.min(w*.48,(s.len/s.n-w-.25)*.44)
   if(sw>.19)for(const i of [-1,1]){
     const x=u+i*(w/2+.108+sw/2)
     box(x,y,.086,sw,h+.072,.109,shutter,35)
     for(const j of [-1,1]){
       box(x-i*(sw*.48),y+j*h*.36,.148,.052,.12,.043,dark)
       box(x,y+j*(h*.5-.036),.147,sw,.09,.036,shutter)
     }
     box(x+i*(sw*.5-.023),y,.137,.046,h,.042,shutter)
   }
 }
 if(flowers)boxFlowers(s,u,y-h/2-.037,w*(.87+.022*(room%4)),room%3===0,.35+inset)
}

// Die Öffnung hat einen halbkreisförmigen Abschluss. Gezeichnete Sprossen
// und Laibungen sitzen auf der Steinfront, Sohlbänke und Blumenkästen davor.
function arch(k,entry){
 return k.stamp('Stadthaus Rundbogen '+entry,entry?.57:.76,(g,W,H)=>{
  const r=W*.46,cx=W/2,cy=r+W*.04
  function profile(inset,color){
    const R=r-inset
    g.beginPath();g.moveTo(cx-R,H);g.arc(cx,cy,R,pi,2*pi)
    g.lineTo(cx+R,H);g.closePath();g.fillStyle=color;g.fill()
  }
  profile(0,'#918370');profile(.035*W,'#534738');profile(.066*W,'#272a2a')
  profile(.087*W,'#344452');g.clip()
  g.fillStyle='#54636b';g.fillRect(0,H*.52,W,H*.48)
  g.fillStyle='#adb0a0';g.fillRect(0,cy,W,H*.028)
  for(let i=1;i<10;++i)g.fillRect(i*W/10,0,i===5?5:1.5,H)
  for(let y=cy*.45;y<H;y+=W*.24)g.fillRect(0,y,W,1.5)
  if(entry){
   g.fillStyle='#4a3529';g.fillRect(0,H*.78,W,H*.22);g.fillRect(cx-5,cy,10,H)
   g.fillStyle='#d5bc7a';g.fillRect(cx+12,H*.62,4,H*.13)
  }
 },340)
}

function stadthaus(s){
 const {k,len:w,n,top,type,box,poster,label,at,slab}=s
 const west=type==='stadthaus',count=n/2,dist=(w-.55)/count
 slab(w/2,w,10.61,.032,0xbcaa91,37,-.06)
 box(w/2,10.64,.085,w,.126,.226,limestone)
 for(let i=0;i<count;i++){
   // Zur Marktgasse führen die ersten zwei östlichen Bögen bis auf das Podest.
   const u=.275+(i+.5)*dist,entry=west?i===2:i<2
   const bottom=entry?6.5:7.34,width=dist*.88
   poster(arch(k,entry),u,(bottom+10.25)/2,.056,width,10.25-bottom)
   if(entry&&!west){
     for(let j=-4;j<=4;j++)box(u+j*.22,7.85,.095,.035,2.71,.047,dark)
     for(const y of [6.75,8.05,9.13])box(u,y,.093,1.85,.048,.067,dark)
     slab(u,width*.84,6.49,.41,granite,5)
   }else if(entry){
     box(u,7.714,.079,.085,2.46,.13,0x4d3522)
     for(const side of [-1,1])box(u+.155*side,7.49,.141,.033,.45,.074,brass)
     slab(u,width+.44,6.49,.78,limestone,5)
     if(at(u,.83)<6.34)slab(u,width+.69,6.33,1.04,granite,5,.77)
   }else{
     box(u,7.345,.15,width*.92,.122,.356,limestone)
     if(west)boxFlowers(s,u,7.416,width*.78,true)
   }
 }
 for(let j=0;j<n;j++){
   const u=.275+(j+.5)*dist/2
   windowBay(s,u,12.01,dist*.325,1.89,0)
   windowBay(s,u,top-1.9,dist*.325,2.45,0)
 }
 label(west?'R E S T A U R A N T':'R E S T A U R A N T    S T A D T H A U S',w/2,10.39,.073,w*.57,.425,0x594232)
 if(west)label('Da Luca',w/2,9.57,.205,1.54,.38,paper)
 if(west)label('S T A D T H A U S',w/2,13.64,.046,6.8,.54,0x9d8566)
}

function kirchgemeinde(s){
 const {n,len:w,box,slab,type,top}=s
 if(type==='giebel'){
   slab(w/2,w,6.37,.059,0xb3a99b,37)
   box(w/2,6.36,.105,w,.185,.272,granite)
   box(w*.51,11.13,.08,.31,5.72,.14,0xb29a74)
   box(w*.51,12.36,.08,2.34,.31,.145,0xb29a74)
   return
 }
 slab(w/2,w,6.51,.07,0x9b9488,37)
 box(w/2,9.03,.09,w,.23,.235,granite)
 for(let i=0;i<n;i++){
   const u=.5+(i+.5)*(w-1)/n
   windowBay(s,u,top-1.76,1.11,2.06,0,true)
   windowBay(s,u,10.83,1.13,1.91,0,true)
   if(i===n-3){
     const y=s.at(u,.41)
     box(u,(9.01+y)/2,.082,1.67,9.01-y,.17,0x584b41)
     box(u,(8.89+y)/2,.18,1.41,8.89-y,.041,0x513b2e,19)
     box(u,8.22,.212,1.03,.79,.045,0x41515a,34)
     box(u+.49,y+1.06,.26,.045,.42,.09,brass)
     slab(u,1.94,y+.06,.47,limestone,5)
     box(u-1.18,y+1.56,.125,.683,.535,.15,0x244039)
     s.label('Bibliothek',u-1.18,y+1.59,.21,.6,.129,paper)
     s.label('HUTTWIL',u-1.18,y+1.43,.21,.42,.064,paper)
   }else windowBay(s,u,7.72,1.16,1.65,0)
 }
 // Steinsockel der senkrechten Lisene zum Eingang
 for(const u of [.24,w-.24,w-6.13,w-3.52]){
   const y=s.at(u)
   box(u,(9.12+y)*.5,.136,.275,9.42-y,.31,0xb6afa1,37)
 }
}

function swissFlag(s,u,y,blueField=false){
 const {k,p,a,box}=s,angle=Math.atan2(.57,1.87),d=1.37
 k.wire(...p(u,y,.1),...p(u,y+.57,1.97),.05,0x5d5245)
 const stamp=flagStamp(k,blueField)
 const h=y+1.14*Math.sin(angle)-d*.5*Math.cos(angle)
 const v=.1+1.14*Math.cos(angle)+d*.5*Math.sin(angle)
 box(u,h,v,.024,d,d,blueField?0x347396:0xd4252a,stoff(d/2,false,true),-angle)
 for(const i of [-1,1])k.poster(stamp,...p(u+.017*i,h,v),d,d,a+i*pi/2,-i*angle,0,stoff(d/2,true,true))
}

function hotel(s){
 const {k,len:w,n,box,poster,label,p,a,top,block}=s
 for(let i=0;i<n;i++){
   const u=(i+.5)*w/n
   windowBay(s,u,top-1.56,1.13,1.79,s.shutter)
   windowBay(s,u,top-4.42,1.13,1.86,s.shutter)
 }
 // Die Auftritte sind eigene Lauf- und Zeichenflächen in sidewalks.js.
 // Nur die Glasfront und die Pflanztröge sperren den Weg auf dem Podest.
 block(w/2,w-.15,.267)
 block(w*.667,w*.65,1.24)
 for(let i=0;i<6;i++){
   const u=(i+.5)*w/6
   box(u,8.365,.095,w/6-.25,2.736,.24,0x563d2d,19)
   if(i===0){
     // Eingang auf die Achse der vier Stufen am Hotelpodest setzen.
     const door=2.51
     box(.769,8.288,.225,1.049,1.69,.057,0x344347,34)
     box(u,9.425,.223,w/6-.51,.284,.055,0x344347,34)
     box(door,hotelFloor+.044,.317,2.236,.087,.456,granite)
     for(const t of [-1,1]){
       const x=door+t*.524
       box(x,hotelFloor+1.1,.238,1.033,2.149,.095,0x82654d,19)
       box(x,hotelFloor+1.248,.292,.872,1.679,.041,0x354452,34)
       box(x,hotelFloor+.148,.297,.989,.15,.042,brass)
       box(door+t*.139,hotelFloor+1.084,.387,.043,.423,.058,brass)
       for(const y of [.899,1.264])box(door+t*.139,hotelFloor+y,.348,.04,.039,.087,brass)
     }
   }else{
     box(u,8.69,.225,w/6-.55,1.54,.055,0x293b41,34)
     for(const x of [-.9,0,.9])box(u+x,8.65,.267,.062,2.13,.078,0x75503a)
   }
   box(u,9.17,.267,w/6-.28,.079,.095,0x714d35)
   box(u,9.72,.62,w/6-.028,.09,1.19,0x784c33,19,.16)
   box(u,9.58,1.2,w/6-.028,.16,.079,0xb4855b)
   if(i>1)boxFlowers(s,u,hotelFloor,1.86,false,1.077)
 }
 label('Hotel   Restaurant   guter Hirte',w*.36,10.193,.077,w*.64,.58,0x4c382c)
 label('H I R T E S T U B E',w*.52,9.38,.351,3.4,.278,paper)
 for(const [u,blue] of [[3.4,true],[11.96,false],[19.4,true]])swissFlag(s,u,10.31,blue)
 // Aushängeschild mit vergoldetem Ring und schmiedeeisernen Streben.
 k.wire(...p(7.51,11.15,.07),...p(7.51,11.15,2.18),.057,dark)
 k.wire(...p(7.51,11.8,.07),...p(7.51,11.15,1.97),.036,dark)
 k.cyl(...p(7.51,10.49,1.51),1.21,.13,1.21,brass,0,pi/2,a+pi/2)
 const disk=k.stamp('Hotelring',1,(g,W,H)=>{
   g.translate(W/2,H/2);g.fillStyle='#302a27'
   g.beginPath();g.arc(0,0,W*.495,0,pi*2);g.fill()
   g.textAlign='center';g.fillStyle='#e9c27c';g.font='bold 72px Georgia';g.fillText('H',0,14)
   g.font='bold 23px Georgia';g.fillText('HOTEL',0,41)
 },156)
 for(const i of [-1,1])k.poster(disk,...p(7.51+.078*i,10.49,1.51),1.14,1.14,a+i*pi/2)
 for(const u of [8.9,16.13]){
   box(u,hotelFloor+.217,1.02,.72,.438,.43,0x8e523c,19)
   poster(blooms(k,false),u,hotelFloor+.608,1.27,1.4,.64)
 }
}

// Auch an Häusern mit den normalen Obergeschossen wird die Ladenfront
// genau einmal gezeichnet, unabhängig von der Anzahl der Wanddreiecke.
export function dressShops(model,id){
 for(const shop of shopsByHouse.get(id)??[]){
   const [x,z,X,Z]=shop.wall,len=Math.hypot(X-x,Z-z)
   const s=plane(model,{id,x,z,len,dx:(X-x)/len,dz:(Z-z)/len})
   shopWindow(s,shop)
 }
}

// Flache Brüstungen, abwechselnd geschlossene und offene Storen und
// die drei Fahnen vor der durchgehenden Verglasung des Einkaufszentrums.
function centre(s){
 const {k,p,box,len:w,top,at}=s
 const base=at(w*.5,.58)+3.82
 box(w/2,base+.056,.095,w,.168,.27,0x29292a)
 for(const [i,u] of [2.06,4.52,7.28,10.1,12.72,15.49,18.57,21.19,23.89,26.5,28.95,31.51].entries()){
   const wide=i%3===0,ww=wide?2.04:1.58
   for(let j=0;j<2;j++){
     const y=base+(j+.5)*(top-base)/2
     const room=13*j+i
     const span=[2.29,2.348,1.74,2.348,.49,1.16,2.21,1.014,.19,2.348,.85,1.56,2.12,2.348,1.03,2.16,2.348,.27,1.83,.55,2.29,2.348,1.31,.97,2.348][room]
     zentrumsfenster(box,u,y,ww,2.36,191751391+room,span,[7,17].includes(room))
   }
 }
 // Die Fahnen stehen am östlichen Ende vor der Blumeninsel, etwas
 // zurückversetzt vom Fussgängerstreifen (Street View, Juni 2023).
 for(const [i,u] of [3.38,6.01,8.64].entries()){
   const v=6.26,y=at(u,v),field=i===0?0x3e6731:paper
   const [x,,z]=p(u,y,v)
   s.post(x,z,.07)
   k.cyl(x,y+3.48,z,.085,7.06,.085,0xb7b8b3)
   k.wire(...p(u,y+6.97,v),...p(u-1.18,y+6.97,v),.055,granite)
   box(u-.61,y+4.535,v,1.052,4.77,.027,field,stoff(2.385))
   const flag=k.stamp('Coop Fahne '+i,4.42,(g,W,H)=>{
     g.textBaseline='middle';g.textAlign='center'
     if(i===0){
       g.fillStyle='#eae9bd'
       g.font='bold '+Math.round(H*.55)+'px Arial'
       g.fillText('naturaplan',W*.5,H*.51,W*.92)
     }else{
       if(i===1){
         g.fillStyle='#62935d'
         g.fillRect(.036*W,.363*H,.19*W,.28*H)
         g.fillRect(.098*W,.079*H,.064*W,.848*H)
         g.font='bold '+Math.round(H*.398)+'px Arial'
         g.fillText('vitality',W*.376,H*.51,W*.259)
         g.translate(W*.515,0);g.scale(.476,.707);g.translate(0,H*.262)
       }
       g.font='bold '+Math.round(H*1.046)+'px Arial'
       for(const [n,c] of [...'coop'].entries()){
         g.fillStyle=['#ce4628','#df6720','#f18e1c','#f5af13'][n]
         g.fillText(c,W*(n+.5)/4,H*.433,W*.297)
       }
     }
   },95)
   for(const side of [-1,1])k.poster(flag,...p(u-.61,y+4.52,v+side*.024),4.53,.986,s.a+(side<0?pi:0),pi/2,0,stoff(2.4,true))
 }
}

function townhouse(s){
 const {len:w,n,top,type,shutter,box,at,slab}=s
 const base=at(w/2,.55)
 const stores=matchingShop(s.id,s)
 const extra=s.id===9017434||s.id===1441602
 const floors=['klein','krone','rössli'].includes(type)?1:top-base>12.2||extra?3:2
 const line=base+(stores?.height??(type==='klein'?2.91:3.08))
 const pitch=(top-line)/floors,spacing=(w-.48)/n
 slab(w/2,w,base+.475,.075,granite,37)
 box(w/2,line,.091,w,.12,.216,limestone)
 for(let i=0;i<n;i++){
    const u=.24+(i+.5)*spacing
    for(let j=0;j<floors;j++)windowBay(s,u,line+pitch*(j+.49),Math.min(1.14,spacing*.55),
     Math.min(1.69,pitch*.603),shutter,type==='bäckerei'||type==='boutique'||type==='post'||s.id%3===0&&j===0&&s.id!==9017436&&s.id!==502116807)
    if(!stores){
      const y=at(u,.356)
      if(i===1){
        slab(u,1.68,y+.065,.44,granite,5)
        box(u,(line+y)/2,.13,1.57,line-y,.26,0x594539)
        box(u,(line+y)/2,.27,1.32,line-y-.15,.06,0x8f6349,19)
        box(u,y+1.85,.318,1.103,.74,.032,0x32464f,34)
        box(u+.5,y+1.146,.36,.06,.39,.082,brass)
      }else windowBay(s,u,line-1.36,1.17,1.52,shutter,true)
    }
 }
 if(type==='bäckerei'){
   const burgundy=0x702820
   for(const [i,word] of ['Bäckerei','Lienhart','Confiserie'].entries())
     s.label(word,w*(i+.5)/3,line+pitch,.085,2.29,.434,burgundy)
   box(w*.5,line+.01,.14,w,.21,.28,burgundy)
   for(const u of [.1,w-.1])box(u,(line+top)/2,.066,.15,top-line,.14,burgundy)
 }
 if(type==='bank'){
   // Dunkle Balken und Eingangsvordach am ehemaligen Seilereigebäude.
   for(const u of [.074,w*.2,w*.601,w-.074])box(u,(top+line)*.5,.084,.119,top-line,.154,0x664f45)
   box(w/2,line+pitch,.108,w,.14,.211,0x695047)
   box(w/2,line-.64,.561,w,.12,1.16,0x564a42)
 }
 if(type==='post')s.label('Restaurant  zur  Post',w*.5,line+pitch,.072,5.44,.421,0x29483d)
 if(s.id===9017436||s.id===502116807){
   const side=s.id===9017436?1:-1,u=side>0?w-.61:.61
   box(u,line+.06,.58,1.25,.162,1.16,limestone)
   for(let i=0;i<10;i++)box(u-.55+i*.123,line+.6,1.091,.031,.99,.031,dark)
   box(u,line+1.095,1.091,1.2,.063,.073,dark)
 }
 if(type==='apotheke'){
   // Der schmale Eisenbalkon am Brunnenplatz steht auf Konsolen.
   const x=w*.48
   box(x,line+.09,.54,4.94,.175,1.13,limestone)
   for(let j=0;j<31;j++)box(x-2.39+j*.159,line+.634,1.042,.026,.95,.026,dark)
   box(x,line+1.106,1.04,4.85,.074,.066,dark)
   for(const side of [-1,1])box(x+side*2.38,line+1.106,.59,.053,.07,.93,dark)
 }
 if(s.id===1441600&&s.x===226.96){
    swissFlag(s,5.24,line+1.84);swissFlag(s,7.91,line+1.84,true)
 }
}

export function dress(model,f){
 const s=plane(model,f),w=f.len,{type,at,box,top}=s
 if(type==='passage')return postEtage(s)
 if(type==='zentrum')centre(s)
 else if(type==='stadthaus'||type==='saal')stadthaus(s)
 else if(type==='gemeinde'||type==='giebel')kirchgemeinde(s)
 else if(type==='hotel')hotel(s)
 else townhouse(s)
 // Hohlkehle unter der Traufe, Regenrohr und einzelne Schellen.
 if(type==='zentrum')return
 box(w/2,top-.205,.109,w,.174,.254,sand)
 box(w/2,top-.073,.184,w,.108,.37,granite)
 const u=.163,foot=at(u,.283)
 s.k.cyl(...s.p(u,(top+foot)/2,.26),.111,top-foot+.18,.111,0x544b43)
 for(let y=foot+.385;y<top-.12;y+=2.61)box(u,y,.221,.157,.062,.25,0x302d2a)
 s.k.wire(...s.p(u,top-.22,.26),...s.p(u,top-.016,1.29),.104,0x554c43)
}

export function streetLights({kit:k}){
 // Schlanke Seilleuchten über der Strassenachse. Die Aufhängepunkte
 // sitzen paarweise an der Flucht der beiden Häuserreihen.
 for(const [x,z,y] of [[139.4,-176.5,12.32],[168.3,-166.55,13.17],[195.1,-156.13,13.99],
   [237.52,-141.24,14.09]]){
   const dx=-.34,dz=.94
   for(const sign of [-1,1])k.wire(x,y,z,x+dx*sign*10.4,y+.683,z+dz*sign*10.4,.027,0x29272a)
   k.cyl(x,y-.082,z,.064,.206,.064,dark)
   k.ell(x,y-.213,z,.676,.176,.676,0x52524b)
   k.cyl(x,y-.279,z,.453,.057,.453,0xfff7d9,12)
 }
}
