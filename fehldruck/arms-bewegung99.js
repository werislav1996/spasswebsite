import {laufDelta,aufsatzLaenge} from './arms-punkte.js'
import {imHeck} from './arms-rahmen.js'
import {wirksamerSchaft} from './werkstatt-teile.js'

// Verzögerung und Restweg sind rein visuell. Die Hülsen und beide Hände
// folgen dem Grundkörper, die Zielachse wird anschliessend ausgerichtet.
const stuetze={
 none:[1,.041],folded:[.88,.05],stumpf:[.64,.064],light:[.49,.075],
 skeleton:[.46,.082],draht:[.53,.087],wire:[.45,.095],telescopic:[.34,.09],
 precision:[-.32,.107],pad:[-.26,.113],heavy:[-.38,.12],brace:[-.21,.094]
}
export function fuehrung99(a,g,v){
 const {view,age,aim,pruefen}=v
 if(!view.amount||view.install||view.menu||view.strike)return
 const p=a.body
 if(v.mostRecent&&age>=0&&age<.33&&!v.reload){
  const f=stuetze[wirksamerSchaft(g)]
  // Langer Vorderbau dreht träger zurück, ein kurzer Lauf schlägt
  // früher aus. Der Schaft begrenzt zusätzlich den Weg zur Schulter.
  const laenge=Math.max(-1,Math.min(1,(laufDelta(g)+aufsatzLaenge(g)*.62)/136))
  if(laenge){
   const u=age/(.055+.018*laenge)
   const last=laenge*(f?.[0]??.17)
   const anschlag=laenge*u*Math.exp(1-u)*(1-age/.33)**2*view.amount*(1-.88*aim)
   p.rotation.x-=.024*anschlag
   p.position.z-=(4.3+last)*anschlag
   p.rotation.y+=.009*a.side*anschlag
  }
  if(f){
   const u=age/f[1],last=f[0]*view.amount*(1-.86*aim)
   const druck=u*Math.exp(1-u),nachlauf=Math.max(0,u-1)
   const weg=last*(druck-.32*nachlauf*Math.exp(1-nachlauf))*(1-age/.33)**2
   p.position.z+=9*weg
   p.rotation.x+=.033*weg
   p.rotation.z-=a.side*.017*weg
  }
 }
 if(!pruefen||g.akimbo)return
 const wenden=Math.sin(Math.PI*v.u)*pruefen*view.amount
 const seite=Math.sin(Math.PI*(v.u-.35))*a.side*wenden
 const glas=g.optic&&g.optic!=='iron',licht=g.laser&&g.laser!=='none'&&g.laser!=='off'
 const rad=v.trommel||g.magazine==='rad101',vorn=g.vorderschaft&&g.vorderschaft!=='standard'
 // Zuerst die Oberseite ins Licht drehen, dann unter die Auflage
 // oder zur Magazinseite schwenken. Alle Beiträge enden bei Null.
 if(glas){
  p.rotation.z-=a.side*wenden*(g.optic==='dot'?.089:.14)
  p.rotation.x+=.067*wenden
 }
 if(licht){p.rotation.y+=.13*seite;p.position.x-=17*seite}
 if(rad){p.rotation.z+=.23*seite;p.position.y+=19*wenden}
 if(vorn){p.rotation.x-=.092*wenden;p.position.z+=26*wenden}
 const hinten=imHeck(a.id,g.gehaeuse)||['aug','famas','xm25','six12','f2000','wa2000','ash12','tkb059'].includes(a.id)
 const kurz=['ultrakurz','kurzrahmen','block80','kern80','kern96','kurz96','spule105','schlitten105','kurzheck','block46'].includes(g.gehaeuse)
 if(!kurz&&!hinten)return
 const t=pruefen*view.amount,schwung=Math.sin(Math.PI*(v.u-.42))
 // Beim hinteren Schacht kommt zuerst das Heck nach vorn. Die
 // Kompaktvariante wird am Handgelenk zur Gegenseite gedreht.
 p.position.z+=t*(hinten?-51:24)
 p.position.x+=a.side*t*(hinten?26:-15)*schwung
 p.rotation.y+=a.side*t*(hinten?.21:-.154)
 p.rotation.z+=a.side*t*schwung*(hinten?-.32:.23)
}
// Griffweite, Daumenauflage und Druck der drei unteren Finger.
const druck={
 rubber:[.074,-.075,.058],tape:[.04,.083,.095],target:[-.091,-.14,-.042],
 steep:[.103,.057,-.078],skeleton:[-.06,.106,.109],struktur:[.047,-.058,.031],
 wide:[-.135,-.086,-.104],wood:[.023,.062,-.046],contour:[.061,-.12,.06],
 weight:[-.06,.034,-.03],rush:[.097,.08,.04],carry:[.084,-.064,.11],
 bogen96:[.085,.068,.063],keil96:[-.062,-.089,.076],steggriff96:[.092,.065,.08]
}
export function griff99(g,v,main){
 const form=druck[g.grip]
 if(!form||v.view.menu||v.view.install||v.view.strike)return
 const zug=v.view.amount*(1-.8*v.loading)*(1-.55*v.pruefen)
 if(!zug)return
 const stoss=v.mostRecent&&v.age>=0?Math.max(0,1-v.age/.18):0
 main.daumen.rotation.y+=form[1]*zug
 main.druck.rotation.y+=form[0]*zug*(1+.35*stoss)
 for(let i=0;i<3;i++){
  const finger=main.glieder[i]
  finger.mitte.rotation.y+=form[2]*zug*(.65+.22*i)
  finger.ende.rotation.y-=form[0]*zug*(.3+.27*i+.17*stoss)
 }
}
