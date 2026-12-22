import {wegAchse} from './swiss-roehren.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {felsen,baum,huette} from './swiss-kulisse-orte.js'
import {modell} from './swiss-cockpit-modelle.js'
import {bodencrew} from './swiss-flugplatz.js'
import {signaltafel} from './swiss-kulisse-mitte.js'
const P=Math.PI,R=P/2,schnee=0xdee8ef,honig=0xffbd44,blau=0x244b69,holz=0x785138

function dach(k,x,y,z,w,d){
 const a=.32
 for(const i of [-1,1]){
  k.box(x+i*w*.25,y+w*.083,z,w*.537,.46,d+.6,holz,19,0,0,-i*a)
  k.box(x+i*w*.25,y+w*.083+.277,z,w*.536,.135,d+.63,schnee,21,0,0,-i*a)
 }
 for(let i=0;i<7;i++)k.box(x,y+w*.022*(i+.5),z,w*(1-(i+.5)/7),w*.024,d-.13,holz,19)
}
function markierung(k,x,y,z,d){
 for(const i of [-1,1])for(let j=0;j<16;j++)k.box(x-88+j*11.6,y+.044,z+i*d*.46,.24,.087,.32,j%4?0x91cfea:honig,12)
 k.box(x,y-.155,z,196,.27,d,0x605f5e,4)
 for(let j=0;j<10;j++)k.box(x-79+j*17.1,y+.02,z,8,.015,.236,paper)
}
// Zwischenstationen am Hang liegen unter dem Tragseil. Die Kabine selbst
// gehört zum Fuhrpark und nimmt den Spieler auf der ganzen Fahrt mit.
function oberland(k,m,c,bewegt,stadt){
 const {box:B,cyl:C,sign:S}=k
 for(const [x,z] of [[-209,47],[-202,71],[-180,94],[-137,91],[-121,111],[-210,15],[-191,-14],[-126,-13],[-105,-14],[-75,-12],[-73,-33],[-60,86],[-38,74],[-25,40]])huette(k,x,-.52,z,true)
 for(let i=0;i<37;i++){
  const x=-279+i*9.4
  const n=x+4.61*Math.sin(i*1.14),s=x+7.86*Math.sin(i*2.14)
  baum(k,n,-.59,-69+k.random()*22,1.13+k.random()*.94,true)
  baum(k,s,-.59,137+k.random()*21,1.08+k.random()*.86,true)
  if(i%5===2||i%7===1){
   baum(k,n+3.67,-.59,-61+8*Math.cos(i),.694,true)
   baum(k,s-3.26,-.59,143+8*Math.cos(i),1.112,true)
  }
 }
 for(const q of [m.nodes.Skiverleih,m.nodes.Gasthaus,m.nodes.Talstation,m.nodes.Bergstation])dach(k,q.x,q.y+q.h+.169,q.z,q.w+1.24,q.d+.98)
 S('BERGBAHN    •    SONNRAIN',-57.21,4.56,13,8.64,.98,-R,white,blau)
 S('SKI  /  SERVICE',-106,5.24,22.85,8.16,.961,0,white,ox)
 // Rampe und Bergplateau liegen vollständig unter den Perrons.
 const a=Math.atan2(137,404)
 B(231.7,-25.3,0,433,180,194,0x717b82,17,0,0,a)
 B(201,61.55,0,429,1.14,208,schnee,21,0,0,a)
 B(495,64,0,195,139.39,143,0x788086,17)
 B(495,134.56,0,195.48,1.827,144,schnee,21)
 for(let i=0;i<46;i++){
  const X=24+i*8.14+3.92*Math.cos(i*1.522)
  for(const s of [-1,1]){
   const z=s*(23+k.random()*61)
   baum(k,X,61.04+(X-201)*Math.tan(a),z,.79+k.random()*1.54,true)
   if(i%8===1){
    const H=63.92+(X-201)*Math.tan(a)
    B(X,H-2.66,s*41,10.72,5.34,8.69,0x776557,2)
    huette(k,X,H,s*41,true)
   }
  }
 }
 for(const side of [-1,1])for(let j=0;j<6;j++)felsen(k,359+j*53,-18,side*(129+k.random()*35),158,155+136*k.random(),142,true)
 for(const [x,y,z,w,h,d] of [[667,-13,61,185,137,159],[772,-23,115,389,256,294],[920,-19,64,293,344,341],[1097,0,77,313,295,296],[1279,0,102,319,244,251],[1460,-24,372,389,201,304],[1628,-24,583,386,178,288],[1860,-31,65,324,115,214],[1937,-17,-183,348,191,313],[2407,-17,-152,348,168,317]])felsen(k,x,y,z,w,h,d,true)
 // Die äussere Bergkette endet jenseits der Räumspur. Der Hang
 // verdeckt sonst in der Talkehre ein eigentlich frei liegendes Ziel.
 for(const s of [-1,1])for(let i=0;i<18;i++){
  const x=-491+i*227
  const tal=s>0&&x>1400&&x<2850?965:720
  felsen(k,x,-34,s*(tal+135*(1+Math.sin(i*1.24))),466,322+k.random()*307,386,true)
 }
 // Der sichtbare Grat folgt dem massiven sflug-Kern. Die offenen
 // Schulterlinien des Suchflugs bleiben so auch im WebGL-Bild frei.
 felsen(k,965,-24,-292,169,401,92,true)
 // Tiefer liegende Skipiste mit Waldrand und Fangzäunen. Die Fahrbahn selbst
 // folgt den bewegten Pistenfahrzeugen und ihren tatsächlichen Koordinaten.
 for(const e of m.ways)if((e.kind==='road'||e.kind==='piste')&&e.a.x>1300){
  const {a,b}=e,X=b.x-a.x,Z=b.z-a.z,L=Math.hypot(X,Z),Y=b.y-a.y,D=Math.atan2(X,Z),v=-Math.atan2(Y,L)
  // In der Gabel unterscheiden sich die beiden Fahrhöhen um mehrere Meter.
  // Jede Spur bekommt eine eigene Krone auf einem tiefer liegenden Schneefeld.
  const gabel=a.x<1900||a.name==='Schussfahrt'||a.name==='Waldweg Ost'||a.name==='Pistenkontrolle'
  B(a.x+X*.5,a.y+Y*.5-(gabel?72:56),a.z+Z*.5,227,111.3,L+8,schnee,21,v,D)
  if(gabel)B(a.x+X*.5,a.y+Y*.5-6.7,a.z+Z*.5,22,12.6,L+1,schnee,21,v,D)
  for(const s of [-1,1]){
   const u=s*132
   B(a.x+X*.5+u*Z/L,a.y+Y*.5-(gabel?72:49),a.z+Z*.5-u*X/L,114,62,L+18,schnee,21,v,D,-s*.451)
  }
  for(let j=0;j<L;j+=7.7){
   const y=a.y+Y*j/L
   for(const s of [-1,1]){
    const u=s*(22+k.random()*43)
    baum(k,a.x+X*j/L+u*Z/L,y-(gabel?16.68:.78),a.z+Z*j/L-u*X/L,.95+k.random()*1.5,true)
    if(j%3<1)B(a.x+X*j/L+8.31*s*Z/L,y+.386,a.z+Z*j/L-8.31*s*X/L,.16,1.41,.16,ox)
   }
  }
 }
 for(let i=0;i<18;i++)huette(k,2050+41*i,-.53,179+Math.sin(i)*127,true)
 for(const p of [m.nodes.Landepiste,m.nodes.Flugplatzrand]){
  markierung(k,p.x,p.y-.133,p.z,23)
  B(p.x,p.y*.5-1,p.z,197,p.y+1.5,26,slate,17)
 }
 for(const [x,z,a] of [[2855,49,P],[2905,49,P],[2947,49,P],[2808,-62,0],[2857,-62,0]]){
  B(x,5.22,z,38.54,11.52,22.65,0x707a7d,6)
  B(x,11.122,z,39.57,.45,23.27,schnee,21)
  for(const i of [-1,1]){
   const f=z+Math.cos(a)*11.45
   B(x+i*7.1,4.31,f,13.87,8.67,.41,0x455668,6)
   B(x+i*7.1,7.83,f+.23*Math.cos(a),11.44,.96,.18,0x78a3b8,12)
  }
  B(x,8.986,z+Math.cos(a)*11.61,27.33,.14,.37,honig,12)
 }
 for(const s of [-1,1]){
  S('SCHATTENRIED   /   HANGAR  1',2880,5.28,s*18.02,14.6,1.47,s===1?P:0,white,blau)
  for(const x of [2872.71,2887.29])B(x,2.79,s*18.02,.181,6.66,.18,steel)
 }
 B(487,141.48,8.25,36.44,.223,24.41,holz,19)
 B(487,142.436,8.25,36.54,.235,24.54,schnee,21)
 for(const z of [-41,58])for(let j=0;j<5;j++)baum(k,418+j*14.5,135.3,z,1.37+k.random(),true)
 for(const s of [-1,1]){
  B(431,135.516,28+s*14,59,.33,3.2,holz,19)
  for(let j=0;j<19;j++)B(403+j*3.18,136.12,28+s*14,.13,1.23,.13,holz)
 }
 S('HOTEL   SONNRAIN',468.74,140.18,8.35,12.19,1.81,-R,0x563723,0xffedb2)
 const hel=m.nodes.Helideck
 C(hel.x,hel.y+.032,hel.z,15,.061,15,0x475c57,7)
 k.halo(hel.x,hel.y+.074,hel.z,13.63,13.63,.321,paper,0,R)
 S('H',hel.x,hel.y+.107,hel.z,6.17,6.17,0,paper,null,0,-R)
 for(const x of [541,577])for(const z of [-26,5])C(x,144.244,z,.241,.49,.241,honig,12)
}

