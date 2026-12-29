import {pose136,hand136,gurt136} from './arms-136-pose.js'
import {pose142,hand142} from './arms-142-pose.js'
import {pose138,hand138} from './arms-138-pose.js'
import {pose128,hand128,wechselSnake} from './arms-128-pose.js'
import {pose120,hand120} from './arms-120.js'
import {pose112,hand112} from './arms-112-pose.js'
import {kitStufe} from './werkstatt-kits.js'
import {wechselMarken} from './arms-zeit.js'
import {menge,behalten} from './arms-ladung.js'
import {capacity,istTrommel} from './ausruestung.js'
import {pruefung63} from './arsenal63-profile.js'

import {modell100} from './arms-100-daten.js'
import {arsenal100} from './arsenal100-profile.js'
import {ist29a} from './werkstatt-29a.js'
export function bewegungen100(carry,poses,strikes){
 for(const [id,{front,hand}] of Object.entries(modell100)){
  const {gun:{kick,reach},art}=arsenal100[id]
  const d=front*.74+(hand<30?128:211)
  carry[id]=[48+.11*front,.15+reach*.29,.24+kick*.019]
  const mitte=front*.32-(hand<30?0:53)
  // Zuführungen auf dem Gehäuse von oben, die Ladeöffnung von
  // Röhrenflinten von unten zeigen. Das Paar hat seine eigene Folge.
  const oben=['belt','pan','top','clip','strip'].includes(art)
  const hinten=['cassette','bullpup','bolt'].includes(art)||id==='hs10'
  const unten=art==='tube'||art==='pump'
  const roll=oben?-.46:unten?.68:art==='cylinder'?-.28:.29+kick*.013
  const neigung=oben?-.19:unten?.19:-.04
  poses[id]=[[mitte,-24,-d,.12,1.23,.09],
   [hinten?mitte-73:mitte,oben?-37:-17,-d,neigung,hinten?1.32:1,roll]]
  const reichweite=front*.77+(hand<30?132:226)
  strikes[id]=[[171,-152,-reichweite*.74,-.17,.4,.33],[107,-64,-reichweite*.82-142,.18,1.14,.29]]
 }
}

const T=globalThis.THREE,pi=Math.PI
const rampe=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
const hub=(t,a,b,c,d)=>rampe(t,a,b)*(1-rampe(t,c,d))
const hand=a=>a.side<0?'L':'R'
const anzahl=(a,g)=>a.side<0?g.left:g.mag
const alt=(a,r)=>a.side<0?r.initialLeft:r.initial
const kippwinkel={ppsh:.19,stg44:.31,an94:.23,vz61:.18,fal:.33,bren:.24,chauchat:.36}
const aufwärts=art=>['pan','top','clip'].includes(art)
const hebelweg=new T.Vector3(),drehpunkt=new T.Vector3(),greifen=new T.Vector3()

