// Unterbau, richtbarer Kopf und Funktionsteile sind getrennt. Ein und
// dieselbe Geometrie dient Vorschau, Gefecht und Nachschubanimation.
import {black,charcoal,slate,steel,petrol,paper,red,light} from './world-ink.js'
import {clamp,vec} from './space.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {bewegung84} from './werkhof-abwehr84.js'
import {bewegung86} from './werkhof-abwehr86.js'
import {ort87,einsatz87,hoehe87} from './werkhof-abwehr87.js'
import {posten87} from './werkhof-posten87.js'
import {vorrat86} from './werkhof-posten86.js'

const R=Math.PI/2,seiten=[-1,1],olive=0x666e4a,lehm=0x876648,sand=0xc7b58c,gold=0xffbe48,eis=0x7fdffc
function riegel({box,cyl},art){
 if(art==='panzerigel'){
  for(const i of seiten){
   for(const d of seiten){
    box(i*.51,.64,0,.13,1.55,.26,slate,6,0,0,d*.64)
    box(i*.51-d*.35,1.12,0,.14,.099,.27,gold,7,0,0,d*.64)
   }
   cyl(i*.51,.64,0,.16,.47,.16,steel,6,R)
  }
  box(0,.64,0,1.82,.11,.165,charcoal,6)
 }else if(art==='schleuse'){
  for(const i of seiten){
   box(i*.49,1.2,0,.97,2.4,.49,slate,6)
   for(const j of seiten){
    box(i*.54,1.55,j*.249,.48,.24,.02,black,6)
    box(i*.54,1.55,j*.265,.37,.11,.02,petrol,12)
    for(let n=0;n<3;n++)box(i*.49,.29+.88*n,j*.25,.91,.108,.048,steel,6)
    box(i*.12,1.07,j*.27,.08,.46,.036,gold,7)
   }
  }
 }else if(art==='kaserne'){
  box(0,.62,0,2,1.24,.55,olive,6)
  box(0,1.746,0,2,.25,.55,slate,6)
  for(const x of [-.91,0,.91])box(x,1.43,0,.18,.39,.54,steel,6)
  for(const i of seiten)for(let j=0;j<3;j++)box(i*.487,.249+.35*j,0,.93,.31,.592,sand,6)
 }else{
  box(0,.02,0,2,.032,.58,black,6)
  for(const i of seiten){
   box(0,.15,.229*i,2,.25,.109,lehm,6)
   for(let n=-2;n<=2;n++)box(n*.4,.245,i*.258,.33,.112,.13,sand,6)
  }
  if(art==='schuetzengraben')for(let n=-2;n<=2;n++){
   box(n*.4,.56,.08,.374,.78,.14,lehm,6)
   box(n*.4,.94,0,.39,.17,.5,olive,6)
  }
 }
}
function wagen({box,cyl},art){
 const kette=art==='schuetzenpanzer'||art==='flakmobil'
 for(const i of seiten){
  if(kette)box(i*.636,.307,0,.29,.49,1.93,black,6)
  for(const z of kette?[-.69,-.23,.23,.69]:[-.66,.66]){
   cyl(i*.65,.302,z,.567,.282,.567,charcoal,6,0,0,R)
   cyl(i*.803,.302,z,.32,.05,.32,steel,6,0,0,R)
  }
  box(i*.66,.678,0,.39,.17,1.94,slate,6)
  box(i*.447,.64,-.978,.207,.116,.042,paper,12)
  box(i*.528,.59,.984,.161,.11,.044,red,12)
 }
 box(0,.63,0,1.276,.527,1.94,olive,6)
 box(0,.796,-.61,1.287,.333,.687,olive,6,.269)
 if(kette){
  box(0,.976,.19,1.216,.329,1.46,slate,6)
  for(let j=0;j<4;j++)box(0,.948,.969,.807,.026,.053,black,6)
 }else{
  box(0,1.064,-.12,1.193,.536,.807,charcoal,6)
  box(0,1.124,-.534,1.036,.232,.045,eis,6,.12)
  box(0,1.325,-.12,1.294,.093,.935,olive,6)
  box(0,1.021,.613,1.25,art==='funkbus'?.97:.32,.65,slate,6)
  if(art==='funkbus')for(const i of seiten)cyl(i*.551,1.924,.79,.026,1.03,.026,steel,6)
 }
}
function unterbau(k,art,h){
 const m=posten87[art],{box,cyl}=k
 if(m.höhe)return riegel(k,art)
 if(m.mobil)return wagen(k,art)
 if(m.schaden||art==='luftradar'){
  cyl(0,.135,0,1.46,.27,1.46,charcoal,6)
  cyl(0,h*.47,0,art==='luftradar'?.257:.517,h*.86,art==='luftradar'?.257:.517,steel,6)
  cyl(0,h-.369,0,.91,.177,.91,olive,6)
  for(const a of seiten)for(const b of seiten)box(a*.47,.252,b*.47,.177,.6,.21,slate,6,b*.39,0,-a*.39)
  return
 }
 const arzt=art==='lazarett',lager=art==='depot'
 box(0,.122,0,1.44,.235,1.29,slate,6)
 if(arzt){
  box(0,.732,0,1.33,1.017,1.17,paper,6)
  for(const i of seiten){
   box(0,.763,i*.59,.166,.603,.032,red,7)
   box(0,.763,i*.59,.603,.166,.032,red,7)
   box(i*.412,1.258,0,.887,.092,1.31,light,6,0,0,-i*.29)
  }
 }else if(lager){
  for(const i of seiten)for(let j=0;j<3;j++){
   box(i*.335,.389+.315*j,0,.642,.272,1.15,olive,6)
   box(i*.335,.389+.315*j,-.58,.334,.074,.043,gold,6)
   for(const d of seiten)box(i*.335,.511+.315*j,d*.372,.657,.041,.105,steel,6)
  }
 }else{
  box(0,.48,0,1.27,.49,.994,olive,6)
  for(const i of seiten)cyl(i*.463,.92,.365,.122,1.39,.122,steel,6)
  box(0,1.58,.35,1.28,.154,.176,gold,7)
  for(let n=-1;n<=1;n++)box(n*.342,.467,-.51,.22,.07,.04,steel,6)
 }
}
const laenge={m2paar:1.22,m134paar:1.33,mk30:1.68,bofors:1.87,gepard:1.63,stinger:.78,abfangrampe:1.02,jeep:.84,schuetzenpanzer:1.55,flakmobil:1.19}
function oberteil({box,cyl},art,m,rohre,d){
 if(!m.schaden){
  if(art==='luftradar'||art==='funkbus'){
   box(0,0,0,1.42,.562,.12,slate,6,.174)
   for(let j=-3;j<=3;j++)box(j*.19,0,-.086,.131,.432,.042,eis,7,.174)
   cyl(0,-.18,0,.143,.57,.143,steel,6)
  }else if(art==='garage'){
   cyl(0,.05,0,.036,.52,.036,black,6)
   box(0,-.175,0,.23,.132,.162,gold,7)
  }else box(0,0,0,.91,.084,.77,art==='depot'?sand:olive,6)
  return
 }
 const schwer=!!m.spreng
 box(0,0,.079,.731,schwer?.555:.411,.742,olive,6)
 box(-.212,.252,.081,.211,.15,.396,charcoal,6)
 box(-.212,.258,-.124,.161,.093,.026,petrol,12)
 if(m.luft&&!m.lenkung){
  cyl(0,.296,.165,.38,.191,.38,slate,6)
  box(0,.427,.204,.585,.21,.091,eis,6)
 }
 for(const i of rohre){
  if(m.lenkung){
   for(const y of art==='abfangrampe'?[-.17,.17]:[0]){
    cyl(i,y,0,.263,d*1.84,.263,steel,6,R)
    cyl(i,y,-d*.91,.229,.099,.229,black,6,R)
    cyl(i,y,-d*.721,.279,.075,.279,gold,7,R)
   }
  }else{
   const r=schwer?.161:art==='m134paar'?.17:.084
   box(i,0,-.14,r*1.8,r*1.87,.77,slate,6)
   cyl(i,0,-d*.545,r,d*.85,r,black,6,R)
   for(const a of [.54,.95])cyl(i,0,-d*a,r*1.34,.115,r*1.34,steel,6,R)
   if(schwer)for(let j=0;j<3;j++)box(i,0,-d*.93-j*.052,.228,.063,.025,charcoal,6)
  }
 }
}
export function postenbild87(k,t,art,farbe,gruppe){
 const m=posten87[art],h=hoehe87[art]||1.3,d=laenge[art],rotor=art==='m134paar'
 const rohre=m.lenkung?[-.462,.462]:m.luft?[-.44,.44]:rotor||art==='m2paar'?[-.231,.231]:[0]
 const basis=gruppe(()=>unterbau(t,art,h)),tor=art==='schleuse'
 const kopf=!m.höhe&&gruppe(()=>oberteil(t,art,m,rohre,d))
 const lampe=gruppe(()=>t.box(0,0,0,.158,.092,.138,red,12))
 const blitz=d&&gruppe(()=>k.ell(0,0,0,.164,.17,.41,gold,12))
 const rotorgruppen=rotor&&rohre.map(()=>gruppe(()=>{
  for(let j=0;j<6;j++)t.cyl(.093*Math.cos(j*Math.PI/3),.093*Math.sin(j*Math.PI/3),-.888,.037,.945,.037,steel,6,R)
 }))
 const impuls=!d&&gruppe(()=>k.ell(0,0,0,.239,.123,.239,art==='lazarett'?petrol:gold,12))
 return (s,b)=>{
  const u=s.hof,{x,y,z,hp}=ort87(b),zeit=u.zeit,grund=b.grundwinkel||0
  const a=tor?bewegung84(b):d?bewegung86(b):einsatz87(b),dt=a?zeit-a.ab:Infinity
  const aktiv=!!farbe||!!b.rest&&hp!==0&&!ausserBetrieb(u,b)
  const montage=u.montage83,hub=montage?.teil===b?1-(1-clamp((zeit-montage.ab)*2.15,.066,1))**3:1
  const fort=clamp(dt/.52),oben=m.höhe&&!b.rest?.09:tor?.04+.96*(b.offen84?1-fort:fort):1
  basis.visible=true;basis.position.set(x,y,z);basis.scale.y=oben*hub;basis.rotation.y=-grund
  lampe.visible=!farbe&&(!aktiv||!!a?.heiss&&dt<1||b.rest<vorrat86(b)*.2)&&Math.sin(zeit*9)>0
  lampe.position.set(x,y+((m.höhe||h)+.066)*hub*oben,z)
  if(impuls){
   impuls.visible=!farbe&&dt<.48&&!tor
   impuls.position.set(x,y+(m.höhe||h)+.19,z)
   if(a?.ziel)impuls.position.lerp(a.ziel,fort)
   impuls.scale.setScalar(.62+Math.sin(fort*Math.PI))
  }
  if(!kopf)return
  const schuss=d&&!a?.anlauf?clamp(1-dt*10):0,radar=art==='luftradar'||art==='funkbus'
  const yaw=d?b.yaw:grund+(radar&&aktiv?zeit*2.4:0),pitch=d?(aktiv||schuss?b.pitch:-.39):0
  const effekt=d?0:Math.sin(fort*Math.PI)*(art==='garage'?-.36:radar?0:.19)
  kopf.position.set(x-.14*schuss*Math.sin(yaw),y+(h+effekt)*hub,z+.14*schuss*Math.cos(yaw))
  kopf.visible=true;kopf.rotation.set(pitch,-yaw,0,'YXZ')
  if(rotor)for(let i=0;i<2;i++){
   const g=rotorgruppen[i]
   g.visible=true;g.position.copy(kopf.position).addScaledVector(vec(yaw+R,0),rohre[i])
   g.rotation.set(pitch,-yaw,dt<.69?zeit*43:0,'YXZ')
  }
  if(blitz){
   blitz.visible=!farbe&&schuss>0
   blitz.position.copy(kopf.position).addScaledVector(vec(yaw,pitch),d+.12).addScaledVector(vec(yaw+R,0),rohre[b.rest%rohre.length]||0)
   blitz.rotation.copy(kopf.rotation);blitz.scale.setScalar(schuss)
  }
 }
}
