// Private Hauseingänge auf den projizierten Adressachsen. Nur die Stellung
// im Grundriss ist aus Daten abgeleitet. Die Schreinerarbeiten sind eigene
// Spielmotive, mit den Farben der vorhandenen Wohnfassaden abgestimmt.
import {roofLimit} from './eaves.js'
import {setNumber} from './numberplates.js'

const schwarz=0x242526,stahl=0x939795,licht=0xf6e4ba,graphit=0x444643
const glas=[0x466374,0x577779,0x394f58,0x5b6b69]
const werkstein=[0xcabda3,0xafa58e,0xc8bcae,0xbcb29e]
const lack=[0x74492f,0x34534a,0x374f64,0x843f34,0x563b29,0x53695b,0x5c7079,0x977048,0x454745,0xd3c9ac]
const seiten=[-1,1],halb=Math.PI/2

// Das 3D-Modell enthält am Hang auch die Dächer tieferer Anbauten
// unmittelbar unter dem Zugang. Für die lichte Höhe zählt die Traufe
// über der Schwelle. Unterkanten links und rechts getrennt abtasten.
function platz({f,p,eave},roofs,u,base){
 return (mitte,r,v)=>{
   let limit=eave(u+mitte,r)-.257
   const n=Math.ceil(2*r/.073),m=Math.ceil(v/.067)
   for(let i=0;i<=n;i++){
     const a=u+mitte+r*(2*i/n-1)
     for(let j=0;j<=m;j++){
       const d=.013+(v-.013)*j/m
       const [x,,z]=p(a,0,d),h=roofLimit(roofs,x,z)
       if(h>base+.37)limit=Math.min(limit,h-.045)
     }
   }
   return limit-base
 }
}

// Der Beschlag sitzt auf der Schlossseite. Alle Füllungen liegen innerhalb
// desselben Falzes, auch bei Anschlagwechsel und schmaler Seitenscheibe.
function fluegel({k,p,a,box},u,base,h,b,farbe,typ,seite,key){
 const zink=typ===0||typ===3||typ===6?0xd1ac68:0xb6b8ae
 const holz=[0,3,4,6,9].includes(typ),glasfarbe=glas[(key>>7)&3]
 const at=(x,y,d)=>p(u+x*seite,base+y,d)
 function teil(x,y,d,w,t,l,c,m=0){box(u+x*seite,base+y,d,w,t,l,c,m)}
 function rund(x,y,d,r,l,c,m=0){k.cyl(...at(x,y,d),r,l,r,c,m,halb,a)}
 function feld(x,y,w,t,scheibe=true){
   teil(x,y,.151,w+.063,t+.063,.039,schwarz)
   teil(x,y,.168,w+.037,t+.037,.027,scheibe?zink:0xa99172)
   teil(x,y,.182,w,t,.018,scheibe?glasfarbe:farbe,scheibe?34:holz?19:0)
   if(!scheibe)teil(x,y,.195,w-.081,t-.08,.017,farbe,holz?19:0)
 }
 teil(0,h*.5,.12,b,h,.061,farbe,holz?19:0)
 teil(0,.07,.163,b-.013,.104,.023,typ%3?stahl:graphit,6)
 const r=b*.5,w=b-.246
 switch(typ){
  case 0:
   feld(0,h-.491,w,.638)
   teil(0,h-.49,.198,.032,.687,.042,farbe,19)
   for(const t of [-1,1]){
     teil(0,h-.49+t*.109,.198,w+.023,.027,.04,farbe,19)
     feld(t*w*.269,(h-.743)*.5,w*.404,h-1.176,false)
   }
   break
  case 1:
   feld(-.059,h*.5+.027,b-.351,h-.456)
   for(const t of [h*.33,h*.685])teil(-.059,t,.199,b-.327,.048,.04,farbe)
   break
  case 2:
   feld(-b*.228,h*.5+.04,.189,h-.383)
   for(let i=1;i<8;i++)teil(.151,i*h/8,.155,b-.337,.014,.017,graphit)
   break
  case 3:
   for(let i=-3;i<=3;i++)teil(i*b/8,(h+.13)*.5,.155,.014,h-.157,.016,0x402b1f)
   rund(0,h-.472,.161,.502,.077,graphit)
   rund(0,h-.472,.208,.46,.043,zink)
   rund(0,h-.472,.226,.385,.021,glasfarbe,34)
   for(let i=0;i<8;i++)rund(.21*Math.sin(i*Math.PI/4),h-.472+.21*Math.cos(i*Math.PI/4),.232,.017,.014,graphit)
   break
  case 4:
   for(const v of [.227,.697])feld(-.037,v*h,b-.38,v<.5?.427:h*.436,false)
   rund(0,h*.735,.211,.052,.034,zink)
   rund(0,h*.735,.232,.027,.024,schwarz)
   break
  case 5:
   for(let i=0;i<4;i++)feld(-.092,h-.294-i*.393,.265,.265)
   break
  case 6:
   feld(0,h-.412,b-.284,.433)
   for(const s of seiten)teil(s*(b-.284)/6,h-.412,.194,.034,.474,.033,farbe)
   for(const t of [-1,0,1])feld(t*(b-.322)/3,(h-.494)*.5,(b-.322)/3-.081,h-1.004,false)
   break
  case 7:
   for(let i=0;i<3;i++)feld(0,h-.256-i*.274,w,.142)
   teil(0,.724,.158,w,.042,.029,stahl,6)
   break
  case 8:
   feld(-.11,h*.5+.028,b-.442,h-.356)
   for(let i=1;i<6;i++)teil(-.109,h*.16+i*h*.12,.201,b-.409,.023,.033,farbe)
   break
  case 9:
   for(let i=1;i<8;i++)teil((i/8-.5)*b,(h+.13)*.5,.153,.012,h-.158,.017,0x362a21)
   for(const d of [-1,1])feld(d*w*.248,h-.418,.156,.358)
   break
 }
 // Langschild mit Zylinder und entweder Drücker oder durchgehender
 // Griffstange auf zwei Abstandshaltern.
 const s=r-.082
 teil(s,1.008,.176,.064,.235,.051,graphit)
 rund(s,.945,.207,.037,.031,zink)
 teil(s,.943,.227,.008,.021,.011,schwarz)
 if([1,2,5,8].includes(typ)){
   const laenge=typ===8?.933:.663
   for(const t of seiten)teil(s,1.114+t*(laenge/2-.068),.212,.043,.044,.129,zink,6)
   k.cyl(...at(s,1.114,.265),.042,laenge,.042,zink,6)
 }else{
   rund(s,1.078,.213,.044,.071,zink)
   teil(s-.063,1.078,.248,.163,.028,.034,zink,6)
 }
 for(const y of [.283,h-.277])k.cyl(...at(-r-.003,y,.164),.034,.143,.034,zink,6)
}

