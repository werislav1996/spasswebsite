// Dach und Terrain werden an derselben Gebäudeachse ausgewertet. Keine
// neue Dachsilhouette erfinden, wenn swissBUILDINGS keinen Überstand hat.
import {roofLimit,roofOverBox} from './eaves.js'

const zink=0x7c8280,schiefer=0x414a4b,rahmen=0x465652
const muehle=[191133195,191133350]
export function treppenhaus(id){return muehle.includes(id)}

// Mühleweg 9 und 11. Das vertikale Glasfeld sitzt direkt über dem
// amtlichen Zugang. Die Attika schliesst links und rechts tiefer an.
export function treppenglas(s,id,dach){
 const {f,doors,model,box}=s
 if(!treppenhaus(id)||!doors?.length)return
 const u=doors[0].u,b=Math.min(id===191133195?1.93:2.19,2*u-.18,2*(f.len-u)-.18)
 const [x,,z]=s.p(u,0,0),{dx,dz}=f
 const oben=Math.min(f.clear(u,b/2),roofOverBox(dach,x,z,dx,dz,b,.219))-.21
 const unten=s.at(u,.24)+2.86,h=oben-unten
 if(b<1.82||h<4.4||!Number.isFinite(h))return
 box(u,unten+h*.5,.055,b,h,.143,schiefer)
 const n=Math.max(3,Math.round(h/1.37))
 for(let j=0;j<n;j++){
   const mitte=unten+h*(j+.5)/n
   for(const sign of [-1,1]){
     box(u+sign*b*.245,mitte,.131,b*.466,h/n-.075,.066,
       [0x759094,0x8ba5a4,0x546d70,0x627d7e][(j+(sign>0?1:0))%4],34)
   }
   box(u,unten+h*j/n,.157,b,.075,.081,rahmen)
 }
 for(const m of [u-b*.48,u,u+b*.48])box(m,unten+h*.5,.162,.082,h,.081,rahmen)
 box(u,oben-.04,.151,b,.08,.111,rahmen)
 box(u,unten-.061,.147,b+.064,.106,.257,zink,6)
 ;(model.fassaden.glas??=[]).push({id,x,z,dx,dz,b,tiefe:.219,oberkante:oben,unten,n})
}

// Spritzwassersockel aus kurzen abgetreppten Bändern. Die oberste
// Kante bleibt unter dem tiefsten Fensterbrett, auch auf der Bergseite.
export function abschluss(s,id,dach,hindernisse){
 const {model,f,box,k,at,p,free}=s
 const holz=[2,3,6,7].includes(f.ausbau.art)
 const ton=holz?0x928670:f.ausbau.art>=8?0x858888:0xb2aba0
 const unterbrochen=(u,r)=>hindernisse.some(([m,b])=>Math.abs(m-u)<r+b)
 const n=Math.ceil(f.len/1.26),breite=(f.len-.04)/n
 const deckel=f.h+Math.max(.29,(f.floor||2.9)*.5-.886-.235)
 let anzahl=0
 for(let i=0;i<n;i++){
   const u=.02+(i+.5)*breite,r=breite*.5
   if(unterbrochen(u,r)||!free(u,.19,.11))continue
   const werte=[at(u-r,.1),at(u,.1),at(u+r,.1)]
   const tief=Math.min(...werte)-.205,hoch=Math.max(...werte)
   const oben=Math.min(deckel,f.clear(u,r),Math.floor((hoch+(holz?.308:.249))/.075)*.075)
   if(oben<hoch+.084||hoch-tief>.78)continue
   box(u,(tief+oben)/2,.025,breite-.008,oben-tief,.115,ton,37)
   box(u,oben-.023,.078,breite-.008,.046,.085,holz?schiefer:0x8e8c82,6)
   anzahl++
 }
 // An der freien Traufe die Aussenkante des tatsächlichen Daches
 // abtasten. Keine Ortgänge mit waagrechten Rinnen überbrücken.
 const rand=u=>{
   let v=.12,y
   for(;v<1.48;v+=.06){
     const [x,,z]=p(u,0,v),k=roofLimit(dach,x,z)
     if(!Number.isFinite(k))break
     y=k
   }
   if(v<.32||v>=1.48||!Number.isFinite(y))return
   return {v:v-.034,y}
 }
 let rinnen=0
 const erste=Math.max(.22,Math.min(.53,f.len*.092))
 const a=rand(erste),b=rand(f.len-erste),l=f.len-2*erste
 if(a&&b&&l>1.17&&Math.abs(a.y-b.y)<.14&&Math.abs(a.v-b.v)<.12){
   const v=(a.v+b.v)*.5
   let y=Math.min(a.y,b.y)-.026
   let frei=true
   for(let t=erste;t<f.len-erste;t+=.4){
     const m=rand(t)
     if(!m||Math.abs(m.v-v)>.14||Math.abs(m.y-y)>.21||m.y<at(t,v)+2.32){frei=false;break}
     y=Math.min(y,m.y-.019)
   }
   if(frei){
     const x=f.len*.5
     box(x,y-.024,v,l+.17,.105,.142,schiefer)
     box(x,y+.012,v+.068,l+.18,.096,.068,zink,6)
     const m=Math.ceil(l/1.68)
     for(let i=0;i<=m;i++)box(erste+l*i/m,y-.051,v-.035,.058,.117,.235,zink,6)
     rinnen++
     const randbreite=Math.min(1.18,(f.pitch||2.44)*.47)
     const freiAmRand=u=>{
       if(unterbrochen(u,.13)||!free(u,.25,.16))return false
       for(let i=-1;i<(f.windowRows?.length??-1);i++)
         if(f.windowRows[i]&&Math.abs((i+.5)*f.pitch-(f.shift??0)-u)<randbreite+.12)return false
       return true
     }
     const u=[erste,f.len-erste].find(freiAmRand)
     if(u!==undefined){
       const tief=at(u,.124)-.104
       k.wire(...p(u,y-.047,v),...p(u,y-.406,.138),.117,zink)
       k.cyl(...p(u,(tief+y-.406)*.5,.138),.111,y-.406-tief,.111,zink,6)
       for(const h of [tief+.32,y-.56])box(u,h,.114,.15,.055,.194,schiefer)
     }
   }
 }
 if(anzahl||rinnen)(model.fassaden.abschluesse??=[]).push({id,anzahl,rinnen})
}
