// Sichtbare Anschlüsse. Alle Treppen lesen die ungekürzten Podestkanten
// aus dem lokalen Plan. X/Z-Koordinaten werden erst hier in X/Y/Z übersetzt.
const stein=0xa99c80,grau=0x797d70,zink=0x405253,holz=0x774733,
 hell=0xead9b4,ziegel=0x994c35,gruen=0x305950,schwarz=0x252e32,R=Math.PI/2

function sockel(k){
 const {box:B}=k
 // Die zwei Arme der Aare laufen im Norden um den Altstadtsporn.
 B(-281,-.32,56,42,.436,502,0x266f70,20)
 B(-31,-.32,-164,458,.436,64,0x266f70,20)
 B(192,-.32,56,24,.436,384,0x266f70,20)
 B(-236,-.33,142,55,.4,23,0x8b816e,22)
 function block(l,r,v,h){
  B((l+r)/2,5.54,(v+h)/2,r-l,12.36,h-v,0x9c896f,2)
  B((l+r)/2,11.805,(v+h)/2,r-l,.17,h-v,0xb3a58a,22)
 }
 // Hinter der Terrassentreppe öffnet sich der Seitenarm wieder.
 block(-212.9,172,-132,183)
 block(172,180,-132,28)
 B(176,-.32,105.5,8,.436,155,0x266f70,20)
 for(let i=0;i<11;i++){
  const z=31.1+11.6*i
  B(172.49,2.68,z,.98,5.79,11.6,0x6f7769,2)
  B(172.54,5.65,z,1.13,.21,11.6,stein,17)
  k.cyl(172.55,9.22,z,.53,7.19,.53,holz)
  for(let j=0;j<3;j++){
   const a=i*2.48+j*2.1,x=172.55+1.39*Math.cos(a),v=z+1.26*Math.sin(a),h=12.91+j*1.32+1.47*Math.sin(i)
   k.wire(172.55,9.97,z,x,h,v,.25,holz)
   k.ell(x,h,v,4.36,5.33,4.53,[0x365343,0x506643,0x72834e][j])
  }
 }
 // Die gedeckte Traufe bleibt unter dem Geländer und führt den Blick
 // vom Austritt der Techniktreppe über den Fluss zum Viadukt.
 for(let i=0;i<6;i++){
  const z=28.2+.303*i
  B(179.9,23.52-i*.123,z,13.36,.18,.41,i%2?0x934936:0xa9583b,19,.35)
  for(let j=0;j<25;j++)B(173.5+.533*j,23.616-i*.123,z,.043,.041,.37,ziegel,0,.35)
 }
 B(179.91,22.81,29.91,13.49,.14,.18,zink,6)
 block(-239,-212.9,-132,133)
 block(-239,-212.9,151,183)
 block(-253.5,-239,67,80.93)
 // Hinter dem dunklen Mauersockel bleibt die Einfahrt zur Galerie offen.
 for(const [a,b] of [[81,133],[151,181]]){
  B(-239.16,.63,(a+b)/2,.34,1.43,b-a,0x536157,17)
  for(const h of [1.46,4.61,8.62,11.68])B(-239.12,h,(a+b)/2,.3,.23,b-a,h>11?hell:grau,2)
  for(let z=a+3;z<b;z+=8.26)B(-239.26,5.46,z,.53,10.93,.71,0x8f876f,2)
 }
 B(-212.86,5.51,142,.12,12.32,18,0x8b806b,17)
}

