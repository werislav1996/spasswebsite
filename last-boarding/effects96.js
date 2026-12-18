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

// A single brass batch plus three reusable copies of the actual interchangeable
// magazine. Everything here is a transient visual, independent of ammunition.
window.boardingSpent=function(T,scene,camera,{contacts,floorAt}){
  const holder=new T.Group(),pose=new T.Object3D(),ray=new T.Ray(),axis=new T.Vector3();
  const temp=new T.Vector3(),offset=new T.Vector3(),turn=new T.Euler(),rest=new T.Quaternion();
  const profile=[[0,-.5],[.51,-.5],[.51,-.42],[.43,-.41],[.43,-.35],[.48,-.33],[.46,.5],[.36,.5],[.36,.25],[0,.25]];
  const shell=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),9);
  const brass=new T.InstancedMesh(shell,new T.MeshPhongMaterial({specular:0x665131,shininess:38}),20);
  brass.name='Patronenhülsen';brass.frustumCulled=false;brass.count=0;holder.add(brass);
  const colour=new T.Color(),coat=new T.MeshLambertMaterial({vertexColors:true});
  const slots=Array.from({length:23},(_,i)=>{
    const mesh=i<20?null:new T.Mesh(shell,coat);
    if(mesh){mesh.name='Leeres Magazin';mesh.visible=false;holder.add(mesh);}
    return {mesh,p:new T.Vector3(),v:new T.Vector3(),r:new T.Quaternion(),centre:new T.Vector3(),
      age:0,alive:false,sleep:false,bounces:0};
  });
  let shellIndex=0,magIndex=0,training=false;
  function clear(){
    brass.count=0;holder.visible=false;
    for(const s of slots){s.alive=false;if(s.mesh)s.mesh.visible=false;}
  }
  clear();scene.add(holder);
  function host(practice){
    if(training===practice&&holder.parent===camera.parent)return;
    clear();training=practice;(camera.parent||scene).add(holder);
  }
  // Keep the release on the near side of any close wall or counter.
  function start(s){
    if(!training){
      ray.origin.copy(camera.position);ray.direction.subVectors(s.p,ray.origin);
      const length=ray.direction.length();ray.direction.normalize();
      const stop=contacts.trace(ray,length);
      if(stop<length)ray.at(Math.max(0,stop-s.radius-.003),s.p);
    }
    s.alive=true;s.age=s.bounces=0;s.sleep=false;holder.visible=true;
  }
  function eject(model,gun,quality){
    const s=slots[shellIndex++%(quality===1?9:20)];
    const large=model.kind==='shotgun';
    s.radius=large?.012:.008;s.height=large?.061:model.pistol?.026:.046;
    s.colour=large?0xb53f2b:0xe1ad52;
    // The port stays on the receiver, including on a bullpup and a pistol.
    gun.localToWorld(s.p.set(model.panel+.014,-.144,model.bull?.145:model.pistol?.036:-.045));
    s.v.set(1.84+Math.random()*.6,1.08+Math.random()*.76,.11+Math.random()*.36).applyQuaternion(camera.quaternion);
    s.r.copy(camera.quaternion);s.spin=13+Math.random()*12;
    start(s);
  }
  function release(pack){
    const s=slots[20+magIndex++%3],g=pack.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    g.boundingBox.getCenter(s.centre);g.boundingBox.getSize(temp);
    s.radius=Math.max(.018,Math.min(.075,temp.x*.5));
    s.mesh.geometry=g;s.mesh.visible=true;
    pack.getWorldQuaternion(s.r);
    pack.localToWorld(s.p.copy(s.centre));
    s.v.set(-.49,-.71,-.27).applyQuaternion(camera.quaternion);
    s.spin=4.3;start(s);
  }
  function bounce(s,dt){
    const {p,v}=s;
    v.y-=9.81*dt;
    const span=v.length()*dt;
    ray.origin.copy(p);ray.direction.copy(v).normalize();
    const stop=training?Infinity:contacts.trace(ray,span+s.radius);
    if(stop<span+s.radius){
      ray.at(Math.max(0,stop-s.radius-.001),p);
      // Identify the intersected face with short axis probes. The trace
      // itself handles round posts and rotated parts before this response.
      let index=0,nearest=Infinity;
      for(let i=0;i<3;i++){
        const speed=v.getComponent(i);
        if(Math.abs(speed)<.0001)continue;
        axis.set(0,0,0).setComponent(i,Math.sign(speed));
        ray.direction.copy(axis);
        const reach=span+s.radius+.004,hit=contacts.trace(ray,reach);
        if(hit<reach&&hit/Math.abs(speed)<nearest){nearest=hit/Math.abs(speed);index=i;}
      }
      if(!Number.isFinite(nearest))index=Math.abs(v.y)>Math.abs(v.x)&&Math.abs(v.y)>Math.abs(v.z)?1:Math.abs(v.x)>Math.abs(v.z)?0:2;
      v.multiplyScalar(.69);v.setComponent(index,-v.getComponent(index)*(s.mesh?.36:.68));
      s.spin*=.63;
      if((index===1&&v.y>=0&&v.y<.48)||++s.bounces>5)s.sleep=true;
    }else p.addScaledVector(v,dt);
    const floor=(training?0:floorAt(p.z,p.x))+s.radius;
    if(p.y<floor){
      p.y=floor;
      if(v.y<0){v.multiplyScalar(.64);v.y*=-.58;}
      if(v.y<.46)s.sleep=true;
    }
    if(s.sleep){
      turn.set(s.mesh?0:Math.PI/2,s.spin,s.mesh?Math.PI/2:0,'YXZ');
      s.r.setFromEuler(turn);
    }else{
      turn.set(s.spin*dt,s.spin*dt*.17,s.spin*dt*.64);
      s.r.multiply(rest.setFromEuler(turn));
    }
  }
  function tick(dt,quality,calm){
    if(!holder.visible)return;
    if(calm||quality===0){clear();return;}
    let count=0,visible=false;
    for(const s of slots){
      if(!s.alive)continue;
      s.age+=dt;
      if(s.age>(s.mesh?8:4)){
        s.alive=false;if(s.mesh)s.mesh.visible=false;continue;
      }
      visible=true;
      for(let t=Math.min(.075,dt);t>0&&!s.sleep;t-=.025)bounce(s,Math.min(t,.025));
      if(s.mesh){
        s.mesh.quaternion.copy(s.r);
        s.mesh.position.copy(s.p).sub(offset.copy(s.centre).applyQuaternion(s.r));
      }else{
        pose.position.copy(s.p);pose.quaternion.copy(s.r);pose.scale.set(s.radius*2,s.height,s.radius*2);
        pose.updateMatrix();brass.setMatrixAt(count,pose.matrix);brass.setColorAt(count++,colour.setHex(s.colour));
      }
    }
    holder.visible=visible;brass.count=count;
    if(count)brass.instanceMatrix.needsUpdate=brass.instanceColor.needsUpdate=true;
  }
  return {clear,host,eject,release,tick};
};
