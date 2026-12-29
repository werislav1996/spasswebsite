import {finger94} from './arms-magazin94.js'
import {griff91} from './arms-griff91.js'
import {nachgriff86,druck86} from './arms-nachgriff86.js'
import {einschiebbar} from './werkstatt-teile.js'
import {join} from './arms-mesh.js'
import {imHeck} from './arms-rahmen.js'
import {usasTrommel,istTrommel} from './ausruestung.js'
import {wechselMarken} from './arms-zeit.js'
import {finger136} from './arms-136-pose.js'
import {finger142} from './arms-142-pose.js'
import {finger65} from './arms-handlauf65.js'
import {rahmenhand60} from './arms-rahmenpose60.js'

const ramp=(t,a,b)=>{
 const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
 return x*x*(3-2*x)
}
const puls=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))

// Drehen um den bereits gesetzten Griffpunkt. Der Magazinsitz bleibt
// dabei auch am Ende des Hubs und beim Rückwärtsspulen unverändert.
function umgreifen(a,v,off,m){
 const {rp:p,reload:r,view}=v
 const kraft=view.amount
 if(!kraft||view.install||view.menu||view.strike)return
 const [mittel,ring,klein]=off.glieder
 if(v.patrone69){
  // Vor der Rastung eine einzelne Patrone zwischen Daumen und
  // Zeigefinger führen, dann die Kuppen am Laderand vorbeiziehen.
  const spitze=v.patrone69*kraft
  off.g.rotateX(.104*spitze)
  off.daumen.rotation.y-=.31*spitze
  off.druck.rotation.y+=.19*spitze
  mittel.ende.rotation.y+=.11*spitze
  ring.ende.rotation.y-=.16*spitze
  klein.mitte.rotation.y-=.24*spitze
 }
 if(m.belt){
  // Vom Kasten zum ersten Gurtglied wechseln. Zum Schliessen des
  // Deckels den Ballen ausdrehen und die drei Finger flach anlegen.
  const kante=kraft*puls(p,m.insert-.024,m.belt-.042,m.belt,m.belt+.059)
  const deckel=kraft*puls(p,m.belt+.019,m.lock-.047,m.lock,m.lock+.064)
  off.g.rotateZ(.18*kante-.21*deckel)
  off.daumen.rotation.x-=.23*kante
  off.druck.rotation.y+=.25*kante-.19*deckel
  for(const {mitte,ende} of off.glieder){
   mitte.rotation.y-=.23*kante+.39*deckel
   ende.rotation.y-=.46*deckel
  }
  return
 }
 if(!a.mag||!m.out||!m.insert||!m.lock||v.fassen65==null)return
 const behalten=!r.fast&&(a.side<0?r.initialLeft:r.initial)>0
 const alt=behalten?kraft*puls(p,m.out-.13,m.out-.05,m.out+.029,m.insert-.046):0
 const neu=kraft*puls(p,m.insert-.207,m.insert-.071,m.insert,m.lock+.04)
 const sitz=kraft*puls(p,m.insert-.044,m.insert,m.lock-.012,m.lock+.082)
 // Das alte Magazin unter Ring- und kleinem Finger behalten, die
 // Daumenseite für den neuen Boden öffnen. Beim Abwurf entfällt es.
 klein.ende.rotation.y+=.21*alt
 ring.mitte.rotation.y+=.14*alt
 off.daumen.rotation.y+=.23*alt-.105*sitz
 off.g.rotateX(.085*alt-.046*neu)
 if(a.magHome?.[2]>80){
  // Beim Hinterlader kommt der Ballen von der Aussenseite.
  off.g.rotateY(a.side*(.206*neu-.093*alt))
  mittel.mitte.rotation.z-=.16*neu
  off.daumen.rotation.x-=.19*sitz
 }
 if(v.weite65>=.58&&r.kind!=='koppeln'){
  // Breite Trommeln unterfangen und die Last vom kleinen Finger zum
  // Zeigefinger abrollen, wenn der obere Rand in den Schacht gleitet.
  const breit=v.weite65
  off.g.rotateZ(a.side*breit*(.25*neu-.19*sitz))
  klein.mitte.rotation.z+=.17*breit*neu
  klein.ende.rotation.y+=.18*breit*(neu-sitz)
  mittel.mitte.rotation.z-=.12*breit*sitz
  off.druck.rotation.y+=.18*breit*sitz
 }
}

