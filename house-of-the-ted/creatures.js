'use strict';
House.creatures = function(world){
  const {V,T,scene,group,mesh,shadow,mat}=world;
  const dark=0x17151c,rust=0x863a23,iron=0x45505b,steel=0x96a2aa,skin=0xabb098,flesh=0x813833,
    bone=0xe3d3ad,red=0xfa2418,amber=0xffb528,gold=0xffd862,cyan=0x5fffea,green=0x56e885;
  const ranks={left:-1,right:1};
  const sparks=[],actors=[];
  function burst(point,color,n=9){
    for(let j=0;j<n&&sparks.length<72;j++){
      const p=mesh(scene,'rock',color,point.x,point.y,point.z,.043,.104,.048,true);
      sparks.push({p,v:new V(Math.random()*4-2,Math.random()*3,Math.random()*2),life:.15+Math.random()*.29});
    }
  }
  function particles(dt){
    for(let i=sparks.length-1;i>=0;i--){
      const a=sparks[i];a.p.position.addScaledVector(a.v,dt);a.v.y-=8.6*dt;
      a.p.rotation.x+=dt*15;a.p.scale.multiplyScalar(Math.exp(-2*dt));
      if((a.life-=dt)<=0){a.p.removeFromParent();sparks.splice(i,1);}
    }
  }
  function make(id,role='enemy',boss=null){
    const spec=House.types[id]||House.types.shift,model=boss?.model||id;
    const human=role==='civil',big=!!boss,modelScale=big?({rat:2.19,burger:2.01,ice:1.67,mill:1.62,mech:1.59,cook:1.54})[model]:human?1:spec.size;
    const root=group(scene),body=group(root),limbs=[],zones=[],head=group(body),arms=[],legs=[],rotors=[];
    const a={id,role,spec,boss,root,body,head,limbs,arms,legs,zones,rotors,scale:modelScale,age:0,hurt:0,dead:false,hp:spec.hp,
      shadow:shadow(scene,0,0,0,1.56*modelScale,1.28*modelScale),height:2,focus:null};
    actors.push(a);
    function part(parent,shape,c,x,y,z,w,h,d,zone='body',lit=false){
      const m=mesh(parent,shape,c,x,y,z,w,h,d,lit);m.userData={actor:a,zone,normal:m.material};
      zones.push(m);return m;
    }
    const ball=(p,...args)=>part(p,'ball',...args),box=(p,...args)=>part(p,'box',...args),
      pipe=(p,...args)=>part(p,'tube',...args),rock=(p,...args)=>part(p,'rock',...args);
    function tooth(p,x,y,z,h,down,zone='head'){
      part(p,'cone',bone,x,y,z,.072,h,.078,zone).rotation.x=down?Math.PI:0;
    }
    function eye(p,x,y,z,size,zone='head'){
      ball(p,dark,x,y,z,size*1.64,size*1.39,size,zone);
      ball(p,red,x,y,z+size*.34,size,size*.71,size*.58,zone,true);
      ball(p,0xffeb89,x,y,z+size*.64,size*.32,size*.41,size*.26,zone,true);
    }
    function core(p,x,y,z,size,zone='core',col=red){
      part(p,'ring',dark,x,y,z,size*1.31,size*1.31,size*.53,zone);
      ball(p,col,x,y,z,size,size,size*.68,zone,true);
      ball(p,0xffedaa,x-size*.09,y+size*.09,z+size*.28,size*.44,size*.45,size*.26,zone,true);
    }
    function hands(s,p,c){
      ball(p,c,0,-.62,.14,.167,.21,.188);
      for(let j=-1;j<=1;j++)part(p,'cone',bone,j*.054,-.727,.2,.042,.2,.048).rotation.x=2.84;
    }
    function biped(){
      const armored=['armor','guard','mech','mill'].includes(model),chef=['cook','butcher'].includes(model),
        heavy=armored||model==='butcher'||big,ice=model==='ice',runner=model==='runner';
      const uniforms={service:0x35a876,repair:0x2f6a88,cold:0x6d90a2,security:0x304d70,lab:0xe4e7dd,foreman:0xe68434};
      const cloth=human?uniforms[id]:ice?0x668eb1:armored?0x283342:chef?0xb9ad8c:runner?0x9c3a26:0x405764;
      const face=human?(['service','repair','lab'].includes(id)?0xba7955:0xe5aa7a):armored?iron:ice?0x9ac3df:chef?0xb8a993:runner?0x9f7260:skin;
      const wide=heavy?.82:runner?.48:.62;
      for(const s of [-1,1]){
        const l=group(body,s*wide*.272,.84,0);legs.push(l);
        ball(l,armored?iron:0x313644,0,-.18,0,.239,.52,.27);
        ball(l,cloth,0,-.55,.024,.204,.41,.233);
        box(l,dark,0,-.741,.071,.227,.197,.391);
        if(heavy)box(l,steel,0,-.42,.113,.25,.19,.153);
      }
      ball(body,cloth,0,1.166,-.016,wide,.897,.44);
      ball(body,cloth,0,1.366,0,wide*1.18,.51,.484);
      box(body,dark,0,.862,0,wide*.91,.128,.425);
      box(body,steel,0,.871,.219,.152,.093,.04);
      if(chef||human||id==='shift'){
        box(body,human?0x0bb98d:chef?0xd0c6a3:0x314457,0,1.024,.217,wide*.74,.76,.081);
        for(const s of [-1,1])box(body,human?0xddff9a:0x806e54,s*wide*.23,1.43,.22,.064,.32,.049).rotation.z=-s*.29;
        if(human){
          box(body,green,0,1.196,.268,.31,.102,.014,'body',true);box(body,green,0,1.196,.27,.103,.31,.017,'body',true);
        }else for(let j=0;j<8;j++)rock(body,j%2?0x8d3122:0x523829,Math.sin(j*2.79)*wide*.28,.89+(j%4)*.12,.263,.062+j*.012,.136,.032);
      }
      if(armored||ice){
        for(let j=0;j<3;j++)box(body,ice?0x87c4d3:iron,0,1.05+j*.182,.213,wide*(.84+j*.07),.147,.173);
        for(let j=0;j<4;j++)box(body,dark,-.27+.18*j,.9,.256,.131,.248,.114);
        core(body,0,1.293,.329,.238);
      }
      for(const s of [-1,1]){
        const arm=group(body,s*wide*.61,1.43,0);arms.push(arm);
        ball(arm,cloth,0,-.15,0,heavy?.304:.22,.46,heavy?.304:.234);
        ball(arm,armored?steel:face,0,-.445,.066,heavy?.232:.161,.401,.193).rotation.x=-.28;
        if(heavy)box(arm,ice?0xb5e6ff:iron,0,0,0,.327,.321,.391);
        if(ice)for(let j=0;j<4;j++)part(arm,'cone',j%2?cyan:0x7ca7d4,s*.13,j*.087,.04,.183,.57,.2).rotation.z=-s*(.45+j*.28);
        hands(s,arm,armored?dark:face);
        if((chef&&(s===1||big))||model==='guard'){
          pipe(arm,0x52382a,.001,-.69,.27,.069,.64,.069,'body').rotation.x=1.38;
          box(arm,steel,0,-.591,.535,.088,.38,.44);
          box(arm,bone,0,-.377,.54,.098,.064,.456);
          box(arm,0x773127,0,-.415,.65,.1,.09,.22);
        }
        if(model==='mill'||model==='mech'){
          const saw=group(arm,0,-.67,.32);rotors.push(saw);
          pipe(saw,steel,0,0,0,.68,.106,.68).rotation.x=1.57;
          for(let j=0;j<10;j++)box(saw,iron,0,0,0,.105,.816,.082).rotation.z=.314*j;
          core(saw,0,0,.12,.23);
        }
      }
      pipe(body,face,0,1.563,0,.24,.265,.24);
      head.position.set(0,1.77,.056);
      ball(head,face,0,.02,0,.432,.477,.41,'head');
      ball(head,face,0,-.101,.048,.367,.308,.348,'head');
      for(const s of [-1,1]){
        if(human)ball(head,0x272028,s*.082,.02,.188,.055,.038,.038,'head');
        else eye(head,s*.086,.026,.179,.088);
        box(head,human?0x543d30:0x544939,s*.096,.083,.178,.168,.043,.063,'head').rotation.z=s*(human?-.23:.25);
        ball(head,face,s*.209,-.014,-.014,.071,.13,.087,'head');
      }
      rock(head,face,0,-.031,.212,.097,.12,.133,'head');
      box(head,0x391922,0,-.138,.204,.235,human?.035:.108,.056,'head');
      if(!human)for(let i=0;i<4;i++)tooth(head,-.082+i*.054,-.117,.235,.063,true);
      if(chef&&model!=='butcher'){
        pipe(head,bone,0,.254,0,.413,.231,.417,'head');
        for(let j=-1;j<=1;j++)ball(head,0xd8d3c2,j*.168,.387,0,.286,.263,.512,'head');
      }else if(ice){
        for(let j=-2;j<=2;j++)part(head,'cone',0xb8f7ff,j*.099,.304,0,.158,.576,.189,'head').rotation.z=-j*.19;
      }else{
        const hat=human?({service:0x74382a,security:0x183351,lab:0x503a29,foreman:0xeeeecc}[id]||amber):armored?0x253442:id==='shift'?0xc18e2d:0x482e27;
        ball(head,hat,0,.146,-.021,.488,.282,.472,'head');
        if(human&&['service','lab'].includes(id)){
          for(const s of [-1,1])ball(head,hat,s*.197,-.019,-.057,.146,.472,.269,'head');
          ball(head,hat,0,.183,-.138,.232,.276,.26,'head');
        }else if(id!=='runner')pipe(head,hat,0,.112,.045,.521,.053,.566,'head');
        if(human&&['cold','lab'].includes(id)){
          for(const s of [-1,1])part(head,'ring',iron,s*.093,.014,.213,.165,.138,.055,'head');
        }
        if(armored)box(head,red,0,.015,.223,.37,.052,.054,'head',true);
      }
      a.height=chef?2.27:2.1;
    }
    function beast(){
      const rat=model==='rat',spider=model==='spider',fly=model==='fly',jumper=model==='leap';
      const c=rat?0x6c574c:spider?0x5b3946:fly?0x617052:jumper?0x947748:0x87716d;
      body.position.y=rat?.43:.52;
      a.base=body.position.y;
      ball(body,c,0,0,-.13,.92,.74,1.48);
      head.position.set(0,.02,.53);ball(head,c,0,0,0,.78,.654,.735,'head');
      ball(head,rat?0xac8070:flesh,0,-.082,.236,.54,.366,.58,'head');
      if(rat)ball(head,dark,0,-.03,.516,.207,.145,.145,'head');
      else box(head,0x3d111e,0,-.072,.44,.449,.24,.108,'jaw');
      for(const s of [-1,1]){
        eye(head,s*.191,.104,.274,fly?.246:.137);
        if(rat){ball(head,0x9a6965,s*.323,.241,-.078,.29,.34,.134,'head');
          for(let j=-1;j<=1;j++)box(head,bone,s*.323,-.068+j*.06,.391,.456,.012,.015,'head').rotation.z=j*.25*s;}
        for(let j=0;j<2;j++)tooth(head,s*(.046+j*.087),-.12,.507,rat?.24:.136,true,'jaw');
        if(fly){
          const wing=group(body,s*.25,.18,0);limbs.push(wing);
          ball(wing,0x9cbfb0,s*.48,0,-.21,1.19,.079,.669).rotation.y=s*.29;
        }else for(let j=0;j<(spider?4:2);j++){
          const leg=group(body,s*.296,0,.39-j*(spider?.27:.72));limbs.push(leg);
          const long=spider||jumper;
          ball(leg,c,s*.21,.017,0,long?.65:.46,.19,.223).rotation.z=s*.31;
          ball(leg,long?0x393344:c,s*(long?.59:.33),-.16,.04,.142,.642,.157).rotation.z=s*.33;
          tooth(leg,s*(long?.711:.43),-.38,.123,.18,true,'body');
        }
      }
      if(rat){
        for(let i=0;i<8;i++)ball(body,0xb47f7a,.65*Math.sin(i*.54),.06*i,-.7-i*.184,.165,.139,.391);
      }else core(body,0,.33,.246,.322,fly?'core':'back',fly?amber:red);
      a.height=1.13;
    }
    function burger(){
      a.base=.66;body.position.y=a.base;head.position.y=.34;
      ball(head,0xba6326,0,.086,0,1.67,.776,1.56,'head');
      for(let j=0;j<16;j++)rock(head,bone,Math.sin(j*4.08)*.59,.344+.068*Math.sin(j),.296*Math.cos(j*3.6)+.16,.059,.048,.116,'head');
      pipe(body,0x6a271b,0,.067,0,1.61,.246,1.58,'jaw');
      pipe(body,0x6ca134,0,-.192,0,1.72,.117,1.66,'jaw');
      ball(body,0xde8434,0,-.343,0,1.63,.437,1.59,'jaw');
      box(body,0xffbc22,0,-.118,0,1.31,.079,1.34,'jaw').rotation.y=.62;
      for(let j=-4;j<=4;j++){
        tooth(body,j*.138,.012,.777-j*j*.013,.28,j%2===0,'jaw');
      }
      for(const s of [-1,1]){
        eye(head,s*.292,.096,.63,.228);
        if(big){
          const claw=group(body,s*.72,0,0);arms.push(claw);
          for(let j=0;j<5;j++)ball(claw,j%2?flesh:iron,s*.131*j,-.077*j,.19*j,.291,.293,.322);
          for(let j=-1;j<=1;j++)part(claw,'cone',bone,s*.55+j*.13,-.34,.963,.178,.621,.16).rotation.x=1.34;
        }
      }
      if(big){pipe(body,steel,0,.034,.817,.464,.537,.451,'core');box(body,red,0,.028,1.04,.294,.23,.043,'core',true);}
      a.height=1.56;
    }
    // Eigene Silhouetten und Gelenke für die zwölf Mutationen der Spätschicht.
    function mutation(){
      const pair=[-1,1];
      if(id==='cashier'||id==='hook'){
        biped();
        if(id==='cashier'){
          box(head,0xb9362a,0,.12,0,.66,.47,.54,'head');
          box(head,dark,0,.14,.28,.59,.27,.06,'head');
          for(let i=0;i<4;i++)box(head,green,-.21+i*.14,.15,.314,.09,.12,.02,'head',true);
          for(let i=0;i<5;i++)box(body,bone,.18*Math.sin(i*.7),1.5-i*.21,.33,.17,.26,.03).rotation.z=.4*Math.cos(i*.7);
          box(arms[1],rust,0,-.59,.18,.48,.23,.51);
        }else for(const arm of arms){
          for(let i=0;i<6;i++)part(arm,'ring',steel,0,-.64-i*.1,.2,.15,.2,.13).rotation.y=i%2*.97;
          part(arm,'ring',rust,0,-1.28,.23,.47,.49,.36);
          part(arm,'cone',bone,.2,-1.14,.27,.13,.33,.14);
        }
      }else if(id==='lobster'||id==='shard'||id==='moth'){
        beast();
        if(id==='lobster')for(const s of pair){
          const claw=group(body,s*.45,.03,.42);arms.push(claw);
          ball(claw,rust,s*.29,.02,.23,.63,.54,.67);
          for(const j of pair)part(claw,'cone',0xd03a28,s*(.28+j*.18),0,.65,.24,.69,.33).rotation.x=1.57;
          pipe(head,rust,s*.24,.46,.15,.055,.48,.055,'head');eye(head,s*.24,.7,.15,.12);
        }
        if(id==='shard')for(let i=-4;i<=4;i++){
          part(body,'cone',i%2?cyan:0x899fcf,i*.1,.51,-.23,.26,1.24,.28,'back').rotation.z=-i*.33;
        }
        if(id==='moth')for(const s of pair){
          const wing=group(body,s*.29,.19,0);a.wings=a.wings||[];a.wings.push(wing);
          for(const j of pair){
            rock(wing,j>0?0xd6451e:0x702225,s*.62,.13,j*.39,1.62,.17,1.05).rotation.y=-s*j*.42;
            ball(wing,amber,s*.78,.22,j*.42,.33,.08,.32,'body',true);
          }
          part(head,'cone',amber,s*.23,.38,.07,.09,.63,.08,'head').rotation.z=-s*.63;
        }
        a.height=id==='shard'?1.67:1.32;
      }else if(id==='eel'){
        a.base=.83;a.height=1.63;
        head.position.set(0,.17,.4);ball(head,0x346356,0,0,0,.64,.69,.9,'head');
        for(const s of pair){eye(head,s*.14,.08,.37,.136);tooth(head,s*.12,-.23,.32,.34,true);}
        for(let i=0;i<11;i++){
          const link=group(body,0,-i*.064,-i*.18);limbs.push(link);
          ball(link,i%2?dark:0x388081,0,0,0,.52-i*.024,.52-i*.024,.46);
          part(link,'cone',cyan,0,.23,0,.078,.25,.09,'body',true);
        }
      }else if(id==='grinder'||id==='sentry'){
        a.height=id==='grinder'?1.36:1.17;a.base=.71;
        const wheel=group(body);rotors.push(wheel);
        part(wheel,'ring',iron,0,0,0,1.34,1.34,.97);
        for(let i=0;i<12;i++){
          const t=i*Math.PI/6;
          box(wheel,i%2?amber:steel,.62*Math.sin(t),.62*Math.cos(t),0,.23,.33,.36).rotation.z=-t-.24;
        }
        ball(body,dark,0,0,0,.97,.97,.7);core(body,0,0,.36,.51);
        if(id==='sentry')for(const s of pair){
          part(body,'ring',cyan,s*.99,.11,0,.87,.87,.11,'body',true).rotation.x=1.3;
          pipe(body,iron,s*.99,.1,0,.4,.59,.4);
        }
      }else if(id==='mimic'||id==='vial'){
        const can=id==='mimic';a.height=can?1.19:1.93;
        pipe(body,can?0xa62a22:0x15604d,0,.54,0,.94,1.04,.94);
        for(const y of [.08,.93])pipe(body,steel,0,y,0,1.01,.1,1.01);
        if(can){
          pipe(head,steel,0,0,0,1.03,.08,1.03,'jaw');
          box(body,dark,0,.82,.43,.65,.29,.12,'jaw');
          for(let i=-2;i<=2;i++)tooth(body,i*.123,.84,.5,.22,false,'jaw');
          core(body,0,.48,.48,.3,'jaw');
        }else{
          pipe(body,green,0,1.25,0,.54,.49,.54,'core',true);
          pipe(body,iron,0,1.6,0,.68,.21,.68);
          for(const s of pair)pipe(body,green,s*.49,.77,.26,.12,1.54,.12,'body',true).rotation.z=-s*.39;
          core(body,0,.61,.45,.42);
        }
      }else if(id==='snow'){
        a.height=1.95;
        for(let i=0;i<3;i++)ball(body,i===1?0x80adc9:0xc9ebef,0,.48+i*.54,0,1.18-i*.21,.96-i*.14,1.18-i*.21);
        core(body,0,1,.49,.36);for(const s of pair)eye(body,s*.14,1.59,.32,.105);
        part(body,'cone',amber,0,1.48,.43,.16,.58,.16).rotation.x=Math.PI/2;
        pipe(body,rust,0,1.31,0,.94,.16,.94);
      }else{
        a.base=1;a.height=1.75;
        ball(body,0x8b4159,0,.2,0,1.28,1.36,1.13);
        core(body,0,.1,.62,.4);for(const s of pair)eye(body,s*.24,.48,.46,.14);
        for(let i=0;i<8;i++){
          const arm=group(body,0,-.1,0);limbs.push(arm);arm.rotation.y=i*.785;
          for(let j=0;j<4;j++)ball(arm,j%2?flesh:0xbd5e59,0,-.22*j,.38+j*.2,.22,.39,.33);
        }
      }
    }
    function machine(){
      const vend=model==='vendor';a.height=vend?2.18:1.08;
      if(vend){
        box(body,0x862326,0,1,0,1.282,1.94,.824);box(body,dark,0,1.28,.427,1.02,.69,.071);
        for(const s of [-1,1])eye(body,s*.32,1.75,.46,.138);
        for(let j=-3;j<=3;j++)for(const s of [-1,1])tooth(body,j*.139,1.28+s*.223,.51,.269,s===1,'jaw');
        for(let j=0;j<3;j++)box(body,amber,-.32+j*.32,.776,.439,.234,.17,.042,'body',true);
        core(body,0,.394,.469,.356);
        ball(body,0xff9d2f,0,2.057,0,.942,.373,.722);
      }else{
        for(let j=0;j<3;j++)pipe(body,[dark,amber,iron][j],0,.14+.19*j,0,1.39-j*.109,.22,1.39-j*.108);
        pipe(body,steel,0,.706,0,.647,.4,.663);core(body,0,.708,.341,.32);
        const rotor=group(body,0,.175,0);rotors.push(rotor);
        for(let j=0;j<7;j++)box(rotor,bone,0,0,0,1.786,.089,.092).rotation.y=j*.45;
      }
    }
    if(role==='item'||role==='hazard'){
      a.height=.59;
      if(role==='hazard'){
        if(id==='pan'){
          pipe(body,iron,0,0,0,.84,.16,.84).rotation.x=1.57;
          part(body,'ring',steel,0,0,.09,.82,.82,.14);
          box(body,rust,0,-.55,0,.105,.65,.14);
        }else if(id==='coin'){
          pipe(body,gold,0,0,0,.61,.09,.61).rotation.x=1.57;
        }else if(id==='blade'){
          pipe(body,steel,0,0,0,.68,.085,.68).rotation.x=1.57;
          for(let j=0;j<8;j++)box(body,bone,0,0,0,.075,.782,.075).rotation.z=j*.393;
        }else if(id==='knife'){box(body,steel,0,.122,0,.194,.557,.086);box(body,rust,0,-.22,0,.097,.177,.11);}
        else rock(body,id==='hail'?cyan:amber,0,0,0,.53,.65,.52);
        core(body,0,0,.17,.26);
      }else if(id==='tank'){
        pipe(body,0xc42513,0,0,0,.68,1.41,.68);
        for(const s of [-1,1])pipe(body,iron,0,s*.57,0,.71,.09,.71);
        box(body,gold,0,0,.35,.32,.32,.024,'core',true).rotation.z=.785;
        box(body,dark,0,0,.37,.053,.19,.013);
        pipe(body,steel,0,.8,0,.19,.24,.19);
        part(body,'ring',rust,0,.93,0,.36,.35,.13).rotation.x=1.57;
      }else if(id==='cache'){
        box(body,0x663e26,0,0,0,.94,.9,.85);
        for(let i=-1;i<=1;i++)box(body,0x9e7141,i*.29,0,.43,.25,.78,.035);
        for(const s of [-1,1])box(body,iron,0,s*.34,.46,1,.09,.09);
        box(body,amber,0,0,.49,.49,.105,.045).rotation.z=.77;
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
        for(const s of [-1,1])box(body,amber,s*.367,0,0,.101,.726,.51);
        if(id==='crate'){
          box(body,gold,0,.068,.26,.478,.131,.032,'body',true);
          box(body,gold,.139,-.083,.26,.115,.191,.032,'body',true);
        }else core(body,0,0,.26,.378,'core',amber);
      }
    }else if(!big&&spec.i>=14)mutation();
    else if(model==='burger'||model==='bun')burger();
    else if(['spider','rat','leap','fly','crawl'].includes(model))beast();
    else if(['vendor','bot'].includes(model))machine();
    else biped();
    if(big){
      const node=group(body);a.focus=node;core(node,0,0,0,.39,'weak');
      if(model==='cook'){
        a.pan=group(body,-.48,1.21,.65);
        pipe(a.pan,iron,0,0,0,1.12,.14,1.12,'pan').rotation.x=1.57;
        part(a.pan,'ring',steel,0,0,.075,1.1,1.1,.16,'pan');
        box(a.pan,rust,0,-.77,0,.14,.62,.14,'pan');
        a.pot=group(head,0,.18,0);
        pipe(a.pot,iron,0,.061,0,.75,.53,.75,'pot');
        box(a.pot,dark,0,-.089,.35,.51,.115,.062,'pot');
        for(const side of [-1,1])eye(a.pot,side*.124,-.09,.39,.087,'pot');
        for(const s of [-1,1])box(a.pot,steel,s*.41,.15,0,.22,.12,.14,'pot');
      }
      if(model==='mech'){
        a.plates=[];
        for(let i=0;i<4;i++){
          const plate=group(body);a.plates.push(plate);
          box(plate,0x303c52,0,0,0,.54,.51,.18,'shield');
          box(plate,cyan,0,0,.1,.39,.062,.03,'shield',true);
        }
      }
      if(model==='ice'){
        a.shell=group(body);
        for(let i=-3;i<=3;i++)rock(a.shell,i%2?0x71b5df:0xb1e7ff,i*.195,1,.48,.47,2.3-.17*Math.abs(i),.91,'shield');
      }
    }
    a.height*=modelScale;root.scale.setScalar(modelScale);
    return a;
  }
  function pose(a,t,wind=0){
    const {root,body,arms,legs,head,id,boss}=a;
    const phase=t*(id==='runner'?13:8)+a.age,walking=a.role==='enemy'&&!boss&&a.age>.2||a.role==='civil'&&a.escape>0;
    const hurt=Math.max(0,a.hurt*6.25);
    body.position.y=(a.base||0)+Math.sin(phase*2)*(walking?.044:.013);
    body.rotation.x=-hurt*.31+wind*.18;
    body.rotation.z=Math.sin(phase)*.04+(a.recoil||0)*hurt;
    body.rotation.x+=(a.rise||0);
    if(a.wings)a.wings.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*Math.sin(phase*2.4)*.92);
    if(id==='mimic'){head.position.y=1.05+wind*.26;head.rotation.x=-wind*.75;}
    if(id==='eel')a.limbs.forEach((link,i)=>link.position.x=Math.sin(phase-i*.58)*.41);
    if(a.role==='item')body.rotation.y=.13*Math.sin(t*2);
    if(a.role==='hazard')body.rotation.z=t*11;
    for(let i=0;i<arms.length;i++){
      const side=i?1:-1;
      arms[i].rotation.x=a.role==='civil'?(a.escape>0?-.37+side*Math.sin(phase)*.81:2.32+Math.sin(phase)*.41):
        -.91+side*Math.sin(phase)*.43-wind*1.47;
      arms[i].rotation.z=side*(.24+.12*Math.sin(t*3));
    }
    for(let i=0;i<legs.length;i++)legs[i].rotation.x=(i?1:-1)*Math.sin(phase)*(walking?.59:.09);
    for(let i=0;i<a.limbs.length;i++){
      if(id==='fly')a.limbs[i].rotation.z=Math.sin(phase*3)*(i?1:-1)*.73;
      else a.limbs[i].rotation.x=Math.sin(phase+i*2.34)*.65;
    }
    for(const r of a.rotors)r.rotation[id==='bot'?'y':'z']=t*7;
    head.rotation.z=Math.sin(phase*.4)*.076+(a.headKick||0)*hurt;
    if(id==='bun'||boss?.model==='burger')head.position.y=.32+.113*Math.sin(phase)+wind*.18;
    if(boss){
      const weak=boss.phases[a.phase||0].weak,short=['rat','burger'].includes(boss.model);
      a.focus.position.set((ranks[weak]||0)*(short?.58:.52),short?weak==='head'?.49:.09:weak==='head'?1.78:1.19,short?1.19:.65);
      if(a.pan){
        a.pan.visible=a.phase===0;a.pot.visible=a.phase<2;
        a.focus.position.z=a.phase===0?.82:a.phase===1?.56:.66;
        a.pan.rotation.z=.18*Math.sin(t*3);
      }
      if(a.shell)a.shell.visible=!!a.locked;
      if(a.plates){
        const r=a.age*(1.37+a.phase*.46)+a.strikes*.63||0;
        const slot=Math.floor(a.age*1.3+(a.strikes||0))%4;
        for(let i=0;i<4;i++){
          const angle=r+i*Math.PI/2,x=.59*Math.cos(angle),y=1.3+.51*Math.sin(angle);
          const plate=a.plates[i];plate.visible=slot!==i;
          plate.position.set(x,y,1.17);plate.rotation.z=angle;
          if(i===slot)a.focus.position.set(x,y,1.19);
        }
      }
      if(id==='burger'&&a.phase===2){a.focus.position.y=.04+wind*.09;arms[0].visible=false;head.position.y=.14+wind*.48;}
      a.focus.visible=!a.locked&&!a.submerged;
      a.focus.scale.setScalar(1+.116*Math.sin(t*7));
    }
    const hot=hurt>.22;
    if(a.flash!==hot){
      for(const m of a.zones)m.material=hot?mat(boss?0xfa7645:0xffdfbb,!!(!boss||m.userData.zone==='weak')):m.userData.normal;
      a.flash=hot;
    }
    a.shadow.position.set(root.position.x,.023,root.position.z);
    a.shadow.visible=root.visible&&!a.submerged&&root.position.y<1.75&&a.role!=='hazard';
    root.updateMatrixWorld(true);
  }
  function remove(a){
    const i=actors.indexOf(a);if(i<0)return;
    actors.splice(i,1);a.root.removeFromParent();a.shadow.removeFromParent();
  }
  function clear(){for(const a of actors.slice())remove(a);for(const s of sparks)s.p.removeFromParent();sparks.length=0;}
  return {make,actors,burst,particles,pose,remove,clear};
};
