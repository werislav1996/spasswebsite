'use strict';
// Ein gemeinsamer Schatten- und Lichtatlas pro Karte, dazu nach Raumtiefe
// gebündelte Instanzen. Dadurch kosten auch lange Fensterreihen nur einen Draw.
((L) => {
  L.world = function world(scene,map,options={}){
    const T=THREE, PI=Math.PI, TAU=2*PI, {level,zones}=map;
    let seed=4527+level*367;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const root=new T.Group(), resources=new Set(), own=x=>(resources.add(x),x);
    scene.add(root);
    const snow=level>=8, dawn=level===7,city=level<4;
    const mist=new T.Color(['#274560','#324351','#254659','#30445b','#3a5166','#405460','#32505b','#97697a','#4b637f','#38536e','#354764','#59738c'][level]);
    scene.background=mist;
    scene.fog=new T.FogExp2(mist,level===11?.035:level===9?.028:.022);
    const hemi=new T.HemisphereLight(snow?'#c4e0ff':city?'#a2c8fc':'#b7d7f7',snow?'#71849a':city?'#746a68':'#987c75',1);
    const sun=new T.DirectionalLight(dawn?'#ffbd9c':snow?'#d4e9ff':'#adcfe8',dawn?1.24:.86);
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
      for(const x of [cx,cx-512,cx+512])for(const y of [cy,cy-512,cy+512]){
        if(x+r<0||y+r<0||x-r>512||y-r>512)continue;
        const stain=marsh.createRadialGradient(x,y,0,x,y,r);
        stain.addColorStop(0,'rgba(255,255,255,.68)');stain.addColorStop(1,'rgba(255,255,255,0)');
        marsh.fillStyle=stain;marsh.fillRect(x-r,y-r,2*r,2*r);
      }
    }
    const damp=tex(marsh,true);
    // Mit den versetzten Gassen verschieben sich auch die Ränder der Lichtkarte.
    // Die Projektion wird für Boden, Wände, Kontakt und Reflexion gemeinsam benutzt.
    const {x1,x2,z1,z2}=map.bounds;
    const extent=new T.Vector4(x1-5,z1-5,x2-x1+10,z2-z1+10);
    const atlas=paper(1024,2048);
    atlas.fillStyle='#33353b';atlas.fillRect(0,0,1024,2048);
    atlas.scale(1024/extent.z,2048/extent.w);atlas.translate(-extent.x,-extent.y);
    const lighting=tex(atlas);lighting.flipY=false;
    // Vier Höhenlagen sammeln die leuchtenden Flächen. Im Spiegelstrahl
    // schieben sich Scheinwerfer, Notlampen und Fenster in unterschiedlicher
    // Geschwindigkeit über die Pfützen. Es gibt keinen zweiten Szenenpass.
    const lightSheet=paper(1024,2048);
    const mirror=tex(lightSheet);mirror.flipY=false;
    lightSheet.globalCompositeOperation='lighter';
    function reflector(p,w,d,c,gain){
      const h=p.y-map.floor(p.x,p.z);
      if(h<.26||h>10)return;
      const layer=h<1.32?0:h<3.1?1:h<5.65?2:3;
      const x=(p.x-extent.x)/extent.z,z=(p.z-extent.y)/extent.w;
      if(x<0||x>1||z<0||z>1)return;
      const u=512*((layer%2)+x),v=1024*((layer>>1)+z);
      const sx=(Math.min(4.8,w)+.39)*512/extent.z,sz=(Math.min(4.8,d)+.44)*1024/extent.w;
      lightSheet.save();lightSheet.translate(u,v);lightSheet.scale(sx,sz);
      const beam=lightSheet.createRadialGradient(0,0,.1,0,0,1.7);
      beam.addColorStop(0,c);beam.addColorStop(.29,c+'77');beam.addColorStop(1,c+'00');
      lightSheet.fillStyle=beam;lightSheet.globalAlpha=gain;
      lightSheet.fillRect(-1.7,-1.7,3.4,3.4);lightSheet.restore();
    }
    const costly={value:options.quality==='low'?0:1},rainTime={value:0};
    const surfaces=L.surfaces(paper,level);
    const walls=tex(surfaces.atlas);
    const base=own(new T.MeshLambertMaterial());base.defines={SCENERY:1};
    const hot=own(new T.MeshBasicMaterial());
    const worn=own(new T.MeshLambertMaterial());worn.defines={SCENERY:1,EDGE_WEAR:1};
    const slab={value:0};
    // Die Stromgrenze liegt in Weltkoordinaten. Auch vom Treppenabsatz
    // aus fällt nur das Licht hinter der Schwelle aus. Ein und derselbe
    // Streifen kann mehrere Räume mit unterschiedlichen Stromkreisen tragen.
    const outage={value:new T.Vector4()},roomEdge={value:new T.Vector4()};
    const beam={value:new T.Vector4()},gate={value:new T.Vector3()},forward=new T.Vector3();
    const emergency=`uniform vec4 outage, roomEdge, beam;
      uniform vec3 gate;
      float circuit(vec3 p){
        vec2 edge=min(p.xz-roomEdge.xy,roomEdge.zw-p.xz);
        return outage.x*smoothstep(-.06,.35,min(edge.x,edge.y));
      }
    `;
    function emergencyUniforms(shader){
      Object.assign(shader.uniforms,{outage,roomEdge,beam,gate});
    }
    hot.onBeforeCompile=shader=>{
      emergencyUniforms(shader);
      shader.vertexShader='varying vec3 bulb;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        vec4 lampPosition = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          lampPosition = instanceMatrix * lampPosition;
        #endif
        bulb = (modelMatrix * lampPosition).xyz;
        #include <project_vertex>
      `);
      shader.fragmentShader=emergency+'varying vec3 bulb;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(outage.x>.0)outgoingLight*=1.-.986*circuit(bulb);
        #include <opaque_fragment>
      `);
    };
    function patina(shader){
      emergencyUniforms(shader);
      shader.uniforms.walls={value:walls};shader.uniforms.slab=slab;
      shader.uniforms.fieldBounds={value:extent};
      shader.uniforms.mirrorMap={value:mirror};shader.uniforms.detailMode=costly;shader.uniforms.rainTime=rainTime;
      shader.uniforms.field={value:lighting};shader.uniforms.grit={value:grit};shader.uniforms.damp={value:damp};
      shader.vertexShader='varying vec3 site; varying vec3 face; varying vec3 wallData;varying vec2 panelSize,panelUV;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 local=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          local=instanceMatrix*local;
        #endif
        wallData=vec3(0.);
        #if defined(USE_INSTANCING) && defined(USE_INSTANCING_COLOR)
          float span=max(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));
          float height=length(instanceMatrix[1].xyz);
          float warm=instanceColor.r-instanceColor.b;
          bool metal=warm<-.046&&instanceColor.g<.22;
          bool timber=warm>.058 && instanceColor.g<.12 && instanceColor.r<.3;
          wallData=vec3(warm>.075&&!timber||metal?1.:0.,timber||metal?1.:0.,
            smoothstep(2.25,3.85,span)*smoothstep(1.5,2.7,height));
        #endif
        #ifdef EDGE_WEAR
          vec3 sides=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          panelSize=abs(normal.x)>.5?sides.zy:abs(normal.y)>.5?sides.xz:sides.xy;
          panelUV=uv;
        #endif
        site=(modelMatrix*local).xyz;
        face=abs(inverseTransformDirection(transformedNormal,viewMatrix));
      `);
      shader.fragmentShader=emergency+`uniform vec4 fieldBounds;
        uniform sampler2D field,grit,damp,walls,mirrorMap;
        uniform float detailMode,rainTime;
        varying vec3 site,face,wallData;
        varying vec2 panelSize,panelUV;
        uniform float slab;
        vec3 reflection(vec2 pos,vec2 layer,float blur){
          vec2 uv=clamp((pos-fieldBounds.xy)/fieldBounds.zw,.007,.993);
          return textureLod(mirrorMap,(uv+layer)*.5,blur).rgb;
        }
        \n`+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 uvSite=face.y>.55?site.xz:vec2(face.z>face.x?site.x:site.z,site.y);
        float fleck=texture2D(grit,uvSite*.34).r;
        float wash=texture2D(grit,uvSite*.043).r;
        vec2 fieldUV=(site.xz-fieldBounds.xy)/fieldBounds.zw;
        vec4 lightMapSample=texture2D(field,fieldUV);
        vec3 baked=lightMapSample.rgb;
        float stain=clamp(.712+.21*fleck+.16*wash,.66,1.18);
        #ifndef SCENERY
          float cloud=texture2D(damp,uvSite*.059).r;
          stain*=(.79+cloud*.42)*(.26+.74*lightMapSample.a);
        #endif
        vec3 indirect=max(vec3(0.),baked-vec3(.205))*(1.25+face.y*.42);
        float contact=min(1.,dot(baked,vec3(1.58)));
        #ifdef SCENERY
          // Schatten gehören auf den Boden. Die Decke bekommt indirektes Streulicht.
          contact=mix(1.,contact,.18*(1.-face.y));
          vec3 bounce=textureLod(field,fieldUV,6.).rgb;
          indirect=max(vec3(0.),mix(baked,bounce,face.y*.95)-.205)*.69;
          float streak=texture2D(grit,uvSite*vec2(.09,.012)).r;
          stain*=.62+.53*streak;
          if(wallData.z>.01 && face.y<.36){
            vec2 st=uvSite*vec2(.237,.24);
            vec2 uv=wallData.xy*.5+.003+.494*fract(st);
            vec3 detail=textureGrad(walls,uv,dFdx(st)*.5,dFdy(st)*.5).rgb;
            float shade=clamp(.99+(detail.g-.514)*1.76,.46,1.48);
            stain*=mix(1.,shade,wallData.z);
          }
          indirect*=1.-face.y*.33;
        #endif
        outgoingLight=(outgoingLight*contact+diffuseColor.rgb*indirect)*stain;
        #ifdef FROST
          float bank=smoothstep(.38,.66,cloud*.76+texture2D(damp,uvSite*.157).r*.29+.12*wash);
          vec3 crust=vec3(.44,.57,.73)*(.73+.31*fleck)*contact*stain;
          outgoingLight=mix(outgoingLight,crust,bank*.74);
        #endif
        #if defined(ROAD) || defined(TILES)
          float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.8);
          float water=.56;
          #ifdef ROAD
            float film=.69*cloud+.26*texture2D(damp,uvSite*.266).r+.12*wash;
            water=smoothstep(.419,.583,film);
            outgoingLight*=1.-.45*water;
          #endif
          outgoingLight+=grazing*(vec3(.012,.021,.034)+indirect*.064)*(.16+water);
          if(detailMode>.5&&grazing>.016){
            vec2 ray=(site.xz-cameraPosition.xz)/max(.58,cameraPosition.y-site.y);
            float ripple=texture2D(grit,site.xz*.114+rainTime*.021).r-.665;
            vec2 wobble=(vec2(fleck-.65,wash-.66)*.73+ripple*vec2(.3,.88));
            float blur=.44+.67*grazing;
            #ifdef ROAD
              ray*=.965+.19*ripple+.076*wash;
            #else
              wobble*=.27;
              blur+=.56;
            #endif
            vec2 origin=site.xz+wobble;
            vec3 sheen=reflection(origin+ray*.86,vec2(0.),blur);
            sheen+=reflection(origin+ray*2.14,vec2(1.,0.),blur)*.74;
            sheen+=reflection(origin+ray*4.17,vec2(0.,1.),blur+.26)*.65;
            sheen+=reflection(origin+ray*7.1,vec2(1.),blur+.46)*.51;
            outgoingLight+=sheen*sheen*contact*grazing*(.07+.46*water)*(.35+.79*fleck);
          }
        #endif
        #ifdef EDGE_WEAR
          // Lokale Masse in Metern halten die Breite abgewetzter Kanten an
          // Tischplatten und Maschinen gleich. Fugen bleiben auch im Fernbild ruhig.
          vec2 dist=min(panelUV,1.-panelUV)*panelSize;
          float edge=min(dist.x,dist.y);
          float width=min(.036,min(panelSize.x,panelSize.y)*.18);
          float wear=(1.-smoothstep(.0,width+.001,edge))*smoothstep(.034,.14,min(panelSize.x,panelSize.y));
          float dust=(.5+.75*fleck)*(.84+.36*wash);
          outgoingLight+=vec3(.064,.055,.043)*wear*dust;
          float baseLine=smoothstep(.002,.24,max(0.,site.y-slab));
          outgoingLight*=mix(.64,1.,baseLine);
        #endif
        #ifdef SCENERY
          // Farbiges Gepäck und die Kreidetafel sollen im nahen Lichtkegel
          // erkennbar bleiben. Nur die obere Helligkeitsspitze abflachen.
          if(slab>-100.){
            float maximum=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
            float over=max(maximum-.43,0.);
            outgoingLight*=(min(.43,maximum)+over/(1.+over*1.86))/max(.00001,maximum);
          }
        #endif
        if(outage.x>0.){
          float unlit=circuit(site);
          if(unlit>.0){
            // Den echten Kegel der Spielerlampe und damit auch ihre
            // Beleuchtung von Wänden und Gegenständen erhalten.
            vec3 delta=site-cameraPosition;
            float distanceToEye=max(.01,length(delta));
            float torch=beam.w*smoothstep(.91,.974,dot(delta/distanceToEye,beam.xyz))
              *(1.-smoothstep(9.,28.,distanceToEye));
            vec2 sides=vec2(site.x-roomEdge.x,roomEdge.z-site.x);
            float dy=site.y-outage.z;
            float dz=mod(site.z-roomEdge.y,outage.y)-outage.y*.5;
            float corridor=min(sides.x,sides.y);
            vec3 led=vec3(corridor,dy-.72,dz);
            vec3 jamb=vec3(abs(site.x-gate.x)-gate.y,dy-1.4,site.z-roomEdge.y);
            float teal=1./(1.+dot(jamb,jamb)*.48);
            float strips=1./(1.+dot(led,led)*1.45);
            float amber=1./(1.+dot(site.xz-vec2(outage.w,roomEdge.w-2.),site.xz-vec2(outage.w,roomEdge.w-2.))*.36);
            vec3 night=outgoingLight*vec3(.056,.092,.152);
            night+=(.16+diffuseColor.rgb)*contact*stain*
              (vec3(.026,.32,.226)*teal+gate.z*(vec3(.022,.225,.244)*strips+vec3(.175,.043,.009)*amber));
            outgoingLight=mix(outgoingLight,night,unlit*(1.-torch));
          }
        }
        #include <opaque_fragment>
      `);
    }
    base.onBeforeCompile=worn.onBeforeCompile=patina;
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
      if(emit&&parent===root&&c.length===8){
        const a=m.elements;
        reflector(v.set(a[12],a[13],a[14]),Math.abs(a[0])+Math.abs(a[8]),Math.abs(a[2])+Math.abs(a[10]),c.slice(1),.91);
      }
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
      const node=parent;
      fn();parent=old;current=key;
      return node;
    }
    const labels=paper(2048,2048), memo=new Map(), boards=new Map();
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
      if(!boards.has(parent))boards.set(parent,{faces:[],uvs:[]});
      const {faces,uvs}=boards.get(parent);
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
      if(parent===root&&c.length===7)reflector(p,r*.18,r*.18,c,Math.min(1,.84*power));
      const sprite=new T.Sprite(own(new T.SpriteMaterial({map:glowTex,color:c,depthWrite:false,blending:T.AdditiveBlending,transparent:true})));
      sprite.scale.set(r,r,1);sprite.position.copy(p);parent.add(sprite);halos.push({sprite,power,mode});
    }
    // Zwei bestehende Punktlichter wechseln im Innenraum den Standort. Damit
    // werfen auch Infizierte und Ausrüstung das Licht der jeweiligen Lampe zurück.
    const rooms=new Map(),prints=new Map();
    function practical(x,y,z,color,intensity,range){
      const pos=point(x,y,z),q=map.zoneAt(pos.x,pos.z);
      if(!rooms.has(q))rooms.set(q,[]);
      rooms.get(q).push({pos,color,intensity,range});
    }
    // Die Motive grösserer Tafeln entstehen erst im betroffenen Kapitel.
    // Wiederholungen eines Motivs teilen sich Material und Geometrie.
    function panel(x,y,z,w,h,draw,angle=0,lit=false){
      if(!prints.has(draw)){
        const g=paper(1024,512);
        draw(g);
        const t=tex(g);t.colorSpace=T.SRGBColorSpace;
        prints.set(draw,own(lit?new T.MeshBasicMaterial({map:t}):new T.MeshLambertMaterial({map:t})));
      }
      const mesh=new T.Mesh(own(new T.PlaneGeometry(w,h)),prints.get(draw));
      mesh.position.copy(point(x,y,z));
      mesh.rotation.y=angle+Math.atan2(matrix.elements[8],matrix.elements[10]);
      root.add(mesh);
    }
    const tiles={};
    function tile(kind){
      if(tiles[kind])return tiles[kind];
      const ctx=surfaces.floor(kind);
      const t=tex(ctx,true);t.colorSpace=T.SRGBColorSpace;
      t.magFilter=T.LinearFilter;
      const m=own(new T.MeshLambertMaterial({map:t}));
      if(kind==='asphalt'||kind==='pavers'||(city&&kind==='gravel'))m.defines={ROAD:1};
      if(kind==='tile'||level===7&&['steel','concrete'].includes(kind))m.defines={TILES:1};
      if(snow&&(kind==='grass'||kind==='gravel'))m.defines={FROST:1};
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
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/4,uv.getY(i)*Math.hypot(d,rise)/4);
      const finish=['lane','market','arcade','square'].includes(q.kind)?'pavers':q.surface;
      const m=new T.Mesh(ge,tile(finish));m.position.set(x,y+rise/2,z);
      m.rotation.x=-PI/2+Math.atan2(rise,d);root.add(m);
      if(q.kind==='bridge')dynamic.push([m,(node,s)=>{
        const angle=bridgeAngle(s);
        node.rotation.x=-PI/2-angle;
        node.position.set(x,y+d*.5*Math.sin(angle),q.back+d*.5*Math.cos(angle));
      }]);
    }
    for(const q of zones)deck(q);
    deck(map.wing);
    L.worldArt({root,map,rand,options,box,oval,rock,cyl,ring,tube,group,sign,shadow,pool,glow,moving,bridgeAngle});
    L.details({map,rand,box,oval,cyl,tube,ring,group,sign,shadow,pool,glow,root,own,moving,options,panel,practical});
    const vehicle=map.rescue&&L.rescueVehicle?.({map,options,root,own,glowTex,moving,box,oval,rock,cyl,ring,tube,group,sign,glow});
    const events=L.worldScenes?.({map,options,root,own,box,oval,rock,cyl,ring,tube,group,sign,shadow,pool,moving,atlas,glowTex});
    surfaces.tracks(atlas,map);
    for(const b of batches.values()){
      const m=own(new T.InstancedMesh(shapes[b.shape],b.emit?hot:b.shape==='box'&&rooms.size?worn:base,b.data.length));
      for(let i=0;i<b.data.length;i++){m.setMatrixAt(i,b.data[i]);m.setColorAt(i,col.set(b.colors[i]));}
      m.computeBoundingSphere();b.parent.add(m);
      if(b.parent===root)clips.push(m);
    }
    batches.clear();
    const ink=own(new T.MeshBasicMaterial({map:plaque}));
    for(const [owner,{faces,uvs}] of boards){
      const signs=own(new T.BufferGeometry());
      signs.setAttribute('position',new T.Float32BufferAttribute(faces,3));
      signs.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
      owner.add(new T.Mesh(signs,ink));
    }
    boards.clear();
    const sky=own(new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      uniforms:{fogCol:{value:mist},n:{value:grit},time:rainTime,dawn:{value:dawn?1:0},alpine:{value:snow?1:0}},
      vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
      fragmentShader:`varying vec3 ray;uniform vec3 fogCol;uniform sampler2D n;uniform float time,dawn,alpine;
      void main(){
        vec3 d=normalize(ray);
        float h=max(d.y,0.);vec2 a=d.xz/(h+.1)*.024+vec2(time*.00031,0.);
        float f=texture2D(n,a).r*.68+texture2D(n,a*2.7).r*.22+texture2D(n,a*7.3).r*.1;
        float m=max(0.,dot(d,normalize(vec3(-.32,.26,-1.))));
        vec3 c=mix(fogCol*1.11,vec3(.004,.009,.021),smoothstep(0.,.58,h));
        c*=.37+smoothstep(.4,.89,f)*.98;
        c+=mix(vec3(.175,.29,.51),vec3(.96,.49,.22),dawn)*(pow(m,13.)*(.39+.28*alpine)+pow(m,580.)*.54+smoothstep(.9996,.9998,m)*2.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
    }));
    const dome=new T.Mesh(own(new T.SphereGeometry(70,32,18)),sky);
    dome.frustumCulled=false;dome.renderOrder=3;root.add(dome);
    const count=level===11?1600:snow?840:1180, stride=snow?3:6;
    const weather=new Float32Array(count*stride);
    for(let i=0;i<weather.length;i+=stride){weather[i]=rand()*32-16;weather[i+1]=rand()*13-3;weather[i+2]=rand()*32-16;}
    const geo=own(new T.BufferGeometry());
    geo.setAttribute('position',new T.BufferAttribute(weather,3));
    const particles=snow?new T.Points(geo,own(new T.PointsMaterial({map:glowTex,color:0xeffbff,size:.105,opacity:.89,transparent:true,depthWrite:false}))):
      new T.LineSegments(geo,own(new T.LineBasicMaterial({color:0xbedeff,transparent:true,opacity:.29,depthWrite:false})));
    particles.frustumCulled=false;root.add(particles);
    const blue=new T.PointLight(0x407cff,0,10,1.7), red=new T.PointLight(0xff3d20,0,8,1.7);
    root.add(blue,red);
    const cops=map.props.filter(p=>p.kind==='car'&&['police','medic','firetruck'].includes(p.variant));
    const fires=map.items.filter(p=>p.kind==='burn');
    const fogBanks=[];
    for(const q of zones){
      if(q.inside||q.rise)continue;
      for(let i=0;i<(snow?8:4);i++){
        const fog=new T.Sprite(own(new T.SpriteMaterial({
          map:glowTex,color:snow?'#bad5de':'#8096a7',transparent:true,opacity:.38,depthWrite:false
        })));
        fog.scale.set(13+rand()*12,snow?.96+rand()*1.36:1.6+rand()*2.4,1);
        fog.position.set(q.x+(rand()-.5)*q.w,q.y+(snow?.32:.57),q.z+(rand()-.5)*q.d);
        fogBanks.push([fog,fog.position.x]);root.add(fog);
      }
    }
    // Nur im betroffenen Stromkreis werden die Notlampen eingeblendet.
    // Sie sind echte Leuchten auf Türpfosten und Sockel, keine Bildschirmmaske.
    let emergencyRack=null;
    function emergencyLights(q){
      const node=new T.Group();root.add(node);
      const material=own(new T.MeshBasicMaterial({transparent:true,depthWrite:false}));
      const strip=own(new T.InstancedMesh(shapes.box,material,160));
      const heads=[];
      function lamp(x,y,z,w,h,d,c){
        const i=heads.length;
        o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,0,0);o.updateMatrix();
        strip.setMatrixAt(i,o.matrix);strip.setColorAt(i,col.set(c));heads.push(i);
      }
      const glow=own(new T.SpriteMaterial({map:glowTex,color:'#55facc',blending:T.AdditiveBlending,
        transparent:true,depthWrite:false}));
      const corona=(x,y,z,d)=>{
        const b=new T.Sprite(glow);
        b.position.set(x,y,z);b.scale.set(d,d,1);node.add(b);
      };
      const {x,y,d,front,back}=q,opening=q.opening;
      const rows=Math.min(8,Math.max(2,Math.round(d/4.65)));
      const step=d/rows;
      const left=q.left-(q.wing?.dir===-1?q.wing.w:0),right=q.right+(q.wing?.dir===1?q.wing.w:0);
      const entry=zones[zones.indexOf(q)-1]?.opening?.x??x;
      const exit=opening?.x??x,latch=(opening?.w||3)*.5+.10;
      for(const sign of [-1,1]){
        const u=exit+sign*latch;
        lamp(u,y+1.66,back+.273,.1,2.39,.038,'#82ffcc');
        for(const height of [.62,1.73,2.68]){
          lamp(u,y+height,back+.307,.153,.056,.056,'#e3fffb');
          corona(u,y+height,back+.36,1.42);
        }
        // Unterkante und Leuchtdioden liegen leicht vor dem Sockel.
        for(let j=0;j<rows;j++){
          const z=back+(j+.5)*step,sx=(sign===-1?left:right)-sign*.11;
          lamp(sx,y+.72,z,.084,.164,1.15,'#13383d');
          lamp(sx-sign*.052,y+.72,z,.03,.089,1.07,'#4edacb');
          for(const k of [-1,0,1])lamp(sx-sign*.07,y+.72,z+k*.33,.013,.058,.23,'#b8fff0');
          corona(sx-sign*.18,y+.72,z,1.28);
        }
        lamp(entry+sign*.73,y+2.8,front-.29,1.14,.105,.085,'#ff714d');
        lamp(entry+sign*.73,y+2.8,front-.34,.94,.054,.048,'#ffe0a0');
      }
      lamp(exit,y+2.958,back+.423,2.01,.078,.04,'#8affd4');
      strip.count=heads.length;strip.computeBoundingSphere();node.add(strip);
      // Im Wagen liegen beide Sockelleuchten nahe am Gang. Die Streuung
      // zurücknehmen, ohne die Markierung am Ziel abzudunkeln.
      const spill=Math.min(1,q.w/9);
      return {node,q,material,glow,step,left,right,entry,exit,latch,spill};
    }
    const sensorLight=new T.Sprite(own(new T.SpriteMaterial({map:glowTex,transparent:true,
      depthWrite:false,blending:T.AdditiveBlending})));
    sensorLight.visible=false;root.add(sensorLight);
    function setCircuit(s,camera,torch){
      const e=s.incident,area=e&&zones[e.zone];
      let dim=0;
      if(area&&e.kind==='blackout'){
        const elapsed=s.time-e.at;
        let u=e.phase==='warning'?elapsed/Math.max(.01,e.until-e.at):
          e.phase==='active'?1-Math.max(0,s.time-e.until)/.84:0;
        if((e.phase==='done'||e.phase==='cancelled')&&elapsed<.84){
          // Bei einem Missionsstart kann schon die Vorwarnung enden.
          // Vom bis dahin erreichten Pegel aus zurückblenden.
          const begin=s.events?.find(a=>a.kind==='incident'&&a.effect==='blackout'&&a.phase==='warning');
          const peak=begin?Math.min(1,(e.at-begin.time)/Math.max(.01,begin.until-begin.time)):1;
          u=peak*(1-elapsed/.84);
        }
        const t=Math.max(0,Math.min(1,u));
        dim=t*t*(3-2*t);
      }
      if(dim>0){
        if(emergencyRack?.q!==area){
          if(emergencyRack)emergencyRack.node.visible=false;
          emergencyRack=emergencyLights(area);
        }
        const kit=emergencyRack;
        roomEdge.value.set(kit.left,area.back,kit.right,area.front);
        gate.value.set(kit.exit,kit.latch,kit.spill);
        outage.value.set(dim,kit.step,area.y,kit.entry);
        camera.getWorldDirection(forward);
        beam.value.set(forward.x,forward.y,forward.z,torch?1:0);
        kit.material.opacity=dim;
        kit.glow.opacity=.73*dim;
      }else outage.value.x=0;
      if(emergencyRack)emergencyRack.node.visible=dim>0;
      return dim;
    }
    function update(s,camera,dt,torch=false){
      const t=s.time||0,p=camera.position,q=map.zoneAt(p.x,p.z);
      const dim=setCircuit(s,camera,torch);
      const inside=q.inside&&!(level===11&&p.z<q.back);
      const low=options.quality==='low',steady=options.motion===false;
      slab.value=rooms.has(q)?q.y:-120;
      dome.position.copy(p);rainTime.value=steady?0:t;costly.value=low?0:1;
      const underpass=q.kind==='wrecks'||q.kind==='tunnel'||q.kind==='garage';
      hemi.intensity=inside?(underpass?.66:.84):snow?.77:city?.64:.74;
      sun.intensity=inside?.24:dawn?1.04:snow?1.04:city?.46:.61;
      vehicle?.update(s);
      for(const [node,anim] of dynamic)anim(node,s,t,dt);
      events?.update(s,camera);
      for(const m of clips){const b=m.boundingSphere;m.visible=p.distanceToSquared(b.center)<(b.radius+68)**2;}
      for(const {sprite,mode,power} of halos){
        const pos=sprite.parent===root?sprite.position:sprite.getWorldPosition(v);
        sprite.visible=pos.distanceToSquared(p)<28*28;
        if(sprite.visible)sprite.material.opacity=power*(steady&&mode?.71:mode===1?.26+.74*Math.pow(Math.max(0,Math.sin(t*12)),3):mode===2?.76+.21*Math.sin(t*27)*Math.cos(t*7):mode===3?.2+.8*Math.max(0,Math.sin(t*5.5)):1);
        if(sprite.visible&&dim&&map.zoneAt(pos.x,pos.z)===emergencyRack.q)sprite.material.opacity*=1-dim;
      }
      // Die Einsatzfahrzeuge draussen und die Leuchten drinnen nutzen
      // dieselben beiden Plätze. Beim Raumwechsel keine Farbe übernehmen.
      const fixtures=rooms.get(q);
      if(fixtures){
        const fade=Math.min(1,Math.max(0,Math.min(q.front-p.z,p.z-q.back)/1.25));
        for(let i=0;i<2;i++){
          const item=fixtures[i],light=i===0?blue:red;
          if(!item){light.intensity=0;continue;}
          light.color.set(item.color);light.distance=item.range;
          light.position.copy(item.pos);light.intensity=item.intensity*fade;
        }
      }else{
        blue.color.set(0x407cff);blue.distance=10;blue.intensity=0;
        red.color.set(0xff3d20);red.distance=8;red.intensity=0;
      }
      if(!fixtures&&cops.length){
        const a=cops.reduce((u,b)=>Math.hypot(p.x-u.x,p.z-u.z)<Math.hypot(p.x-b.x,p.z-b.z)?u:b);
        blue.position.set(a.x,a.y+2.8,a.z);blue.intensity=steady?21:9+37*Math.max(0,Math.sin(t*12))**3;
      }
      if(!fixtures&&fires.length){
        const a=fires.reduce((u,b)=>Math.hypot(p.x-u.x,p.z-u.z)<Math.hypot(p.x-b.x,p.z-b.z)?u:b);
        red.position.set(a.x,map.floor(a.x,a.z)+1.5,a.z);red.intensity=steady?21:21+4*Math.sin(t*21)+2*Math.cos(t*30);
      }
      if(dim&&q===emergencyRack.q){
        const k=emergencyRack;
        blue.intensity*=1-dim;red.intensity*=1-dim;
        if(dim>.49){
          const power=(dim-.49)/.51;
          blue.color.set('#4af7be');blue.distance=6.5;
          blue.position.set(k.exit,q.y+2.52,q.back+.9);blue.intensity=power*17;
          red.color.set('#ff7944');red.distance=5.4;
          red.position.set(k.entry,q.y+2.65,q.front-1.2);red.intensity=power*13*k.spill;
        }
      }
      const alarm=s.incident;
      sensorLight.visible=alarm?.kind==='alarm'&&['warning','active'].includes(alarm.phase)&&t<alarm.until;
      if(sensorLight.visible){
        const {x,z}=alarm,on=alarm.phase==='active';
        const phase=steady?.88:.79+.21*Math.sin((t-alarm.at)*(on?5.2:3.7));
        sensorLight.position.set(x,map.floor(x,z)+2.04,z-.49);
        sensorLight.scale.setScalar(on?2.31:1.96);
        sensorLight.material.color.set(on?'#ff3826':'#ffcd48');
        sensorLight.material.opacity=phase;
        if(p.distanceToSquared(sensorLight.position)<16*16){
          red.position.copy(sensorLight.position);red.position.z+=.29;
          red.color.copy(sensorLight.material.color);red.distance=5.65;
          red.intensity=phase*(on?23:19);
        }
      }
      let bank=0;
      for(const [fog,origX] of fogBanks){
        fog.position.x=origX+Math.sin(rainTime.value*.18+origX)*3;
        const d=fog.position.distanceTo(p);
        fog.visible=(!low||bank++%2===0)&&d>3&&d<41;
        if(fog.visible){
          fog.material.opacity=Math.min(snow?.54:.33,(d-3)*.052);
        }
      }
      // Die Markthalle ist seitlich offen, aber die Laufwege sind überdacht.
      particles.visible=!inside&&q.bend?.theme!=='market';
      if(!particles.visible)return;
      particles.position.copy(p);
      const len=(low?Math.floor(count*.32):count)*stride,step=steady?dt*.48:dt;
      const gust=steady?0:.38+.35*Math.sin(.5*t+level)+(s.scene?.phase==='active'?Math.sin(Math.PI*(s.scene.progress||0))*.89:0);
      geo.setDrawRange(0,len/3);
      for(let i=0;i<len;i+=stride){
        weather[i]+=step*(1+gust)*(snow?1.7+Math.sin(i+t):1.6);if(weather[i]>16)weather[i]-=32;
        weather[i+1]-=step*(snow?1.8+Math.sin(i)*.7:18);if(weather[i+1]<-3)weather[i+1]+=13;
        if(!snow){weather[i+3]=weather[i]-.034*(1+gust);weather[i+4]=weather[i+1]+.34;weather[i+5]=weather[i+2];}
      }
      geo.attributes.position.needsUpdate=true;
    }
    function departureCamera(camera,s){L.departureCamera?.(camera,map,s,options.motion!==false);}
    return {update,departureCamera,dispose(){scene.remove(root);for(const r of resources)r.dispose();resources.clear();}};
  };
})(globalThis.L4);
