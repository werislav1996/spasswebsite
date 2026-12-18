'use strict';
// Camera-local effects. The reticle exclusion is measured in screen space,
// even when the equipment is moving or the phone changes orientation.
window.boardingPlume=function(T,parent){
  const shape=new T.PlaneGeometry(1,1);
  const settings={aspect:{value:1},phase:{value:0},seed:{value:0},focus:{value:0}};
  function material(burst){
    return new T.ShaderMaterial({
      uniforms:settings,transparent:true,depthTest:true,depthWrite:false,
      blending:burst?T.AdditiveBlending:T.NormalBlending,
      vertexShader:`
        varying vec2 local,screen;
        varying float opacity;
        uniform float aspect;
        void main(){
          vec4 p=vec4(position,1.);
          local=uv*2.-1.;
          opacity=1.;
          #ifdef USE_INSTANCING
            p=instanceMatrix*p;
            opacity=instanceColor.r;
          #endif
          gl_Position=projectionMatrix*modelViewMatrix*p;
          // Use the same foreground depth as the model so the sight occludes the flare.
          gl_Position.z=gl_Position.z*.08-gl_Position.w*.919;
          screen=gl_Position.xy/vec2(gl_Position.w/aspect,gl_Position.w);
        }`,
      fragmentShader:`
        varying vec2 local,screen;
        varying float opacity;
        uniform float phase,seed,focus;
        void main(){
          float r=length(local);
          float clear=smoothstep(.014+.008*focus,.046+.016*focus,length(screen));
          ${burst?`
            float a=atan(local.y,local.x+.0001)+seed;
            float flame=.56+.24*sin(5.*a+phase)+.15*cos(9.*a-phase*3.)+.05*sin(16.*a);
            float streak=1.-smoothstep(.08,.84,r/(.24+flame));
            float flare=exp(-r*r*4.7);
            float sparks=smoothstep(.983,1.,cos(17.*a+seed))*smoothstep(.5,.56,r)*(1.-smoothstep(.58,.87,r));
            float light=(streak+.43*flare+sparks*.74)*(1.-smoothstep(.72,1.,r));
            vec3 c=mix(vec3(1.,.33,.04),vec3(1.,.92,.63),smoothstep(.16,.8,streak));
            gl_FragColor=vec4(c,clear*light*(1.-phase*phase));
          `:`
            float curl=sin(local.x*7.+local.y*3.)*cos(local.y*8.-local.x*4.);
            float wisp=(1.-smoothstep(.04,.95,r+curl*.13))*(.76+.24*curl);
            gl_FragColor=vec4(.76,.79,.81,wisp*opacity*clear*(1.-.35*focus));
          `}
        }`
    });
  }
  const light=new T.Mesh(shape,material(true)),cloud=new T.InstancedMesh(shape,material(false),8);
  light.name='Lichtschein';cloud.name='Rauch';
  light.renderOrder=906;cloud.renderOrder=905;
  cloud.frustumCulled=false;cloud.count=0;
  const tint=new T.Color(),pose=new T.Object3D();
  // Allocate instanceColor once before the first render.
  cloud.setColorAt(0,tint);parent.add(light,cloud);
  const trails=Array.from({length:8},()=>({age:2,origin:new T.Vector3()}));
  const styles={ar:[.57,.54],smg:[.45,.4],sniper:[.79,.76],pistol:[.4,.48],shotgun:[.84,.71],lmg:[.67,.68]};
  let pending=false,index=0,age=1,size=0,life=0,heat=0;
  function clear(){
    pending=false;age=1;heat=0;light.visible=cloud.visible=false;cloud.count=0;
    for(const trail of trails)trail.age=2;
  }
  clear();
  function update(dt,model,mods,focus,aspect,quality,skip){
    if(skip){clear();return 0;}
    const limit=[2,5,8][quality],quiet=!!mods.silenced;
    settings.aspect.value=aspect;settings.focus.value=focus;
    age+=dt;heat=Math.max(0,heat-dt*1.5);
    if(pending){
      pending=false;
      const profile=styles[model.kind],direction=Math.random()>.5?1:-1;
      age=0;life=.058+Math.random()*.022;
      size=profile[0]*(.9+Math.random()*.26)*(model.id===14?1.45:1);
      settings.seed.value=Math.random()*6.28;
      heat=Math.min(1,heat+.31);
      // Both emitters start on the bore. Only ageing smoke drifts sideways.
      light.position.copy(model.muzzle);
      const trail=trails[index++%limit];
      trail.origin.copy(light.position);
      trail.age=0;trail.drift=direction*(.055+.11*Math.random());
      trail.duration=profile[1]*(quiet?1.25:1);trail.size=size*(.58+.33*heat);
      trail.alpha=(quiet?.51:.31)*(.81+.45*heat);
    }
    light.visible=!quiet&&age<life;
    if(light.visible){
      const t=settings.phase.value=age/life;
      const spread=size*(1+.31*t);
      light.scale.set(spread*(1-.58*focus),spread*(1-.34*focus),1);
    }
    let count=0;
    for(let i=0;i<trails.length;i++){
      const p=trails[i];
      if(i>=limit){p.age=2;continue;}
      if(p.age>=p.duration||p.age>=2)continue;
      const t=p.age/p.duration;
      pose.position.copy(p.origin);
      pose.position.x+=p.drift*t;pose.position.y+=.29*t;pose.position.z-=.13*t;
      pose.scale.setScalar(p.size*(.34+t*1.25));
      pose.rotation.z=i*1.8+t*p.drift*6;
      pose.updateMatrix();cloud.setMatrixAt(count,pose.matrix);
      cloud.setColorAt(count++,tint.setScalar(p.alpha*(1-t)*(1-t)));
      p.age+=dt;
    }
    cloud.visible=count>0;cloud.count=count;
    if(count)cloud.instanceColor.needsUpdate=cloud.instanceMatrix.needsUpdate=true;
    return light.visible?(1-age/life)*size*(1-.52*focus):0;
  }
  return {update,clear,shot(){pending=true;}};
};