// Obenliegende Magazine müssen erst über den Rand, die Kassette beim
// SIX12 dagegen auf der linken Seite aus dem hinteren Rahmen heraus.
export function wechsel100(a,g,r,p,zeigen){
 const {id,side,mag,spare,magHome}=a,{art}=arsenal100[id]
 if(id==='snake'&&r.seiten128)return wechselSnake(a,g,r,p,zeigen)
 const {out,insert,lock}=wechselMarken(id)
 const gurt=art==='belt',clip=art==='clip',oben=aufwärts(art)
 const vor=alt(a,r),behalt=!!vor&&!r.fast
 const holen=gurt?.398:clip?.357:out+.102,sitz=gurt?insert:lock
 const frei=behalt?Math.min(out+.082,holen):out
 const kassette=art==='cassette',teller=art==='pan',griff=magHome[1]<-85
 const heck=magHome===a.magHinten||art==='bolt'||art==='bullpup'
 const schwer=gurt||teller||istTrommel(g.magazine)||art==='curved'
 // Die breite Trommel der Thompson bleibt mit der Hand hinter dem
 // Vordergriff. Das gerade Magazin kann dicht am Gehäuse vorbeigleiten.
 const vorgriff=id==='thompson'&&(g.magazine==='drum'||g.magazine==='speiche80')&&(g.support==='vertical'&&ist29a(g.gehaeuse)||kitStufe(g)&&g.support!=='none')
 // Erst in Schachtrichtung lösen. Die Hand schwenkt erst nach dem
 // Freikommen seitlich aus und richtet den Ersatz vor dem Sitz gerade aus.
 const bewegen=(q,weg,tasche)=>{
  const [x,y,z]=magHome
  if(id==='fg42'){
   q.position.set(x-142*weg-61*tasche,y-232*tasche,z+47*tasche)
   q.rotation.set(0,-.22*tasche,.39*tasche)
   return
  }
  const sichel=id==='bren'&&g.magazine==='curve'
  const spindel=id==='calico'&&g.magazine==='extra'
  const h=sichel?143:spindel?127:art==='top'?113:teller?(g.magazine==='light'?68:86):clip?104:gurt?127:griff?102:117
  const hak=(sichel?.42:g.magazine==='bogen75'?.44:kippwinkel[id]||0)*(heck?.44:1)
  const zurueck=q===spare
  const bogen=hub(weg,.14,.64,.7,1)*(zurueck?1:.72)
  const quer=heck?8:kassette?16:vorgriff?85:schwer?51:griff?12:24
  const neigung=oben?1:-1
  q.position.set(x-(kassette?134:0)*weg-side*(132*tasche+quer*bogen),
   y+(kassette?0:neigung*h)*weg+(oben?156:heck?-128:-225)*tasche+(kassette?-21:neigung*8)*bogen,
   z+54*tasche+(art==='bolt'||art==='bullpup'?43:hak*124)*weg+(vorgriff?27:(zurueck?-1:1)*(heck?4:griff?11:24))*bogen)
  q.rotation.set(hak*neigung*weg+(griff?.13:teller?-.05:0)*bogen,
   side*((oben?.44*tasche:0)+(kassette?0:schwer?.18:.09)*bogen),
   side*(.22*tasche+(spindel?.32:heck?.026:oben?-.11:griff?.07:.15)*bogen))
 }
 const nehmen=rampe(p,out-.085,out)
 mag.visible=p<frei||p>=sitz
 spare.visible=p>=holen&&p<sitz
 bewegen(mag,p<sitz?nehmen:0,p<sitz&&behalt?rampe(p,out,frei):0)
 // Am Einsetzgeräusch trifft der Magazinkopf auf den Rand. Die letzte
 // Strecke bis zum Einrasten ist kürzer als der Weg aus der Tasche.
 const rand=gurt?sitz-.038:insert,rest=griff?.35:teller?.17:kassette?.21:heck?.18:.26
 const zufuhr=(1-rest)*rampe(p,holen,rand)+rest*rampe(p,rand,sitz)
 bewegen(spare,1-zufuhr,1-rampe(p,holen,heck?rand-.034:rand))
 const ziel=Math.min(capacity(g),(r.fast?0:behalten(r,side<0))+menge(g))
 zeigen(a.feeder,p>=lock?anzahl(a,g):p>=sitz?ziel:vor,g)
 if(spare.visible)zeigen(a.spareFeeder,ziel,g)
 const f=a.neu
 f.ziel=p<holen||p>=sitz?mag:spare
 const ab=gurt?.215:id==='g3'&&r.empty?.192:clip?.142:.049
 // Beim Verstauen und Holen liegen beide Magazine am selben Übergabepunkt.
 // Beim Abwurf bleibt das leere Modell am Auswurfpunkt. Nur die Hand
 // wechselt danach zur bereits vorbereiteten Ersatzgruppe.
 f.greifen=hub(p,ab,Math.min(ab+.098,out-.02),sitz+.012,sitz+(gurt?.058:.106))
 f.holen=!behalt&&p<holen?rampe(p,out,holen):0
 if(clip&&!vor&&p<holen){
  mag.visible=false
  f.ziel=spare
  f.greifen=rampe(p,holen-.124,holen)
  f.holen=0
 }
}

