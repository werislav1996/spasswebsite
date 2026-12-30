import {byCourt} from './tennisplatz.js'
// Westliche Quartiere. Gartenwege, Mauerfluchten, Kleinbauten und
// Beete nach SWISSIMAGE 2024. Pflanzung, Jahreszeit und Möbel frei.
// Alle Stützpunkte im selben Meterkoordinatensystem wie die Häuser.
const tau=Math.PI*2
function frame(x,z,dx,dz){
 const a=Math.atan2(dz,dx),c=Math.cos(a),s=Math.sin(a)
 const at=(u,v)=>[x+c*u-s*v,z+c*v+s*u]
 const rect=(u,v,x,z)=>[...at(u,v),...at(x,v),...at(x,z),...at(u,z)]
 return {at,rect,yaw:-a}
}
const rail=frame(-1008.06,1.20,-21.68,11.96)
const fir=frame(-1150.77,-498.89,9.47,3.39)
const garden=frame(-1593.24,-37.77,3.25,.35)
const orchard=frame(-1526.91,-127.24,2.06,-1.48)
const garage=frame(-1121.26,-404.51,-.05,12.36)

export function westGround(){
 const yard=(ring,surface='slabs')=>({type:'yard',surface,rings:[ring]})
 const lawn=ring=>({type:'garden',rings:[ring]})
 return [
   yard([-1356.48,-4,-1352,-1.9,-1349,-2.6,-1333,-9,-1331,-6,-1331,0,-1333,2,-1355,12,-1359,14,-1357,6,-1356,0],'drive'),
   // Nach Fertigstellung der Ersatzbauten sind die Baupisten im
   // Luftbild verschwunden. Zugang und Rasen an der Silostrasse 9.
   lawn(rail.rect(-6.673,-22.412,30.423,3.131)),
   yard(rail.rect(-.396,-.431,25.274,.697),'gravel'),
   yard(rail.rect(10.379,.052,30.54,2.725)),
   yard(rail.rect(24.79,-12.74,30.44,2.966),'drive'),
   yard(rail.rect(23.8,-18.76,25.607,-.364),'gravel'),
   yard(rail.rect(1.067,-17.885,24.937,-14.95)),
   yard(rail.rect(19.896,-27.139,31.336,-22.412),'drive'),
   lawn(fir.rect(-1,-12.918,12.268,5.8)),
   yard(fir.rect(.22,.086,9.771,3.154)),
   yard(fir.rect(1.924,-12.346,13.24,-8.52)),
   yard(fir.rect(10.027,-10.35,14.117,2.3),'drive'),
   yard(garage.rect(-.156,-.027,12.382,6.047),'drive'),
   // Beim Mühlenbach stehen die schmalen Beete quer zum Kiesweg.
   yard(garden.rect(-3.451,-.046,6.553,.82),'gravel'),
   yard(garden.rect(5.832,-6.92,6.619,.628),'gravel'),
   yard(orchard.rect(.01,.136,2.67,12.221),'gravel'),
   yard(orchard.rect(-1.373,11.267,17.258,12.518)),
   yard(orchard.rect(-1.299,-.86,23.07,.135)),
   yard(orchard.rect(3.808,-.07,4.91,12.325)),
   yard(orchard.rect(4.71,2.881,15.703,3.874),'gravel'),
   yard([-1137.8,-323.48,-1137.21,-324.13,-1128.4,-312.24,-1130.66,-307.33,-1131.48,-308.12,-1129.59,-312.12]),
   yard([-1131.4,-307.99,-1128.56,-310.97,-1127.74,-310.48,-1130.42,-307.37]),
   yard([-1367.6,40.32,-1357.8,34.44,-1352.63,42.02,-1362.61,47.91]),
   yard([-1304.87,-479.03,-1301.49,-490.49,-1295.8,-488.801,-1298.91,-477.3]),
   yard([-1096.6,-123.214,-1093.169,-121.373,-1088.92,-123.47,-1094.94,-134.8,-1101.632,-131.54]),
   yard([-1973.7,1708.3,-1970.66,1703.37,-1965.85,1705.67,-1968.36,1711.54],'gravel')
 ]
}

