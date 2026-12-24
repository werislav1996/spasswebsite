// Meggen. Vier Einschnitte im Hang verbinden den oberen Park mit Garage,
// Gästeplatz, Liegewiese und Seeweg. Alle Masse in m, Süden in +Z.
const stein=0xa49a86, kante=0xc6b79d, eisen=0x354144, holz=0x866246, licht=0xffd397
const rasen=0x506746, moos=0x435b40, kies=0xaca191, sand=0xb8ab90, platte=0xbcb5a5
const R=Math.PI/2
// Die zusätzlichen Felder benutzen den Bodenindex und die Trefferplatten
// aus swiss-karte. Ihre Namen werden auch bei einem Quergang angezeigt.
function feld(m,name,phase,y,l,r,n,s,farbe,stil=23){
 const f={name,phase,x:(l+r)/2,z:(n+s)/2,y,w:r-l,d:s-n,farbe,stil,mat:'concrete',park:true}
 ;(m.podeste??=[]).push(f)
}
function bau(m,id,x,y,z,w,h,d,farbe,stil=17,mat='concrete',modell=false){
 const b={kind:'sbau',id,x,y,z,w,h,d,bau:true,farbe,stil,mat,modell}
 m.solids.push(b)
 return b
}
export function trenne(m,p,q){
 for(const [a,b] of [[p,q],[q,p]])m.links[a.i]=m.links[a.i].filter(([i])=>i!==b.i)
 m.ways=m.ways.filter(({a,b})=>!(a.i===p.i&&b.i===q.i||a.i===q.i&&b.i===p.i))
}
function grund(m){
 const oben=(...a)=>feld(m,'Waldtor',1,4,...a),west=(...a)=>feld(m,'Rosengarten',1,4,...a)
 const hof=(...a)=>feld(m,'Gästeplatz',1,0,...a),park=(...a)=>feld(m,'Poolrand',6,4,...a)
 const unten=(...a)=>feld(m,'Gartenweg',2,0,...a),ufer=(...a)=>feld(m,'Seeweg',6,0,...a)
 oben(-63,30,-65,-26.5,rasen)
 oben(30,39,-65,-61,moos)
 west(-63,-24.6,-26.5,16,moos)
 oben(-17.4,0,-26.5,6,rasen)
 feld(m,'Kieskurve',1,0,-24.6,0,6,16,kies,4)
 // Der Vorplatz endet erst an der Stirn der beiden Treppentürme.
 hof(0,30,-26.5,-10.85,moos)
 hof(5.7,18.98,-10.85,0,kies,4)
 hof(24,30,-10.85,0,rasen)
 hof(30,72,-25,0,rasen)
 unten(24,72,0,27.5,moos)
 unten(35.5,72,27.5,54,moos)
 west(-63,-13,16,46.5,rasen)
 park(-13,0,16,46.5,moos)
 park(0,9,16,25.5,platte,3)
 park(9,19,17.25,25.5,platte,3)
 park(19,24,16,25.5,platte,3)
 // Der Bodenindex endet an jeder Beckenseite. Kein unsichtbarer Deckel.
 park(0,7,25.5,34,platte,3)
 park(20,24,25.5,34,platte,3)
 park(0,24,34,46.5,platte,3)
 park(24,35.5,27.5,46.5,rasen)
 ufer(-63,35.5,46.5,54,moos)
 ufer(-63,72,54,71.5,rasen)
 // Die eigentlichen Anlegestege bleiben auf ihren ursprünglichen Korridoren.
 // Auch die kurzen Anschlüsse vom Kies zur ersten Bohle laufen über m.ways.
}
function einfassung(m){
 // Längs- und Querwände folgen dem Sockel, die Abdeckung liegt auf Griffhöhe.
 const rand=(l,r,n,s,oben=4.74,unten=-.52)=>{
  const x=(l+r)/2,z=(n+s)/2,w=r-l,d=s-n
  bau(m,'Gartenmauer',x,(oben+unten)/2,z,w,oben-unten,d,stein,2)
  bau(m,'Deckstein',x,oben+.045,z,w+.08,.09,d+.08,kante,5)
 }
 rand(-24.9,-24.6,-26.5,16)
 rand(-17.4,-17.1,-26.5,6)
 // Nur der Handlauf ragt über das obere Gelände. Vom Wohnzimmer
 // her bleibt der Seespiegel über die vordere Steinkante sichtbar.
 function aussicht(l,r,n,s){
  rand(l,r,n,s,3.95)
  const x=(l+r)/2,z=(n+s)/2
  bau(m,'Gartengeländer',x,4.89,z,r-l,.069,.072,eisen,0,'metal')
  for(let i=0,iMax=Math.ceil((r-l)/3.1);i<=iMax;i++)
   bau(m,'Geländerpfosten',l+(r-l)*i/iMax,4.442,z,.066,.896,.066,eisen,0,'metal')
 }
 aussicht(-17.1,0,5.7,6)
 aussicht(-24.6,0,16,16.3)
 rand(-.3,0,-26.5,0)
 rand(0,30,-26.8,-26.5)
 rand(29.7,30,-60,-26.8)
 rand(23.7,24,16,27.5)
 // Öffnung für das obere Podest der Gartenstiege.
 rand(24,27,27.5,27.8)
 rand(30,35.5,27.5,27.8)
 rand(35.2,35.5,27.8,46.5)
 for(const [a,b] of [[-63,-31.5],[-20.5,.35],[5.95,35.2]])aussicht(a,b,46.19,46.5)
 for(const [a,b] of [[-31.5,-27.5],[-24.5,-20.5]])rand(a,b,46.5,46.76,3.96)
 // Einfassungen entlang der Grundstücksgrenze.
 rand(-63,-62.6,-65,46.5,5.12)
 rand(-62.6,39,-65,-64.6,4.86)
 rand(71.6,72,-25,71.5,1.16)
 rand(-63,-62.6,46.5,71.5,.84)
 for(const [l,r,n,s,y,h] of [[-14,17,-57.8,-56.7,4,1.33],[18.6,28,-58,-57,4,1.06],
  [-51.7,-50.6,-54,-47,4,1.45],[-51.7,-50.6,-36.1,-30.2,4,1.29],
  [-41.5,-40.55,-6.4,6,4,1.06],[-41.5,-40.55,13,17.8,4,.89],
  [-39,-30.6,4.8,5.6,4,.63],[-39.8,-34,31,31.76,4,.84],
  [32,39,-11.6,-10.7,0,1.18],[42,44,-11.6,-10.7,0,.86],[52,60,-11.6,-10.7,0,.91],
  [54,55,-24,-22.55,0,1.21],[56,64,-24,-22.96,0,.99],[49.7,50.55,-9,3.6,0,1.25],
  [42.6,43.4,-6,7,0,.86],[18.9,23.7,41.5,42.41,4,.66]]){
  const b=bau(m,'Eibenhecke',(l+r)/2,y+h/2,(n+s)/2,r-l,h,s-n,0x344d34,23,'wood')
  b.hecke=true
 }
 rand(32,42,-11.7,-11.33,.61,-.2)
 rand(51,63,-11.7,-11.33,.61,-.2)
 rand(-41.45,-41.13,6,13,4.41,3.9)
 rand(-40.8,-35.5,18,18.43,4.36,3.84)
 // Die Blickachse entlang der Torpfeiler bleibt bis zur Kurve frei.
 for(const [x,z,y] of [[-51.9,-37.02,4],[-51.9,-44.78,4],[34.13,-64.1,4],[34.13,-57.83,4],[-11.5,37.38,4],[-11.5,42.62,4]]){
  const h=x===-51.9?2.91:2.21
  bau(m,'Torpfeiler',x,y+h/2,z,.67,h,.67,stein,2)
 }
 bau(m,'Waldtor',-51.9,7.05,-40.9,2.42,.31,8.83,holz,19,'wood')
 ;(m.schutz??=[]).push({x:-51.9,y:5.5,z:-40.9,w:2.42,h:3.15,d:8.83,klang:'street'})
 for(const z of [35.31,44.55])for(const x of [-54.2,-49.85,-45.5,-41.15])
  bau(m,'Pergolastütze',x,5.48,z,.2,2.96,.2,holz,19,'wood')
 for(const z of [8,13])bau(m,'Torwange',-.19,1.51,z,.38,3.02,.2,stein)
 bau(m,'Garagensturz',-.18,3.42,10.5,.48,.86,5.24,stein)
 bau(m,'Garagentor',-.57,2.995,10.5,1.46,.15,5.68,eisen,6,'metal')
 for(const [x,z] of [[7.68,23.76],[9.76,23.76]])bau(m,'Gartenliege',x,4.45,z,1.74,.9,.48,holz,19,'wood',true)
 for(const [x,z] of [[-15.73,77.2],[-15.73,89.8],[-6.21,88.8],[-15.73,95.9],[-6.21,95.9],[18,71.8],[28.2,79.1]])
  bau(m,'Poller',x,.135,z,.24,.95,.24,holz,19,'wood',true)
 for(const [x,z,y,h] of [
  [-59,-47.4,4,10],[-55.3,-33,4,9],[-43,-43.7,4,8],[-33,-51,4,10],[-15,-39.6,4,11],
  [-7,-21,4,9],[-58,10.4,4,13],[-37,9.37,4,8],[-59,29,4,8],[-29,20.38,4,10],
  [-35,27.1,4,9],[-40.2,22.5,4,12],[-17.2,34,4,8],[-7.2,21.5,4,8],[30.8,35.9,4,11],
  [36,-16.5,0,11],[56.4,-13.1,0,9],[38,2.7,0,10],[56,7.37,0,12],[55,20.5,0,11],
  [48.6,28.8,0,10],[62,42,0,12],[49,46.9,0,8],[53.5,55.7,0,11],[36,61.2,0,9],
  [-47.4,51,0,12],[-41,59,0,10],[-18.9,54,0,9],[-17,62.7,0,7],[-13.55,55.84,0,5.3],[16.2,57.3,0,6],
  [-42,69,0,8],[-47,65,0,9],[31.5,69,0,8]]){
  const b=bau(m,'Linde',x,y+h*.22,z,h*.058,h*.44,h*.058,0x5c4535,19,'wood',true)
  b.baum=h
 }
}
export function park(m,{P,W,L,N}){
 grund(m)
 einfassung(m)
 // Ein Kiesweg lief mitten durch die West- und Ostwand des Badehauses.
 // Der öffentliche Weg bleibt auf der Gartenseite der Umkleide.
 trenne(m,N.Pergola,N.Poolrand)
 trenne(m,N.Pergola,N.Gartenpforte)
 L(['Pergola',P('Laubengang',-33.6,35.24,4,6),P('Badehaus Nord',-18.52,35.24,4,6),'Gartenpforte'],3.2,'walk')
 trenne(m,N.Gästeplatz,N.Raucherplatz)
 L(['Gästeplatz',P('Windschutz',50.27,-15.75,0,1),'Raucherplatz'],2.1,'walk')
 // Der Buchsbaum steht vor der Parkbucht. Der Fussweg geht westlich vorbei.
 trenne(m,N.Seitentor,N.Gästeplatz)
 const vor=P('Kiesvorfahrt',44,-25,0,1)
 W(N.Seitentor,vor,6.8,'walk')
 L([vor,P('Parkbucht',44,-19.32,0,1),'Gästeplatz'],2.8,'walk')
 const rampe=m.ways.find(e=>e.a===N.Garagenrampe&&e.b===N.Kieskurve)
 rampe.a={...rampe.a,z:-26.5}
 rampe.b={...rampe.b,z:6}
 rampe.w=7.2
}
function boeschung(m,e){
 const {a,b,w}=e,dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
 // Die Stützwangen folgen der Rampe stückweise. Sie reichen bis auf
 // den unteren Boden und haben an beiden Enden eine offene Stirn.
 const n=Math.ceil(L/1.4)
 for(const s of [-1,1])for(let i=0;i<n;i++){
  const u=(i+.5)/n,v=s*(w*.5+.17),x=a.x+dx*u+v*dz/L,z=a.z+dz*u-v*dx/L
  const top=a.y+(b.y-a.y)*u+.745
  bau(m,'Brüstungsmauer',x,(top-.46)/2,z,Math.abs(dx/n)+.22,top+.46,Math.abs(dz/n)+.22,stein,2)
 }
}
// Diese Anschlüsse benötigen die Türen und Nebenräume aus schliessen()
// und die auf die tatsächliche Schwelle gekürzten Rampen.
export function parkAnschluesse(m){
 const N=m.nodes
 const loge=m.points.find(p=>p.door!=null&&m.doors[p.door].to==='Pförtnerloge')
 trenne(m,loge,N.Gästeplatz)
 // Der zweite Weg der Loge führt jetzt ebenfalls um den Windschutz.
 for(const e of m.ways){
  const {a,b}=e
  if(e.kind==='indoor'||![a,b].some(q=>['Waldtor','Heckenweg','Garagenrampe','Kieskurve','Seitentor','Kiesvorfahrt','Parkbucht','Raucherplatz','Windschutz','Gästeplatz','Gartenweg','Rosengarten','Rosenbeet','Pergola','Laubengang','Badehaus Nord','Gartenpforte','Poolrand','Badesteg','Bootsanleger','Badehaus'].includes(q.name)))continue
  e.nurWeg=e.park=true
  if(a.name==='Poolrand'&&b.name==='Seeweg'){
   e.a={...a,z:46.5}
   e.w=5.1
  }
  if(a.y>b.y&&a.name!=='Garagenrampe')boeschung(m,e)
 }
 // Die Loge und das Bootshaus erhalten dieselbe Holzschalung wie das Tor.
 for(const b of m.solids){
  if(b.kind!=='swall')continue
  const schutz=b.x>50&&b.x<55&&b.z<-16
  const huette=(Math.abs(b.x-23)<4.2&&Math.abs(b.z-63)<3.8)||(Math.abs(b.x-64)<4.2&&Math.abs(b.z+18)<3.8)
  if(schutz||huette)Object.assign(b,{bau:true,mat:'wood',farbe:schutz?0x8a674a:0x8c6241,stil:19})
 }
 // Zum erhaltenen nördlichen Laden kommt der Ausblick auf den südlichen
 // Anleger. Der Durchgang und beide vorhandenen Tür-IDs bleiben gleich.
 const wand=m.solids.find(b=>b.kind==='swall'&&b.z===66.5&&b.x>24&&b.w>3)
 const {x,z,w,d}=wand
 Object.assign(wand,{y:.51,h:1.02})
 m.solids.push({kind:'sglass',x,y:1.77,z,w,h:1.5,d,mat:'glass'})
 bau(m,'Fenstersturz',x,3.36,z,w,1.68,d,holz,19,'wood')
}

