// Die beiden Pisten und die Flanken des Sattels teilen sich ein Geländerelief.
// Der Flug und die vier schussfesten Kerne bleiben ausschliesslich im Ortsplan.
import {passflanke} from './swiss-oberalp-berg.js'
import {baum,felsen} from './swiss-kulisse-orte.js'
import {paper,white,slate,steel,ox,charcoal} from './world-ink.js'

const P=Math.PI,schnee=0xdce8ef,licht=0xffca6e,blaugrau=0x526577
const begrenzt=t=>Math.max(0,Math.min(1,t))
export const aare=[[1770,817],[2050,795],[2248,713],[2390,613],[2570,510],[2690,441],
 [2800,337],[2970,225],[3240,162],[3520,94]]

// Wie bei offenem Mobiliar prüft space.wall nach dem Eintritt in die
// grobe Hülle die einzelnen Körper. Der Renderer liest dieselben Grenzen.
export function oberalpGrat(m){
 for(const b of m.solids.filter(q=>q.kind==='sflug')){
  const n=41,oben=b.y+b.h/2,unten=b.y-b.h/2
  b.innen=Array.from({length:n},(_,j)=>{
   const t=(j+.5)/n,r=Math.abs(2*t-1),kante=Math.max(0,(r-.63)/.37)
   const grat=.13*Math.sin(19*t+b.x)+.08*Math.cos(34*t)+.06*Math.sin(51*t)
   const gipfel=Math.min(1,1-.31*r-.42*kante+grat)
   const high=oben-(1-gipfel)*(b.x===965?56:b.h*.32)
   const tiefe=b.d*(1-.34*kante-.09*(1+Math.sin(j*.48+b.z)))
   const x=b.x-b.w/2+j*b.w/n
   return {left:x,right:x+b.w/n,low:unten,high,back:b.z-tiefe/2,front:b.z+tiefe/2,
    kind:b.kind,mat:b.mat}
  })
 }
}

function spur({a,b,w}){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=Math.hypot(x,z)
 return {a,b,w,x,y,z,l,winkel:Math.atan2(x,z),gefaelle:-Math.atan2(y,l),
  ort:(u,v,h=0)=>[a.x+x*u+z*v/l,a.y+y*u+h,a.z+z*u-x*v/l]}
}

// In der Gabel fällt die linke Spur früher ab. Die Höhe an den Rändern
// wird durch die tiefere Nachbarspur begrenzt, damit keine Schneedecke
// über einer Kette liegt. Die Fahrflächen werden im gleichen Gefälle gebaut.
function relief(spuren){
 const ufer=aare.slice(1).map(([x,z],i)=>spur({a:{x:aare[i][0],z:aare[i][1],y:0},b:{x,z,y:0}}))
 return (x,z)=>{
  let decke=Infinity,piste=-1
  for(const e of spuren){
   const dx=x-e.a.x,dz=z-e.a.z,u=begrenzt((dx*e.x+dz*e.z)/(e.l*e.l))
   const r=Math.hypot(dx-e.x*u,dz-e.z*u),h=e.a.y+u*e.y
   decke=Math.min(decke,h-1.35+.38*Math.max(0,r-e.w/2-17))
   piste=Math.max(piste,h-1.8-.48*Math.max(0,r-e.w/2-2))
  }
  // Das Bett liegt am Talboden. In der engen Kehre würde der flach
  // auslaufende Pistenhang sonst Wasser und Damm überdecken. Ein Streifen
  // von einer weiteren Maschenweite hält auch die Dreiecke am Ufer frei.
  if(x>1600)for(const e of ufer){
   const dx=x-e.a.x,dz=z-e.a.z,u=begrenzt((dx*e.x+dz*e.z)/(e.l*e.l))
   const r=Math.hypot(dx-e.x*u,dz-e.z*u)
   decke=Math.min(decke,(r-47)*1.7-.62)
  }
  // Der Schneesattel läuft hinter den schussfesten Rippen aus.
  decke=Math.min(decke,74+.76*Math.max(0,Math.abs(x-1279)-95,Math.abs(z-103)-85))
  const sattel=97+14*Math.sin(.013*x+.003*z)+19*Math.sin(z*.021+x*.004)
  const ruecken=begrenzt((1690-x)/450)*begrenzt((x-570)/84)*begrenzt((550-Math.abs(z))/160)
  const falte=28*Math.cos(z*.029+x*.024)*Math.sin(x*.017)
  const hang=(sattel+falte)*ruecken
  return Math.max(-.62,Math.min(decke,Math.max(hang-.9,piste)))
 }
}