// Gegen die Baustellenvegetation von 2024 und gegen automatische
// Gartenmöbel zwischen den handgesetzten Beeten.
export function westGarden(x,z,r=0){
 if(byCourt(x,z,r))return true
 if(x> -990-r||x< -1982-r)return false
 if(z> -14-r&&z<38+r&&x> -1040-r&&x< -994+r){
   const u=-(x+1008.06)*.8756+(z-1.2)*.483,v=-(x+1008.06)*.483-(z-1.2)*.8756
   return u> -3.2-r&&u<30.5+r&&v> -19.03-r&&v<3.44+r
 }
 if(x> -1153-r&&x< -1136+r&&z> -510-r&&z< -491+r)return true
 if(x> -1597-r&&x< -1585+r&&z> -45-r&&z< -36+r)return true
 if(x> -1530-r&&x< -1508+r&&z> -135-r&&z< -116+r)return true
 if(x> -1131-r&&x< -1116+r&&z> -315-r&&z< -301+r)return true
 if(x> -1976-r&&x< -1964+r&&z>1700-r&&z<1719+r)return true
 return false
}

const lime=0x809946,leaf=0x56783e,plank=0x906842,cream=0xdbd5bd
function local({kit:k,height,ground},site){
 const {at,rect,yaw}=site
 const soil=(u,v)=>height(...at(u,v))
 const pt=(u,h,v)=>{
   const [x,z]=at(u,v)
   return [x,h,z]
 }
 const box=(u,h,v,w,b,d,c,m=0,angle=0)=>k.box(...pt(u,h,v),w,b,d,c,m,angle,yaw)
 const block=(...uv)=>ground.block(rect(...uv))
 const bush=(u,v,h,r,c)=>k.ell(...pt(u,soil(u,v)+h*.32,v),r,h,r*.921,c,23)
 return {k,soil,at,pt,box,block,bush}
}

function planting(model){
 const {box,bush,soil,block}=local(model,rail)
 // Garagenzugang und die schmale Stützmauer entlang der Bahn.
 for(let i=0;i<24;i++){
   const u=.51+i,reach=i<10?3.021:3.316,y=soil(u,reach)
   box(u,y+.026,reach,1.004,.884,.224,0x968d81,37)
   box(u,y+.486,reach,1.008,.081,.274,0xc5bdaa)
   if(i<10)bush(u,1.766,.344+i%3*.141,.78,i%2?lime:leaf)
   if(i%3!==2)bush(u,reach+.441,.392+i%4*.119,.75,[0x717840,0x777e46,0x889a48][i%3])
 }
 block(.01,2.897,10.013,3.149)
 block(10.012,3.18,24.004,3.44)
 for(const u of [3.744,8.831,14.97,21.27])for(let i=0;i<3;i++)
   bush(u+i*.412,-18.42,.415+.332*i,.77,i%2?leaf:lime)
 const f=local(model,fir)
 for(let i=0;i<11;i++){
   f.bush(i*.817+.265,-12.579,.645+(i%4)*.157,.857,i%3?0x476337:0x77893e)
   if(i!==3&&i!==4)f.bush(-.813,i*.76-5.475,1.52-(i%3)*.14,.897,leaf)
 }
 for(let j=0;j<5;j++){
   const v=3.687+.72*j,t=f.soil(2.79,v)
   f.box(2.79,t-.077,v,1.005,.198,.593,0xa99c87,5)
 }
}

