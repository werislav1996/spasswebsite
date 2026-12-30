import {black,charcoal,slate,steel,white,paper,red} from '../druckbogen.js'
const blue=0x153455,brass=0xe7b961,stone=0xbfb5a0,wood=0xaa7946,glass=0x304657
const pi=Math.PI

// u entlang der Hausfront, v in den Strassenraum. Winkel in der XZ-Ebene.
function front(k,x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 const p=(u,y,v)=>[x+c*u+s*v,y,z+c*v-s*u]
 const box=(u,y,v,w,h,d,f,m=0,rx=0,rz=0)=>k.box(...p(u,y,v),w,h,d,f,m,rx,a,rz)
 const sign=(text,u,y,v,w,h,fg=paper,bg=blue)=>k.sign(text,...p(u,y,v),w,h,a,fg,bg)
 return {box,sign,p}
}

function clock(k,x,y,z,a,r,classic=false){
 const stamp=k.stamp('Uhr '+classic,1,(ctx,w,h)=>{
   ctx.translate(w/2,h/2)
   ctx.scale(w/2,h/2)
   const fill=(r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,pi*2);ctx.fill()}
   fill(1,classic?'#e4cc8c':'#222c32')
   fill(.95,classic?'#49201d':'#faf7e6')
   if(classic)fill(.68,'#91362d')
   for(let i=0;i<60;++i){
     ctx.fillStyle=classic?'#f1d68d':'#212225'
     const major=i%5===0
     ctx.fillRect(major?-.039:-.014,-.91,major?.078:.028,major?.216:.082)
     ctx.rotate(pi/30)
   }
   for(const [angle,l] of [[-.96,.51],[1.14,.74]]){
     ctx.save();ctx.rotate(angle)
     ctx.fillRect(-.04,-l,.08,l+.11);ctx.restore()
   }
   fill(.07,classic?'#e4cc8c':'#ce3026')
 },classic?320:144)
 k.poster(stamp,x,y,z,2*r,2*r,a)
}