function stiegen(k,m){
 const {box:B,wire:W}=k
 for(const {name,e,quer,L,kurzA=0,kurzB=0} of m.bernWege){
  const {a,b,w}=e,dy=b.y-a.y,dx=b.x-a.x,dz=b.z-a.z
  const pos=(u,h=0,v=0)=>[a.x+dx*u+(quer?0:v),a.y+dy*u+h,a.z+dz*u+(quer?v:0)]
  const feld=(u,y,v,l,h,d,c,stil=0)=>B(...pos(u,y,v),quer?l:d,h,quer?d:l,c,stil)
  const u0=kurzA/L,u1=1-kurzB/L
  if(name==='Matte'&&quer)continue
  const n=e.treppe?.n??1
  const technisch=name==='Technik'||name==='Drucksaal',oben=name==='Laube'
  if(dy)for(let j=0;j<n;j++){
   const u=(j+.5)/n
   feld(u,-.12,0,L/n,.24,w,oben?0x986d4c:technisch?0x87938d:0xb9ad97,oben?19:technisch?7:5)
   if(dy)feld(u,.003,0,.052,.009,w-.12,j%6?grau:hell)
  }
  // Anschlussfläche und Jochköpfe teilen die Unterkante des lokalen
  // Stufenblocks. Keine globale Gefälleformel für den Druckereiflügel.
  if(dy||L>3){
   const anzahl=Math.ceil(L/6)
   for(let j=0;j<anzahl;j++){
    const i=Math.min(n-1,Math.floor(n*(j+.5)/anzahl)),u=(i+.5)/n
    const [x,h,z]=pos(u),basis=name==='Matte'?-.31:11.74
    if(h-basis<.8)continue
    feld(u,-.42,0,.24,.36,w+.21,technisch?zink:holz,6)
    for(const v of [-2.12,2.12]){
     const [X,,Z]=pos(u,0,v)
     B(X,(basis+h-.6)/2,Z,.31,h-.6-basis,.33,technisch?zink:grau,17)
     B(X,basis+.17,Z,.57,.34,.57,stein,2)
    }
    if(h-basis>1.5&&name!=='Laube')B(x,(h+basis-.6)/2,z,quer?.29:w-.24,h-.6-basis,quer?w-.24:.29,grau,17)
   }
  }
  if(u1<=u0+.0001)continue
  for(const side of [-1,1]){
   const v=side*(w/2-.02)
   for(const h of [.07,.47,1.02])W(...pos(u0,h,v),...pos(u1,h,v),h>1?.099:.053,h>1&&!technisch?holz:zink,'beam')
   const nn=Math.ceil((u1-u0)*L/2.45)
   for(let i=0;i<=nn;i++)feld(u0+(u1-u0)*i/nn,.48,v,.086,1.13,.086,zink,6)
  }
  if(['Foyer','Technik','Drucksaal'].includes(name)||name==='Hof'&&a.y>=21){
   // Parallele, geknickte Dachhaut, Lichtband und Entwässerung.
   const A=-Math.atan2(dy,L),l=Math.hypot(L,dy)
   const dach=(h,v,d,t,c)=>B(...pos(.5,h,v),d,t,l+.04,c,6,A,Math.atan2(dx,dz))
   dach(4.8,0,5.96,.25,technisch?zink:ziegel)
   for(const v of [-2.71,2.71]){
    dach(4.35,v,.25,.56,technisch?zink:holz)
    dach(4.03,v,.11,.091,0xffdc9e)
    for(let i=0;i<Math.ceil(L/5);i++)feld(i/Math.ceil(L/5),2.14,v,.19,4.76,.21,technisch?zink:stein,6)
    if(name==='Drucksaal'||name==='Hof'||name==='Foyer'||name==='Technik'&&v<0){
     // Die Fenster sitzen zwischen Sockel und Decke.
     B(...pos(.5,2.46,Math.sign(v)*2.48),.087,3.34,l,0x96c5c7,8,A,Math.atan2(dx,dz))
    }
   }
   if(technisch)for(const h of [1.36,1.61])W(...pos(0,h,-2.56),...pos(1,h,-2.56),.103,h<1.5?0xb05e3d:zink)
  }
 }
}

