import {achse} from './swiss-mittelland-achse.js'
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
 const {land,obst,hof}=m.mittellandWege
 const ort=achse(null,land),apfel=achse(null,obst),offen=achse(null,hof)
 for(const [t,r] of haeuserLagen(ort))ort.sperre(m,'Wohnhaus',t,r,3.28,16,7.95,10)
 ort.sperre(m,'Seehof',ort.km('Dorfbrunnen'),24,3.28,16,7.95,10)
 ort.sperre(m,'Milchhof',ort.km('Milchhof')-27,24,3,21,7,13)
 const tor=apfel.km('Mosterei')
 apfel.sperre(m,'Mosterei',tor+7,20.7,3,21,7,13,'wood')
 for(const s of [-1,1])apfel.sperre(m,'Torpfeiler',tor,s*7.23,2.6,1.1,5.2,.68)
 apfel.sperre(m,'Hofbogen',tor,0,5.21,1.31,.82,15.42,'wood')
 for(const [a,t,r] of baumLagen(apfel,offen)){
  const f=.9+.13*Math.sin(t*1.4)
  a.sperre(m,'Obststamm',t,r,1.17,.26,3.1,.28,'wood')
  a.sperre(m,'Obstkrone',t,r,3.06*f-.32,3.55*f,2.66*f,3.45*f,'wood')
 }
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
  const x=3228+i*2.15,z=.83+i*.07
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
 k.sign(most?'MOSTEREI':'MILCHSAMMELSTELLE',...ort(-10.93,5.4,0),9.7,1.26,winkel-R,hell,akzent)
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


// Die beiden Linien an der Mosterei und die Dorfumfahrung sind im
// Strassenplan verbunden. Die Tafeln stehen jeweils vor der Entscheidung.
export function seeBild(k,m,bewegt,{baum,felsen}){
 const {land,obst,schluss,hof}=m.mittellandWege
 const weg=achse(k,schluss),ort=achse(k,land),apfel=achse(k,obst),offen=achse(k,hof)
 verzweigung(k)
 for(const [x,z,w,h,d] of [[3315,-179,197,29,85],[3538,-252,159,36,88],[3501,-61,187,27,68],
  [3694,-75,184,38,89],[3884,-271,215,26,86],[3991,-1,191,22,58],[4230,227,246,17,68],
  [4594,175,177,32,77],[4710,3,115,22,61],[4810,59,90,26,112]])felsen(k,x,-2,z,w,h,d)
 for(const [t,r] of haeuserLagen(ort)){
  const p=ort.platz(t,r)
  haeuser(k,p,-Math.sign(r))
  for(let u=-10;u<=10;u+=4)baum(k,...p.ort(u,-.36,Math.sign(r)*7.3),.67+.46*Math.cos(u))
  for(let v=0;v<4;v++)p.B(9.88,.45,(v-2)*3.3,.58,1.36,3.31,0x526538,23)
 }
 for(const [name,r] of [['Kuppe',-18],['Kreuzacker',22],['Landstrasse',-17],['Milchannahme',-19],
  ['Dorfeingang',-21],['Linde',17],['Seeblick',24]])for(let i=0;i<4;i++){
  const t=ort.km(name)
  baum(k,...ort.P(t+i*4.1,r+Math.sin(i*2)*3,-.47),1.09+.34*Math.sin(t+i))
 }
 const d=ort.km('Dorfeingang')-43
 for(const s of [-1,1])ort.B(d,14.7+s*2.33,1.02,.092,2.61,.092,stahl)
 ort.text('Merlischachen',d,14.7,2.22,6.34,1.15,hell,blau)
 dorfplatz(k,ort)
 obstbau(k,apfel,offen)
 seeblick(k,achse(k,[m.nodes.Dorfende,m.nodes.Feldkurve]),weg,felsen,baum)
 waldweg(k,weg,baum)
 betrieb(k,ort.platz(ort.km('Milchhof')-27,24),false)
 betrieb(k,apfel.platz(apfel.km('Mosterei')+7,20.7),true)
 for(const [a,t,text] of [[ort,ort.km('Bäckerei')-55,'Dorf   /   Umfahrung  ↗'],[apfel,apfel.km('Obstweide')-60,'↖  Mostweg   /   Hof  ↗']]){
  a.B(t,10.08,2.08,.19,4.4,.2,schiefer)
  a.B(t,10.08,4.23,.23,1.73,8,hell)
  a.text(text,t-.13,10.08,4.23,7.88,1.56,hell,blau)
 }
 const tor=apfel.km('Mosterei')
 for(const s of [-1,1]){
  apfel.B(tor,s*7.23,2.6,1.1,5.2,.68,stein,17)
  apfel.B(tor,s*7.23,1.17,1.13,.57,.71,0xe3aa45,11)
 }
 apfel.B(tor,0,5.21,1.31,.82,15.42,holz,19)
 apfel.B(tor,0,5.67,2.1,.31,16.05,schiefer,6)
 const schild=apfel.platz(tor,0)
 k.sign('MOSTEREI   /   4,8 m',...schild.ort(-1.01,5.22,0),7.8,.74,schild.winkel-R,hell,0x822f29)
 const gr=apfel.km('Durchlass')
 for(const s of [-1,1]){
  apfel.band(gr,s*14,-.64,111,.13,3.8,0x274957,20)
  apfel.band(gr,s*10,-.42,16,.77,4.3,stein,17)
  apfel.band(gr,s*8.74,.64,17,.24,.23,stahl,6)
  for(let j=-7;j<9;j+=3.5)apfel.B(gr+j,s*8.74,.31,.14,.69,.14,schiefer)
 }
 ort.band(ort.km('Milchhof')-26,13,-.083,54,.18,10,0x777366,4)
 apfel.band(tor+7,10,-.073,42,.15,8,0x777366,4)
}
function haeuserLagen(a){
 return [['Kuppe',-22,59],['Kreuzacker',-28,24],['Hofkurve',23,9],['Milchhof',-21,32],
  ['Dorfeingang',-18,3],['Dorfeingang',23,7],['Bäckerei',-23,49],['Postplatz',-17,15],
  ['Dorfplatz',-23,13],['Dorfende',-17,7],['Linde',23,17]].map(([name,r,d])=>[a.km(name)+d,r])
}

