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
  // The firing index has its own distal joint. Its pad follows the curved shoe,
  // even while the wrist tilts. All segments of a glove still share a draw.
  function fingers(parent,sign,paint){
    const joint=batch();
    joint.ell(0,.023,0,.020,.033,.019,rubber);
    joint.ell(0,.026,0,.0205,.030,.018,glove);
    joint.box(sign*.013,.026,0,.019,.029,.029,olive,.005);
    joint.box(sign*.019,.032,0,.008,.004,.023,seam,.001);
    joint.box(sign*.02,.015,0,.006,.007,.025,0x21251f,.001);
    const points=new T.InstancedMesh(joint.seal(),paint,sign>0?11:10);
    points.name=sign>0?'Abzugsfinger und Griff':'Stützfinger';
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
    const up=new T.Vector3(0,1,0),tip=new T.Vector3(),bend=new T.Vector3(),mid=new T.Vector3();
    const inv=new T.Quaternion();
    function link(index,to){
      offset.subVectors(to,at);
      const span=offset.length();
      if(span>.00001)q.setFromUnitVectors(up,offset.divideScalar(span));
      matrix.compose(at,q,scale.set(.87,span/.045,.87));
      points.setMatrixAt(index,matrix);
      at.copy(to);
    }
    return (open,ripple,thumb,contact,release=0)=>{
      for(let i=0;i<4;i++){
        const amount=clamp(open+(i-1.5)*ripple),curve=1-amount;
        const fan=(i-1.8)*(.065+.19*amount);
        at.set(sign*(.064+.005*Math.sin(i)),.002,-.069+i*.037);
        if(!i&&sign>0){
          // Curl back onto the firing grip when this hand works the lever.
          // Both pivots are kept on the outer side of the trigger guard.
          inv.copy(parent.quaternion).invert();
          if(contact)tip.copy(contact).sub(parent.position).applyQuaternion(inv);
          else tip.set(-.026,.059,-.067);
          mid.set(-.026,.059,-.067);
          tip.lerp(mid,release);
          at.set(.053,.017,-.077);
          bend.set(.044,.061,-.111).lerp(mid.set(.059,.052,-.074),release);
          link(0,bend);
          mid.lerpVectors(at,tip,.53);
          mid.y+=.013*(1-release);
          mid.z-=.009*(1-release);
          link(1,mid);link(10,tip);
          continue;
        }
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
  // Stable gear IDs. Breath amplitude, seconds per relaxed breath, exchange
  // cant, shift towards centre and support-hand offset along the fore-end (mm).
  // The timings of the latch, shell feeds and seat remain on the audio clock.
  const gestures=[
    [1.00,3.18,.97, .053,  0], // TED-AR
    [1.07,2.96,.92, .034,  0], // MIAU-7
    [ .68,3.76,.73, .072, -9], // TED-VENTION
    [ .61,3.95,.64, .081,-12], // BARRETTED
    [ .96,3.42,1.12,.061, 12], // CAT-47
    [1.02,3.06,.79, .031,  7], // PAW-90
    [1.19,2.84,.78, .057,  0], // TED-45
    [ .92,3.17,.89, .05,  -5], // GOLDEN TED
    [1.13,2.88,.84, .049,  0], // SAMT-9
    [ .88,3.44,.92, .065,  0], // DONNERPFOTE
    [ .90,3.53,1.09,.074, -8], // KATER 12
    [ .64,3.83,.85, .071,-18], // ATLAS B7
    [ .59,3.93,1.02,.085,-16], // FELIX MAX
    [1.08,2.99,.91, .043,  6], // LYNX 3
    [ .93,3.23,.95, .068,  0], // DESERT EAGLE
    [ .97,3.22,.94, .055, -7], // AERO-C
    [ .86,3.28,.72, .039, 11], // FÉLIN F1
    [ .82,3.49,.88, .058, -8], // GATE-16
    [ .79,3.58,1.04,.068,-12], // FALKE
    [ .93,3.34,.75, .041,  8], // TATZE-21
    [1.03,3.13,1.01,.05,   3], // UMPF-45
    [1.24,2.67,.87, .035,  6], // MINI MIEZ
    [ .65,3.87,.63, .057,  7], // WACHT-2K
    [ .76,3.67,.81, .064, 10], // MOND-21
    [ .72,3.65,.76, .045,  0], // AUGE H
    [ .69,3.79,.82, .078,-14], // MOGGI 4
    [ .91,3.36,.83, .062, 12], // MURR-14
    [1.01,3.31,.96, .069,  9], // WESTERN 87
    [1.17,2.79,.85, .049,  0]  // GLÖCKLI
  ].map(([breath,period,cant,centre,support])=>({breath,period,cant,centre,support:support*.001}));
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
  // Eye relief, hip depth, fore-end lift and roll by class. The eye is
  // measured from the back face of the fitted sight.
  const mounts={
    ar:      {eye:.486,hip:.687,lift:.036,roll:.048},
    smg:     {eye:.446,hip:.626,lift:.029,roll:.065},
    sniper:  {eye:.533,hip:.743,lift:.041,roll:.038},
    lmg:     {eye:.542,hip:.728,lift:.046,roll:.078},
    shotgun: {eye:.498,hip:.696,lift:.038,roll:.057},
    pistol:  {eye:.413,hip:.712,lift:.021,roll:.086}
  };
  // Drawing units from foundry.js. Rail Y, rear Z, eye correction and
  // front seat Y. Raised carry handles and the PAW bridge clear the feed.
  const stations=[
    [-74,132,-7,-94], [-74,92,-8,-89], [-52,127,-23,-116], [-74,139,17,-105],
    [-78,89,11,-84], [-25,82,9,-25], [-88,125,-9,-88], [-74,141,8,-81],
    [-92,143,6,-94], [-78,81,9,-99], [-30,121,-7,-108], [-79,116,12,-123],
    [-78,81,4,-113], [-74,114,6,-74], [-96,157,28,-98], [-74,135,15,-113],
    [-31,111,-15,-102], [-22,119,20,-77], [-78,83,21,-92], [-74,89,-12,-130],
    [-74,106,16,-93], [-74,84,-21,-94], [-52,122,-18,-83], [-52,119,9,-108],
    [-35,94,-13,-109], [-60,124,2,-122], [-74,116,-4,-122], [-78,83,11,-120],
    [-95,120,-14,-95]
  ];
  function glassFrame(d,optic){
    const {id,short,shade,trim,pistol,tower}=d,key=id+optic;
    if(optics.has(key))return optics.get(key);
    const {box,add,tube,seal}=batch();
    const scope=optic==='acog',open=optic==='iron',holo=optic==='holo';
    const stance=mounts[d.kind],[rail,back,correction,nose]=stations[id];
    const deck=rail*.001,rear=back*.001-(open?0:scope?.018:.033);
    const eye=stance.eye+correction*.001+(scope?tower?-.063:.034:holo?.012:open?.018:0);
    const radius=scope?(tower?.09:pistol?.052:.067):pistol?.043:short?.05:.055;
    const w=holo?(pistol?.132:short?.162:.177):2*radius;
    const h=holo?(pistol?.083:short?.101:.112):2*radius;
    const mount=open?(pistol?.0395:.071):h*.5+(pistol?.018:.024);
    const axis=deck+mount;
    const post=id===5?-.147:d.front+(pistol?.005:.034);
    const front=open?post:rear-(scope?(tower?.268:pistol?.113:.151):holo?.044:.038);
    const length=rear-front;
    // Coordinates inside the mesh are relative to its sight line. The rear
    // and front stations also drive the resting pose and the lens placement.
    const baseY=-mount;
    const foot=(z,depth,top,width)=>{
      const height=mount+top+.005;
      box(0,baseY+height*.5-.005,z,width,height,depth,rubber,.004);
      box(0,baseY+.002,z,width+.009,.009,depth+.006,ink,.002);
      box(0,baseY+.009,z+depth*.5,width*.8,.004,.004,steel,.001);
    };
    if(open){
      // Equal clearances on each side of the blade, as seen from the eye.
      const blade=pistol?.015:.019,slot=blade*eye/(eye+length)+(pistol?.012:.014);
      const cheek=pistol?.027:.033,depth=pistol?.035:.041;
      foot(rear-depth/2,depth,-(pistol?.023:.032),2*cheek+slot+.004);
      for(const sign of [-1,1]){
        const x=sign*(slot+cheek)*.5;
        box(x,-mount*.36,rear-depth*.5,cheek,mount*.72,depth,ink,.003);
        box(x,-.010,rear+.0004,.010,.005,.002,0xe0d7b7,.001);
      }
      if(!pistol){
        const bottom=nose*.001-axis-.006;
        box(0,(bottom-.043)/2,front,.049,-bottom-.043,.046,shade,.004);
        box(0,-.046,front,.085,.014,.029,rubber,.003);
        for(const side of [-1,1])box(side*.039,-.028,front,.007,.045,.018,steel,.002,0,0,-side*.14);
      }
      if(id!==14)frontPost(box,front,blade,pistol,shade);
    }else if(holo){
      // The inner lining covers the cut edge of the alloy bezel.
      const rim=(width,height,border,depth,z,c)=>{
        const shape=new T.Shape(ring(width,height,.013));
        shape.holes.push(new T.Path(ring(width-2*border,height-2*border,.008).reverse()));
        add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),0,0,z-depth/2,c);
      };
      rim(w,h,.008,length,(rear+front)/2,ink);
      rim(w+.004,h+.004,.004,.008,rear-.004,steel);
      rim(w-.012,h-.012,.004,.006,rear-.001,rubber);
      for(const side of [-1,1]){
        box(side*(w*.5+.004),-.021,rear-.024,.016,.049,.043,shade,.004);
        box(side*(w*.5+.004),-.021,rear-.001,.007,.018,.002,trim,.001);
      }
      foot(rear-.027,.072,-h*.5+.005,pistol?.082:.109);
    }else{
      // A continuous dark lining. Its far edge expands with perspective,
      // leaving one slender circular lip even on the short combat scope.
      const lip=scope?.008:.0045,forward=radius*(1+length/eye)-lip*.64;
      const profile=[[0,forward-radius-lip],[0,forward-radius+lip*.7],[length,lip],
        [length,-lip],[0,forward-radius-lip]].map(([z,r])=>new T.Vector2(radius+r,z));
      add(new T.LatheGeometry(profile,48),0,0,front,shade,PI/2);
      const rim=(z,r,t,c)=>add(new T.TorusGeometry(r,t,8,48),0,0,z,c);
      rim(rear,radius,lip,ink);
      rim(rear+lip*.65,radius+lip*.61,.00135,edge);
      rim(front,forward,lip*.7,ink);
      if(scope){
        // Machined collars break up the bell and seat the adjustment drum.
        for(const [t,c] of [[.08,steel],[.13,ink],[.59,ink],[.63,edge],[.84,rubber]]){
          rim(front+length*t,forward+(radius-forward)*t+lip*.68,c===edge?.0016:.004,c);
        }
        const turret=radius+.41*(forward-radius);
        add(new T.CylinderGeometry(.023,.027,.023,16),0,turret+.009,rear-.41*length,ink);
        add(new T.CylinderGeometry(.025,.025,.006,16),0,turret+.019,rear-.41*length,steel);
        for(let i=0;i<24;i++){
          const a=i*PI/12,r=radius+lip;
          box(r*Math.cos(a),r*Math.sin(a),rear-.028,.006,.009,.036,i%4?rubber:steel,.001,0,0,a);
        }
        for(const side of [-1,1])box(side*(radius+.013),0,rear-.069,.027,.042,.036,ink,.005);
      }else{
        // Clamp and indexed windage dial, entirely outside the clear aperture.
        rim(rear-.009,radius+.004,.0026,steel);
        for(const side of [-1,1]){
          const x=side*(radius-.005);
          box(x,-.031,rear-.023,.017,.027,.039,rubber,.003);
          tube(x,-.031,rear-.002,.005,.004,edge,8);
          box(x,-.031,rear+.0005,.006,.0016,.001,ink,0,0,0,side*.53);
        }
        const x=-radius-.009,z=rear-.019;
        add(new T.CylinderGeometry(.016,.016,.021,16),x,0,z,steel,0,0,PI/2);
        for(let i=0;i<10;i++){
          const a=i*PI/5;
          box(x,.016*Math.cos(a),z+.016*Math.sin(a),.018,.003,.003,i===0?trim:rubber,0,a);
        }
      }
      foot(rear-(scope?.067:.025),scope?.123:.065,-radius+.008,pistol?.074:.091);
    }
    const frame={w,h,scope,open,geo:seal(),axis,rear,front,eye,stance};
    optics.set(key,frame);return frame;
  }
  function frontPost(box,z,blade,pistol,shade){
    box(0,pistol?-.032:-.039,z,blade*1.48,pistol?.029:.037,.026,shade,.003);
    box(0,-.013,z,blade,.026,.019,ink,.001);
    box(0,-.006,z+.01,blade*.59,.007,.002,0xf0cf80,.0005);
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
    }else if(type==='trigger'){
      // Model in pivot space. The contact used by the finger is on the
      // concave front face, not at the centre of the trigger guard.
      box(0,-.014,.004,.02,.033,.015,steel,.003,-.27);
      box(0,-.038,.006,.019,.024,.014,trim,.003,.29);
      box(0,-.05,-.002,.019,.011,.021,shade,.003,.28);
    }else if(type==='belt'){
      // A separate run of linked rounds travels across the side tray.
      // The outer links hang clear of the lid and curl back into the box.
      const path=[[28,0],[51,0],[74,0],[97,0],[120,0],[143,3],[162,15],
        [174,34],[177,57],[172,79],[157,96],[135,103],[112,104],[89,103]];
      for(let j=0;j<path.length;j++){
        const x=-path[j][0]*.001,y=-path[j][1]*.001;
        tube(x,y,0,.0105,.102,0xb98140,10);
        tube(x,y,.047,.0115,.007,trim,10);
        tube(x,y,-.056,.0065,.023,0xd7a564,8);
        box(x,y,.017,.024,.026,.012,steel,.002);
      }
    }else if(type==='lid'){
      // Side feed, hinged at the front edge of the tray. The fixed
      // sight rail stays clear throughout the rotation.
      box(-.092,0,.106,.067,.017,.212,shade,.003);
      for(let i=0;i<5;i++)box(-.092,.011,.042+i*.029,.061,.012,.016,steel,.002);
      box(-.092,.002,.202,.074,.029,.02,ink,.004);
      box(-.092,.008,.197,.057,.028,.007,trim,.001);
    }else if(type==='shell'){
      tube(0,0,0,.025,.111,d.id===27?0xcb8342:0xb22f1c,16);
      tube(0,0,.048,.026,.024,0xebbf65,16);
      tube(0,0,.061,.029,.006,0xf1ce7c,16);
      tube(0,0,.065,.011,.003,steel,12);
    }else if(type==='post')frontPost(box,d.front+.005,.015,true,shade);
    else if(type==='latch'||type==='handle')action(piece,d,type==='handle');
    else magazine(piece,d,type==='wide');
    const geo=seal();accessories.set(key,geo);return geo;
  }
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  // The carrier travels on its rails. Opening the lever and unlocking the
  // bolt are separate gestures that start before extraction.
  function strokeAt(id,elapsed){
    const gun=window.boardingGear[id];
    const f=elapsed/gun.handling.cycle;
    if(gun.manual){
      const start=id===2?.245:id===9?.18:.16;
      return smooth((f-start)/(.44-start))*smooth((.82-f)/.245);
    }
    const peak=gun.kind==='lmg'?.285:gun.kind==='pistol'?.25:.235;
    return (.12+.88*smooth(f/peak))*smooth((1-f)/(gun.kind==='lmg'?.47:.51));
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
    place(d.geo).material=coating.material;
    const sight=place(frame.geo,frame.axis);sight.name='Visierung';
    sight.userData.rear=frame.rear;sight.userData.front=frame.front;
    if(mods.laser)place(module(d,'laser'));
    if(mods.silenced)place(module(d,'silenced')).name='Schalldämpfer';
    if(mods.grip)place(module(d,'grip'));
    if(id===14&&frame.open)place(module(d,'post'),frame.axis).name='Festes Korn';
    const sy=d.packY;
    const pack=place(module(d,mods.extended?'wide':'pack'),sy,d.anchor);
    const tubeFeed=d.mag==='tube';
    const spare=place(tubeFeed?module(d,'shell'):pack.geometry,sy,d.anchor);
    pack.name='Magazin A';spare.name='Magazin B';
    if(tubeFeed)spare.name='Ladepatrone';
    const lid=['belt','pouch','pan'].includes(d.mag)?place(module(d,'lid'),-.098,d.anchor-.106):null;
    if(lid)lid.name='Gurtdeckel';
    const belt=lid?place(module(d,'belt'),-.128,d.anchor):null;
    if(belt)belt.name='Gurtzuführung';
    const trigger=place(module(d,'trigger'),-.192,id===5?.042:.009);
    trigger.name='Abzug';
    let activePack=pack;
    const latch=place(module(d,'latch'));
    latch.name='Verschluss';
    const handle=id===2||id===27?place(module(d,'handle')):null;
    if(handle)handle.name=id===2?'Kammerstängel':'Unterhebel';
    if(d.pistol)latch.material=coating.material;
    const bounds=new T.Box3().setFromObject(group);
    if(centered)bounds.getCenter(origin).negate();
    const data=group.userData,axis=new T.Euler(),turnPose=new T.Quaternion();
    data.size=bounds.getSize(new T.Vector3());
    const muzzleZ=d.end-(mods.silenced?suppressorLength(d)+.0195:.003);
    data.muzzle=new T.Vector3(0,-.15,muzzleZ).add(origin);
    data.port=d.port.clone().add(origin);
    const gripPoint=data.gripPoint=new T.Vector3(),triggerPoint=data.triggerPoint=new T.Vector3();
    const pose=gestures[id],holdOpen=[0,3,7,15,17,18,20,23].includes(id);
    data.gesture=pose;
    const lidGrip=data.lidGrip=lid?new T.Vector3():null;
    data.animate=({reload=0,empty=false,inspect=0,kick=0,shotTime,locked=false,rounds=3,calm=false}={})=>{
      const outgoing=reload<.436;
      const lift=outgoing?smooth((reload-.204)/.149):smooth((.65-reload)/.15);
      const handoff=outgoing?smooth((reload-.346)/.09):smooth((.519-reload)/.083);
      const check=smooth(inspect/.26)*smooth((1-inspect)/.235);
      const rackAt=lid?.782:.725;
      const slide=(d.pistol&&(locked||empty)||locked&&holdOpen)?smooth((.866-reload)/.052):
        empty?smooth((reload-rackAt)/(.816-rackAt))*smooth((.899-reload)/.069):0;
      const bounce=reload>.65&&reload<.706?Math.sin(PI*(reload-.65)/.056):0;
      // Clear the well before turning. The removed and replacement packs
      // share the same off-screen hand position at the changeover.
      const loose=smooth((lift-.4)/.6),swirl=Math.sin(reload*PI*2)*loose;
      const turn=loose*(style.arc+.047)*pose.cant,offset=lift*style.lift;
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
      activePack.position.x-=turn*(1+side*.17+(d.pistol?.33:0));
      activePack.position.y+=.009*bounce-offset;
      activePack.position.z+=loose*((d.smg?.032:-.055)+side*.053)+swirl*style.lean*.16;
      activePack.rotation.set(loose*(style.pitch+side*.16),turn*1.29+swirl*.18,
        -turn*1.5+swirl*style.roll*.42+side*loose*.115);
      if(d.mag==='heel'){
        activePack.position.y-=.054*lift;
        activePack.position.z+=lift*(id===8?.087:.061);
        activePack.rotation.x-=loose*.25;
      }else if(d.mag==='top'){
        // The PAW-90 exits sideways under its fixed bridge. Only lift
        // and turn once the long front cap has cleared the sight.
        const draw=smooth(lift/.52),clear=smooth((lift-.5)/.5);
        activePack.position.set(-.192*draw-.119*clear,sy+.088*clear-.002*bounce,
          d.anchor+(.018+side*.038)*clear).add(origin);
        activePack.rotation.set((.14+side*.058)*clear,.17*clear,-.23*clear);
      }else if(d.bull){
        activePack.position.x-=loose*.091;
        activePack.rotation.y-=loose*.44;
      }else if(tubeFeed){
        // One visible cartridge per actual feed, including extended tubes.
        const f=clamp((reload-.18)/.5)*rounds;
        const u=f-Math.floor(f),away=smooth((u-.83)/.17),push=smooth((u-.27)/.56)*(1-away);
        const lower=1-smooth(u/.42)+away;
        pack.visible=true;pack.scale.setScalar(1);pack.position.set(0,sy,d.anchor).add(origin);
        pack.rotation.set(0,0,0);
        spare.visible=reload>.18&&reload<.68&&u<.83;
        spare.scale.setScalar(centered?smooth(u/.14)*smooth((.83-u)/.13):1);
        spare.position.set(-.035-.15*lower,-.24-.17*lower+.014*push,.098-.165*push+.095*lower).add(origin);
        spare.rotation.set(.33*lower,-.24*lower,.13*lower);
        activePack=reload>0?spare:pack;
      }
      if(!tubeFeed&&handoff){
        const p=activePack.position;
        p.x+=(origin.x-.323-p.x)*handoff;
        p.y+=(origin.y-(centered?.52:.84)-p.y)*handoff;
        p.z+=(origin.z+.017-p.z)*handoff;
        activePack.rotation.set(activePack.rotation.x*(1-handoff),activePack.rotation.y*(1-handoff),
          activePack.rotation.z*(1-handoff));
      }
      if(lid){
        lid.rotation.x=-.91*smooth((reload-.085)/.075)*smooth((.73-reload)/.047);
        lidGrip.set(-.139,-.04,.186).applyQuaternion(lid.quaternion).add(lid.position);
      }
      const stroke=shotTime===undefined?clamp(kick):strokeAt(id,shotTime);
      // A quiet pose shortens free travel without concealing the action.
      // Open slides and reload contacts must still reach the mechanical stops.
      const motion=Math.max(stroke*(calm?.66:1),slide);
      const pullTime=Math.min(.104,window.boardingGear[id].delay*.81);
      const squeeze=shotTime===undefined?clamp(kick):smooth((pullTime-shotTime)/(pullTime*.75));
      trigger.rotation.x=-squeeze*(calm?.21:d.pistol?.37:.32);
      triggerPoint.set(.005,-.037,-.018).applyQuaternion(trigger.quaternion).add(trigger.position);
      if(belt){
        const drop=smooth((reload-.156)/.048)*smooth((.661-reload)/.079);
        const pitch=smooth((stroke-.22)/.7);
        belt.visible=drop<.99&&(!locked||reload>.6);
        belt.position.x+=.014*pitch-.044*drop;
        belt.position.y+=.008*pitch-.06*drop;
        belt.rotation.z=.47*drop;
      }
      latch.position.z+=motion*d.sweep;
      if(handle){
        const f=shotTime/window.boardingGear[id].handling.cycle;
        if(id===27){
          const open=shotTime===undefined?motion:Math.max(slide,smooth((f-.12)/.315)*smooth((.84-f)/.27));
          const angle=open*.82;
          handle.rotation.x=angle;
          handle.position.y+=.215*(Math.cos(angle)-1)-.055*Math.sin(angle);
          handle.position.z+=.215*Math.sin(angle)+.055*(Math.cos(angle)-1);
          gripPoint.set(.038,-.285,.118);
        }else{
          const lift=shotTime===undefined?motion:Math.max(slide,smooth((f-.11)/.135)*smooth((.937-f)/.117));
          const angle=lift*.77;
          handle.rotation.z=angle;
          handle.position.x-=.137*Math.sin(angle);
          handle.position.y+=.137*(Math.cos(angle)-1);
          handle.position.z+=motion*d.sweep;
          gripPoint.set(.119,-.215,.046);
        }
        gripPoint.applyQuaternion(handle.quaternion).add(handle.position);
      }
      if(d.pistol){
        latch.rotation.x-=motion*.018;
        if(frame.open)sight.position.z+=motion*d.sweep;
      }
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
    return {group,get pack(){return activePack;},coating,bounds,model:{...d,pose,muzzle:data.muzzle,port:data.port,style,frame,w:frame.w,h:frame.h,scope:frame.scope,open:frame.open}};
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
  const paint=foreground(new T.MeshPhongMaterial({vertexColors:true,specular:0x1a2023,shininess:28}));
  // Fine mottling follows each rigid part instead of swimming over the view.
  const depthShader=paint.onBeforeCompile;
  const muzzleHeat={value:0},flashOrigin={value:new T.Vector3()};
  paint.onBeforeCompile=shader=>{
    depthShader(shader);finishShader(shader);
    // A view-space gradient also works with the world light disabled. All
    // parts share its uniforms, including the stitched sleeves and gloves.
    shader.uniforms.muzzleHeat=muzzleHeat;shader.uniforms.flashOrigin=flashOrigin;
    shader.fragmentShader='uniform float muzzleHeat; uniform vec3 flashOrigin;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        if(muzzleHeat>.0001){
          vec3 toFlash=flashOrigin+vViewPosition;
          float dist2=dot(toFlash,toFlash);
          float facing=max(0.,dot(normal,toFlash)*inversesqrt(max(dist2,.001)));
          float grazing=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
          outgoingLight+=vec3(1.,.39,.095)*muzzleHeat*(.18+.82*facing+.34*grazing*grazing)*(.14+diffuseColor.rgb)/(1.+2.1*dist2);
        }
        #include <opaque_fragment>`);
    shader.vertexShader='varying vec3 propPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n propPoint=position;');
    shader.fragmentShader='varying vec3 propPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 grain=fract(floor(propPoint*410.)*vec3(.11369,.13787,.09987));
      grain+=dot(grain,grain.yxz+19.19);
      float noise=fract((grain.x+grain.y)*grain.z)-.5;
      diffuseColor.rgb*=1.+noise*.16;`);
  };
  const glass=foreground(new T.MeshBasicMaterial({color:0x80c9c7,opacity:.075,depthWrite:false}));

  // Only the active model is attached to the scene. Spare hands share geometry.
  const structure=new T.Group();root.add(structure);
  let visual;
  const lens=new T.Mesh(new T.PlaneGeometry(1,1),glass);
  lens.renderOrder=902;structure.add(lens);
  // The scope hides the gun, but its gas remains at the same physical bore.
  // A sibling with the identical local matrix survives the scope transition.
  const emitter=new T.Group();emitter.name='Laufende';emitter.renderOrder=900;
  emitter.matrixAutoUpdate=false;camera.add(emitter);
  const plume=window.boardingPlume(T,emitter);
  const defaults={level:2,light:true,flame:true,smoke:true,cases:true,weaponKick:true,softFlash:false};
  const quiet={};
  const caseBudget=fx=>!fx.level||fx.cases===false?0:fx.level===1?1:2;
  // Allocate once on first use. Only a profile change may vary the light
  // count, never an individual shot or a change of weapon.
  let bounce;
  function setLocalLight(enabled){
    if(enabled&&!bounce){
      bounce=new T.PointLight(0xffad55,0,3.8,2);
      bounce.name='Mündungslicht';
      bounce.position.set(.13,-.21,-.54);camera.add(bounce);
    }
    if(bounce){bounce.visible=enabled;if(!enabled)bounce.intensity=0;}
  }
  setLocalLight(localLight);
  const spent=world?window.boardingSpent(T,scene,camera,world):null;
  const probe=new T.Ray();
  // At the fastest rate (77 ms) at most twelve impulses can be alive for
  // .9 s. Copy the scalars immediately, as the simulation reuses its event.
  const impulses=Array.from({length:16},()=>({active:false}));
  let cursor=0,wall=0,releasePhase=0,stowPhase=0,stowEmpty=false,stowRounds=0;
  function clearShots(){
    for(const p of impulses)p.active=false;
  }
  function endFlash(){plume.clear();muzzleHeat.value=0;if(bounce)bounce.intensity=0;}
  function clearFX(){endFlash();clearShots();spent?.clear();releasePhase=stowPhase=0;wall=0;}
  function shot(event){
    const previous=impulses[(cursor+impulses.length-1)%impulses.length];
    const p=impulses[cursor++%impulses.length];
    p.weapon=event?.weapon??equippedId;p.seed=event?.id??cursor;
    p.side=event?.side??Math.sin(cursor*2.39996);
    p.at=event?.time;p.age=event?.age??0;
    const spec=window.boardingGear[p.weapon],interval=p.at-previous.at;
    // Build up a little shoulder travel across an uninterrupted string.
    // The simulation owns the shot direction and never reads this gain.
    p.burst=previous.active&&previous.weapon===p.weapon&&interval>0&&interval<=spec.delay*1.4?
      Math.min(6,previous.burst+1):0;
    p.power=(event?.power??1)*(1+p.burst*(spec?.kind==='lmg'?.024:spec?.kind==='ar'?.016:0));
    p.active=p.fresh=true;p.ejected=false;p.legacy=!event;
  }
  // Closed-form response to a velocity impulse. Independent axes let the
  // butt reach the shoulder before the barrel lifts. The negative half-wave
  // is the natural settling motion, including during a rapid second shot.
  function response(t,frequency,damping,oscillation){
    const phase=t*frequency;
    return 2.16*Math.exp(-damping*phase)*Math.sin(oscillation*phase)/oscillation;
  }
  function lower(dt,quality,calm,fx=defaults){
    // Looking at the ground hides the near weapon only. The ejected
    // ammunition must still finish its bounce in the world.
    scopeBlend=0;root.visible=false;endFlash();clearShots();spent?.tick(dt,caseBudget(fx),calm);
    raise=1;wall=0;
  }
  const left=new T.Group(),right=new T.Group();structure.add(left,right);
  left.name='Stützhand';right.name='Abzugshand';structure.name='Waffenhaltung';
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
    seam(-.04,.12,.077,.094,0x252928);
    seam(.014,.069,.093,.095,0x3f4436);seam(.021,.036,.095,.096,0x8b8764);
    seam(.067,.082,.096,.093,0x363a2b);
    // Fold the cloth diagonally from the cuff. Adjacent bands share their
    // displaced edges, so the wrist can turn without opening a gap.
    const folds=[[.078,.091,0],[.102,.105,.009],[.131,.108,.019],[.148,.098,.023],
      [.174,.105,.029],[.196,.099,.03],[.224,.114,.026],[.292,.112,.004],
      [.322,.106,-.012],[.353,.122,-.022],[.412,.118,-.038],[.451,.111,-.044],
      [.505,.125,-.026],[.623,.127,.02],[1,.148,0]];
    for(let i=1;i<folds.length;i++){
      const lo=folds[i-1],hi=folds[i];
      const band=new T.CylinderGeometry(hi[1],lo[1],1,16,1,true);
      const p=band.attributes.position;
      for(let j=0;j<p.count;j++){
        const section=p.getY(j)>0?hi:lo,x=p.getX(j),z=p.getZ(j);
        const bend=(x*(isLeft?1:-1)+.42*z)/section[1];
        p.setY(j,section[0]+section[2]*bend);
        p.setX(j,x*(1+.045*bend));
      }
      band.computeVertexNormals();
      cloth.add(band,0,0,0,hi[1]<lo[1]?0x8c704d:0x987c55);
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
  let scopeBlend=0,scopeSize=1,inspectTail=0,raise=1,floatPose=0,lowPose=0,rhythm=0,ambient=.64;
  const wrist=new T.Vector3(),inverse=new T.Quaternion(),gesture=new T.Quaternion(),angles=new T.Euler();
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const pane=lens.geometry,round=new T.CircleGeometry(.5,32);
  function equip(id,mods={}){
    if(id===equippedId&&mods===equippedMods)return;
    equippedId=id;equippedMods=mods;
    const flags=(mods.laser?1:0)|(mods.extended?2:0)|(mods.silenced?4:0)|(mods.grip?8:0);
    const key=id+'|'+mods.optic+':'+flags+'|'+(mods.skin||'stock');
    if(current===key)return;
    if(visual){
      structure.remove(visual.group);endFlash();releasePhase=stowPhase=0;
      for(const p of impulses)if(!p.fresh||p.weapon!==id)p.active=false;
    }
    visual=rig(id,mods,paint,false);structure.add(visual.group);
    current=key;model=visual.model;inspectTail=0;
    lens.geometry=model.scope||mods.optic==='dot'?round:pane;
    lens.visible=!model.open;
    const {axis,rear}=model.frame;
    const inset=mods.optic==='holo'?.013:model.scope?.01:.006;
    lens.scale.set(model.w-inset,model.h-inset,1);
    lens.position.set(0,axis,rear-.009);
    pulse.visible=!model.open;
    pulse.position.set(0,axis-model.h*.5-.008,rear-.002);
    stripe.color.setHex(model.trim);
    charm.position.set(-model.w*.5-.025,axis-(model.open?.052:.026),rear-.015);
    pendulum=velocity=0;

  }
  function reset(){clearFX();scopeBlend=0;root.visible=false;raise=1;inspectTail=0;lowering=carry=tiltSide=floatPose=lowPose=rhythm=pendulum=velocity=0;}
  reset();
  function update({dt=.016,time=0,training=false,vault=0,crossing=null,bracing=false,weapon=0,aim=0,kick=0,recoil=1,locked=false,rounds=3,reload=0,swap=0,moving=0,sprint=0,calm=false,stridePhase=0,lean=0,interaction=0,landing=0,feel,motion=1,mods,empty=false,inspect=0,toss=0,airborne=0,crouch=0,lightLevel=.64,quality=2,fx=defaults}){
    if(calm)fx=Object.assign(quiet,defaults,fx,{level:Math.min(1,fx.level??2),calm:true,
      light:false,flame:false,softFlash:true,weaponKick:false,weaponMotion:0});
    motion=clamp(fx.weaponMotion??motion);
    const budget=caseBudget(fx);
    const kickMotion=fx.level===0||fx.weaponKick===false?0:motion;
    equip(weapon,mods||undefined);
    // An interrupted exchange leaves the frame in the hand. Do not teleport
    // a detached magazine through the support hand when stowing the weapon.
    if(swap&&stowPhase){
      reload=stowPhase;empty=stowEmpty;rounds=stowRounds;
    }else{
      stowPhase=reload;stowEmpty=empty;stowRounds=rounds;
    }
    const {short,heavy,tower,style,pose}=model;
    if(spent)spent.host(training);
    const {manual,handling:h}=window.boardingGear[weapon];
    const w=h.returnSpeed,damping=h.damping,oscillation=Math.sqrt(1-damping*damping);
    const ejectAt=h.cycle*(manual?.44:.25);
    let shotTime=Infinity,back=0,rise=0,side=0,cases=0,lockSlide=locked,fresh=0;
    for(const p of impulses){
      if(!p.active)continue;
      if(p.weapon>=0&&p.weapon!==weapon){p.active=false;continue;}
      const age=p.age=p.fresh?Math.max(p.age,time-(p.at??time)):p.age+dt;
      if(age>=.9-1e-9){p.active=false;continue;}
      if(p.fresh){plume.shot(age,p.seed);fresh++;}
      // A long frame may have crossed the entire first stroke. Still show
      // the opening on its first frame, without shifting the next impulse.
      // The shortest carrier completes in 65 ms. Sample a visible opening
      // on its first submitted frame, without advancing the ejection clock.
      const visibleAge=p.fresh?Math.min(Math.max(age,manual?0:.145*h.cycle),.32*h.cycle):age;
      shotTime=Math.min(shotTime,visibleAge);
      if(!p.legacy&&age<h.cycle*.25)lockSlide=false;
      if(!p.ejected&&(age>=ejectAt||p.legacy&&manual&&kick>0&&kick<.53)){
        p.ejected=true;
        if(budget)cases++;
      }
      p.fresh=false;
      back+=p.power*response(age+.006,w*1.58,damping,oscillation);
      rise+=p.power*response(age+.002,w,damping,oscillation);
      side+=p.side*p.power*response(age+.003,w*.91,damping,oscillation);
    }
    // The receiver absorbs consecutive impacts while the sight stays coaxial.
    back*=kickMotion;rise*=kickMotion;side*=kickMotion;
    const f=shotTime/h.cycle;
    const lidGrip=visual.group.userData.lidGrip;
    // Keep the palm on the cover through its latch at 73%, then rack.
    const operate=empty&&reload?ease(lidGrip?(reload-.73)/.052:(reload-.668)/.057)*ease((.978-reload)/.079):0;
    const manualGrip=manual?Math.max(operate,ease((f-.025)/.097)*ease((1-f)/.087)):0;
    // Ease out an interrupted inspection along the nearest end of its arc.
    if(inspect>0)inspectTail=inspect;
    else if(inspectTail>0&&inspectTail<1){
      inspectTail=clamp(inspectTail+(inspectTail>.5?1:-1)*dt*3.9);
      inspect=inspectTail;
    }
    const scoped=tower&&model.scope;
    scopeBlend=scoped?ease((aim-.68)/.24):0;
    root.visible=scopeBlend<1;
    const opacity=1-ease(scopeBlend*1.75);
    paint.opacity=visual.coating.material.opacity=stripe.opacity=opacity;
    glass.opacity=.054*opacity;
    raise=calm?0:Math.max(0,raise-dt*style.tempo/.265);
    const spring=1-Math.exp(-dt*13/(feel.weight*h.inertia));
    lowering+=(clamp(interaction*4)-lowering)*spring;
    carry+=(sprint-carry)*(1-Math.exp(-dt*(sprint>carry?9:17)*style.tempo/h.inertia));
    tiltSide+=(lean-tiltSide)*spring;
    floatPose+=(clamp(+airborne)-floatPose)*(1-Math.exp(-dt*11));
    lowPose+=(clamp(+crouch)-lowPose)*(1-Math.exp(-dt*14));
    rhythm+=(moving-rhythm)*spring;
    ambient+=(clamp(lightLevel)-ambient)*(1-Math.exp(-dt*5));
    // Reuse the existing light pass. A cool fill in shade eases into warm apron light.
    paint.color.setRGB(.69+.43*ambient,.775+.28*ambient,.888+.08*ambient);
    paint.emissive.setRGB(.005+.009*ambient,.006+.006*ambient,.01-.003*ambient);
    // aim is the reversible simulation phase. Lift the fore-end first,
    // then seat the shoulder. A scope is already coaxial at first light.
    const {axis,rear,eye,stance}=model.frame;
    const progress=clamp(aim/(scoped?.68:1));
    const free=(1-progress)**1.58,ads=1-free;
    const shoulderArc=4*ads*free*(calm?0:motion);
    const unseat=scoped?ease((.68-aim)/.24):1;
    const cycle=stridePhase+.16*Math.sin(stridePhase*2)+.07*weapon;
    const active=calm?0:free*motion,fly=floatPose*active,low=lowPose*active;
    const walk=rhythm*active*h.walk*(1-.64*floatPose)*(1-.3*lowPose);
    const run=carry*active*h.sprint*(1-.35*floatPose),bump=clamp(back),drop=ease(Math.max(raise*free,swap))*unseat;
    const throwPose=ease(toss/.27)*ease((1-toss)/.43),arc=ease((toss-.22)/.24)*ease((.82-toss)/.30);
    const phase=clamp(reload),smooth=ease;
    const load=smooth(phase/.29)*smooth((1-phase)/.38);
    const tilt=load*(.21+.79*motion)*(1-drop)*unseat;
    // Single-pass viewmodel projection. Cancel the world FOV equally on
    // both screen axes. Hands, muzzle light and case origins inherit it.
    const portrait=ease((.99-camera.aspect)/.56);
    const framing=1-.205*portrait;
    const scale=Math.tan(camera.fov*PI/360)*framing/.666;
    root.scale.set(scale,scale,1);
    const bob=walk*style.bob,swing=Math.sin(cycle);
    const feed=clamp((phase-.18)/.5)*rounds,feedPhase=feed-Math.floor(feed);
    const seat=!motion?0:model.mag==='tube'?.45*Math.exp(-((feedPhase-.83)**2)/.009)*load:
      Math.exp(-((phase-.662)**2)/.00056)*load;
    const reach=model.reach+(mods?.grip?0:pose.support);
    const look=smooth(clamp(inspect/.24))*smooth(clamp((1-inspect)/.245))*free*(1-drop)*(1-load)*(calm?.42:1);
    visual.group.userData.animate({reload:phase,empty,inspect,shotTime,locked:lockSlide,rounds,calm});
    const stroke=visual.group.userData.stroke;
    const travel=motion*load*Math.sin(PI*phase*2);
    // The simulation already includes the fitted grip in recoil.
    const recoilScale=.72+.28*recoil;
    const push=back*h.kick*recoilScale*.061*(1-.43*ads);
    const climb=rise*h.rise*recoilScale*(model.pistol?.136:tower?.092:.083);
    const liftMuzzle=climb*free*(tower?.65:1);
    const hinge=scoped?0:climb*ads*.055;
    const breath=time*(2*PI/pose.period)+weapon*.24;
    const settle=(Math.sin(breath)*.0048+Math.sin(breath*2)*.0013)*active*pose.breath;
    // Leave room below the PAW cassette and behind the bullpup receiver.
    // Move the actual rig instead of teleporting a case away from its port.
    const bottomPort=model.mag==='top';
    const lateral=(model.pistol?.165:model.bull?.179:tower?.196:heavy?.19:.178)*(1-.34*portrait);
    const portRoom=bottomPort?.446:model.bull?.127+.041*portrait:0;
    const hipDepth=stance.hip+.072*portrait+(scoped?.082:0)+portRoom;
    const eyeDepth=eye+rear+.021*portrait;
    if(scoped){
      // Match the mask to the projected eyepiece, then open to 94 vmin.
      const start=model.w*framing/(1.332*(eyeDepth-rear)*Math.min(1,camera.aspect));
      scopeSize=start+(.94-start)*scopeBlend;
    }
    const hipY=(bottomPort?-.094:model.pistol?-.113:tower?-.207:short?-.17:-.167)-.019*portrait;
    // A rear magazine is closer to the lower edge during the exchange.
    const exchangeHeight=model.pistol?.364:model.bull?.416:weapon===21?.382:.324;
    structure.position.set(free*lateral+swing*bob-pose.centre*tilt+.065*run+.065*drop+.118*throwPose,
      free*hipY-axis*ads-Math.cos(cycle*2)*bob-(calm?.34:.65)*drop+exchangeHeight*tilt-.104*run+push*.43*free+settle-.082*throwPose-.036*fly+.021*low,
      -hipDepth+ads*(hipDepth-eyeDepth)+push-.05*drop+.024*run-.316*tilt-.027*low-.04*fly);
    structure.rotation.set(.105*free+liftMuzzle-.28*drop+.094*tilt-.083*run+.047*fly-.02*low+stance.lift*shoulderArc,
      (model.pistol?.247:model.bull?.267:tower?.14:short?.233:.183)*free*(1-.29*portrait)+(.26+.38*style.lean)*tilt*pose.cant+style.run*run+style.arc*drop+.057*fly,
      -.012*free-(.17+.66*style.roll)*tilt*pose.cant-(.09+style.lean*.19)*run+swing*bob*.95+.053*travel-(.12+style.roll*.28)*drop-.044*low+.06*fly-stance.roll*shoulderArc,'YXZ');
    if(motion){
      // Weight in the support arm, muzzle rise, then a short counter-movement.
      // In ADS most of the travel is along the sight axis.
      const twist=side*h.side*recoilScale*(free+(scoped?0:.19*ads));
      structure.position.x+=twist*.012*free+Math.sin(breath*.91)*.0036*active*pose.breath;
      structure.position.y+=.013*rise*free;
      structure.rotation.z+=twist*(model.pistol?.073:.046)+.009*active*Math.sin(breath*1.21);
      // Let the receiver roll and rise around the eye-side aperture.
      structure.rotation.x+=settle*.76+hinge;
      if(ads&&(hinge||twist)){
        // Rotate about the physical rear opening, including a sliding notch.
        const pivot=rear+(model.pistol&&model.open?stroke*model.sweep:0);
        wrist.set(0,axis,pivot).applyEuler(angles.set(hinge,0,twist*(model.pistol?.073:.046)));
        structure.position.x-=wrist.x*ads;
        structure.position.y+=(axis-wrist.y)*ads;
      }
      structure.rotation.y+=twist*.015*free+free*bob*.97*Math.sin(cycle+.49);
      structure.position.z+=.021*walk*Math.sin(cycle*2-.8)+.018*run*Math.cos(cycle);
      structure.rotation.z+=.039*run*Math.sin(cycle)+.078*drop*style.tempo;
    }
    // Keep the exchange above the thumb controls on narrow displays.
    const fitExchange=tilt*ease((1.02-camera.aspect)/.58);
    structure.position.z-=.46*fitExchange;
    // Wide drums and curved magazines swing farther out of the well.
    const clearance=model.mag==='drum'||model.mag==='pan'?.216:model.cargo||model.mag==='banana'?.11:.064;
    structure.position.x+=clearance*fitExchange;
    structure.position.y+=.061*fitExchange;
    const vertical=mods?.grip||weapon===1||weapon===24;
    const supportY=vertical?-.303:model.pistol?-.31:model.double?-.265:model.bull?-.251:-.233;
    const supportZ=model.pistol?model.heel-.063:-reach+(weapon===9?model.sweep*stroke:0);
    left.position.set(model.pistol?-.051:-.018,supportY,supportZ);
    left.rotation.set((vertical?-.12:model.pistol?-.45:.05)+.21*travel,.19*travel,-.4*tilt);
    right.position.set(.038,-.305-.01*load,model.heel-.022);
    right.rotation.set(0,0,-.08*tilt);
    if(manualGrip){
      const grip=manualGrip*free*motion;
      if(weapon===2){
        // Use the same pivot as the knob. The wrist lifts before it pulls.
        right.position.lerp(visual.group.userData.gripPoint,manualGrip);
        right.position.x+=.041*Math.sin(PI*manualGrip);
        right.rotation.z-=.82*manualGrip;
        right.rotation.x+=.28*stroke;
        structure.rotation.z+=.22*grip;
        structure.position.y+=.063*grip;
        structure.position.z-=.074*grip;
      }else if(weapon===9){
        left.rotation.x+=.29*stroke;
        structure.rotation.z+=.105*grip;
        structure.position.z+=.043*stroke*(1-.7*ads)*motion;
        structure.rotation.x-=.06*stroke*free*motion;
      }else if(weapon===27){
        right.position.lerp(visual.group.userData.gripPoint,manualGrip);
        right.rotation.x+=.67*stroke;
        structure.rotation.z-=.12*grip;
        structure.rotation.x+=.068*stroke*free*motion;
      }
    }
    if(model.mag==='top'){
      structure.position.y-=.077*tilt;
      structure.rotation.z+=.54*tilt;
    }
    {
      const lift=Math.sin(phase*PI*2)*tilt;
      const tube=model.mag==='tube',top=model.mag==='top';
      const releaseAt=tube?.68:.671;
      const letGo=empty&&manual?.725-releaseAt:empty?.085:.191;
      const swingIn=smooth((phase-.017)/.163)*(1-smooth((phase-releaseAt)/letGo));
      // Transform a local palm contact with the pack, including its tilt.
      // Travel around the receiver, then close the fingers at the well.
      const pack=visual.pack;
      if(top)wrist.set(-.049,-.033,mods?.extended?.2185:.166);
      else if(tube)wrist.set(-.028,-.095,-.005);
      else wrist.set(model.cargo||model.mag==='drum'?-.061:-.013,
        model.pistol?-.046:model.mag==='short'?-.09:-.138,model.mag==='banana'?-.062:0);
      wrist.applyQuaternion(pack.quaternion).add(pack.position);
      left.position.x-=.019*drop+style.arc*.08*fly;
      left.position.y-=.25*lowering;
      left.position.z+=.038*fly-.019*low;
      left.position.lerp(wrist,swingIn);
      const reachArc=Math.sin(PI*swingIn);
      left.position.x-=(top?.205:model.bull?.173:.099)*reachArc;
      left.position.y-=(top?.02:.109)*reachArc;
      if(tube){
        const press=swingIn*Math.sin(feedPhase*PI);
        left.rotation.x-=.31*press;
        left.rotation.z+=.49*press;
        structure.rotation.z-=.095*tilt;
        structure.position.y+=.012*press*(calm?0:1);
      }
      if(lidGrip){
        const open=smooth(phase/.083)*smooth((.204-phase)/.044);
        const close=smooth((phase-.65)/.033)*smooth(((empty?.842:.79)-phase)/.06);
        const hold=open+close;
        left.position.lerp(lidGrip,hold);
        left.position.x-=.133*Math.sin(PI*hold);
        left.rotation.z-=.9*hold;
      }
      if(operate&&!manual){
        // Empty rifle: draw the left-side tab. Empty pistol: thumb release.
        // Tactical reloads keep the chamber closed.
        if(model.runner)wrist.set(-model.panel-.054,-.157,-model.runner*.001+model.sweep*stroke);
        else wrist.set(-model.panel-.042,model.pistol?-.231:-.179,
          model.pistol?.102:-model.portU*.001+.035+model.sweep*stroke);
        left.position.lerp(wrist,operate);
        left.position.x-=.071*Math.sin(operate*PI);
        left.rotation.z-=operate*(model.pistol?.2:.77);
        structure.rotation.z+=operate*(calm?0:.069);
      }
      left.rotation.x+=style.pitch*fly*.21;
      left.rotation.y+=style.arc*low*.27;
      left.rotation.x+=.16*lift-.09*drop;
      left.rotation.y+=.24*swingIn;
      left.rotation.z+=pack.rotation.z*swingIn*.82;
      left.rotation.x+=pack.rotation.x*swingIn*.85;
      if((top||tube)&&swingIn){
        // Keep the fingertips in the moving cassette or shell frame,
        // even when a running stride or a tilted wrist changes the pose.
        gesture.setFromEuler(angles.set(top?-.06:0,0,top?-.28:-.47)).premultiply(pack.quaternion);
        left.quaternion.slerp(gesture,swingIn*(1-operate));
      }
      right.rotation.z+=.048*lift;
    }
    if(motion){
      const weight=feel.weight*h.inertia;
      structure.rotation.x-=seat*.022*motion;
      structure.position.z-=seat*.016*motion;
      structure.position.x+=feel.x*active;
      structure.position.y+=(feel.y+.015*feel.shock)*active;
      structure.rotation.y+=feel.x*.62*active;
      structure.rotation.z+=(feel.roll*2.1-.043*feel.shock)*active;
      structure.rotation.x+=feel.y*.81*active;
      const drag=active*weight;
      structure.position.x+=active*weight*(tiltSide*.012+.012*run*Math.cos(cycle));
      structure.position.y-=drag*(.17*lowering+.032*landing+.016*run*Math.cos(2*cycle));
      structure.rotation.x-=drag*(lowering*.21+landing*.046);
      structure.rotation.z+=drag*(.035*tiltSide+Math.cos(cycle)*run*.032);
      left.rotation.z+=.045*walk*Math.sin(cycle+.21)*(1-load);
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
        const k=.84*.666*camera.aspect/framing,{min,max}=visual.bounds;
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
    const shoulder=1-drop;
    const weightShift=crossing?ease(crossing.t/.29)*ease((1-crossing.t)/.33):clamp(vault/.47);
    const lip=weightShift*shoulder*free*(1-.7*load)*(1-look)*(1-throwPose);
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
      structure.rotation.z-=.46*lip*(calm?0:motion);structure.rotation.x-=.16*lip*(calm?0:motion);
    }
    // Match the comic decal's release in camera space across portrait and landscape.
    if(throwPose){
      const depth=.71+.19*arc,wind=1-arc;
      wrist.set(-depth*.36*.666*camera.aspect/framing-.13*wind,-depth*.14*.666/framing-.16*wind,-depth);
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
    const reachOut=calm||model.mag==='tube'?0:.33*ease((phase-.39)/.042)*ease((.498-phase)/.056);
    left.userData.poseFingers(relax*(1-.82*curl)+reachOut+.89*release,.077*relax+.07*release+.09*travel,
      relax*(1-.55*curl)+reachOut+.83*release);
    const reachBolt=weapon===2?manualGrip:0;
    const offTrigger=Math.max(weapon===2||weapon===27?manualGrip:0,look,drop,load);
    right.userData.poseFingers(.088*relax+.14*bump+.27*reachBolt,.029*look+.08*bump,.24*relax+.41*reachBolt,
      visual.group.userData.triggerPoint,offTrigger);
    leftArm();rightArm();
    // At 30 Hz the first legal reload or stow step can share the shot frame.
    root.updateMatrix();structure.updateMatrix();
    emitter.matrix.multiplyMatrices(root.matrix,structure.matrix);
    emitter.matrixWorldNeedsUpdate=true;
    const hot=plume.update(dt,model,mods||{},aim,camera.aspect,quality,
      !fresh&&!!(swap||reload||inspect||toss),fx);
    const warm=fx.light&&!fx.softFlash?hot:0;
    if(warm)flashOrigin.value.copy(model.muzzle).applyMatrix4(emitter.matrix);
    if(bounce){
      bounce.intensity=bounce.visible?warm*1.72:0;
      if(warm)bounce.position.copy(flashOrigin.value);
    }
    muzzleHeat.value=warm*(bounce?.visible?.92:2.35);
    visual.coating.material.color.copy(paint.color);
    visual.coating.material.emissive.copy(paint.emissive);
    // There is a separate support hand on the rail during the crossing.
    if(bracing){left.visible=false;leftArm.hide();}
    else left.visible=true;
    if(spent){
      const detachable=model.mag!=='tube'&&!lidGrip;
      if(!calm&&budget&&empty&&detachable&&phase>=.36&&phase<.436){
        if(releasePhase<.36)spent.release(visual.pack);
        visual.pack.visible=false;
      }
      releasePhase=phase;
      for(let i=0;i<cases;i++)spent.eject(model,visual.group,budget,calm);
      spent.tick(dt,budget,calm);
    }
    const tick=clamp(dt*24)/24;
    const drive=swing*walk*.32+tilt*.55+push*6-drop*.42;
    velocity+=((drive-pendulum)*108-velocity*8)*tick;
    pendulum+=velocity*tick;
    charm.rotation.set(calm?0:.14*Math.sin(cycle*.33)*walk,.24,calm?0:pendulum);
    charm.visible=free>.18&&!model.pistol;
    pulse.scale.x=reload?Math.max(.04,reload):1;
    stripe.opacity=opacity*(calm?1:.62+.25*Math.sin(time*3)+(fx.softFlash?0:bump*.12));
  }
  function muzzle(out){
    if(!visual||!structure.visible)return false;
    visual.group.localToWorld(out.copy(model.muzzle));return true;
  }
  return {update,reset,shot,clearFX,muzzle,lower,setLocalLight,endFlash,get scopeBlend(){return scopeBlend;},get scopeSize(){return scopeSize;}};
};
})();
