// Original Terminal T.E.D. cast. Geometry is built once per role in model space.
// Each solid vertex belongs to a single joint, preserving the hard costume edges.
window.createTerminalCast=function createTerminalCast(T,scene,portrait,contacts){
  'use strict';
  const uniforms={
    // jacket, trim, trousers, headwear
    customs:[0x155541,0xf5d375,0x112e2b,0x174936],
    vip:[0x763460,0xf4cc8c,0x412342,0x933359],
    mechanic:[0x1b7d89,0xf6983e,0x183b4a,0xf29e23],
    rescue:[0xb72d22,0xe7ff64,0x302b31,0xeacf44],
    attendant:[0x324093,0xff9370,0x222352,0x3547ad],
    pilot:[0xeeeade,0xb98a24,0x233041,0x17273e],
    security:[0x235781,0x87dded,0x172b42,0x14273b],
    elite:   [0x344238,0xabcf7e,0x222d2d,0x1d302b],
    ground:  [0xf56a13,0xffed82,0x294157,0xffa933],
    police:  [0x1c406e,0xdbe8ff,0x18284a,0x293d5c],
    heavy:   [0x535d69,0xee7945,0x30303b,0x444954],
    crew:    [0xb61a3f,0xffdb83,0x6b1a37,0xa9143e],
    undercover:[0x875c3e,0xe2b085,0x293646,0x3c3430],
    commander:[0x42222a,0xf6ae45,0x211f23,0x4a121e],
    captain: [0x1e2b49,0xffce65,0x132339,0x111e37]
  };
  const skin=0xc79170,boots=0x131c24,metal=0x536675,dark=0x1b242e,hair=0x38251e;
  const pi=Math.PI,sin=Math.sin;
  const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,10,7);
  const cylinder=new T.CylinderGeometry(.5,.5,1,12),taper=new T.CylinderGeometry(.5,.38,1,10);
  const unitY=new T.Vector3(0,1,0);
  const texture=new T.Texture(portrait);texture.colorSpace=T.SRGBColorSpace;
  if(portrait.naturalWidth)texture.needsUpdate=true;
  else portrait.addEventListener('load',()=>{texture.needsUpdate=true;},{once:true});
  const faceMaterial=new T.MeshBasicMaterial({map:texture,alphaTest:.4});
  // Project the supplied portrait over sculpted cheek, brow and jaw volumes.
  // Head and eyelid motion stays local to the skeleton, even for the two cameos.
  const lara=/lara\.webp/i.test(portrait.src||'');
  const faceShape=new T.PlaneGeometry(.332,.462,26,30);
  const positions=faceShape.attributes.position;
  const jaw=positions.clone(),brow=positions.clone();
  const eyes=lara?[[-.059,-.021],[.032,-.004]]:[[-.07,-.018],[.067,-.013]];
  const lipY=lara?-.129:-.148;
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i);
    const bulge=(u,v,a,b)=>Math.exp(-(((x-u)/a)**2+((y-v)/b)**2));
    const z=-2.18*x*x-.25*y*y+.013*bulge(0,-.066,.034,.06)+.008*bulge(x<0?-.079:.079,-.072,.058,.04);
    positions.setZ(i,z);
    const lower=Math.max(0,Math.min(1,(lipY+.02-y)*32));
    jaw.setXYZ(i,x,y-.013*lower,z-.009*lower);
    const lift=bulge(x<0?-.068:.068,.018,.058,.025);
    brow.setXYZ(i,x,y+lift*.008,z+lift*.005);
  }
  faceShape.morphAttributes.position=[jaw,brow];
  faceShape.computeVertexNormals();
  const issued=Object.create(null);
  const accents=[0xf2ca66,0x6dced2,0xe78264,0xc2cf9a];
  const flareMaterial=new T.MeshBasicMaterial({color:0xffdc82,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const flareShape=new T.OctahedronGeometry(1);
  const matrix=new T.Matrix4(),normals=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
  const uvw=new T.Vector3(),rot=new T.Quaternion(),euler=new T.Euler(),col=new T.Color();
  return function character(role,gearId,cameo=false){
    const index=cameo?0:issued[role]||0;
    if(!cameo)issued[role]=index+1;
    const variant=index%4,style=uniforms[role]||uniforms.security;
    const trim=variant?accents[variant]:style[1],pants=style[2];
    const jacket=variant?col.setHex(style[0]).lerp(new T.Color([0,0x245361,0x733b43,0x444b31][variant]),.48).getHex():style[0];
    const cap=variant===2?0x522e30:variant===1?0x22363d:style[3];
    const heavy=role==='heavy',elite=role==='elite',police=role==='police',ground=['ground','mechanic','rescue'].includes(role);
    const vip=role==='vip',pilot=role==='pilot',customs=role==='customs',rescue=role==='rescue';
    const officer=role==='commander',spy=role==='undercover'||vip;
    const crew=role==='crew'||role==='attendant',captain=role==='captain',formal=crew||captain||officer||pilot||customs||vip;
    const armored=heavy||elite||police;
    const bodyHits=cameo?null:contacts.actor();
    const group=new T.Group(),joints=[],centers=[];
    group.scale.set(heavy?1.16:crew?.93:1,ground?.94:captain?1.055:1,heavy?1.09:1);
    const coords=[],normal=[],colors=[],ids=[],weights=[],indices=[];
    function joint(parent,x,y,z=0){
      const object=new T.Bone(),id=joints.length,at=new T.Vector3(x,y,z);
      object.position.copy(at);
      if(parent!==null){object.position.sub(centers[parent]);joints[parent].add(object);}
      centers.push(at);joints.push(object);return id;
    }
    function shape(bone,geo,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
      col.setHex(color);
      if(typeof rx==='number')rot.setFromEuler(euler.set(rx,ry,rz));
      else rot.copy(rx);
      matrix.compose(p.set(x,y,z),rot,uvw.set(w,h,d));
      // Record the solid costume and limbs, excluding fine trim, hats' brims,
      // ornament, the weapon and transparent corners of the face portrait.
      if(bodyHits&&Math.min(w,h,d)>=.055&&Math.max(w,h,d)>=.14){
        const form=geo===sphere?'sphere':geo===box?'box':geo===taper?'taper':'cylinder';
        const zone=bone===head?'head':legs.some(l=>l.thigh===bone||l.shin===bone)?'leg':
          arms.some(a=>a.shoulder===bone)?(y>.33?'shoulder':'arm'):
          arms.some(a=>a.elbow===bone)?'arm':'torso';
        bodyHits.part(joints[bone],centers[bone],matrix,form,zone);
      }
      normals.getNormalMatrix(matrix);
      const start=coords.length/3,a=geo.attributes.position,b=geo.attributes.normal;
      for(let i=0;i<a.count;i++){
        p.fromBufferAttribute(a,i).applyMatrix4(matrix);n.fromBufferAttribute(b,i).applyNormalMatrix(normals);
        coords.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z);colors.push(col.r,col.g,col.b);
        ids.push(bone,0,0,0);weights.push(1,0,0,0);
      }
      const idx=geo.index;
      for(let i=0;i<(idx?idx.count:a.count);i++)indices.push(start+(idx?idx.getX(i):i));
    }
    function bar(bone,a,b,width,depth,color,geo=cylinder){
      const line=new T.Vector3().subVectors(b,a),len=line.length();
      const q=new T.Quaternion().setFromUnitVectors(unitY,line.normalize());
      shape(bone,geo,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,width,len,depth,color,q);
    }
    const hips=joint(null,0,-.12),body=joint(hips,0,-.04),head=joint(body,0,.541);
    const legs=[],arms=[];
    const width=heavy?.618:crew?.439:.514;
    shape(hips,cylinder,0,-.105,0,.455,.166,.316,pants);
    shape(body,taper,0,.212,0,width,.556,.345,jacket);
    shape(body,sphere,0,.438,-.012,width+.08,.24,.345,jacket);
    shape(body,cylinder,0,.532,0,.23,.132,.21,skin);
    shape(body,cylinder,0,.505,0,.33,.071,.29,formal?0xe1e2dc:dark);
    shape(body,cylinder,0,-.02,0,width*.86,.075,.337,dark);
    shape(body,box,0,-.018,.166,.085,.052,.018,formal?trim:metal);
    if(crew)shape(hips,taper,0,-.235,0,.584,.327,.42,pants,pi);
    for(const side of [-1,1]){
      const sx=side*(heavy?.163:.136);
      const thigh=joint(hips,sx,-.135),shin=joint(thigh,sx,-.536);
      legs.push({thigh,shin,side});
      const trouser=crew?0x44303d:pants;
      shape(thigh,taper,sx,-.327,0,heavy?.277:.223,.423,.264,trouser);
      shape(shin,sphere,sx,-.542,.006,.185,.178,.212,trouser);
      shape(shin,taper,sx,-.713,-.012,heavy?.23:.184,.365,.213,trouser);
      shape(shin,cylinder,sx,-.854,-.015,.172,.183,.198,boots);
      shape(shin,box,sx,-.954,.037,.193,.11,.304,boots);
      shape(shin,box,sx,-1.002,.035,.2,.031,.31,0x2c3336);
      if(armored){
        shape(shin,box,sx,-.555,.11,.16,.173,.062,metal);
        shape(shin,box,sx,-.542,.147,.139,.023,.014,trim);
        shape(thigh,box,sx+side*.092,-.324,.036,.089,.174,.191,dark);
      }
      if(heavy){
        shape(shin,box,sx,-.716,.095,.178,.17,.084,0x333b44);
        shape(body,box,side*.185,.265,.123,.18,.358,.11,metal,0,side*.32);
      }
      if(ground){
        for(const y of [.064,.144])shape(body,cylinder,0,y,0,.475,.039,.352,trim);
        shape(body,box,side*.132,.322,.148,.055,.374,.021,trim,0,0,-side*.14);
      }else if(formal){
        shape(body,box,side*.057,.403,.163,.061,.223,.027,crew?trim:0xd7dae0,0,0,-side*.42);
        for(let i=0;i<3;i++)shape(body,cylinder,side*.067,.072+i*.078,.169,.028,.014,.028,trim,pi/2);
      }else{
        shape(body,box,side*.157,.278,.144,.071,.43,.043,dark,0,0,-side*.143);
        shape(body,box,side*.138,.079,.164,.139,.138,.061,armored?0x30383e:0x122d41);
        shape(body,box,side*.138,.12,.199,.134,.024,.018,metal);
      }
      if(captain||crew||pilot){
        for(let k=0;k<(captain?4:2);k++)
          shape(body,box,side*.233,.518,-.062+k*.037,.081,.01,.016,trim);
      }
      if(!crew)shape(body,box,side*.234,.492,-.013,.151,.04,.142,trim,0,0,-side*.17);
      const sxArm=side*(width*.5+.024);
      const shoulder=joint(body,sxArm,.423,-.018);
      const elbow=joint(shoulder,side*(heavy?.386:.333),.157,.068);
      const glove=new T.Vector3(side<0?-.165:.087,side<0?.228:.263,side<0?.314:.459);
      arms.push({shoulder,elbow,side});
      const sleeve=ground?0x283b52:jacket;
      bar(shoulder,centers[elbow],centers[shoulder],heavy?.242:.182,.182,sleeve,taper);
      shape(shoulder,sphere,sxArm,.422,-.014,heavy?.239:.192,.192,.197,sleeve);
      shape(elbow,sphere,...centers[elbow].toArray(),.16,.16,.166,sleeve);
      bar(elbow,glove,centers[elbow],heavy?.19:.145,.158,sleeve,taper);
      if(heavy){
        shape(shoulder,box,side*.36,.372,.045,.196,.211,.24,0x333c48,0,0,side*.22);
        shape(shoulder,box,side*.36,.367,.168,.156,.038,.02,trim,0,0,side*.22);
      }
      for(let j=0;j<(captain?3:1);j++){
        const a=glove.clone().lerp(centers[elbow],.28+.108*j);
        const b=glove.clone().lerp(centers[elbow],.351+.108*j);
        bar(elbow,a,b,heavy?.18:.139,.157,trim);
      }
      shape(elbow,sphere,...glove.toArray(),.15,.156,.144,formal?0x262631:boots);
    }
    if(armored){
      shape(body,box,0,.335,.171,.33,.215,.075,dark);
      shape(body,box,0,.355,.211,.267,.066,.015,trim);
      for(let i=0;i<3;i++)shape(body,box,(i-1)*.075,.356,.222,.038,.027,.011,0x1a3344);
    }else if(!crew){
      shape(body,box,.139,.374,.176,.104,.057,.025,trim);
      shape(body,box,.139,.378,.191,.079,.014,.011,boots);
    }
    if(crew){
      shape(body,sphere,-.112,.5,.139,.122,.066,.088,trim);
      shape(body,box,-.187,.477,.12,.152,.047,.067,trim,0,0,.4);
    }
    // The face is an independent child of the animated head, with the source alpha intact.
    shape(head,sphere,0,.747,-.028,.376,.468,.35,hair);
    shape(head,sphere,0,.723,.048,.319,.394,.288,skin);
    const face=new T.Mesh(faceShape,faceMaterial);
    face.position.set(0,.745-.541,.205);
    // The unarmed baggage handler stands next to Diana at the trolley.
    // Give him his own face and safety glasses, without changing any hit zones.
    const porter=cameo&&role==='ground';
    if(porter){
      shape(head,sphere,0,.626,.054,.307,.226,.303,0x5b3a2c);
      for(const side of [-1,1]){
        shape(head,box,side*.084,.758,.186,.154,.086,.047,0x152933,0,side*.23);
        shape(head,box,side*.084,.763,.211,.132,.062,.014,0x34637a,0,side*.23);
        shape(head,box,side*.084,.78,.219,.102,.009,.004,0xc2ebf0,0,side*.23);
        shape(head,box,side*.163,.763,.091,.018,.033,.179,0x162b38);
      }
      shape(head,box,0,.767,.194,.06,.024,.04,dark);
      shape(head,sphere,0,.706,.183,.079,.073,.087,skin);
      shape(head,box,0,.642,.205,.081,.012,.009,0x301d1c);
    }else joints[head].add(face);
    if(spy){
      for(const side of [-1,1]){
        shape(head,sphere,side*.064,.764,.213,.137,.066,.035,0x202931);
        shape(head,box,side*.066,.788,.226,.108,.009,.014,0xb3ccce);
      }
      shape(head,box,0,.77,.217,.047,.012,.016,dark);
      shape(body,cylinder,0,.476,0,.38,.099,.29,0x773232);
    }
    if(officer){
      for(const side of [-1,1]){
        shape(body,box,side*.223,.406,.011,.186,.054,.245,trim,0,0,side*-.19);
        for(let i=0;i<3;i++)shape(body,box,side*.166,.28+i*.037,.176,.103,.018,.024,trim);
      }
      shape(head,sphere,0,.648,-.192,.33,.43,.209,hair);
    }
    if(vip){
      shape(head,cylinder,0,.905,.018,.65,.034,.63,cap,0,0,.07);
      for(let i=-3;i<=3;i++)shape(body,sphere,i*.037,.384+i*i*.009,.19,.043,.041,.035,0xffeab1);
    }else if(customs){
      shape(body,box,-.128,.34,.181,.115,.147,.028,0xdedfcf);
      shape(body,box,-.13,.372,.199,.083,.042,.016,cap);
      shape(head,cylinder,0,.956,0,.47,.113,.433,cap,0,0,.18);
    }else if(rescue){
      shape(head,cylinder,0,.891,-.022,.565,.042,.55,cap);
      shape(head,box,0,1.034,0,.061,.121,.413,cap);
      for(const y of [-.57,-.63])for(const leg of legs)
        shape(leg.shin,cylinder,centers[leg.shin].x,y,0,.205,.03,.217,trim);
    }else if(role==='mechanic'){
      shape(body,box,.15,.279,.17,.107,.15,.038,0x143944);
      shape(head,box,0,.946,.218,.248,.082,.049,0x263d41);
      shape(head,box,0,.962,.245,.216,.024,.024,0x86e3eb);
    }else if(pilot){
      shape(body,box,0,.32,.19,.061,.31,.024,cap);
      for(const side of [-1,1])shape(body,box,side*.133,.386,.179,.114,.031,.022,trim,0,0,side*.19);
    }else if(role==='attendant'){
      shape(body,box,-.181,.406,.19,.079,.249,.047,trim,0,0,-.47);
      shape(head,sphere,.144,.914,.105,.073,.082,.11,trim);
    }
    // Differently dressed shifts share the role silhouette, with all accessories
    // baked into the same skinned draw. Colours and shape are stable on retry.
    if(variant===1||officer){
      shape(body,box,-.16,.303,.194,.105,.147,.023,0xe1ded1,0,0,.12);
      shape(body,box,-.164,.333,.209,.089,.033,.013,trim,0,0,.12);
      for(const s of [-1,1]){
        shape(head,sphere,s*.112,.675,-.143,.14,.24,.133,hair);
        shape(head,cylinder,s*.112,.628,-.143,.128,.033,.139,trim);
      }
    }else if(variant===2||role==='mechanic'){
      for(const side of [-1,1]){
        shape(body,box,.236*side,.334,-.082,.071,.296,.276,boots,0,0,side*.086);
        shape(body,box,.226*side,.373,.067,.058,.072,.027,trim);
      }
      shape(body,box,0,.254,-.229,.441,.419,.216,jacket);
      shape(body,box,0,.29,-.344,.395,.046,.028,trim);
    }else if(variant===3||captain){
      shape(body,cylinder,0,.503,0,.372,.085,.366,captain?0xb22d39:trim);
      shape(body,box,-.131,.398,.182,.095,.271,.043,captain?0xb22d39:trim,0,0,-.29);
      shape(head,sphere,.172,.729,-.016,.084,.139,.134,dark);
      shape(head,box,.164,.688,.064,.012,.021,.186,metal,.39);
      shape(head,box,.131,.649,.162,.085,.032,.027,boots);
    }
    const lids=[];
    if(!spy&&!porter)for(const [x,y] of eyes){
      const originY=.745+y+.014,z=.211-2.18*x*x;
      const lid=joint(head,x,originY,z);
      shape(lid,sphere,x,originY-.015,z,.072,.038,.012,lara?0xba816c:0xb17d65,0,4*x);
      shape(lid,box,x,originY-.029,z+.003,.054,.003,.005,hair,0,4*x);
      lids.push(joints[lid]);
    }
    const lip=joint(head,0,.745+lipY,.203);
    shape(lip,sphere,0,.745+lipY,.203,.079,.019,.006,0x632f31);

    if(crew){
      shape(head,sphere,0,.687,-.195,.234,.204,.192,hair);
      shape(head,cylinder,.022,.951,.016,.327,.106,.305,cap,0,0,-.18);
      shape(head,cylinder,.022,.93,.017,.33,.016,.309,trim,0,0,-.18);
    }else{
      if(armored||ground){
        shape(head,sphere,0,.925,-.011,heavy?.475:.427,.283,.458,cap);
        shape(head,cylinder,0,.909,.012,heavy?.491:.442,.052,.489,heavy?boots:cap);
        for(const s of [-1,1]){
          shape(head,cylinder,s*.196,.763,-.006,.15,.065,.132,boots,0,0,pi/2);
          shape(head,cylinder,s*.23,.763,-.006,.12,.025,.101,ground?cap:metal,0,0,pi/2);
        }
        if(heavy||elite){
          shape(head,box,0,.946,.204,.305,.088,.067,boots);
          for(const s of [-1,1])shape(head,box,s*.076,.945,.243,.114,.052,.018,elite?0x659388:0xcf7543);
        }else shape(head,box,0,.945,.21,.09,.077,.031,trim);
      }else{
        shape(head,taper,0,.946,-.003,captain?.438:.392,.135,.428,cap);
        shape(head,cylinder,0,.899,.005,.36,.036,.363,trim);
        shape(head,sphere,0,.88,.124,.381,.045,.343,boots);
        shape(head,cylinder,0,.948,.203,.071,.019,.071,trim,pi/2);
      }
    }
    // Share the same cached geometry with the locker and the item left on the floor.
    const prop=joint(body,-.08,.3,.31),kit=new T.Group();
    kit.add(window.createGearProp(T,gearId));
    const span=kit.children[0].userData.size.z;
    const length=[1.04,.89,1.24,1.25,1.17,.94,.38,1.13][gearId];
    kit.scale.setScalar(length/span);
    kit.rotation.order='YXZ';
    kit.rotation.set(.042,Math.PI+Math.atan2(.377,length*.68),0);
    kit.position.set(.018,.322,.305+length*.18).sub(centers[prop]);
    joints[prop].add(kit);
    const flash=new T.Mesh(flareShape,flareMaterial);
    function placeFlash(){
      kit.updateMatrix();
      flash.position.copy(kit.children[0].userData.muzzle).applyMatrix4(kit.matrix);
    }
    placeFlash();
    let worn;
    group.userData.outfit=mods=>{
      if(worn&&window.boardingKit.same(worn,mods))return;
      worn=mods;
      const next=window.createGearProp(T,gearId,mods);
      kit.remove(kit.children[0]);kit.add(next);
      kit.scale.setScalar(length/next.userData.size.z);placeFlash();
    };
    flash.visible=false;joints[prop].add(flash);
    group.userData.plumeAt=out=>flash.getWorldPosition(out);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
    geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    geo.setIndex(indices);geo.computeBoundingSphere();
    const material=new T.MeshLambertMaterial({vertexColors:true});
    const model=new T.SkinnedMesh(geo,material);
    model.castShadow=true;model.add(joints[hips]);model.bind(new T.Skeleton(joints));
    model.boundingSphere=geo.boundingSphere.clone();model.boundingSphere.radius=2.6;
    group.add(model);group.visible=false;scene.add(group);
    const phase=Object.keys(uniforms).indexOf(role)*1.17+index*1.481;
    const headBone=joints[head],jawBone=joints[lip];
    // A detachable spare follows the support hand from the belt to the receiver.
    const spare=new T.Mesh(box,new T.MeshLambertMaterial({color:0x354250}));
    spare.visible=false;spare.scale.set(.066,.176,.082);
    spare.position.set(.17,.018,.237);joints[arms[0].elbow].add(spare);
    if(bodyHits)group.userData.hitAt=(ray,limit)=>bodyHits.hit(group,ray,limit);
    group.userData.headPoint=out=>{
      headBone.updateWorldMatrix(true,false);
      return out.set(0,.199,.03).applyMatrix4(headBone.matrixWorld);
    };
    jawBone.scale.setScalar(.001);
    for(const lid of lids)lid.scale.setScalar(.001);
    let walkMix=0,previous=-1,cycle=phase,expression=0,attention=0;
    group.pose=({time=0,move=0,alert=false,hit=0,shot=0,fall=0,calm=false,softFlash=calm,showFlame=true,talking=false,brain=null,zone='torso',reload=0,groundAt=null,compact=false,entrance=10,reach=0,reaction=10,reactSide=1,health=1,listen=false,flinchTeam=0,recover=0})=>{
      const delta=Math.min(.16,Math.max(0,time-previous));
      walkMix=previous<0||time<previous?move:walkMix+(move-walkMix)*(1-Math.exp(-delta*12));
      if(previous<0||time<previous||time-previous>.6){cycle=phase;attention=expression=0;}
      previous=time;move=walkMix;
      const ease=1-Math.exp(-delta*11);
      expression+=((talking?1:0)-expression)*ease;
      attention+=((alert?1:0)-attention)*ease;
      const speech=calm?0:expression*(.2+.8*Math.abs(sin(time*11.3+.6*sin(time*4.3))));
      const blinkAge=(time+phase+40)%(3.35+variant*.23);
      const blink=calm||fall>0?0:Math.max(0,1-Math.abs(blinkAge-.092)/.092);
      const surprise=calm?0:Math.max(0,1-reaction*2.3);
      const lidScale=Math.max(.001,blink*1.24,surprise*.89);
      for(const lid of lids)lid.scale.set(lidScale>.01?1:.001,lidScale,lidScale>.01?1:.001);
      face.morphTargetInfluences[0]=speech;
      face.morphTargetInfluences[1]=Math.max(surprise,expression*.79,attention*.33);
      jawBone.scale.set(speech>.04?1:.001,Math.max(.001,speech*.85),speech>.04?1:.001);
      jawBone.position.y=.204+lipY-.007*speech;
      for(const arm of arms)joints[arm.shoulder].rotation.z=0;
      if(!calm)cycle+=delta*(heavy?6:cameo?10.2:ground?9.8:crew?8.1:8.7)*(.62+.38*Math.min(1,move));
      const stride=calm?0:sin(cycle)*move;
      const lift=calm?0:Math.cos(cycle)*move;
      const breath=calm?0:sin(time*2.7+phase),ready=calm?Number(alert):attention;
      const drop=fall*fall*(3-2*fall),flinch=calm?0:hit;
      const h=joints[hips],chest=joints[body];
      h.position.x=0;h.position.y=centers[hips].y+.034*Math.abs(lift)+breath*.006-.74*drop;
      h.rotation.set(-drop*1.42,-stride*.088,drop*.21+stride*.042+flinch*.085);
      chest.rotation.set(-flinch*.15+.04*ready,.095*stride-.075*ready,.067*flinch);
      joints[head].rotation.set(-.025+breath*.022-.09*flinch,calm?0:.104*sin(time*1.84+phase)*(1-ready),.031*stride);
      for(const leg of legs){
        const step=stride*leg.side,swing=Math.max(0,-lift*leg.side)*(1-drop);
        joints[leg.thigh].rotation.x=step*.47-.3*drop;
        joints[leg.shin].rotation.x=Math.max(0,-step)*.32+swing*.44+drop*.71;
        joints[leg.thigh].rotation.z=leg.side*(.052+ready*.065+flinch*.08);
        joints[leg.shin].position.y=centers[leg.shin].y-centers[leg.thigh].y+.047*swing;
      }
      for(const arm of arms){
        joints[arm.shoulder].rotation.x=.057*stride*arm.side-.102*ready-.087*shot+drop*.62;
        joints[arm.elbow].rotation.x=.04*breath-.09*ready-.088*shot;
      }
      joints[prop].rotation.set(.128-.194*ready-.073*shot+.035*stride,-.12*ready,.02*breath);
      joints[prop].position.y=centers[prop].y+.034*ready;
      kit.visible=!cameo&&drop===0;
      if(cameo){
        for(const arm of arms){
          joints[arm.shoulder].rotation.x=.63+stride*arm.side*.45;
          joints[arm.shoulder].rotation.z=arm.side>0&&talking?.81+.18*breath:0;
          joints[arm.elbow].rotation.x=.31;
          if(arm.side>0&&reach){
            joints[arm.shoulder].rotation.x-=reach*1.27;
            joints[arm.shoulder].rotation.z=reach*.29;
            joints[arm.elbow].rotation.x-=reach*.31;
            chest.rotation.x=reach*.13;
          }
        }
        joints[head].rotation.y=talking?.06*breath:.27+.16*breath;
        joints[head].rotation.z+=talking?-.15+.05*breath:0;
        if(talking&&!calm)joints[head].rotation.x+=.073*sin(7.2*time);
        if(!calm){
          if(listen){
            joints[head].rotation.z+=.14;
            joints[head].rotation.x+=.081*sin(5*time);
            joints[arms[0].shoulder].rotation.x-=.86;
            joints[arms[0].elbow].rotation.x-=1.18;
          }
          h.position.y-=.21*flinchTeam+.065*recover;
          chest.rotation.x+=.35*flinchTeam+.17*recover;
          joints[head].rotation.z-=.22*flinchTeam;
          for(const arm of arms){
            joints[arm.shoulder].rotation.x-=flinchTeam*1.31;
            joints[arm.elbow].rotation.x-=flinchTeam*.72;
          }
        }
      }else if(captain){
        joints[head].rotation.z+=.073*breath;
        chest.rotation.z+=.055*stride;
      }
      if(brain&&!calm&&drop===0){
        const sign=brain.gesture;
        joints[head].rotation.y+=brain.gaze;
        joints[head].rotation.x+=talking?.052*sin(time*10):-.09*Math.abs(sign);
        chest.rotation.z-=brain.lean;
        chest.rotation.x-=move*(ground?.16:elite?.12:heavy?.035:.075);
        const arm=arms[0],shoulder=joints[arm.shoulder],elbow=joints[arm.elbow];
        const emphasis=crew?1.12:heavy?.61:ground?.84:1;
        shoulder.rotation.z=arm.side*Math.abs(sign)*(sign>0?1.46:.68)*emphasis;
        if(sign<0)joints[head].rotation.x+=.16*sign*Math.sin(time*12);
        chest.rotation.y+=.17*brain.gaze*Math.abs(sign);
        shoulder.rotation.x-=Math.abs(sign)*.59;
        elbow.rotation.x-=Math.abs(sign)*(sign>0?.56:1.54);
      }
      if(!calm){
        const nod=expression*(.052+.036*sin(8*time+phase));
        joints[head].rotation.x+=nod+(heavy?.084:ground?-.051:0)*ready;
        joints[head].rotation.z+=expression*(captain?-.11:.057);
        chest.rotation.y+=.054*expression*Math.sin(time*5+phase);
        if(brain&&brain.gesture<0)joints[head].rotation.z+=.18*brain.gesture;
      }
      if(!calm&&entrance<1.12&&!drop){
        const k=sin(pi*entrance/1.12),arm=joints[arms[0].shoulder];
        if(vip){chest.rotation.z+=.23*k;joints[head].rotation.z-=.39*k;}
        if(customs){arm.rotation.z-=1.17*k;arm.rotation.x-=.55*k;}
        if(role==='mechanic'){h.position.y-=.31*k;chest.rotation.x+=.36*k;}
        if(rescue){chest.rotation.z-=.26*k;h.rotation.y+=.44*k;}
        if(role==='attendant'){arm.rotation.z-=1.43*k;joints[head].rotation.x+=.21*k;}
        if(pilot){arm.rotation.x-=1.1*k;joints[head].rotation.y+=.55*k;}
      }
      if(!calm&&drop===0&&!cameo){
        const flinch= Math.sin(pi*Math.min(1,reaction/.39))*(captain||officer?1.25:1);
        const tired=(captain||officer)?Math.max(0,.77-health):0;
        const armHit=zone==='arm'||zone==='shoulder',legHit=zone==='leg';
        if(armHit){
          const arm=arms[reactSide>0?1:0];
          joints[arm.shoulder].rotation.z+=reactSide*(zone==='shoulder'?.91:.46)*flinch;
          joints[arm.elbow].rotation.x-=(zone==='arm'?.74:.37)*flinch;
          joints[prop].rotation.z-=reactSide*.31*flinch;
        }
        if(legHit){
          for(const leg of legs){
            const bend=flinch*(leg.side===reactSide?.97:.52);
            joints[leg.thigh].rotation.x-=bend;
            joints[leg.shin].rotation.x+=1.87*bend;
          }
        }
        if(zone==='head'){headBone.rotation.x-=.38*flinch;headBone.rotation.y+=.29*reactSide*flinch;}
        chest.rotation.x+=(zone==='torso'?.31:legHit?.27:.13)*flinch+.19*tired;
        chest.rotation.z+=reactSide*.21*flinch;
        h.position.y-=.083*flinch+tired*(.048+.014*breath);
        joints[head].rotation.x+=.16*tired-.23*flinch;
        joints[head].rotation.z-=.16*flinch*reactSide;
      }
      if(!calm&&!cameo){
        const gait=move*(1-drop),brace=Math.max(0,1-reaction/.58);
        const beat=sin(pi*brace),twist=reactSide*beat;
        if(crew||vip){
          chest.rotation.y+=.13*stride;
          headBone.rotation.z+=.074*stride-.17*twist;
          h.position.x=.04*stride;
        }else if(heavy||armored){
          h.position.y-=.028*gait+.046*beat;
          chest.rotation.x+=.11*gait;
          chest.rotation.y+=.24*twist;
        }else if(ground){
          chest.rotation.z+=.083*stride;
          h.position.y-=.13*beat;
          headBone.rotation.x+=.1*beat;
        }
        if(captain||officer){
          const command=expression*(.5+.5*sin(4*time));
          headBone.rotation.y+=.21*command-.19*twist;
          joints[arms[0].shoulder].rotation.z-=.56*command;
          chest.rotation.z+=.077*command;
        }
        h.rotation.z+=drop*(variant===1?-.7:variant===2?.24:ground?-.44:.04);
        chest.rotation.y+=drop*(variant-1)*.25;
      }
      // Ease into a reload or duck, preserving a readable silhouette in reduced motion.
      spare.visible=reload>.22&&reload<.8&&drop===0&&!cameo;
      if(!cameo&&!drop){
        const duck=brain?.duck||0;
        if(duck>0){
          for(const leg of legs){
            joints[leg.thigh].rotation.x-=duck*1.29;
            joints[leg.shin].rotation.x+=duck*2.47;
          }
          chest.rotation.x+=duck*.61;
          joints[head].rotation.x-=duck*.28;
        }
        if(reload>0&&reload<1){
          const reloadMix=sin(pi*reload),pull=Math.max(0,sin(pi*Math.min(1,reload/.66)));
          const arm=arms[0];
          joints[arm.shoulder].rotation.z-=.41*reloadMix;
          joints[arm.shoulder].rotation.x+=.76*pull;
          joints[arm.elbow].rotation.x+=1.09*pull-.37*reloadMix;
          joints[prop].rotation.x+=.44*reloadMix;
          joints[prop].rotation.z-=.61*reloadMix;
          joints[head].rotation.x+=.36*reloadMix;
        }
      }
      if(drop&&!compact){
        // Let the trailing leg extend as the shoulders reach the floor.
        h.rotation.x-=drop*.15;
        for(const leg of legs){
          joints[leg.thigh].rotation.x+=drop*.22;
          joints[leg.shin].rotation.x-=drop*.49;
        }
      }
      if(drop&&compact){
        // In a narrow passage, fold at the knees rather than tipping into a wall.
        h.rotation.x=-.12*drop;h.rotation.z*=1-drop;
        chest.rotation.x+=1.07*drop;
        for(const leg of legs){
          joints[leg.thigh].rotation.x-=drop*.87;
          joints[leg.shin].rotation.x+=1.61*drop;
        }
      }
      if(groundAt&&!cameo){
        // Match the lowest boot corner to the supporting floor, including the ramp.
        // Recompute from bind-space each frame so the correction cannot accumulate.
        group.updateWorldMatrix(true,true);
        let up=-Infinity;
        for(const leg of legs){
          const m=joints[leg.shin].matrixWorld;
          for(const sx of [-.1,.1])for(const sz of [-.12,.19]){
            p.set(sx,-1.0175-centers[leg.shin].y,sz).applyMatrix4(m);
            up=Math.max(up,groundAt(p.z,p.x)-p.y);
          }
        }
        if(drop){
          p.set(0,.2,0).applyMatrix4(headBone.matrixWorld);
          up=Math.max(up,groundAt(p.z,p.x)+.2-p.y);
        }
        h.position.y+=up/group.scale.y;
      }
      flash.visible=showFlame&&!softFlash&&!worn?.silenced&&shot>.42&&!calm&&drop===0;
      if(flash.visible){const pulse=shot*(.98+.2*Math.sin(time*103));
        flash.scale.set(.122*pulse,.17*pulse,.239*pulse);flash.rotation.z=time*71;}
      if(softFlash)material.emissive.setRGB(0,0,0);
      else material.emissive.setRGB(hit*.52+shot*.065,hit*.058+shot*.03,hit*.018);
    };
    return group;
  };
};