// Griffdruck und Loslassen verändern nur die Gelenke. Der Handballen
// folgt weiter dem bestehenden Kontaktpunkt an der beweglichen Baugruppe.
function montagefinger81(a,v,main,off){
 const m=v.view.install,p=m.phase,kraft=v.view.amount
 const schub=einschiebbar(m.after.schaft)
 const lauf=m.before.barrel!==m.after.barrel
 const schale=m.before.gehaeuse!==m.after.gehaeuse
 if(!v.schaftgriff&&!lauf&&!schale)return
 const los=kraft*puls(p,.018,.081,.12,.224)
 const druck=kraft*puls(p,.32,.57,.68,.827)
 const anschlag=kraft*puls(p,.598,.68,.718,.852)
 const drehen=kraft*puls(p,.127,.29,.431,.681)
 const raus=lauf?m.after.barrel==='standard':schale?m.after.gehaeuse==='none':m.after.geklappt
 // Am Gelenk entriegelt der Daumen die Kappe. Bei einer Hülse
 // drehen sich die Finger nacheinander bis zum letzten Anschlag.
 const hebel=lauf?.41:schale?.13:schub?.21:.38
 const last=lauf?Math.min(1,a.front/590):schale?.78:schub?.47:.68
 off.daumen.rotation.x-=.38*los+hebel*anschlag
 off.daumen.rotation.y+=(raus?1:-1)*hebel*drehen
 off.druck.rotation.y+=.29*druck-.18*los
 main.glieder[2].ende.rotation.y+=.18*last*anschlag
 for(let i=0;i<off.glieder.length;i++){
  const j=raus?2-i:i
  off.glieder[i].mitte.rotation.y-=.15*last*drehen
  off.glieder[i].mitte.rotation.z+=(i-1)*hebel*.37*los
  off.glieder[i].ende.rotation.y+=kraft*(.12+.16*last)*puls(p,.19+j*.049,.36+j*.041,.633,.812)
 }
}
// Die Finger greifen zuerst an den Rand einer Klemmung, dann fasst
// die ganze Hand zu. Kleine Optiken werden zwischen den Kuppen geführt.
function montage107(v,main,off){
 const m=v.view.install,{before:b,after:a}=m
 const teil=['vorderschaft','magazine','optic','laser','muzzle','grip','support','schaft','barrel','gehaeuse']
  .find(k=>a[k]!==b[k])
 if(!teil)return
 const p=teil==='vorderschaft'?m.griffPhase??m.phase:teil==='magazine'?m.magPhase??m.phase:m.phase
 const fein=teil==='optic'||teil==='laser',rund=teil==='muzzle'||teil==='barrel'
 const breit=teil==='magazine'&&(istTrommel(a.magazine)||istTrommel(b.magazine))
 const kraft=v.view.amount
 const nehmen=kraft*puls(p,.08,.18,.27,.43)
 const drehen=kraft*puls(p,.25,.4,.51,.68)
 const setzen=kraft*puls(p,.47,.63,.71,.81)
 const pruefen=kraft*puls(p,.71,.78,.815,.91)
 const zug=nehmen+setzen
 if(fein){
  off.daumen.rotation.y-=.31*zug
  off.druck.rotation.y+=.21*zug
  off.glieder[0].ende.rotation.y+=.22*pruefen
 }else if(rund){
  off.daumen.rotation.y+=(a[teil]==='standard'?1:-1)*.27*drehen
  off.druck.rotation.y+=.17*setzen
 }else if(teil==='schaft'||teil==='gehaeuse'){
  main.daumen.rotation.y-=.26*nehmen+.18*pruefen
  off.daumen.rotation.x-=.28*setzen
 }else{
  off.daumen.rotation.x-=(breit?.38:.22)*zug
  main.druck.rotation.y+=.12*pruefen
 }
 for(let i=0;i<3;i++){
  const finger=off.glieder[i],last=fein?.09-i*.095:breit?.24+i*.04:rund?.16:.19
  const start=.34+i*.049
  finger.mitte.rotation.z+=(i-1)*(breit?.21:fein?.11:.056)*zug
  finger.ende.rotation.y+=last*kraft*puls(p,start,start+.14,.68+i*.03,.79+i*.034)
  finger.mitte.rotation.y-=(rund?.19:.075)*drehen+.09*pruefen
 }
}
function finger76(a,v,main,off){
 const {view,u,age}=v
 if(view.menu||v.reload||!view.amount)return
 const kraft=view.amount
 if(view.strike){
  if(a.id==='bar'){
   const last=kraft*puls(view.u,.14,.31,.43,.71)
   main.daumen.rotation.y-=.23*last
   main.glieder[2].ende.rotation.y+=.21*last
   off.glieder[1].ende.rotation.y+=.17*last
  }
  return
 }
 if(view.install){
  const phase=view.install.phase
  montagefinger81(a,v,main,off)
  montage107(v,main,off)
  // Beim Umsetzen des Anbauteils zuerst den Ringfinger lösen, beim
  // Einrasten den Daumen auf den Rand und erst dann die Hand zurück.
  const nehmen=kraft*puls(phase,.06,.18,.3,.42)
  const druck=kraft*puls(phase,.42,.59,.73,.89)
  off.daumen.rotation.x-=.18*nehmen+.24*druck
  off.druck.rotation.y+=.23*druck-.17*nehmen
  for(let j=0;j<3;j++){
   const last=kraft*puls(phase,.04+.03*j,.15+.03*j,.24,.34+.04*j)
   off.glieder[j].ende.rotation.y+=.16*druck-.31*last
   off.glieder[j].mitte.rotation.z+=(j-1)*.12*nehmen
  }
  return
 }
 if(v.weight>0){
  const pruefen=kraft*v.weight
  // An kleinen Riegeln greifen Daumen und Zeigefinger. Beim Pumpen,
  // Drehen oder Heben stützen die übrigen Finger von der Gegenseite.
  const bogen=pruefen*puls(u,.21,.37,.52,.728)
  const ende=pruefen*puls(u,.517,.667,.72,.88)
  const pinzette=a.id==='metalstorm'||a.id==='m2'||a.id==='hornisse'
  const rund=a.id==='gletscher'||a.id==='tomahawk'||a.id==='w1897'
  const hand=a.id==='garand'?main:off
  hand.daumen.rotation.x-=(pinzette?.28:.14)*bogen
  hand.daumen.rotation.y+=(rund?.26:.13)*(ende-bogen)
  hand.druck.rotation.y+=(pinzette?.32:.13)*bogen-.14*ende
  hand.glieder[0].mitte.rotation.z-=.09*ende
  hand.glieder[1].ende.rotation.y+=(rund?.21:-.12)*bogen
  hand.glieder[2].mitte.rotation.z+=(pinzette?.22:.11)*bogen
  hand.glieder[2].ende.rotation.y+=.18*ende-(pinzette?.35:.14)*bogen
  return
 }
 if(v.mostRecent&&age<.21){
  // Der Zeigefinger folgt dem Abzug. Die Stützhand fängt den Rücklauf
  // mit leicht versetztem Griffdruck ab und entspannt sich danach.
  const anschlag=kraft*puls(age,0,.014,.047,.123)
  const rueckweg=kraft*puls(age,.041,.079,.116,.203)
  main.druck.rotation.y-=.136*rueckweg
  main.glieder[1].ende.rotation.y+=.14*anschlag
  off.daumen.rotation.y-=.15*anschlag
  for(let j=0;j<3;j++){
   off.glieder[j].ende.rotation.y+=kraft*.154*puls(age,.003*j,.026+.008*j,.06+.009*j,.139+.011*j)
  }
 }
}

