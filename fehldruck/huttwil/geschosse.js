// Die Höhe bezieht sich auf den fertigen Erdgeschossboden. Obergeschosse
// liegen unter der örtlichen Dachhaut, nicht pauschal über der ganzen Halle.
// Treppe = linke Wange, rechte Wange, Antritt, Podestende.
export const ausbau={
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
export function obereEtagen(key){
 const a=ausbau[key]
 if(!a)return []
 const [l,r,v,t]=a.treppe
 return a.hoehen.map((y,i)=>{
   const fuss=a.hoehen[i-1]??0,hub=y-fuss
   const n=Math.ceil(hub/.36)
   // Lange Treppen erhalten ein tieferes Wendepodest. Die Stufen im
   // Modell und die Laufhöhe stammen aus exakt derselben Teilung.
   const ende=t-Math.min(2.1,(t-v)*.26)
   return {...a,...einrichtung(),y,nr:i+1,titel:a.titel[i],start:a.blicke[i],
     stiege:{l,r,v,t,mitte:(l+r)/2,ende,fuss,n,tritt:(ende-v)/n,steigung:hub/(2*n)}}
 })
}

// Eine Höhe wird nur dann gewählt, wenn sie mit einem einzelnen Schritt
// erreichbar ist. So kann dieselbe Grundfläche auf mehreren Ebenen liegen.
export function treppenstand(stock,x,d,y,radius){
 const {l,r,v,t,mitte,ende}=stock[0].stiege
 if(x<l-radius||x>r+radius||d<v-radius||d>t+radius)return
 if(x<l+radius+.06||x>r-radius-.06||d>t-radius-.06)return null
 if(Math.abs(x-mitte)<radius+.045&&d<ende+radius)return null
 if(d<v){
   if(x>mitte&&y<.3||x<mitte&&y>=stock.at(-1).y-.3)return null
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
export function nummer(stock,y){
 let nr=0
 for(const s of stock)if(y>=s.y-.21)nr=s.nr
 return nr
}
