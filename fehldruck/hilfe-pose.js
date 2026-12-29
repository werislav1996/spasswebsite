import {angle,clamp,dist} from './space.js'
import {versorgungsziel55} from './wundort54.js'
import {koerper,zwischen,seite,entlasten52} from './impact-pose.js'

// Ein Verband folgt dem versorgten Gelenk. Bei einer zweiten Versorgung
// oder einer neuen Besetzung desselben Slots wird das Modell umgehängt.
function verband(r,e,name='Druckverband',z=e.verbandZone||'armL',teil=e.verbandTeil){
 let parent,dy,b,h,x=0,zoff=0,drehung=0
 if(z==='chest'||z==='abdomen'){
  parent=r.body;dy=z==='chest'?.332:.142;b=2.86;h=2.08
 }else if(z==='head'){
  parent=r.head;dy=.055;b=1.54;h=1.49
 }else{
  const j=r.limbs[z.endsWith('L')?1:0],arm=z.startsWith('arm')
  const schnitt=e.impact?.schnitt52?.[z]
  if(schnitt){
   const rest=r.extras.get('Rest · '+z),unten=schnitt==='hand'||schnitt==='foot'
   parent=rest?.visible?(unten?rest.bend:rest.base):arm?unten?j.elbow:j.arm:unten?j.knee:j.leg
   dy=arm?unten?-.269:-.295:unten?-.315:-.355
   b=h=(arm?1.1:1.27)*(unten?.86:1)
  }else if(e.impact?.missing[z]){
   // Der Stoffabschluss sitzt auf dem Rumpf, auch wenn die Beine
   // beim Ziehen oder im Liegen längst nicht mehr senkrecht stehen.
   parent=r.body
   x=(arm?.243:.128)*j.side;dy=arm?.455:-.112;zoff=arm?0:-.018
   drehung=arm?-j.side*1.78:0;b=h=arm?1.1:1.27
  }else{
   const distal=['forearm','hand','shin','foot'].includes(teil)
   parent=arm?distal?j.elbow:j.arm:distal?j.knee:j.leg
   dy=teil==='shoulder'?-.085:teil==='knee'?-.321:teil==='foot'||teil==='hand'?-.25:-.166
   b=h=(arm?1.1:1.27)*(distal?.86:1)
  }
 }
 const g=r.extra(name,parent,'Verband')
 if(g.parent!==parent)parent.add(g)
 g.position.set(x,dy,zoff);g.rotation.z=drehung;g.scale.set(b,1,h)
}

function ziel(e,t){
 const p=koerper(e,t),h=versorgungsziel55(e,t)??e.impact?.last,z=h?.zone||'chest'
 if(!seite(z))return p[z]
 const arm=z.startsWith('arm'),k=z.at(-1),nah=p[(arm?'shoulder':'thigh')+k],fern=p[(arm?'hand':'foot')+k]
 const schnitt=e.impact.schnitt52?.[z]
 if(schnitt)return schnitt==='hand'||schnitt==='foot'?zwischen(p[z],fern,.85):zwischen(nah,p[z],.91)
 if(e.impact.missing[z]||h.detail==='shoulder')return nah
 if(h.detail==='knee')return p[z]
 if(h.detail==='forearm'||h.detail==='shin')return zwischen(p[z],fern,.53)
 if(h.detail==='hand'||h.detail==='foot')return zwischen(p[z],fern,.8)
 return zwischen(nah,p[z],.52)
}

export function hilfepose(r,e,s,t,optionen,reach){
 if(r.extra&&e.verbandAt!=null&&t>=e.verbandAt){
  verband(r,e)
  if(e.binden55)for(const [i,q] of e.binden55.entries()){
   if(q.zeit<=t)verband(r,e,'Druckverband '+i,q.zone,q.detail)
  }
 }
 if(e.hp<=0||e.ko||e.resigned||e.escaped||e.board||e.schlaf)return
 const bewegung=optionen?.motion?.32:1
 const kraft=entlasten52(e,t)
 if(kraft){
  r.head.rotation.x+=kraft*(e.haltenZone52.startsWith('leg')?.28:.14)
  r.head.rotation.z+=kraft*seite(e.haltenZone52)*.135*bewegung
 }
 if(e.impact?.posture==='crawl'&&!e.burn){
  r.head.rotation.x+=.092*Math.sin(t*8)*bewegung
  r.head.rotation.y+=.11*Math.cos(t*4)*bewegung
 }
 if(e.schreckBis>t&&!e.burn){
  const druck=Math.min(1,(e.schreckBis-t)*5)
  r.head.rotation.x+=druck*.21
  const zeuge=e.zeuge56
  // Die Wache blickt kurz zum Ort des Vorfalls. Die Blickrichtung
  // bleibt gespeichert, auch wenn der Kamerad anschliessend stürzt.
  const blick=zeuge?clamp((t-zeuge.at)/.11)*clamp((.72-t+zeuge.at)/.32):0
  const ziel=zeuge?clamp(angle(zeuge.richtung-e.yaw),-.79,.79):0
  r.head.rotation.y+=druck*bewegung*(.29*Math.sin(t*12)*(1-blick)-ziel*blick)
 }
 if(e.versorgungSeit!=null||e.hilftBrand!=null)r.head.rotation.x+=.26
 if(e.assisting==null)return
 if(e.behandlung==null){
  const b=s.enemies[e.assisting]
  if(!e.bodengriff){
   const griff=clamp((1.09-dist(e,b))/.41)
   if(!griff||b.impact?.posture==='ground')return
   // Beim Rückwärtsgehen zieht der Helfer am Oberarm und stützt
   // mit der freien Hand den Rücken. Keine zusätzlichen Gelenke.
   const p=koerper(b,t)
   for(const j of r.limbs){
    const k=j.side>0?'R':'L'
    const q=b.impact?.missing?.['arm'+k]?p.chest:zwischen(p['shoulder'+k],p['arm'+k],j.side>0?.46:.17)
    reach(r,j,q.x,q.y+.025,q.z,griff)
   }
   r.head.rotation.x+=griff*.17
   return
  }
  // Bei Bauchlage liegen die Gurte am Becken vor dem Helfer. Die
  // Schultern des Patienten sind von hier aus ausser Reichweite.
  const p=koerper(b,t)
  for(const j of r.limbs){
   const z=j.side>0?'R':'L'
   const q=b.impact?.missing?.['leg'+z]?p.hip:zwischen(p['thigh'+z],p['leg'+z],.18)
   reach(r,j,q.x,q.y+.085,q.z,e.bodengriff)
  }
  return
 }
 const p=ziel(s.enemies[e.assisting],t),winkel=(t-e.behandlung)*11
 const tief=p.y-e.y<.87
 r.head.rotation.x+=tief?.48:.23
 // Ein Arm stabilisiert, der andere wickelt in der lokalen Seitenebene.
 for(const j of r.limbs){
  const x=j.side>0?.081*Math.cos(winkel)*bewegung:-.052
  const y=j.side>0?.063*Math.sin(winkel)*bewegung:-.06
  reach(r,j,p.x+x*Math.cos(e.yaw),p.y+y,p.z+x*Math.sin(e.yaw))
 }
}