// Der Handballen bleibt auf seinem Anker. Erst auf dem freien Weg
// strecken sich die Finger. Bei jedem Griff schliesst der kleine zuletzt.
function greifen(h,offen,druck,daumen,weite=0,fest=0){
 for(let i=0;i<h.glieder.length;i++){
  const {mitte,ende}=h.glieder[i]
  const los=ramp(offen,0,1-i*.065)
  // Die Kuppe bleibt beim Öffnen etwas länger am Teil. Breite
  // Magazine lassen sich mit leicht gespreizten Fingern unterfangen.
  const kuppe=ramp(los,.075+i*.036,1)
  const last=(1-los)*fest
  const spreizen=(1-los)*weite
  mitte.rotation.y=-(.72+i*.061)*los-.24*spreizen+(.051+i*.012)*last
  mitte.rotation.z=(i-1)*(.108*los+.13*spreizen)
  ende.rotation.y=-.94*kuppe-.13*spreizen+.112*last
 }
 h.druck.rotation.y=-.85*offen+.38*druck
 h.daumen.rotation.y=.66*offen-.29*daumen+(.24*weite-.089*fest)*(1-offen)
 h.thumb.rotation.z-=.32*offen
 h.thumb.rotation.x+=.12*daumen
}

export function handarbeit(a,v,main,off,freieHand,track){
 const {reload:r,rp:p,pruefen,age,view}=v
 const griff=r&&!r.fromCase?puls(p,0,.079,.91,1):0
 const druck=a.trigger?puls(age,0,.013,.036,.104):0
 const druckpunkt=v.handdruck||0
 const hebel=r?puls(p,.025,.095,.2,.294):0
 greifen(main,0,druck,Math.max(hebel,pruefen*.58,v.schalten||0),0,v.fest)
 main.druck.rotation.y-=.83*griff
 // Die Kuppen schliessen sich beim Einrasten. Das Handgelenk bleibt
 // auf dem Beschlag und der Zeigefinger ausserhalb des Bügels.
 main.daumen.rotation.x=-.21*druckpunkt
 main.glieder[2].ende.rotation.y+=.13*druckpunkt
 if(v.prueflast){
  // Der Daumen gleitet seitlich an der Auflage entlang, während der
  // kleine Finger die Waffe am unteren Griffende abfängt.
  main.daumen.rotation.y-=.23*v.prueflast
  main.glieder[2].mitte.rotation.y+=.13*v.prueflast
 }
 if(v.pumpgriff){
  main.finger.rotation.y-=.52*v.pumpgriff
  main.daumen.rotation.y-=.22*v.pumpgriff
  main.glieder[2].ende.rotation.y+=.18*v.pumpgriff
 }
 if(a.id==='axe'){
  const buegel=a.neu.unterhebel.rotation.x
  main.finger.rotation.y-=.44*buegel
  main.glieder[1].ende.rotation.y+=.28*buegel
  main.glieder[2].mitte.rotation.y+=.19*buegel
 }
 if(!freieHand){finger65(v,main,off);return}
 let los=Math.max(pruefen*.34,(v.umgriff||0)*.71),press=0
 if(v.schaftgriff){
  const phase=view.install.phase
  los=.72*Math.max(puls(phase,.055,.098,.122,.2),puls(phase,.683,.744,.816,.86))
  press=.92*puls(phase,.124,.216,.61,.758)
 }
 const m=r&&!r.fromCase&&wechselMarken(r.kind==='koppeln'?'koppeln':a.id)
 if(m){
  if(a.id==='ksg'){
   const hub=a.neu.hub
   los=Math.max(puls(v.elapsed,0,.17,.24,.353),puls(p,.723,.81,.889,.992))
   if(!hub.erste)los=Math.max(los,puls(hub.u,0,.155,.24,.34))
   press=puls(hub.u,.41,.84,.93,1)
  }else if(a.mag){
   const raus=m.out,ein=m.lock
   los=Math.max(puls(p,0,.057,.087,.176),puls(p,ein+.021,ein+.094,ein+.149,.99))
   const rest=a.side<0?r.initialLeft:r.initial
   // Die Finger lösen sich beim freien Fall bereits vor der Übergabe.
   // Bei einem Teilwechsel bleibt der Griff um den alten Kasten geschlossen.
   const abwurf=r.fast||!rest&&!v.trommel
   if(!['pkm','m60','mg42','lmg','flamer','mg34','m1919','mag58','rpd','gatling'].includes(a.id)){
    const oben=['p90','g11','bren','garand','dp27','lewis'].includes(a.id)
    if(abwurf){
     los=Math.max(los,puls(p,raus-(oben?.055:.036),raus+.002,raus+.071,raus+.143))
     main.thumb.rotation.z-=.23*puls(p,.095,.17,.23,raus)
     off.finger.rotation.y-=(oben?.31:.18)*los
    }else{
     const doppel=!a.neu&&!oben&&a.id!=='bizon'
     los=Math.max(los,(doppel?.26:.85)*puls(p,raus+.025,raus+.076,raus+.094,raus+.154))
     press=.74*puls(p,raus-.137,raus-.059,raus+.042,raus+.109)
    }
   }
   press=Math.max(press,puls(p,ein-.11,ein-.016,ein+.007,ein+.085))
  }else los=Math.max(puls(p,.012,.064,.092,.19),puls(p,.784,.867,.909,1))
 }
 // Der Griff folgt derselben Handspur wie die tatsächlich bewegte
 // Patrone. Daumen und Zeigefinger halten sie bis zur Rastmarke.
 const griff39=v.ladegriff39
 if(griff39){los=griff39.los;press=griff39.druck}
 // Die letzte Patrone kann schon in die Rückkehr zur Stützhand fallen.
 // Den Griff erst nach ihrer eigenen Rastmarke öffnen.
 if(v.patrone69>0)los*=1-v.patrone69
 if(view.strike)los=0
 const schub=Math.max(v.druck||0,druckpunkt,griff39?.druck||0,v.hebelgriff||0,v.schaftgriff||0)
 greifen(off,los,schub,Math.max(press,schub),griff39?.weit??v.griffweite,v.fest)
 off.daumen.rotation.x=-.31*schub
 off.glieder[0].ende.rotation.y+=.17*schub
 if(!griff39&&!view.strike&&v.fuehlprobe){
  off.daumen.rotation.x-=.19*v.fuehlprobe
  off.daumen.rotation.y-=.34*v.abrollen
  off.druck.rotation.y+=.18*v.fuehlprobe
  for(let i=0;i<off.glieder.length;i++){
   const last=.075*v.fuehlprobe+(i-1)*.29*v.abrollen
   off.glieder[i].mitte.rotation.y+=last
   off.glieder[i].ende.rotation.y+=1.2*last
  }
 }
 if(!griff39&&!view.strike&&(v.halteboden||v.uebernahme)){
  const alt=v.halteboden,neu=v.uebernahme
  off.daumen.rotation.y-=.24*neu-.12*alt
  off.daumen.rotation.x-=.17*neu
  off.druck.rotation.y-=.27*alt
  off.glieder[0].mitte.rotation.y-=.31*neu
  off.glieder[1].mitte.rotation.z+=.09*(neu-alt)
  off.glieder[1].ende.rotation.y+=.15*alt
  off.glieder[2].ende.rotation.y+=.28*alt-.07*neu
 }
 if(!griff39&&!view.strike&&(v.prueflast||v.ansetzen||v.verriegeln)){
  // Beim Ausrichten berührt die Daumenkuppe zuerst den Magazinrand.
  // Danach schliesst sich der Griff vom Mittel- zum kleinen Finger.
  const fuehren=(v.ansetzen||0)+(v.prueflast||0)
  const druck=(v.verriegeln||0)+.54*(v.prueflast||0)
  off.daumen.rotation.x-=.27*fuehren
  off.druck.rotation.y+=.17*fuehren
  for(let j=0;j<off.glieder.length;j++){
   const {mitte,ende}=off.glieder[j]
   mitte.rotation.z+=(j-1)*.079*fuehren
   mitte.rotation.y+=.1*fuehren-.079*j*(v.ansetzen||0)
   ende.rotation.y+=(.13+.073*j)*druck
  }
 }
 if(griff39?.pinzette){
  const halten=v.zugriff*(1-los)
  off.druck.rotation.y+=.24*halten
  off.daumen.rotation.y-=.31*halten
  off.glieder[1].mitte.rotation.y-=.31*halten
  off.glieder[2].ende.rotation.y-=.44*halten
 }
 if(a.neu?.serie136)finger136(a,v,main,off)
 if(a.neu?.serie142)finger142(a,v,main,off)
 if(v.fassen60||v.tasten60)rahmenhand60(a,v,off,track)
 finger65(v,main,off)
 if(m){
  umgreifen(a,v,off,m)
  nachgriff86(a,v,off,m)
 }else{
  finger76(a,v,main,off)
  if(!view.menu&&!view.install&&!view.strike)druck86(a,v,off)
 }
 griff91(a,v,main,off,m)
 if(v.griff94)finger94(v,main,off)
}