// Dünne Wegeauflagen. Neigung und Richtung werden aus denselben gekürzten
// Endpunkten wie im Bodenindex gewonnen, auch auf der schrägen Vorfahrt.
function profil(k,e){
 const {a,b,w}=e,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dz),d=Math.hypot(L,dy)
 const yaw=Math.atan2(dx,dz),rx=-Math.atan2(dy,L)
 const ort=(v,u,h)=>[a.x+dx*u+v*dz/L,a.y+dy*u+h,a.z+dz*u-v*dx/L]
 const band=(v,h,B,H,farbe,stil=0)=>k.box(...ort(v,.5,h),B,H,d,farbe,stil,rx,yaw)
 return {yaw,rx,ort,band,d,w}
}
function wege(k,m){
 const {box:B,flat:F,cyl:C}=k
 for(const r of m.podeste)if(r.park)F(r.x,r.y+.007,r.z,r.w,r.d,r.farbe,r.stil)
 // Aus den angrenzenden Rasenfeldern werden Inseln ausgeschnitten, wo das
 // Gartenhaus, die Loge oder das Bootshaus einen eigenen Holzfussboden haben.
 for(const {x,y,z,w,d} of [m.nodes.Gartenhaus,m.nodes.Badehaus,m.nodes.Pförtnerloge,m.nodes.Bootshaus])
  F(x,y+.011,z,w-.1,d-.1,holz,19)
 F(52,.012,-18,25,14,kies,4)
 F(-47.5,4.012,39.8,15.23,11.34,sand,22)
 F(-48,4.012,-4,15.68,13.46,sand,22)
 F(-19.93,.014,10.5,9.3,7.48,0x8c847b,4)
 for(const e of m.ways){
  if(!e.park)continue
  const {a,b}=e
  const {ort,band,d,w,yaw}=profil(k,e)
  if(a.y!==b.y){
   const garage=a.name==='Garagenrampe'
   band(0,-2.44,w-.08,4.49,stein,2)
   band(0,-.104,w,.218,d>30?kies:0xb9ad97,d>30?4:22)
   for(const s of [-1,1]){
    band(s*(w*.5-.18),.024,.29,.038,kante,5)
    if(garage){
     band(s*2.4,.027,.078,.028,eisen,7)
     for(let j=1;j<=6;j++){
      const [x,y,z]=ort(s*3.57,j/7,.57)
      B(x,y,z,.12,.24,.57,eisen)
      B(x-s*.07,y-.026,z,.027,.11,.414,licht,12)
     }
    }else{
     band(s*(w*.5+.17),.876,.36,.105,kante,5)
     band(s*(w*.5+.17),.979,.096,.079,holz,19)
     for(let i=0;i<=d/3;i++)B(...ort(s*(w*.5+.17),i/Math.ceil(d/3),.872),.055,.19,.055,eisen)
    }
   }
   continue
  }
  // Die hölzernen Ausleger treffen sich auf der breiten Plattform.
  if(a.name==='Badesteg'||b.name==='Badesteg'||a.name==='Bootsanleger'||b.name==='Bootsanleger'){
   band(0,-.115,w,.245,0x846850,19)
   for(const s of [-1,1])band(s*(w/2-.076),-.042,.149,.176,0x665443,19)
   continue
  }
  if(!['Waldtor','Heckenweg','Kieskurve','Gartenweg','Gästeplatz','Gartenpforte','Rosengarten','Rosenbeet','Pergola','Laubengang','Badehaus Nord','Garagenrampe'].includes(a.name))continue
  const auto=e.kind==='road',breite=auto?w:Math.min(w,2.42)
  band(0,.013,breite,.013,auto?kies:sand,auto?4:22)
  for(const i of [-1,1])band(i*(breite*.5-.074),.018,.148,.017,auto?stein:kante,5)
  if(auto&&a.name==='Waldtor'){
   for(const side of [-1,1])band(.934*side,.021,.29,.009,0x938a79,4)
   C(b.x,3.996,b.z,7.18,.055,7.18,kies,4)
  }
 }
 // Auf die Garagenseite öffnet sich die Kurve zu beiden Wandenden.
 F(-21,4.015,-29.25,7.2,5.5,kies,4)
 F(-21,.014,7.13,7.2,2.26,kies,4)
 F(5.5,.015,63,26.7,4.84,kies,4)
 F(23,.014,68.9,9.1,4.8,kies,4)
 F(47,.011,4,3.6,18.8,kies,4)
 F(30, .02,13.5,11.98,3.4,kies,4)
 F(-2.2,4.017,29.5,4.4,23,platte,3)
 for(const [x,z,w,d] of [[12,20.35,24,.21],[12,20.63,24,.063],[12,35.16,24,.188],[12,35.44,24,.065],[6.13,29.85,.067,10.7],[20.85,29.85,.067,10.7],[-.16,27,.29,21.95],[23.82,28,.34,20],[11.86,45.4,24,.36]])
  F(x,4.019,z,w,d,stein,5)
 // Das Kiesbett geht an der Uferkante bündig in die Bohlen über.
 B(4.5,-.33,71.47,135,.53,.17,0x827568,2)
 for(const {x,z,w,d} of [m.nodes.Badesteg,m.nodes.Bootsanleger]){
  F(x,.026,z,w,d,0x94755b,19)
  for(let j=1;j<d/.32;j++)F(x,.03,z-d/2+j*.32,w-.14,.013,0x4d3e34)
  for(const s of [-1,1]){
   B(x+s*(w/2-.062),-.11,z,.138,.29,d,0x6e543e,19)
   for(let i=0;i<d/3;i++)C(x+s*(w/2-.21),-.35,z-d/2+.47+i*3,.19,.93,.19,0x483832,19)
  }
 }
 for(const b of m.solids)if(b.id==='Poller'){
  C(b.x,b.y,b.z,.24,b.h,.24,0x694b36,19)
  C(b.x,.594,b.z,.27,.069,.27,0x445052,6)
  C(b.x,.425,b.z,.251,.084,.251,0xe3debf)
 }
}
function tore(k,m){
 const {box:B,cyl:C,flat:F}=k
 for(const z of [-44.78,-37.02]){
  B(-51.9,6.865,z,.78,.132,.78,kante,5)
  B(-52.28,6.084,z,.106,.54,.327,eisen)
  B(-52.345,6.074,z,.033,.424,.263,licht,12)
  F(-52.48,4.037,z,3.6,3.35,0xe6ad5c,13)
 }
 B(-51.9,7.245,-40.9,2.68,.13,9.14,eisen,6)
 B(-52.265,5.202,-37.02,.09,.54,.56,eisen)
 k.sign('38',-52.318,5.21,-37.02,.44,.38,-R,0xffedc8,eisen)
 for(let j=0;j<8;j++)B(-52.86+.271*j,6.886,-40.9,.097,.061,8.15,0x614631,19)
 B(-52.77,6.842,-40.9,.085,.036,7.1,licht,12)
 B(-52.255,5.33,-44.78,.088,1.05,.579,eisen,6)
 k.sign('38',-52.307,5.556,-44.78,.447,.394,-R,0xffedc8,eisen)
 for(let j=0;j<4;j++)B(-52.305,5.25-j*.04,-44.78,.014,.016,.277,0x17232b)
 C(-52.327,4.972,-44.78,.134,.052,.134,0xc1a473,0,0,0,R)
 C(-52.366,4.972,-44.78,.078,.022,.078,licht,12,0,0,R)
 for(const [x,z,sy] of [[34.13,-64.1,4],[34.13,-57.83,4],[-11.5,37.38,4],[-11.5,42.62,4]]){
  B(x,sy+2.24,z,.784,.13,.784,kante,5)
  B(x-.35,sy+1.71,z,.08,.329,.216,eisen)
  B(x-.399,sy+1.687,z,.026,.226,.167,licht,12)
 }
 // Ein offener, zurückgeschobener Torflügel. Der Heckenweg bleibt frei.
 for(let j=0;j<18;j++)B(-51.9,5.135,-36.59+j*.167,.092,2.11,.074,eisen,6)
 for(const y of [4.28,6.02])B(-51.9,y,-35.16,.116,.09,3.18,eisen)
 // Führungen, eingefahrene Lamellen, Entwässerungsrinne und Streiflicht.
 for(const z of [8.13,12.87])B(-.296,1.458,z,.143,2.916,.056,eisen,6)
 for(let j=0;j<4;j++)B(-.441,3.211+j*.168,10.5,.122,.146,4.8,0x626d6b,6)
 B(-1.172,2.902,10.5,.123,.053,4.19,licht,12)
 F(-1.313,.038,10.5,4.27,6,0xffdc96,13)
 for(const x of [-2.12,-21]){
  const z=x===-21?6.43:10.5
  B(x,.028,z,x===-21?6.67:.274,.036,x===-21?.274:6.4,eisen,7)
  for(let i=-19;i<=19;i++)B(x+(x===-21?i*.16:0),.049,z+(x===-21?0:i*.16),x===-21?.043:.247,.012,x===-21?.248:.044,0x8a9492)
 }
 for(const [x,y,z] of [[-44,4,-41.74],[-35,4,-34.04],[-25.7,4,-36.93],[-20,4,-58.37],[11.5,4,-58.6],[42.1,0,-13.5],[46,0,17],[12.7,0,65.07],[-4,0,68.28]]){
  C(x,y+.39,z,.154,.78,.154,eisen,6)
  C(x,y+.703,z,.172,.121,.172,licht,12)
  C(x,y+.801,z,.208,.089,.208,eisen)
  F(x,y+.034,z,3.45,3.89,0xf0b86c,13)
 }
}

