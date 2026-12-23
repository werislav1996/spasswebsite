// Ortsfester Schlüssel. Eine zusätzlich gesetzte Kiste verschiebt die
// folgenden Baum- und Möbelvarianten auch nach einem Kartenwechsel nicht.
export function standort(x,z,y=0){
 let a=Math.imul(Math.round(x*100),0x1a3f1f)^Math.imul(Math.round(z*100),0x56a385)^Math.imul(Math.round(y*100),0xbe44d)
 a=Math.imul(a^(a>>>16),0x7feb352d)
 a=Math.imul(a^(a>>>15),0x846ca68b)
 return (a^(a>>>16))>>>0
}
export function nadelbaum(k,x,y,z,size=1,snow=false,nah=false){
 const seed=standort(x,z,y),art=seed%5,wuchs=.84+(seed>>>4&15)*.018,breite=.8+(seed>>>10&15)*.014
 const a=(seed>>>17&255)*.02454,krone=nah?2.49:3.82
 const stock=nah?3.24:4.63,mitte=nah?2.556:3.17
 const ast=(nah?.85:1.41)*wuchs,anzahl=art===4?4:art===2?2:3
 const laenge=size*stock*wuchs
 const palette=[[0x204639,0x285640,0x386544],[0x243f31,0x345039,0x50653f],[0x2e4945,0x365753,0x4c6960]][seed%3]
 k.cyl(x,y+laenge/2,z,(nah?.47:.48)*size,laenge,(nah?.47:.48)*size,[0x654735,0x604734,0x503e31][art%3],19)
 for(let j=0;j<anzahl;j++){
  const u=j/(anzahl-1),w=size*krone*breite*(1-u*(art===3?.54:.39))
  const v=2*j/(anzahl-1),Y=y+size*(mitte*wuchs+ast*v),H=size*(nah?2.83:4.13)*(art===2?1.24:art===4?.83:1)*wuchs
  const r=(.048+.087*(art===1))*w*(1-u),X=x+r*Math.sin(a+j*2.1),Z=z+r*Math.cos(a+j*2.1)
  k.shaft(X,Y,Z,w,H,w*(.86+.035*art),palette[Math.round(u*2)],0,0,a+.66*j)
  if(snow)k.shaft(X,Y+H*.131,Z,w*.77,H*.777,w*.77*(.86+.035*art),0xf3f6fa,0,0,a+.66*j)
 }
 // Abgebrochene Äste und einseitig hängende Zweige bleiben in der Krone.
 for(let j=0;j<(seed>>>15&3);j++){
  const r=(.19+.069*j)*size*krone,t=a+j*2.39,v=y+size*(mitte*.64+.41*j)*wuchs
  k.wire(x,v,z,x+r*Math.sin(t),v-size*.34,z+r*Math.cos(t),.104*size,0x5a4331)
 }
}
