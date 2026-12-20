import {clamp} from './mechanics.js';

const {Vector3}=THREE;
const pad=.073;
const toe=leg=>leg.paw.localToWorld(new Vector3(0,0,.045));

// Beide Endpunkte gehören zur selben Simulation wie die gerenderte Pose.
// p ist beim Eintritt in play.update noch der Ort aus dem letzten Bild.
export function pawSweep(s,model,spec,catching){
  const {ted}=s;
  const feet=(ted?.legs||[]).filter(l=>l.front && (catching || l.s===1));
  const feather=spec.id===3 || spec.id===16;
  const centre=()=>{
    const p=model.position.clone();
    // Die farbigen Federblätter liegen unterhalb der Öse.
    if(feather)p.add(new Vector3(0,-.047,0).applyQuaternion(model.quaternion));
    return p;
  };
  const sample=()=>({toes:feet.map(toe),point:centre(),time:s.time,version:ted?.poseVersion});
  let previous;
  return ()=>{
    // Die Ankunft kann mitten in actor.update eintreffen, noch vor der
    // ersten ausgeführten Schlagpose. Erst das nächste Bild ist vollständig.
    if(!previous){previous=sample();return null;}
    if(previous.version===ted?.poseVersion)return null;
    const old=previous,now=previous=sample(),dt=now.time-old.time;
    if(dt<=0)return null;
    let first=null;
    for(let i=0;i<feet.length;i++){
      const from=old.point.clone().sub(old.toes[i]),to=now.point.clone().sub(now.toes[i]);
      const travel=to.clone().sub(from);
      const hit=spec.id===14?rim(from,travel,model):sphere(from,travel,pad+spec.r);
      if(hit && (!first || hit.t<first.t)){
        hit.separation=to.length();
        hit.velocity=now.toes[i].clone().sub(old.toes[i]).divideScalar(dt);
        hit.relative=travel.clone().divideScalar(-dt);
        first=hit;
      }
    }
    return first;
  };
}

// Schnitt des relativen Segments mit dem aufgeweiteten Ball. Der Eintritt
// liefert die Flächennormale auch dann, wenn beide Endpunkte ausserhalb liegen.
function sphere(from,travel,radius){
  const a=travel.lengthSq(),b=from.dot(travel),c=from.lengthSq()-radius*radius;
  let t=0;
  if(c>0){
    const discriminant=b*b-a*c;
    if(a<1e-12 || b>=0 || discriminant<0)return null;
    t=c/(-b+Math.sqrt(discriminant));
    if(t>1)return null;
  }
  const normal=from.clone().addScaledVector(travel,t);
  if(normal.lengthSq()<1e-12)normal.copy(travel).negate();
  return {t,normal:normal.normalize()};
}

function rim(from,travel,model){
  // Der Reifen rollt um seine lokale X-Achse. Die Pfote trifft den Schlauch
  // des Torus, auch wenn sie sich der flachen Seite des Reifens nähert.
  const axis=new Vector3(1,0,0).applyQuaternion(model.quaternion);
  const parts=Math.max(1,Math.ceil(travel.length()/.012));
  for(let i=0;i<=parts;i++){
    const t=i/parts,normal=from.clone().addScaledVector(travel,t);
    const plane=normal.clone().addScaledVector(axis,-normal.dot(axis));
    if(plane.lengthSq()<1e-12)plane.set(0,1,0);
    normal.addScaledVector(plane.normalize(),-.089);
    if(normal.length()<=pad+.022)return {t,normal:normal.normalize()};
  }
  return null;
}

// Das normale Tempo schiebt das Spielzeug weg, der streifende Anteil lenkt
// es zur Seite. Die Pfote kann pro Stoss nur begrenzt Energie übertragen.
export function batImpulse(v,hit,spec){
  const {normal,velocity,relative}=hit;
  const closing=relative.dot(normal);
  if(closing<=0)return false;
  const tangent=velocity.clone().addScaledVector(normal,-velocity.dot(normal));
  v.addScaledVector(normal,closing*(1+spec.bounce)*88/(88+spec.mass));
  v.addScaledVector(tangent,.38*44/spec.mass);
  v.y=spec.id===14?0:clamp(v.y,0,spec.id===18?2.3:.72);
  v.clampLength(0,Math.min(3.7,2.21*Math.sqrt(44/spec.mass)));
  return true;
}
