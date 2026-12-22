// Ab der südlichen Ausfahrt ist die linke Seite der Landstrasse die Seeseite.
// Alle Abstände der Kulisse beziehen sich auf dieselben Achsen wie die Fahrer.
const R=Math.PI/2,schiefer=0x374248,stahl=0x8a9393,holz=0x815638,hell=0xf8f6ed,
 warm=0xffd08b,blau=0x194f85,gruen=0x12613f,glas=0x233947,stein=0xaca58e

// Die sechs Pfosten der Forstzufahrt und ihr Abschlusszaun werden bereits in
// swiss-ortsbau und swiss-ortskanten gezeichnet. Das Tor steht dahinter.
export function see(m){
 const sperre=(id,x,z,w,h,d,mat)=>m.solids.push({kind:'sbau',bau:true,modell:true,
  id:'waldweg-'+id,x,y:4+h/2,z,w,h,d,mat})
 for(let i=0;i<6;i++)sperre(i,4737,54+i*2.67,.128,2.19,.128,'metal')
 sperre('zaun',4743.69,60,.116,1.16,28,'wood')
}

function achse(k,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,L=Math.hypot(dx,dz)
 const winkel=-Math.atan2(dz,dx),steigung=Math.atan2(dy,L)
 // t in Fahrtrichtung, r positiv nach rechts. P folgt der Strassenneigung.
 const P=(t,r,h=0)=>[a.x+(dx*t-dz*r)/L,a.y+dy*t/L+h,a.z+(dz*t+dx*r)/L]
 const band=(t,r,h,l,d,v,c,s=0)=>k.box(...P(t,r,h),l/Math.cos(steigung),v,d,c,s,0,winkel,steigung)
 // Gebäude und ihre Fenster bleiben im Gegensatz zur Böschung im Lot.
 function platz(t,r){
  const y=P(t,r)[1]
  const ort=(u,h,v)=>{const [x,,z]=P(t+u,r+v);return [x,y+h,z]}
  const B=(u,h,v,w,H,d,c,s=0,neigung=0)=>k.box(...ort(u,h,v),w,H,d,c,s,neigung,winkel)
  return {ort,B,winkel}
 }
 return {L,P,band,platz,winkel}
}

function verzweigung(k){
 const {box:B,sign:S,wire:W}=k
 // Die Tafeln stehen auf der geraden Anfahrt. Hinter der Brücke bleiben
 // beide Kurven bis zur Spitze der Insel frei, auch beim Zurücksetzen.
 for(const z of [-11.4,11.4]){
  B(3104,3.68,z,.28,7.36,.28,schiefer,6)
  B(3104,.58,z,.55,1.16,.55,stahl,17)
 }
 for(const v of [5.53,7.12])B(3104,v,0,.24,.16,23.12,stahl)
 for(let j=-7;j<7;j++)W(3104,5.53+1.59*(j&1),j*1.61,3104,5.53+1.59*(1-(j&1)),(j+1)*1.61,.09,stahl,'beam')
 for(const [z,w,c,schrift,titel] of [[-4.9,9.1,gruen,hell,'↖  A4  Küssnacht'],[4,7.85,hell,schiefer,'Mosterei  ↗']]){
  B(3103.8,6.32,z,.14,2,w,stahl)
  B(3103.71,6.32,z,.064,1.91,w-.09,hell)
  S(titel,3103.65,6.32,z,w-.26,1.74,-R,schrift,c)
 }
 for(const s of [-1,1]){
  const z=s*4.25
  B(3153,.025,z,6,.02,.25,hell)
  B(3157.5,.025,z+s*.975,3.58,.02,.22,hell,0,0,-s*Math.atan2(1.95,3))
  B(3157.58,.025,z+s*1.95,3,.02,.23,hell)
  B(3159,.025,z+s*.72,.23,.02,2.52,hell)
 }
 // Weiss umrandete Auskehlung am Scheitel statt einer festen Sperre.
 for(let i=0;i<5;i++){
  const x=3219+i*2.15,z=-5.4-i*.38
  B(x,-.23,z,2.4,.84,1.11,stein,17,0,.175)
  B(x,.96,z,.19,1.69,.19,schiefer)
  B(x,1.38,z,.23,.47,.23,i%2?hell:0xed9b3b,12)
 }
}

