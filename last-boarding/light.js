'use strict';
// Terminal T.E.D. | Baked daylight and material variation for the static concourse.
// Only the airport's original opaque instanced material is modified. The actors,
// view models, displays and controls keep their own materials.
window.lightTerminal=function lightTerminal({T,scene,renderer,camera,sun,calm,mobile,rise,jetZ,paper}){
  let seed=63528;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const hemi=scene.children.find(o=>o.isHemisphereLight);
  if(hemi){
    hemi.color.setHex(0xe8f3ff);hemi.groundColor.setHex(0xb5bac1);hemi.intensity=1.96;
  }
  sun.position.set(-14,12,-11);sun.color.setHex(0xffce97);sun.intensity=2.19;
  scene.fog.color.setHex(0xd3c6bc);scene.fog.density=.014;
  scene.background.setHex(0xffe4be);

  // A soft cloud layer replaces the original solid ovals on the skyline.
  const matrix=new T.Matrix4();
  for(const mesh of scene.children){
    if(!mesh.isInstancedMesh||!mesh.instanceColor||mesh.geometry.type!=='SphereGeometry')continue;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      if(matrix.elements[0]===24&&Math.abs(matrix.elements[5]-2.2)<.001&&matrix.elements[10]===13){
        mesh.setMatrixAt(i,matrix.setPosition(0,-42,0));mesh.instanceMatrix.needsUpdate=true;
      }
    }
  }
  const clouds=paper(1024,128);
  clouds.scale(1,.38);
  for(let cluster=0;cluster<32;cluster++){
    const cx=random()*1024,cy=52+random()*222;
    for(let n=0;n<20;n++){
      const x=cx+(random()-.5)*135,y=cy+(random()-.5)*32,r=13+random()*32;
      for(const offset of [-1024,0,1024]){
        if(x+offset+r<0||x+offset-r>1024)continue;
        const g=clouds.createRadialGradient(x+offset,y,0,x+offset,y,r);
        g.addColorStop(0,'#ffffff49');g.addColorStop(.48,'#ffffff25');g.addColorStop(1,'#ffffff00');
        clouds.fillStyle=g;clouds.fillRect(x+offset-r,y-r,2*r,2*r);
      }
    }
  }
  const cloudMap=new T.CanvasTexture(clouds.canvas);cloudMap.wrapS=T.RepeatWrapping;
  const quality={value:mobile?1:2},stormMix={value:0},rainTime={value:0};
  const sky=new T.Mesh(new T.SphereGeometry(135,40,22),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{cloudMap:{value:cloudMap},quality,stormMix},
    vertexShader:`
      varying vec3 direction;
      varying vec2 coord;
      void main(){
        direction=position;coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 direction;
      varying vec2 coord;
      uniform sampler2D cloudMap;
      uniform float quality;
      uniform float stormMix;
      void main(){
        vec3 d=normalize(direction);
        vec3 key=normalize(vec3(-.28,.15,-.84));
        float glow=max(0.,dot(d,key));
        vec3 sky=mix(vec3(1.,.69,.46),vec3(.09,.22,.35),smoothstep(.0,.47,d.y));
        sky+=vec3(.42,.24,.09)*pow(glow,9.)+vec3(1.4,1.15,.7)*pow(glow,420.);
        if(quality>.5){
          float mist=texture2D(cloudMap,vec2(coord.x,(coord.y-.53)*5.)).a;
          sky=mix(sky,vec3(1.,.955,.875),mist*.71);
        }
        sky=mix(sky,vec3(.055,.103,.173)+sky*.22,stormMix);
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.renderOrder=20;sky.frustumCulled=false;scene.add(sky);

  // A single greyscale atlas in world units for the tiled floors. Project the
  // window grid, pillars and furniture away from the western sun. The coloured
  // streaks are indirect light from the overhead fixtures, baked into G and B.
  const size=mobile?512:1024,atlas=paper(size,size);
  atlas.scale(size/44,size/39);atlas.translate(16,19);
  atlas.fillStyle='rgb(62,0,0)';atlas.fillRect(-16,-19,44,39);
  function polygon(points,style){
    atlas.fillStyle=style;atlas.beginPath();
    for(const [x,y] of points)atlas.lineTo(x,y);
    atlas.closePath();atlas.fill();
  }
  function band(x,z,dx,dz,w,h,style){
    polygon([[x,z],[x+w,z+h],[x+w+dx,z+h+dz],[x+dx,z+dz]],style);
  }
  atlas.save();atlas.beginPath();atlas.rect(-16,4,32,16);atlas.rect(-16,-19,44,14);atlas.clip();
  // Sunlight through the side facade and the window facing the apron.
  const west=atlas.createLinearGradient(-16,0,2,0);
  west.addColorStop(0,'#c70000');west.addColorStop(.84,'#ee0000');west.addColorStop(1,'#6b0000');
  for(let z=-19;z<20;z+=3)band(-16,z,18,10.5,0,2.75,west);
  const north=atlas.createLinearGradient(0,-19,0,-6);
  north.addColorStop(0,'#e70000');north.addColorStop(.76,'#d40000');north.addColorStop(1,'#730000');
  for(let x=-16;x<28;x+=2)band(x,-19,13,13,1.84,0,north);
  for(const x of [-13.12,13.12])for(const z of [14,5,-7,-16]){
    band(x-.41,z+.17,8.5,6.45,.77,-.51,'#33000099');
  }
  for(const [x,z,w,d] of [[-12.1,9.6,9.37,1.17],[4.3,4.66,5.5,2.24],[6.5,10,5,.85],
    [6.5,13,5,.85],[6.5,16,5,.85],[3.55,-9,5,.87],[3.55,-12,5,.87],
    [3.55,-15,5,.87],[-12.71,-12,3.5,.86],[-12.9,15.59,7.35,.65]]){
    band(x,z,d,d*.77,w,0,'#15000074');
  }
  for(const [x,z] of [[-13,11.8],[-3,7],[11,6],[5,15],[-10,-8],[3,-15],[11,-16]]){
    band(x-.24,z,1.55,.95,.53,-.24,'#2000009b');
  }
  atlas.globalCompositeOperation='lighter';
  for(let x=-12;x<27;x+=6){
    for(let z=-18;z<21;z+=3){
      const glint=atlas.createLinearGradient(x,z-.24,x,z+.24);
      glint.addColorStop(0,'#00000000');glint.addColorStop(.5,'#00aaffad');glint.addColorStop(1,'#00000000');
      atlas.fillStyle=glint;atlas.fillRect(x-2.15,z-.24,4.3,.48);
    }
  }
  atlas.restore();
  const shadows=new T.CanvasTexture(atlas.canvas);
  shadows.flipY=false;shadows.anisotropy=2;
  // Seamless, mip-mapped microtexture for concrete, brushed metal and tile.
  const grain=paper(128,128),pixels=grain.createImageData(128,128);
  for(let y=0;y<128;y++){
    const streak=(random()-.5)*35;
    for(let x=0;x<128;x++){
      const i=(y*128+x)*4,v=113+streak+random()*29;
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;
    }
  }
  grain.putImageData(pixels,0,0);
  const finish=new T.CanvasTexture(grain.canvas);finish.wrapS=finish.wrapT=T.RepeatWrapping;

  // Pick the large static box batch, not the separately animated luggage.
  const architecture=scene.children.filter(o=>o.isInstancedMesh&&o.instanceColor&&
    o.geometry.type==='BoxGeometry'&&o.material.isMeshLambertMaterial).sort((a,b)=>b.count-a.count)[0];
  if(architecture){
    const mat=architecture.material;
    mat.customProgramCacheKey=()=> 'ted-terminal-daylight-v4';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.tedFloor={value:shadows};
      shader.uniforms.tedGrain={value:finish};
      shader.uniforms.tedQuality=quality;shader.uniforms.rainTime=rainTime;shader.uniforms.stormMix=stormMix;
      shader.uniforms.tedRise={value:rise};
      shader.vertexShader='varying vec3 tedPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        tedPosition=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      `);
      shader.fragmentShader=`
        varying vec3 tedPosition;
        uniform sampler2D tedFloor;
        uniform sampler2D tedGrain;
        uniform float tedQuality;
        uniform float stormMix;
        uniform float rainTime;
        uniform float tedRise;
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 w=tedPosition;
        bool ground=abs(w.y)<.024 && abs(w.x)<16. && w.z>=4. && w.z<=20.;
        bool level=abs(w.y-tedRise)<.024 && w.x>=-16. && w.x<=28. && w.z>=-19. && w.z<=-5.;
        if(ground||level){
          vec3 daylight=texture2D(tedFloor,(w.xz+vec2(16.,19.))/vec2(44.,39.)).rgb;
          float sun=daylight.r;
          outgoingLight*=mix(vec3(.46,.57,.71),vec3(1.31,1.19,1.03),sun);
          if(tedQuality>.5){
            vec3 v=normalize(cameraPosition-w);
            float grazing=1.-clamp(v.y,0.,1.);
            float spec=pow(max(0.,dot(v,normalize(vec3(1.,.43,.72)))),16.);
            outgoingLight+=daylight.g*.38*grazing*vec3(.76,.94,1.);
            outgoingLight+=vec3(.46,.32,.145)*spec*sun;
          }
        }
        if(tedQuality>.5){
          vec3 ray=normalize(w-cameraPosition);
          vec3 N=abs(inverseTransformDirection(normal,viewMatrix));
          vec2 faceUV=N.y>.66?w.xz:vec2(N.x>.65?w.z:w.x,w.y);
          vec2 uv=faceUV*.54;
          float fine=texture2D(tedGrain,uv).r;
          float haze=texture2D(tedGrain,uv*.14).g;
          float wear=texture2D(tedGrain,vec2(uv.x*.18,uv.y*3.)).r;
          outgoingLight*=.82+.20*fine+.16*haze;
          if(tedQuality>1.5){
            float closeUp=1.-smoothstep(1.,5.,distance(cameraPosition,w));
            float fabric=step(.04,diffuseColor.g-diffuseColor.r)*step(.08,diffuseColor.b);
            vec2 thread=cos(faceUV*vec2(392.,320.));
            float weave=thread.x*thread.y;
            float glint=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
            outgoingLight*=1.+closeUp*(fabric*.085*weave+(1.-fabric)*.09*(wear-.48));
            outgoingLight+=closeUp*glint*vec3(.09,.11,.105);
          }
          float baseY=w.z< -5.?tedRise:0.;
          float above=w.y-baseY;
          if(abs(w.y+.04)<.006 && N.y>.8){
            // The apron sits four centimetres below the terminal. Reflect runway strips in wet patches.
            float wet=smoothstep(.23,.74,haze+.25*fine)*stormMix;
            float wave=.036*sin(w.x*26.+rainTime*2.)+.07*(fine-.5);
            float gloss=pow(1.-clamp(-ray.y,0.,1.),3.);
            float runway=1.-smoothstep(.03,.17,abs(fract((w.x+wave)/5.+.5)-.5));
            float streak=runway*exp(-abs(w.z+46.)*.1);
            outgoingLight=mix(outgoingLight,vec3(.052,.103,.149)+gloss*vec3(.29,.36,.41)+streak*vec3(.7,.54,.21),wet);
          }else if(N.y<.2){
            // Brushed trim, wall joins and contact at the skirting.
            float panel=abs(fract(faceUV.x*.66)-.5);
            float line=smoothstep(.483,.498,panel)*(1.-smoothstep(6.,15.,length(w-cameraPosition)));
            outgoingLight*=mix(.56,1.,smoothstep(-.04,.38,above))*(1.-.24*line);
            outgoingLight+=vec3(.034,.047,.049)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.)*wear;
          }else if(abs(above)<.04&&w.z> -27.){
            // Project the ceiling lights onto polished slabs along the reflected view ray.
            float depth=max(.085,-ray.y);
            vec2 reflected=w.xz+ray.xz*(8.25-w.y)/depth;
            vec2 tile=abs(fract((reflected-vec2(0.,.5))/vec2(6.,3.))-.5);
            float shine=(1.-smoothstep(.24,.49,tile.x))*(1.-smoothstep(.018,.155,tile.y));
            float fade=smoothstep(.1,.46,depth)*(.52+.48*fine);
            outgoingLight+=vec3(.27,.25,.19)*shine*fade;
            outgoingLight*=.92+.17*wear;
            if(tedQuality>1.5){
              vec2 marks=fract(w.xz*vec2(.38,.29))-.5;
              float scrape=abs(length(marks+vec2(.012*(fine-.5),0.))-.272);
              float arc=(1.-smoothstep(.001,.012,scrape))*smoothstep(.13,.28,marks.y)*smoothstep(.28,.79,wear);
              outgoingLight*=1.-arc*.32;
              outgoingLight+=vec3(.035,.088,.101)*smoothstep(.28,.75,haze)*pow(1.-min(depth,1.),2.);
            }
            if(w.x< -16.){
              float pool=pow(.5+.5*cos((w.x+16.55)*2.0944),3.);
              outgoingLight*=.62+.38*pool;
              outgoingLight+=vec3(.13,.17,.16)*pool*exp(-abs(w.z+10.44)*.76);
            }
          }else if(w.z< -28.&&abs(above)<.05){
            outgoingLight*=.71+.45*texture2D(tedGrain,faceUV*2.6).r;
          }
        }
        float value=dot(outgoingLight,vec3(.2126,.7152,.0722));
        vec3 grade=mix(vec3(value),outgoingLight,.83);
        grade*=mix(vec3(.86,.97,1.06),vec3(1.08,1.014,.893),smoothstep(.05,.82,value));
        outgoingLight=max(vec3(0.),grade*1.045-.008);
        #include <opaque_fragment>
      `);
    };
    mat.needsUpdate=true;
  }
  // Existing glass meshes keep their depth behaviour. The reflection mask fades
  // towards the middle so gates, traffic and terminal signs stay legible.
  const glass=paper(256,256),ramp=glass.createLinearGradient(0,0,0,256);
  for(const [v,c] of [[0,'#e8fbffce'],[.23,'#95dbea51'],[.65,'#98ccdf42'],[1,'#e2d0bbab']])ramp.addColorStop(v,c);
  glass.fillStyle=ramp;glass.fillRect(0,0,256,256);
  for(const x of [55,72,239]){
    glass.fillStyle='#e7f8ff5c';glass.beginPath();glass.moveTo(x,0);glass.lineTo(x+6,0);
    glass.lineTo(x-48,256);glass.lineTo(x-54,256);glass.fill();
  }
  for(let n=0;n<550;n++){
    const x=random()*256,y=random()*256,r=.3+random()*1.3;
    glass.fillStyle='#28485c87';glass.beginPath();glass.ellipse(x,y,r,r*1.55,0,0,Math.PI*2);glass.fill();
    glass.fillStyle='#eefbffce';glass.fillRect(x-r*.4,y-r*.76,r,.7);
    if(n%11===0){glass.fillStyle='#b8e0ff44';glass.fillRect(x,y,.88,random()*24);}
  }
  const reflection=new T.CanvasTexture(glass.canvas);reflection.colorSpace=T.SRGBColorSpace;
  const glazing=[];
  for(const mesh of scene.children){
    const m=mesh.material;
    if(!mesh.isMesh||!m?.transparent||m.map||mesh.geometry.type!=='PlaneGeometry'||m.opacity!==.12)continue;
    m.color.setHex(0xffffff);m.map=reflection;m.opacity=.31;m.needsUpdate=true;
    glazing.push(mesh);
  }
  // Vertical droplets on the glazed bridge and curtain walls share a single dynamic draw call.
  const drops=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    color:0xd3edff,opacity:.46,transparent:true,depthWrite:false,side:T.DoubleSide
  }),400);
  drops.frustumCulled=false;drops.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(drops);
  const lanes=Array.from({length:400},(_,i)=>[random(),random(),random(),random()]);
  const trace=new T.Object3D();
  function rain(t,level,stage){
    drops.visible=level>0&&stage>=2&&stage<=5&&stormMix.value>.01;
    if(!drops.visible)return;
    drops.material.opacity=stormMix.value*.55;
    drops.count=level===3?400:level===2?240:96;
    const onBridge=stage===5;
    for(let i=0;i<drops.count;i++){
      const [u,v,s,k]=lanes[i],left=i%2===0;
      const y=1-((v+t*(.034+s*.16))%1);
      const trail=.019+k*k*.159;
      const side=onBridge||stage<=3||i%3===0;
      trace.rotation.set(0,side?Math.PI/2:0,.02*Math.sin(i+6*y));
      if(onBridge)trace.position.set(left?-7.586:-4.414,2.84+2.74*y,-19.05-u*9.09);
      else if(side)trace.position.set(left?-15.98:15.98,stage<=3?.25+7.94*y:3.05+5.28*y,stage<=3?4.4+u*15.5:-18.83+u*6.37);
      else trace.position.set(left?-15.86+8.16*u:-4.25+20.02*u,2.86+5.6*y,-18.975);
      trace.scale.set(.005+.014*s,trail,1);trace.updateMatrix();drops.setMatrixAt(i,trace.matrix);
    }
    drops.instanceMatrix.needsUpdate=true;
  }
  const dust=new T.BufferGeometry(),positions=[];
  for(let i=0;i<420;i++)positions.push(random()*30-15,random()*5+1,random()*36-17);
  dust.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  const motes=new T.Points(dust,new T.PointsMaterial({size:.022,transparent:true,opacity:.46,color:0xffe4b0,depthWrite:false}));
  scene.add(motes);
  const beams=new T.Group(),paperBeam=paper(128,128);
  const beamFade=paperBeam.createLinearGradient(0,0,128,0);
  for(const [n,opacity] of [[0,0],[.1,.55],[.56,.89],[.88,.52],[1,0]])beamFade.addColorStop(n,'rgba(255,238,189,'+opacity+')');
  paperBeam.fillStyle=beamFade;paperBeam.fillRect(0,0,128,128);
  const beamMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(paperBeam.canvas),opacity:.074,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
  const plane=new T.PlaneGeometry(1,1);
  for(const z of [-15,-12,-9,7,10,13,16]){
    const m=new T.Mesh(plane,beamMat);
    m.position.set(11.6,z<0?5.5:4.25,z);m.scale.set(1.55,11,1);m.rotation.set(-.32,.44,-.86);
    beams.add(m);
  }
  scene.add(beams);
  let previous=-1;
  const warm=new T.Color(0xffce97),storm=new T.Color(0xb2d9ff),dawn=new T.Color(0xffb67a);
  return (time,player,level,stage,ultra,story)=>{
    sky.position.copy(camera.position);
    const tier=ultra?3:level??(mobile?1:2);
    const age=time-(story.alarm||0);
    stormMix.value=stage>=2&&stage<6?(calm?1:Math.max(0,Math.min(1,age/8))):0;
    rainTime.value=calm?0:time;
    rain(rainTime.value,tier,stage);
    // Snap the shadow projection to whole metres to keep it steady when the camera bobs.
    if(ultra){
      const x=Math.round(camera.position.x),z=Math.round(camera.position.z);
      sun.target.position.set(x,1,z);sun.position.set(x-14,13,z-11);
    }else if(previous===3){sun.target.position.set(0,0,0);sun.position.set(-14,12,-11);}
    const weather=calm||stage>=6||stage<2?0:Math.pow(Math.max(0,Math.cos(time*.31+2.27)),95);
    sun.color.copy(stage>=6?dawn:warm).lerp(storm,.12+stormMix.value*.52+.34*weather);
    if(stage<6)sun.intensity+=weather*1.18-stormMix.value*.48;
    if(hemi)hemi.color.setHex(0xe8f3ff).lerp(storm,stormMix.value*.54);
    beams.visible=tier>0&&stage<5;
    beamMat.opacity=.082+.026*Math.sin((calm?0:time)*.37)+.074*weather;
    motes.visible=tier>0&&stage<5;
    if(!calm){motes.position.set(Math.sin(time*.39)*.47,.22*Math.sin(time*.58),Math.sin(time*.27)*.57);}
    if(tier!==previous){
      previous=tier;quality.value=tier;
      for(const pane of glazing)pane.visible=tier>0;
    }
  };
};
