'use strict';
House.maxStep=.1;
House.director = function(world,cast,audio,options) {
  const {T,V,camera}=world,{make,actors,remove,pose,burst}=cast;
  const {chapters,guns}=House,ray=new T.Raycaster(),mouse=new T.Vector2();
  const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),smooth=x=>T.MathUtils.smoothstep(x,0,1);
  const active=()=>g.mode==='live'||g.mode==='boss'||g.mode==='rail'&&g.approach;
  const g={mode:'title',players:[],c:0,n:0,time:0,t:0,open:0,dialog:[],notice:'',labels:[],choice:[],
    paused:false,actors,world,options,active,queue:[],idles:0,flags:{},routeLog:[]};
  const battle=House.battles(g,cast,audio,{item,spawn,projectile,eliminate,notify});
  const arcade=House.arcade(g,audio),finales=House.finales(g,cast,audio);
  const {grade,totals,credit,breakChain}=arcade;
  const weapon=p=>g.loadout?.[p.gun]||guns[p.gun];
  g.credit=credit;g.weapon=weapon;g.multiplier=arcade.multiplier;
  const epsilon=1e-9;
  const fastest=Math.min(...guns.concat(House.mods).filter(w=>w.auto).map(w=>w.rate));
  const shotsPerStep=Math.ceil(House.maxStep/fastest);
  const employees=['service','repair','cold','security','lab','foreman'];
  function player(i){
    const gun=g.startGun??0;
    return {i,x:i?.62:.5,y:.5,gun,ammo:weapon({gun}).cap,magazines:[],lives:5,score:0,shots:0,hits:0,combo:0,top:0,delay:0,load:0,
      points:arcade.summary(),headshots:0,kills:0,bestHere:0,marks:0,lastHit:-5,streakAt:-5,
      kick:0,hand:0,shot:null,recentShots:[],nextShot:null,hands:[0,0],casings:[],hit:0,inv:0,held:false,power:1,color:i?'#ff7947':'#50e7ff',name:i?'Lara':'Martin'};
  }
  // A new press must still respect the previous shot's lockout.
  function release(p){p.held=false;p.nextShot=null;}
  function drawGun(p,gun,refill=false){
    release(p);
    // Stow each player's magazine, even when empty. Only crates grant a fresh
    // load. Keep the previous shot's delay so rapid swaps cannot bypass it.
    p.magazines[p.gun]=p.ammo;
    const cap=g.loadout[gun].cap;
    Object.assign(p,{gun,ammo:refill?cap:p.magazines[gun]??cap,load:0,hand:0,hands:[0,0],
      casings:[],kick:0,shot:null,recentShots:[]});
    audio.clip('keys');
  }
  function switchGun(p,gun){
    if(!p?.lives||g.paused||!['rail','live','boss','clear'].includes(g.mode)||
       !Number.isInteger(gun)||!guns[gun]||gun===p.gun)return;
    drawGun(p,gun);
  }
  function mode(name){g.mode=name;g.t=0;if(name!=='live')g.players.forEach(release);}
  function notify(text,seconds=2){g.notice=text;g.noticeTime=seconds;}
  function say(...lines){g.dialog.push(...lines.filter(Boolean));}
  function muteRadio(){audio.hush();g.dialog=[];g.line='';g.speech=0;}
  function radio(dt){
    if((g.speech-=dt)<=0){
      g.line=g.dialog.shift()||'';g.speech=g.line?audio.talk(g.line):0;
    }
  }
  function join(){
    if(g.players.length!==1||!['rail','live','clear','exit','card','dossier','boss'].includes(g.mode))return;
    g.players.push(player(1));notify('Lara ist dabei!');audio.clip('bell');
  }
  function start(c=0,duo=false,rush=false){
    world.general.hide();cast.clear();muteRadio();audio.silence();
    g.loadout=guns.map((gun,i)=>g.equipped?.(i)?House.mods[i]:gun);
    g.awaitGrade=false;g.unlocked=null;
    Object.assign(g,{c,firstChapter:c,n:0,duo,warnedEmpty:false,players:duo?[player(0),player(1)]:[player(0)],rescues:0,pumpWorker:null,files:[],stops:0,credits:9,used:0,
      rush,difficulty:House.difficulties[options.level]||House.difficulties[1],grades:[],survivors:[],
      campaign:options.campaign,paused:false,ended:false,ending:-1,slow:0,damage:0,noticeTime:0,labels:[],routeLog:[],time:0});
    chapter(c,true);
  }
  function chapter(c,begin=false){
    g.c=c;g.cfg=chapters[c];g.flags={};g.n=0;
    for(const p of g.players){p.bestHere=0;p.power=1;if(p.lives)p.lives=Math.min(5,p.lives+1);}
    g.baseline=totals();loadRoom(g.rush?5:0);
    if(begin&&!c&&!g.rush){mode('intro');say(...House.intro);}
    else card();
  }
  function card(){
    muteRadio();mode('card');audio.sting(g.c);say(g.cfg.start);
  }
  function checkpoint(){
    g.checkpoint=JSON.stringify({n:g.n,flags:g.flags,rescues:g.rescues,pumpWorker:g.pumpWorker,files:g.files,stops:g.stops,
      players:g.players,routeLog:g.routeLog,survivors:g.survivors,grades:g.grades});
  }
  function revive(repeat){
    if(g.mode!=='continue'||!g.campaign&&g.credits<1)return;
    if(!g.campaign)g.credits--;
    g.used++;
    if(repeat){
      const duo=g.players.length===2;Object.assign(g,JSON.parse(g.checkpoint));
      if(duo&&g.players.length===1)g.players.push(player(1));
      for(const p of g.players)Object.assign(p,{lives:5,ammo:weapon(p).cap,load:0,delay:0,power:1,held:false,inv:0});
      loadRoom(g.n);
    }else{
      for(const p of g.players){p.lives=5;p.ammo=weapon(p).cap;p.inv=3;p.power=1;p.load=0;}
      mode(g.resume.mode);g.t=g.resume.t;
    }
    audio.clip('bell');g.damage=0;g.noticeTime=0;
  }
  function done(){
    muteRadio();mode('over');if(g.ended)audio.sting(5,true);else audio.sting(-2);
    g.overPos=camera.position.clone();g.overRot=camera.quaternion.clone();
  }
  function home(){
    g.finish=null;g.defeated=null;g.unlocked=null;
    g.boss=null;g.paused=false;mode('title');world.general.hide();cast.clear();muteRadio();
    g.players=[];g.labels=[];g.noticeTime=0;g.idles=0;audio.pause(false);audio.stop();
  }
  function pause(on){
    if(['title','attract','continue','report','over'].includes(g.mode))return;
    g.paused=on;audio.pause(on);g.players.forEach(release);
  }
  const pi=Math.PI;
  function railFor(n,c,branch){
    const side=(branch?-1:1)*((n+c)%2?1:-1),boat=c===3&&n!==1;
    const h=boat?1.22:1.56,lift=n===0&&[1,4,5].includes(c)||n===6;
    const run=n===6||c===5&&n!==5||n===3,turn=n===1||n===4;
    const end=new V(side*[.08,.24,-.35,.32,-.24,0,0][n],h,4.94);
    const path=[new V(0,h,10.5),new V((lift?0:.45)*side,h,9.12),
      new V((turn?1.46:.82)*side,h+(turn?-.14:.07),7.36),end];
    const gaze=[new V(0,h,-3.6),new V((turn?4.45:2.1)*side,h+.26,1.13),
      new V(-1.23*side,n===5?2.44:1.39,-2.42),new V(0,n===5?1.8:1.18,-3.6)];
    if(c===2&&n===2){
      // Approach the hanging container from the right, or track the
      // specimens along the gallery. Keep the rescue and the gun in frame.
      end.x=branch?-.89:1.07;
      gaze[3].x=branch?.38:-.36;
      if(options.calm){
        // Follow the same line of sight without sweeping across the aisle.
        for(const i of [1,2]){
          path[i].x=end.x*i/3;
          path[i].y=h;
          gaze[i].x=gaze[3].x*i/3;
        }
      }else{
        path[2].set(end.x*1.22,branch?1.64:1.39,7.36);
        gaze[1].set(branch?3.54:-2.38,branch?1.89:2.83,1.47);
        gaze[2].set(branch?2.15:-1.28,branch?1.54:2.22,-1.79);
      }
    }
    if(c===3&&n===1&&branch){
      // Hold the latch through the first legal shot, then follow the deck.
      gaze[1].set(-1.6,1.13,-1.36);gaze[2].set(...chapters[c].lowWater.room.lockAt);
      gaze[3].y=.65;
    }
    return {path:new T.CatmullRomCurve3(path),gaze:new T.CatmullRomCurve3(gaze),
      duration:(run?2.67:turn?3.74:3.25)+(boat?.57:0)+(lift?1.18:0),
      end,side,run,lift,turn};
  }
  function lowWater(){
    return g.c===3 && g.flags.water==='low';
  }
  function rescueName(){
    return lowWater()?g.cfg.lowWater.rescue:g.cfg.rescue;
  }
  function routeAt(n){
    if(n===1&&lowWater())return {room:g.cfg.lowWater.room,branch:true};
    const route=g.cfg.route[n],branch=!!(n===2?g.flags.saved:n===4&&g.flags.switched);
    return {room:Array.isArray(route)?route[Number(branch)]:route,branch};
  }
  let arrivals=[];
  // Prepare the destination once, on its own side of the doors. The same
  // meshes become live when the camera reaches the combat mark.
  function prepare(set,room,n,rail){
    const waves=room.wave?room.wave.split(' / ').map(w=>w.split(' ')):[];
    const layout={n,room,rail};
    waves.forEach((wave,j)=>wave.forEach((id,i)=>{
      set.fx.appear(entryFor(id,i,wave.length,j+1,false,layout).origin);
    }));
    if(n===5)battle.stage(set);
    else fixtures(set,n);
  }
  function loadRoom(n,attract=false,connected=false){
    g.finish=null;g.defeated=null;g.deathCam=null;g.unlocked=null;
    for(const p of g.players){p.broken=null;p.headTag=null;p.streakAt=-5;p.lastHit=-5;}
    cast.clear();world.general.hide();g.n=n;g.labels=[];g.slow=0;g.damage=0;g.open=0;g.boss=null;
    const {room,branch}=routeAt(n);g.room=room;
    if(!attract){checkpoint();g.routeLog.push(room.kit);}
    const set=world.build(g.c,room,n,branch,connected);
    g.rail=connected?set.rail:railFor(n,g.c,branch);g.choice=[];g.event=null;
    g.queue=room.wave?room.wave.split(' / ').map(w=>w.split(' ')):[];
    Object.assign(g,{wave:0,gap:0,travel:0,pressure:0,swivel:0,approach:false,rang:false,escape:n===6,fade:0,connected});
    if(!connected)prepare(set,room,n,g.rail);
    arrivals=set.arrivals;
    mode('rail');pointCamera();
    if(!attract&&n>0)say(room.line);
    if(!attract&&n===2&&g.c===5&&branch)say(House.extra[2]);
    if(n===5)battle.create(arrivals.shift());
  }
  function depart(){
    const x=g.event?.type==='water'?(lowWater()?-4.36:4.36):g.event?(g.event.ok?4.36:-4.36):0,r=g.rail;
    const {room,branch}=routeAt(g.n+1);
    const dest=world.connect(g.c,room,g.n+1,branch,x);
    const incoming=dest.rail=railFor(g.n+1,g.c,branch);
    prepare(dest,room,g.n+1,incoming);
    arrivals=dest.arrivals;
    // A continuous aisle, with a bend past the props and a straight run through
    // the jamb. Match the height and initial tangent on the far side as well.
    const h=r.end.y,y=incoming.end.y;
    r.exitX=x;r.from=camera.position.clone();r.outTime=g.c===5?2.64:3.24;
    r.out=new T.CatmullRomCurve3([r.from,new V(x*.126,h,.87),new V(x*.202,h,-2.24),
      new V(x*.449,h,-4.46),new V(x*.796,h,-6.09),new V(x*.988,(y+h)*.5,-7.89),new V(x,y,-10)]);
    r.outLength=r.out.getLength();
    r.lastLook=camera.getWorldDirection(new V()).multiplyScalar(7).add(r.from);
    r.lastRoll=camera.rotation.z;
    r.release=incoming.lift||options.calm?0:2.16*r.outTime/r.outLength;
    incoming.carry=r.release?2.16*incoming.duration/(3*1.38):0;
    if(incoming.carry){
      incoming.path.points[1].set(0,y,9.12);
      incoming.gaze.points[1].x*=.42;
    }
    if(g.defeated?.id==='colony'){
      const a=g.defeated;
      a.sinkFrom=a.root.position.y;
      a.sinkDepth=new T.Box3().setFromObject(a.root).max.y+.48;
    }
    audio.clip('relay',.53,.76,x*.13);
    mode('exit');
  }
  function pointCamera(){
    const {rail:r,t,mode:m}=g;if(!r)return;
    if(m==='over'||m==='report'){
      camera.position.copy(g.overPos);camera.position.y=Math.max(.43,g.overPos.y-1.23*smooth(t/2.6));
      camera.quaternion.copy(g.overRot);camera.rotateZ(-.41*smooth(t/2.6));camera.updateMatrixWorld();return;
    }
    if(m==='continue')return;
    const move=m==='rail'||m==='attract',end=m==='exit',intro=m==='intro'||m==='card';
    const fraction=clamp(t/r.duration),railTime=r.lift?clamp((fraction-.25)/.75):fraction;
    // Brake just before entering the lit bay, then commit to the turn.
    const approach=Math.min(1,railTime/.32);
    const eased=railTime<.32?.23*smooth(approach)+(r.carry||0)*railTime*(1-approach)**2:
      railTime<.41?.23:.23+.77*smooth((railTime-.41)/.59);
    const u=intro?0:move?(options.calm?smooth(railTime):eased):1;
    const f=end?clamp(t/r.outTime):0;
    const exitU=end?smooth(f)-r.release*f*f*(1-f):0;
    const pos=end?r.out.getPointAt(exitU):r.path.getPoint(u);
    const look=end?r.lastLook.clone().lerp(new V(r.exitX,pos.y,-9.86-14.24*smooth((exitU-.35)/.55)),
      smooth(exitU/.36)):r.gaze.getPoint(u);
    if(end)world.fx.crossing=exitU;
    if(r.lift){
      const height=g.escape&&move?2.1*Math.sin(pi*clamp(fraction/.36))**2:move?3.17*(1-smooth(fraction/.31)):intro&&!g.escape?3.17:0;
      world.fx.lift=height;pos.y+=height;look.y+=height;
    }
    if(move&&r.turn&&!options.calm&&!g.room.low){
      const peek=smooth((fraction-.22)/.14)*(1-smooth((fraction-.39)/.21));
      look.x+=peek*r.side*2.9;pos.x+=peek*r.side*.32;
    }
    if((m==='rail'||m==='live')&&g.swivel&&!options.calm){
      const alert=Math.sin(pi*clamp(g.swivel));
      look.x+=alert*g.turnX;look.y+=alert*g.turnY;
    }
    if(m==='live'||m==='clear'||m==='ending'){
      const pace=smooth(g.travel/(g.escape?5.2:8.6));
      const advance=m==='clear'?1:smooth(t/.65);
      pos.z-=pace*(g.escape?1.48:1.26)*advance;
      if(!options.calm){
        const strafe=g.wave>1?smooth((g.travel-g.pivot)/1.64):0;
        pos.x+=(Math.sin(g.travel*1.06)*.33-.92*strafe)*r.side*advance;
        look.x-=.42*strafe*r.side;
      }
      pos.z+=g.pressure*.96;
      if(!options.calm){
        if(world.boat){pos.y+=Math.sin(g.time*2.6)*.059;pos.x+=.083*Math.sin(g.time*1.6);}
        else pos.y+=Math.sin(g.travel*(r.run?16:10))*.032;
      }
    }
    if(!options.calm&&!world.boat&&(move||end)){
      const beat=t*(end||r.run?16:10.7),amp=Math.sin(pi*(end?exitU:u));
      pos.y+=.061*Math.sin(beat)*amp;pos.x+=.057*Math.cos(beat*.5)*amp;
    }
    if(m==='dossier'){pos.z-=.96*smooth(t/.9);look.y=1.84;}
    if(m==='boss'){
      const a=g.boss,angle=g.c===5&&!options.calm?[-1.72,1.94,-.36][a.phase]:0;
      const pan=smooth(a.phaseTime/.85);
      pos.x=angle*pan+(g.c===5&&!options.calm&&a.phase?[-1.72,1.94][a.phase-1]*(1-pan):0);
      if(!options.calm){pos.x+=.32*Math.sin(t*.89);pos.z+=.53*Math.sin(t*.62);}
      pos.z-=.96*(1-smooth(t/.89));
      look.y=g.c===3?1:1.61;
      if(g.c===5&&!options.calm){pos.y+=[.24,.94,-.34][a.phase]*pan+[0,.24,.94][a.phase]*(1-pan);look.z=-3.9;}
      if(g.c===1&&!options.calm)pos.z+=.27*world.fx.motor*Math.sin(t*2);
    }
    if(m==='after'&&g.deathCam)finales.camera(pos,look);
    if(!options.calm&&g.finish)finales.track(pos,look);
    if(!options.calm&&m==='boss'){
      const arcs=[.47,.24,-.49,.73,-.68,.36],a=g.boss;
      pos.x+=arcs[g.c]*Math.sin(a.phaseTime*1.2)*smooth(a.phaseTime/.81);
      pos.z+=a.wind*.47;look.x+=a.root.position.x*.64;
      look.y+=g.c===5?.42:g.c===2?.27:0;
    }
    if(!options.calm&&active()&&g.players.length===1){pos.z+=g.recoil||0;look.y+=(g.recoil||0)*.58;}
    if(m==='ted'){pos.z-=1.81*smooth(t/2.33);look.y=1.11;}
    if(m==='ending'){pos.z-=.83*smooth(t/2);world.fx.evacuate=smooth((t-2)/6);}
    camera.position.copy(pos);camera.lookAt(look);
    if(end)camera.rotateZ(r.lastRoll*(1-smooth(f/.28)));
    if(!options.calm&&active())camera.rotateZ(.012*g.damage*Math.sin(g.time*41));
    camera.updateMatrixWorld();
    g.fade=m==='rail'&&!g.connected?1-smooth(t/.42):0;
  }
  function entryFor(id,i,total,wave,mini,{n,room,rail}=g){
    let lane=(total===1?0:total===2?[-1,1][i]:[-1,1,0][i])*(wave%2?1:-1);
    if(n===1&&lane<0)lane=-.38;
    if(room.kit==='pump'){
      if(room.low&&wave===1)lane=i===0?-.11:.54;
      if(!room.low&&id==='armor')lane=.04;
      if(!room.low&&id==='leap')lane=-.29;
    }
    const side=Math.sign(lane)||rail.side;
    return {lane,side,origin:House.origin(id,room,side,lane,mini,n===1||n===3||room.kit==='sewer')};
  }
  function spawn(id,i,total,mini=false){
    const a=make(id);a.slot=i;a.mini=mini;
    a.duration=a.spec.time*(g.players.length===2?.93:1);
    a.hp=a.spec.hp*(g.players.length===2?1.27:1);
    Object.assign(a,entryFor(id,i,total,g.wave,mini));a.entry=a.origin.kind;
    a.wait=i*.44+(g.room.low&&g.wave===1?.52:a.origin.lead||0);a.age=-a.wait;
    a.show=world.fx.appear(a.origin);a.entryLocked=true;a.nextStep=.36;
    a.exposure=0;a.duration*=g.difficulty.time;a.hp*=g.difficulty.hp;
    a.root.visible=false;a.shadow.visible=false;
    a.target=(i+g.wave+g.n)%Math.max(1,g.players.length);
    return a;
  }
  function nextWave(){
    const ids=g.queue.shift();g.wave++;
    g.pivot=g.travel;
    const group=ids.map((id,i)=>spawn(id,i,ids.length));
    const a=group.find(o=>['vent','chain','sky'].includes(o.entry))||group[0];
    g.swivel=1;g.turnX=a.side*(a.entry==='vent'?1.63:3.38);g.turnY=a.origin.y>2?3.84:a.entry==='cover'?-1.14:.44;
    if(g.room.kit==='pump'&&g.wave===1)g.swivel=0;
    if(a.origin.lead){g.turnX=a.origin.x;g.turnY=-1.15;}
    const cue=a.origin.lead?'water':a.entry==='vent'||g.room.low&&g.wave===1?'clunk':'door';
    audio.clip(cue,.61,.9,a.side*.91);
  }
  function item(id,x,y,z,text,set=null){
    const a=make(id,'item',null,set);a.root.position.set(x,y,z);a.text=text;pose(a,g.time);return a;
  }
  function fixtures(set,n){
    const {c,cfg}=g;
    const place=(...args)=>item(...args,set);
    if(c===3&&n===0){
      place('switch',-1.74,1.31,-1.13,'Ablassen · Wartin').water='low';
      place('switch',1.74,1.31,-1.13,'Fluten · Wache').water='high';
    }
    if(n===1){
      const person=make(lowWater()?cfg.lowWater.worker:employees[c],'civil',null,set);
      const lock=lowWater()||['cage','door'].includes(cfg.event);
      person.root.position.set(-2.36,0,cfg.event==='chase'?-5.89:-1.49);pose(person,g.time);
      if(lock)place('lock',...(lowWater()?cfg.lowWater.room.lockAt:[-.94,1.11,-.47]),'Schloss');
      if(cfg.event==='rail'||lock){
        const rail=world.group(person.root);person.rail=rail;
        for(const s of [-1,1])world.mesh(rail,'box',0x797e78,s*.5,.88,.48,.071,lock?2.73:1.72,.081);
        for(const y of (lock?[.56,1.17,2.11]:[.68,1.34]))world.mesh(rail,'box',0xd59639,0,y,.48,1.17,.064,.09);
        if(lowWater())world.mesh(rail,'box',0xd59639,.76,1.13,.48,.58,.17,.09);
      }
    }
    if(n===3)place('switch',2.35,1.56,-.71,cfg.switch);
    if(n===4&&g.flags.switched)place('file',-2.21,1.35,-.31,'Akte 0'+(c+1));
    if(n===2&&g.flags.saved||n===4&&g.flags.switched||n===0&&c===0){
      const box=place('crate',2.14,.72,-.42,'');box.gun=n===0?1:cfg.weapon;box.text=(g.loadout||guns)[box.gun].name;
    }
    if(n!==6){
      const cache=place('cache',n===1?2.84:-2.86,.51,-2.28,'');
      cache.hiddenBonus=true;
      const side=[1,-1,-1,-1,1][n],mark=n===[2,4,0,3,1,2][c];
      const prop=place(['case','fuse','frost','gauge','case','fuse'][c],side*2.87,2.46,-1.88,'');
      prop.breakable=true;prop.mark=mark;prop.side=side*.46;cast.mount(prop);
      if(mark)prop.glint.visible=true;
    }
    if(n===3||n===4)place('tank',n===4?2.95:-1.96,.84,-2.09,'');
    if(n===2&&g.flags.saved){
      const guide=make(c===3&&g.pumpWorker||employees[c],'civil',null,set);guide.guide=true;guide.escape=1;guide.run=0;
      guide.root.position.set(-2.59,0,-3.93);pose(guide,g.time);
    }
  }
  function enter(){
    g.open=1.3;
    if(g.n===5){
      muteRadio();mode('dossier');audio.sting(g.c+4);say(g.cfg.boss.taunt);return;
    }
    g.approach=true;const {n,c,cfg}=g;
    actors.push(...arrivals);arrivals.length=0;
    if(c===3&&n===0)g.event={type:'water',left:9,done:false};
    if(n===1){
      const person=actors.find(a=>a.role==='civil'),lock=actors.some(a=>a.id==='lock');
      g.event={type:'save',left:11.5*g.difficulty.time,person,lock,done:false};
      if(lowWater())notify('Wartungssteg · Schloss aufschiessen!',2.4);
      else say(House.calls[c],cfg.help);
    }
    if(n===3)g.event={type:'switch',left:7.7,done:false};
    if(n===2&&g.flags.saved){g.open=1.4;notify(rescueName()+' öffnet den Personalweg',2.2);}
    if(n===0&&c===0)say(House.extra[1]);
    if(n===0&&(c===1||c===4))say(House.announcements[c===1?0:1]);
    if(n===4&&c===5)say(House.extra[3]);
    nextWave();
  }
  function setWater(level){
    if(g.event?.type!=='water'||g.event.done)return;
    g.flags.water=level;g.event.done=true;
    world.fx.route=lowWater()?-1:1;
    for(const a of actors.slice())if(a.water)remove(a);
    audio.clip('relay');
    notify(lowWater()?'Pegel sinkt · Zum Wartungssteg':'Pegel steigt · Zur Pumpstation',2.4);
  }
  function resolve(ok,p=g.players.find(p=>p.lives)){
    const e=g.event;if(!e||e.done)return;e.done=true;e.ok=ok;
    const saving=e.type==='save',cfg=g.cfg;
    world.fx.route=ok?1:-1;
    if(saving){
      g.flags.saved=ok;
      if(ok){
        if(g.c===3)g.pumpWorker=e.person.id;
        g.rescues++;g.survivors.push(g.c);
        for(const q of g.players)if(q.lives)q.lives=Math.min(5,q.lives+1);
        notify(rescueName()+' gerettet  +1500',2.4);
      }else notify('Rettung gescheitert');
      muteRadio();if(!lowWater()||!ok)say(ok?cfg.saved:cfg.lost);
      e.person.escape=ok?1:-1;e.person.run=0;
    }else{
      world.resolveCrisis(ok);g.flags.switched=ok;
      if(ok){g.stops++;notify(cfg.danger+' verhindert  +750');}
      else{notify(cfg.danger+'! Umleitung');audio.clip('crack');g.damage=.6;}
    }
    for(const obj of actors.slice())if(['switch','lock'].includes(obj.id))remove(obj);
    if(ok&&p){credit(p,'actions',saving?1500:750);audio.clip('bell');}else audio.clip('clunk');
  }
  function hurt(who){
    if(!active()||g.mode==='rail')return;
    const p=g.players[who]?.lives?g.players[who]:g.players.find(q=>q.lives);
    if(!p||p.inv>0)return;
    p.lives--;if(!p.lives)release(p);
    breakChain(p);p.inv=1.14;g.damage=1;audio.clip('wood2',.87,.65);
    audio.tone(97,.34,.26,'sawtooth',.29);
    if(!g.players.some(q=>q.lives)){
      g.resume={mode:g.mode,t:g.t};muteRadio();
      if(!g.campaign&&g.credits===0)done();else mode('continue');
    }
  }
  const thrown={acid:'acid',pulse:'acid',knife:'knife',shards:'splinter',spit:'acid',spray:'acid',orbit:'blade'};
  function retreat(a){
    // A weak hit can break the wind-up early. Recoil from the current
    // position, without jumping forward to the end of the attack.
    a.retreatFrom=Math.min(1,a.age/a.duration);
    a.retreat=.74;a.warn=false;resetSight(a);
  }
  function enemy(a,dt){
    const slow=a.freeze>0;
    a.freeze=Math.max(0,(a.freeze||0)-dt);
    if(a.retreat>0){
      a.retreat=Math.max(0,a.retreat-dt);
      a.age=a.duration*(.53+(a.retreatFrom-.53)*smooth(a.retreat/.74));
    }else if(!slow)a.age+=dt;
    if(a.origin.lead){
      // The wake runs on the same (possibly slowed) clock as the breach.
      const u=clamp(1+a.age/a.origin.lead);
      world.fx.wake=u*(1-smooth(a.age/.46));
      world.fx.wakeX=a.origin.x-.98*(1-u);
      world.fx.wakeZ=a.origin.z-1.42*(1-u);
    }
    if(a.age<0)return;
    const first=!a.root.visible;
    if(first){a.root.visible=true;audio.growl(a.spec,a.side*.61);}
    const u=clamp(a.age/a.duration),lane=a.lane,id=a.id,motion=a.spec.attack;
    const f=clamp(a.age/1.26),ease=smooth((f-.17)/.83),s=a.side,origin=a.origin;
    const v=motion==='dash'?.29*smooth(u/.53)+.71*smooth((u-.43)/.45):
      motion==='jerk'?.28*smooth(u/.4)+.31*smooth((u-.49)/.16)+.41*smooth((u-.72)/.24):
      motion==='spring'?.24*smooth(u/.51)+.76*smooth((u-.51)/.39):smooth(u);
    const wave=Math.sin(a.age*5.2),reverse=lane||s;
    let x=lane*(2.67-1.83*v),y=0,z=-4.64+(thrown[motion]?3.29:6.19)*v;
    a.root.rotation.z=0;a.airborne=false;
    if(motion==='wall'){
      const drop=clamp((u-.29)/.22);
      x+=reverse*(1-v)*.44;y=4.59*(1-drop*drop);
      a.root.rotation.z=s*pi*(1-smooth(drop));a.airborne=drop<1;
    }
    if(motion==='dive'){x+=Math.sin(a.age*3.22)*.91;y=2.19+.31*wave-1.13*v;}
    if(motion==='swim'){x+=wave*.33;if(world.boat)y=-.144*(1-v);}
    if(motion==='jump'){
      const jump=clamp((u-.59)/.36);
      y=4.88*jump*(1-jump);z+=Math.sin(jump*pi)*.47;a.airborne=y>.01;
    }
    if(motion==='maul')x+=.31*Math.sin(u*8.9);
    if(motion==='dash')x+=.51*Math.sin(u*9.48)*Math.sin(pi*u);
    if(motion==='spin'){x+=.47*wave;a.root.rotation.y=Math.sin(a.age*4)*.52;}
    if(motion==='crawl')x+=wave*.169;
    if(motion==='shield')x+=Math.sin(u*9)*.32;
    switch(motion){
      case 'scuttle':x+=.74*Math.sin(a.age*2.38);break;
      case 'jerk':x+=.33*Math.tanh(4*Math.sin(a.age*1.9));break;
      case 'swing':x+=Math.sin(a.age*3)*.42;z+=Math.sin(u*pi)*.54;break;
      case 'roll':z+=Math.sin(pi*u)*.71;break;
      case 'stiff':x+=Math.sin(u*pi*2)*.24;break;
      case 'coil':x+=wave*.45;break;
      case 'spit':x+=.19*wave;break;
      case 'orbit':x+=Math.cos(a.age*2)*.89;y=1.81+Math.sin(a.age*2)*.43;break;
      case 'spray':x+=.19*wave;break;
      case 'flutter':x+=Math.sin(a.age*3.64)*.88;y=2.48+.31*wave-1.46*smooth((u-.55)/.35);break;
    }
    if(motion==='chop')z+=Math.max(0,u-.72)*.79;
    if(world.boat)z-=.78*v;
    a.entryLocked=f<({door:.37,window:.29,cover:.29,vent:.23,rise:.28,ice:.39,tank:.35,water:.38}[a.entry]||.14);
    if(a.show){
      a.show(f);
      if(f>=1)a.show=null;
      if(f>.17&&!a.broken){
        a.broken=true;
        const kind={ice:'ice',window:'glass',tank:'glass',door:'metal',vent:'metal',cover:'dust',water:'glass'}[a.entry];
        if(kind){
          audio.clip(kind==='glass'||kind==='ice'?'crack':'clunk',.65,1.12,s*.54);
          cast.impact(new V(origin.x,origin.y+(a.entry==='water'?.81:a.entry==='vent'?0:1.12),origin.z+.28),kind,1.8);
        }
      }
    }
    if(f<1){
      x=origin.x+(x-origin.x)*ease;z=origin.z+(z-origin.z)*ease;
      if(a.entry==='window'||a.entry==='rail'){
        // At low water the jump clears the open machine hatch on the deck.
        y+=origin.y*(1-ease)+Math.sin(pi*ease)*(g.room.low?1.78:.79);a.airborne=true;
      }else if(a.entry==='chain'){
        y+=origin.y*(1-ease);z+=Math.sin(pi*ease)*1.25;a.airborne=true;
      }else if(a.entry==='vent'&&motion==='wall')y=origin.y;
      else if(origin.lead)y=origin.y*(1-smooth((f-.06)/.41));
      else y=origin.y*(1-ease)+y*ease;
    }
    if(g.event?.type==='save'&&!g.event.done)x=Math.max(x,-.56-2.6*(1-ease));
    if(a.entry==='cover'&&f<1)z+=Math.sin(pi*ease)*.28;
    const pos=a.root.position,delta=first?0:Math.hypot(pos.x-x,pos.z-z);
    a.distance=(a.distance||0)+delta;
    if(dt)a.speed=delta/dt;
    a.lastY=y;pos.set(x,y,z);
    if(motion!=='spin')a.root.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);
    a.wind=smooth((u-.68)/.32);
    if(!a.retreat&&u>.65&&!a.warn){a.warn=true;audio.warning(a.spec,clamp(x/5,-.72,.72));}
    pose(a,g.time,a.wind);
    if(a.human&&!a.airborne&&a.distance>a.nextStep){
      audio.foot(a.spec,x,pos.z,world.boat);a.nextStep+=House.profiles[id][1]*a.scale*.5;
    }
    if(a.warn&&!a.retreat)expose(a,dt);
    if(u>=1&&!a.retreat){
      if(thrown[motion]){
        if(a.exposure>0){
          projectile(a,thrown[motion],0);
          if(motion==='shards'||motion==='spray')projectile(a,thrown[motion],-a.side*1.09);
        }
      }else if(a.exposure>=.76)hurt(a.target);
      retreat(a);
    }
  }
  // Only a sustained, actually shootable threat can hurt a player. A swivel, an
  // obscuring actor or a clipped target resets the visible reaction interval.
  function resetSight(a){a.exposure=0;a.inSight=false;}
  function expose(a,dt){
    if(g.mode==='rail'||!options.calm&&(g.swivel>.01||g.mode==='boss'&&g.boss.phaseTime<.85)){
      return resetSight(a);
    }
    const pos=a.root.position.clone();
    if(a.role!=='hazard')pos.y+=a.air?.1:a.height*.59;
    const v=world.curve(pos.project(camera),true);
    if(Math.abs(v.x)>.91||v.y<-.61||v.y>.73||v.z>1||v.z<0)return resetSight(a);
    const targets=[v,...a.zones.slice(0,5).map(z=>world.curve(z.getWorldPosition(new V()).project(camera),true))];
    const seen=targets.some(q=>Math.abs(q.x)<.92&&q.y>-.63&&q.y<.76&&
      intersect(.5+.5*q.x,.5-.5*q.y)?.object.userData.actor===a);
    // The first clear sample starts the interval. Its preceding frame may
    // still have been behind cover, on the rail or outside the view.
    if(!seen)return resetSight(a);
    if(a.inSight)a.exposure+=dt;
    a.inSight=true;
  }
  function projectile(from,id,x){
    const a=make(id,'hazard');
    a.origin=from.root.position.clone().add(new V(x,from.air?.12:from.boss?1.82:from.height*.67,1.02));
    a.origin.x=clamp(a.origin.x,-2,2);a.root.position.copy(a.origin);
    a.duration=(from.boss?2.47:2.16)*g.difficulty.time;a.target=from.target||0;a.exposure=0;
    pose(a,g.time);audio.clip('slide',.36);
  }
  function missile(a,dt){
    a.age+=dt;const f=clamp(a.age/a.duration);
    const target=camera.getWorldDirection(new V()).multiplyScalar(1.44).add(camera.position);
    target.x+=clamp(a.origin.x*.14,-.27,.27);target.y-=.08;
    a.root.position.lerpVectors(a.origin,target,f);
    a.root.position.y+=.52*Math.sin(f*pi);
    pose(a,g.time);
    expose(a,dt);if(f>=1){remove(a);if(a.exposure>=.85)hurt(a.target);}
  }
  function eliminate(a,p,point){
    a.dead=true;a.lastY=a.root.position.y;a.lastRoll=a.root.rotation.z;
    a.fall=a.fallTime=a.boss?2.12:.73+.055*(a.spec.i%5);
    a.wind=0;a.freeze=0;a.warn=false;
    if(a.boss)finales.begin(a,point);
    else if(a.role==='enemy'&&!g.boss&&!g.queue.length&&!actors.some(o=>o.role==='enemy'&&!o.dead))finales.last(a,p,point);
    if(a.role==='enemy'){p.kills++;credit(p,'kills',a.boss?5000:230+25*g.c);g.unlock?.(a.boss?a.boss.number:a.id);}
    if(a.boss){
      g.boss=null;
      for(const other of actors.slice())if(other!==a)remove(other);
      if(!g.rush&&g.c===5){g.travel=0;g.pressure=0;g.swivel=0;}
      g.awaitGrade=g.c!==5||g.rush;
      mode('after');audio.sting(g.c,true);muteRadio();say(g.cfg.boss.after);
    }
  }
  function intersect(x,y){
    mouse.set(x*2-1,1-y*2);ray.setFromCamera(world.curve(mouse),camera);
    let nearest=null;
    for(const a of actors){
      if(a.dead||a.escape||!a.root.visible)continue;
      if(a.submerged||a.entryLocked||a.age<0)continue;
      const hits=ray.intersectObjects(a.zones.filter(m=>{
        for(let node=m;node&&node!==a.root;node=node.parent)if(!node.visible)return false;
        return true;
      }),false);
      if(hits.length&&(!nearest||hits[0].distance<nearest.distance))nearest=hits[0];
    }
    if(nearest){
      if(world.occluded(ray,nearest.distance))return null;
      const pt=new V();
      // Reject a shot that would pass through a floor, wall or solid prop.
      for(const box of world.obstacles){
        if(ray.ray.intersectBox(box,pt)&&pt.distanceTo(camera.position)<nearest.distance-.015)return null;
      }
    }
    return nearest;
  }
  function award(p,h,w,shot){
    const {actor:a,zone}=h.object.userData,point=h.point;
    if(a.dead||!actors.includes(a))return;
    if(a.role==='civil'){
      if(!a.escape){resolve(false);credit(p,'actions',-800);breakChain(p);p.block=.44;}
      return;
    }
    if(a.role==='item'){
      if(a.water){setWater(a.water);burst(point,0x65eac5);return;}
      if(a.device){battle.device(a,p,point);return;}
      if(a.breakable){
        cast.smash(a,point);audio.impact(a.material,a.side||0);
        credit(p,'actions',180);
        if(a.mark){
          const pos=a.root.position,token=item('token',pos.x,pos.y,pos.z+.08,'Werksmarke');
          token.emerge=0;audio.clip('bell',.36,1.7);
        }
      }else if(a.id==='token'){
        arcade.collect(p);notify('Werksmarke 0'+(g.c+1)+'   +2500',1.5);
      }else if(a.id==='tank'){
        audio.clip('crack');audio.tone(112,.6,.32,'sawtooth',.19);
        burst(point,0xff4f13,34);world.residue.smoke(point,3);world.flash.intensity=72;
        for(const other of actors.slice()){
          if(other.role==='hazard')remove(other);
          if(other.role==='enemy'&&!other.boss&&!other.dead&&other.root.visible&&other.root.position.distanceTo(a.root.position)<4.1){
            other.show?.(1);eliminate(other,p,other.root.position.clone());
          }
        }
      }else if(a.id==='cache'){
        cast.smash(a,point);
        const at=a.root.position;
        item('bonus',at.x,at.y+.31,at.z,'Goldkonserve');audio.clip('wood2');burst(point,0xbb8053,17);
      }else if(a.id==='bonus'){
        credit(p,'actions',1000);p.lives=Math.min(5,p.lives+1);notify('Goldkonserve  +1000  ♥');audio.clip('bell');
      }else if(a.id==='file'){
        g.files.push(g.c);notify(g.cfg.file,4.8);audio.clip('paper');credit(p,'actions',1250);
      }else if(a.id==='crate'){
        drawGun(p,a.gun,true);notify(weapon(p).name+' erhalten');
      }else if(a.id==='lock'){g.event.lock=false;g.event.person.rail.visible=false;notify('Offen! Jetzt Deckung geben.');}
      else resolve(true,p);
      remove(a);burst(point,0xffdb5a);return;
    }
    const crit=a.boss?zone==='weak':zone===a.spec.weak;
    if(a.boss&&!battle.hitBoss(a,p,w.damage,zone,point))return false;
    cast.react(a,h,w.damage,crit);
    audio.impact(h.object.userData.surface,clamp(point.x*.2,-.65,.65));
    arcade.strike(p,shot,a,zone,crit);
    if(a.role==='hazard'){remove(a);credit(p,'combat',120);return;}
    if(a.boss)return;
    const armor=['guard','armor','vendor','bot'].includes(a.id);
    a.hp-=w.damage*(crit?2.5:zone==='shield'?.24:armor?.54:1);
    if(a.hp<=0){a.show?.(1);eliminate(a,p,point);}
    else if(crit&&a.warn)retreat(a);
  }
  function reload(p){
    if(!p||g.paused||!p.lives||!['rail','live','boss','clear','exit','dossier'].includes(g.mode))return;
    const w=weapon(p);if(p.load>0||p.ammo===w.cap)return;
    release(p);p.load=w.load;audio.cue(w,'out');
  }
  const canFire=p=>p?.lives&&!p.load&&!g.paused&&(active()||g.mode==='clear');
  // A pointer can arrive between two frames. Its first shot is immediate, but
  // the time before this press cannot count towards its next shot.
  function fire(p,elapsed=0){
    if(!canFire(p)){if(p)release(p);return;}
    const w=weapon(p),offset=clamp(elapsed,0,House.maxStep);
    if(p.delay>offset+epsilon){
      if(p.held&&w.auto&&p.ammo&&!p.nextShot)p.nextShot={at:g.time+p.delay,w};
      return;
    }
    if(!p.ammo){p.nextShot=null;p.delay=.24+offset;audio.cue(w,'snap');return;}
    discharge(p,w,g.time+offset);
  }
  function discharge(p,w,at){
    const age=g.time-at,phase=g.boss?.phase;
    p.ammo--;p.shots++;p.delay=Math.max(0,w.rate-age);
    p.nextShot=p.held&&w.auto&&p.ammo?{at:at+w.rate,w}:null;
    p.kick=.134-age;p.hand=p.gun===1?p.ammo%2:0;p.hands[p.hand]=w.cycle-age;
    p.shot={x:p.x,y:p.y,hand:p.hand,gun:p.gun,player:p.i,at};
    p.recentShots.push(p.shot);
    audio.shot(w,g.c,p.shot,g.players.length);
    if(p.gun<=3)p.casings.push({gun:p.gun,hand:p.hand,t:age,v:p.gun===3?1.7+Math.random()*.9:1.96});
    g.recoil=[.019,.016,.074,.011,.049,.012,.062][p.gun];
    world.flash.color.set(w.color);world.flash.intensity=[31,28,62,19,53,35,61][p.gun];
    let hit=false;
    const shot={counted:false,head:false};
    for(let i=0;i<w.pellets;i++){
      if(!active()&&g.mode!=='clear')break;
      const angle=Math.random()*pi*2,r=i||w.pellets===1?Math.sqrt(Math.random())*w.spread:0;
      const h=intersect(p.x+r*Math.cos(angle)/camera.aspect,p.y+r*Math.sin(angle));
      if(h){
        const a=h.object.userData.actor;
        // Stray pellets must not detonate a hidden bonus or carry damage across a phase.
        if(i>0&&(a.role==='civil'||a.water))continue;
        const phase=a.boss&&a.phase;
        if(award(p,h,w,shot)!==false&&a.role!=='civil')hit=true;
        if(a.id==='crate'||a.breakable||a.id==='token'||a.id==='cache'||a.id==='tank'||a.id==='lock'||a.boss&&phase!==a.phase)break;
      }
      else if(!i){
        const wall=world.impact(ray);if(wall){cast.impact(wall,wall.surface);audio.impact(wall.surface,0);}
      }
    }
    // Both players aimed at the old phase. Do not carry overdue rounds
    // through its shield into the next phase before it has been shown.
    if(g.boss&&g.boss.phase!==phase){
      for(const q of g.players)if(q.nextShot){
        q.delay=Math.max(q.delay,weapon(q).rate);
        q.nextShot.at=g.time+q.delay;
      }
    }
    if(hit)p.hits++;else breakChain(p);
    if(g.awaitGrade){grade();g.awaitGrade=false;}
    if(!p.ammo){audio.cue(w,'snap');if(!g.warnedEmpty&&!g.line&&!p.i){say(House.extra[5]);g.warnedEmpty=true;}}
  }
  function automatic(dt){
    // Merge at most two players' timelines. Re-read both after every hit:
    // a crate, a phase change or the last boss hit can cancel pending shots.
    for(let n=0;n<shotsPerStep*g.players.length;n++){
      let first=null;
      for(const p of g.players){
        const due=p.nextShot;
        if(!due)continue;
        if(!p.held||!canFire(p)||!p.ammo||weapon(p)!==due.w||
            dt>House.maxStep+epsilon||due.at<g.time-dt-epsilon){
          release(p);continue;
        }
        if(p.delay>epsilon||due.at>g.time+epsilon)continue;
        if(!first||due.at<first.nextShot.at)first=p;
      }
      if(!first)break;
      discharge(first,first.nextShot.w,first.nextShot.at);
    }
  }
  function special(p){
    if(!p?.lives||!p.power||g.paused||!active())return;
    p.power--;g.slow=4.6;audio.cue(weapon(p),'star');
    for(const a of actors.slice())if(a.role==='hazard')remove(a);
    notify('Zeitimpuls  ·  4,6 s');
  }
  function moveActors(dt){
    for(const a of actors.slice()){
      if(!actors.includes(a))continue;
      a.hurt=Math.max(0,a.hurt-dt);
      if(a.dead){
        if(a.resting)continue;
        if(g.finish?.actor===a)finales.fall(a);
        else a.fall-=dt;
        pose(a,g.time);
        if(a.boss)finales.breakdown(a);
        if(a.fall<=0){
          if(a.boss)a.resting=true;
          else remove(a);
        }
      }else if(a.role==='civil'){
        if(a.escape){
          a.run+=dt;
          if(a.guide){a.root.position.x+=dt*.63;a.root.position.z-=dt*1.22;}
          else a.root.position.x+=dt*(a.escape>0?2.83:-1.5);
          a.root.position.y=a.escape<0?-a.run*1.93:0;
          if(a.run>(a.guide?2.58:1.08)){remove(a);continue;}
        }else{
          if(g.cfg.event==='rail'){
            a.root.position.y=-.32+.074*Math.sin(g.time*5);
            a.rail.rotation.z=-.22-.42*(1-g.event.left/10.5);
          }else if(g.cfg.event==='chase'){
            const elapsed=11.5*g.difficulty.time-g.event.left;
            a.root.position.z=-1.49-4.4*(1-smooth(elapsed/3));
          }
          else if(g.cfg.event==='guard'&&!lowWater())a.root.position.x=-2.04+.36*Math.sin(g.t*1.47);
        }
        pose(a,g.time);
      }else if(a.role==='item'){
        if(a.id==='token')a.emerge=Math.min(1,a.emerge+dt*3.7);
        pose(a,g.time);
      }
      else if(a.role==='hazard')missile(a,dt);
      else if(a.boss)battle.bossAI(a,dt);
      else enemy(a,dt);
      if(g.mode==='continue'||g.mode==='over')break;
    }
  }
  function live(real,dt){
    g.travel+=dt;
    g.swivel=Math.max(0,g.swivel-real*1.13);
    const rush=actors.some(a=>a.role==='enemy'&&!a.boss&&!a.dead&&a.age>a.duration*.65);
    g.pressure+=(Number(rush)-g.pressure)*(1-Math.exp(-dt*3.48));
    if(g.escape)world.fx.fall=clamp(g.travel/9);
    moveActors(dt);if(!active())return;
    const foes=actors.some(a=>a.role==='enemy'&&!a.dead);
    const e=g.event;
    if(e&&!e.done){
      e.left-=dt;
      if(e.left<=0&&e.type==='water')setWater('high');
      else if(e.left<=0)resolve(false);
      else if(e.type==='save'&&!e.lock&&!foes&&!g.queue.length)resolve(true);
    }
    if(!foes&&g.mode==='live'){
      // Even when the hatch was shot last, leave a full reload beat. A failed
      // rescue must still release the next group and the alternate exit.
      g.gap=g.room?.low&&e?.lock&&!e.done?0:g.gap+real;
      if(g.queue.length&&g.gap>(g.room?.gap||(g.escape?.42:1.06))){g.gap=0;nextWave();}
      else if(!g.queue.length&&(!e||e.done)&&g.gap>.63){
        for(const a of actors.slice())if(a.role==='hazard')remove(a);
        mode('clear');
      }
    }else g.gap=0;
  }
  function nextAttract(){
    const shots=[[0,1],[1,0],[2,5],[3,2],[4,4],[5,5]];
    const [c,n]=shots[g.demo];g.c=c;g.cfg=chapters[c];g.difficulty=House.difficulties[1];g.flags={switched:true,saved:true};loadRoom(n,true);
    mode('attract');g.open=1.33;g.previewShot=false;
    if(!g.boss)nextWave();
  }
  function skip(){
    if(g.paused)return;
    if(g.mode==='tally'){ending();return;}
    if(g.mode==='after'&&g.t>=2.15){muteRadio();g.t=6.7;return;}
    if(g.mode==='intro')card();
    else if(g.mode==='card'){muteRadio();mode('rail');g.shutter=1;say(g.room.line);}
    else if(g.mode==='dossier'){muteRadio();mode('boss');battle.setPhase(g.boss);}
    else if(g.mode==='ending'){muteRadio();done();}
    else if(g.mode==='attract')home();
  }
  function tick(dt){
    if(g.paused||g.mode==='report')return;
    g.t+=dt;g.time+=dt;
    if(g.mode==='title'){
      if((g.idles+=dt)>29){g.demo=0;nextAttract();}
      return;
    }
    if(g.mode==='continue'){
      if(g.t>=10.65)done();return;
    }
    if(g.mode==='attract'){
      if(g.demo<6){
        g.open=1.4;pointCamera();
        for(const a of actors){if(!a.boss)enemy(a,dt*.65);else pose(a,g.time);}
        if(g.t>3.19&&!g.previewShot){
          g.previewShot=true;const target=actors.find(a=>a.root.visible);
          if(target){target.hurt=.15;burst(target.root.position.clone().add(new V(0,target.height*.7,.36)),0xff6724);world.flash.intensity=51;}
        }
        cast.particles(dt);
        world.tick(dt,g.time,g.open,false);
      }
      if(g.t>4.46){
        if(++g.demo<6)nextAttract();else if(g.demo===6)g.t=0;else home();
      }
      return;
    }
    // Only the portion of this frame inside the impulse slows the world.
    const slowTime=Math.min(dt,g.slow),worldStep=dt-slowTime+slowTime*.29;
    g.slow-=slowTime;
    g.recoil=(g.recoil||0)*Math.exp(-dt*23);g.noticeTime-=dt;g.damage=Math.max(0,g.damage-1.67*dt);
    g.labels=g.labels.filter(s=>(s.life-=dt)>0);
    if(g.finish&&g.time-g.finish.at>=.94)g.finish=null;
    cast.particles(dt*finales.speed());radio(dt);
    for(const p of g.players){
      for(const key of ['delay','inv','load','hit','kick','block']){
        if(p[key]>0){
          p[key]=Math.max(0,p[key]-dt);
          if(key==='load'&&!p.load){p.ammo=weapon(p).cap;audio.cue(weapon(p),'in');}
        }
      }
      p.hands=p.hands.map(h=>Math.max(0,h-dt));p.casings=p.casings.filter(c=>c.gun===p.gun&&(c.t+=dt)<(c.gun===2?.68:c.gun===3?.51:.39));
      if(p.recentShots.length)p.recentShots=p.recentShots.filter(s=>s.gun===p.gun&&g.time-s.at<.134);
      // Empty clicks have their own lockout. Never catch up missed clicks.
      if(p.held&&!p.ammo&&!p.delay&&weapon(p).auto)fire(p);
    }
    automatic(dt);
    pointCamera();
    const m=g.mode,t=g.t,quiet=!g.line&&!g.dialog.length;
    if(m==='intro'&&quiet||m==='card'&&t>3.2&&quiet)skip();
    if(m==='rail'){
      if(t>g.rail.duration*.36&&g.open===0)audio.clip('slide');
      g.open=Math.max(0,(t-g.rail.duration*.36)*1.18);
      if(g.rail.lift&&!g.rang&&t>.16){audio.clip('relay');g.rang=true;}
      if(g.n===5)battle.reveal(g.boss,clamp((t/g.rail.duration-.42)/.54));
      if(g.n!==5&&!g.approach&&t>=g.rail.duration*.59)enter();
      if(g.approach)live(dt,worldStep);
      if(g.mode==='rail'&&t>=g.rail.duration){if(g.n===5)enter();else mode('live');}
    }
    if(m==='dossier'){
      pose(g.boss,g.time*.32);
      if(t>=4.6&&quiet)skip();
    }
    if(m==='live'||m==='boss')live(dt,worldStep);
    if(m==='clear'){
      moveActors(dt);
      if(t>(actors.some(a=>a.role==='item'&&a.text)?2.35:1.12)){
        if(g.escape){
          for(const a of actors.slice())remove(a);
          grade();g.ended=true;g.ending=g.rescues>=5&&g.files.length===6&&g.stops===6?2:g.rescues>=3?1:0;
          mode('tally');muteRadio();
        }else depart();
      }
    }
    if(m==='exit'||m==='rail'){
      // Keep the staged objects moving without advancing rescue deadlines.
      for(const a of arrivals)if(!a.boss)pose(a,g.time);
    }
    if(m==='exit'){
      for(const a of actors)if(a.role==='item')pose(a,g.time);
      const r=g.rail;
      if(g.c===3&&g.n<=1&&!r.docked&&world.fx.crossing>.68){
        r.docked=true;audio.clip('water',.56,.86);
      }
      if(!r.sliding&&t>.14){r.sliding=true;audio.clip('slide',.67,.82,r.exitX*.14);}
      if(!r.latched&&t>(world.fx.exit.wheel?1.46:1.14)){
        r.latched=true;audio.clip('clunk',.46,.83,r.exitX*.12);
      }
      if(g.defeated?.id==='colony'){
        const a=g.defeated;
        a.root.position.y=a.sinkFrom-a.sinkDepth*smooth(t/1.12);
        const scale=a.scale*(1-smooth(t/1.12));
        a.shadow.scale.set(2.56*scale,1.97*scale,1);
        if(!r.vented&&t>.31){
          r.vented=true;audio.clip('creak',.67,.56);
          for(const x of [-1.5,0,1.5])world.residue.smoke(new V(x,.26,a.root.position.z),4);
        }
      }
      if(t>=r.outTime)loadRoom(g.n+1,false,true);
    }
    if(m==='after'){
      moveActors(dt);
      const evacuation=g.c===5&&!g.rush;
      if(t>=2.15&&!evacuation)arcade.count(t-2.15);
      if(t>(evacuation?3.94:6.62)&&quiet){
        if(g.rush&&g.c===5){g.ended=true;done();}
        else if(g.c===4&&!g.rush){mode('ted');say(House.extra[0]);audio.clip('mew');}
        else if(g.c===5)depart();
        else chapter(g.c+1);
      }
    }
    if(m==='tally'){
      arcade.count(t);if(t>=4.47)ending();
    }
    if(m==='ted'||m==='ending'){
      if(m==='ending')actors.forEach((a,i)=>{
        const u=smooth((t-i*.35)/4);
        a.root.position.set(a.startX*(1-u*.64),0,-1.61-4.88*u);
        a.root.rotation.y=pi;a.root.visible=u<1;pose(a,g.time);
      });
      world.general.update({x:0,y:0,z:m==='ted'?-4.5+3.8*smooth(t/2.48):-.36,yaw:0,film:true,
        walk:t<2?1:0,phase:t*8,wave:.6},g.time,{},g.line?.startsWith('T'));
      if(quiet&&t>3.22){if(m==='ted')chapter(5);else done();}
    }
    if(m==='over'&&t>2.72){mode('report');return;}
    world.tick(dt,g.time,g.open,g.n===5||g.c===5);
    audio.tick(dt,g.c,m==='boss',m==='rail'||m==='exit'||m==='live'&&g.travel<8,world.boat,g.rail.run||m==='exit');
  }
  function ending(){
    world.fx.ending=g.ending;
    g.survivors.forEach((chapter,i)=>{
      const person=make(chapter===3&&g.pumpWorker||employees[chapter],'civil');
      person.startX=(i%2?1:-1)*(1.36+Math.floor(i/2)*.81);person.escape=1;
      person.root.position.set(person.startX,0,-1.61);pose(person,g.time);
    });
    mode('ending');muteRadio();say(...House.endings[g.ending].slice(1),...House.pizza);
  }
  function report(){
    const sum=name=>g.players.reduce((s,p)=>s+p[name],0);
    const accuracy=Math.round(100*sum('hits')/Math.max(1,sum('shots'))),combo=Math.max(...g.players.map(p=>p.top));
    const rank=clamp(Math.floor(accuracy/33)+Number(g.rush?g.grades.length===6:g.rescues>=3)+Number(g.ended)+Number(combo>=18)-Math.min(2,g.used),0,g.ended?4:3);
    return {oneCredit:g.ended && g.firstChapter===0 && g.used===0,accuracy,combo,headshots:sum('headshots'),marks:sum('marks'),kills:sum('kills'),grade:'DCBAS'[rank],score:sum('score')};
  }
  if(new URLSearchParams(location.search).has('test')){
    g.inspectRoom=(c,n,branch=false)=>{
      start(c);muteRadio();g.flags={saved:branch,switched:branch};
      if(c===3&&n===1)g.flags.water=branch?'low':'high';
      loadRoom(n,true);
    };
  }
  return Object.assign(g,{start,home,join,revive,done,pause,skip,tick,fire,release,reload,switchGun,special,intersect,report,railFor});
};
