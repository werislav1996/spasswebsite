import {seitlichKlappbar} from './werkstatt-teile.js'
import {xmBogen} from './arms-zufuhr66.js'
import {bewegungen100,pose100,hand100,wechsel100} from './arms-100-pose.js'
// Rein darstellend. Die Marken der aktiven Hand werden in ladespur
// umgerechnet, Einzelpatronen folgen direkt ihren Buchungszeiten.
import {kastenstand85} from './arms-magazin85.js'
import {gesten63,pruefgriff63} from './arms-gesten63.js'
import {magazinweg,wechselgriff} from './arms-ladeblick.js'
import {wechselMarken,einzelhub} from './arms-zeit.js'
import {menge,behalten} from './arms-ladung.js'
import {capacity} from './ausruestung.js'
const ramp=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
const hub=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
const profil={
 s18:[849,-.47,.83,.54],xm25:[512,.66,1.05,-.49],fmg9:[348,-.33,.93,.35],
 svd:[686,.35,.95,-.49],m14ebr:[617,-.41,1.14,.66],g28:[649,-.37,.97,-.53],
 sg550sn:[678,.43,1.04,.79],sks:[608,-.4,.91,-.42],k31:[653,-.36,1.11,.3],
 stgw57:[649,.37,.96,-.63],mp9:[317,-.47,1.03,.48],ksg:[524,.43,1.14,.36],
 g11:[525,-.52,1.12,-.54],sw500:[355,.56,1.13,-.38],pkm:[756,-.55,1.02,-.38],c96:[319,.38,1.05,.43]
}
export function bewegungen63(carry,poses,strikes){
 bewegungen100(carry,poses,strikes)
 for(const [id,[l,r,w,k]] of Object.entries(profil)){
  carry[id]=[l*.19,.16+l*.00046,r]
  const tief=l+(id==='fmg9'||id==='mp9'?122:id==='c96'?56:id==='xm25'?67:0)
  const mitte=id==='xm25'||id==='ksg'?51:id==='fmg9'||id==='mp9'?13:l*.23
  poses[id]=[[mitte,-22,-tief,.13,1.19,.07],[mitte,-16,-tief,-.04,w,k]]
  strikes[id]=[[172,-151,-l*.74,-.15,.39,r*.48],[106,-59,-l*.81-143,.18,1.13,k*.59]]
 }
}
function bahn(a,p,weg,senken){
 if(magazinweg(a,p,weg,senken))return
 const [x,y,z]=a.magHome,{id,side}=a
 const drehen=id==='stgw57'?.21:0
 const haken=drehen*weg
 p.rotation.set(-haken,0,side*.19*senken)
 if(id==='s18')p.position.set(x-224*weg,y-266*senken,z+38*senken)
 else p.position.set(x-side*(id==='pkm'?-97:126)*senken,y-(id==='pkm'?154:126)*weg-221*senken,z+42*senken+102*haken)
}
export function wechsel63(a,g,r,p,zeigen){
 if(a.neu.hundert)return wechsel100(a,g,r,p,zeigen)
 const {side,id,mag,spare}=a,left=side<0,n=left?g.left:g.mag
 const {out,lock,insert}=wechselMarken(id),alt=left?r.initialLeft:r.initial,fest=alt&&!r.fast
 const start=out-.126,ab=fest?out+.085:out,holen=id==='pkm'?.41:out+.103
 const ein=id==='pkm'?insert:lock
 const weit=ramp(p,start,out),weg=ramp(p,out-(fest?.026:.055),ab)
 mag.visible=p<ab||p>=lock
 spare.visible=p>=holen&&p<lock
 // Beim Abwurf bleibt das Magazin an der freien Schachtkante. Nur
 // aufbewahrte Magazine folgen der Hand bis zur Gürteltasche.
 bahn(a,mag,p<lock?weit:0,p<lock&&fest?weg:0)
 if(!fest&&p<lock&&id==='g11')mag.position.x-=78*weit
 const zufuhr=1-ramp(p,holen,ein),bogen=1-ramp(p,holen,ein-.058)
 bahn(a,spare,zufuhr,bogen)
 if(id==='g11'&&g.magazine==='long'){
  // Die lange Kassette vor dem Schwenk aus der vorderen Nut heben.
  for(const teil of [mag,spare]){
   if(!teil.visible)continue
   const weg=teil===mag?(p<lock?weit:0):zufuhr
   const winkel=4*weg*(1-weg)
   teil.position.y+=27*winkel
   teil.rotation.x+=.115*winkel
  }
 }
 if(id==='xm25'){
  if(p<lock)xmBogen(a,g,mag,weit,fest?weg:0)
  if(spare.visible)xmBogen(a,g,spare,zufuhr,bogen)
 }
 zeigen(a.feeder,p<lock?alt:n,g)
 if(spare.visible)zeigen(a.spareFeeder,Math.min(capacity(g),(r.fast?0:behalten(r,left))+menge(g)),g)
}
function oben(a,g,v){
 const {neu:f,id}=a,{reload:r,elapsed:t,rp:p,age}=v
 const streifen=f.streifen
 streifen.visible=false
 kastenstand85(a,g)
 f.kasten.visible=g.magazine==='long'
 if(f.kasten.visible){
  f.fenster.visible=g.mag>0
  f.fenster.children[0].geometry.setDrawRange(0,g.mag*f.fenster.userData.indices)
  a.points.magazine.position.set(-23,-116,f.kasten.position.z)
 }
 if(id==='k31')a.slide.position.z=101*hub(age,.214,.331,.495,.628)
 if(!r?.marks||r.fromCase)return
 const folge=r.marks.filter(m=>m[1]==='insert')
 if(!folge.length)return
 // Nach dem Wegziehen der ersten Ladehilfe kommt die nächste von oben.
 const index=folge[1]&&t>=folge[1][0]-.28?1:0
 const erste=folge[index][0],bis=folge[index+1]?.[0]??Infinity
 const marken=r.marks.filter(m=>m[1]==='shell'&&m[0]>erste&&m[0]<bis)
 if(!marken.length)return
 const n=marken.length,letzte=marken.at(-1)[0]
 const leer=t>=letzte-1e-7,anzahl=marken.filter(m=>m[0]>t+1e-7).length
 a.slide.position.z=(id==='c96'?48:98)*hub(p,.096,.19,.81,.894)
 const hoch=1-ramp(t,erste-.27,erste),ab=ramp(t,letzte,letzte+.32)
 streifen.position.x=-a.side*94*(hoch+ab)
 streifen.position.y=(id==='c96'?32:44)+96*(hoch+ab)
 streifen.rotation.z=a.side*.47*(hoch-ab)
 streifen.visible=t>erste-.28&&t<letzte+.32&&(!leer||n>1)
 f.einzeln.visible=n>1
 // Der Daumen drückt den Stapel in einzelnen Schritten nach unten.
 // Erst auf der Buchungsmarke verschwindet der betreffende Platz.
 const i=n-anzahl,beginn=i?marken[i-1][0]:erste
 const schub=anzahl?ramp(t,beginn,marken[i][0]):0
 f.serie.forEach((q,j)=>{q.visible=j<anzahl;q.position.y=(j-schub)*12})
 f.druck=Math.max(0,anzahl-1-schub)*12
 f.griff=hub(t,erste-.42,erste-.2,letzte+.14,letzte+.41)
}
function fuenf(a,g,v){
 const f=a.neu,{reload:r,elapsed:t,age}=v
 const offen=r?hub(t,.074,.25,r.duration-.32,r.duration-.13):g.akimbo?v.pruefen:0
 f.trommel.position.x=-76*offen
 const von=v.mostRecent?.fromChamber
 const versatz=!r&&von!=null?(g.chamber-von+5)%5*(1-ramp(age,.016,.136)):0
 f.trommel.rotation.z=((r?.chamber??g.chamber)-versatz)*2*Math.PI/5
 f.stift.position.z=32*hub(t,.27,.43,.45,.56)
 f.hahn.rotation.x=.8*hub(age,0,.049,.07,.26)
 const schnell=g.extra==='speedloader'
 f.schnell.visible=schnell
 const naechste=r?.marks?.find(m=>m[1]==='shell'&&m[0]>t+1e-7)
 const rest=naechste?naechste[0]-t:0
 const griff=r?.marks?.reduce((w,[bis,art])=>art==='shell'?Math.max(w,hub(t,bis-.36,bis-.04,bis,bis+.12)):w,0)??0
 a.loader.visible=!!naechste&&rest<.4
 a.loader.rotation.z=f.trommel.rotation.z
 a.loader.position.set(-76-a.side*71*(1-griff),-115*(1-griff),-1+134*(1-griff))
 f.plaetze.forEach(({h,kopf,neu},j)=>{
  const zustand=g.chambers?.[j]??(j<g.mag?'live':j<g.mag+g.spent?'spent':'empty')
  h.visible=zustand!=='empty'
  h.position.z=16+(zustand==='spent'?f.stift.position.z:0)
  kopf.visible=zustand==='live'
  neu.visible=schnell?!!r?.order?.includes(j):j===naechste?.[3]
 })
}
export function pose63(a,g,v){
 if(a.neu.hundert)return pose100(a,g,v)
 const {neu:f,id,body,side}=a,{age,rp:p,reload:r,view,pruefen,elapsed}=v
 if(id==='s18'){
  const weg=62*hub(age,0,.078,.101,.391)*view.amount
  a.returning.position.z=weg;a.flash.position.z+=weg
  if(a.hot.visible)a.hot.position.z+=weg
  if(a.plume.visible)a.plume.position.z+=weg
  body.rotation.x-=.18*view.amount*Math.sin(view.drop*Math.PI)
 }else if(id==='xm25'){
  f.modus.position.x=g.luft?17:-17
  f.led.visible=!!g.mag;f.led.scale.y=Math.max(.001,g.mag/v.cap)
  f.display.rotation.x=.092*pruefen+.052*Math.sin(Math.PI*(v.optic||0))
 }else if(id==='fmg9'){
  const frei=g.schaft!=='none'&&g.muzzle==='standard'&&g.magazine==='standard'&&g.optic==='iron'
  const hub=ramp(view.drop,side<0?.09:.015,side<0?.92:.81)
  if(!g.geklappt&&!view.install&&seitlichKlappbar(g.schaft))a.schulter[g.schaft].rotation.y=side*hub*(frei?2.85:1.18)
  f.buegel.rotation.x=(frei?-.66:-.16)*hub
 }else if(id==='ksg'){
  const k=g.ksg
  f.schalter.position.x=(k.aktiv?18:-18)
  const weg=93*hub(age,.223,.412,.458,.624)
  f.pumpe.position.z=-273+weg;a.slide.position.z=weg
  const griff=a.supports[g.support]
  if(griff)griff.position.z=griff.userData.sitz[2]+weg
  const h=einzelhub(r,elapsed,.33,f.hub??={})
  const einsetzen=(h.erste?1:ramp(h.u,0,.31))*(1-ramp(h.u,.39,.987))
  for(let i=0;i<2;i++){
   const luke=f.luken[i]
   luke.boden.visible=k.rohre[i].length>0
   luke.klappe.rotation.x=r&&i===k.aktiv?-.21*hub(h.u,.57,.94,.94,1):0
  }
  f.patrone.visible=h.aktiv
  f.patrone.position.set((k.aktiv?21:-21)-68*einsetzen,-45-149*einsetzen,77+65*einsetzen)
 }else if(id==='pkm'){
  const m=wechselMarken(id)
  f.deckel.rotation.x=-1.29*hub(p,.085,m.lid,m.belt+.02,m.lock)
  const neu=p>m.insert,weg=hub(p,.197,.273,.537,m.belt)
  f.gurt.position.set(45*weg,34+49*weg,-138)
  const n=!r||p>=m.lock?g.mag:neu?Math.min(v.cap,menge(g)+behalten(r)):r.initial
  f.glieder.forEach((q,j)=>{q.visible=j<n})
  f.gurt.visible=!r||p<m.out||neu
  f.kontakt=f.glieder[Math.min(4,n-1)]
  if(v.leer)a.slide.position.z=95*hub(p,.81,m.boltBack,.91,m.boltForward)
 }else if(id==='g11'){
  // Eine Bewegung für die gesamte hülsenlose Salve. Auch bei ein
  // oder zwei Restpatronen kennt der erste Impuls die echte Länge.
  const {salve}=v
  const weg=salve?view.amount*(8+6*salve.anzahl)*hub(salve.alter,0,salve.spitze,salve.spitze+.012,salve.spitze+.109):0
  a.slide.position.z=weg
  a.lauf.position.z+=weg
  a.flash.position.z+=weg
  if(!r)a.mag.position.z+=weg
  f.knopf.rotation.x=2*Math.PI*(ramp(p,.745,.909)+hub(p,.05,.14,.14,.21)*.24)+.7*pruefen
 }else if(id==='sw500')fuenf(a,g,v)
 else if(id==='g28')f.fang.rotation.z=-.58*(v.leer?1-ramp(p,.802,.864):+!g.mag)
 else if(id==='stgw57'&&v.leer)a.slide.position.z=95*hub(p,.742,.824,.852,.936)
 if(f.streifen){
  oben(a,g,v)
  if(id==='c96'){
   f.hahn.rotation.x=.6*hub(age,0,.06,.067,.24)
   if(g.akimbo){
    a.slide.position.z+=26*pruefen
    f.hahn.rotation.x+=.34*pruefen
   }
   if(g.schaft==='wood'){body.position.z-=68*v.free;body.rotation.y-=side*.28*pruefen}
  }
 }
 gesten63(a,g,v)
}
export function hand63(a,g,v,main,off,track){
 if(a.neu.hundert)return hand100(a,g,v,main,off,track)
 const {id,neu:f}=a,{age,rp:p,reload:r,elapsed:t}=v
 const greifen=(teil,x,y,z,wert)=>{track(off.g,teil,x,y,z,.05,a.side*.26,a.side*.67,wert);off.finger.rotation.x+=.14*hub(wert,.1,.46,.65,.99)}
 if(id==='mp9'&&!g.akimbo&&f.griff.visible&&!v.view.install)track(off.g,f.griff,-12,-8,0,-.07,.12,.08)
 if(a.mag&&r){
  const {lock,out,insert}=wechselMarken(id)
  const alt=a.side<0?r.initialLeft:r.initial
  const halten=!!alt&&!r.fast
  const vor=id==='pkm'?out-.097:.052,holen=id==='pkm'?.41:out+.103
  const weg=hub(p,vor,Math.min(out-.02,vor+.095),out+(halten?.025:-.035),holen)
  const ein=hub(p,out+.034,holen+.043,id==='pkm'?insert:lock+.021,id==='pkm'?.587:lock+.139)
  const [rand,y,z]=a.magHold,x=a.side<0?Math.abs(rand):rand
  if(!wechselgriff(a,r,p,lock,holen,track,off)){
   greifen(a.mag,x,y,z,weg)
   greifen(p<lock?a.spare:a.mag,x,y,z,ein)
  }
  if(id==='pkm'){
   greifen(f.deckel,-38,17,222,Math.max(hub(p,.01,.065,.157,.203),hub(p,.633,.681,.773,.823)))
   if(f.kontakt&&f.gurt.visible)greifen(f.kontakt,-8,9,0,Math.max(hub(p,.148,.212,.252,.312),hub(p,.536,.59,.624,.659)))
   if(v.leer)greifen(a.slide,55,11,-136,hub(p,.783,.854,.931,.997))
  }
  if(id==='g11')greifen(f.knopf,-13,0,14,hub(p,.71,.792,.913,.992))
  if(v.leer&&id==='stgw57')greifen(a.slide,59,12,-204,hub(p,.702,.755,.913,.993))
  if(v.leer&&id==='g28')greifen(f.fang,-9,-9,1,hub(p,.708,.799,.865,.961))
 }else if(f.streifen){
  if(r)greifen(f.streifen,-a.side*31,21+(f.druck||0),1,f.griff??0)
  if(id==='k31')track(main.g,a.slide,48,12,-16,.02,.16,-.07,r?Math.max(hub(p,.012,.083,.189,.276),hub(p,.721,.799,.89,.987)):hub(age,.093,.213,.631,.778))
 }else if(id==='ksg'){
  if(!a.supports[g.support])track(off.g,f.pumpe,-23,-32,0,.036,.15,1.24)
  // Seitlich am Patronenboden greifen, damit die aktive Ladeklappe
  // und die Mitte der Patrone bei beiden Röhren sichtbar bleiben.
  if(r)track(off.g,f.patrone,-19,-27,22,.063,.16,-.27,hub(t,.06,.33,r.duration-.29,r.duration))
 }else if(id==='sw500'&&r){
  greifen(f.trommel,-a.side*24,-22,9,hub(t,.02,.18,r.duration-.2,r.duration))
  const h=r.marks?.filter(m=>m[1]==='shell').reduce((w,[bis])=>Math.max(w,hub(t,bis-.45,bis-.26,bis-.03,bis+.138)),0)
  if(h)greifen(a.loader,-a.side*19,-4,8,h)
 }
 if(v.leer&&!g.akimbo&&a.mag&&['svd','m14ebr','xm25','s18','sg550sn','fmg9','mp9'].includes(id)){
  const druck=hub(p,.706,.781,.862,.978)
  if(id==='xm25'||id==='fmg9'||id==='mp9')track(off.g,a.slide,-12,37,-70,.11,.22,1.12,druck)
  else track(main.g,a.slide,54,14,-70,.09,.15,-.15,druck)
 }
 pruefgriff63(a,g,v,main,off,track)
}