function bodendienst(k,bewegt){
 const {box:B,ell:E}=k
 for(let i=0;i<3;i++){
  const koerper=k.begin(),haube=i===0?white:honig
  koerper.name='Bodencrew B'+(i+1)
  B(0,1.13,0,.48,.62,.31,honig,24)
  B(0,.87,0,.49,.11,.327,charcoal,24)
  B(0,1.19,0,.496,.083,.323,white,12)
  B(0,1.05,0,.496,.056,.323,white,12)
  E(0,1.574,-.03,.29,.339,.295,0xe8b199,24)
  E(0,1.691,-.021,.352,.203,.363,haube,24)
  B(0,1.65,-.098,.369,.049,.342,haube,24)
  B(0,1.568,-.173,.294,.076,.035,blau,24)
  k.end()
  const beine=[],arme=[]
  for(const r of [-1,1]){
   const bein=k.begin()
   koerper.add(bein);bein.position.set(r*.126,.86,0)
   B(0,-.363,0,.199,.764,.214,blau,24)
   B(0,-.589,0,.208,.073,.223,white,12)
   B(0,-.778,-.051,.211,.16,.314,charcoal,24)
   k.end();beine.push(bein)
   const arm=k.begin()
   koerper.add(arm);arm.position.set(r*.307,1.367,0)
   B(0,-.14,0,.157,.377,.193,honig,24)
   B(0,-.44,-.106,.156,.332,.154,honig,24,.62)
   B(0,-.469,-.123,.17,.076,.166,white,12,.62)
   E(0,-.586,-.198,.154,.171,.154,charcoal,24)
   k.end();arme.push(arm)
  }
  bewegt.push(s=>{
   const f=s.sw.flugplatz
   koerper.visible=!!f&&!f.alt&&(f.wagen.hp>0||f.fuss[i]>0)
   if(!koerper.visible)return
   const q=bodencrew(f,i),schritt=Math.sin(q.schritt)
   koerper.position.set(q.x,q.y-q.duck+Math.abs(schritt)*.032,q.z)
   koerper.rotation.set(q.schritt?-.093:0,-q.yaw,0,'YXZ')
   for(let j=0;j<2;j++){
    const a=(j?1:-1)*schritt
    beine[j].rotation.x=q.duck*2.12+a*.57
    arme[j].rotation.x=.22+q.duck-a*.41
   }
  })
 }
}
function flugplatz(k,m,c,bewegt,stadt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 bodendienst(k,bewegt)
 // Die gebrochene H1-Dachkante und die Doppelreihe führen aus der
 // Übersicht zur Werkbucht. Die Stopplinie bleibt neben der Kreuzung.
 for(let i=0;i<5;i++){
  const x=-161.4+i*13.2
  B(x,13.64,-27,12.55,.29,45.85,0x527383,6,0,0,.108)
  B(x+6.2,13.76,-27,.28,1.17,45.85,0xaed0d2,8)
 }
 for(const z of [-48.9,-5.1])for(let j=0;j<8;j++)B(-164+j*8.4,14.45,z,1.8,.13,.3,white,12)
 for(const x of [-70.62,-63.38]){
  B(x,2.31,-16.28,.26,4.64,.22,petrol,12)
  for(let i=0;i<10;i++){
   B(x,.043,-11+i*6,.139,.049,4.43,honig,11)
   if(!(i%2))C(x,.136,-11+i*6,.291,.219,.291,white,12)
  }
 }
 B(-67,4.69,-16.28,7.54,.19,.22,white,12)
 S('H1    /    WEST',-67,5.52,-16.255,7.1,1.07,0,white,blau)
 for(let i=0;i<10;i++){
  B(-31,.059,68+i*4.37,.205,.035,2.1,honig,11)
  if(i<7)B(-35-i*4.47,.059,59,.205,.035,2.1,honig,11,0,R)
 }
 for(let j=0;j<4;j++)B(-47,.05,91+j*8,11,.034,.18,white,11)
 for(const x of [21,31])B(x,.052,149,.18,.036,33,honig,11)
 for(let j=0;j<5;j++)B(26,.052,164-j*6.7,.22,.034,3.56,white,11)
 for(const x of [-39,-23])B(x,.058,103,.16,.023,27,white,11)
 B(-31,.058,116,16,.023,.16,white,11)
 for(const z of [69.4,70.2])B(-31,.067,z,8.91,.026,.36,white,12)
 for(const x of [-35.86,-26.14])for(const z of [70.8,79.1,35.4,48.5])B(x,2.16,z,.39,.22,.23,honig,12)
 for(let i=0;i<35;i++)for(const n of [0,1,2])baum(k,-302+i*8.5,-.52,-188+n*11+k.random()*4,.91+k.random()*.8)
 for(let i=0;i<26;i++)baum(k,-265+k.random()*9,-.51,-146+i*7,.93+k.random())
 for(const i of [-1,1])for(let j=0;j<8;j++)felsen(k,-398+j*124,-12,i*(342+43*Math.sin(j)),182,54+68*k.random(),126)
 // Abgesetzte Landebahn, Leitfeuer und Windsack vor der Wettermessstelle.
 for(const i of [-1,1])markierung(k,-208+i*96,-.279,198,21.44)
 C(-239,4.3,-106,.113,9.3,.113,steel)
 const socke=k.begin(-239,8.96,-106)
 for(let i=0;i<6;i++)C(-238.83+i*.344,8.96-.038*i,-106,.681-i*.062,.368,.681-i*.062,i%2?paper:ox,0,0,0,R-.11)
 k.end();bewegt.push(s=>socke.rotation.y=.31+.21*Math.sin(s.t*1.63)+.062*Math.sin(s.t*4.21))
 for(const q of [m.nodes.Westhangar,m.nodes.Nordhalle]){
  for(let i=0;i<6;i++){
   const x=q.x+q.w*((i+.5)/6-.5)
   B(x,q.h+.562,q.z,q.w/6*.955,1.016,q.d-.83,0x386175,6)
   B(x,q.h+1.076,q.z,q.w/6*.81,.083,q.d-.99,0x638390,8)
  }
  for(const side of [-1,1]){
   B(q.x,3.86,q.z+side*(q.d/2+.29),q.w*.94,.438,.26,honig,11)
   for(let i=-2;i<=2;i++)B(q.x+i*q.w*.18,4.32,q.z+side*(q.d/2+.36),1.69,.149,.23,0xffefbe,12)
  }
  S(q.name==='Westhangar'?'H1   /   WARTUNG':'H2   /   ABFERTIGUNG',q.x,6.72,q.z+q.d/2+.228,14,1.61,0,paper,blau)
 }
 for(let i=0;i<4;i++){
  C(-167,3.2,86+i*11,8.67,7.83,8.67,0xb6b6a9,6)
  C(-167,5.69,86+i*11,8.81,.462,8.81,ox)
  for(let j=0;j<3;j++)W(-163,4+j*.3,86+i*11,-151,4+j*.3,86+i*11,.21,steel)
 }
 for(let j=0;j<5;j++)for(const z of [49,71]){
  C(-36+j*20,.216,z,.18,.44,.18,blau);C(-36+j*20,.455,z,.174,.092,.174,0x7fd5ff,12)
 }
 // Die gelbe Diagonale ist am Flugplatzfenster, im Wärmebild und beim
 // Verlassen der Halle dieselbe. Der Deckel und die Stützen sind solide.
 for(const name of ['Südhof','Begleitgarage']){
  const p=m.nodes[name]
  for(const a of [-1,1]){
   B(p.x+a*8,4.79,p.z,.26,.33,14.9,steel,6)
   for(const j of [-1,1]){
    B(p.x+a*8,1.02,p.z+j*6,.51,.73,.51,honig,11)
    W(p.x+a*8,3.19,p.z+j*6,p.x+a*6.1,4.75,p.z+j*6,.136,steel)
   }
   B(p.x,4.76,p.z+a*6,18.5,.28,.31,steel,6)
   B(p.x,4.57,p.z+a*5.91,6.14,.085,.157,0xf8d594,12)
   B(p.x,5.246,p.z+a*2.57,11.4,.046,.73,honig,11,0,a*.39)
  }
  S(name==='Südhof'?'S 17':'S 18',p.x,4.42,p.z-7.72,4.24,.93,P,white,blau)
 }
 // Länglicher Leitstand auf den Streben des Hangars. Der rote Wagen bleibt
 // von seinem eigenen Stellplatz und aus der Luft derselbe Wagen.
 B(0,4.12,-8,23.7,7.36,15.7,0x384e5d,6)
 for(let i=-2;i<=2;i++)B(i*4.72,4.35,.042,.26,7.18,.219,honig,11)
 B(12,17,-18,.484,14,.484,slate)
 for(let j=0;j<3;j++)B(12,19+j*1.6,-18,6-j,.216,.271,steel)
 C(12,24,-18,.51,.38,.51,red,12)
 S('SCHATTENRIED    •    NORD',0,6.19,.21,11.07,1.26,0,paper,blau)
 for(const x of [74,100,131,178,215])stadt(k,x,-.54,-114,24,7+k.random()*9,33,0x626c72,[1,2],false)
 for(let i=0;i<39;i++){
  const x=181+i*3.5
  C(x,1.146,142,.078,3.19,.078,steel)
  if(i)for(const h of [1.03,2.33])W(x-3.5,h,142,x,h,142,.025,steel)
 }
}

