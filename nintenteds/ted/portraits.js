// Angles are measured in degrees here. Head angles are relative to the
// photographer. The rig works in metres, the lens in vertical field of view.
import {marks} from './landmarks.js';
const T=THREE, radians=Math.PI/180;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const poses=[
 // id, title, base, azimuth, elevation, torso roll, head yaw/pitch/roll, eyelids, skull width / photo width
 [1,'Auf dem hellen Boden','backSleep',81,68,154, -8,-8,77,.78,.25],
 [2,'Der prüfende Blick','lie',51,11,0, -8,10,-6,.71,.74],
 [3,'An der Tischkante','lie',0,26,0, -6,13,-9,.8,.47],
 [4,'Im Schrank','lie',-21,13,0, 5,-4,3,.96,.32],
 [5,'Sonnenplatz','lie',48,55,57, 1,18,1,.91,.46],
 [6,'Auf dem Sofa','sideSleep',-85,30,-130, 47,-18,-118,.02,.29],
 [7,'Im Bett','sideSleep',59,31,123, -22,1,105,.03,.214],
 [8,'Angelehnt','sideSleep',60,29,35, -17,10,14,.18,.37],
 [9,'Alle Viere in die Luft','backSleep',82,21,146, -78,-14,110,.03,.185],
 [10,'Tief eingeschlafen','sideSleep',28,57,86, -42,19,79,0,.62],
 [11,'Noch fünf Minuten','sideSleep',33,42,115, -5,-7,102,.19,.82],
 [12,'Aufmerksam auf dem Bett','sit',-29,17,0, 0,9,3,.92,.28],
 [13,'Eine Pfote frei','backSleep',16,34,122, 9,0,118,.63,.25],
 [15,'Die Geschäftsleitung','sit',13,-6,0, -1,5,4,.75,.272],
 [16,'Lässig zurückgelehnt','lounge',47,14,28, 6,3,9,.86,.306],
 [17,'Auf der kleinen Matte','lie',134,17,0, -91,16,5,.34,.192],
 [18,'Kopf zur Seite','lounge',63,17,6, 0,9,17,.77,.262],
 [19,'Ganz nah','sideSleep',64,35,52, -10,6,68,.76,.627],
 [20,'Unter der Bettdecke','sideSleep',128,42,57, -100,13,21,0,.25],
 [21,'Im Kinosessel','lounge',5,13,-17, -5,9,-5,.74,.285],
 [22,'Ausgestreckt','backSleep',79,55,161, 0,-3,26,0,.29],
 [23,'Pfoten voraus','backSleep',-84,25,-150, 5,0,-127,0,.31],
 [24,'Über die Kante','sideSleep',65,30,54, -36,-3,69,0,.229],
 [25,'Bauch in die Sonne','backSleep',78,67,152, -28,2,80,.02,.204],
 [26,'Kopfüber','backSleep',65,14,134, -4,-5,171,.07,.265],
 [27,'Der Spielzeugkorb','stand',-18,56,0, 3,6,-4,.97,.235],
 [28,'Auf Wache','lie',-60,6,0, 3,11,-4,.78,.354],
 [29,'Feierabend','backSleep',-97,34,-133, 37,-27,-65,.04,.263],
 [30,'Im Sonnenstrahl','sideSleep',62,37,54, -24,4,63,.21,.675],
 [31,'Lang machen','sideSleep',-101,39,45, 82,-13,-46,0,.172],
 [32,'Direkt auf dich zu','stand',6,12,0, -4,19,-8,.74,.598],
 [33,'Pause am Schreibtisch','sideSleep',74,15,12, -67,8,18,0,.19],
 [34,'Der Länge nach','sideSleep',115,58,51, -127,2,23,0,.283]
];
const aspects=[0,9/16,597/1280,3/4,3/4,9/16,9/16,16/9,3/4,16/9,9/16,9/16,9/16,9/16,0,3/4,9/16,9/16,3/4,9/16,9/16,9/16,9/16,16/9,1280/1029,16/9,16/9,9/16,9/16,9/16,9/16,16/9,721/1280,16/9,9/16];
const k=2*Math.tan(16*radians);

