// Bernstrasse ab dem Occasionsplatz. Lage nach der amtlichen Vermessung
// und SWISSIMAGE 2024. Holzlaube, Hof und Heckendurchgang nach Juni 2023.
// Im Abschnitt ohne Strassenbilder sind die Ausbaudetails angenähert.
import {roofLimit} from './eaves.js'
import {site} from './platzmodell.js'
import {surface} from './werkhallen.js'
import {vehicle} from './platzleben.js'
import {paneMode} from './windowstyles.js'

export const dorfViews=[
 {address:'Bernstrasse 38',name:'Occasions-Park',wall:[-883.32,56.81,-879.2,52.4],
  photo:true,view:[-875.17,61.36,.072],pano:[47.111756,7.8357896,315]}
]
const holz=0x78482f,braun=0x543528,laden=0x843d2a,eisen=0x383e40,creme=0xe8ddbd,
 stein=0xb0a795,gruen=0x355241,grau=0x9ea5a3
const toene=new Map([[1441477,0xc0a481],[1441758,0xb59571],[1441755,0xdbcab3],
 [1441754,0xe9e4d5],[9082000,0xe2d7ba],[1441757,0xd1bca1],[502116458,0x725239],
 [9017100,0x805039],[9017207,0xe1e0d4]])
export const dorfTon=id=>toene.get(id)

// Die Strasse und das Trottoir werden später über die Vorplätze gelegt.
// Winkel und Knicke der Hofeinfahrten folgen den Enden der Gehwegringe.
export function dorfBoden(){
 const flaechen=[]
 function belag(surface,...ring){
   flaechen.push({type:surface==='garden'?'garden':'yard',surface,rings:[ring]})
 }
 belag('drive',-880.9,78.1,-877,82.5,-846.6,49.3,-851.2,45)
 belag('slabs',-885.9,57.82,-880.15,50.76,-875.3,55.74,-880.9,61.81)
 belag('garden',-883.8,84,-898.1,66.12,-913.4,79,-924.3,95.2,-932.4,118.75,-921.3,121.1,-897.2,97.6)
 belag('gravel',-998,148,-993.5,169.7,-990,169.9,-984.2,165.3,-983.8,157.8,-989.85,153.76)
 belag('slabs',-984,149.25,-981.08,154.91,-972.1,151.32,-965.33,148.69,-958.49,144.45,-963.88,138.97)
 belag('garden',-964,138.2,-956.08,135.11,-958,128.1,-967,132.54)
 belag('drive',-1318.42,393.52,-1311.9,395.66,-1302.28,402.75,-1305.76,407.08,-1311.16,400.85,-1321.54,396.19)
 belag('slabs',-1333,406.3,-1320.24,414.94,-1317.87,411.3,-1324.08,404.81,-1329.74,402.94)
 belag('gravel',-1345.64,431.7,-1338,433.4,-1329.6,442.78,-1326.07,436.23,-1334,430.77,-1341.9,426.1)
 belag('apron',-1361.2,466.9,-1356.83,470.11,-1345.6,460.19,-1354.13,451.29)
 belag('drive',-1390,486,-1378.8,476.79,-1370.93,484.3,-1361.6,472.43,-1373.13,458.82,-1391.16,475.15)
 belag('garden',-1380.27,471.94,-1388.08,479.07,-1380.38,487.46,-1371.63,480.93)
 belag('slabs',-1401,498.81,-1388.12,488.66,-1384.13,493.76,-1398.9,506.11)
 belag('gravel',-1425.5,518.22,-1420.42,527.9,-1405,510.2,-1401.1,496.93,-1411.22,505.42,-1417.23,509.95)
 belag('apron',-1365.77,489.5,-1352.73,477.52,-1346.42,484.07,-1357.8,495.82,-1368,498.2)
 belag('garden',-1382.3,506.31,-1368.7,497.24,-1360,507.1,-1375.9,519)
 belag('gravel',-1424,569,-1413.4,547.22,-1398.23,553,-1412,574,-1426.38,579)
 return flaechen
}

