import {V,clamp,mix} from './fur.js';
const T=THREE;
const Z=V(0,0,1);
// Leg receiving the leftmost photographed paw, in the order [front, hind].
// In the flat, settled pose the match is unambiguous. Re-solving halfway
// through a roll would let the two feet exchange targets in a single frame.
const restingPairs={1:[1,0],5:[0,1],7:[1,0],15:[0,0],22:[0,0],25:[0,1]};

// Lift image landmarks onto the reachable volume around a shoulder/hip.
// Image rays define the direction. Only the distance from the lens is free.
// A folded joint, belly contact and the ground limit that last coordinate.
function onRay(view,xy,near,minHeight,radius,root,ground){
  const ray=view.ray(xy),origin=view.eye;
  const depth=near.clone().sub(origin).dot(ray);
  const foot=origin.clone().addScaledVector(ray,depth);
  if(Math.abs(ray.y)>.1){
    const plane=(minHeight-origin.y)/ray.y;
    if(plane>0&&Math.abs(depth-plane)<(ground?.68:.16))
      foot.addScaledVector(ray,(plane-depth)*(ground?1:.45));
  }
  foot.y=Math.max(minHeight,foot.y);
  const delta=foot.clone().sub(root);
  if(delta.length()>radius)foot.copy(root).add(delta.setLength(radius));
  return foot;
}
export function registerPose(entry,rest,body,head,t,breath,weight=1){
  const {lens,points,id}=entry;
  const study=weight===1;
  const q=new T.Quaternion().setFromAxisAngle(Z,rest.angle),inv=q.clone().invert();
  const toWorld=p=>p.clone().sub(V(0,.181)).applyQuaternion(q).add(V(0,rest.pivot));
  const local=p=>p.clone().sub(V(0,rest.pivot)).applyQuaternion(inv).add(V(0,.181));
  const hip=local(entry.hip);
  const h=entry.head.clone();
  h.y+=.003*(breath-.7);
  const neck=local(h);
  const spine=body.bones;
  const origin=spine[2].position, shoulder=spine[5].position;
  const hd=hip.clone().sub(origin);
  const chestWorld=toWorld(shoulder);
  const chest=onRay(lens,points.chest,chestWorld,.135,entry.lounge?.18:.088,chestWorld,false);
  const sh=local(chest).sub(shoulder);
  const nape=spine[7].position;
  const nudge=neck.clone().sub(nape).multiplyScalar(.76);
  for(let i=0;i<spine.length;i++){
    const bone=spine[i],blend=clamp((i-2)/3),throat=clamp((i-5)/2.5);
    const delta=hd.clone().lerp(sh,blend).lerp(nudge,throat);
    bone.position.addScaledVector(delta,weight);
    if(entry.lounge)bone.rotation.x+=.23*weight*blend;
    if(study&&[1,5,6,7,8,9,22,23,25,26,29,31,33,34].includes(id)){
      // The loaded side spreads on the cushion, with the greatest give
      // between the last rib and the hip. Keep the neck free to turn.
      const squash=Math.exp(-(((i-3.4)/2.28)**2));
      bone.scale.x*=1+.105*squash;
      bone.scale.y*=1+.048*squash;
      if([5,8,33].includes(id)&&i<7){
        const p=toWorld(bone.position);
        p.y=Math.min(p.y,.17+.012*Math.max(0,i-4));
        bone.position.copy(local(p));
      }
    }
  }
  head.position.lerp(neck,weight);
  // Head rotation is independent from the trunk, including when upside down.
  const orientation=inv.clone().multiply(lens.quaternion).multiply(entry.face);
  head.quaternion.slerp(orientation,weight);
  const position=(leg,foot,top,mark)=>{
    const origin=toWorld(top),near=toWorld(foot);
    const ground=!entry.roll&&![4,5,32].includes(id);
    if([1,22,24,25,26,29,31,33,34].includes(id))near.y=.102;
    if(id===5||id===8||id===15||id===33)near.y=.054;
    const candidate=onRay(lens,mark,near,.042,leg.front?.437:.465,origin,ground);
    if(ground)candidate.y=.043;
    if(leg.front&&id===33){candidate.x=Math.max(candidate.x,.272);candidate.y=mark[1]>95?-.128:.04;}
    if(leg.front&&id===24)candidate.y=Math.max(.166,candidate.y);
    if(!leg.front&&[1,7,22,25,29,31,34].includes(id))candidate.y=Math.min(.196,candidate.y);
    if(study){
      // A paw folded over the chest and one underneath it can project to
      // the exact same pixel. Lift the near paw onto the visible fur.
      const height=leg.front?(
        id===25&&mark[0]<40?.409:
        id===22&&mark[0]<40?.412:
        id===7&&mark[0]>40?.263:
        id===10&&mark[0]<30?.12:
        id===5?.057:null):id===5?.056:null;
      if(height!=null){
        const ray=lens.ray(mark);
        const goal=lens.eye.clone().addScaledVector(ray,(height-lens.eye.y)/ray.y);
        const d=goal.sub(origin);
        candidate.copy(origin).add(d.clampLength(0,leg.front?.448:.477));
      }
    }
    const desired=local(candidate);
    const score=desired.distanceToSquared(foot)+.042*Number(leg.s*desired.x<-.016);
    return {desired,score};
  };
  return {
    limbs(legs){
      for(const front of [true,false]){
        let marks=front?points.front:points.hind;
        // Cropped toes continue past the edge of the frame. In a few views
        // the far leg is hidden under the body, against the blanket.
        const extra=front?{2:[[9,69],[51,69]],8:[[43.5,72],[64,103]],19:[[77,86],[106,49]],
          28:[[79,73],[104,80]],33:[[19,76],[28,100]],11:[[119,51],[114,8]],10:[[19,17],[88,68]]}:
          {18:[[81,103],[108,87]],22:[[25,79],[63,106]],23:[[-55,80],[-41,43]],26:[[98,76],[109,54]],31:[[34.5,22],[42,22]]};
        marks=extra[id]||marks;
        const pair=legs.filter(v=>v.leg.front===front);
        for(const part of pair){
          const {leg,foot,top,repose}=part;
          if(!front&&[1,7,9,13,16,18,21,22,23,24,25,26,29,31,33,34].includes(id)){
            repose.extend=mix(repose.extend||0,({7:.55,9:.45,13:.67,25:.64,29:.45})[id]??.91,weight);
          }
          if(front&&[1,6,7,8,10,13,22,23,24,25,26,29,30,31,33,34].includes(id)){
            repose.free=mix(repose.free||0,.85,weight);
            if(id===33)repose.floor=-.25;
          }
          if(study&&entry.roll)repose.followReach=front?.81:.88;
          if(study&&id===5){
            if(front)repose.free=.65;
            else repose.extend=.52;
          }
          if((!marks.length||marks.length===1)&&entry.roll){
            const tucked=V(leg.s*.115,.046,top.z+(front?.054:.091));
            foot.lerp(local(tucked),.79*weight);
          }
        }
        if(!marks.length)continue;
        const possible=pair.map(({leg,foot,top})=>marks.map(m=>position(leg,foot,top,m)));
        const cost=(i,j)=>possible[i][j]?.score||0;
        const first=weight<1&&restingPairs[id]?restingPairs[id][front?0:1]:
          (cost(0,0)+cost(1,1)<cost(1,0)+cost(0,1)?0:1);
        for(let i=0;i<marks.length&&i<2;i++){
          const j=(first+i)%2;
          const part=pair[j];
          part.foot.lerp(possible[j][i].desired,weight);
          if(front&&[1,13,22,24,25,26].includes(id))part.foot.x+=part.leg.s*.028*weight;
          if(id===26&&front){
            part.foot.z+=i===0?.16:.087;
            if(i===0)part.foot.y-=.149;
          }
          if(study&&front&&[1,7,22,25].includes(id)){
            // The relaxed wrist folds down against the chest. The pads
            // turn inward, with a gentler curve on the stretched leg.
            part.pitch+=i===0?.68:.36;
          }
          if(id===24&&front)part.foot.z+=.095;
          if(id===1&&!front)part.foot.z-=(study?.025:.051)*weight;
          if(id===22&&!front&&i===1)part.foot.z-=.046*weight;
        }
      }
    },
    tail(line){
      const base=toWorld(line[0]),guide=[base];
      for(const mark of points.tail){
        const from=guide.at(-1);
        const next=onRay(lens,mark,from,.054,.51,from,true);
        if(next.distanceTo(from)>.027)guide.push(next);
      }
      if(guide.length===1){
        // In close-ups there is no observed tip. Keep it behind the haunch.
        guide.push(base.clone().add(V(.07,0,-.17)),V(.163,.052,base.z-.305),V(.186,.055,base.z-.51));
      }
      const path=new T.CatmullRomCurve3(guide);
      for(let i=1;i<line.length;i++){
        const p=path.getPoint(i/(line.length-1));p.y=Math.max(.046,p.y);
        line[i].lerp(local(p),weight);
      }
    }
  };
}
