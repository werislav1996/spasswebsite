// Betrieb an der Zürcher Tramachse. Bei der Linie 4 liefert derselbe Datensatz
// den sichtbaren Wagen und den Kasten für Beschuss und Gehen.
import {regenviertel} from './swiss-regenviertel.js'
import {marktbild} from './swiss-zuerich-markt.js'
import {nachtbild} from './swiss-zuerich-nachtbild.js'
import {druckbild} from './swiss-zuerich-druckbild.js'
import {bewegteBauten} from './swiss-requisiten.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,blau=0x285777,feuer=0xffca77,licht=0xffe8a1,gruen=0x30504b,holz=0xa47247
const wand=[0xbca883,0xbc845c,0x8f6854],glas=[0x273b49,0x45606a,0xf2ac5d,0xffdea0,0x293948,0x2f434d]
function front(k,b,seite){
 const A={N:P,S:0,E:R,W:-R}[seite],c=Math.cos(A),s=Math.sin(A),h=b.y-b.h*.5,m=seite==='N'||seite==='S'
 const L=m?b.w:b.d,D=m?b.d:b.w
 const ort=(u,y,z)=>[b.x+u*c+(D*.5+z)*s,h+y,b.z+(D*.5+z)*c-u*s]
 const B=(u,y,z,w,H,d,col,t=0,rx=0)=>k.box(...ort(u,y,z),w,H,d,col,t,rx,A)
 const S=(name,u,y,z,w,H,fg,bg)=>k.sign(name,...ort(u,y,z),w,H,A,fg,bg)
 return {B,S,L,D,A,ort}
}
export function strassenBau(k,b){
 const {x,y,z,w,h,d,seite,stil,index}=b
 if(b.zuerich==='laden'){
  k.box(x,y,z,w,h,d,0x4d3529,19)
  const {B,S,L,ort,A}=front(k,b,seite),hell=b.laden==='BACKSTUBE',cafe=b.laden.startsWith('CAFÉ')
  B(0,.044,1.25,L,.081,2.5,slate,3)
  B(0,3.313,2.43,L,.937,.222,hell?gruen:ox)
  S(b.laden,0,3.368,2.581,Math.min(6.8,L*.69),.578,paper,null)
  B(0,2.98,2.95,L+.22,.129,1.412,hell?0x426562:ox,0,.108)
  for(const s of [-1,1])B(s*(L/2-.19),1.47,1.25,.38,2.94,2.51,0xa29278,17)
  for(let i=0;i<Math.floor(L/3);i++){
   const X=(i-(Math.floor(L/3)-1)/2)*3
   B(X-1.41,1.441,2.476,.146,2.88,.17,charcoal)
   B(X,2.733,1.44,1.69,.084,.136,hell?licht:slate,hell?12:0)
   if(!hell){
    B(X,1.41,2.31,2.86,2.82,.09,cafe?0x426064:0x515b5b,6)
    B(X,.088,2.37,2.86,.085,.06,steel)
    B(X,1.04,2.397,.291,.057,.074,charcoal)
    if(i===1)S('GESCHLOSSEN',X,1.61,2.405,1.083,.207,paper,ox)
    continue
   }
   {
    B(X,.586,1.57,2.412,.99,.706,0xae7b52,19)
    B(X,1.056,1.57,2.487,.052,.74,paper)
    for(let j=0;j<6;j++)for(let a=0;a<2;a++)k.ell(...ort(X+(j-2.5)*.358,1.156,1.41+a*.289),.346,.167,.207,j%2?0xcd7a37:0xe9b55f,0,0,A)
    B(X,1.866,.14,2.137,1.051,.072,0x927553,19)
    for(let j=0;j<3;j++)B(X,1.427+j*.382,.25,2.281,.051,.372,0xe7c28c)
   }
  }
  return
 }
 const c=wand[stil],stock=index===0?3.93:3.19
 k.box(x,y,z,w,h,d,c,stil===2?2:17)
 // Die Geschossdecke unter der Wohnung gehört schon zum begehbaren Boden.
 // Nur tatsächlich freiliegende Dächer bekommen Aufbauten und Antennen.
 const oberkante=y+h/2
 if(!b.ueberbaut)k.box(x,oberkante+.104,z,w+.357,.23,d+.391,charcoal)
 if(!b.ueberbaut&&stil===1){
  for(const s of [-1,1])k.box(x,oberkante+.078+d*.082,z+s*d*.25,w+.41,.241,d*.554,0x774237,6,s*.314)
  k.box(x,oberkante+d*.081,z,w-.043,d*.161,d*.49,0x5d3932,6)
 }else if(!b.ueberbaut){
  k.box(x+w*.123,oberkante+.918,z+d*.083,3.92,1.62,2.6,0x59656a,6)
  if(index%3===1)k.wire(x,oberkante,z,x,oberkante+3.71,z,.056,charcoal)
 }
 const hofseite=z<143?'S':'N'
 const nachbarn=index===0?['N','S','E']:z<142||z>190?[seite,hofseite,index%2?'E':'W']:[seite,index%2?'E':'W']
 if(x===143&&z===145)nachbarn.push('W','N')
 if(z===158&&x===208)nachbarn.push('S')
 for(const f of new Set(nachbarn)){
  const {B,L,S}=front(k,b,f)
  const n=Math.max(2,Math.round((L-1)/(stil===2?4.3:3.18))),dx=(L-.7)/n
  const annahme=x===208&&z===158&&f==='W'
  if(annahme){
   // Der beleuchtete Schriftzug belegt das geschlossene Fassadenfeld
   // über Bucht 02. Abstand vor der Blende gegen Flimmern vom Café aus.
   const u=-4*dx,l=3*dx-.34
   B(u,9.91,.16,l,5.82,.32,petrol,6)
   B(u,12.86,.32,l+.17,.16,.71,steel)
   B(u,12.75,.55,l-.28,.06,.12,licht,12)
   S('DRUCKHAUS',u,11.07,.485,l-.35,2.55,white,petrol)
   S('02   VERSAND  →',u,8.45,.485,l-.35,1.64,black,feuer)
  }
  B(0,.44,.064,L,.88,.151,0x646565,17)
  B(0,h-.184,.109,L,.211,.233,0xdbc6a2)
  const nahe=f===seite
  for(let j=0;j<Math.floor((h+.21)/stock);j++){
   const Y=stock*j+1.945
   for(let i=0;i<n;i++){
    const X=(i-(n-1)/2)*dx,W=Math.min(dx-.505,(stil===2?2.65:1.41)+.109*((index+i)%3)),H=stil===2?1.338:1.69
    if(annahme&&(j===2||j===3)&&i<3)continue
    if(!j&&nahe&&!b.ueberbaut&&y-h/2<=4&&i===Math.floor(n*.41)){
     const lack=stil===1?gruen:stil===0?0x61382b:0x344450
     B(X,1.32,.12,1.85,2.64,.28,0x877565,17)
     B(X,1.28,.276,1.47,2.51,.104,lack,19)
     B(X,1.49,.332,1.04,1.37,.025,glas[index%3+1],12)
     B(X,1.57,.358,.067,1.64,.064,lack)
     B(X+.625,1.11,.401,.054,.48,.079,light,6)
     B(X,2.74,.694,2.61,.137,1.46,lack,6,.058)
     B(X,2.647,.417,.72,.062,.211,licht,12)
     B(X,.079,.426,1.776,.155,.89,light,17)
     B(X-1.126,1.364,.203,.354,.664,.124,steel,6)
     for(let r=0;r<5;r++)B(X-1.153,1.593-r*.111,.277,.206,.054,.018,paper)
     for(const a of [-1,1]){
      B(X+1.119,1.292+a*.18,.212,.451,.325,.16,lack,6)
      B(X+1.119,1.341+a*.18,.302,.326,.038,.047,black)
     }
     continue
    }
    if(!j&&nahe&&i%3===0&&y-h/2<=4){
     B(X,.42,.162,W,.47,.084,charcoal)
     for(let v=-2;v<=2;v++)B(X+v*W*.175,.42,.221,.038,.456,.041,steel,6)
    }
    const col=glas[(index*17+j*7+i*19+Math.floor(i*j*.5))%glas.length]
    B(X,Y,.091,W+.145,H+.151,.165,0x766956)
    B(X,Y,.191,W,H,.051,col,12)
    if(nahe&&stil!==2&&i!==0&&(index+j+i)%4!==0){
     const stoff=[0x9b8462,0x603d38,0x637a74,0x725a47][(index*13+j*7+i)%4]
     for(const s of [-1,1]){
      const breite=W*(.085+.041*((index+2*j+i+s+1)%5))
      B(X+s*(W-breite)/2,Y,.225,breite,H,.016,stoff,14)
     }
    }
    B(X,Y,.227,.067,H,.044,gruen)
    if(!nahe)continue
    B(X,Y+.388,.221,W,.054,.073,gruen)
    B(X,Y-H*.5-.071,.176,W+.3,.091,.571,0xc5b79b)
    if((i+j+index)%5===2)B(X,Y+.404,.277,W,.856,.054,gruen,6)
    if(stil===1&&i%2===0)for(const s of [-1,1])B(X+s*(W*.5+.315),Y,.136,.49,H,.162,gruen,6)
    const balkon=j>0&&stil!==2&&(i+index)%4===2&&index!==0
    if(balkon){
     B(X,Y-1.68,.69,W+.703,.181,1.424,light,5)
     B(X,Y-1.184,1.386,W+.641,.829,.079,gruen,6)
     for(const s of [-1,1])B(X+s*(W/2+.31),Y-1.174,.752,.066,.848,1.276,gruen)
     B(X,Y-.705,1.386,W+.742,.082,.103,light)
     if(i%3)B(X,Y-.637,1.491,.866,.273,.238,0x923931)
    }
   }
  }
  B(-L/2+.361,h*.5,.241,.108,h,.129,0x414c55)
  for(let j=1;j<h;j+=3.2)B(-L/2+.361,j,.241,.151,.053,.162,slate)
 }
}
function hof(k,m){
 const {box:B,wire:W,cyl:C,flat:F,sign:S}=k
 // Auf der Wohnseite laufen die Hausleitungen hinter den abgestützten Balkonen.
 for(const x of [3.44,9.356])for(const y of [4,8]){
  B(x,y,13.81,3.506,.157,1.692,0xbfbab0,17)
  B(x,y+.56,14.605,3.495,.924,.081,gruen,6)
  for(const s of [-1,1])B(x+s*1.694,y+.571,13.861,.082,.945,1.507,gruen)
  B(x,y+1.044,14.621,3.624,.075,.106,light)
 }
 for(const x of [2.476,13.131,15.877]){
  C(x,7.928,13.307,.148,15.856,.148,slate)
  for(const y of [1.458,4.559,8.623,12.803])B(x,y,13.253,.246,.092,.281,charcoal)
 }
 for(const z of [24,29.4,35.9]){
  B(-2.35,3.563,z,6.512,.156,.181,gruen)
  B(-2.35,3.456,z,.804,.091,.214,licht,12)
  F(-2.35,.024,z,5.77,4.66,licht,13)
 }
 for(const z of [25,32])B(-2.35,.014,z,6.021,.022,.182,slate,7)
 // Kleinkinderwagen, Leinen, überdachte Veloständer.
 for(const x of [-4.171,-3.486]){
  B(x,.555,21.266,.551,.373,.739,0x2a6465,14)
  B(x,.841,21.478,.569,.297,.384,0x2f6663,14,-.234)
  for(const s of [-1,1]){
   W(x+s*.241,.163,20.985,x+s*.241,1.007,21.807,.038,steel)
   for(const z of [20.982,21.575])C(x+s*.247,.134,z,.229,.052,.229,black,0,0,0,R)
  }
  W(x-.262,1.007,21.807,x+.262,1.007,21.807,.048,black)
 }
 for(const z of [28,34])for(const x of [20,21.57])C(x,1.097,z,.061,2.194,.061,slate)
 for(const x of [20,21.57]){
  W(x,2.131,28,x,2.131,34,.019,steel)
  for(let j=0;j<4;j++)B(x,1.708,28.784+j*1.393,.046,.821,.728,j%2?light:0x657d8e,14)
 }
 B(-21.164,2.524,60,4.496,.151,6.891,gruen,6,0,0,-.115)

 for(let i=0;i<4;i++){
  const z=58+i*1.219
  for(const x of [-21.944,-20.681])k.halo(x,.367,z,.69,.694,.689,charcoal)
  for(const [u,v,a,b] of [[-21.944,.367,-21.466,.957],[-21.944,.367,-21.374,.328],[-21.374,.328,-20.681,.366],[-21.466,.959,-20.794,.846],[-20.681,.367,-20.833,1.129]])W(u,v,z,a,b,z,.061,i%2?gruen:ox)
  B(-21.471,.987,z,.26,.079,.113,black)
 }
 // Junge Strassenbäume, aufgehellte Pflasterfläche, Ablauf vor der Garage
 // und die Kreidefelder beim Spielhof halten die beiden Höfe auseinander.
 for(const [x,z] of [[-29.17,71],[-33,89],[-10.21,70],[31,50]]){
  F(x,.013,z,5.86,4.6,0xb7a28d,13)
  F(x+.61,.018,z-.42,2.13,1.38,0x53717b,13)
 }
 for(let i=0;i<8;i++){
  const x=28.04+i%2*.63,z=55+i*.614
  for(const s of [-1,1]){
   B(x+s*.298,.023,z,.026,.014,.61,0xe9d0af)
   B(x,.023,z+s*.298,.613,.013,.029,0xe9d0af)
  }
  S(String(1+i),x,.04,z,.238,.224,0,0xe7d998,null,0,-R)
 }
 for(let i=0;i<20;i++){
  const x=-23.18+(i-10)*.31
  B(x,-.01,121.143,.30,.051,.407,0x313b3d)
  for(let j=0;j<3;j++)B(x-.114+j*.112,.021,121.143,.06,.014,.348,0x606869)
 }
 for(const [X,Z] of [[-11.081,97.1],[-38,111.2],[-42.252,91.41]]){
  C(X,1.39,Z,.104,2.78,.104,gruen)
  B(X,2.87,Z,1.437,.28,.416,gruen)
  B(X,2.773,Z-.22,1.327,.081,.143,licht,12)
  F(X,.013,Z-1.248,7.7,4.3,licht,13)
 }
 S('EINFAHRT',-31.767,3.766,128,3.557,.531,R,paper,gruen)
 for(const b of m.props)if(b.room==='Gemeinschaftshof'||b.room==='Spielhof'){
  k.shade(b.x,.014,b.z,b.w+.7,b.d+.62)
 }
}

