import {bushof} from './bushof.js'
import {mittelperron} from './mittelperron.js'
import {perronweg} from './perronweg.js'
import {vehicle} from './platzleben.js'
import {blooms} from './fronts.js'
import {churchPoint} from './sidewalks.js'
import {reception} from './station.js'
import {black,charcoal,slate,steel,white,paper,red} from '../druckbogen.js'
const blue=0x153455,brass=0xe7b961,stone=0xbfb5a0,wood=0xaa7946
const pi=Math.PI

// u entlang der Hausfront, v in den Strassenraum. Winkel in der XZ-Ebene.
function front(k,x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 const p=(u,y,v)=>[x+c*u+s*v,y,z+c*v-s*u]
 const box=(u,y,v,w,h,d,f,m=0,rx=0,rz=0)=>k.box(...p(u,y,v),w,h,d,f,m,rx,a,rz)
 const sign=(text,u,y,v,w,h,fg=paper,bg=blue)=>k.sign(text,...p(u,y,v),w,h,a,fg,bg)
 return {box,sign,p}
}

// Das Zifferblatt ist ein Druck auf einer massiven Scheibe. Beide
// Perronseiten zeigen dieselbe Uhrzeit. Nur die Turmuhr sitzt an der Wand.
function clockFace(k,x,y,z,a,r,classic){
 const {box,p}=front(k,x,z,a)
 const face=classic?0x49201d:paper,ink=classic?brass:black
 const disk=(u,v,depth,d,thickness,color,mode=0)=>
   k.cyl(...p(u,y+v,depth),d,thickness,d,color,mode,pi/2,a)
 const stamp=k.stamp(classic?'Turmuhr':'Perronuhr',1,(ctx,w,h)=>{
   ctx.translate(w/2,h/2)
   ctx.scale(w/2,h/2)
   const fill=(radius,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,radius,0,pi*2);ctx.fill()}
   fill(1,classic?'#49201d':'#faf7e6')
   if(classic)fill(.68,'#91362d')
   for(let i=0;i<60;++i){
     ctx.fillStyle=classic?'#f1d68d':'#212225'
     const major=i%5===0
     ctx.fillRect(major?-.039:-.014,-.954,major?.078:.028,major?.216:.082)
     ctx.rotate(pi/30)
   }
 },classic?320:196)
 // Der umlaufende Falz verdeckt den Spalt zwischen dem runden Druck
 // und der facettierten Trägerscheibe, auch im seitlichen Blick.
 disk(0,0,-.026*r,1.964*r,.064*r,charcoal)
 disk(0,0,.005*r,1.874*r,.038*r,face)
 k.poster(stamp,...p(0,y,.031*r),1.826*r,1.826*r,a)
 const count=32,step=2*pi/count,lip=classic?brass:0x343d42
 const w=2*r*Math.tan(step/2)
 for(let i=0;i<count;i++){
   const t=step*i
   box(r*.954*Math.sin(t),y+r*.954*Math.cos(t),.043*r,w,.094*r,.154*r,lip,0,0,-t)
   if(!classic&&i%8===4)disk(.953*r*Math.sin(t),.953*r*Math.cos(t),.121*r,.043*r,.016*r,steel)
 }
 // Die Zeiger liegen getrennt auf der Achse, die Spitze des Sekunden-
 // zeigers läuft auf dem inneren Rand der Minutenstriche.
 const hand=(t,length,tail,width,depth,tint)=>{
   const offset=(length-tail)*r/2
   box(offset*Math.sin(t),y+offset*Math.cos(t),depth*r,width*r,(length+tail)*r,.015*r,tint,0,0,-t)
 }
 hand(2*pi*(10+11/60)/12,.52,.109,.086,.049,ink)
 hand(2*pi*11/60,.778,.14,.064,.067,ink)
 if(!classic){
   const t=2*pi*23/60
   hand(t,.703,.189,.022,.083,red)
   disk(.703*r*Math.sin(t),.703*r*Math.cos(t),.083*r,.139*r,.017*r,red)
 }
 disk(0,0,.067*r,.139*r,.092*r,classic?brass:red)
 disk(0,0,.116*r,.054*r,.011*r,classic?charcoal:steel)
}

