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
 if(r&&!r.fromCase){
  const m=wechselMarken(r.kind==='koppeln'?'koppeln':a.id)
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
