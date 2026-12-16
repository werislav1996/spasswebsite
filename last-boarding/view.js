// Airport props share immutable geometry across the HUD, dropped items and preview.
(() => {
'use strict';
const PI=Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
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
  function gloveAndSleeve(parent,left,short,paint){
    const {box,ell,add,seal}=batch(parent,paint);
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
  const cache=[];
  function design(id){
    if(cache[id])return cache[id];
    const short=id===1||id===5||id===6,tower=id===2||id===3,heavy=id===3;
    const {add,box,tube,ell,seal}=batch(),{shell,shade,trim}=window.boardingGear[id];
    const end=[-.91,-.61,-1.21,-1.32,-.98,-.655,-.475,-.94][id];
    const front=[-.68,-.435,-.755,-.86,-.63,-.48,-.34,-.67][id];
    // Stylised enamel shells. The colours and markings match the inventory.
    if(id===6){
      box(0,-.163,-.11,.143,.132,.584,shade,.029);
      box(0,-.128,-.106,.155,.088,.56,shell,.018);
      box(0,-.143,.175,.148,.105,.037,ink,.014);
      box(0,-.143,.195,.111,.058,.009,trim,.011);
      box(0,-.292,.083,.099,.218,.121,ink,.021,-.27);
      for(const side of [-1,1]){
        for(let i=0;i<5;i++)box(side*.077,-.133,.111-i*.033,.006,.051,.019,shade,.002,.24);
        box(side*.073,-.124,-.238,.012,.021,.148,trim,.005);
      }
    }else{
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
    }
    if(id===4){
      for(let i=0;i<4;i++)box(0,-.265-i*.037,-.123-i*i*.011,.121,.062,.17,shade,.015,.16+i*.17);
      for(const side of [-1,1]){
        box(.067*side,-.154,-.417,.021,.084,.31,0xc76d37,.009);
        for(let i=0;i<4;i++)box(.078*side,-.151,-.34-i*.052,.008,.027,.03,shade,.003);
      }
    }
    if(id===5){
      // Continuous curved side pods with a contrasting translucent-looking band.
      for(const side of [-1,1]){
        ell(.072*side,-.172,-.037,.032,.082,.392,shell);
        box(.094*side,-.154,-.015,.011,.017,.55,trim,.004);
        for(let i=0;i<5;i++)box(.102*side,-.18,.046-i*.045,.008,.032,.019,shade,.003,.4);
      }
      box(0,-.104,.25,.16,.055,.35,shell,.016);
      box(0,-.069,.25,.11,.022,.33,trim,.006);
    }
    if(id===7){
      for(const side of [-1,1]){
        box(side*.083,-.122,-.163,.027,.061,.466,shell,.01);
        for(let i=0;i<5;i++)box(side*.096,-.122,.01-.084*i,.005,.024,.024,ink,.001,.65);
        box(side*.062,.076,-.013,.044,.082,.031,shell,.009,.05,0,-side*.41);
        box(side*.062,.083,.009,.022,.047,.018,shade,.006,.05,0,-side*.41);
      }
    }
    if(tower){
      for(const side of [-1,1]){
        box(side*.074,-.157,-.4,.036,heavy?.128:.075,heavy?.957:.763,shell,.014);
        box(side*.095,-.14,-.43,.007,.016,heavy?.75:.61,trim,.002);
        for(let i=0;i<8;i++)box(side*.094,-.164,-.23-.066*i,.008,.041,.035,shade,.004,heavy?.45:0);
      }
      if(heavy){
        box(0,-.15,end+.04,.171,.123,.147,steel,.009);
        box(0,-.153,end+.003,.175,.086,.041,trim,.005);
        box(0,-.26,-.112,.153,.193,.223,shade,.015,-.073);
      }
    }
    if(id!==6){
      box(0,-.304,.135,.109,.238,.123,rubber,.011,-.285);
      box(0,-.412,.17,.115,.025,.128,shade,.005,-.285);
    }
    // An open sightline is centred on the camera origin throughout the blend.
    const w=[.191,.166,.224,.23,.185,.17,.146,.194][id],h=tower?w:(short?.136:.157),r=short?.034:.024;
    if(tower){
      for(const [z,radius,size,color] of [[-.21,.085,.013,ink],[-.188,.081,.012,trim],[.071,.098,.015,shade],[.084,.098,.009,trim],[.091,.09,.008,ink]]){
        add(new T.TorusGeometry(radius,size,6,32),0,0,z,color);
      }
      const wall=new T.CylinderGeometry(.109,.098,.295,32,1,true);
      add(wall,0,0,-.061,shade,PI/2);
      for(let i=0;i<24;i++){
        const a=i*PI/12;
        box(.11*Math.cos(a),.11*Math.sin(a),.037,.008,.013,.055,i%3?steel:trim,.002,0,0,a);
      }
      for(const side of [-1,1])box(side*.106,0,-.058,.048,.073,.07,ink,.009);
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
    box(0,-.09,.004,.158,.045,.153,rubber,.008);
    box(0,-.084,.086,.145,.036,.036,steel,.005);
    box(0,-.084,.107,.117,.026,.009,ink,.004);
    for(let i=-1;i<=1;i++)box(.016*i,-.084,.112,.009,.005,.002,i<1?trim:shade,0);
    for(const side of [-1,1]){
      const x=(id===5?.113:.09)*side;
      ell(x,-.15,.112,.005,.021,.026,trim);
      for(let k=-1;k<=1;k++)ell(x,-.119+(1-Math.abs(k))*.008,.112+k*.019,.005,.01,.009,trim);
    }
    const geo=seal();
    geo.computeBoundingBox();
    const center=geo.boundingBox.getCenter(new T.Vector3());
    return cache[id]={geo,center,tower,heavy,short,w,h,end};
  }
  const enamel=new T.MeshPhongMaterial({vertexColors:true,specular:0x697377,shininess:38});
  function prop(id){
    const data=design(id),g=new T.Group(),body=new T.Mesh(data.geo,enamel);
    body.position.copy(data.center).multiplyScalar(-1);g.add(body);return g;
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
  return {design,prop,gloveAndSleeve,tag};

}
let pieces;
function parts(T){return pieces||(pieces=createParts(T));}
window.createGearProp=(T,id)=>parts(T).prop(id);
window.createTerminalView=function createTerminalView(T,scene,camera){
  const {design,gloveAndSleeve,tag}=parts(T);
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
  // Only the active model is attached to the scene. Spare hands share geometry.
  const structure=new T.Group();root.add(structure);
  const body=new T.Mesh(new T.BufferGeometry(),paint);structure.add(body);body.renderOrder=901;
  const lens=new T.Mesh(new T.PlaneGeometry(1,1),glass);
  lens.renderOrder=902;structure.add(lens);
  const flash=new T.Mesh(new T.OctahedronGeometry(.056),gleam);flash.renderOrder=903;structure.add(flash);
  const left=new T.Group(),right=new T.Group();structure.add(left,right);
  gloveAndSleeve(left,true,false,paint);gloveAndSleeve(right,false,false,paint);
  const stripe=foreground(new T.MeshBasicMaterial({color:0xffcd56}));
  const pulse=new T.Mesh(new T.BoxGeometry(.052,.006,.005),stripe);
  pulse.renderOrder=902;structure.add(pulse);
  const charm=tag(structure,paint);
  let current=-1,model=null,pendulum=0,velocity=0,lowering=0,carry=0,tiltSide=0;
  function equip(id){
    if(current===id)return;
    current=id;model=design(id);body.geometry=model.geo;
    lens.scale.set(model.w-.027,model.h-.03,1);
    lens.position.z=model.tower?.055:0;
    pulse.position.set(0,model.tower?-.119:-.084,model.tower?.137:.115);
    stripe.color.setHex(window.boardingGear[id].trim);
    charm.position.set(-model.w*.5-.025,-.026,.03);
    pendulum=velocity=0;
    flash.position.set(0,-.15,model.end-.041);
  }
  function reset(){root.visible=false;lowering=carry=tiltSide=0;}
  reset();
  function update({dt=.016,time=0,weapon=0,aim=0,kick=0,reload=0,swap=0,moving=0,sprint=0,calm=false,stridePhase=0,lean=0,interaction=0,landing=0,feel,motion=1}){
    equip(weapon);
    root.visible=true;
    const {short,heavy,tower}=model;
    const spring=1-Math.exp(-dt*13/feel.weight);
    lowering+=(clamp(interaction*4)-lowering)*spring;
    carry+=(sprint-carry)*spring;
    tiltSide+=(lean-tiltSide)*spring;
    const ads=clamp(aim),free=1-ads,cycle=stridePhase+.16*Math.sin(stridePhase*2)+.07*weapon,walk=calm?0:moving*free;
    const run=calm?0:carry*free,bump=calm?0:clamp(kick),drop=clamp(swap);
    const phase=clamp(reload),smooth=t=>t*t*(3-2*t);
    const load=smooth(clamp(phase/.29))*smooth(clamp((1-phase)/.38)),tilt=load*(calm?.21:1);
    const scale=Math.tan(camera.fov*PI/360)/.666;
    const width=Math.min(1,Math.max(.67+.11*ads,camera.aspect*1.18));
    root.scale.set(scale*width,scale,1);
    const bob=walk*(tower?.004:short?.006:.005),swing=Math.sin(cycle);
    const reach=weapon===6?.166:tower?.524:short?.308:.427;
    const travel=calm?0:load*Math.sin(PI*phase*2);
    const push=bump*bump*(heavy?.032:tower?.026:short?.014:.02);
    const settle=(calm?0:Math.sin(time*2.1)*.0018)*free;
    const compact=weapon===6||weapon===5;
    structure.position.set(free*(tower?.166:short?.148:.144)+swing*bob+.065*tilt+.065*run,
      free*(tower?-.19:short?-.176:-.167)-Math.cos(cycle*2)*bob-.32*drop-.065*load-.104*run+push*.43*free+settle,
      -.618+.073*ads-.145*Math.max(0,1-camera.aspect)*ads+push-.05*drop+.024*run);
    structure.rotation.set(.105*free+1.3*push*free-.24*drop+.094*tilt-.083*run,
      (short?.207:tower?.129:.153)*free-.073*tilt+.29*run,
      -.012*free+(compact?.235:tower?.42:.33)*tilt-.16*run+swing*bob*.95+.053*travel,'YXZ');
    left.position.set(-.014-.064*load-.027*travel,-.209-.18*load+.038*travel,-reach+load*(reach-.109));
    left.rotation.set(.21*travel,.19*travel,-.4*tilt);
    right.position.set(.029,-.259-.022*load,weapon===6?.09:.175);
    right.rotation.z=-.08*tilt;
    if(!calm){
      const weight=feel.weight;
      const lift=Math.sin(phase*PI*2)*tilt;
      const swingIn=smooth(clamp((phase-.08)/.32))*smooth(clamp((.94-phase)/.33));
      left.position.y-=swingIn*(.047+.016*weight)+.032*lift+.25*lowering;
      left.position.x-=.028*lift+.019*drop;
      left.rotation.x+=.16*lift-.09*drop;
      left.rotation.y+=.24*swingIn;
      right.rotation.z+=.048*lift;
      structure.position.x+=feel.x;
      structure.position.y+=feel.y+.015*feel.shock;
      structure.rotation.y+=feel.x*.62;
      structure.rotation.z+=feel.roll*2.1-.043*feel.shock;
      structure.rotation.x+=feel.y*.81;
      const drag=free*weight;
      structure.position.x+=motion*weight*(tiltSide*.012+.012*run*Math.cos(cycle));
      structure.position.y-=drag*(.17*lowering+.032*landing+.016*run*Math.cos(2*cycle));
      structure.rotation.x-=drag*(lowering*.21+landing*.046);
      structure.rotation.z+=drag*(.035*tiltSide+Math.cos(cycle)*run*.032);
      left.rotation.z+=.045*walk*Math.sin(cycle+.21);
      right.rotation.z+=.031*run*Math.cos(cycle+.44);
    }
    const tick=clamp(dt*24)/24;
    const drive=swing*walk*.32+tilt*.55+push*6-drop*.42;
    velocity+=((drive-pendulum)*108-velocity*8)*tick;
    pendulum+=velocity*tick;
    charm.rotation.set(calm?0:.14*Math.sin(cycle*.33)*walk,.24,calm?0:pendulum);
    charm.visible=free>.18;
    flash.visible=!calm&&bump>.7&&ads<.06&&!load&&!drop;
    flash.scale.set(bump,bump*.73,bump*1.96);
    gleam.opacity=.72*bump;
    pulse.scale.x=reload?Math.max(.04,reload):1;
    stripe.opacity=calm?1:.62+.25*Math.sin(time*3)+bump*.12;
  }
  return {update,reset};
};
})();
