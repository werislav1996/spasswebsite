import {toyModel,release} from '../toys/objects.js';
import {V,clamp} from './fur.js';

// A familiar toy occasionally comes back without a prompt. Its place follows the animated jaw.
export function gifts(scene,actor,ted) {
  let item,previous,releasePoint;
  const muzzle=V();
  return ()=>{
    const e=actor.surprise;
    if(e!==previous){
      if(item)release(item);
      previous=e;
      item=e?toyModel(e.kind):null;
      if(item)scene.add(item);
      releasePoint=null;
    }
    if(!e)return;
    ted.head.localToWorld(muzzle.set(0,-.094,.183));
    if(e.kind===13){
      // The gap below the sofa is 8.3 cm. This bell is 7 cm in diameter.
      item.scale.setScalar(.55);
      item.position.copy(e.from);
      const rolling=clamp((e.t-.38)*1.33),reach=e.phase==='reach'?clamp((e.t-.35)*1.12):0;
      const distance=e.phase==='inspect'?-.18*rolling*(2-rolling):-.18+.56*reach*(2-reach);
      item.position.z+=distance;item.position.x+=.19*reach;
      item.rotation.x=distance/.035;
    }else if(e.phase==='inspect'){
      item.position.copy(e.from);
    }else if(e.phase==='carry'){
      item.position.lerpVectors(e.from,muzzle,clamp(e.t*4));
      item.rotation.z=.16*Math.sin(e.t*7);
    }else{
      releasePoint??=muzzle.clone();
      const t=clamp(e.t*2.8);item.position.copy(releasePoint);
      item.position.y+=t*t*(.068-releasePoint.y);item.position.z+=.137*t;
    }
  };
}
