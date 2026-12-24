// Die Passmulde, die Station und der Dachgarten existieren jeweils nur einmal.
// Alle drei sind auch im Rückblick Teil derselben instanzierten Welt.
import {vorOrt} from './swiss-fahrzeugrahmen.js'
export const tafel={x:484.6,y:139.72,z:-4.4}
import {baum,felsen} from './swiss-kulisse-orte.js'
import {charcoal,steel,white,paper,slate,ox} from './world-ink.js'
const P=Math.PI,R=P/2,schnee=0xe3ecf3,holz=0x885632,dunkel=0x432e28,
 blau=0x203c50,licht=0xffd993,rot=0xb82221,gelb=0xffb039
const see={x:193,y:45,z:173},turm={x:164,y:46,z:132}

function passmulde(k,bewegt){
 const {box:B,cyl:C,ell:E,wire:W}=k,{x,y,z}=see
 // Windgeschliffene Eisfläche und dunkler Saum zwischen zwei Moränen.
 B(x,21,183,319,46.9,139,0x8d9399,17)
 B(x,44.62,183,319,.75,139,schnee,21)
 C(x,y+.02,z,293,.11,67,0x6a818e,6,0,.039)
 C(x,y+.101,z,288,.093,63,0xbdced7,21,0,.039)
 for(let j=0;j<30;j++){
  const d=(j%6-2.5)*8.2,X=x+Math.sin(j*2.31)*85
  E(X,y+.155,z+d-.04*(X-x),14+29*(.5+.5*Math.cos(j*1.35)),.044,.7+1.9*k.random(),
   j%4?0xdce6ec:0xa6bbc7,21,0,.061)
 }
 for(const s of [-1,1])for(let j=0;j<12;j++){
  const X=x-160+29*j,Z=z+s*(42+4*Math.sin(j*1.2))-.04*(X-x)
  E(X,44.7,Z,49,2.3+k.random()*2,16.7,schnee,21,0,.1*Math.sin(j))
 }
 // Die Galerie läuft hinter die Schneeschulter. Kein Verkehr auf der Passstrasse.
 B(191,45.21,230,352,.5,5.6,0x706a65,17)
 for(const s of [-1,1])B(191,45.54,230+s*.76,352,.19,.104,slate,7)
 for(let j=0;j<14;j++){
  const X=27+j*24
  B(X,48.74,227.6,.156,6.73,.156,slate)
  B(X,51.57,229.3,.15,.136,3.8,slate)
 }
 W(19,51.31,230,364,51.31,230,.062,charcoal)
 for(const [X,n] of [[40,7],[330,8]]){
  B(X,48.3,233.8,7*n,6,.67,slate,17)
  B(X,51.8,230,7*n+1,.69,9.2,schnee,21)
  for(let j=0;j<=n;j++)B(X+7*(j-n/2),48.4,226.4,.85,6.4,.79,0x878c90,17)
 }
 const zug=k.begin(192,45.66,230)
 for(const i of [-1,0,1]){
  const X=192+i*17.6
  B(X,47.34,230,17.1,2.86,2.91,rot,6)
  B(X,48.88,230,17.14,.32,2.85,0xd3d8d9,7)
  B(X,47.1,230,17.14,.26,2.94,paper)
  for(const s of [-1,1]){
   for(let j=-4;j<=4;j++)B(X+j*1.72,47.92,230+1.46*s,1.44,1.03,.044,j%5?blau:licht,6)
   for(const j of [-1,1])B(X+j*5.9,45.98,230+s*.97,2.7,.64,.42,charcoal)
  }
 }
 k.end()
 bewegt.push(s=>{zug.position.x=2+((s.t*4.8+154)%383)})
 B(184,45.09,121,330,.22,6.1,0x9ba5ae,21)
 for(const i of [-1,1])B(184,45.21,121+i*2.95,329,.33,.56,schnee,21)
 for(let j=0;j<12;j++)B(142,46.14,118.33+j*.49,.15,.4,.49,j%2?white:rot)
 for(const i of [-1,1])B(142,45.63,121+i*2.58,.24,1.24,.24,charcoal)
 const X=turm.x,Y=turm.y,Z=turm.z
 C(X,Y-.41,Z,7,1.2,7,slate,17)
 for(let i=0;i<6;i++)C(X,Y+1.06+i*2.1,Z,4.95-.33*i,2.13,4.95-.33*i,rot,6)
 C(X,Y+12.72,Z,5.86,.36,5.86,white)
 C(X,Y+14.34,Z,3.3,3,3.3,blau,6)
 C(X,Y+14.71,Z,3.35,1.04,3.35,licht,12)
 for(let i=0;i<12;i++){
  const a=i*P/6
  B(X+Math.sin(a)*2.71,Y+13.39,Z+Math.cos(a)*2.71,.122,1.16,.122,white)
  B(X+Math.sin(a)*1.66,Y+14.39,Z+Math.cos(a)*1.66,.116,2.75,.116,rot)
 }
 k.halo(X,Y+13.94,Z,6.11,6.11,1.51,white,0,R)
 k.shaft(X,Y+16.54,Z,4.25,1.72,4.25,rot,6)
 C(X,Y+17.92,Z,.18,2.25,.18,charcoal)
 for(const [X,Z,w,h,d] of [[-13,180,155,128,177],[20,279,147,163,167],[176,355,281,192,207],
  [336,307,214,157,136],[403,192,213,175,165],[556,192,257,203,195]])felsen(k,X,-16,Z,w,h,d,true)
}