function atelier(k,m){
 const {box:B,wire:W}=k
 // Gebrochener Dachrand, drei Gauben und sichtbare Sparren.
 for(const s of [-1,1]){
  B(-90,31.38,-71+s*6.8,28.8,.33,14.23,ziegel,17,s*.265)
  for(let x=-102;x<=-78;x+=4){
   W(x,29.22,-71,x,27.98,-71+s*12.9,.23,holz,'beam')
   W(x,27.98,-71+s*12.9,x,27.98,-71,.18,holz,'beam')
   if(s>0&&x%8===-6){
    B(x,30.78,-61.45,3.26,2.42,3.1,stein,2)
    B(x,30.81,-59.87,2.55,1.68,.09,gruen,6)
    B(x,32.02,-61.45,3.68,.19,3.74,zink,6)
   }
  }
 }
 B(-90,29.12,-71,27,.27,.34,holz,19)
 for(const x of [-98,-82])B(x,24.44,-57.87,11,.11,.43,grau,6)
 // Ein angefangenes Gassenmodell auf der Arbeitshöhe des Zeichentischs.
 B(-80.7,24.946,-62.25,3.21,.05,1.41,hell,19)
 for(let j=0;j<6;j++){
  const x=-81.99+j*.48,h=.24+(j%3)*.095
  B(x,24.97+h/2,-62.58,.44,h,.51,0xe5c992,19)
  for(const s of [-1,1])B(x,25.04+h,-62.58+s*.14,.48,.053,.34,ziegel,0,.51*s)
  B(x,24.996,-61.87,.38,.022,.26,[0x7f4031,0xae6c41,0xedd294,gruen,zink,grau][j])
 }
 for(let j=0;j<6;j++){
  B(-101,24.15+j*.17,-81.813,4.29,.145,.046,0xa8754d,19)
  for(const x of [-102,-100])B(x,24.16+.17*j,-81.77,.34,.038,.07,zink,6)
 }
 // Die gedeckte Laube hat einen Werkstattflügel im Norden und einen
 // kurzen offenen Übergang über dem Zwischenhof im Osten.
 B(-60,27.62,-76.97,33.67,.36,18.23,ziegel,17)
 for(let i=0;i<7;i++){
  const x=-74.2+4.66*i
  B(x,25.53,-73.53,2.94,2.72,.16,holz,19)
  B(x,25.64,-73.4,2.56,2.13,.111,0x486768,6)
  B(x,25.64,-73.31,.089,2.18,.11,hell)
  B(x,25.71,-73.29,2.61,.11,.12,hell)
  B(x-1.84,25.69,-68.39,.18,3.83,.18,holz,19)
  W(x-1.84,26.35,-68.39,x-.69,27.34,-68.39,.135,holz,'beam')
 }
 B(-60,27.38,-67.98,34,.23,.33,zink,6)
 for(const x of [-75,-45])B(x,19.61,-67.97,.17,15.62,.19,zink,6)
 B(-34.95,27.54,-77.45,15.6,.26,19.4,zink,6)
 // Stahlrahmen und Widerlager der kurzen, ebenen Glasbrücke.
 for(const x of [-6.9,-4.64,-2.37,-.1]){
  for(const z of [1.9,6.85])B(x,16.87,z,.15,3.81,.16,zink,6)
  B(x,18.72,4.375,.2,.24,5.26,zink,6)
 }
 B(-3.5,18.86,4.375,7,.13,5.1,0x90aca8,8)
 for(const x of [-6.8,-.23])B(x,13.3,4.375,.45,2.93,5.32,stein,2)
}

function fluegel(k,m){
 const {box:B,wire:W}=k
 for(const teil of m.bernFluegel)B(...teil,2)
 // Vier Geschosse am Hof. An jeder waagrechten Treppenpartie liegen
 // eine Laibung und ein kleiner Balkon mit eigener Tür.
 B(-100.24,26.93,-31.4,14.32,.48,41.95,ziegel,17)
 for(const [i,z] of [-22.5,-33.5,-45.5].entries()){
  const y=15+3*i
  B(-93.04,y-.15,z,1.42,.3,3,grau,2)
  B(-93.25,y+1.2,z,.19,2.4,1.56,schwarz)
  B(-93.11,y+1.18,z,.12,2.28,1.37,i===1?holz:gruen,19,0,i===1?.83:0)
  B(-93.03,y+2.57,z,.74,.23,2.16,hell,2)
  B(-92.86,y+1.18,z+.58,.15,.103,.056,0xdaaf61)
  for(const h of [13.45,16.62,19.83,23.13]){
   for(const side of [-1,1]){
    const Z=z+side*3.08
    B(-93.25,h,Z,.22,2.25,1.89,grau,2)
    B(-93.1,h,Z,.13,1.96,1.61,side<0?0x344446:0x857964,6)
    B(-92.99,h,Z,.084,2.01,.082,hell)
    B(-92.99,h+.36,Z,.08,.071,1.65,hell)
    B(-93,h-1.05,Z,.59,.136,1.97,stein,2)
   }
  }
 }
 // Höhenversetzte Brandmauern schliessen das Treppenhaus am alten
 // Drucksaal ein. Der letzte Übergang bleibt ein kurzer Hofspalt.
 for(const [i,z] of [-58,-41,-24,-7].entries()){
  const h=15.84-i*3
  B(-41.41,11.98+h,z,15.74,.42,17.03,zink,6)
  for(let j=-2;j<=2;j++){
   const Z=z+3.23*j
   B(-33.75,h+9.93,Z,.135,2.48,2.46,gruen,6)
   for(const v of [-.72,0,.72])B(-33.64,h+9.96,Z+v,.083,2.33,.074,hell)
   B(-33.64,h+10.33,Z,.08,.077,2.45,hell)
   B(-33.57,h+8.68,Z,.56,.18,2.78,grau,2)
  }
 }
 for(const x of [-28.7,-20.55,-13.46,-7.03]){
  for(const s of [-1,1]){
   const y=x< -21?12:x< -14?13.5:15
   B(x,y+2.04,4.375+2.65*s,.3,4.46,.31,zink,6)
   W(x,y+3.21,4.375+2.65*s,x,y+4.01,4.375+1.54*s,.15,zink,'beam')
  }
 }
 B(-22.34,18.58,4.375,12.46,.43,5.95,ziegel,17)
 B(-11.73,19.44,4.375,9.16,.44,5.95,zink,6)
 // Die Anlieferung ist Teil des Gebäudes und hat eine überdeckte
 // Einfahrt. Die beiden Mauerflügel enden an der offenen Hoffläche.
 for(const [x,w] of [[-2.92,8.46],[13.98,9.58]]){
  B(x,17.86,44.75,w+.36,.56,33.79,zink,6)
  for(const dx of [-3.21,0,3.21]){
   B(x+dx,15.07,61.54,2.07,2.97,.19,gruen,6)
   B(x+dx,15.41,61.68,2.12,.091,.084,hell)
   B(x+dx,15.04,61.67,.072,3.01,.081,hell)
  }
 }
 B(5.25,17.68,36.46,8.39,.31,16.84,zink,6)
 for(const z of [29,35,41.8])B(5.25,17.41,z,7.7,.28,.32,holz,19)
 // Kleine Parzellen schliessen die Flanken des weiten, sonst leeren
 // Hofs. In der Sichtachse zum Atelier bleiben die Dächer niedrig.
 for(const [x,z,w,d,h] of m.bernParzellen){
  B(x,11.77+h,z,w+.65,.25,d+.65,ziegel,17)
  const X=x+w/2+.058
  for(let i=0;i<3;i++)for(let l=0;l<2;l++){
   const Z=z-4+i*4,H=13.66+l*3.38
   B(X,H,Z,.12,2.01,2.08,gruen,6)
   B(X+.11,H,Z,.11,2.08,.095,hell)
   B(X+.07,H+.15,Z,.118,.081,2.13,hell)
  }
 }
}

