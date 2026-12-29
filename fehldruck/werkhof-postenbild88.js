// Getrennte Achsen für Fahrzeugwanne, Turm, Rohr und Ladevorgang.
// Das Visier folgt derselben Einsatzposition wie das sichtbare Modell.
import {black,charcoal,slate,steel,petrol,paper,red,white} from './world-ink.js'
import {clamp,vec} from './space.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {bewegung84} from './werkhof-abwehr84.js'
import {bewegung86} from './werkhof-abwehr86.js'
import {ort87} from './werkhof-abwehr87.js'
import {vorgang88} from './werkhof-dienst88.js'
import {posten88} from './werkhof-posten88.js'
import {vorrat86,tor86} from './werkhof-posten86.js'

const R=Math.PI/2,seiten=[-1,1],gelb=0xffb94f,licht=0x86fbde,oliv=0x5c6443,sand=0xc0ad88,feld=0x40584d
const farben={abrams:sand,leopard:feld,m109:0x726d50,caesar:0x5f6d48,bradley:0xa39268,stryker:0x4c5542,phalanx:paper,patriot:slate,nasams:feld}
const radzahl={caesar:3,stryker:4,abrams:7,leopard:7,bradley:6,m109:7}
function fahrwerk({cyl,box},art,c){
 const kette=radzahl[art]>4,hoch=art==='bradley'||art==='stryker'
 const l=kette?2.43:2.56,w=kette?1.58:1.46
 box(0,.61,0,w-.23,.55,l,c,6)
 box(0,.827,-l*.385,w-.14,.27,.61,c,6,.34)
 for(const i of seiten){
  box(i*w*.456,.73,0,.37,.164,l,slate,6)
  if(kette){
   box(i*w*.448,.365,0,.346,.58,l-.14,black,6)
   for(let j=-2;j<=2;j++)box(i*w*.55,.623,j*.439,.063,.327,.401,c,6)
  }
  for(let j=0;j<radzahl[art];j++){
   const z=(j/(radzahl[art]-1)-.5)*(l-.65)
   const d=kette?.316:.587
   cyl(i*w*.464,.324,z,d,.335,d,charcoal,6,0,0,R)
   cyl(i*(w*.464+.176),.324,z,d*.63,.067,d*.63,steel,6,0,0,R)
  }
  box(i*.472,.704,-l*.51,.194,.091,.039,paper,12)
  box(i*.51,.64,l*.508,.18,.071,.037,red,12)
 }
 if(art==='caesar'){
  box(0,1.08,-.838,1.47,.69,.79,c,6)
  for(const i of seiten)box(i*.335,1.19,-1.237,.618,.28,.045,petrol,6,.08)
  box(0,1.457,-.81,1.5,.091,.84,slate,6)
  for(const i of seiten)box(i*.628,1,.53,.31,.4,1.45,oliv,6)
 }else{
  box(0,.981,.175,w-.319,hoch?.562:.25,l*.71,c,6)
  for(let i=0;i<5;i++)box(0,hoch?1.272:1.116,.648+i*.078,.847,.033,.038,black,6)
  if(art==='stryker')for(const i of seiten)for(let j=0;j<4;j++)box(i*.674,1,j*.29-.39,.16,.54,.226,oliv,6)
 }
}
function geschuetz({cyl,box},art,m,c){
 const h=m.achse
 if(m.mobil){fahrwerk({box,cyl},art,c);return}
 const gezogen=art==='l118'||art==='m777'
 if(gezogen){
  for(const i of seiten){
   cyl(.527*i,.472,0,.94,.29,.94,black,6,0,0,R)
   cyl(.527*i,.472,0,.56,.32,.56,steel,6,0,0,R)
   box(i*.59,.314,.74,.158,.212,1.77,c,6,.24,i*.43)
   box(i*.89,.114,1.46,.33,.218,.17,steel,6)
  }
  box(0,.64,.04,.89,.44,.69,c,6)
 }else{
  cyl(0,.131,0,1.394,.262,1.394,charcoal,6)
  for(const a of seiten)for(const b of seiten)box(.512*a,.29,.512*b,.172,.73,.178,c,6,b*.51,0,-a*.51)
 }
 const d=m.luft?.787:.457
 cyl(0,h*.46,0,d,h*.77,d,c,6)
 for(const i of [-.45,-.29])cyl(0,h+i,0,d+.19,.102,d+.19,slate,6)
}
function turm({cyl,box},art,m,c){
 const schwer=m.mobil&&m.spreng>6
 if(m.lenkung){
  for(const i of seiten)box(i*.787,-.343,0,.137,.93,.41,c,6)
  return
 }
 box(0,-.046,.13,schwer?1.29:.678,schwer?.556:.444,schwer?1.259:.762,c,6)
 if(schwer){
  for(const i of seiten){
   box(i*.561,-.033,-.277,.274,.444,.702,c,6,0,-i*(art==='leopard'?.6:.27))
   box(i*.4,.209,.348,.416,.13,.421,steel,6)
   cyl(i*.608,.615,.611,.032,1.29,.032,black,6)
   for(let n=0;n<3;n++)cyl(i*.648,.135,.36-n*.105,.099,.24,.099,charcoal,6,i*.32,0,i*.76)
  }
  if(art==='leopard')box(0,.174,-.391,1.1,.198,.56,feld,6,-.39)
  if(art==='m109')box(0,.16,.473,1.3,.387,.99,c,6)
  if(art==='abrams')box(.524,.494,.067,.149,.127,.832,black,6)
 }
 if(art==='bradley')for(const z of [-.087,.161])cyl(.5,.066,z,.22,.89,.22,oliv,6,R)
 if(art==='mk19')box(-.432,.025,.09,.365,.41,.678,oliv,6)
 if(art==='ags30')cyl(.465,.069,.05,.462,.275,.462,oliv,6,0,0,R)
 if(art==='phalanx'){
  cyl(0,.641,.26,.76,1.187,.76,paper,6)
  cyl(0,1.222,.26,.797,.12,.797,slate,6)
  cyl(0,1.338,.26,.723,.184,.723,white,6)
 }
 if(art==='oerlikon'){
  cyl(0,.396,.41,.47,.53,.47,steel,6)
  box(0,.681,.41,1.36,.42,.12,feld,6,.176)
 }
 box(-.221,.227,-.122,.231,.223,.353,slate,6)
 box(-.221,.236,-.305,.159,.116,.029,petrol,12)
}
function rohr({cyl,box},art,m,c){
 const d=m.rohr
 if(m.lenkung){
  const n=art==='patriot'?2:art==='nasams'?3:4,r=1.42/n
  for(let j=0;j<n;j++)for(const a of seiten){
   const x=(j-(n-1)*.5)*r,y=a*r*.5
   box(x,y,0,r*.963,r*.962,d*1.77,c,6)
   box(x,y,-d*.894,r*.776,r*.776,.037,charcoal,6)
   for(const v of seiten)box(x,y,d*.644*v,r,r,.071,steel,6)
  }
 }else if(m.rotor){
  for(let j=0;j<6;j++)cyl(.14*Math.cos(j*Math.PI/3),.14*Math.sin(j*Math.PI/3),-d*.56,.072,d*.89,.072,black,6,R)
  for(const k of [.35,.81,.94])cyl(0,0,-d*k,.39,.11,.39,steel,6,R)
 }else{
  const r=m.spreng>6?.164:art==='stryker'?.065:.113
  for(const x of art==='oerlikon'?[-.41,.41]:[0]){
   cyl(x,0,-d*.57,r,d*.872,r,charcoal,6,R)
   cyl(x,0,-d*.32,r*1.68,d*.34,r*1.68,steel,6,R)
   for(const j of [.52,.89])cyl(x,0,-d*j,r*1.34,.104,r*1.34,c,6,R)
   if(m.bogen){
    cyl(x,.133,-d*.517,r*.91,d*.59,r*.91,c,6,R)
    box(x,0,-d*.97,r*1.64,r*1.64,.241,slate,6)
    for(let j=0;j<3;j++)box(x,0,-d*.92-.055*j,r*1.74,r*.65,.032,black,6)
   }
   cyl(x,0,-d*1.014,.89*r,.024,.89*r,black,6,R)
  }
 }
}
function basis({box,cyl},art,m){
 if(art==='unterstand'){
  for(const x of [-.91,0,.91])box(x,1,0,.175,2,.532,slate,6)
  box(0,.628,0,2,1.256,.51,feld,6)
  box(0,1.924,0,2,.332,.56,steel,6)
  for(const i of seiten)for(let j=0;j<3;j++)box(i*.461,.235+j*.406,0,.823,.364,.546,oliv,6)
  return
 }
 if(m.höhe){
  const h=m.höhe/4
  for(let j=0;j<4;j++){
   box(0,h*(j+.5),0,2,h-.025,.459,j%2?steel:slate,6)
   for(const i of seiten)box(i*.631,h*(j+.5),0,.186,h*.79,.47,gelb,6,0,0,.34)
  }
  for(const i of seiten)box(i*.936,m.höhe*.5,0,.128,m.höhe,.53,charcoal,6)
  return
 }
 box(0,.134,0,1.593,.268,1.46,slate,6)
 if(art==='wachtturm'){
  for(const a of seiten)for(const b of seiten)box(a*.56,1.905,b*.49,.117,3.81,.117,steel,6)
  for(const i of seiten){
   box(i*.55,1.31,0,.106,2.27,.12,slate,6,i*.429)
   box(0,1.31,i*.49,.13,2.27,.1,slate,6,0,0,i*.49)
  }
  box(0,2.693,0,1.371,.59,1.287,oliv,6)
  box(0,3.729,0,1.52,.144,1.415,slate,6)
 }else if(art==='umspann'){
  box(0,.731,0,1.37,.96,1.25,oliv,6)
  for(const a of seiten)for(let i=-2;i<=2;i++)box(i*.261,.71,a*.652,.114,.927,.117,steel,6)
  for(const x of [-.46,0,.46])for(let j=0;j<4;j++)cyl(x,1.24+j*.122,.24,.217,.093,.217,paper,6)
  box(0,1.775,.24,1.29,.092,.09,slate,6)
 }else if(art==='kran'){
  box(0,1.218,0,.34,2.43,.341,steel,6)
  for(let j=0;j<4;j++)box(0,.593+j*.43,0,.377,.133,.377,gelb,6)
 }else if(art==='fahrzeugdepot'){
  for(const x of [-.37,.37])for(let j=0;j<3;j++){
   box(x,.427+.341*j,0,.692,.317,1.223,oliv,6)
   for(const a of seiten)box(x,.427+.341*j,a*.366,.71,.329,.098,steel,6)
  }
  box(0,1.348,0,1.557,.076,1.344,gelb,6)
 }else{
  box(0,.639,0,1.5,.8,1.43,feld,6)
  for(const a of seiten)box(a*.621,1.112,0,.19,.214,1.31,slate,6)
  cyl(0,1.054,0,1.066,.041,1.066,gelb,6)
 }
}
function dienst({box,cyl},art){
 if(art==='kran'){
  box(0,0,-.29,.25,.27,1.69,gelb,6)
  cyl(0,-.588,-1,.073,.98,.073,black,6)
  box(0,-1.015,-1,.164,.142,.174,gelb,6)
 }else if(art==='drohnenhangar'){
  box(0,0,0,.287,.163,.427,slate,6)
  for(const a of seiten)for(const b of seiten){
   box(a*.214,0,b*.197,.49,.053,.062,black,6,0,0,0)
   cyl(a*.39,.062,b*.197,.268,.031,.268,steel,6)
  }
 }else if(art==='wachtturm'){
  box(0,0,0,.524,.314,.518,black,6)
  box(0,0,-.26,.346,.214,.068,licht,12)
 }else box(0,0,0,.27,.15,.258,licht,12)
}
const hoehe={kran:2.366,wachtturm:3.31,drohnenhangar:1.24,umspann:1.9,fahrzeugdepot:1.47,unterstand:2.22}
export function postenbild88(k,t,art,farbe,gruppe){
 const m=posten88[art],c=farben[art]||oliv
 const f=gruppe(()=>m.schaden?geschuetz(t,art,m,c):basis(t,art,m))
 const kopf=m.schaden&&gruppe(()=>turm(t,art,m,c))
 const lauf=m.schaden&&gruppe(()=>rohr(t,art,m,c))
 const blitz=m.schaden&&gruppe(()=>k.ell(0,0,0,.218,.219,.536,gelb,12))
 const modul=!m.schaden&&m.takt&&gruppe(()=>dienst(t,art))
 const lampe=gruppe(()=>t.box(0,0,0,.211,.122,.154,red,12))
 return (s,b)=>{
  const u=s.hof,q=ort87(b),{x,y,z}=q,t=u.zeit,grund=b.grundwinkel||0
  const steuerung=!farbe&&u.mg83===b
  const a=m.schaden?bewegung86(b):tor86(b)?bewegung84(b):vorgang88(b)
  const dt=a?t-a.ab:Infinity,v=clamp(dt/.6)
  const aktiv=!!farbe||!!b.rest&&q.hp!==0&&!ausserBetrieb(u,b)
  const hub=u.montage83?.teil===b?1-(1-clamp((t-u.montage83.ab)*2,.057,1))**3:1
  const offen=tor86(b)?b.offen84?v:1-v:0
  f.visible=!steuerung
  f.position.set(x,y,z)
  f.rotation.set(art==='drehbruecke'?R*offen:0,-grund,0,'YXZ')
  f.scale.y=hub*(m.höhe&&!b.rest?.081:art==='schutzwand'?1-offen*.973:1)
  lampe.visible=!farbe&&!steuerung&&(!aktiv||b.rest<vorrat86(b)*.2)&&Math.sin(9*t)>0
  lampe.position.set(x,y+(m.achse||m.höhe||hoehe[art])+.42,z)
  if(modul){
   const puls=clamp(dt/1.4),hub=Math.sin(puls*Math.PI)
   const station=art==='wachtturm'||art==='kran'||art==='drohnenhangar'
   modul.visible=station||dt<1.4
   modul.position.set(x,y+hoehe[art],z)
   if(!station&&a)modul.position.lerp(a.ziel,puls)
   if(art==='drohnenhangar'&&a){
    modul.position.lerp(a.ziel,.31*hub)
    modul.position.y+=hub*6.3
   }
   modul.rotation.y=-grund+(aktiv?art==='wachtturm'?t*1.7:art==='kran'?hub*1.7:hub:0)
  }
  if(!kopf)return
  const yaw=b.yaw,pitch=aktiv?a?.erhoehung??b.pitch:-.39
  const feuer=!a?.anlauf?clamp(1-dt*8):0
  kopf.visible=lauf.visible=!steuerung
  kopf.position.set(x,y+hub*m.achse,z);kopf.rotation.y=-yaw
  lauf.position.copy(kopf.position).addScaledVector(vec(yaw,pitch),-.18*feuer)
  lauf.rotation.set(pitch,-yaw,m.rotor&&dt<.57?t*47:0,'YXZ')
  blitz.visible=!steuerung&&!farbe&&feuer>0
  if(blitz.visible){
   blitz.position.copy(lauf.position).addScaledVector(vec(yaw,pitch),m.rohr+.147)
   if(art==='oerlikon')blitz.position.addScaledVector(vec(yaw+R),b.rest%2?.41:-.41)
   blitz.rotation.copy(lauf.rotation);blitz.scale.setScalar(feuer)
  }
 }
}