// Übergang vom Seilhang zum flachen Seeufer. Die Dreiecke werden
// zusammen mit dem Fluggelände in einem statischen Netz gezeichnet.
export function passflanke(feld){
 const rand=x=>Math.max(0,Math.min(1,(x+19)/53))
 const zeile=x=>Array.from({length:40},(_,i)=>{
  const z=24+i*6,u=Math.min(1,Math.max(0,(z-25)/89))
  const hang=62.145+(x-201)*137/404
  const falte=3.5*Math.sin(.048*x+.031*z)+2.5*Math.cos(.15*z-.026*x)
  const y=hang+(45*rand(x)-hang)*u*u*(3-2*u)+Math.sin(u*P)*falte
  return [x,y+.034,z]
 })
 let l=zeile(-28)
 for(let x=-22;x<=410;x+=6){
  const r=zeile(x)
  for(let i=0;i<l.length-1;i++){
   if(i>=15&&x>32&&x<354)continue
   const a=l[i],b=r[i],d=l[i+1],e=r[i+1]
   const steil=Math.hypot(a[1]-b[1],a[1]-d[1])
   feld(a,b,d,e,steil>6.9?0x929ea7:schnee,.956+.006*(a[1]-e[1])+.028*Math.cos(x*.052+i*.39))
  }
  l=r
 }
}

