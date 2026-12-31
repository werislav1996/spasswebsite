// Vier Hanglagen mit einem Höhenwechsel direkt am Hauseingang. Die
// Achsen folgen den Fassaden. Podeste, Tritte, Wangen und Handläufe
// sind Entwürfe für die im Spiel vorhandenen Höhen und Vorplätze.
// Vorwärts t und quer q sind bei seitlichen Abgängen vertauscht.
const aufgaenge=[
 // Ibachstrasse 9a und Silostrasse 7. Vom tieferen Eingang bergauf.
 {id:1440980,x:1223.68236,z:-457.93583,dx:.37533321,dz:-.92688995,
  anfang:-.032,antritt:1.49,tiefe:.287,zahl:13,ende:6.145,l:-.79,r:.79,y:24.756,aus:26.914},
 {id:9017486,x:-1053.37733,z:-49.55457,dx:.46633372,dz:.88460888,
  anfang:-.032,antritt:1.51,tiefe:.289,zahl:16,ende:6.865,l:-.94,r:.94,y:-13.423,aus:-10.664},
 // Bubenbergstrasse 10a und Rotbachweg 23. Seitlich zum Vorplatz.
 {id:1441122,x:-437.17438,z:-601.68504,dx:.99785282,dz:-.06549613,quer:true,
  anfang:-1.212,antritt:.875,tiefe:.271,zahl:12,ende:5.131,l:.019,r:1.54,y:19.079,aus:16.852},
 {id:1441287,x:-1225.20484,z:-627.89266,dx:.27620372,dz:-.96109911,quer:true,
  anfang:-.87,antritt:.912,tiefe:.298,zahl:3,ende:2.735,l:.017,r:1.453,y:-28.398,aus:-28.859}
]

for(const s of aufgaenge){
 const {x,z,dx,dz,quer,tiefe,zahl,y,aus,antritt}=s
 s.lauf=zahl*tiefe
 s.stufe=(aus-y)/zahl
 s.punkt=(t,q)=>{
   const u=quer?t:q,v=quer?q:t
   return [x+dx*u-dz*v,z+dz*u+dx*v]
 }
 s.oben=antritt+s.lauf
}
const klemme=t=>Math.max(0,Math.min(1,t))

export function aufgangBett(edits,terrain,cover){
 for(const s of aufgaenge){
   const {x,z,dx,dz,l,r,y,aus,quer,anfang,antritt,ende,lauf,stufe}=s
   for(let a=Math.floor(x)-10;a<=x+10;a++)for(let b=Math.floor(z)-10;b<=z+10;b++){
     const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz
     const t=quer?u:v,q=quer?v:u
     const abstand=Math.max(anfang-t,t-ende,l-q,q-r,0)
     if(abstand>2.27)continue
     const boden=cover?.(a,b)
     if(boden==='road'||boden==='walk'||boden==='rail')continue
     const key=a*8192+b,e=edits.get(key),raw=terrain(a,b)
     const alt=e?raw+e.weight*(e.target-raw):raw
     // An den Knicken darf auch die Diagonale einer 1-m-Zelle
     // keine Stufe durchstossen. Unter dem Podest etwas tiefer ausheben.
     const lage=t-antritt-(stufe>0?.69:-.69)
     const spalt=stufe>0?.102-.076*klemme((t-antritt-lauf+.18)/.45):.102
     const decke=y+(aus-y)*klemme(lage/lauf)-spalt
     const w=klemme((2.27-abstand)/1.023)
     if(alt>decke)edits.set(key,{a,b,target:alt+w*(decke-alt),weight:1})
   }
 }
}

// Die Platten gehören zum begehbaren Boden. Unterseite, Fugen und
// Setzstufen werden vom selben Profil wie die Trottoirs gezeichnet.
export function hausaufgaenge(add){
 for(const s of aufgaenge){
   const {punkt:p,zahl,tiefe,y,aus,l,r,anfang,antritt,ende,oben,stufe}=s
   const platte=(a,b,h)=>add([...p(a,l),...p(b,l),...p(b,r),...p(a,r)],'stone',()=>h)
   platte(anfang,antritt,y)
   for(let i=0;i<zahl;i++)platte(antritt+i*tiefe,antritt+(i+1)*tiefe,y+stufe*(i+1))
   platte(oben,ende,aus)
 }
}