function nachtdienst(k){
 const {box:B,cyl:C,wire:W,flat:F,ell:E}=k
 // Reflektoren an der Kurve, ein warmes Tor und kühlere Wegleuchten.
 // Die ganze Verzweigung liegt vor dem ersten Wachposten.
 for(const [x,z] of [[-48.4,-47.47],[-33.12,-55.35],[-53.58,-29.11],[-50.86,-23.89]]){
  C(x,4.29,z,.135,.59,.135,eisen,6)
  C(x,4.602,z,.164,.079,.164,0xb0d3c8,12)
  C(x,4.679,z,.221,.074,.221,eisen,6)
  F(x,4.049,z,2.61,2.92,0x87b6b5,13)
 }
 for(const x of [-24.75,-17.25]){
  B(x,4.97,-26.48,.36,.41,.35,eisen,6)
  B(x,4.964,-26.48,.38,.176,.37,licht,12)
  F(x,4.038,-27.25,3.2,3.6,0xe2aa5a,13)
 }
 // Die niedrigen Rosenstöcke sitzen in der Hecke, nicht auf dem Kies.
 for(let i=0;i<8;i++){
  const z=-35.51+i*.67,x=-51.61+.12*Math.cos(i)
  E(x,5.14,z,.92,.61,.78,0x4b663c,23)
  for(const a of [-1,1])E(x-.397,5.18+.135*a,z+.17*Math.sin(i+a),.17,.13,.155,a>0?0xd49781:0xb64e42)
 }
 // Am Schiebeflügel verläuft die untere Laufschiene im Pflaster.
 B(-51.89,4.026,-39.2,.113,.035,11.98,eisen,6)
 for(const z of [-35.91,-33.9])C(-51.91,4.157,z,.21,.139,.21,stein,6,0,0,R)
 // Letzte Schlüsselabgabe in der Pförtnerloge. Ein Haken ist leer.
 B(63.34,1.54,-21.29,.93,.75,.088,0x674534,19)
 for(let j=0;j<3;j++){
  const x=63.065+j*.272
  B(x,1.743,-21.206,.045,.055,.13,kante,6)
  if(j===1)continue
  k.halo(x,1.686,-21.141,.133,.149,.149,kante,6)
  B(x,1.514,-21.139,.08,.247,.025,0xcda15f,6)
  B(x+.06,1.447,-21.139,.11,.042,.027,0xcda15f,6)
 }
 // Wandascher auf der Innenseite des Windschutzes.
 B(50.371,1.13,-17.71,.121,.432,.297,eisen,6)
 C(50.475,1.168,-17.71,.302,.081,.302,0x969085,6)
 C(50.475,1.211,-17.71,.239,.012,.239,0x383731)
 W(50.44,1.224,-17.685,50.551,1.228,-17.806,.026,kante)
 B(50.444,1.228,-17.689,.032,.025,.024,0xfd6729,12)
 // Frisch zurückgeschnittene Rosen auf der Werkbank im Gartenhaus.
 B(-37.34,4.828,-11.59,.89,.042,.49,0x714b32,19)
 for(let i=0;i<3;i++){
  W(-37.66,4.872,-11.72+i*.06,-37.12,4.879,-11.7+i*.116,.021,0x446341)
  E(-37.08,4.905,-11.7+i*.116,.157,.106,.123,i===1?0xe69d85:0xbb4033)
 }
 for(const j of [-1,1])W(-37.94,4.843,-11.67+.051*j,-37.66,4.849,-11.66-.093*j,.034,0xb6c2c2)
 for(const x of [-38.26,-37.3,-36.49])B(x,5.832,-11.14,.042,1.286,.059,eisen,6)
 B(-37.37,6.455,-11.22,2.18,.143,.279,eisen,6)
 B(-37.37,6.378,-11.22,1.97,.018,.164,licht,12)
}
function garten(k,m){
 const {box:B,cyl:C,ell:E,wire:W,flat:F}=k
 for(const b of m.solids){
  const {x,y,z,w,h,d}=b
  if(b.baum){
   const t=b.baum,base=y-h/2
   C(x,y,z,w,h,w,0x604938,19)
   C(x,base+.15,z,w*1.42,.295,w*1.42,0x59412f,19)
   for(let i=0;i<3;i++){
    const a=i*2.094+.21*x,c=Math.cos(a),s=Math.sin(a),v=t*(.61+.04*i)
    W(x,base+t*.29,z,x+c*t*.196,base+v,z+s*t*.196,t*.023,0x614939,'beam')
    E(x+c*t*.186,base+v,z+s*t*.186,t*.49,t*.415,t*.555,[0x344f36,0x405735,0x486042,0x3c593b][i],23,.23,a)
   }
   E(x,base+t*.825,z,t*.51,t*.421,t*.495,0x47613e,23)
   k.shade(x,base+.017,z,t*.84,t*.86)
  }
  if(b.hecke){
   const n=Math.ceil(Math.max(w,d)/2.9)
   for(let i=0;i<n;i++){
    const u=(i+.5)/n-.5
    B(x+(w>d?w*u:0),y+h*.328,z+(w>d?0:d*u),w>d?w/n+.04:w*1.02,.414,d>w?d/n+.04:d*1.02,
      i%2?0x3a5534:0x425936,23,0,0,(i%3-1)*.02)
   }
  }
 }
 // Die Pergola ist an allen Seiten offen und aussen vollständig umrundbar.
 for(const z of [35.31,44.55])B(-47.67,7.043,z,14.49,.24,.22,0x765437,19)
 for(let j=0;j<=14;j++){
  const x=-54.6+j*.988
  B(x,7.251,39.93,.167,.221,10.42,holz,19)
  if(j%4===0)for(let i=0;i<4;i++)E(x+.27*Math.sin(i),7.45,36.1+i*2.14,1.62,.74,2.78,0x445a36,23)
 }
 for(const x of [-54.2,-41.15])for(const z of [35.31,44.55]){
  for(let j=0;j<4;j++)W(x+.15*Math.sin(j*2.8),4.26+j*.67,z+.13,x+.15*Math.sin((j+1)*2.8),4.93+j*.67,z+.13,.07,0x594733)
 }
 // Geordnete Rosen am Haus, auf der Waldseite Farne und verwilderter Saum.
 for(const [x,z] of [[-40.98,-4.5],[-40.98,2.3],[-36.5,5.17],[-38.1,18.23]]){
  for(let i=-4;i<=4;i+=2){
   const X=x+(x<-40?.38*Math.sin(i):i*.51),Z=z+(x<-40?i*.54:.24*Math.cos(i)),y=5.1+.169*Math.sin(i*2)
   E(X,y-.21,Z,x<-40?.78:1.16,.78,x<-40?1.17:.74,0x3b5a34,23)
   B(X-.13,y+.12,Z,.18,.18,.18,i%2?0xb85352:0xeab994,0,.34,.56,i*.1)
   B(X+.081,y+.16,Z+.1,.134,.14,.14,0xe0b8a0,0,.23,i*.41)
  }
 }
 for(let i=0;i<12;i++){
  const x=-61+k.random()*2.83,z=-24+k.random()*53
  E(x,4.376,z,1.13+k.random(),1.32,1.56,0x3a5337,23)
 }
 for(const [x,z,w,d] of [[-37,5.1,10,1.5],[-38.74,18.28,7,1.4],[-41,-.38,1.53,15.4]])F(x,4.024,z,w,d,0x584733,23)
 // Waldkante einschliesslich des Weges, von dem Martin kommt.
 B(-82,1.62,-13,38,4.59,119,moos,23)
 B(-7,1.62,-83,211,4.59,36,moos,23)
 for(let i=0;i<69;i++){
  const x=i<31?-94+i*5.5:i<50?-67-k.random()*7:76+k.random()*8
  const z=i<31?-69-k.random()*9:i<50?-59+5.56*(i-31):-54+6.93*(i-50),y=i<50?3.31:-.64
  const h=8+9*k.random()
  B(x,y+h*.18,z,.46,h*.39,.46,0x47382f)
  k.shaft(x,y+h*.58,z,h*.63,h*.94,h*.63,i%2?0x203f36:0x294838,23)
 }
}
function pool(k,m){
 const {box:B,wire:W,cyl:C,flat:F}=k
 B(13.5,1.88,29.75,13,3.98,8.5,0x307680,20)
 for(const s of [-1,1]){
  B(13.5+s*6.56,3.911,29.75,.37,.236,8.78,kante,5)
  B(13.5,3.911,29.75+s*4.317,12.85,.236,.37,kante,5)
  B(13.5+s*6.371,3.919,29.75,.039,.116,8.26,0x52797b,3)
 }
 // Die dunkle Überlaufrinne läuft zwischen Beckenrand und Platten.
 for(const z of [25.17,34.33]){
  B(13.5,4.021,z,13.55,.027,.133,0x475859,7)
  for(const dx of [-1,1])B(13.5,4.038,z+dx*.081,13.55,.021,.029,kante,5)
 }
 for(const x of [6.68,20.32]){
  B(x,4.021,29.75,.129,.027,9.27,0x475859,7)
  for(const dx of [-1,1])B(x+dx*.081,4.038,29.75,.029,.021,9.27,kante,5)
 }
 // Reflexe von Fensterpfosten und Vordach, in kurze Lichtzüge aufgelöst.
 for(const x of [8.8,12.7,18.6])for(let i=0;i<13;i++)
  F(x+.25*Math.sin(i*1.72),3.88,26.15+i*.465,.24+k.random()*.92,.042+k.random()*.056,i%4?0x9fbab6:0xcdb67a,20)
 for(const z of [27.65,28.27]){
  W(6.56,4,z,6.56,4.81,z,.081,0xeaeace)
  W(6.56,4.81,z,7.39,4.81,z,.081,0xf3f0d8)
  W(7.39,4.81,z,7.39,3.81,z,.081,0xeaeace)
 }
 for(let j=0;j<3;j++)W(7.39,4.45-j*.222,27.65,7.39,4.45-j*.222,28.27,.055,0xbbc3bf)
 B(19.24,3.911,29.75,1.19,.11,8.16,0x567879,6)
 C(19.83,4.136,29.75,.33,8.33,.33,0x617b78,6,R)
 for(const z of [25.55,33.95])B(19.83,4.13,z,.29,.38,.16,eisen)
 for(const b of m.solids)if(b.id==='Gartenliege'){
  const {x,z}=b
  for(const s of [-1,1]){
   W(x-.81,4.04,z+.2*s,x+.57,4.97,z+.2*s,.058,holz,'beam')
   W(x+.81,4.04,z+.2*s,x-.57,4.97,z+.2*s,.058,holz,'beam')
  }
  B(x,4.62,z,1.25,.073,.43,0xf0dfb6,14,0,0,.59)
  B(x+.43,4.924,z,.343,.097,.46,0x668078,14,0,0,.59)
 }
}


