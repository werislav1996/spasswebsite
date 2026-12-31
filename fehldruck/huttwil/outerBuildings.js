import {wohnglas} from './windowstyles.js'

// Vorsprünge nach den Einzelobjekten der amtlichen Vermessung des
// Kantons Bern und swissSURFACE3D. Die Höhen der einzelnen Geschosse
// und die Materialwahl sind angenähert. Auf gemessenen Flachdächern
// steht nur die Einfassung, damit keine zweite Platte darüber liegt.
export const outerLoggias={
 192094875:[[852.50,.45,6.85,2.52,[56.94],'glas']], // Ahornweg 4, rekonstruiert
 1441955:[[953.79,.10,4.05,.82,[37.69],'holz']], // Lerchenweg 11
 1441486:[[-535.11,.19,3.18,2.64,[-.01,2.96,5.93],'glas']], // Hirschmattstrasse 3
 190162299:[[1018.94,.08,3.54,6.28,[32.90],'dach']], // Birkenweg 2
 191651890:[[988.85,1.52,6.31,4.25,[28.20],'glas']], // Birkenweg 5
 1441435:[[-623.2,.87,8.61,4.43,[-2.13,.93],'holz']], // Signalstrasse 2
 1440936:[[1071.26,.12,4.42,.93,[38.48],'eisen']], // Hübeliwaldweg 4
 // Dählenweg 14 und 16 waren 2024 noch im Bau. Die talseitigen
 // Balkone sind eine freie Ergänzung, paarweise gespiegelt.
 191984127:[[771.49,.51,5.14,1.49,[75.91],'glas']],
 191984128:[[777.49,2.28,6.91,1.49,[75.91],'glas']],
 191984125:[[793.78,.73,5.11,1.35,[75.68],'eisen']],
 191984126:[[800,2.28,6.66,1.35,[75.68],'eisen']]
}

// Eichenweg 3, 5 und 7. Jede Hälfte der Terrassenhäuser ist anders
// gestaffelt. Diese Innenwände gehören zum Wandnetz, fehlen aber im
// Grundrissring. Abstände von der talseitigen Hauswand in Metern.
// Pro Zeile: links, rechts, hintere und vordere Kante, Boden, Traufe.
const terraces={
 3071685:[
   [.07,7.72,3.13,-1.09,21.15,23.78],[.07,7.72,7.81,3.23,23.78,26.53],
   [.07,7.78,12.57,7.91,26.53,28.75],[8.17,16.69,4.52,-1.09,18.62,21.15],
   [8.17,16.69,8.65,4.64,21.15,23.78],[8.17,16.69,13.64,8.77,23.78,26.53]],
 9010570:[
   [.06,7.90,3.20,-.93,22.09,24.78],[.06,7.90,7.18,3.30,24.78,27.56],
   [.06,7.90,11.42,7.28,27.56,29.79],[8.17,14.84,3.65,-.94,19.21,22.09],
   [8.17,14.84,8.05,3.76,22.09,24.78],[8.20,14.84,12,8.15,24.78,27.56]],
 3071684:[
   [.07,7.50,3.80,-.86,23.56,26.95],[.07,7.50,8.69,3.94,26.95,29.19],
   [.07,7.50,12.68,8.83,29.19,31.28],[7.97,16.62,4.42,-.91,20.92,23.56],
   [7.97,16.62,9.07,4.56,23.56,26.95],[7.97,16.62,13.64,9.21,26.95,29.19]]
}

function flower(s,u,y,v,bright){
 s.k.ell(...s.p(u,y,v),.391,.248,.342,0x617a3d)
 s.k.ell(...s.p(u,y+.074,v+.086),.198,.179,.194,bright?0xbf473a:0xe2b269)
}

