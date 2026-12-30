import {flugmodell88} from './werkhof-flugmodell88.js'
import {stadtbild88} from './werkhof-stadtbild88.js'
import {stadtbild87} from './werkhof-stadtbild87.js'
import {quartierbild84} from './werkhof-viertelbild84.js'
import {amDach} from './werkhof-dach.js'
import {festungsbild,festungsteil} from './werkhof-festungsbild83.js'
import {bezirke,bezirksteil} from './werkhof-bezirke83.js'
import {unterfuehrung,ringraeume} from './werkhof-hausbild82.js'
import {bruchbild} from './werkhof-bruchbild81.js'
import {stellungsbild} from './werkhof-stellungsbild.js'
import {smokeFree} from './space.js'
import {gasClear} from './wirkung.js'
import {fahrzeugMasse} from './swiss-fahrzeugrahmen.js'
import {waermeVisier,waermeWagen} from './swiss-waerme.js'
import {werkhof,kanalZ,galerietreppe,hqEtagen,hqHoehe} from './werkhof-plan.js'
import {ringboden,ringteil,umgebung,aussenring} from './werkhof-ringbild.js'
import {schutzbild} from './swiss-flugschutz-bild.js'
import {torbild} from './swiss-hallentore.js'
import {waffenlicht,pressKit,black,charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'
import {stairwork} from './world.js'
import {modell} from './swiss-cockpit-modelle.js'

const P=Math.PI,R=P/2,gelb=0xffbf44,rost=0xa65032,blau=0x356e88,gruen=0x376656
// Kabel und Ersatzteile auf den Wagen und in der Schaltwarte.
function kabeltrommeln({box,cyl,wire},x,y,z){
 for(const a of [-1,1]){
  const mitte=x+a*.45,achse=y+.43,farbe=a<0?gelb:red
  box(mitte,y+.037,z,.83,.074,1.03,charcoal,6)
  cyl(mitte,achse,z,.58,.76,.58,black,6,R)
  for(let j=-5;j<=5;j++)cyl(mitte,achse,z+j*.066,.601,.048,.601,slate,6,R)
  for(const d of [-1,1]){
   const rand=z+d*.394
   cyl(mitte,achse,rand,.76,.053,.76,farbe,6,R)
   cyl(mitte,achse,rand+d*.03,.51,.013,.51,charcoal,6,R)
   cyl(mitte,achse,rand+d*.048,.215,.058,.215,steel,6,R)
   for(let j=0;j<3;j++){
    const u=j*2*P/3
    wire(mitte,achse,rand+d*.044,mitte+.285*Math.cos(u),achse+.285*Math.sin(u),rand+d*.044,.051,farbe,'beam')
   }
   cyl(mitte,achse,rand+d*.081,.11,.023,.11,black,6,R)
  }
  wire(mitte+a*.29,achse,z+.25,mitte+a*.39,y+.079,z+.36,.053,black)
 }
}
function ersatzteile({box,cyl},x,y,z){
 box(x-.24,y+.586,z,.055,1.16,2.49,slate,6)
 for(const d of [-1,1])box(x,y+.586,z+d*1.21,.54,1.16,.074,charcoal,6)
 for(let j=0;j<3;j++){
  const h=y+.042+j*.51
  box(x,h,z,.58,.078,2.46,steel,6)
  box(x+.3,h,z,.038,.078,2.46,gelb,12)
  if(j===2)break
  for(let i=0;i<5;i++){
   const fach=z+(i-2)*.46
   box(x+.04,h+.175,fach,.438,.272,.403,j?blau:rost,6)
   box(x+.268,h+.182,fach,.023,.105,.218,paper,12)
   if((i+j)%2===0)cyl(x,h+.33,fach,.205,.26,.205,charcoal,6,0,0,R)
   else for(const d of [-1,1])cyl(x,h+.34,fach+d*.091,.115,.139,.115,steel,6)
  }
 }
}
function einfahrt({box,flat,cyl,sign},{x,z,w,quer,a}){
 // u entlang der Einfahrt, t zum Hof. Licht statt einer festen Schranke,
 // damit der Anmarsch und die Schusslinie durch das Tor offen bleiben.
 const winkel=quer?(a>0?0:P):a*R
 const B=(u,y,t,b,h,d,c,stil=6)=>box(x+(quer?u:a*t),y,z+(quer?a*t:u),quer?b:d,h,quer?d:b,c,stil)
 const F=(u,y,t,b,d,c,stil=4)=>flat(x+(quer?u:a*t),y,z+(quer?a*t:u),quer?b:d,quer?d:b,c,stil)
 F(0,.016,.42,w,1.34,charcoal)
 F(0,.02,0,w,.21,red,12)
 F(0,.02,.99,w,.09,white)
 const n=Math.round(w/1.05)
 for(let j=0;j<n;j++)F(((j+.5)/n-.5)*w,.021,.53,w/n-.08,.51,j%2?paper:red)
 for(const i of [-1,1]){
  const u=i*(w/2+.15),v=i*(w/2+1.27)
  B(u,1.26,-.06,.28,2.52,.26,slate)
  B(u,.41,.09,.27,.82,.07,gelb,11)
  B(u,1.65,.088,.085,1.37,.05,red,12)
  B(v,1.93,-.11,1.85,.52,.18,charcoal)
  sign('KEIN AUSGANG',x+(quer?v:0),1.93,z+(quer?0:v),1.76,.43,winkel,white,red)
  // Beidseits der Lichtschranke, hoch genug für den Blick über die
  // erste Angriffsreihe. Der weisse Balken bleibt auch ohne Farbe klar.
  cyl(x+(quer?v:a*.08),3.04,z+(quer?a*.08:v),1.54,.09,1.54,red,12,quer?R:0,0,quer?0:R)
  B(v,3.04,.145,1.17,.31,.06,white,12)
  const spur=i*(w/2-1.07)
  F(spur,.03,2.37,.29,2.06,white,12)
  for(let j=1;j<=6;j++)F(spur,.03,3.23+j*.149,1.57-.24*j,.16,white,12)
 }
 for(const y of [.31,.91]){
  B(0,y,0,w+.05,.026,.026,0xff4534,12)
  B(0,y,0,w+.05,.091,.054,red,13)
 }
 for(const u of quer?[-3.6,3.6]:[0]){
  sign('SPERRZONE',x+(quer?u:a*1.83),.024,z+(quer?a*1.83:u),4.5,.89,winkel,paper,red,0,-R)
  cyl(x+(quer?u:a*3.63),.029,z+(quer?a*3.63:u),2.19,.013,2.19,red,12)
  F(u,.041,3.63,1.64,.41,white,12)
 }
}
// Die Tore sind offen. Eine echte Bewegung an der Schwelle schaltet
// die Kontrollleiste ein, unabhängig von der Seite des Durchgangs.
export function torlicht(k,tore){
 const {box,sign,begin,end}=k
 const leuchten=tore.map(({x,z,h,w,quer,tief},i)=>{
  const nr='T'+String(i+1).padStart(2,'0')
  const B=(u,v,y,b,d,H,c,stil)=>box(x+(quer?u:v),y,z+(quer?v:u),quer?b:d,H,quer?d:b,c,stil)
  const hoehe=h||3.68
  for(const j of [-1,1]){
   const abstand=j*(tief*.7+.132),winkel=quer?(j>0?0:P):j*R
   sign(nr+'   ↑',x+(quer?0:j*.86),.056,z+(quer?j*.86:0),Math.min(w*.56,2.4),.61,winkel,white,gruen,0,-R)
   // Bündig unter dem bestehenden Sturz, bei der Wäsche am oberen Portal.
   B(0,abstand,hoehe+.181,1.38,.085,.34,charcoal,6)
   sign(nr,x+(quer?0:abstand+j*.048),hoehe+.185,z+(quer?abstand+j*.048:0),.84,.298,winkel,white,gruen)
   for(const seite of [-1,1])B(seite*.568,abstand+j*.055,hoehe+.188,.155,.059,.157,petrol,12)
  }
  const licht=begin()
  for(const j of [-1,1])B(0,j*(tief*.7+.182),hoehe+.036,Math.min(w*.81,3.32),.093,.071,petrol,12)
  end()
  const anTor=p=>p.hp>0&&p.y<hoehe&&Math.abs(quer?p.x-x:p.z-z)<w/2&&Math.abs(quer?p.z-z:p.x-x)<2
  return s=>{licht.visible=anTor(s.p)||s.enemies.some(anTor)}
 })
 return s=>{for(const schalten of leuchten)schalten(s)}
}
export function baueWerkhof(scene){
 const T=globalThis.THREE,root=new T.Group(),himmel=scene.background
 root.name='Werkhof West · Zürich';scene.add(root)
 scene.background=new T.Color(0xe7d5ba)
 const k=pressKit(root),{box,cyl,flat,shade,wire,sign,ell}=k
 k.uniforms.weather.value.set(4,1,0)
 const farbe={zufahrt:slate,halle:blau,geschoss:red,lager:gelb,steg:steel,wasch:petrol,spedition:rost,kanal:petrol,wartung:petrol,buero:rost,podest:steel,turm:red,depot:blau,schaltsteg:petrol,kaibruecke:rost,zugdach:petrol}
 const schild=(wort,x,y,z,w,h,a=0,bg=black,fg=paper)=>sign(wort,x,y,z,w,h,a,fg,bg,0,0,54)
 unterfuehrung(k)
 ringraeume(k)
 bezirke(k)
 box(-110,-.21,138,140,.4,16,0x525960,4)
 flat(77,-.18,kanalZ,234,16,0x315466,4)
 flat(0,-.23,kanalZ+24,390,32,0x736e64,5)
 ringboden(k)
 const randbild=aussenring(k),stadt87=stadtbild87(k),stadt88=stadtbild88(k)
 // Anlieferung, Verschiebegleis und nummerierte Containerbuchten.
 for(const z of [-16,19])for(const a of [-1,1]){
  for(let j=0;j<8;j++)flat((42+4.2*j)*a,.016,z,2.2,.12,paper,12)
  for(const d of [-1,1])flat(a*56,.012,z+d*3.1,37,.085,gelb,12)
 }
 for(let j=0;j<14;j++)flat(-45,.012,23+j*3,.1,1.6,paper,12)
 for(const z of [-56,27,47])for(const x of [-69,67])
  for(let j=0;j<4;j++)flat(x,.01,z+3*j,6,.1,paper,12)
 for(const z of [-39,-58])for(const x of [12,22])
  flat(x,.014,z,6,.11,gelb,12)
 for(const x of [-57,-55.5])box(x,0,-10,.13,.06,96,steel)
 for(let j=0;j<29;j++)box(-56.25,-.01,-55+3*j,3.8,.054,.37,0x785446)
 for(const [x,z,w,d] of [[-58,34,18,18],[-22,40,28,4],[-32,30.85,4.4,13.7]])flat(x,.012,z,w,d,light,5)
 for(const z of [38.25,41.75]){
  flat(-22,.02,z,28,.12,gelb)
  cyl(-22,3.75,z,.115,28,.115,rost,6,0,0,R)
 }
 for(let j=0;j<6;j++)box(-34+4.8*j,3.92,40,1.7,.08,.22,white,12)
 for(const a of [-1,1])schild('VERSORGUNG',-22+a*14.22,4.13,40,4.6,.45,a*R,petrol)
 // Der Verbindungsgang teilt die gelben Leitlinien und Leitungen mit
 // dem Verlad. Auf dem Dach führt die Gegenrichtung zurück zur Halle.
 for(const a of [-1,1]){
  flat(-32+a*1.77,.02,30.95,.12,13.9,gelb)
  cyl(-32+a*1.77,3.75,30.95,.115,13.9,.115,rost,6,R)
 }
 for(const z of [25.7,30.6,35.5])box(-32,3.92,z,.22,.08,1.7,white,12)
 schild('WARTUNG   /   HQ',-32,3.58,24.16,4.33,.54,P,petrol)
 sign('HQ   ↑',-32,.03,39.37,2.5,.84,P,white,petrol,0,-R)
 sign('HALLE   ↑',-32,4.333,38,2.72,.84,P,white,blau,0,-R)
 sign('04   ↑',-32,4.333,40,2.5,.84,-R,white,rost,0,-R)
 sign('04   ↑',-32,6.356,9.48,2.5,.84,0,white,rost,0,-R)
 sign('01   ↑',-50.63,5.334,40,2.5,.84,R,white,blau,0,-R)
 schild('04   DISPO',-57.06,8.54,30,5.57,.45,R,rost)
 for(const z of [27.25,32.75]){
  box(-62,8.36,z,5.7,.12,.28,white,12)
  box(-62,8.16,z,9.2,.25,.14,steel,6)
 }
 schild('06   KANALWACHE',42,6.13,35.96,6,.61,P,red)
 sign('TURM   ↑',21.88,.032,39.5,2.85,.81,-R,black,gelb,0,-R)
 for(const i of [-1,1])for(const a of [-1,1]){
  wire(42+i*3.5,4.7,40+a*3.5,42+i*2,6,40+a*3.5,.16,steel,'beam')
  wire(42+i*3.5,4.7,40+a*3.5,42+i*3.5,6,40+a*2,.16,steel,'beam')
 }
 schild('04   SPEDITION',-48.72,5.13,34,9,.68,R,rost)
 schild('04   SPEDITION',-58,5.13,43.29,9,.68,0,rost)
 schild('ZÜRICH WEST   /   TOR SÜD',-60,3.4,65.14,7.2,.85,P,rost)
 for(const a of [-1,1]){
  schild('05   CONTAINER',a*42,3.42,-65.16,8,.81,0,petrol)
  schild(a<0?'BETRIEBSWEG   W':'LIEFERGASSE   O',75.16*a,2,1,6.3,1.14,-a*R,a<0?blau:gelb,a<0?paper:black)
  schild('HQ   ↑',75.16*a,1.52,-25,2,.58,-a*R,red)
 }
 for(const [x,z,w,d] of [[0,7,16,12],[-30,0,19,22],[31,0,14,22],[0,29,14,12]])flat(x,0,z,w,d,light,5)
 for(const a of [-1,1]){
  flat(a*16,.003,7,16,3,0xb4afa0,3)
  for(const j of [-1,1])flat(a*16,.017,7+j*1.42,16,.094,gelb,12)
  for(let x=9;x<23;x+=1.1)flat(a*x,.018,7,.37,2.33,paper,12)
  for(let j=0;j<7;j++){
   flat(a*(18+j*3.5),.012,30,.096,6,paper,12)
   flat(a*5-3,.012,-14-j*5,.11,2,paper,12)
  }
 }
 for(const [x,z,w,d] of [[-11,-16,7,2],[12,17,5,4],[-33,-14,6,2],[2,-8,2,5],[32,22,5,2]]){
  flat(x,.004,z,w,d,0x4a4f51,5);flat(x,.009,z,w-.15,d-.17,0x43494b,4)
 }
 for(const x of [-6,6])for(let j=0;j<5;j++)flat(x,.012,-21+4*j,.11,1.9,white)
 function mobil(x,z,quer,c){
  const b=(u,v,y,w,d,h,f)=>box(x+(quer?v:u),y,z+(quer?u:v),quer?d:w,h,quer?w:d,f,6)
  b(0,0,.85,2.23,5.55,.95,c);b(0,.8,1.82,2.23,3.94,1.48,c)
  b(0,-1.86,1.56,2.19,1.59,.76,0x243744);b(0,-1.77,2.02,2.27,1.95,.21,c)
  for(const a of [-1,1]){
   for(const u of [-1.75,1.67])cyl(x+(quer?u:a),.42,z+(quer?a:u),.43,.39,.43,black,0,quer?R:0,0,quer?0:R)
   b(.76*a,-2.8,.86,.41,.045,.25,paper);b(1.13*a,.7,1.4,.026,3.8,.21,gelb)
  }
 }
 // Das Visier sieht durch die Laufroste. Massive Platten, Wände und
 // die Bewegung auf dem Deck behalten ihre normale Geometrie.
 const roste=k.begin()
 for(const b of werkhof.solids)if(b.art==='gitter')festungsteil(k,b)
 k.end()
 for(const b of werkhof.solids){
  const {art,x,y,z,w,h,d}=b,c=farbe[art],lang=w>d
  if(art==='gitter')continue
  if(b.silo88||art==='wange'||b.hofHolz||b.hofBruch)continue
  if(art==='fabrik'){box(x,y,z,w,h,d,b.ton84,6);continue}
  if(art==='unterbau'){box(x,y-.1,z,w,h,d,slate,6);continue}
  if(y>=0&&(b.low<.25||y===h/2))shade(x+.28,.015,z+.21,w+.71,d+.59)
  if(festungsteil(k,b)||bezirksteil(k,b)||ringteil(k,b))continue
  if(c){
   box(x,y,z,w,h,d,c,6)
   if(art==='geschoss'){
    box(x,y+h/2+.01,z,w-.016,.02,d-.016,y>10?0x485761:0x918c7d,7)
    box(x,y-h/2-.01,z,w-.02,.02,d-.02,0xb1ac99,5)
   }else box(x,y+h/2+.03,z,w-.4,.06,d-.4,art==='lager'?0xb99358:0x637b86,7)
   if(['lager','halle','depot','schaltsteg'].includes(art)){
    sign(({hq:'HQ',halle:'01',lager:'02',depot:'08',schaltsteg:'09'})[art],x,y+.21,z,6,4,0,white,c,0,-R)
    for(const i of [-1,1]){
     flat(x,y+.201,z+i*(d*.5-.35),w-.72,.1,gelb,12)
     flat(x+i*(w*.5-.35),y+.201,z,.1,d-.7,gelb,12)
    }
   }
  }else if(art==='lüftung'){
   box(x,y,z,w,h,d,slate,6)
   box(x,y+h/2,z,w+.04,.07,d+.04,light,6)
   for(const i of [-1,1])for(let j=0;j<6;j++)box(x,y-.37+j*.15,z+i*d*.51,w-.23,.063,.052,charcoal)
   for(const i of [-1,1])cyl(x+i*w*.23,y+h/2+.06,z,.55,.045,.55,black)
  }else if(art==='fracht'){
   const farbe=[rost,petrol,blau,gruen][Math.abs(x+z)%4]
   const lagen=h>4?2:1
   for(let i=0;i<lagen;i++){
    const m=h/lagen,mitte=(i+.5)*m
    box(x,mitte,z,w,m-.05,d,i?slate:farbe,6)
    for(const a of [-1,1]){
     for(let j=-5;j<=5;j++)
      box(x+(lang?j:a*1.51),mitte,z+(lang?a*1.51:j),lang?.12:.065,m-.14,lang?.065:.12,steel,6)
     box(x,mitte-m*.46,z,w+.06,.14,d+.06,charcoal)
     schild('SBB   /   CARGO',x+(lang?0:a*1.56),mitte+.4,z+(lang?a*1.56:0),3.8,.69,lang?a>0?0:P:a*R,petrol)
    }
   }
  }else if(art==='sturz'){
   // Die unteren 76 cm belegt das gerollte Tor mit Antrieb und Lichtleiste.
   if(h>.76)box(x,y+.38,z,w,h-.76,d,slate,6)
  }else if(art==='waggon'){
   box(x,y,z,w,h,d,petrol,6)
  }else if(art==='keller'){
   box(x,y,z,w,h,d,b.floor?0x525960:0x8b8b85,4)
  }else if(art==='kasten82'){
   if(x<0){
    box(x,.23,z,w,.46,d,slate,6)
    kabeltrommeln(k,x,.46,z)
   }else{
    box(x,y,z,w,h,d,steel,6)
    for(const a of [-1,1]){
     box(x+a*w*.51,y,z,.05,h*.83,d*.86,slate,6)
     box(x+a*w*.53,y+.35,z,.05,.16,d*.56,gelb,12)
    }
   }
  }else if(art==='schacht'){
   box(x,y,z,w,h,d,lang?slate:0x476076,6)
   if(h>1.1)box(x,y-h/2+.4,z,w+.016,.12,d+.016,gelb,12)
  }else if(art==='wand'){
   const innen=Math.abs(x)<9&&z>0&&z<15
   box(x,y,z,w,h,d,innen?0xd8cdb4:h>5?0x81909a:0xb5afa4,5)
   if(y===h/2){
    box(x,.28,z,w+.04,.56,d+.04,slate,5)
    box(x,.67,z,w+.046,.09,d+.046,innen?red:x>0?gelb:blau)
    if(h>2.9)for(let j=1;j<Math.max(w,d)-.1;j+=4)
     box(lang?x-w/2+j:x,h/2,lang?z:z-d/2+j,lang?.09:w+.08,h,lang?d+.08:.09,steel,6)
   }
  }else if(art==='glas'){
   // Die Scheiben selbst zeichnet bruchbild. Glasbruch lässt nur
   // die dünnen Rahmen und die massive Brüstung zurück.
   for(const a of [-1,1]){
    box(x+(lang?a*w/2:0),y,z+(lang?0:a*d/2),lang?.076:.18,h,lang?.18:.076,charcoal,6)
    box(x,y+a*h/2,z,lang?w:.24,.072,lang?.24:d,slate,6)
   }
  }else if(art==='blende'){
   box(x,y,z,w,h,d,slate,6)
   if(h>1)for(const v of [.35,.71])box(x,v,z,w+.02,.135,d+.02,gelb,12)
  }else if(art==='bruestung'){
   box(x,y,z,w,h,d,slate,6)
   box(x,y+h/2,z,w+.03,.06,d+.03,gelb,12)
   for(const a of [-1,1])box(x+(lang?a*w*.31:0),y,z+(lang?0:a*d*.31),lang?.08:w+.06,h,lang?d+.06:.08,steel,6)
  }else if(art==='bus'||art==='lieferwagen')mobil(x,z,art==='lieferwagen',x<0?0xd39645:z>0?0xdad5c8:blau)
  else if(art==='palette'){
   for(let j=0;j<3;j++)box(x-1.25+j*1.25,.11,z,.29,.22,d,0x98734c)
   box(x,.25,z,w,.1,d,0xc7a471)
   const n=Math.floor(h/.4)
   for(let j=0;j<n;j++)box(x,.3+(j+.5)*(h-.3)/n,z,w,(h-.3)/n-.023,d,(x+j)%2?0xb28a58:0xa27c55,6)
   for(const a of [-1,1])box(x+a*.92,y,z,.09,h+.016,d+.026,gruen)
  }else if(art==='salz'){
   box(x,.48,z,w,.96,d,light,5);ell(x,.86,z,3.35,1.18,2.5,paper)
  }else if(art==='stapler'){
   box(x,.58,z,w,1.1,d,gelb,6);box(x,2.25,z,w,.18,2,slate)
   for(const a of [-1,1]){
    box(x+a*.68,1.56,z,.13,1.28,.14,black);box(x+a*.56,1.28,z-1.48,.14,2.56,.18,black)
    for(const j of [-1,1])cyl(x+a*.69,.39,z+j,.41,.32,.41,charcoal,0,0,0,R)
   }
  }else if(art==='container'){
   box(x,y,z,w,h,d,gruen,6);box(x,h-.02,z,w+.07,.13,d+.06,slate)
   for(const i of [-1,1]){
    box(x+w*.33*i,h+.045,z,.23,.02,d*.59,gelb)
    for(const j of [-1,1])box(x+w*.44*i,y,z+j*d*.503,.12,h,.054,steel)
    schild('STADT ZÜRICH',x,h*.65,z+i*(d*.5+.04),1.27,.26,i>0?0:P,gruen)
   }
  }else if(art==='mast'){
   cyl(x,y,z,.11,h,.11,steel);box(x,h-.09,z,2.2,.16,.31,slate)
   for(const i of [-1,1])box(x+i*.81,h-.21,z,.73,.11,.3,white,12)
   box(x,.54,z,w,1.08,d,gelb,11)
  }else if(art==='schrank'){
   box(x,y,z,w,h,d,gruen,6)
   const b=y-h/2
   for(const a of [-1,1]){
    box(x+.4,b+1.08,z+a*.61,.06,2.03,1.17,0x2a4740,6)
    for(let i=0;i<5;i++)box(x+.44,b+.34+i*.07,z+a*.61,.03,.038,.8,black)
    box(x+.47,b+1.09,z+a*.14,.084,.28,.06,gelb)
    schild('WAFFENSHOP',x+a*.46,b+1.76,z,1.87,.35,a*R,gelb,black)
   }
   schild('01  /  AUSGABE',x+.46,b+1.44,z,1.84,.16,R)
  }else if(art==='pult'){
   box(x,y,z,w,h,d,slate,6)
   const b=y-h/2
   for(const a of [-1,1]){
    box(x,b+1.44,z+a*.61,.19,.82,1.17,black)
    schild(a>0?'AC-130':'PREDATOR',x-.11,b+1.49,z+a*.61,1.05,.32,-R,petrol)
    box(x-.36,b+1.068,z+a*.61,.31,.05,.84,black,7)
    for(let j=0;j<6;j++)box(x-.18,b+1.23,z+a*.61+j*.13-.33,.18,.045,.064,j===1?red:gelb)
    schild('02  /  LEITSTAND',x+a*.58,b+.68,z,2.24,.39,a*R,blau)
   }
  }else if(art==='funk'){
   box(x,y,z,w,h,d,blau,6)
   const b=y-h/2
   for(const a of [-1,1]){
    for(let j=0;j<9;j++)box(0,b+.31+j*.072,z+a*.71,1.7,.04,.04,black)
    for(let j=0;j<7;j++)box(a*1.01,b+.54+j*.1,z,.05,.06,1.1,black)
    schild('HQ  /  KERN',0,b+1.42,z+a*.73,1.84,.33,a>0?0:P,red)
    wire(a*.73,b+1.76,z,a*1.3,b+.16,z,.074,a>0?black:red)
   }
  }else if(['tisch','tresen','werkbank'].includes(art)){
   box(x,y,z,w,h,d,art==='tresen'?0x7a6954:slate,6);box(x,h+.027+(y-h/2),z,w+.04,.066,d+.08,light)
   if(art==='tresen')schild('DISPOSITION',0,.7,4.64,3,.44,P,red)
   if(art==='tisch'){
    const t=y+h/2
    if(x>85)ersatzteile(k,x-1.39,t,z-1.29)
    for(let j=0;j<3;j++)box(x-.87,t+.08+j*.09,z,.52,.08,.41,j===1?gelb:paper)
    box(x+.5,t+.32,z,.88,.52,.12,black);box(x+.5,t+.32,z-.066,.77,.4,.02,blau)
   }
  }else{
   box(x,y,z,w,h,d,art==='insel'?blau:art==='tor'?slate:gelb,6)
   if(art==='insel')box(x,1.71,z,w+.05,1.17,d+.05,0x354b51,8)
   if(art==='tor'||art==='portal'||art==='sperre')box(x,y-h/2+1,z,w+.03,.22,d+.03,red)
  }
 }
 torbild(k,werkhof)
 const pruefeTore=torlicht(k,werkhof.hallentore)
 for(const grenze of werkhof.sperrlinien)einfahrt(k,grenze)
 for(const [l,r,z,b,y] of werkhof.decks)box((l+r)/2,y-.12,(b+z)/2,r-l,.23,b-z,steel,7)
 for(const {x,z,w,d} of werkhof.treppensperren)box(x,hqHoehe+.035,z,w,.07,d,gelb,6)
 stairwork(k,werkhof.ramps.filter(t=>!t.treppe84),werkhof.rails,true)
 // Die Markierungen sitzen auf den begehbaren Platten. Auf jeder Etage
 // führt die eigene Farbe den Blick zum nächsten Aufgang.
 for(const [i,y] of hqEtagen.entries()){
  const c=[gelb,blau,petrol,red][i],oben=y===hqHoehe
  for(const a of [-1,1]){
   const z=7+a*4.7
   if(oben){
    sign('↓  TREPPE',-a*3.25,y+.035,z,2.2,.62,a<0?P:0,black,gelb,0,-R)
    sign('HQ',0,y+.035,7+a*5.3,3.8,1.43,a<0?0:P,white,red,0,-R)
    sign(a<0?'WAFFENSHOP':'LUFTLEITUNG',a*7.32,y+.035,5.76,2.9,.62,a*R,white,a<0?gruen:blau,0,-R)
    for(const j of [-1,1]){
     const x=a*3.25+j*1.4
     flat(x,y+.03,7,.12,7.2,gelb,12)
     box(a*8.82,y-.69,7+j*5.83,.36,.84,.34,steel,6)
    }
    flat(a*8.15,y+.031,7,.1,12.3,gelb,12)
    flat(0,y+.031,7+a*6.23,16.32,.1,gelb,12)
    schild('HQ   /   KOMMANDO',0,y-.66,7+a*6.18,8.06,.74,a>0?0:P,red)
   }else{
    const titel=['01   ↑','02   ↑','HQ   ↑'][i]
    sign(titel,a*3.25,y+.036,z,2.12,.82,a<0?P:0,white,c,0,-R)
    schild(['EG   /   HALLE','01   /   BRÜCKEN','02   /   FUNK'][i],a*1.82,y+1.65,7,3.47,.68,-a*R,c,i?white:black)
    if(i)box(a*6.15,y+3.45,7,.18,.12,4.5,white,12)
   }
  }
 }
 // Wegweisung am Treppenfuss, an der HQ-Innenwand und an jedem Steg.
 for(const [x,z,yaw] of [[6.7,-22.1,P],[-6.5,35.1,0],[-53,57.4,0],[-12.5,53.74,0],[-56,5.5,-R],[58.4,-3.5,R],
  [-100.5,-65,P],[-71,-37.5,R],[84.5,21,P],[109.5,51,0],[41.5,85,0]]){
  sign('DACH   ↑',x,.032,z,2.85,.81,yaw,black,gelb,0,-R)
 }
 schild('DACH SÜD',-5.5,3.33,12.78,3,.6,P,gelb,black)
 schild('HQ   /   SÜD',0,3.35,13.21,4.6,.69,0,red)
 schild('DACH NORD',5.48,3.45,1.21,3,.6,0,gelb,black)
 // Bodenpfeile verbinden die zurückgesetzten Treppen mit den Eingängen.
 for(const a of [-1,1]){
  const x=a<0?-6.5:6.7,z=a<0?22:-9
  sign('DACH   ↑',x,.028,z,a<0?2.5:2.22,.78,a<0?0:P,black,gelb,0,-R)
  sign('HQ   ↑',x,4.333,z,2.23,.78,a<0?P:0,white,red,0,-R)
 }
 for(const a of [-1,1]){
  sign(a<0?'01   ↑':'02   ↑',a*6.32,4.33,7,2.85,.91,-a*R,black,gelb,0,-R)
  sign('HQ   ↑',a<0?-22:25.5,a<0?6.35:8.15,7,2.85,.91,a*R,white,red,0,-R)
 }
 for(const a of [-1,1]){
  for(const x of [8.6,15.8])for(const z of [-13,-9,-5])flat(x*a,.008,z,3.7,.11,paper,12)
  for(let j=0;j<5;j++)flat((17.6+j*3.55)*a,.01,20.8,.1,5,paper,12)
  schild('HQ  /  DISPOSITION',0,3.54,1+a*.21,6.7,.69,a>0?0:P,red)
  schild('HQ',8.205*a,3.54,7,2.9,.69,R*a,red)
  schild(a<0?'↑  WAFFEN · DACH':'↑  LEITSTAND · DACH',a*8.21,2.08,2.95,3.54,.65,R*a,a<0?gelb:blau,a<0?black:paper)
  for(let j=0;j<3;j++)for(const d of [-1,1])
   flat(a*(9.36+1.17*j),.032,7+d*.33,.86,.13,a<0?gelb:blau,12,-d*a*.92)
  schild(a<0?'01   HALLE':'02   LAGER',a*7.77,3.54,7,2.8,.64,-a*R,a<0?blau:gelb,a<0?paper:black)
  for(const z of [2.8,10])box(a*4,3.65,z,4.8,.12,.25,white,12)
  for(const z of [26,32])cyl(a*3.72,2.12,z,.28,3.84,.28,blau,7)
 }
 schild('01   FAHRZEUGHALLE',-20.08,5.48,-5,8.2,.88,R,blau)
 box(-20.2,5.48,-5,.21,.99,9.2,blau)
 schild('01   WERKSTATT',-39.74,5.21,1,3.83,.55,-R,blau)
 schild('02   MATERIAL',23.65,6.43,0,8,1.07,-R,gelb,black)
 box(23.79,6.43,0,.22,1.25,9.9,gelb)
 schild('EINGANG  →',galerietreppe-.08,1.32,-2.34,3.2,.56,-R,gelb,black)
 box(galerietreppe,1.32,-2.34,.14,.67,3.36,slate)
 schild('GALERIE',galerietreppe-.08,4.7,-7.35,2.46,.5,-R,black)
 box(galerietreppe,4.69,-7.35,.12,.57,2.54,slate)
 // Der farbige Strich biegt erst unter dem Rolltor ab.
 const spur=galerietreppe+4
 flat(spur,.029,3,.11,6,gelb,12)
 flat(spur-.94,.029,6,1.99,.11,gelb,12)
 flat(spur+.68,.029,0,1.46,.11,gelb,12)
 for(const a of [-1,1])flat(spur-.25*a,.032,2,.075,.72,gelb,12,-a*.75)
 schild('SALZ  /  03',-26.76,2.65,-26.8,4.1,.64,R)
 box(-31,3.33,-30.96,8.35,.43,.62,blau)
 for(let j=0;j<9;j++)box(-33.65+j*.36,1.6,-30.65,.35,3.2,.16,steel,6)
 for(const z of [-9.8,9.8])box(-30,5.82,z,19.6,.36,.22,blau)
 // Konsolen, Haspeln, Werkzeuge und der gedeckte Weg.
 for(const a of [-1,1]){
  box(-30,2.35,5.4+a*2.5,1.47,.23,.92,gelb)
  box(-30,3.85,5.4+a*2.5,.94,.32,.89,blau)
  box(4*a,3.84,2.8,.12,.32,.12,steel);box(4*a,3.84,10,.12,.32,.12,steel)
  for(const z of [25.91,32.09]){
   box(3.98*a,2.22,z,.91,.95,.41,petrol)
   cyl(3.98*a,2.22,z+(z<30?-.22:.22),.38,.26,.38,charcoal,0,R)
   cyl(3.98*a,2.22,z+(z<30?-.36:.36),.19,.02,.19,gelb,0,R)
  }
 }
 for(const x of [-4,4])box(x,4.19,29,.55,.8,6.8,petrol)
 box(-28,1.88,-10.78,6.8,1.32,.08,blau,7)
 for(const z of [4,10])box(-39.23,3.62,z,.22,1.72,2.36,petrol,6)
 for(const a of [-1,1])for(const x of [-37,-33,-29,-25])flat(x,.018,a*8.8,2.4,.11,gelb,12)
 for(const [x,z] of [[-14,18],[10,-16],[26,17],[-33,-14]]){
  for(const j of [-1,1])flat(x+j*.83,.002,z,.21,5.8,0x3f464a,4)
 }
 // Zweiteiliges Tor, gestrichene Randsteine und Schienen des Schiebetors.
 box(-8,-.01,-33,18,.065,.17,steel)
 for(let j=0;j<8;j++)box(4,.14,-25.58-j*.66,3.96,.28,.64,j%2?paper:charcoal)
 for(const a of [-1,1])box(a*9.6,4.91,-33,.59,.29,.59,gelb,12)
 schild('ZÜRICH WEST   /   TOR NORD',4,2.41,-25.63,3.34,.47,0,blau)
 schild('WASCHPLATZ',0,4.28,25.35,6.6,.73,P,petrol)
 box(0,4.27,25.49,8.5,.86,.16,petrol)
 for(let i=0;i<2;i++)for(let j=0;j<28;j++)flat(-3+j*.22,.018,27+i*4,.165,.6,charcoal,7)
 for(let j=0;j<7;j++)box(-30+j*.5,1.57,-10.72,.11,.65,.15,j%2?red:steel)
 for(let j=0;j<8;j++)box(1.65,1.28+j*.46,-28,.12,.48,.16,j%2?paper:red)
 // Silhouette jenseits der Werksmauer und des Kanals.
 box(-180,14,-52,6.2,28,19,0x71818b,5)
 for(let i=0;i<31;i++){
  const x=-135+i*9,y=10+(i*37)%23
  for(const a of [-1,1]){
   const z=a*(159+i%3*7)
   box(x,y/2,z,9.2,y,14,i%3?0x857e74:0x81939d,5)
   for(let l=3;l<y-1;l+=3.4)box(x,l,z-a*7.05,7.8,1.4,.13,i%4?slate:0xc69e62,6)
  }
  if(i%3)for(const a of [-1,1]){
   const p=a*(175+i%4),z=x*.64
   cyl(p,2,z,.24,4,.24,0x563d30)
   ell(p,4.9,z,1.8+i%2,2+i%3,2,0x52664e)
  }
 }
 box(59,20,-154,12,40,10,blau,6)
 const viertel=quartierbild84(k)
 const festung=festungsbild(k),kulisse=umgebung(k),einbauten=stellungsbild(k),bruch=bruchbild(k)
 k.finish()
 const modelle=new Map(),spuren=[],achse=new T.Vector3(0,0,1),richtung=new T.Vector3()
 const flug88=flugmodell88(k,root)
 let abwehr
 function luftbild(s){
  const h=s.hof,ac=h.systeme.ac
  if(!abwehr&&ac){abwehr=schutzbild(k,s);k.finish()}
  abwehr?.(s,ac)
  // Derselbe kurze Leuchtschweif wie am Bordgeschütz. Den Puffer
  // wiederverwenden, auch wenn die letzte Salve die Welle überlebt.
  let n=0
  for(const q of h.ladungen){
   if(!q.waffe||q.bombe88||q.waffe==='minigun'&&q.nr%3!==1)continue
   const d=(h.zeit-q.ab)*q.speed
   if(d<=.02)continue
   if(n===spuren.length){
    const spur=k.begin()
    k.box(0,0,0,.047,.047,2.97,0xffcf72,12)
    k.end();k.finish();spuren.push(spur)
   }
   const spur=spuren[n++],halb=Math.min(2.97,d)*.5
   const kaliber=q.waffe==='schwer'?4.7:q.waffe==='spreng'?2.4:1
   const dicke=Math.min(kaliber,d/12)
   spur.visible=true
   spur.scale.set(dicke,dicke,halb/1.485)
   spur.position.copy(q.pos).addScaledVector(q.v,-halb)
   spur.quaternion.setFromUnitVectors(achse,richtung.copy(q.v))
  }
  for(;n<spuren.length;n++)spuren[n].visible=false
 }
 return {root,uniforms:k.uniforms,update(s,opt,auge){
  randbild(s,opt);stadt87(s,opt);stadt88(s,opt)
  pruefeTore(s)
  kulisse.visible=!!s.hof.luft
  roste.visible=!amDach(s.hof.mg83)
  luftbild(s);flug88(s,opt)
  einbauten(s);bruch(s);festung(s,opt);viertel(s,opt)
  k.uniforms.luftsicht.value=s.hof.luft?.art==='ac' ? .24 : s.hof.luft ? .64 : 1
  k.uniforms.lampe.value=waffenlicht(s);k.uniforms.infrarot.value=+waermeVisier(s);k.uniforms.tick.value=s.t;k.uniforms.details.value=opt.low?0:1
  for(const pool of modelle.values())for(const q of pool){q.root.visible=false;q.belegt=false}
  for(const v of s.hof.wagen){
   if(v.abgerechnet&&s.t-v.aus>=2.5)continue
   // Zwei Fahrzeuge desselben Typs brauchen auch im IR-Bild unabhängige
   // Posen. Die freien Exemplare werden bei späteren Wellen weiterverwendet.
   if(!modelle.has(v.typ))modelle.set(v.typ,[])
   const pool=modelle.get(v.typ)
   let bild=pool.find(q=>!q.belegt)
   if(!bild){
    bild=modell(k,v,{})
    bild.ir=waermeWagen(bild.root,fahrzeugMasse(v.kind))
    pool.push(bild);k.finish()
   }
   bild.belegt=true
   bild.update(v,s,opt)
   const sichtbar=bild.root.visible&&!!k.uniforms.infrarot.value
   bild.ir.zeige(v,s,sichtbar&&(!auge||smokeFree(s,auge,v.box)&&gasClear(s,auge,v.box)))
  }
 },dispose(){
  for(const pool of modelle.values())for(const bild of pool)bild.ir.dispose()
  root.removeFromParent();scene.background=himmel
  const mats=new Set()
  root.traverse(o=>{if(o.geometry){o.dispose?.();o.geometry.dispose();mats.add(o.material)}})
  for(const m of mats)m.dispose()
  k.uniforms.sheet.value.dispose()
 }}
}