function hang(k){
 const {box:B,flat:F,wire:W}=k
 // Schichten des Sockels, Rankseile und schmale Pflanztaschen am Hang.
 // Die Kletterpflanzen liegen an der Wand an, der Rasen bleibt frei.
 for(const [l,r,z,s] of [[-63,-31.5,46.51,1],[-20.5,.35,46.51,1],[5.95,35.2,46.51,1],[-24.6,0,15.99,-1],[-17.1,0,6.01,1]]){
  const garage=z<17,x=(l+r)/2
  B(x,.21,z,r-l,.42,.105,0x817864,5)
  B(x,3.75,z,r-l,.162,.107,0x827761,17)
  B(x,3.61,z,r-l,.069,.074,0x695f53,17)
  if(garage)for(const u of [.29,.74]){
   const X=l+(r-l)*u
   B(X,1.31,z,.73,.24,.087,eisen)
   B(X,1.272,z+s*.049,.577,.086,.025,licht,12)
   F(X,.035,z+s*.73,2.4,2.18,0xd9a66e,13)
  }
  const n=garage?3:5
  for(let j=0;j<n;j++){
   const X=l+(j+.48)*(r-l)/n,v=z+s*.106
   const weit=garage?.95:1.65
   if(!garage){
    B(X,2.17,z+s*.04,.11,3.44,.126,0x615547,19)
    for(const dx of [-1,1])W(X,.43,v,X+.91*dx,3.52,v,.028,0x534535,'beam')
   }
   for(let a=-2;a<=2;a++){
    const h=(garage?.43:1.14)*(.84+.39*Math.cos(j*1.45+a*2.6))
    B(X+a*weit*.32,3.997-h/2,v,weit*.445,h,.198,(j+a)%2?0x355039:0x496039,23,0,0,a*.063)
   }
  }
 }
 // Schmale dunkle Schattenfugen lassen die etwas breiteren Geländestufen
 // aus dem Kies hervortreten. Die Aussenseite bleibt eine bepflanzte Böschung.
 for(let i=0;i<7;i++){
  const x=31+i*1.26,z=-56.5+i*4.71,h=3.74-.456*i
  B(x,h/2-.36,z,2.26,h+.54,8.04,0x65725a,23)
  k.ell(x,h-.26,z,2.34,1.39,5.23,0x354936,23)
 }
 B(34.5,1.85,-62.9,9,4.21,3.79,stein,2)
 for(const z of [-55,-43,-30,1.4,12.4]){
  const y=z<0?4:0
  F(-60.18,y+.018,z,3.77,5.7,0x2a3727,13)
 }
}