const ende=new globalThis.THREE.Vector3()
// Hintere Schächte beginnen hinter der Griffhand (z = 8). Auch die
// fest eingebauten Schächte von AUG, FAMAS, XM25 und SIX12 nutzen die
// lokale Waffenachse, damit die Drehung beim Laden den Arm mitführt.
export function heckhaltung(a,g,view,ellenbogen,gelenk){
 const umbau=view.install
 const {id,body,magHome}=a
 let anteil=magHome?.[2]>80?1:0
 if(umbau&&a.magHinten){
  const von=imHeck(id,umbau.before.gehaeuse),nach=imHeck(id,umbau.after.gehaeuse)
  // Vor dem Einführen Platz schaffen. Erst nach dem Ausheben zurück.
  if(von!==nach)anteil=nach?ramp(umbau.phase,.08,.28):1-ramp(umbau.phase,.62,.92)
 }
 if(!anteil)return
 const breit=istTrommel(g.magazine)||id==='rotation'&&usasTrommel(g.magazine)||id==='six12'
 const eng=id==='wa2000'||id==='m95'
 // Der Handballen bleibt am Abzug. Das Gelenk knickt bei breiten oder
 // sehr nahen Magazinen nach aussen, der Ellenbogen geht nach vorn.
 const vorzeigen=view.menu?ramp(view.menu.time,.018,.238):0
 const x=eng?33:breit?23:17
 const z=(eng?-38:breit||id==='xm25'?-30:-22)-vorzeigen*21
 gelenk.add(ende.set(x,0,z).applyQuaternion(body.quaternion).multiplyScalar(anteil))
 ende.set(breit?275:222,-267,breit?-38:49).applyQuaternion(body.quaternion)
 // Das Ärmelende soll auch in der seitlichen Werkstattansicht
 // ausserhalb der Handkamera liegen. Nur den Stoff verlängern.
 if(view.pruefgriff||vorzeigen){
  const rand=Math.tan(view.fov*Math.PI/360)
  const tiefe=Math.max(1,ende.z*rand-ende.y)
  const streckung=Math.max(1,(gelenk.y-rand*gelenk.z+83)/tiefe)
  ende.multiplyScalar(1+(Math.min(4,streckung)-1)*Math.max(view.pruefgriff||0,vorzeigen))
 }
 ellenbogen.lerp(ende.add(gelenk),anteil)
}
export function aermel(h,ellenbogen,handgelenk){
 const {stoff,bund}=h.sleeve
 // Die Stoffbahn endet innerhalb der festen Manschette, unabhängig
 // von der Armlänge. Der Bund sitzt auf dem bewegten Handgelenk.
 ende.subVectors(ellenbogen,handgelenk)
 const abstand=ende.length()
 ende.multiplyScalar(Math.min(.42,35/Math.max(.01,abstand))).add(handgelenk)
 join(stoff,ellenbogen,ende)
 bund.quaternion.copy(stoff.quaternion)
 bund.position.copy(handgelenk)
}