// Kassetten-, Glas- und Lattendach. Breite und Ausladung richten sich nach
// Wandenden, nächster Ecke und Dachuntersicht. Keine Pfosten im Zugang.
function vordach(s,u,base,limit,w,key,farbe,rahmen){
 const {f,p,k,free,at,box}=s
 if(key%6===0)return
 const typ=(key>>>11)%3
 const b=Math.min(w-.077,1.674+.086*((key>>>5)&7))
 const d=.685+.061*((key>>>12)&7)
 // Die Aussenkante liegt etwas tiefer als der Wandanschluss.
 const oben=Math.min(limit(0,b/2,d+.035),f.h+f.floor-base-.221,
   ...((s.balconyDoors??[]).filter(q=>Math.abs(q.u-u)<2.4).map(q=>q.y-base-.244)))
 const y=Math.min(2.64+.048*(key%5),oben-.138)
 if(y<rahmen+.104||y<2.364)return
 for(let i=-2;i<=2;i++){
   const x=u+i*(b-.214)*.25
   for(const v of [.25,d*.66,d]){
     if(!free(x,v,.179)||base+y-at(x,v)<2.265)return
   }
 }
 const holz=typ===2,col=holz?farbe:graphit,neigung=.067
 const punkt=(x,h,v)=>p(u+x,base+y+h,v)
 const teil=(x,h,v,W,H,D,c,m=0,rx=0)=>box(u+x,base+y+h,v,W,H,D,c,m,rx)
 const hoehe=v=>(d*.5-v)*neigung
 const dick=typ===1?.041:.091
 teil(0,0,d*.5,b-.053,dick,d,typ===1?0x84989b:holz?0x906440:stahl,typ===1?8:holz?19:6,neigung)
 teil(0,hoehe(.046),.046,b,.151,.115,col,holz?19:0)
 teil(0,hoehe(d),d,b,.101,.074,col,holz?19:0)
 if(holz)for(let i=-2;i<=2;i++)teil(i*b/6,-.052,d*.515,.047,.08,d*.94,farbe,19,neigung)
 for(const side of seiten){
   const x=side*(b-.093)/2
   teil(x,0,d/2,.093,.108,d,col,holz?19:0,neigung)
   if(typ===1){
     k.wire(...punkt(x,.047,.096),...punkt(x,hoehe(.83*d)+.055,d*.83),.024,stahl)
     teil(x,.042,.12,.074,.127,.118,stahl)
   }else{
     teil(x,-.192,.127,.08,.492,.086,col,holz?19:0)
     const v=d*.68
     k.wire(...punkt(x,-.39,.126),...punkt(x,hoehe(v)-.046,v),.062,col,'box',holz?19:0)
   }
 }
 // Die Deckenlampe ist am Wandprofil befestigt.
 teil(0,hoehe(.16)-.052,.16,.397,.073,.178,graphit)
 teil(0,hoehe(.16)-.098,.16,.342,.042,.137,licht,12)
 return {typ,d,b,y}
}