// Ein statisches Netz. Der gleiche Nebelabstand wie am übrigen Gebirge.
// An den Graten folgen Stirnseiten und Oberkante den sflug-Detailkörpern.
function gelaende(k,m,c,hoehe){
 const T=globalThis.THREE
 if(!T)return // Geometrieproben ohne Renderer benutzen nur pressKit.
 const punkte=[],farben=[]
 function dreieck(a,b,d,f,hell=1){
  punkte.push(...a,...b,...d)
  for(let i=0;i<3;i++)farben.push((f>>16)/255*hell,(f>>8&255)/255*hell,(f&255)/255*hell)
 }
 function feld(a,b,d,e,f,l=1){
  dreieck(a,b,d,f,l);dreieck(b,d,e,f,l*.976)
 }
 passflanke(feld)
 const zeile=x=>Array.from({length:119},(_,i)=>{
  const z=-573+i*12
  return [x,hoehe(x,z),z]
 })
 let links=zeile(578)
 for(let x=590;x<2880;x+=12){
  const rechts=zeile(x)
  for(let i=0;i<links.length-1;i++){
   const a=links[i],b=rechts[i],d=links[i+1],e=rechts[i+1]
   if(Math.max(a[1],b[1],d[1],e[1])<-.58)continue
   const steil=Math.hypot(b[1]-a[1],d[1]-a[1])
   const schatten=begrenzt((x-1840)/800)
   const f=steil>8?0x89939c:x<1900?schnee:0xcddbe2
   feld(a,b,d,e,f,1-.16*schatten+.07*Math.sin(.035*x+a[2]*.022)+.008*(a[1]-e[1]))
  }
  links=rechts
 }
 for(const b of m.solids.filter(q=>q.kind==='sflug')){
  for(const [j,teil] of b.innen.entries()){
   const {left:l,right:r,low:u,high:o,back:a,front:z}=teil
   const licht=.89+.097*Math.sin(j*.46+b.x)+.04*Math.cos(j*2.38)
   // Bruchlinien und Schnee laufen schräg über die Stirnseiten.
   const abstand=Math.min(26,(o-u)*.18)
   const firn=i=>o-abstand*(.67+.52*Math.sin(i*.49+b.z)+.16*Math.cos(i*1.53))
   for(const t of [a,z]){
    feld([l,u,t],[r,u,t],[l,firn(j),t],[r,firn(j+1),t],0x77838f,licht)
    feld([l,firn(j),t],[r,firn(j+1),t],[l,o,t],[r,o,t],0xcddce5,licht)
   }
   for(const x of [l,r])feld([x,u,a],[x,u,z],[x,o,a],[x,o,z],0x586875,licht)
   feld([l,o,a],[r,o,a],[l,o,z],[r,o,z],schnee)
  }
 }
 const geo=new T.BufferGeometry(),f=c.fog
 geo.setAttribute('position',new T.Float32BufferAttribute(punkte,3))
 geo.setAttribute('farbe',new T.Float32BufferAttribute(farben,3))
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{nebel:{value:new T.Vector3((f>>16)/255,(f>>8&255)/255,(f&255)/255)},weite:{value:c.weite}},
  vertexShader:'attribute vec3 farbe; varying vec3 ton, ort; void main(){ort=position;ton=farbe;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ton,ort;uniform vec3 nebel;uniform float weite;
   void main(){
    float fern=smoothstep(weite*.081,weite,distance(cameraPosition,ort));
    float korn=fract(sin(dot(floor(ort*2.),vec3(74.3,133.1,37.5)))*4612.);
    float lage=ort.y+ort.x*.38-ort.z*.16+sin(ort.x*.35+ort.z*.27)*.6;
    float band=ton.r<.61?.90+.08*sin(lage*.65)+.05*sin(lage*1.76):1.;
    gl_FragColor=vec4(mix(ton*band*(.977+.041*korn),nebel,fern),1.);
   }`
 })
 const gruppe=k.begin();gruppe.name='Sonnrain · Sattel und Pisten'
 gruppe.add(new T.Mesh(geo,mat));k.end()
}

function kamm(k){
 // Die Aussensilhouette zieht sich hinter der Talkehre weit zurück.
 // Die südliche Schulter ist angeschnitten, auf der Nordseite liegt Schnee.
 for(let i=0;i<13;i++)for(const s of [-1,1]){
  const x=731+i*224,z=s*(749+126*Math.sin(i*1.27+.7)+(x>1350&&s>0?437:0))
  felsen(k,x,-37,z,499,321+101*Math.cos(i*1.54+s),368,true)
 }
 // Zwei steile, versetzte Bergrücken staffeln die Sicht bis zum Talboden.
 for(const [x,z,w,h,d] of [
  [731,158,288,233,237],[931,141,401,293,278],[1087,262,285,259,208],
  [1254,387,305,214,364],[1446,562,331,167,269],[1524,761,333,171,261],
  [1918,-285,389,233,342],[2201,-238,471,216,327],[2398,-189,386,174,285],
  [2708,-385,349,231,164],[3064,-464,527,346,253],
  [963,-291,331,151,191],[1009,-238,221,137,148],[1257,121,281,98,242],
  [1449,371,303,83,244],[1867,72,266,51,195],
  [3380,-131,372,318,393],[3309,364,379,248,256],[3794,84,404,273,417]
 ])felsen(k,x,-21,z,w,h,d,true)
 // Über dem Kiesufer setzt sich der Riegel schräg zur Talachse fort.
 for(let i=0;i<7;i++)felsen(k,2160+i*165,-15,1084-i*90,362,208+116*Math.sin(i*.71),257,i<4)
}

function pisten(k,spuren,hoehe){
 const {box:B}=k
 for(const e of spuren){
  const {a,b,ort,l,w,gefaelle,winkel}=e
  const anlauf=a.name==='Sprungschanze'||a.name==='Skikurve'
  const lang=Math.hypot(l,e.y)
  // Der reguläre Abschlusszylinder würde über der abfallenden Spur
  // liegen. Nur den schmalen Knick zwischen beiden Ketten abrunden.
  B(...ort(.5,0,-3.33),w+4.2,6.12,lang+3.2,0xbfcfd9,21,gefaelle,winkel)
  B(...ort(.5,0,-.165),w,.31,lang+.24,anlauf?0xd7e4e9:0xe8f0f4,21,gefaelle,winkel)
  k.cyl(b.x,b.y-.225,b.z,3.94,.39,3.94,0xe2ebf1,21)
  for(const s of [-1,1]){
   B(...ort(.5,1.21*s,.018),.53,.016,lang-.32,anlauf?0xb2c6d1:0xc8d7dd,21,gefaelle,winkel)
   if(a.name==='Raupenhalle'){
    B(...ort(.5,s*(w/2-.16),.115),.98,.247,lang-.97,0xb6c9d3,21,gefaelle,winkel)
    for(let j=11;j<l-3;j+=2.55)B(...ort(j/l,1.21*s,.034),.57,.016,.47,0xacc1cb,21,gefaelle,winkel)
   }
   if(l>65)for(let j=14;j<l-8;j+=29){
    const u=j/l,v=s*(w/2+.42)
    // Die Pfosten folgen jeweils der tatsächlichen Aussenkante.
    B(...ort(u,v,.29),.13,1.46,.13,anlauf?0x396887:ox)
    B(...ort(u,v,.82),.17,.18,.17,paper)
   }
  }
  if(l<145)continue
  for(let i=0;i<3;i++){
   const seite=(i%2?1:-1)
   for(let j=0;j<7;j++){
    const [x,,z]=ort(.13+i*.31+j*.012,seite*(31+18*Math.sin(j*4.16+i)))
    const y=hoehe(x,z)
    if(y<1||spuren.some(q=>{
     const u=begrenzt(((x-q.a.x)*q.x+(z-q.a.z)*q.z)/(q.l*q.l))
     const [X,,Z]=q.ort(u,0)
     return Math.hypot(x-X,z-Z)<24
    }))continue
    // Im engen Südbogen bleibt der Blick auf die Raupe frei.
    if(x>1650&&z>140&&z<710&&x<2820&&seite>0)continue
    baum(k,x,y-1.4,z,.82+.37*Math.sin(j*1.41+i),true)
   }
  }
 }
 const halle=spuren.find(e=>e.a.name==='Raupenhalle')
 const {winkel,ort,l}=halle
 // Das offene Tor ist quer zur Ausfahrt ausgerichtet.
 B(...ort(0,0,-2.64),20,4.8,24,slate,17,0,winkel)
 for(const s of [-1,1]){
  B(...ort(0,s*8,3.55),.34,7.58,18,0x815948,19,0,winkel)
  B(...ort(8.8/l,s*5.95,3.47),4.1,7.21,.35,0x815948,19,0,winkel)
  B(...ort(9.04/l,s*4.07,2.71),.34,5.67,.25,0xf3a728,6,0,winkel)
 }
 B(...ort(-9/l,0,3.55),16.3,7.58,.3,0x765345,19,0,winkel)
 B(...ort(8.8/l,0,6.35),9,1.86,.34,blaugrau,6,0,winkel)
 B(...ort(0,0,7.4),18.2,.68,20.3,schnee,21,0,winkel)
 const schanze=spuren.find(e=>e.a.name==='Sprungschanze')
 for(const s of [-1,1]){
  for(let i=0;i<10;i++){
   const u=.09+i*.024
   B(...schanze.ort(u,9*s,.44),.16,1.66,.14,ox)
   if(i<9)B(...schanze.ort(u+.012,9*s,.67),.09,.65,.024*schanze.l+.01,0xc14b38,6,schanze.gefaelle,schanze.winkel)
  }
 }
}

function hof(k,x,y,z,breite,d,ton,stein=false){
 const {box:B}=k
 const h=stein?6.4:4.6
 B(x,y+h/2-.2,z,breite,h+.4,d,stein?0xbaa897:0x79573e,stein?17:19)
 B(x,y+.19,z,breite+.24,.87,d+.23,slate,17)
 for(const s of [-1,1]){
  B(x+breite*.25*s,y+h+breite*.08,z,breite*.556,.37,d+1.41,ton,6,0,0,-s*.3)
  for(let i=0;i<3;i++)B(x+breite*(i-1)*.286,y+h*.71,z+s*(d/2+.05),1.33,1.18,.09,i?licht:blaugrau,12)
 }
 for(let i=0;i<4;i++)B(x,y+h+breite*(i+.5)*.036,z,breite*(1-(i+.5)*.25),breite*.037,d,0x79573e,19)
 B(x+breite*.18,y+h+1,z-d*.24,.74,3.63,.85,slate,17)
 B(x,y+1.42,z-d/2-.061,stein?1.32:3.94,2.82,.11,charcoal)
}

function haslital(k){
 const {box:B,cyl:C}=k
 // Ufer, Dämme und die geschnittenen Parzellen benutzen dieselbe Talachse.
 // Die Wasserlinie liegt knapp über dem allgemeinen Schneeboden bei −0,58.
 for(let j=1;j<aare.length;j++){
  const [x,z]=aare[j-1],[X,Z]=aare[j]
  const {ort,winkel,l}=spur({a:{x,y:0,z},b:{x:X,y:0,z:Z}})
  const streifen=(v,h,w,d,farbe,modus,u=.5)=>B(...ort(u,v,h),w,.18,d,farbe,modus,0,winkel)
  streifen(0,-.27,38,l+9,0xada696,17)
  streifen(0,-.149,24,l+4,0x225269,20)
  for(const s of [-1,1]){
   B(...ort(.5,s*19.6,.13),4.23,1.29,l+4,0x8c9079,23,0,winkel)
   for(let i=18;i<l-9;i+=17){
    if(j===4&&l-i<24||j===5&&i<24)continue
    if(Math.sin(i*.065+j+s)>.19){
     const [xx,,zz]=ort(i/l,s*(22+3*Math.sin(i)))
     baum(k,xx,-.68,zz,.68+.15*Math.sin(i*.63))
    }
    if(i%5===0)streifen(9*s,-.044,.37,7.9,0x8eacb1,20,i/l)
   }
  }
  if(j===1||j===aare.length-1)continue
  const n=2+j%3,felder=[0x888763,0x727a60,0x9a9774,0x747761,0x878675]
  for(let i=0;i<n;i++){
   const u=(i+.5)/n,breite=94+32*Math.sin(j*.54+i*.89)
   streifen(-27-breite/2,-.45,breite,l/n-2,felder[(j+i)%felder.length],23,u)
   streifen(-27-breite/2,-.42,breite,1.28,0x446470,20,u-.5/n+.012)
   if((i+j)%3===0){
    const [xx,,zz]=ort(u,-47-breite*.37)
    B(...ort(u,-46-breite*.185,-.25),breite*.37,.16,3.25,0x978674,4,0,winkel)
    hof(k,xx,-.37,zz,11.3,9.2,0x684338,true)
    hof(k,xx+18,-.37,zz+7,14.1,12.4,0x4b5251)
   }
  }
  if(j>=3&&j<7)streifen(36,-.46,25,l-1,0x8f9074,23)
  if(j>1)streifen(-46,-.22,4.4,l+16,0x6d6f6c,4)
  if(j>=3&&j<=6)streifen(45,-.225,4.4,l+13,0x676b67,4)
  // Unregelmässige Hecken und Baumgruppen bilden einen zweiten,
  // schattigeren Saum zwischen den Feldern und der Felswand.
  for(let i=0;i<4;i++){
   const v=-167-31*Math.cos(i*3.17+j)
   const u=.13+i*.23
   const [X,,Z]=ort(u,v)
   k.ell(X,-.97,Z,52,2,26,0x586759,23,0,winkel)
   for(let n=0;n<8;n++){
    const [xx,,zz]=ort(u+.067*Math.sin(n*1.3),v+7*Math.cos(n*.78))
    baum(k,xx,-.65,zz,.84+.37*Math.cos(n*1.27+j),n%4===1)
   }
  }
 }
 // Eine Spur quert die Aare zu den Gehöften. Die Deckplatte sitzt auf zwei
 // Widerlagern und trifft auf beiden Seiten eine abfallende Zufahrtsrampe.
 const [x,z]=aare[4],alpha=Math.atan2(103,180)
 const punkt=(v,h,d)=>[x+Math.cos(alpha)*v+Math.sin(alpha)*d,h,z-Math.sin(alpha)*v+Math.cos(alpha)*d]
 B(...punkt(0,2.72,0),8.24,1.12,53,0x757879,4,0,alpha)
 for(const s of [-1,1]){
  B(...punkt(0,.86,22.8*s),9.4,3.82,4.34,0x888982,17,0,alpha)
  B(...punkt(0,1.38,36*s),8.21,.4,19.83,0x727371,4,s*.173,alpha)
  B(...punkt(0,.45,35*s),8.75,1.44,17.9,0x999580,17,s*.173,alpha)
  B(...punkt(3.9*s,4.21,0),.13,.16,53,ox,6,0,alpha)
  for(let i=-25;i<=25;i+=5)C(...punkt(3.9*s,3.61,i),.133,1.23,.133,steel)
 }
 for(let i=-5;i<=5;i++)B(...punkt(0,3.294,i*4.7),.16,.02,2.31,paper,0,0,alpha)
 // Gehöfte und Rinnen vor der dunkleren Schattenseite, oberhalb der Reserve.
 for(const [x,z,y,w,d] of [[1990,-108,26,109,54],[2308,-68,39,97,54],[2516,-80,23,135,76]]){
  B(x,y/2-1,z,w,y+1.7,d,0x707981,17)
  B(x,y-.13,z,w+.2,.32,d+.2,0x9aa599,23)
  hof(k,x-16,y,z,14,8,0xc5ced1,true);hof(k,x+12,y,z+9,11,13,0x635047)
  for(let i=0;i<11;i++)baum(k,x-w*.4+i*w*.08,y-.44,z+d*.29+Math.cos(i*1.39)*5,.91+.34*Math.sin(i*1.67),i%3===1)
  B(x+w*.35,y/2,z+d/2+.1,1.1,y,.35,0x455c66,20)
 }
}

function schattenried(k,m){
 const {box:B,sign:S}=k
 const platz=m.nodes.Flugplatzrand,reserve=m.nodes.Landepiste
 for(const {x,y,z,w} of [reserve,platz]){
  // Die Mitte ist der vorhandene physische Landefleck. Der Belag liegt
  // bündig knapp darunter und ragt nur an den beiden Enden hervor.
  B(x,y/2-.67,z,197,y+1.04,28,slate,17)
  B(x,y-.092,z,196,.15,26,0x565e66,4)
  for(let j=-1;j<=1;j++)if(j)B(x+j*w*.218,y+.013,z,w*.12,.018,.25,paper)
  for(const s of [-1,1])B(x,y+.01,z+s*9.46,w-1,.014,.29,paper)
 }
 B(2932,-.32,32,83,.58,48,0x69727b,4)
 // Die Nummer hängt an der tatsächlichen Hallenfront. Die Halle liegt
 // seitlich beider Anflugprofile und beginnt ausserhalb des Spielziels.
 for(const [x,z,w,d] of [[2926,47,34,45],[2994,61,46,29],[2841,-72,36,31]]){
  B(x,5.48,z,w,12.24,d,0x495969,6)
  B(x,11.61,z,w+1.47,.54,d+1.26,0xc0cbd1,21)
  const f=x-w/2
  for(const s of [-1,1]){
   B(f-.12,4.42,z+s*d*.204,.46,8.96,d*.4,0x344552,6)
   B(f-.39,7.54,z+s*d*.204,.13,1.04,d*.38,0xd6ac6a,12)
   B(f-.46,4.28,z+s*d*.39,.21,8.77,.26,licht,12)
   for(let j=0;j<6;j++)B(f-.49,7.54,z+s*d*(.045+j*.063),.16,1.16,.14,slate)
   B(x,7.71,z+s*d*.502,w*.94,.81,.24,0x90acb8,12)
  }
  B(f-.51,9.02,z,.29,.16,d*.82,licht,12)
 }
 S('SCHATTENRIED   /   HANGAR  1',2908.92,10.33,47,24,1.92,-P/2,white,0x203c57)
 // Geräumter Stellplatz zwischen der Anflugschneise und der Nordhalle.
 // Zwei Spuren enden an der abgestellten Pistenraupe mit Frontschild.
 B(2907,-.33,-32,46,.54,21,0x68747e,4)
 for(const j of [-1,1]){
  B(2905,-.037,-32+j*1.77,34,.04,.94,0x525960,4)
  for(let i=0;i<8;i++)B(2889+i*3.55,.003,-32+j*1.77,.21,.042,1.04,0xaab5b9,17)
  B(2918,.65,-32+j*1.77,7.1,1.44,1.42,charcoal,7)
  for(let i=0;i<8;i++)B(2914.85+i*.9,1.36,-32+j*1.77,.24,.11,1.44,steel,6)
  B(2911,-.29,-32+j*10.55,44,1.86,1.93,schnee,21)
 }
 B(2918,1.43,-32,6.84,1.52,3.63,0xbd4421,6)
 B(2916.48,3.01,-32,3.27,1.77,3.57,blaugrau,8)
 B(2916.48,3.95,-32,3.62,.22,3.83,schnee,21)
 B(2916.48,4.27,-32,.43,.43,.43,licht,12)
 B(2913.29,.91,-32,.35,1.69,6.45,0xe97d2b,6,-.09,-.17)
 // Der rot-weisse Windsack steht deutlich hinter den drei Landelichtern.
 B(2891,4.26,-18.8,.21,9.7,.21,steel,6)
 for(let i=0;i<6;i++)k.cyl(2891+i*.79,8.76-i*.115,-18.8,
  1.43-i*.16,.84,1.43-i*.16,i%2?white:0xd84422,6,0,0,P/2-.14)
 for(let i=0;i<17;i++){
  const x=2874+8.16*i,z=-90+7*Math.sin(i*.8)
  B(x,.07,z,10.6,2.36,5,schnee,21,0,.15*Math.sin(i))
  if(i%3)baum(k,x,-.62,z-5,1.47+.32*Math.sin(i),i%2)
 }
 // Ein verschatteter Waldsaum schliesst das Vorfeld auf der Talseite.
 for(let i=0;i<12;i++){
  const x=2854+i*27,z=156+25*Math.cos(i*.91)
  B(x,-.52,z,35,.25,29+8*Math.sin(i),0x748076,23,0,.21*Math.sin(i))
  for(let j=0;j<8;j++)baum(k,x+13*Math.sin(j*5.2),-.74,z+12*Math.cos(j*.93),1.3+.48*Math.cos(j*1.76+i),j%3===1)
 }
 for(const [x,z,n] of [[2667,75,22],[2754,-30,27],[2814,-114,23],[2960,-38,17],[2986,109,24],[3075,70,16]]){
  for(let i=0;i<n;i++){
   const X=x+Math.cos(i*1.84)*(17+i*.97),Z=z+Math.sin(i*.964)*14
   baum(k,X,-.77,Z,1.13+.41*Math.sin(i*.837),i%5===0)
  }
 }
}

export function oberalpFlug(k,m,c){
 const spuren=m.ways.filter(e=>e.kind==='piste').map(spur)
 const hoehe=relief(spuren)
 gelaende(k,m,c,hoehe)
 kamm(k)
 pisten(k,spuren,hoehe)
 haslital(k)
 schattenried(k,m)
}
