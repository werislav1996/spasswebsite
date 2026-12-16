'use strict';
// The two rooms reuse the terminal's WebGL renderer, resolution and input clock.
// Static fittings are one instanced draw per material, moving parts update in place.
window.boardingRoom=function({T,renderer,calm},tower){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.04,220);
  scene.background=new T.Color(tower?0xffdfa3:0x29393b);
  scene.fog=new T.FogExp2(tower?0xffd2a2:0x526264,tower?.011:.025);
  const key=new T.DirectionalLight(0xffe0ad,2.3);key.position.set(7,14,5);
  const fill=new T.HemisphereLight(0xd1eeff,0x827468,1.82);scene.add(key,fill);
  const amber=0xffbe46,iron=0x415257,light=0xf9f9da,ink=0x13252a,blue=0x377b84;
  const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,14,10);
  const batch=new T.InstancedMesh(box,new T.MeshLambertMaterial(),1200);
  const glow=new T.InstancedMesh(box,new T.MeshBasicMaterial(),220);
  const work=new T.Object3D(),paint=new T.Color();
  for(const mesh of [batch,glow]){mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);}
  function bar(x,y,z,w,h,d,c,angle=0,lit=false){
    const mesh=lit?glow:batch,i=mesh.count++;
    work.position.set(x,y,z);work.rotation.set(0,0,angle);work.scale.set(w,h,d);work.updateMatrix();
    mesh.setMatrixAt(i,work.matrix);mesh.setColorAt(i,paint.setHex(c));
  }
  function piece(x,y,z,w,h,d,c,geo=box){
    const obj=new T.Mesh(geo,new T.MeshPhongMaterial({color:c,shininess:45}));
    obj.position.set(x,y,z);obj.scale.set(w,h,d);scene.add(obj);return obj;
  }
  function plate(text,x,y,z,width,height,bg='#162b30',fg='#ffce68'){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;
    const g=canvas.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,768,144);
    g.fillStyle=fg;g.font='bold 89px monospace';g.textAlign='center';g.fillText(text,384,102,722);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex}));
    mesh.position.set(x,y,z);scene.add(mesh);
  }
  let staticCount=0,glowCount=0;
  function render(){
    batch.instanceMatrix.needsUpdate=glow.instanceMatrix.needsUpdate=true;
    if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
    if(glow.instanceColor)glow.instanceColor.needsUpdate=true;
    cam.updateProjectionMatrix();renderer.render(scene,cam);
    batch.count=staticCount;glow.count=glowCount;
  }
  const aspect=()=>innerWidth/innerHeight;
  if(tower){
    // Glass cab high above the apron. The view down the runway stays continuous during the lift ride.
    const sky=new T.Mesh(new T.SphereGeometry(164,30,16),new T.ShaderMaterial({
      uniforms:{storm:{value:0},time:{value:0}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 dir;uniform float storm;uniform float time;
        void main(){vec3 n=normalize(dir);
        float d=distance(n,normalize(vec3(.39,.1,-1.)));
        vec3 col=mix(vec3(1.,.63,.32),vec3(.095,.33,.56),smoothstep(-.03,.44,n.y));
        vec2 q=n.xz*13.+vec2(time*.17,5.*n.y);
        float band=sin(q.x+sin(q.y))*.5+.5*sin(q.x*.36-q.y*2.6);
        vec3 cloud=mix(vec3(.42,.47,.54),vec3(.046,.088,.15),smoothstep(-.18,.55,n.y+.078*band));
        vec3 sun=vec3(1.,.71,.4)*(.024/(d+.01)+1.-smoothstep(.04,.044,d));
        gl_FragColor=vec4(mix(col+sun,cloud+sun*.055,storm),1.);
        #include <colorspace_fragment>
      }`}));
    scene.add(sky);
    bar(0,-19,-48,210,1,157,0x526568);
    bar(0,-18.45,-60,14,.06,125,0x273338);
    for(let i=0;i<34;i++){
      const z=-2-3.4*i;
      bar(0,-18.37,z,.22,.06,1.66,light);
      for(const side of [-1,1]){
        bar(side*6.6,-18.35,z,.12,.1,.22,i<7?amber:light,0,true);
        const x=side*(10+i*2.65),height=5+8*Math.sin(i*38)**2;
        bar(x,height/2-18,-76+(i%4)*3,2.8,height,6,0x526072);
        for(let j=0;j<3;j++)bar(x,height-19-j*1.5,-72.91+(i%4)*3,2,.28,.1,j===1?amber:iron);
        bar(x,-14,-102,19,15+5*Math.sin(i),9,0x6e7585,i*.64);
      }
    }
    for(const s of [-1,1]){
      bar(s*26,-15,-32,32,6,20,iron);
      bar(s*26,-11.8,-32,33,.45,21,light);
      bar(s*26,-13.5,-21.9,31,1.62,.1,blue);
      for(let j=0;j<16;j++)bar(s*(11+j*2),-13.45,-21.7,.14,1.8,.22,ink);
      plate(s<0?'TED AIRWAYS':'MARTIN CITY',s*23,-12,-21.5,11,1.4);
      bar(s*5.3,1.65,1,.22,4.1,12,ink);
      bar(s*5.3,.52,1,.34,1.05,12,iron);
      bar(s*5.3,2.95,1,.35,.08,12,light,0,true);
      for(const z of [-3,-.6,1.8,4,6])bar(s*5.2,1.9,z,.14,4,.14,ink);
      bar(s*3.68,2,-3.9,.14,4,.16,ink,-s*.16);
    }
    bar(0,-.12,1,10.6,.24,11,0x344448);bar(0,3.92,1,11,.3,11,ink);
    for(let i=-4;i<=4;i++)bar(i,.005,1,.018,.01,11,0x798887);
    for(let i=0;i<5;i++)bar(0,.005,2*i-3,10.4,.01,.018,0x798887);
    bar(0,.31,-3.86,10.6,.63,.22,ink);bar(0,3.48,-3.86,10.6,.16,.22,ink);
    bar(0,.39,-2.27,8,.81,1.21,0x1b2b31);bar(0,.82,-2.25,8.22,.1,1.48,iron);
    for(let i=-3;i<=3;i++){
      bar(i,1.03,-2.65,.89,.43,.16,ink);bar(i,1.03,-2.56,.8,.33,.02,0x11474e,0,true);
      for(let j=0;j<8;j++){
        bar(i-.33+j*.09,1.03,-2.54,.04,.23*Math.abs(Math.sin(i*6+j)),.025,0x77dba8,0,true);
        bar(i-.33+j*.09,.9,-1.87,.06,.05,.09,j%3?0x8aa4ac:amber);
      }
    }
    plate('09    /    TOWER',0,.54,-1.64,2.3,.41);
    const floorIndicator=piece(0,2.85,3.15,2.88,.09,.04,amber);
    const doors=[-1,1].map(s=>piece(s*1.8,1.78,3,3.62,3.9,.15,iron));
    for(const s of [-1,1])bar(s*2.85,1.8,3,2,4,.26,ink);
    const plane=piece(0,0,0,9,1.4,1.5,light,sphere);
    const rainGeo=new T.BufferGeometry(),rain=[];
    for(let i=0;i<340;i++){
      const x=Math.random()*23-11.5,y=Math.random()*14,z=-6-Math.random()*4;
      rain.push(x,y,z,x+.043,y+.22,z);
    }
    rainGeo.setAttribute('position',new T.Float32BufferAttribute(rain,3));
    const shower=new T.LineSegments(rainGeo,new T.LineBasicMaterial({transparent:true,color:0xe3f4ff,opacity:.26,depthWrite:false}));
    shower.frustumCulled=false;scene.add(shower);
    const pos=new T.Vector3();
    staticCount=batch.count;glowCount=glow.count;
    return function({t,stage,walk,x,z,yaw,nodes,zoom,selection,tool,top,bottom,point}){
      const a=aspect(),w=innerWidth,h=innerHeight;
      const blackout=stage===2;
      const storm=stage>=2?.98:Math.min(.91,.33+t*.046);
      sky.material.uniforms.storm.value=storm;sky.material.uniforms.time.value=calm?0:t;
      shower.visible=!calm;shower.position.y=-(t*6.7%7);
      key.intensity=blackout?.32:1.85;fill.intensity=blackout?.36:1.47;
      glow.material.color.setHex(blackout?0x392421:0xfff6e9);
      scene.fog.color.setHex(stage>=2?0x718394:0xd4c2aa);
      const open=calm||stage?1:Math.min(1,Math.max(0,(t-.38)*1.28));
      floorIndicator.visible=open<1;
      floorIndicator.scale.x=.32+open*2.56;
      for(let i=0;i<2;i++)doors[i].position.x=(i?1:-1)*(1.8+2*open);
      const f=calm?0:t,px=f*3%88-44,py=-5+Math.sin(f*.23)*3;
      plane.position.set(px,py,-54);
      bar(px,py,-54,2,.19,13,light);bar(px-3.32,py+.69,-54,1.42,1.65,.28,blue,.48);
      bar(px+1,py,-53.25,5,.21,.15,blue);
      const scan=nodes.length>0;
      const base=scan?-3.15:walk?z:stage>=2?-.64:4.6,side=scan?0:x;
      const travel=stage||calm?0:Math.max(0,1-t/.72);
      cam.position.set(side,scan?2.25:1.61-travel*.67+(calm?0:.016*Math.sin(z*6)),base);
      cam.rotation.set(scan?-.198:-.055,walk?yaw:0,0,'YXZ');
      cam.aspect=a;cam.fov=scan?55:65;cam.updateProjectionMatrix();cam.updateMatrixWorld();
      const layout=nodes.map((node,i)=>{
        const p=point(i),distance=8+(i%3)*1.18;
        const v=new T.Vector3(p.x/w*2-1,1-2*p.y/h,.5).unproject(cam).sub(cam.position);
        v.multiplyScalar(distance/(-v.z)).add(cam.position);
        return v;
      });
      if(selection>=0&&layout[selection]){
        const u=layout[selection],k=zoom*zoom*(3-2*zoom);
        cam.rotation.y=-Math.atan2(u.x,-u.z)*k;
        cam.rotation.x+=k*(Math.atan2(u.y-cam.position.y,Math.hypot(u.z,u.x))+.198);
        cam.fov-=(tool===2?29:21)*k;
      }
      cam.updateProjectionMatrix();cam.updateMatrixWorld();
      layout.forEach((v,i)=>{
        const {x,y,z}=v,s=Math.min(1.06,a*.94,(bottom-top)/h*2.1),chosen=selection===i;
        const c=chosen?0x76ffd2:stage===2?0xf57b41:stage===3?amber:0x39a0ad;
        bar(x,y,z,1.01*s,.43*s,.58*s,ink);
        bar(x,y+.14*s,z,.94*s,.22*s,.63*s,c);
        for(const sign of [-1,1]){
          bar(x+sign*.58*s,y+.22*s,z,.66*s,.09*s,.12*s,iron,sign*.28);
          bar(x+sign*.86*s,y+.34*s,z,.21*s,.14*s,.24*s,ink);
          bar(x+sign*.86*s,y+.44*s,z,.68*s,.038*s,.08*s,light,Math.sin(f*27)*.05);
          bar(x+sign*.74*s,y+.25*s,z,.13*s,.09*s,.22*s,c,0,true);
        }
        if(stage===2)bar(x,y+.48*s,z,.09*s,.7*s,.11*s,amber,0,true);
        if(stage===3)bar(x,y-.36*s,z,.58*s,.44*s,.42*s,amber);
        pos.copy(v);pos.y-=.17*s;pos.project(cam);
        const el=nodes[i].el;
        el.style.left=((1+pos.x)*50)+'%';el.style.top=((1-pos.y)*50)+'%';
        el.hidden=selection>=0&&!chosen&&zoom>.36;
        if(el.getAttribute('aria-pressed')!==String(chosen))el.setAttribute('aria-pressed',String(chosen));
      });
      render();
    };
  }
  // Three conveyors feed the dispatch desk. Camera width is fixed so taps and lanes stay aligned.
  const cases=[];
  bar(0,-.18,-12,32,.3,38,0x465355);
  bar(0,2.7,-20,32,8,.32,iron);
  for(const side of [-1,1]){
    bar(side*6.8,2.9,-9,.32,7,28,0x4e5f61);
    for(let i=0;i<9;i++){
      bar(side*6.53,2.9,2-i*2.6,.32,7,.38,ink);
      bar(side*6.32,2.6,2-i*2.6,.11,1.26,.14,amber,0,true);
    }
  }
  for(let i=0;i<8;i++){
    bar(0,5.5,2-i*3,14,.35,.34,ink);
    for(const s of [-1,1])bar(s*2.96,5.28,2-i*3,4,.08,.23,light,0,true);
  }
  for(let i=-1;i<=1;i++){
    const x=i*2.8;
    bar(x,.5,-8,2.56,1,24,ink);
    bar(x,1.01,-8,2.33,.04,24,0x364548);
    bar(x,1.65,-15,2.67,3.3,1,0x0a151e);
    for(const s of [-1,1]){
      bar(x+1.24*s,1,-8,.14,.32,24,0x819293);
      bar(x+1.24*s,1.17,-8,.1,.04,24,amber);
      bar(x+1.25*s,1.93,-14,.25,3.86,1,iron);
    }
    bar(x,3.68,-14,2.7,.62,.8,iron);
    plate('BAND   0'+(i+2),x,3.7,-13.57,2.48,.49);
    for(let b=0;b<2;b++)cases.push(piece(x,1.7,0,2,1.36,.78,amber));
  }
  plate('B7    /    MALLORCA',0,4.59,-13.47,8.1,.93);
  staticCount=batch.count;glowCount=glow.count;
  return function({t,u,cards,round,marked,chosen,colors,lanes,top,height}){
    cam.aspect=aspect();cam.fov=2*Math.atan(4.2/6.5/cam.aspect)*180/Math.PI;
    const entering=calm?0:Math.max(0,1-t/.82)**2;
    cam.position.set(0,2.93+.3*entering,6.45+entering*.94);cam.rotation.x=-.176-.034*entering;
    const jam=round===2&&marked!==null;
    key.color.setHex(jam?0xff6437:0xffe0ad);
    key.intensity=jam?1.36:2.12;
    for(let i=0;i<3;i++){
      const bright=jam?0xff5645:marked===i?0xa2ffc1:0xf8c567;
      bar((i-1)*2.8,3.28,-13.55,2.35,.069,.12,bright,0,true);
      for(let j=0;j<7;j++)bar((i-1)*2.8-1.21,1.215,2.06-j*2.1,.06,.035,.25,bright,0,true);
    }
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    for(let i=0;i<3;i++){
      const x=(i-1)*2.8;
      for(let j=0;j<37;j++)bar(x,1.04,3-j*.43+(jam?0:(t*1.4)%.43),2.28,.03,.048,0x687878);
      for(let b=0;b<2;b++){
        const obj=cases[i*2+b],bag=cards[round+b]?.bags[i];
        obj.visible=!!bag;if(!bag)continue;
        const z=b?-6+u*6:(i===marked?5:-4)*u,y=1.75;
        const col=colors[bag.color][1];
        obj.material.color.set(col);obj.position.set(x,y,z);
        for(const s of [-1,1]){
          bar(x+s*.78,y,z+.405,.11,1.34,.06,iron);
          bar(x+s*.28,2.5,z,.075,.2,.13,ink);
          bar(x+s*.93,y+.57,z,.17,.19,.87,ink);
          bar(x+s*.93,y-.57,z,.17,.19,.87,ink);
        }
        bar(x,2.61,z,.64,.09,.13,ink);
        bar(x,y-.46,z+.42,1.34,.055,.05,chosen===i?0xfc6647:marked===i?0x8cfd96:amber,0,true);
      }
      const p=new T.Vector3(x,1.73,.42).project(cam);
      lanes[i].style.setProperty('--tagY',(((1-p.y)*innerHeight*.5-top)/height*100)+'%');
    }
    render();
  };
};