function haeuser(k,q,s,gasthof=false){
 const {ort,B,winkel}=q,typ=Math.abs(Math.round(ort(0,0,0)[0]))%4
 const putz=gasthof?0xe0cfab:[0xb7ac94,0x92847c,0xd5c1a6,0xbc8a68][typ]
 B(0,-2.14,0,16,5.2,10,0x776e60,17)
 B(0,3.85,0,16,6.85,10,putz,17)
 satteldach(q,16,10,7.26,holz,gasthof?0x753c32:[0x533c38,0x5e3330,0x4a464a,0x433d36][typ])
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
 for(let j=-2;j<=2;j++){
  B(j*2.87,5.11,-s*5.08,1.41,1.79,.17,typ===j?warm:glas,12)
  if(j!==1)B(j*2.87,1.68,-s*5.07,1.59,1.54,.17,glas,12)
 }
 B(2.87,1.34,-s*5.08,1.54,2.69,.22,holz,19)
 if(!gasthof)return
 k.sign('GASTHOF SEEHOF',...ort(-8.04,5.5,0),8.83,1.17,winkel-R,hell,0x5b3028)
 B(0,3.19,s*5.29,7.98,.69,.19,0x5b3028)
 k.sign('GASTHOF SEEHOF',...ort(0,3.19,s*5.42),7.91,.61,winkel+Math.PI,hell,0x5b3028)
 B(-1.24,2.38,s*5.66,.29,.55,.29,warm,12)
}
function dorfplatz(k,ort){
 const ortsmitte=ort.km('Dorfbrunnen')
 // Platz ausserhalb der Gehwegkante, mit einem Brunnen vor dem geschlossenen
 // Gasthof und dem letzten beleuchteten Fahrplankasten an der Haltestelle.
 haeuser(k,ort.platz(ortsmitte,24),-1,true)
 ort.band(ortsmitte+5,17.6,-.13,54,13.15,.24,0xa19982,5)
 const brunnen=ort.platz(ortsmitte,14.7),B=brunnen.B
 B(0,.38,0,3.75,.79,1.48,stein,17)
 B(0,.79,0,3.45,.023,1.21,0x264c5c,20)
 B(1.53,1.22,0,.49,2.46,.49,stein,17)
 B(1.53,2.49,0,.69,.2,.68,schiefer)
 B(1.13,1.81,0,.81,.085,.085,stahl)
 B(.74,1.29,0,.039,1.02,.041,0x8bacb6,8)
 const haltestelle=ort.platz(ortsmitte+19,13.5),H=haltestelle.B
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
 k.sign('BUS',...haltestelle.ort(-4.21,2.66,-1.19),.84,.41,haltestelle.winkel-R,schiefer,0xe2b230)
}