function platformClock(k,x,z,a){
 const {box,p}=front(k,x,z,a)
 const y=1.52,r=.451
 // Zweiteiliges Metallgehäuse, mit einer umlaufenden Fuge im Mittelteil.
 k.cyl(...p(0,y,0),2*r,.168,2*r,0x717981,0,pi/2,a)
 k.cyl(...p(0,y,0),2*r+.008,.025,2*r+.008,charcoal,0,pi/2,a)
 for(const side of [-1,1]){
   k.cyl(...p(0,y,side*.073),2*r+.004,.023,2*r+.004,slate,0,pi/2,a)
   clockFace(k,...p(0,y,side*.094),side>0?a:a+pi,r,false)
 }
 // Die Anschlussplatte greift in die Schalung. Hals und Schelle
 // überlappen den Gehäuserand und bilden ein durchgehendes Auflager.
 box(0,2.155,0,.302,.049,.258,charcoal)
 box(0,2.049,0,.087,.191,.116,steel)
 box(0,1.973,0,.159,.069,.149,slate)
 for(const u of [-.108,.108])for(const v of [-.084,.084])
   k.cyl(...p(u,2.126,v),.029,.023,.029,steel)
}

function platformName(k,x,z,a){
 const {box,p}=front(k,x,z,a)
 box(0,1.25,0,3.68,.689,.131,slate)
 for(const side of [-1,1]){
   box(0,1.25,side*.064,3.627,.638,.032,blue)
   k.sign('Huttwil',...p(0,1.25,side*.086),3.34,.56,side>0?a:a+pi,paper,blue)
   box(0,1.25+side*.333,0,3.69,.034,.169,0x979ea0)
   const u=side*1.108
   box(u,1.871,0,.071,.607,.087,steel)
   box(u,1.617,0,.152,.067,.124,charcoal)
   box(u,2.148,0,.183,.052,.146,slate)
 }
}

function station(k,height,ground){
 reception(k,height,ground,front)
 const rows=[[-385.5,-260.22,104.8],[-343.8,-245.0,62.98]]
 for(const [x,z,w] of rows){
   const a=-.0244,{box,p}=front(k,x,z,a)
   box(w/2,2.28,0,w,.24,5.54,0xc19e71,19)
   for(const v of [-2.7,2.7])box(w/2,2.29,v,w,.33,.18,slate)
   const n=Math.floor(w/8)
   for(let i=0;i<n;++i){
     const u=(i+.5)*w/n,[X,,Z]=p(u,0,0),y=height(X,Z)
     // Im Treppenauge und über der Mittelrampe trägt ein Stützenpaar
     // auf den beiden Wangen den Querträger (mittelperron.js).
     if(!(x< -360&&((i>=2&&i<=6)||i===8))){
       k.cyl(X,(y+2.22)/2,Z,.34,2.28-y,.34,steel,6)
       ground.post(X,Z,.17)
     }
     box(u,2.10,0,.3,.23,5.21,charcoal)
     for(const v of [-1.43,1.43]){
       box(u,2.111,v,3.58,.109,.183,slate)
       box(u,2.047,v,3.502,.047,.134,white,12)
     }
     if(i%3===0){
       const [nx,,nz]=p(u+1.98,0,0),[cx,,cz]=p(u-.95,0,.22)
       platformName(k,nx,nz,a)
       platformClock(k,cx,cz,a)
     }
   }
 }
 for(const [x,z] of [[-415,-247],[-406,-246.75],[-396,-246.53],[-429,-247.5]]){
   k.box(x,.73,z,8.7,.18,3.12,steel,0,0,-.022)
   for(const t of [-2.9,2.9]){
     const y=height(x+t,z)
     k.box(x+t,(.74+y)*.5,z,.12,.74-y,.12,slate)
     ground.post(x+t,z,.06)
   }
 }
 for(let x=-421;x<-150;x+=44){
   const z=-265.9+.021*(x+421)
   for(const v of [0,16.64]){
     const y=height(x,z+v)
     k.box(x,(y+5.96)*.5,z+v,.22,5.96-y,.22,slate,6)
     ground.post(x,z+v,.11)
   }
   k.box(x,5.9,z+8.32,.19,.25,16.94,steel,6)
   for(const v of [0,16.64])k.wire(x,4.61,z+v,x,5.88,z+(v?15.14:1.5),.08,slate)
   if(x<-170)for(const v of [1.6,11.9,15.4]){
     k.wire(x,5.9,z+v,x,4.15,z+v,.042,charcoal)
     k.wire(x,4.15,z+v,x+44,4.15,z+v+.924,.026,charcoal)
   }
 }
}

