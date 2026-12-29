import {black,charcoal,slate,steel,petrol,paper,red,light,ox} from './world-ink.js'
import {clamp} from './space.js'
import {bewegung85} from './werkhof-abwehr85.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {vorrat86} from './werkhof-posten86.js'
import {posten85} from './werkhof-posten85.js'

const R=Math.PI/2,seiten=[-1,1],oliv=0x596544,sand=0xa08b63,beton=0x99998e,gold=0xffbd3b,eis=0xa8eeff
const höhen={schrot:1.22,praezision:1.65,minigun:1.45,bunker:1.84,moerser:1.12,abfang:1.52,
 beobachter:1.93,radar:2.45,werkstatt:1.32,loescher:1.3}
const mündung={schrot:.94,praezision:1.58,minigun:1.21,bunker:1.07,moerser:.95,abfang:.98}

function mauer({box,cyl},art){
 if(art==='hesco'){
  for(const j of seiten){
   const x=.5*j
   box(x,.92,0,.965,1.8,.5,sand,7)
   for(let n=-2;n<=2;n++)box(x+n*.231,.92,0,.022,1.84,.521,slate,6)
   for(let n=0;n<=7;n++)box(x,.04+.25*n,0,.985,.023,.54,steel,6)
   for(const a of seiten)box(x,.92,.268*a,.064,1.87,.016,0x635b45,7,0,0,.21*j)
  }
 }else if(art==='beton'){
  box(0,.18,0,2,.36,.54,beton,3)
  box(0,.69,0,2,.69,.27,beton,3)
  for(const a of seiten){
   box(0,.44,.169*a,2,.32,.1,beton,3,-.4*a)
   box(.74*a,.1,0,.22,.2,.56,charcoal,3)
   cyl(.68*a,1.05,0,.076,.12,.076,steel,6)
   box(0,.845,.14*a,1.81,.22,.012,charcoal,6)
   for(let j=-3;j<=3;j++)box(.25*j,.845,.15*a,.12,.234,.014,gold,6,0,0,-.4)
  }
 }else{
  box(0,.81,0,1.95,1.62,.49,oliv,6)
  for(const a of seiten){
   box(a*.88,1.13,0,.23,2.24,.54,slate,6)
   box(a*.73,1.85,0,.22,.47,.38,oliv,6)
   box(0,.8,a*.251,1.49,1.27,.035,charcoal,6)
   for(let j=0;j<3;j++)box(0,.37+j*.43,a*.267,1.44,.395,.034,slate,6)
  }
  box(0,2.15,0,2,.18,.78,oliv,6)
  box(0,1.59,0,1.6,.13,.54,steel,6)
 }
}
function basis({box,cyl},art,h){
 const beobachten=art==='beobachter',radar=art==='radar',lösch=art==='loescher',service=art==='werkstatt'
 const lack=lösch?ox:service?gold:oliv
 box(0,.105,0,.89,.21,.8,charcoal,6)
 cyl(0,.26,0,.78,.16,.78,slate,6)
 cyl(0,h/2,0,.27,h,.27,steel,6)
 cyl(0,h-.29,0,.52,.15,.52,charcoal,6)
 for(const a of seiten){
  box(.41*a,.09,0,.18,.18,1.03,steel,6)
  box(.32*a,h-.19,0,.11,.51,.26,lack,6)
  cyl(.389*a,h,0,.118,.06,.118,steel,6,0,0,R)
 }
 if(radar){
  for(let i=0;i<4;i++)box(0,.5+i*.39,0,.31,.065,.31,slate,6)
  box(.31,.52,0,.29,.52,.5,oliv,6)
 }else if(beobachten){
  box(0,.98,0,.86,1.58,.63,oliv,6)
  for(const a of seiten){
   box(a*.43,.98,0,.055,1.61,.68,steel,6)
   for(let i=0;i<4;i++)box(0,.55+i*.21,a*.324,.56,.056,.032,black,6)
  }
  box(0,2.17,0,.93,.095,.71,slate,6)
 }else if(lösch){
  for(const a of seiten){
   cyl(.238*a,.58,.28,.32,.88,.32,ox,6)
   for(const j of seiten)cyl(.238*a,.58+j*.27,.28,.338,.08,.338,paper,6)
   cyl(.238*a,1.09,.28,.086,.19,.086,steel,6)
  }
 }else if(service){
  box(0,.51,0,.99,.74,.63,slate,6)
  for(let i=0;i<3;i++){
   box(0,.35+i*.18,-.326,.83,.145,.045,gold,6)
   box(0,.35+i*.18,-.356,.37,.046,.054,black,6)
  }
  for(const a of seiten)box(a*.35,.53,0,.094,.73,.68,steel,6)
 }else{
  for(const a of seiten)box(.267*a,.5,.28,.25,.53,.36,art==='schrot'?ox:oliv,6)
  if(art==='minigun')for(let i=0;i<6;i++)cyl(-.36,.76+i*.075,.23,.059,.19,.059,gold,6,R)
 }
}
function kopf({box,cyl,ell},art){
 if(art==='radar'){
  box(0,0,0,1.51,.52,.156,charcoal,6,-.23)
  for(let j=-4;j<=4;j++)box(j*.153,-.02,-.094,.124,.429,.04,petrol,6,-.23)
  box(0,0,.16,.19,.39,.27,steel,6)
 }else if(art==='beobachter'){
  box(0,0,0,.53,.32,.67,charcoal,6)
  for(const a of seiten){
   cyl(a*.133,0,-.235,.243,.36,.243,steel,6,R)
   cyl(a*.133,0,-.422,.194,.027,.194,petrol,12,R)
  }
 }else if(art==='werkstatt'){
  box(0,0,.04,.41,.28,.49,gold,6)
  for(const a of seiten){
   box(.113*a,0,-.21,.091,.14,.48,steel,6,0,-a*.22)
   cyl(.068*a,0,-.52,.067,.21,.067,black,6,R)
  }
 }else if(art==='loescher'){
  cyl(0,0,0,.252,.52,.252,red,6,R)
  cyl(0,0,-.32,.166,.22,.166,steel,6,R)
  for(let i=0;i<3;i++)cyl(0,0,-.43-i*.063,.2+.04*i,.065,.2+.04*i,charcoal,6,R)
 }else if(art==='abfang'){
  for(const a of seiten){
   box(.161*a,0,0,.305,.61,1.29,oliv,6)
   for(const y of [-.148,.148]){
    cyl(.161*a,y,0,.275,1.44,.275,steel,6,R)
    cyl(.161*a,y,-.723,.213,.068,.213,black,6,R)
    ell(.161*a,y,-.751,.173,.173,.26,paper,6)
   }
  }
  box(0,0,0,.72,.692,.19,charcoal,6)
 }else if(art==='moerser'){
  cyl(0,0,-.249,.311,1.16,.311,slate,6,R)
  for(const z of [-.77,-.25,.095])cyl(0,0,z,.374,.125,.374,black,6,R)
  cyl(0,0,-.835,.241,.016,.241,black,6,R)
  for(const a of seiten)box(.16*a,0,-.45,.041,.129,.38,gold,6)
 }else{
  const fein=art==='praezision',schrot=art==='schrot'
  box(0,0,.05,.49,.33,.68,art==='minigun'?charcoal:oliv,6)
  box(.155,.044,.26,.364,.22,.54,slate,6)
  box(-.209,.034,-.33,.062,.071,.13,red,12)
  if(art==='minigun')return
  const lang=mündung[art]-.38
  for(const a of schrot?seiten:[0]){
   cyl(.091*a,0,-.34-lang/2,.121,lang,.121,steel,6,R)
   cyl(.091*a,0,-lang-.31,.16,.162,.16,black,6,R)
  }
  if(fein){
   cyl(0,.246,-.071,.16,.55,.16,charcoal,6,R)
   cyl(0,.246,-.361,.148,.061,.148,petrol,12,R)
   box(-.26,-.03,.11,.112,.41,.36,sand,6)
  }else if(schrot){
   cyl(0,-.2,.092,.404,.26,.404,ox,6,0,0,R)
   cyl(0,-.2,.092,.353,.317,.353,black,6,0,0,R)
  }
 }
}
function rotor({cyl}){
 for(let j=0;j<6;j++){
  const a=Math.PI*j/3
  cyl(.144*Math.sin(a),.144*Math.cos(a),-.69,.079,1.03,.079,steel,6,R)
 }
 for(const z of [-.31,-.64,-1.07])cyl(0,0,z,.4,.092,.4,charcoal,6,R)
}