function station(k,height,ground){
 // Das Empfangsgebäude und die beiden langen Perrondächer sind Originalflächen.
 // Eigene Glasfronten, Stahlstützen und Uhren geben den Flächen Tiefe.
 const fronts=[[-372.82,-233.73,-.18245,23.72],[-349.46,-229.42,1.3882,15.88],
   [-346.57,-245.07,pi-.024,25.96],[-372.53,-245.70,-1.595,11.95]]
 for(const [x,z,a,w] of fronts){
   const {box,sign}=front(k,x,z,a)
   const n=Math.round(w/3.1)
   for(let j=0;j<n;++j){
     const u=(j+.5)*w/n
     box(u,4.16,.056,1.54,1.72,.13,0x482b25)
     box(u,4.16,.127,1.32,1.53,.042,glass)
     box(u,3.369,.129,1.6,.078,.25,slate)
   }
   const start=x===-372.82?12.5:.28,end=w-.18
   box((start+end)/2,.28,.079,end-start,3.59,.19,glass)
   for(let i=0;i<=7;++i){
     const u=start+(end-start)*i/7
     box(u,.29,.19,.077,3.62,.12,black)
     if(i<7)box(u+(end-start)/14,.6,.187,(end-start)/7-.07,2.09,.024,0x85c6d2,8)
   }
   box((start+end)/2,2.04,.22,end-start,.2,.16,charcoal)
   box(w/2,5.55,.05,w,.18,.17,slate)
   if(a===-.18245 || a===1.3882){
     const slope=a===-.18245?.536:.531
     for(let i=0;i<3;i++){
       const u=(a===-.18245?w-9.67:3.78)+i*2.96
       box(u,7.94,-1.26,1.66,1.91,.18,charcoal,0,-slope)
       box(u,8.019,-1.159,1.37,1.63,.045,0x588498,0,-slope)
     }
     for(let i=0;i<=7;++i){
       const u=start+(end-start)*i/7
       if(i===2||i===3)box(u,.16,.28,.057,1.0,.089,steel)
       if(i<7)box(u+(end-start)/14,-.38,.21,(end-start)/7-.08,.063,.01,0x91af87,12)
     }
   }
   if(a===-.18245){
     sign('Reisezentrum',start+3.47,1.66,.23,5.48,.52,white,charcoal)
     box(6.5,.05,.099,1.43,3.02,.2,charcoal)
     box(6.6,.16,.21,1.2,2.79,.02,0x766b59,19)
     sign('Huttwil',6.6,2.9,.18,5.1,.87)
   }else sign('Huttwil',w*.5,1.58,.25,4.24,.66)
 }
 const rows=[[-385.5,-260.22,104.8],[-343.8,-245.0,62.98]]
 for(const [x,z,w] of rows){
   const {box,p,sign}=front(k,x,z,-.0244)
   box(w/2,2.28,0,w,.24,5.54,0xc19e71,19)
   for(const v of [-2.7,2.7])box(w/2,2.29,v,w,.33,.18,slate)
   const n=Math.floor(w/8)
   for(let i=0;i<n;++i){
     const u=(i+.5)*w/n,[X,,Z]=p(u,0,0),y=height(X,Z)
     k.cyl(X,(y+2.22)/2,Z,.34,2.28-y,.34,steel,6)
     box(u,2.10,0,.3,.23,5.21,charcoal)
     ground.post(X,Z,.17)
     for(const v of [-1.43,1.43])box(u,2.14,v,3.5,.043,.11,white,12)
     if(i%3===0){
       box(u+1.98,1.25,0,3.68,.68,.12,blue)
       sign('Huttwil',u+1.98,1.25,.071,3.34,.56)
       box(u+1.98,1.87,0,.1,.56,.12,steel)
       clock(k,...p(u-.95,1.52,.22),-.0244,.451)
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
   for(const v of [0,17.1]){
     const y=height(x,z+v)
     k.box(x,(y+5.96)*.5,z+v,.22,5.96-y,.22,slate,6)
     ground.post(x,z+v,.11)
   }
   k.box(x,5.9,z+8.55,.19,.25,17.4,steel,6)
   for(const v of [0,17.1])k.wire(x,4.61,z+v,x,5.88,z+(v?15.6:1.5),.08,slate)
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
 // Sockel, Seitenportal und die niedrige Stützmauer vor dem Kirchenschiff.
 box(-6.34,8.06,1.32,13.03,1.2,2.94,stone,5)
 box(5.42,8.06,1.34,5.88,1.26,2.95,stone,5)
 for(const u of [-8.32,5.81]){
   box(u,10.0,-.28,1.88,3.1,.57,zinc)
   box(u,9.97,.054,1.59,2.78,.15,0x704733,19)
   box(u,11.62,.24,2.33,.156,1.04,zinc)
 }
 for(const [u,w] of [[-8.04,10.35],[5.5,5.3]]){
    box(u,7.989,2.92,w,1.07,.34,stone,17)
    box(u,8.605,2.92,w+.16,.18,.46,0xd9ceb4,5)
    box(u,9.367,2.98,w,.064,.074,0x2a3d30)
    for(let j=.14;j<w;j+=.245)box(u-w/2+j,8.99,2.979,.034,.779,.052,charcoal)
    const rail=front(k,cx,cz,a)
    ground.block([[u-w/2,2.73],[u+w/2,2.73],[u+w/2,3.08],[u-w/2,3.08]].flatMap(([t,v])=>{
       const [x,,z]=rail.p(t,0,v);return [x,z]
    }))
 }
 // Südfassade der reformierten Kirche, nach ihrem eigenen schrägen Grundriss.
 for(const u of [-10.2,-6.42,5.99,8.16]){
   box(u,13.41,-.31,1.43,4.16,.18,0x675f52)
   box(u,13.42,-.2,1.21,4.06,.07,0x24343d)
   for(let j=0;j<5;j++)box(u,11.52+j*.82,-.131,1.21,.052,.08,steel)
   box(u,13.53,-.123,.063,4.27,.06,steel)
   box(u,11.38,-.2,1.56,.15,.36,stone)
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
   clock(k,...p(0,32.52,2.76),angle,1.72,true)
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
 k.poster(dial,...face.p(0,17.63,2.68),3.27,4.62,a)
 box(0,10.72,2.59,1.88,3.76,.16,zinc)
 box(0,10.67,2.71,1.58,3.52,.11,0x457169)
 box(0,10.63,2.787,.06,3.61,.07,charcoal)
 for(let j=0;j<8;j++)box(0,8.78-.177*j,3.04+.48*j,4.74,.24,.55,stone,5)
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
 k.cyl(x,y+1.18,z,.46,1.1,.46,stone,17)
 k.cyl(x,y+1.82,z,.69,.23,.69,stone)
 k.ell(x,y+2.09,z,.46,.46,.46,0x697960)
 for(let j=0;j<4;++j){
   const side=front(k,x,z,j*pi/2)
   side.box(0,y+1.42,.49,.06,.067,.62,brass)
   side.box(0,y+1.073,.81,.028,.73,.028,0x9cc9cb,12)
 }
}

// Geparkte Fahrzeuge stehen auf den markierten Feldern. Lackierung und
// Ausführung sind erfunden. Türen und Fahrwerk sind reine Aussendetails.
function car(k,height,ground,x,z,a,c,van=false){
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
   [215.89,-136.73,-.916,0x27313e],[213,-129.35,-.916,0xefe7d4,true],[229,-116.39,-.34,0x444d52]]){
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
 for(const [x,z,a,name] of [[-336.85,-229.6,-.07,'Bahnhofplatz'],[-321,-219.2,-.18,'Bahnhofstrasse'],
   [113,-181.3,pi-.32,'Marktgasse'],[217.5,-136.1,-.34,'Brunnenplatz']]){
   const y=height(x,z),{box,sign}=front(k,x,z,a)
   k.cyl(x,y+1.47,z,.082,3,.082,slate)
   ground.post(x,z,.066)
   box(0,y+2.88,0,2.02,.37,.078,white)
   sign(name,0,y+2.88,.044,1.96,.31)
   k.sign(name,x-.046*Math.sin(a),y+2.88,z-.046*Math.cos(a),1.96,.31,a+pi,paper,blue)
 }
 for(const [x,z,a] of [[-320,-229,-.22],[-336,-244,-.026],[-312,-244,-.026],[203,-160,-.12],[126,-153,-.32]]){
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
export function landmarks({kit,height,ground}){
 station(kit,height,ground)
 church(kit,height,ground)
 furniture(kit,height,ground)
}