// Verglaster Anbau östlich von Fiechtenmühle 6d. Die Felder werden
// einschliesslich der geneigten Scheiben als Volumen ausgeführt.
function glasshouse(model){
 const {box,soil,block,bush}=local(model,garden)
 const w=5.68,d=6.294,top=soil(w/2,-3)+2.01,slope=.117
 const bottom=Math.min(soil(0,0),soil(w,0),soil(w,-d),soil(0,-d))-.36
 const base=top-1.738
 box(w/2,(bottom+base)/2,-d/2,w,base-bottom,d,0x817d6d,37)
 for(let j=0;j<5;j++){
   const u=(j+.5)*w/5
   for(let i=0;i<4;i++){
     const v=-(i+.5)*d/4
     box(u,top-v*slope,v,w/5-.02,.055,d/4+.006,0x93b3b3,8,Math.atan(slope))
   }
   for(const v of [0,-d])box(u,(top-v*slope+base)/2,v,w/5-.04,top-v*slope-base,.047,0x9eb4ac,8)
 }
 for(let i=0;i<=5;i++){
   const u=w*i/5
   box(u,top+d*slope/2,-d/2,.056,.083,Math.hypot(d,slope*d)+.174,cream,6,Math.atan(slope))
   for(const v of [0,-d])box(u,(top-v*slope+base)/2,v,.067,top-v*slope-base,.063,cream,6)
 }
 for(let i=0;i<=4;i++){
   const v=-d*i/4,h=top-v*slope-base
   box(w/2,top-v*slope,v,w+.112,.095,.054,cream,6)
   box(w,base+h/2,v,.062,h,.064,cream,6)
   if(i<4)box(w,base+h/2,v-d/8,.049,h,d/4-.022,0x95b5ad,8)
 }
 for(const v of [-1.27,-3.6,-5.421]){
   box(w/2,base+.193,v,w-.63,.431,.814,plank)
   for(let j=0;j<11;j++)bush(.419+j*.46,v,1.147,.473,j%3?leaf:lime)
 }
 block(0,-d,w,0)
}

function raisedBeds(model){
 const {box,k,at,soil,pt,block}=local(model,orchard)
 const beds=[[3.13,1.633,1.012,2.243],[3.13,4.44,1.012,2.332],[3.13,7.2,1.012,2.11],
             [3.13,9.773,1.012,2.143],[.922,8.59,1.786,1.04],[.922,10.173,1.786,1.09],
             [5.738,1.512,1.16,2.41],[7.562,1.512,1.24,2.41],[9.423,1.512,1.224,2.41]]
 for(const [index,[u,v,w,d]] of beds.entries()){
   const y=soil(u,v),c=index%2?0x886244:0x997c58
   box(u,y+.006,v,w,.63,d,c)
   box(u,y+.345,v,w-.093,.093,d-.093,0x573c28)
   for(const offset of [-1,1]){
     box(u+offset*w/2,y+.148,v,.067,.53,d+.108,plank)
     box(u,y+.13,v+offset*d/2,w+.087,.581,.064,plank)
   }
   block(u-w/2,v-d/2,u+w/2,v+d/2)
   for(let j=0;j<6;j++)for(const r of [-1,1]){
     const x=u+r*w*.197,z=v+d*(j/6-.415)
     k.ell(...pt(x,y+.437,z),.304+index%3*.042,.21+j%3*.059,.311,(j+index)%2?lime:leaf,23)
     if(index===2||index===4)k.ell(...pt(x,y+.603,z),.09,.104,.09,j%3?0xdbc04c:0xbf4e35)
   }
 }
 for(let j=0;j<15;j++){
   const u=.126+j*.919,v=-1.636
   k.ell(...pt(u,soil(u,v)+.372,v),.981,.841+j%3*.152,1.054,[leaf,0x557454,0x805c39,lime][j%4],23)
 }
 return beds.length
}

// In den Gärten der Wiesenstrasse und der Fiechtenmühle sind zwei
// dunkle runde Spielflächen sichtbar. Keine weiteren Schwimmbecken.
function trampoline({kit:k,height,ground},x,z,r,trim){
 const y=height(x,z)+.668
 k.cyl(x,y,z,2*r,.103,2*r,trim)
 k.cyl(x,y+.042,z,r*1.783,.047,r*1.783,0x333b3f)
 for(let j=0;j<8;j++){
   const a=tau*j/8,u=x+.866*r*Math.cos(a),v=z+.866*r*Math.sin(a)
   const bottom=height(u,v)-.092
   k.cyl(u,(y+bottom)/2,v,.063,y-bottom,.063,0x898e8d,6)
 }
 ground.post(x,z,r)
}