function einzeln(a,g,v){
 const {id,neu:f,side}=a,{reload:r,rp:p,elapsed:t,cap}=v
 const walze=!!f.walze
 f.patrone.visible=false
 const rest=anzahl(a,g),leer=side<0?g.leftSpent:g.spent
 const geteilt=r?.hands?.length||1,dauer=(r?.duration||0)/geteilt
 const start=r?.hands?.indexOf(hand(a))>0?dauer:0
 const offen=r?hub(t,0,.26,dauer-.25,dauer-.04):v.test
 const vor=walze?.41:.28
 let von=vor,bis=null,erste
 if(r?.marks)for(const [zeit,art,h='R'] of r.marks){
  if(art!=='shell'||h!==hand(a))continue
  erste??=zeit-start
  if(zeit-start>t+1e-7){bis=zeit-start;break}
  von=zeit-start
 }
 const u=bis==null?0:rampe(t,von,bis)
 const weg=bis==null?0:hub(u,0,.25,.33,1)
 const aktiv=r?hub(t,.06,vor,dauer-.25,dauer):0
 let x=0,y=-39,z=id==='hs10'?79:-117
 if(walze){
  const breit=id==='striker',aus=id==='rhino'?58:0
  f.walze.position.x=-aus*offen
  const drehen=rampe(v.age,.019,.18),halb=2*pi/cap
  const hubwinkel=hub(v.u,.32,.48,.51,.67)*v.weight
  if(breit){
   // Die offene Kammer liegt links hinter der Klappe. Erst nach dem
   // Einsetzen weiterdrehen, damit die Hülse nicht seitlich wegrutscht.
   const fenster=g.magazine==='fenster75',korb=g.magazine==='korb80'
   f.offen75.visible=fenster
   f.korb80.visible=korb
   if(fenster||korb){
    f.aussen46.visible=false
    // Im offenen 4.6-Rahmen ersetzt die Fenstertrommel den inneren
    // Metallkäfig. Die Spannbänder der zweiten Schale bleiben montiert.
    if(g.gehaeuse==='freilauf46'&&a.rahmenAktiv.gelenkTeil)a.rahmenAktiv.gelenkTeil.visible=false
    for(const [i,h] of (korb?f.huelsen80:f.huelsen75).entries())h.visible=i<rest
   }
   const rast=erste!=null&&t>=erste?1-rampe(t-von,0,.109):0
   const schuss=v.mostRecent?1-drehen:0
   f.walze.rotation.z=halb*(rest-cap+3+schuss-rast+hubwinkel)
   const spannen=r?hub(t,.06,.26,.32,.47):hubwinkel
   f.schluessel.rotation.z=-.57*spannen+.09*schuss
   f.klappe.rotation.y=-1.56*offen
   // Ein Hub pro Zahn. In Raststellung bleibt die Klinke am Zahnfuss.
   f.klinke66.rotation.z=-.13*(1-Math.cos(12*f.walze.rotation.z))
   a.body.rotation.z+=side*(.21*v.loading-.24*hubwinkel)*v.view.amount
   a.body.rotation.y+=side*.26*hubwinkel*v.view.amount
  }else{
   f.walze.rotation.z=halb*((cap-rest)-(v.mostRecent&&!v.mostRecent.last?1-drehen:0)-u+hubwinkel*1.7)
   f.klappe.rotation.y=-1.29*offen
  }
  for(const [j,k] of f.kammern.entries()){
   k.visible=j<rest+leer
   k.position.z=(breit?50.5:31.5)+(j<rest?0:11*hub(t,.198,.31,.31,.43))
  }
  if(f.hahn)f.hahn.rotation.x=-.71*hub(v.age,0,.043,.067,.18)-.39*offen
  x=f.walze.position.x-(breit?47:17)
  y=breit?0:3;z=breit?-104:-12
 }else{
  f.klappe.rotation.x=.49*offen+.19*hub(u,.65,.91,.93,1)
  f.verlaengert.visible=g.magazine==='long'
  if(id==='w1887'){x=-9;y=37;z=-98}
  else if(v.leer&&erste!=null&&id!=='hs10'){
   // Erst beim Zurückziehen wechselt die Hand vom Auswurffenster
   // zur unteren Ladeöffnung. Die erste Buchung bleibt am Fenster.
   const wechsel=rampe(t,erste,erste+.118)
   x=31*(1-wechsel);y=14-53*wechsel;z=-89-28*wechsel
  }
 }
 f.patrone.visible=bis!=null&&u>=.25
 // Vor dem Mund der Striker-Kammer führt die Hand das letzte
 // Stück entlang der Achse. Der Patronenboden schliesst bündig ab.
 const achse=id==='striker'
 const seitlich=achse?rampe(weg,.43,1):weg
 f.patrone.position.set(x-side*82*seitlich,y-155*seitlich,z+(achse?164:94)*weg)
 f.patrone.rotation.x=.28*seitlich
 v.einsatz=aktiv
 v.druck=hub(u,.65,.92,.946,1)
 a.body.rotation.z+=side*(id==='hs10'?-.66:id==='w1887'?-.94:.23)*v.loading
 if(id==='hs10')a.body.rotation.y-=side*1.35*v.loading
}