// Fenster mit aufgesetztem Futter, wechselnden Sprossen und echten Bretterläden.
// Der Sturz richtet sich auch bei einer halben Walmfläche nach der Traufe.
function fenster(w,u,y,width,h,farbe,key,offen=true){
 const top=Math.min(y+h,w.f.clear(u,width*.5+.046)-.21)
 if(!(top>y+.61)||u-width/2<.03||u+width/2>w.len-.03)return
 const b=top-y,m=y+b/2
 w.box(u,m,.087,width+.109,b+.11,.178,braun)
 w.box(u,m,.194,width,b,.067,creme)
 w.box(u,m,.235,width-.114,b-.12,.048,key%3?0x375463:0x52615d,paneMode(key,key%3))
 w.box(u,y-.052,.167,width+.236,.117,.33,stein,37)
 for(const side of [-1,1]){
   const x=offen?u+side*(width*.726+.087):u+side*width*.226
   const t=offen?.12:.303
   if(x<width*.22||x>w.len-width*.22||w.f.clear(x,.23)<top+.024)continue
   w.box(x,m,t,width*.431,b+.046,.123,farbe)
   for(let i=1;i<9;i++)w.box(x,y+b*i/9,t+.058,width*.346,.035,.041,braun)
 }
}
function laube(w,u,y,breite,tiefe,farbe){
 const {box,p,k}=w
 box(u,y,tiefe/2,breite,.197,tiefe,farbe)
 for(let j=-2;j<=2;j++){
   const x=u+j*(breite-.55)/4
   box(x,y-.17,tiefe*.505,.14,.202,tiefe+.14,braun)
   k.wire(...p(x,y-.92,.064),...p(x,y-.16,tiefe*.74),.11,farbe,'box')
 }
 for(const h of [.17,1.011])box(u,y+h,tiefe,breite+.046,.104,.136,braun)
 const n=Math.ceil(breite/.199)
 for(let i=0;i<n;i++)box(u-breite/2+(i+.5)*breite/n,y+.567,tiefe,breite/n-.022,.806,.094,
   i%4?farbe:0x956c50)
 for(const s of [-1,1]){
   box(u+s*breite/2,y+.546,tiefe*.5,.14,.956,tiefe,farbe)
   box(u+s*breite/2,y+1.011,tiefe*.5,.156,.106,tiefe+.131,braun)
 }
}