// Dust and scuffs in the terminal use fixed pools, independent of the camera rig.
window.boardingResidue=function(T,scene,calm){
  const quad=new T.PlaneGeometry(),pose=new T.Object3D(),tint=new T.Color();
  function layer(smoke,n){
    const paint=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`
        varying vec2 v;
        varying vec3 shade;
        void main(){
          v=uv*2.-1.;shade=instanceColor;
          ${smoke?`
            vec4 eye=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
            eye.xy+=position.xy*instanceMatrix[0].x;
            gl_Position=projectionMatrix*eye;
          `:'gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);'}
        }`,
      fragmentShader:`
        varying vec2 v;
        varying vec3 shade;
        void main(){
          float r=length(v)+.082*sin(11.*v.x)*cos(9.*v.y);
          ${smoke?`
            gl_FragColor=vec4(vec3(.77,.81,.83),shade.r*(1.-smoothstep(.05,.93,r)));
          `:`
            float core=smoothstep(.29,.56,r);
            vec3 c=mix(vec3(.043,.042,.049),mix(vec3(.49,.41,.31),vec3(.76,.81,.84),shade.g),core);
            gl_FragColor=vec4(c,shade.r*(1.-smoothstep(.4,.97,r)));
          `}
        }`
    });
    const mesh=new T.InstancedMesh(quad,paint,n);mesh.setColorAt(0,tint);
    mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;scene.add(mesh);
    const pool=Array.from({length:n},()=>({p:new T.Vector3(),life:0}));
    let cursor=0;
    function add(point,quality,metal=false,angle=0){
      if(calm||!quality)return;
      const item=pool[cursor++%(quality===2?n:n/2)];
      item.p.copy(point);item.life=1;item.metal=metal;item.angle=angle;item.seed=Math.random();
    }
    function tick(dt,quality){
      let count=0;
      for(let i=0;i<pool.length;i++){
        const item=pool[i];
        if(quality===0||quality===1&&i>=n/2)item.life=0;
        if(item.life<=0)continue;
        const k=1-item.life;
        pose.position.copy(item.p);
        if(smoke){
          pose.position.y+=k*.48;pose.position.x+=k*(item.seed-.5)*.46;
          pose.scale.setScalar(.18+k*.75);
          tint.setScalar(.49*item.life*item.life);
        }else{
          pose.rotation.set(item.angle,0,item.seed*6.28);
          pose.scale.setScalar(.12+item.seed*.07);
          tint.setRGB(.93*Math.min(1,item.life*3),Number(item.metal),0);
        }
        pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint);
        item.life-=dt/(smoke?.49:6.4);
      }
      mesh.visible=!!count;mesh.count=count;
      if(count)mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
    }
    function reset(){for(const item of pool)item.life=0;mesh.visible=false;mesh.count=0;}
    return {add,tick,reset};
  }
  const soot=layer(false,24),haze=layer(true,12),point=new T.Vector3();
  // Intersect actual flat surfaces only. Navigation boundaries, moving stairs
  // and mission triggers must not leave marks in mid-air.
  function mark(ray,max,quality){
    if(calm||!quality)return;
    const {origin:o,direction:d}=ray;
    let best=max+.51,angle,metal;
    function plane(axis,value,x0,x1,v0,v1,hard){
      if(Math.abs(d[axis])<.001)return;
      const t=(value-o[axis])/d[axis];
      if(t<=.02||t>best)return;
      const x=o.x+t*d.x,v=axis==='y'?o.z+t*d.z:o.y+t*d.y;
      if(x<x0||x>x1||v<v0||v>v1)return;
      best=t;angle=axis==='y'?-Math.PI/2:0;metal=hard;
    }
    plane('y',.024,-15.94,15.94,4.06,19.96,false);
    plane('y',2.724,-15.94,15.94,-18.94,-5.06,false);
    plane('z',19.985,-15.94,15.94,.09,8.6,true);
    for(const x of [-9.15,9.15])plane('z',4.12,x-6.77,x+6.77,.08,2.78,true);
    if(angle===undefined)return;
    ray.at(best,point);soot.add(point,quality,metal,angle);
    return metal?'metal':'tile';
  }
  return {mark,smoke:haze.add,tick(dt,q){soot.tick(dt,q);haze.tick(dt,q);},reset(){soot.reset();haze.reset();}};
};
