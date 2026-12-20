'use strict';
// One hot core, a set of tapered gas jets and a bounded pool of cooling smoke.
// The first vertex is on the bore, including the extension fitted in the workshop.
window.boardingPlume=function(T,parent,preview=false){
  const plane=new T.PlaneGeometry(1,1);
  const settings={aspect:{value:1},phase:{value:0},seed:{value:0},focus:{value:0},sparkTime:{value:0}};
  const foreground=`
    ${preview?'':'gl_Position.z=gl_Position.z*.08-gl_Position.w*.919;'}
    screen=vec3(gl_Position.x*aspect,gl_Position.y,gl_Position.w);
  `;
  const project=`gl_Position=projectionMatrix*modelViewMatrix*p; ${foreground}`;
  function material(type){
    const smoke=type==='smoke',flame=type==='jet';
    return new T.ShaderMaterial({
      uniforms:settings,transparent:true,depthTest:true,depthWrite:false,
      side:flame||preview?T.DoubleSide:T.FrontSide,forceSinglePass:true,
      blending:smoke||flame?T.NormalBlending:T.AdditiveBlending,
      vertexShader:`
        varying vec2 local;
        varying vec3 screen,info;
        uniform float aspect,phase,seed,focus;
        void main(){
          vec4 p=vec4(position,1.);
          local=uv*2.-1.;
          info=vec3(1.);
          #ifdef USE_INSTANCING
            p=instanceMatrix*p;
            info=instanceColor;
          #endif
          ${flame?`
            float phi=seed+uv.y*.29+phase*.28;
            p.xy=mat2(cos(phi),sin(phi),-sin(phi),cos(phi))*p.xy;
            p.x*=1.-.7*focus;
            p.y*=1.-.09*focus;
            p.z*=1.+phase*.59;
          `:''}
          ${project}
        }`,
      fragmentShader:`
        varying vec2 local;
        varying vec3 screen,info;
        uniform float phase,seed,focus;
        void main(){
          float r=length(local);
          float safe=${preview?'1.':'smoothstep(.023+.006*focus,.056+.019*focus,length(screen.xy/screen.z))'};
          ${smoke?`
            float t=info.g,angle=info.b*6.28;
            vec2 p=local;
            p.x+=.14*sin(4.8*p.y+angle+5.*t)+.052*sin(11.*p.y-6.*t);
            p.y+=.08*cos(6.*p.x-angle+3.*t);
            float roll=sin(p.x*9.+p.y*5.+t*9.)*cos(p.y*8.-p.x*4.-t*6.+angle);
            float grain=sin(p.x*22.-p.y*13.+angle)*cos(p.y*15.+t*7.);
            float mask=1.-smoothstep(.09,.97,length(p)+roll*.115+grain*.044);
            float density=mask*(.73+.22*roll+.12*grain)*(1.-smoothstep(.79,1.,r));
            vec3 colour=mix(vec3(.23,.29,.34),vec3(.97,.98,1.),.59+.43*roll+.06*grain);
            gl_FragColor=vec4(colour,safe*info.r*density*(1.-.18*focus));
          `:flame?`
            float k=local.y*.5+.5;
            float edge=1.-smoothstep(.08,1.,abs(local.x)+.14*sin(k*29.+seed+phase*9.));
            vec3 colour=mix(vec3(1.,.94,.63),vec3(1.,.22,.018),smoothstep(.14,.76,k));
            gl_FragColor=vec4(colour,safe*edge*(1.-k*k)*(1.-phase*phase)*.96);
          `:`
            float a=atan(local.y,local.x+.0001)+seed;
            float wave=.12*sin(5.*a+phase*4.)+.08*cos(9.*a-phase*3.)+.04*sin(16.*a);
            float core=1.-smoothstep(.035,.57,r/(.87+wave));
            float halo=exp(-r*r*4.6)*(1.-smoothstep(.68,1.,r));
            vec3 c=mix(vec3(1.,.28,.024),vec3(1.,.91,.59),smoothstep(.09,.69,core));
            gl_FragColor=vec4(c,safe*(core+.58*halo)*(1.-phase*phase));
          `}
        }`
    });
  }
  // Triangles fan forward in model space. Side views see their length, not
  // a billboard detached from the muzzle. Geometry is shared across shots.
  const points=[],uv=[];
  for(let i=0;i<11;i++){
    const a=i*2.39996,c=Math.cos(a),s=Math.sin(a);
    const length=i%3===0?.97:i%2?.68:.41,reach=i%3===0?.25:.51;
    for(let j=0;j<=3;j++){
      const t=[0,.28,.63,1][j],rad=.034+reach*t;
      const width=[.032,.109,.052,.002][j]*(i%2?.68:1);
      for(const side of [-1,1]){
        points.push(c*rad-s*width*side,s*rad+c*width*side,-t*length);
        uv.push(side>0?1:0,t);
      }
    }
  }
  const jets=new T.BufferGeometry(),idx=[];
  for(let k=0;k<points.length/3;k+=2)if(k%8!==6)idx.push(k,k+1,k+2,k+1,k+3,k+2);
  jets.setAttribute('position',new T.Float32BufferAttribute(points,3));
  jets.setAttribute('uv',new T.Float32BufferAttribute(uv,2));jets.setIndex(idx);
  // A short spray of hot powder at the suppressor cap. Each instance is one
  // streak in bore space. Expand only the width towards the camera so the
  // same geometry reads end-on through the glass and side-on in the workshop.
  const grains=new T.InstancedBufferGeometry().copy(plane);
  const directions=new T.InstancedBufferAttribute(new Float32Array([
    // lateral, rise, forward travel, half width (including the orange fringe)
     .000,.086,-.146,.093,
    -.011,.100,-.175,.043,
     .034,.082,-.128,.032,
    -.119,.108,-.227,.019,
     .078,.139,-.188,.016,
    -.046,.171,-.144,.014,
     .145,.048,-.169,.013,
    -.130,.001,-.148,.012
  ]),4);
  grains.setAttribute('grain',directions);grains.instanceCount=directions.count;
  const sparks=new T.Mesh(grains,new T.ShaderMaterial({
    uniforms:settings,transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec4 grain;
      varying float glow;
      uniform float aspect,sparkTime,seed,focus;
      varying vec2 local;
      varying vec3 screen;
      void main(){
        local=vec2(uv.x*2.-1.,uv.y);
        float t=sparkTime;
        float a=seed+grain.y*51.;
        vec3 travel=grain.xyz;
        // The widest instance is the short ignition glow at the base.
        glow=step(.08,grain.w);
        travel.x=(travel.x+.026*sin(a))*(1.-.34*focus);
        travel.y*=1.+.12*cos(a)+.10*focus;
        ${preview?'travel.y=(travel.y-.084)*.79;':''}
        float head=.94+t*(.84+.31*sin(a))*(1.-glow);
        float tail=smoothstep(.12,.95,t)*(head-.2)*(1.-glow);
        vec4 base=modelViewMatrix*vec4(0.,0.,0.,1.);
        vec4 stepView=modelViewMatrix*vec4(travel,0.);
        vec4 eye=base+stepView*mix(tail,head,uv.y);
        vec2 axis=stepView.xy;
        if(projectionMatrix[2].w!=0.)axis-=base.xy*stepView.z/base.z;
        vec2 normal=normalize(vec2(-axis.y,axis.x)+vec2(1e-6,0.));
        eye.xy+=normal*local.x*grain.w*length(modelViewMatrix[1].xyz)*(1.-.45*t);
        gl_Position=projectionMatrix*eye;
        ${foreground}
      }`,
    fragmentShader:`
      uniform float sparkTime;
      varying float glow;
      varying vec2 local;
      varying vec3 screen;
      void main(){
        float along=local.y;
        float d=abs(local.x)/(.55+.45*sin(3.14159*along));
        float tip=1.-smoothstep(.68,1.,along);
        float hot=1.-smoothstep(.09,.48,d);
        float edge=1.-smoothstep(.31,1.,d);
        float fade=1.-smoothstep(.34,1.,sparkTime);
        float safe=${preview?'1.':'smoothstep(.023,.044,length(screen.xy/screen.z))'};
        vec3 c=mix(vec3(1.,.24,.018),vec3(1.,.93,.56),hot*tip*(1.-sparkTime));
        float alpha=fade*tip*(.68*edge+.32*hot);
        if(glow>.5){
          float r=length(vec2(local.x,along*1.4-.47));
          c=mix(vec3(1.,.22,.015),vec3(1.,.78,.24),1.-smoothstep(.05,.77,r));
          alpha=(1.-smoothstep(.06,1.,r))*(1.-smoothstep(.12,.61,sparkTime));
        }
        gl_FragColor=vec4(c,safe*alpha);
      }`
  }));
  sparks.name='Dämpferfunken';sparks.frustumCulled=false;sparks.renderOrder=907;parent.add(sparks);
  // A thin, curling stream continues to vent between suppressed shots.
  // Only its root follows the barrel. The previous puff is free to drift away.
  const vapour=new T.Mesh(new T.PlaneGeometry(1,1,1,18),new T.ShaderMaterial({
    uniforms:settings,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      uniform float aspect,phase,seed;
      varying vec2 local;
      varying vec3 screen;
      void main(){
        local=uv;
        float h=uv.y*min(1.,.19+phase*4.);
        float w=.042+h*(.09+.115*phase);
        float turn=h*(sin(h*9.-phase*6.+seed)*.057+.061*sin(seed));
        float bend=turn+(uv.x-.5)*w;
        vec4 p=vec4(bend,h*(.48+.13*phase),-.44*h/(.44+h),1.);
        ${preview?'p.y=p.y*.52+bend*.74;p.z*=.43;':''}
        ${project}
      }`,
    fragmentShader:`
      uniform float phase,seed;
      varying vec2 local;
      varying vec3 screen;
      void main(){
        float h=local.y,x=local.x*2.-1.;
        float ripple=sin(h*22.-phase*11.+seed+x*3.);
        float core=1.-smoothstep(.025,.95,abs(x+.18*ripple));
        float fade=(1.-smoothstep(.29,1.,h))*(1.-smoothstep(.23,1.,phase));
        float safe=${preview?'1.':'smoothstep(.026,.063,length(screen.xy/screen.z))'};
        vec3 tone=mix(vec3(.42,.47,.52),vec3(.94,.95,.99),.59+.36*ripple);
        gl_FragColor=vec4(tone,safe*core*fade*(.67+.20*ripple));
      }`
  }));
  vapour.name='Dämpferfahne';vapour.frustumCulled=false;vapour.renderOrder=905;parent.add(vapour);
  const light=new T.Mesh(plane,material('core')),fire=new T.Mesh(jets,material('jet'));
  const cloud=new T.InstancedMesh(plane,material('smoke'),8);
  light.name='Lichtschein';fire.name='Feuerstrahl';cloud.name='Rauch';
  light.renderOrder=906;fire.renderOrder=907;cloud.renderOrder=905;
  fire.frustumCulled=cloud.frustumCulled=false;cloud.count=0;
  const tint=new T.Color(),pose=new T.Object3D(),inverse=new T.Matrix4(),drift=new T.Vector3();
  cloud.setColorAt(0,tint);parent.add(light,fire,cloud);
  const trails=Array.from({length:8},()=>({age:2,origin:new T.Vector3(),air:new T.Vector3()}));
  const styles={ar:[.57,.54],smg:[.45,.4],sniper:[.79,.76],pistol:[.4,.48],shotgun:[.84,.71],lmg:[.67,.68]};
  // One smoke impulse per ignition, including multiple simulation steps
  // before a render. Only the newest flame illuminates the muzzle.
  const pending=new Float32Array(trails.length);
  let queued=0,index=0,age=1,size=0,life=0,heat=0;
  function shot(elapsed=0){
    pending[Math.min(queued,pending.length-1)]=elapsed;
    queued=Math.min(pending.length,queued+1);
  }
  function clear(){
    queued=0;age=1;heat=0;light.visible=fire.visible=cloud.visible=vapour.visible=sparks.visible=false;cloud.count=0;
    for(const trail of trails)trail.age=2;
  }
  clear();
  function update(dt,model,mods,focus,aspect,quality,skip){
    if(skip){clear();return 0;}
    heat=Math.max(0,heat-dt*1.12);
    if(!queued&&!cloud.visible&&!light.visible&&!vapour.visible&&!sparks.visible)return 0;
    const limit=quality===0?2:quality===1?5:8,quiet=!!mods.silenced;
    settings.aspect.value=aspect;settings.focus.value=focus;
    age+=dt;
    parent.updateWorldMatrix(true,false);
    inverse.copy(parent.matrixWorld).invert();
    for(const p of trails)p.age+=dt;
    for(let i=0;i<queued;i++){
      const profile=styles[model.kind],direction=Math.random()>.5?1:-1;
      const period=window.boardingGear?.[model.id]?.delay||.15;
      const handling=window.boardingGear?.[model.id]?.handling;
      age=Math.min(.021,pending[i]);
      // Let the tip dim between rounds even on the fastest automatic.
      const openLife=Math.min(.049+Math.random()*.022,period*.67);
      life=quiet?Math.min(.145,period*1.12):openLife;
      size=profile[0]*(.88+Math.random()*.24)*(handling?.flash??1)*(preview?.56:1);
      fire.rotation.z=Math.random()*Math.PI*2;
      settings.seed.value=Math.random()*6.28;
      heat=Math.min(1,heat+.29);
      light.position.copy(model.muzzle);fire.position.copy(model.muzzle);vapour.position.copy(model.muzzle);
      if(quiet){
        sparks.position.copy(model.muzzle);
        // A long gun places the cap farther away, behind the front sight.
        // Compensate for the smaller projection without moving the origin.
        // On a long open sight the shoulders of the notch hide the
        // first few grains. Let them clear the blade and high carry rails.
        const blade=model.frame?.open&&!model.pistol?Math.max(0,model.frame.axis+.025):0;
        const reach=Math.min(1.34,Math.max(1,-model.muzzle.z/1.12))+blade*6;
        sparks.scale.setScalar(preview?.51:model.kind==='pistol'?.8:1+(reach-1)*focus);
      }
      const trail=trails[index++%limit];
      trail.origin.copy(light.position);
      trail.air.copy(trail.origin).applyMatrix4(parent.matrixWorld);
      trail.age=age;trail.drift=direction*(.069+.099*Math.random());
      trail.duration=quiet?.81+.21*heat:profile[1]+heat*.12;
      trail.size=(.29+size*.34)*(.87+.36*heat);
      trail.alpha=quiet?.72:.12+.32*heat;trail.quiet=quiet;
    }
    queued=0;
    // The hot particles cool independently from the slower smoke ribbon.
    sparks.visible=quiet&&age<life;
    if(sparks.visible)settings.sparkTime.value=age/life;
    vapour.visible=quiet&&age<.57;
    if(vapour.visible)settings.phase.value=age/.57;
    fire.visible=light.visible=!quiet&&age<life;
    if(light.visible){
      const t=settings.phase.value=age/life;
      const spread=size*(1+.25*t);
      light.scale.set(spread*(1-.62*focus),spread*(1+.18*focus),1);
      fire.scale.setScalar(size*(.93+.42*t));
    }
    let count=0;
    for(let i=0;i<trails.length;i++){
      const p=trails[i];
      if(i>=limit){p.age=2;continue;}
      if(p.age>=p.duration||p.age>=2)continue;
      const t=p.age/p.duration,rise=1-Math.pow(1-t,1.55);
      // The first puff touches the bore. Leave it in the air as the gun returns.
      pose.position.copy(p.origin);
      if(!preview&&t>0){
        drift.copy(p.air).applyMatrix4(inverse);
        if(drift.distanceToSquared(p.origin)>3.2){p.age=2;continue;}
        pose.position.lerp(drift,Math.min(1,t*5));
      }
      pose.position.x+=p.drift*rise+.032*Math.sin(t*8)*rise;
      pose.position.y+=(preview?.29:p.quiet?.57:.33)*rise;
      pose.position.z-=(preview?.095:p.quiet?.24:.19)*rise;
      const width=p.size*(.39+t*.97);
      pose.scale.set(width*(1-.12*focus),width*(1.36+.46*rise),1);
      if(preview)pose.quaternion.copy(parent.quaternion).invert();
      else pose.rotation.z=p.drift*(.65+t*2.8);
      pose.updateMatrix();cloud.setMatrixAt(count,pose.matrix);
      cloud.setColorAt(count++,tint.setRGB(p.alpha*(1-t)*(1-t*.46),t,(i*.618)%1));
    }
    cloud.visible=count>0;cloud.count=count;
    if(count)cloud.instanceColor.needsUpdate=cloud.instanceMatrix.needsUpdate=true;
    return light.visible?(1-age/life)*size*(1-.56*focus):0;
  }
  return {update,clear,shot};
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
    if(model.port)s.p.copy(model.port);
    else s.p.set(model.panel+.014,-.144,model.bull?.145:model.pistol?.036:-.045);
    gun.localToWorld(s.p);
    if(model.id===5)s.v.set(.18+Math.random()*.27,-1.36-Math.random()*.64,.3);
    else s.v.set(1.75+Math.random()*.64,1.02+Math.random()*.78,.13+Math.random()*.39);
    gun.getWorldQuaternion(s.r);
    s.v.multiplyScalar(window.boardingGear?.[model.id]?.handling?.eject??1).applyQuaternion(s.r);
    s.spin=13+Math.random()*12;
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