function satteldach({B},w,d,h,putz,farbe){
 for(let i=0;i<6;i++)B(0,h+d*(i+.5)*.039,0,w,d*.041,d*(1-(i+.5)/6),putz,19)
 for(const s of [-1,1])B(0,h+d*.118,s*d*.25,w+1.36,.26,d*.569+.89,farbe,6,s*.44)
 B(0,h+d*.237,0,w+1.42,.27,.33,schiefer)
}

function betrieb(k,q,most){
 const {B,ort,winkel}=q
 const putz=most?0x885337:0xd2c6a7,akzent=most?0x853126:0x285872
 B(0,-2.08,0,21,5.82,13,0x817e6f,17)
 B(0,3.69,0,21,5.8,13,putz,most?19:17)
 satteldach(q,21,13,6.55,putz,most?0x563635:0x535656)
 B(0,1.13,-7.96,20,.48,3.1,stein,17)
 B(0,4.95,-7.8,22,.31,4.05,schiefer,6,.07)
 for(const u of [-9,-1,9])B(u,2.98,-9.1,.18,3.99,.18,akzent,6)
 for(const u of [-4.9,5.12]){
  B(u,2.92,-6.58,6.44,3.31,.19,akzent,6)
  B(u,3.24,-6.69,5.92,1.13,.05,most?glas:0xffe7af,12)
  for(let i=-2;i<=2;i++)B(u+i,3.24,-6.74,.064,1.21,.09,schiefer)
  B(u,4.74,-8.3,2.6,.08,.16,warm,12)
 }
 B(-10.57,5.4,0,.19,1.65,10,akzent)
 k.sign(most?'MOSTEREI':'MILCHSAMMELSTELLE',...ort(-10.69,5.4,0),9.7,1.26,winkel-R,hell,akzent)
 if(most){
  for(const [u,zahl] of [[-8,2],[-6.54,1],[3.2,2],[4.66,3],[6.12,1]])for(let i=0;i<zahl;i++){
   B(u,1.79+i*.85,-8.56,1.37,.82,1.2,holz,19)
   for(const h of [1.54,1.91])B(u,h+i*.85,-9.18,1.34,.078,.061,0xd9a462)
   for(const h of [-.55,.55])B(u+h,1.78+i*.85,-9.2,.08,.82,.082,0xc48a4d)
  }
 }else{
  for(const x of [12.48,15.64]){
   k.cyl(...ort(x,3.48,-.39),2.93,8.4,2.93,stahl,6)
   k.ell(...ort(x,7.63,-.39),2.89,1.01,2.89,stahl)
   k.cyl(...ort(x,5.4,-.39),2.98,.38,2.98,akzent)
  }
 }
}

export function seeBild(k,m,bewegt,{baum,felsen}){
 const [,sued,land,milch,dorf,feld,wald]=m.routes.car2
 const [,,most,garten,reihe]=m.routes.obst
 const zufahrt=achse(k,sued,land),hof=achse(k,land,milch),ort=achse(k,milch,dorf)
 const vor=achse(k,sued,most),eng=achse(k,most,garten),aus=achse(k,garten,reihe),nach=achse(k,reihe,feld)
 const ufer=achse(k,dorf,feld),weg=achse(k,feld,wald)
 verzweigung(k)
 const wiese=0x486140,acker=0x596438,obst=0x3d5b34
 for(const s of [-1,1]){
  weide(zufahrt,11,s,s<0?0:74,zufahrt.L,31,wiese)
  weide(hof,11,s,0,hof.L,35,acker)
  weide(ort,11,s,0,ort.L,35,wiese)
  weide(vor,8,s,s<0?74:0,vor.L,32,obst)
  for(const a of [eng,aus])weide(a,6.5,s,-3,a.L+4,31,obst)
  weide(nach,8,s,0,s<0?nach.L-96:nach.L,34,obst)
  weide(weg,11,s,s<0?113:0,weg.L+13,31,0x394c32)
 }
 weide(ufer,11,-1,0,ufer.L,7,wiese)
 weide(ufer,11,1,0,ufer.L-96,31,wiese)
 weide(weg,11,-1,0,113,7,wiese)
 for(const [x,z,w,h,d] of [[3315,-179,197,29,85],[3538,-236,159,36,88],[3501,-61,187,27,68],
  [3694,-75,184,38,89],[3884,-271,215,26,86],[3991,-26,191,22,78],[4230,145,246,17,74],
  [4594,135,177,32,92],[4710,3,115,22,61],[4810,59,90,26,112]])felsen(k,x,-2,z,w,h,d)
 for(const [a,t,r] of [[zufahrt,152,-21],[zufahrt,255,-26],[hof,89,28],[hof,141,25],[ort,128,-24],[ort,188,24],
  [ort,228,-19],[ort,272,-22],[ufer,37,-21]])haeuser(k,a.platz(t,r),-Math.sign(r))
 for(const [a,t,r] of [[zufahrt,93,-18],[zufahrt,189,22],[hof,36,-17],[hof,243,-20],[ort,37,24],[ort,166,28],
  [ort,207,-21],[ufer,131,19],[ufer,212,26],[weg,72,23]])for(let i=0;i<4;i++)
  baum(k,...a.P(t+i*4.1,r+Math.sin(i*2)*3,-.47),1.09+.34*Math.sin(t+i))
 // Ortseingang vor dem Milchhof. In Fahrtrichtung steht die Tafel rechts.
 for(const s of [-1,1])k.box(...hof.P(211,14.7+s*2.33,1.02),.092,2.61,.092,stahl)
 k.box(...hof.P(211,14.7,2.22),.128,1.29,6.47,hell,0,0,hof.winkel)
 k.sign('Merlischachen',...hof.P(210.91,14.7,2.22),6.34,1.15,hof.winkel-R,hell,blau)
 dorfplatz(k,ort)
 obstbau(k,vor,eng,aus,nach)
 seeblick(k,ufer,weg,felsen,baum)
 waldweg(k,weg,baum)
 betrieb(k,hof.platz(hof.L-27,23),false)
 betrieb(k,eng.platz(15,19.2),true)
}

