'use strict';
House.director = function(world,cast,audio,options) {
  const {T,V,camera}=world,{make,actors,remove,pose,burst}=cast;
  const {chapters,guns}=House,ray=new T.Raycaster(),mouse=new T.Vector2();
  const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),smooth=x=>T.MathUtils.smoothstep(x,0,1);
  const active=()=>g.mode==='live'||g.mode==='boss';
  const g={mode:'title',players:[],c:0,n:0,time:0,t:0,open:0,dialog:[],notice:'',labels:[],choice:[],
    paused:false,actors,world,options,active,queue:[],idles:0,flags:{},routeLog:[]};
  function player(i){
    return {i,x:i?.62:.5,y:.5,gun:0,ammo:8,lives:5,score:0,shots:0,hits:0,combo:0,top:0,delay:0,load:0,
      kick:0,hit:0,inv:0,held:false,power:1,color:i?'#ff7947':'#50e7ff',name:i?'Lara':'Martin'};
  }
  function mode(name){g.mode=name;g.t=0;for(const p of g.players)p.held=false;}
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
  function start(c=0,duo=false){
    world.general.hide();cast.clear();muteRadio();
    Object.assign(g,{c,n:0,duo,warnedEmpty:false,players:duo?[player(0),player(1)]:[player(0)],rescues:0,files:[],stops:0,credits:9,used:0,
      campaign:options.campaign,paused:false,ended:false,ending:-1,slow:0,damage:0,noticeTime:0,labels:[],routeLog:[],time:0});
    chapter(c,true);
  }
  function chapter(c,begin=false){
    g.c=c;g.cfg=chapters[c];g.flags={};g.n=0;
    for(const p of g.players){p.power=1;if(p.lives)p.lives=Math.min(5,p.lives+1);}
    loadRoom(0);
    if(begin&&!c){mode('intro');say(...House.intro);}
    else card();
  }
  function card(){
    muteRadio();mode('card');audio.sting(g.c);say(g.cfg.start);
  }
  function checkpoint(){
    g.checkpoint=JSON.stringify({n:g.n,flags:g.flags,rescues:g.rescues,files:g.files,stops:g.stops,
      players:g.players,routeLog:g.routeLog});
  }
  function revive(repeat){
    if(g.mode!=='continue'||!g.campaign&&g.credits<1)return;
    if(!g.campaign)g.credits--;
    g.used++;
    if(repeat){
      const duo=g.players.length===2;Object.assign(g,JSON.parse(g.checkpoint));
      if(duo&&g.players.length===1)g.players.push(player(1));
      for(const p of g.players){p.lives=5;p.ammo=guns[p.gun].cap;p.power=1;}
      loadRoom(g.n);
    }else{
      for(const p of g.players){p.lives=5;p.ammo=guns[p.gun].cap;p.inv=3;p.power=1;p.load=0;}
      g.mode=g.resume.mode;g.t=g.resume.t;
    }
    audio.clip('bell');g.damage=0;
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
  // Rail control points stay in the clear aisle. Each path also has its own gaze track.
  function railFor(n,c,branch){
    const side=(branch?-1:1)*((n+c)%2?1:-1),boat=c===3&&n!==1;
    const knots=[
      [[-1.82,1.42,10.7],[-1.28,1.73,8.4],[.41,1.57,6.37]],
      [[1.86,1.73,10.9],[1.24,1.52,8.15],[-.47,1.49,6.38]],
      [[-1.66,1.25,10.6],[-.71,1.54,8.83],[.62,1.68,6.68]],
      [[.25,1.61,11],[1.51,1.49,8.74],[.8,1.66,6.51]],
      [[1.87,1.76,10.62],[.38,1.65,9.21],[-.61,1.38,6.59]],
      [[-1.48,1.16,10.84],[-1.73,1.25,8.16],[-.48,1.34,5.76]]
    ][n];
    const sidestep=[0,.44,-.53,.42,-.62,0][n]*side;
    const end=new V(sidestep,boat?1.22:1.56,4.3);
    const points=knots.map(([x,y,z])=>new V(x*side,boat?1.24:y,z));points.push(end);
    const gaze=[new V(side*[-4.8,5.4,-6,5,-4.8,-4.3][n],n===5?3.02:1.93,n===1?5.1:1.8),
      new V(side*(n===1?-3.06:2.24),n===3?2.84:1.23,-4),new V(0,n===5?1.76:1.12,-3.6)];
    const out=[end,new V(-side*.62,end.y,.5),new V(side*.67,end.y+.08,-3.31),new V(.12,end.y,-7.34)];
    return {path:new T.CatmullRomCurve3(points),gaze:new T.CatmullRomCurve3(gaze),out:new T.CatmullRomCurve3(out),
      duration:[3.34,3.44,2.9,3.2,3.18,3.58][n]+(boat?.66:0),end,side};
  }
  function loadRoom(n,attract=false){
    cast.clear();world.general.hide();g.n=n;g.labels=[];g.slow=0;g.damage=0;g.open=0;g.boss=null;
    const route=g.cfg.route[n],branch=!!(n===2?g.flags.saved:n===4&&g.flags.switched);
    const room=g.room=Array.isArray(route)?route[Number(branch)]:route;
    if(!attract){checkpoint();g.routeLog.push(room.kit);}
    world.build(g.c,room,n,branch);g.rail=railFor(n,g.c,branch);g.choice=[];g.event=null;
    g.queue=room.wave?room.wave.split(' / ').map(w=>w.split(' ')):[];
    g.wave=0;g.gap=0;g.shutter=0;g.boatTime=0;g.fade=0;
    mode('rail');pointCamera();
    if(!attract&&n>0)say(room.line);
    if(!attract&&n===2&&g.c===5&&branch)say(House.extra[2]);
    if(n===5)spawnBoss();
  }
  function pointCamera(){
    const {rail:r,t,mode:m}=g;if(!r)return;
    const move=m==='rail'||m==='attract',end=m==='exit',intro=m==='intro'||m==='card';
    const u=intro?0:move?smooth(t/r.duration):1;
    const pos=end?r.out.getPoint(smooth(t/2.6)):r.path.getPoint(u);
    const look=end?new V((r.exitX||0)*smooth(t/2.3),1.33,-10.4):r.gaze.getPoint(u);
    if(m==='boss'&&t<.8)pos.z-=.65*(1-smooth(t/.8));
    if(m==='over'||m==='report'){
      camera.position.copy(g.overPos);camera.position.y=Math.max(.43,g.overPos.y-1.23*smooth(t/2.6));
      camera.quaternion.copy(g.overRot);camera.rotateZ(-.41*smooth(t/2.6));camera.updateMatrixWorld();return;
    }
    if(world.boat&&!intro){
      pos.z-=1.09*smooth(g.boatTime/12)*(end?1-smooth(t/2.6):1);
      if(!options.calm){pos.y+=Math.sin(g.time*2.6)*.059;pos.x+=.083*Math.sin(g.time*1.6);}
    }else if(!options.calm&&(move||end))pos.y+=.032*Math.sin(t*13.82)*Math.sin(pi*(end?clamp(t/2.6):u));
    if(m==='dossier'){pos.z-=.65*smooth(t/.9);look.y=1.84;}
    if(m==='ted'){pos.z-=1.81*smooth(t/2.33);look.y=1.11;}
    camera.position.copy(pos);camera.lookAt(look);
    if(!options.calm&&active())camera.rotateZ(.012*g.damage*Math.sin(g.time*41));
    camera.updateMatrixWorld();
    g.fade=end?smooth((t-2.12)/.46):m==='rail'?1-smooth(t/.42):0;
  }
  const pi=Math.PI;
  function spawn(id,i,total,mini=false){
    const a=make(id);a.slot=i;a.wait=i*.44;a.age=-a.wait;a.mini=mini;
    a.duration=a.spec.time*(g.players.length===2?.93:1);
    a.hp=a.spec.hp*(g.players.length===2?1.27:1);
    a.lane=(total===1?0:total===2?[-1,1][i]:[-1,1,0][i])*(g.wave%2?1:-1);
    if(g.n===1&&a.lane<0)a.lane=0;
    a.root.visible=false;a.shadow.visible=false;
    a.target=(i+g.wave+g.n)%g.players.length;
    return a;
  }
  function nextWave(){
    const ids=g.queue.shift();g.wave++;
    ids.forEach((id,i)=>spawn(id,i,ids.length));audio.clip('door',.45);
  }
  function spawnBoss(){
    const data=g.cfg.boss;
    const a=g.boss=make(data.model,'enemy',data);a.phase=0;a.total=0;
    a.max=[66,78,87,96,114,147][g.c]*(g.players.length===2?1.54:1);
    a.hp=a.max;a.root.position.set(0,0,-4.54);a.strikes=0;
    pose(a,g.time);
  }
  function item(id,x,y,z,text){
    const a=make(id,'item');a.root.position.set(x,y,z);a.text=text;pose(a,g.time);return a;
  }
  function enter(){
    g.open=1.3;
    if(g.n===5){
      mode('dossier');audio.sting(g.c+4);say(g.cfg.boss.taunt);if(g.c===0)say(House.extra[4]);return;
    }
    mode('live');const {n,c,cfg}=g;
    if(n===1){
      const person=make(['service','repair','cold','security','lab','foreman'][c],'civil');
      const lock=['cage','door'].includes(cfg.event);
      person.root.position.set(-2.36,0,-1.49);pose(person,g.time);
      g.event={type:'save',left:10.5,person,lock,done:false};
      if(lock)item('lock',-.94,1.11,-.47,'Schloss');
      if(cfg.event==='rail'||lock){
        const rail=world.group(person.root);person.rail=rail;
        for(const s of [-1,1])world.mesh(rail,'box',0x797e78,s*.5,.88,.48,.071,lock?2.73:1.72,.081);
        for(const y of (lock?[.56,1.17,2.11]:[.68,1.34]))world.mesh(rail,'box',0xd59639,0,y,.48,1.17,.064,.09);
      }
      say(cfg.help);
    }
    if(n===3){g.event={type:'switch',left:7.7,done:false};item('switch',2.35,1.56,-.71,cfg.switch);}
    if(n===4&&g.flags.switched)item('file',-2.21,1.35,-.31,'Akte 0'+(c+1));
    if(n===2&&g.flags.saved||n===4&&g.flags.switched||n===0&&c===0){
      const box=item('crate',2.14,.72,-.42,'');box.gun=n===0?1:cfg.weapon;box.text=guns[box.gun].name;
    }
    if(n===0&&c===0)say(House.extra[1]);
    if(n===4&&c===5)say(House.extra[3]);
    nextWave();
  }
  function resolve(ok,p=g.players.find(p=>p.lives)){
    const e=g.event;if(!e||e.done)return;e.done=true;e.ok=ok;
    const saving=e.type==='save',cfg=g.cfg;
    if(saving){
      g.flags.saved=ok;
      if(ok){
        g.rescues++;
        for(const q of g.players)if(q.lives)q.lives=Math.min(5,q.lives+1);
        notify(cfg.rescue+' gerettet  +1500',2.4);
      }else notify('Rettung gescheitert');
      say(ok?cfg.saved:cfg.lost);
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
    let x=lane*(4.28-3.36*v),y=0,z=-8.29+9.83*v;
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
    if(['vend','pulse','knife'].includes(motion))z=-8.29+6.9*v;
    if(motion==='chop')z+=Math.max(0,u-.72)*1.22;
    if(world.boat)z-=.78*v;
    if(g.event?.type==='save'&&!g.event.done)x=Math.max(x,-.56);
    a.root.position.set(x,y,z);
    if(motion!=='spin')a.root.rotation.y=Math.atan2(-x,camera.position.z-z);
    a.wind=smooth((u-.68)/.32);
    if(!a.retreat&&u>.71&&!a.warn){a.warn=true;audio.tone(a.spec.pitch*3,.29,.108,'triangle',1.87);}
    pose(a,g.time,a.wind);
    if(u>=1&&!a.retreat){
      if(['vend','pulse','knife'].includes(motion))projectile(a,motion==='knife'?'knife':'acid',0);
      else hurt(a.target);
      a.retreat=.74;a.warn=false;
    }
  }
  function projectile(from,id,x){
    const a=make(id,'hazard');
    a.origin=from.root.position.clone().add(new V(x,from.boss?1.82:1.34,1.02));
    a.origin.x=clamp(a.origin.x,-2,2);a.root.position.copy(a.origin);
    a.duration=from.boss?2.46:2.16;a.target=from.target||0;
    pose(a,g.time);audio.clip('slide',.36);
  }
  function missile(a,dt){
    a.age+=dt;const f=clamp(a.age/a.duration);
    a.root.position.lerpVectors(a.origin,new V(a.origin.x*.23,1.16,camera.position.z-1.24),f);
    a.root.position.y+=.52*Math.sin(f*pi);
    pose(a,g.time);
    if(f>=1){remove(a);hurt(a.target);}
  }
  function bossCycle(a){
    const phase=a.boss.phases[a.phase];a.move=phase.move;a.age=0;a.fired=false;
    a.interrupted=false;a.warn=false;a.charge=0;a.target=a.strikes++%g.players.length;
    a.duration=[5.7,5.1,4.65][a.phase]+(a.move==='shell'?.65:0);
    a.shield=a.move==='shell'?3:a.move==='meltdown'?2:0;
    a.required=[5,7,9][a.phase]*(g.players.length>1?1.3:1);
  }
  function bossAI(a,dt){
    a.age+=dt;const u=clamp(a.age/a.duration),m=a.move;
    const rush=m==='rush',sweep=m==='sweep',dive=m==='dive';
    const x=Math.sin(a.age*(sweep?1.85:.98))*(sweep?1.36:rush?.24:.59);
    const y=dive?-1.56*Math.max(0,Math.sin(pi*u*2)):m==='pack'?.45*Math.sin(pi*u):0;
    a.wind=smooth((u-.42)/.51);
    a.root.position.set(x,y,-4.23+(rush?3.39:1.27)*a.wind);
    a.root.rotation.y=-x*.149;pose(a,g.time,a.wind);
    if(u>.22&&!a.fired){
      a.fired=true;
      if(['escort','brood','pack'].includes(m)){
        if(!actors.some(b=>b!==a&&b.role==='enemy'))
          for(let i=0;i<2;i++)spawn(m==='escort'?'fly':m==='pack'?'rat':'bun',i,2,true);
      }
      if(['saw','hail','volley','meltdown'].includes(m)){
        const id={saw:'blade',hail:'hail',volley:'knife',meltdown:'acid'}[m];
        for(const offset of (m==='hail'?[-1.65,0,1.65]:[-1.44,1.44]))projectile(a,id,offset);
      }
    }
    if(u>.4&&!a.warn){a.warn=true;audio.tone(247,.57,.12,'sawtooth',1.8);}
    if(u>=1){
      if(!a.interrupted)hurt(a.target);
      bossCycle(a);
    }
  }
  function eliminate(a,p,point){
    world.residue.smoke(point,1);burst(point,0xff783b,17);a.dead=true;a.fall=.39;
    if(a.role==='enemy')p.score+=a.boss?5000:230+25*g.c;
    if(a.boss){
      g.boss=null;
      for(const other of actors.slice())if(other!==a)remove(other);
      mode('after');audio.sting(g.c,true);muteRadio();say(g.cfg.boss.after);
    }
  }
  function hitBoss(a,p,damage,zone,point){
    const weak=zone==='weak',mul=weak?1.4:.33;
    if(a.shield>0){
      if(weak)a.shield--;
      audio.clip('clink');return;
    }
    if(a.warn&&!a.interrupted&&weak){
      a.charge+=damage;
      if(a.charge>=a.required){a.interrupted=true;p.score+=300;notify('Angriff gestoppt!  +300',1.26);audio.clip('crack');}
    }
    const limit=a.max*(2-a.phase)/3;
    a.hp=Math.max(limit,a.hp-damage*mul);
    if(a.hp<=0)eliminate(a,p,point);
    else if(a.hp<=limit){
      a.phase++;bossCycle(a);audio.sting(a.phase+g.c);
      notify('Phase 0'+(a.phase+1)+'  ·  '+a.boss.phases[a.phase].label,1.9);
      for(const o of actors.slice())if(o!==a)remove(o);
    }
  }
  function intersect(x,y){
    mouse.set(x*2-1,1-y*2);ray.setFromCamera(world.curve(mouse),camera);
    let nearest=null;
    for(const a of actors){
      if(a.dead||a.escape||!a.root.visible)continue;
      const hits=ray.intersectObjects(a.zones,false);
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
      if(a.id==='file'){
        g.files.push(g.c);notify(g.cfg.file,4.8);audio.clip('paper');p.score+=1250;
      }else if(a.id==='crate'){
        p.gun=a.gun;p.ammo=guns[p.gun].cap;p.load=0;audio.clip('keys');notify(guns[p.gun].name+' erhalten');
      }else if(a.id==='lock'){g.event.lock=false;g.event.person.rail.visible=false;notify('Offen! Jetzt Deckung geben.');}
      else resolve(true,p);
      remove(a);burst(point,0xffdb5a);return;
    }
    const crit=a.boss?zone==='weak':zone===a.spec.weak;
    a.hurt=.14;burst(point,crit?0xffd862:0xff4f2d,crit?8:4);
    if(!hit){
      p.combo++;p.top=Math.max(p.combo,p.top);p.hit=.19;p.crit=crit;
      const points=(crit?110:60)*Math.min(5,1+Math.floor(p.combo/5));
      p.score+=points;
      g.labels.push({x:p.x,y:p.y,points,life:.54,color:crit?'#ffdf64':p.color});
    }
    if(a.role==='hazard'){remove(a);p.score+=120;return;}
    if(a.boss){hitBoss(a,p,w.damage,zone,point);return;}
    const armor=['guard','armor','vendor','bot'].includes(a.id);
    a.hp-=w.damage*(crit?2.5:armor?.54:1);
    if(a.hp<=0)eliminate(a,p,point);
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
      if(h){award(p,h,w,hit);if(h.object.userData.actor.role!=='civil')hit=true;}
      else if(!i){
        const wall=ray.intersectObjects(world.walls,false)[0];if(wall){burst(wall.point,0xffd37c,5);world.residue.smoke(wall.point,1);}
      }
    }
    if(hit)p.hits++;else p.combo=0;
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
          a.run+=dt;a.root.position.x-=dt*1.5;
          a.root.position.y=a.escape<0?-a.run*1.93:0;
          if(a.run>1.08){remove(a);continue;}
        }else{
          if(g.cfg.event==='rail'){
            a.root.position.y=-.32+.074*Math.sin(g.time*5);
            a.rail.rotation.z=-.22-.42*(1-g.event.left/10.5);
          }else if(g.cfg.event==='chase')a.root.position.z=-1.49-4.4*(1-smooth(g.t/3));
          else if(g.cfg.event==='guard')a.root.position.x=-2.04+.36*Math.sin(g.t*1.47);
        }
        pose(a,g.time);
      }else if(a.role==='item')pose(a,g.time);
      else if(a.role==='hazard')missile(a,dt);
      else if(a.boss)bossAI(a,dt);
      else enemy(a,dt);
      if(g.mode==='continue'||g.mode==='over')break;
    }
  }
  function live(dt){
    const real=dt;dt*=g.slow>0?.29:1;g.boatTime+=dt;
    moveActors(dt);if(!active())return;
    const foes=actors.some(a=>a.role==='enemy'&&!a.dead);
    const e=g.event;
    if(e&&!e.done){
      e.left-=dt;
      if(e.left<=0)resolve(false);
      else if(e.type==='save'&&!e.lock&&!foes)resolve(true);
    }
    if(!foes){
      g.gap+=real;
      if(g.queue.length&&g.gap>.93){g.gap=0;nextWave();}
      else if(!g.queue.length&&(!e||e.done)&&g.gap>.63){
        for(const a of actors.slice())if(a.role==='hazard')remove(a);
        mode('clear');
      }
    }else g.gap=0;
  }
  function nextAttract(){
    const shots=[[0,1],[1,0],[2,5],[3,2],[4,4],[5,5]];
    const [c,n]=shots[g.demo];g.c=c;g.cfg=chapters[c];g.flags={switched:true,saved:true};loadRoom(n,true);
    mode('attract');g.open=1.33;g.previewShot=false;
    if(!g.boss)nextWave();
  }
  function skip(){
    if(g.paused)return;
    if(g.mode==='intro')card();
    else if(g.mode==='card'){muteRadio();mode('rail');g.shutter=1;say(g.room.line);}
    else if(g.mode==='dossier'){muteRadio();mode('boss');bossCycle(g.boss);}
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
      if(t>=g.rail.duration)enter();
    }
    if(m==='dossier'){
      pose(g.boss,g.time*.32);
      if(t>=4.6)skip();
    }
    if(m==='live'||m==='boss')live(dt);
    if(m==='clear'){
      moveActors(dt);
      if(t>(actors.some(a=>a.role==='item')?2.35:1.2)){
        for(const a of actors.slice())remove(a);
        if(g.event){
          const dir=g.event.ok?1:-1;
          g.rail.exitX=dir*4.36;
          g.rail.out.points[2].x=dir*1.33;
          g.rail.out.points[3].set(dir*2.61,g.rail.end.y,-6.91);
        }
        mode('exit');
      }
    }
    if(m==='exit'&&t>=2.6)loadRoom(g.n+1);
    if(m==='after'){
      moveActors(dt);
      if(t>1.5&&quiet){
        if(g.c===4){mode('ted');say(House.extra[0]);audio.clip('mew');}
        else if(g.c===5){
          g.ended=true;g.ending=g.rescues>=5&&g.files.length===6&&g.stops===6?2:g.rescues>=3?1:0;
          mode('ending');say(...House.endings[g.ending].slice(1),...House.pizza);
        }else chapter(g.c+1);
      }
    }
    if(m==='ted'||m==='ending'){
      world.general.update({x:0,y:0,z:m==='ted'?-4.5+3.8*smooth(t/2.48):-.36,yaw:0,film:true,
        walk:t<2?1:0,phase:t*8,wave:.6},g.time,{},g.line?.startsWith('T'));
      if(quiet&&t>3.22){if(m==='ted')chapter(5);else done();}
    }
    if(m==='over'&&t>2.72){mode('report');return;}
    world.tick(dt,g.time,g.open,g.n===5||g.c===5);
    audio.tick(dt,g.c,m==='boss',m==='rail'||m==='exit',world.boat);
  }
  function report(){
    const sum=name=>g.players.reduce((s,p)=>s+p[name],0);
    const accuracy=Math.round(100*sum('hits')/Math.max(1,sum('shots'))),combo=Math.max(...g.players.map(p=>p.top));
    const rank=clamp(Math.floor(accuracy/33)+Number(g.rescues>=3)+Number(g.ended)+Number(combo>=18)-Math.min(2,g.used),0,g.ended?4:3);
    return {accuracy,combo,grade:'DCBAS'[rank],score:sum('score')};
  }
  return Object.assign(g,{start,home,join,revive,done,pause,skip,tick,fire,reload,special,intersect,report,railFor});
};
