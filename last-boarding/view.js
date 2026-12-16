// A camera-local, stylised prop for the Terminal mission. Static details are
// assembled into one coloured mesh per animated part, with no external assets.
window.createTerminalView=function createTerminalView(T,scene,camera){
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
  const depthShader=paint.onBeforeCompile;
  paint.onBeforeCompile=shader=>{
    depthShader(shader);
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
  const gleam=foreground(new T.MeshBasicMaterial({color:0xffdf79,depthWrite:false,blending:T.AdditiveBlending}));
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
  function gloveAndSleeve(parent,left,short){
    const {box,ell,add,seal}=batch(parent);
    const sign=left?-1:1;
    const cuff=new T.Vector3(sign*.072,-.052,.13);
    const elbow=new T.Vector3(sign*(left?.59:.39),-.45,left?.81:.35);
    const axis=elbow.clone().sub(cuff),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize());
    const link=(a,b,r0,r1,c)=>{
      const g=new T.CylinderGeometry(r1,r0,(b-a)*axis.length(),12).applyQuaternion(q);
      const mid=cuff.clone().lerp(elbow,(a+b)/2);add(g,mid.x,mid.y,mid.z,c);
    };
    const cloth=short?0x4b555c:0x977c53;
    link(-.05,.15,.076,.091,rubber);link(.07,1,.091,.125,cloth);
    for(let i=0;i<6;i++){
      const a=.083+i*.091,r=.094+i*.003;
      link(a,a+.021,r,r+.005,i%2?cloth:short?0x384146:0x7b6446);
      link(a+.021,a+.054,r+.005,r-.001,cloth);
    }
    link(.015,.061,.088,.089,glove);link(.023,.031,.09,.09,seam);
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
  }
  function make(short){
    const group=new T.Group();root.add(group);
    const {add,box,tube,ell,seal}=batch(group),shell=short?0x434e59:0xbc9662,
      shade=short?0x29313c:0x846641,trim=short?0x89bdc3:0xe1be86;
    const end=short?-.61:-.91,front=short?-.435:-.68;
    // Distinct angular silhouettes, inset panels, stepped trim and paw badges.
    box(0,-.193,.003,short?.147:.135,.177,.495,shade,.022);
    box(0,-.157,.018,.151,.099,.478,shell,.016);
    box(0,-.141,.269,.157,.125,.107,shade,.024);
    box(0,-.147,.315,.139,.116,.051,shell,.018);
    box(0,-.155,.36,.122,.101,.11,ink,.024);
    box(0,-.179,.457,.135,.139,.165,short?rubber:shell,.03);
    box(0,-.121,.427,.099,.03,.187,short?steel:shade,.012);
    box(0,-.107,.435,.078,.009,.168,short?rubber:shell,.003);
    for(let i=0;i<3;i++){
      box(0,-.1,.403+i*.034,.065,.007,.016,short?steel:shade,.002);
      box(0,-.096,.4+i*.034,.059,.003,.004,short?edge:trim,.001);
    }
    for(const s of [-1,1]){
      box(s*.055,-.111,.424,.009,.01,.145,short?steel:shade,.003);
      box(s*.042,-.092,.304,.017,.008,.038,steel,.002);
    }
    box(0,-.142,.536,.103,.075,.015,ink,.012);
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
      box(side*.081,-.142,.092,.012,.01,.069,edge,.003);
      for(let i=0;i<(short?4:8);i++)box(side*.058,-.137,front+.049+i*.052,.011,.025,.033,ink,.004);
      box(side*.055,-.144,.316,.012,.041,.025,trim,.002);
      tube(side*.052,-.134,.345,.007,.008,steel,8);
      tube(side*.052,-.134,.349,.003,.003,ink,6);
    }
    if(short){
      box(0,-.234,-.193,.102,.159,.119,rubber,.016,-.15);
      box(0,-.185,-.415,.138,.112,.052,ink,.014);
      box(0,-.114,-.427,.126,.025,.029,trim,.005);
    }else{
      box(0,-.26,-.116,.105,.247,.146,ink,.018,-.19);
      for(let i=0;i<3;i++)box(0,-.237-i*.035,-.111,.11,.017,.148,steel,.004,-.19);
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
    rim(w+.004,h+.004,.019,.013,.043,short?steel:0x625d50);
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
    const lens=new T.Mesh(new T.PlaneGeometry(w-.026,h-.028),glass);
    lens.renderOrder=902;group.add(lens);
    // Tiny crew insignia on the rear cap.
    ell(0,-.147,.345,.013,.009,.002,trim);
    for(let i=-1;i<=1;i++)ell(i*.012,-.13+(.004*(1-Math.abs(i))),.345,.004,.005,.002,trim);
    seal();
    const left=new T.Group(),right=new T.Group();group.add(left,right);
    gloveAndSleeve(left,true,short);gloveAndSleeve(right,false,short);
    right.position.set(.029,-.259,.213);
    const flash=new T.Mesh(new T.OctahedronGeometry(.056),gleam);
    flash.position.set(0,-.15,end-.041);flash.renderOrder=903;group.add(flash);
    return {group,left,flash};
  }
  const models=[make(false),make(true)];
  const reset=()=>{root.visible=false;};
  reset();
  function update({time=0,weapon=0,aim=0,kick=0,reload=0,swap=0,moving=0,sprint=0,calm=false}){
    root.visible=true;
    const index=weapon===1?1:0,short=index===1;
    const {group,left,flash}=models[index];
    models[1-index].group.visible=false;group.visible=true;
    const ads=clamp(aim),free=1-ads,cycle=time*10.3,walk=calm?0:moving*free;
    const run=clamp(sprint)*free,bump=calm?0:clamp(kick),drop=clamp(swap);
    const load=Math.sin(clamp(reload)*PI),tilt=load*(calm?.35:1);
    const scale=Math.tan(camera.fov*PI/360)/.666;
    const width=Math.min(1,Math.max(.67+.11*ads,camera.aspect*1.18));
    root.scale.set(scale*width,scale,1);
    const bob=walk*(.005+.005*run),swing=Math.sin(cycle);
    group.position.set(free*(short?.148:.144)+swing*bob+.065*tilt+.065*run,
      free*(short?-.181:-.165)-Math.cos(cycle*2)*bob-.32*drop-.078*load-.104*run+.009*bump*free,
      -.618+.073*ads-.145*Math.max(0,1-camera.aspect)*ads+.018*bump-.05*drop+.024*run);
    group.rotation.set(.105*free+.029*bump*free-.24*drop+.094*tilt-.083*run,
      (short?.207:.153)*free-.073*tilt+.29*run,
      -.012*free+.36*tilt-.16*run+swing*bob*.95,'YXZ');
    left.position.set(-.014-.064*load,-.209-.205*load,(short?-.31:-.435)+load*(short?.21:.34));
    left.rotation.z=-.4*tilt;
    flash.visible=!calm&&bump>.62&&ads<.06&&!load&&!drop;
    flash.scale.set(bump,bump*.73,bump*1.96);
    gleam.opacity=.72*bump;
  }
  return {update,reset};
};