// Das Vorland bleibt unter der Deckkante. An den beiden flachen Zwickeln
// endet die innere Wiese vor der jeweils anderen Strasse.
function weide(a,rand,seite,von,bis,tiefe,farbe){
 const t=(von+bis)/2
 a.band(t,seite*(rand+tiefe/2),-5.21,bis-von,tiefe,10,farbe,23)
}
function haeuser(k,q,s,gasthof=false){
 const {ort,B,winkel}=q,putz=gasthof?0xe0cfab:0xb7ac94
 B(0,-2.14,0,16,5.2,10,0x776e60,17)
 B(0,3.85,0,16,6.85,10,putz,17)
 satteldach(q,16,10,7.26,holz,gasthof?0x753c32:0x533c38)
 B(4.41,8.83,1.4,.77,3.21,.96,0x815d49,2)
 B(0,3.61,s*5.45,17,.25,1.52,holz,19)
 for(let i=-2;i<=2;i++){
  const u=i*2.95
  for(const j of [0,1]){
   const h=1.94+3.57*j
   B(u,h,s*5.05,1.52,1.83,.15,i===-1&&j===1&&gasthof?warm:glas,12)
   B(u,h,s*5.15,.082,1.84,.071,hell)
   for(const v of [-1,1])B(u+.99*v,h,s*5.08,.4,1.88,.15,0x264c43,19)
  }
  if(gasthof)B(u,1.54,s*5.26,2.08,2.59,.14,i===0?holz:0x394e49,6)
 }
 if(!gasthof)return
 k.sign('GASTHOF SEEHOF',...ort(-8.04,5.5,0),8.83,1.17,winkel-R,hell,0x5b3028)
 B(0,3.19,s*5.29,7.98,.69,.19,0x5b3028)
 k.sign('GASTHOF SEEHOF',...ort(0,3.19,s*5.42),7.91,.61,winkel+Math.PI,hell,0x5b3028)
 B(-1.24,2.38,s*5.66,.29,.55,.29,warm,12)
}
function dorfplatz(k,ort){
 // Platz ausserhalb der Gehwegkante, mit einem Brunnen vor dem geschlossenen
 // Gasthof und dem letzten beleuchteten Fahrplankasten an der Haltestelle.
 haeuser(k,ort.platz(287,24),-1,true)
 ort.band(296,17.6,-.13,54,13.15,.24,0xa19982,5)
 const brunnen=ort.platz(289,14.7),B=brunnen.B
 B(0,.38,0,3.75,.79,1.48,stein,17)
 B(0,.79,0,3.45,.023,1.21,0x264c5c,20)
 B(1.53,1.22,0,.49,2.46,.49,stein,17)
 B(1.53,2.49,0,.69,.2,.68,schiefer)
 B(1.13,1.81,0,.81,.085,.085,stahl)
 B(.74,1.29,0,.039,1.02,.041,0x8bacb6,8)
 const haltestelle=ort.platz(314,12.9),H=haltestelle.B
 H(0,2.69,0,6.57,.18,2.96,schiefer,6)
 H(0,2.57,-.57,4.26,.065,.11,0xffe4aa,12)
 H(0,1.26,1.09,6,2.5,.074,0x79a8ae,8)
 H(0,.53,.49,4.18,.16,.58,holz,19)
 for(const s of [-1,1]){
  H(s*2.94,1.3,0,.09,2.6,2.21,0x79a8ae,8)
  H(s*1.57,.25,.49,.11,.5,.51,stahl)
  for(const v of [-1,1])H(s*2.95,1.32,v*1.08,.13,2.68,.13,schiefer)
 }
 H(-2,1.62,.94,.87,1.25,.12,0xdddac7,12)
 H(-4.13,1.53,-1.19,.1,3.1,.1,schiefer)
 H(-4.13,2.66,-1.19,.13,.89,.87,0xe2b230)
 k.sign('BUS',...haltestelle.ort(-4.21,2.66,-1.19),.84,.41,ort.winkel-R,schiefer,0xe2b230)
}

