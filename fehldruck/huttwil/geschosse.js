// Die Höhe bezieht sich auf den fertigen Erdgeschossboden. Obergeschosse
// liegen unter der örtlichen Dachhaut, nicht pauschal über der ganzen Halle.
// Treppe = linke Wange, rechte Wange, Antritt, Podestende.
import {schlafgalerien} from './schlafgalerien.js'
export const ausbau={
 krone:{treppe:[2.02,5.17,11.63,16.85],l:-5.22,r:8.08,v:.29,t:16.95,h:2.44,
   blicke:[[1.31,7.45,-.58,-.05],[4.63,7.392,-1.56,.039]],
   hoehen:[2.92,5.64],zuschnitt:[null,{l:-2.41,r:5.32,h:2.29,galerien:schlafgalerien}],
   titel:['Hotelzimmer','Familienzimmer'],farben:[0xb78b60,0xf4ebd7,0xfff4da,0x765036]},
 wolle:{treppe:[1.8,5.12,1.54,6.2],l:-5.21,r:5.21,v:.28,t:9.81,h:2.776,
   blicke:[[-.34,1.26,-.55,-.061]],hoehen:[3.32],titel:['Farbatelier'],farben:[0xe3c496,0xf2e9df,0xeee5d8,0x315b62]},
 dornacker:{treppe:[-8.99,-5.81,9.44,16.53],l:-34.42,r:-5.69,v:4.56,t:16.69,h:6.87,
   blicke:[[-9.71,6.48,-1.212,.019]],hoehen:[5.892],titel:['Halle oben'],farben:[0xcd854b,0xf4e8d0,0xc48a55,0x295762],belag:63},
 werkhof:{treppe:[-1.48,1.83,6.37,11.68],l:-6.65,r:12.44,v:.28,t:11.78,h:2.63,
   blicke:[[-2.39,8.234,-2.66,-.055]],hoehen:[3.15],titel:['Büro & Rapport'],farben:[0xbf9365,0xf2eade,0xe7e2d6,0x364c51]},
 bigla:{treppe:[-8.28,-4.95,12.45,17.81],l:-8.46,r:8.46,v:6.16,t:18.02,h:2.4,
   blicke:[[-2.88,10.61,1.25,-.067]],hoehen:[2.85],titel:['Musteratelier'],farben:[0xcea778,0xf6f5e8,0xfdfced,0x7c2c2a]},
 stadthaus:{treppe:[1.05,4.38,16.32,21.77],l:-7.38,r:7.31,v:.28,t:21.9,h:3.15,
   blicke:[[-3.02,13.3,2.547,-.045],[2.243,12.206,-2.834,.017],[.35,14.92,-2.936,-.067]],
   hoehen:[4.18,7.61,11.98],zuschnitt:[null,{h:4.08},{h:2.56,l:-4.43,r:4.43,v:2.46}],
   titel:['Gemeinde','Stadthaussaal','Dachboden'],farben:[0xbc9468,0xfff3db,0xede8d8,0x74553c]},
 hirte:{treppe:[-2.32,.98,6.05,11.59],l:-2.32,r:20.38,v:.29,t:20.75,h:2.75,
   blicke:[[-.02,15.919,1.527,-.016],[10.77,9.537,.983,-.107],[16.014,7.542,1.243,-.091]],
   hoehen:[3.57,6.6,9.57],zuschnitt:[null,{t:14.38,h:2.69},{v:2.55,t:11.6,h:2.54}],
   titel:['Zimmer & Saal','Hotelzimmer','Hirtensuite'],farben:[0x356051,0xf5eada,0xf8efdf,0x66402c],belag:64},
 lanz:{treppe:[-4.95,-1.52,7.28,13.04],l:-18.83,r:7.55,v:.31,t:14.56,h:3.27,
   blicke:[[-5.211,5.7,-1.884,-.041]],hoehen:[3.51],titel:['Planungsbüro'],belag:61,
   farben:[0xbac3c6,0xf4f1e2,0xefefe6,0x1c4683],
   keller:{y:-3.65,h:3.37,l:-42.49,r:3.62,v:.34,t:44.9,titel:'Metalllager',
     start:[-4.12,6.58,-2.38,-.056],farben:[0x878986,0xb7bbb9,0xbabab6,0x325677],belag:61}},
 schuerch:{treppe:[-11.88,-8.53,12.83,18.99],l:-11.98,r:-4.26,v:.43,t:19.09,h:3.02,
   blicke:[[-8.82,11.47,2.741,-.061]],hoehen:[3.79],titel:['Holzmuster'],farben:[0xc19a6b,0xeddcc1,0xd0ab83,0x754932]},
 post:{treppe:[5.48,8.94,24.51,29.88],l:-14.8,r:9,v:5.6,t:30,h:3.24,
   blicke:[[4,21.4,-.92,-.012]],
   hoehen:[4.33],titel:['Büros & Café'],farben:[0xc3976b,0xeee4d1,0xf9f3dd,0x742c40]},
 coop:{treppe:[-1.6,1.6,31.86,37.16],l:-9.6,r:4.5,v:.4,t:39,h:2.69,
   blicke:[[-3.479,26.381,-.809,-.057],[-6.373,16.057,-.271,-.113]],
   hoehen:[4.52,7.48],titel:['Wohnen 1','Wohnen 2'],farben:[0xb7b3ab,0xf9f6ef,0xf9f7ef,0x68604f]},
 brocki:{treppe:[2.54,5.84,5.43,10.75],l:-8.5,r:9,v:2.86,t:10.94,h:3.03,
   blicke:[[-5.02,4.3,.74,-.152]],
   hoehen:[3.5],titel:['Sammlerstücke'],farben:[0xb88153,0xf3debd,0xd8b184,0x5a3930]},
 flyer:{treppe:[-1.8,1.8,26.65,35.5],l:-13,r:13,v:.4,t:36,h:3.25,
   blicke:[[.35,26.16,-3.119,-.0194]],
   hoehen:[7.14],titel:['Velodesign'],farben:[0xaaa8a0,0xf1efe3,0xe8ebea,0x345064]},
 ottos:{treppe:[9.5,13,17,23.8],l:-13,r:13,v:.26,t:23.8,h:3.8,
   blicke:[[9.76,11,-2.05,-.062]],
   hoehen:[4.08],titel:['Möbel & Wohnen'],farben:[0xcbaf91,0xeeeadd,0xe4e3d9,0x48464a]},
 biofarm:{treppe:[10.5,14,6.7,13.5],l:-14,r:14,v:.26,t:13.5,h:3.05,
   blicke:[[5.22,1.5,-1.084,-.052],[9.8,5,-1.005,-.042],[9.66,2.676,-1.108,-.019]],
   hoehen:[3.74,7.08,10.42],titel:['Büros','Schauküche','Cafeteria'],farben:[0xd4af7d,0xf3eada,0xe0bf8f,0x5c4837]}
}

