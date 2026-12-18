import {V,grid,mesh,PI,sin,cos,mix,clamp,max,sqrt} from './fur.js';

// The shoulder or hip, leg, paw and pads all share a single sleeve. The
// duplicated edge is the cylindrical UV seam, including on the sole.
const N=36, shaft=30, soleRows=20;
const footRings=[
  // height, lengthwise centre, half width, half length, toe definition
  [.033,-.012,.038,.039,0],
  [.027,-.010,.039,.041,.03],
  [.021,-.005,.041,.046,.12],
  [.015,.002,.044,.052,.34],
  [.009,.009,.047,.059,.59],
  [.002,.014,.050,.063,.81],
  [-.005,.016,.052,.065,.97],
  [-.012,.017,.0525,.065,1],
  [-.019,.017,.052,.063,.94],
  [-.024,.017,.0505,.061,.85],
  [-.028,.017,.049,.059,.74],
  [-.029,.017,.047,.057,.61]
];
const soleStart=footRings.length-1;
for(let j=1;j<=soleRows;j++){
  const r=1-j/soleRows;
  footRings.push([-.0302+.0012*r**5,.007+.010*r,.047*r,.057*r,.61*r**3]);
}
const rows=shaft+footRings.length-1;
const xs=[],zs=[],angles=[];
for(let i=0;i<=N;i++){
  // Spend more samples on the front arc where the toes meet.
  const a=PI*(i<6?i/12:i<=30?.5+(i-6)/24:1.5+(i-30)/12);
  xs.push(sin(a));zs.push(-cos(a));angles.push(a);
}

const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const gauss=x=>Math.exp(-x*x);
function solveJoint(top,wrist,front,side) {
  const delta=wrist.clone().sub(top),len=max(.001,delta.length());
  delta.multiplyScalar(1/len);
  const upper=front?.157:.161, lower=front?.17:.176;
  const h=clamp((upper*upper-lower*lower+len*len)/(2*len),len*.23,len*.70);
  const bend=V(0,-delta.z,delta.y).normalize();
  const joint=top.clone().addScaledVector(delta,h).addScaledVector(bend,(front?.7:-.73)*sqrt(max(0,upper*upper-h*h)));
  joint.x+=side*(front?.005:.024);
  return joint;
}

// The two middle toes project further forward. The pad below each digit is
// oval and tilted towards the centre. Two lobes at the front and three at
// the heel give the metacarpal / metatarsal pad its scalloped outline.
function padField(x,z){
  const u=Math.abs(x);
  const oval=(cx,cz,rx,rz,slope=0)=>((u-cx+slope*(z-cz))/rx)**2+((z-cz)/rz)**2;
  return Math.min(
    oval(.0115,.051,.0089,.013,-.08),oval(.032,.035,.0087,.0125,-.23),
    oval(.009,.005,.013,.014),oval(.017,-.009,.011,.012),
    oval(0,-.012,.0115,.0135),oval(0,-.003,.023,.013)
  );
}
function toeShape(j,i,front){
  const [h,center,rx,rz,k]=footRings[j],x=xs[i],z=zs[i];
  const a=Math.abs(i-18),groove=gauss(a/.79)+gauss((a-4)/.85);
  const lobes=gauss((a-2)/1.45)+gauss((a-6)/1.48);
  const sep=k*groove,round=k*lobes;
  const px=x*(rx+.0023*round-.0031*sep);
  const pz=center+rz*z+.004*round-.0068*sep;
  const field=padField(px,pz);
  const under=smooth((j-soleStart+2)/3);
  const pad=under*smooth((1.20-field)/.72);
  const relief=under*(.0045*smooth((1.54-field)/1.29)+.00365*max(0,1-field));
  const py=h+(.0047*round-.0061*sep)*clamp((.001+h)/.009)
    +.0017*sep*smooth((-h-.016)/.01)-relief;
  const pigment=(1+.13*round-.39*sep)*(1-.82*pad);
  // The back paw has a longer, slightly narrower metatarsal region.
  return {x:px*(front?1.025:.985),y:py,z:pz+(front?0:.009*smooth((pz+.015)/.092)),
    pigment,pad,flat:smooth((j-3)/7),curl:smooth((pz-.014)/.062)};
}
const footShapes=[false,true].map(front=>footRings.map((_,j)=>xs.map((_,i)=>toeShape(j,i,front))));