function obstbau(k,vor,eng,aus,nach){
 // Niedrige Laubkronen in versetzten Reihen. Vor der Rampe fehlen zwei
 // Baumgruppen, damit das beleuchtete Tor durch die Stämme zu sehen ist.
 function reihe(a,r,von,bis,schritt){
  for(let j=0,t=von;t<bis;j++,t+=schritt){
   const [x,y,z]=a.P(t,r,-.32),f=.9+.13*Math.sin(t*1.4)
   k.box(x,y+1.49,z,.26,3.1,.28,0x594433,19)
   k.ell(x,y+3.06*f,z,4.72*f,3.12*f,4.01*f,j%3?0x446139:0x55693d,23)
   if(Math.abs(r)<13){
    k.ell(x+.85,y+3.83*f,z-.48,2.87*f,2.14*f,3.33*f,0x526e3e,23)
    k.wire(x,y+1.23,z,x+.84,y+2.68,z+.49,.143,holz,'beam')
   }
  }
 }
 for(const s of [-1,1]){
  reihe(vor,s*12,222,vor.L-8,11)
  reihe(vor,s*22,264,vor.L-20,12)
  reihe(nach,s*12,6,426,12.5)
  reihe(nach,s*23,33,373,13)
  reihe(aus,s*10.8,5,aus.L,8)
  // Zusätzliche Rückstrahler nur an der Engstelle. Die Strassenränder
  // ziehen sich mit den bestehenden weissen Leitlinien durch beide Bögen.
  for(const a of [eng,aus])for(let t=6;t<a.L-4;t+=7.8){
   k.box(...a.P(t,s*6.76,.39),.14,1.27,.15,schiefer)
   k.box(...a.P(t,s*6.76,.97),.16,.142,.168,0xffca67,12)
  }
 }
 // Schon von der Teilung her zeichnet sich die erste Parzelle ab.
 reihe(vor,14,52,185,11)
 reihe(vor,24,62,177,12)
 reihe(vor,-13,81,188,11)
 reihe(eng,-10.8,5,eng.L,8)
}

