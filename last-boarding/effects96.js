'use strict';
// One hot core, a set of tapered gas jets and a bounded pool of cooling smoke.
// The first vertex is on the bore, including the extension fitted in the workshop.
window.boardingPlume=function(T,parent,preview=false){
  const plane=new T.PlaneGeometry(1,1);
  const settings={aspect:{value:1},phase:{value:0},seed:{value:0},focus:{value:0},sparkTime:{value:0},ember:{value:0},scope:{value:0},amplitude:{value:1}};
  const foreground=`
    ${preview?'':'gl_Position.z=gl_Position.z*.08-gl_Position.w*.919;'}
    screen=vec3(gl_Position.x*aspect,gl_Position.y,gl_Position.w);
  `;
  const project=`gl_Position=projectionMatrix*modelViewMatrix*p; ${foreground}`;
  function material(type){
    const smoke=type==='smoke',flame=type==='jet',ember=type==='ember';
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
            // Fold and stretch each tongue about its own axis. Its root
            // remains on the front cap for all seeds, including the first frame.
            float angle=atan(p.y,p.x);
            float lobe=sin(angle*3.+seed)+.52*cos(angle*7.-seed);
            p.z*=1.+uv.y*lobe*.18;
            p.xy*=1.+uv.y*lobe*.13;
            float phi=seed+uv.y*(.36+.23*lobe)+phase*.37;
            p.xy=mat2(cos(phi),sin(phi),-sin(phi),cos(phi))*p.xy;
            p.x*=1.-.53*focus;
            p.y*=1.-.09*focus;
            p.z*=1.+phase*.59;
          `:''}
          ${project}
        }`,
      fragmentShader:`
        varying vec2 local;
        varying vec3 screen,info;
        uniform float phase,seed,focus,scope,amplitude,ember;
        void main(){
          float r=length(local);
          float safe=${preview?'1.':'smoothstep(.023+.012*focus+.08*scope,.054+.043*focus+.15*scope,length(screen.xy/screen.z))'};
          safe*=1.-.68*scope;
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
            gl_FragColor=vec4(colour,safe*amplitude*edge*(1.-k*k)*(1.-phase*phase)*.96);
          `:ember?`
            // An amber aureole cools more slowly than the central flash.
            float falloff=1.-smoothstep(.04,.91,r+.053*sin(atan(local.y,local.x+.0001)*7.+seed));
            gl_FragColor=vec4(1.,.235,.027,safe*amplitude*falloff*ember*.48);
          `:`
            float a=atan(local.y,local.x+.0001)+seed;
            float wave=.12*sin(5.*a+phase*4.)+.08*cos(9.*a-phase*3.)+.04*sin(16.*a);
            float core=1.-smoothstep(.035,.57,r/(.87+wave));
            float halo=exp(-r*r*4.6)*(1.-smoothstep(.68,1.,r));
            vec3 c=mix(vec3(1.,.28,.024),vec3(1.,.91,.59),smoothstep(.09,.69,core));
            gl_FragColor=vec4(c,safe*amplitude*(core+.48*halo)*(1.-phase*phase));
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
  // A short spray of hot powder at the bore or suppressor cap. Each instance is one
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
      uniform float sparkTime,scope,amplitude;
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
        float safe=${preview?'1.':'smoothstep(.023+.08*scope,.044+.15*scope,length(screen.xy/screen.z))'};
        vec3 c=mix(vec3(1.,.24,.018),vec3(1.,.93,.56),hot*tip*(1.-sparkTime));
        float alpha=fade*tip*(.68*edge+.32*hot);
        if(glow>.5){
          float r=length(vec2(local.x,along*1.4-.47));
          c=mix(vec3(1.,.22,.015),vec3(1.,.78,.24),1.-smoothstep(.05,.77,r));
          alpha=(1.-smoothstep(.06,1.,r))*(1.-smoothstep(.12,.61,sparkTime));
        }
        gl_FragColor=vec4(c,safe*alpha*amplitude*(1.-.6*scope));
      }`
  }));
  sparks.name='Dämpferfunken';sparks.frustumCulled=false;sparks.renderOrder=907;parent.add(sparks);
  // One additional draw only during open fire. The streaks project out of
  // the core sideways in model space, so they also read in profile.
  const spray=new T.InstancedBufferGeometry().copy(plane);
  const spokes=new T.InstancedBufferAttribute(new Float32Array([
    -.38,.19,-.32,.012, .41,.14,-.28,.009, -.14,.27,-.36,.010, .24,-.076,-.43,.009,
    -.27,-.15,-.27,.008, .32,.31,-.23,.006, -.47,.08,-.48,.006, .16,.38,-.54,.007
  ]),4);
  spray.setAttribute('grain',spokes);spray.instanceCount=spokes.count;
  const powder=new T.Mesh(spray,sparks.material);
  powder.name='Pulverfunken';powder.frustumCulled=false;powder.renderOrder=908;parent.add(powder);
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
      uniform float phase,seed,scope;
      varying vec2 local;
      varying vec3 screen;
      void main(){
        float h=local.y,x=local.x*2.-1.;
        float ripple=sin(h*22.-phase*11.+seed+x*3.);
        float core=1.-smoothstep(.025,.95,abs(x+.18*ripple));
        float fade=(1.-smoothstep(.29,1.,h))*(1.-smoothstep(.23,1.,phase));
        float safe=${preview?'1.':'smoothstep(.026+.08*scope,.063+.15*scope,length(screen.xy/screen.z))*(1.-.52*scope)'};
        vec3 tone=mix(vec3(.42,.47,.52),vec3(.94,.95,.99),.59+.36*ripple);
        gl_FragColor=vec4(tone,safe*core*fade*(.67+.20*ripple));
      }`
  }));
  vapour.name='Dämpferfahne';vapour.frustumCulled=false;vapour.renderOrder=905;parent.add(vapour);
  const light=new T.Mesh(plane,material('core')),fire=new T.Mesh(jets,material('jet'));
  const after=new T.Mesh(plane,material('ember'));
  after.name='Nachglut';after.renderOrder=905;after.frustumCulled=false;parent.add(after);
  const cloud=new T.InstancedMesh(plane,material('smoke'),8);
  light.name='Lichtschein';fire.name='Feuerstrahl';cloud.name='Rauch';
  light.renderOrder=906;fire.renderOrder=907;cloud.renderOrder=905;
  light.frustumCulled=fire.frustumCulled=cloud.frustumCulled=false;cloud.count=0;
  const tint=new T.Color(),pose=new T.Object3D(),inverse=new T.Matrix4(),drift=new T.Vector3();
  cloud.setColorAt(0,tint);parent.add(light,fire,cloud);
  const trails=Array.from({length:8},()=>({age:2,origin:new T.Vector3(),air:new T.Vector3()}));
  const styles={ar:[.57,.54],smg:[.45,.4],sniper:[.79,.76],pistol:[.4,.48],shotgun:[.84,.71],lmg:[.67,.68]};
  // One smoke impulse per ignition, including multiple simulation steps
  // before a render. Only the newest flame illuminates the muzzle.
  const pending=new Float32Array(trails.length),seeds=new Uint32Array(trails.length);
  let queued=0,index=0,age=1,size=0,life=0,heat=0,serial=0,state=0;
  // Visual variation must not consume the generator used for combat or AI.
  function sample(){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }
  function shot(elapsed=0,eventSeed){
    const i=Math.min(queued,pending.length-1);
    pending[i]=Math.max(0,elapsed);
    seeds[i]=Number.isInteger(eventSeed)?eventSeed:++serial;
    queued=Math.min(pending.length,queued+1);
  }
  function clear(){
    queued=life=heat=0;age=1;
    light.visible=fire.visible=cloud.visible=vapour.visible=sparks.visible=powder.visible=after.visible=false;
    cloud.count=0;
    for(const trail of trails)trail.age=2;
  }
  clear();
  function update(dt,model,mods,focus,aspect,quality,skip,fx){
    const level=fx?.level??quality+1;
    if(skip||!level){clear();return 0;}
    heat=Math.max(0,heat-dt*1.12);
    if(!queued&&age>.65&&!cloud.visible)return 0;
    const quiet=!!mods.silenced,protectedView=fx?.softFlash||fx?.calm;
    const flame=!protectedView&&fx?.flame!==false,illuminate=!protectedView&&fx?.light!==false;
    const smoke=fx?.smoke!==false,limit=level===1?2:level===2?5:8;
    const scope=model.tower&&model.scope?Math.max(0,Math.min(1,(focus-.68)/.24)):0;
    settings.aspect.value=aspect;settings.focus.value=focus;
    settings.scope.value=scope;settings.amplitude.value=level===1?.74:1;
    age+=dt;
    parent.updateWorldMatrix(true,false);
    inverse.copy(parent.matrixWorld).invert();
    for(const p of trails)p.age+=dt;
    for(let i=0;i<queued;i++){
      state=Math.imul(seeds[i]+1,0x9e3779b1)^(model.id||0);
      const profile=styles[model.kind],direction=sample()>.5?1:-1;
      const weapon=window.boardingGear?.[model.id],period=weapon?.delay||.15,handling=weapon?.handling;
      // A substep may have fired just after the previous frame. Reserve the
      // first bright sample, then decay in seconds with a gap before the next round.
      age=Math.min(.009,pending[i]);
      const openLife=Math.min(.062+sample()*.014,period*.66);
      life=quiet?Math.min(.145,period*1.12):openLife;
      size=profile[0]*(.93+sample()*.19)*(handling?.flash??1)*(preview?.56:1);
      fire.rotation.z=sample()*Math.PI*2;
      settings.seed.value=sample()*6.28;
      heat=Math.min(1,heat+.29);
      for(const part of emitters)part.position.copy(model.muzzle);
      if(quiet){
        const blade=model.frame?.open&&!model.pistol?Math.max(0,model.frame.axis+.025):0;
        const reach=Math.min(1.34,Math.max(1,-model.muzzle.z/1.12))+blade*6;
        sparks.scale.setScalar(preview?.51:model.kind==='pistol'?.8:1+(reach-1)*focus);
      }
      if(!smoke)continue;
      const trail=trails[index++%limit],volume=handling?.smoke??1;
      trail.origin.copy(model.muzzle);
      trail.air.copy(trail.origin).applyMatrix4(parent.matrixWorld);
      trail.age=age;trail.drift=direction*(.069+.099*sample());
      trail.duration=(quiet?.81+.21*heat:profile[1]+heat*.16)*(fx?.calm?.58:1);
      trail.size=(.31+size*.36)*(.92+.38*heat)*Math.sqrt(volume);
      trail.alpha=Math.min(.83,(quiet?.68:.33+.27*heat)*volume)*(fx?.calm?.47:1);
      trail.quiet=quiet;
    }
    queued=0;
    // Suppress the visible flame and nearby illumination independently.
    const hot=age<life,t=hot?age/life:1;
    sparks.visible=flame&&quiet&&hot;
    powder.visible=flame&&!quiet&&level>1&&age<life*1.18;
    const spread=size*(1+.24*t);
    // Short bores and elevated carry handles sit fully behind the notch.
    // Open up the sideways gas jets without changing the socket or the aim.
    const shoulder=focus*(model.frame?.open&&!model.pistol?1:model.short?.46:0);
    if(powder.visible){
      spray.instanceCount=level===2?5:spokes.count;
      powder.scale.setScalar(size*(1.34+.34*shoulder));
      powder.rotation.z=Math.sin(settings.seed.value)*.43;
    }
    settings.sparkTime.value=sparks.visible?t:Math.min(1,age/Math.max(.001,life*1.18));
    vapour.visible=quiet&&smoke&&!fx?.calm&&age<.57;
    settings.phase.value=quiet?Math.min(1,age/.57):t;
    fire.visible=light.visible=flame&&!quiet&&hot;
    if(light.visible){
      light.scale.set(spread*(1-.54*focus+.43*shoulder),spread*(1+.14*focus+.18*shoulder),1);
      fire.scale.setScalar(size*(.98+.37*t));
      // Keep the nozzle on the physical barrel while changing the angle
      // of the gas jets. Only the lateral spread widens for the shotgun.
      const wide=model.kind==='shotgun',compact=model.kind==='smg'||model.kind==='pistol';
      fire.scale.x*=(wide?1.42:compact?.91:1)*(1+.48*shoulder);
      fire.scale.y*=(wide?1.14:compact?.95:1)*(1+.17*shoulder);
      fire.scale.z*=wide?.84:compact?.94:1.08;
    }
    after.visible=flame&&!quiet&&age>=life*.44&&age<life+.052;
    if(after.visible){
      const tail=(age-life*.44)/(life*.56+.052);
      settings.ember.value=Math.sin(Math.PI*tail)*(1-tail);
      after.scale.set(spread*(1-.32*focus),spread,1);
    }
    let count=0;
    for(let i=0;i<trails.length;i++){
      const p=trails[i];
      if(!smoke||i>=limit){p.age=2;continue;}
      if(p.age>=p.duration||p.age>=2)continue;
      const t=p.age/p.duration,rise=1-Math.pow(1-t,1.55);
      // The first puff touches the bore, then drifts upwards in world space.
      // Turning or lowering the gun cannot drag the old cloud with it.
      drift.copy(p.air);
      drift.x+=(p.drift+.032*Math.sin(t*8))*rise;
      drift.y+=(preview?.29:p.quiet?.57:.36)*rise;
      drift.z-=(preview?.095:p.quiet?.24:.19)*rise;
      drift.applyMatrix4(inverse);
      if(drift.distanceToSquared(p.origin)>3.2){p.age=2;continue;}
      pose.position.copy(p.origin).lerp(drift,Math.min(1,t*7));
      const width=p.size*(.4+t*.97);
      pose.scale.set(width*(1-.12*focus),width*(1.36+.46*rise),1);
      if(preview)pose.quaternion.copy(parent.quaternion).invert();
      else pose.rotation.z=p.drift*(.65+t*2.8);
      pose.updateMatrix();cloud.setMatrixAt(count,pose.matrix);
      cloud.setColorAt(count++,tint.setRGB(p.alpha*(1-t)*(1-t*.46),t,(i*.618)%1));
    }
    cloud.visible=count>0;cloud.count=count;
    if(count)cloud.instanceColor.needsUpdate=cloud.instanceMatrix.needsUpdate=true;
    if(!illuminate||!hot)return 0;
    // A suppressor casts a small, short copper reflection instead of a full flash.
    const pulse=quiet?(fx?.light ? .17 : 0)*Math.max(0,1-t*2.35):1-t;
    return pulse*size*(1-.47*focus)*settings.amplitude.value;
  }
  const emitters=[light,fire,powder,sparks,vapour,after];
  return {update,clear,shot};
};
// Dust and scuffs in the terminal use fixed pools, independent of the camera rig.
window.boardingResidue=function(T,scene,calm,contacts){
  const flat=new T.Vector3(0,0,1),up=new T.Vector3(0,1,0),point=new T.Vector3();
  const normal=new T.Vector3(),hit={normal:new T.Vector3()};
  let serial=0,found=false;
  const random=()=>((++serial*.618033988749895)%1);
  const budget=fx=>typeof fx==='number'?fx:fx?.level??2;
  const quad=new T.PlaneGeometry(),pose=new T.Object3D(),tint=new T.Color();
  function layer(smoke,n){
    const paint=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
      polygonOffset:!smoke,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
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
            vec3 dust=mix(vec3(.77,.81,.83),vec3(.76,.59,.37),shade.g);
            gl_FragColor=vec4(dust,shade.r*(1.-smoothstep(.05,.93,r)));
          `:`
            float core=smoothstep(.29,.56,r);
            vec3 c=mix(vec3(.043,.042,.049),mix(vec3(.49,.41,.31),vec3(.76,.81,.84),shade.g),core);
            c=mix(c,vec3(.38,.22,.075)*core,shade.b);
            gl_FragColor=vec4(c,shade.r*(1.-smoothstep(.4,.97,r)));
          `}
        }`
    });
    const mesh=new T.InstancedMesh(quad,paint,n);mesh.setColorAt(0,tint);
    mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;scene.add(mesh);
    mesh.name=smoke?'Einschlagstaub':'Einschussmarken';
    const pool=Array.from({length:n},()=>({p:new T.Vector3(),q:new T.Quaternion(),life:0}));
    let cursor=0;
    function add(point,quality,material,face){
      if(!quality)return;
      const item=pool[cursor++%(quality===1?n/2:n)];
      item.p.copy(point);item.life=1;item.material=material;item.seed=random();
      if(face){
        item.p.addScaledVector(face,smoke?.048:.0025);
        item.q.setFromUnitVectors(flat,face);
      }else item.q.identity();
    }
    function tick(dt,quality,still){
      let count=0;
      for(let i=0;i<pool.length;i++){
        const item=pool[i];
        if(quality===0||quality===1&&i>=n/2)item.life=0;
        if(item.life<=0)continue;
        const k=1-item.life;
        pose.position.copy(item.p);pose.quaternion.copy(item.q);
        const wood=item.material==='wood';
        if(smoke){
          pose.quaternion.identity();
          pose.position.y+=k*(still?.1:.48);pose.position.x+=k*(item.seed-.5)*(still?.12:.46);
          pose.scale.setScalar(.18+k*(still?.27:.75));
          tint.setRGB((still?.27:.54)*item.life*item.life,Number(wood),0);
        }else{
          pose.rotateZ(item.seed*6.28);
          pose.scale.setScalar((item.material==='plastic'?.086:.122)+item.seed*.048);
          if(wood)pose.scale.x*=1.43;
          tint.setRGB(.93*Math.min(1,item.life*3),Number(item.material==='metal'),Number(wood));
        }
        pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint);
        item.life-=dt/(smoke?.49:6.4);
      }
      mesh.visible=!!count;mesh.count=count;
      if(count)mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
    }
    function reset(){for(const item of pool)item.life=0;mesh.visible=false;mesh.count=0;}
    return {add,tick,reset,mesh};
  }
  const soot=layer(false,36),haze=layer(true,16);
  // Legacy callers without a world can still place marks on the original
  // terminal floors. Live scenes always report a collision and its face.
  function terminalPlane(ray,max){
    const {origin:o,direction:d}=ray;
    let best=max+.51,kind;
    function plane(axis,value,x0,x1,v0,v1,material){
      if(Math.abs(d[axis])<.001)return;
      const t=(value-o[axis])/d[axis];
      if(t<=.02||t>best)return;
      const x=o.x+t*d.x,v=axis==='y'?o.z+t*d.z:o.y+t*d.y;
      if(x<x0||x>x1||v<v0||v>v1)return;
      normal.set(0,0,0);normal[axis]=-Math.sign(d[axis]);
      best=t;kind=material;
    }
    plane('y',.024,-15.94,15.94,4.06,19.96,'tile');
    plane('y',2.724,-15.94,15.94,-18.94,-5.06,'tile');
    plane('z',19.985,-15.94,15.94,.09,8.6,'metal');
    for(const x of [-9.15,9.15])plane('z',4.12,x-6.77,x+6.77,.08,2.78,'metal');
    if(kind)ray.at(best,point);
    return kind;
  }
  function mark(ray,max,fx,material,face,moving=false){
    found=false;
    if(!Number.isFinite(max)||max<=.001)return;
    if(face){
      normal.copy(face).normalize();
      if(normal.dot(ray.direction)>0)normal.negate();
      ray.at(max,point);
    }else if(contacts){
      // Resolve the exact hit face, never the next wall behind glass or a
      // moving target. Movable pieces own their own local-space decals.
      const distance=contacts.trace(ray,max+.002,hit);
      if(hit.material&&Math.abs(distance-max)<.002){
        normal.copy(hit.normal);material??=hit.material;moving||=hit.moving;
      }else{
        if(!material)return;
        normal.copy(ray.direction).negate();moving=true;
      }
      ray.at(max,point);
    }else material=terminalPlane(ray,max);
    if(!material)return;
    found=true;
    if(!moving&&material!=='glass'&&fx?.marks!==false)soot.add(point,budget(fx),material,normal);
    return material;
  }
  // One instanced batch, including angular glass fragments, cooling metal
  // streaks and short irregular chips. Keep the slots alive across host swaps.
  const chips=new T.InstancedMesh(new T.OctahedronGeometry(.5),new T.MeshBasicMaterial({fog:true}),72);
  chips.name='Trefferpartikel';chips.count=0;chips.visible=false;chips.frustumCulled=false;scene.add(chips);
  const debris=Array.from({length:chips.instanceMatrix.count},()=>({p:new T.Vector3(),v:new T.Vector3(),age:1}));
  const recipes={
    // count, life, speed, width, length, colour
    metal:[9,.19,4.5,.017,.19,0xffbd49],
    glass:[8,.42,2.9,.034,.101,0xbaf1ff],
    wood:[7,.37,2.4,.026,.137,0xba814a],
    plastic:[5,.29,2.2,.039,.061,0x668d9e],
    tile:[6,.27,1.95,.046,.064,0xd4ccbb]
  };
  let cursor=0;
  function impact(at,material,fx,face){
    const level=budget(fx);
    if(!level||fx?.particles===false)return;
    const recipe=recipes[material]||recipes.tile;
    if(fx?.smoke!==false&&(recipe===recipes.tile||material==='wood'))haze.add(at,level,material,face);
    if(fx?.calm??calm)return;
    const reduced=level===1,limit=reduced?20:level===2?48:72;
    const count=reduced?3:level===2?recipe[0]:recipe[0]+3;
    const outward=face||up;
    for(let i=0;i<count;i++){
      const p=debris[cursor++%limit];
      p.age=0;p.life=recipe[1]*(.72+.52*random());p.metal=recipe===recipes.metal;
      p.color=recipe[5];p.reflective=p.metal||material==='glass';
      p.p.copy(at).addScaledVector(outward,.008);
      p.v.set(random()-.5,random()-.28,random()-.5);
      p.v.addScaledVector(outward,.18+.35*random()-p.v.dot(outward));
      p.v.multiplyScalar(recipe[2]*(.85+.56*random()));
      p.width=recipe[3]*(.7+.69*random());p.length=recipe[4]*(.67+.61*random());
      p.turn=random()*6.28;
    }
  }
  function particles(dt,level,softFlash){
    let count=0;
    const limit=!level?0:level===1?20:level===2?48:72;
    for(let i=0;i<debris.length;i++){
      const p=debris[i];
      if(i>=limit){p.age=1;continue;}
      if(p.age>=p.life||p.age>=1)continue;
      const t=p.age/p.life;
      pose.position.copy(p.p).addScaledVector(p.v,p.age);
      pose.position.y-=4.5*p.age*p.age;
      if(p.metal)pose.quaternion.setFromUnitVectors(up,point.copy(p.v).normalize());
      else pose.rotation.set(p.turn+t*4,p.turn-t*8,p.turn*2+t*9);
      pose.scale.set(p.width,p.length*(1-.68*t),p.width*(p.metal?1:.49)).multiplyScalar(1-t*t);
      pose.updateMatrix();chips.setMatrixAt(count,pose.matrix);
      chips.setColorAt(count++,tint.setHex(softFlash&&p.reflective?0x8b9292:p.color).multiplyScalar(1-.69*t));
      p.age+=dt;
    }
    chips.visible=count>0;chips.count=count;
    if(count)chips.instanceColor.needsUpdate=chips.instanceMatrix.needsUpdate=true;
  }
  function reset(){
    soot.reset();haze.reset();found=false;
    for(const item of debris)item.age=1;
    chips.visible=false;chips.count=0;
  }
  function host(next){
    if(chips.parent===next)return;
    reset();next.add(soot.mesh,haze.mesh,chips);
  }
  function tick(dt,fx){
    const level=budget(fx),still=fx?.calm??calm;
    soot.tick(dt,fx?.marks===false?0:level,still);
    haze.tick(dt,fx?.smoke===false?0:level,still);
    particles(dt,fx?.particles===false||still?0:level,fx?.softFlash);
  }
  function smoke(at,fx){if(fx?.smoke!==false)haze.add(at,budget(fx));}
  return {mark,get normal(){return found?normal:null;},smoke,impact,host,tick,reset};
};

// Brass sleeves and rims plus three reusable copies of the actual interchangeable
// magazine. Everything here is a transient visual, independent of ammunition.
window.boardingSpent=function(T,scene,camera,{contacts,floorAt,caseSound,preview=false}){
  const holder=new T.Group(),pose=new T.Object3D(),ray=new T.Ray(),hit={normal:new T.Vector3()};
  const temp=new T.Vector3(),offset=new T.Vector3(),turn=new T.Euler(),rest=new T.Quaternion();
  const profile=[[0,-.5],[.51,-.5],[.51,-.42],[.43,-.41],[.43,-.35],[.48,-.33],[.46,.5],[.36,.5],[.36,.25],[0,.25]];
  const shell=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),9);
  const brass=new T.InstancedMesh(shell,new T.MeshPhongMaterial({specular:0x665131,shininess:38}),20);
  brass.name='Patronenhülsen';brass.frustumCulled=false;brass.count=0;holder.add(brass);
  const rims=new T.InstancedMesh(new T.CylinderGeometry(.49,.53,1,10),
    new T.MeshPhongMaterial({color:0xffcc72,specular:0xffc884,shininess:32}),20);
  rims.name='Hülsenböden';rims.frustumCulled=false;rims.count=0;holder.add(rims);
  // Diameter, height and length of the raised base in model units.
  const sizes={pistol:[.020,.033,.005],smg:[.021,.038,.006],ar:[.020,.054,.007],
    sniper:[.025,.068,.009],lmg:[.023,.062,.008],shotgun:[.028,.072,.016]};
  const colour=new T.Color(),coat=new T.MeshLambertMaterial({vertexColors:true});
  const slots=Array.from({length:23},(_,i)=>{
    const mesh=i<20?null:new T.Mesh(shell,coat);
    if(mesh){mesh.name='Leeres Magazin';mesh.visible=false;holder.add(mesh);}
    return {mesh,p:new T.Vector3(),v:new T.Vector3(),r:new T.Quaternion(),centre:new T.Vector3(),
      age:0,alive:false,sleep:false,bounces:0};
  });
  let shellIndex=0,magIndex=0,training=false;
  function clear(){
    rims.count=brass.count=0;holder.visible=false;
    for(const s of slots){s.alive=false;if(s.mesh)s.mesh.visible=false;}
  }
  clear();scene.add(holder);
  function host(practice){
    if(training===practice&&holder.parent===camera.parent)return;
    clear();training=practice;(camera.parent||scene).add(holder);
  }
  // Keep the release on the near side of any close wall or counter.
  function start(s){
    if(!training&&!preview){
      ray.origin.copy(camera.position);ray.direction.subVectors(s.p,ray.origin);
      const length=ray.direction.length();ray.direction.normalize();
      const stop=contacts.trace(ray,length);
      if(stop<length)ray.at(Math.max(0,stop-s.radius-.003),s.p);
    }
    s.alive=true;s.age=s.bounces=0;s.sleep=s.quiet=false;holder.visible=true;
  }
  function eject(model,gun,quality){
    if(!quality)return;
    const s=slots[shellIndex++%(quality===1?9:20)];
    const [diameter,height,rim]=sizes[model.kind]||sizes.ar;
    s.radius=diameter*.5;s.height=height;s.rim=rim;
    s.colour=model.kind==='shotgun'?0xc43a21:0xf3bc57;
    // The port stays on the receiver, including on a bullpup and a pistol.
    if(model.port)s.p.copy(model.port);
    else s.p.set(model.panel+.014,-.144,model.bull?.145:model.pistol?.036:-.045);
    gun.localToWorld(s.p);
    const variation=Math.sin(shellIndex*2.39996),lift=Math.cos(shellIndex*1.734);
    // The bottom chute vents to the support side, clear of the firing wrist.
    if(model.id===5)s.v.set(-1.27+variation*.16,-1.17-lift*.16,-1.12);
    else s.v.set(1.81+.38*variation,1.76+.39*lift,-.24+.14*variation);
    gun.getWorldQuaternion(s.r);
    s.v.multiplyScalar(window.boardingGear?.[model.id]?.handling?.eject??1).applyQuaternion(s.r);
    s.spin=18+variation*6;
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
    const stop=training||preview?Infinity:contacts.trace(ray,span+s.radius,hit);
    if(stop<span+s.radius){
      // Reflect along the normal of the actual hit, including curved rails
      // and tilted seat backs. A sliding contact must not generate a new chime.
      const n=hit.normal;
      ray.at(Math.max(0,stop-s.radius-.001),p);
      const approach=-v.dot(n);
      if(approach>.68&&s.bounces<3)caseSound?.(hit.material,Math.min(1,approach*.31),!!s.mesh);
      v.addScaledVector(n,Math.max(0,approach)*(s.mesh?1.36:1.68)).multiplyScalar(.69);
      s.spin*=.63;
      if((n.y>.68&&v.y<.48)||++s.bounces>5)s.sleep=true;
    }else p.addScaledVector(v,dt);
    const floor=(preview?-1.3:training?0:floorAt(p.z,p.x))+s.radius;
    if(p.y<floor){
      p.y=floor;
      if(v.y<0){
        if(!preview&&v.y<-.68&&s.bounces++<3)caseSound?.(training?'plastic':'tile',Math.min(1,-v.y*.31),!!s.mesh);
        v.multiplyScalar(.64);v.y*=-.58;
      }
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
    if(!quality){clear();return;}
    let count=0,visible=false;
    for(let i=0;i<slots.length;i++){
      const s=slots[i];
      if(!s.alive)continue;
      if(quality===1&&!s.mesh&&i>=9){s.alive=false;continue;}
      if(calm&&!s.quiet){s.v.multiplyScalar(.53);s.spin*=.22;s.quiet=true;}
      s.age+=dt;
      if(s.age>(calm?.78:s.mesh?8:4)){
        s.alive=false;if(s.mesh)s.mesh.visible=false;continue;
      }
      visible=true;
      for(let t=Math.min(.075,dt);t>0&&!s.sleep;t-=.025)bounce(s,Math.min(t,.025));
      if(s.mesh){
        s.mesh.quaternion.copy(s.r);
        s.mesh.position.copy(s.p).sub(offset.copy(s.centre).applyQuaternion(s.r));
      }else{
        pose.position.copy(s.p);pose.quaternion.copy(s.r);pose.scale.set(s.radius*2,s.height,s.radius*2);
        pose.updateMatrix();brass.setMatrixAt(count,pose.matrix);brass.setColorAt(count,colour.setHex(s.colour));
        pose.translateY((s.rim-s.height)*.5);pose.scale.y=s.rim;
        pose.updateMatrix();rims.setMatrixAt(count++,pose.matrix);
      }
    }
    holder.visible=visible;rims.count=brass.count=count;
    if(count)rims.instanceMatrix.needsUpdate=brass.instanceMatrix.needsUpdate=brass.instanceColor.needsUpdate=true;
  }
  return {clear,host,eject,release,tick};
};