export function haustuer({s,u,y},seed,close,id,roofs){
 const {f,p,box,at}=s
 const width=Math.min(2.37,f.pitch*.965,u*2-.03,(f.len-u)*2-.03)
 const base=Math.max(y,at(u-.57,.24),at(u+.57,.24))+.035
 const limit=platz(s,roofs,u,base)
 const key=(seed^Math.imul(Math.round(f.x*47+f.z*173+u*19),0x45d9f3b))>>>0
 const typ=key%10,farbe=lack[(key>>>8)%lack.length],rahmen=werkstein[(seed>>4)&3]
 const seite=key&1024?1:-1
 // Enge Giebel lassen teilweise nur eine schmale Tür ohne Seitenteil
 // zu. Der amtliche Eingangspunkt bleibt dabei im lichten Durchgang.
 let mitte=0,r=.675,oben=limit(0,r,.222)
 if(oben<2.18){
   for(const t of [0,-.114,.114,-.192,.192]){
     const h=limit(t,.548,.222)
     if(h>oben){mitte=t;r=.548;oben=h}
     if(h>=2.198)break
   }
 }
 const lip=Math.max(2.34,f.h+f.floor*.5+Math.min(.89,f.floor*.285)+.14-base)
 const sturz=Math.min(2.191+((key>>>4)%4)*.043,oben-.008)
 const h=sturz-.104
 const x=u+mitte
 const foot=Math.min(y,at(u-width/2,.17),at(u+width/2,.17))-.27
 const top=Math.min(lip,limit(0,width/2,.133))
 if(top>0)box(u,(foot+base+top)*.5,.025,width,base+top-foot,.094,rahmen,37)
 box(x,base+sturz*.5,.069,2*r,sturz,.086,schwarz)
 for(const sign of seiten)box(x+sign*(r-.043),base+sturz*.5,.119,.086,sturz,.101,farbe,19)
 box(x,base+sturz-.037,.119,2*r-.172,.074,.101,farbe,19)
 box(x,base-.083,.122,2*r+.069,.193,.282,0x858582,5)
 box(x,base+.021,.192,2*r-.156,.026,.141,stahl,6)
 const seitenteil=r>.6&&[1,2,4,5,8].includes(typ)
 const lichtbreite=2*r-.185
 const b=lichtbreite-(seitenteil?.265:0)
 if(seitenteil){
   const d=x+seite*(r-.195)
   box(d,base+h*.5,.126,.199,h-.072,.044,glas[(key>>12)&3],34)
   box(x+seite*(r-.321),base+h*.5,.133,.052,h,.078,farbe)
   const n=typ===5?4:typ===4?1:2
   for(let i=1;i<n;i++)box(d,base+h*i/n,.155,.219,.034,.053,farbe)
 }
 fluegel(s,x-(seitenteil?.1325*seite:0),base,h,b,farbe,typ,seite,key)
 // Eriswilstrasse 9b liegt bereits ganz unter dem Nachbarvordach.
 const dach=id===3071687?undefined:vordach(s,u,base,limit,width,key,farbe,sturz)
 const feld=Math.min(1.09,top-sturz-.135,(dach?dach.y-.147:Infinity)-sturz-.049)
 if(feld>.137){
   const y=base+sturz+.038+feld*.5
   box(x,y,.087,1.248,feld+.066,.072,farbe)
   box(x,y,.132,1.147,feld,.041,glas[(key>>7)&3],34)
   for(const t of seiten)box(x+t*.208,y,.161,.028,feld+.036,.034,farbe)
 }
 const brief=close&&width>1.99
 setNumber(s,id,u,base,1.155,brief,.133)
 if(brief){
   const letter=u-(width/2-.172)
   box(letter,base+1.123,.147,.295,.348,.146,0x747975)
   box(letter,base+1.199,.222,.252,.033,.022,schwarz)
   box(letter,base+1.107,.222,.147,.039,.014,0xe4dbbf)
   box(letter+.098,base+1.042,.227,.021,.021,.02,schwarz)
 }
 const t=u+.825
 box(t,base+1.332,.102,.107,.193,.083,graphit)
 box(t,base+1.364,.149,.081,.058,.021,0xe6dbc8)
 box(t,base+1.294,.154,.037,.036,.025,stahl)
 const [X,,Z]=p(x,base,0)
 return {id,x:X,z:Z,dx:f.dx,dz:f.dz,base,typ,farbe,h,b,r,sturz,seitenteil,oberlicht:feld>.137,dach}
}
