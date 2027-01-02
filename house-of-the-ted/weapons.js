'use strict';
// First-person rig. Aim and hits stay in director.js. Only the weight of the
// wrists trails a fast swing. The bore always converges on the live pointer.
House.weapons = function(g,coarse){
  const {T,V,curve}=g.world,{build,casing}=House.armory(g.world);
  const lens=new T.PerspectiveCamera(53.13,1,.02,6),scene=new T.Scene();
  const key=new T.DirectionalLight(0xffe4c0,2.14),rim=new T.DirectionalLight(0xa4e4ff,2.3);
  key.position.set(-4,7,3);rim.position.set(4,2,-3);
  scene.add(new T.HemisphereLight(0xdbeeff,0x927161,1.41),key,rim);
  const clamp=T.MathUtils.clamp,ease=T.MathUtils.smoothstep,pi=Math.PI;
  const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const up=new V(0,1,0),direction=new V(),aim=new V(),turn=new T.Matrix4(),tip=new V();
  const size=[.0208,.0196,.0129,.0168,.0172,.014,.0133];
  const lift=[.176,.199,.318,.077,.407,.132,.293];
  const push=[.066,.073,.14,.037,.118,.059,.122];
  const bank=[-1.12,-1.01,-1.32,-.94,.57,.75,.87];
  const stage=new T.Group();scene.add(stage);
  const slots=[],models=new Map(),brass=new WeakMap(),pool=[],prototypes=[];
  const origins=new WeakMap();
  const glow=document.createElement('canvas');glow.width=glow.height=128;
  const ink=glow.getContext('2d'),radial=ink.createRadialGradient(64,64,0,64,64,64);
  for(const [at,c] of [[0,'#fff'],[.21,'#fffff4ef'],[.46,'#fff7ca65'],[1,'#ffedb100']])radial.addColorStop(at,c);
  ink.fillStyle=radial;ink.fillRect(0,0,128,128);
  const disc=new T.CanvasTexture(glow),white=new T.Color(0xffffff);
  // Width, height, hot core time, fade time, jet count and reflected light.
  // One cached silhouette per gun keeps the mobile pass independent of resolution.
  const flashes=[
    [.244,.211,.056,.109,5,.54], // service pistol
    [.212,.174,.049,.094,4,.48], // twins
    [.477,.337,.082,.157,11,.87], // pump
    [.163,.238,.037,.069,3,.45], // SMG
    [.373,.351,.077,.148,6,.81], // revolver
    [.321,.281,.061,.093,2,.67], // arc
    [.416,.389,.079,.138,3,.76], // rotary
  ];
  function pattern(n,energy,embers=false){
    const tile=glow.cloneNode(),c=tile.getContext('2d');
    c.translate(64,64);
    c.fillStyle=c.strokeStyle='#fff';
    if(energy){
      c.lineWidth=embers?2:5;
      for(let i=0;i<n;i++){
        c.beginPath();c.arc(0,0,embers?48:31,.24,2*pi/n-.24);c.stroke();
        c.rotate(2*pi/n);
      }
    }
    const count=embers?9:n;
    // Hot centre and ragged, amber tips for powder. The coils keep their
    // clean circular arcs. All variation is local to the texture.
    if(!energy&&!embers){
      const flame=c.createRadialGradient(0,0,12,0,0,61);
      flame.addColorStop(0,'#ffffef');
      flame.addColorStop(.58,'#ffce73f0');
      flame.addColorStop(1,'#ff742338');
      c.fillStyle=flame;
    }
    for(let i=0;i<count;i++){
      c.rotate(2*pi/count);
      const r=60-(i*19%23),width=embers?1.8:energy?4:7+(i%3)*3;
      c.beginPath();
      c.moveTo(embers?r-10:4,-width);
      if(embers||energy){
        c.lineTo(r,0);
        c.lineTo(embers?r-10:4,width);
      }else{
        const bend=8*Math.sin(i*19+n);
        c.quadraticCurveTo(r*.61,bend-width*.85,r,bend*.35);
        c.lineTo(r*.48,bend*.66+3);
        c.lineTo(r*.72,width+bend);
        c.quadraticCurveTo(r*.4,width*.67,4,width);
      }
      c.closePath();c.fill();
    }
    if(!embers){
      c.beginPath();c.arc(0,0,energy?10:14,0,pi*2);c.fill();
    }
    return new T.CanvasTexture(tile);
  }
  const cores=flashes.map((profile,id)=>pattern(profile[4],id>=5));
  const flecks=pattern(0,false,true),pulseRing=pattern(3,true,true);
  function sprite(map){
    const s=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}));
    scene.add(s);return s;
  }
  function slot(i){
    const lamp=new T.PointLight(0xff9c36,0,.89,1.4);
    scene.add(lamp);
    const flare=sprite(cores[0]),embers=sprite(flecks);
    flare.name='muzzle-core';embers.name='muzzle-embers';
    return slots[i]={lamp,flare,embers,halo:sprite(disc),smoke:sprite(disc),hands:[]};
  }
  const visible=()=>g.options.weapon&&(g.active()||g.mode==='clear'||
    (g.mode==='exit'||g.mode==='rail')&&g.n!==5);
  function tick(dt){
    if(g.paused)return;
    for(let i=0;i<2;i++){
      const p=g.players[i],s=slots[i];
      if(!p?.lives||!visible()){
        if(s)s.owner=null;
        continue;
      }
      const state=s||slot(i);
      if(state.owner!==p||state.id!==p.gun){
        state.drawTime=state.owner===p?.189:0;
        state.owner=p;state.id=p.gun;state.x=p.x;state.y=p.y;
      }
      if(p.kick)state.drawTime=0;
      state.drawTime=Math.max(0,state.drawTime-dt);
      const weight=1-Math.exp(-dt*([17,16,10,15,11,13,9][p.gun]));
      state.x+=(p.x-state.x)*weight;state.y+=(p.y-state.y)*weight;
    }
  }
  function mechanisms(r,p,hand,t){
    const {id,side}=r,{cycle,rate}=g.weapon(p);
    // The bolt and the coils must return before the next automatic impulse.
    // Each pistol has a full cycle of its own while the other hand fires.
    const length=id===3||id===5?Math.min(cycle,rate):cycle;
    const f=clamp((cycle-p.hands[hand])/length,0,1);
    const slide=pulse(f,-.09,.157,.22,.66);
    r.index.rotation.y=-side*.39*pulse(f,-.12,.09,.25,.8);
    if(id<=1||id===3){
      const smg=id===3,travel=smg?6.19:3.87;
      const lock=!smg&&p.ammo<=hand&&t<.74;
      r.slide.position.z=travel*Math.max(slide,lock?1:0,pulse(t,.647,.74,.764,.86));
      const pull=ease(t,.12,.42),insert=ease(t,.455,.706);
      const open=pull-insert;
      r.mag.position.set(-side*open*(t<.43?2:3.6),-open*13,(smg?-11:0)+open*4.2);
      r.mag.rotation.z=side*open*(t<.43?.43:-.31);
      r.mag.visible=t<.4||t>.46;
    }else if(id===2){
      const pump=Math.max(pulse(f,.19,.54,.63,.96),pulse(t,.72,.81,.85,.984));
      r.pump.position.z=9.8*pump;r.slide.position.z=6.21*pump;
      const shells=clamp(g.weapon(p).cap-p.ammo,1,5),stroke=(t-.19)*shells/.51%1;
      r.feed.visible=t>.19&&t<.7;
      r.feed.position.set(-side*(1-ease(stroke,0,.41))*9,-7+ease(stroke,.14,.58)*3.1,2.4-ease(stroke,.41,.94)*12);
      r.feed.rotation.set(-.31*(1-stroke),side*.47*(1-stroke),0);
    }else if(id===4){
      const open=pulse(t,.1,.29,.73,.9);
      r.crane.rotation.z=side*1.38*open;
      r.crane.position.x=-side*3.2*open;
      r.drum.rotation.z=side*(pi/3*(6-p.ammo-1+ease(f,.15,.77))+2*pi*ease(t,.25,.66));
      r.hammer.rotation.x=.16-.62*pulse(f,.18,.48,.77,.95)-.43*open;
      r.rounds.position.z=8.66*pulse(t,.24,.39,.48,.67);
      r.rounds.visible=t<.391||t>.474;
    }else{
      const release=pulse(t,.1,.29,.64,.88);
      r.cell.position.set(-side*release*3.51,.39+release*6.78,-1.59+release*13.13);
      r.cell.rotation.y=side*release*.52;
      r.cell.visible=t<.386||t>.48;
      const wave=.5+.5*Math.sin(g.time*9);
      r.coil.scale.y=.47+.48*wave+.7*slide;
      r.slide.position.z=(id===6?5.15:3.71)*slide;
      r.rails.forEach((rail,i)=>{
        rail.position.x=(i?1:-1)*(5+release*3.37+slide*1.47);
        rail.position.z=-9+slide*2.72+(i?1:-1)*wave*.44;
        rail.rotation.z=(i?1:-1)*release*.31;
      });
      if(id===6){
        r.gear.rotation.z=-(9-p.ammo-1+ease(f,.08,.83))*pi/3;
        r.rotor.rotation.z=(9-p.ammo-1+ease(f,.34,.94))*pi*2/3;
      }
    }
    if(r.support){
      const palm=r.support.parent;
      // Move the same hand from the fore-end to the feed port and back.
      // All the targets below are expressed in the gun's local space.
      let take=0;
      if(id===0||id===3){
        take=pulse(t,.34,.5,.697,.899);
        direction.copy(r.mag.position);direction.y-=12.32;direction.x-=side*1.22;
      }else if(id===2){
        take=pulse(t,.085,.2,.675,.78);
        direction.copy(r.feed.position);direction.y-=.79;direction.z+=2.1-r.pump.position.z;
      }else if(id===4){
        take=pulse(t,.374,.5,.658,.79);
        direction.set(-side*6.67,.12,2.1+r.rounds.position.z);
      }else{
        take=pulse(t,.127,.3,.61,.81);
        direction.copy(r.cell.position);direction.z+=6.44;direction.x-=side*3.6;
      }
      palm.position.copy(r.rest).lerp(direction,take);
      palm.rotation.z=-side*take*.43;
      palm.visible=id!==0&&id!==4||take>.001;
    }
    // Sharp rise, longer return, small counter-motion when the wrist catches.
    return (1-ease(f,.18,.84))*(.43+.57*ease(f,0,.17))-.085*pulse(f,.66,.83,.83,1);
  }
  function onScreen(v){
    curve(v.project(lens),true);
    return {x:.5+.5*v.x,y:.5-.5*v.y};
  }
  function sleeve(arm,wrist,side,scale,reach){
    stage.add(arm);wrist.getWorldPosition(arm.position);
    direction.set(arm.position.x+side*reach,-.69,-.41);
    arm.scale.set(scale,scale,direction.distanceTo(arm.position));
    arm.lookAt(direction);
  }
  function pose(p,s,hand,shot){
    const id=p.gun,gun=g.weapon(p),dual=id===1,two=g.players.length===2;
    const side=(two&&!p.i?-1:1)*(hand?-1:1),gold=g.gilded(id);
    // Keep just one finish per model and hand across successive runs.
    const key=p.i+'/'+id+'/'+side;
    let r=models.get(key);
    if(!r||r.variant!==!!gun.variant||r.gilded!==gold){
      if(r)for(const part of [r.root,r.arm])part.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
      r=build(id,side,p.i,gun.variant,gold);models.set(key,r);
    }
    const {root}=r,aspect=lens.aspect,portrait=aspect<1;
    // Reconstruct the muzzle at discharge even when a second shot or a new
    // pointer position arrived before the renderer saw this frame.
    if(shot)p={...p,x:shot.x,y:shot.y,kick:.134,load:0,hands:[gun.cycle,gun.cycle]};
    const calm=g.options.calm,weight=calm?0:1-ease(p.kick,0,.073);
    const dx=clamp(p.x-s.x,-.22,.22)*weight,dy=clamp(p.y-s.y,-.19,.19)*weight;
    // Carry the same gun low through the doorway. Bring it back onto the
    // pointer before shooting is enabled, even after crossing the local origin.
    const exit=g.mode==='exit',rail=g.mode==='rail';
    const ready=rail?ease(g.t/g.rail.duration,.39,.59):1;
    const carry=exit?ease(g.t,0,.39):rail?1-ready:0;
    const stow=exit&&g.n===4?ease(g.t,g.rail.outTime-.61,g.rail.outTime):
      rail&&(!g.connected||g.escape)?1-ease(g.t/g.rail.duration,.27,.51):0;
    const x=(p.x-dx*.34)*(1-carry)+.5*carry,y=(p.y-dy*.29)*(1-carry)+.5*carry;
    const scale=size[id]*Math.min(1,.51+.55*aspect)*(two?(dual?.67:.81):dual?.91:1);
    const base=two?(p.i?.688:.312):dual?.5:portrait?.677:.656;
    const spread=dual?side*(two?.074:portrait?.214:.154):0;
    const center=base+spread+(x-.5)*(two?.226:dual?.385:portrait?.409:.479);
    const height=(portrait&&coarse?.765:.836)+(y-.5)*(portrait?.153:.187);
    const breath=calm?0:Math.sin((shot?.at??g.time)*2.95+hand*2+p.i)*.003;
    const progress=p.load?1-p.load/gun.load:0;
    const t=dual?clamp((progress-hand*.308)/.692,0,1):progress;
    const load=pulse(t,0,.25,.713,1),draw=ease(s.drawTime,0,.189);
    const recoil=mechanisms(r,p,hand,t)*(calm?.37:1);
    root.scale.setScalar(scale);
    root.position.set((center-.5)*aspect,.5-height+breath,-1);
    aim.set((2*p.x-1)*(1-carry),(1-2*p.y)*(1-carry),0);curve(aim);
    // Solve the perspective direction to a point on the same camera ray.
    // Height of the unit frustum at z=-1 is one in this view.
    aim.set(aim.x*aspect*1.13,aim.y*1.13,-2.26);
    root.quaternion.setFromRotationMatrix(turn.lookAt(root.position,aim,up));
    root.position.y+=load*((id<2||id===3?.137:.069)+(height-.84)*.67)-draw*.228+recoil*.022;
    root.position.x-=side*load*(dual?.018:id===4?.006:.025);
    root.position.z+=push[id]*recoil;
    root.rotateY(side*(load*(id<2?.43:.32)+recoil*.028));
    root.rotateX(lift[id]*recoil+load*(id<2?.059:-.018)-draw*.34);
    root.rotateZ(side*(-.057+load*bank[id]+draw*.44-recoil*.07)+dx*.37+dy*.072);
    if(carry){
      const walk=calm?0:Math.sin(g.time*10.7)*.008;
      root.position.y-=carry*(.079+walk)+stow*.49;
      root.rotateX(-.107*carry-.39*stow);
      root.rotateZ(-side*.19*carry);
    }
    if(shot){
      origins.set(shot,onScreen(r.tip.getWorldPosition(tip)));
      return;
    }
    stage.add(root);root.updateMatrixWorld(true);
    sleeve(r.arm,r.wrist,side,scale,.159);
    if(r.support?.parent.visible)sleeve(r.sleeve,r.support,-side,scale,.163);
    s.hands[hand]=r;
    return r;
  }
  function effects(p,s){
    const r=s.hands[p.hand]||s.hands[0],id=p.gun,gun=g.weapon(p);
    r.tip.getWorldPosition(tip);
    // Preserve the first visible impulse even if the last render took longer
    // than the core. Each player has an independent light and an expanding wake.
    const [width,height,duration,tail,,power]=flashes[id],calm=g.options.calm;
    if(p.shot!==s.shown){
      s.shown=p.shot;
      s.start=p.shot&&g.time-p.shot.at<.134?g.time:-1;
      s.embers.position.copy(tip);
    }
    const age=p.shot&&p.shot.gun===id?Math.max(0,g.time-s.start):Infinity;
    const heat=(calm?.36:1)*(1-ease(age,.013,tail));
    if(heat>0){
      const core=1-ease(age,.012,duration);
      const scale=(g.players.length>1?.73:1)*(calm?.74:1)*(.98+.09*Math.sin(p.shots*19));
      const size=scale*(.59+.48*core);
      const angle=id===2?.13*Math.sin(p.shots*7):id===3?.38+p.hand*pi:p.shots*2.41;
      s.flare.visible=core>0;
      s.flare.material.map=cores[id];
      s.flare.material.color.set(gun.color).lerp(white,.64);
      s.flare.material.opacity=core*(calm?.48:1);
      s.flare.material.rotation=angle;
      s.flare.position.copy(tip);s.flare.scale.set(width*size,height*size,1);
      s.halo.visible=true;
      s.halo.material.color.set(gun.color);s.halo.material.opacity=heat;
      s.halo.scale.set(width*scale*1.75,height*scale*1.75,1);s.halo.position.copy(tip);
      if(!calm){
        const radius=scale*(.89+1.12*age/tail);
        s.embers.visible=true;
        s.embers.material.map=id>=5?pulseRing:flecks;
        s.embers.material.rotation=angle+age*(id>=5?12:1.1);
        s.embers.material.color.set(gun.color);
        s.embers.material.opacity=heat*.9;
        s.embers.scale.set(width*radius,height*radius,1);
      }
    }
    if(heat||id>=5){
      s.lamp.color.set(gun.color);
      s.lamp.position.copy(tip);s.lamp.position.y+=.093;
      s.lamp.intensity=heat*power+(id===5?.054+.025*Math.sin(g.time*9):0);
    }
    const after=gun.cycle-p.hands[p.hand];
    if(p.hands[p.hand]&&after>.046&&!g.options.calm){
      s.smoke.visible=true;s.smoke.material.color.set(id>=5?gun.color:0xe2dedb);
      s.smoke.material.opacity=.29*(1-after/gun.cycle);
      s.smoke.scale.set(.091+after*.21,.126+after*.39,1);
      s.smoke.position.copy(tip);s.smoke.position.y+=after*.36;
    }
    for(const c of p.casings){
      if(c.gun!==id||!r.port)continue;
      // At 40% of the pump cycle the breech has opened far enough to eject.
      const shell=id===2,t=c.t-(shell?gun.cycle*.4:.019);
      if(t<0)continue;
      const hand=s.hands[c.hand];
      let eject=brass.get(c);
      if(!eject){
        eject=hand.port.getWorldPosition(new V());brass.set(c,eject);
      }
      const type=+shell;
      if(!prototypes[type])prototypes[type]=casing(shell);
      let mesh=pool.find(m=>!m.parent&&m.geometry===prototypes[type].children[0].geometry);
      if(!mesh){mesh=prototypes[type].children[0].clone();pool.push(mesh);}
      stage.add(mesh);
      const side=hand.side;
      mesh.scale.setScalar(hand.root.scale.x);
      mesh.position.copy(eject);
      mesh.position.x+=side*(.82+c.v*.24)*t;
      mesh.position.y+=t*(c.v*.76-4.18*t);
      mesh.position.z+=.59*t;
      mesh.rotation.set(t*15.3,t*side*20.7+.46,t*side*6.5);
    }
  }
  function draw(renderer){
    stage.clear();
    for(const s of slots)if(s){
      s.lamp.intensity=0;s.halo.visible=s.flare.visible=s.smoke.visible=s.embers.visible=false;
    }
    if(!visible())return;
    if(lens.aspect!==innerWidth/innerHeight){
      lens.aspect=innerWidth/innerHeight;lens.updateProjectionMatrix();
    }
    for(const p of g.players){
      if(!p.lives)continue;
      const s=slots[p.i];s.hands.length=0;
      for(const shot of p.recentShots){
        if(!origins.has(shot))pose(p,s,shot.hand,shot);
      }
      pose(p,s,0);if(p.gun===1)pose(p,s,1);
      effects(p,s);
    }
    if(!stage.children.length)return;
    const clear=renderer.autoClear;
    try{
      renderer.autoClear=false;renderer.clearDepth();
      renderer.render(scene,lens);
    }finally{renderer.autoClear=clear;}
    return true;
  }
  const samples=[];
  function preview(id,variant,gold){
    const cached=samples[id];
    if(!cached||cached.variant!==variant||cached.gold!==gold){
      const r=build(id,1,0,variant,gold),mount=new T.Group(),stand=new T.Group();
      stand.add(mount);mount.add(r.root);
      r.palm.visible=false;
      if(r.support)r.support.parent.visible=false;
      if(r.feed)r.feed.visible=false;
      if(id===3)r.mag.position.z=-11;
      if(id>=5)r.cell.position.set(0,.39,-1.59);
      r.root.rotation.set(.08,1.34,-.04);
      mount.scale.setScalar(.22);
      samples[id]={variant,gold,canvas:g.world.portrait(mount,true)};
      mount.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
    }
    return samples[id].canvas;
  }
  return {tick,draw,preview,tracer:(i,shot=g.players[i]?.shot)=>origins.get(shot),
    inspect(i){
      const s=slots[i];if(!s?.owner||!visible())return [];
      return s.hands.map(r=>({id:r.id,variant:r.variant,gilded:r.gilded,grip:onScreen(r.root.getWorldPosition(tip)),
        muzzle:onScreen(r.tip.getWorldPosition(tip)),angle:r.root.quaternion.toArray(),
        slide:r.slide?.position.z,pump:r.pump?.position.z,mag:r.mag?.position.y,
        drum:r.drum?.rotation.z,crane:r.crane?.rotation.z,hammer:r.hammer?.rotation.x,
        coil:r.coil?.scale.y,cell:r.cell?.position.z,rotor:r.rotor?.rotation.z,rail:r.rails?.[0].position.x}));
    }};
};
