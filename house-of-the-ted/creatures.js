'use strict';
House.creatures = function(world){
  const {V,T,scene,group,mesh,shadow,mat}=world;
  const dark=0x17151c,rust=0x863a23,iron=0x45505b,steel=0x96a2aa,skin=0xabb098,flesh=0x813833,
    bone=0xe3d3ad,red=0xfa2418,amber=0xffb528,gold=0xffd862,cyan=0x5fffea,green=0x56e885;
  const build=House.anatomy(world);
  const sparks=[],actors=[],fragments=[];
  // Carry the world-space pose across the instant a fitting tears free.
  // The detached meshes share geometry but have no hit zones or actor links.
  function detach(source,velocity,spin,hide=true){
    if(!source||fragments.length>=42)return;
    source.updateWorldMatrix(true,true);
    const piece=group(scene),at=source.getWorldPosition(new V());
    piece.position.copy(at);
    source.traverseVisible(m=>{
      if(!m.isMesh)return;
      const copy=new T.Mesh(m.geometry,m.userData.normal||m.material);
      m.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale);
      copy.position.sub(at);piece.add(copy);
    });
    if(hide){source.visible=false;source.severed=true;}
    fragments.push({piece,velocity,spin,t:0});
  }
  function smash(a,at){
    const pieces=a.zones.filter(m=>m.visible&&m.position.z>.04);
    pieces.slice(0,15).forEach((m,i)=>{
      const side=i%2?-1:1;
      detach(m,new V(side*(.58+i%4*.34),1.29+i%5*.48,1.1+i%3*.72),side*(4+i%6));
    });
    impact(at,a.material||'dust',1.85);
    if(a.breakable)world.pulse(at,a.material==='ice'?0x8df9ff:0xffb045,9);
  }
  function mount(a){
    const foot=group(a.root.parent);
    foot.position.copy(a.root.position);
    const y=foot.position.y;
    mesh(foot,'tube',enamel(iron),0,-y*.5,-.28,.129,y,.129);
    mesh(foot,'box',enamel(dark),0,-y+.06,-.28,.54,.12,.49);
    mesh(foot,'box',enamel(steel),0,0,-.18,.77,.79,.11);
    for(let i=-1;i<2;i++)mesh(foot,'tube',enamel(i?dark:rust),i*.137,-.02,-.099,.06,.57,.06).rotation.z=i*.34;
  }
  const surfaces={flesh:[0x741e22,0x4e181a],fabric:[0x702326,0x655049],bone:[0xe7cb97,0x8f432b],
    metal:[0xffb941,0xffffc1],glass:[0xdbfcff,0x90aabc],ice:[0xb2efff,0xe3faff],dust:[0x8e8075,0x605c59]};
  function burst(point,color,n=9,kind='spark'){
    for(let j=0;j<n&&sparks.length<105;j++){
      const hot=kind==='spark'||kind==='metal',glass=kind==='glass'||kind==='ice',r=Math.random()*.024+.009;
      const p=mesh(scene,glass?'cone':'rock',Array.isArray(color)?color[j%2]:color,
        point.x,point.y,point.z,r*(glass?2.1:1),r*(hot?5.7:glass?3.7:1.53),r,hot||glass);
      const v=new V(Math.random()*2-1,Math.random()*1.49-.24,Math.random()-.19).multiplyScalar(hot?4.6:glass?3.79:2.1);
      sparks.push({p,v,hot,life:(glass?.51:.17)+Math.random()*.249});
    }
  }
  function impact(point,kind='dust',power=1){
    burst(point,surfaces[kind]||surfaces.dust,Math.ceil((kind==='flesh'?6:10)*power),kind);
    if(['metal','glass','ice','dust'].includes(kind))world.residue.smoke(point,1);
    if(kind==='metal'||kind==='ice')world.pulse(point,kind==='ice'?0x88dfff:0xffac46,6);
  }
  function particles(dt){
    for(let i=fragments.length-1;i>=0;i--){
      const f=fragments[i],m=f.piece,v=f.velocity;
      f.t+=dt;v.y-=9.81*dt;m.position.addScaledVector(v,dt);
      m.rotation.x+=dt*f.spin;m.rotation.z+=dt*f.spin*.72;
      if(m.position.y<.07){
        m.position.y=.07;v.y=Math.abs(v.y)*.27;v.z*=.67;v.x*=.71;f.spin*=.51;
      }
      m.scale.setScalar(1-T.MathUtils.smoothstep(f.t,1.08,1.63));
      if(f.t>=1.63){m.removeFromParent();fragments.splice(i,1);}
    }
    for(let i=sparks.length-1;i>=0;i--){
      const a=sparks[i];a.p.position.addScaledVector(a.v,dt);a.v.y-=9.81*dt;
      a.p.rotation.z=-Math.atan2(a.v.x,a.v.y);a.p.rotation.x+=dt*9;
      if(a.p.position.y<.019){a.p.position.y=.019;a.v.y=Math.abs(a.v.y)*.23;a.v.x*=.63;}
      if(a.hot)a.p.scale.multiplyScalar(Math.exp(-3.7*dt));
      if((a.life-=dt)<=0){a.p.removeFromParent();sparks.splice(i,1);}
    }
  }
  const worn=new Map();
  function enamel(color,map=6){
    const key=map+'-'+color;
    if(!worn.has(key)){
      const m=new T.MeshPhongMaterial({map:world.surface(map),color,shininess:21,specular:0x414044});
      m.userData.surface='metal';worn.set(key,m);
    }
    return worn.get(key);
  }
  // Build visible fittings in the destination hall without making them
  // targetable or starting their timers during the approach.
  function make(id,role='enemy',boss=null,stage=null){
    const parent=stage?.hall||scene;
    const spec=House.types[id]||House.types.shift,model=boss?.model||id;
    const human=role==='civil',big=!!boss,modelScale=big?({rat:2.12,colony:1.93,ice:1.85,mill:1.62,mech:1.59,cook:1.61})[model]:human?1:spec.size;
    const root=group(parent),body=group(root),limbs=[],zones=[],head=group(body),arms=[],legs=[],rotors=[];
    const a={id,role,spec,boss,root,body,head,limbs,arms,legs,zones,rotors,scale:modelScale,age:0,hurt:0,dead:false,hp:spec.hp,
      shadow:shadow(parent,0,0,0,1.56*modelScale,1.28*modelScale),height:2,focus:null};
    (stage?.arrivals||actors).push(a);
    function part(parent,shape,c,x,y,z,w,h,d,zone='body',lit=false){
      if(!lit&&typeof c==='number'&&(role==='item'||role==='hazard'))c=enamel(c,id==='cache'?7:6);
      const m=mesh(parent,shape,c,x,y,z,w,h,d,lit);m.userData={actor:a,zone,normal:m.material,surface:m.material.userData.surface||"metal"};
      zones.push(m);return m;
    }
    const ball=(p,...args)=>part(p,'ball',...args),box=(p,...args)=>part(p,'box',...args),
      pipe=(p,...args)=>part(p,'tube',...args),rock=(p,...args)=>part(p,'rock',...args);
    function core(p,x,y,z,size,zone='core',col=red){
      part(p,'ring',dark,x,y,z,size*1.31,size*1.31,size*.53,zone);
      ball(p,col,x,y,z,size,size,size*.68,zone,true);
      ball(p,0xffedaa,x-size*.09,y+size*.09,z+size*.28,size*.44,size*.45,size*.26,zone,true);
    }
    if(role==='item'||role==='hazard'){
      a.height=.59;
      if(role==='hazard'){
        if(id==='pan'){
          pipe(body,iron,0,0,0,.84,.16,.84).rotation.x=1.57;
          part(body,'ring',steel,0,0,.09,.82,.82,.14);
          box(body,rust,0,-.55,0,.105,.65,.14);
        }else if(id==='blade'){
          pipe(body,steel,0,0,0,.68,.085,.68).rotation.x=1.57;
          for(let j=0;j<8;j++)box(body,bone,0,0,0,.075,.782,.075).rotation.z=j*.393;
        }else if(id==='knife'){box(body,steel,0,.122,0,.194,.557,.086);box(body,rust,0,-.22,0,.097,.177,.11);}
        else if(id==='splinter'){
          for(let j=-1;j<=1;j++)part(body,'cone',bone,j*.106,0,0,.169,.786,.154).rotation.z=-j*.34;
        }else rock(body,id==='hail'?cyan:0x87b52b,0,0,0,.53,.65,.52);
        core(body,0,0,.17,.26);
      }else if(['case','fuse','frost','gauge'].includes(id)){
        const ice=id==='frost',round=id==='gauge',power=id==='fuse';
        a.material=ice?'ice':power?'metal':'glass';a.height=.55;
        const edge=ice?0x739da9:power?0xbe861e:iron;
        box(body,edge,0,0,0,.846,.835,.29);
        box(body,dark,0,0,.151,.746,.73,.061);
        if(round){
          pipe(body,steel,0,0,.204,.673,.119,.673).rotation.x=1.57;
          pipe(body,bone,0,0,.279,.548,.061,.548).rotation.x=1.57;
          for(let j=-3;j<=3;j++)box(body,iron,.2*Math.sin(j*.64),.2*Math.cos(j*.64),.318,.028,.065,.019).rotation.z=-j*.64;
          box(body,red,.047,.033,.34,.035,.317,.023,'body',true).rotation.z=-.81;
          for(const s of [-1,1])pipe(body,rust,.43*s,0,0,.14,.53,.14);
        }else if(power){
          for(let i=-1;i<=1;i++){
            box(body,steel,i*.207,0,.23,.114,.499,.116);
            box(body,red,i*.207,0,.303,.096,.22,.07,'body',true);
          }
          for(const s of [-1,1])box(body,iron,0,s*.232,.278,.63,.086,.089);
        }else{
          for(let j=-1;j<=1;j++){
            pipe(body,ice?0x85cced:0x7ca99f,j*.19,0,.205,.168,.53,.165);
            box(body,ice?cyan:0x99dfcf,j*.19-.046,.04,.286,.031,.324,.018,'body',true);
          }
          for(const s of [-1,1])box(body,steel,.314*s,0,.249,.044,.665,.07);
          box(body,bone,.057,.039,.304,.019,.514,.016,'body',true).rotation.z=-.61;
        }
        for(const s of [-1,1])box(body,edge,0,s*.382,.21,.88,.097,.167);
        a.glint=group(body,.284,.29,.371);a.glint.visible=false;
        for(const theta of [0,Math.PI/2])box(a.glint,gold,0,0,0,.032,.213,.036,'body',true).rotation.z=theta;
      }else if(id==='token'){
        a.height=.4;
        pipe(body,gold,0,0,0,.59,.09,.59,'body',true).rotation.x=1.57;
        pipe(body,0x6d3214,0,0,.047,.48,.043,.48).rotation.x=1.57;
        part(body,'ring',gold,0,0,.082,.49,.49,.097,'body',true);
        box(body,gold,0,.099,.09,.26,.061,.02,'body',true);
        box(body,gold,0,-.016,.09,.065,.262,.02,'body',true);
      }else if(id==='tank'){
        pipe(body,0xdd3724,0,0,0,.68,1.41,.68);
        for(const s of [-1,1])ball(body,0xae2216,0,s*.645,0,.664,.304,.664);
        for(let i=0;i<4;i++)box(body,bone,-.197,.33-i*.036,.281,.094,.018,.038).rotation.y=-.51;
        for(const s of [-1,1])pipe(body,iron,0,s*.57,0,.71,.09,.71);
        box(body,gold,0,0,.35,.32,.32,.024,'core',true).rotation.z=.785;
        box(body,dark,0,0,.37,.053,.19,.013);
        pipe(body,steel,0,.8,0,.19,.24,.19);
        part(body,'ring',rust,0,.93,0,.36,.35,.13).rotation.x=1.57;
      }else if(id==='cache'){
        box(body,0x663e26,0,0,0,.94,.9,.85);
        for(let i=-1;i<=1;i++)box(body,0x9e7141,i*.29,0,.43,.25,.78,.035);
        for(const s of [-1,1]){
          box(body,steel,0,s*.35,.46,1,.105,.081);
          box(body,iron,s*.407,0,.451,.085,.87,.076);
          for(const y of [-.351,.351])rock(body,steel,s*.41,y,.52,.062,.062,.042);
          box(body,0xbd9451,0,0,.498,.934,.091,.037).rotation.z=s*.688;
        }
        box(body,iron,0,.177,.54,.17,.294,.042);
        box(body,amber,0,.224,.567,.097,.04,.014,'body',true);
      }else if(id==='bonus'){
        pipe(body,gold,0,0,0,.48,.59,.48,'body',true);
        for(const s of [-1,1])pipe(body,steel,0,s*.28,0,.5,.06,.5);
        part(body,'ring',rust,0,0,.236,.29,.29,.12);
      }else if(id==='heater'||id==='breaker'){
        box(body,iron,0,0,0,.97,1.16,.42);
        for(let i=-2;i<=2;i++)box(body,id==='heater'?0xff6723:amber,0,i*.193,.24,.77,.093,.1,'body',true);
        core(body,0,0,.31,.43,'core',gold);
      }else if(id==='file'){
        box(body,0xb62621,0,0,0,.569,.711,.102);
        box(body,bone,0,0,.075,.49,.585,.056);
        for(let j=0;j<5;j++)box(body,iron,0,-.17+j*.068,.108,.343,.025,.02);
        box(body,red,.098,.188,.112,.173,.078,.027,'body',true);
      }else{
        box(body,dark,0,0,0,.91,.711,.483);
        for(const s of [-1,1]){
          box(body,amber,s*.367,0,0,.101,.726,.51);
          box(body,steel,0,s*.318,.247,.94,.075,.082);
          for(const y of [-.312,.312])rock(body,bone,s*.366,y,.302,.051,.056,.037);
          box(body,iron,s*.152,.404,0,.042,.128,.081);
          box(body,0xffbc38,s*.371,.021,.258,.047,.284,.026,'body',true);
        }
        box(body,steel,0,.469,0,.352,.054,.081);
        if(id==='crate'){
          box(body,gold,0,.071,.261,.498,.09,.038,'body',true);
          box(body,gold,-.127,.021,.263,.237,.048,.032,'body',true);
          box(body,gold,.154,-.074,.261,.111,.213,.032,'body',true).rotation.z=.278;
          part(body,'ring',gold,.03,-.027,.263,.126,.144,.031,'body',true);
          for(const side of [-1,1])box(body,iron,side*.241,-.451,0,.164,.513,.348);
        }else core(body,0,0,.26,.378,'core',amber);
      }
    }else{
      build(a,part);
      for(const m of a.zones)m.castShadow=!m.material.isMeshBasicMaterial;
      // Cache only local support surfaces. Fully articulated poses are measured
      // again for a fall, crawl or inversion, never against a fixed upright box.
      a.support=a.zones.filter(m=>m.userData.zone==='leg');
      if(!a.support.length||['crawl','squid','mimic','eel','colony','bot'].includes(a.id))a.support=a.zones;
    }
    a.height*=modelScale;root.scale.setScalar(modelScale);
    return a;
  }
  function floor(a,all=false){
    let y=Infinity;
    for(const m of all?a.zones:a.support){
      if(all&&a.dead){
        let parent=m;
        while(parent!==a.root&&parent.visible)parent=parent.parent;
        if(parent!==a.root)continue;
      }
      const e=m.matrixWorld.elements,pos=m.geometry.attributes.position.array;
      for(let j=0;j<pos.length;j+=3)y=Math.min(y,e[1]*pos[j]+e[5]*pos[j+1]+e[9]*pos[j+2]+e[13]);
    }
    return y;
  }
  function pose(a,t,wind=0){
    const {root,body}=a;
    if(a.role==='item'){
      body.rotation.y=.13*Math.sin(t*2);
      if(a.glint)a.glint.scale.setScalar(.62+.38*Math.sin(5*t));
      if(a.id==='token'){
        const f=a.emerge||0;
        body.position.y=.32*Math.sin(Math.PI*f)+.063*Math.sin(t*4);
        body.position.z=.4*f;body.rotation.y=.64*Math.sin(t*3)+Math.PI*2*f;
      }
    }
    else if(a.role==='hazard')body.rotation.z=t*11;
    else{
      House.animate(a,t,wind);
      const inverted=a.entry==='vent'&&Math.abs(root.rotation.z)>.05;
      if((!a.air||a.dead)&&!inverted){
        root.updateMatrixWorld(true);
        const y=floor(a,a.dead);
        body.position.y+=(root.position.y-y)/a.scale;
      }
    }
    const hot=a.hurt>(a.hitTime||.16)*.64;
    if(a.flash!==hot){
      for(const m of a.zones)m.material=hot&&(!a.struck||m.userData.zone===a.struck)?
        mat(m.userData.surface==='metal'?0xffbe63:0xff7661,true):m.userData.normal;
      a.flash=hot;
    }
    const y=root.position.y,ground=a.boss&&a.id==='mill'?.132:.027;
    a.shadow.position.set(root.position.x,ground,root.position.z);
    a.shadow.visible=root.visible&&!a.submerged&&y<1.58&&a.role!=='hazard';
    if(a.boss)a.shadow.scale.set(2.56*a.scale,1.97*a.scale,1);
    root.updateMatrixWorld(true);
  }
  function react(a,h,damage,crit){
    const {zone,surface}=h.object.userData;
    a.hitSide=h.point.x>a.root.position.x?-1:1;
    a.struck=zone;a.heavy=damage>=3||crit||zone==='leg';
    a.hitTime=a.hurt=a.heavy?.357:.223;
    a.freeze=zone==='leg'?.31:a.heavy?.16:.063;
    impact(h.point,surface,crit?1.45:1);
    if(zone==='shoulder'&&surface==='metal'&&a.arms.length){
      const shell=a.arms[Number(a.hitSide<0)]?.shell;
      if(shell&&!shell.broken){shell.broken=true;shell.visible=false;impact(h.point,'metal',1.48);}
    }
  }
  function remove(a){
    const i=actors.indexOf(a);if(i<0)return;
    actors.splice(i,1);a.root.removeFromParent();a.shadow.removeFromParent();
  }
  function clear(){
    for(const a of actors.slice())remove(a);
    for(const s of sparks)s.p.removeFromParent();
    for(const f of fragments)f.piece.removeFromParent();
    sparks.length=fragments.length=0;
  }
  // Bake a held pose once per subject. A single draw per material suffices for
  // the figures behind glass. No live actor or target survives in the backdrop.
  const specimens=new Map();
  world.setSpecimen((parent,variant)=>{
    const id=['runner','cashier','vial'][variant%3];
    if(!specimens.has(id)){
      const a=make(id),batches=new Map();
      pose(a,.38);a.head.rotation.x=.62;a.head.rotation.z=variant%2?-.34:.23;
      for(const arm of a.arms){arm.rotation.x=-.09;arm.rotation.z=arm.side*.17;arm.elbow.rotation.x=-.43;}
      a.root.updateMatrixWorld(true);
      a.root.traverseVisible(m=>{
        if(!m.isMesh)return;
        const mat=m.material;
        if(!batches.has(mat))batches.set(mat,{position:[],normal:[],uv:[],color:[]});
        const batch=batches.get(mat),g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
        g.applyMatrix4(m.matrixWorld);
        for(const k of Object.keys(batch)){
          const src=g.getAttribute(k);
          if(src)for(const value of src.array)batch[k].push(value);
        }
        g.dispose();
      });
      const baked=new T.Group();
      for(const [mat,attrs] of batches){
        const geom=new T.BufferGeometry();
        for(const [name,values] of Object.entries(attrs))if(values.length)
          geom.setAttribute(name,new T.Float32BufferAttribute(values,name==='uv'?2:3));
        baked.add(new T.Mesh(geom,mat));
      }
      remove(a);specimens.set(id,baked);
    }
    const figure=specimens.get(id).clone();parent.add(figure);return figure;
  });
  return {make,actors,burst,particles,mount,smash,detach,fragments,pose,remove,clear,impact,react,floor};
};