function bauernhaus(w,seitlich,stall,roofs){
 const {box,k,p}=w
 // Links der Ökonomieteil, rechts zwei Reihen über dem Sockel.
 const y=.183
 for(const [u,b,h,c] of [[10,.11,.34,stein],[14.15,2.5,.23,holz],[14.15,4.94,.18,braun]])
   box(u,b,.086,u===10?19.96:11.69,h,.26,c)
 for(let j=0;j<40;j++)box(.108+j*.193,3.382,.067,.196,6.689,.158,j%3?holz:0x865336)
 for(const x of [1.73,4.64]){
   box(x,1.935,.196,2.832,3.913,.177,braun)
   box(x,1.939,.309,2.662,3.715,.088,0x9f7554)
   for(const dx of [-.79,-.276,.276,.79])box(x+dx,2.82,.366,.422,.547,.052,0x364441,3)
   box(x,1.13,.364,2.59,.11,.071,braun)
 }
 for(const u of [1.1,4.1,7.2]){
   k.wire(...p(u-1.18,4.138,.185),...p(u+1.18,5.915,.185),.123,0xb68a61,'box')
   k.wire(...p(u+1.18,4.138,.185),...p(u-1.18,5.915,.185),.123,0xb68a61,'box')
 }
 w.door(9.511,1.285,braun)
 for(let i=0;i<5;i++){
   const u=9.29+i*2.305
   if(i)fenster(w,u,y+.537,1.192,1.437,laden,i+71)
   fenster(w,u,y+2.716,1.169,1.552,laden,i+57,i!==2)
 }
 for(const u of [10.39,13.8,17.29])fenster(w,u,y+5.286,1,1.195,laden,u*20,u!==10.39)
 laube(w,13.871,5.012,9.798,1.066,0x916a47)
 // Gebogene Untersicht unter dem gemessenen Walmdach.
 const arc=i=>[13.92+5.49*Math.sin(i*.5*Math.PI),5.416+2.722*Math.cos(i*.5*Math.PI),1.228]
 for(let j=-12;j<12;j++){
   const a=arc(j/12),b=arc((j+1)/12)
   k.wire(...p(...a),...p(...b),.147,holz,'box')
   if(j%3===0)box(a[0],a[1],.608,.133,.121,1.316,braun)
 }
 // Die Bretter der Ründe reichen vom Bogen bis zur Dachuntersicht.
 // Der First liegt etwas links der Mitte des Wohnteils.
 const breite=10.98/72
 for(let j=0;j<72;j++){
   const u=8.43+(j+.5)*breite
   const unten=5.416+2.722*Math.sqrt(1-((u-13.92)/5.49)**2)
   const oben=roofLimit(roofs,...w.at(u,1.221))
   if(Number.isFinite(oben)&&oben>unten)
     box(u,(unten+oben)/2,1.178,breite+.002,oben-unten+.052,.125,j%4?0xa87c55:0x936644,19)
 }
 for(const u of [8.43,19.41]){
   box(u,5.196,.641,.167,.472,1.385,braun)
   k.wire(...p(u,4.138,.096),...p(u,5.135,1.229),.143,holz,'box')
 }
 for(const [u,l] of [[2.139,1.222],[5.495,1.396],[8.48,1.386],[11.91,1.429]]){
   fenster(seitlich,u,.54,l,1.498,laden,Math.round(u*5))
   fenster(seitlich,u,2.971,l,1.54,laden,Math.round(u*13))
 }
 seitlich.box(7,2.472,.094,13.89,.174,.266,holz)
 stall.gate(3.232,4.052,0,holz)
 stall.door(7.854,1.27,braun)
}
function dorfhaus(id,w){
 const {box,base}=w
 const sockel=base(w.len/2)
 if(id===1441754){
   // Weisses Haus mit schmaler Fenstergruppe und Holzbrüstung.
   box(5.32,sockel+.139,.079,10.465,.394,.196,stein)
   w.door(5.25,1.29,eisen)
   w.panes(8.303,3.28,sockel+.92,1.186,3,0x485d61)
   w.panes(2.088,2.474,sockel+.98,1.126,2)
   w.panes(2.31,1.37,sockel+3.76,1.08,2)
   w.panes(7.22,4.558,sockel+2.974,2.134,3)
   laube(w,7.22,sockel+2.828,4.87,.995,0xa5673d)
   return
 }
 if(id===1441758){
   w.door(5.751,1.217,gruen)
   for(const u of [1.642,3.736,8.466])fenster(w,u,sockel+.743,1.255,1.43,gruen,u*18)
   for(const u of [2.02,4.6,7.1,9.79])fenster(w,u,sockel+3.45,1.382,1.396,gruen,u*10)
   for(const u of [4.23,7.42])fenster(w,u,sockel+6.256,1.254,1.29,braun,u*2)
   for(const h of [2.682,5.644])box(5.76,sockel+h,.098,11.51,.174,.265,holz)
   laube(w,5.8,sockel+5.787,6.595,1.114,holz)
   return
 }
 const gross=id===9082000
 const n=gross?6:3,rows=gross?3:2
 const fr=id===1441755?gruen:gross?0x812f32:0x41636c
 const door=1
 box(w.len/2,sockel+.095,.058,w.len-.02,.493,.203,stein,37)
 for(let i=0;i<n;i++){
   const u=(i+.5)*w.len/n
   for(let j=0;j<rows;j++){
     if(j===0&&i===door){
       w.door(u,1.337,fr)
       w.canopy(u,sockel+2.576,1.941,.892)
     }else fenster(w,u,sockel+.649+j*2.645,1.252,(gross&&j===2)?1.29:1.5,fr,i+7*j+id,(i+3*j+id)%7!==4)
   }
 }
 if(!gross)fenster(w,w.len/2,sockel+5.611,1.304,1.119,fr,7)
 if(gross)box(8.19,sockel+2.734,.146,16.343,.149,.32,creme)
}
export function dorfHaus(model,id,faces,roofs){
 if(!toene.has(id))return false
 const take=i=>{
   const f=faces[i]
   f.pitch=0
   return surface(model,id,f)
 }
 if(id===1441477)bauernhaus(take(3),take(4),take(1),roofs)
 else if(id===502116458||id===9017100){
   // Dunkle Bretterschöpfe an der Hecke und beim Holzlager.
   for(let i=0;i<faces.length;i++){
     const w=take(i)
     if(w.len<3.2)continue
     const y=w.base(w.len/2)
     for(let u=.27;u<w.len;u+=.433){
       const h=w.f.clear(u,.06)-y-.188
       if(h>1.1)w.box(u,y+h/2-.119,.044,.068,h+.24,.092,braun)
     }
     if(i===(id===9017100?0:1)){
       w.gate(w.len/2,Math.min(w.len-.62,3.96),0,holz)
       if(id===9017100)w.panes(w.len/2,2.12,y+3.61,1.097,2)
     }
   }
 }else if(id===9017207){
   const w=take(1)
   w.gate(4.6,5.2,0,gruen)
   w.panes(12.029,5.348,w.base(12)+1.046,1.433,4)
   w.door(16.426,1.309,gruen)
   w.panes(19.112,2.37,w.base(19)+1.041,1.327,2)
 }else dorfhaus(id,take(id===1441754?7:id===1441758?1:3))
 return true
}

