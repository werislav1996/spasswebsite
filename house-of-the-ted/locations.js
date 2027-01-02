'use strict';
// Physical origins in local room coordinates. A window always belongs to a
// glazed partition, a grate to the ceiling, a service bay to the floor.
House.origin=function(id,room,side,lane,mini,fork=false){
  const k=room.kit,wet=['sewer','pump','drain','boat','lock','sludge','dock','basin'].includes(k)&&!room.low;
  const outside=k==='yard'||k==='roof',cold=['ice','cold','freezer','glacier','cargo','fans','storage','archive'].includes(k);
  const glass=['drive','grill','diner','control','isolation','tanks','cell','genes','experiment','quarantine','decon','cold','glacier','archive'];
  const ledge=['bridge','belt','escape','train','cable','scrap','roller','debris','lock','ruin'];
  let kind='door',x=side*2.74,z=-6.93,y=0;
  if(id==='moth'||outside&&id==='fly')kind='sky';
  else if(id==='spider'||id==='fly'||id==='sentry')kind='vent';
  else if(id==='hook')kind='chain';
  else if(id==='snow'&&cold)kind='ice';
  else if(wet&&['rat','eel','squid','leap'].includes(id))kind='water';
  else if(id==='crawl'||id==='bun'||id==='bot'||id==='rat')kind='cover';
  else if(id==='mimic'||mini)kind='rise';
  else if(id==='vial')kind='tank';
  else if(id==='leap'||glass.includes(k)&&['runner','cashier','lobster','shard'].includes(id))kind='window';
  else if(ledge.includes(k)&&['runner','shift','guard'].includes(id)||k==='roof')kind='rail';
  else if(wet)kind='rise';
  if(kind==='vent'){x=side*1.87;y=4.64;z=-4.52;}
  if(kind==='sky'){x=side*2.41;y=4.89;z=-6.89;}
  if(kind==='chain'){x=side*2.47;y=2.14;z=-4.31;}
  if(kind==='water'||kind==='rise'){x=(lane||side*.46)*1.92;z=-4.93;y=kind==='water'?-.73:0;}
  if(kind==='window'||kind==='rail'){z=-5.82;y=kind==='window'?.74:.93;}
  if(kind==='cover'){x=side*2.61;z=-5.49;}
  if(kind==='ice'||kind==='tank'){x=side*2.35;z=-5.92;}
  // At junctions the service bays sit against the back wall, inside the
  // turn. Both passenger aisles stay clear without moving the architecture.
  if(fork&&['window','rail','cover','ice','tank','door'].includes(kind)){
    x=side*1.91;z=-7.48;
  }
  // Keep the low service hatches in front of the second group's tall doors.
  if(room.low&&kind==='cover'){x=side*.99;z=-6.24;}
  if(k==='pump'&&kind==='water'&&id==='leap'){
    return {kind,side,x:-1.08,y:-1.08,z:-4.36,lead:.68};
  }
  if(!lane&&kind==='door')x=0;
  return {kind,x,y,z,side};
};

