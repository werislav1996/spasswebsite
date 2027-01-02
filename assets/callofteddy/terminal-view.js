// A camera-local, stylised prop for the Terminal mission. Static details are
// assembled into one coloured mesh per animated part, with no external assets.
window.createTerminalView=function createTerminalView(T,scene,camera,reloadMarks){
  'use strict';
  const PI=Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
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
  const depthShader=paint.onBeforeCompile,reflection={value:new T.Vector4()};
  paint.onBeforeCompile=shader=>{
    depthShader(shader);
    shader.uniforms.tedGlint=reflection;
    shader.vertexShader='varying vec3 propPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n propPoint=position;');
    shader.fragmentShader='uniform vec4 tedGlint; varying vec3 propPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 grain=fract(floor(propPoint*410.)*vec3(.11369,.13787,.09987));
      grain+=dot(grain,grain.yxz+19.19);
      float noise=fract((grain.x+grain.y)*grain.z)-.5;
      diffuseColor.rgb*=1.+noise*.23;`)
      .replace('#include <opaque_fragment>',`
        // The point is in eye space and follows the upper left edge of the
        // receiver. The glass and the world never receive this brief bounce.
        vec3 delta=vViewPosition+tedGlint.xyz;
        float rim=max(0.,1.-dot(delta,delta)*20.);
        outgoingLight+=vec3(1.,.51,.17)*tedGlint.w*rim*rim;
        #include <opaque_fragment>`);
  };
  const glass=foreground(new T.MeshBasicMaterial({color:0x80c9c7,opacity:.075,depthWrite:false}));
  const gleam=foreground(new T.MeshBasicMaterial({color:0xffdf79,depthWrite:false,blending:T.AdditiveBlending}));
  // One billboard at the actual bore for both guns. Mask the sight axis
  // in screen space, even while the sight is moving towards the eye.
  const plume=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{age:{value:1},focus:{value:0},seed:{value:0},compact:{value:0}},
    vertexShader:`
      varying vec2 p,axis;
      void main(){
        p=position.xy*2.;
        vec4 eye=modelViewMatrix[3];
        eye.xy+=position.xy*length(modelViewMatrix[0].xyz);
        axis=eye.xy/(-eye.z);
        gl_Position=projectionMatrix*eye;
        gl_Position.z=.08*gl_Position.z-.919*gl_Position.w;
      }`,
    fragmentShader:`
      varying vec2 p,axis;
      uniform float age,focus,seed,compact;
      void main(){
        float clear=mix(1.,smoothstep(.066,.102,length(axis)),focus);
        float t=age/(.073-.014*compact);
        float r=length(p),a=atan(p.y,p.x+.00001);
        float side=abs(cos(a));
        float petals=.5+.5*cos(a*(6.-2.*compact)+seed+.52*sin(3.*a));
        // Side vents remain visible outside the sight housing even when
        // the random petal pattern would send both large jets vertically.
        float vent=pow(abs(cos(a-.15*sin(seed)-.22*p.y)),46.);
        float blade=pow(petals,9.)*(.45+side*.55);
        float tail=.17+max(.48*blade,focus*(.57+.1*sin(seed)*p.x)*vent)+.04*sin(a*7.+seed);
        float hot=1.-smoothstep(.16,1.,t);
        float flame=hot*(1.-smoothstep(.52,1.,r/(tail*(1.+t*.32))));
        float halo=(1.-smoothstep(0.,.7,r))*(1.-smoothstep(.06,1.68,t));
        float spark=pow(.5+.5*cos(a*9.-seed),55.)*(1.-smoothstep(.008,.067,abs(r-.12-.39*t)));
        spark*=1.-smoothstep(.55,1.8,t);
        vec2 q=p-vec2(-.54*age,1.55*age);
        q.x+=.04*sin(q.y*17.+seed+age*7.);
        float haze=(1.-smoothstep(.02,.11+.78*age,length(q)))*smoothstep(.02,.09,age)*(1.-smoothstep(.09,.31,age));
        float fire=flame+halo*.6+spark;
        vec3 ember=mix(vec3(1.,.45,.055),vec3(1.,1.,.88),clamp(flame*(1.-.75*r)+spark,0.,1.));
        gl_FragColor=vec4(mix(vec3(.67,.64,.59),ember,clamp(5.*fire,0.,1.)),clear*min(1.,fire+.38*haze));
      }`
  }));
  plume.name='Mündungsgase';plume.renderOrder=903;plume.frustumCulled=false;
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
  function batch(parent){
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
      const mesh=new T.Mesh(geo,paint);mesh.renderOrder=901;parent.add(mesh);
    }
    return {add,box,tube,ell,seal};
  }
  const up=new T.Vector3(0,1,0),delta=new T.Vector3(),inverse=new T.Quaternion();
  function gloveAndSleeve(hand,left,short){
    const {box,ell,seal}=batch(hand),sign=left?-1:1;
    const cuff=new T.Vector3(sign*.065,-.049,.112);
    const sleeve=new T.Group(),arm=batch(sleeve);
    hand.parent.add(sleeve);
    const link=(a,b,r0,r1,c)=>arm.add(new T.CylinderGeometry(r1,r0,b-a,12),0,(a+b)/2,0,c);
    const cloth=short?0x4b555c:0x977c53;
    link(-.05,.15,.076,.091,rubber);link(.07,1,.091,.125,cloth);
    for(let i=0;i<6;i++){
      const a=.083+i*.091,r=.094+i*.003;
      link(a,a+.021,r,r+.005,i%2?cloth:short?0x384146:0x7b6446);
      link(a+.021,a+.054,r+.005,r-.001,cloth);
    }
    link(.015,.061,.088,.089,glove);link(.023,.031,.09,.09,seam);
    arm.ell(0,0,0,.074,.061,.073,glove);arm.seal();
    ell(sign*.042,-.016,.039,.083,.083,.132,glove,-sign*.34);
    ell(sign*.082,.013,.075,.046,.055,.085,olive,-sign*.24);
    for(let i=0;i<4;i++){
      const z=-.068+i*.039;
      ell(sign*.052,-.012,z,.044,.061,.023,rubber);
      ell(sign*.054,-.008,z,.045,.052,.019,glove);
      box(sign*.074,.018,z,.041,.045,.031,olive,.008,0,0,-sign*.21);
    }
    ell(sign*.066,.059,.054,.038,.036,.079,olive,sign*.22);
    box(sign*.102,-.01,.104,.016,.047,.066,rubber,.005);
    box(sign*.111,-.01,.104,.006,.024,.039,seam,.002);
    seal();
    // Keep the wrist on its part as the elbow stays below the screen.
    return ()=>{
      const gun=hand.parent;
      sleeve.position.copy(cuff).applyQuaternion(hand.quaternion).add(hand.position);
      delta.set(sign*.43,-.78,0).sub(gun.position).applyQuaternion(inverse).sub(sleeve.position);
      sleeve.scale.y=delta.length();
      sleeve.quaternion.setFromUnitVectors(up,delta.normalize());
    };
  }
  function make(short){
    const group=new T.Group();root.add(group);
    const magazine=new T.Group(),action=new T.Group();
    magazine.name='magazine';action.name=short?'slide':'bolt';
    group.add(magazine,action);
    const mag=batch(magazine),moving=batch(action);
    const {add,box,tube,ell,seal}=batch(group),shell=short?0x434e59:0xbc9662,
      shade=short?0x29313c:0x846641,trim=short?0x89bdc3:0xe1be86;
    const end=short?-.61:-.91,front=short?-.435:-.68;
    // Distinct angular silhouettes, inset panels, stepped trim and paw badges.
    box(0,-.193,.003,short?.147:.135,.177,.495,shade,.022);
    box(0,-.157,.018,.151,.099,.478,shell,.016);
    const rear=short?moving.box:box;
    rear(0,-.141,.269,.157,.125,.107,shade,.024);
    rear(0,-.147,.315,.139,.116,.051,shell,.018);
    if(!short){
      rear(0,-.143,.341,.087,.061,.004,shade,.009);
      rear(0,-.143,.343,.078,.052,.003,steel,.007);
      for(const side of [-1,1]){
        rear(side*.051,-.096,.323,.013,.008,.035,ink,.002);
        rear(side*.051,-.092,.323,.011,.002,.031,edge,.001);
        for(let i=0;i<3;i++)rear(side*.048,-.155-i*.007,.341,.014,.003,.002,rubber,0);
      }
    }
    // The short frame ends at the moving rear plate. Only the rifle has
    // a shoulder stock. Leave the charging handle and paw stamp exposed.
    box(0,-.29,.218,.096,.176,.109,rubber,.016,-.18);
    if(short){
      moving.box(0,-.145,.34,.125,.098,.014,steel,.018);
      moving.box(0,-.144,.349,.092,.071,.007,ink,.012);
      for(const s of [-1,1]){
        moving.box(s*.045,-.087,.322,.033,.024,.04,ink,.005);
        moving.box(s*.045,-.085,.343,.011,.01,.003,trim,.002);
      }
      for(let i=0;i<5;i++)moving.box(0,-.082,.157+i*.012,.123,.019,.011,i%2?0xab906a:0xceae81,.004);
    }else{
      box(0,-.208,.36,.094,.078,.11,ink,.018);
      box(0,-.218,.457,.115,.127,.165,shell,.027);
      box(0,-.159,.427,.099,.03,.187,shade,.012);
      box(0,-.145,.435,.078,.009,.168,shell,.003);
      for(let i=0;i<3;i++){
        box(0,-.138,.403+i*.034,.065,.007,.016,shade,.002);
        box(0,-.134,.4+i*.034,.059,.003,.004,trim,.001);
      }
      box(0,-.19,.536,.103,.075,.015,ink,.012);
      for(const s of [-1,1])box(s*.042,-.092,.304,.017,.008,.038,steel,.002);
    }
    box(0,-.15,(front-.17)/2,.117,.108,-front-.17,shell,.017);
    box(0,-.185,(front-.17)/2,.125,.039,-front-.2,shade,.012);
    tube(0,-.153,(end+front)/2,.032,front-end+.04,ink);
    tube(0,-.153,end+.046,.046,.1,steel);
    for(let i=0;i<3;i++)tube(0,-.153,end+.02+i*.026,.047,.008,ink);
    tube(0,-.153,front,.06,.047,shade);
    box(0,-.102,(front+.236)/2,.074,.027,.236-front,ink,.006);
    for(let z=front+.023;z<.23;z+=.026)box(0,-.084,z,.08,.012,.016,steel,0);
    for(const side of [-1,1]){
      box(side*.073,-.149,.02,.016,.038,.32,shade,.005);
      box(side*.079,-.144,.033,.011,.017,.216,ink,.003);
      moving.box(side*.081,-.142,.058,.012,.01,.069,edge,.003);
      moving.box(side*.098,-.134,.088,.039,.026,.025,steel,.004);
      moving.box(side*.116,-.133,.088,.008,.027,.026,trim,.002);
      for(let i=0;i<(short?4:8);i++)box(side*.058,-.137,front+.049+i*.052,.011,.025,.033,ink,.004);
      rear(side*.055,-.144,.316,.012,.041,.025,trim,.002);
      const pin=short?moving.tube:tube;
      pin(side*.052,-.134,.345,.007,.008,steel,8);
      pin(side*.052,-.134,.349,.003,.003,ink,6);
    }
    if(short){
      mag.box(0,0,0,.102,.159,.119,rubber,.016,-.15);
      mag.box(0,-.078,.012,.11,.017,.122,steel,.005,-.15);
      for(let i=0;i<4;i++)moving.box(0,-.079,.243+i*.016,.114,.012,.009,steel,.002);
      box(0,-.185,-.415,.138,.112,.052,ink,.014);
      box(0,-.114,-.427,.126,.025,.029,trim,.005);
    }else{
      mag.box(0,0,0,.105,.247,.146,ink,.018,-.19);
      for(let i=0;i<3;i++)mag.box(0,.023-i*.035,.005,.11,.017,.148,steel,.004,-.19);
      moving.box(0,-.077,.168,.116,.025,.023,shade,.006);
      moving.box(0,-.065,.168,.106,.008,.02,trim,.002);
      box(0,-.151,-.61,.134,.123,.035,ink,.013);
    }
    // The opening is real geometry. Its origin stays on the camera optical axis.
    const w=short?.166:.191,h=short?.145:.157,r=short?.034:.024;
    function rim(width,height,hole,depth,z,c){
      const shape=new T.Shape(ring(width,height,r));
      shape.holes.push(new T.Path(ring(w-hole,h-hole,r*.8).reverse()));
      add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),0,0,z-depth/2,c);
    }
    rim(w,h,.034,.092,0,ink);
    rim(w+.004,h+.004,.019,.013,.043,short?steel:shade);
    rim(w-.004,h-.004,.026,.007,.051,0x282d2c);
    rim(w-.026,h-.026,.035,.006,.051,edge);
    for(const s of [-1,1]){
      box(s*(w*.5-.011),0,.055,.004,.048,.005,short?trim:shade,.001);
      box(s*.043,-.099,.107,.018,.003,.002,trim,0);
    }
    box(0,-.09,.004,.158,.045,.153,rubber,.008);
    box(0,-.084,.086,.145,.036,.036,steel,.005);
    box(0,-.084,.107,.117,.026,.009,ink,.004);
    for(let i=-1;i<=1;i++)box(.016*i,-.084,.112,.009,.005,.002,i<1?trim:shade,0);
    for(const side of [-1,1]){
      box(side*(w*.5+.004),-.024,0,.021,.059,.071,rubber,.005);
      tube(side*.061,-.085,.109,.005,.006,edge,8);
    }
    const lens=new T.Mesh(new T.ShapeGeometry(new T.Shape(ring(w-.027,h-.028,r*.8))),glass);
    lens.name='lens';lens.renderOrder=902;group.add(lens);
    // Tiny crew insignia on the rear cap.
    const badge=short?moving.ell:ell,plate=short?.354:.345;
    badge(0,-.149,plate,.015,.01,.002,trim);
    for(let i=-1;i<=1;i++)badge(i*.014,-.13+(.004*(1-Math.abs(i))),plate,.005,.006,.002,trim);
    mag.seal();moving.seal();seal();
    const left=new T.Group(),right=new T.Group();group.add(left,right);
    left.name='support';right.name='grip';
    const supportArm=gloveAndSleeve(left,true,short),gripArm=gloveAndSleeve(right,false,short);
    const spare=magazine.clone();spare.name='spare';group.add(spare);
    right.position.set(.026,short?-.252:-.269,.224);
    const flash=new T.Mesh(new T.OctahedronGeometry(.106),gleam);
    flash.name='muzzle';flash.position.set(0,-.15,end-.09);flash.renderOrder=903;group.add(flash);
    const rays=new T.Mesh(flash.geometry,gleam);
    rays.rotation.z=.72;rays.scale.set(1.65,1.47,.35);rays.renderOrder=903;flash.add(rays);
    return {group,left,right,supportArm,gripArm,flash,magazine,spare,action};
  }
  const models=[make(false),make(true)];
  root.add(plume);
  // Cases leave the port along the moving bolt, then travel independently.
  // Four slots cover the compact's 105 ms cadence through the full arc.
  const shell=new T.Group(),brass=batch(shell);
  shell.name='Hülse';
  brass.tube(0,0,0,.008,.043,0xeaad49,8);
  brass.tube(0,0,.023,.009,.003,0xffda81,8);
  brass.tube(0,0,-.022,.006,.001,0x432b15,8);
  brass.seal();
  const cases=Array.from({length:4},()=>{
    const prop=shell.clone();prop.visible=false;root.add(prop);
    return {prop,origin:new T.Vector3(),age:1,spin:0};
  });
  const surface=new T.Vector3(),handhold=new T.Vector3(),other=new T.Vector3();
  let stowed=0,stowedWeapon=-1,lastShot=0,extracted=0;
  const reset=()=>{
    root.visible=plume.visible=false;stowed=lastShot=extracted=0;
    for(const c of cases){c.prop.visible=false;c.age=1;}
  };
  reset();
  function ease(value,from,to){
    const t=clamp((value-from)/(to-from));
    return t*t*(3-2*t);
  }
  // The two envelopes have finite support. Even at 105 ms only one earlier
  // impulse can still be settling when the next one lifts the muzzle.
  function response(age,peak,end){
    if(age>=end)return 0;
    const u=age/peak;
    return 2.1*Math.exp(-.58*u)*Math.sin(.85*u)*(1-ease(age,end*.65,end));
  }
  function exchange(model,short,phase,empty,lift){
    const {magazine,spare,left,action}=model;
    const {release,seat,rack,grip}=reloadMarks;
    const y=short?-.245:-.27,z=short?-.185:-.116,depth=short?.25:.295;
    const take=ease(phase,release,.365),turn=ease(phase,.336,.52);
    const enter=ease(phase,.49,seat),store=ease(phase,seat,.788);
    const draw=1-ease(phase,.087,release),arc=Math.sin(PI*turn);
    // Both meshes share the same geometry. At lock the new magazine takes
    // over the seated role, while a partial magazine stays in the palm.
    const old=phase<seat?magazine:spare,fresh=phase<seat?spare:magazine;
    old.visible=phase<(empty?.5:.788);
    fresh.visible=phase>(empty?.265:.087);
    if(empty){
      const fall=clamp((phase-release)/.32);
      old.position.set(-.085*fall,y-.92*fall*fall,z+.085*fall);
      old.rotation.set(.42*fall,0,-.39*fall);
      const up=1-ease(phase,.265,seat);
      fresh.position.set(-.135*up,y-.73*up,z+.092*up);
      fresh.rotation.set(-.14*up,.22*up,.26*up);
    }else{
      // Turn the two magazines around one another below the well.
      const out=take-enter,span=.128,side=-.025*out,down=y-depth*out;
      old.position.set(side-span*turn-.12*store,down-.069*turn-.82*store,z+.097*arc+.08*store);
      fresh.position.set(side-span*(1-turn)-.12*draw,down-.069*(1-turn)-.82*draw,z-.097*arc+.08*draw);
      old.rotation.set(.093*take,-.22*arc,-.094*take);
      fresh.rotation.set(-.093*(1-enter),.22*arc,.094*(1-enter));
    }
    // Keep the moving palm on a local anchor of the magazine or bolt.
    const reach=ease(phase,.012,empty?release:.087)-ease(phase,empty?rack:.788,grip);
    const lever=empty?ease(phase,seat,.739)-ease(phase,rack,grip):0;
    const change=empty?ease(phase,release,.357):1-.5*(ease(phase,.131,release)+ease(phase,seat,.711));
    handhold.set(-.02,-.045,0).applyQuaternion(old.quaternion).add(old.position);
    other.set(-.02,-.045,0).applyQuaternion(fresh.quaternion).add(fresh.position);
    handhold.lerp(other,change);
    handhold.lerp(other.set(-.088,-.14,.084+action.position.z),lever);
    left.position.set(-.017,short?-.218:-.209,short?-.31:-.435).lerp(handhold,reach);
    left.rotation.set(.06+.18*reach-.13*lift,-.25*arc-.21*lever,-.09-.43*reach+.27*lever);
  }
  function update({stride=0,weapon=0,aim=0,shotAge=Infinity,previousShotAge=Infinity,
                   reload=0,empty=false,swap=0,moving=0,sprint=0,calm=false,dt=0,shots=0}){
    root.visible=true;
    const index=weapon===1?1:0,short=index===1,model=models[index];
    const {group,right,flash,action,supportArm,gripArm}=model;
    models[1-index].group.visible=false;group.visible=true;
    // On interruption lower the current pose before changing the model.
    if(swap&&index===stowedWeapon)reload=stowed;
    else {stowed=reload;stowedWeapon=index;}
    const ads=ease(aim,0,1),free=1-ads,walk=calm?0:moving*free;
    const run=calm?0:clamp(sprint)*free,drop=clamp(swap);
    const {seat,rack}=reloadMarks;
    const tilt=(ease(reload,0,.22)-ease(reload,rack,1))*(calm?.38:1);
    const peak=short?.021:.031,end=short?.195:.26;
    const rise=calm?0:response(shotAge,peak,end)+response(previousShotAge,peak,end);
    const back=calm?0:response(shotAge,peak*.67,end)+response(previousShotAge,peak*.67,end);
    // A rigid model, including its thickness. Fit the outer sight to the
    // shorter view dimension by changing eye relief, never the aspect ratio.
    const narrow=1-ease(camera.aspect,.46,.92),tan=Math.tan(camera.fov*PI/360);
    const span=Math.min(short?.184+.042*ads:.213+.057*ads,
      camera.aspect*(short?.257+.057*ads:.286+.074*ads));
    const eye=.052+(short?.17:.195)/(2*tan*span);
    const bob=walk*(.005+.005*run),swing=Math.sin(stride);
    group.position.set(free*((short?.166:.172)-.048*narrow)+swing*bob+(.044+.069*narrow)*tilt+.055*run,
      free*((short?-.199:-.184)-.05*narrow)-Math.cos(stride*2)*bob-eye*tan*1.15*drop
        +.07*tilt-.101*run+(short?.023:.007)*rise*free,
      -eye+(short?.016:.037)*back-.05*drop+.024*run-(.09+.097*narrow)*tilt);
    group.rotation.set(.105*free+(short?.096:.037)*rise*(.31+.69*free)-.24*drop+.023*tilt-.083*run,
      (short?.21:.17)*free+.395*tilt+.29*run,
      -.012*free-(.88-.17*narrow)*tilt-.16*run+swing*bob*.95-(short?.034:.012)*rise,'YXZ');
    // The compact slide locks open on its last round. The rifle needs an
    // actual pull. A tactical change leaves a chambered round undisturbed.
    const cycle=1-ease(shotAge,.014,short?.067:.094);
    const rackStroke=empty?(short?1-ease(reload,.765,rack):ease(reload,seat+.043,.76)-ease(reload,.76,rack)):0;
    action.position.z=(short?.049:.055)*Math.max(cycle,rackStroke);
    right.rotation.x=short?-.11*rise:.047*back;
    exchange(model,short,reload,empty,rise);
    inverse.copy(group.quaternion).invert();
    supportArm();gripArm();
    // Several physics ticks can precede one mobile frame. Always show the
    // first hot sample of a new shot, without extending later frames.
    const age=shots!==lastShot&&shotAge<.08?Math.min(.009,shotAge):shotAge;
    lastShot=shots;
    const flare=calm?0:1-ease(age,.012,short?.065:.091);
    surface.set(-.072,.036,.025).applyQuaternion(group.quaternion).add(group.position);
    reflection.value.set(surface.x,surface.y,surface.z,.43*flare);
    flash.visible=flare>0&&aim<.06&&!reload&&!drop;
    flash.scale.set(flare*.54,flare*.6,flare*1.08);
    gleam.opacity=.86*flare;
    plume.visible=!calm&&!drop&&!reload&&age<.31;
    if(plume.visible){
      plume.position.copy(flash.position).applyQuaternion(group.quaternion).add(group.position);
      plume.scale.setScalar((short?.65:.81)*(1+.5*ads));
      const u=plume.material.uniforms;
      u.age.value=age;u.focus.value=ads;u.seed.value=shots*2.4;u.compact.value=index;
    }
    for(const c of cases)c.age+=dt;
    if(!calm&&shots!==extracted&&shotAge>=.018&&shotAge<.1&&!drop){
      const c=cases[shots%cases.length];
      extracted=shots;c.age=shotAge-.018;c.spin=Math.sin(7*shots);
      c.origin.set(.104,-.124,.088+action.position.z).applyQuaternion(group.quaternion).add(group.position);
      c.prop.scale.z=short?.68:1;
    }
    for(const c of cases){
      const t=c.age;
      c.prop.visible=!calm&&t<.34;
      if(!c.prop.visible)continue;
      c.prop.position.copy(c.origin);
      c.prop.position.x+=t*(2.44+.21*c.spin);
      c.prop.position.y+=t*(1.92+.24*c.spin-9.2*t);
      c.prop.rotation.set(t*22,1+c.spin+t*12,t*24);
    }
  }
  return {update,reset};
};
