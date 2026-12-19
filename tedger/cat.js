// One solid animated Ted. Local +Z points to the muzzle. The front of the
// sculpt uses Ted's real fur and facial markings from assets/cast/ted.webp.
window.makeTed = function(scene) {
  'use strict';
  const T=THREE,{sin,cos,PI,abs,max,min,exp}=Math;
  const fur=0x676b77,light=0x9397a2,dark=0x373b47,ink=0x192237;
  const ball=new T.SphereGeometry(.5,24,16), cube=new T.BoxGeometry(), mats=new Map();
  function group(parent,x=0,y=0,z=0) {
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function part(parent,c,x,y,z,w,h,d,geo=ball) {
    if(!mats.has(c)) mats.set(c,new T.MeshPhongMaterial({color:c,shininess:8,specular:0x111118}));
    const m=new T.Mesh(geo,mats.get(c));m.castShadow=true;m.receiveShadow=true;
    parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m;
  }
  function arc(parent,color,radius,...points) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return part(parent,color,0,0,0,1,1,1,new T.TubeGeometry(curve,12,radius,7,false));
  }
  const root=group(scene),body=group(root),head=group(body,0,.815,.065);
  head.rotation.order='YXZ';
  const faceFill={value:0},damp={value:0};
  const ears=[],paws=[],tail=[],hats=[null],lids=[];
  // A narrow back-face rim keeps the grey silhouette legible on dark lanes.
  const rimMaterial=new T.MeshBasicMaterial({color:0xfff6cc,side:T.BackSide});
  const rims=[];
  function rim(mesh,factor,dy=0) {
    const shell=new T.Mesh(mesh.geometry,rimMaterial);
    shell.scale.setScalar(factor);shell.position.y=dy;
    rims.push(shell);mesh.add(shell);
  }
  const map=new T.TextureLoader().load(location.protocol==='file:'?TedPortraits.ted:'../assets/cast/ted.webp');
  map.colorSpace=T.SRGBColorSpace;
  function sculptHead() {
    const geo=new T.SphereGeometry(.5,72,48),{position:p,uv}=geo.attributes;
    const blend=[];
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=abs(x);
      // Correct the tilt of the reference. The rear skull gets no mirrored face.
      uv.setXY(i,.472+.785*x,.493+.689*y+.076*x);
      const patch=(a,b,w,h)=>exp(-(((u-a)/w)**2+((y-b)/h)**2));
      const snout=.132*patch(0,-.111,.096,.127)+.115*patch(.121,-.205,.137,.124);
      const sockets=.037*patch(.19,.065,.117,.083);
      p.setXYZ(i,x*(1.078-.135*y),.868*y,(z*.837)+(snout-sockets)*max(0,2*z));
      blend.push(max(0,min(1,(z-.091)*4.13)));
    }
    geo.computeVertexNormals();
    geo.setAttribute('photoWeight',new T.Float32BufferAttribute(blend,1));
    const mat=new T.MeshLambertMaterial({color:fur,map});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.faceFill=faceFill;
      shader.uniforms.damp=damp;
      shader.vertexShader='attribute float photoWeight; varying float faceBlend;\n'+
        shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfaceBlend=photoWeight;');
      shader.fragmentShader='uniform float damp; uniform float faceFill; varying float faceBlend;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec4 portrait=texture2D(map,vMapUv);
        vec3 coat=portrait.rgb*1.09+vec3(.016,.019,.025);
        vec2 eye=vMapUv-(vMapUv.x<.47?vec2(.324,.539):vec2(.599,.563));
        float iris=1.-smoothstep(.028,.047,length(eye*vec2(.86,1.26)));
        float pupil=smoothstep(.009,.022,abs(eye.x));
        coat+=iris*pupil*vec3(.128,.112,.044);
        coat+=vec3(.78,.74,.68)*(1.-smoothstep(.003,.009,length(eye-vec2(-.012,.009))));
        diffuseColor.rgb=mix(diffuseColor.rgb,coat,smoothstep(.0,1.,faceBlend)*portrait.a);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.51,.66,.87),damp);
      `).replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*faceFill;');
    };
    const m=new T.Mesh(geo,mat);m.name='Ted · Gesicht und Schnauze';
    m.castShadow=true;head.add(m);rim(m,1.036);
  }
  sculptHead();
  part(body,fur,0,.387,-.115,.732,.723,.87);
  part(body,light,0,.303,.108,.553,.495,.448);
  const collar=group(body,0,.484,.028);
  part(collar,0xd91e2e,0,0,0,.781,.156,.754);
  part(collar,0xffbd24,0,-.077,.408,.182,.178,.16);
  part(collar,0xffeb97,-.026,-.04,.469,.054,.043,.043);
  part(collar,0x77432b,0,-.109,.483,.037,.039,.014);
  // Rounded triangular pinnae with a recessed, dark interior and soft grey rims.
  function earShell(ear,side) {
    const shape=new T.Shape();
    shape.moveTo(-.189,0);
    shape.quadraticCurveTo(-.168,.159,.043,.314);
    shape.quadraticCurveTo(.135,.386,.152,.264);
    shape.quadraticCurveTo(.189,.085,.161,0);
    shape.closePath();
    const outer=new T.ExtrudeGeometry(shape,{depth:.079,bevelSize:.023,bevelThickness:.041,bevelSegments:4,curveSegments:10});
    rim(part(ear,fur,0,0,-.064,side,1,1,outer),1.082,-.012);
    const inner=new T.ShapeGeometry(shape,12),{position:p,uv}=inner.attributes;
    for(let i=0;i<p.count;i++) {
      uv.setXY(i,.462+side*(.233+p.getX(i)*.666),.662+p.getY(i)*.56+side*.038);
    }
    const furPatch=new T.Mesh(inner,new T.MeshLambertMaterial({map,color:new T.Color(1.46,1.46,1.46)}));
    furPatch.position.set(.01*side,.016,.06);furPatch.scale.set(side*.922,.912,1);ear.add(furPatch);
  }
  for(const s of [-1,1]) {
    const ear=group(head,s*.296,.252,-.04);ears.push(ear);earShell(ear,s);
    const lid=group(head,s*.191,.073,.364);lids.push(lid);
    lid.rotation.y=s*.285;
    part(lid,0x74717a,0,0,0,.221,.113,.064);
    arc(lid,ink,.009,[-.081,.002,.028],[0,-.031,.027],[.081,.002,.028]);
    for(let i=0;i<3;i++) {
      const y=-.16-i*.044;
      arc(head,0xeee9db,.004,[s*.172,y,.403],[s*.336,y+.013,.399],[s*(.586-.021*i),y+.068-.068*i,.332]);
    }
    for(const a of [-1,1]) {
      // Pivot to sole = .157 + .18 / 2. Breathing scales about the sole plane.
      const foot=group(body,s*.199,.247,.246*a-.042);paws.push(foot);
      part(foot,fur,0,-.048,0,.232,.304,.237);
      part(foot,0xa9aab1,0,-.157,.046,.255,.18,.29).name='Ted · Pfote';
      for(const v of [-1,1]) part(foot,light,v*.041,-.161,.178,.012,.069,.014);
    }
    part(body,fur,.232*s,.229,-.275,.345,.423,.427);
  }
  for(let i=0;i<21;i++) tail.push(part(body,i>18?dark:i%7<2?0x565968:fur,0,0,0,.151,.174,.15));
  const bow=group(head,-.295,.314,.232);hats.push(bow);
  for(const s of [-1,1]) part(bow,0xff4941,s*.082,0,0,.176,.128,.096).rotation.z=s*.4;
  part(bow,0xffb721,0,0,.042,.09,.097,.072);
  const cap=group(head,0,.382,.026);hats.push(cap);
  part(cap,0x178d91,0,.047,0,.568,.266,.51);part(cap,0x1ac7ac,0,0,.19,.59,.059,.456);
  const crown=group(head,0,.398,.034);hats.push(crown);
  part(crown,0xf7a719,0,.034,0,.488,.129,.47,new T.CylinderGeometry(.5,.45,1,12));
  const spike=new T.ConeGeometry(.5,1,5);
  for(let i=0;i<7;i++) part(crown,0xffc32b,.194*cos(i*PI*2/7),.135,.194*sin(i*PI*2/7),.18,.21,.17,spike);
  const ring=part(root,0xff8c19,0,.18,0,1,1,1,new T.TorusGeometry(.46,.093,10,28)).rotateX(PI/2);
  // Two halves hinge at the tape. Once struck the box stays in world space.
  const carton=group(scene),panels=[];
  carton.name='Schutzkarton';
  for(const side of [-1,1]) {
    const panel=group(carton);
    part(panel,0xbe814a,side*.21,.22,0,.42,.43,.84,cube);
    part(panel,0xefc889,side*.0525,.22,.425,.105,.43,.019,cube);
    const flap=group(panel,side*.42,.43,0);
    part(flap,0xe0ab6a,side*.103,0,0,.24,.03,.82,cube);
    panels.push({side,panel,flap});
  }
  function boxPose(size,{shield,hit,ticks}) {
    const f=hit&&!shield?(ticks-hit.tick)/16:0;
    carton.visible=!!shield||!!hit&&f<1;
    if(!carton.visible)return;
    if(shield) {
      carton.position.copy(root.position);
      carton.rotation.y=root.rotation.y;
    } else carton.position.set(hit.x,hit.height+.14*sin(PI*f),-hit.y);
    const split=max(0,(f-.22)/.78),crease=sin(min(1,f/.3)*PI);
    carton.scale.set(size*(1-split*split),size*(1-.51*crease-.91*split),size*(1-split));
    for(const {side,panel,flap} of panels) {
      panel.position.x=side*.86*split;
      panel.rotation.z=side*(.29*crease-1.09*split);
      flap.rotation.z=side*(.26+1.05*crease-.94*split);
    }
  }
  let yaw=0,look=0,last=0;
  function pose(x,y,z,size,t,opts) {
    const {menu,dir,air,idle,watch,fear,balance,ice,relief,happy,loss,age,hat}=opts;
    const {hop,contact}=opts;
    const push=menu?opts.crouch:hop<=2;
    const reach=hop>=11?min(1,(hop-10)/4):0;
    const settle=contact!=null && contact<6?sin((contact+1)*PI/7):0;
    const crouch=push?.15:.109*settle,stretch=air*.136;
    root.position.set(x,y,z);root.scale.setScalar(size);
    faceFill.value=opts.night?.53:0;
    damp.value=opts.wet?1:0;
    const coat=mats.get(fur);
    coat.color.setHex(opts.wet?0x374c66:fur);coat.shininess=opts.wet?63:8;
    for(const shell of rims)shell.visible=!menu;
    // The camera sees Ted in three-quarter view, even after a leap away from it.
    const turn=dir==='right'?1:dir==='left'?-1:0;
    const target=menu?-.11:happy||loss?.15:.22+turn*(.76+.31*air)-(dir==='up'?.28:0);
    const blend=1-exp(-min(.15,max(0,t-last))*14);last=t;
    yaw+=(target-yaw)*blend;look+=(watch-look)*blend;
    root.rotation.y=yaw;
    body.scale.set(1+crouch*.62-air*.056,1-crouch+stretch+.012*sin(t*3.7),1+.115*air);
    body.position.y=happy?.31*abs(sin(min(age,1)*PI*2)):0;
    body.rotation.x=(dir==='up'?-.075:.088)*air+.055*reach+.028*settle+(happy?.22:0);
    body.rotation.z=(balance?.075*sin(t*5)*(1-.5*settle):0)+(ice?.186*sin(t*8):0)+
      (loss?sin(age*22)*.21:0)+relief*.054*sin(t*12)-turn*air*.125;
    head.position.set(0,menu?.815:.83+.076*fear-.034*settle,menu?.065:-.01+.069*reach);
    head.scale.setScalar(menu?1:1.025);
    head.rotation.x=(menu?-.105:-.711)+.034*cos(t*2.1)+.26*Number(happy)-.112*fear;
    head.rotation.y=menu?.217*sin(t*1.31):(.22-yaw)*.65+look*.32+(idle>1.4?.27*sin(t*1.72):0);
    head.rotation.z=(menu?-.056:0)+.038*sin(t*1.86)+(loss?.29*sin(age*16):0);
    lids.forEach(l=>l.visible=happy||abs((t%4.1)-3.63)<.059);
    ears.forEach((e,i)=>{
      const side=i?1:-1;
      e.rotation.z=side*(-.109-.052*sin(t*3+i)-.51*fear+.087*air-.19*damp.value);
      e.rotation.y=look*.46;e.rotation.x=-.23*max(0,look*side)+fear*.38;
    });
    paws.forEach((p,i)=>{
      const front=i%2===1,extend=air*(turn?.69:1.04);
      const swing=front?extend*(1-.84*reach)+.19*reach:push?.18:extend;
      p.rotation.x=(front?-1:1)*(swing+(ice?.57:0)+(happy&&front?1.42:0));
      p.rotation.z=(i>1?1:-1)*(.45*fear+.27*abs(turn)*air);
      const drive=!front&&push&&!menu?min(.17,opts.lift/body.scale.y):0;
      p.position.set(i>1?.199:-.199,.247-drive+(front?-.044*reach:.012*settle),
        front?.204+.084*reach:-.288-.048*air);
      // Near a platform end Ted tucks the outside paws in. Move the joints
      // along world X only, leaving the simulated centre and facing untouched.
      if(opts.perch) {
        const {center,len}=opts.perch,edge=len/2-.048;
        const offset=x-center+size*(p.position.x*body.scale.x*cos(yaw)+(p.position.z+.046)*sin(yaw));
        const shift=(max(-edge,min(edge,offset))-offset)/size;
        p.position.x+=shift*cos(yaw)/body.scale.x;
        p.position.z+=shift*sin(yaw);
      }
      if(i===1 && !balance && idle>2.7) p.position.y+=.083*max(0,sin(t*9));
    });
    tail.forEach((m,i)=>{
      const f=i/(tail.length-1),counter=turn*air;
      const sway=.704*sin(f*2.15)+.112*f*sin(t*2.4+f*3);
      m.position.set(sway*(1-abs(counter))-.83*f*counter,.24+f*f*.74+f*.065*cos(t*3.1),
        -.36-.16*sin(f*PI)-.24*f*abs(counter));
    });
    ring.visible=!!opts.ring;ring.position.y=opts.floating?.041:.18;
    boxPose(size,opts);
    hats.slice(1).forEach((h,i)=>h.visible=hat===i+1);
  }
  return {root,pose};
};