function werk(k,m,c,bewegt,stadt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Die beiden Lampenkästen hängen über der eigentlichen Parkposition.
 for(const i of [-1,1]){
  const x=36+i*1.97
  for(const z of [22.32,25.68])W(x,13.85,z,x,15.45,z,.055,charcoal)
  B(x,13.97,24,.944,.267,4.55,charcoal,6)
  B(x,13.831,24,.827,.055,4.36,0xffebbc,12)
  for(let j=0;j<81;j++){
   const x=33.1+j*.521
   B(x,6.047,24+i*1.425,.288,.019,.676,j%4?0x494d47:0x55554d,4)
   B(x,6.061,24+i*1.425,.137,.014,.478,0x62645a,4)
  }
  B(36,6.051,24+i*2.64,9.37,.022,.12,honig)
  B(517+i*.762,6.046,-45,.144,.093,44,steel,6)
  B(517+i*.762+i*.123,6.029,-45,.073,.051,44,black)
 }
 S('PZ · 17    /    PRÜFSPUR',49,12.29,24,10.681,1.27,-R,paper,0x34433b)
 B(49.08,12.29,24,.138,1.398,10.88,0x34433b,6)
 for(const i of [-1,1])W(49,12.94,24+i*4.57,49,15.41,24+i*4.57,.034,steel)
 // Fluss und Werkdamm. Das Fahrgestell kommt aus Halle 3, die beiden
 // Annäherungen an die Werksausfahrt bleiben über ihre volle Breite frei.
 B(657,-.184,-62,1507,.237,745,0x516053,23)
 B(-181,-.256,64,90,.25,509,0x315e65,20)
 B(-137,-.19,44,2.44,.34,292,0x807866,2)
 for(const s of [-1,1]){
  B(54.1,6.039,24+6*s,38,.023,.161,honig)
  for(let i=0;i<7;i++)B(55+i*2.45,6.048,39+s*2.55,1.51,.032,.12,honig)
  for(let i=0;i<18;i++)B(18+i*1.619,6.056,36.61+s*.596,.804,.031,.136,honig)
 }
 for(const [x,z,w,d,h] of [[16,-63,85,46,14],[136,-64,54,31,17],[183,127,71,23,18],[281,-121,81,46,18],[293,-198,81,36,21],[472,28,79,49,16],[623,-162,74,26,25],[762,-103,96,65,21],[840,51,68,35,20],[735,169,29,53,13],[862,172,48,37,16],[900,-49,85,34,21],[923,192,68,37,15],[1014,-11,41,65,18],[1183,-208,134,49,17],[1191,112,104,27,13],[1294,-94,119,33,17],[1324,77,72,45,22]]){
  B(x,2.412,z,w,7.19,d,slate,17)
  B(x,6+h*.5,z,w,h,d,[0x847d6e,0x626f72,0x806555][Math.abs(x)%3],6)
  for(const side of [-1,1]){
   const X=x+side*(w/2+.17)
   for(const item of [-1,1]){
    const Z=z+item*d*.214
    B(X,8.84,Z,.35,5.74,d*.314,slate,6)
    B(X+side*.212,11.746,Z,.419,.372,d*.34,0xbd8d43,11)
    for(let j=-1;j<=1;j++)B(X+side*.205,9.72,Z+j*d*.083,.109,.816,d*.066,0x2b434e,12)
   }
   B(X,h+2.34,z,.372,2.127,d*.84,0x384d54,12)
   for(let t=-3;t<=3;t++)B(X+side*.21,h+2.36,z+t*d*.113,.17,2.42,.193,steel)
  }
  for(const sign of [-1,1]){
   B(x,7.19,z+sign*d*.5,w,.18,.124,0x975333)
   for(let i=0;i<4;i++){
    const X=x+((i+.5)/4-.5)*w
    B(X,h+3.31,z+sign*d*.5,w*.232,2.31,.24,i%3?0x385361:0xf4bf6e,12)
    B(X,h+7.49,z,w*.247,.46,d+1,slate,6,0,0,.118)
   }
  }
 }
 for(const [x,z] of [[234,-95],[259,-99],[766,-68],[1262,82]]){
  C(x,27,z,5.61,54,5.61,0x804232,2)
  for(let i=0;i<6;i++)C(x,45+i*1.52,z,5.76,.716,5.76,paper)
  C(x,54.15,z,1,.31,1,red,12)
 }
 for(let j=0;j<10;j++){
  const x=638+j*17,z=-204+j*1.27
  for(let i=0;i<1+j%3;i++){
   B(x,6.29+i*2.59,z,12.1,2.57,2.47,[0x904932,0xa27b41,0x344f5c][(i+j)%3],6)
   B(x,6.29+i*2.59,z+1.25,1.55,.53,.039,paper)
  }
 }
 // Leitlinien der zwei realen Abzweige und Portale an beiden Tunnelenden.
 for(const [x,z,links,rechts] of [[138,24,'↑  WERKRING','WASCHPLATZ  ↗'],[320,-36,'↖  OSTRING','UNTERFÜHRUNG  ↑'],[973,119,'↑  GLASDACH','AUSGANG  ↑']]){
  for(const v of [-1,1]){
   B(x,9.92,z+v*13.21,.33,7.92,.35,slate)
   B(x,13.34,z+v*5.223,.268,1.89,10.41,blau)
   S(v===-1?links:rechts,x-.178,13.34,z+v*5.223,10,1.46,-R,paper,blau)
  }
  B(x,14.36,z,.48,.43,26.82,steel)
 }
 // Geschlossene Überdeckung bis zum Knick, mit Schienen und Widerlagern
 // über beiden Portalen. Kein Stützenpaar steht auf einer Fahrbahn.
 for(const {a,b,kind,w} of m.ways){
  if(kind!=='tunnel')continue
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),theta=Math.atan2(dx,dz)
  const p=(t,u,y)=>[a.x+(dx*t+dz*u)/L,y,a.z+(dz*t-dx*u)/L]
  const profil=wegAchse({a,b,w,kind})
  if(!profil)continue
  const start=Math.hypot(profil.a.x-a.x,profil.a.z-a.z)
  const von=start+w*.27,bis=start+profil.L-w*.41
  const deckAn=a.name==='Unterführung'?0:von-.34,deckAb=b.name==='Unterführung'?L:bis+.34
  B(...p((deckAn+deckAb)*.5,0,14.694),w+9.35,4.76,deckAb-deckAn,0x59664e,23,0,theta)
  for(const side of [-1,1]){
   B(...p((von+bis)/2,side*(w*.5+2.21),6.035),4.56,12.61,bis-von,0x807767,17,0,theta)
   B(...p((deckAn+deckAb)*.5,side*.762,17.231),.145,.171,deckAb-deckAn,steel,6,0,theta)
  }
  for(let t=deckAn+.42;t<deckAb;t+=1.74)B(...p(t,0,17.115),2.561,.159,.304,holz,19,0,theta)
  for(const t of [von,bis]){
   B(...p(t,0,12.86),w+2.76,.845,.86,steel,11,0,theta)
   for(const v of [-1,1])B(...p(t,v*(w*.5+.61),9.4),1.13,6.72,.86,0xe6b635,11,0,theta)
  }
 }
 B(692,14.6,25,41,4.5,37,0x59664e,23)
 B(692,12.271,25,39,.35,36,slate)
 for(const z of [18,25,32])B(692,12.031,z,5.51,.247,.32,0xffdd9b,12)
 for(const x of [1140,1238])for(const z of [-24,29])C(x,11,z,.328,10,.328,charcoal)
 for(let j=0;j<8;j++){
  const x=1154+j*8.76
  B(x,15.38,0,8.54,.187,37,0x779aab,8)
  B(x-4.33,15.38,0,.171,.29,37,steel)
  for(const side of [-1,1])B(x,15.38,side*18.55,8.88,.426,.46,steel)
  for(const z of [-18.57,18.57]){
   B(x-4.33,10.67,z,.263,9.47,.32,slate)
   W(x-4.33,12.5,z,x-.31,15.24,z,.16,charcoal)
  }
 }
 for(let i=-3;i<=3;i++)B(1184.58,15.226,i*5.86,70.08,.153,.176,slate)
 S('BÜHNENBAU    /    ANLIEFERUNG',1249.69,10.91,0,14.1,1.58,-R,paper,blau)
}
// Die Maschine bleibt hinter der Werkverglasung. Nach dem letzten Sendebild
// wandert der Bogen zwischen den Walzen bis zum Auslagetisch.
function morgenrot(k,bewegt){
 const {box:B,cyl:C,sign:S}=k
 B(216,17.16,30,23,34,61,0x987e66,2)
 B(202,21.13,36,6.4,.62,33,slate,6)
 B(202,27.71,36,6.41,.38,33,slate,6)
 for(let i=0;i<6;i++)B(198.81,24.42,20.24+i*6.51,.21,6.43,.186,charcoal)
 B(198.81,24.42,36,.094,6.43,32.44,0x9ac6ca,8)
 for(let i=0;i<5;i++){
  const z=26.66+i*4
  B(201.19,22.76,z,2.86,2.63,.778,ox,6)
  C(201.19,23.1,z+1.6,1.43,2.86,1.43,steel,0,0,0,R)
 }
 B(201.19,22.22,48,2.9,.47,8.42,blau)
 S('MORGENROT    /    FREIE PRESSE',198.51,29.18,37,27.6,2.45,-R,white,ox)
 const lauf=[]
 for(let i=0;i<8;i++){
  const g=k.begin(201.16,23.937,25)
  B(201.16,23.937,25,2.35,.102,2.65,paper)
  B(201.16,24,25.95,2.11,.041,.467,ox)
  B(201.16,24.039,24.41,1.47,.03,.78,charcoal)
  k.end();lauf.push(g)
 }
 bewegt.push(s=>lauf.forEach((q,i)=>{
  const f=(i/8+(s.sw.signal>=1?s.t*.24:0))%1
  q.position.z=25+f*26;q.position.y=23.937-Math.max(0,(f-.78)*6.4)
 }))
}
function abfahrt(k,bewegt){
 // Sichtbare, unbesetzte Fahrzeuge auf der Fernstrasse. Keine weiteren
 // Posten oder Reservisten werden bei der Übertragung erzeugt.
 k.box(193.17,22.32,-16,7.24,1.32,354,0x53555a,4)
 for(const side of [-1,1]){
  k.box(193.17+side*3.34,23.062,-16,.158,.34,354,steel)
  for(let i=-7;i<=6;i++)k.box(193.17,11.25,-9+i*24,2.77,22.5,2.71,slate,17)
 }
 const kolonne=['van','truck','truck','van'].map((kind,i)=>{
  const v={id:'Abzug '+i,kind,sitze:[],x:193.17,y:22.98,z:56+11.4*i,yaw:0,hp:1,maxHP:1,door:0,speed:0}
  return {v,w:modell(k,v)}
 })
 bewegt.push(s=>{
  const los=s.sw.abzug
  const t=los==null?0:Math.max(0,s.t-los),weg=t<2?t*t*1.58:6.32*(t-1)
  for(const [i,{v,w}] of kolonne.entries()){
   v.z=56+i*11.4-weg;v.speed=Math.min(t*3.16,6.32)
   w.update(v,s)
  }
 })
}
function bern(k,m,c,bewegt,stadt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Der Fluss umschliesst den Altstadtsporn. Der Uferlift steht vor der
 // Stützmauer und hat keinen zweiten, verdeckenden Deckel.
 B(-279,-.319,84,37,.436,479,0x246969,20)
 B(-237,-.332,143,46,.41,41,0x867b66,22)
 B(-15,4.94,21,390,13.38,306,0x9e8c71,2)
 B(-15,11.737,21,390,.16,306,0xb2a083,22)
 B(-231,5.42,80,35,12.88,26,0x907d63,2)
 // Stützmauer, Widerlager und zwei Stützenpaare der offenen Ufergalerie.
 for(const z of [133.31,150.69]){
  B(-221.95,10.81,z,21.21,1.83,.86,0xa59071,2)
  for(const x of [-231.69,-226.69,-217.21,-212.31]){
   B(x,5.19,z,.967,10.92,1.105,0x958768,2)
   B(x,9.87,z,1.4,.51,1.57,0xb7a07f)
   B(x,.49,z,1.42,1.32,1.47,0x85745d)
  }
 }
 for(const x of [-230.91,-214.44])B(x,11.31,142,1.19,1.14,16.4,slate,6)
 for(const z of [135.87,148.14])B(-231.83,11.519,z,1.61,.24,3.27,0xffda97,12)
 B(-222,5.78,114,25,12,40,0x9a876c,2)
 B(-222,5.78,162,25,12,23,0x9a876c,2)
 B(-146,5.83,175,151,12,17,0x9a876c,2)
 for(const x of [-324,-309])for(let j=0;j<10;j++)stadt(k,x,-.63,-16+j*21,13.5,15+(j%3)*3,19,0xc99d6c,[1],true)
 for(const [x,z,n,p] of [[-197,109,14,0],[-199,176,3,0],[-134,176,7,0],[-187,37,5,0],[-37,109,9,0],[41,-51,9,0],[148,-38,4,0],[155,113,5,0]]){
  for(let i=0;i<n;i++){
   const X=x+i*11.32
   // Die Passage liegt in der Flucht der Marktgasse. Die erste Häuserzeile
   // wird hier zu zwei Kopfbauten mit freier Gasse dazwischen.
   if(z===109&&Math.abs(X+90)<9)continue
   stadt(k,X,11.81,z,11.27,13.7+i%3*3,14.84,[0xc9ad86,0xc69a75,0xac805c,0xc5b498][i%4],i===0||i===n-1||z===109&&Math.abs(X+90)<19?[0,1,2,3]:[0,2],true)
  }
 }
 for(let j=0;j<7;j++){
  const X=-175+j*8.31
  B(X,14.08,132.87,.417,4.16,.13,0x806c55,2)
  B(X,16.49,132.87,7.72,.35,1.32,ox,6,0,0,0)
  for(let i=0;i<8;i++)B(X-3.75+i*.988,16.482,132.87,.415,.37,1.33,paper)
 }
 // Rathausuhr über dem Markt und das offene Dachtragwerk der Sendebühne.
 B(-49,25.3,162,11,28,11,0xad8656,2)
 k.shaft(-49,46.31,162,16,16,16,0x425e56)
 C(-49,32,156.33,6.1,.441,6.1,0xe6c67b,0,R)
 for(let j=0;j<12;j++)B(-49+2.54*Math.sin(j*P/6),32+2.54*Math.cos(j*P/6),156.07,.139,.46,.139,charcoal,0,0,0,-j*P/6)
 W(-49,32,156,-50.94,30.91,156,.131,charcoal)
 W(-49,32,156,-50.51,32.48,156,.26,charcoal)
 // Laubengang und Rampen stehen auf Querjochen am Atelier.
 for(let i=0;i<4;i++){
  const x=-72+i*11.67
  for(const j of [-1,1])B(x,17.89,-71+j*1.97,.28,12.04,.36,slate)
  B(x,23.65,-71,.31,.4,5.07,charcoal)
 }
 for(let i=0;i<5;i++){
  const z=-69+i*14.23,y=23.76-(z+71)*9/75.375
  for(const j of [-1,1])B(-31+j*1.94,5.86+y*.5,z,.291,y-11.67,.31,slate)
  B(-31,y-.253,z,5.028,.37,.381,charcoal)
 }
 for(const x of [-69,-55,-41,-27,-13,34,48])for(const z of [51,99]){
  if(z===99&&x>-39||z===51&&x>36)continue
  stadt(k,x,11.72,z,13.95,15+k.random()*5,16.21,0xb39573,[0,2],true)
 }
 for(const z of [10.1,13.99,17.73]){
  B(20.21,19.36,z,18.92,.18,.21,black)
  for(const i of [-1,1])W(20.21+i*7.64,19.36,z,20.21+i*7.64,21.21,z,.057,steel)
  for(let j=0;j<6;j++){
   const x=12.6+j*2.93
   C(x,19,z,.51,.642,.51,charcoal,0,.13)
   C(x,18.673,z-.04,.477,.032,.477,0xffe6b9,12,.13)
  }
 }
 signaltafel(k,bewegt,24.63,17.63,19.017,P,6.721)
 signaltafel(k,bewegt,-150,15.34,133.45,0,4.83)
 signaltafel(k,bewegt,95,15.63,.763,0,6.375)
 signaltafel(k,bewegt,20.12,17.07,27.63,P,6.147)
 S('REGIE   •   ORIGINAL',20.12,12.041,23.65,2.39,.36,0,paper,ox,0,-R)
 B(191,-.261,28,21,.25,343,0x275f66,20)
 morgenrot(k,bewegt)
 abfahrt(k,bewegt)
 B(215,19.91,3,23.04,41,33,0x8c7967,2)
 signaltafel(k,bewegt,203.23,30.12,3,-R,22.45)
 signaltafel(k,bewegt,165,30.5,-14.4,0,17.18)
 for(const s of [-1,1])B(165+s*7.96,18.47,-14.56,.326,23.8,.36,slate)
 for(let j=0;j<16;j++)B(186.38,24.77,1.1+j*1.78,.109,1.54,.109,charcoal)
 B(186.38,25.53,14,.16,.149,27.62,steel)
}
export function ende(k,m,c,bewegt,stadt){
 if(m.n===9)oberland(k,m,c,bewegt,stadt)
 if(m.n===10)flugplatz(k,m,c,bewegt,stadt)
 if(m.n===11)werk(k,m,c,bewegt,stadt)
 if(m.n===12)bern(k,m,c,bewegt,stadt)
}