// Use one shared leg material. A planar projection prevents the coat from
// converging into a whirl at the centre of the sole. Pads have a smoother
// cutaneous surface and only a trace of the coat's colour variation.
const skins=new WeakMap();
function limbFur(fur){
  if(!fur.map||!fur.isMeshStandardMaterial)return fur;
  if(skins.has(fur))return skins.get(fur);
  const mat=fur.clone();
  mat.onBeforeCompile=(shader,renderer)=>{
    fur.onBeforeCompile.call(mat,shader,renderer);
    shader.vertexShader='attribute vec4 soleData;\nvarying vec4 vSole;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvSole=soleData;');
    shader.fragmentShader='varying vec4 vSole;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 guardHair=texture2D(map,vSole.xy).rgb;
        vec3 shortCoat=mix(diffuseColor.rgb,guardHair,vSole.z);
        diffuseColor.rgb=mix(mix(shortCoat,vec3(.153,.16,.18),.18*vSole.z),
          vec3(.155,.124,.142)+guardHair*.035,smoothstep(.15,.62,vSole.w));
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.48,vSole.w);
      `);
  };
  skins.set(fur,mat);
  return mat;
}

function radius(profile,v){
  const k=clamp(v)*(profile.length-1),i=Math.min(profile.length-2,Math.floor(k));
  const a=profile[max(i-1,0)],b=profile[i],c=profile[i+1],d=profile[Math.min(profile.length-1,i+2)],f=k-i;
  return b+.5*f*((c-a)+f*((2*a-5*b+4*c-d)+f*(3*(b-c)+d-a)));
}

// Rounded uniform cubic B-spline. Extrapolating the end controls keeps the
// shoulder and wrist fixed, while avoiding a knife edge on a folded hock.
function along(points,q,p){
  const u=clamp(q)*4,i=Math.min(3,Math.floor(u)),t=u-i,f=1-t;
  const a=f*f*f/6,b=(4-6*t*t+3*t*t*t)/6,c=(4-6*f*f+3*f*f*f)/6,d=t*t*t/6;
  return p.copy(points[i]).multiplyScalar(a).addScaledVector(points[i+1],b)
    .addScaledVector(points[i+2],c).addScaledVector(points[i+3],d);
}

// Approximate the moving rib cage and haunches with overlapping, scaled
// sections of the same spine. Taper the pressure where two sections join.
function clearance(point,spine,margin){
  let depth=-1;
  for(let i=1;i<=7;i++){
    const b=spine[i],p=b.position;
    const x=(point.x-p.x)/b.scale.x,y=(point.y-p.y)/(1.085*b.scale.y),z=(point.z-p.z)/.91;
    const gap=b.userData.radius+margin-sqrt(x*x+y*y+z*z);
    const join=max(0,.024-Math.abs(depth-gap));
    depth=max(depth,gap)+join*join/.096;
  }
  // Continuous onset of contact, including the last few millimetres of fur.
  return depth<.012?max(0,depth+.012)**2/.048:depth;
}

export function leg(parent,s,front,fur){
  const paw=new THREE.Object3D();
  paw.name=front?'Vorderpfote':'Hinterpfote'; parent.add(paw);
  const tips=footShapes[Number(front)],sole=[];
  const geo=grid(N,rows,(u,v)=>{
    const row=Math.round(v*rows),q=row/shaft;
    const tip=row>=shaft?tips[row-shaft][Math.round(u*N)]:null;
    sole.push(tip?.x*2.1||0,tip?.z*4.2||0,tip?.flat||0,tip?.pad||0);
    const flow=sin(67*q+2.65*cos(2*PI*u)+.69*sin(31*q+4*PI*u));
    const shade=.88+.105*smooth(q)-(front?.19:.081)*gauss((q-.48)/.22)
      +(front?.18:.102)*flow*gauss((q-.64)/.27);
    return [0,v,0,tip?tip.pigment:shade];
  });
  geo.setAttribute('soleData',new THREE.Float32BufferAttribute(sole,4));
  // Keep guard hairs at the same scale along the upper and lower leg.
  for(let j=0;j<=rows;j++)for(let i=0;i<=N;i++){
    const q=j/shaft;
    geo.attributes.uv.setXY(j*(N+1)+i,angles[i]/(2*PI),j<=shaft?1.53*q:1.53+.026*(j-shaft));
  }
  const limb=mesh(parent,geo,limbFur(fur),0,0,0,front?'shoulder':'thigh');
  limb.castShadow=true;limb.frustumCulled=false;
  limb.userData.paw=paw;
  const profile=front?[.007,.064,.078,.075,.065,.056,.049,.043,.039,.038]:
    [.009,.091,.114,.111,.094,.072,.054,.046,.04,.038];
  const p=V(),xAxis=V(),zAxis=V(),tangent=V(),d=V(),v=V(),w=V(),axis=V(),downFoot=V();
  const pos=geo.attributes.position,norm=geo.attributes.normal;
  pos.setUsage(THREE.DynamicDrawUsage);norm.setUsage(THREE.DynamicDrawUsage);
  const joints=[],limbState={s,front,paw,joints,set,skin:limb};
  function set(origin,target,lift,fold,rest={}){
    const top=origin.clone(),foot=target.clone(),back=clamp(rest.back||0),side=clamp(rest.side||0);
    const repose=clamp(back+side),flex=clamp(rest.flex||0,-1,1);
    const extension=rest.extend||0,free=rest.free||0;
    const spine=rest.spine;
    // On the floor the load-bearing toes stay put. When folded, they rest
    // beside the haunch, on the same side of the body as the knee.
    const folded=clamp(fold);
    const under=smooth(side*2)*smooth(-s*sin(rest.angle||0));
    if(spine&&!limbState.contact){
      const base=spine[front?5:2].position;
      const raisedPaw=smooth((foot.y-.044)/.094);
      if(!front){
        const minX=.119*folded;
        foot.x+=s*folded*max(0,minX-s*(foot.x-base.x));
      }
      const force=max(folded,raisedPaw);
      const contact=front?.014:.038;
      const shift=force*clearance(foot,spine,contact);
      const lower=smooth((foot.y-.038)/.092);
      const toward=smooth((base.y-foot.y+.023)/.123)*lower;
      foot.x+=s*shift*(front?.76:1.14)*(1-.86*under);
      foot.y-=shift*((front?.75:.56)*toward+.72*under);
      foot.z+=shift*(front?.92:.12);
    }
    const yaw=s*(.045+.12*fold+(front?.13:.095)*back+.13*side+.52*extension+.15*free);
    const raised=front?smooth((foot.y-.105)/.185)*(1-repose):0;
    // While the paw passes the chest, draw the elbow back to leave room
    // for the forearm. At full reach the shoulder brings it forward again.
    const foldedArm=raised*smooth((.55-foot.y)/.13);
    // Bring the toes up with the forearm as the paw passes the chin. A
    // planted paw keeps its level sole. Lift remains the animated wrist cue.
    const reachAngle=Math.atan2(max(.052,foot.z-top.z+.058),top.y-foot.y);
    const pitch=lift+raised*clamp(reachAngle-.46,0,1.94)
      +back*((front?.53+s*.21:.49)-.16*flex)+side*(.24-.10*flex)-extension*1.16-free*.76;
    const roll=front?-s*(back*(.81+.16*s)+.62*side+.22*raised)
      :s*(.19*back+.12*side+.59*extension+.36*free);
    const support=side>0&&Number.isFinite(rest.angle)&&Number.isFinite(rest.pivot);
    const nx=support?sin(rest.angle):0,ny=support?cos(rest.angle):1;
    // Convert clearance above the blanket back to the rolled torso's frame.
    function supportJoint(point,clearance){
      const gap=rest.pivot-(rest.floor||0)+nx*point.x+ny*(point.y-.181);
      const h=max(0,clearance-gap)*smooth(side*3);
      point.x+=nx*h;point.y+=ny*h;
    }
    if(support){
      supportJoint(foot,.053);
      if(spine&&!front&&!limbState.contact){
        // The lower hind paw passes underneath the belly. Once it touches
        // the blanket, the remaining clearance must be along its plane.
        const crossing=smooth((-s*nx-.45)/.4);
        const slide=clearance(foot,spine,.036)*crossing;
        foot.x-=s*ny*slide;
        foot.y+=s*nx*slide;
      }
    }
    paw.position.copy(foot);
    paw.rotation.set(-pitch,yaw,roll,'YXZ');
    if(rest.followReach){
      // Share a long reach between the ankle and the foot. The toes lead
      // the wrist on an outstretched limb instead of turning at 90 degrees.
      const direction=foot.clone().sub(top);
      const reach=smooth((direction.length()-.14)/.25);
      const toe=V(0,-.96,.28).applyQuaternion(paw.quaternion);
      const bend=new THREE.Quaternion().setFromUnitVectors(toe,direction.normalize());
      paw.quaternion.premultiply(new THREE.Quaternion().slerp(bend,rest.followReach*reach));
    }
    // A relaxed forepaw curls over the chest. On the lower shoulder the
    // outside edge rests on the blanket, even when the toes point forwards.
    if(front&&repose){
      const tuck=rest.followReach ? smooth((lift-.16)/.45) : .48*smooth(free/.26);
      paw.rotateX(-back*tuck*.70-repose*tuck*.36);
    }
    if(support)paw.rotateZ(-nx*smooth(side*3)*.58);
    if(spine&&!front){
      // Flex the hock as the lower paw rolls onto its outer edge. Without
      // this bend the wrist points back inside the moving haunch.
      // Let the toes come down as the weight transfers from flank to
      // sole. Retaining the full flex here would put the load on the heel.
      paw.rotateX(-.97*smooth(-s*nx*1.85)*smooth(1.25+ny)*(1-smooth((ny-.16)/.49)));
    }
    if(spine&&support&&!limbState.contact){
      // As the chest lifts out of a side pose, first extend the two lower
      // legs to the blanket. Measure their lowest toe in the rolled frame,
      // otherwise a tilted paw can float even while the shoulder carries it.
      const load=smooth(-s*nx/.19)*smooth((ny-.16)/.31);
      if(load>0){
        d.set(nx,ny,0).applyQuaternion(paw.quaternion.clone().invert());
        let low=0;
        for(const ring of tips)for(const toe of ring)
          low=Math.min(low,d.x*toe.x+d.y*toe.y+d.z*toe.z);
        const gap=rest.pivot+nx*foot.x+ny*(foot.y-.181)+low;
        // Allow the subsequent pad compression to settle at 1–2 mm.
        const reach=load*max(0,gap+.008);
        foot.x-=nx*reach;foot.y-=ny*reach;
        paw.position.copy(foot);
      }
    }
    const wrist=V(0,.033,-.012).applyQuaternion(paw.quaternion).add(foot);
    const joint=solveJoint(top,wrist,front,s);
    if(!front){
      top.x+=s*.007*fold;
      joint.x-=s*.016*fold;
      const raised=smooth((foot.y-.143)/.119);
      joint.x=mix(joint.x,foot.x+s*.036,raised);
      joint.z=mix(joint.z,top.z+.094,raised);
      joint.y=mix(joint.y,top.y-.019,raised);
    }
    const mid=joint.clone().lerp(wrist,.56);
    const down=smooth((.275-top.y)/.14);
    if(front){
      const contact=smooth((.16-foot.y)/.1);
      joint.y=mix(joint.y,.104,down*contact);
      joint.z=mix(joint.z,top.z+.006,down*contact);
      mid.y=mix(mid.y,.092,down*contact);
      mid.z-=.014*down*contact;
      mid.z=mix(mid.z,wrist.z-.008,(1-down)*contact*.55);
      top.z-=.013*fold;
      // During washing or catching the elbow stays below the shoulder.
      // Raising only the paw would otherwise put the elbow above the wrist.
      joint.lerp(V(top.x+s*.036,top.y-.103,top.z+.019),raised);
      joint.z-=.11*foldedArm;
      mid.lerp(joint.clone().lerp(wrist,.54),raised);
    }else{
      joint.y=mix(joint.y,.112,down);
      joint.z=mix(joint.z,top.z+.106,down);
      mid.y=mix(mid.y+.017,.068,down);
      mid.z=mix(mid.z-.034*(1-fold),top.z-.025,down);
      mid.x+=s*.028*smooth((foot.y-.143)/.119);
    }
    joint.y=max(.08,joint.y);mid.y=max(.055,mid.y);
    if(repose){
      // With the torso rolled onto its back, local negative Y points up.
      // Keep the femur and tibia clear of the lateral surface of the pelvis.
      const belly=clamp(back/repose);
      if(front){
        joint.lerp(V(top.x+s*(.058+.024*belly),mix(top.y,wrist.y,.39),top.z-.052),repose);
        mid.lerp(V(mix(top.x,foot.x,.57)+s*.045,mix(top.y,wrist.y,.76),wrist.z-.043),repose);
      }else{
        joint.lerp(V(top.x+s*(.063+.032*belly),mix(top.y,foot.y,.40),top.z+.14+.011*belly),repose);
        mid.lerp(V(mix(top.x,foot.x,.59)+s*(.042+.020*belly),mix(top.y,foot.y,.69),
          Math.min(top.z-.035,wrist.z-.022)-.042*belly),repose);
      }
    }
    if(extension||free){
      const amount=extension||free;
      joint.lerp(top.clone().lerp(wrist,.39).add(V(s*.041,0,front?-.042:.051)),amount);
      mid.lerp(top.clone().lerp(wrist,.76).add(V(s*.026,-.01,front?-.019:-.038)),amount);
    }
    if(spine){
      const weight=clearance(joint,spine,front?-.016:-.014);
      joint.x+=s*weight*(1.14-.86*under);
      joint.y-=weight*(.46+.59*under);
      joint.z+=weight*(front?.21:.12);
    }
    if(support){
      supportJoint(joint,front?.064:.081);
      supportJoint(mid,front?.045:.052);
    }
    // Align the end of the forearm with the wrist. Distribute the bend
    // between the elbow and the carpus, without moving the toe anchor.
    downFoot.set(0,-1,0).applyQuaternion(paw.quaternion);
    d.subVectors(wrist,mid);
    const span=clamp(d.length(),.053,.139-(front||!spine?0:.065*folded*down));
    d.normalize();
    const turn=smooth((.88-d.dot(downFoot))/.96);
    d.lerp(downFoot,.23+.52*turn).normalize();
    mid.copy(wrist).addScaledVector(d,-span);
    if(spine){
      const weight=clearance(mid,spine,.018);
      mid.x+=s*weight*(1.14-.99*under);
      mid.y-=weight*(.61+.75*under);
      mid.z+=weight*(front?.34:0);
    }
    if(support)supportJoint(mid,front?.045:.052);
    const cap=top.clone().add(V(-s*.035,.072,-.019));
    joints.splice(0,joints.length,cap,top,joint,mid,wrist,foot);
    const path=[cap.clone().multiplyScalar(2).sub(top),cap,top,joint,mid,wrist,wrist.clone().multiplyScalar(2).sub(mid)];
    axis.subVectors(wrist,top).normalize();
    // Transport the wrist frame back up the limb. Blending two unrelated
    // cross-sections can turn a flexed ankle inside out on a rolled torso.
    xAxis.set(1,0,0).applyQuaternion(paw.quaternion);
    for(let j=shaft-1;j>=0;j--){
      const q=j/shaft;
      along(path,q,p);along(path,q+.025,w);along(path,q-.025,v);
      tangent.subVectors(w,v).normalize();
      const fade=smooth(1-(1-q)/(.29+.16*foldedArm));
      // Share the angle of a tight bend between several rings. This keeps
      // the inside of a flexed joint from pinching through the shin.
      tangent.lerp(axis,(.12+.31*repose)*(1-fade)).normalize().lerp(downFoot,fade).normalize();
      zAxis.crossVectors(tangent,xAxis).normalize();xAxis.crossVectors(zAxis,tangent).normalize();
      const r=radius(profile,q)*(front?1:1-(.27-.18*repose)*fold*gauss((q-.32)/.25))
        *(1+(.066+.03*repose)*gauss((q-.84)/.115));
      const stretch=front?1-.09*fold*gauss((q-.30)/.22):1+(.14-.11*fold)*gauss((q-.34)/.23);
      for(let i=0;i<=N;i++){
        const idx=j*(N+1)+i;
        const X=xs[i]*r,Z=zs[i]*r*stretch;
        v.copy(p).addScaledVector(xAxis,X).addScaledVector(zAxis,Z);
        if(!repose&&foot.y<.048&&v.y<.001)v.y=.001;
        pos.setXYZ(idx,v.x,v.y,v.z);
      }
    }
    const curl=repose*(.0048+.0042*flex);
    for(let j=0;j<tips.length;j++)for(let i=0;i<=N;i++){
      const a=tips[j][i];
      d.set(a.x,a.y-curl*a.curl,a.z+curl*1.8*a.curl*a.y/.07).applyQuaternion(paw.quaternion).add(foot);
      pos.setXYZ((j+shaft)*(N+1)+i,d.x,d.y,d.z);
    }
    if(support){
      // Compress the last few millimetres of coat continuously at contact.
      for(let i=0;i<pos.count;i++){
        const gap=rest.pivot-(rest.floor||0)+nx*pos.getX(i)+ny*(pos.getY(i)-.181);
        if(gap>=.009)continue;
        const h=.00075+.00825*Math.exp((gap-.009)/.00825)-gap;
        pos.setX(i,pos.getX(i)+nx*h);pos.setY(i,pos.getY(i)+ny*h);
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
    // A seated shoulder joins the underside of the chest much farther
    // down the sleeve. Carry the rib cage's shade to the elbow there.
    const seated=front?smooth((top.y-.26)/.09)*clamp(fold)*(1-repose):0;
    for(let j=0;j<shaft*(.61+.19*seated);j++){
      const amount=(1-smooth((j/shaft-.29-.18*seated)/(.32+.01*seated)))*(front?.88:.51);
      for(let i=0;i<=N;i++){
        const index=j*(N+1)+i;
        d.fromBufferAttribute(pos,index);
        d.set(d.x,d.y-top.y+(front?.027*seated:.017),d.z-top.z+(front?.024+.038*seated:.077)).normalize();
        v.fromBufferAttribute(norm,index).lerp(d,amount).normalize();
        norm.setXYZ(index,v.x,v.y,v.z);
      }
    }
    for(let j=0;j<rows;j++){
      const first=j*(N+1);
      v.fromBufferAttribute(norm,first).add(w.fromBufferAttribute(norm,first+N)).normalize();
      norm.setXYZ(first,v.x,v.y,v.z);norm.setXYZ(first+N,v.x,v.y,v.z);
    }
    // All vertices of the final cap describe the same point.
    for(let i=0;i<=N;i++)norm.setXYZ(rows*(N+1)+i,downFoot.x,downFoot.y,downFoot.z);
    geo.computeBoundingSphere();
  }
  return limbState;
}
