import {wechselMarken} from './arms-zeit.js'
import {laufDelta,aufsatzLaenge} from './arms-punkte.js'
import {abflug120} from './spezial120.js'
import {laufspitze} from './muendungsbild.js'

const weich=(u,a,b)=>{const t=Math.max(0,Math.min(1,(u-a)/(b-a)));return t*t*(3-2*t)}
const hub=(u,a,b,c,d)=>weich(u,a,b)*(1-weich(u,c,d))
const achse=new globalThis.THREE.Vector3(1,0,0),weg=new globalThis.THREE.Vector3()

// Ausweichweg nach aussen, Platz in Hubrichtung, Vorlauf, Kipp- und
// Rollwinkel. Die Hand am Griff hält den Schacht in ihrer Bildhälfte.
const bahnen={
 standard:[6,4,0,.04,.06],light:[5,-6,-3,.02,.05],
 clear:[14,7,5,-.07,.23],curve:[9,8,26,-.21,.08],
 long:[12,18,-9,.12,.10],extra:[18,28,-16,.17,.15],stick:[16,31,-23,.19,.18],
 drum:[25,16,9,-.12,-.17],compactDrum:[19,12,4,-.07,-.14],
 twin:[38,25,0,-.09,-.25],rad75:[26,20,16,-.16,-.19],speiche80:[29,24,13,-.18,-.22]
}

function wechsel(a,g,v){
 const {id,magazine:k,akimbo}=g,{reload:r,rp:p,view}=v
 if(!a.mag||!r||r.fromCase||r.kind==='under'||r.kind==='koppeln'||r.seiten128)return
 const oben=id==='p90'||id==='calico'||id==='dp27'||id==='lewis'||id==='bren'||id==='g11'
 const {out,insert,lock,belt}=wechselMarken(id)
 if(!out||!insert||!lock||belt)return
 const breit=k==='twin',teller=id==='lewis'||id==='dp27'
 const schwer=breit?1:teller?.91:v.trommel||id==='bizon'?.74:k==='extra'||k==='stick'?.53:0
 if(!akimbo&&!schwer)return
 // Erst in der freien Phase umgreifen. Bei der Rastmarke wechseln
 // Haupt- und Ersatzmodell, dort müssen beide exakt dieselbe Lage haben.
 const tragen=view.amount*hub(p,out+.106,insert-.088,insert-.062,lock-.04)
 if(akimbo&&tragen&&a.spare.visible){
  const [x,y,z,kippen,rollen]=bahnen[k]??bahnen.standard
  const {side,spare,body}=a,richtung=oben?-1:1
  spare.position.x-=side*x*tragen
  spare.position.y-=richtung*y*tragen
  spare.position.z+=z*tragen
  spare.rotation.x+=richtung*kippen*tragen
  spare.rotation.z+=side*rollen*tragen
  // Die führende Hand dreht den Schacht zum Ersatzmagazin. Beim
  // oberen Magazin zeigt die Öffnung zur anderen Seite.
  body.rotation.z-=richtung*side*(.05+schwer*.14)*tragen
  body.position.y+=richtung*(6+schwer*14)*tragen
 }
 if(!schwer)return
 const loesen=schwer*view.amount*hub(p,out+.125,insert-.089,insert-.068,insert-.006)
 const fassen=schwer*view.amount*hub(p,insert-.069,insert-.014,insert,lock+.012)
 if(loesen||fassen)v.nachgriff111={loesen,fassen,oben}
}

// Die Stützhand gleitet über den Rand. Der Daumen trägt weiter, während
// sich Ringfinger und kleiner Finger lösen und unter der Last schliessen.
export function nachgreifen111(a,v,off){
 const {loesen,fassen,oben}=v.nachgriff111
 const seite=a.side,richtung=oben?-1:1
 const finger=off.glieder
 const tragend=a.spare.visible?a.spare:a.mag
 weg.set(-seite*(5*loesen-3*fassen),-richtung*(12*loesen+5*fassen),6*loesen-4*fassen)
 off.g.position.add(weg.applyQuaternion(tragend.quaternion).applyQuaternion(a.body.quaternion))
 off.g.rotateZ(seite*richtung*(.23*loesen-.14*fassen))
 off.daumen.rotation.y+=.18*loesen-.21*fassen
 off.druck.rotation.y+=.23*fassen
 for(let j=0;j<3;j++){
  const druck=(.17+.09*j)*fassen-(.15+.14*j)*loesen
  finger[j].mitte.rotation.y+=druck*.65
  finger[j].ende.rotation.y+=druck
  finger[j].mitte.rotation.z+=(j-1)*.16*loesen
 }
}

