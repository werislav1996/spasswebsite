import {V,clamp,mix,sin,PI} from './fur.js';
import {ease} from './sequences.js';

// The mouth and the toy must use the same point, including head scale and tilt.
function bite(out,r){
  return out.set(0,-.083-r*.25,.149+r*.58);
}
export function mouthPoint(ted,r,out=V()){
  return ted.head.localToWorld(bite(out,r));
}

// A short nod brings the jaws to the object. Keep the last reachable target
// in body space while rising, even when interrupted or starting the return.
export function playMotion(){
  const aim=V(),offset=V(),destination=V();
  let dip=0,grip=0,radius=.062;
  function update(cue,dt,root){
    const kind=cue?.kind;
    const down=kind==='pickup'||kind==='drop';
    if(down){
      radius=cue.r;
      if(kind==='pickup'){
        root.worldToLocal(aim.copy(cue.point));
        aim.set(clamp(aim.x,-.092,.092),radius,clamp(aim.z,.35,.445));
      }else aim.set(0,radius,.395);
    }
    dip=clamp(dip+dt*(down?2.5:-2.9));
    grip=mix(grip,kind==='carry'||down?1:0,1-Math.exp(-dt*13));
    return ease(dip,0,1);
  }
  function nod(head,amount){
    if(!amount)return;
    const yaw=clamp(Math.atan2(aim.x,aim.z),-.28,.28);
    head.rotation.x=mix(head.rotation.x,.97,amount);
    head.rotation.y=mix(head.rotation.y,yaw,amount);
    head.rotation.z*=1-amount;
    bite(offset,radius).multiply(head.scale).applyQuaternion(head.quaternion);
    head.position.lerp(destination.subVectors(aim,offset),amount);
  }
  return {update,nod,get jaw(){return .32*grip+.13*sin(PI*dip)}};
}

// On a slow roll the pads settle first. The second, shorter movement
// pushes past the ball. Only the toe touching it can transfer momentum.
export function pinStroke(point,t){
  const push=ease(t,.232,.338);
  point.x+=-.016+.051*push;
  point.z+=-.041+push*(.064-.037*push);
  point.y+=.037-.014*push;
}
