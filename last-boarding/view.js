// Airport props share immutable geometry across the HUD, dropped items and preview.
(() => {
'use strict';
const PI=Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
// A softened studio reflection moves across the two gold finishes with the
// camera. It uses the existing vertex paint instead of another material pass.
function finishShader(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float warmth=smoothstep(.43,.64,diffuseColor.r)*smoothstep(.22,.44,diffuseColor.r-diffuseColor.b);
    vec3 studio=reflect(-normalize(vViewPosition),normal);
    float reflection=abs(dot(studio,vec3(.49,.68,.53))-.25);
    vec3 gold=vec3(1.,.79,.39);
    float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    outgoingLight+=vec3(.68,.79,.9)*(.073*rim+.033*(1.-smoothstep(.01,.09,abs(studio.y-.48))))*smoothstep(.014,.14,diffuseColor.r);
    outgoingLight+=warmth*gold*(.29*(1.-smoothstep(.0,.16,reflection))+.062*(1.-abs(studio.y)));
    #include <opaque_fragment>`);
}
function createParts(T){
  const steel=0x404750,ink=0x14191c,edge=0x747b79,rubber=0x252928,
        olive=0x596046,glove=0x3f4436,seam=0x8b8764;
  const ring=(w,h,r)=>{
    const x=w/2,y=h/2;
    return [[-x+r,-y],[x-r,-y],[x,-y+r],[x,y-r],[x-r,y],[-x+r,y],[-x,y-r],[-x,-y+r]].map(([x,y])=>new T.Vector2(x,y));
  };
  const prism=(w,h,d,b=.006)=>{
    const r=Math.min(b,w*.25,h*.25),f=Math.min(r*.4,d*.15);
    const g=new T.ExtrudeGeometry(new T.Shape(ring(w-f*2,h-f*2,r)),{depth:d-2*f,bevelSegments:1,bevelThickness:f,bevelSize:f});
    return g.translate(0,0,-d/2+f);
  };
  function batch(parent,paint){
    const pos=[],normal=[],rgb=[],color=new T.Color();
    function add(g,x,y,z,c,rx=0,ry=0,rz=0){
      g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
      color.setHex(c);
      const a=g.attributes.position,n=g.attributes.normal,idx=g.index;
      for(let i=0;i<(idx?idx.count:a.count);i++){
        const k=idx?idx.getX(i):i;
        pos.push(a.getX(k),a.getY(k),a.getZ(k));normal.push(n.getX(k),n.getY(k),n.getZ(k));
        rgb.push(color.r,color.g,color.b);
      }
      g.dispose();
    }
    function box(x,y,z,w,h,d,c,b=.005,rx=0,ry=0,rz=0){
      add(b?prism(w,h,d,b):new T.BoxGeometry(w,h,d),x,y,z,c,rx,ry,rz);
    }
    function tube(x,y,z,r,d,c,sides=12){
      add(new T.CylinderGeometry(r,r,d,sides),x,y,z,c,PI/2);
    }
    function ell(x,y,z,w,h,d,c,rz=0){
      add(new T.SphereGeometry(1,10,7).scale(w,h,d),x,y,z,c,0,0,rz);
    }
    function seal(){
      const geo=new T.BufferGeometry();
      for(const [name,data] of [['position',pos],['normal',normal],['color',rgb]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
      if(!parent)return geo;
      const mesh=new T.Mesh(geo,paint);mesh.renderOrder=901;parent.add(mesh);
    }
    return {add,box,tube,ell,seal};
  }
  // Two linked segments per finger, ten instances in a single draw for each glove.
  function fingers(parent,sign,paint){
    const joint=batch();
    joint.ell(0,.023,0,.020,.033,.019,rubber);
    joint.ell(0,.026,0,.0205,.030,.018,glove);
    joint.box(sign*.013,.026,0,.019,.029,.029,olive,.005);
    joint.box(sign*.019,.032,0,.008,.004,.023,seam,.001);
    joint.box(sign*.02,.015,0,.006,.007,.025,0x21251f,.001);
    const points=new T.InstancedMesh(joint.seal(),paint,10);
    points.instanceMatrix.setUsage(T.DynamicDrawUsage);
    points.frustumCulled=false;points.renderOrder=901;parent.add(points);
    const at=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(),matrix=new T.Matrix4();
    const euler=new T.Euler(),offset=new T.Vector3();
    const length=[1.02,1.08,1,.81,1.09];
    function segment(i,bend,turn,spread,size,width){
      q.setFromEuler(euler.set(bend,turn,spread,'YXZ'));
      matrix.compose(at,q,scale.set(width,size,width));
      points.setMatrixAt(i,matrix);
      at.add(offset.set(0,.045*size,0).applyQuaternion(q));
    }
    return (open,ripple,thumb)=>{
      for(let i=0;i<4;i++){
        const amount=clamp(open+(i-1.5)*ripple),curve=1-amount;
        const fan=(i-1.8)*(.065+.19*amount);
        at.set(sign*(.064+.005*Math.sin(i)),.002,-.069+i*.037);
        segment(i*2,fan-.06,-sign*.07,sign*(.43*curve-.38*amount),length[i]+.23*amount,1);
        segment(i*2+1,fan-.12*amount,0,sign*(1.35*curve-.20*amount),length[i]*.85+.17*amount,.97);
      }
      at.set(sign*.085,.026,.084);
      const shift=clamp(thumb);
      segment(8,-.85+.28*shift,sign*.08,sign*(.31-.75*shift),length[4],1.18);
      segment(9,-1.29+.38*shift,sign*.15,sign*(.65-.55*shift),.92,1.16);
      points.instanceMatrix.needsUpdate=true;
    };
  }
  function gloveAndSleeve(parent,left,paint){
    const {box,ell,seal}=batch(parent,paint);
    const sign=left?-1:1;
    const cuff=new T.Vector3(sign*.072,-.052,.13);
    ell(sign*.048,-.023,.039,.068,.072,.118,glove,-sign*.34);
    for(let i=0;i<4;i++){
      const z=-.044+i*.034;
      ell(sign*.09,-.006,z,.023,.033,.021,rubber);
      box(sign*.11,-.006,z,.008,.023,.022,olive,.003);
    }
    ell(sign*.082,.013,.075,.046,.055,.085,olive,-sign*.24);
    parent.userData.poseFingers=fingers(parent,sign,paint);
    parent.userData.poseFingers(0,0,0);
    box(sign*.102,-.01,.104,.016,.047,.066,rubber,.005);
    box(sign*.111,-.01,.104,.006,.024,.039,seam,.002);
    seal();
    return cuff;
  }
  // Cache the shell independently of the kit. All combinations of an item
  // reuse its large mesh, plus two small animated meshes and add-on batches.
  const optics=new Map(),accessories=new Map(),stock=new Map();
  const {design,action,magazine}=window.boardingFoundry(T,batch);
  // Different handling, search and presentation rhythms for each collection.
  const styles={
    ar:     {arc:.103,lean:.35,lift:.305,pitch:.12,roll:.53,turn:1.05,tempo:1.00,run:.23,bob:.0050},
    smg:    {arc:.152,lean:.25,lift:.264,pitch:.22,roll:.42,turn:.94,tempo:1.24,run:.39,bob:.0066},
    pistol: {arc:.078,lean:.14,lift:.222,pitch:-.21,roll:.28,turn:1.17,tempo:1.38,run:.47,bob:.0075},
    shotgun:{arc:.208,lean:.41,lift:.255,pitch:.32,roll:.63,turn:.82,tempo:.91,run:.21,bob:.0057},
    lmg:    {arc:.196,lean:.55,lift:.35,pitch:.08,roll:.58,turn:.89,tempo:.74,run:.18,bob:.0038},
    sniper: {arc:.099,lean:.24,lift:.328,pitch:.28,roll:.39,turn:.76,tempo:.84,run:.14,bob:.0033}
  };
  const enamel=new T.MeshPhongMaterial({vertexColors:true,specular:0x495355,shininess:32});
  enamel.onBeforeCompile=finishShader;
  // Keep the painted shell separate from the gloves and glass. One material per
  // finish is shared across models, as are the static geometry and the shader.
  const colours={
    night:[0x192838,0x516481,0x8495a1],sand:[0x73513c,0xba9361,0xdfc695],aurora:[0x243249,0x417b82,0x91e5ca]
  };
  const finishes=new WeakMap();
  function finish(paint,skin,d){
    let set=finishes.get(paint);
    if(!set)finishes.set(paint,set=new Map());
    if(!Object.hasOwn(colours,skin))skin='stock';
    const key=skin+'|'+d.id;
    if(set.has(key))return set.get(key);
    const palette=colours[skin]||[0,0,0],material=paint.clone();
    const glow={value:-2};
    material.customProgramCacheKey=()=>paint===enamel?'boarding-studio-shell':'boarding-player-shell';
    material.onBeforeCompile=shader=>{
      paint.onBeforeCompile(shader);
      shader.uniforms.pigment={value:palette.map(c=>new T.Color(c))};
      shader.uniforms.inkStrength={value:skin==='stock'?0:1};
      shader.uniforms.glintAt=glow;
      shader.uniforms.surface={value:new T.Vector2(d.id+1,d.wood?1:0)};
      shader.vertexShader='varying vec3 shellLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n shellLocal=position;');
      shader.fragmentShader='varying vec3 shellLocal; uniform vec2 surface; uniform vec3 pigment[3]; uniform float inkStrength,glintAt;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 p=vec2(shellLocal.z+.48*shellLocal.y,shellLocal.y+.54*shellLocal.x);
          p+=vec2(.018,.033)*surface.x;
          float grainLine=sin(437.*p.y+6.*sin(p.x*14.+4.*p.y)+2.*sin(83.*p.x+23.*p.y));
          float timber=surface.y*smoothstep(.03,.095,diffuseColor.r-diffuseColor.b);
          diffuseColor.rgb*=1.+timber*(.14*grainLine+.09*sin(137.*p.y+grainLine));
          vec2 tile=floor(p*73.);
          vec2 grid=floor((tile+floor(tile.y*.4))/4.);
          float hue=fract(.213*grid.x+.633*grid.y+.056*grid.y*grid.x);
          float value=dot(diffuseColor.rgb,vec3(.30,.58,.12));
          vec3 dye=mix(pigment[0],pigment[1],step(.40,hue));
          dye=mix(dye,pigment[2],step(.90,hue));
          float mask=smoothstep(.025,.105,value)*inkStrength;
          diffuseColor.rgb=mix(diffuseColor.rgb,dye*(.63+value*.86),mask*.93);
          float fleck=fract(dot(floor(p*vec2(50.,1120.)),vec2(.197,.8327)));
          vec2 brushed=vec2(p.x,p.y+.048*p.x);
          vec2 scratch=floor(brushed*vec2(17.,550.));
          float wear=step(.983,fract(dot(scratch,vec2(.7307,.3581))+scratch.x*scratch.y*.0021));
          float hairline=1.-smoothstep(.24,.5,abs(fract(brushed.y*550.)-.5));
          diffuseColor.rgb+=vec3(.14,.138,.122)*(.54*step(.983,fleck)+wear*hairline)*smoothstep(.02,.13,value);
        `)
        .replace('#include <opaque_fragment>',`
          float streak=abs(shellLocal.z+.65*shellLocal.y-glintAt);
          outgoingLight+=vec3(1.,.82,.49)*.44*smoothstep(.08,.34,value)*(1.-smoothstep(.0,.052,streak));
          #include <opaque_fragment>`);
    };
    const result={material,glow};set.set(key,result);return result;
  }
  function glassFrame(d,optic){
    const {id,short,shell,shade,trim}=d,key=id+optic;
    if(optics.has(key))return optics.get(key);
    const {box,add,seal}=batch();
    const scope=optic==='acog',open=optic==='iron',holo=optic==='holo',w=scope?.164:holo?d.width+.028:d.width,h=scope?w:holo?.125:short?.089:.104,r=holo?.012:.023;
    if(scope){
      for(const [z,radius,size,color] of [[-.21,.085,.013,ink],[-.188,.081,.012,trim],[.071,.098,.015,shade],[.084,.098,.009,trim],[.091,.09,.008,ink]]){
        add(new T.TorusGeometry(radius,size,6,32),0,0,z,color);
      }
      add(new T.CylinderGeometry(.109,.098,.295,32,1,true),0,0,-.061,shade,PI/2);
      for(let i=0;i<24;i++){
        const a=i*PI/12;
        box(.11*Math.cos(a),.11*Math.sin(a),.037,.008,.013,.055,i%3?steel:trim,.002,0,0,a);
      }
      for(const side of [-1,1])box(side*.106,0,-.058,.048,.073,.07,ink,.009);
    }else if(open){
      const z=d.pistol?d.front+.005:d.front+.043;
      const rear=d.pistol?.101:.108;
      if(d.pistol){
        // Low white-dot notch cut into the rear dovetail.
        box(0,-.089,rear,.09,.024,.06,steel,.004);
        for(const side of [-1,1]){
          box(.029*side,-.078,rear,.024,.036,.049,ink,.003,0,0,-side*.15);
          box(.028*side,-.066,rear+.025,.009,.006,.003,trim,.001);
        }
        box(0,-.097,z,.034,.065,.037,shade,.004);
        box(0,-.059,z,.014,.021,.026,ink,.001);
        box(0,-.053,z+.014,.009,.008,.003,trim,0);
      }else{
        box(0,-.111,z,.085,.07,.058,steel,.009);
        box(0,-.083,z,.093,.019,.044,ink,.003);
        for(const side of [-1,1]){
          box(.041*side,-.059,rear,.029,.079,.046,ink,.005,0,0,-side*.133);
          box(.046*side,-.027,rear+.024,.013,.006,.003,trim,0);
          box(.039*side,-.058,z,.009,.065,.023,shade,.002,0,0,-side*.115);
        }
        box(0,-.044,z,.012,.088,.022,ink,.002);
        box(0,-.006,z+.011,.008,.01,.004,trim,0);
      }
    }else if(!holo){
      // Circular reflex hood with exposed elevation drum.
      const radius=short?.045:.053;
      for(const z of [-.041,.034,.044])add(new T.TorusGeometry(radius,.007,6,28),0,0,z,z===.034?trim:ink);
      add(new T.CylinderGeometry(radius,radius,.082,28,1,true),0,0,0,shade,PI/2);
      box(0,-.061,0,.078,.031,.087,steel);
      add(new T.CylinderGeometry(.017,.018,.021,12),-radius-.007,0,0,steel,0,0,PI/2);
    }else{
      const rim=(width,height,hole,depth,z,c)=>{
        const shape=new T.Shape(ring(width,height,r));
        shape.holes.push(new T.Path(ring(w-hole,h-hole,r*.8).reverse()));
        add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),0,0,z-depth/2,c);
      };
      rim(w,h,.034,.092,0,ink);
      rim(w+.004,h+.004,.019,.013,.043,shell);
      rim(w-.004,h-.004,.026,.007,.051,0x282d2c);
      rim(w-.026,h-.026,.035,.006,.051,edge);
      for(const side of [-1,1]){
        box(side*(w*.5-.011),0,.055,.004,.048,.005,trim,.001);
        box(side*(w*.5+.004),-.024,0,.021,.059,.071,rubber,.005);
      }
    }
    if(!open||!d.pistol){
      box(0,-.086,.004,.103,.04,.137,rubber,.008);
      box(0,-.084,.075,.097,.029,.022,steel,.005);
      box(0,-.084,.089,.085,.021,.009,ink,.004);
      for(let i=-1;i<=1;i++)box(.016*i,-.084,.095,.009,.005,.002,i<1?trim:shade,0);
    }
    const frame={w,h,scope,open,geo:seal()};optics.set(key,frame);return frame;
  }
  const suppressorLength=d=>d.pistol?.175:.234;
  function module(d,type){
    const key=d.id+type;
    if(accessories.has(key))return accessories.get(key);
    const {trim,shade,pistol,double,end,panel}=d;
    const piece=batch(),{box,tube,seal}=piece;
    if(type==='laser'){
      const z=d.front+.079,x=-(panel+.023);
      box(x,-.151,z,.064,.062,.165,ink,.01);
      box(x-.031,-.148,z,.009,.035,.116,shade,.003);
      for(let i=-1;i<=1;i++)box(x-.036,-.148,z+i*.025,.006,.023,.008,steel,0);
      tube(x,-.15,z-.088,.023,.035,steel);tube(x,-.15,z-.107,.017,.005,0xb04026);
      tube(x,-.15,z+.086,.012,.006,0xec573b);
    }else if(type==='silenced'){
      const r=double?.083:pistol?.051:.06,len=suppressorLength(d);
      tube(0,-.15,end-len*.5+.004,r,len+.028,shade,20);
      for(let i=0;i<6;i++)tube(0,-.15,end-.016-i*.017,r+.003,.009,i===1?trim:ink,20);
      tube(0,-.15,end-len+.003,r+.002,.022,ink,20);
      tube(0,-.15,end-len-.011,r*.72,.01,steel,20);
      tube(0,-.15,end-len-.017,r*.53,.005,ink,20);
    }else if(type==='grip'){
      box(0,-.214,-d.reach,.086,.052,.119,steel,.008);
      box(0,-.294,-d.reach,.067,.146,.077,rubber,.015,-.11);
      for(let i=0;i<7;i++)box(0,-.247-i*.017,-d.reach+i*.0018,.072,.008,.08,i===6?trim:shade,.002,-.11);
    }else if(type==='lid'){
      box(0,0,.149,.101,.017,.299,shade,.003);
      for(let i=0;i<6;i++)box(0,.011,.086+i*.029,.094,.012,.016,steel,.002);
      box(0,.002,.286,.108,.029,.02,ink,.004);
      box(0,.008,.281,.067,.028,.007,trim,.001);
    }else if(type==='shell'){
      tube(0,0,0,.025,.111,d.id===27?0xcb8342:0xb22f1c,16);
      tube(0,0,.048,.026,.024,0xebbf65,16);
      tube(0,0,.061,.029,.006,0xf1ce7c,16);
      tube(0,0,.065,.011,.003,steel,12);
    }else if(type==='latch')action(piece,d);
    else magazine(piece,d,type==='wide');
    const geo=seal();accessories.set(key,geo);return geo;
  }
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  // Use seconds for a self-loading action, a fraction of the manual cycle
  // for the pump, lever and bolt. A burst pause is never a mechanical pose.
  function strokeAt(id,elapsed){
    const gun=window.boardingGear[id];
    if(gun.manual){
      const f=elapsed/gun.delay;
      return smooth((f-.21)/.255)*smooth((.795-f)/.24);
    }
    const cycle=Math.min(gun.delay*.95,gun.kind==='pistol'?.126:gun.kind==='lmg'?.115:.104);
    const f=elapsed/cycle;
    return (.16+.84*smooth(f/.31))*smooth((1-f)/.56);
  }
  function rig(id,mods={},paint=enamel,centered=true){
    mods=window.boardingKit.normalize(id,mods);
    const d=design(id),frame=glassFrame(d,mods.optic||(d.tower?'acog':'dot'));
    const group=new T.Group(),origin=new T.Vector3(),parts=[];
    function place(geometry,y=0,z=0){
      const mesh=new T.Mesh(geometry,paint);
      mesh.position.set(0,y,z);mesh.renderOrder=901;group.add(mesh);
      parts.push({mesh,y,z});return mesh;
    }
    const style=styles[d.kind],coating=finish(paint,mods.skin,d);
    place(d.geo).material=coating.material;place(frame.geo);
    if(mods.laser)place(module(d,'laser'));
    if(mods.silenced)place(module(d,'silenced'));
    if(mods.grip)place(module(d,'grip'));
    const sy=d.packY;
    const pack=place(module(d,mods.extended?'wide':'pack'),sy,d.anchor);
    const tubeFeed=d.mag==='tube';
    const spare=place(tubeFeed?module(d,'shell'):pack.geometry,sy,d.anchor);
    pack.name='Magazin A';spare.name='Magazin B';
    if(tubeFeed)spare.name='Ladepatrone';
    const lid=d.mag==='belt'||d.mag==='pouch'?place(module(d,'lid'),-.071,-.184):null;
    if(lid)lid.name='Gurtdeckel';
    let activePack=pack;
    const latch=place(module(d,'latch'));
    latch.name='Verschluss';
    if(d.pistol)latch.material=coating.material;
    const bounds=new T.Box3().setFromObject(group);
    if(centered)bounds.getCenter(origin).negate();
    const data=group.userData,axis=new T.Euler(),turnPose=new T.Quaternion();
    data.size=bounds.getSize(new T.Vector3());
    const muzzleZ=d.end-(mods.silenced?suppressorLength(d)+.0195:.003);
    data.muzzle=new T.Vector3(0,-.15,muzzleZ).add(origin);
    data.animate=({reload=0,empty=false,inspect=0,kick=0,shotTime,locked=false,rounds=3}={})=>{
      const outgoing=reload<.436;
      const lift=outgoing?smooth((reload-.183)/.175):smooth((.657-reload)/.157);
      const handoff=outgoing?smooth((reload-.346)/.09):smooth((.519-reload)/.083);
      const check=smooth(inspect/.26)*smooth((1-inspect)/.235);
      const slide=d.pistol&&(locked||empty)?smooth((.862-reload)/.085):
        empty?smooth((reload-.711)/.102)*smooth((.91-reload)/.097):0;
      const bounce=reload>.644&&reload<.731?Math.sin(PI*(reload-.644)/.087):0;
      const swirl=Math.sin(reload*PI*2)*lift;
      const turn=lift*(style.arc+.047),offset=lift*style.lift;
      activePack=outgoing?pack:spare;
      pack.visible=outgoing;spare.visible=!outgoing;
      coating.glow.value=id===14&&check?.35-1.72*inspect:-2;
      for(const {mesh,y,z} of parts){
        mesh.position.set(0,y,z).add(origin);
        mesh.rotation.set(0,0,0);
      }
      // The two meshes share geometry. In the studio, ease them out of
      // view at the edge of the turntable. In first person, pass below frame.
      const side=outgoing?1:-1;
      activePack.scale.setScalar(centered?1-handoff:1);
      activePack.position.x-=turn*(1+side*.17+(d.pistol?.33:0))+handoff*.086;
      activePack.position.y+=.012*bounce-offset-(centered?.055:.89)*handoff;
      activePack.position.z+=lift*((d.smg?.032:-.055)+side*.066)+swirl*style.lean*.16;
      activePack.rotation.set(lift*(style.pitch+side*.16),turn*1.29+swirl*.18,
        -turn*1.5+swirl*style.roll*.42+side*lift*.115);
      if(d.mag==='heel'){
        activePack.position.y-=.054*lift;
        activePack.rotation.x-=lift*.25;
      }else if(d.mag==='top'){
        activePack.position.y+=offset*1.19;
        activePack.position.x-=lift*.17;
      }else if(d.bull){
        activePack.position.x-=lift*.091;
        activePack.rotation.y-=lift*.44;
      }else if(tubeFeed){
        // Keep the tube fixed. The glove brings individual rounds up to the
        // loading gate in up to three visible beats within the existing reload.
        const f=clamp((reload-.18)/.5)*rounds;
        const u=f-Math.floor(f),push=smooth((u-.27)/.56),away=smooth((u-.83)/.17);
        const lower=1-smooth(u/.42)+away;
        pack.visible=true;pack.scale.setScalar(1);pack.position.set(0,sy,d.anchor).add(origin);
        pack.rotation.set(0,0,0);
        spare.visible=reload>.18&&reload<.68&&u<.85;
        spare.scale.setScalar(smooth(u/.17)*smooth((.85-u)/.18));
        spare.position.set(-.035-.15*lower,-.24-.17*lower+.014*push,.098-.165*push+.095*lower).add(origin);
        spare.rotation.set(.33*lower,-.24*lower,.13*lower);
        activePack=reload>0?spare:pack;
      }
      if(lid)lid.rotation.x=-.91*smooth((reload-.085)/.1)*smooth((.75-reload)/.09);
      const stroke=shotTime===undefined?clamp(kick):strokeAt(id,shotTime);
      const motion=Math.max(stroke,slide);
      if(id===27){
        // Rotate the loop around its forward hinge.
        const angle=motion*.71;
        latch.rotation.x=angle;
        latch.position.y+=.205*(Math.cos(angle)-1)+.055*Math.sin(angle);
        latch.position.z+=.205*Math.sin(angle)-.055*(Math.cos(angle)-1);
      }else latch.position.z+=motion*d.sweep;
      if(id===2){
        const lift=shotTime===undefined?motion:smooth((shotTime-.095)/.088)*smooth((.734-shotTime)/.093);
        latch.rotation.z=Math.max(slide,lift)*.51;
        latch.position.x-=.077*Math.max(slide,lift);
      }
      if(d.pistol)latch.rotation.x-=motion*.018;
      data.stroke=motion;
      if(centered&&check){
        const sweep=Math.sin(inspect*PI*2),gold=id===14;
        axis.set((style.pitch+(gold?.24:0))*check,check*((gold?.59:.33)*Math.cos(inspect*PI)-.05),
          check*(style.roll+(gold?.43:.15)*sweep));
        turnPose.setFromEuler(axis);
        for(const {mesh} of parts){
          mesh.position.applyQuaternion(turnPose);
          mesh.quaternion.premultiply(turnPose);
        }
      }
    };
    data.animate();
    return {group,get pack(){return activePack;},coating,bounds,model:{...d,muzzle:data.muzzle,style,w:frame.w,h:frame.h,scope:frame.scope,open:frame.open}};
  }
  function prop(id,mods){
    if(mods)return rig(id,mods).group;
    // Distant props are frozen at rest in one draw call per item.
    if(!stock.has(id)){
      const {group}=rig(id),mesh=new T.BufferGeometry();
      for(const name of ['position','normal','color']){
        const values=[];
        for(const child of group.children){
          if(!child.visible)continue;
          const a=child.geometry.attributes[name],p=child.position;
          for(let i=0;i<a.count;i++){
            if(name==='position')values.push(a.getX(i)+p.x,a.getY(i)+p.y,a.getZ(i)+p.z);
            else values.push(a.getX(i),a.getY(i),a.getZ(i));
          }
        }
        mesh.setAttribute(name,new T.Float32BufferAttribute(values,3));
      }
      mesh.userData.muzzle=group.userData.muzzle;mesh.computeBoundingBox();stock.set(id,mesh);
    }
    const prop=new T.Group(),geometry=stock.get(id);
    prop.add(new T.Mesh(geometry,enamel));prop.userData.muzzle=geometry.userData.muzzle;prop.userData.size=geometry.boundingBox.getSize(new T.Vector3());
    prop.userData.animate=pose=>{
      const {group}=rig(id);
      prop.remove(prop.children[0]);prop.add(...group.children.slice());
      prop.userData.animate=group.userData.animate;prop.userData.animate(pose);
    };
    return prop;
  }
  // A swinging luggage tag identifies Ted's kit. It uses a single extra
  // draw in first person and is omitted from distant dropped items.
  function tag(parent,paint){
    const pivot=new T.Group();parent.add(pivot);
    const {box,ell,tube,seal}=batch(pivot,paint);
    box(0,-.018,0,.004,.036,.004,0x795434,0);
    tube(0,-.049,0,.022,.005,0xffbd37,12);
    tube(0,-.049,.003,.017,.003,0x352820,12);
    ell(0,-.054,.005,.008,.006,.0015,0xffd866);
    for(let i=-1;i<=1;i++)ell(i*.008,-.043-Math.abs(i)*.002,.005,.003,.0035,.0015,0xffd866);
    seal();return pivot;
  }
  return {rig,prop,gloveAndSleeve,tag,batch};

}
let pieces;
function parts(T){return pieces||(pieces=createParts(T));}
window.createGearProp=(T,id,mods)=>parts(T).prop(id,mods);
window.createTerminalView=function createTerminalView(T,scene,camera,localLight=false,world=null){
  const {rig,gloveAndSleeve,tag,batch}=parts(T);
  if(!camera.parent)scene.add(camera);
  const root=new T.Group();root.renderOrder=900;camera.add(root);
  // Render in a narrow foreground depth band. The near wall cannot cut through
  // the model, and its hands, body and glass still occlude each other correctly.
  function foreground(mat){
    mat.transparent=true;mat.fog=false;
    mat.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n gl_Position.z=gl_Position.z*0.08-gl_Position.w*0.919;');
    };
    return mat;
  }
  const paint=foreground(new T.MeshPhongMaterial({vertexColors:true,specular:0x24282c,shininess:22}));
  // Fine mottling follows each rigid part instead of swimming over the view.
  const depthShader=paint.onBeforeCompile;
  paint.onBeforeCompile=shader=>{
    depthShader(shader);finishShader(shader);
    shader.vertexShader='varying vec3 propPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n propPoint=position;');
    shader.fragmentShader='varying vec3 propPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 grain=fract(floor(propPoint*410.)*vec3(.11369,.13787,.09987));
      grain+=dot(grain,grain.yxz+19.19);
      float noise=fract((grain.x+grain.y)*grain.z)-.5;
      diffuseColor.rgb*=1.+noise*.23;`);
  };
  const glass=foreground(new T.MeshBasicMaterial({color:0x80c9c7,opacity:.075,depthWrite:false}));

  // Only the active model is attached to the scene. Spare hands share geometry.
  const structure=new T.Group();root.add(structure);
  let visual;
  const lens=new T.Mesh(new T.PlaneGeometry(1,1),glass);
  lens.renderOrder=902;structure.add(lens);
  const plume=window.boardingPlume(T,structure);
  // Keep the light count stable across shots and quality changes. Touch
  // devices get the material highlight without an extra scene lighting pass.
  const bounce=localLight?new T.PointLight(0xffad55,0,3.8,2):null;
  if(bounce){bounce.position.set(.13,-.21,-.54);camera.add(bounce);}
  const spent=world?window.boardingSpent(T,scene,camera,world):null;
  const probe=new T.Ray();
  let wall=0,releasePhase=0,pendingCase=false,shotTime=Infinity,shotSide=0,triggered=false;
  function endFlash(){plume.clear();if(bounce)bounce.intensity=0;}
  function clearFX(){endFlash();shotTime=Infinity;triggered=false;shotSide=0;spent?.clear();pendingCase=false;releasePhase=0;wall=0;}
  function shot(){triggered=true;}
  function lower(dt,quality,calm){
    // Looking at the ground hides the near weapon only. The ejected
    // ammunition must still finish its bounce in the world.
    root.visible=false;endFlash();triggered=false;shotTime=Infinity;spent?.tick(dt,quality,calm);
    pendingCase=false;raise=1;wall=0;
  }
  const left=new T.Group(),right=new T.Group();structure.add(left,right);
  // Extend each sleeve below the frame, including in the turning inspection pose.
  const upperAxis=new T.Vector3(0,1,0),delta=new T.Vector3();
  function arm(hand,isLeft){
    // Lock the cuff to the glove and the upper arm below the viewport.
    // Wrist rotation no longer swings a rigid sleeve through the camera.
    const cuff=gloveAndSleeve(hand,isLeft,paint);
    const sleeve=new T.Group(),cloth=batch(sleeve,paint);
    function seam(a,b,r0,r1,colour){
      cloth.add(new T.CylinderGeometry(r1,r0,b-a,12),0,(a+b)/2,0,colour);
    }
    seam(-.04,.12,.077,.094,0x252928);seam(.08,1,.091,.148,0x977c53);
    seam(.014,.069,.093,.095,0x3f4436);seam(.021,.036,.095,.096,0x8b8764);
    for(let i=0;i<6;i++){
      const a=.09+i*.095,r=.096+i*.006;
      seam(a,a+.019,r,r+.006,0x7b6446);
      seam(a+.019,a+.055,r+.006,r+.002,0x977c53);
    }
    cloth.ell(0,0,0,.078,.055,.078,0x3f4436);cloth.seal();
    root.add(sleeve);
    const end=new T.Vector3();
    const side=isLeft?-1:1;
    const follow=()=>{
      sleeve.position.copy(cuff).applyQuaternion(hand.quaternion).add(hand.position)
        .applyQuaternion(structure.quaternion).add(structure.position);
      // The elbow travels with the wrist and flares as the receiver rolls.
      end.set(side*(.394+.09*carry+.063*Math.abs(structure.rotation.z))+.23*sleeve.position.x,
        -.755+.17*sleeve.position.y-.051*floatPose,.04+.14*sleeve.position.z);
      delta.subVectors(end,sleeve.position);
      sleeve.scale.y=delta.length();
      sleeve.quaternion.setFromUnitVectors(upperAxis,delta.normalize());
      sleeve.visible=sleeve.position.z<-.025;
    };
    follow.hide=()=>{sleeve.visible=false;};return follow;
  }
  const leftArm=arm(left,true),rightArm=arm(right,false);
  const stripe=foreground(new T.MeshBasicMaterial({color:0xffcd56}));
  const pulse=new T.Mesh(new T.BoxGeometry(.052,.006,.005),stripe);
  pulse.renderOrder=902;structure.add(pulse);
  const charm=tag(structure,paint);
  let equippedId=-1,equippedMods,current=-1,model=null,pendulum=0,velocity=0,lowering=0,carry=0,tiltSide=0;
  let inspectTail=0,raise=1,floatPose=0,lowPose=0,rhythm=0,ambient=.64,returnKick=0,springSpeed=0;
  const wrist=new T.Vector3(),inverse=new T.Quaternion(),gesture=new T.Quaternion(),angles=new T.Euler();
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const pane=lens.geometry,round=new T.CircleGeometry(.5,32);
  function equip(id,mods={}){
    if(id===equippedId&&mods===equippedMods)return;
    equippedId=id;equippedMods=mods;
    const flags=(mods.laser?1:0)|(mods.extended?2:0)|(mods.silenced?4:0)|(mods.grip?8:0);
    const key=id+'|'+mods.optic+':'+flags+'|'+(mods.skin||'stock');
    if(current===key)return;
    if(visual){structure.remove(visual.group);endFlash();shotTime=Infinity;returnKick=springSpeed=0;releasePhase=0;pendingCase=false;}
    visual=rig(id,mods,paint,false);structure.add(visual.group);
    current=key;model=visual.model;inspectTail=0;
    lens.geometry=model.scope||mods.optic==='dot'?round:pane;
    lens.visible=!model.open;
    lens.scale.set(mods.optic==='dot'?model.h-.007:model.w-.027,model.h-(mods.optic==='dot'?.007:.03),1);
    lens.position.z=model.scope?.055:0;
    pulse.visible=!model.open;
    pulse.position.set(0,model.scope?-.119:-.084,model.scope?.137:.115);
    stripe.color.setHex(model.trim);
    charm.position.set(-model.w*.5-.025,model.open?-.085:-.026,.03);
    pendulum=velocity=0;

  }
  function reset(){clearFX();root.visible=false;raise=1;inspectTail=0;returnKick=springSpeed=0;lowering=carry=tiltSide=floatPose=lowPose=rhythm=pendulum=velocity=0;}
  reset();
  function update({dt=.016,time=0,training=false,vault=0,weapon=0,aim=0,kick=0,recoil=1,locked=false,rounds=3,reload=0,swap=0,moving=0,sprint=0,calm=false,stridePhase=0,lean=0,interaction=0,landing=0,feel,motion=1,mods,empty=false,inspect=0,toss=0,airborne=0,crouch=0,lightLevel=.64,quality=2}){
    equip(weapon,mods||undefined);
    const {short,heavy,tower,style}=model;
    if(spent)spent.host(training);
    if(triggered){
      shotTime=0;pendingCase=true;triggered=false;
      shotSide=shotSide>0?-.68:1;
      plume.shot();
    }else shotTime+=dt;
    if(calm||swap||vault||toss)shotTime=Infinity;
    const weaponSpec=window.boardingGear[weapon],period=weaponSpec.delay;
    const manual=weaponSpec.manual;
    // Keep the short firing impulse separate from the much longer hand cycle.
    const duration=Math.min(period*.99,.128+.065*weaponSpec.weight);
    const t=shotTime/duration;
    const jab=(.64+.36*ease(t/.17))*ease((1-t)/.8);
    const follow=t<1.5?Math.sin(Math.PI*clamp((t-.44)/1.06))**2:0;
    const manualGrip=manual?ease((shotTime/period-.09)/.14)*ease((.94-shotTime/period)/.16):0;
    if(calm||!quality||swap)pendingCase=false;
    // Ease out an interrupted inspection along the nearest end of its arc.
    if(inspect>0)inspectTail=inspect;
    else if(inspectTail>0&&inspectTail<1){
      inspectTail=clamp(inspectTail+(inspectTail>.5?1:-1)*dt*3.9);
      inspect=inspectTail;
    }
    const scopeBlend=tower&&model.scope?ease((aim-.68)/.22):0;
    root.visible=scopeBlend<1;
    paint.opacity=visual.coating.material.opacity=stripe.opacity=1-scopeBlend;
    glass.opacity=.075*(1-scopeBlend);
    raise=calm?0:Math.max(0,raise-dt*style.tempo/.265);
    const spring=1-Math.exp(-dt*13/feel.weight);
    lowering+=(clamp(interaction*4)-lowering)*spring;
    carry+=(sprint-carry)*(1-Math.exp(-dt*(sprint>carry?9:14)*style.tempo));
    tiltSide+=(lean-tiltSide)*spring;
    floatPose+=(clamp(+airborne)-floatPose)*(1-Math.exp(-dt*11));
    lowPose+=(clamp(+crouch)-lowPose)*(1-Math.exp(-dt*14));
    rhythm+=(moving-rhythm)*spring;
    ambient+=(clamp(lightLevel)-ambient)*(1-Math.exp(-dt*5));
    // Reuse the existing light pass. A cool fill in shade eases into warm apron light.
    paint.color.setRGB(.69+.43*ambient,.775+.28*ambient,.888+.08*ambient);
    paint.emissive.setRGB(.005+.009*ambient,.006+.006*ambient,.01-.003*ambient);
    const ads=clamp(aim),free=1-ads,cycle=stridePhase+.16*Math.sin(stridePhase*2)+.07*weapon;
    const active=calm?0:free*motion,fly=floatPose*active,low=lowPose*active;
    const walk=rhythm*active*(1-.64*floatPose)*(1-.3*lowPose);
    const run=carry*active*(1-.35*floatPose),bump=jab,drop=ease(Math.max(raise,swap));
    const throwPose=ease(toss/.27)*ease((1-toss)/.43),arc=ease((toss-.22)/.24)*ease((.82-toss)/.30);
    const phase=clamp(reload),smooth=ease;
    const load=smooth(clamp(phase/.29))*smooth(clamp((1-phase)/.38)),tilt=load*(calm?.21:1);
    const scale=Math.tan(camera.fov*PI/360)/.666;
    const width=Math.min(1,Math.max(.67+.11*ads,camera.aspect*1.18));
    root.scale.set(scale*width,scale,1);
    const bob=walk*style.bob,swing=Math.sin(cycle);
    // Damped recoil and the small forward impulse of seating a magazine.
    const seat=calm?0:Math.exp(-((phase-.69)**2)/.0017)*load;
    if(calm)returnKick=springSpeed=0;
    for(let left=dt;left>0;left-=.012){
      const step=Math.min(left,.012);
      springSpeed+=(jab*recoil*(heavy?22:17)-springSpeed*21-returnKick*247)*step;
      returnKick+=springSpeed*step;
    }
    const reach=model.reach;
    const look=smooth(clamp(inspect/.24))*smooth(clamp((1-inspect)/.245))*free*(1-drop)*(1-load)*(calm?.42:1);
    visual.group.userData.animate({reload:phase,empty,inspect,shotTime,locked:locked&&!calm,rounds});
    const stroke=visual.group.userData.stroke;
    const travel=calm?0:load*Math.sin(PI*phase*2);
    const goldBeat=weapon===14?bump**4:0;
    const push=recoil*(jab-.15*follow)*(heavy?.043:tower?.041:model.pistol?.052:short?.032:.041)+goldBeat*.019;
    const breath=time*(1.82+.19*style.tempo)+weapon*.24;
    const settle=(Math.sin(breath)*.0048+Math.sin(breath*2)*.0013)*active;
    const lateral=model.pistol?.175:tower?.196:model.bull?.209:heavy?.19:.178;
    const hipDepth=model.pistol?.744:short?.651:tower?.703:.658;
    structure.position.set(free*lateral+swing*bob+.021*tilt+.065*run+.065*drop+.118*throwPose,
      free*(model.pistol?-.113:tower?-.19:short?-.17:-.167)+(model.pistol&&model.open?.049*ads:0)-Math.cos(cycle*2)*bob-(calm?.34:.65)*drop+(model.pistol?.364:.324)*tilt-.104*run+push*.43*free+settle-.082*throwPose-.036*fly+.021*low,
      -hipDepth+ads*(hipDepth-(model.pistol?.509:.566))-.145*Math.max(0,1-camera.aspect)*ads+push-.05*drop+.024*run-.316*tilt-.027*low-.04*fly);
    structure.rotation.set(.105*free+goldBeat*.068*free+1.3*push*free-.28*drop+.094*tilt-.083*run+.047*fly-.02*low,
      (model.pistol?.247:model.bull?.267:tower?.14:short?.233:.183)*free+(.26+.38*style.lean)*tilt+style.run*run+style.arc*drop+.057*fly,
      -.012*free-(.17+.66*style.roll)*tilt-(.09+style.lean*.19)*run+swing*bob*.95+.053*travel-(.12+style.roll*.28)*drop-.044*low+.06*fly,'YXZ');
    if(!calm){
      // Weight in the support arm, muzzle rise, then a short counter-movement.
      // In ADS most of the travel is along the sight axis.
      const twist=(jab-.24*follow)*shotSide*recoil*(1-.86*ads);
      structure.position.x+=twist*.009+Math.sin(breath*.91)*.0036*active;
      structure.position.y+=.005*jab*free-.0035*follow*free;
      structure.rotation.z+=twist*(model.pistol?.073:.043)+.009*active*Math.sin(breath*1.21);
      structure.rotation.x+=push*(model.pistol?.94:.31)*free+settle*.76;
      structure.rotation.y+=twist*.008+free*bob*.97*Math.sin(cycle+.49);
      structure.position.z+=.021*walk*Math.sin(cycle*2-.8)+.018*run*Math.cos(cycle);
      structure.rotation.z+=.039*run*Math.sin(cycle)+.078*drop*style.tempo;
    }
    // Keep the exchange above the thumb controls on narrow displays.
    const fitExchange=tilt*ease((1.02-camera.aspect)/.58);
    structure.position.z-=.46*fitExchange;
    structure.position.x+=.064*fitExchange;
    structure.position.y+=.061*fitExchange;
    const vertical=mods?.grip||weapon===1||weapon===24;
    const supportY=vertical?-.303:model.pistol?-.31:model.double?-.265:model.bull?-.251:-.233;
    const supportZ=model.pistol?model.heel-.063:-reach+(weapon===9?model.sweep*stroke:0);
    left.position.set((model.pistol?-.051:-.018)-.064*load-.027*travel,
      supportY-.18*load+.038*travel,supportZ-load*(supportZ+.109));
    left.rotation.set((vertical?-.12:model.pistol?-.45:.05)+.21*travel,.19*travel,-.4*tilt);
    right.position.set(.038,-.305-.01*load,model.heel-.022);
    right.rotation.set(0,0,-.08*tilt);
    if(manualGrip&&!reload){
      const grip=manualGrip*(1-.82*ads);
      if(weapon===2){
        // Leave the pistol grip, lift the handle, draw it back and seat it.
        right.position.x+=.092*manualGrip;
        right.position.y+=.133*manualGrip;
        right.position.z+=(.045+model.sweep*stroke-right.position.z)*manualGrip;
        right.rotation.z-=.86*manualGrip;
        right.rotation.x+=.28*stroke;
        structure.rotation.z+=.22*grip;
        structure.position.y+=.063*grip;
        structure.position.z-=.074*grip;
      }else if(weapon===9){
        left.rotation.x+=.29*stroke;
        structure.rotation.z+=.105*grip;
        structure.position.z+=.043*stroke*(1-.7*ads);
        structure.rotation.x-=.06*stroke*free;
      }else if(weapon===27){
        right.position.y-=.092*stroke;
        right.position.z-=.089*stroke;
        right.rotation.x+=.67*stroke;
        structure.rotation.z-=.12*grip;
        structure.rotation.x+=.068*stroke*free;
      }
    }
    if(model.mag==='top'){
      structure.position.y-=.077*tilt;
      structure.rotation.z+=.54*tilt;
    }
    {
      const lift=Math.sin(phase*PI*2)*tilt;
      const swingIn=smooth(clamp((phase-.017)/.172))*smooth(clamp((.874-phase)/.2));
      // The glove follows the removable pack through the same eased path.
      const pack=visual.pack.position;
      left.position.x+=(pack.x-(model.cargo?.046:.005)-left.position.x)*swingIn;
      left.position.y+=(pack.y-(model.mag==='top'?.057:model.mag==='tube'?.046:model.pistol?.033:.115)-left.position.y)*swingIn+.012*lift-.25*lowering;
      left.position.z+=(pack.z-left.position.z)*swingIn;
      if(model.mag==='top')left.position.z-=.106*swingIn;
      if(model.mag==='tube'){
        const f=clamp((phase-.18)/.5)*rounds;
        const feed=swingIn*Math.sin((f-Math.floor(f))*PI);
        // Cradle the cartridge from below so the brass base remains visible.
        left.position.x-=.039*swingIn;
        left.position.y-=.083*swingIn;
        left.position.z-=.027*swingIn;
        left.rotation.x-=.31*feed;
        left.rotation.z+=.49*feed;
        structure.rotation.z-=.095*tilt;
        structure.position.y+=.017*feed;
      }
      if(empty){
        const finalBeat=smooth(clamp((phase-.683)/.106))*smooth(clamp((.957-phase)/.123));
        left.position.x-=finalBeat*.053;
        left.position.y+=finalBeat*.106;
        left.position.z+=finalBeat*(reach*.67+model.sweep*.65);
        structure.rotation.z+=finalBeat*.069;
      }
      left.position.x-=.028*lift+.019*drop+style.arc*.08*fly;
      left.position.z+=.038*fly-.019*low;
      left.rotation.x+=style.pitch*fly*.21;
      left.rotation.y+=style.arc*low*.27;
      left.rotation.x+=.16*lift-.09*drop;
      left.rotation.y+=.24*swingIn;
      left.rotation.z+=visual.pack.rotation.z*swingIn*.47;
      left.rotation.x+=visual.pack.rotation.x*swingIn*.68;
      right.rotation.z+=.048*lift;
    }
    if(!calm){
      const weight=feel.weight;
      structure.rotation.x+=returnKick*(1-.61*ads)-seat*.022;
      structure.position.z+=returnKick*.51-seat*.016;
      structure.position.x+=feel.x;
      structure.position.y+=feel.y+.015*feel.shock;
      structure.rotation.y+=feel.x*.62;
      structure.rotation.z+=feel.roll*2.1-.043*feel.shock;
      structure.rotation.x+=feel.y*.81;
      const drag=free*weight;
      structure.position.x+=active*weight*(tiltSide*.012+.012*run*Math.cos(cycle));
      structure.position.y-=drag*(.17*lowering+.032*landing+.016*run*Math.cos(2*cycle));
      structure.rotation.x-=drag*(lowering*.21+landing*.046);
      structure.rotation.z+=drag*(.035*tiltSide+Math.cos(cycle)*run*.032);
      left.rotation.z+=.045*walk*Math.sin(cycle+.21);
      right.rotation.z+=.031*run*Math.cos(cycle+.44);
    }
    if(look){
      const drift=Math.sin(inspect*PI*2),gold=weapon===14;
      const reveal=gold?ease((inspect-.18)/.34)*ease((.92-inspect)/.22):0;
      structure.position.x+=look*(model.pistol?.015:.022)+look*reveal*.023;
      structure.position.y+=look*(model.pistol?.199:.132);
      structure.position.z-=look*(model.pistol?.19:.395)+look*.074*reveal;
      structure.rotation.y+=look*(style.turn+drift*(.136+style.lean*.26)+.29*reveal);
      structure.rotation.x+=look*(.087+drift*style.pitch*.51);
      structure.rotation.z+=look*(.192-style.roll*drift+(gold?.27*Math.cos(inspect*PI*2):0));
      left.rotation.z-=look*.23;
      if(model.pistol){
        left.position.y-=look*.23;
        left.position.z+=look*.071;
      }
      // Fit the turning silhouette into a narrow phone view, including add-ons.
      const fit=look*ease((1.16-camera.aspect)/.49);
      if(fit){
        const k=.84*.666*camera.aspect/width,{min,max}=visual.bounds;
        let lo=-Infinity,hi=Infinity;
        for(let i=0;i<8;i++){
          wrist.set(i&1?min.x:max.x,i&2?min.y:max.y,i&4?min.z:max.z);
          wrist.applyQuaternion(structure.quaternion).add(structure.position);
          lo=Math.max(lo,wrist.z*k-wrist.x);
          hi=Math.min(hi,-wrist.z*k-wrist.x);
        }
        structure.position.x+=fit*(lo+hi)*.5;
        structure.position.z-=fit*Math.max(0,(lo-hi)*.5/k);
      }
    }
    // Probe at current chest height, with the fitted barrel length.
    // No dependency on the previous weapon pose, otherwise the contact
    // animation would make the probe oscillate at the edge of a wall.
    const shoulder=1-drop,lip=clamp(vault/.47)*shoulder;
    let near=0;
    if(world&&!training&&!calm&&motion>0&&free>.02){
      const depth=hipDepth-model.muzzle.z;
      camera.getWorldDirection(probe.direction);
      probe.origin.set(.082,-.158,0).applyQuaternion(camera.quaternion).add(camera.position);
      const gap=world.contacts.trace(probe,depth+.12);
      near=ease((depth+.12-gap)/Math.min(1,depth*.69));
    }
    wall+=(near-wall)*(1-Math.exp(-dt*(near>wall?17:11)));
    const brace=wall*active*shoulder*(1-load)*(1-look)*(1-throwPose);
    if(brace){
      structure.position.x+=.056*brace;
      structure.position.y-=.081*brace;
      structure.position.z+=.114*brace;
      structure.rotation.y+=.79*brace;
      structure.rotation.x+=.235*brace;
      structure.rotation.z-=.35*brace;
    }
    if(lip){
      structure.position.y-=.31*lip;structure.position.x+=.105*lip;
      structure.rotation.z-=.46*lip;structure.rotation.x-=.16*lip;
    }
    // Match the comic decal's release in camera space across portrait and landscape.
    if(throwPose){
      const depth=.71+.19*arc,wind=1-arc;
      wrist.set(-depth*.36*.666*camera.aspect/width-.13*wind,-depth*.14*.666-.16*wind,-depth);
      inverse.copy(structure.quaternion).invert();
      wrist.sub(structure.position).applyQuaternion(inverse);
      const blend=throwPose*(calm?.76:1);
      left.position.lerp(wrist,blend);
      gesture.setFromEuler(angles.set(.32+.41*arc,.05-.86*arc,-.16-.36*arc,'YXZ')).premultiply(inverse);
      left.quaternion.slerp(gesture,blend);
    }
    const relax=calm?0:clamp(.52*look+.28*drop+.65*tilt+.068*fly+.032*walk*(1+swing));
    const release=ease((toss-.31)/.15)*ease((.86-toss)/.26);
    const curl=ease((phase-.12)/.11)*ease((.785-phase)/.108);
    const reachOut=calm?0:.33*ease((phase-.39)/.042)*ease((.498-phase)/.056);
    left.userData.poseFingers(relax*(1-.82*curl)+reachOut+.89*release,.077*relax+.07*release+.09*travel,
      relax*(1-.55*curl)+reachOut+.83*release);
    const reachBolt=weapon===2?manualGrip:0;
    right.userData.poseFingers(.088*relax+.14*jab+.27*reachBolt,.029*look+.08*jab,.24*relax+.41*reachBolt);
    leftArm();rightArm();
    const warm=plume.update(dt,model,mods||{},aim,camera.aspect,quality,calm||!!(swap||reload||inspect||toss));
    if(bounce){
      bounce.intensity=quality===2?warm*1.72:0;
      if(warm)bounce.position.copy(model.muzzle).applyQuaternion(structure.quaternion)
        .add(structure.position).multiply(root.scale);
    }
    paint.emissive.r+=.29*warm;paint.emissive.g+=.096*warm;paint.emissive.b+=.018*warm;
    visual.coating.material.color.copy(paint.color);
    visual.coating.material.emissive.copy(paint.emissive);
    // There is a separate support hand on the rail during the crossing.
    if(lip>.05){left.visible=false;leftArm.hide();}
    else left.visible=true;
    if(spent){
      const detachable=model.mag!=='tube'&&model.mag!=='belt'&&model.mag!=='pouch';
      if(!calm&&quality>0&&empty&&detachable&&phase>=.36&&phase<.436){
        if(releasePhase<.36)spent.release(visual.pack);
        visual.pack.visible=false;
      }
      releasePhase=phase;
      if(pendingCase&&(!window.boardingGear[weapon].manual||kick<.53||reload)){
        spent.eject(model,visual.group,quality);pendingCase=false;
      }
      spent.tick(dt,quality,calm);
    }
    const tick=clamp(dt*24)/24;
    const drive=swing*walk*.32+tilt*.55+push*6-drop*.42;
    velocity+=((drive-pendulum)*108-velocity*8)*tick;
    pendulum+=velocity*tick;
    charm.rotation.set(calm?0:.14*Math.sin(cycle*.33)*walk,.24,calm?0:pendulum);
    charm.visible=free>.18&&!model.pistol;
    pulse.scale.x=reload?Math.max(.04,reload):1;
    stripe.opacity=(1-scopeBlend)*(calm?1:.62+.25*Math.sin(time*3)+bump*.12);
  }
  function muzzle(out){
    if(!visual||!structure.visible)return false;
    visual.group.localToWorld(out.copy(model.muzzle));return true;
  }
  return {update,reset,shot,clearFX,muzzle,lower};
};
})();