export function passhang(k,m,bewegt){
 const {box:B,ell:E}=k,a=Math.atan2(137,404),h=x=>62.145+(x-201)*Math.tan(a)
 // Das Tragseil liegt 5,86 m über der Fahrkurve. Unter der Kabine
 // bleiben bis zum offenen Schacht am Berg mehr als vier Meter frei.
 B(230.64,-24.28,-32,429,180,127,0x737d87,17,0,0,a)
 B(201,61.55,-32,429,1.14,128,schnee,21,0,0,a)
 for(const [x,z,l] of [[98,-52,79],[257,-48,91],[320,30,34]]){
  E(x,h(x)-1.08,z,16,7.28,l,schnee,21,0,.061,a)
  for(let j=0;j<7;j++)felsen(k,x+6*Math.sin(j),h(x)-7,z+(j-3)*l/8,13,8+k.random()*3,16,true)
 }
 for(const [x,z,n] of [[42,-39,13],[57,26,9],[129,-35,8],[160,18,5],[235,-36,3],[313,-20,1]]){
  for(let j=0;j<n;j++){
   const X=x+Math.sin(j*4.71+.45)*j*1.62,Z=z+Math.cos(j*2.23)*j*1.4
   baum(k,X,h(X)-.54,Z,(x>200?.59:1.04)+k.random()*.69,true)
  }
 }
 for(let j=0;j<8;j++)felsen(k,22+j*77,-14,-165-47*Math.sin(j),177,139+Math.sin(j*3)*35+j*15,147,true)
 for(const s of [-1,1])for(let i=0;i<6;i++)felsen(k,-523+i*215,-23,s*(616+130*Math.cos(i)),488,357+117*Math.sin(2*i+s),388,true)
 passmulde(k,bewegt)
 // Versetzte Widerlager statt des alten durchgehenden Blocks vor der Kabine.
 for(const [l,r,t,f,y] of [[404,451,-54,26,135.58],[451,465,-30,9,129.3],[465,594,-55,21,135.53],[483.4,594,21,64,135.53],
  [394,404,-38,-2.02,135.7],[394,404,2.02,7,135.7],[451,465,9,19,135.64]]){
  B((l+r)/2,y/2-1,(t+f)/2,r-l,y+1,f-t,0x767b82,17)
  B((l+r)/2,y-.31,(t+f)/2,r-l,.62,f-t,schnee,21)
 }
 // Die Ostkante geht in den Fels über. Der Rückblick aus der Tür
 // zeigt die schwere Flanke unter dem tragenden Gebäudesockel.
 for(const [x,z,w,h,d] of [[536,-62,118,142,68],[580,-54,93,141,89],
  [589,-15,76,141,92],[591,32,88,147,86],[554,62,117,135,70],[476,47,54,123,76]]){
  felsen(k,x,-58,z,w,h,d,true)
 }
 for(let j=0;j<8;j++)felsen(k,419+j*26,15,-84-14*Math.sin(j*2),82,102+18*Math.sin(j*2.12),74,true)
 for(const [x,z] of [[409,-33],[413,-36],[445,-37],[454,-42],[476,-35],[515,57],[526,59]])baum(k,x,135.1,z,1.07+.51*k.random(),true)
}

export function sonnrain(k,m,bewegt){
 const {box:B,sign:S,wire:W}=k
 wagen(k,m.oberalpAuto)
 hotel(k,bewegt)
 treppen(k,m)
 heliport(k,m,bewegt)
 // Eingerahmte Westfront beidseits des Fahrraums. Durch die Halle
 // läuft der Weg zwischen Antrieb und den Sitzbänken zum Glasgang.
 for(const s of [-1,1]){
  B(397.16,141.69,s*4.69,6.68,.28,5.76,blau,6)
  B(397.16,141.94,s*4.69,6.91,.25,5.86,schnee,21)
  B(395,140.56,s*4.6,.37,.23,4.77,licht,12)
  B(394.03,136.025,s*4.48,.35,.044,4.77,gelb,11)
  B(399,136.016,s*2.22,10,.03,.19,gelb,11)
  B(395,132,s*4.55,2.11,7.87,4.85,slate,17)
  B(400,134.9,s*2.31,8.17,1.75,.58,blau,6)
  W(394,135.6,s*4.48,400,128.4,s*4.48,.49,steel,'beam')
  for(let j=0;j<4;j++){
   const z=s*(2.03+j*1.65)
   B(393.98,138.94,z,.28,4.23,.12,dunkel,19)
   B(394.21,139.97,z+s*.78,.06,1.46,1.38,0xffd27f,9)
  }
  B(410,139.28,s*3,.74,6.66,.53,blau,6)
  W(405.16,141.86,s*.693,410,141.86,s*1.84,.072,charcoal)
  B(414.82,142.18,s*3.66,10.12,.35,7.15,schnee,21)
  B(420.3,140.84,s*5.4,.38,.34,6.45,licht,12)
 }
 B(435,142.28,0,32.79,.32,19.54,schnee,21)
 B(435,142.02,-9.35,32.73,.23,.48,holz,19)
 S('SONNRAIN   /   BERG',419.345,140.58,0,3.61,.57,-R,white,ox)
 for(const [x,z,w,d] of [[402,-23,8.35,7.36],[418,-26,11.4,10.43],[436,-26,16.48,12.54]])
  B(x,140.49,z,w,.31,d,schnee,21)
 // Vier getragene Glasfelder über der durchgehenden Brücke.
 for(const s of [-1,1]){
  for(const x of [451,468.5])B(x,132.69,0,1.05,6.23,6.26,slate,17)
  B(459.75,140.29,1.5*s,18.5,.14,2.98,0xaccbd1,8)
  B(459.75,140.24,3*s,18.63,.31,.19,blau,6)
  for(let j=0;j<=5;j++){
   const x=450.5+3.7*j
   B(x,138.11,s*3,.147,4.26,.215,blau,6)
   B(x,140.22,s*1.5,.142,.24,3.11,blau,6)
   B(x,139.96,s*1.47,.067,.092,1.86,licht,12)
  }
 }
 S('HOTEL    SONNRAIN',468.82,139.69,.02,6.88,.92,-R,licht,dunkel)
 for(const r of m.rooms)if(r.code&&r.inside){
  B(r.x,142.245,r.z,r.w,.253,r.d,schnee,21)
  B(r.x,141.84,r.z-r.d*.5,r.w,.18,.22,holz,19)
 }
}