export function steppedHomes(s,id,rails,furniture,parasol){
 const {box,p,k}=s
 const frame=0x414f54,linen=0xe7d9bb
 // Der nördliche Gebäudeteil beginnt ein Geschoss höher. Die
 // zurückliegenden Öffnungen über der niedrigeren Terrasse richten
 // sich nach deren Oberkante und nach der eigenen Trauflinie.
 const floor=terraces[id][3][4],ceiling=terraces[id][0][4]
 const span=terraces[id][0][1],middle=(floor+ceiling)*.5
 box(span*.5,floor+.058,.074,span,.135,.184,linen)
 for(let j=0;j<3;j++){
   const u=span*[.167,.535,.849][j],w=j===1?2.05:j===2?1.03:1.66
   const h=Math.min(1.53,ceiling-floor-1.04)
   if(middle+h*.5+.204>s.eave(u,w*.5+.12)-.25)continue
   box(u,middle,.048,w+.185,h+.188,.15,0xc4b396)
   box(u,middle,.135,w+.078,h+.061,.067,frame)
   box(u,middle,.192,w,h,.058,0x35566b,wohnglas(id+j*27,3,j!==2))
   box(u,middle-h*.5-.071,.147,w+.256,.092,.357,linen)
   if(j!==2)box(u-.12,middle,.233,.065,h,.047,linen)
   if(j===1){
     box(u,middle-h*.5-.05,.383,1.55,.254,.32,0x97604a)
     for(let k=-2;k<=2;k++){
       flower(s,u+k*.31,middle-h*.5+.11,.387,k%2===0)
     }
   }
 }
 const gutter=s.at(.19,.21)-.12
 if(ceiling>gutter)box(.19,(gutter+ceiling)/2,.144,.122,ceiling-gutter,.125,0x656c69)
 for(const [j,[l,r,a,b,y,top]] of terraces[id].entries()){
   const d=a-b,w=r-l,u=(l+r)/2,v=-(a+b)/2
   // Die Fertigmasse lassen Platz für Untersicht und Türschwelle.
   const h=Math.min(2.21,top-y-.413)
   for(let i=0;i<3;i++){
     const c=u+(i-1)*w/3,width=w/3-.39
     const height=i===1?h:h-.54
     const mid=y+.043+h-height/2
     box(c,mid,-a+.055,width+.17,height+.136,.152,linen)
     box(c,mid,-a+.14,width+.06,height+.057,.063,frame)
     box(c,mid,-a+.184,width,height,.046,0x3d5a67,wohnglas(id+41*j+13*i,3,true))
     box(c,mid,-a+.22,.053,height,.054,linen)
     if(i===1)box(c+width*.08,y+1.04,-a+.259,.064,.249,.104,frame)
     else box(c,y+.574,-a+.139,width+.232,.08,.308,linen)
   }
   box(u,y+.015,v,w,.048,d,0xad9981,19)
   rails(s,l,r,y+.036,-b,'glas',true)
   for(const x of [l,r]){
     box(x,y+1.06,v,.081,.075,d,frame)
     box(x,y+.13,v,.062,.078,d,frame)
     const n=Math.ceil(d/1.28)
     for(let i=0;i<n;i++){
       box(x,y+.56,-a+d*i/n,.068,1.04,.069,frame)
       box(x,y+.574,-a+d*(i+.5)/n,.032,.81,d/n-.058,0x7c958e,8)
     }
   }
   const side=(id+j)%2?1:-1
   furniture(s,u+side*w*.21,y+.042,v+.34)
   const pot=u-side*(w/2-.74)
   box(pot,y+.287,-b-.58,.91,.51,.52,j%2?0x975e45:linen)
   k.ell(...p(pot,y+.702,-b-.58),1.064,.715,.66,0x54683c)
   if((id+j)%3===0)parasol(s,u+side*(w*.21+.19),y+.042,v-.51,j%2?0xcd8c6a:0xe4d6ac)
 }
}