function obstbau(k,a,offen){
 for(const [weg,t,r] of baumLagen(a,offen)){
  const [x,y,z]=weg.P(t,r,-.32),f=.9+.13*Math.sin(t*1.4)
  k.box(x,y+1.49,z,.26,3.1,.28,0x594433,19)
  k.ell(x,y+3.06*f,z,4.72*f,3.12*f,4.01*f,t%3?0x446139:0x55693d,23)
  if(Math.abs(r)<13){
   k.ell(x+.85,y+3.83*f,z-.48,2.87*f,2.14*f,3.33*f,0x526e3e,23)
   k.wire(x,y+1.23,z,x+.84,y+2.68,z+.49,.143,holz,'beam')
  }
 }
}
function* baumLagen(a,offen){
 for(const s of [-1,1]){
  for(let t=80;t<a.L-68;t+=12){
   if(t>a.km('Obstweide')-43&&t<a.km('Hofausfahrt Ost')+54)continue
   if(Math.abs(t-a.km('Durchlass'))<47)continue
   yield [a,t,s*12.9]
   yield [a,t+5,s*21.5]
  }
 }
 for(let t=65;t<offen.L-55;t+=10)yield [offen,t,-11]
 for(let t=offen.km('Mostweg')+28;t<offen.km('Hofbogen')-12;t+=9)yield [offen,t,10]
 for(let t=a.km('Obstreihe')+10;t<a.km('Hofausfahrt Ost')-15;t+=9)yield [a,t,12]
}


function seeblick(k,ufer,weg,felsen,baum){
 const {box:B}=k
 // Von der Wirtschaft bis zum Wald öffnet sich die Bucht links. Der
 // Wasserspiegel bleibt waagrecht, auch an der fallenden Landstrasse.
 const [x,,z]=ufer.P(224,-166)
 B(x,.55,z,352,.2,245,0x193846,20,0,ufer.bei(0).winkel)
 B(4545,.543,-85,170,.2,252,0x193846,20)
 for(const [t,r,w,h] of [[65,-188,182,39],[195,-287,260,71],[362,-292,244,62],[464,-255,183,45],[529,-179,134,39]]){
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
   B(x,y,z,b,h,d,c,stil,0,ufer.bei(0).winkel)
  }
  haus(0,4,0,11,5.6,7,t%3?0xa09679:0x7c7464)
  for(const s of [-1,1]){
   const [X,,Z]=ufer.P(t,r+s*1.91)
   B(X,7.42,Z,11.86,.35,4.46,0x503733,6,s*.38,ufer.bei(0).winkel)
   const [bx,,bz]=ufer.P(t+s*7.53,r-1.57)
   baum(k,bx,1,bz,1.1+.3*s)
  }
  for(const u of [-3,.8])haus(u,4.63,3.6,1.45,1.29,.17,warm,12)
  haus(-5.59,4.11,0,.11,1.16,2.12,warm,12)
  haus(0,.67,19,.23,.019,3.41,0x9d8862,12)
 }
 // Bootssteg unterhalb der Ufermauer.
 const p=ufer.platz(182,-56)
 const [bx,,bz]=p.ort(0,0,0)
 B(bx,.95,bz,2.72,.32,31,0x795736,19,0,ufer.bei(0).winkel)
 for(const v of [-15,-8,-1,6,13])for(const u of [-1.36,1.36]){
  const [x,,z]=p.ort(u,0,v)
  B(x,.55,z,.22,2.3,.22,holz)
  if(v===-15)B(x,1.79,z,.245,.21,.245,u<0?warm:hell,12)
 }
 // Die letzte blaue Ortstafel steht hinter der Zusammenführung.
 for(const s of [-1,1])B(...weg.P(58,13.22+1.27*s,1.15),.072,2.93,.075,stahl)
 B(...weg.P(58,13.22,2.46),.11,1.16,4.03,hell)
 k.sign('Meggen',...weg.P(57.92,13.22,2.46),3.91,1.05,weg.bei(58).winkel-R,hell,blau)
}

function waldweg(k,weg,baum){
 const {box:B,cyl:C}=k
 // Hinter der bestehenden Holzabsperrung führen dieselben Backsteinpfeiler
 // und Laternen wie am Waldtor in Meggen in eine leicht abfallende Zufahrt.
 for(const s of [-1,1]){
  for(let i=0;i<18;i++){
   const t=weg.L-103+i*5.19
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
