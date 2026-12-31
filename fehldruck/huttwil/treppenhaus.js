// Platten um das Treppenloch erhalten auch an der Schnittkante eine
// Stirnfläche. Bei versetzten Räumen betrifft das nur eine der Platten.
export function deckenplatte(box,a,b,c,d,y,h,farbe,loch,modus=0){
 const feld=(l,r,v,t)=>{
   if(r-l>.001&&t-v>.001)box((l+r)/2,y,(v+t)/2,r-l,h,t-v,farbe,modus)
 }
 if(!loch||loch.l>=b||loch.r<=a||loch.v>=d||loch.t<=c){
   feld(a,b,c,d)
   return
 }
 const l=Math.max(a,loch.l),r=Math.min(b,loch.r)
 feld(a,l,c,d)
 feld(r,b,c,d)
 feld(l,r,c,loch.v)
 feld(l,r,loch.t,d)
}

export function stockhuelle(r,letzte){
 const {l,v,t,h,box,stiege,farben:[boden,wand,decke,rand]}=r
 const b=r.r
 deckenplatte(box,l,b,v,t,-.09,.18,boden,stiege,r.key==='coop'||r.key==='flyer'?61:63)
 deckenplatte(box,l,b,v,t,h+.048,.096,decke,letzte?null:stiege)
 for(const s of [-1,1]){
   const x=s<0?l:b,d=s<0?v:t
   box(x+s*.056,h/2,(t+v)/2,.112,h+.02,t-v+.08,wand)
   box((l+b)/2,h/2,d+s*.056,b-l,h+.02,.112,wand)
   for(const y of [.065,h-.08]){
     box(x-s*.013,y,(t+v)/2,.03,.136,t-v,y<1?rand:decke)
     box((l+b)/2,y,d-s*.013,b-l,.136,.03,y<1?rand:decke)
   }
 }
}

// Handlauf, Trittfläche und Einfassung wechseln mit der Nutzung.
const profile={
 post:[0x814a35,0xc7b6a0,0xede1c2],
 coop:[0xb26d71,0xbebcb9,0xf3f1e8],
 brocki:[0x744227,0xc58d54,0xf3cd83],
 flyer:[0x333e49,0xa8afb1,0xe0e6e1],
 ottos:[0x444046,0xb7aaa0,0xe8e1cf],
 biofarm:[0x805735,0xc7ab87,0xf3deba]
}