function church(k,height,ground){
 const a=.081,cx=213.736,cz=-161.187
 const {box}=front(k,cx,cz,a)
 const zinc=0x66645d
 // Der Kirchhof über der Marktgasse schliesst an die beiden Treppen an.
 // Die Mauer läuft der Strassenkante entlang. Die Kirche steht schräg dazu.
 const [mx,mz]=churchPoint(0,0),wall=front(k,mx,mz,-.3491)
 wall.box(13.765,8.094,-.064,22.47,1.49,.246,0x978c7e,37)
 wall.box(13.765,8.86,-.024,22.61,.145,.346,0xd9ceb4)
 wall.box(13.765,9.625,0,22.49,.062,.065,0x273438)
 for(let i=0;i<=111;i++)wall.box(2.53+i*22.47/111,9.26,0,i%6?.031:.067,.75,.04,charcoal)
 ground.block([churchPoint(2.53,-.16),churchPoint(25,-.16),churchPoint(25,.12),churchPoint(2.53,.12)].flat())
 // Rundbogenfenster aus Sandstein und dunklem Sprossenglas.
 const stain=k.stamp('Kirchenschiff',.395,(c,w,h)=>{
   const half=w/2,cy=w*.52
   for(const [t,col] of [[.48,'#897761'],[.41,'#b3a48a'],[.38,'#1c2426'],[.35,'#38434a']]){
     c.beginPath();c.moveTo(half-w*t,h)
     c.arc(half,cy,w*t,pi,2*pi);c.lineTo(half+w*t,h);c.closePath()
     c.fillStyle=col;c.fill()
   }
   c.clip();c.fillStyle='#929185'
   for(let i=1;i<9;i++)c.fillRect(w*i/9,0,2,h)
   for(let i=1;i<16;i++)c.fillRect(0,i*h/16,w,i===3||i===9?5:2)
 },368)
 const nave=front(k,cx,cz,a)
 for(const u of [-10.66,-5.02,5.84]){
   const shift=u>0?-.48:-.88
   k.poster(stain,...nave.p(u,13.54,shift),1.94,4.86,a)
   box(u,11.12,shift,1.89,.174,.49,stone)
   box(u,15.0,shift,2.02,.128,.33,stone)
 }
 for(const u of [-7.8,7.96]){
   box(u,10.025,-.94,1.87,2.73,1.17,zinc)
   box(u,10.09,-.322,1.61,2.503,.09,0x704733,19)
   box(u,11.38,-.22,2.31,.183,.86,0xcdb99d)
   box(u,10.12,-.26,.052,2.49,.06,0x453527)
   box(u+.215,9.95,-.23,.042,.314,.142,brass)
 }
 for(const [u,w] of [[-7.67,10.72],[5.17,5.25]]){
    box(u,16.34,-.68,w,.24,.78,stone)
    box(u,16.58,-.486,w,.16,1.14,0xada08b)
    box(u,9.165,-.96,w,.604,1.11,stone,37)
 }
 for(let i=0;i<4;i++){
   const angle=a+i*pi/2,{box:B,p}=front(k,cx,cz,angle)
   for(const y of [13.19,21.24,28.52,33.97])B(0,y,2.51,5.4,.16,.36,zinc)
   for(const u of [-.63,.63]){
     B(u,26.62,2.55,1.02,2.16,.17,0x383634)
     for(let j=0;j<8;++j)B(u,25.66+j*.258,2.67,.98,.065,.11,0x756c60)
     k.cyl(...p(u,27.69,2.57),1.02,.16,1.02,charcoal,0,pi/2,angle)
   }
   B(0,29.59,2.57,.82,1.35,.18,0x454543)
   B(0,29,2.63,1.14,.145,.26,stone)
   // Zwischen Fenstersturz (30,265) und Dachansatz (33,04).
   const centre=31.65,radius=1.286
   k.cyl(...p(0,centre,2.526),2*radius,.508,2*radius,zinc,0,pi/2,angle)
   clockFace(k,...p(0,centre,2.791),angle,radius,true)
   for(const side of [-1,1])B(2.35*side,22,2.54,.135,22.55,.16,stone)
 }
 // Sonnenuhr und Portal sind bewusst als eigene Druckgrafik ausgearbeitet.
 const dial=k.stamp('Sonnenuhr',.84,(ctx,w,h)=>{
   ctx.strokeStyle='#655543';ctx.fillStyle='#c9994f';ctx.lineWidth=2
   for(let j=-5;j<=5;j++){
     ctx.beginPath();ctx.moveTo(w*.5,h*.12);ctx.lineTo(w*(.5+j*.084),h*(.96-j*j*.017));ctx.stroke()
   }
   ctx.beginPath();ctx.arc(w*.5,.12*h,w*.117,0,pi*2);ctx.fill();ctx.stroke()
 },210)
 const face=front(k,cx,cz,a)
 box(0,17.63,2.514,3.38,4.733,.311,0xe4cfaa)
 k.poster(dial,...face.p(0,17.63,2.68),3.27,4.62,a)
 k.wire(...face.p(0,19.376,2.695),...face.p(.066,18.781,3.478),.043,slate)
 const relief=k.stamp('Turmnische',.69,(c,w,h)=>{
   const r=w*.45
   c.fillStyle='#786956';c.beginPath()
   c.moveTo(.05*w,h);c.arc(w*.5,h*.39,r,pi,2*pi)
   c.lineTo(.95*w,h);c.fill();c.clip()
   c.fillStyle='#ac9e85';c.fillRect(.09*w,.12*h,.82*w,.88*h)
   for(const [x,y,size] of [[.28,.47,.81],[.51,.34,1.04],[.71,.5,.73]]){
     c.save();c.translate(x*w,y*h);c.scale(size,size)
     c.fillStyle='#d7c8ab';c.strokeStyle='#675844';c.lineWidth=3
     c.beginPath();c.arc(0,0,w*.083,0,pi*2);c.fill();c.stroke()
     c.beginPath();c.moveTo(-w*.091,h*.08);c.lineTo(-w*.14,h*.545)
     c.lineTo(w*.151,h*.545);c.lineTo(w*.069,h*.061);c.closePath();c.fill();c.stroke()
     c.beginPath();c.moveTo(-w*.098,h*.15);c.lineTo(w*.071,h*.317);c.stroke();c.restore()
   }
 },268)
 box(0,10.66,2.546,2.593,3.16,.316,0xcabb9f)
 k.poster(relief,...face.p(0,10.66,2.721),2.3,3.16,a)
 for(const u of [-1.48,1.48]){
   box(u,10.43,2.644,.31,2.92,.363,stone,37)
   box(u,11.47,2.649,.52,.196,.449,0xc7bba2)
 }
 box(0,12.33,2.63,3.75,.23,.47,stone)
 box(0,9.38,2.718,3.36,.77,.465,0xb3a589,37)
 // Profil zwischen dem gemessenen Dachansatz und der Spitze (46,11 m).
 const profile=[[33.04,3.85],[33.46,3.42],[34.1,3.12],[35.2,2.52],[36.15,2.17],
    [36.4,2.34],[36.65,2.03],[37.45,2.28],[38.65,2.78],[39.4,2.73],
    [40.2,2.52],[41.06,1.91],[41.95,1.12],[42.68,.53],[43.72,.22],[44.46,.10]]
 for(let i=1;i<profile.length;i++){
   const [y0,r0]=profile[i-1],[y1,r1]=profile[i]
   for(let j=0;j<16;j++){
     const angle=j*pi/8,ring=front(k,cx,cz,angle)
     ring.box(0,(y0+y1)/2,(r0+r1)*.5,Math.max(r0,r1)*.405,Math.hypot(y1-y0,r1-r0)+.035,.091,
       i%2?0x3b4943:0x42564e,0,Math.atan2(r1-r0,y1-y0))
   }
 }
 k.cyl(cx,45.07,cz,.095,1.95,.095,brass)
 k.ell(cx,44.52,cz,.57,.57,.57,brass)
 k.box(cx,45.73,cz,.92,.064,.064,brass)
 // Achteckiger Brunnen, SWISSIMAGE vom Brunnenplatz.
 const x=203.96,z=-140.56,y=height(x,z)
 ground.post(x,z,2.29)
 for(let j=0;j<8;++j){
   const angle=j*pi/4+.145,edge=front(k,x,z,angle)
   edge.box(0,y+.14,2,1.91,.39,.63,stone,5)
   edge.box(0,y+.51,2,1.77,.58,.25,0xb6aa92)
   edge.box(0,y+.825,2,1.9,.145,.43,0xe2d5bd)
 }
 k.cyl(x,y+.665,z,3.94,.12,3.94,0x47807c)
 // Polygonaler Brunnenschaft, Messingrohre, Wasserspiegel und Blumenkorb.
 k.cyl(x,y+2.13,z,.642,2.97,.642,0xb2a692,37)
 k.cyl(x,y+3.53,z,.87,.175,.87,stone)
 k.cyl(x,y+3.77,z,.673,.34,.673,0xad9f8a)
 k.ell(x,y+4.052,z,.453,.46,.453,0x7f8987)
 k.cyl(x,y+4.55,z,.057,1.29,.057,0x514a40)
 k.box(x,y+4.96,z,.794,.057,.057,0x5b5244)
 for(let j=0;j<8;++j){
   const angle=j*pi/4,side=front(k,x,z,angle)
   side.box(0,y+1.037,.814,.72,.235,.269,0x694a37,19)
   k.poster(blooms(k,j%3===0),...side.p(0,y+1.24,.946),.86,.416,angle)
   if(j%2===0){
     k.cyl(...side.p(0,y+1.84,.38),.192,.134,.192,brass,0,pi/2,angle)
     k.cyl(...side.p(0,y+1.84,.812),.06,.981,.06,brass,0,pi/2,angle)
     side.box(0,y+1.255,1.294,.024,1.142,.029,0xa5d0d4,12)
   }
 }

}

