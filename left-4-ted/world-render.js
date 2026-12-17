'use strict';
// Ein gemeinsamer Schatten- und Lichtatlas pro Karte, dazu nach Raumtiefe
// gebündelte Instanzen. Dadurch kosten auch lange Fensterreihen nur einen Draw.
((L) => {
  L.world = function world(scene,map){
    const T=THREE, PI=Math.PI, TAU=2*PI, {level,zones}=map;
    let seed=4527+level*367;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const root=new T.Group(), resources=new Set(), own=x=>(resources.add(x),x);
    scene.add(root);
    const snow=level>=8, dawn=level%4===3;
    const mist=new T.Color(['#445869','#57454f','#3e5968','#ab8077','#455767','#435d6a','#3a545e','#af8083','#59738c','#476373','#454455','#869cab'][level]);
    scene.background=mist;
    scene.fog=new T.FogExp2(mist,level===11?.035:level===9?.028:.022);
    const hemi=new T.HemisphereLight(snow?'#d9efff':'#c2dcff','#9d8c87',snow?1.53:1.26);
    const sun=new T.DirectionalLight(dawn?'#ffbd9c':'#b5cfe8',dawn?1.24:.86);
    sun.position.set(-24,36,-17);
    root.add(hemi,sun);
    function paper(w,h){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      return c.getContext('2d');
    }
    function tex(ctx,repeat=false){
      const t=own(new T.CanvasTexture(ctx.canvas));
      if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
      t.anisotropy=4;
      return t;
    }
    const grime=paper(512,512), noise=grime.createImageData(512,512);
    for(let i=0;i<noise.data.length;i+=4){
      const n=100+rand()*144;
      noise.data.set([n,n,n,255],i);
    }
    grime.putImageData(noise,0,0);
    for(let n=0;n<1500;n++){
      grime.fillStyle=n%3?'#110f0e22':'#ffffff25';grime.fillRect(rand()*512,rand()*512,rand()*2,rand()*27);
    }
    const grit=tex(grime,true);
    const marsh=paper(512,512);
    marsh.fillStyle='#363636';marsh.fillRect(0,0,512,512);
    for(let i=0;i<60;i++){
      const cx=rand()*512,cy=rand()*512,r=9+rand()*72;
      const stain=marsh.createRadialGradient(cx,cy,0,cx,cy,r);
      stain.addColorStop(0,'rgba(255,255,255,.68)');stain.addColorStop(1,'rgba(255,255,255,0)');
      marsh.fillStyle=stain;marsh.fillRect(cx-r,cy-r,2*r,2*r);
    }
    const damp=tex(marsh,true);
    const atlas=paper(1024,2048);
    atlas.fillStyle='#33353b';atlas.fillRect(0,0,1024,2048);
    // 8 cm pro Bildpunkt, Z im Intervall [-152, 8].
    atlas.scale(12.8,12.8);atlas.translate(40,152);
    const lighting=tex(atlas);lighting.flipY=false;
    const base=own(new T.MeshLambertMaterial());base.defines={SCENERY:1};
    const hot=own(new T.MeshBasicMaterial());
    function patina(shader){
      shader.uniforms.field={value:lighting};shader.uniforms.grit={value:grit};shader.uniforms.damp={value:damp};
      shader.vertexShader='varying vec3 site; varying vec3 face;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 local=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          local=instanceMatrix*local;
        #endif
        site=(modelMatrix*local).xyz;
        face=abs(inverseTransformDirection(transformedNormal,viewMatrix));
      `);
      shader.fragmentShader='uniform sampler2D field,grit,damp; varying vec3 site,face;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 uvSite=face.y>.55?site.xz:vec2(face.z>face.x?site.x:site.z,site.y);
        float fleck=texture2D(grit,uvSite*.34).r;
        float wash=texture2D(grit,uvSite*.043).r;
        vec3 baked=texture2D(field,(site.xz+vec2(40.,152.))/vec2(80.,160.)).rgb;
        float stain=clamp(.736+.21*fleck+.16*wash,.66,1.18);
        vec3 indirect=max(vec3(0.),baked-vec3(.205))*(1.25+face.y*.42);
        float contact=min(1.,dot(baked,vec3(1.65)));
        #ifdef SCENERY
          // Schatten gehören auf den Boden. Die Decke bekommt indirektes Streulicht.
          contact=mix(1.,contact,.18*(1.-face.y));
          vec3 bounce=textureLod(field,(site.xz+vec2(40.,152.))/vec2(80.,160.),6.).rgb;
          indirect=max(vec3(0.),mix(baked,bounce,face.y*.95)-.205)*.69;
          float streak=texture2D(grit,uvSite*vec2(.09,.012)).r;
          stain*=.68+.45*streak;
          indirect*=1.-face.y*.33;
        #endif
        outgoingLight=(outgoingLight*contact+diffuseColor.rgb*indirect)*stain;
        #ifdef ROAD
          float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
          vec2 ripple=vec2(fleck,wash)-.65;
          float water=smoothstep(.44,.68,texture2D(damp,uvSite*vec2(.075,.124)+vec2(.013,.033)*wash).r*.72+texture2D(damp,uvSite*.31).r*.25+wash*.03);
          vec2 trace=vec2(.002,.0015)*ripple;
          vec3 reflected=texture2D(field,(site.xz+vec2(40.,149.))/vec2(80.,160.)+trace).rgb;
          outgoingLight+=pow(grazing,2.4)*(.014+indirect*.17+max(vec3(0.),reflected-.26)*.41)*(.16+.73*water);
          outgoingLight*=1.-.14*water;
        #endif
        #ifdef TILES
          vec2 seam=abs(fract(site.xz*1.54)-.5);
          float edge=max(seam.x,seam.y);
          outgoingLight*=1.-.36*smoothstep(.473,.495,edge);
          outgoingLight+=vec3(.006)*smoothstep(.45,.473,edge);
        #endif
        #include <opaque_fragment>
      `);
    }
    base.onBeforeCompile=patina;
    const shapes={
      box:own(new T.BoxGeometry()),round:own(new T.CylinderGeometry(1,1,1,12)),
      taper:own(new T.CylinderGeometry(.47,1,1,10)),cone:own(new T.ConeGeometry(1,1,9)),
      ball:own(new T.SphereGeometry(.5,10,7)),rock:own(new T.DodecahedronGeometry(.5)),
      hoop:own(new T.TorusGeometry(.86,.14,5,16))
    };
    const batches=new Map(), dynamic=[], halos=[], clips=[];
    let parent=root, matrix=new T.Matrix4(), current='static';
    const o=new T.Object3D(),col=new T.Color(),v=new T.Vector3();
    const point=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(matrix);
    function add(shape,c){
      o.updateMatrix();
      const m=new T.Matrix4().multiplyMatrices(matrix,o.matrix);
      const emit=typeof c==='string'&&c[0]==='!';
      const key=current+'/'+Math.floor((5-m.elements[14])/34)+'/'+shape+(emit?'*':'');
      if(!batches.has(key))batches.set(key,{data:[],colors:[],shape,emit,parent});
      const b=batches.get(key);b.data.push(m);b.colors.push(emit?c.slice(1):c);
    }
    function solid(shape,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
      o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');add(shape,c);
    }
    const box=(...a)=>solid('box',...a);
    const oval=(...a)=>solid('ball',...a);
    const rock=(...a)=>solid('rock',...a);
    function cyl(x,y,z,r,h,c,axis='y',style='round'){
      solid(style,x,y,z,r,h,r,c,0,axis==='z'?PI/2:0,axis==='x'?PI/2:0);
    }
    const ring=(x,y,z,r,c,axis='z')=>solid('hoop',x,y,z,r,r,axis==='y'?.15:r,c,axis==='x'?PI/2:0,axis==='y'?PI/2:0);
    const up=new T.Vector3(0,1,0);
    function tube(a,b,r,c){
      v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
      o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(up,v.normalize());add('round',c);
    }
    function group(x,y,z,angle,fn){
      const old=matrix;
      matrix=old.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z));
      fn();matrix=old;
    }
    // Verbundteile verwenden denselben Instanzpfad. Nur ihre Wurzel bewegt sich.
    function moving(fn,anim){
      const old=parent, key=current;
      parent=new T.Group();root.add(parent);
      dynamic.push([parent,anim]);current=String(dynamic.length);
      fn();parent=old;current=key;
    }
    const labels=paper(2048,2048), memo=new Map(), faces=[],uvs=[];
    const plaque=tex(labels);plaque.colorSpace=T.SRGBColorSpace;
    function sign(x,y,z,w,h,text,bg='#152938',fg='#f4ebce',angle=0){
      const k=text+bg+fg;
      let i=memo.get(k);
      if(i==null){
        i=memo.size;
        if(i>=256)throw Error('Beschriftungsatlas voll');
        memo.set(k,i);
        const l=(i%8)*256,t=Math.floor(i/8)*64;
        labels.fillStyle=bg;labels.fillRect(l,t,256,64);
        labels.strokeStyle=fg;labels.lineWidth=1.5;labels.strokeRect(l+4,t+4,248,56);
        labels.save();labels.translate(l+128,t+34);labels.textAlign='center';
        labels.textBaseline='middle';labels.font='900 41px Arial, sans-serif';
        labels.fillStyle=fg;labels.fillText(text,0,0,231);labels.restore();
      }
      const u=(i%8)*256,t=Math.floor(i/8)*64;
      w=Math.min(w,h*Math.max(2.7,text.length*.62));
      for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
        const p=point(x+a*w*.5*Math.cos(angle),y+b*h*.5,z-a*w*.5*Math.sin(angle));
        faces.push(p.x,p.y,p.z);uvs.push((u+128+a*126)/2048,1-(t+32-b*30)/2048);
      }
    }
    function shadow(x,z,w,d,angle=0,strength=.49){
      const p=point(x,0,z);
      atlas.save();atlas.translate(p.x,p.z);atlas.rotate(-angle);
      atlas.fillStyle='rgba(5,5,8,'+(strength*.52)+')';
      for(let i=1;i<=3;i++)atlas.fillRect(-w/2-i*.09,-d/2-i*.09,w+i*.18,d+i*.18);
      atlas.restore();
    }
    function pool(x,z,r,c='#ffa859',power=.7,width=1){
      const p=point(x,0,z);
      atlas.save();atlas.globalCompositeOperation='lighter';atlas.globalAlpha=power;
      atlas.translate(p.x,p.z);atlas.scale(width,1);
      const g=atlas.createRadialGradient(0,0,.01,0,0,r);
      g.addColorStop(0,c);g.addColorStop(.45,c+'70');g.addColorStop(1,c+'00');
      atlas.fillStyle=g;atlas.fillRect(-r,-r,r*2,r*2);atlas.restore();
    }
    // Zweifache Lichtstreuung um helle Stellen mit korrekter Tiefenprüfung.
    const soft=paper(128,128),g=soft.createRadialGradient(64,64,0,64,64,63);
    for(const [a,c] of [[0,'#fff'],[.09,'#ffffff96'],[.3,'#ffffff40'],[1,'#ffffff00']])g.addColorStop(a,c);
    soft.fillStyle=g;soft.fillRect(0,0,128,128);
    const glowTex=tex(soft);
    function glow(x,y,z,r,c,mode=0,power=.62){
      const p=point(x,y,z);
      const sprite=new T.Sprite(own(new T.SpriteMaterial({map:glowTex,color:c,depthWrite:false,blending:T.AdditiveBlending,transparent:true})));
      sprite.scale.set(r,r,1);sprite.position.copy(p);parent.add(sprite);halos.push({sprite,power,mode});
    }
    const tiles={};
    function tile(kind){
      if(tiles[kind])return tiles[kind];
      const ctx=paper(512,512);
      const palette={asphalt:'#505961',concrete:'#727b80',wood:'#956646',tile:'#a5afa8',grass:'#506042',snow:'#c7d5db',gravel:'#66625b',steel:'#475761'};
      ctx.fillStyle=palette[kind];ctx.fillRect(0,0,512,512);
      if(kind==='wood'||kind==='tile'||kind==='concrete'||kind==='steel'){
        const size=kind==='wood'?32:kind==='concrete'?256:kind==='steel'?128:64;
        for(let y=0;y<512;y+=size)for(let x=0;x<512;x+=kind==='wood'?512:size){
          const w=kind==='wood'?512:size;
          ctx.fillStyle=rand()>.5?'#00000012':'#ffffff0e';ctx.fillRect(x,y,w,size);
          ctx.strokeStyle='#1218198a';ctx.lineWidth=3;ctx.strokeRect(x,y,w,size);
          ctx.strokeStyle='#ffffff54';ctx.lineWidth=1;ctx.strokeRect(x+2,y+2,w-4,size-4);
          if(kind==='wood')for(let k=0;k<23;k++){ctx.fillStyle='#28171023';ctx.fillRect(rand()*512,y+rand()*32,rand()*190,1);}
          if(kind==='steel')for(let k=0;k<24;k++){
            ctx.fillStyle='#0a0f1455';ctx.fillRect(x+4,y+4+k*5,120,2.5);
          }
        }
      }
      for(let j=0;j<16000;j++){
        ctx.fillStyle=rand()<.5?'#00000028':'#ffffff28';
        ctx.fillRect(rand()*512,rand()*512,rand()*(kind==='gravel'?9:2),rand()*(kind==='grass'?11:3));
      }
      if(kind==='asphalt'||kind==='concrete'||kind==='snow')for(let j=0;j<13;j++){
        let x=rand()*512,y=rand()*512;
        ctx.beginPath();ctx.moveTo(x,y);
        for(let i=0;i<10;i++){x+=rand()*14-4;y+=rand()*9-4;ctx.lineTo(x,y);}
        ctx.strokeStyle='#17151655';ctx.lineWidth=rand()*2;ctx.stroke();
      }
      if(kind==='asphalt'){
        for(let j=0;j<48;j++){
          const x=rand()*512;
          ctx.fillStyle='#11162210';
          ctx.fillRect(x,0,rand()*14,512);
        }
        for(let j=0;j<4;j++){
          let x=rand()*512,y=rand()*512;
          ctx.beginPath();ctx.moveTo(x,y);
          for(let k=0;k<32;k++){x+=rand()*10-1.5;y+=rand()*15-6;ctx.lineTo(x,y);}
          ctx.strokeStyle='#080c0f77';ctx.lineWidth=1.3;ctx.stroke();
        }
      }
      const t=tex(ctx,true);t.colorSpace=T.SRGBColorSpace;
      t.magFilter=T.LinearFilter;
      const m=own(new T.MeshLambertMaterial({map:t}));
      if(kind==='asphalt')m.defines={ROAD:1};
      if(kind==='tile')m.defines={TILES:1};
      m.onBeforeCompile=patina;tiles[kind]=m;return m;
    }
    // Die Brücke klappt um das östliche Widerlager. Das Schaltwerk gibt
    // den Weg erst nach dem letzten Grad frei. Keine lokale Stoppuhr, damit
    // auch ein später beigetretener Gast dieselbe Stellung sieht.
    function bridgeAngle(s){
      if(s.stage>0)return 0;
      const f=s.defend>0?Math.min(1,s.defend/map.tasks[0].seconds):1;
      return 1.03*f*f*(3-2*f);
    }
    function deck(q){
      const {x,z,w,d,y,rise}=q;
      const ge=own(new T.PlaneGeometry(w+.05,Math.hypot(d,rise)+.025));
      const uv=ge.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX()*w/4,uv.getY()*d/4);
      const m=new T.Mesh(ge,tile(q.surface));m.position.set(x,y+rise/2,z);
      m.rotation.x=-PI/2+Math.atan2(rise,d);root.add(m);
      if(q.kind==='bridge')dynamic.push([m,(node,s)=>{
        const angle=bridgeAngle(s);
        node.rotation.x=-PI/2-angle;
        node.position.set(x,y+d*.5*Math.sin(angle),q.back+d*.5*Math.cos(angle));
      }]);
    }
    for(const q of zones)deck(q);
    deck(map.wing);
    L.worldArt({root,map,rand,box,oval,rock,cyl,ring,tube,group,sign,shadow,pool,glow,moving,bridgeAngle});
    L.details({map,rand,box,oval,cyl,tube,ring,group,sign,shadow,pool,glow,root,own});
    for(const b of batches.values()){
      const m=own(new T.InstancedMesh(shapes[b.shape],b.emit?hot:base,b.data.length));
      for(let i=0;i<b.data.length;i++){m.setMatrixAt(i,b.data[i]);m.setColorAt(i,col.set(b.colors[i]));}
      m.computeBoundingSphere();b.parent.add(m);
      if(b.parent===root)clips.push(m);
    }
    batches.clear();
    const signs=own(new T.BufferGeometry());
    signs.setAttribute('position',new T.Float32BufferAttribute(faces,3));
    signs.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
    root.add(new T.Mesh(signs,own(new T.MeshBasicMaterial({map:plaque}))));
    const sky=own(new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      uniforms:{fogCol:{value:mist},n:{value:grit},time:{value:0},dawn:{value:dawn?1:0}},
      vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
      fragmentShader:`varying vec3 ray;uniform vec3 fogCol;uniform sampler2D n;uniform float time,dawn;
      void main(){
        vec3 d=normalize(ray);
        float h=max(d.y,0.);vec2 a=d.xz/(h+.1)*.024+vec2(time*.00031,0.);
        float f=texture2D(n,a).r*.68+texture2D(n,a*2.7).r*.22+texture2D(n,a*7.3).r*.1;
        float m=max(0.,dot(d,normalize(vec3(-.32,.26,-1.))));
        vec3 c=mix(fogCol*1.3,vec3(.008,.018,.047),smoothstep(0.,.58,h));
        c*=.55+smoothstep(.39,.88,f)*.87;
        c+=mix(vec3(.26,.39,.55),vec3(.96,.49,.22),dawn)*(pow(m,12.)*.6+pow(m,540.)*.7+smoothstep(.9996,.9998,m)*1.5);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
    }));
    const dome=new T.Mesh(own(new T.SphereGeometry(70,32,18)),sky);
    dome.frustumCulled=false;dome.renderOrder=3;root.add(dome);
    const count=level===11?1600:snow?720:880, stride=snow?3:6;
    const weather=new Float32Array(count*stride);
    for(let i=0;i<weather.length;i+=stride){weather[i]=rand()*32-16;weather[i+1]=rand()*13-3;weather[i+2]=rand()*32-16;}
    const geo=own(new T.BufferGeometry());
    geo.setAttribute('position',new T.BufferAttribute(weather,3));
    const particles=snow?new T.Points(geo,own(new T.PointsMaterial({color:0xeffbff,size:.046,opacity:.84,transparent:true,depthWrite:false}))):
      new T.LineSegments(geo,own(new T.LineBasicMaterial({color:0xd9e8f4,transparent:true,opacity:.23,depthWrite:false})));
    particles.frustumCulled=false;root.add(particles);
    const blue=new T.PointLight(0x407cff,0,10,1.7), red=new T.PointLight(0xff3d20,0,8,1.7);
    root.add(blue,red);
    const cops=map.props.filter(p=>p.kind==='car'&&['police','medic','firetruck'].includes(p.variant));
    const fires=map.items.filter(p=>p.kind==='burn');
    const fogBanks=[];
    for(const q of zones){
      if(q.inside||q.rise)continue;
      for(let i=0;i<4;i++){
        const fog=new T.Sprite(own(new T.SpriteMaterial({
          map:glowTex,color:snow?'#bad5de':'#8096a7',transparent:true,opacity:.38,depthWrite:false
        })));
        fog.scale.set(13+rand()*12,1.6+rand()*2.4,1);
        fog.position.set(q.x+(rand()-.5)*q.w,q.y+.57,q.z+(rand()-.5)*q.d);
        fogBanks.push([fog,fog.position.x]);root.add(fog);
      }
    }
    function update(s,camera,dt){
      const t=s.time||0,p=camera.position,q=map.zoneAt(p.x,p.z);
      dome.position.copy(p);sky.uniforms.time.value=t;
      hemi.intensity=q.inside?(q.kind==='garage'||q.kind==='wrecks'?.51:.87):snow?1.17:.82;
      sun.intensity=q.inside?.31:dawn?1.04:.57;
      for(const [node,anim] of dynamic)anim(node,s,t,dt);
      for(const m of clips){const b=m.boundingSphere;m.visible=Math.abs(p.z-b.center.z)<b.radius+68;}
      for(const {sprite,mode,power} of halos){
        sprite.visible=sprite.position.distanceToSquared(p)<28*28;
        if(sprite.visible)sprite.material.opacity=power*(mode===1?.26+.74*Math.pow(Math.max(0,Math.sin(t*12)),3):mode===2?.76+.21*Math.sin(t*27)*Math.cos(t*7):mode===3?.2+.8*Math.max(0,Math.sin(t*5.5)):1);
      }
      if(cops.length){
        const a=cops.reduce((u,b)=>Math.abs(p.z-u.z)<Math.abs(p.z-b.z)?u:b);
        blue.position.set(a.x,a.y+2.8,a.z);blue.intensity=9+37*Math.max(0,Math.sin(t*12))**3;
      }
      if(fires.length){
        const a=fires.reduce((u,b)=>Math.abs(p.z-u.z)<Math.abs(p.z-b.z)?u:b);
        red.position.set(a.x,map.floor(a.x,a.z)+1.5,a.z);red.intensity=13+3*Math.sin(t*21)+2*Math.cos(t*30);
      }
      for(const [fog,origX] of fogBanks){
        const d=fog.position.distanceTo(p);
        fog.visible=d>3&&d<41;
        if(fog.visible){
          fog.position.x=origX+Math.sin(t*.26+origX)*3;
          fog.material.opacity=Math.min(.43,(d-3)*.043);
        }
      }
      particles.visible=!q.inside;
      if(!particles.visible)return;
      particles.position.copy(p);
      for(let i=0;i<weather.length;i+=stride){
        weather[i]+=dt*(snow?1.7+Math.sin(i+t):1.6);if(weather[i]>16)weather[i]-=32;
        weather[i+1]-=dt*(snow?1.8+Math.sin(i)*.7:18);if(weather[i+1]<-3)weather[i+1]+=13;
        if(!snow){weather[i+3]=weather[i]-.034;weather[i+4]=weather[i+1]+.34;weather[i+5]=weather[i+2];}
      }
      geo.attributes.position.needsUpdate=true;
    }
    return {update,dispose(){scene.remove(root);for(const r of resources)r.dispose();resources.clear();}};
  };
})(globalThis.L4);
