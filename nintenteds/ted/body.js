import {coatSurface} from './coat-join.js';
import {tailMotion} from './tail.js';
import {V,grid,mesh,hairs,PI,sin,cos,mix,clamp} from './fur.js';
const T=THREE;
const profile=[[0,.34,-.432,0,0],[0,.349,-.366,.14,.147],[0,.36,-.254,.184,.176],
 [0,.352,-.08,.167,.173],[0,.363,.071,.17,.18],[0,.371,.179,.157,.18],[0,.404,.252,.129,.141],[0,.442,.287,.093,.103],[0,.478,.34,0,0]];
// Y, Z, pitch and breadth measured along the seated silhouette. The thorax
// turns up between the forelegs, while the pelvis lowers and broadens.
const seated=[
  [.143,-.309,.04,1.08],[.147,-.243,.1,1.21],[.17,-.151,.264,1.28],
  [.245,-.076,.525,1.115],[.32,-.003,.747,1.025],[.401,.049,.91,1.075],
  [.473,.081,.91,1.07],[.531,.111,.78,1.055],[.57,.139,.71,1]
];
// A smooth axial loft with two-bone skinning at each ring.
export function spine(parent,fur){
  const bones=profile.map((p,i)=>{
    const b=new T.Bone();b.userData.radius=p[3]; b.name='Wirbel '+i;b.position.set(...p.slice(0,3));return b;
  });
  const path=new T.CatmullRomCurve3(profile.map(p=>V(p[1],p[2],p[3]))), idx=[],weights=[];
  const cols=72,rows=96;
  const geo=grid(cols,rows,(u,v)=>{
    const {x:y,y:z,z:r}=path.getPoint(v),w=v*(bones.length-1),a=Math.min(Math.floor(w),bones.length-2),b=w-a;
    idx.push(a,a+1,0,0);weights.push(1-b,b,0,0);
    const angle=PI*2*u,h=r*mix(1.04,1.11,sin(v*PI));
    const bib=clamp((v-.44)*3.2)*clamp((-cos(angle)+.2)*1.25);
    // Short tufts break up the folds under the chin without making rings.
    const ripple=.63*sin(90*v+3.7*cos(3*angle)+1.42*sin(41*v+angle*6))
      +.37*sin(62*v+4.4*cos(5*angle)-1.31*sin(33*v-angle*7));
    const ventral=clamp((-cos(angle)+.26)*1.17);
    const belly=ventral*Math.exp(-((v-.397)**2)/.045);
    const flank=sin(85*v+2.6*cos(3*angle)+.83*sin(48*v-angle*4));
    const edge=r*(1+.01*ripple*bib+.016*flank*belly);
    return [sin(angle)*edge,y+cos(angle)*h*(1+.011*ripple*bib+.014*belly*flank),z,
      1-.12*cos(angle)+.073*sin(v*PI*2)+bib*(.12+.116*ripple)+belly*(.15+.122*flank)
      -.19*ventral*Math.exp(-((v-.621)**2)/.0022)];
  },true);
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const body=new T.SkinnedMesh(geo,fur);
  body.userData.zone='body';body.castShadow=true;body.frustumCulled=false;
  parent.add(body);bones.forEach(b=>body.add(b));
  body.bind(new T.Skeleton(bones));
  const fuzz=hairs(parent,body,8200,.008,444);
  // A loaded flank rests on the ground across several spine joints.
  // Project the local cross-section onto world up, including the twist.
  const up=V(),local=V(),inverse=new T.Quaternion();
  function support(rest){
    up.set(sin(rest.angle),cos(rest.angle),0);
    for(let i=1;i<bones.length-1;i++){
      const bone=bones[i],r=profile[i][3],u=i/(bones.length-1);
      local.copy(up).applyQuaternion(inverse.copy(bone.quaternion).invert());
      const extent=r*Math.hypot(local.x*bone.scale.x,local.y*bone.scale.y*mix(1.04,1.11,sin(u*PI)));
      const height=rest.pivot+bone.position.dot(up)-.181*up.y;
      const gap=height-extent;
      if(gap<.014)bone.position.addScaledVector(up,.014-gap);
    }
  }
  // Keep the skull in front of the shoulder girdle. Only the nape blends
  // into the chest. A lowered head reaches forwards and a grooming head
  // passes round the side of the rib cage instead of through its centre.
  const axis=V(),reach=V(),collar=V(),rotation=new T.Quaternion(),forward=V(0,0,1);
  function neck(head,rest,groom,scratch,dip=0){
    const centre=bones[5].position,skull=head.position;
    const care=clamp(groom+scratch);
    axis.subVectors(skull,centre);
    const span=.226-.022*care-.009*rest.amount-.067*dip;
    const length=axis.length();
    if(length<span){
      // Bias the correction towards the muzzle. A purely radial projection
      // would amplify every vertical shoulder oscillation in the gait.
      reach.set(-.057*care,0,.123-.082*care).add(axis).normalize();
      const h=axis.dot(reach);
      skull.addScaledVector(reach,Math.sqrt(h*h+span*span-length*length)-h);
    }
    up.set(sin(rest.angle),cos(rest.angle),0);
    const above=rest.pivot+skull.dot(up)-.181*up.y;
    if(above<.15)skull.addScaledVector(up,.15-above);
    axis.subVectors(skull,centre).normalize();
    rotation.setFromUnitVectors(forward,axis);
    // Align the last cross-sections with the new neck axis. Keep volume
    // at the base, taper under the jaw, and close the loft inside the skull.
    for(let i=6;i<=8;i++){
      const bone=bones[i],u=(i-5)/3;
      collar.lerpVectors(centre,skull,u);
      collar.y+=.018*sin(u*PI)*(1-rest.amount);
      bone.position.copy(collar);
      bone.quaternion.slerp(rotation,i===6?.75:1);
      bone.scale.x*=.94;bone.scale.y*=.92;
    }
  }
  return {body,bones,fuzz,support,neck,coat:coatSurface(body,bones,cols,rows),pose({lie,sit,breath,step,walk,lower,arch,rear,wag,stretch,run=0,rest={bend:0,twist:0,length:0,back:0,side:0}}){
    for(let i=0;i<bones.length;i++){
      const bone=bones[i],p=profile[i],u=i/(bones.length-1),f=u*u;
      const [sy,sz,angle,breadth]=seated[i];
      const shoulder=Math.exp(-((u-.64)**2)/.038);
      const haunch=Math.exp(-((u-.25)**2)/.03);
      const pulse=cos(step*2-.55);
      const swing=sin(step-u*4.15+.43);
      const waist=sin(PI*u)**2;
      const ribs=shoulder+.48*waist;
      const stretchSide=rest.bend*(.32-waist);
      const restDrop=(.17+.061*f)*lie;
      bone.position.set(wag*(1-u*.73)+walk*.015*swing+stretchSide,
        mix(p[1],sy,sit)-restDrop-lower*(.6+.4*u)
          +arch*sin(PI*u)*.063 +rear*u*.26-stretch*f*.096+breath*.006*ribs
          +walk*.007*cos(step*2-u*2)+run*(.013*pulse-.018*waist*sin(step*2-1.47)),
        mix(p[2],sz,sit)+lie*.029*u-rear*.25*u+run*(u-.45)*.051*pulse+rest.length*(u-.54));
      bone.rotation.set(-angle*sit-.22*shoulder*(1-lie-sit)-.41*rear+.084*run*(.5-u)*pulse,
        .13*walk*cos(step-u*3.1)*waist+rest.bend*3.16*(2*u-1),
        rest.twist*(.96-1.93*u)+.096*walk*swing*(haunch+shoulder),'YXZ');
      bone.scale.set(1+breath*.024*ribs+lie*.067-.044*rest.back+sit*(breadth-1)+.025*haunch,
        1+breath*.031*ribs-lie*.085-.089*haunch*sit-.042*rest.side,1);
    }
  }};
}
// Skin around the solved joint positions, maintaining an orthonormal frame through bends.
function sleeve(parent,radii,mat,zone,segments=26){
  const cols=18,geo=grid(cols,segments,(u,v)=>[0,v,0,.96+.065*sin(v*PI)]);
  const tube=mesh(parent,geo,mat,0,0,0,zone);tube.castShadow=true;tube.frustumCulled=false;
  const path=new T.CatmullRomCurve3([]),p=V(),n=V(),b=V(),tangent=V(),prev=V(),next=V();
  function set(points){
    path.points=points;
    const attr=geo.attributes.position;
    n.set(1,0,0);
    for(let j=0;j<=segments;j++){
      const v=j/segments,k=v*(radii.length-1),a=Math.min(radii.length-2,Math.floor(k));
      const rad=v>.94? .035*Math.sqrt(Math.max(0,1-((v-.94)/.06)**2)):mix(radii[a],radii[a+1],k-a);
      path.getPoint(v,p);path.getPoint(clamp(v+.013),next);path.getPoint(clamp(v-.013),prev);
      tangent.subVectors(next,prev).normalize();b.crossVectors(tangent,n).normalize();n.crossVectors(b,tangent).normalize();
      for(let i=0;i<=cols;i++){
        const angle=i/cols*2*PI,x=rad*cos(angle),y=rad*sin(angle);
        attr.setXYZ(j*(cols+1)+i,p.x+n.x*x+b.x*y,p.y+n.y*x+b.y*y,p.z+n.z*x+b.z*y);
      }
    }
    attr.needsUpdate=true;geo.computeVertexNormals();
    const normals=geo.attributes.normal;
    for(let i=0;i<segments;i++){
      const k=i*(cols+1);
      n.fromBufferAttribute(normals,k).add(b.fromBufferAttribute(normals,k+cols)).normalize();
      normals.setXYZ(k,n.x,n.y,n.z);normals.setXYZ(k+cols,n.x,n.y,n.z);
    }
    for(let i=0;i<=cols;i++)normals.setXYZ(segments*(cols+1)+i,tangent.x,tangent.y,tangent.z);
    geo.computeBoundingSphere();
  }
  return {set,tube};
}
export {leg} from './limb.js';
export function tail(parent,fur){
  const skin=sleeve(parent,[.033,.045,.048,.047,.046,.044,.043,.041,.041,.041,.04,.04,.039,.038,.038,.037,.036,.036,.035,.031,0],fur,'tail',48);
  const pose=tailMotion();
  return params=>skin.set(pose(params));
}