export function postenbild85(k,t,art,farbe,gruppe){
 const h=höhen[art],m=posten85[art],radar=art==='radar',lösch=art==='loescher',werk=art==='werkstatt'
 const fuss=gruppe(()=>{
  if(m.höhe)mauer(t,art)
  else basis(t,art,h)
  if(farbe)for(const a of seiten){
   k.box(.13*a,.055,-1.07,.06,.05,.47,farbe,12,0,.61*a)
   k.box(.77*a,.04,0,.053,.04,1.55,farbe,12)
   k.box(0,.04,.76*a,1.6,.04,.053,farbe,12)
  }
 })
 const gelenk=h&&gruppe(()=>kopf(t,art))
 const lauf=art==='minigun'&&gruppe(()=>rotor(t))
 const status=!farbe&&h&&gruppe(()=>k.box(0,h-.32,-.276,.218,.06,.073,petrol,12))
 const signal=!farbe&&gruppe(()=>k.box(0,h?h-.32:m.höhe-.26,0,.28,.108,m.höhe?.591:.63,red,12))
 const effekt=!farbe&&h&&gruppe(()=>{
  if(mündung[art]){
   k.ell(0,0,-mündung[art]-.18,.181,.181,.48,gold,12)
  }else if(radar)k.halo(0,0,0,1,1,.27,petrol,12,R)
  else if(lösch){
   for(let i=0;i<8;i++)k.ell(.55*Math.cos(i*.8),-.35,.55*Math.sin(i*.8),.71,.48,.71,eis,9)
  }else if(werk)k.box(0,0,-.761,.064,.056,.41,eis,12)
  else k.ell(0,0,-.461,.48,.186,.17,eis,12)
 })
 return (s,b)=>{
  const {x,y,z}=b,u=s.hof,zeit=u.zeit,an=farbe||b.rest&&!ausserBetrieb(u,b)
  const montage=u.montage83?.teil===b
  const hub=montage?1-(1-clamp((zeit-u.montage83.ab)*2,.05,1))**3:1
  const flach=m.höhe&&!b.rest
  fuss.visible=true;fuss.position.set(x,y,z)
  fuss.rotation.y=-(b.grundwinkel||0);fuss.scale.y=flach?.11:hub
  if(signal){
   signal.visible=!flach&&(!an||!!m.höhe&&b.rest<vorrat86(b)*.3)&&Math.sin(zeit*6)>0
   signal.position.copy(fuss.position);signal.rotation.y=fuss.rotation.y
  }
  if(!gelenk)return
  if(status){
   status.visible=!!an;status.position.copy(fuss.position);status.rotation.y=fuss.rotation.y;status.scale.y=hub
  }
  const a=bewegung85(b),dt=a?zeit-a.ab:Infinity
  const rück=!a?.anlauf&&mündung[art]?clamp(1-dt*9):0
  const yaw=radar&&an?zeit*1.77:lösch&&dt<.76?dt*13:b.yaw
  const pitch=radar||lösch?0:!an?-.22:art==='moerser'&&!a?.ziel ? .79 : b.pitch
  gelenk.visible=!flach
  gelenk.position.set(x-.086*rück*Math.sin(yaw),y+h*hub,z+.086*rück*Math.cos(yaw))
  gelenk.rotation.set(pitch,-yaw,0,'YXZ')
  if(lauf){
   lauf.visible=true;lauf.position.copy(gelenk.position);lauf.rotation.copy(gelenk.rotation)
   if(an&&dt<.63)lauf.rotation.z=zeit*23
  }
  if(effekt){
   effekt.visible=!flach&&(mündung[art]?rück>.33:dt<(werk||lösch||radar?.67:.19))
   if(!effekt.visible)return
   effekt.position.copy(gelenk.position);effekt.rotation.copy(gelenk.rotation)
   if(lösch)effekt.scale.set(1+7*dt,1+dt,1+7*dt)
   if(radar)effekt.scale.setScalar(.74+dt*3.81)
   if(werk)effekt.scale.z=1+Math.sin(dt*42)*.2
  }
 }
}

export function geschossBild85(k,flug,liste=[]){
 let neu=false
 for(const [i,r] of liste.entries()){
  if(!flug[i]){
   flug.push(k.begin())
   k.cyl(0,0,0,.16,.55,.16,oliv,6,R)
   k.ell(0,0,-.29,.16,.16,.24,black,6)
   k.ell(0,0,.45,.144,.144,.51,gold,12)
   k.end();neu=true
  }
  const g=flug[i],v=r.v
  g.visible=true;g.position.copy(r.pos)
  g.rotation.set(Math.atan2(v.y,Math.hypot(v.x,v.z)),-Math.atan2(v.x,-v.z),0,'YXZ')
  g.scale.z=r.art==='moerser'?.61:1
 }
 for(let i=liste.length;i<flug.length;i++)flug[i].visible=false
 return neu
}