// Each halt pairs a working installation with a secondary landmark. Keep the
// walkable centre and the three exit lanes clear, even in the adjoining hall.
House.locations=function(stage,fx){
  const {T,hall,k,c,index,wet,ice,roof,room,mesh,group,block,bar,sign,pipe,glow,anim,own,surface,options}=stage;
  const pi=Math.PI,dark=0x171d22,steel=0x8a969c,red=0xb22e21,rust=0x904324,ivory=0xedddc2,
    amber=0xef9c24,blue=0x8adeff,mint=0x99efd7,sides=[-1,1];
  const bay={
    yard:['canopy','broken'],diner:['chairs','clock'],wash:['rack','drain'],drive:['canopy','order'],
    grill:['fire','extract'],smoke:['rack','smoke'],cold:['icewall','hook'],kitchen:['hook','fire'],
    belt:['gantry','valves'],bridge:['bridge','chains'],roller:['rollers','drive'],tools:['toolboard','chains'],
    press:['stamps','gantry'],scrap:['chains','wreck'],control:['switchboard','gallery'],mill:['drive','stamps'],
    ice:['icewall','coils'],freezer:['frozen','seal'],cargo:['hoist','coils'],glacier:['coldGlass','specimens'],
    fans:['coils','extract'],storage:['freight','seal'],archive:['samples','frozen'],frost:['frozen','coils'],
    sewer:['spout','grate'],pump:['valves','rotor'],drain:['grate','discharge'],boat:['hull','chains'],
    lock:['bridge','gauge'],sludge:['discharge','spout'],dock:['gauge','hull'],basin:['jetty','rotor'],
    security:['gallery','seal'],isolation:['gurney','gallery'],decon:['seal','drain'],tanks:['broken','samples'],
    experiment:['surgery','gurney'],quarantine:['grate','seal'],genes:['samples','switchboard'],cell:['surgery','broken'],
    ruin:['wreck','veins'],escape:['bridge','fire'],cable:['veins','chains'],train:['canopy','freight'],
    reactor:['core','fire'],debris:['wreck','smoke'],vault:['switchboard','veins'],heart:['veins','core'],roof:['antenna','fire']
  }[k];
  const has=feature=>bay.includes(feature);
  fx.landmarks=bay;
  function girder(x,y,z,w,h,d,rz=0,ry=0,color=steel){block(x,y,z,w,h,d,color,'box',0,ry,rz);}
  function fixture(x,y,z,w,h,d,tex,col=0xffffff){
    const material=own(new T.MeshPhongMaterial({map:surface(tex),color:col,shininess:21,specular:0x252b32}));
    return mesh(hall,'box',material,x,y,z,w,h,d);
  }
  function plumbing(x,y,z,r,len,axis){
    pipe(x,y,z,r,len,rust,axis);
    for(const t of [-.43,-.19,.32,.49])pipe(x,y+(axis?0:len*t),z+(axis===1?len*t:0),r*1.19,.096,steel,axis);
  }
  function dripping(x,y,z,amount){
    for(let i=0;i<amount;i++){
      const m=mesh(hall,'tube',0x7cacab,x+.114*Math.sin(i*3),0,z+.092*Math.cos(i),.011,.171,.012);
      anim.push(t=>m.position.y=y*(1-((t*1.25+i*.239)%1)**2));
    }
  }
  function spill(x,y,z,wide,depth,color,strength){
    const o=glow(x,y,z,wide,depth,color,strength);
    const fog=mesh(hall,'plane',own(new T.MeshBasicMaterial({map:o.material.map,color,opacity:strength,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending})),x,y,z,wide,depth,1);
    fog.rotation.x=-pi/2;hall.remove(o);return fog;
  }
  function casing(x,z){
    fixture(x,1.45,z,1.95,2.89,.33,14);
    for(let i=-3;i<=3;i++)for(let j=0;j<5;j++){
      const y=.45+j*.471;
      block(x+i*.237,y,z+.214,.181,.316,.096,dark);
      bar(x+i*.237,y+.107,z+.277,.101,.043,.025,(j+i)%4?mint:red);
      girder(x+i*.237,y-.035,z+.31,.048,.14,.089,(i+j)%3*.65);
    }
  }
  function beam(x,y,z,color){
    const g=own(new T.ConeGeometry(1.12,3.68,16,1,true));
    const shader=own(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{hue:{value:new T.Color(color)}},vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 coord;uniform vec3 hue;void main(){gl_FragColor=vec4(hue,.066*pow(coord.y,1.45));}'}));
    mesh(hall,g,shader,x,y-1.84,z,1,1,1).rotation.z=x*.066;
    spill(x,.039,z,2.88,4.13,color,.157);
  }
  if(k==='yard'||roof){
    const n=1250,lines=new Float32Array(n*6),geo=own(new T.BufferGeometry());
    for(let i=0;i<n;i++){
      const x=Math.random()*19-9.5,z=Math.random()*21-10,at=i*6;
      lines.set([x,0,z,x+.044,0,z-.021],at);
    }
    geo.setAttribute('position',new T.BufferAttribute(lines,3));
    const rain=new T.LineSegments(geo,own(new T.LineBasicMaterial({color:0xc0d6e3,transparent:true,opacity:.29,depthWrite:false})));
    rain.frustumCulled=false;hall.add(rain);
    anim.push(t=>{
      for(let i=0;i<n;i++){
        const y=8.41-((t*(7.92+i%5)+i*1.71)%8.38);
        lines[i*6+1]=y;lines[i*6+4]=y+.12+.05*(i%5);
      }
      geo.attributes.position.needsUpdate=true;
    });
    for(let i=0;i<26;i++)spill(3*Math.sin(i*1.74),.04,-6+i*.54,.19+(i%5)*.22,2.72,i%2?0xde4225:0x96d2db,.127);
  }
  if(has('canopy')){
    const col=k==='train'?amber:red;
    girder(0,4.13,-5.61,13.92,.46,3.01,0,0,col);
    for(const y of [3.947,4.276])bar(0,y,-4.081,13.91,.049,.064,0xffdbc3);
    for(const s of sides){
      for(let i=0;i<6;i++)block(s*5.99,2.11,-7.33+i*.482,.08,2.1,.42,i%2?0x324b58:dark);
      const tube=glow(s*4.37,3.71,-4.21,5,1.62,0xff4b27,.61);
      anim.push(t=>tube.material.opacity=options.calm?.48:.34+.26*Math.max(0,Math.sin(t*24+s)));
    }
    sign(k==='train'?'EVAK   /   09':k==='drive'?'PICK UP   →':'WESTSIDE   •   DINER',0,4.18,-4.01,4.91,.762,'#ffc697','#581115');
  }
  if(has('chairs')||has('order')||has('broken')){
    for(let i=0;i<4;i++){
      const s=i%2?1:-1,x=s*(3.53+.18*Math.cos(i)),z=1.28-i*1.291;
      if(k!=='yard'){
        girder(x,.49,z,.512,.531,.096,s*1.36,0,red);
        girder(x,.226,z+.239,.548,.083,.557,s*.19,0,red);
        for(const j of sides)for(const q of sides)girder(x+j*.21,.245+.18*q,z-.151,.042,.043,.741,0,s*.19,steel);
      }
      for(let j=0;j<8;j++)block(x-s*(.286+j*.179),.03,z+Math.sin(j*2+i),.211,.034,.287,0xb8d3ca,'rock',0,j*.74);
    }
  }
  if(has('order'))for(const s of sides){
    fixture(s*3.96,1.224,1.27,.864,2.45,.33,12);sign('09   /   23:48',s*3.96,1.89,1.473,.81,.312,'#fbdb94','#351319',-s*.27);
  }
  if(has('clock')){
    block(0,4.27,-4.861,1.12,.123,1.12,ivory,'tube',pi/2);
    girder(0,4.41,-4.77,.044,.33,.07,.117,0,dark);girder(-.16,4.35,-4.77,.042,.439,.068,1.21,0,dark);
  }
  // The failed rescue leads to freight bay 09. The hoist leaves the centre
  // aisle clear, including the top of the enemy entrances at the far end.
  if(has('hoist')){
    function container(x,y,z,w,h,d,color){
      fixture(x,y,z,w,h,d,12,color);
      const front=z+d/2;
      for(const a of sides){
        block(x+a*(w/2-.08),y,front,.15,h,.14,dark);
        for(const b of sides)
          block(x+a*(w/2-.09),y+b*(h/2-.09),front+.06,.21,.18,.16,steel);
        block(x,y+a*(h/2-.06),front,w,.115,.12,color);
      }
      const count=Math.floor(w/.24);
      for(let i=1;i<count;i++)block(x+w*(i/count-.5),y,front+.02,.067,h-.23,.092,color);
    }
    container(-.79,4.04,-3.43,5.89,1.56,1.58,0xcc5019);
    sign('FRACHT   09',-.79,4.05,-2.533,2.37,.57,'#fff2bf','#843218');
    for(const s of sides){
      const x=-.79+s*2.41;
      block(x,5.52,0,.19,.21,19,steel);
      pipe(x,5.06,-3.5,.085,.57,dark);
      bar(x,3.37,-2.54,.39,.066,.04,amber);
      glow(x,3.32,-2.49,1.44,.95,amber,.37);
      // Offset the crosswise stacks so the view alternates between steel
      // doors and the long sides of the refrigerated units.
      for(let j=0;j<3;j++){
        const z=-4.68+5.67*j+s*.87,wide=(s>0)===(j===1);
        const w=wide?3.35:2.28,depth=wide?2.26:4.4,cx=s*(6.75-w/2);
        for(const row of [0,1])container(cx,1.1+2.23*row,z,w,2.18,depth,
          (row+j+Number(s>0))%2?0xa64221:0x416675);
        for(const a of sides){
          const u=cx+a*w*.216,front=z+depth*.5+.116;
          pipe(u,1.12,front,.06,1.95,steel);
          block(u+a*.13,1.04,front+.054,.31,.06,.07,ivory);
        }
        for(let i=0;i<6;i++)block(s*(Math.abs(cx)-w/2),1.08,z+depth*(i-2.5)/6,.105,2.11,.082,steel);
      }
      for(let j=0;j<14;j++)block(s*2.3,.012,9-j*1.21,.54,.018,.15,amber,'box',0,s*.57);
      spill(s*2.21,.031,-2.2,2.04,6.1,amber,.28);
    }
  }
  // Recessed cold store. The glass is a single transparent pane on each
  // side. Specimens and shelves behind it have real parallax on the rail.
  if(has('coldGlass')){
    const glass=own(new T.MeshPhongMaterial({map:surface(13,4,1),color:0x90ffef,opacity:.24,
      shininess:78,specular:0x7accfc,transparent:true,depthWrite:false,side:T.DoubleSide}));
    for(const s of sides){
      const x=s*3.63;
      mesh(hall,'plane',glass,x,1.97,1.86,16.7,3.36,1).rotation.y=-s*pi/2;
      for(const y of [.22,3.72]){
        block(x,y,1.86,.38,.36,16.74,dark);
        bar(x-s*.2,y,1.86,.027,.073,16.63,mint);
      }
      for(let j=0;j<5;j++){
        const z=-6.49+j*4.17;
        block(x,1.99,z,.27,3.48,.17,steel);
        block(s*3.06,4.24,z,.25,1.94,.29,dark,'box',0,0,s*.84);
        block(s*2.92,4.15,z+.14,.073,1.76,.04,mint,'box',0,0,s*.84,true);
        if(j===4)continue;
        const mid=z+2.08;
        const figure=stage.specimen(hall,j+Number(s>0));
        figure.position.set(s*4.58,.488,mid-.46);figure.rotation.set(.064,-s*.92,.06*s);
        figure.scale.setScalar(1.1);
        pipe(s*4.58,.229,mid-.46,1.54,.46,steel);
        for(let h=0;h<3;h++){
          const y=.85+h*.93;
          block(s*5.48,y,mid,.66,.091,3.99,dark);
          for(let j=0;j<6;j++){
            const v=mid-1.6+j*.62;
            pipe(s*5.31,y+.318,v,.363,.526,steel);
            pipe(s*5.31,y+.328,v,.37,.246,(h+j)%4?0x317e83:rust);
          }
        }
        bar(s*4.48,3.47,mid,.28,.072,3.84,mint);
        glow(s*4.76,1.81,mid-.46,3.33,4.02,mint,.4);
        spill(s*3.31,.025,mid,2.93,4.69,mint,.36);
      }
      for(let i=0;i<33;i++)block(s*3.45,3.52,-6.19+i*.493,.16,.33+(i%5)*.14,.19,0x9ee6f3,'cone',pi);
    }
  }
  if(ice){
    for(const s of sides){
      if(k==='ice')for(const z of [-4.1,.93,5.96]){
        girder(s*3.04,3.32,z,.37,3.32,.47,s*.43,0,0x78a7bd);
        bar(s*2.1,4.78,z+.27,1.34,.084,.13,blue);
        spill(s*2.74,.026,z,3.44,1.81,blue,.36);
      }
      if(k==='fans'||k==='frost'){
        // Warm strips lead into the defrost system and the heater controls.
        for(const x of [1.9,2.17]){
          block(s*x,.012,1.53,.16,.022,18.4,dark);
          bar(s*x,.027,1.53,.046,.016,18.4,0xff982e);
        }
        for(const z of [-4,0,4,8])spill(s*2,.043,z,1.31,4.12,0xff8731,.21);
      }
      if(k==='storage'&&s<0)for(let i=0;i<9;i++)
        block(-3.95+(i%3)*.29,1.03,-5.68+i*.93,.84,2.4+(i%4)*.58,.89,0x7ab2d4,'rock',.31,i,-.18);
      if(k==='archive')for(let i=0;i<3;i++){
        const z=-3.16+4.25*i;
        bar(s*3.22,.04,z,.11,.042,3.86,mint);
        spill(s*3.03,.065,z,2,4,mint,.35);
      }
    }
  }
  for(const s of sides){
    const x=s*4.25,front=s*3.66;
    if(!roof&&!has('coldGlass')&&!has('hoist')){
      const col=ice?blue:wet?0x84c9a3:c===5?0xf8673b:c===0?0xffd599:mint;
      beam(front,4.47,s<0?-.81:-3.24,col);
      for(let i=0;i<4;i++){
        const z=-6.26+i*4.51;
        // Side reveals and recesses travel past the lens during the shoulder check.
        const metal=c===1||c===5;
        girder(s*5.97,3.54,z,1.96,.108,4.19,0,0,dark);
        if(metal||wet)for(let j=0;j<9;j++)girder(s*5.08,4.114,z-1.91+j*.473,.039,1.125,.043,0,0,steel);
        if(metal||wet)pipe(s*5.08,4.648,z,.089,4.192,amber,1);
        if(ice||c===4||k==='yard'||has('gallery')){
          const p=fixture(s*5.69,3.231,z,.087,1.816,3.871,ice?13:6,ice?0xbeeaff:0x58747e);
          p.rotation.z=-s*.077;
          for(let j=0;j<6;j++)girder(s*5.53,3.24,z-1.987+j*.79,.132,1.937,.089,0,0,dark);
          bar(s*5.56,4.172,z,.119,.069,3.928,col);
        }
      }
    }
    if(has('rack')||has('toolboard')||has('samples')){
      const tools=has('toolboard'),archive=has('samples'),z=-3.14;
      fixture(x,1.41,z,1.52,2.67,.132,tools?12:14);
      for(let j=0;j<5;j++){
        const y=.414+j*.514;block(x,y,z+.167,1.58,.063,.46,steel);
        for(let i=0;i<6;i++){
          const dx=x-.607+i*.241;
          if(tools){
            pipe(dx,y+.231,z+.18,.038,.387,ivory);
            block(dx,y+.399,z+.181,.143,.143,.083,steel,'ring');
            girder(dx,y+.106,z+.181,.083,.183,.085,0,0,i%2?amber:red);
          }else{
            pipe(dx,y+.171,z+.189,.162,archive?.373:.217,archive?i%3?0x357e72:rust:ivory);
            pipe(dx,y+.355,z+.189,.177,.059,archive?steel:dark);
            if(archive)bar(dx,y+.213,z+.289,.107,.044,.018,j%2?mint:amber);
          }
        }
      }
    }
    if(has('drain')||has('spout')||has('discharge')){
      const length=has('discharge')?1.43:.826;
      for(const z of [-3.58,.17,4.673]){
        plumbing(x,2.61,z,length,3.17,0);
        pipe(x,1.07,z+.36,length,1.13,rust,1);
        block(x,1.07,z+.966,length*1.14,length*1.14,.52,steel,'ring');
        dripping(x,1.11,z+1.04,6);
        spill(x,.044,z+1.04,1.76,2.45,0x80eedb,.187);
      }
    }
    if(has('hook')||has('chains')||has('wreck')){
      for(let i=0;i<6;i++){
        const z=-4.878+i*2.22,h=4.837;
        const off=front+s*.29*Math.cos(i);
        for(let j=0;j<10+i%4;j++)block(off,h-j*.166,z,.151,.243,.163,steel,'ring',0,(j%2)*1.27);
        block(off,h-1.89-(i%4)*.16,z,.292,.371,.211,rust,'ring');
        if(has('wreck'))girder(x,1.63,z,.396,4.519,.293,s*(.46+i*.071),.34,rust);
      }
    }
    if(has('extract')||has('coils')||has('valves')){
      for(let i=0;i<4;i++){
        plumbing(x+i*.39*s,4.073,-1+i*.44,.293,12.26,1);
        if(has('valves')){
          const z=-4.39+i*2.63;
          plumbing(front,1.928,z,.283,3.86,0);
          block(front,1.41,z+.237,.701,.701,.41,red,'ring');
          for(let j=0;j<4;j++)girder(front,1.41,z+.228,.063,.679,.045,j*pi/4,0,red);
        }
      }
      if(has('extract'))for(let j=0;j<11;j++)girder(x,2.78+j*.127,-5.76,2.61,.082,.41,0,0,steel);
    }
    if(has('switchboard'))casing(s*4.18,-2.79);
    if(has('bridge')||has('gantry')){
      for(let i=0;i<5;i++){
        const z=-5.141+i*3.37;
        girder(s*3.774,1.892,z,.166,3.76,.217,0,0,rust);
        girder(s*4.06,3.42,z,.862,.208,3.39,0,0,steel);
        girder(s*4.139,2.845,z,.12,1.688,.128,-s*.78,0,amber);
        girder(s*3.78,3.791,z,.054,.717,.084,0,0,amber);
        pipe(s*3.78,4.13,z,.079,3.498,amber,1);
      }
    }
    if(has('rollers')||has('drive')||has('rotor')){
      const rotor=group(hall,s*4.31,2.75,-3.65);
      const r=has('rotor')?1.337:.978;
      mesh(rotor,'ring',steel,0,0,0,r*2,r*2,.93);
      for(let j=0;j<6;j++)mesh(rotor,'box',j%2?rust:steel,0,0,0,r*1.9,.169,.16).rotation.z=j*pi/6;
      mesh(rotor,'tube',dark,0,0,0,.499,.389,.49).rotation.x=pi/2;
      anim.push((t,dt)=>rotor.rotation.z+=dt*s*fx.motor*1.24);
      if(has('rollers'))for(let z=-3;z<5;z++)pipe(x,2.345,z,.797,1.741,steel,2);
    }
    if(has('stamps')||has('seal')){
      for(let j=0;j<3;j++){
        const z=-4.278+j*5.237;
        girder(s*3.579,2.53,z,.37,5.06,.41,0,0,steel);
        girder(s*1.87,4.71,z,3.71,.92,.68,0,0,dark);
        for(let i=0;i<8;i++)girder(s*(i*.412+.19),4.7,z+.36,.211,.711,.074,-.31,0,has('seal')?ivory:amber);
        bar(s*3.371,2.538,z+.213,.093,4.21,.061,has('seal')?blue:0xff632a);
      }
    }
    if(has('icewall')||has('freight')){
      for(let i=0;i<3;i++){
        const z=-4.143+i*5.04;
        fixture(s*4.933,2.533,z,2.183,4.839,3.832,has('freight')?12:13,ice?0xa1c9e9:0xe2a784);
        for(const q of sides)pipe(s*4.933+q*.85,2.529,z+1.963,.092,4.661,steel);
        sign('T  —  '+(38+i*2+s),s*4.944,2.34,z+1.997,1.587,.443);
      }
    }
    if(has('frozen')){
      for(let i=0;i<3;i++){
        const z=-4.487+i*4.626;
        const icebox=fixture(s*3.958,1.673,z,1.223,3.226,1.062,13);
        icebox.material.transparent=true;icebox.material.opacity=.43;icebox.material.depthWrite=false;
        const figure=stage.specimen(hall,i+Number(s>0));
        figure.position.set(s*3.958,.357,z);figure.rotation.set(.084,-s*.67,.057*s);
        figure.scale.setScalar(1.052);
        bar(s*3.958,.161,z+.54,1.296,.114,.169,blue);glow(s*3.958,.6,z+.554,2.51,3.376,blue,.24);
      }
    }
    if(has('grate')||has('gauge')||has('jetty')){
      for(let j=0;j<12;j++){
        const d=j*.186;
        if(has('grate'))block(s*(3.49+d),1.811,-3.016,.058,3.631,.091,steel);
        if(has('gauge'))bar(s*3.631,.392+j*.216,-3.018,j%4?.212:.442,.078,.067,j%4?ivory:red);
        if(has('jetty')){
          const plank=mesh(hall,'box',rust,s*3.812,.492,-5.93+j*.69,1.353,.19,.673);
          anim.push(t=>{if(fx.breach){plank.rotation.z=s*.36*Math.sin(j*4);plank.position.y=.18+.216*Math.sin(j*2+t);}});
        }
      }
    }
    if(has('hull')){
      block(s*4.161,.438,-.92,1.426,.761,4.94,0x775640,'rock');
      for(let j=0;j<5;j++)girder(s*4.161,.67,-2.72+j*.866,1.319,.129,.283,0,.14,steel);
      pipe(s*4.21,1.487,-1.422,.112,2.679,steel);
    }
    if(has('gurney')||has('surgery')){
      for(const z of [-2.57,2.86]){
        const x=s*3.677;
        for(const q of sides){
          for(const end of sides){
            pipe(x+q*.348,.481,z+end*.894,.057,.844,steel);
            block(x+q*.348,.112,z+end*.894,.189,.189,.134,dark,'ring');
          }
          pipe(x+q*.394,1.207,z,.056,2.117,steel,1);
        }
        fixture(x,.966,z,.933,.153,2.165,5);
        if(has('surgery')){
          pipe(x,4.016,z,.094,2.41,steel);
          block(x,2.856,z,1.216,.276,1.213,steel,'tube',.35);
          for(let j=0;j<6;j++)bar(x+.352*Math.cos(j*pi/3),2.709,z+.362*Math.sin(j*pi/3),.181,.076,.177,ivory);
          glow(x,2.621,z,2.826,2.047,0xc2f6ec,.29);
        }else{
          pipe(x+s*.36,1.64,z-.53,.047,2.076,steel);
          block(x+s*.23,2.343,z-.533,.249,.469,.123,0x8c2820);
        }
      }
    }
    if(has('veins')||has('core')){
      for(let i=0;i<7;i++){
        const points=[];
        for(let j=0;j<8;j++)points.push(new T.Vector3(s*((k==='reactor'?4.86:3.427)+.81*Math.cos(i+j*.5)+j*.178),5.412-j*.741,-6.928+2.13*i+Math.sin(i*j)*.487));
        const conduit=own(new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.071+(i%3)*.075,7,false));
        const skin=own(new T.MeshPhongMaterial({map:surface(i%4?1:7,4,1),color:0x9e6963}));
        mesh(hall,conduit,skin,0,0,0,1,1,1);
      }
      if(has('core'))for(let j=0;j<5;j++){
        // Hang the reactor rings over the galleries, off both evacuation paths.
        const orbit=k==='reactor'?group(hall,s*5.27,3.79,-5.32+j*.149):group(hall,s*4.35,2.418,-5.68+j*.149);
        mesh(orbit,'ring',j%2?rust:steel,0,0,0,3.896-j*.372,3.896-j*.372,.614);
        for(let i=0;i<9;i++)mesh(orbit,'box',j%2?amber:red,Math.cos(i*.698)*(1.738-j*.161),Math.sin(i*.698)*(1.738-j*.161),.092,.142,.238,.176,true);
        anim.push(t=>orbit.rotation.z=t*(j%2?-.44:.61));
      }
    }
    if(has('antenna')){
      const tower=s*6.884;
      for(const q of sides)girder(tower+q*.326,3,-4.442,.119,6.069,.139,q*.095,0,steel);
      for(let j=0;j<9;j++)girder(tower,.418+j*.562,-4.442,.066,1.224,.062,j%2?-.84:.84,0,steel);
      bar(tower,6.21,-4.442,.132,.276,.151,0xf6392a);glow(tower,6.21,-4.442,1.641,1.542,red);
    }
    if(has('smoke')||has('fire'))for(let j=0;j<12;j++){
      const z=-3.28+Math.cos(17*j)*1.42+j%3*2.752,x=s*(3.67+(j%4)*.221),flame=has('fire');
      const plume=glow(x,1,z,1.63,3.16,flame?j%3?0xeb4b1a:0xfca32a:0x918e81,.3);
      anim.push(t=>{
        const u=(t*(flame?1.32:.41)+j*.371)%1;
        plume.position.y=.469+u*(flame?1.981:3.171);plume.position.x=x+Math.sin(t*4+j)*u*.34;
        plume.material.opacity=Math.sin(pi*u)*(flame?.63:.21);plume.scale.x=.981+u*1.179;
      });
    }
    if(ice||wet)for(let i=0;i<7;i++){
      const mist=glow(s*(2.461+i%2),.162,-6.652+1.882*i,5.571,.993,ice?blue:0x6fa092,.16);
      anim.push(t=>mist.position.x=s*(2.21+.741*Math.sin(.62*t+i)));
    }
  }
};