function wagen(k,{x,y,z}){
 const {box:B,cyl:C}=k
 B(434.5,136.014,12.3,61,.024,6.42,0x5c6567,4)
 B(469.7,134.03,12.3,14,.28,6.42,0x737b7d,4,0,0,-.27)
 for(const a of [-1,1]){
  B(434.4,136.04,12.3+a*2.91,60,.055,.1,paper)
  B(436,136.042,z+a*.89,56,.027,.32,0x41454a,4)
  for(let j=0;j<23;j++){
   const X=410.6+j*2.36
   B(X,136.059,z+a*.88,.82,.013,.25,0x2d363e,4,0,.06*a)
   B(X,136.088,z+2.72*a,1.68,.112,.29,0xbecfd7,21)
  }
 }
 // Ein Paar Abdrücke führt vom schwarzen Kombi zum Seiteneingang.
 for(let j=0;j<28;j++)B(x+2.9+.47*j,136.045,z-1.24-.088*j+.12*(j%2),.293,.014,.121,0x303843,4,0,.11)
 B(x,y+.65,z,5.04,.71,2.1,0x141821,6)
 B(x-.19,y+1.25,z,3.09,.65,1.92,0x253f50,6)
 B(x-.19,y+1.615,z,3.18,.108,1.99,0x171b22,6)
 for(const s of [-1,1]){
  for(const a of [-1,1]){
   C(x+a*1.65,y+.41,z+s*.973,.82,.27,.82,charcoal,7,R)
   C(x+a*1.65,y+.41,z+s*1.117,.44,.024,.44,steel,6,R)
   B(x+a*2.54,y+.756,z+s*.736,.05,.214,.49,a<0?licht:rot,12)
  }
  B(x-.28,y+1.27,z+s*.97,.17,.67,.074,charcoal)
  B(x+1.16,y+1.19,z+s*1.13,.24,.16,.33,charcoal)
  B(x+s*2.544,y+.43,z,.048,.13,1.96,slate,7)
 }
}

