// Fensterbänke und Beschläge für die eingemessenen Fassadenreihen.
// Die obere Kante und die Ausladung bleiben innerhalb von Sturz und Sims.
const storen=[0x8c6350,0x526867,0xaa7841,0x9c9479,0x597083,0xa1998e]
const eisen=0x343738
const toepfe=[0x9b583b,0x825136,0x4a636a,0xb1a489,0x774b3f]
const bluete=[0xc33a30,0xc295b0,0xeddcb3,0xe79735]

export function store(s,u,y,w,h,trim,key,stein=false){
 const {box,f}=s
 const farbe=storen[Math.abs(Math.round(f.x*31+f.z*149))%storen.length]
 const n=Math.imul(key^(key>>>16),0x45d9f3b)>>>0
 const oben=y+h/2,laenge=h*(.067+.084*(((n^(n>>>16))>>>0)%10))
 if(stein)box(u,oben-.018,.195,w+.075,.092,.086,trim)
 else box(u,oben+.044,.175,w+.195,.137,.144,trim)
 for(const a of w>1.31?[-.191,.191]:[0])box(u+a*w,y,.168,.048,h,.022,trim)
 for(const seite of [-1,1])box(u+seite*(w/2+.016),y,.192,.028,h,.054,trim)
 box(u,oben-laenge/2,.202,w-.014,laenge,.041,farbe,35)
 box(u,oben-laenge,.217,w+.012,.047,.036,eisen)
}

export function beschlag(s,x,y,b,h,seite,zu){
 const a=zu?seite:-seite,v=zu?.264:.114
 for(const sign of [-1,1]){
   const mitte=y+sign*(h/2-.159)
   s.box(x+a*b*.164,mitte,v,b*.61,.034,.026,eisen)
   s.box(x+a*(b*.5-.033),mitte,v+.008,.041,.125,.039,eisen)
 }
}

export function kraeuter(s,u,y,w,n){
 const {k,p}=s,seite=n%2===1?1:-1
 const anzahl=w>1.08&&(n>>4)%3?2:1
 for(let j=0;j<anzahl;j++){
   const t=u+seite*(w*.286-.218*j),h=.112+.022*((n+j)%3)
   const c=toepfe[(n+j)%toepfe.length]
   k.cyl(...p(t,y+h/2,.237),.108,h,.108,c)
   k.cyl(...p(t,y+h-.018,.237),.128,.039,.128,c)
   k.ell(...p(t,y+h+.048,.237),.207,.159,.123,0x587036,32)
   for(const a of [-1,1]){
     const r=.098+.027*((n+a+j)%4)
     k.ell(...p(t+a*.042,y+h+r,.231),.076,r+.068,.093,0x435b32,32)
     if(n%4!==1)k.ell(...p(t+a*.042,y+h+r+.064,.246),.073,.062,.054,bluete[(n+j)%4])
   }
 }
}