// Scheunenteile in Ettishäusern. Tor und Traufbalken dürfen nur auf
// einer ganzen, freien Achse sitzen. Bretter folgen Gelände und Giebel.
export function barn(s,id,cols){
 const {box,free,clear,at,f}=s
 const wood=[0x7e5139,0x774935,0x925e3d,0x86583c],iron=0x393b35
 const n=Math.ceil(f.len/.365),w=f.len/n
 for(let i=0;i<n;i++){
   const u=w*(i+.5),bottom=at(u,.18)-.11,top=clear(u,w*.498)-.05
   if(top-bottom<.45||!free(u,.26))continue
   box(u,(top+bottom)/2,.046,w-.007,top-bottom,.104,wood[(id+i*7)%4],19)
 }
 const step=f.len/cols
 let gate=false
 for(let i=0;i<cols;i++){
   const u=(i+.5)*step,d=Math.min(step-.38,4.28)
   const foot=[-.49,0,.49].map(t=>at(u+d*t,.21))
   const y=Math.max(...foot),top=clear(u,d/2+.1)-.16
   if(top<y+1.7||!free(u,.49,.21))continue
   box(u,top,.13,d+.18,.144,.167,0x573b29)
   if(!gate&&d>2.8&&top>y+2.64&&y-Math.min(...foot)<.31&&free(u,1.3,.75)){
     const h=Math.min(top-y-.14,3.85)
     box(u,y+h/2,.136,d+.16,h+.15,.143,0x453529)
     for(const side of [-1,1]){
       const c=u+side*d*.25
       box(c,y+h/2,.226,d/2-.047,h,.08,wood[id%4],19)
       for(const v of [.19,.79]){
         box(c,y+h*v,.278,d/2-.051,.131,.068,0x664331)
         box(u+side*d*.41,y+h*v,.323,d*.18,.067,.054,iron)
       }
       box(u+side*.131,y+1.18,.301,.062,.297,.093,iron)
     }
     gate=true
   }else{
     const y0=Math.min(y+2.17,top-.61),w=Math.min(1.41,d-.5)
     box(u,y0,.132,w+.207,1.015,.15,0x573b29)
     box(u,y0,.223,w,.839,.072,0x29393b)
     for(let j=-2;j<=2;j++)box(u+j*w*.186,y0,.284,.065,.874,.062,wood[id%4])
   }
 }
}

// Unter tiefen Dachvorsprüngen ist die vordere Kante von Sturz und
// Fensterladen tiefer als das Glas. Den ganzen Rahmen prüfen, auch an
// den Seiten eines Walm- oder Schleppdaches und bei gestuften Traufen.
export function checkFrame(s,roofs){
 const {f,clear}=s,edges=[]
 const local=i=>{
   const x=roofs[i]-f.x,z=roofs[i+2]-f.z
   return {u:x*f.dx+z*f.dz,v:z*f.dx-x*f.dz,h:roofs[i+1]-.305}
 }
 // Die Dachflächen einmal pro Wand auf den Streifen über dem
 // Fenster schneiden. Im Streifen sind alle Kanten Geraden, sodass
 // auch eine kurze Kehle zwischen zwei Abtastpunkten erfasst wird.
 function clip(points,v,sign){
   const out=[]
   for(let i=0;i<points.length;i++){
     const a=points[i],b=points[(i+1)%points.length]
     const keep=sign*(a.v-v)>=0
     if(keep)out.push(a)
     if(keep===(sign*(b.v-v)>=0))continue
     const t=(v-a.v)/(b.v-a.v)
     out.push({u:a.u+t*(b.u-a.u),v,h:a.h+t*(b.h-a.h)})
   }
   return out
 }
 for(let i=0;i<roofs.length;i+=9){
   const a=local(i),b=local(i+3),c=local(i+6)
   if(Math.max(a.v,b.v,c.v)<0||Math.min(a.v,b.v,c.v)>.294)continue
   if(Math.abs((b.u-a.u)*(c.v-a.v)-(b.v-a.v)*(c.u-a.u))<1e-6)continue
   const points=clip(clip([a,b,c],0,1),.294,-1)
   for(let j=0;j<points.length;j++){
     const p=points[j],q=points[(j+1)%points.length]
     const l=p.u<q.u?p:q,r=l===p?q:p
     if(r.u-l.u<.00001)continue
     edges.push({l:l.u,r:r.u,y:l.h,m:(r.h-l.h)/(r.u-l.u)})
   }
 }
 s.clear=(u,half=0)=>{
   let h=clear(u,half)
   for(const e of edges){
     if(e.r<u-half||e.l>u+half)continue
     const t=e.m>0?Math.max(e.l,u-half):Math.min(e.r,u+half)
     h=Math.min(h,e.y+e.m*(t-e.l))
   }
   return h
 }
}