function hof(model){
 const {kit:k,height,ground}=model
 const {box,rod,xy,rise,pt,block}=site(model,-982.21,149.56,.4786)
 // Die Badeplane steht auf dem ebenen Teil vor dem Wohnhaus.
 const x=19.29,z=4.54,y=rise(x,z)
 const ring=[]
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8,u=x+1.515*Math.sin(a),v=z+1.515*Math.cos(a)
   ring.push(...xy(u,v))
   if(i%2===0){
     rod([u,rise(u,v)-.075,v],[u,y+.924,v],.057,grau)
     k.cyl(...pt(u,y+.914,v),.089,.089,.089,creme)
   }
 }
 ground.block(ring)
 k.cyl(...pt(x,y+.305,z),3.01,1.124,3.01,0x18549d)
 k.cyl(...pt(x,y+.855,z),2.923,.082,2.923,0x258da3,45)
 for(let i=0;i<16;i++){
   const p=j=>[x+1.52*Math.sin(j*Math.PI/8),y+.929,z+1.52*Math.cos(j*Math.PI/8)]
   rod(p(i),p(i+1),.089,0xd1dbdb)
 }
 for(const d of [-.245,.245]){
   rod([x+d,rise(x+d,z+1.98),z+1.98],[x+d,y+1.186,z+1.477],.058,grau)
   rod([x+d,y+1.186,z+1.477],[x+d,y+.918,z+1.21],.061,grau)
 }
 for(let i=1;i<=3;i++)box(x,y+i*.247,z+1.963-i*.106,.531,.074,.163,creme)
 // Das Dreieck des Segels fällt zur Stange hin ab. Der Saum und beide
 // Maueranker bleiben auch beim Blick von der Seite sichtbar.
 const u=14.68,v=5.08
 k.cyl(...pt(u,1.03,v),.075,2.249,.075,grau)
 ground.post(...xy(u,v),.071)
 const A=[10.06,2.657,.37],B=[19.53,3.337,.294],C=[u,2.155,v]
 const at=(a,t)=>a.map((q,i)=>q+(C[i]-q)*t)
 for(let i=0;i<48;i++){
   const a=at(A,(i+.5)/48),b=at(B,(i+.5)/48)
   box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,b[0]-a[0],.057,.118,
     0xe5dcc2,0,.202,.072)
 }
 for(const a of [A,B]){
   rod(a,C,.045,creme)
   rod([a[0],a[1],0],a,.064,eisen)
 }
 // Hoftisch und zwei Bänke.
 for(const d of [-.81,0,.81]){
   const l=3.25+d,h=rise(13.5,l)+(d?.446:.791)
   box(13.5,h,l,2.789,.115,d?.388:.831,holz)
   for(const m of [12.462,14.538]){
     const t=rise(m,l)-.098
     box(m,(t+h)/2,l,.101,h-t,d?.213:.543,eisen)
   }
   block(13.5,l,2.789,d?.388:.831)
 }
 for(let j=0;j<4;j++){
   const q=site(model,-959.75-j*.81,-j*1.692+138,.468)
   q.box(0,.052,0,4.37,.25,1.137,j%2?0x68543b:0x594635)
   for(let l=0;l<7;l++)k.ell(...q.pt(l*.572-1.717,.27,0),.487,.37+.122*(l%3),.77,l%3?0x638243:0x52743c,32)
 }
 // Die Baumscheiben haben vier schmale Holzlatten, nicht nochmals
 // eine Krone. Die gemessenen Obstbäume stammen aus dem Baumlayer.
 for(const [X,Z] of [[-915.25,89.25],[-929.75,90.25],[-909.25,97.75],[-925.25,98.75],[-919.75,107.25],[-926.25,112.75]]){
   const h=height(X,Z)
   for(const i of [-1,1])for(const j of [-1,1])
     k.box(X+i*.409,h+.471,Z+j*.409,.083,1.19,.083,holz)
   for(const i of [-1,1]){
     k.box(X+i*.409,h+.964,Z,.074,.116,.94,0xab8052)
     k.box(X,h+.964,Z+i*.409,.897,.119,.067,0x95653f)
   }
 }
}
function reihe(model,x,z,X,Z,art,h){
 const {kit:k,height,ground,ways}=model
 const l=Math.hypot(X-x,Z-z),n=Math.ceil(l/(art==='hecke'?.85:art==='stahl'?3.68:2.365))
 const {pt,xy,box,rise,block}=site(model,x,z,Math.atan2(z-Z,X-x))
 const d=l/n
 for(let i=0;i<n;i++){
   const u=i*d,v=(i+1)*d,m=u+d/2,b=rise(m,0)
   if(['road','walk','path'].includes(ways.cover(...xy(m,0)))||ground.occupied(...xy(m,0),.05))continue
   if(art==='hecke'){
     const t=h+.109*Math.sin(37*m)
     box(m,b+t*.469,0,d+.043,t+.133,.731,0x435f2a,32)
     k.ell(...pt(m,b+t*.79,.02),1.114,t*.599,.855,i%3?0x618338:0x526e28,32)
     k.ell(...pt(m,b+t*.52,.29),.682,t*.78,.464,i%5?0x55732c:0x6d8a34,32)
     block(m,0,d,.752)
   }else{
     const color=art==='holz'?0x958065:art==='stahl'?0x939da2:grau
     for(const w of i===n-1?[u,v]:[u])box(w,rise(w,0)+h*.415,0,.106,h+.239,.123,color)
     const latte=(f,r,c)=>k.wire(...pt(u,rise(u,0)+f*h,.05),...pt(v,rise(v,0)+f*h,.05),r,c,'box')
     if(art==='stahl'){
       latte(.645,.178,grau)
       latte(.88,.146,0xbac0bf)
     }else for(const t of art==='holz'?[.383,.869]:[.29,.613,.955])latte(t,art==='holz'?.099:.031,color)
     block(m,0,d,.113)
   }
 }
}

