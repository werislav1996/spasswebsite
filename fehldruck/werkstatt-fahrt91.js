import {laufspitze} from './muendungsbild.js'
import {wechselMarken,ladephase} from './arms-zeit.js'

function weich(x,a,b){
 const u=Math.min(1,Math.max(0,(x-a)/(b-a)))
 return u*u*(3-2*u)
}
const bogen=(p,a,b,c,d)=>weich(p,a,b)*(1-weich(p,c,d))

function bauteil(a,key){
 const n=a.neu
 switch(key){
  case 'schlitten':return n?.zug??n?.verschluesse?.[0]??a.slide
  case 'rotor':return a.drum??a.cylinder
  case 'knick':return a.break??a.hinge
  case 'rohr':return n?.patrone??a.shell
  case 'unterhebel':return n?.hebel??n?.unterhebel
  case 'gelenk':return n?.gelenk??n?.scharnier
  case 'pumpe':return n?.pumpe??a.pump
  case 'deckel':return n?.deckel??a.gurtDeckel??a.cover
  default:return n?.[key]??a[key]
 }
}

// Nur den Weg des Bildausschnitts berechnen. Alle Positionen stammen
// aus dem aktuellen Einzelbild, auch beim Rückwärtsspulen. Für die
// Schachtprofile liegen beide Stützpunkte relativ zum montierten Magazin.
export function kamerafahrt91(a,probe,r,zeit,u,ab,ruhig,ziel,punkt,sitz){
 const {anker,ziel:ende,mag,kurve=0}=probe.fahrt91
 const laden=probe.art==='reload',feuer=probe.art==='shot'
 const m=laden&&r&&anker==='schacht'&&wechselMarken(a.id)
 const p=m?ladephase(r,a.id,zeit-r.start):r?(zeit-r.start)/r.duration:0
 const weit=probe.wechsel==='folge76'||probe.wechsel==='gurtstoss'||probe.wechsel==='takt142'
 let f=ruhig?.5:feuer?bogen(ab,-.16,weit?.42:.18,weit?.79:.41,weit?1.24:.83):
  laden?bogen(p,.04,m?m.insert-.056:.46,m?m.lock:.69,.965):bogen(u,.12,.49,.66,.94)
 if(!ruhig&&laden&&r?.marks){
  // Bei mehreren Patronen bewegt sich der Blick in kurzen Etappen
  // mit der Hand, bei den Ladehilfen zweimal bis zur oberen Kante.
  if(anker==='streifen')f*=1-.67*bogen(p,.36,.47,.49,.58)
  if(anker==='rohr'){
   let stoss=0
   for(const [t,art] of r.marks){
    if(art==='shell')stoss=Math.max(stoss,bogen(zeit-r.start-t,-.24,-.069,.022,.16))
   }
   f*=.8+.2*stoss
  }
 }
 ziel.fromArray(probe.ort).lerp(punkt.fromArray(ende),f)
 ziel.z+=kurve*4*f*(1-f)
 if(mag&&a.magHome)ziel.add(punkt.fromArray(a.magHome))
 if(anker==='mund')ziel.lerp(laufspitze(a),.42+.38*f)
 // Der kurze Lauf kürzt nur das vordere Fensterende. Die Kamera
 // bleibt auf dem sichtbaren Abschnitt, in beiden Bewegungsmodi.
 if(anker==='fenster90'&&a.rohr90?.p.visible){
  const rohr=a.rohr90.p
  ziel.z=rohr.position.z+(ziel.z-probe.fahrt91.mitte)*rohr.scale.z
  ziel.y=rohr.position.y+(ziel.y-ende[1])
 }
 a.body.localToWorld(ziel)
 if(ruhig||!f)return f
 if(anker==='schacht'){
  // Die Abwurfphase ausblenden, damit der Blick am Schacht bleibt,
  // dann den Ersatz am letzten Teil seiner Bahn bis zum Sitz begleiten.
  const start=m?m.out:.22,ein=m?m.insert:.58
  const alt=bogen(p,start-.12,start,start+.035,start+.129)
  const neu=bogen(p,ein-.18,ein-.071,ein+.018,ein+.157)
  const k=neu&&a.spare?.visible?a.spare:a.mag
  if(k?.visible&&a.magHome){
   const hub=k.getWorldPosition(punkt).sub(a.body.localToWorld(sitz.fromArray(a.magHome)))
   ziel.addScaledVector(hub.clampLength(0,177),.4*alt+.55*neu)
  }
 }else if(anker&&anker!=='mund'&&anker!=='boden'){
  const k=bauteil(a,anker)
  if(k?.isObject3D&&k.visible){
   k.getWorldPosition(punkt).sub(ziel).clampLength(0,probe.hoehe*.7)
   ziel.addScaledVector(punkt,f*(anker==='rohr'?.26:.42))
  }
 }
 return f
}