// Der Rahmen dreht um den Griff, die Hand selbst folgt nur dem Handgelenk.
// Die Mündung schwenkt dabei vor der Kamera und geht nie durch das Auge.
function wirbel(a,v,winkel){
 const {body:b}=a
 if(!winkel)return
 const u=.5-.5*Math.cos(winkel)
 drehpunkt.set(0,-51,-15).applyQuaternion(b.quaternion)
 b.rotation.x+=winkel
 hebelweg.set(0,-51,-15).applyQuaternion(b.quaternion)
 b.position.add(drehpunkt).sub(hebelweg)
 b.position.z-=Math.max(70,a.front+80+b.position.z)*u
 b.position.y+=46*u
 v.wirbel=winkel
}
function repetieren(a,g,v,art){
 const {id,body,slide,neu:f}=a,{age,rp:p,reload:r,view}=v
 const u=age/(v.mostRecent?.rate||v.rate)
 const leer=v.leer?hub(p,.716,.811,.842,.919):0
 const test=v.test
 if(art==='lever'){
  const zyklus=hub(u,.28,.478,.55,.8)
  const hebel=Math.max(zyklus,v.loading,.53*test)
  f.hebel.rotation.x=.86*hebel
  f.hebel.scale.z=g.gehaeuse==='langrahmen'?1.27:1
  f.hahn.rotation.x=-.63*hebel
  slide.position.z=68*hebel
  if(g.akimbo&&!view.reduced&&view.amount>.5){
   if(u<.846)wirbel(a,v,2*pi*rampe(u,.186,.846))
  }else body.rotation.x-=.17*zyklus*view.amount
 }else if(art==='pump'){
  const hubweg=99*Math.max(hub(u,.28,.49,.51,.78),leer,test*.325)
  f.pumpe.position.z=-modell100[id].hand+hubweg
  f.pumpe.scale.z=g.gehaeuse==='kurzrahmen'?.73:g.gehaeuse==='langrahmen'?1.12:1
  if(f.schlaufe){
   const zug=hubweg/99
   f.schlaufe.scale.y=1-.09*zug
   f.schlaufe.rotation.x=.086*zug*(1-2*rampe(u,.46,.58))
  }
  slide.position.z=hubweg
  if(f.hahn)f.hahn.rotation.x=-hubweg*.007
  if(id==='shockwave'&&g.akimbo){
   // Einhändiger Schwung um den Pistolengriff. Das Gehäuse führt den
   // Pumpgriff in zwei Takten, die andere Hand bleibt an ihrem Exemplar.
   const aus=hub(u,.19,.45,.51,.81)*view.amount
   const ein=hub(u,.49,.72,.78,.96)*view.amount
   body.position.z+=-74*aus+24*ein
   body.position.y+=41*aus-11*ein
   body.position.x+=a.side*16*aus
   body.rotation.x+=.19*aus-.11*ein
   body.rotation.z+=a.side*(.36*aus-.095*ein)
   v.pumpgriff=aus
  }else body.rotation.x-=.13*view.amount*hubweg/99
 }else if(art==='manual'||art==='strip'||art==='bolt'){
  const drehen=hub(u,.08,.18,.68,.9)
  const weg=hub(u,.18,.38,.46,.68)
  const laden=art==='strip'?hub(p,.08,.19,.74,.88):leer
  slide.position.z=(art==='bolt'?122:art==='manual'?43:98)*Math.max(weg,laden,test*.48)
  slide.rotation.z=.92*Math.max(drehen,laden,test)
  v.repetier=Math.max(hub(u,.024,.126,.855,.98),hub(p,.702,.773,.92,.99)*+!!v.leer,test)
  if(id==='vp9'&&g.akimbo){
   // Die aktive Hand kippt nach aussen, während der Verschluss läuft.
   body.position.z-=36*weg*view.amount
   body.rotation.z+=a.side*.29*drehen*view.amount
  }else body.rotation.z+=.12*drehen*view.amount
  body.rotation.x-=.18*drehen*view.amount
 }else if(id==='g3'){
  if(v.leer){
   slide.position.z=104*hub(p,.091,.18,.84,.907)
   slide.rotation.z=-.39*hub(p,.15,.181,.81,.845)
   f.zug.position.z=f.ruhelage
  }else{
   // Der Ladegriff bleibt beim Schuss vorn. Nur die Hand nimmt ihn
   // beim Prüfen oder Durchladen mit dem Verschluss nach hinten.
   slide.position.z=Math.max(slide.position.z,41*test)
   f.zug.position.z=f.ruhelage-slide.position.z+41*test
   slide.rotation.z=0
  }
 }else if(id==='p08'){
  const winkel=Math.acos(1-Math.min(1,slide.position.z/68+.13*test))
  f.knie.rotation.x=winkel
  f.gelenk.rotation.x=-2*winkel
 }else if(id==='garand'){
  if(r)slide.position.z=78*hub(p,.03,.18,.74,.82)
  else if(g.mag)slide.position.z=Math.max(slide.position.z,43*test)
  const flug=age-.062
  f.clip.visible=!!v.mostRecent?.last&&!v.mostRecent.under&&flug>=0&&flug<.7
  f.clip.position.set(-96*flug,41+1240*flug-1950*flug*flug,-126+203*flug)
  f.clip.rotation.set(flug*9,flug*11,flug*7)
 }else if(art!=='cylinder'){
  const schlitten=art==='pistol'||id==='benelli'
  // Eine Magazinprüfung zieht keinen zweiten, unberührten Verschluss.
  if(!schlitten)slide.position.z=Math.max(slide.position.z,67*leer)
  if(f.hahn)f.hahn.rotation.x=-.49*hub(age,0,.034,.067,.13)
 }
 if(id==='an94'){
  const weg=21*hub(age,0,.037,.046,.122)
  if(a.rahmenAktiv?.schieber85)a.rahmenAktiv.schieber85.position.z=weg
  f.rolle.position.z=weg;a.lauf.position.z+=weg;a.flash.position.z+=weg
  // laufBild setzt die Aufnahmen vor jedem Bild wieder auf das Gewinde.
  // Auch während der Salve müssen Aufsatz und Effekt am Lauf bleiben.
  if(a.aufsatz?.visible)a.aufsatz.position.z+=weg
  a.points.barrel.position.z+=weg
  a.points.muzzle.position.z+=weg
  a.points.silencer.position.z+=weg
  if(a.hot.visible)a.hot.position.z+=weg
  if(a.plume.visible)a.plume.position.z+=weg
 }
}
function streifen(a,v){
 const {neu:f}=a,{reload:r,elapsed:t}=v
 f.streifen.visible=false
 if(!r?.marks)return
 const marken=r.marks.filter(m=>m[1]==='shell')
 if(!marken.length)return
 const anfang=r.marks.find(m=>m[1]==='insert')[0],ende=marken.at(-1)[0]
 const oben=1-rampe(t,anfang-.31,anfang)+rampe(t,ende,ende+.31)
 f.streifen.position.set(-132*oben,41+141*oben,-111)
 f.streifen.rotation.z=.46*oben
 f.streifen.visible=t>anfang-.31&&t<ende+.31
 const n=marken.filter(m=>m[0]>t+1e-7).length
 const i=marken.length-n
 const schub=n?rampe(t,i?marken[i-1][0]:anfang,marken[i][0]):0
 f.serie.forEach((q,j)=>{q.visible=j<n;q.position.y=(j-schub)*12})
 v.druck=schub
 v.stapel=(n-schub)*12
 v.einsatz=hub(t,anfang-.43,anfang-.25,ende+.11,ende+.39)
}
function gurt(a,g,v){
 const {id,neu:f}=a,{test,rp:p,reload:r,age}=v
 const m=wechselMarken(id)
 f.deckel.rotation.x=-1.27*Math.max(hub(p,.066,m.lid,m.belt+.022,m.lock),test*.73)
 const ein=p>=m.insert,weg=hub(p,.196,.27,.53,m.belt)
 f.gurt.position.x=-51*weg+13*hub(age,.014,.044,.053,.086)
 f.gurt.position.y=28+47*weg+test*9
 const n=!r||p>=m.lock?g.mag:ein?Math.min(v.cap,menge(g)+behalten(r)):r.initial
 f.glieder.forEach((q,j)=>{q.visible=j<n})
 f.gurt.visible=!r||p<m.out||ein
 if(id==='m2')gurt136(f,v,weg)
 v.glied=f.glieder[Math.min(4,n-1)]
 if(v.leer)a.slide.position.z=88*hub(p,.81,m.boltBack,.903,m.boltForward)
}
// Lastwechsel um die Prüfmarken. Alle Wege sind aus der aktuellen
// Phase berechnet, auch wenn die Werkbank direkt in eine Geste springt.
function pruefbewegung(a,g,v,art,ab,bis){
 const {id,mag,body,side,neu:f}=a,{test,u,weight,rp:p,reload:r}=v
 const einzeln=!g.akimbo&&!r
 const ziehen=einzeln&&mag&&!['p08','g3','vp9','m95','intervention','tomahawk'].includes(id)&&art!=='belt'&&art!=='clip'
 if(f.raste){
  const m=wechselMarken(id),sitz=art==='belt'?m.insert:m.lock
  const frei=r&&!r.fromCase?Math.max(hub(p,m.out-.142,m.out-.093,m.out-.043,m.out),
   .62*hub(p,sitz-.062,sitz-.024,sitz-.015,sitz)):ziehen?weight*hub(u,ab-.16,ab-.105,ab-.036,ab+.012):0
  f.raste.rotation.x=.41*frei
 }
 if(!einzeln||!weight)return
 const blick=test*rampe(u,ab,bis-.108)
 const druck=weight*hub(u,bis-.058,bis,bis+.012,bis+.083)
 const oben=aufwärts(art)||art==='belt'||art==='strip'
 const seitlich=art==='cassette'||art==='cylinder'
 const griff=modell100[id].hand<30
 const winkel=oben?-.14:seitlich?-.23:griff?.21:art==='pump'?.18:.11
 const kraft=v.view.amount
 body.rotation.z+=side*winkel*(blick-.26*druck)*kraft
 body.rotation.x+=(oben?-.057:.047)*(test-.45*druck)*kraft
 body.position.y+=(oben?-1:1)*(8*blick+3*druck)*kraft
 if(!ziehen)return
 // Die Teller werden vom Zapfen gehoben, die SIX12 gleitet quer,
 // ein Kippmagazin bleibt beim Vorzeigen an der vorderen Kante.
 const kipp=a.neu.neu112&&g.magazine==='curve'?.27:kippwinkel[id]||0
 if(id==='fg42'){
  mag.position.x-=(g.magazine==='curve'?66:48)*test
  mag.rotation.y+=kipp*blick
  mag.rotation.z+=.16*blick
 }else if(art==='cassette'){
  mag.position.x-=(g.magazine==='wabe80'?92:g.magazine==='stern75'?83:68)*test
  mag.rotation.y+=(g.magazine==='wabe80'?.37:g.magazine==='stern75'?.31:.13)*blick
 }else if(art==='pan'){
  mag.position.y+=31*test
  mag.rotation.z-=.096*blick
 }else if(art==='top'){
  mag.position.y+=38*test
  mag.rotation.x+=kipp*test*.55
  if(id==='calico')mag.rotation.z+=(g.magazine==='extra'?-.64:g.magazine==='clear'?.55:.19)*blick
 }else{
  const schwer=istTrommel(g.magazine)
  const hub=a.neu.neu112&&g.magazine==='stick'?49:griff?26:schwer?29:art==='curved'?21:37
  mag.position.y-=hub*test
  mag.position.z+=kipp*58*test
  mag.rotation.x-=(kipp*.68+(griff?.082:0))*test
  mag.rotation.z+=side*(schwer?.033:.07)*blick
 }
}