function baum(model,x,z,h,dunkel=false){
 const {kit:k,height,ground}=model,y=height(x,z)
 if(ground.occupied(x,z,.34))return
 k.cyl(x,y+.215*h,z,h*.045,h*.49,h*.044,0x564333)
 ground.post(x,z,h*.026)
 for(let i=0;i<5;i++){
   const t=i*2.513,q=x+Math.sin(t)*h*.156,r=z+Math.cos(t)*h*.166,b=y+h*(.571+i*.057)
   k.wire(x,y+h*.274,z,q,b,r,h*.019,braun)
   k.ell(q,b,r,h*.456,h*.5,h*.42,
     (dunkel?[0x453332,0x523533,0x6c3933]:[0x557142,0x6e8c43,0x3e5934])[i%3],32)
 }
}
function ausfahrt(model){
 const {kit:k,ground,height}=model
 // Leitplanke auf der Bachseite. Beim Abzweig endet sie vor der Brücke.
 for(const [x,z,X,Z] of [[-1429.08,549,-1432.77,570],[-1432.77,570,-1435.8,608],[-1435.8,608,-1439.88,627],[-1439.88,627,-1443.88,637]])
   reihe(model,x,z,X,Z,'stahl',.739)
 for(const [x,z] of [[-1441,591],[-1445,609],[-1448.7,621],[-1449,631]]){
   baum(model,x,z,6.21)
 }
 const platz=site(model,-1411,568.28,-.21)
 for(const [u,v,a] of [[-6,.07,.294],[-3.25,.226,.23],[-.48,.367,.263],[2.7,.28,.332],[5.76,.328,.386]])
   vehicle(model,...platz.xy(u,v),1.571-a,Math.round(15+u),2)
 for(const [i,ton] of [0xeee4cb,0x9e2e39,0x393e43].entries()){
   const [x,z]=platz.xy(i*2.715-3.36,5.72)
   const y=height(x,z)
   k.cyl(x,y+3.089,z,.089,6.337,.089,grau)
   k.box(x+.549,y+4.135,z,1.012,3.15,.049,ton,0,0,-.03,.049)
   k.box(x+.572,y+3.044,z,.989,.153,.067,i===0?laden:creme)
   ground.post(x,z,.077)
 }
}
export function schwarzenbach(model){
 const {kit:k,height}=model
 hof(model)
 reihe(model,-883.1,84.83,-910,110.42,'holz',1.127)
 reihe(model,-910,110.42,-927.34,123.77,'holz',1.127)
 reihe(model,-958.23,144.52,-954.38,135.4,'draht',1.14)
 reihe(model,-956.47,135.87,-962.43,125.23,'draht',1.24)
 // Hohe Buchenhecke, Lücke beim Bretterschopf und die Einfahrt
 // vor der Steinmauer. Die Strassenseite bleibt als Gehweg frei.
 reihe(model,-1306.55,402.18,-1327.65,433.29,'hecke',2.287)
 reihe(model,-1333.08,441.03,-1336.13,445.22,'hecke',1.865)
 baum(model,-1329.91,424.08,9.32,true)
 baum(model,-1326.46,416.3,6.38)
 baum(model,-1341.19,433.4,5.99)
 baum(model,-1363.73,451.32,6.42)
 reihe(model,-1379.67,483.74,-1371.57,476.86,'hecke',1.049)
 reihe(model,-1381.62,508.046,-1374.56,501.943,'holz',.943)
 reihe(model,-1374.56,501.943,-1367.55,505.612,'hecke',1.006)
 baum(model,-1374.68,508.53,4.71)
 for(const [x,z,a,n] of [[-1365.3,466.9,2.192,2],[-1371.19,468.42,2.194,3],[-1408.55,505.38,2.356,1],[-1417.23,512.95,2.18,0]])
   vehicle(model,x,z,a,11+n,n)
 // Blumen an der niedrigen Einfassung. Dem Verlauf des Trottoirs folgen.
 const wall=site(model,-1351.03,461.8,.795)
 for(let i=0;i<13;i++){
   const u=.02+i*.764,v=-.09*Math.pow(i*.22,2)
   const [x,z]=wall.xy(u,v)
   if(model.ways.cover(x,z)==='walk'||model.ground.occupied(x,z,.12))continue
   const y=height(x,z)
   wall.box(u,wall.rise(u,v)+.191,v,.766,.544,.396,i%2?stein:0x928679,37)
   k.ell(x,y+.492,z,.77,.401,.479,0x49613b,32)
   k.ell(x,y+.687,z,.379,.22,.333,i%4?0xba4939:0xe9cf98)
   wall.block(u,v,.756,.394)
 }
 ausfahrt(model)
}