function treppen(k,m){
 const {box:B,wire:W}=k
 for(const {a,b,breite:w,innen} of m.oberalpTreppen){
  const dz=b.z-a.z,l=Math.abs(dz),z=(a.z+b.z)/2
  // 13 Steigungen je Lauf. Die Oberkanten folgen der Steigfläche in der
  // Trittmitte, so liegt das Bild höchstens eine halbe Steigung daneben.
  for(let j=0;j<13;j++){
   const u=(j+.5)/13,y=a.y+2*u
   B(a.x,y-.132,a.z+u*dz,w,.264,l/13,innen?0xa57951:0x87999b,innen?19:7)
   B(a.x,y+.005,a.z+(j+.09)*dz/13,w-.18,.014,.053,j===0?gelb:blau,6)
  }
  B(a.x,a.y+1-.42,z,w,.54,Math.hypot(l,2)+.01,slate,17,-Math.atan(2/dz))
  for(const s of [-1,1]){
   const x=a.x+s*w/2
   for(const y of [-.11,.47,1.08])W(x,a.y+y,a.z,x,b.y+y,b.z,y<0?.27:.1,y===1.08?gelb:blau,'beam')
   for(let j=0;j<=4;j++)B(x,a.y+j*.5+.48,a.z+j*dz/4,.12,1.2,.12,blau,6)
   if(!innen)W(x+.1*s,a.y+.01,a.z,x+.1*s,b.y+.01,b.z,.19,schnee,'beam',21)
  }
  // Je ein Wandfeld pro Lauf. Der obere Austritt bleibt unter freiem Himmel.
  if(innen){
   for(const s of [-1,1]){
    B(a.x+2.13*s,a.y+2.41,z,.15,4.95,l,holz,19)
    B(a.x+2.031*s,a.y+3.46,z,.064,.16,l-.37,licht,12)
   }
   B(a.x,a.y+4.93,z,4.45,.22,l+.09,schnee,21)
   B(a.x,a.y+4.35,a.z,4.44,1.04,.15,holz,19)
   if(b.y<144)B(a.x,a.y+5.42,b.z,4.44,1.04,.15,holz,19)
  }
 }
 for(const p of m.podeste.filter(q=>/^Treppenhaus |^Freitreppe /.test(q.name))){
  B(p.x,(p.y+135.47)/2,p.z,p.w-.08,p.y-135.47,p.d-.03,slate,17)
  if(p.name.startsWith('Treppenhaus')){
   B(p.x,p.y+3.93,p.z,p.w+.32,.22,p.d+.08,schnee,21)
   for(const s of [-1,1])B(p.x+s*(p.w/2+.07),p.y+2,p.z,.146,4,p.d,0x86bbcf,8)
  }
 }
 // Die seitlich anschliessenden Dachwege beginnen ausserhalb der letzten
 // vier Meter breiten Treppenläufe. Bei schräger Achse liegt eine der
 // beiden Ecken weiter westlich als die Mitte des Unterzugs.
 for(const e of m.ways){
  if(e.a.y!==144||e.b.y!==144||!e.oberalp&&e.kind!=='walk'||e.a===m.nodes.Helideck)continue
  const {a,b}=e,X=b.x-a.x,Z=b.z-a.z,L=Math.hypot(X,Z),A=Math.atan2(X,Z)
  const frei=e.oberalp?(2*L+3.995*Math.abs(Z))/X:0
  B((a.x+b.x+frei*X/L)/2,143.54,(a.z+b.z+frei*Z/L)/2,7.99,.65,L-frei,slate,17,0,A)
  for(const s of [-1,1]){
   const x=a.x+s*3.9*Z/L,z=a.z-s*3.9*X/L
   const ende=1-Math.min(.49,Math.min(b.w/2/Math.abs(X||.01),b.d/2/Math.abs(Z||.01)))
   const anfang=a.w?.26:.054
   for(const y of [144.05,144.55,145.06])W(x+X*anfang,y,z+Z*anfang,x+X*ende,y,z+Z*ende,.1,y>145?gelb:blau,'beam')
   for(let j=anfang;j<ende;j+=2.4/L)B(x+j*X,144.52,z+j*Z,.119,1.1,.119,blau)
  }
  for(let u=.1;u<.93;u+=.17)B(a.x+X*u,139.14,a.z+Z*u,6.58,8.84,1.4,0x626773,17,0,A)
 }
}