function seeblick(k,m,bewegt){
 const {box:B,cyl:C,wire:W,ell:E,flat:F}=k
 B(0,-.421,263,831,.38,383,0x1d394b,20)
 // Gestaffelte dunkle Rücken statt einer Reihe von Häusern am Gegenhang.
 for(let i=-6;i<=6;i++){
  const x=i*21,h=35+18*Math.cos(i*1.65),z=168+9*Math.sin(i*2.9)
  E(x,-6,z,58,h,44,0x1e303e,23,0,.11*i,.18*Math.sin(i))
  E(x+8,-4,z-15,48,h*.49,31,0x213934,23)
 }
 for(const [x,z] of [[-47,126],[-42,127],[8,124],[11,124.7],[31,127],[32.4,127],[55,129],[57.8,129],[68,132]]){
  B(x,2.13,z,.98,.79,.811,0xffda8c,12)
  B(x-.68,2.32,z,.315,.56,.65,0xd6b375,12)
  for(let j=0;j<5;j++)F(x+.3*Math.cos(j),-.219,z-5-j*1.83,.74,.27,0xad9167,20)
 }
 // Die südlichen Stegfenster behalten ihren freien Blick, das Licht sitzt
 // an der Nordwestecke und ist auch vom Wintergarten aus zu erkennen.
 for(const r of [m.nodes.Bootshaus,m.nodes.Pförtnerloge,m.nodes.Badehaus,m.nodes.Gartenhaus]){
  const {x,z,w,d,y,h}=r
  for(const s of [-1,1]){
   B(x+s*w*.264,y+h+.694,z,w*.559,.177,d+1.02,0x405153,6,0,0,-s*.243)
   for(const a of [-1,1])B(x+s*(w/2+.012),y+h*.5,z+a*d/2,.193,h,.186,0x594233,19)
  }
  for(let i=0;i<8;i++)B(x,y+h+.157+i*.129,z,w*(1.03-i*.126),.138,d+.024,holz,19)
  for(const s of [-1,1])B(x,y+h+.08,z+s*(d/2+.154),w+.72,.234,.41,eisen,6)
 }
 for(let i=0;i<17;i++)B(19.2+i*.224,1.69,59.269,.188,1.54,.072,i%2?holz:0x71553c,19)
 for(const y of [1.16,2.23])B(21,y,59.217,3.8,.091,.036,eisen)
 B(19.15,2.73,59.16,.19,.19,.73,eisen)
 C(19.15,2.418,58.96,.367,.58,.367,licht,12)
 C(19.15,2.717,58.96,.54,.067,.54,eisen)
 C(19.15,2.113,58.96,.443,.082,.443,eisen)
 F(18.93,.026,58.64,5.85,5.98,0xeeb964,13)
 // Trockene Garderobenseite der Umkleide neben der Bank.
 B(-29.63,5.844,46.342,2.06,.148,.08,holz,19)
 for(const j of [-1,0,1]){
  const x=-29.63+.65*j
  W(x,5.83,46.31,x,5.88,46.126,.046,eisen)
  if(j===0)continue
  B(x,5.418,46.18,.457,.823,.087,j<0?0x508386:0xded1ae,14)
  for(const y of [5.07,5.13])B(x,y,46.131,.458,.029,.018,j<0?kante:0x994934,14)
 }
 F(-29.6,4.041,45.14,2.19,.684,0x76744d,14)
 // Ein vertäuter Runabout neben der letzten Plattform, Bug zum offenen See.
 const x=-17.67,z=90.16
 B(x,-.041,z,2.55,.911,5.82,0x234558,6)
 B(x,.411,z,2.57,.085,5.94,0xe2ddc9,5)
 for(const s of [-1,1]){
  B(x+1.21*s,.561,z,.179,.37,5.84,0xc2c1b6)
  B(x+1.22*s,.774,z,.195,.082,5.84,holz,19)
  B(x+.65*s,.218,z+3.84,.235,.99,2.52,0xe6dcca,0,0,-s*.505)
  W(x+s*1.19,.871,z+1.1,x+s*.78,1.1,z+3.32,.052,0x96a4a3)
  W(x+s*.78,1.1,z+3.32,x,1.1,z+4.94,.052,0x96a4a3)
  B(x+.63*s,.726,z-.233,.666,.55,.941,0x9f6247,14)
  B(x+.63*s,1.13,z-.597,.666,.656,.192,0xd3b588,14,-.177)
 }
 for(let i=0;i<11;i++)B(x,.091,z+3.01+i*.19,2.49-.216*i,.687,.213,0x305366)
 B(x,.99,z+1.36,2.11,.61,.08,0xb1d6dd,8,.287)
 B(x,1.302,z+1.46,2.19,.059,.101,eisen)
 B(x,.787,z+1.7,1.854,.37,.581,holz,19)
 B(x,.734,z-1.941,1.913,.411,.865,0xcab99d,14)
 B(x,.257,z-3.1,.77,1.074,.57,eisen,6)
 // Hecklaterne und warmer Niedergang lassen sich schon vom Seeweg
 // unterscheiden. Am zweiten Anleger gibt es keine Leuchte dieser Art.
 const achtern=z-2.55
 W(x+.944,.74,achtern,x+.944,2.143,achtern,.057,eisen)
 C(x+.944,2.168,achtern,.208,.251,.208,0x766958,6)
 C(x+.944,2.327,achtern,.277,.072,.277,eisen)
 B(x,.789,z-2.84,2.47,.138,.124,holz,19)
 k.halo(x-.642,.946,z-2.934,.686,.686,.416,0xea6a32,14)
 for(const j of [-1,1])B(x-.642+.269*j,.946,z-2.947,.114,.114,.071,kante)
 B(x+.984,.61,z-2.076,.441,.133,.641,0x275d60,14)
 W(x+.734,.85,z+1.33,x+.734,1.047,z+.852,.057,eisen)
 k.halo(x+.734,1.062,z+.84,.41,.41,.307,eisen,6,.435)
 // Das Boot ist schon vor dem Beleg vertäut. Erst danach gehen die
 // Positionslichter an und die Heckleine wird eingeholt.
 const start=k.begin(x,0,z)
 C(x+.944,2.168,achtern,.224,.262,.224,0xffdf9e,12)
 B(x,.694,z-2.907,1.412,.041,.026,licht,12)
 for(const i of [-1,1])C(x+i*1.21,.846,z+1.79,.125,.096,.125,i<0?0x5ed798:0xe34135,12)
 for(let j=0;j<7;j++)F(x+.916+.101*Math.cos(2*j),-.211,achtern-1.13-j*.514,
   .55-.035*j,.059,0xb0885a,20)
 F(-15.07,.049,88.08,2.27,3.83,0xd6a364,13)
 for(let i=0;i<3;i++)k.halo(x+.53,.963+i*.039,z-1.81,.48,.55,.44,0xc7b99e,14,R)
 k.end()
 for(const b of m.solids)if(b.id==='Poller'&&b.x===-15.73&&b.z>85){
  for(let i=0;i<3;i++)k.halo(b.x,.324+i*.054,b.z,.364,.364,.374,0xc8b891,14,R)
 }
 const leine=k.begin(x,0,z)
 W(-15.73,.423,89.8,x+1.22,.76,z-1.5,.04,0xc7b99e)
 k.end()
 bewegt.push(s=>{start.visible=s.sw.evidence;leine.visible=!s.sw.evidence})
 W(-15.73,.423,95.9,x+.63,.76,z+3.89,.04,0xc7b99e)
}
export function parkBild(k,m,bewegt){
 wege(k,m)
 tore(k,m)
 nachtdienst(k)
 garten(k,m)
 hang(k)
 pool(k,m)
 seeblick(k,m,bewegt)
}
