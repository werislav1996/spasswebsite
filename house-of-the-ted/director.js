'use strict';
House.director = function(world,cast,audio,options) {
  const {T,V,camera}=world,{make,actors,remove,pose,burst}=cast;
  const {chapters,guns}=House,ray=new T.Raycaster(),mouse=new T.Vector2();
  const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),smooth=x=>T.MathUtils.smoothstep(x,0,1);
  const active=()=>g.mode==='live'||g.mode==='boss'||g.mode==='rail'&&g.approach;
  const g={mode:'title',players:[],c:0,n:0,time:0,t:0,open:0,dialog:[],notice:'',labels:[],choice:[],
    paused:false,actors,world,options,active,queue:[],idles:0,flags:{},routeLog:[]};
  const battle=House.battles(g,cast,audio,{item,spawn,projectile,eliminate,notify});
  const employees=['service','repair','cold','security','lab','foreman'];
  function player(i){
    return {i,x:i?.62:.5,y:.5,gun:0,ammo:8,lives:5,score:0,shots:0,hits:0,combo:0,top:0,delay:0,load:0,
      kick:0,hit:0,inv:0,held:false,power:1,color:i?'#ff7947':'#50e7ff',name:i?'Lara':'Martin'};
  }
  function mode(name){g.mode=name;g.t=0;if(name!=='live')for(const p of g.players)p.held=false;}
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
    world.general.hide();cast.clear();muteRadio();
    Object.assign(g,{c,n:0,duo,warnedEmpty:false,players:duo?[player(0),player(1)]:[player(0)],rescues:0,pumpWorker:null,files:[],stops:0,credits:9,used:0,
      rush,difficulty:House.difficulties[options.level]||House.difficulties[1],grades:[],survivors:[],
      campaign:options.campaign,paused:false,ended:false,ending:-1,slow:0,damage:0,noticeTime:0,labels:[],routeLog:[],time:0});
    chapter(c,true);
  }
  function chapter(c,begin=false){
    g.c=c;g.cfg=chapters[c];g.flags={};g.n=0;
    for(const p of g.players){p.power=1;if(p.lives)p.lives=Math.min(5,p.lives+1);}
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
      for(const p of g.players)Object.assign(p,{lives:5,ammo:guns[p.gun].cap,load:0,delay:0,power:1,held:false,inv:0});
      loadRoom(g.n);
    }else{
      for(const p of g.players){p.lives=5;p.ammo=guns[p.gun].cap;p.inv=3;p.power=1;p.load=0;}
      mode(g.resume.mode);g.t=g.resume.t;
    }
    audio.clip('bell');g.damage=0;g.noticeTime=0;
  }
  function done(){
    muteRadio();mode('over');if(g.ended)audio.sting(5,true);else audio.sting(-2);
    g.overPos=camera.position.clone();g.overRot=camera.quaternion.clone();
  }
  function home(){
    g.boss=null;g.paused=false;mode('title');world.general.hide();cast.clear();muteRadio();
    g.players=[];g.labels=[];g.noticeTime=0;g.idles=0;audio.pause(false);audio.stop();
  }
  function pause(on){
    if(['title','attract','continue','report','over'].includes(g.mode))return;
    g.paused=on;audio.pause(on);for(const p of g.players)p.held=false;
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
  function loadRoom(n,attract=false,connected=false){
    cast.clear();world.general.hide();g.n=n;g.labels=[];g.slow=0;g.damage=0;g.open=0;g.boss=null;
    const {room,branch}=routeAt(n);g.room=room;
    if(!attract){checkpoint();g.routeLog.push(room.kit);}
    world.build(g.c,room,n,branch,connected);g.rail=railFor(n,g.c,branch);g.choice=[];g.event=null;
    g.queue=room.wave?room.wave.split(' / ').map(w=>w.split(' ')):[];
    Object.assign(g,{wave:0,gap:0,travel:0,pressure:0,swivel:0,approach:false,rang:false,escape:n===6,fade:0,connected});
    mode('rail');pointCamera();
    if(!attract&&n>0)say(room.line);
    if(!attract&&n===2&&g.c===5&&branch)say(House.extra[2]);
    if(n===5)battle.create();
  }
  function depart(){
    const x=g.event?.type==='water'?(lowWater()?-4.36:4.36):g.event?(g.event.ok?4.36:-4.36):0,r=g.rail;
    const {room,branch}=routeAt(g.n+1);
    world.connect(g.c,room,g.n+1,branch,x);world.fx.leaving=true;
    r.exitX=x;r.from=camera.position.clone();r.outTime=g.c===5?2.64:3.24;
    r.out=new T.CatmullRomCurve3([r.from,new V(x*.16,r.end.y,.81),new V(x*.46,r.end.y,-3.41),
      new V(x*.95,r.end.y,-7.24),new V(x,r.end.y,-10)]);
    r.lastLook=camera.getWorldDirection(new V()).multiplyScalar(7).add(r.from);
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
    const fraction=clamp(t/r.duration),u=intro?0:move?smooth(r.lift?(fraction-.25)/.75:fraction):1;
    const exitU=end?smooth(t/r.outTime):0;
    const pos=end?r.out.getPoint(exitU):r.path.getPoint(u);
    const look=end?r.lastLook.clone().lerp(new V(r.exitX,r.end.y,-19.6),smooth(exitU*1.5)):r.gaze.getPoint(u);
    if(r.lift){
      const height=g.escape&&move?2.1*Math.sin(pi*clamp(fraction/.36))**2:move?3.17*(1-smooth(fraction/.31)):intro&&!g.escape?3.17:0;
      world.fx.lift=height;pos.y+=height;look.y+=height;
    }
    if(move&&r.turn&&!options.calm){
      const peek=smooth((fraction-.22)/.14)*(1-smooth((fraction-.39)/.21));
      look.x+=peek*r.side*2.9;pos.x+=peek*r.side*.32;
    }
    if((m==='rail'||m==='live')&&g.swivel&&!options.calm){
      const alert=Math.sin(pi*clamp(g.swivel));
      look.x+=alert*g.turnX;look.y+=alert*g.turnY;
    }
    if(m==='live'||m==='clear'||m==='ending'){
      const pace=smooth(g.travel/(g.escape?5.2:8.6));
      const advance=smooth(t/.65);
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
    if(m==='ted'){pos.z-=1.81*smooth(t/2.33);look.y=1.11;}
    if(m==='ending'){pos.z-=.83*smooth(t/2);world.fx.evacuate=smooth((t-2)/6);}
    camera.position.copy(pos);camera.lookAt(look);
    if(!options.calm&&active())camera.rotateZ(.012*g.damage*Math.sin(g.time*41));
    camera.updateMatrixWorld();
    g.fade=m==='rail'&&!g.connected?1-smooth(t/.42):0;
  }
  function spawn(id,i,total,mini=false){
    const a=make(id);a.slot=i;a.wait=i*.44;a.age=-a.wait;a.mini=mini;
    a.duration=a.spec.time*(g.players.length===2?.93:1);
    a.hp=a.spec.hp*(g.players.length===2?1.27:1);
    a.lane=(total===1?0:total===2?[-1,1][i]:[-1,1,0][i])*(g.wave%2?1:-1);
    const entrances=['door','vent','rail','window','rise','cover'];
    a.entry=mini?'rise':entrances[(g.c*2+g.n+g.wave*3+i+3)%entrances.length];
    if(id==='spider'||id==='moth')a.entry='vent';
    if(id==='crawl'||id==='mimic')a.entry='rise';
    if(g.escape)a.entry=id==='moth'?'sky':id==='runner'?'rail':'rise';
    if(g.n===1&&a.lane<0)a.lane=-.38;
    if(g.room.kit==='yard'&&a.entry==='vent')a.entry='window';
    a.side=Math.sign(a.lane)||g.rail.side;
    a.show=world.fx.appear(a.entry,a.side);a.entryLocked=true;
    a.exposure=0;a.duration*=g.difficulty.time;a.hp*=g.difficulty.hp;
    a.root.visible=false;a.shadow.visible=false;
    a.target=(i+g.wave+g.n)%Math.max(1,g.players.length);
    return a;
  }
  function nextWave(){
    const ids=g.queue.shift();g.wave++;
    g.pivot=g.travel;
    const group=ids.map((id,i)=>spawn(id,i,ids.length));
    const a=group.find(o=>o.entry==='vent')||group[0];
    g.swivel=1;g.turnX=a.side*(a.entry==='vent'?1.63:3.38);g.turnY=a.entry==='vent'?3.69:.42;
    audio.clip(a.entry==='vent'?'clunk':'door',.61,.9,a.side*.91);
  }
  function item(id,x,y,z,text){
    const a=make(id,'item');a.root.position.set(x,y,z);a.text=text;pose(a,g.time);return a;
  }
  function enter(){
    g.open=1.3;
    if(g.n===5){
      muteRadio();mode('dossier');audio.sting(g.c+4);say(g.cfg.boss.taunt);return;
    }
    g.approach=true;const {n,c,cfg}=g;
    if(c===3&&n===0){
      g.event={type:'water',left:9,done:false};
      item('switch',-1.74,1.31,-1.13,'Ablassen · Wartin').water='low';
      item('switch',1.74,1.31,-1.13,'Fluten · Wache').water='high';
    }
    if(n===1){
      const person=make(lowWater()?cfg.lowWater.worker:employees[c],'civil');
      const lock=lowWater()||['cage','door'].includes(cfg.event);
      person.root.position.set(-2.36,0,-1.49);pose(person,g.time);
      g.event={type:'save',left:11.5*g.difficulty.time,person,lock,done:false};
      if(lock)item('lock',-.94,1.11,-.47,'Schloss');
      if(cfg.event==='rail'||lock){
        const rail=world.group(person.root);person.rail=rail;
        for(const s of [-1,1])world.mesh(rail,'box',0x797e78,s*.5,.88,.48,.071,lock?2.73:1.72,.081);
        for(const y of (lock?[.56,1.17,2.11]:[.68,1.34]))world.mesh(rail,'box',0xd59639,0,y,.48,1.17,.064,.09);
      }
      if(lowWater())notify('Wartungssteg · Schloss aufschiessen!',2.4);
      else say(House.calls[c],cfg.help);
    }
    if(n===3){g.event={type:'switch',left:7.7,done:false};item('switch',2.35,1.56,-.71,cfg.switch);}
    if(n===4&&g.flags.switched)item('file',-2.21,1.35,-.31,'Akte 0'+(c+1));
    if(n===2&&g.flags.saved||n===4&&g.flags.switched||n===0&&c===0){
      const box=item('crate',2.14,.72,-.42,'');box.gun=n===0?1:cfg.weapon;box.text=guns[box.gun].name;
    }
    if(n!==6){
      const cache=item('cache',n===1?2.84:-2.86,.51,-2.28,'');
      cache.hiddenBonus=true;
    }
    if(n===3||n===4){
      item('tank',n===4?2.95:-1.96,.84,-2.09,'');
    }
    if(n===2&&g.flags.saved){
      const guide=make(c===3&&g.pumpWorker||employees[c],'civil');guide.guide=true;guide.escape=1;guide.run=0;
      guide.root.position.set(-2.59,0,-3.93);pose(guide,g.time);g.open=1.4;
      notify(rescueName()+' öffnet den Personalweg',2.2);
    }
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
    if(ok&&p){p.score+=saving?1500:750;audio.clip('bell');}else audio.clip('clunk');
  }
  function hurt(who){
    if(!active())return;
    const p=g.players[who]?.lives?g.players[who]:g.players.find(q=>q.lives);
    if(!p||p.inv>0)return;
    p.lives--;p.combo=0;p.inv=1.14;g.damage=1;audio.clip('wood2',.87,.65);
    audio.tone(97,.34,.26,'sawtooth',.29);
    if(!g.players.some(q=>q.lives)){
      g.resume={mode:g.mode,t:g.t};muteRadio();
      if(!g.campaign&&g.credits===0)done();else mode('continue');
    }
  }
  function enemy(a,dt){
    if(a.retreat>0){
      a.retreat=Math.max(0,a.retreat-dt);
      a.age=a.duration*(.53+.47*smooth(a.retreat/.74));
    }else a.age+=dt;
    if(a.age<0)return;
    if(!a.root.visible){a.root.visible=true;audio.growl(a.spec);}
    const u=clamp(a.age/a.duration),v=smooth(u),lane=a.lane,id=a.id,motion=a.spec.attack;
    let x=lane*(3.12-2.2*v),y=0,z=-4.67+6.21*v;
    const wave=Math.sin(a.age*5.2),reverse=lane||1;
    if(motion==='wall'){x+=reverse*(1-v)*.5;y=(1-v)*2.72;a.root.rotation.z=-reverse*(1-v)*1.29;}
    if(motion==='dive'){x+=Math.sin(a.age*3.22)*1.01;y=1.33+.45*wave-.76*v;}
    if(motion==='swim'){x+=wave*.45;y=world.boat?-.68*(1-v):0;}
    if(motion==='jump'){y=Math.max(0,Math.sin(u*pi*3))*1.29;z+=Math.sin(u*pi)*.84;}
    if(motion==='bounce')y=Math.abs(wave)*.57;
    if(motion==='dash'){x+=.64*wave;z+=Math.sin(u*pi)*.52;}
    if(motion==='spin'){x+=.79*wave;a.root.rotation.y=Math.sin(a.age*4)*.76;}
    if(motion==='crawl')x+=wave*.32;
    if(motion==='shield')x+=Math.sin(u*9)*.44;
    const thrown={vend:'acid',pulse:'acid',knife:'knife',coin:'coin',shards:'hail',spit:'acid',spray:'acid',orbit:'blade'};
    if(thrown[motion])z=-4.67+3.28*v;
    switch(motion){
      case 'scuttle':x+=.94*Math.sin(a.age*2.38);break;
      case 'coin':x+=.57*Math.sin(a.age*1.9);break;
      case 'swing':x+=Math.sin(a.age*3)*.67;y=.33*Math.max(0,Math.sin(u*4));break;
      case 'roll':z+=Math.sin(pi*u)*1.3;break;
      case 'slide':x+=Math.sin(u*pi*2)*1.08;break;
      case 'coil':x+=wave*.54;y=.16+.31*Math.sin(a.age*3.27);break;
      case 'spit':y=.21+.16*wave;break;
      case 'orbit':x+=Math.cos(a.age*2)*1.13;y=.94+Math.sin(a.age*2)*.59;break;
      case 'spray':x+=.26*wave;break;
      case 'spring':y=Math.max(0,Math.sin((u-.54)*pi*2.3))*1.17;break;
      case 'flutter':x+=Math.sin(a.age*3.64)*1.12;y=1.55+.34*wave-1.15*v;break;
    }
    if(motion==='chop')z+=Math.max(0,u-.72)*1.22;
    if(world.boat)z-=.78*v;
    // The entrance blends into the charge while the camera is still moving.
    const f=clamp(a.age/1.23),ease=smooth(f),s=a.side;
    a.entryLocked=f<({door:.29,window:.29,cover:.26,vent:.2,rise:.18}[a.entry]||.09);
    if(a.show){
      a.show(f);
      if(f>=1)a.show=null;
      if(f>.14&&!a.broken){
        a.broken=true;
        if(['window','door','vent'].includes(a.entry)){
          audio.clip(a.entry==='window'?'crack':'wood2',.54,1.2,s*.89);
          burst(new V(s*(a.entry==='vent'?1.85:3.1),a.entry==='vent'?4.48:1.73,-4.91),a.entry==='door'?0xb07033:0x9eefff,14);
        }
      }
    }
    if(f<1){
      const base=a.entry==='vent'?1.85:a.entry==='rise'?1.72:3.1;
      x=s*base*(1-ease)+x*ease;
      z-=1.04*(1-ease);
      if(a.entry==='vent'||a.entry==='sky')y=y*ease+3.71*(1-ease);
      if(a.entry==='window'||a.entry==='rail')y+=Math.sin(pi*f)*(a.entry==='window'?1.29:1.55);
      if(a.entry==='cover'){x-=s*1.85*Math.sin(pi*f);z-=.62;}
    }
    a.rise=a.entry==='rise'?-1.43*(1-ease):0;
    if(g.event?.type==='save'&&!g.event.done)x=Math.max(x,-.56-2.6*(1-ease));
    a.root.position.set(x,y,z);
    if(motion!=='spin')a.root.rotation.y=Math.atan2(-x,camera.position.z-z);
    a.wind=smooth((u-.68)/.32);
    if(!a.retreat&&u>.65&&!a.warn){a.warn=true;audio.tone(a.spec.pitch*3,.29,.108,'triangle',1.87);}
    pose(a,g.time,a.wind);
    if(a.warn&&!a.retreat)expose(a,dt);
    if(u>=1&&!a.retreat){
      if(thrown[motion]){
        projectile(a,thrown[motion],0);
        if(motion==='shards'||motion==='spray')projectile(a,thrown[motion],-a.side*1.09);
      }else if(a.exposure>=.76)hurt(a.target);
      a.retreat=.74;a.warn=false;a.exposure=0;
    }
  }
  // Only a sustained, actually shootable threat can hurt a player. A swivel, an
  // obscuring actor or a clipped target resets the visible reaction interval.
  function expose(a,dt){
    const pos=a.root.position.clone();
    if(a.role!=='hazard')pos.y+=a.height*.59;
    const v=world.curve(pos.project(camera),true);
    if(Math.abs(v.x)>.91||v.y<-.61||v.y>.73||v.z>1||v.z<0){a.exposure=0;return;}
    const targets=[v,...a.zones.slice(0,5).map(z=>world.curve(z.getWorldPosition(new V()).project(camera),true))];
    const seen=targets.some(q=>Math.abs(q.x)<.92&&q.y>-.63&&q.y<.76&&
      intersect(.5+.5*q.x,.5-.5*q.y)?.object.userData.actor===a);
    a.exposure=seen?a.exposure+dt:0;
  }
  function projectile(from,id,x){
    const a=make(id,'hazard');
    a.origin=from.root.position.clone().add(new V(x,from.boss?1.82:1.34,1.02));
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
    world.residue.smoke(point,1);burst(point,0xff783b,17);a.dead=true;a.fall=.39;
    if(a.role==='enemy'){p.score+=a.boss?5000:230+25*g.c;g.unlock?.(a.boss?a.boss.number:a.id);}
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
      const pt=new V();
      // Reject a shot that would pass through a floor, wall or solid prop.
      for(const box of world.obstacles){
        if(ray.ray.intersectBox(box,pt)&&pt.distanceTo(camera.position)<nearest.distance-.015)return null;
      }
    }
    return nearest;
  }
  function award(p,h,w,hit){
    const {actor:a,zone}=h.object.userData,point=h.point;
    if(a.dead||!actors.includes(a))return;
    if(a.role==='civil'){
      if(!a.escape){resolve(false);p.score=Math.max(0,p.score-800);p.combo=0;p.block=.44;}
      return;
    }
    if(a.role==='item'){
      if(a.water){setWater(a.water);burst(point,0x65eac5);return;}
      if(a.device){battle.device(a,p,point);return;}
      if(a.id==='tank'){
        audio.clip('crack');audio.tone(112,.6,.32,'sawtooth',.19);
        burst(point,0xff4f13,34);world.residue.smoke(point,3);world.flash.intensity=72;
        for(const other of actors.slice()){
          if(other.role==='hazard')remove(other);
          if(other.role==='enemy'&&!other.boss&&!other.dead&&other.root.visible&&other.root.position.distanceTo(a.root.position)<4.1){
            other.show?.(1);eliminate(other,p,other.root.position.clone());
          }
        }
      }else if(a.id==='cache'){
        const at=a.root.position;
        item('bonus',at.x,at.y+.31,at.z,'Goldkonserve');audio.clip('wood2');burst(point,0xbb8053,17);
      }else if(a.id==='bonus'){
        p.score+=1000;p.lives=Math.min(5,p.lives+1);notify('Goldkonserve  +1000  ♥');audio.clip('bell');
      }else if(a.id==='file'){
        g.files.push(g.c);notify(g.cfg.file,4.8);audio.clip('paper');p.score+=1250;
      }else if(a.id==='crate'){
        p.gun=a.gun;p.ammo=guns[p.gun].cap;p.load=0;audio.clip('keys');notify(guns[p.gun].name+' erhalten');
      }else if(a.id==='lock'){g.event.lock=false;g.event.person.rail.visible=false;notify('Offen! Jetzt Deckung geben.');}
      else resolve(true,p);
      remove(a);burst(point,0xffdb5a);return;
    }
    const crit=a.boss?zone==='weak':zone===a.spec.weak;
    if(a.boss&&!battle.hitBoss(a,p,w.damage,zone,point))return false;
    a.hurt=.14;a.headKick=zone==='head'?a.side*.52||.48:0;
    a.recoil=(point.x>a.root.position.x?-1:1)*(.1+(a.spec.i%5)*.073);
    burst(point,crit?0xffd862:0xff4f2d,crit?8:4);
    if(!hit){
      p.combo++;p.top=Math.max(p.combo,p.top);p.hit=.19;p.crit=crit;
      const points=(crit?110:60)*Math.min(5,1+Math.floor(p.combo/5));
      p.score+=points;
      g.labels.push({x:p.x,y:p.y,points,life:.54,color:crit?'#ffdf64':p.color});
    }
    if(a.role==='hazard'){remove(a);p.score+=120;return;}
    if(a.boss)return;
    const armor=['guard','armor','vendor','bot'].includes(a.id);
    a.hp-=w.damage*(crit?2.5:armor?.54:1);
    if(a.hp<=0){a.show?.(1);eliminate(a,p,point);}
    else if(crit)a.age=Math.max(0,a.age-.39);
  }
  function reload(p){
    if(!p||g.paused||!p.lives||!['rail','live','boss','clear','exit','dossier'].includes(g.mode))return;
    const w=guns[p.gun];if(p.load>0||p.ammo===w.cap)return;
    p.load=w.load;p.held=false;audio.cue(w,'out');
  }
  function fire(p){
    if((!active()&&g.mode!=='clear')||g.paused||!p?.lives||p.load>0||p.delay>0)return;
    const w=guns[p.gun];
    if(!p.ammo){p.delay=.24;audio.cue(w,'snap');return;}
    p.ammo--;p.delay=w.rate;p.kick=.134;p.shots++;audio.shot(w,g.c);
    world.flash.color.set(w.color);world.flash.intensity=44;
    let hit=false;
    for(let i=0;i<w.pellets;i++){
      if(!active()&&g.mode!=='clear')break;
      const angle=Math.random()*pi*2,r=i||w.pellets===1?Math.sqrt(Math.random())*w.spread:0;
      const h=intersect(p.x+r*Math.cos(angle)/camera.aspect,p.y+r*Math.sin(angle));
      if(h){
        const a=h.object.userData.actor;
        // Stray pellets must not detonate a hidden bonus or carry damage across a phase.
        if(i>0&&(a.role==='civil'||a.water))continue;
        const phase=a.boss&&a.phase;
        if(award(p,h,w,hit)!==false&&a.role!=='civil')hit=true;
        if(a.id==='cache'||a.id==='tank'||a.id==='lock'||a.boss&&phase!==a.phase)break;
      }
      else if(!i){
        const wall=world.impact(ray);if(wall){burst(wall,0xffd37c,5);world.residue.smoke(wall,1);}
      }
    }
    if(hit)p.hits++;else p.combo=0;
    if(g.awaitGrade){grade();g.awaitGrade=false;}
    if(!p.ammo){audio.cue(w,'snap');if(!g.warnedEmpty&&!g.line&&!p.i){say(House.extra[5]);g.warnedEmpty=true;}}
  }
  function special(p){
    if(!p?.lives||!p.power||g.paused||!active())return;
    p.power--;g.slow=4.6;audio.cue(guns[p.gun],'star');
    for(const a of actors.slice())if(a.role==='hazard')remove(a);
    notify('Zeitimpuls  ·  4,6 s');
  }
  function moveActors(dt){
    for(const a of actors.slice()){
      if(!actors.includes(a))continue;
      a.hurt=Math.max(0,a.hurt-dt);
      if(a.dead){
        a.fall-=dt;a.root.rotation.x-=dt*2.99;
        a.root.scale.setScalar(a.scale*clamp(a.fall/.29));
        if(a.fall<=0)remove(a);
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
          }else if(g.cfg.event==='chase')a.root.position.z=-1.49-4.4*(1-smooth(g.t/3));
          else if(g.cfg.event==='guard'&&!lowWater())a.root.position.x=-2.04+.36*Math.sin(g.t*1.47);
        }
        pose(a,g.time);
      }else if(a.role==='item')pose(a,g.time);
      else if(a.role==='hazard')missile(a,dt);
      else if(a.boss)battle.bossAI(a,dt);
      else enemy(a,dt);
      if(g.mode==='continue'||g.mode==='over')break;
    }
  }
  function live(dt){
    const real=dt;dt*=g.slow>0?.29:1;g.travel+=dt;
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
      g.gap+=real;
      if(g.queue.length&&g.gap>(g.escape?.42:1.06)){g.gap=0;nextWave();}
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
    g.noticeTime-=dt;g.slow=Math.max(0,g.slow-dt);g.damage=Math.max(0,g.damage-1.67*dt);
    g.labels=g.labels.filter(s=>(s.life-=dt)>0);
    cast.particles(dt);radio(dt);
    for(const p of g.players){
      for(const key of ['delay','inv','load','hit','kick','block']){
        if(p[key]>0){
          p[key]=Math.max(0,p[key]-dt);
          if(key==='load'&&!p.load){p.ammo=guns[p.gun].cap;audio.cue(guns[p.gun],'in');}
        }
      }
      if(p.held&&guns[p.gun].auto)fire(p);
    }
    pointCamera();
    const m=g.mode,t=g.t,quiet=!g.line&&!g.dialog.length;
    if(m==='intro'&&quiet||m==='card'&&t>3.2&&quiet)skip();
    if(m==='rail'){
      if(t>g.rail.duration*.36&&g.open===0)audio.clip('slide');
      g.open=Math.max(0,(t-g.rail.duration*.36)*1.18);
      if(g.rail.lift&&!g.rang&&t>.16){audio.clip('relay');g.rang=true;}
      if(g.n!==5&&!g.approach&&t>=g.rail.duration*.59)enter();
      if(g.approach)live(dt);
      if(g.mode==='rail'&&t>=g.rail.duration){if(g.n===5)enter();else mode('live');}
    }
    if(m==='dossier'){
      pose(g.boss,g.time*.32);
      if(t>=4.6&&quiet)skip();
    }
    if(m==='live'||m==='boss')live(dt);
    if(m==='clear'){
      moveActors(dt);
      if(t>(actors.some(a=>a.role==='item'&&a.text)?2.35:1.12)){
        for(const a of actors.slice())remove(a);
        if(g.escape){
          grade();g.ended=true;g.ending=g.rescues>=5&&g.files.length===6&&g.stops===6?2:g.rescues>=3?1:0;
          world.fx.ending=g.ending;
          g.survivors.forEach((chapter,i)=>{
            const person=make(chapter===3&&g.pumpWorker||employees[chapter],'civil');
            person.startX=(i%2?1:-1)*(1.36+Math.floor(i/2)*.81);person.escape=1;
            person.root.position.set(person.startX,0,-1.61);pose(person,g.time);
          });
          mode('ending');muteRadio();say(...House.endings[g.ending].slice(1),...House.pizza);
        }else depart();
      }
    }
    if(m==='exit'&&t>=g.rail.outTime)loadRoom(g.n+1,false,true);
    if(m==='after'){
      moveActors(dt);
      if(t>3.55&&quiet){
        if(g.rush&&g.c===5){g.ended=true;done();}
        else if(g.c===4&&!g.rush){mode('ted');say(House.extra[0]);audio.clip('mew');}
        else if(g.c===5)depart();
        else chapter(g.c+1);
      }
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
  function totals(){
    return g.players.reduce((r,p)=>({shots:r.shots+p.shots,hits:r.hits+p.hits,score:r.score+p.score}),
      {shots:0,hits:0,score:0});
  }
  function grade(){
    const b=g.baseline,now=totals(),hits=now.hits-b.hits,score=now.score-b.score;
    const accuracy=Math.round(100*hits/Math.max(1,now.shots-b.shots)),saved=!!g.flags.saved;
    const rank=Number(accuracy>=45)+Number(accuracy>=75)+Number(hits>=(g.rush?10:25))+Number(g.rush?accuracy>=90:saved);
    g.grades.push({chapter:g.c,hits,accuracy,saved,score,grade:'DCBAS'[rank]});
  }
  function report(){
    const sum=name=>g.players.reduce((s,p)=>s+p[name],0);
    const accuracy=Math.round(100*sum('hits')/Math.max(1,sum('shots'))),combo=Math.max(...g.players.map(p=>p.top));
    const rank=clamp(Math.floor(accuracy/33)+Number(g.rush?g.grades.length===6:g.rescues>=3)+Number(g.ended)+Number(combo>=18)-Math.min(2,g.used),0,g.ended?4:3);
    return {accuracy,combo,grade:'DCBAS'[rank],score:sum('score')};
  }
  return Object.assign(g,{start,home,join,revive,done,pause,skip,tick,fire,reload,special,intersect,report,railFor});
};