function garage(k,m,bewegt){
 const {box:B,cyl:C,flat:F,wire:W,sign:S}=k
 for(let i=0;i<16;i++){
  const x=-80+i*3.013
  for(const z of [117,139]){
   if(z===139&&x>-64&&x<-47)continue
   B(x,.011,z,.107,.018,5.46,light)
   B(x+.724,.016,z-2.694,1.472,.017,.115,light)
  }
 }
 for(let i=0;i<6;i++){
  B(-56.56,4.32+.136*(i%3),112.9+i*.344,44.1,.112,.184,i%2?ox:steel)
  W(-74+i*7.4,4.462,114.17,-74+i*7.4,4.462,143.209,.174,steel)
 }
 let nummer=0
 for(const b of m.props){
  if(b.room!=='Tiefgarage')continue
  if(b.type==='pfeiler'){
   const dir=b.z<128?1:-1
   S('B'+(++nummer),b.x,2.053,b.z+dir*.286,.462,.292,dir>0?0:P,white,gruen)
  }
  k.shade(b.x,0,b.z,b.w+.76,b.d+.82)
 }
 B(-57,3.642,144.78,4.683,.759,.115,charcoal)
 S('AUSFAHRT   ↑',-57,3.663,144.694,4.24,.492,P,paper,gruen)
 for(const x of [-50.11,-48.29])F(x,.025,136.61,.082,16.32,feuer)
 for(let i=0;i<9;i++)F(-49.2,.026,128.92+i*.385,1.749,.184,feuer)
 S('TRAM   ↑',-49.2,2.852,144.757,2.17,.397,P,paper,gruen)
 B(-60.8,2.816,144.84,.176,1.458,.223,slate)
 C(-60.8,2.433,144.79,.943,.136,.943,red,0,R);C(-60.8,2.433,144.71,.829,.102,.829,0x7f9da4,0,R)
 for(let i=0;i<6;i++){
  B(-65.94,.013,123.634+i*1.083,1.343,.022,.508,0xcfb877,0,.0,.314)
 }
 const arm=k.begin(-66,1.026,123.04)
 B(-66,1.026,126.395,.19,.163,6.71,paper,11)
 for(let j=0;j<6;j++)B(-66,1.026,123.35+j*1.17,.201,.174,.432,red,12)
 k.end()
 bewegt.push(s=>{
  const a=bewegteBauten(s)[1]
  arm.scale.z=a.d/6.71;arm.visible=a.d>.09
 })
 for(const dx of [-5.69,5.69]){
  for(let i=0;i<4;i++){
   const z=147.7+i*6.16
   B(-57+dx,4.907,z,.441,.132,.421,licht,12)
  }
 }
 for(const z of [145.73,170.61])B(-57,4*(z-145)/26.4+.021,z,10.82,.035,.281,slate,7,.147)
}
function tramstrasse(k,m,bewegt){
 const {box:B,wire:W,cyl:C,sign:S,flat:F}=k
 // Seitenräume und beide Gleisbögen haben eigene physische Belagfelder.
 // Die Schienen enden erst hinter den beiden Kurven auf dem Asphalt.
 for(const z of [170.58,179.31])B(-8,4.039,z,124.97,.065,.204,0xb6b2a3)
 // Der Ablauf läuft quer zur Rampenschwelle. Hinter der Rinne bleibt
 // der Beton unter dem Vordach trocken, an der Kante sammelt sich Wasser.
 B(-57,4.012,171.7,10.6,.024,.38,slate,7)
 for(let i=0;i<34;i++)B(-62.04+i*.304,4.034,171.7,.132,.016,.292,charcoal)
 F(-57,4.027,172.27,10.36,.59,0x716e65,5)
 for(const z of [170.83,179.06])for(let j=0;j<7;j++){
  const x=-67+j*19.69
  F(x+1.11,4.033,z,11.2+2.14*Math.cos(j),.259,0x34444d,6)
  F(x+.4,4.044,z,3.15+.7*Math.sin(j),.094,0x9eaeaf,7)
 }
 for(const z of [175.89,177.15]){
  B(-8,4.021,z,125,.037,.229,charcoal)
  B(-8,4.036,z,125,.045,.104,steel)
  for(let i=0;i<7;i++)B(-66.6+i*19.69,4.061,z,4.13+Math.cos(i)*1.13,.008,.061,0xc9d4cf,6)
  for(const dir of [-1,1]){
   let X=-8+dir*62.5,Z=z
   for(let i=1;i<=12;i++){
    const a=i*P/27,r=16+(z-176.52)
    const x=-8+dir*(62.5+r*Math.sin(a)),q=z-r*(1-Math.cos(a))
    W(X,4.025,Z,x,4.025,q,.12,steel,'box');X=x;Z=q
   }
  }
 }
 for(let i=0;i<7;i++){
  const x=-67+i*19.69
  C(x,6.934,165.01,.175,5.87,.175,gruen)
  C(x,6.934,179.684,.168,5.87,.168,gruen)
  W(x,9.692,165.01,x,9.671,179.684,.041,charcoal)
  W(x,9.605,176.52,x,9.202,176.52,.055,slate)
  W(x,9.235,165.01,x,9.235,170.289,.082,steel)
  W(x,8.398,165.01,x,9.208,168.482,.061,slate)
  B(x,9.202,170.276,1.139,.167,.368,slate)
  B(x,9.102,170.276,.985,.061,.289,licht,12)
  F(x,4.092,170.371,8.092,9.871,feuer,13)
 }
 W(-72,9.202,176.52,61,9.202,176.52,.043,charcoal)
 for(let i=0;i<9;i++)B(32,4.045,170.665+i*1.036,3.29,.045,.46,0xe6bd49)
 for(const u of [13,28]){
  B(u,7.119,166.86,.15,.19,3.772,gruen)
  B(u,5.76,165.892,1.324,2.16,.106,gruen)
  B(u,6.911,165.892,.34,.369,.106,steel)
  B(u,5.571,165.943,1.234,1.716,.075,paper)
  B(u,5.768,165.824,1.174,1.961,.043,blau)
  S('LINIE   4',u,6.369,165.796,.951,.211,P,paper,blau)
  for(let j=0;j<8;j++){
   B(u-.291,6.078-j*.147,165.791,.137,.037,.033,light)
   B(u+.116,6.078-j*.147,165.791,.535,.037,.033,paper)
  }
  S('LINIE   4',u,6.175,166.001,.961,.213,0,paper,blau)
  for(let i=0;i<12;i++)B(u,5.96-i*.089,165.995,.961-i%3*.093,.026,.021,slate)
 }
 B(20.54,7.064,167.391,7.334,.105,.161,white,12)
 for(const s of [-1,1])S('4    ESCHER-WYSS-PLATZ',20.52,6.665,168.161+s*.038,5.206,.592,s>0?0:P,paper,0x225688)
 // Der kurze Triebwagen besitzt zwei Drehgestelle, Faltflügeltüren und einen
 // Scherenstromabnehmer. Fahrzeug, Innenraum und Licht fahren als eine Gruppe.
 const tram=k.begin(0,0,0)
 B(0,.437,0,11.78,.407,2.29,charcoal)
 B(0,.996,0,12,.871,2.6,blau)
 B(0,1.441,0,12,.134,2.6,paper)
 B(0,2.922,0,12,.356,2.6,paper)
 B(0,3.162,0,11.895,.146,2.49,slate)
 B(0,3.269,0,7.408,.069,1.622,charcoal,6)
 B(0,2.726,0,10.702,.088,.48,licht,12)
 for(const s of [-1,1]){
  const z=s*1.246
  for(const x of [-4.404,-3.682,3.682,4.404])C(x,.302,s*.63,.542,.193,.542,black,0,R)
  for(let j=0;j<9;j++){
   const x=(j-4)*1.302,tuer=j===1||j===7
   B(x,2.12,z,1.239,1.247,.078,0x7095ab,8)
   B(x-.643,2.12,z,.086,1.272,.094,paper)
   if(tuer){
    for(const u of [-.588,0,.588])B(x+u,1.659,z*1.029,.076,2.267,.084,charcoal)
    B(x,.987,z*1.033,1.115,.891,.073,0x1e4271)
    B(x,.55,z*1.036,1.173,.082,.059,licht)
   }else{
    C(x-.47,2.073,s*.903,.047,1.308,.047,feuer)
    if(Math.abs(x)<3){
     B(x,1.56,s*.826,.619,.154,.674,0x9a5448,14)
     B(x-.281,1.823,s*.826,.107,.617,.664,0x864336,14)
    }
   }
  }
  B(s*5.867,2.121,0,.141,1.267,2.562,0x385463)
  for(const i of [-1,1]){
   B(s*5.903,2.058,i*1.237,.17,1.406,.139,paper)
   B(s*5.957,.981,i*.932,.127,.191,.308,s===1?licht:red,12)
  }
  B(s*5.946,2.117,0,.038,1.317,.08,slate)
  B(s*6.037,.532,0,.163,.192,1.768,black)
  S('4    ESCHER-WYSS-PLATZ',0,2.916,s*1.312,3.511,.305,s>0?0:P,paper,blau)
  S('4   ESCHER-WYSS',s*6.014,2.911,0,2.16,.302,s*R,paper,black)
  for(const i of [-1,1]){
   W(-1.348,3.302,s*.482,-1.348+i*1.026,4.275,s*.482,.077,slate)
   W(-1.348+i*1.026,4.275,s*.482,-1.348,5.169,s*.482,.066,slate)
  }
 }
 B(-1.348,5.159,0,.224,.061,1.611,charcoal)
 F(8.711,.116,0,8.4,3.256,licht,13)
 k.end()
 bewegt.push(s=>{const [q]=bewegteBauten(s);tram.position.set(q.x,4,q.z)})
 // Die beiden von der Strasse aus sichtbaren Laubengänge folgen dem Gelände.
 for(const z of [138.624,151.376])for(let i=0;i<7;i++){
  const x=125.41+i*5.892
  B(x,8.735,z,5.96,.421,.756,0xab997a)
  if(i===3&&z>145)continue
  B(x,8.194,z,1.121,.632,.636,0xddc7a1)
  B(x,7.827,z,.738,.172,.779,0xd7c39f)
  for(const s of [-1,1]){
   if(i===0&&s===-1||i===6&&s===1)continue
   W(x,7.991,z,x+s*1.411,8.541,z,.462,0xc69871,'box')
  }
 }
 for(const sx of [123.32,162.34]){
  for(const z of [140.682,149.318]){
   B(sx,6.409,z,.426,4.818,.473,0xbaa684,17)
   B(sx,4.3,z,.627,.6,.618,0x826d57)
   B(sx,7.564,z,.698,.418,.681,0xe5cb94)
   W(sx,7.744,z,sx,8.465,z+(z<145?1.431:-1.431),.484,0xd0ad86,'box')
  }
  B(sx,8.678,145,.622,.528,9.42,0xc3a177)
 }
 S('MARKTHALLE',122.984,8.468,145,5.058,.595,-R,paper,gruen)
 S('LAUBEN',162.018,8.423,145,4.286,.487,-R,paper,gruen)
 for(let i=0;i<5;i++){
  B(162.307,5.784,140.091+i*2.471,.154,3.381,2.384,0x50615b,6)
  B(162.19,7.386,140.091+i*2.471,.163,.072,2.247,licht,12)
 }
 S('RÖSTEREI  ·  CORA',92,7.119,117.607,4.39,.59,0,paper,ox)
}
function druckerei(k,m){
 const {box:B,cyl:C,wire:W}=k
 const S=(...a)=>k.sign(...a,0,0,44)
 const q=m.nodes.Drucksaal
 for(let j=0;j<4;j++){
  const x=q.x-13+8*j
  B(x,q.y+8.72,q.z,3,1.34,28,0xa2bdcd,6)
  for(let i=0;i<5;i++)B(x,q.y+9.401,q.z-10+i*5.04,2.74,.04,4.941,0xe4c98f,12)
 }
 C(q.x+17,q.y+16,q.z+12,2.62,16,2.62,0x823e32,2)
 for(let j=0;j<3;j++)C(q.x+17,q.y+18+j*2,q.z+12,2.69,.46,2.69,paper)
 for(const x of [214,221,229,236])B(x,15.591,233.721,.367,6.89,.334,charcoal)
 for(let i=0;i<2;i++)S('MORGENROT',q.x,17.08,q.z-14+i*.1,24,3.2,i?0:P,paper,ox)
 // Der niedrige Verlagsladen am Markt trägt das gleiche Zeitungssignet
 // wie die Druckhalle. Der Schriftzug ist auch vom Brunnen aus sichtbar.
 for(const z of [155.87,162,168.13]){
  B(118.114,13.268,z,.186,3.311,.188,slate)
  W(123.752,11.821,z,118.114,14.431,z,.133,steel,'box')
 }
 for(const y of [13.284,14.713])B(118.114,y,162,.206,.113,13.75,steel)
 S('MORGENROT',117.929,14,162,13.36,1.636,-R,paper,ox)
 // Rollenwechsel hinter dem verglasten Längsschnitt des Gewerbehofs.
 for(let j=0;j<6;j++){
  const x=80.517+4.985*j
  B(x,9.483,227.3,4.591,.937,2.742,gruen,6)
  for(const s of [-1,1]){
   B(x+s*1.838,11.319,227.33,.364,3.074,2.246,gruen)
   B(x+s*1.838,11.752,228.56,.253,.66,.107,j%2?feuer:0x7fffb9,12)
  }
  for(const y of [10.582,12.107]){
   C(x,y,227.314,1.34,3.315,1.34,paper,0,0,0,R)
   C(x,y,228.217,.459,3.294,.459,steel,0,0,0,R)
  }
  B(x,11.249,228.268,2.733,1.431,.057,0xe1d8b3,14)
  for(let i=0;i<7;i++)B(x,11.806-i*.153,228.304,2.411-.17*(i%4),.041,.026,slate)
  B(x,13.829,228.047,3.421,.135,.325,licht,12)
 }
 for(const {x,z,d} of m.solids.filter(b=>b.zuerich==='foerderer')){
  B(x,4.87,z,1.421,.16,d,slate,6)
  for(let i=-8;i<=8;i++)C(x,5.018,z+i*.405,.112,1.181,.112,light,0,0,0,R)
  for(const u of [-2.89,0,2.89])for(const i of [-1,1])B(x+i*.612,4.413,z+u,.097,.838,.117,charcoal)
 }
 S('VERSAND   /   2',184,7.66,187.863,4.329,.679,P,white,gruen)
 for(const b of m.props)if(b.type==='ausgabe'){
  for(const s of [-1,1])B(b.x+s*.824,4.581,b.z+2.889,.249,.151,.058,licht,12)
  k.flat(b.x,4.018,b.z+3.734,3.49,2.376,licht,13)
 }
}
export function quartier(k,m,bewegt){
 hof(k,m)
 garage(k,m,bewegt)
 tramstrasse(k,m,bewegt)
 druckerei(k,m)
 druckbild(k,m,bewegt)
 regenviertel(k,m,bewegt)
 nachtbild(k,m,bewegt)
 marktbild(k,m)
}