function seeblick(k,ufer,weg,felsen,baum){
 const {box:B}=k
 // Von der Wirtschaft bis zum Wald öffnet sich die Bucht links. Der
 // Wasserspiegel bleibt waagrecht, auch an der fallenden Landstrasse.
 const [x,,z]=ufer.P(224,-141)
 B(x,.55,z,352,.2,245,0x193846,20,0,ufer.winkel)
 B(4545,.543,-85,170,.2,252,0x193846,20)
 for(const [t,r,w,h] of [[65,-188,182,39],[195,-287,260,71],[362,-292,244,62],[464,-255,183,45],[529,-130,147,39]]){
  const [x,,z]=ufer.P(t,r)
  felsen(k,x,-2,z,w,h,w*.68)
 }
 // Die beleuchteten Häuser stehen vor dem Fuss der Berge. Ihre
 // Fenster zeigen parallel zum Ufer auf die gegenüberliegende Strasse.
 for(const [t,r] of [[84,-162],[149,-210],[216,-225],[299,-226],[373,-218]]){
  const [x,,z]=ufer.P(t,r)
  felsen(k,x,-2,z,148,6.7,114)
 }
 for(const [t,r] of [[83,-113],[102,-121],[179,-175],[199,-179],[280,-184],[308,-187],[379,-177]]){
  const [x,,z]=ufer.P(t,r)
  felsen(k,x,-1,z,43,4,37)
  const haus=(u,y,v,b,h,d,c,stil=0)=>{
   const [x,,z]=ufer.P(t+u,r+v)
   B(x,y,z,b,h,d,c,stil,0,ufer.winkel)
  }
  haus(0,4,0,11,5.6,7,t%3?0xa09679:0x7c7464)
  for(const s of [-1,1]){
   const [X,,Z]=ufer.P(t,r+s*1.91)
   B(X,7.42,Z,11.86,.35,4.46,0x503733,6,s*.38,ufer.winkel)
   const [bx,,bz]=ufer.P(t+s*7.53,r-1.57)
   baum(k,bx,1,bz,1.1+.3*s)
  }
  for(const u of [-3,.8])haus(u,4.63,3.6,1.45,1.29,.17,warm,12)
  haus(-5.59,4.11,0,.11,1.16,2.12,warm,12)
  haus(0,.67,19,.23,.019,3.41,0x9d8862,12)
 }
 // Bootssteg unterhalb der Ufermauer.
 const p=ufer.platz(182,-34)
 const [bx,,bz]=p.ort(0,0,0)
 B(bx,.95,bz,2.72,.32,31,0x795736,19,0,ufer.winkel)
 for(const v of [-15,-8,-1,6,13])for(const u of [-1.36,1.36]){
  const [x,,z]=p.ort(u,0,v)
  B(x,.55,z,.22,2.3,.22,holz)
  if(v===-15)B(x,1.79,z,.245,.21,.245,u<0?warm:hell,12)
 }
 // Die letzte blaue Ortstafel steht hinter der Zusammenführung.
 for(const s of [-1,1])B(...weg.P(58,13.22+1.27*s,1.15),.072,2.93,.075,stahl)
 B(...weg.P(58,13.22,2.46),.11,1.16,4.03,hell)
 k.sign('Meggen',...weg.P(57.92,13.22,2.46),3.91,1.05,-R,hell,blau)
}

function waldweg(k,weg,baum){
 const {box:B,cyl:C}=k
 // Hinter der bestehenden Holzabsperrung führen dieselben Backsteinpfeiler
 // und Laternen wie am Waldtor in Meggen in eine leicht abfallende Zufahrt.
 for(const s of [-1,1]){
  for(let i=0;i<18;i++){
   const t=163+i*5.19
   baum(k,...weg.P(t,s*(16.65+3*Math.sin(i*2.12)), -.49),1.08+.39*Math.cos(i*.84))
   if(i%2===0)baum(k,...weg.P(t+2,s*(25+i%3*2),-.49),1.74)
  }
  B(4754,1.39,60+15*s,33,4.75,22,0x385338,23)
  for(const x of [4747,4757,4764])baum(k,x,3.46,60+(7.8+(x%4))*s,1.55)
  for(const x of [4745,4750,4755]){
   const z=60+s*3.91
   B(x,4.45,z,.86,1.38,.86,0x906851,2)
   B(x,5.21,z,1.02,.16,1.02,stein,5)
   C(x,5.66,z,.17,.81,.17,schiefer)
   C(x,6.24,z,.55,.69,.55,warm,12)
   C(x,6.63,z,.71,.13,.71,schiefer)
   k.flat(x,4.017,z,5,5,0xf0ad63,13)
  }
  B(4750,4.32,60+s*3.91,10,.99,.49,0x815c47,2)
  B(4750,4.86,60+s*3.91,10,.14,.55,stein)
 }
 B(4749.5,1.68,60,13,4.64,8.32,0x8b816d,5)
 B(4762.39,.89,60,13,4.61,8.27,0x837969,5,0,0,-.126)
 for(const h of [4.34,5.63])B(4755,h,60,.12,.12,7.41,schiefer)
 for(let j=-9;j<=9;j++)B(4755,5.03,60+j*.374,.076,1.84,.075,schiefer)
 k.sign('38',4744.55,4.71,56.09,.49,.34,-R,hell,schiefer)
}
