'use strict';
// Terminal T.E.D. | Baked daylight and material variation for the static concourse.
// Grade the existing scenery before the cast and first-person models are created.
// No screen-sized render target or full-screen shader pass is needed.
window.lightTerminal=function lightTerminal({T,scene,renderer,camera,sun,calm,mobile,rise,jetZ,paper}){
  let seed=63528;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const hemi=scene.children.find(o=>o.isHemisphereLight);
  if(hemi){
    hemi.color.setHex(0xe8f3ff);hemi.groundColor.setHex(0xb5bac1);hemi.intensity=1.96;
  }
  sun.position.set(-14,12,-11);sun.color.setHex(0xffdfbd);sun.intensity=2.19;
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
  const dawnMix={value:0};
  const sky=new T.Mesh(new T.SphereGeometry(135,40,22),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{cloudMap:{value:cloudMap},quality,stormMix,rainTime,dawnMix},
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
      uniform float rainTime;
      uniform float dawnMix;
      void main(){
        vec3 d=normalize(direction);
        vec3 key=normalize(vec3(-.28,.15,-.84));
        float glow=max(0.,dot(d,key));
        vec3 sky=mix(vec3(.84,.72,.60),vec3(.14,.235,.31),smoothstep(.0,.47,d.y));
        sky+=vec3(.36,.26,.16)*pow(glow,9.)+vec3(1.4,1.15,.7)*pow(glow,420.);
        if(quality>.5){
          vec2 wind=vec2(coord.x+rainTime*.0016,(coord.y-.53)*5.);
          float mist=texture2D(cloudMap,wind).a;
          float bank=texture2D(cloudMap,vec2(wind.x*2.-rainTime*.004,wind.y*.82+.11)).a;
          sky=mix(sky,vec3(1.,.955,.875),mist*.71);
          sky=mix(sky,vec3(.19,.247,.314),stormMix*.76*bank);
          sky+=vec3(.16,.103,.057)*mist*glow*dawnMix;
        }
        sky=mix(sky,vec3(.067,.099,.128)+sky*.31,stormMix);
        float horizon=1.-smoothstep(.025,.35,abs(d.y));
        sky+=vec3(.55,.213,.068)*dawnMix*(horizon*.72+pow(glow,6.));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.renderOrder=20;sky.frustumCulled=false;scene.add(sky);

  // A single greyscale atlas in world units for the tiled floors. Project the
  // window grid, pillars and furniture away from the western sun. The coloured
  // streaks are indirect light from the overhead fixtures, baked into G and B.
  const floorSeed=seed;
  function bakeFloor(size){
    const atlas=paper(size,size);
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
    // Bake the worn luggage paths into the light map. Broken pairs of wheel
    // marks pick up the brightest patches of the glazed tiles.
    atlas.globalCompositeOperation='source-over';
    atlas.lineCap='round';
    for(const [cx,cz,span] of [[0,14,11],[4,7,8],[-4,-11,10],[15,-11,12]]){
      for(let i=0;i<52;i++){
        const x=cx+(random()-.5)*span,z=cz+(random()-.5)*6;
        const bend=(random()-.5)*.55,run=random()*1.35+.18;
        atlas.strokeStyle='rgba(0,0,0,'+(.09+random()*.22)+')';
        atlas.lineWidth=.028+.045*random();
        for(const offset of [0,.28]){
          atlas.beginPath();atlas.moveTo(x+offset,z);
          atlas.quadraticCurveTo(x+offset+bend,z+run*.38,x+offset+bend,z+run);
          atlas.stroke();
          if(random()<.45)break;
        }
      }
    }
    atlas.restore();
    const shadows=new T.CanvasTexture(atlas.canvas);
    shadows.flipY=false;shadows.anisotropy=2;
    return shadows;
  }
  const standardFloor=bakeFloor(mobile?512:1024),floorMap={value:standardFloor};
  let ultraFloor=mobile?null:standardFloor;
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
  // Reuse a tiny, stationary monochrome tile. No animated CSS filters on the canvas.
  const overlay=renderer.domElement.ownerDocument.getElementById('fx');
  if(overlay&&!calm)overlay.style.setProperty('--b7-grain','url('+grain.canvas.toDataURL()+')');
  // Encode fine, tapered scuffs in the spare blue channel of the grain tile.
  // Overlay noise was captured above, so the marks only appear on physical surfaces.
  grain.strokeStyle='rgb(130,130,255)';
  for(let i=0;i<36;i++){
    const x=random()*104+6,y=random()*104+6,length=1.2+random()*11;
    grain.lineWidth=.36+random()*.54;
    grain.beginPath();grain.moveTo(x,y);
    grain.quadraticCurveTo(x+length*.45,y+.43,x+length,y-.47-random()*1.7);grain.stroke();
  }
  const finishes={value:boardingSurfaces(T)},emergency={value:0};
  const finish=new T.CanvasTexture(grain.canvas);finish.wrapS=finish.wrapT=T.RepeatWrapping;

  // Pick the large static box batch, not the separately animated luggage.
  const architecture=scene.children.filter(o=>o.isInstancedMesh&&o.instanceColor&&
    o.geometry.type==='BoxGeometry'&&o.material.isMeshLambertMaterial).sort((a,b)=>b.count-a.count)[0];
  if(architecture){
    const mat=architecture.material;
    mat.customProgramCacheKey=()=> 'ted-terminal-daylight-v7';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.tedFloor=floorMap;shader.uniforms.tedFinish=finishes;
      shader.uniforms.tedGrain={value:finish};
      shader.uniforms.tedQuality=quality;shader.uniforms.rainTime=rainTime;shader.uniforms.stormMix=stormMix;
      shader.uniforms.tedRise={value:rise};shader.uniforms.b7Emergency=emergency;
      shader.vertexShader='varying vec3 tedPosition,tedSpan; varying vec2 vB7Pad,b7Plane;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        tedPosition=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        vB7Pad=position.xy;
        tedSpan=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        // Local dimensions keep paint, edges and rivets on the moving bridge.
        vec3 local=position*tedSpan;
        b7Plane=abs(normal.y)>.66?local.xz:vec2(abs(normal.x)>.65?local.z:local.x,local.y);
      `);
      shader.fragmentShader=`
        varying vec3 tedPosition,tedSpan;
        varying vec2 vB7Pad,b7Plane;
        uniform float b7Emergency;
        uniform sampler2D tedFinish;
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
        // Project in metres, including on the low tier. All patterns use mipmaps.
        vec3 N=abs(inverseTransformDirection(normal,viewMatrix));
        vec2 faceUV=N.y>.66?w.xz:vec2(N.x>.65?w.z:w.x,w.y);
        vec3 dye=diffuseColor.rgb;
        bool pad=tedSpan.x>.73&&tedSpan.x<.77&&tedSpan.y>.76&&tedSpan.z<.12;
        bool planks=level&&w.x>20.&&tedSpan.x<.42&&tedSpan.z>12.;
        bool timber=planks||(dye.r>dye.b*1.58&&dye.g<dye.r*.78&&dye.r<.69);
        bool textile=dye.b>dye.r*1.35&&tedSpan.y<1.4&&max(tedSpan.x,tedSpan.z)<1.16;
        bool stone=!planks&&(ground||level||(N.y>.66&&w.y<2.75&&tedSpan.x>1.5));
        bool lining=w.z< -28.&&abs(w.y-tedRise)<.06;
        vec2 tileUV=stone?faceUV*.67:timber?faceUV*vec2(.56,1.4):b7Plane*1.14;
        if(planks)tileUV=vec2(w.z*.43,w.x*1.77);
        vec4 detail=texture2D(tedFinish,tileUV)-.5;
        float finish=lining||textile?detail.b:stone?detail.r:timber?detail.a:detail.g;
        outgoingLight*=1.+finish*(stone?.86:timber?.93:.65);
        if(pad){
          vec2 st=vB7Pad;
          float welt=abs(length(st)-.407);
          float rim=1.-smoothstep(.002,.018,welt);
          float seam=1.-smoothstep(.006,.027,abs(abs(st.x)-.259));
          float dash=smoothstep(-.1,.3,cos(st.y*146.));
          outgoingLight*=1.-.32*seam-.27*rim;
          outgoingLight+=vec3(.043,.061,.069)*seam*dash;
        }
        // Fade subpixel seams. Upstairs slabs start at z = -19, downstairs at +4.
        vec2 pixel=max(fwidth(faceUV),vec2(.0001));
        float fineFade=1.-smoothstep(.018,.085,max(pixel.x,pixel.y));
        if(planks){
          float end=abs(fract(w.z*.41+.37*floor(w.x*2.5))-.5);
          outgoingLight*=1.-.19*fineFade*(1.-smoothstep(.001,.014,end));
        }else if(ground||level){
          vec2 grid=(w.xz+vec2(0.,level?1.:0.))*.5;
          vec2 slab=floor(grid);
          float value=fract(dot(slab,vec2(.4264,.6823)));
          outgoingLight*=.928+.13*value;
          vec2 joint=abs(fract(grid+.5)-.5);
          float edge=min(joint.x,joint.y);
          float bevel=smoothstep(.002,.007,edge)*(1.-smoothstep(.007,.016,edge));
          outgoingLight*=1.+fineFade*(.12*bevel-.34*(1.-smoothstep(0.,.008,edge)));
          vec3 daylight=texture2D(tedFloor,(w.xz+vec2(16.,19.))/vec2(44.,39.)).rgb;
          float sun=daylight.r;
          // Reflect the existing red emergency strips without another light pass.
          float gap=abs(w.z-(level?-18.79:4.14));
          float spill=1.-smoothstep(0.,3.65,gap);
          float bank=1.-smoothstep(2.12,2.78,abs(fract(w.x/6.+.5)-.5)*6.);
          outgoingLight+=vec3(.20,.029,.01)*b7Emergency*bank*spill;
          outgoingLight*=mix(vec3(.46,.57,.71),vec3(1.31,1.19,1.03),sun);
          if(tedQuality>.5){
            vec3 v=normalize(cameraPosition-w);
            float grazing=1.-clamp(v.y,0.,1.);
            float spec=pow(max(0.,dot(v,normalize(vec3(1.,.43,.72)))),16.);
            outgoingLight+=daylight.g*.38*grazing*vec3(.76,.94,1.);
            outgoingLight+=vec3(.46,.32,.145)*spec*sun;
          }
        }
        if(w.y>8.7&&N.y>.92&&tedSpan.x>8.){
          vec2 cell=abs(fract(faceUV*vec2(.8,1.6)+.5)-.5);
          float d=min(cell.x,cell.y);
          outgoingLight*=1.-.37*fineFade*(1.-smoothstep(.001,.021,d));
          outgoingLight+=vec3(.043,.052,.061)*fineFade*smoothstep(.021,.035,d)*(1.-smoothstep(.036,.055,d));
        }
        if(tedQuality>.5){
          vec3 ray=normalize(w-cameraPosition);
          if(tedSpan.y>1.7&&max(tedSpan.x,tedSpan.z)>2.2&&N.y<.1){
            vec2 seams=abs(fract(b7Plane/vec2(1.2,.8)+.5)-.5);
            float edge=min(seams.x,seams.y);
            float fade=fineFade*(1.-smoothstep(5.,15.,length(vViewPosition)));
            outgoingLight*=1.-.49*(1.-smoothstep(.002,.011,edge))*fade;
            vec2 rivet=(seams-vec2(.034,.055))*vec2(1.2,.8);
            outgoingLight+=vec3(.058,.064,.069)*(1.-smoothstep(.005,.013,length(rivet)))*fade;
          }
          vec2 uv=faceUV*.54;
          vec3 grainSample=texture2D(tedGrain,uv).rgb;
          float fine=grainSample.r;
          float haze=texture2D(tedGrain,uv*.14).g;
          float wear=texture2D(tedGrain,vec2(uv.x*.18,uv.y*3.)).r;
          outgoingLight*=.82+.20*fine+.16*haze;
          if(tedQuality>1.5){
            float closeUp=1.-smoothstep(1.,5.,distance(cameraPosition,w));
            float fabric=textile?1.:0.;
            vec2 thread=cos(faceUV*vec2(392.,320.));
            float weave=thread.x*thread.y;
            float glint=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
            outgoingLight*=1.+closeUp*(fabric*.085*weave+(1.-fabric)*.09*(wear-.48));
            outgoingLight+=closeUp*glint*vec3(.09,.11,.105);
            float scuff=clamp((grainSample.b-fine)*4.,0.,1.);
            float cold=clamp((diffuseColor.b-diffuseColor.r+.07)*3.,0.,1.);
            vec3 refl=reflect(ray,normalize(inverseTransformDirection(normal,viewMatrix)));
            float strip=1.-smoothstep(.016,.105,abs(refl.y-.34));
            outgoingLight+=closeUp*(1.-fabric*.68)*(.24+.76*cold)*
              (vec3(.15,.147,.13)*scuff+vec3(.094,.10,.102)*strip*(.62+fine));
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
        outgoingLight=max(vec3(0.),outgoingLight*1.02-.004);
        #include <opaque_fragment>
      `);
    };
    mat.needsUpdate=true;
  }
  // Grade in display space after fog. Keep the dark end open in the unlit
  // tower and the highlights neutral enough for white departure boards.
  const looks={
    terminal:[.69,.89,.986,1.055,1.048,1.006,.94],
    tower:   [.66,.88,.99,1.085,1.004,1.015,.996],
    hall:    [.71,.89,1.024,1.024,1.052,1.014,.925],
    apron:   [.68,.875,.984,1.083,1.025,1.003,.959],
    cabin:   [.72,.936,.975,1.048,1.055,1.001,.929],
    sunrise: [.75,.963,.984,1.03,1.045,.998,.897]
  };
  const shadowsRGB={value:new T.Vector3()},lightsRGB={value:new T.Vector3()},chroma={value:1};
  let currentLook;
  function applyLook(look){
    if(look===currentLook)return;
    currentLook=look;chroma.value=look[0];
    shadowsRGB.value.fromArray(look,1);lightsRGB.value.fromArray(look,4);
  }
  applyLook(looks.terminal);
  // The three remote sets use the same local floor coordinates. Bake the
  // footprints of the actual walls, conveyors and crates once per set.
  function contactMap(batch){
    const map=paper(256,256);
    map.fillStyle='#fff';map.fillRect(0,0,256,256);
    map.scale(256/48,256/48);map.translate(24,24);
    map.fillStyle='rgba(0,0,0,.105)';
    for(let i=0;i<batch.count;i++){
      batch.getMatrixAt(i,matrix);
      const e=matrix.elements,x=e[12],y=e[13],z=e[14],w=Math.abs(e[0]),h=Math.abs(e[5]),d=Math.abs(e[10]);
      if(y-h*.5>.19||y+h*.5<.14||Math.abs(x)>22||Math.abs(z)>22)continue;
      for(let n=0;n<5;n++){
        const r=.1+n*.18;
        map.fillRect(x-w*.5-r,z-d*.5-r,w+2*r,d+2*r);
      }
    }
    const texture=new T.CanvasTexture(map.canvas);
    texture.flipY=false;
    return texture;
  }
  const graded=new Set();
  scene.traverse(mesh=>{
    const m=mesh.material;
    if(!mesh.isMesh||!m||graded.has(m)||m.transparent||
      !(m.isMeshLambertMaterial||m.isMeshBasicMaterial||m.isMeshPhongMaterial))return;
    graded.add(m);
    const sector=mesh.isInstancedMesh&&mesh.parent.isGroup&&mesh.parent.position.z<=-250&&m.isMeshLambertMaterial;
    const contact=sector?contactMap(mesh):null;
    const before=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+(sector?'-b7-sector':'-b7-grade');
    m.onBeforeCompile=function(shader,engine){
      before.call(this,shader,engine);
      Object.assign(shader.uniforms,{shadowsRGB,lightsRGB,chroma});
      if(sector){
        Object.assign(shader.uniforms,{tedGrain:{value:finish},tedContact:{value:contact},tedFinish:finishes,tedQuality:quality});
        shader.vertexShader='varying vec3 b7Local;\n'+shader.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          b7Local=(instanceMatrix*vec4(transformed,1.)).xyz;
        `);
        shader.fragmentShader=`
          varying vec3 b7Local;
          uniform sampler2D tedContact;
          uniform sampler2D tedFinish;
          uniform sampler2D tedGrain;
          uniform float tedQuality;
        `+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 N=abs(inverseTransformDirection(normal,viewMatrix));
          vec2 uv=N.y>.66?b7Local.xz:vec2(N.x>.65?b7Local.z:b7Local.x,b7Local.y);
          vec4 pattern=texture2D(tedFinish,uv*.67)-.5;
          bool freight=diffuseColor.r>diffuseColor.b*1.3&&diffuseColor.r<.66;
          outgoingLight*=1.+(N.y>.66?.86*pattern.r:freight?.87*pattern.a:.69*pattern.g);
          if(tedQuality>.5 && abs(b7Local.y)<.04){
            vec2 slab=b7Local.xz;
            float wear=texture2D(tedGrain,slab*.44).r;
            float rubber=texture2D(tedGrain,slab*vec2(.04,.55)).g;
            vec2 seam=abs(fract(slab*.333+.5)-.5);
            float joint=1.-smoothstep(.001,.006,min(seam.x,seam.y));
            float nearField=1.-smoothstep(4.,25.,length(vViewPosition));
            float contact=texture2D(tedContact,slab/48.+.5).r;
            outgoingLight*=(.64+.43*wear+.30*rubber-.20*joint*nearField)*max(contact,.38);
            float sheen=1.-abs(dot(normal,normalize(vViewPosition)));
            outgoingLight+=vec3(.025,.030,.035)*sheen*sheen*smoothstep(.41,.70,rubber)*contact;
          }else if(tedQuality>.5 && b7Local.y>0.){
            float patina=texture2D(tedGrain,vec2(b7Local.x+b7Local.z,b7Local.y*.28)).r;
            outgoingLight*=(.87+.26*patina)*mix(.61,1.,smoothstep(.0,.55,b7Local.y));
          }
          #include <opaque_fragment>
        `);
      }
      shader.fragmentShader=`
        uniform vec3 shadowsRGB;
        uniform vec3 lightsRGB;
        uniform float chroma;
      `+shader.fragmentShader.replace('#include <fog_fragment>',`
        #include <fog_fragment>
        float b7Luma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
        vec3 b7Color=mix(vec3(b7Luma),gl_FragColor.rgb,chroma);
        vec3 b7Tint=mix(shadowsRGB,lightsRGB,smoothstep(.18,.84,b7Luma));
        gl_FragColor.rgb=b7Color*b7Tint+vec3(.005,.008,.012)*(1.-b7Luma);
      `);
    };
    m.needsUpdate=true;
  });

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
  // An etched strip at waist height gives clear glass a readable boundary.
  glass.fillStyle='#efffffe8';
  for(let i=0;i<16;i++)glass.fillRect(i*16+2,169,10,3);
  glass.fillStyle='#9dcfe295';glass.fillRect(0,175,256,1);
  const reflection=new T.CanvasTexture(glass.canvas);reflection.colorSpace=T.SRGBColorSpace;
  reflection.wrapS=reflection.wrapT=T.RepeatWrapping;reflection.anisotropy=2;
  const glazing=[];
  for(const mesh of scene.children){
    const m=mesh.material;
    if(!mesh.userData.curtainWall||!m?.transparent)continue;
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
  const warm=new T.Color(0xffdfbd),storm=new T.Color(0xc0d4e9),dawn=new T.Color(0xffca96);
  return (time,player,level,stage,ultra,story)=>{
    sky.position.copy(camera.position);
    const tier=ultra?3:level??(mobile?1:2);
    const age=time-(story.alarm||0);
    const stormAge=stage>=2&&stage<6?(calm?1:Math.max(0,Math.min(1,age/8))):0;
    const breakThrough=story.sector==='apron'?(calm?.6:Math.max(0,Math.min(1,(time-(story.entered||0))/29))):0;
    stormMix.value=stormAge*(1-breakThrough*.49);
    emergency.value=stage>=2&&stage<5?(calm?1:.75+.25*Math.sin(time*4)):0;
    dawnMix.value=stage>=6?(story.lastCall||stage>=8?1:.63):breakThrough*.65;
    rainTime.value=calm?0:time;
    const offsite=!!story.sector;
    applyLook(looks[story.sector]||(story.lastCall||stage>=8?looks.sunrise:stage>=6?looks.cabin:looks.terminal));
    rain(rainTime.value,offsite?0:tier,stage);
    // Snap the shadow projection to whole metres to keep it steady when the camera bobs.
    if(ultra){
      const x=Math.round(camera.position.x),z=Math.round(camera.position.z);
      sun.target.position.set(x,1,z);sun.position.set(x-14,13,z-11);
    }else if(previous===3){sun.target.position.set(0,0,0);sun.position.set(-14,12,-11);}
    const weather=calm||stage>=6||stage<2?0:Math.pow(Math.max(0,Math.cos(time*.31+2.27)),95);
    sun.color.copy(warm).lerp(storm,.12+stormMix.value*.52+.34*weather).lerp(dawn,dawnMix.value);
    if(stage<6)sun.intensity+=weather*1.18-stormMix.value*.48;
    if(hemi)hemi.color.setHex(0xe8f3ff).lerp(storm,stormMix.value*.54).lerp(warm,dawnMix.value*.52);
    beams.visible=!offsite&&tier>0&&stage<5;
    beamMat.opacity=.082+.026*Math.sin((calm?0:time)*.37)+.074*weather;
    motes.visible=!offsite&&tier>0&&stage<5;
    if(!calm){motes.position.set(Math.sin(time*.39)*.47,.22*Math.sin(time*.58),Math.sin(time*.27)*.57);}
    if(tier!==previous){
      previous=tier;quality.value=tier;
      if(ultra&&!ultraFloor){
        // Replay the original wear pattern once, at full atlas resolution.
        const resume=seed;seed=floorSeed;ultraFloor=bakeFloor(1024);seed=resume;
      }
      floorMap.value=ultra?ultraFloor:standardFloor;
      if(overlay)overlay.classList.toggle('film',!calm&&(ultra||tier>=2&&!mobile));
      // Visibility belongs to the scene and damage state. A quality change must
      // not disable a physical pane or resurrect glass already shot out.
      for(const pane of glazing)pane.material.opacity=tier===0?.20:.31;
    }
  };
};
