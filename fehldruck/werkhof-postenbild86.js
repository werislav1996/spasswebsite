// Die unbeweglichen Teile jedes Modells werden im selben Aufruf gebündelt.
// Rohre, Radar, Drohnen und Warnlampen behalten nur die beweglichen Gruppen.
import {black,charcoal,slate,steel,petrol,paper,red,light} from './world-ink.js'
import {clamp,vec} from './space.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {bewegung84} from './werkhof-abwehr84.js'
import {bewegung86,hoehe86} from './werkhof-abwehr86.js'
import {posten86,vorrat86,tor86} from './werkhof-posten86.js'

const R=Math.PI/2,seiten=[-1,1],olive=0x636948,beton=0xb3ac9b,gelb=0xffbd44,eis=0x95e3ff
const lauf={nest:.94,zwilling:1.24,kanone:1.71,salve:.81,panzerabwehr:.75,ciws:1.41,fern:1.12}

function sperre({box,cyl},art){
 if(art==='poller'){
  for(const x of [-.7,0,.7]){
   cyl(x,.61,0,.29,1.21,.29,slate,6)
   for(const y of [.35,.78,1.06])cyl(x,y,0,.295,.11,.295,gelb,7)
   cyl(x,1.196,0,.32,.04,.32,steel,6)
  }
 }else if(art==='mauer'){
  box(0,.19,0,2,.38,.56,slate,3)
  for(const x of [-.66,0,.66]){
   box(x,1.26,0,.645,1.99,.41,beton,3)
   for(const j of seiten){
    box(x,2.12,j*.208,.55,.083,.012,olive,7)
    for(const i of seiten)for(const y of [.5,1.98])box(x+i*.21,y,j*.207,.043,.043,.015,slate,3)
   }
  }
 }else if(art==='festungstor'){
  for(const j of seiten){
   box(.506*j,1.18,0,.972,2.35,.32,olive,6)
   for(const x of [.062,.936])box(x*j,1.18,0,.098,2.37,.47,charcoal,6)
   for(let i=0;i<7;i++)box(.5*j,.19+.33*i,0,.8,.305,.37,i===3?gelb:slate,6)
   box(j*.5,1.19,0,.112,2.23,.4,steel,6,0,0,j*.316)
   box(.12*j,1.1,0,.19,.16,.52,black,6)
  }
 }else{
  const kom=art==='kommando',h=kom?1.94:1.15
  box(0,h*.5,0,1.94,h,.45,olive,6)
  box(0,h*.36,0,2,h*.67,.54,slate,6)
  box(0,h-.065,0,2,.13,.56,steel,6)
  for(let i=-2;i<=2;i++){
   box(i*.39,h*.38,0,.37,h*.54,.556,olive,6)
   if(kom)box(i*.36,1.56,0,.292,.145,.469,black,6)
  }
  if(!kom)for(const j of seiten)box(j*.74,1.28,0,.47,.26,.432,olive,6)
 }
}
function sockel({box,cyl},art,h){
 const mobil=art==='mobil',drohne=art==='flickdrohne'||art==='kurier'
 if(mobil){
  box(0,.55,0,.91,.79,1.36,paper,6)
  box(0,.14,0,.83,.22,1.4,charcoal,6)
  for(const j of seiten){
   for(const i of seiten){
    cyl(j*.46,.2,i*.44,.39,.18,.39,black,6,0,0,R)
    cyl(j*.56,.2,i*.44,.22,.04,.22,steel,6,0,0,R)
   }
   box(j*.46,.66,0,.015,.46,.122,red,7)
   box(j*.46,.66,0,.016,.122,.46,red,7)
   box(0,.66,j*.69,.68,.36,.04,slate,6)
  }
  box(0,.974,0,.65,.08,.15,black,6)
  return
 }
 box(0,.081,0,1.02,.162,.89,slate,6)
 for(const j of seiten)for(const i of seiten)cyl(j*.408,.174,i*.33,.092,.052,.092,steel,6)
 if(drohne){
  box(0,.651,0,.82,1,.72,olive,6)
  for(const j of seiten)for(let i=0;i<3;i++){
   box(0,.326+i*.31,j*.37,.75,.268,.053,slate,6)
   box(0,.34+i*.31,j*.413,.29,.041,.042,steel,6)
  }
  box(0,1.18,0,1.12,.101,1.09,black,6)
  for(const j of seiten)box(.422*j,1.243,0,.064,.026,.89,art==='kurier'?gelb:petrol,12)
  return
 }
 const stor=art==='stoerer'
 cyl(0,.29,0,.91,.29,.91,charcoal,6)
 cyl(0,h/2,0,stor?.165:.415,h-.14,stor?.165:.415,steel,6)
 cyl(0,h-.29,0,stor?.31:.69,.14,stor?.31:.69,olive,6)
 for(const j of seiten){
  if(stor){
   box(j*.27,1.05,0,.108,1.12,.155,slate,6,0,0,-j*.154)
   cyl(j*.358,1.69,0,.052,.6,.052,black,6)
   cyl(j*.358,2.01,0,.07,.064,.07,red,12)
  }else box(j*.318,h-.217,0,.11,.48,.31,olive,6)
 }
}
function aufsatz({box,cyl,ell},art){
 if(art==='kommando'||art==='stoerer'){
  const sender=art==='stoerer'
  cyl(0,0,0,.15,.49,.15,steel,6)
  box(0,.14,0,sender?.61:1.09,.48,.132,olive,6)
  for(const j of seiten){
   box(0,.14,.07*j,sender?.53:1,.37,.02,charcoal,6)
   for(let i=-1;i<=1;i++)box(0,.135+i*.098,.09*j,sender?.46:.92,.028,.027,steel,6)
  }
  return
 }
 if(art==='mobil'){
  for(const j of seiten)cyl(j*.2,.041,0,.14,.135,.14,j>0?red:eis,12)
  return
 }
 if(art==='rauch'){
  box(0,0,0,.81,.28,.53,slate,6)
  for(let i=-1;i<=1;i++)for(const j of seiten){
   cyl(.241*i,.136*j,-.275,.204,.615,.204,olive,6,R)
   cyl(.241*i,.136*j,-.592,.173,.04,.173,black,6,R)
  }
  return
 }
 const schwer=art==='kanone',doppel=art==='zwilling',flak=art==='ciws'
 if(art==='panzerabwehr'){
  for(const j of seiten)for(const i of seiten){
   const x=j*.205,y=i*.186
   box(x,y,0,.384,.346,1.28,olive,6)
   cyl(x,y,-.65,.331,.038,.331,black,6,R)
   cyl(x,y,-.675,.265,.023,.265,slate,6,R)
   for(const z of seiten)box(x,y,.44*z,.396,.359,.046,z===1?charcoal:gelb,6)
  }
 }else{
  box(0,0,.055,doppel||schwer?.735:.48,schwer?.495:.342,.79,olive,6)
  for(const j of seiten)box(.343*j,0,.226,.183,.282,.473,slate,6)
  if(flak){
   cyl(0,.31,.18,.588,.363,.588,paper,6)
   ell(0,.492,.18,.588,.448,.588,paper,6)
   return
  }
  if(art==='salve'){
   for(const i of [-1,0,1]){
    cyl(i*.19,0,-.467,.186,.642,.186,steel,6,R)
    cyl(i*.19,0,-.797,.12,.027,.12,black,6,R)
   }
  }else for(const j of doppel?seiten:[0]){
   const x=.23*j,r=schwer?.154:.086,d=lauf[art]
   cyl(x,0,-d/2,r,d,r,black,6,R)
   cyl(x,0,-.44,r*1.42,.53,r*1.42,steel,6,R)
   cyl(x,0,.085-d,r*1.53,.156,r*1.53,slate,6,R)
   if(schwer)for(const z of [-1.65,-1.6])box(x,0,z,.255,.102,.024,black,6)
  }
 }
 const y=art==='panzerabwehr'?.46:schwer?.34:.22
 box(0,y,-.14,.226,.161,.36,charcoal,6)
 box(0,y,-.329,.154,.078,.023,petrol,12)
}
function kopter({box,ell},art){
 box(0,0,0,.411,.142,.336,slate,6)
 box(0,-.131,0,.289,.137,.277,art==='kurier'?gelb:olive,6)
 ell(0,0,-.179,.09,.09,.09,eis,12)
 for(const j of seiten)box(0,.04,0,1.08,.048,.086,steel,6,0,j*.785)
}