export function pose100(a,g,v){
 const {id,neu:f,side,body,mag}=a,{art}=arsenal100[id]
 const {rp:p,reload:r,u,weight,age}=v
 const [, [hin],[ab],[bis],[zurueck]]=pruefung63[id]
 v.test=r?0:g.akimbo?weight*hub(u,side<0?.39:.11,side<0?.49:.22,side<0?.67:.34,side<0?.76:.45):
  weight*hub(u,ab-.111,ab,bis-.108,bis)
 v.fassen=r||g.akimbo?0:weight*hub(u,hin,ab-.073,bis+.026,zurueck)
 body.rotation.z+=side*.17*v.test*v.view.amount
 if(f.heck)body.position.z-=Math.max(0,f.heck-150)*(v.free*.48+v.aim*.78)
 if(f.serie142){
  if(art==='belt')gurt(a,g,v)
  // Nur der jeweilige Riegel bewegt sich bei der Geräteprüfung.
  // Ein voller Tank darf sich dabei nicht vom Anschluss lösen.
  return pose142(a,g,v)
 }
 if(f.serie138)pose138(a,g,v)
 else if(f.serie136)pose136(a,g,v)
 else if(f.serie128)pose128(a,g,v,wirbel)
 else if(f.spezial)pose120(a,g,v)
 else if(f.neu112)pose112(a,g,v)
 else{
  if(f.patrone)einzeln(a,g,v)
  if(f.streifen)streifen(a,v)
  repetieren(a,g,v,art)
 }
 // Bei der Paarinspektion jeweils nur die gerade angehobene Hand drehen.
 if(g.akimbo&&weight===1&&!v.view.reduced&&v.view.amount>.5&&!v.wirbel&&(id==='w1887'||id==='saa')){
  const winkel=rampe(u,side<0?.42:.11,side<0?.76:.45)
  if(winkel>0&&winkel<1)wirbel(a,v,2*pi*winkel)
 }
 if(art==='belt')gurt(a,g,v)
 if(art==='top'){
  const senken=hub(p,.079,.25,.67,.91)*v.view.amount
  body.position.y-=48*senken
  body.position.z-=34*senken
 }
 pruefbewegung(a,g,v,art,ab,bis)
 if(mag){
  // Der Griff am Rundmagazin folgt der Entnahme und Neigung.
  // Die Schaltbewegung pro Schuss dreht nur den Magazinkörper.
  if(f.rand){
   f.rand.position.copy(mag.position)
   f.rand.quaternion.copy(mag.quaternion)
  }
  if(art==='pan'){
   const d=2*pi/v.cap
   mag.rotateY(d*(v.cap-g.mag-(v.mostRecent?1-rampe(age,.008,.082):0)))
  }else if(art==='cassette'){
   // In den offenen Kassetten dreht nur der Körper. Die verbleibenden
   // Patronen liegen ab der aktiven Kammer, der Ersatz beginnt bei null.
   if(g.magazine==='stern75'||g.magazine==='wabe80'){
    const {round,rounds}=a.feeder[g.magazine]
    const u=g.spent*pi/3
    rounds.rotation.z=-u
    round.position.set(35*Math.sin(u),35*Math.cos(u),38)
   }
   mag.rotation.z+=pi/3*(g.spent-(v.mostRecent&&!v.mostRecent.last?1-rampe(age,.023,.18):0))
  }
  if(art==='clip')mag.visible=mag.visible&&(g.mag>0||!!r&&r.initial&&p<.34)
 }
}
// Beim Handwechsel dreht sich die Waffe um den Finger. Das Handgelenk
// bleibt am Unterarm und wird nicht um eine volle Umdrehung verdreht.
export function hauptgriff100(a,v,main,track){
 if(!v.wirbel)return
 const winkel=v.wirbel
 greifen.set(a.side*3,-15,23).applyAxisAngle(achse,-winkel).add(anker)
 track(main.g,a.body,greifen.x,greifen.y,greifen.z,-.13-winkel,0,0)
 main.finger.rotation.y=-.28
}
const achse=new T.Vector3(1,0,0),anker=new T.Vector3(0,-51,-15)
export function hand100(a,g,v,main,off,track){
 const {neu:f,side,id,mag}=a,{art}=arsenal100[id],{rp:p,reload:r}=v
 const folgen=(teil,x,y,z,u,roll=.58,h=off)=>track(h.g,teil,x,y,z,.063,.21,roll,u)
 if(f.serie142)return hand142(a,g,v,folgen,main,off,track)
 if(f.serie138&&hand138(a,g,v,folgen,off,track))return
 if(f.serie136&&hand136(a,g,v,folgen,main,off,track))return
 if(f.serie128&&hand128(a,g,v,folgen,main,track))return
 if(f.spezial)hand120(a,v,folgen)
 if(f.neu112&&f.patrone)return hand112(a,g,v,folgen,main)
 if(f.hebel&&!g.akimbo){
  // Der Bügel führt die Finger mit. In der geschlossenen Stellung
  // fällt das Griffgelenk wieder auf die normale Griffachse.
  track(main.g,f.hebel,3,-53,77/f.hebel.scale.z,-.13,0,0)
 }
 if(f.pumpe&&g.support==='none')folgen(f.pumpe,-side*21,-24,0,g.akimbo?v.loading:1,1.26)
 if(id==='striker'&&g.support==='none')folgen(a.body,-17,-83,-267,1,.18)
 if(f.patrone){
  if(r)folgen(f.patrone,-13*side,-24,13,v.einsatz,-.19)
  if(v.fassen&&!f.pumpe){
   if(id==='striker')folgen(f.klappe,-9,-22,12,v.fassen,.24)
   else if(f.walze)folgen(a.body,f.walze.position.x-21,-15,f.walze.position.z+11,v.fassen)
   else folgen(f.klappe,-21,-15,11,v.fassen)
  }
 }
 if(f.streifen&&r)folgen(f.streifen,-26,17+(v.stapel||0),3,v.einsatz)
 if(v.repetier){
  if(id==='vp9')folgen(a.slide,-side*14,19,34,v.repetier,1.31)
  else folgen(f.zug,4,0,0,v.repetier,-.17,main)
 }
 if(mag){
  if(r&&!r.fromCase){
   const winkel=aufwärts(art)?.13:art==='cassette'?.32:.69
   // Am linken Exemplar fasst die rechte Hand den nahen Trommelrand.
   const [x,y,z]=a.magHold,rand=side<0?Math.abs(x):x
   folgen(f.ziel===mag&&f.rand?f.rand:f.ziel,rand,y,z,f.greifen,winkel)
   if(f.holen)folgen(a.spare,rand,y,z,f.holen,winkel)
   if(v.leer&&id==='g3'){
    const schlag=hub(p,.704,.823,.84,.95)
    folgen(f.zug,-11,31*(1-rampe(p,.76,.839)),0,Math.max(schlag,hub(p,.012,.091,.18,.243)),1.04)
   }else if(v.leer&&art==='pistol')main.thumb.rotation.z-=.71*hub(p,.74,.802,.847,.921)
   else if(v.leer&&f.zug&&art!=='bolt'&&art!=='belt')folgen(f.zug,-4,5,0,hub(p,.699,.787,.861,.987))
  }else if(v.fassen&&art!=='belt'&&art!=='manual'){
   if(id==='p08')folgen(f.knie,6,-51,-35,v.fassen,.15)
   else if(id==='g3')folgen(f.zug,-8,3,0,v.fassen,1.04)
   else if(art==='clip'||art==='bolt')folgen(f.zug,1,3,4,v.fassen,.12,main)
   else folgen(f.rand||mag,...a.magHold,v.fassen,aufwärts(art)?.13:art==='cassette'?.32:.58)
  }
 }
 if(art==='belt'){
  const pruefen=v.glied?v.fassen*hub(v.u,.356,.465,.537,.65):0
  folgen(f.deckel,-31,14,216,Math.max(v.fassen,hub(p,.018,.095,.164,.207),hub(p,.629,.684,.766,.821)))
  if(v.glied&&f.gurt.visible)folgen(v.glied,-9,7,0,Math.max(pruefen,hub(p,.166,.209,.26,.331),hub(p,.533,.586,.627,.684)))
  if(v.leer)folgen(f.zug,2,5,0,hub(p,.801,.865,.944,.99))
 }
}