function hotel(k,bewegt){
 const {box:B,cyl:C,wire:W}=k
 // Schmelzwasser und die Spur zur Rezeption.
 B(471,136.025,0,3.26,.038,3.53,0x39444b,7)
 for(let j=0;j<5;j++)k.ell(470+j*.45,136.047,.35*Math.cos(P*j),.43,.011,.23,0x63737a,6)
 B(484.6,138.22,-4.61,3.9,1.74,.16,dunkel,19)
 B(tafel.x,tafel.y,tafel.z-.11,4.26,1.16,.17,blau,7)
 k.sign('ABFLUG    /    HASLITAL',tafel.x,tafel.y+.354,tafel.z,3.79,.25,0,white,blau)
 k.sign('01   PRODUKTION    •    GELB',tafel.x,tafel.y,tafel.z,3.82,.25,0,gelb,blau)
 k.sign('02   KAMERA          •    ROT',tafel.x,tafel.y-.35,tafel.z,3.82,.25,0,white,blau)
 for(let j=0;j<6;j++)for(let i=0;i<3;i++){
  const X=483.1+j*.59,Y=137.66+i*.54
  B(X,Y,-4.51,.475,.439,.05,0xb18350,19)
  if((i+j)%4)C(X,Y-.035,-4.44,.084,.21,.084,gelb,6)
 }
 for(const [x,z] of [[484.34,-4.02],[485.1,-3.96]]){
  B(x,137.09,z,.5,.034,.34,ox,6,0,.18)
  B(x,137.113,z,.44,.017,.28,paper,0,0,.18)
 }
 // Der bestehende Bartresen bleibt für beide Umgänge zugänglich.
 for(let j=0;j<9;j++){
  const Z=4.25+j*.33
  B(491.39,136.454,Z,.084,.88,.309,j%2?dunkel:holz,19)
  if(j>4){
   C(492,137.18,Z,.099,.25,.099,0x316653,6)
   C(492,137.342,Z,.043,.094,.043,0x316653,6)
  }
 }
 for(const [x,z] of [[481,6],[487.4,10.2],[491.5,5.95],[473,18.5],[500,16]]){
  W(x,141.94,z,x,139.28,z,.031,dunkel)
  k.shaft(x,139.19,z,.85,.48,.85,0xa35425,6)
  C(x,138.948,z,.714,.074,.714,licht,12)
  k.flat(x,136.031,z,3.63,3.63,0xffb757,13)
 }
 B(501,136.026,8.37,14.76,.034,2.41,0x803737,19)
 for(const s of [-1,1])B(501,136.05,8.37+s*1.06,14.72,.014,.073,licht)
 for(let j=0;j<4;j++)B(465.7,137.102+j*.094,16.21,.65,.09,.69,holz,19)
 // Offener Koffer auf dem Bett, rechte Hälfte bereits ausgeräumt.
 B(503.53,137.067,16.3,1.33,.17,.77,0x57382c,6)
 B(503.53,137.5,16.71,1.33,.81,.101,0x74432a,19,-.16)
 B(503.25,137.18,16.3,.53,.1,.56,0x4a7780,19)
 for(const x of [503.01,504.04])B(x,137.115,15.91,.12,.11,.058,gelb,6)
 // Die bestehenden Holzpfosten tragen ein offenes Spalier, keine Dachplatte.
 B(485.39,140.27,22.54,13.27,.19,.34,holz,19)
 for(const x of [479,491.81]){
  C(x,137.31,22.54,.076,2.65,.076,steel)
  k.shaft(x,138.32,22.54,.59,2.16,.59,ox,6)
  C(x,138.08,22.54,.46,.17,.46,paper)
 }
 B(490.45,136.889,22.25,1.8,.067,.46,schnee,21)
 // Feuchtes Paar zum Trocknen über dem Blech.
 B(418.91,136.47,-21.52,1.15,.083,.74,steel,7)
 W(418.37,138.19,-21.46,419.53,138.19,-21.46,.057,blau)
 for(const s of [-1,1]){
  const X=418.93+s*.189
  B(X,137.96,-21.46,.21,.46,.179,ox,19,0,0,-s*.15)
  B(X-.119*s,137.91,-21.46,.13,.188,.16,dunkel,19,0,0,-s*.56)
  const tropfen=k.begin(X,137.7,-21.46)
  k.ell(X,137.7,-21.46,.026,.062,.026,0x94c9de,8)
  k.end()
  bewegt.push(s=>{tropfen.position.y=137.7-1.17*((s.t*.73+X)%1)**2})
 }
}