export function postenbild86(k,t,art,farbe,gruppe){
 const m=posten86[art],h=hoehe86[art],d=lauf[art],tor=tor86({art})
 const drohne=art==='flickdrohne'||art==='kurier',sender=art==='stoerer'||art==='kommando'
 const basis=gruppe(()=>m.höhe?sperre(t,art):sockel(t,art,h))
 const kopf=h&&gruppe(()=>drohne?kopter(t,art):aufsatz(t,art))
 const rotor=[]
 if(drohne)for(const j of seiten)for(const i of seiten){
  const g=gruppe(()=>{
   t.cyl(0,.1,0,.115,.126,.115,charcoal,6)
   t.box(0,.166,0,.39,.015,.047,black,6)
  })
  rotor.push({g,i,j})
 }
 const gatling=art==='ciws'&&gruppe(()=>{
  for(let i=0;i<6;i++)t.cyl(Math.sin(i*1.047)*.089,Math.cos(i*1.047)*.089,-.86,.052,1.101,.052,black,6,R)
  for(const z of [-.46,-.91,-1.31])t.cyl(0,0,z,.257,.084,.257,steel,6,R)
 })
 const beschädigt=art==='mauer'&&!farbe&&gruppe(()=>{
  for(const j of seiten)for(const i of [-1,0,1])for(let n=0;n<4;n++)
   k.box(.63*i+.047*n,1.94-.331*n+j*.026,.211*j,.027,.419,.021,slate,3,0,0,n%2?.81:-.46)
 })
 const warn=!farbe&&gruppe(()=>{
  for(const j of seiten)k.box(0,.261,j*(m.höhe?.291:.49),.26,.081,.031,red,12)
 })
 const effekt=!farbe&&kopf&&gruppe(()=>{
  if(d)k.ell(0,0,-d-.149,.183,.183,.48,gelb,12)
  else if(sender)for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   k.box(Math.sin(a),0,Math.cos(a),.282,.04,.038,eis,12,0,a)
  }else if(drohne)k.ell(0,-.26,0,.092,.293,.092,art==='kurier'?gelb:eis,12)
  else if(art==='mobil')k.ell(0,.094,0,.64,.173,.221,eis,12)
  else for(let i=-1;i<=1;i++)k.ell(.24*i,0,-.77,.16,.31,.36,light,12)
 })
 return (s,b)=>{
  const u=s.hof,{x,y,z}=b,zeit=u.zeit,grund=b.grundwinkel||0
  const aktiv=!!farbe||!!b.rest&&!ausserBetrieb(u,b)
  const montage=u.montage83,hub=montage?.teil===b?1-(1-clamp((zeit-montage.ab)*2.15,.066,1))**3:1
  const a=tor?bewegung84(b):bewegung86(b),dt=a?zeit-a.ab:Infinity,leer=!!m.höhe&&!b.rest
  const fort=clamp(dt/.42),oben=leer?.09:tor?.04+.96*(b.offen84?1-fort:fort):1
  basis.visible=true;basis.position.set(x,y,z);basis.scale.y=oben*hub;basis.rotation.y=-grund
  if(beschädigt){
   beschädigt.visible=!leer&&b.rest<vorrat86(b)*.65
   beschädigt.position.copy(basis.position);beschädigt.rotation.y=-grund;beschädigt.scale.y=hub
  }
  if(warn){
   warn.visible=!leer&&(!aktiv||!!a?.heiss&&dt<.95||!!m.höhe&&b.rest<vorrat86(b)*.25)&&Math.sin(zeit*8)>.1
   warn.position.copy(basis.position);warn.rotation.y=-grund
  }
  if(!kopf)return
  const manuell=art==='fern'&&!farbe&&u.mg83===b
  const schuss=art==='fern'?clamp(1-(m.takt-b.zeit)*11):d&&!a?.anlauf?clamp(1-dt*11):0
  const yaw=sender||art==='mobil'?grund+(aktiv?zeit*(sender?1.95:6):0):b.yaw
  const pitch=sender||art==='mobil'?0:art==='rauch'?.48:aktiv||schuss?b.pitch:-.33
  kopf.visible=!leer
  kopf.position.set(x-.112*schuss*Math.sin(yaw),y+h*hub,z+.112*schuss*Math.cos(yaw))
  kopf.rotation.set(pitch,-yaw,0,'YXZ')
  if(manuell)kopf.position.set(x,y+h,z).addScaledVector(vec(yaw,pitch-R),.35).addScaledVector(vec(yaw,pitch),-.04*schuss)
  if(gatling){
   gatling.visible=true;gatling.position.copy(kopf.position)
   gatling.rotation.copy(kopf.rotation)
   if(dt<.66)gatling.rotation.z=zeit*39
  }
  if(drohne){
   const anteil=a?.dauer?dt/a.dauer:2,weg=clamp(1-Math.abs(anteil-1))
   if(weg){
    kopf.position.lerp(a.ziel,weg)
    kopf.position.y+=Math.sin(weg*Math.PI)*.72+.42*weg
   }
   kopf.rotation.set(0,-yaw,0)
   for(const {g,i,j} of rotor){
    g.visible=true;g.position.copy(kopf.position)
    g.position.x+=.35*(j*Math.cos(yaw)-i*Math.sin(yaw))
    g.position.z+=.35*(i*Math.cos(yaw)+j*Math.sin(yaw))
    g.rotation.y=(weg?zeit*67:0)*i*j-yaw
   }
   if(effekt)effekt.visible=anteil>.89&&anteil<1.16
  }else if(effekt)effekt.visible=!leer&&(d?schuss>.24:dt<(sender?.91:art==='mobil'?.72:.23))
  if(effekt?.visible){
   effekt.position.copy(kopf.position);effekt.rotation.copy(kopf.rotation)
   if(art==='zwilling')effekt.position.addScaledVector(vec(yaw+R,0),(b.rest%2?1:-1)*.23)
   if(sender)effekt.scale.setScalar(.58+dt*3)
   if(art==='mobil')effekt.scale.y=.87+Math.cos(dt*30)*.43
  }
 }
}