const eisen=0x434b49,holz=0x955f3d,stein=0x93887c
export function hausgelaender({kit:k,ground}){
 for(const s of aufgaenge){
   const {punkt,dx,dz,l,r,anfang,antritt,ende,oben,stufe,tiefe,zahl,quer,y,aus}=s
   const werk=s.id===9017486,kurz=s.id===1441287
   const winkel=-Math.atan2(dz,dx)
   const ort=(t,q,h)=>{
     const [x,z]=punkt(t,q)
     return [x,h,z]
   }
   const band=(a,b,q,h,d,c,breite=r-l-.085)=>
     k.box(...ort((a+b)/2,q,h),quer?b-a:breite,d,quer?breite:b-a,c,4,0,winkel)
   const mitte=(l+r)/2
   for(let i=0;i<zahl;i++){
     const t=antritt+(i+(stufe>0?.093:.907))*tiefe
     band(t-.019,t+.019,mitte,y+(i+1)*stufe+.003,.011,werk?0xe8bc49:0xd8c9a8)
   }
   for(const [a,b,h] of [[anfang,antritt,y],[oben,ende,aus]]){
     const n=Math.ceil((b-a)/.525)
     for(let i=1;i<n;i++){
       const t=a+(b-a)*i/n
       band(t-.006,t+.006,mitte,h+.002,.007,stein)
     }
   }
   function lauf(q,a,b,h,H){
     const n=Math.ceil((b-a)/1.18)
     for(let i=0;i<n;i++){
       const pos=(i+.5)/n,f=h===H?pos:(Math.floor(pos*zahl)+.5)/zahl
       const t=a+(b-a)*f,y=h+(H-h)*f
       // Den Fuss auf die waagrechte Trittfläche setzen, das obere
       // Ende an der geneigten Unterseite des Handlaufs anschliessen.
       const fuss=h===H?h:h+stufe*Math.ceil(f*zahl)
       const unten=fuss-.047,oben=y+1.021
       k.box(...ort(t,q,(unten+oben)/2),.057,oben-unten,.057,eisen,6,0,winkel)
       k.box(...ort(t,q,fuss+.037),.106,.086,.106,stein,4,0,winkel)
     }
     for(const d of [.471,.768,1.017]){
       const c=d>1&&!werk?holz:eisen
       k.wire(...ort(a,q,h+d),...ort(b,q,H+d),d>1?.068:.032,c,'box',d>1&&!werk?19:6)
     }
     ground.block([...punkt(a,q-.051),...punkt(b,q-.051),...punkt(b,q+.051),...punkt(a,q+.051)])
   }
   for(const q of [l+.071,r-.071]){
     if(quer&&q<.3)continue
     const start=quer?anfang+.036:.536
     lauf(q,start,antritt,y,y)
     lauf(q,antritt,oben,y,aus)
     if(!kurz)lauf(q,oben,ende-.044,aus,aus)
   }
   // An beiden seitlichen Ansätzen bleiben die oberen Enden
   // neben der Tür frei, der tiefer liegende Hof ist offen.
   if(quer){
     const t=anfang+.034
     for(const d of [.471,.768,1.017])
       k.wire(...ort(t,l+.478,y+d),...ort(t,r-.071,y+d),d>1?.068:.032,d>1?holz:eisen,'box',d>1?19:6)
     k.box(...ort(t,l+.511,y+.433),.061,1.214,.061,eisen,6,0,winkel)
     ground.block([...punkt(anfang,l+.478),...punkt(anfang+.077,l+.478),...punkt(anfang+.077,r),...punkt(anfang,r)])
   }
 }
}

export function aufgangBelag(id){
 const s=aufgaenge.find(s=>s.id===id)
 if(!s)return
 const {punkt:p,anfang:a,ende:b,l,r}=s
 return [...p(a,l),...p(b,l),...p(b,r),...p(a,r)]
}