// Ein Stock hat seine eigenen Hindernisse, auch über dem gleichen
// Grundriss. Die Treppenwangen werden getrennt davon geprüft.
export function einrichtung(){
 const moebel=[]
 function block(x,d,w,t,angle=0){
   moebel.push({x,d,w:w*.5,t:t*.5,c:Math.cos(angle),s:Math.sin(angle)})
 }
 function frei(x,d,radius){
   for(const o of moebel){
     const a=x-o.x,b=d-o.d
     const i=Math.max(0,Math.abs(a*o.c+b*o.s)-o.w)
     const j=Math.max(0,Math.abs(b*o.c-a*o.s)-o.t)
     if(i*i+j*j<radius*radius)return false
   }
   return true
 }
 return {moebel,block,frei}
}
// Ein Lauf verbindet zwei Böden. Die Deckenausschnitte, beide
// Treppenarme und der begehbare Absatz benutzen dieselben Koordinaten.
function lauf(a,fuss,y){
 const [l,r,v,t]=a.treppe,hub=y-fuss,n=Math.ceil(hub/.36)
 const ende=t-Math.min(2.1,(t-v)*.26)
 return {l,r,v,t,mitte:(l+r)/2,ende,fuss,n,tritt:(ende-v)/n,steigung:hub/(2*n)}
}
export function obereEtagen(key){
 const a=ausbau[key]
 if(!a)return []
 const {l,r,v,t,h,farben,belag}=a
 return a.hoehen.map((y,i)=>({l,r,v,t,h,farben,belag,...a.zuschnitt?.[i],
   ...einrichtung(),y,nr:i+1,titel:a.titel[i],start:a.blicke[i],
   stiege:lauf(a,a.hoehen[i-1]??0,y)}))
}
export function untergeschoss(key){
 const a=ausbau[key]
 if(a?.keller)return {...a.keller,...einrichtung(),nr:-1,stiege:lauf(a,a.keller.y,0)}
}
export function etagenname(nr){
 return nr===0?'EG':nr<0?-nr+'. UG':nr+'. OG'
}

// Eine Höhe wird nur dann gewählt, wenn sie mit einem einzelnen Schritt
// erreichbar ist. So kann dieselbe Grundfläche auf mehreren Ebenen liegen.
export function treppenstand(stock,x,d,y,radius){
 const {l,r,v,t,mitte,ende}=stock[0].stiege
 if(x<l-radius||x>r+radius||d<v-radius||d>t+radius)return
 if(x<l+radius+.06||x>r-radius-.06||d>t-radius-.06)return null
 if(Math.abs(x-mitte)<radius+.045&&d<ende+radius)return null
 if(d<v){
   if(x>mitte&&y<stock[0].stiege.fuss+.3||x<mitte&&y>=stock.at(-1).y-.3)return null
   return
 }
 if(!Number.isFinite(y))return null
 for(const {stiege:s} of stock){
   const i=d>=ende?s.n:Math.min(s.n,Math.floor((d-v)/s.tritt)+1)
   const h=s.fuss+(x<mitte?i:2*s.n-i)*s.steigung
   if(Math.abs(y-h)<.30)return h
 }
 return null
}
export function nummer(stock,y,keller){
 if(keller&&y<-.21)return -1
 let nr=0
 for(const s of stock)if(y>=s.y-.21)nr=s.nr
 return nr
}