function hof(k,stadt){
 const {box:B,wire:W}=k
 for(const s of [-1,1]){
  const z=80+3.5*s
  for(let i=0;i<10;i++){
   const x=-77.5+7.02*i,h=19.78+(i%3)*.34
   B(x,h,z,6.79,2.42,.18,grau,2)
   for(const d of [-1.56,0,1.56])B(x+d,h,z-.11*s,1.14,1.92,.061,0x344748,6)
   B(x,21.54,z,6.99,.26,.75,zink,6)
   if(i%3===0){
    B(x,13.07,z-s*.13,1.65,2.17,.12,gruen,19)
    for(let j=0;j<4;j++)B(x,13.46+.14*j,z-s*.218,1.38,.047,.057,schwarz)
   }
  }
 }
 for(const [x,z,h] of [[-115,-18,16],[-115,-39,19],[-115,-60,14],[-66,21,13],[-66,39,11],[30,72,16],[30,89,13],[16,106,16],[0,106,13],[-14,106,15]])
  stadt(k,x,11.77,z,13.92,h,16.7,stein,[0,1,2,3],true)
 for(let i=0;i<3;i++){
  const x=-9.65+i*1.46
  B(x,12.55,94.3,1.29,1.03,.9,gruen,6)
  B(x,13.11,94.3,1.33,.13,.97,zink,6)
 }
 B(-8.18,13.26,95.06,5.13,2.52,.4,stein,2)
 B(-8.18,14.58,94.56,5.2,.21,1.72,zink,6)
 for(const s of [-1,1]){
  W(-6.4,15.31,87.2,-6.4+s*1.38,16.91,87.2+s*.65,.19,holz)
  k.ell(-6.4+s,17.1,87.2+s*.67,3.79,4.36,3.85,s>0?0x6f813e:0x456039)
  B(16.7+s*1.32,13.02,66.9,.12,1.94,1.04,zink,6)
 }
 for(const h of [12.19,13.98])B(16.7,h,66.9,2.81,.16,1.12,holz,19)
 W(15.4,12.28,67.34,18,13.91,67.34,.085,zink,'beam')
}

export function hofbild(k,m,stadt){
 sockel(k)
 stiegen(k,m)
 atelier(k,m)
 fluegel(k,m)
 hof(k,stadt)
}