// Geparkte Fahrzeuge stehen auf den markierten Feldern. Lackierung und
// Ausführung sind erfunden. Türen und Fahrwerk sind reine Aussendetails.
export function car(k,height,ground,x,z,a,c,van=false){
 const {p,box}=front(k,x,z,a),y=height(x,z)
 const frame=van?1.1:.84
 box(0,y+.34,0,4.04,.24,1.69,black)
 box(0,y+.6,0,4.26,.48,1.78,c)
 box(-.18,y+.903,0,3.07,.18,1.76,c)
 box(-.27,y+.98+frame*.26,0,2.78,frame*.62,1.655,0x283942)
 box(-.25,y+.97+frame*.61,0,2.78,.105,1.69,c)
 for(const side of [-1,1]){
   const v=side*.831
   for(const u of [-1.6,-.28,1.06])box(u,y+.977+frame*.29,v,.097,frame*.61,.057,c)
   for(const u of [-1.34,1.32]){
      k.cyl(...p(u,y+.32,v),.655,.167,.655,black,0,pi/2,a)
      k.cyl(...p(u,y+.32,v*1.114),.377,.045,.377,steel,6,pi/2,a)
      k.cyl(...p(u,y+.32,v*1.144),.169,.036,.169,slate,6,pi/2,a)
   }
   for(const u of [-1.18,.027])box(u,y+.786,side*.895,.222,.044,.04,steel)
   box(1.05,y+1.011,side*.996,.196,.145,.24,c)
   box(side*2.137,y+.406,0,.058,.184,1.688,charcoal)
   box(side*2.171,y+.545,0,.019,.116,.58,paper)
   for(const t of [-.66,.66])box(side*2.14,y+.697,t,.079,.165,.375,side>0?0xf8e8bf:red,12)
 }
 const corners=[[-2.17,-.91],[2.17,-.91],[2.17,.91],[-2.17,.91]]
 ground.block(corners.flatMap(([u,v])=>{const [x,,z]=p(u,0,v);return [x,z]}))
}
function furniture(k,height,ground){
 for(const args of [[-363.2,-228.7,-.17,0xbdb8ac],[-380.65,-243.15,1.56,0x324352],
   [-316.9,-219.92,-.26,0xe3dac8],[-325.58,-199.51,-.16,0x813e32],
   [-197.9,-193.7,-.176,0x474845],[-183.95,-191.63,-.16,0x88412f],[-153,-188.46,-.108,0xb5b3ab],
   [-80.5,-180.1,.085,0xdfdbce],[-26.52,-184.26,.06,0x355051],[-2.6,-186.1,.07,0xb34236],
   [138.4,-141.6,-1.31,0x5c6562],[152.6,-136.3,-1.31,0x334455],[189.28,-134.7,-.89,0xa73429],
   [215.89,-136.73,-.916,0x27313e],[213,-129.35,-.916,0xefe7d4,true]]){
   car(k,height,ground,...args)
 }
 // Beleuchtung und Tafeln bleiben einzeln an das Geländemodell gebunden.
 for(const [x,z] of [[-382,-234],[-373,-219],[-310,-215.6],[-246,-204],[-192,-194],
   [-126,-188],[-81,-189.6],[-18,-194.5],[29,-198.6],[103,-178],[122,-173.6],[191,-145.5],[213,-128],[251,-144]]){
   const y=height(x,z)
   ground.post(x,z,.088)
   k.cyl(x,y+2.77,z,.12,5.54,.12,slate,6)
   k.cyl(x,y+.41,z,.23,.85,.23,charcoal)
   k.cyl(x,y+5.46,z,.55,.235,.55,paper,12)
   k.cyl(x,y+5.65,z,.81,.165,.81,charcoal)
 }
 for(const [x,z,a,name] of [[-335.97,-226.11,-.16,'Bahnhofplatz'],[-321,-219.2,-.18,'Bahnhofstrasse'],
   [113,-181.3,pi-.32,'Marktgasse'],[217.5,-136.1,-.34,'Brunnenplatz']]){
   const y=height(x,z),{box,sign}=front(k,x,z,a)
   k.cyl(x,y+1.47,z,.082,3,.082,slate)
   ground.post(x,z,.066)
   box(0,y+2.88,0,2.02,.37,.078,white)
   sign(name,0,y+2.88,.044,1.96,.31)
   k.sign(name,x-.046*Math.sin(a),y+2.88,z-.046*Math.cos(a),1.96,.31,a+pi,paper,blue)
 }
 for(const [x,z,a] of [[-318.75,-227.9,-.22],[-306.66,-243.772,-.0244],[-314.4,-243.6,-.0244],[204.8,-160,-.3491],[126,-153,-.32]]){
   const y=height(x,z),{box,p}=front(k,x,z,a)
   for(let j=-2;j<=2;j++)box(0,y+.49,j*.118,2.16,.064,.10,wood,19)
   for(let j=0;j<3;j++)box(0,y+.71+.13*j,-.289,2.16,.107,.066,wood,19)
   for(const u of [-.78,.78]){
     box(u,y+.2,0,.08,.54,.5,charcoal)
     box(u,y+.716,-.31,.078,.61,.08,charcoal)
   }
   ground.block([[-1.08,-.33],[1.08,-.33],[1.08,.28],[-1.08,.28]].flatMap(([u,v])=>{
     const [x,,z]=p(u,0,v)
     return [x,z]
   }))
 }
}
export function landmarks(model){
 const {kit,height,ground}=model
 station(kit,height,ground)
 perronweg(model)
 mittelperron(model)
 bushof(model)
 church(kit,height,ground)
 furniture(kit,height,ground)
 // Das letzte Längsparkfeld am Brunnenplatz misst quer nur 1,77 m.
 // Kompaktwagen parallel zur Markierung, mit Abstand zur AV-Fahrbahn.
 vehicle(model,228.80,-116.89,-Math.atan2(5.1,14.5),10,3)
}
