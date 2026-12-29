// Geometrie in der lokalen Postenachse, Norden = -Z. Bewegliche Teile
// benutzen dieselben Gruppen wie die statischen Chargen des Werkhofs.
import {black,charcoal,slate,steel,paper,red,petrol,light,ox} from './world-ink.js'
import {clamp,len,vec,wall} from './space.js'
import {bewegung84} from './werkhof-abwehr84.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {posten84} from './werkhof-posten84.js'

const gold=0xffbe48,funke=0xa8eeff,gruen=0x56644b,rost=0xba431e,R=Math.PI/2
const höhe={turm:1.52,flamme:1.28,rakete:1.46}
const arme=[-1,1]
function basis({box,cyl},art){
 const h=höhe[art],farbe=art==='flamme'?rost:gruen
 cyl(0,.14,0,1.21,.24,1.21,charcoal,6)
 cyl(0,.23,0,1.23,.044,1.23,gold,6)
 cyl(0,.39,0,.83,.31,.83,slate,6)
 cyl(0,(h+.29)/2,0,.42,h-.43,.42,steel,6)
 cyl(0,h-.35,0,.75,.14,.75,charcoal,6)
 for(const a of arme){
  box(.39*a,h-.2,0,.14,.61,.32,farbe,6)
  cyl(.47*a,h,0,.18,.06,.18,charcoal,6,0,0,R)
  if(art==='flamme'){
   cyl(.31*a,.77,.34,.26,.63,.26,ox,6)
   for(const y of [.6,.97])cyl(.31*a,y,.34,.28,.075,.28,steel,6)
   cyl(.31*a,1.11,.34,.14,.08,.14,gold,6)
  }
  for(const j of arme)box(.45*a,.094,.42*j,.24,.18,.34,slate,6)
 }
}
function richtkopf({box,cyl,ell},art){
 if(art==='rakete'){
  box(0,0,0,.62,.6,1.04,gruen,6)
  for(const x of [-.15,.15])for(const y of [-.15,.15]){
   cyl(x,y,0,.27,1.46,.27,slate,6,R)
   cyl(x,y,-.71,.29,.1,.29,light,6,R)
   cyl(x,y,-.76,.235,.03,.235,black,6,R)
   cyl(x,y,.73,.29,.09,.29,black,6,R)
  }
  for(const z of [-.46,.46])box(0,0,z,.68,.68,.089,charcoal,6)
  box(.14,.365,-.28,.19,.124,.24,charcoal,6)
  ell(.14,.37,-.4,.119,.09,.08,petrol,12)
 }else if(art==='flamme'){
  box(0,0,0,.57,.44,.59,rost,6)
  cyl(0,0,-.59,.19,.76,.19,black,6,R)
  for(let j=0;j<4;j++)cyl(0,0,-.41-.1*j,.29,.045,.29,steel,6,R)
  cyl(0,0,-.92,.235,.12,.235,rost,6,R)
  box(0,-.116,-.79,.05,.06,.41,steel,6)
  ell(0,-.083,-.995,.067,.125,.13,gold,12)
  cyl(.17,.251,-.23,.15,.26,.15,charcoal,6,R)
 }else{
  box(0,0,.04,.61,.42,.85,gruen,6)
  box(.04,.28,.01,.28,.18,.5,charcoal,6)
  box(.04,.28,-.25,.19,.12,.03,petrol,12)
  cyl(-.36,.24,.28,.024,.47,.024,black,6)
  for(const a of arme){
   const x=.163*a
   cyl(x,0,-.43,.19,.25,.19,slate,6,R)
   cyl(x,0,-.89,.112,.82,.112,black,6,R)
   cyl(x,0,-1.22,.144,.25,.144,steel,6,R)
   for(let j=0;j<3;j++)cyl(x,0,-1.17-.065*j,.151,.026,.151,black,6,R)
   for(let j=0;j<5;j++)box(a*.312,.06,.24-.126*j,.026,.074,.042,black,6)
  }
 }
}
function mine({box,cyl},farbe){
 for(const a of arme){
  for(const d of arme)box(a*.198,.13,d*.081,.023,.31,.024,steel,6,.49*d)
  cyl(a*.196,.454,0,.061,.09,.061,black,6)
 }
 for(const j of [-1,0,1])box(j*.22,.32,-.026*j*j,.224,.237,.087,gruen,6,0,.21*j)
 box(0,.33,-.055,.23,.069,.014,gold,12)
 for(const x of [-.075,.075])box(x,.33,-.066,.04,.074,.012,black,6,0,0,.34)
 if(farbe)for(const a of arme)for(let j=1;j<=7;j++)box(a*.67*j,.035,-.67*j,.05,.025,.51,farbe,12,0,-a*.785)
}
function tor({box,cyl}){
 for(const a of arme){
  box(a*.94,1.078,0,.15,2.156,.52,charcoal,6)
  box(a*.94,.14,0,.23,.3,.59,slate,6)
  for(const d of arme){
   box(a*.94,1.26,d*.27,.15,.34,.034,steel,6)
   box(a*.94,1.3,d*.292,.099,.148,.031,petrol,12)
   for(let i=0;i<3;i++)box(a*.94,.48+i*.22,d*.26,.126,.091,.024,gold,6,0,0,.31*a)
  }
  cyl(a*.94,2.17,0,.113,.092,.113,gold,12)
 }
}
function torflügel({box},a){
 for(const j of [0,1,2]){
  box(a*.47,.36+j*.711,0,.94,.693,.28,slate,6)
  box(a*.47,.36+j*.711,0,.79,.49,.32,charcoal,6)
  for(const i of [-1,0,1])box(a*(.47+i*.19),.36+j*.711,0,.068,.45,.35,steel,6)
 }
 box(a*.044,1.076,0,.088,2.15,.384,black,6)
 box(a*.47,1.52,0,.94,.108,.4,gold,11)
}
function zaun({box,cyl}){
 for(const a of arme){
  box(a*.97,.63,0,.083,1.26,.12,steel,6)
  box(a*.97,.127,0,.34,.24,.3,charcoal,6)
  cyl(a*.97,1.29,0,.12,.14,.12,gold,12)
 }
 for(let i=0;i<5;i++){
  const y=.28+.217*i
  for(const a of arme)cyl(a*.89,y,0,.132,.153,.132,paper,6,0,0,R)
  box(0,y,0,1.78,.022,.018,steel,6)
 }
 box(-.48,.79,0,.41,.41,.061,gold,6,0,0,.785)
 for(const a of arme)box(-.48,.79,.033*a,.067,.357,.018,black,6,0,0,-.5)
}
function depot({box,cyl},art){
 const band=art==='foerderer',farbe=band?gruen:rost
 box(0,.07,0,1.23,.13,1.05,charcoal,6)
 box(0,.34,0,1.15,.44,.87,farbe,6)
 box(0,.554,0,1.19,.07,.99,slate,6)
 for(const a of arme){
  box(a*.5,.36,0,.085,.5,.91,steel,6)
  box(0,.29,a*.45,.55,.13,.041,black,6)
  for(let i=-2;i<=2;i++)box(i*.095,.29,a*.48,.045,.079,.024,gold,12)
 }
 if(band){
  for(const a of arme)box(a*.465,.66,0,.06,.16,1,charcoal,6)
  for(let j=-4;j<=4;j++)cyl(0,.66,.107*j,.103,.89,.103,steel,6,0,0,R)
 }else{
  cyl(0,.61,0,.85,.04,.85,black,6)
  box(0,.636,0,.65,.012,.13,paper,12)
  for(const a of arme)box(.28*a,.636,0,.102,.012,.49,paper,12)
 }
}
function drohne({box,cyl}){
 box(0,0,0,.36,.156,.42,rost,6)
 box(0,.084,0,.19,.04,.22,slate,6)
 for(const a of arme){
  box(0,0,0,1.03,.06,.06,charcoal,6,0,.785*a)
  box(.083*a,-.15,-.086,.032,.22,.068,steel,6,.44)
  for(const j of arme){
   cyl(a*.34,.027,j*.34,.11,.127,.11,steel,6)
   cyl(a*.34,.1,j*.34,.38,.012,.38,paper,9)
  }
 }
}
function sender({box,cyl},mast){
 cyl(0,.1,0,mast?1.18:.79,.19,mast?1.18:.79,charcoal,6)
 cyl(0,.21,0,.64,.053,.64,gold,6)
 cyl(0,mast?1.27:.75,0,.128,mast?2.4:1.13,.128,steel,6)
 if(mast){
  for(const a of arme)box(0,1.78+a*.35,0,.101,.08,.47,charcoal,6)
  for(const a of arme)cyl(0,1.64,.17*a,.05,.91,.05,steel,6)
  box(0,2.46,0,1.52,.168,.162,black,6)
  for(let i=-1;i<=1;i++){
   box(.53*i,2.52,-.1,.49,.46,.238,slate,6,0,-i*.48)
   box(.53*i,2.52,-.182,.39,.36,.15,black,6,0,-i*.48)
  }
 }else{
  box(0,.44,0,.51,.44,.37,slate,6)
  for(const a of arme){
   cyl(.204*a,1.15,.01,.024,.98,.024,black,6)
   cyl(.204*a,1.65,.01,.048,.085,.048,red,12)
  }
 }
}
export function postenbild84(k,t,art,farbe,gruppe){
 const h=höhe[art],mast=art==='flutlicht',torart=art==='schiebetor',flug=art==='reparatur'
 const basisgruppe=gruppe(()=>{
  if(h)basis(t,art)
  else if(art==='claymore')mine(t,farbe)
  else if(art==='zaun')zaun(t)
  else if(torart)tor(t)
  else if(flug||art==='foerderer')depot(t,art)
  else sender(t,mast)
  if(farbe)for(const a of arme){
   k.box(.13*a,.055,-1.07,.06,.05,.47,farbe,12,0,.61*a)
   k.box(.77*a,.04,0,.053,.04,1.55,farbe,12)
   k.box(0,.04,.76*a,1.6,.04,.053,farbe,12)
  }
 })
 const türen=torart&&arme.map(a=>gruppe(()=>torflügel(t,a)))
 const kopf=h&&gruppe(()=>richtkopf(t,art))
 const mobil=(flug||art==='foerderer'||art==='koeder')&&gruppe(()=>{
  if(flug)drohne(t)
  if(art==='foerderer'){
   t.box(0,0,0,.61,.29,.37,gruen,6)
   for(const a of arme)t.box(.22*a,0,0,.06,.31,.39,gold,6)
  }
  if(art==='koeder'){
   t.box(0,1.1,0,.59,.73,.15,petrol,9)
   t.ell(0,1.69,0,.32,.4,.29,petrol,9)
   for(const a of arme){
    t.box(a*.36,1.21,0,.134,.55,.12,petrol,9,0,0,.2*a)
    t.box(a*.17,.46,0,.19,.67,.17,petrol,9,0,0,.1*a)
   }
  }
 })
 const rotor=[]
 if(flug)for(const a of arme)for(const j of arme){
  const g=gruppe(()=>t.box(0,0,0,.397,.014,.043,charcoal,6))
  mobil.add(g)
  g.position.set(a*.34,.107,j*.34)
  rotor.push(g)
 }
 const warnung=!farbe&&gruppe(()=>{
  const y=mast?2.97:torart?2.35:art==='claymore'?.65:2.08
  k.cyl(0,y,0,.16,.16,.16,red,12)
  k.halo(0,y,0,.43,.43,.31,red,12,R)
 })
 const aktivlicht=!farbe&&gruppe(()=>{
  if(mast)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)k.box(i*.53,2.52+.096*j,-.265,.34,.061,.02,paper,12,0,-i*.48)
  else if(art==='zaun')for(let i=0;i<5;i++)k.box(0,.28+i*.217,0,1.78,.026,.02,funke,12)
  else if(art==='claymore')k.ell(0,.427,-.058,.063,.041,.063,red,12)
  else if(torart)for(const a of arme)k.box(a*.94,1.98,0,.16,.074,.54,petrol,12)
  else k.box(0,h?.36:.49,0,h?.54:.58,.055,h?.84:.91,petrol,12)
 })
 const impuls=!farbe&&(h||art==='zaun'||art==='claymore')&&gruppe(()=>{
  if(art==='turm'){
   for(const a of arme)k.ell(.163*a,0,-1.48,.115,.155,.37,gold,12)
  }else if(art==='flamme'){
   for(let j=0;j<10;j++){
    const z=-.055-.096*j,d=.08+.049*j
    k.ell(.09*Math.sin(j*2.6),.074*Math.cos(j*3),z,d,d,.174,j%3===0?gold:0xfc6512,9)
    k.ell(0,0,z,d*.52,d*.52,.16,j<3?paper:gold,12)
   }
  }else if(art==='rakete')k.ell(0,0,.94,.22,.22,.68,gold,12)
  else if(art==='claymore')for(let j=-4;j<=4;j++)k.box(Math.sin(j*.18)*.48,.42,-Math.cos(j*.18)*.48,.034,.13,1,gold,12,0,-j*.18)
  else for(let j=-4;j<=4;j++)k.box(.21*j,.91,.088,.054,.49,.055,funke,12,0,0,.58*(j%2?-1:1))
 })
 const licht=!farbe&&mast&&[-1,0,1].map(()=>gruppe(()=>k.shaft(0,0,-.5,.42,1,.35,0xffefaf,15,R)))
 let check=-1
 return (s,b,nacht)=>{
  const {hof:u}=s,{x,y,z}=b,zeit=u.zeit,richtung=b.grundwinkel||0
  const an=!!farbe||!!b.rest&&!ausserBetrieb(u,b)
  const hub=u.montage83?.teil===b?1-(1-clamp((zeit-u.montage83.ab)*2.15,.066,1))**3:1
  const status=bewegung84(b),dt=status?zeit-status.ab:Infinity
  function setzen(g){
   g.visible=true;g.position.set(x,y,z);g.rotation.y=-richtung
   g.scale.set(1,hub,1)
  }
  setzen(basisgruppe)
  if(h)basisgruppe.rotation.y=-b.yaw
  if(warnung){
   warnung.visible=!an&&Math.sin(zeit*6)>.1
   if(warnung.visible)warnung.position.copy(basisgruppe.position)
  }
  if(!an&&(art==='claymore'||art==='zaun'&&!b.rest))basisgruppe.scale.y=.16
  if(aktivlicht){
   setzen(aktivlicht)
   aktivlicht.visible=an&&(mast?nacht>.4:art!=='claymore'||zeit%1.4<.53)
  }
  if(türen){
   const offen=b.offen84||!b.rest,ease=clamp(dt/.42)
   const spalt=offen?(b.rest?ease:1):1-ease
   for(let i=0;i<2;i++){
    const g=türen[i],dx=arme[i]*.87*spalt
    setzen(g)
    g.position.x+=Math.cos(richtung)*dx
    g.position.z+=Math.sin(richtung)*dx
    g.scale.x=1-spalt*.94
   }
  }
  if(kopf){
   const rück=clamp(1-dt*8)
   kopf.visible=true;kopf.rotation.set(an||rück?b.pitch:-.39,-b.yaw,0,'YXZ')
   kopf.position.set(x-.1*rück*Math.sin(b.yaw),y+h*hub,z+.1*rück*Math.cos(b.yaw))
  }
  if(mobil){
   setzen(mobil)
   if(art==='koeder'){
    mobil.visible=an
    mobil.position.y+=.058*Math.sin(zeit*4);mobil.rotation.y+=.31*Math.sin(zeit*2.42)
    mobil.scale.y*=1+.035*Math.sin(zeit*18)
   }else{
    const f=clamp(dt/posten84[art].takt),p=flug?clamp(1.3*Math.sin(Math.PI*f)):f
    const ziel=status?.ziel
    mobil.position.y+=(flug?.97:.88)*hub
    if(ziel&&f<1){
     mobil.position.lerp(ziel,p)
     mobil.position.y+=Math.sin(f*Math.PI)*(flug?.51:.095)
     if(!flug)mobil.scale.setScalar(f>.94?(1-f)/.06:1)
    }
    if(flug&&an){
     mobil.position.y+=.039*Math.sin(zeit*9)
     mobil.rotation.y+=Math.sin(zeit*4)*.21
     for(const g of rotor){
      g.visible=true
      g.rotation.y=zeit*34*Math.sign(g.position.x*g.position.z)
     }
    }
    if(!an&&f===1)mobil.visible=false
   }
  }
  if(impuls){
   const feuer=art==='flamme'
   impuls.visible=dt<(feuer?.39:art==='zaun'?.31:.106)
   if(impuls.visible){
    if(h){impuls.position.copy(kopf.position);impuls.rotation.copy(kopf.rotation)}
    else setzen(impuls)
    if(feuer){
     const reichweite=len(kopf.position,status.ziel)*clamp(Math.min(dt*13,1-(dt-.32)*12))
     impuls.scale.set(1+.37*Math.cos(dt*93),1+.37*Math.sin(dt*104),Math.max(.01,reichweite))
    }else if(art==='claymore')impuls.scale.set(1+dt*42,1,1+dt*42)
   }
  }
  if(licht){
   const prüfen=check<=zeit||check>zeit+.19
   for(let j=0;j<3;j++){
    const g=licht[j],a=richtung+(j-1)*.58
    g.visible=an&&nacht>.4
    if(!g.visible)continue
    g.position.set(x,y+2.52*hub,z)
    g.rotation.set(-.13,-a,0,'YXZ')
    if(prüfen)g.scale.setScalar(Math.max(.01,wall(s,g.position,vec(a,-.13),posten84.flutlicht.radius).d))
   }
   if(prüfen&&an&&nacht>.4)check=zeit+.19
  }
 }
}

export function raketenBild84(k,flug,liste=[]){
 let neu=false
 for(const [i,r] of liste.entries()){
  if(!flug[i]){
   flug.push(k.begin())
   k.cyl(0,0,0,.107,.6,.107,gruen,6,R)
   k.ell(0,0,-.31,.115,.112,.26,black,6)
   k.ell(0,0,.51,.127,.129,.55,gold,12)
   k.ell(0,0,.78,.212,.212,.94,0xea6933,9)
   k.end();neu=true
  }
  const g=flug[i],v=r.v
  g.visible=true;g.position.copy(r.pos)
  g.rotation.set(Math.asin(clamp(v.y,-1,1)),-Math.atan2(v.x,-v.z),0,'YXZ')
 }
 for(let i=liste.length;i<flug.length;i++)flug[i].visible=false
 return neu
}