function pruefen(a,g,v){
 const {body:b,side}=a,{pruefen,u,view}=v
 const t=g.akimbo?(side>0?(u-.08)/.45:(u-.356)/.464):u
 const gewicht=pruefen*view.amount
 const vorn=gewicht*hub(t,.05,.29,.42,.65)
 const unten=gewicht*hub(t,.31,.56,.7,.91)
 // Beim langen Vorderbau die Mündung vom Auge wegschwenken. Das
 // zweite Bild gibt das Patronenfenster oder die breite Rolle frei.
 const laenge=Math.max(-1,Math.min(1,(laufDelta(g)+aufsatzLaenge(g))/164))
 b.position.z-=49*laenge*vorn
 b.rotation.y-=side*.13*laenge*vorn
 const klar=g.magazine==='clear'||g.magazine==='glas101'
 const zeigen=klar?.29:g.magazine==='twin'?.21:g.magazine==='curve'?-.17:v.trommel?.13:0
 const oben=g.id==='p90'||g.id==='calico'||g.id==='lewis'||g.id==='dp27'
 b.rotation.z+=side*(oben?-1:1)*zeigen*unten
 b.position.y+=62*Math.abs(zeigen)*unten
 if(g.geklappt||g.schaft==='none'){
  b.rotation.x+=.083*unten
  b.position.z+=17*unten
 }
}

export function bewegung111(a,g,v){
 if(!v.view.amount||v.view.menu||v.view.install||v.view.strike)return
 if(v.reload)wechsel(a,g,v)
 else if(v.pruefen)pruefen(a,g,v)
}

// Beim Laden und Wegstecken liefert die Spielkamera keinen Zielpunkt
// mehr. Die Handkamera löst ihre Korrektur in 80 ms. Die Vorführung
// bleibt zeitunabhängig und ein Schuss bekommt sofort die aktuelle Lage.
export function ausrichten111(a,g,v){
 const {view,t,age}=v,ziel=view.laufziel
 if(!view.live||view.menu||view.install||ziel?.zu){
  a.blick111=null
  return ziel
 }
 const alt=a.blick111
 // Beim Wechsel zeigt dasselbe Modell die Momentaufnahme der alten Waffe.
 if(!alt||alt.g!==g&&!v.waffe.outgoing||t<alt.t||t-alt.t>.12||age<.06){
  a.blick111=ziel?{g,t,ziel,anteil:1}:null
  return ziel
 }
 const schritt=(t-alt.t)/.08
 alt.t=t
 if(ziel)alt.ziel=ziel
 alt.anteil=Math.max(0,Math.min(1,alt.anteil+(ziel?schritt:-schritt)))
 v.korrektur111=weich(alt.anteil,0,1)
 return alt.anteil?alt.ziel:null
}

// Hoch- und Flachwurf, Peilziel und Doppelschlag nutzen die Winkel der
// Flugvorschau. Für die Nahkamera ist der Hub begrenzt. Gedreht wird
// um die montierte Mündung, damit Blitz und Flugbeginn stehen bleiben.
export function bogenhaltung111(a,s,v,ursprung){
 const {view,loading,weight,u,aim}=v
 const frei=(1-loading)*(1-weight*hub(u,0,.222,.795,1))*(1-view.drop)*(1-view.run)*(1-view.reach)
 if(!frei)return
 const von=ursprung(s),{w,p,t}=s
 let {pitch}=abflug120(s,von)
 const alter=t-w.bogenAb111
 if(alter>=0&&alter<.18){
  const alt=abflug120({...s,w:{...w,hoch120:!w.hoch120}},von)
  pitch=alt.pitch+(pitch-alt.pitch)*weich(alter,0,.18)
 }
 // Beim Anlegen übernimmt der Stützarm die Last. Durch die Optik
 // müssen Auge und Absehen auch im Hochwurf auf einer Linie bleiben.
 const last=v.bogenlast111=Math.tanh(1.21*(pitch-p.pitch))*frei*view.amount
 const neigung=last*.133*(1-weich(aim,.19,.98))
 if(!neigung)return
 const spitze=laufspitze(a,0),b=a.body
 weg.copy(spitze).applyQuaternion(b.quaternion)
 b.rotateOnWorldAxis(achse,neigung)
 b.position.add(weg.sub(spitze.applyQuaternion(b.quaternion)))
}

export function bogenarm111(v,main,off){
 const zug=v.bogenlast111
 off.feder+=36*zug
 main.feder+=14*zug
 off.g.rotateX(-.19*zug)
 off.g.rotateZ(.12*zug)
 off.daumen.rotation.x-=.21*zug
 off.glieder[2].ende.rotation.y+=.17*zug
}
