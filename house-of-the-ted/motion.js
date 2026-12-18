'use strict';
// Stride in metres per gait cycle, pitch at rest, uneven step, shoulder swing,
// preferred head tilt, attack lead and fall axis. Timing is driven by distance.
House.profiles={
  shift:['limp',1.08,.21,.42,.43,.267,.63,1], cook:['walk',1.13,.12,.19,.28,-.13,.55,-1],
  runner:['run',1.89,.49,.03,1.12,-.12,.74,1], crawl:['crawl',.89,1.22,.36,.98,.18,.67,-1],
  armor:['walk',1.02,.115,.1,.21,.042,.58,-1],butcher:['limp',1.35,.172,.26,.348,-.2,.48,1],
  leap:['bound',1.62,.14,.12,.71,.08,.64,-1], spider:['climb',.83,.13,.11,.53,.08,.71,1],
  rat:['scurry',.79,.032,.12,.44,.12,.75,1], fly:['dive',.88,.21,.05,.81,-.06,.66,-1],
  bun:['stalk',.97,.09,.21,.63,.2,.59,1],vendor:['limp',1.03,.33,.35,.43,-.26,.58,1],
  bot:['drive',1.53,0,0,.31,0,.69,-1],guard:['walk',1.43,.12,.12,.51,.078,.51,-1],
  cashier:['jerk',1.18,.27,.32,.78,-.31,.68,-1],lobster:['sidestep',1.23,.32,.12,.71,.18,.59,1],
  grinder:['limp',.97,.38,.39,.37,.104,.49,-1],hook:['hang',1.37,.24,.24,.69,-.14,.55,1],
  shard:['walk',1.26,.41,.23,.47,.097,.58,-1],snow:['stiff',.86,.091,.42,.15,-.195,.64,1],
  eel:['coil',1.41,.13,.07,.66,.077,.71,1],squid:['drag',1.66,.14,.09,.89,.11,.59,-1],
  sentry:['orbit',1.32,.17,.1,.49,.06,.56,1],vial:['walk',1.21,.31,.15,.61,.21,.57,-1],
  mimic:['unfold',1.34,.48,.03,.71,.12,.66,1],moth:['swoop',1.44,.29,.07,1.11,.083,.61,1],
  mill:['press',1.73,.22,.34,.69,.16,.34,1],ice:['stiff',1.23,.13,.29,.46,-.09,.47,-1],
  mech:['run',1.65,.32,.08,.83,-.18,.52,1],colony:['root',1.42,0,0,.75,0,.33,-1]
};
House.animate=function(a,t,wind){
  const {body,head,arms,legs,limbs,id,boss}=a,pi=Math.PI;
  const civil=a.role==='civil',clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n));
  const smooth=x=>{const f=clamp(x);return f*f*(3-2*f);};
  const [style,stride,lean,drag,swing,tilt,lead,fallSide]=House.profiles[id]||House.profiles.shift;
  const u=a.portrait?.34:clamp(a.age/(a.duration||1)),entry=a.entry?1-smooth((a.age-.09)/.84):a.intro||0;
  const hurt=clamp(a.hurt/(a.hitTime||.19)),shock=Math.sin(pi*Math.sqrt(1-hurt))*hurt**.26;
  const heavy=a.heavy?shock:0,stumble=a.struck==='leg'?shock:0,sign=a.hitSide||1;
  const death=a.dead?clamp(1-a.fall/a.fallTime):0,down=smooth((death-.095)/.72);
  const draw=boss?a.drawBack||0:smooth((u-lead)/(.925-lead));
  const strike=boss?a.follow||0:smooth((u-.904)/.096);
  const charge=a.retreat||a.dead?0:Math.max(0,draw-strike*.86),hit=a.retreat?a.retreat/.74:!a.dead?strike:0;
  const moving=civil?!!a.escape:!!a.duration;
  const speed=moving?(civil?1:clamp((a.speed??1.1)*.83,.18,1))*(1-stumble)*(1-down):0;
  const cycle=civil?t*1.53:(a.distance||0)/(stride*a.scale)+(a.slot||0)*.31;
  const wave=2*pi*cycle,beat=Math.sin(wave),breath=Math.sin(t*2.31+a.spec.i);
  a.state=a.dead?death>.81?'dead':'collapse':hurt>.01?a.heavy||stumble?'stagger':'hit':
    a.retreat?'recover':entry>.01?['rise','ice','tank'].includes(a.entry)?'rise':'enter':
    !moving?'idle':strike>.01?'attack':draw>.01?'windup':style;
  body.position.set(0,a.base||0,-shock*(a.heavy?.224:.106));body.rotation.set(0,0,0);
  head.rotation.set(-shock*(a.struck==='head'?.9:.14),.083*Math.sin(t*1.91),
    tilt+.039*breath+sign*shock*.19);
  if(a.jaw)a.jaw.rotation.x=(a.human?.067:.238)+(.5+.5*breath)*(a.human?.06:.113)+wind*(a.human?.22:.51)+hit*.19;
  if(a.human){
    const {hip,chest}=a,prone=id==='crawl',run=style==='run'||civil&&moving;
    const turn=beat*swing*.29*speed,weight=clamp(1-.51*drag*(1-beat));
    const sag=stumble*.187+heavy*.102+entry*(a.entry==='rise'?.444:.119);
    const twitch=id==='cashier'?Math.tanh(5*Math.sin(t*5.7))*.184:0;
    const tip=prone?1.19:clamp((civil?.035:lean)+.048*breath+charge*.083+hit*.32+
      entry*(a.entry==='rise'?.74:.139)-shock*.29+down*.29+twitch,-.44,1.12);
    hip.position.set((.033+.048*drag)*Math.cos(wave)*speed,prone?.192:
      .925-sag-.039*speed*Math.abs(beat)-.037*drag*(1-beat)-.185*smooth(death*3),0);
    hip.rotation.set(prone?1.35:0,prone?0:turn*.51,prone?0:.054*beat*speed);
    chest.rotation.set(tip-hip.rotation.x,prone?beat*.147:-turn+sign*shock*(a.struck==='shoulder'?.693:.236)+charge*.374-hit*.56,
      -.095*beat*speed-(id==='shift'?.103:id==='vendor'?.17:0)+heavy*.21*sign+twitch*.57);
    head.rotation.x-=tip*.74+charge*.171;head.rotation.y-=chest.rotation.y*.49;
    head.rotation.z+=twitch+down*.28*fallSide;
    for(const leg of legs){
      const {side:s,knee,foot}=leg;
      if(prone){
        leg.rotation.set(.139+s*.057*beat,s*.079,.146*s);
        knee.rotation.x=.163+.121*Math.sin(wave+.89*s);foot.rotation.x=-.261;continue;
      }
      // Stance moves backwards exactly one half stride while the root advances.
      // Solve a two-link chain from hip to ankle, then counter-rotate the sole.
      const f=(cycle+(s<0?.5:0))%1,pass=clamp((f-.5)*2),reach=Math.min(.339,stride*.25);
      const dz=(f<.5?1-4*f:2*smooth(pass)-1)*reach*(moving?1:.12)*weight;
      const lift=Math.sin(pi*pass)*(run?.221:.128)*(s<0?1-drag:.99)*speed;
      const y=clamp(hip.position.y-.112-lift,.256,Math.sqrt(.862**2-dz**2));
      const d=Math.hypot(y,dz),bend=Math.acos(clamp((d*d-.435**2-.428**2)/(2*.435*.428),-1,1));
      leg.rotation.x=clamp(-Math.atan2(dz,y)-Math.atan2(.428*Math.sin(bend),.435+.428*Math.cos(bend)),-1.51,.86);
      leg.rotation.z=s*.067;leg.rotation.y=-turn*.37;
      knee.rotation.x=clamp(bend,0,2.45);
      foot.rotation.x=-leg.rotation.x-knee.rotation.x+.19*Math.sin(pi*pass)*speed;
      foot.rotation.z=-leg.rotation.z-hip.rotation.z;
    }
    for(const arm of arms){
      const {side:s,elbow,wrist}=arm,active=s>0||id==='lobster'||id==='hook'||id==='armor'&&s<0;
      const swingBack=Math.sin(wave-.39)*speed*s*swing,lag=Math.sin(wave-.97)*s*swing*speed;
      let shoulder=(run?-.12:-.47)+swingBack+(id==='shift'&&s<0?.48:0);
      let forearm=(run?-1.12:-.47)+.27*lag,spread=.193+s*.052*breath;
      if(id==='cook'||id==='butcher'||id==='grinder'){shoulder+=s>0?.283:-.15;spread+=s>0?.24:.05;}
      if(id==='lobster'){shoulder=-.62+.23*swingBack;forearm=-.47;spread=.58;}
      if(id==='runner'&&!moving){shoulder+=s*1.13;spread=.41;}
      if(id==='armor'&&s<0){shoulder=-.65;forearm=-.54;arm.shell.visible=true;}
      if(id==='guard'&&s>0){shoulder=-.863;forearm=-.44;}
      if(id==='hook'){shoulder=-1.232+swingBack*.47;forearm=-.56;}
      if(id==='mill'){shoulder=-.47-.511*Math.sin(t*3+s);forearm=-.631;}
      if(id==='snow')forearm=-.218;
      if(active){shoulder-=charge*(id==='butcher'||id==='cook'?2.54:1.06)+hit*.69;forearm-=charge*.51;spread+=charge*.368;}
      if(prone){shoulder=-1.442+.52*s*beat;forearm=-1.37-.39*s*beat;spread=.249;}
      if(civil){shoulder=moving?-.08+swingBack*1.74:-2.317+.114*breath;forearm=-.72;}
      if(arm.shell&&arm.shell.broken)arm.shell.visible=false;
      arm.rotation.set(clamp(shoulder+shock*sign*s*.549+down*.54,-3.09,1.09),-.09*s,s*(spread+heavy*.46+down*.62));
      elbow.rotation.x=clamp(forearm+hit*.58+down*.349,-2.32,.129);
      wrist.rotation.set(.151*lag+.084*breath+hit*.21,0,.08*lag);
      if(id==='armor'&&s<0)a.shield.rotation.x=-(arm.rotation.x+forearm+tip);
    }
    if(a.tool)a.tool.rotation.set(-.96+charge*.61-hit*.63,.53,-.69);
    if(id==='hook'){
      limbs.forEach((chain,i)=>chain.rotation.x=1.6+Math.sin(t*3.7+i)*.46-charge*.338);
      a.tether.visible=!!a.entry&&entry>.03;
      a.tether.position.set(0,1.49,-.182);a.tether.scale.y=Math.max(.36,(4.96-a.root.position.y)/a.scale-1.49)/2.38;
    }
    if(id==='lobster')limbs.forEach((claw,i)=>claw.pincer.rotation.y=(.5+.5*Math.sin(t*5+i))*.47+charge*.44);
  }else if(a.wings){
    body.rotation.x=lean+hit*.41;body.rotation.z=.24*Math.sin(a.age*3);
    a.wings.forEach((wing,i)=>{
      const flap=t*(id==='fly'?17:9.7)+i*.12;
      wing.rotation.z=(i?1:-1)*(.18+Math.sin(flap)*swing*(1-.6*charge)-down*.83);
      wing.rotation.x=.319*Math.sin(flap-.72);wing.rotation.y=(i?1:-1)*wind*.71;
    });
  }else if(id==='eel'){
    limbs.forEach((link,i)=>{
      const q=a.age*6.28-i*.54;
      link.position.x=.292*Math.sin(q)*Math.min(1,i/4);link.rotation.y=-Math.cos(q)*.48;
      link.position.y=-.132-i*.014+Math.max(0,1-i/5)*(.177+wind*.232);
    });head.position.y=.073+wind*.217;head.rotation.y=.218*Math.sin(t*5);
  }else if(id==='mimic'||id==='squid'){
    const popup=id==='mimic'&&!a.portrait?smooth((u-.44)/.13):1;
    body.scale.y=.383+popup*.617;
    body.rotation.x=(1-popup)*.87+hit*.42-heavy*.37;
    limbs.forEach((l,i)=>{
      l.rotation.x=.163*Math.sin(wave+i*1.97)+charge*.19;
      l.tip.rotation.y=.511*Math.sin(4*t+i*1.44);
      l.tip.rotation.x=-.16+.22*Math.sin(4*t-.89+i*1.44)-wind*.77;
    });
  }else if(id==='colony'){
    body.scale.x=1+.024*breath;
    head.rotation.y=.267*Math.sin(t*1.77);
    limbs.forEach((l,i)=>l.position.y=(i?1:-1)*(.184+.043*breath+(a.phase===2?.267:.114)*wind));
    arms.forEach((arm,i)=>{arm.rotation.x=-.21*Math.sin(t*2.81+i)+wind*.829;
      arm.rotation.y=(i?-1:1)*(.173+.167*Math.sin(t*1.3)+hit*.63);});
    arms[0].visible=a.phase!==2;
  }else if(id==='sentry'||id==='bot'){
    body.rotation.z=id==='bot'?0:.142*Math.cos(a.age*2);body.rotation.x=-wind*.18;
  }else{
    const airborne=a.airborne,spider=id==='spider';
    body.rotation.x=(airborne?-.28:.028)*Math.sin(wave)+wind*.129-shock*.229;
    body.rotation.y=.085*beat*speed;head.rotation.x=-wind*.31+shock*-.49;
    for(const l of limbs){
      const q=wave+l.row*(spider?1.42:pi)+(l.side<0?pi:0);
      const step=Math.sin(q)*speed;
      l.rotation.x=(airborne?-.72:step*swing)*(l.row&&airborne?-1:1);
      l.rotation.z=l.side*(.082*step+(spider?.22:.087)*Math.max(0,Math.cos(q))*speed);
      l.knee.rotation.x=.337*Math.cos(q-.7)*speed+(airborne?.48:0);
      l.foot.rotation.x=-l.rotation.x-l.knee.rotation.x;
    }
    if(a.tail)a.tail.rotation.y=.56*Math.sin(wave-.62)+.226*Math.cos(t*3.2);
  }
  for(const rotor of a.rotors)rotor.rotation[rotor.axis||'z']=(rotor.axis==='x'?a.distance*3.8||0:t*(rotor.axis?41:14))*(1-down);
  if(boss){
    const weak=boss.phases[a.phase||0].weak,x=weak==='left'?-.489:weak==='right'?.489:0;
    a.focus.position.set(x,weak==='head'?1.766:1.178,.694);
    if(a.pan){
      a.pan.visible=a.phase===0;a.pot.visible=a.phase<2;a.pan.rotation.z=.29*Math.sin(t*2)-wind*.36;
      a.focus.position.z=a.phase===0?.772:a.phase===1?.659:.586;
    }
    if(id==='mill'){
      a.focus.position.z=.983;
      a.frames.forEach((frame,i)=>{
        frame.position.z=-.146+hit*.218;
        frame.rotation.z=(i?-1:1)*(.057*charge+down*.93);
      });
    }
    if(id==='rat')a.focus.position.set(x,weak==='head'?.232:.069,1.031);
    if(id==='colony')a.focus.position.set(x*2.33,[1.738,1.03,.924][a.phase||0],[.772,1.336,1.013][a.phase||0]);
    if(a.shell)a.shell.visible=!!a.locked;
    if(a.plates){
      const r=a.portrait?.55:a.age*(1.37+a.phase*.46)+(a.strikes||0)*.63,slot=Math.floor(a.age*1.3+(a.strikes||0))%4;
      a.plates.forEach((guard,i)=>{
        const angle=r+i*pi/2;
        guard.position.set((.562+down*1.28)*Math.cos(angle),1.32+(.484+down*.429)*Math.sin(angle),1.09+down*.63);
        guard.rotation.set(down*(i+1),down*3.2,angle+down*2.18);guard.visible=!guard.severed&&slot!==i&&death<.8;
        if(i===slot)a.focus.position.copy(guard.position);
      });
    }
    a.focus.visible=!a.portrait&&!a.dead&&!a.locked&&!a.submerged;
    a.focus.scale.setScalar(1+.081*Math.sin(t*7));
  }
  if(death){
    // A connected machine folds at its joints. Rolling the entire assembly
    // would balance its weight on a distant hose or a single saw tooth.
    const side=fallSide*(a.hitSide||1);
    if(id==='mill'){
      a.chest.rotation.x+=down*.98;
      a.frames.forEach((f,i)=>{
        const slip=smooth((death-.15-i*.17)/.34);
        f.rotation.x=slip*.38;f.rotation.z+=(i?1:-1)*slip*.31;
      });
      body.scale.y=1-down*.37;
    }else if(id==='colony'){
      body.scale.y=1-down*.57;body.scale.z=1+down*.16;
      body.scale.x=1+.073*down+.025*breath*(1-down);
    }else if(id==='rat'&&boss){
      body.rotation.z+=side*down*.64;body.rotation.x+=down*.34;
      a.tail.rotation.y+=side*down*.9;
    }else{
      body.rotation.z+=side*down*(a.human?.47+drag:1.62);
      body.rotation.x+=(a.human?((a.struck==='leg'?1:-1)*1.43):-.53)*down;
    }
    if(boss){
      if(id==='cook'){a.tool.rotation.x-=down*1.19;arms[1].rotation.z+=down*.83;}
      if(id==='ice'){
        a.zones.forEach((piece,i)=>{
          if(piece.userData.surface==='ice'&&piece.userData.zone!=='leg')piece.visible=!piece.severed&&death<.24+.054*(i%9);
        });
      }
      if(id==='mech'){
        a.chest.rotation.y+=Math.sin(death*27)*.41*(1-down);
        arms.forEach((arm,i)=>arm.rotation.x-=smooth((death-.12-i*.11)/.24)*1.03);
      }
      if(id==='colony'){
        const spasm=Math.sin(22*death)*.14*(1-down);
        body.scale.x+=spasm;body.scale.z-=spasm;
        head.rotation.x+=down*1.46;
        arms[1].rotation.z+=down*1.13;
        limbs.forEach((l,i)=>l.rotation.x=(i?1:-1)*down*1.54);
      }
    }
    if(a.lastRoll)a.root.rotation.z=a.lastRoll*(1-smooth(death*1.94));
    if(a.wings||a.air||a.airborne)a.root.position.y=Math.max(0,a.lastY-4.905*(death*a.fallTime)**2);
    if(id==='rat'&&boss)a.root.position.y=a.lastY-smooth((death-.24)/.74)*3.31;
  }
};