// Kleiner Gartenteich Wiesenstrasse 11, zwischen dem geschwungenen
// Weg und der Strasse. Das Wasser bleibt eben, der Saum folgt dem Hang.
function pond({kit:k,height,ground}){
 const x=-1125.157,z=-308.82,rim=[]
 const top=height(x,z)+.103
 k.cyl(x,top-.36,z,4.562,.704,3.158,0x706656,37)
 k.cyl(x,top,z,4.532,.064,3.11,0x456d65,46)
 for(let i=0;i<24;i++){
   const a=i*tau/24,u=x+2.26*Math.sin(a),v=z+1.521*Math.cos(a)
   rim.push(u,v)
   const low=Math.min(height(u,v)-.47,top-.36)
   k.ell(u,(low+top)/2+.104,v,.676+(i%3)*.135,top-low+.316,.78,
     [0x7c7262,0x8e887c,0x9d9583,0x827c72][i%4],37)
   if(i%6<2)for(let j=0;j<5;j++){
     const X=u+Math.cos(9*j)*.31,Z=v+Math.sin(9*j)*.27
     k.wire(X,top+.103,Z,X+.125,top+.585+.057*j,Z+.131,.043,leaf)
   }
 }
 for(let i=0;i<5;i++)k.cyl(x+Math.sin(i*13),top+.044,z+.72*Math.cos(i*13),.29,.015,.31,0x718449,23)
 ground.block(rim)
}

function firewood(model){
 const {k,soil,pt,box,block}=local(model,frame(-1972.56,1708.07,3.36,2.06))
 // Gespaltene Scheite und zwei liegende Stämme beim Waldschopf.
 for(let n=0;n<5;n++){
   const u=.54+.209*n,v=1.112
   for(let j=0;j<11-2*n;j++){
     const x=u+j*.305,y=soil(x,v)+.146+n*.24
     k.wire(...pt(x,y,v-.539),...pt(x,y,v+.537),.288,j%2?0x70442b:0x906644)
     k.wire(...pt(x,y,v+.533),...pt(x,y,v+.56),.254,0xc69a62)
   }
 }
 block(.382,.563,3.81,1.669)
 for(let j=0;j<2;j++){
   const u=4.61+j*.419,v=1.56
   box(u,soil(u,v)+.128,v,.36,.348,2.999,plank)
 }
 block(4.429,.025,5.29,3.101)
}

export function westGardens(model){
 planting(model)
 glasshouse(model)
 const beds=raisedBeds(model)
 trampoline(model,-1518.45,-129.99,1.514,0x4b555c)
 trampoline(model,-1127.39,-303.298,1.501,0x5b91b2)
 pond(model)
 firewood(model)
 return {beds}
}

// Baugruben und ehemaliger Hang wurden beim Bau der Terrassen aufgefüllt.
// Auch die Laufhöhe muss dicht unter dem Deck liegen. Bis zum Rasen
// geht das Profil ohne Absatz wieder ins gemessene Gelände über.
export function terraceGround(edits,cover){
 function level(site,span,reach,target,fade){
   const [x,z]=site.at(0,0),c=Math.cos(site.yaw),s=-Math.sin(site.yaw)
   const bounds=site.rect(-1-fade,-3-fade,span+1+fade,reach+1+fade)
   const X=bounds.filter((_,i)=>!(i%2)),Z=bounds.filter((_,i)=>i%2)
   for(let a=Math.floor(Math.min(...X));a<=Math.max(...X);a++){
     for(let b=Math.floor(Math.min(...Z));b<=Math.max(...Z);b++){
       const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
       const edge=Math.max(-u,u-span,-v-1.61,v-reach)
       const t=Math.min(1,1-(edge-1)/fade)
       if(t<=0||['rail','road','walk','water','parking'].includes(cover(a,b)))continue
       edits.set(a*8192+b,{a,b,target,weight:t*t*(3-2*t)})
     }
   }
 }
 level(fir,10.049,3.163,-21.998,3.742)
 level(frame(-1022.49,26.31,6.18,-3.41),23.071,2.443,-8.376,3.897)
}