function heliport(k,m,bewegt){
 const {box:B,cyl:C,wire:W}=k
 for(const [id,nummer] of [['Helideck','01'],['Kameraplatz','02']]){
  const {x,y,z}=m.nodes[id]
  C(x,y+.024,z,15.2,.04,15.2,0x425960,7)
  k.halo(x,y+.064,z,14.83,14.83,.56,paper,0,R)
  k.sign('H',x,y+.091,z,5.82,5.82,0,white,null,0,-R)
  k.sign(nummer,x-5.4,y+.09,z,2.38,1.45,-R,gelb,null,0,-R)
  for(let i=0;i<8;i++)C(x+Math.cos(i*P/4)*7.86,144.087,z+Math.sin(i*P/4)*7.86,.216,.17,.216,gelb,12)
 }
 for(let j=0;j<9;j++)B(562.4+1.6*j,144.078,-3.83,.96,.029,.31,gelb,11)
 for(const x of [542,544])for(const z of [-25.23,-24.17])C(x,144.225,z,.45,.19,.45,charcoal,7,R)
 B(543,144.5,-24.7,2.7,.17,1.41,steel,6)
 for(let j=0;j<3;j++)B(542.25+.75*j,144.89,-24.7,.693,.671,1.19,[ox,blau,holz][j],19)
 for(const x of [542.45,543.55])B(x,145.24,-24.7,.14,.05,1.22,gelb)
 const sock=k.begin(580,150.11,5)
 for(let i=0;i<6;i++)C(580+.225+i*.434,150.11-i*.068,5,.88-.08*i,.465,.88-.08*i,i%2?white:ox,6,0,0,1.42)
 k.end()
 // Ein einziger gelb gegurteter Produktionskoffer gelangt vom Gepäckwagen
 // durch die offene Schiebetür an Platz 01. Die Lichtfolge bleibt am Heck.
 const ladung=k.begin()
 B(0,.95,0,.97,.65,.63,dunkel,19)
 for(const x of [-.31,.31])B(x,.95,0,.088,.685,.656,gelb)
 B(0,.627,0,1.148,.08,.76,steel,6)
 for(const x of [-.42,.42])for(const z of [-.287,.287])C(x,.365,z,.43,.123,.43,charcoal,7,R)
 k.end()
 ladung.visible=false
 const pulver=[]
 for(let j=0;j<10;j++){
  const a=j*P/5,q=k.begin(560,144.31,-10)
  k.ell(560+5*Math.sin(a),144.31,-10+5*Math.cos(a),1.6,.35,1.13,schnee,9)
  k.end();pulver.push(q)
 }
 bewegt.push(s=>{
  sock.rotation.y=.43+.23*Math.sin(s.t*1.72)+.055*Math.sin(s.t*5)
  const v=s.sw.konvoi.find(v=>v.id==='swiss09/leitung')
  const ab=s.sw.oberalp?.ladung,t=ab==null?0:Math.max(0,s.t-ab)
  ladung.visible=vorOrt(v)&&v.hp>0&&v.zustand==='bereit'&&t<8.4
  if(ladung.visible){
   const u=Math.min(1,t/7),h=Math.max(0,(t-7)/1.4)
   ladung.position.set(544.6+14.04*u+.97*h,144+.91*h,-23.45+11.41*u+1.84*h)
   ladung.rotation.y=-.648
  }
  for(const q of pulver){
   const t=(v?.y-144)/5
   q.visible=vorOrt(v)&&v.hp>0&&t>0&&t<1&&v.x<571
   if(q.visible){
    q.position.y=144.31+t*.63
    q.scale.set(1+t,Math.sin(P*t),1+t)
   }
  }
 })
}
