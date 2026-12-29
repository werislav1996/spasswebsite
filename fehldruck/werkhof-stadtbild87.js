import {haeuser87,krane87,wagen87,leitern87,aufzug87,schaechte87,tunnel87} from './werkhof-stadt87.js'
import {black,charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'

const P=Math.PI,R=P/2,gelb=0xffbd41,blau=0x3275a0,glas=0x173443,holz=0x79553c,licht=0xffe7b1
export function stadtbild87(k){
 const {box,cyl,flat,wire,sign,begin,end}=k
 const schild=(t,x,y,z,w,a,c,fg=paper)=>sign(t,x,y,z,w,.67,a,fg,c,0,0,48)
 // Die Hauskörper, Fenster und zerstörbaren Teile rendert der Grundriss.
 // Schilder, Beleuchtung, Möbel und Fassadendetails teilen sich die
 // räumlich sortierten Instanzen des übrigen Hofs.
 for(const [nr,{name,x,z,w,d,c,n=1,deck=0}] of haeuser87.entries()){
  const text=(27+nr)+'   /   '+name.toUpperCase()
  for(const a of [-1,1]){
   schild(text,x,deck+3.4,z+a*(d/2+.015),7.8,a>0?0:P,c)
   for(let j=0;j<n;j++){
    const h=deck+4*j
    box(x,h+3.85,z+a*d/2,w,.095,.09,paper,12)
    box(x+w*a/2,h+3.85,z,.13,.12,d,c,6)
    box(x+a*2,h+2.83,z,.081,.15,d*.47,licht,12)
    for(const v of [-1,1]){
     box(x+a*(w/2-.1),h+1.84,z+v*(d/2-1.13),.27,2.22,.09,steel,6)
     box(x+a*2,h+1.52,z+v*(d/2-.13),.19,2.95,.28,c,6)
    }
    if(name.startsWith('Wohnhaus')){
     const l=z+(j%2?-1:1)*4.82
     box(x+a*6,h+.69,l,2.96,.16,1.41,light)
     box(x+a*7,h+.82,l,.73,.15,1.27,paper)
     box(x+a*5.61,h+.81,l,1.93,.09,1.37,j===1?holz:c)
     flat(x,h+.016,z,4,2.26,j%2?0xb7693b:0x51606b)
    }
    if(['Kraftwerk','Kühlhaus','Trafohaus','Maschinenhalle','Montage'].includes(name)){
     for(const v of [-1,1]){
      const u=x+6*a,l=z+3.4*v
      for(let i=-3;i<=3;i++)box(u+.32*i,h+1,l,.11,1.51,2.08,steel,6)
      box(u,h+2,l,2.38,.2,1.81,c,6)
      box(u,h+1.62,l-1.06,.44,.16,.03,v<0?gelb:petrol,12)
     }
    }
   }
  }
  if(name==='Supermarkt'){
   for(const u of [-8,-4,4,8])for(const v of [-3,3])for(let j=0;j<3;j++){
    box(x+u,.4+j*.49,z+v,1.12,.11,3.58,light,6)
    for(let i=-2;i<=2;i++)box(x+u,.62+j*.49,z+v+i*.6,1,.34,.45,[blau,gelb,red,petrol][(3+i+j)%4])
   }
  }
  if(name==='Autowerkstatt'||name==='Reifenlager')for(const a of [-1,1]){
   const u=x+a*7
   box(u,2.29,z,2.42,.29,4.65,c,6)
   box(u,2.67,z,2.26,.57,2.73,glas,6)
   box(u,3.02,z,2.32,.13,2.8,light)
   for(const j of [-1,1])for(const i of [-1,1])cyl(u+1.11*j,1.22,z+1.54*i,.78,.38,.78,black,6,0,0,R)
  }
 }
 for(const a of [-1,1]){
  for(let z=-120;z<=120;z+=6)flat(a*155,.015,z,.15,3,paper,12)
  for(let x=-151;x<=151;x+=6)flat(x,.015,a*127,3,.15,paper,12)
  for(const x of [-4,-45])flat(x+a*3.8,.018,(x===-4?-1:1)*112,.14,34,gelb)
 }
 // Verschiebegleis, Laufrollen, Panzerplatten und Stirnbeleuchtung.
 for(let x=-112;x< -15;x+=1.25)box(x,.031,-112,.26,.065,3.3,holz)
 for(const a of [-1,1]){
  box(-64,.082,-112+a,99,.1,.13,steel,6)
  for(const x of wagen87){
   const z=-112+a*2
   for(const v of [-1,1]){
    const u=x+4.24*v
    box(u,1,z,5.36,.16,.18,gelb,6)
    box(u,3.52,z,5.36,.16,.18,steel,6)
    for(const m of [-1,1]){
     cyl(u+m,.47,z,.91,.25,.91,black,6,R)
     cyl(u+m,.47,z+.14*a,.51,.11,.51,steel,6,R)
     box(u+m,1.84,z,.16,1.33,.22,stahlgrau,6)
    }
   }
   schild('PZ   '+(-x),x,3.29,z+a*.026,2.74,a>0?0:P,black)
  }
 }
 // Trockendock, Poller und Warnmarkierung an der Hafenzufahrt.
 flat(0,.02,114,59,16,0x3f484b)
 for(const a of [-1,1]){
  for(let i=0;i<28;i++)flat(-27+i*2,.025,114+a*8,1.2,.39,gelb,12)
  for(const x of [-19,-8,8,18]){
   box(x,.39,114+a*6,.95,.82,.69,slate,6)
   box(x,.83,114+a*6,1.35,.18,.79,black,6)
  }
 }
 box(19,10.8,118,2.72,.09,.13,paper)
 box(19,11.92,118,.24,.16,.24,red,12)
 box(-5,7.62,117,1.84,.53,1.84,paper,6)
 box(-5,8.18,117,1.85,.36,1.85,red,6)
 // Frachter mit Ladeluken, Reling und Positionslichtern.
 for(const a of [-1,1]){
  for(const u of [-17,-7,7,17]){
   const x=1+u,z=114+6*a
   box(x,.92,z,9,.19,.1,paper,6)
   for(let i=-2;i<=2;i++)cyl(x+1.66*i,3.17,z,.52,.12,.52,glas,6,R)
  }
  for(const x of [-18,-9])box(x,6.61,114+a*3.71,6.11,.12,2.58,steel,6)
  box(22,8.43,114+a*5,.33,.86,.32,a<0?petrol:red,12)
  schild('MS   LIMMAT',16,3.36,114+a*6.14,6.28,a>0?0:P,blau)
 }
 for(const x of [74,87,101,114,127])for(const z of [101,108])for(let i=-4;i<=4;i++)
  box(x+i, z===101?2.56:1.28,z,.089,z===101?5.1:2.55,2.72,stahlgrau,6)
 // Beide Kräne schwenken nur oberhalb des begehbaren Raums.
 const ausleger=krane87.map(({x,z},j)=>{
  for(const a of [-1,1]){
   box(x,9.25,z+3*a,6.55,.4,.55,gelb,6)
   for(const b of [-1,1])wire(x+3*a,9.18,z+3*b,x-3*a,.69,z+3*b,.14,steel)
  }
  box(x,9.52,z,6.55,.33,5.8,slate,6)
  const g=begin(x,9.74,z)
  box(x+3,10.45,z,16,.48,.95,gelb,6)
  box(x-3.88,10.78,z,2.28,1.82,2.85,slate,6)
  box(x,10.51,z,2.42,1.61,2.7,blau,6)
  box(x,10.84,z,2.48,.69,2.76,glas,6)
  for(let i=0;i<=8;i++)box(x+1+1.21*i,10.85,z,.09,.64,.76,steel,6)
  box(x+6,11.18,z,10.42,.12,.91,gelb,6)
  for(const a of [-1,1])box(x+9.77,8.68,z+a*.4,.068,3.56,.068,black,6)
  box(x+9.77,6.84,z,1.2,.5,1.44,gelb,6)
  end()
  return {g,j}
 })
 for(const y of [1,4,7])box(144,y,113,5.05,1.6,5.05,paper)
 for(const {x,z,y,oben} of leitern87){
  const u=x+Math.sign(oben-x)*.72
  for(let i=.24;i<y;i+=.4)box(u,i,z,.1,.074,.91,steel,6)
  for(const a of [-1,1])box(u,y/2+.11,z+a*.48,.11,y+.22,.08,gelb,6)
 }
 const feuer=begin(144,11.42,113)
 box(144,11.42,113,2,.71,2,slate,6)
 box(144,11.42,114.03,1.86,.64,.07,licht,12)
 box(144,11.84,113,2.13,.13,2.13,red)
 end()
 for(const z of [-80,-65,-50]){
  for(let i=0;i<5;i++)cyl(123,.8+i*1.38,z,i===0?4.32:3.78,.19,i===0?4.32:3.78,steel,6)
  cyl(123,6.76,z,3.88,.33,3.88,rotbraun,6)
 }
 // Schächte und Lifte tragen ihre Ziele oben und unten. Die Bühne
 // folgt exakt der Fahrt aus der Simulation, einschliesslich Pausen.
 for(const {x,z,name} of schaechte87)for(const y of [0,-3.2]){
  flat(x,y+.031,z,2.21,1.92,charcoal,6)
  for(const i of [-1,1])flat(x+.94*i,y+.039,z,.12,1.86,gelb,12)
  sign(y?'EG ↑':'UG ↓',x,y+.042,z,1.59,.58,0,paper,blau,0,-R,48)
  if(y)sign(name.toUpperCase(),x,-3.15,z+.75,1.75,.28,0,paper,blau,0,-R,44)
 }
 const lifte=aufzug87.map(({x,z,y,oben})=>{
  for(const a of [-1,1])for(let j=0;j<y;j++)box(x-.2,j+.54,z+a*1.32,.06,.31,.3,black)
  sign('LIFT ↓',oben,y+.035,z,1.81,.69,-R,black,gelb,0,-R,48)
  const g=begin(x,0,z)
  box(x,.016,z,1.83,.078,2.38,slate,6)
  for(const a of [-1,1])box(x,.055,z+1.1*a,1.83,.057,.13,gelb,12)
  sign('LIFT ↑',x,.064,z,1.82,.69,R,black,gelb,0,-R,48)
  end()
  return {g,x,z,y}
 })
 for(const [l,r,a,b] of tunnel87){
  const quer=r-l>b-a,L=quer?r-l:b-a,x=(l+r)/2,z=(a+b)/2
  for(let j=3;j<L;j+=6){
   const u=quer?l+j:x,v=quer?z:a+j
   box(u,-.34,v,quer?.36:2,.13,quer?2:.36,licht,12)
   flat(u,-3.183,v,quer?4:3,quer?3:4,0xfff1be,13)
  }
  box(x,-.69,z,quer?r-l:.19,.18,quer?.19:b-a,gelb,6)
 }
 for(const a of [-1,1]){
  box(-42,-3.12,-111+a*.85,36,.12,.12,steel,6)
  flat(-42,-3.17,-111+a*2,36,.19,gelb,12)
  schild('U2    WERKHOF WEST',-40,-1.26,-111+a*6.88,9.24,a>0?P:0,blau)
  if(a>0)for(const z of [-55,-40])for(const x of [-146,-129]){
   box(x,-1.62,z,2.27,.56,2.44,glas,6)
   for(const u of [-1,1])flat(x+u*1.66,-3.17,z,.13,5.71,white)
  }
 }
 return (s,opt)=>{
  const t=opt.motion?0:s.hof.zeit
  for(const {g,j} of ausleger)g.rotation.y=j*P+.88*Math.sin(.21*t+j)
  feuer.rotation.y=t*1.73
  const f=s.hof.fahrt84
  for(const {g,x,z,y} of lifte){
   const aktiv=f?.art==='lift'&&f.mitte===x&&f.zielZ===z
   g.position.y=aktiv?s.p.y:Math.abs(s.p.y-y)<.1&&Math.hypot(s.p.x-x,s.p.z-z)<4?y:0
  }
 }
}
const stahlgrau=0x526171,rotbraun=0x994136
