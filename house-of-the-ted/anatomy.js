'use strict';
// Metres, +Z towards the player. Immutable meshes and materials are shared between
// actors. Each animated pivot and each detachable piece stays local to its owner.
House.anatomy=function({T,V,group,surface}){
  const geometries=new Map(),paints=new Map(),pi=Math.PI,sides=[-1,1];
  const skin=0,muscle=1,bone=2,fur=3,cloth=4,linen=5,iron=6,rust=7,ice=13,plate=14;
  function material(tex,tint=0xffffff){
    const key=tex+':'+tint;
    if(!paints.has(key)){
      const metal=[iron,plate,rust].includes(tex);
      const m=new T.MeshPhongMaterial({map:surface(tex),color:tint,vertexColors:true,
        specular:metal?0x525052:tex===ice?0x7b9abc:tex===muscle?0x513637:0x181616,
        shininess:metal?23:tex===ice?61:11,side:T.DoubleSide});
      m.userData.surface=metal?'metal':tex===ice?'ice':tex===bone?'bone':[cloth,linen].includes(tex)?'fabric':'flesh';
      paints.set(key,m);
    }
    return paints.get(key);
  }
  function grey(v){return [v,v,v];}
  function geometry(key,build){
    if(geometries.has(key))return geometries.get(key);
    const pos=[],uv=[],index=[],colors=[];
    build((x,y,z,u,v,shade=1)=>{pos.push(x,y,z);uv.push(u,v);colors.push(...grey(shade));},index);
    const geo=new T.BufferGeometry();
    for(const [name,buffer,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
      geo.setAttribute(name,new T.Float32BufferAttribute(buffer,n));
    geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
    geometries.set(key,geo);return geo;
  }
  function join(index,i,n){
    index.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1);
  }
  // Rings describe the actual silhouette, including displaced centres, flattened
  // chest, boot toe, pinched waist, overhanging brow and uneven cloth hems.
  function section(rows,n=12,ragged=0){
    return geometry('s'+JSON.stringify([rows,n,ragged]),(vertex,idx)=>{
      rows.forEach(([y,rx,rz,z=0,x=0,shade=1],j)=>{
        for(let i=0;i<=n;i++){
          const angle=(i/n-.5)*2*pi,dx=Math.sin(angle),dz=Math.cos(angle);
          const tear=j?0:ragged*Math.sin(5*angle+.6);
          vertex(x+dx*rx,y+tear,z+rz*dz,i/n,j/(rows.length-1),shade*(.91+.09*dz));
          if(i<n&&j<rows.length-1)join(idx,j*(n+1)+i,n);
        }
      });
      for(let i=1;i<n-1;i++){
        const k=(rows.length-1)*(n+1);
        idx.push(0,i+1,i,k,k+i,k+i+1);
      }
    });
  }
  // Cross-sections perpendicular to the centreline. Transport the frame around
  // bends so veins, horns, cables and digits have continuous UVs.
  function sweep(points,n=7){
    return geometry('p'+JSON.stringify([points,n]),(vertex,idx)=>{
      const path=points.map(p=>new V(...p)),v=new V(),axis=new V();
      path.forEach((p,j)=>{
        const tangent=path[Math.min(path.length-1,j+1)].clone().sub(path[Math.max(0,j-1)]).normalize();
        if(!j)axis.set(...(Math.abs(tangent.x)<.8?[1,0,0]:[0,0,1]));
        const b=new V().crossVectors(tangent,axis).normalize();axis.crossVectors(b,tangent).normalize();
        for(let i=0;i<=n;i++){
          const r=points[j][3],q=2*pi*i/n;
          v.copy(p).addScaledVector(axis,r*Math.cos(q)).addScaledVector(b,(points[j][4]??r)*Math.sin(q));
          vertex(v.x,v.y,v.z,i/n,j/(path.length-1),j===0?.64:.96);
          if(i<n&&j<path.length-1)join(idx,j*(n+1)+i,n);
        }
      });
      const end=(path.length-1)*(n+1);
      for(let i=1;i<n-1;i++)idx.push(0,i+1,i,end,end+i,end+i+1);
    });
  }
  function faceMesh(variant){
    return geometry('face'+variant,(vertex,idx)=>{
      const n=20;
      // Chin to brow. Eye line at 74% and mouth at 26% of the face map.
      const rows=[[-.161,.047,.097,0],[-.138,.082,.137,.07],[-.098,.104,.149,.2],
        [-.075,.108,.142,.27],[-.052,.111,.152,.34],[-.023,.121,.152,.45],
        [.006,.134,.149,.55],[.032,.13,.15,.65],[.057,.132,.15,.74],
        [.08,.134,.161,.82],[.101,.136,.153,.91],[.124,.13,.134,1]];
      rows.forEach(([y,w,d,v],j)=>{
        for(let i=0;i<=n;i++){
          const u=i/n,t=u*2-1,f=Math.abs(t);
          const bump=(x,y,s)=>Math.exp(-((t-x)**2+(v-y)**2*4)/s);
          const nose=bump(variant===1?-.09:0,.49,.039)*.052+bump(0,.65,.049)*.026;
          const orbit=bump(.44,.74,.043)+bump(-.44,.74,.043);
          const cheek=bump(-.69,.58,.055)+bump(.69,.58,.055);
          vertex(t*w,y+.006*t*(variant-1),d*Math.sqrt(1-.82*f*f)+nose-.026*orbit+.017*cheek,
            u,v,(1-.47*orbit)*(1-.3*f**4));
          if(i<n&&j<rows.length-1)join(idx,j*(n+1)+i,n);
        }
      });
    });
  }
  const pale=0xc2d0c2,ash=0x696866,leather=0x413432,dark=0x181a1d,steel=0xa7aeb0,
    red=0xff3820,yellow=0xe49131,cyan=0x94ddff;
  return function build(a,part){
    const {body,head,id,boss,arms,legs,limbs,rotors}=a,big=!!boss,civil=a.role==='civil';
    const raised=big||['butcher','cook','guard','grinder','armor','vendor'].includes(id);
    const make=(p,geo,tex,zone='body',tint,x=0,y=0,z=0)=>part(p,geo,material(tex,tint),x,y,z,1,1,1,zone);
    const form=(p,tex,rows,zone='body',tint,rag=0,n=12)=>make(p,section(rows,n,rag),tex,zone,tint);
    const path=(p,tex,pts,zone='body',tint,n=7)=>make(p,sweep(pts,n),tex,zone,tint);
    function hard(p,shape,tex,x,y,z,w,h,d,zone='body',tint=0xffffff){
      // Built-in solids have no colour attribute.
      const m=part(p,shape,tint,x,y,z,w,h,d,zone);
      const key='solid:'+tex+':'+tint;
      if(!paints.has(key)){
        const paint=material(tex,tint).clone();paint.vertexColors=false;paints.set(key,paint);
      }
      m.userData.normal=m.material=paints.get(key);m.userData.surface=m.material.userData.surface;return m;
    }
    const slab=(p,...args)=>hard(p,'box',...args),ring=(p,...args)=>hard(p,'ring',...args),
      pipe=(p,...args)=>hard(p,'tube',...args),facet=(p,...args)=>hard(p,'rock',...args);
    const light=(p,x,y,z,w,h,d,zone='core',c=red)=>part(p,'ball',c,x,y,z,w,h,d,zone,true);
    function lens(p,x,y,z,r,zone='core',c=red){
      ring(p,iron,x,y,z,r*1.3,r*1.3,r*.8,zone,steel);
      hard(p,'ball',muscle,x,y,z+.018,r,r,.49*r,zone,0xffffff);
      light(p,x,y,z+r*.214,r*.616,r*.628,.23*r,zone,c);
      light(p,x-r*.077,y+r*.072,z+r*.323,.231*r,.247*r,.091*r,zone,0xffe0ab);
    }
    function saw(p,x,y,z,r){
      const blade=group(p,x,y,z);rotors.push(blade);
      pipe(blade,iron,0,0,0,r*1.73,.065,r*1.73).rotation.x=pi/2;
      for(let i=0;i<15;i++){
        const q=i*2*pi/15;
        slab(blade,i%4?iron:rust,r*.87*Math.sin(q),r*.87*Math.cos(q),0,.085,.16,.036).rotation.z=-q-.54;
      }
      ring(blade,rust,0,0,.038,r,r,.26);pipe(blade,iron,0,0,.06,.13,.12,.13).rotation.x=pi/2;
    }
    function humanHead(){
      const v=['ice','snow'].includes(id)?3:['cashier','vial','runner'].includes(id)?2:['guard','armor','hook'].includes(id)?0:raised?1:0;
      const face=civil?0xf1c495:v===3?0x98c9ea:pale;
      form(head,civil?bone:skin,[[-.14,.066,.073,.03],[-.065,.113,.107,-.012],
        [.024,.139,.134,-.021],[.113,.14,.15,-.017],[.175,.12,.125,-.016],
        [.21,.073,.083,-.02],[.224,.018,.026,-.02]],'head',face);
      if(!civil){
        if(id==='butcher')for(const s of sides){
          path(head,iron,[[s*.15,.112,-.079,.024],[s*.15,.012,.083,.027],[s*.079,-.064,.171,.019]],'head');
          slab(head,iron,0,-.089,.158,.19,.111,.041,'head',ash);
          for(let i=-3;i<=3;i++)slab(head,iron,.026*i,-.097,.181,.012,.079,.014,'head',dark);
        }
        make(head,faceMesh(v),16+v,'head',0xffffff);
        for(const s of sides){
          path(head,skin,[[s*.117,.034,.014,.036],[s*.149,.05,.008,.028],[s*.147,-.019,.003,.014]],'head',face);
          light(head,s*.06,.058,.12,.016,.011,.014,'head',v===3?cyan:0xff7a34);
          path(head,skin,[[s*.094,-.048,.092,.025],[s*.081,-.126,.104,.018],[s*.032,-.158,.103,.014]],'head',face);
        }
        a.jaw=group(head,0,-.056,.046);
        path(a.jaw,skin,[[-.083,-.035,.025,.025],[-.06,-.083,.073,.023],
          [0,-.099,.088,.032],[.058,-.082,.07,.025],[.092,-.026,.028,.019]],'head',face);
        for(let i=-2;i<3;i++)if(i!==1||v===1)
          path(a.jaw,bone,[[i*.019,-.071,.099,.009],[i*.02,-.047+.005*(i%2),.105,.006]],'head');
        if(!big&&['lobster','crawl','shard','hook','grinder'].includes(id))
          path(head,muscle,[[.119,.115,.075,.022],[.113,.022,.108,.028],[.079,-.052,.13,.013],[.056,-.123,.126,.005]],'head');
      }else{
        form(head,bone,[[-.134,.059,.059,.074],[-.07,.108,.108,.048],[.039,.13,.131,.035],[.127,.12,.112,.021]],'head',face);
        for(const s of sides)light(head,s*.054,.046,.154,.032,.013,.011,'head',dark);
        path(head,bone,[[0,.063,.148,.013],[0,-.001,.188,.024],[0,-.017,.152,.022]],'head',face);
        slab(head,skin,0,-.063,.154,.072,.009,.014,'head',leather);
      }
      if(['shift','armor','security','repair','foreman','cold'].includes(id)){
        const c=id==='shift'?0xef9c31:id==='armor'?0x576674:0xffcc67;
        form(head,iron,[[.083,.153,.168],[.115,.17,.183],[.2,.141,.148],[.242,.082,.091],[.248,.018,.03]],'head',c);
        form(head,iron,[[.087,.176,.217,.026],[.103,.181,.214,.025]],'head',c);
        slab(head,iron,0,.173,.156,.094,.054,.022,'head',steel);
        if(id==='armor')slab(head,iron,-.104,.01,.146,.087,.124,.021,'head',ash).rotation.z=.19;
      }else if(['cashier','lab','service','cook','hook'].includes(id)&&!big){
        const hair=id==='cook'?linen:fur;
        form(head,hair,[[.09,.143,.153],[.144,.149,.161],[.216,.101,.127],[.233,.032,.04]],'head',id==='cook'?0xd3d3c4:leather,.018);
        if(id!=='cook')for(let i=0;i<11;i++){
          const q=(i-5)*.353,x=Math.sin(q)*.125,z=-Math.cos(q)*.123;
          path(head,fur,[[x,.139,z,.041],[x*1.13,.036,z,.034],[x*1.14,-.107,z-.04,.029],[x*1.04,-.23-.054*Math.cos(i),z-.06,.006]],'head',leather);
        }
      }
    }
    function hand(p,s,tex){
      const tint=civil?0xe8bb91:pale;
      form(p,tex,[[-.134,.047,.029,.025],[-.09,.072,.042,.013],[-.05,.057,.043],[.012,.04,.034]],'arm',tint);
      for(let j=0;j<4;j++){
        const x=s*(j-1.5)*.031,h=.205-.018*Math.abs(j-1),tip=civil?.025:.067;
        path(p,tex,[[x,-.106,.02,.019],[x*1.27,-.16,.038,.016],[x*1.24,-h,tip,.012],
          [x*1.17,-h-.012,tip+.029,.007]],'arm',tint,5);
        if(!civil)path(p,bone,[[x*1.2,-h,tip+.018,.01],[x,-h+.006,tip+.062,.001]],'arm',ash,5);
      }
      path(p,tex,[[-s*.041,-.044,.019,.026],[-s*.075,-.084,.068,.02],[-s*.052,-.135,.087,.011]],'arm',tint);
    }
    function biped(){
      a.human=true;
      const isCold=['snow','ice'].includes(id),slim=['runner','cashier','vial','shard'].includes(id);
      const width=big?(id==='mech'?.322:.417):raised?.337:slim?.215:.263;
      const color=civil?0x63cead:({shift:0x83a8b8,runner:0xba6b54,cashier:0xad4144,guard:0x605f53,
        armor:0x4e647d,hook:0x92705b,vendor:0xd9a645,cook:0xd8cdb9,butcher:0x825f55,grinder:0x5f686e}[id]||0xb1c1ca);
      const bare=isCold||['shard','vial','lobster','mech'].includes(id);
      const coat=bare?skin:id==='cook'||id==='cashier'||civil?linen:cloth,coatTint=bare?isCold?0xbce9ff:pale:color;
      const hip=a.hip=group(body,0,.94,0),chest=a.chest=group(hip,0,.094,0);
      const w=width,d=raised?.218:.159;
      const trousers=civil?0x718471:({shift:0x839aab,cook:0x9a9480,butcher:0x87594d,grinder:0x504e46,
        cashier:0x423541,guard:0x65764c,armor:0x424e6c,hook:0x632e26,runner:0x886051,vendor:0xb5844a,
        crawl:0x889fb3,mech:0x4f6375,mill:0x784234}[id]||0x706963);
      form(hip,cloth,[[-.131,w*.68,d*.64],[0,w*.85,d*.89],[.114,w*.78,d*.85]],'body',trousers,.021);
      if(id==='cashier'||id==='vial')form(hip,linen,[[-.248,w*1.16,d*1.08],[-.112,w*.95,d*.99],
        [.056,w*.852,d*.94]],'body',id==='cashier'?0x672222:0x93ad9e,.077);
      form(hip,iron,[[.035,w*.87,d*.95],[.111,w*.84,d*.94]],'body',leather);
      slab(hip,iron,.017,.077,d*.98,.12,.074,.036);
      form(chest,coat,[[-.035,w*.76,d*.81],[.075,w*.71,d*.87,.009],[.181,w*.81,d,.016],
        [.305,w,d*1.16,.012],[.443,w*1.09,d*1.09],[.517,w*.92,d*.94,-.016],[.585,w*.49,d*.67],
        [.614,w*.27,d*.48]],'body',coatTint,.022);
      // Neck, collar bones and trapezius. The head pivots just below the ears.
      form(chest,skin,[[.486,.148,.109],[.604,.084,.094,.056],[.73,.085,.095,.091]],'body',civil?0xe9b58c:pale);
      chest.add(head);head.position.set(0,.738,.102);
      head.scale.set(id==='butcher'?.94:raised?1.07:.98,slim?1.04:1,1);humanHead();
      for(const s of sides){
        path(chest,bare?skin:coat,[[0,.456,d+.013,.023],[s*w*.43,.514,d*.94,.035],[s*w,.468,.038,.062]],'body',coatTint);
        if(!bare)path(chest,linen,[[s*w*.86,.05,.038,.009],[s*w,.32,.071,.01],[s*w*.87,.51,.098,.008]],'body',ash);
        const leg=group(hip,s*w*.49,0,0),knee=group(leg,0,-.435,0),foot=group(knee,0,-.428,0);
        legs.push(Object.assign(leg,{knee,foot,side:s}));
        const r=raised?.137:slim?.094:.111;
        const exposed=isCold||['shard','lobster','vial'].includes(id)||id==='runner'&&s>0;
        const tex=id==='crawl'&&s<0?muscle:exposed?skin:cloth;
        const greave=['mech','armor','guard','butcher','mill'].includes(id);
        const shin=isCold?ice:greave?plate:tex;
        const tint=isCold?0xb0d1f2:exposed?0xa59b8c:tex===muscle?0xbc7169:trousers;
        form(leg,tex,[[-.462,r*.74,r*.79,.008],[-.39,r*.84,r*.95,.013],[-.33,r*.81,r*.94],
          [-.197,r,r*1.14],[0,r*1.04,r*1.13],[.053,r*.74,r*.81]],'leg',tint,.031);
        if(exposed||id==='runner'){
          form(leg,cloth,[[-(s>0?.19:.26),r*1.04,r*1.24],[-.062,r*1.12,r*1.22],[.018,r,r]],'leg',trousers,.068);
          path(knee,muscle,[[s*r*.54,-.066,r*.54,.024],[s*r*.34,-.134,r,.023],[s*r*.1,-.29,r*.69,.006]],'leg',0xa96866);
        }else{
          path(leg,linen,[[s*r*.71,-.39,r*.29,.006],[s*r*.96,-.237,r*.31,.007],[s*r*.94,-.078,r*.36,.006]],'leg',ash);
          if(!civil)slab(leg,cloth,s*r*.882,-.193,.008,r*.48,.156,r*1.61,'leg',trousers).rotation.z=s*.12;
        }
        form(knee,shin,[[-.391,r*.66,r*.66],[-.285,r*.68,r*.83,-.017],
          [-.159,r*.85,r*.93,-.024],[-.055,r*.69,r*.74],[.045,r*.77,r*.81]],'leg',greave?0x928f83:tint,.02);
        if(raised)facet(knee,iron,0,-.032,r*.84,r*1.63,.191,.092,'leg');
        if(greave){
          for(const y of [-.296,-.119])pipe(knee,iron,0,y,-.016,r*1.78,.045,r*1.93,'leg',id==='mech'?steel:leather);
          slab(knee,iron,0,-.202,r*.71,r*1.03,.271,.055,'leg',id==='butcher'?0x905135:0x88968b);
        }
        if(exposed){
          form(foot,isCold?ice:skin,[[-.107,.071,.131,.043],[-.051,.078,.157,.059],[.017,.052,.094],[.104,.053,.063]],'leg',tint);
          for(let j=-1;j<=2;j++)path(foot,bone,[[s*j*.033,-.069,.134,.021],[s*j*.037,-.081,.216,.02],
            [s*j*.042,-.101,.264-j*.017,.003]],'leg',isCold?cyan:0xcfb989,5);
        }else{
        form(foot,iron,[[-.106,.094,.176,.066],[-.077,.099,.184,.069],[-.025,.093,.161,.059],
          [.043,.083,.091],[.147,.094,.087]],'leg',dark);
        form(foot,iron,[[-.112,.096,.179,.067],[-.086,.102,.183,.068]],'leg',0x4a443a);
        if(id==='crawl')foot.scale.set(.8,.77,.72);
        }
        const arm=group(chest,s*w*1.04,.46,0),elbow=group(arm,0,-.33,0),wrist=group(elbow,0,-.304,0);
        arms.push(Object.assign(arm,{elbow,wrist,side:s}));
        const thick=raised?.134:slim?.081:.098,metal=(id==='guard'||id==='grinder')&&s===1;
        form(arm,coat,[[-.352,thick*.71,thick*.71],[-.259,thick*.9,thick*.95],
          [-.14,thick,thick*1.09],[.002,thick*1.07,thick*1.14],[.082,thick*.68,thick*.72],
          [.113,.018,.019]],'shoulder',coatTint,.036);
        const armTex=metal?iron:id==='crawl'||id==='lobster'&&s>0?muscle:skin;
        form(elbow,armTex,[[-.318,.046,.047],[-.257,thick*.49,thick*.54],[-.138,thick*.78,thick*.82,.013],
          [-.059,thick*.85,thick*.86],[.023,thick*.69,thick*.68]],'arm',metal?steel:isCold?0xadcde7:civil?0xe4ba8f:pale);
        if(!bare)form(arm,coat,[[-.274,thick,thick],[-.229,thick*1.06,thick*1.07],[-.189,thick,.99*thick]],'shoulder',coatTint,.04);
        if(id!=='lobster'&&!(id==='grinder'&&s>0))hand(wrist,s,metal?iron:civil?bone:skin);
        if(metal)for(let j=0;j<3;j++)pipe(elbow,iron,0,-.07-j*.096,0,.245-j*.035,.077,.24-j*.033,'arm',j===1?yellow:steel);
      }
      if(civil||['shift','cook','butcher','hook','grinder'].includes(id)){
        const apron=civil?0x229d79:id==='shift'?0x4a6677:id==='hook'?0x5f2927:0xe1d8c4;
        form(chest,linen,[[-.385,w*.94,d*.3,d*.91],[-.142,w*.87,d*.34,d*.8],[.029,w*.81,d*.33,d*.76],
          [.288,w*.73,d*.27,d*.987],[.395,w*.6,d*.29,d*.94]],'body',apron,.062);
        for(const s of sides){
          path(chest,linen,[[s*w*.46,.314,d*1.15,.032],[s*w*.65,.495,d*.92,.031],[s*w*.65,.574,0,.027],
            [s*w*.52,.49,-d*.86,.026]],'body',apron);
          slab(chest,iron,s*w*.489,.378,d*1.21,.053,.033,.022);
        }
        if(civil)for(const f of [0,1])part(chest,'box',0x67ff98,0,.257,d*1.31,f?.072:.236,f?.236:.072,.018,'body',true);
      }else if(!bare){
        path(chest,linen,[[0,.038,d,.008],[0,.268,d*1.25,.009],[.013,.458,d*1.15,.007]],'body',ash);
        slab(chest,linen,-w*.49,.356,d*1.077,.116,.064,.016,'body',0xe8dccc).rotation.z=-.12;
        for(let j=0;j<4;j++)facet(chest,muscle,w*.39,.192+.027*j,d*1.12,.152,.023,.044).rotation.z=.38;
      }
      if(id==='runner'||bare)for(const s of sides)for(let j=0;j<5;j++)
        path(chest,j===1||id==='shard'?bone:skin,[[s*w*.82,.411-j*.05,.038,.023],
          [s*w*.61,.372-j*.054,d*1.02,.021],[s*w*.1,.35-j*.047,d*1.22,.008]],'body',pale);
      a.height=id==='crawl'?.64:1.98;
      equipment(w,d,chest);
    }
    function equipment(w,d,p){
      const left=arms[0].wrist,right=arms[1].wrist;
      if(id==='cook'||id==='butcher'){
        const long=id==='butcher'||big;
        const grip=group(right,0,-.086,.078);a.tool=grip;
        path(grip,iron,[[0,0,-.18,.035],[0,0,long?.68:.32,.033]],'arm',leather);
        const blade=group(grip,0,0,long?.43:.19);
        form(blade,iron,[[0,.025,.125],[.166,.036,.189,.029],[.269,.012,.203,.052]],'arm',0xe4e1d8,0,6);
        path(blade,bone,[[0,.255,-.131,.012],[0,.271,.247,.011]],'arm',steel);
        if(long){
          slab(blade,rust,0,-.048,.112,.18,.202,.294,'arm');
          for(let i=0;i<5;i++)path(blade,iron,[[0,-.125,.012+i*.048,.035],[0,-.242,.024+i*.048,.002]],'arm');
        }
      }
      if(['guard','armor','mech'].includes(id)||big&&id==='cook'){
        for(const s of sides){
          const arm=arms[Number(s>0)];
          arm.shell=group(arm);
          form(arm.shell,id==='cook'?rust:plate,[[-.139,.154,.171],[.024,.191,.196],[.12,.124,.142],[.15,.059,.079]],'shoulder',steel,.034,8);
          for(let i=0;i<3;i++)slab(p,plate,s*w*.55,.164+i*.116,d*1.06,w*.84,.128,.09,'body',0xaab8bd).rotation.z=s*.17;
          for(let i=0;i<4;i++)pipe(arm,iron,s*.12,-.035-i*.049,.082,.034,.045,.034,'shoulder',yellow);
        }
        if(id==='armor'){
          a.shield=group(arms[0].elbow,-.045,-.269,.227);
          const shield=a.shield;
          for(const s of sides)slab(shield,plate,s*.125,0,0,.26,.779,.081,'shield',0x758793).rotation.y=s*.19;
          for(const y of [-.29,.228])slab(shield,iron,0,y,.052,.514,.033,.039,'shield',yellow);
          slab(shield,iron,-.071,.147,.043,.29,.068,.033,'shield',dark);
        }
      }
      if(id==='hook'){
        for(const s of sides){
          const chain=group(arms[Number(s>0)].wrist,0,-.062,.039);limbs.push(chain);
          for(let i=0;i<6;i++)ring(chain,iron,0,-.071*i,0,.083,.121,.088,'arm').rotation.y=i%2*1.1;
          path(chain,rust,[[0,-.39,0,.029],[0,-.53,.024,.032],[s*.066,-.614,.048,.031],
            [s*.151,-.592,.084,.026],[s*.17,-.512,.101,.022],[s*.127,-.433,.131,.001]],'arm');
        }
        a.tether=group(body);
        for(let i=0;i<18;i++)ring(a.tether,iron,0,i*.14,0,.146,.205,.143,'body').rotation.y=i%2*1.32;
      }
      if(id==='lobster')for(const s of sides){
        const claw=group(arms[Number(s>0)].elbow,0,-.234,.048);limbs.push(claw);
        claw.scale.setScalar(s<0?.69:1.2);
        form(claw,muscle,[[-.207,.165,.14,.157],[-.08,.215,.221,.111],[.091,.132,.113],[.165,.072,.064]],'arm');
        for(const side of sides){
          const m=path(claw,bone,[[side*.087,-.098,.133,.121],[side*.17,-.22,.246,.103],
            [side*.165,-.269,.443,.069],[side*.051,-.29,.623,.003]],'arm',0xc99172);if(side===1)claw.pincer=m;
          for(let j=0;j<3;j++)facet(claw,bone,side*.127,-.208,.24+j*.071,.086,.095,.063,'arm');
        }
      }
      if(id==='vendor'||id==='vial'){
        const vial=id==='vial';
        for(const s of (vial?sides:[1])){
          const tank=group(p,s*w,.394,-.141);tank.rotation.z=-s*.27;
          pipe(tank,vial?iron:rust,0,0,0,.289,.771,.289,'body',vial?steel:yellow);
          for(let j=0;j<3;j++)pipe(tank,iron,0,-.29+j*.29,0,.304,.047,.304);
          pipe(tank,iron,0,.414,0,.089,.142,.089);
          if(vial)part(tank,'tube',0x80c28a,0,0,0,.299,.513,.299,'body',true);
          else{ring(tank,iron,0,.43,.102,.149,.149,.062);slab(tank,linen,0,.43,.105,.103,.087,.02);}
          path(p,iron,[[s*w,.824,-.121,.036],[s*w*1.54,.671,.154,.034],[s*w*1.42,.31,.268,.033],
            [s*.197,.097,.306,.035],[.027,.287,d+.049,.033]],'body',ash);
        }
        if(!vial){
          const gun=arms[1].elbow;
          form(gun,rust,[[-.319,.092,.11,.016],[-.27,.139,.154,.018],[-.091,.17,.176],[.024,.11,.119]],'arm',0xe7a94a);
          path(gun,muscle,[[.11,.079,.011,.059],[.174,-.151,.063,.048],[.108,-.339,.097,.039],[.069,-.424,.16,.021]],'arm');
          for(let i=0;i<3;i++){
            pipe(right,iron,.081*(i-1),-.054,.16,.083,.356,.093,'arm').rotation.x=pi/2;
            light(right,.081*(i-1),-.054,.342,.045,.048,.016,'arm',0xbae76c);
          }
        }
      }
      if(id==='grinder')saw(right,.059,-.071,.155,.334);
      if(id==='shard'||id==='snow'||id==='ice'){
        const frozen=id!=='shard';
        for(let i=-4;i<=4;i++){
          const s=i/4;
          path(p,frozen?ice:bone,[[s*w,.32,-.061,.069],[s*w*1.44,.562,-.165,.095],
            [s*w*2.32,.999-.274*Math.abs(s)+.086*Math.cos(i*9),-.22,.002]],'back',frozen?cyan:0xf3cfb1,5);
        }
        if(frozen)for(const arm of arms)for(let j=0;j<3;j++)
          facet(arm,ice,arm.side*.112,-.114*j,.067,.174,.311,.19,'shoulder',cyan).rotation.z=arm.side*.4;
        else lens(p,-.178,.55,.201,.136,'back',0xff6834);
      }
      if(id==='crawl')lens(p,.088,.372,-.19,.14,'back');
      if(!big&&a.spec.weak==='core')lens(p,id==='armor'?.127:0,.312,d*1.36,.162,'core',id==='vial'?0xbff87a:red);
    }
    function maw(p,w,len,tex,tint,rat=false){
      const jaw=a.jaw=group(p,0,-.045,.018),zone=id==='bun'||id==='leap'||id==='mimic'?'jaw':'head';
      path(p,tex,[[0,.09,-.19,w*.58],[0,.096,0,w*.97,w*.77],[0,.088,len*.45,w*.88,w*.56],
        [0,.033,len,w*(rat?.39:.73),.069]],'head',tint,12);
      path(jaw,tex,[[0,0,-.052,w*.66,.084],[0,-.085,len*.41,w*.77,.071],[0,-.086,len*.93,w*.58,.047]],zone,tint,10);
      path(jaw,muscle,[[0,-.027,.012,w*.57,.037],[0,-.04,len*.82,w*.49,.024]],zone);
      for(const s of sides){
        const x=s*w*.66;
        facet(p,skin,x,.122,len*.56,w*.43,.107,.078,'head',dark);
        light(p,x,.127,len*.56+.044,.039,.019,.022,'head',0xff7336);
        path(p,tex,[[s*w*.21,.17,len*.54,.032],[x,.198,len*.49,.046],[s*w*.88,.18,.037,.032]],'head',tint);
        if(rat){
          path(p,skin,[[s*w*.53,.134,-.044,.045],[s*w*.962,.31,-.071,.078,.027],[s*w*1.03,.37,-.113,.009]],'head',0xbb9186);
          facet(p,fur,0,.048,len+.04,.152,.104,.086,'head',dark);
          for(let i=0;i<3;i++)path(p,bone,[[x*.49,.009,len-.033,.005],[x*1.94,-.035+.047*i,len+.028,.001]],'head',ash,3);
        }
        for(let j=0;j<(rat?2:5);j++){
          const x=s*(.09+j*.136)*w,z=len*(1-j*j*.016),size=rat?.112:.063+.057*((j+1)%2);
          path(p,bone,[[x,-.012,z,.023],[x*.93,-size,z+.028,.003]],zone);
          path(jaw,bone,[[x,-.075,z*.92,.017],[x*.88,-.012,z*.95,.002]],zone,0xdbcaac);
        }
      }
    }
    function beast(){
      const rat=id==='rat',spider=id==='spider',leap=id==='leap',brood=id==='bun';
      const tex=rat?fur:spider?muscle:leap?skin:muscle,tint=rat?0xb8aca0:spider?0x986867:leap?0x9fa98c:0xefab97;
      const w=big?.59:spider?.296:leap?.377:brood?.349:.257;
      a.base=big?.665:spider?.423:leap?.577:brood?.408:.343;a.height=a.base+w+.206;
      path(body,tex,[[0,.004,-.848,w*.22],[0,.053,-.584,w*.95,w*.86],[0,.02,-.239,w*.78,w*.78],
        [0,.066,.15,w*1.09,w*1.07],[0,.077,.433,w*.78,w*.79]],'body',tint,14);
      head.position.set(0,big?.029:spider?-.113:brood?.031:-.044,.49);
      maw(head,w*(spider?.63:brood?1.04:.84),rat?.411:brood?.318:.309,tex,tint,rat);
      for(const s of sides){
        const count=spider?4:2;
        for(let j=0;j<count;j++){
          const fore=!j,wide=spider?.68:leap&&!fore?.473:big?.415:.249;
          const z=spider?.41-.298*j:fore?.294:-.463;
          const limb=group(body,s*w*.73,.023,z),h=spider?.262:leap&&!fore?.18:.026;
          const knee=group(limb,s*wide,h,spider?.15-j*.106:fore?-.158:.191);
          const foot=group(knee,s*(spider?.24:.093),-a.base-h+.025,fore?.143:-.116);
          limbs.push(Object.assign(limb,{knee,foot,side:s,row:j}));
          const r=spider?.061:big?.214:leap&&!fore?.188:brood?.136:.097;
          path(limb,tex,[[0,0,0,r*.96],[s*wide*.47,h+.087,knee.position.z*.54,r*1.12],
            [...knee.position.toArray(),r*.69]],'leg',tint);
          path(knee,spider?bone:tex,[[0,.03,0,r*.76],[s*.067,-(a.base+h)*.49,fore?.02:-.084,r*.62],
            [...foot.position.toArray(),spider?.014:r*.48]],'leg',spider?ash:tint);
          if(!spider)form(foot,tex,[[-.048,r*.72,r*.978,.034],[.005,r*.79,r*1.08,.038],[.096,r*.46,r*.46]],'leg',tint);
          for(let i=spider?0:-1;i<=(spider?0:1);i++){
            const x=i*r*.489;
            path(foot,bone,[[x,.014,.024,r*.22],[x*1.16,.019,.103,r*.17],[x*1.38,-.046,spider?.109:.19,.002]],'leg',0xd2b994,5);
          }
        }
        for(let j=0;j<6;j++){
          const z=.25-j*.142;
          if(rat)path(body,j===2&&s>0?skin:fur,[[s*w*.46,w*.76,z,.055],[s*w*.86,w*.67,z-.056,.074],
            [s*w*1.09,w*.33,z-.19,.004]],'body',j===2?0xbc645a:tint,5);
          else if(brood||leap)path(body,brood?bone:skin,[[s*.054,w,z,.043],[s*w*.87,w*.63,z+.034,.043],
            [s*w*.95,-.081,z+.117,.009]],'body',brood?0xf1c8a2:tint);
          if(spider)path(body,bone,[[s*.137,.225,z,.064],[s*.21,.387,z-.17,.006]],'back',0xa98283);
        }
      }
      if(rat){
        a.tail=group(body,0,0,-.726);
        path(a.tail,skin,[[0,.041,0,.077],[.347,.007,-.338,.066],[.69,-.068,-.82,.059],[.971,.12,-.982,.04],
          [1.29,.286,-.793,.029],[1.52,.254,-.54,.003]],'body',0xb98c81);
      }
      if(spider)lens(body,0,.321,.213,.168,'back');
      if(brood){
        // Split maxilla with hooked external tusks and a second, retracting throat.
        for(const s of sides)path(head,bone,[[s*.212,.059,.074,.056],[s*.32,.026,.263,.048],
          [s*.315,-.139,.348,.029],[s*.213,-.192,.406,.002]],'jaw');
        for(let i=-2;i<=2;i++)path(body,skin,[[i*.079,.22,-.073,.078],[i*.103,.421,-.13,.051],
          [i*.14,.594-.037*Math.abs(i),-.354,.006]],'body',0xc38b70);
      }
    }
    function wings(){
      const moth=id==='moth',span=moth?1.61:1.29;
      a.base=0;a.height=.93;a.air=true;a.wings=[];
      form(body,moth?fur:muscle,[[-.362,.051,.069,-.21],[-.19,.11,.147,-.16],[.015,.164,.183],
        [.225,.231,.183],[.32,.094,.091]],'body',moth?0xbd805d:0xc5989b);
      head.position.set(0,.223,.173);maw(head,.142,.182,skin,ash);
      if(!moth){
        for(const s of sides)path(body,muscle,[[s*.128,.092,.075,.043],[s*.084,-.083,.16,.039],
          [0,-.148,.129,.047]],'core',0x932f24);
        lens(body,0,-.086,.178,.166,'core',yellow);
      }
      for(const s of sides){
        const wing=group(body,s*.146,.187,0);a.wings.push(wing);
        const points=[[0,0,0],[.32,.46,.035],[.64,.53,.011],[1,.275,-.101],
          [.819,.114,-.163],[.84,-.068,-.178],[.682,.026,-.197],[.619,-.19,-.22],
          [.58,-.075,-.224],[.44,-.33,-.243],[.354,-.175,-.251],[.2,-.434,-.234],[0,-.294,-.145]];
        const poly=points.map(([x,y,z],j)=>[s*x*span,y*(moth?1.49:1)+(moth&&j===5?-.24:0),z]);
        const membrane=geometry('wing'+id+s,(vertex,idx)=>{
          poly.forEach(([x,y,z],j)=>{vertex(x,y,z,x*s/span,.5+y*.61,j%3?.83:.48);});
          vertex(.36*span*s,.119,.016,.36,.55);
          for(let i=0;i<poly.length;i++)idx.push(poly.length,i,(i+1)%poly.length);
        });
        make(wing,membrane,moth?fur:skin,'arm',moth?0xcf784b:0x79565e);
        for(const end of [3,5,7,9,11]){
          const pt=poly[end];
          path(wing,moth?skin:bone,[[0,0,.026,.036],[s*.32*span,.452,.05,.031],
            [pt[0]*.89,pt[1]+.122,pt[2]+.067,.014],[...pt,.003]],'arm',moth?0x9c684b:ash,5);
        }
        path(head,bone,[[s*.095,.054,0,.037],[s*.154,.242,-.067,.019],[s*(moth?.377:.172),.344,-.136,.002]],'head',ash);
        for(let i=0;i<3;i++)path(body,bone,[[s*.098,.022-i*.072,0,.037],[s*(.24+i*.051),-.182-i*.083,.148,.019],
          [s*.156,-.36-i*.044,.319,.003]],'leg',ash);
      }
    }
    function parasite(){
      const eel=id==='eel',trap=id==='mimic';
      a.base=eel?.383:trap?.29:.579;a.height=eel?.83:trap?1.32:1.53;
      if(eel){
        head.position.set(0,.024,.199);maw(head,.237,.303,skin,0x89b1a0);
        for(const s of sides)for(let i=0;i<3;i++)
          path(head,muscle,[[s*.137,.052-i*.045,.144,.023],[s*.231,.035-i*.061,.257,.018],
            [s*.352,.122-i*.127,.326,.009],[s*.454,.089-i*.137,.24,.002]],'head',0xaf7962);
        for(let i=0;i<14;i++){
          const link=group(body,0,0,-i*.174),r=.237-i*.0139;limbs.push(link);
          path(link,i%4?skin:muscle,[[0,0,-.138,r*.91],[0,0,-.028,r],[0,0,.103,r*.96]],'body',0x78948d);
          path(link,bone,[[0,r*.82,0,.042],[0,r+.083,-.015,.025],[0,r+.141,-.073,.002]],'body',ash);
        }
        return;
      }
      form(body,muscle,[[-.218,.184,.179],[0,.321,.277],[.217,.355,.331],[.552,.24,.224,-.124],
        [.696,.056,.093,-.278]],'body',trap?0x835f54:0xca9193);
      head.position.set(0,.212,.248);maw(head,trap?.311:.235,.237,skin,0xb69483);
      if(!trap){
        lens(body,0,.06,.314,.151);
        for(const s of sides)for(let i=0;i<3;i++){
          path(head,muscle,[[s*.126,.043,.091,.041],[s*(.213+i*.051),.027,.131,.043],
            [s*(.239+i*.07),-.168,.278,.027],[s*(.153+i*.09),-.32+i*.074,.411,.003]],'head',0xaf8477);
          light(head,s*(.073+i*.043),.23-i*.031,.121,.028,.029,.027,'head',0xff991b);
        }
      }else{
        for(const s of sides)for(let i=0;i<5;i++){
          const j=i*.078;
          path(body,bone,[[s*.238,.022+j,.058,.051],[s*(.432-j*.43),.223+j,.081,.052],
            [s*(.34-j*.52),.399+j,.214,.029],[s*(.296-j*.63),.47+j,.314,.004]],'body',0xd1ac85,6);
        }
      }
      for(let j=0;j<(trap?4:8);j++){
        const limb=group(body,0,.056,0);limbs.push(limb);limb.rotation.y=(j+.5)*pi/(trap?2:4);
        const elbow=limb.tip=group(limb,0,-a.base+.061,.572);
        path(limb,trap?bone:skin,[[0,0,.122,.102],[0,-.052,.412,.093],[0,-a.base*.46,.514,.085],
          [0,-a.base+.06,.572,.058]],'leg',trap?0x937661:0x985762);
        path(elbow,trap?bone:muscle,[[0,0,0,.067],[.113,-.068,.189,.053],[.166,-.072,.358,.037],
          [.124,-.042,.507,.024],[.026,trap?.174:.054,.579,.003]],'leg',0xba9083);
      }
    }
    function machine(){
      const drone=id==='sentry';a.base=drone?0:.472;a.height=drone?.77:1.018;a.air=drone;
      form(body,plate,[[-.216,.394,.291],[-.102,.531,.412],[.134,.49,.471],[.234,.31,.294]],'body',0x9dacad,0,8);
      for(const s of sides){
        if(drone){
          const rotor=group(body,s*.655,.104,0);rotor.axis='y';rotors.push(rotor);
          ring(body,iron,s*.655,.103,0,.693,.693,.51).rotation.x=pi/2;
          pipe(body,iron,s*.655,.067,0,.156,.281,.156);
          for(let i=0;i<3;i++)slab(rotor,iron,0,0,0,.565,.026,.048).rotation.y=i*pi/3;
          path(body,rust,[[s*.192,-.146,0,.031],[s*.279,-.346,.087,.027],[s*.394,-.347,.229,.023]]);
          for(let j=0;j<4;j++)slab(body,iron,s*.269,.181,j*.097-.161,.274,.042,.049,'body',steel).rotation.z=s*.3;
        }else{
          for(let j=-1;j<=1;j++){
            const hub=group(body,s*.497,-.211,j*.382);hub.axis='x';rotors.push(hub);
            pipe(hub,iron,0,0,0,.519,.237,.519,'leg',dark).rotation.z=pi/2;
            ring(hub,rust,s*.119,0,0,.386,.386,.37,'leg').rotation.y=pi/2;
            for(let h=0;h<3;h++)slab(hub,iron,s*.133,0,0,.038,.354,.056,'leg',steel).rotation.x=h*pi/3;
          }
          slab(body,rust,s*.446,.048,.096,.266,.129,1.12).rotation.x=.09;
          saw(body,s*.429,.001,.624,.304);
        }
      }
      slab(body,iron,0,.175,-.034,.398,.194,.555,'body',yellow).rotation.z=.082;
      lens(body,0,.019,.476,.217);
    }
    function colony(){
      // The central oesophagus is nested inside radial ribs. The four outer
      // anchors reach back into the reactor. Only the two mandibles articulate.
      a.height=2.35;a.base=0;
      form(body,muscle,[[0,.94,.66],[.19,1.08,.71],[.47,.79,.61],[.99,.89,.68],
        [1.49,.69,.59],[1.82,.58,.47],[2.19,.29,.24],[2.28,.044,.061]],'body',0xd9aba3,.04,18);
      head.position.set(0,1.74,.437);
      path(head,bone,[[-.436,-.03,0,.12],[-.23,.177,.11,.136],[0,.206,.149,.1],[.288,.161,.099,.117],[.428,0,0,.123]],'head');
      lens(head,0,-.013,.169,.266,'head',0xec6632);
      const throat=group(body,0,.941,.615);
      pipe(throat,fur,0,0,0,.983,.16,1.05,'jaw',dark).rotation.x=pi/2;
      for(const s of sides){
        for(let i=0;i<6;i++){
          const y=.38+i*.249;
          path(body,bone,[[s*.32,y+.36,-.33,.139],[s*.73,y+.211,-.099,.11],
            [s*(.91-.042*i),y+.068,.262,.081],[s*(.56-.024*i),y,.532,.024]],'body',0xd1b7a2);
        }
        for(let j=0;j<4;j++){
          const y=.24+j*.47;
          path(body,j%2?iron:muscle,[[s*.614,y,-.26,.146],[s*(1.114+j*.12),y+.14,-.414,.114],
            [s*(1.4+j*.18),j===3?2.7:y*.67,-.873,.096],[s*1.98,j===3?2.99:.05,-1.46,.09]],'body');
        }
        const blade=group(throat,0,s*.251,.139);limbs.push(blade);
        path(blade,muscle,[[-.53,-s*.181,0,.116],[-.315,s*.052,.094,.106],[0,s*.101,.158,.122],
          [.319,s*.073,.097,.103],[.531,-s*.176,0,.116]],'jaw');
        for(let i=-5;i<=5;i++){
          const h=.147-i*i*.008,z=.179-.005*i*i;
          path(blade,bone,[[i*.088,s*h,z,.046],[i*.078,s*(h-.178),z+.023,.029],
            [i*.071,s*(h-.253-(i%2)*.036),z+.047,.002]],'jaw');
        }
        const arm=group(body,s*.724,1.186,.054);arms.push(arm);
        path(arm,muscle,[[0,0,0,.191],[s*.478,.344,.12,.181],[s*.688,.13,.572,.163],[s*.54,-.276,.884,.169]],'arm');
        for(let k=-1;k<=1;k++)path(arm,bone,[[s*.53+k*.106,-.231,.847,.066],[s*.582+k*.169,-.419,1.149,.051],
          [s*.374+k*.107,-.557,1.362,.003]],'arm');
      }
    }
    function bossParts(){
      a.focus=group(body);lens(a.focus,0,0,0,.295,'weak');
      if(id==='cook'){
        a.pan=group(body,-.468,1.197,.62);
        pipe(a.pan,iron,0,0,0,.897,.111,.98,'pan',ash).rotation.x=pi/2;
        ring(a.pan,iron,0,0,.054,.96,1.055,.55,'pan');
        slab(a.pan,rust,0,-.58,0,.093,.56,.089,'pan');
        for(let i=0;i<10;i++)facet(a.pan,iron,.351*Math.cos(.628*i),.392*Math.sin(.628*i),.071,.048,.049,.034,'pan');
        a.pot=group(head,0,0,.034);
        form(a.pot,iron,[[-.177,.122,.164,.026],[-.056,.171,.202,.009],[.071,.176,.189],
          [.174,.152,.178],[.237,.083,.097]],'pot',0xa7a3a0,0,9);
        for(let i=-2;i<=2;i++)slab(a.pot,iron,i*.04,-.063,.216-i*i*.006,.022,.114,.022,'pot',dark);
        for(const s of sides)slab(a.pot,iron,s*.069,.052,.182,.107,.021,.034,'pot',dark).rotation.z=s*.142;
        for(const s of sides)pipe(a.chest,rust,s*.351,.43,-.22,.202,.98,.202);
      }
      if(id==='mill'){
        // A human torso pulled from its waist into the press with hydraulic
        // struts, live power lines, twin flywheels and toothed cutters.
        for(const s of sides){
          const frame=group(body,s*.711,.052,-.146);
          (a.frames??=[]).push(frame);
          slab(frame,plate,0,.759,0,.431,1.514,.611);
          for(let j=0;j<6;j++)slab(frame,iron,0,.161+j*.203,.321,.394,.089,.052,'body',j%2?yellow:steel);
          pipe(frame,iron,0,1.63,-.116,.183,1.37,.183);
          for(let i=0;i<4;i++)path(frame,i%2?iron:muscle,[[0,1.29,-.12,.066],[s*.207,1.7,-.281,.063],
            [s*(.392+i*.143),1.87,-.74,.054],[s*(.778+i*.126),1.57+i*.149,-2.173,.059]]);
          saw(frame,0,.924,.395,.474);saw(arms[Number(s>0)].wrist,0,-.063,.125,.334);
        }
        slab(body,iron,0,.316,.172,1.71,.426,.814);
        for(let i=-5;i<=5;i++)slab(body,rust,i*.14,.403,.621,.092,.403,.136).rotation.x=.32;
      }
      if(id==='ice'){
        for(const s of sides){
          for(let j=0;j<3;j++)path(a.chest,ice,[[s*.211,.14+j*.156,.177,.08],[s*.44,.32+j*.131,.136,.085],
            [s*(.713+.09*j),.619+j*.157,.019,.004]],'body',cyan,5);
          path(a.chest,iron,[[s*.314,.45,.116,.039],[s*.29,.232,.31,.034],[s*.118,-.044,.276,.021]]);
        }
        a.shell=group(body);
        for(let j=-4;j<=4;j++)path(a.shell,ice,[[j*.119,.071,.261,.164],[j*.159,.897,.401,.209],
          [j*.14,1.74,.37,.192],[j*.202,2.374-.171*Math.abs(j),.28,.004]],'shield',0x96d3ff,5);
        for(let i=-2;i<=2;i++)path(head,ice,[[i*.074,.106,.052,.076],[i*.116,.39-.048*Math.abs(i),-.067,.003]],'head',cyan,5);
      }
      if(id==='rat'){
        for(const s of sides){
          for(let i=0;i<5;i++)path(body,bone,[[s*.377,.324,.237-i*.2,.088],[s*.627,.614,.172-i*.2,.067],
            [s*.744,.91-i*.076,-i*.22,.003]],'back',0xa88e76);
          path(head,bone,[[s*.239,-.086,.218,.076],[s*.293,-.261,.413,.05],[s*.212,-.366,.517,.004]],'head');
        }
      }
      if(id==='mech'){
        a.plates=[];
        for(let i=0;i<4;i++){
          const guard=group(body);a.plates.push(guard);
          form(guard,plate,[[-.239,.18,.092],[-.154,.293,.123],[.142,.285,.119],[.233,.154,.067]],'shield',0xabc3d3,0,8);
          for(let j=-1;j<2;j++)slab(guard,iron,0,j*.075,.109,.347,.024,.021,'shield',dark);
          light(guard,0,0,.143,.269,.016,.024,'shield',cyan);
        }
        for(const s of sides){
          path(a.chest,iron,[[s*.14,.44,-.154,.047],[s*.332,.759,-.193,.046],[s*.24,.887,-.143,.042],[s*.092,.771,.066,.036]]);
          path(arms[Number(s>0)].wrist,iron,[[0,0,.067,.056],[s*.139,-.066,.381,.071],[s*.094,-.104,.691,.002]]);
        }
        slab(head,iron,0,.055,.152,.309,.092,.075,'head');lens(head,0,.057,.219,.079,'head');
      }
    }
    if(id==='colony')colony();
    else if(['rat','leap','spider','bun'].includes(id))beast();
    else if(['moth','fly'].includes(id))wings();
    else if(['eel','mimic','squid'].includes(id))parasite();
    else if(['bot','sentry'].includes(id))machine();
    else biped();
    if(big)bossParts();
  };
};
