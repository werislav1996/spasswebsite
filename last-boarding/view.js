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
    ell(sign*.042,-.016,.039,.083,.083,.132,glove,-sign*.34);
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
  const cache=[],optics=new Map(),accessories=new Map(),stock=new Map();
  const kindOf=id=>window.boardingGear[id].kind;
  const profile=[
    // Silhouette and hand animation offsets in stage coordinates.
    [-.91,-.68,.427,.082],[-.61,-.435,.308,.012],[-1.21,-.755,.524,.072],
    [-1.32,-.86,.536,.103],[-.98,-.63,.436,.059],[-.655,-.48,.298,.034],
    [-.444,-.34,.155,.013],[-.94,-.67,.415,.071],[-.526,-.39,.19,.034],
    [-1.114,-.65,.475,.086],[-.84,-.501,.371,.054],[-1.145,-.797,.49,.096],
    [-1.01,-.685,.455,.082],[-.701,-.491,.353,.048],[-.596,-.458,.198,.054]
  ];
  function design(id){
    if(cache[id])return cache[id];
    const kind=kindOf(id),pistol=kind==='pistol',smg=kind==='smg',tower=kind==='sniper',
      cargo=kind==='lmg',double=kind==='shotgun',heavy=id===3||cargo,short=pistol||smg;
    const [end,front,reach,sweep]=profile[id];
    const {add,box,tube,ell,seal}=batch(),{shell,shade,trim}=window.boardingGear[id];
    const accent=id===7?0xd6ae59:trim;
    const panel=heavy?.095:pistol?.076:.078;
    const rail=double?0x4a3931:steel;
    const sides=[-1,1];
    // Each foundry uses its own side casting, edges and dorsal profile.
    if(pistol){
      box(0,-.189,-.117,.139,.101,.551,shade,.024);
      box(0,-.131,end*.5+.074,.151,.092,-end+.147,shell,.016);
      box(0,-.148,.166,.156,.105,.078,ink,.019);
      box(0,-.156,.192,.114,.068,.038,shade,.011);
      box(0,-.149,.213,.059,.019,.006,accent,.002);
      box(0,-.303,.078,.115,.197,.151,id===14?ink:rubber,.022,-.234);
      box(0,-.271,-.039,.054,.021,.152,id===14?0xb58432:steel,.005);
      box(0,-.25,-.026,.033,.041,.018,shade,.004,-.19);
      box(0,-.239,-.103,.052,.066,.025,id===14?shell:steel,.004,.21);
      for(const side of sides){
        for(let i=0;i<(id===6?6:4);i++)box(side*.076,-.131,.126-i*.029,.007,.061,.012,ink,.001,.29);
        box(side*.076,-.119,-.242,.008,.013,.148,accent,.002);
        box(side*.056,-.309,.082,.011,.139,.118,shade,.005,-.21);
        for(let j=0;j<5;j++)box(side*.062,-.256-.025*j,.069+j*.005,.008,.007,.083,steel,0,-.23);
        if(id===14){
          // A black enamel inlay with three feathered bars and a gold edge.
          box(side*.072,-.144,-.305,.042,.143,.557,0xae792f,.018);
          box(side*.088,-.121,-.273,.018,.086,.602,shell,.011);
          box(side*.098,-.093,-.266,.006,.007,.581,0xfbdc8b,.001);
          box(side*.099,-.152,-.312,.004,.015,.51,0x71481d,.001);
          box(side*.099,-.135,-.226,.005,.003,.307,0xffdf89,0);
          for(let j=0;j<5;j++)box(side*.099,-.188,-.431+j*.081,.004,.007,.075,0xd39939,.001);
          for(let j=-1;j<=1;j++)box(side*.102,-.117,-.259+.016*j,.004,.02-Math.abs(j)*.007,.009,0x764f1c,0,.32*j);
          for(let i=0;i<3;i++)box(side*.1,-.123,-.417-i*.047,.009,.04,.025,ink,.002,-.47);
          box(side*.063,-.316,.082,.012,.16,.13,ink,.009,-.233);
          for(let i=0;i<5;i++)box(side*.071,-.312,.045+i*.018,.006,.069,.006,steel,0,-.58);
          add(new T.CylinderGeometry(.027,.027,.01,12),side*.07,-.317,.092,shell,0,0,PI/2);
          add(new T.CylinderGeometry(.019,.019,.011,6),side*.071,-.317,.092,ink,0,0,PI/2);
          for(let i=-1;i<=1;i++)box(side*.079,-.313,.092+i*.008,.006,.017,.004,trim,0,.49);
          box(side*.076,-.168,.158,.015,.069,.127,shell,.01);
          for(let i=0;i<4;i++)box(side*.084,-.16,.193-i*.024,.005,.05,.011,0x66461d,0,.2);
        }
        if(id===8){
          box(side*.068,-.197,-.31,.043,.074,.31,ink,.012);
          for(let i=0;i<5;i++)box(side*.088,-.186,-.235-i*.044,.007,.047,.019,accent,.001,.39);
        }
      }
      if(id===14){
        box(0,-.149,end+.024,.189,.154,.101,shell,.028);
        box(0,-.131,end-.029,.153,.116,.007,0xe2b762,.003);
        box(0,-.149,.203,.146,.114,.043,shell,.016);
        box(0,-.17,.226,.095,.027,.007,ink,.003);
        box(0,-.17,.23,.053,.007,.004,trim,.001);
      }
      tube(0,-.146,end-.001,.045,.05,ink,16);
      tube(0,-.146,end-.028,.036,.006,steel,16);
      tube(0,-.146,end-.032,.026,.005,ink,16);
    }else{
      const tail=id===13?.36:smg?.41:(id===9?.531:.494);
      box(0,-.192,.003,panel*1.9,heavy?.18:.159,.47,shade,.018);
      box(0,-.154,.009,panel*2,.11,.461,shell,.017);
      box(0,-.169,.243,panel*1.86,.131,.116,shade,.019);
      box(0,-.156,.285,.129,.109,.061,ink,.016);
      if(id===1||id===13||id===10){
        for(const y of [-.135,-.206])box(0,y,(tail+.24)/2,.056,.037,tail-.21,steel,.009);
        box(0,-.185,tail,.109,.197,.054,shade,.016,-.07);
      }else{
        box(0,-.178,(tail+.255)/2,.118,.122,tail-.217,ink,.019);
        box(0,-.183,tail-.06,.132,.158,.159,id===9?0x694c36:shell,.025,-.117);
        box(0,-.122,tail-.096,.105,.036,.137,shade,.01);
        for(let i=0;i<3;i++)box(0,-.104,tail-.051-i*.033,.084,.009,.015,steel,.002);
      }
      box(0,-.19,tail+.022,.121,.177,.031,rubber,.009,-.08);
      box(0,-.311,.137,.109,.223,.125,rubber,.014,-.236);
      box(0,-.41,.161,.116,.025,.135,shade,.005,-.236);
      for(let i=0;i<5;i++)box(0,-.307-i*.018,.137+i*.004,.112,.005,.124,steel,0,-.236);
      box(0,-.293,.023,.047,.019,.141,ink,.004);
      box(0,-.27,-.043,.051,.063,.024,ink,.005);
      box(0,-.16,(front-.17)/2,heavy?.164:.125,.119,-front-.17,shell,.018);
      box(0,-.193,(front-.17)/2,.135,.043,-front-.19,shade,.009);
      if(double){
        for(const s of sides){
          tube(s*.04,-.15,(end-.217)/2,.038,-end-.21,id===10?shade:steel,16);
          tube(s*.04,-.15,end+.014,.039,.034,ink,16);
          tube(s*.04,-.15,end-.004,.028,.005,0x080d0e,16);
        }
        box(0,-.222,-reach,.162,.095,.348,id===9?0x694c36:rubber,.023);
        for(let i=0;i<9;i++)box(0,-.223,-reach+.14-i*.035,.17,.098,.012,rail,.004);
        if(id===10)for(const side of sides)box(side*.07,-.142,-.258,.016,.049,.26,accent,.005);
      }else{
        tube(0,-.153,(end+front)/2,heavy?.042:.032,front-end+.044,ink);
        tube(0,-.153,end+.048,.046,.1,steel);
        for(let i=0;i<3;i++)tube(0,-.153,end+.02+i*.029,.047,.008,ink);
        tube(0,-.153,front,.061,.047,shade);
        tube(0,-.153,end-.004,.035,.012,ink);
      }
      box(0,-.103,(front+.23)/2,.076,.026,.231-front,ink,.006);
      for(let z=front+.023;z<.23;z+=.03)box(0,-.084,z,.082,.012,.016,steel,0);
      for(const side of sides){
        box(side*panel,-.15,.021,.012,.077,.374,shade,.005);
        box(side*(panel+.006),-.122,.026,.009,.01,.316,ink,.003);
        box(side*(panel+.006),-.191,.074,.008,.007,.171,edge,.001);
        for(const z of [-.141,.158,.244]){
          const x=z>.2?.073:panel+.006;
          add(new T.CylinderGeometry(.009,.009,.009,8),x*side,-.14,z,edge,0,0,PI/2);
          add(new T.CylinderGeometry(.004,.004,.011,6),x*side,-.14,z,ink,0,0,PI/2);
        }
        for(let i=0;i<(short?4:8);i++)box(side*(heavy?.082:.062),-.144,front+.045+i*.052,.009,.025,.033,ink,.003);
        box(side*.047,-.106,.282,.017,.008,.038,steel,.002);
        tube(side*.052,-.135,.309,.007,.008,steel,8);
        if(id===4||id===7){
          box(.068*side,-.151,-.413,.021,.08,.328,id===4?0x795344:shell,.009);
          for(let i=0;i<5;i++)box(.079*side,-.15,-.319-i*.047,.008,.033,.024,shade,.002,.39);
        }
        if(id===5){
          ell(.072*side,-.172,-.037,.032,.082,.392,shell);
          box(.094*side,-.154,-.015,.011,.017,.55,accent,.004);
          for(let i=0;i<5;i++)box(.102*side,-.18,.046-i*.045,.008,.032,.019,shade,.003,.4);
        }
        if(id===13){
          box(side*.071,-.163,-.247,.04,.093,.386,ink,.01);
          for(let i=0;i<6;i++)box(side*.092,-.155,-.132-i*.05,.008,.044,.025,shell,.003,-.49);
        }
        if(tower||cargo){
          box(side*panel,-.158,(front-.13)/2,.039,heavy?.127:.083,-front-.09,shell,.014);
          box(side*(panel+.021),-.131,(front-.147)/2,.007,.014,-front-.18,accent,.002);
          for(let i=0;i<8;i++)box(side*(panel+.02),-.166,-.215-.062*i,.008,.036,.029,shade,.004,heavy?.47:0);
        }
        if(cargo){
          box(side*.093,-.147,.101,.055,.142,.248,shade,.014);
          box(side*.121,-.139,.09,.008,.038,.157,steel,.002);
          for(let j=0;j<7;j++)box(side*.103,-.194,-.283-j*.064,.032,.063,.024,id===11?ink:edge,.004,.23);
        }
      }
      if(id===5)box(0,-.119,.201,.16,.055,.272,shell,.016);
      if(id===3){
        box(0,-.15,end+.04,.171,.123,.147,steel,.009);
        box(0,-.153,end+.003,.175,.086,.041,accent,.005);
      }
      if(id===11)box(0,-.209,-.57,.169,.079,.431,ink,.014);
      if(id===12){
        tube(0,-.152,end+.06,.067,.141,shade,16);
        for(let j=0;j<5;j++)tube(0,-.152,end+.012+j*.025,.071,.012,steel,16);
      }
    }
    // Tiny cast paw, raised edge stitches and serial bars survive the low setting.
    for(const side of sides){
      const x=side*(id===5?.108:cargo?.129:panel+.012);
      const z=pistol?.141:.198;
      ell(x,-.167,z,.005,.014,.017,accent);
      for(let k=-1;k<=1;k++)ell(x,-.143+(1-Math.abs(k))*.005,z+k*.014,.005,.007,.006,accent);
      for(let j=0;j<8;j++)box(x,-.137,-.11+j*.011,.004,.011,j%3?.004:.006,j%4?edge:accent,0);
    }
    // Enamel flight stripe and individual punched inventory codes.
    for(const side of sides){
      const x=side*(id===14?.103:panel+.014),z=pistol?-.186:-.242;
      box(x,-.168,z,.006,.044,.112,ink,.002);
      box(x+side*.004,-.181,z,.003,.004,.092,accent,0);
      for(let n=0;n<4;n++)box(x+side*.004,-.161,z-.034+n*.021,.003,.016,.009,
        (id+1)&(1<<n)?accent:steel,0,.24);
      if(id===14){
        for(let j=0;j<6;j++)box(x,-.142,-.276-j*.022,.005,.015,.015,0xffe6a1,.002,PI/4);
      }
    }
    const geo=seal();geo.computeBoundingBox();
    const anchor=pistol?.104:smg?-.181:id===12?-.145:-.119;
    const width=[.19,.166,.194,.211,.185,.17,.149,.194,.161,.182,.165,.196,.183,.16,.182][id];
    return cache[id]={id,kind,geo,tower,heavy,pistol,short,smg,double,cargo,panel,anchor,reach,width,
      sweep,end,front,shell,shade,trim:accent};
  }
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
  function finish(paint,skin){
    let set=finishes.get(paint);
    if(!set)finishes.set(paint,set=new Map());
    if(!Object.hasOwn(colours,skin))skin='stock';
    if(set.has(skin))return set.get(skin);
    const palette=colours[skin]||[0,0,0],material=paint.clone();
    const glow={value:-2};
    material.customProgramCacheKey=()=>paint===enamel?'boarding-studio-shell':'boarding-player-shell';
    material.onBeforeCompile=shader=>{
      paint.onBeforeCompile(shader);
      shader.uniforms.pigment={value:palette.map(c=>new T.Color(c))};
      shader.uniforms.inkStrength={value:skin==='stock'?0:1};
      shader.uniforms.glintAt=glow;
      shader.vertexShader='varying vec3 shellLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n shellLocal=position;');
      shader.fragmentShader='varying vec3 shellLocal; uniform vec3 pigment[3]; uniform float inkStrength,glintAt;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 p=vec2(shellLocal.z+.48*shellLocal.y,shellLocal.y+.54*shellLocal.x);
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
    const result={material,glow};set.set(skin,result);return result;
  }
  function glassFrame(d,optic){
    const {id,short,shell,shade,trim}=d,key=id+optic;
    if(optics.has(key))return optics.get(key);
    const {box,add,seal}=batch();
    const scope=optic==='acog',open=optic==='iron',w=scope?.196:d.width,h=scope?w:(short?.136:.157),r=short?.032:.024;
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
      const z=d.front+.043;
      for(const side of [-1,1]){
        box(.041*side,-.059,.106,.029,.079,.046,ink,.005,0,0,-side*.133);
        box(.046*side,-.027,.13,.013,.006,.003,trim,0);
        box(.039*side,-.068,z,.009,.065,.023,shade,.002,0,0,-side*.115);
      }
      box(0,-.052,z,.016,.075,.022,ink,.002);
      box(0,-.019,z+.011,.009,.013,.004,trim,0);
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
    box(0,-.09,.004,.147,.045,.153,rubber,.008);
    box(0,-.084,.086,.139,.036,.036,steel,.005);
    box(0,-.084,.107,.117,.026,.009,ink,.004);
    for(let i=-1;i<=1;i++)box(.016*i,-.084,.112,.009,.005,.002,i<1?trim:shade,0);
    const frame={w,h,scope,open,geo:seal()};optics.set(key,frame);return frame;
  }
  function module(d,type){
    const key=d.id+type;
    if(accessories.has(key))return accessories.get(key);
    const {id,trim,shell,shade,pistol,smg,heavy,double,end,panel}=d;
    const {box,tube,add,seal}=batch(),sides=[-1,1];
    if(type==='laser'){
      const z=d.front+.079,x=-(panel+.023);
      box(x,-.151,z,.064,.062,.165,ink,.01);
      box(x-.031,-.148,z,.009,.035,.116,shade,.003);
      for(let i=-1;i<=1;i++)box(x-.036,-.148,z+i*.025,.006,.023,.008,steel,0);
      tube(x,-.15,z-.088,.023,.035,steel);tube(x,-.15,z-.107,.017,.005,0xb04026);
      tube(x,-.15,z+.086,.012,.006,0xec573b);
    }else if(type==='silenced'){
      const r=double?.083:pistol?.051:.06,len=pistol?.175:.234;
      tube(0,-.15,end-len*.5+.004,r,len+.028,shade,20);
      for(let i=0;i<6;i++)tube(0,-.15,end-.016-i*.017,r+.003,.009,i===1?trim:ink,20);
      tube(0,-.15,end-len+.003,r+.002,.022,ink,20);
      tube(0,-.15,end-len-.011,r*.72,.01,steel,20);
      tube(0,-.15,end-len-.017,r*.53,.005,ink,20);
    }else if(type==='latch'){
      for(const side of sides){
        const x=side*(panel+.013);
        box(x,-.15,-.017,.018,.045,.121,steel,.006);
        box(x+side*.011,-.149,-.023,.012,.031,.046,shade,.004);
        for(let i=-1;i<=1;i++)box(x+side*.017,-.149,-.023+i*.011,.004,.024,.005,i?edge:trim,0,.205);
      }
      box(0,-.12,pistol?.19:.289,.1,.036,.063,shade,.009);
      box(0,-.12,pistol?.224:.323,.065,.011,.005,trim,.001);
    }else{
      const extended=type==='wide';
      if(id===12){
        // Ceramic carousel with a brushed hub and recessed radial markers.
        const r=extended?.171:.138;
        for(const [radius,length,c] of [[r,.222,shade],[r*.84,.23,shell],[r*.69,.236,ink],[r*.33,.249,trim],[r*.19,.255,steel]])
          add(new T.CylinderGeometry(radius,radius,length,24),0,-.099,0,c,0,0,PI/2);
        for(const side of sides)for(let i=0;i<12;i++){
          const a=i*PI/6;
          box(.119*side,-.099+Math.cos(a)*r*.564,Math.sin(a)*r*.564,.011,.035,.009,i%3?steel:trim,0,a);
        }
      }else{
        const crate=id===11,curve=id===4;
        const depth=crate?.253:pistol?.146:smg?.107:double?.174:.154;
        const height=(pistol?.049:crate?.216:smg?.267:id===9?.111:d.tower?.146:.207)+(extended?.079:0);
        const w=crate?.212:heavy?.129:.107;
        // The upper inset stays inside the shell at rest. Its identifying
        // band and contrasting cap become visible during the exchange.
        const inset=pistol?.125:smg?.062:.075;
        box(0,inset*.45,0,w*.78,inset,depth*.73,steel,.007);
        box(0,inset*.84,0,w*.81,.019,depth*.76,trim,.004);
        box(0,inset*.97,0,w*.63,.009,depth*.56,ink,.002);
        const angle=curve?.224:smg?-.141:pistol?-.221:.047;
        box(0,-height/2,0,w,height,depth,crate?shell:shade,.014,angle);
        const bottom=-height+.009,z=-Math.sin(angle)*height*.49;
        box(0,bottom,z,w+.009,.03,depth+.006,rubber,.004,angle);
        for(const side of sides){
          box(side*w*.404,inset*.41,0,.005,.025,depth*.52,ink,.002);
          for(let j=-1;j<=1;j++)box(side*w*.43,inset*.4,j*depth*.14,.004,.013,.008,trim,0,.25);
        }
        box(0,bottom+.001,z+depth*.5,.062,.014,.012,trim,.002);
        if(extended)box(0,bottom+.019,z,w+.007,.014,depth+.006,trim,.002,angle);
        for(const side of sides){
          for(let i=-1;i<=1;i++)box(side*w/2,-height*.46,depth*i*.242,.008,height*.643,.013,i===0&&double?trim:steel,.002,angle);
          if(crate){
            box(side*.11,-.112,0,.008,.052,.118,shade,.003);
            for(let j=-1;j<=1;j++)box(side*.115,-.111,j*.026,.004,.025,.015,trim,0,.31);
          }
        }
        if(curve)box(0,bottom-.027,z-.016,w,.085,depth,shade,.011,.51);
      }
    }
    const geo=seal();accessories.set(key,geo);return geo;
  }
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  function rig(id,mods={},paint=enamel,centered=true){
    const d=design(id),frame=glassFrame(d,mods.optic||(d.tower?'acog':'dot'));
    const group=new T.Group(),origin=new T.Vector3(),parts=[];
    function place(geometry,y=0,z=0){
      const mesh=new T.Mesh(geometry,paint);
      mesh.position.set(0,y,z);mesh.renderOrder=901;group.add(mesh);
      parts.push({mesh,y,z});return mesh;
    }
    const style=styles[d.kind],coating=finish(paint,mods.skin);
    place(d.geo).material=coating.material;place(frame.geo);
    if(mods.laser)place(module(d,'laser'));
    if(mods.silenced)place(module(d,'silenced'));
    const sy=d.pistol?-.374:-.236;
    const pack=place(module(d,mods.extended?'wide':'pack'),sy,d.anchor);
    const spare=place(pack.geometry,sy,d.anchor);
    pack.name='Magazin A';spare.name='Magazin B';
    let activePack=pack;
    const latch=place(module(d,'latch'));
    const bounds=new T.Box3().setFromObject(group);
    if(centered)bounds.getCenter(origin).negate();
    const data=group.userData,axis=new T.Euler(),turnPose=new T.Quaternion();
    data.size=bounds.getSize(new T.Vector3());
    data.animate=({reload=0,empty=false,inspect=0,kick=0,time=0}={})=>{
      const outgoing=reload<.436;
      const lift=outgoing?smooth((reload-.183)/.175):smooth((.657-reload)/.157);
      const handoff=outgoing?smooth((reload-.346)/.09):smooth((.519-reload)/.083);
      const check=smooth(inspect/.26)*smooth((1-inspect)/.235);
      const slide=empty?smooth((reload-.711)/.102)*smooth((.91-reload)/.097):0;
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
      latch.position.z+=Math.max(clamp(kick)*.76,slide)*d.sweep;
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
    return {group,get pack(){return activePack;},coating,bounds,model:{...d,style,w:frame.w,h:frame.h,scope:frame.scope,open:frame.open}};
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
      mesh.computeBoundingBox();stock.set(id,mesh);
    }
    const prop=new T.Group(),geometry=stock.get(id);
    prop.add(new T.Mesh(geometry,enamel));prop.userData.size=geometry.boundingBox.getSize(new T.Vector3());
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
window.createTerminalView=function createTerminalView(T,scene,camera,localLight=false){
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
  function clearFX(){plume.clear();if(bounce)bounce.intensity=0;}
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
    const end=new T.Vector3(isLeft?-.447:.426,-.741,.004);
    return ()=>{
      sleeve.position.copy(cuff).applyQuaternion(hand.quaternion).add(hand.position)
        .applyQuaternion(structure.quaternion).add(structure.position);
      delta.subVectors(end,sleeve.position);
      sleeve.scale.y=delta.length();
      sleeve.quaternion.setFromUnitVectors(upperAxis,delta.normalize());
      sleeve.visible=sleeve.position.z<-.025;
    };
  }
  const leftArm=arm(left,true),rightArm=arm(right,false);
  const stripe=foreground(new T.MeshBasicMaterial({color:0xffcd56}));
  const pulse=new T.Mesh(new T.BoxGeometry(.052,.006,.005),stripe);
  pulse.renderOrder=902;structure.add(pulse);
  const charm=tag(structure,paint);
  let current=-1,model=null,pendulum=0,velocity=0,lowering=0,carry=0,tiltSide=0;
  let floatPose=0,lowPose=0,rhythm=0,ambient=.64,returnKick=0,springSpeed=0;
  const wrist=new T.Vector3(),inverse=new T.Quaternion(),gesture=new T.Quaternion(),angles=new T.Euler();
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const pane=lens.geometry,round=new T.CircleGeometry(.5,32);
  function equip(id,mods={}){
    const flags=(mods.laser?1:0)|(mods.extended?2:0)|(mods.silenced?4:0);
    const key=id+'|'+mods.optic+':'+flags+'|'+(mods.skin||'stock');
    if(current===key)return;
    if(visual)structure.remove(visual.group);
    visual=rig(id,mods,paint,false);structure.add(visual.group);
    current=key;model=visual.model;
    lens.geometry=model.scope?round:pane;
    lens.visible=!model.open;
    lens.scale.set(model.w-.027,model.h-.03,1);
    lens.position.z=model.scope?.055:0;
    pulse.visible=!model.open;
    pulse.position.set(0,model.scope?-.119:-.084,model.scope?.137:.115);
    stripe.color.setHex(model.trim);
    charm.position.set(-model.w*.5-.025,model.open?-.085:-.026,.03);
    pendulum=velocity=0;

  }
  function reset(){clearFX();root.visible=false;returnKick=springSpeed=0;lowering=carry=tiltSide=floatPose=lowPose=rhythm=pendulum=velocity=0;}
  reset();
  function update({dt=.016,time=0,weapon=0,aim=0,kick=0,reload=0,swap=0,moving=0,sprint=0,calm=false,stridePhase=0,lean=0,interaction=0,landing=0,feel,motion=1,mods,empty=false,inspect=0,toss=0,airborne=0,crouch=0,lightLevel=.64,quality=2}){
    equip(weapon,mods||undefined);
    root.visible=true;
    const {short,heavy,tower,style}=model;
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
    const warm=plume.update(dt,model,mods||{},aim,camera.aspect,quality,calm||!!(swap||reload||inspect||toss));
    if(bounce)bounce.intensity=quality===2?warm*1.65:0;
    paint.emissive.r+=.29*warm;paint.emissive.g+=.096*warm;paint.emissive.b+=.018*warm;
    visual.coating.material.color.copy(paint.color);
    visual.coating.material.emissive.copy(paint.emissive);
    const ads=clamp(aim),free=1-ads,cycle=stridePhase+.16*Math.sin(stridePhase*2)+.07*weapon;
    const active=calm?0:free*motion,fly=floatPose*active,low=lowPose*active;
    const walk=rhythm*active*(1-.64*floatPose)*(1-.3*lowPose);
    const run=carry*active*(1-.35*floatPose),bump=calm?0:clamp(kick),drop=ease(swap);
    const throwPose=ease(toss/.27)*ease((1-toss)/.43),arc=ease((toss-.22)/.24)*ease((.82-toss)/.30);
    const phase=clamp(reload),smooth=t=>t*t*(3-2*t);
    const load=smooth(clamp(phase/.29))*smooth(clamp((1-phase)/.38)),tilt=load*(calm?.21:1);
    const scale=Math.tan(camera.fov*PI/360)/.666;
    const width=Math.min(1,Math.max(.67+.11*ads,camera.aspect*1.18));
    root.scale.set(scale*width,scale,1);
    const bob=walk*style.bob,swing=Math.sin(cycle);
    // Damped recoil and the small forward impulse of seating a magazine.
    const seat=calm?0:Math.exp(-((phase-.69)**2)/.0017)*load;
    springSpeed+=(bump**3*(heavy?14:9)-springSpeed*16-returnKick*180)*dt;
    returnKick+=springSpeed*dt;
    const reach=model.reach;
    const look=smooth(clamp(inspect/.24))*smooth(clamp((1-inspect)/.245))*free*(1-drop)*(1-load)*(calm?.42:1);
    visual.group.userData.animate({reload:phase,empty,inspect,kick:bump,time});
    const travel=calm?0:load*Math.sin(PI*phase*2);
    const goldBeat=weapon===14?bump**4:0;
    const push=bump*bump*(heavy?.032:tower?.026:short?.014:.02)+goldBeat*.029;
    const settle=Math.sin(time*2.1+weapon*.24)*.0018*active;
    structure.position.set(free*(tower?.166:short?.148:.144)+swing*bob+.021*tilt+.065*run+.065*drop+.118*throwPose,
      free*(tower?-.19:short?-.176:-.167)-Math.cos(cycle*2)*bob-(calm?.34:.65)*drop+(model.pistol?.364:.324)*tilt-.104*run+push*.43*free+settle-.082*throwPose-.036*fly+.021*low,
      -.618+.073*ads-.145*Math.max(0,1-camera.aspect)*ads+push-.05*drop+.024*run-.316*tilt-.027*low-.04*fly);
    structure.rotation.set(.105*free+goldBeat*.068*free+1.3*push*free-.28*drop+.094*tilt-.083*run+.047*fly-.02*low,
      (short?.207:tower?.129:.153)*free+(.26+.38*style.lean)*tilt+style.run*run+style.arc*drop+.057*fly,
      -.012*free-(.17+.66*style.roll)*tilt-(.09+style.lean*.19)*run+swing*bob*.95+.053*travel-(.12+style.roll*.28)*drop-.044*low+.06*fly,'YXZ');
    // Keep the exchange above the thumb controls on narrow displays.
    const fitExchange=tilt*ease((1.02-camera.aspect)/.58);
    structure.position.z-=.46*fitExchange;
    structure.position.x+=.064*fitExchange;
    structure.position.y+=.061*fitExchange;
    left.position.set(-.014-.064*load-.027*travel,-.209-.18*load+.038*travel,-reach+load*(reach-.109));
    left.rotation.set(.21*travel,.19*travel,-.4*tilt);
    right.position.set(.029,-.259-.022*load,model.pistol?.09:.175);
    right.rotation.z=-.08*tilt;
    if(!calm){
      const weight=feel.weight;
      const lift=Math.sin(phase*PI*2)*tilt;
      const swingIn=smooth(clamp((phase-.017)/.172))*smooth(clamp((.874-phase)/.2));
      // The glove follows the removable pack through the same eased path.
      const pack=visual.pack.position;
      left.position.x+=(pack.x-(model.cargo?.046:.005)-left.position.x)*swingIn;
      left.position.y+=(pack.y-(model.pistol?.03:.139)-left.position.y)*swingIn+.012*lift-.25*lowering;
      left.position.z+=(pack.z-left.position.z)*swingIn;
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
      structure.rotation.x+=returnKick*(1-.61*ads)-seat*.022;
      structure.position.z+=returnKick*.51-seat*.016;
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
    right.userData.poseFingers(.088*relax+.043*bump,.029*look,.24*relax);
    leftArm();rightArm();
    const tick=clamp(dt*24)/24;
    const drive=swing*walk*.32+tilt*.55+push*6-drop*.42;
    velocity+=((drive-pendulum)*108-velocity*8)*tick;
    pendulum+=velocity*tick;
    charm.rotation.set(calm?0:.14*Math.sin(cycle*.33)*walk,.24,calm?0:pendulum);
    charm.visible=free>.18&&!model.pistol;
    pulse.scale.x=reload?Math.max(.04,reload):1;
    stripe.opacity=calm?1:.62+.25*Math.sin(time*3)+bump*.12;
  }
  return {update,reset,shot:plume.shot,clearFX};
};
})();