// Zwei gegenläufige Treppenarme teilen sich ein waagrechtes Podest.
export function treppenhaus(r){
 const {stock,box,sign,wire,farben:[,wand,,rahmen,akzent]}=r
 const {l,r:b,v,t,mitte:m,ende}=stock[0].stiege
 const hoch=stock.at(-1).y+stock.at(-1).h
 const [griff,stufe,kante]=profile[r.key]
 const stahl=r.key==='coop'?griff:0x595d60,licht=0xfff7d9
 const holz=r.key==='brocki'||r.key==='biofarm'
 const w=(b-l)*.5,breite=b-l
 for(const s of [-1,1]){
   const x=m+s*(w-.047)
   box(x,hoch*.5,(v+t)/2,.094,hoch,t-v,wand)
   box(x,hoch*.5,v+.019,.114,hoch,.093,rahmen)
 }
 box(m,hoch*.5,t-.053,breite-.16,hoch,.106,wand)
 // Bei hohen Hallen bleibt die Wegweisung auf Augenhöhe lesbar.
 for(const side of [-1,1]){
   const x=side<0?l:b
   if(x-r.l<1||r.r-x<1||r.foyer&&v<r.v&&x>r.foyer[1]-1)continue
   const y=Math.min(r.vorhoehe??r.h,3.30)-.615
   box(x+side*.031,y,v+.862,.071,.516,1.593,rahmen)
   box(x+side*.065,y-.214,v+.862,.03,.048,1.482,akzent)
   sign('↑  '+stock[0].titel,x+side*.091,y+.027,v+.862,1.34,.169,licht,rahmen,side*Math.PI/2)
 }
 const halb=[0,...stock.map(g=>g.y)]
 for(const g of stock){
   const {n,fuss,tritt,steigung}=g.stiege,mitte=fuss+n*steigung
   box(m,mitte-.094,(ende+t)/2,breite-.182,.188,t-ende,stufe,holz?19:0)
   box(m,mitte+.171,t-.149,breite-.196,.354,.106,rahmen)
   for(const s of [-1,1]){
     const x=m+w*.5*s
     for(let j=0;j<n;j++){
       const y=fuss+(s<0?j+1:2*n-j)*steigung,d=v+(j+.5)*tritt
       box(x,y-steigung*.5-.048,d,w-.059,steigung+.096,tritt+.006,stufe,holz?19:0)
       box(x,y-.017,d,w-.053,.034,tritt+.011,kante)
       box(x,y+.003,d+s*(.5*tritt-.047),w-.092,.007,.044,rahmen)
     }
     // Handlauf auf Wandkonsolen, Pfosten auf der Innenseite.
     for(const a of [.064,w-.19]){
       const x=m+s*a
       for(let i=0;i<=n;i++){
         const d=v+i*tritt,y=fuss+(s<0?i:2*n-i)*steigung
         if(a<w/2)box(x,y+.451,d,.041,.974,.043,stahl)
         else if(i%3===0)wire(x,y+.89,d,x+s*.104,y+.89,d,.043,stahl)
       }
       for(const h of a<w/2?[.53,.945]:[.945])
         wire(x,(s<0?fuss:g.y)+h,v,x,mitte+h,ende,h<.8?.032:.067,h<.8?stahl:griff)
     }
   }
   // Farbiges Brüstungsband mit runden Wandleuchten im Wohnhaus.
   if(r.key==='coop')for(const side of [-1,1]){
     const x=m+side*(w-.112)
     box(x,mitte+.234,(ende+t)/2,.044,.478,t-ende,griff)
     r.ell(x,mitte+2.195,(ende+t)/2,.195,.423,.423,stahl)
     r.ell(x-side*.073,mitte+2.195,(ende+t)/2,.103,.364,.364,licht,12)
   }
   box(m,mitte+1.709,t-.154,breite-.281,.696,.075,rahmen)
   sign('↑  '+g.nr+'. OG    /    '+g.titel,m,mitte+1.712,t-.213,breite-.552,.247,licht,rahmen)
   box(m,mitte+2.148,t-.214,breite-.473,.06,.247,stahl)
   box(m,mitte+2.11,t-.219,breite-.584,.026,.196,licht,12)
 }
 for(const [i,y] of halb.entries()){
   const decke=i===0?(r.vorhoehe??r.h):stock[i-1].h,h=Math.min(3.06,decke)
   if(decke>h)box(m,y+(h+decke)*.5,v+.078,breite,decke-h,.128,wand)
   const a=halb[i+1]===undefined?hoch:halb[i+1]
   box(m,(y+a)*.5,v+.03,.126,a-y,.148,rahmen)
   box(m,y+h-.17,v+.045,breite,.352,.154,rahmen)
   box(m,y+h-.367,v+.004,breite-.19,.032,.098,akzent)
   for(const s of [-1,1]){
     const x=m+w*.5*s
     const zu=s<0?i===stock.length:i===0
     if(zu){
       box(x,y+(h-.303)*.5,v+.094,w-.108,h-.305,.143,wand)
       box(x,y+1.54,v+.004,w-.228,.768,.067,rahmen)
       sign(i?i+'. OG':'EG',x,y+1.54,v-.054,.61,.364,licht,rahmen)
     }else{
       const label=s<0?'↑  '+stock[i].titel:i===1?'↓  Erdgeschoss':'↓  '+(i-1)+'. OG'
       sign(label,x,y+h-.169,v-.052,w-.182,.171,licht,rahmen)
     }
   }
 }
}