function solveCamera(entry,az,el,width){
  const {hip,head,points,aspect}=entry;
  const axis=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
  const x=V(Math.cos(az),0,-Math.sin(az)),y=axis.clone().cross(x);
  const mid=hip.clone().lerp(head,.5);
  const half=head.clone().sub(mid);
  const d=axis.dot(half),px=x.dot(half)*2,py=y.dot(half)*2;
  const lens=([u,v])=>new T.Vector2((u/100-.5)*k*aspect,(.5-v/100)*k);
  const qh=lens(points.head),qp=lens(points.hip);
  if(entry.id===33)qh.x+=.075;
  if(entry.id===23)qh.y+=.041;
  if(entry.id===11)qh.x+=.032;
  const ab=qh.clone().sub(qp),tv=qh.clone().add(qp).multiplyScalar(d);
  // Perspective fit of skull and pelvis. For a cropped pelvis, prefer the
  // measured width of the face to an extrapolation beyond the photograph.
  const a=Math.max(.00001,ab.lengthSq()),b=ab.dot(tv),c=tv.lengthSq()-px*px-py*py;
  const fit=(b+Math.sqrt(Math.max(0,b*b-a*c)))/a;
  const size=.31/(width*k*aspect)+d;
  const cropped=points.hip.some(v=>v<0||v>100);
  let dist=Math.max(.72,Math.min(size*1.19,Math.max(size*.84,T.MathUtils.lerp(fit,size,cropped?.87:.38))));
  dist*=({1:.953,2:1.02,3:.94,4:.91,5:.925,6:.96,7:.96,8:.86,9:.97,10:1.08,11:1.11,12:1.05,13:.93,15:1.012,16:.94,18:.91,19:.93,20:.98,21:1.07,22:.88,23:1.05,24:1.08,25:1.11,26:1.08,28:1.07,29:.96,30:1.08,31:1.026,32:.943,33:1.09,34:1.05})[entry.id]||1;
  const dir=ab.multiplyScalar(dist).sub(tv);
  let roll=Math.atan2(py,px)-Math.atan2(dir.y,dir.x);
  roll=Math.atan2(Math.sin(roll),Math.cos(roll));
  const horizon={2:0,3:0,4:0,5:.867,8:.29,12:.005,15:0,16:.026,18:.065,21:-.04,27:0,28:0,32:-.06};
  if(entry.id in horizon)roll=horizon[entry.id];
  const right=x.clone().multiplyScalar(Math.cos(roll)).addScaledVector(y,Math.sin(roll));
  const up=axis.clone().cross(right);
  const eye=head.clone().addScaledVector(axis,dist-d)
    .addScaledVector(right,-qh.x*(dist-d)).addScaledVector(up,-qh.y*(dist-d));
  const target=eye.clone().addScaledVector(axis,-dist);
  const quaternion=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,axis));
  entry.lens={axis,right,up,eye,quaternion,ray(p){
    const q=lens(p);
    return axis.clone().negate().addScaledVector(right,q.x).addScaledVector(up,q.y).normalize();
  }};
  return [az,el,roll,dist,...target.toArray()];
}

export const portraits=poses.map(([id,title,base,az,el,roll,yaw,pitch,tilt,open,width])=>{
  const sit=base==='sit',lounge=base==='lounge',stand=base==='stand';
  const hip=sit?V(0,.171,-.151):stand?V(0,.36,-.254):lounge?V(.037,.185,-.198):V(.005,.183,-.269);
  const head=sit?V(-.022,.611,.137):stand?V(0,.484,.297):lounge?V(-.04,.491,.196):V(0,roll?.166:.236,.327);
  if([2,3,4,5,28].includes(id))head.y=.318;
  if(id===12)head.y=.501;
  if(id===32){head.y=.46;head.x=-.048;}
  if(id===15)head.y=.633;
  if([1,7,9,13,22,23,24,25,26,29,33].includes(id))head.z=.405;
  if(id===26){head.x=.035;head.y=.208;}
  if(id===33)head.y=.169;
  if(id===24)head.y=.223;
  if(id===5)head.y=.292;
  if(id===8)head.y=.193;
  const chin=marks[id].chin,centre=marks[id].head;
  if(chin&&[1,6,7,11,13,19,23,24,25,26,29,30].includes(id)){
    tilt=Math.atan2((chin[0]-centre[0])*aspects[id],chin[1]-centre[1])/radians;
  }
  const entry={id,title,action:lounge?'sit':base,lounge,hip,head,open,roll:roll*radians,
    face:new T.Quaternion().setFromEuler(new T.Euler(pitch*radians,yaw*radians,tilt*radians,'ZXY')),
    aspect:aspects[id],points:marks[id]};
  entry.camera=solveCamera(entry,az*radians,el*radians,width);
  return entry;
});
