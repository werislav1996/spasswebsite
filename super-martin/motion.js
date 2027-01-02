/* Laufzeit der Futtertour. Alle Timer zählen nur Simulationszeit. */
(function(root){
  'use strict';
  const {Tour:T}=root.SM;
  const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)), mid=p=>p.x+p.w/2;
  const touches=(p,q)=>p.x<q.x+q.w&&p.x+p.w>q.x&&p.y<q.y+q.h&&p.y+p.h>q.y;
  const inside=(p,z)=>mid(p)>=z.x&&mid(p)<z.end;
  const moveTowards=(a,b,d)=>a+clamp(b-a,-d,d);
  T.powerName=p=>p.off>0?'Feierabend':p.form?T.powers[p.form][0]:null;
  T.power=(g,type,swap=false)=>{
    const s=g.state,p=s.player;
    if(!T.powers[type])return false;
    const prior=p.form||(p.power===2?'chili':p.power?'burger':null);
    if(type==='off'){p.off=12;p.star=Math.max(p.star,12);}
    else {
      if(prior&&(!s.reserve||swap))s.reserve=prior;
      p.form=type;p.power=2;
    }
    const [name,color,hint]=T.powers[type];
    p.powerAt=s.time;p.powerKind=type;
    if(!swap)g.protect(.78,'Anzug');
    g.resizePlayer();g.burst(mid(p),p.y+31,color,19);g.say(name.toUpperCase()+' · '+hint,2.8);
    if(!swap)g.reward(mid(p),p.y,500);
    g.emit('suit',{suit:type});
    return true;
  };
  T.use=(g,input)=>{
    const s=g.state,p=s.player;
    if(input.reservePressed&&s.reserve&&s.reserve!==p.form){
      const type=s.reserve;s.reserve=null;T.power(g,type,true);
    }
    if(p.carry&&input.actionPressed){
      const a=p.carry;p.carry=null;p.throwAt=s.time;
      Object.assign(a,{vx:p.facing*454,vy:-187,launched:true});g.emit('shellKick');
      return true;
    }
    if(input.actionPressed&&!p.mounted){
      if(p.form==='ghost'&&!(p.phaseCooldown>0)){
        p.phase=1.32;p.phaseCooldown=1.85;g.emit('warp');return true;
      }
      if(p.form==='ice'&&g._fireCooldown<=0){
        s.projectiles.push({x:mid(p)+p.facing*24,y:p.y+p.h-36,r:11,vx:p.facing*451,vy:0,owner:'player',kind:'ice',age:0,life:2,alive:true});
        g._fireCooldown=.32;g.emit('shoot');return true;
      }
    }
    return false;
  };
  T.sheltered=(z,x,y)=>{
    const a=z.shelter;
    return !!a&&x>=a.x&&x<a.x+a.w&&y>=a.y+a.h;
  };
  T.before=(g,input,dt)=>{
    const s=g.state,p=s.player;
    p.holdJump=!!input.jump;
    for(const key of ['off','phase','phaseCooldown','flap','surprise','wipe'])p[key]=Math.max(0,(p[key]||0)-dt);
    p.idle=p.grounded&&!input.left&&!input.right&&!input.down&&!input.action?(p.idle||0)+dt:0;
    p.runTime=Math.abs(p.vx)>252?(p.runTime||0)+(p.grounded?dt:0):0;
    if(p.runTime>3.4){p.wipe=.66;p.runTime=0;}
    if(!s.tour)return;
    if(p.grounded)p.flapped=false;
    if(p.phase<=0&&s.platforms.some(a=>a.type==='veil'&&touches(p,a)))p.phase=.08;
    for(const a of s.rails){
      const ox=a.x,oy=a.y;
      if(a.type==='metal'){
        const target=p.form==='magnet'&&Math.abs(mid(p)-mid(a))<350?mid(p)+p.vx*.23-a.w/2:a.baseX;
        a.x=moveTowards(a.x,clamp(target,a.baseX,a.baseX+a.dx),dt*430);
        if(p.support===a)a.x=clamp(ox+p.vx*dt,a.baseX,a.baseX+a.dx);
      }else if(a.type==='van'||a.type==='drum'){
        if(p.support===a&&!a.depart)a.depart=s.time+.28;
        if(a.depart&&s.time>a.depart){
          a.x=Math.min(a.baseX+a.dx,a.x+dt*(a.type==='van'?222:176));
          if(a.x>=a.baseX+a.dx&&p.support!==a&&p.x<a.baseX+260){a.depart=0;a.x=a.baseX;}
        }
      }else{
        const t=Math.sin(s.time*a.rate+a.phase);
        a.x=a.baseX+t*a.dx;a.y=a.baseY+t*a.dy;
      }
      if(p.support===a&&p.grounded){if(a.type!=='metal')p.x+=a.x-ox;p.y+=a.y-oy;}
    }
    const wasWet=p.water;
    p.water=false;p.current=0;p.jet=0;p.updraft=0;p.ice=false;p.gravity=1;s.dark=false;
    for(const z of s.zones){
      if(z.kind==='tide')z.value=406-42*(1-Math.cos((s.time-(s.boss.arrivedAt||s.time))*.94))-15*(3-s.boss.hp);
      if(z.kind==='frost')z.on=s.boss.phase==='snow'&&!s.projectiles.some(q=>q.returning);
      if(!inside(p,z))continue;
      if(z.kind==='dark')s.dark=true;
      if(z.kind==='gravity')p.gravity=z.value;
      if(z.kind==='ice'||z.on)p.ice=true;
      if(z.kind==='water'||z.kind==='tide'){
        const surface=z.kind==='tide'?z.value:z.y;
        if(p.y+p.h>surface+15){
          p.water=true;p.surface=surface;
          p.current=z.kind==='water'&&!T.sheltered(z,mid(p),p.y)?z.value:0;
        }
      }
      if(z.kind==='updraft'&&p.y+p.h>z.y&&!input.down)p.updraft=z.value;
      if(z.kind==='current'&&p.water&&p.y+p.h/2>=z.y)p.current=z.value;
      if(z.kind==='jet'&&p.water&&!input.down)p.jet=z.value;
      if(z.kind==='beam'&&p.y<z.value&&p.y+p.h>z.value-31)g.hurt(z.x,'Der Strahl hat dich getroffen.');
    }
    // Am Rand die Schwimmbewegung in einen kurzen Ausstieg überführen.
    // In der Beckenmitte bleibt das Auftauchen flach und kontrollierbar.
    if(wasWet&&!p.water&&input.jump&&p.vy<0&&s.platforms.some(a=>
      (a.type==='pier'&&mid(p)>a.x-100&&mid(p)<a.x+a.w+100)||
      (a.type==='rim'&&Math.abs(a.y-p.surface)<12&&
       (input.right&&a.x>=mid(p)&&a.x-mid(p)<96||input.left&&a.x+a.w<=mid(p)&&mid(p)-a.x-a.w<96)))){
      p.vy=Math.min(p.vy,-415);
    }
    if(!!wasWet!==p.water&&Math.abs(p.vy)>75)g.burst(mid(p),p.surface,'#b9faff',7);
    for(const a of s.traps){
      const t=(s.time+a.offset)%3.8;
      a.warn=t>1.96&&t<3;a.live=t>=3&&t<3.59;
      a.height=a.kind==='bolt'?445:Math.sin(Math.PI*clamp((t-3)/.59,0,1))*119;
      if(a.live&&touches(p,{x:a.x,y:444-a.height,w:a.w,h:a.height+3}))g.hurt(a.x,a.kind==='bolt'?'Ein Blitz hat dich getroffen.':'Die Falle hat dich erwischt.');
    }
    for(const a of s.crates){
      if(a.gone)continue;
      if(a===p.carry){a.x=mid(p)-22+p.facing*19;a.y=p.y-39;continue;}
      if(!p.carry&&input.downPressed&&!s.nearSwitch&&!a.launched&&Math.abs(mid(p)-mid(a))<76&&Math.abs(p.y+p.h-a.y-a.h)<70){
        p.carry=a;g.emit('block');continue;
      }
      a.vy+=dt*1250;g.moveBody(a,dt);
      if(a.launched){
        for(const e of s.enemies)if(e.alive&&touches(a,e)){g.killEnemy(e,'shellHit',500);a.gone=true;}
        if(a.grounded||!a.vx)a.gone=true;
        if(a.gone)g.burst(mid(a),a.y,'#ffa256');
      }
    }
    if(p.form==='magnet'){
      for(const a of s.coinsList)if(!a.collected&&Math.hypot(a.x-mid(p),a.y-p.y-40)<238){
        a.x=moveTowards(a.x,mid(p),dt*510);a.y=moveTowards(a.y,p.y+40,dt*510);
      }
    }
    for(const a of s.lines)if(!a.said&&p.x>a.x){
      a.said=true;s.voice=a.who;g.say((a.who==='diana'?'Diana':'Lara')+' · '+a.text,3.4);
    }
    const chase=s.chase;
    if(chase&&!chase.done&&p.x>chase.start&&p.x<chase.end){
      if(chase.x==null){chase.x=p.x-390;g.emit('bossWarn');}
      chase.x=Math.max(chase.x+chase.speed*dt,p.x-550);
      if(chase.kind==='collapse'||chase.kind==='copier'){
        for(const a of s.platforms)if(a.type==='ground'&&a.x<chase.x){
          const limit=a.x+a.w;a.x=Math.min(limit,chase.x);a.w=limit-a.x;
        }
      }
      if(p.x<chase.x)g.die(chase.kind==='snow'?'Von der Lawine erwischt!':'Die Verfolgung war zu schnell!');
    }else if(chase&&p.x>=chase.end)chase.done=true;
  };
  T.jump=(g,input,dt)=>{
    const s=g.state,p=s.player;
    const rope=s.ropes.find(a=>Math.abs(mid(p)-a.x)<33&&p.y+p.h>=a.top&&p.y<a.bottom&&p.y+p.h<=a.bottom+38);
    const wall=p.form==='cat'&&s.platforms.find(a=>a.type==='scratch'&&p.y+p.h>a.y&&p.y<a.y+a.h&&
      ((input.right&&Math.abs(p.x+p.w-a.x)<8)||(input.left&&Math.abs(p.x-a.x-a.w)<8)));
    p.climb=(rope||wall)&&input.jump&&!p.water;
    if(p.climb){
      p.vy=-271;p.grounded=false;p.jumpBuffer=p.coyote=0;p.support=null;
      if(rope&&!input.left&&!input.right)p.vx=(rope.x-mid(p))*6;
      return;
    }
    p.dive=input.down&&s.boss?.kind==='captain'&&s.boss.active;
    if(p.water){
      p.vy=moveTowards(p.vy,input.down?211:input.jump?-240:87,dt*1160);
      if(input.jumpPressed){p.vy=-287;g.emit('jump');}
      if(p.jet)p.vy=-p.jet;
      p.jumpBuffer=p.coyote=0;p.gliding=false;return;
    }
    if(p.updraft){
      p.vy=moveTowards(p.vy,-p.updraft,dt*2950);
      p.jumpBuffer=p.coyote=0;p.grounded=false;p.support=null;return;
    }
    const takeoff=p.grounded||p.coyote>0;
    if(input.jumpPressed&&!takeoff&&p.mounted&&!p.flapped){
      p.flapped=true;p.flap=.41;p.vy=-525;p.jumpBuffer=0;g.emit('mount');
    }
    if(p.jumpBuffer>0&&p.coyote>0){
      const speed=clamp((Math.abs(p.vx)-170)/140,0,1);
      p.vy=-(p.mounted?753:669+speed*46);p.grounded=false;p.jumpBuffer=p.coyote=0;
      p.jumpedAt=s.time;p.support=null;g.emit('jump');
    }
    if(!input.jump&&p.vy<-247)p.vy+=dt*3260;
    p.gliding=p.form==='glide'&&input.jump&&p.vy>0;
    p.vy=Math.min(p.gliding?106:865,p.vy+1450*dt*p.gravity);
    if(p.y< -4&&!s.checkpoints.some(a=>a.floor!=null)&&p.vy<0)p.vy=0;
  };
  T.land=(g,was,impact)=>{
    const s=g.state,p=s.player,b=p.support;
    if(!was&&b&&impact>100){
      if(p.x+p.w-b.x<13||b.x+b.w-p.x<13){p.surprise=.69;g.popup(mid(p),p.y-16,'Uff!');}
      if(b.type==='cap'||b.type==='spring'||(b.type==='paw'&&p.mounted)){
        p.vy=b.type==='paw'?-856:b.type==='spring'?-840:p.holdJump?-946:-641;p.grounded=false;p.support=null;
        b.bounce=s.time;g.emit('bump');g.burst(mid(p),p.y+p.h,'#9affde',7);
        if(b.type==='paw'&&!b.paid){b.paid=true;g.coin(8);}
      }
    }
  };
  // Auch der kleine Martin greift nach Dosen knapp über seiner Mütze.
  T.reaches=(p,a)=>touches(p,a)||(!p.power&&touches({...p,y:p.y-19,h:p.h+19},a));
  T.after=(g,input)=>{
    const s=g.state,p=s.player;
    for(const a of s.medals)if(a!==s.tin&&!a.collected&&T.reaches(p,a)){
      a.collected=true;g.reward(a.x,a.y,1500,'GOLDDOSE');g.emit('bonus');g.burst(a.x,a.y,'#ffdf55');
    }
    if(!s.room&&s.cellar&&!s.cellarUsed&&!p.power&&!p.mounted&&p.grounded&&
       p.y+p.h===444&&Math.abs(mid(p)-s.cellar)<39&&input.downPressed){
      enter(g,'cellar');return true;
    }
    if(s.hatch?.open&&Math.abs(mid(p)-s.hatch.x)<54&&p.grounded&&input.downPressed){
      enter(g);return true;
    }
    if(s.room)return roomAction(g,input);
    if(s.checkpoints.some(cp=>cp.floor!=null)){
      s.cameraY=Math.min(0,Math.round(p.y-257));
      if(s.checkpoint&&p.y>s.checkpoints[s.checkpoint-1].floor+435)g.die('Eine Etage zu tief!');
    }
    if(s.mount){
      s.mount.alert=s.enemies.some(e=>e.alive&&Math.abs(e.x-s.mount.x)<192);
      if(!p.mounted&&s.mount.available&&g._mountCooldown<=0&&input.dismountPressed){
        s.mount.x=p.x;s.mount.y=p.y-10;s.mount.vy=0;g.mountPlayer();
      }
    }
    return false;
  };
  // Nur stabile Daten speichern. Bewegliche Objekte, Gegner und Bosszustand
  // stammen aus dem Streckenbuch. Die Fluchtfahne setzt den Boss-Sieg voraus.
  T.saveFlag=s=>{
    const cp=s.checkpoints[s.checkpoint-1];
    return {id:s.id,coinLayout:2,flag:cp.id,gift:cp.gift,reserve:cp.reserve,score:s.score,time:s.time,
      coins:s.coins,lives:s.lives,secretUsed:s.secretUsed,medals:s.medals.map(a=>a.collected),
      taken:s.coinsList.flatMap((a,i)=>a.collected?[i]:[])};
  };
  const oldArcCount={
    '1-4':21,'1-5':14,'1-6':21,'2-4':21,'2-6':21,'3-6':14,'4-3':28,'4-4':14,'4-S':7,
    '5-1':21,'5-4':7,'5-5':7,'5-6':21,'6-2':21,'6-5':21,'6-6':7,'7-2':21,'7-3':14,
    '7-5':21,'7-6':21,'8-1':14,'8-2':21,'8-3':28,'8-4':21,'8-5':14,'8-6':35,'9-2':35,'9-4':28
  };
  T.loadFlag=(g,data)=>{
    const s=g.state,cp=s.checkpoints.find(a=>a.id===data?.flag);
    if(!cp||data.id!==s.id||!Array.isArray(data.medals)||!Array.isArray(data.taken))return false;
    for(const key of ['score','time','coins'])if(!Number.isFinite(data[key])||data[key]<0)return false;
    s.checkpoint=s.checkpoints.indexOf(cp)+1;s.checkpointX=cp.spawn;s.checkpointId=cp.id;
    s.checkpoints.slice(0,s.checkpoint).forEach(a=>a.active=true);
    if(data.gift){
      cp.gift={form:Object.hasOwn(T.powers,data.gift.form)?data.gift.form:null,
        power:data.gift.power===2?2:1,mounted:!!(s.mount&&data.gift.mounted)};
      cp.reserve=Object.hasOwn(T.powers,data.reserve)?data.reserve:null;
    }
    if(Number.isSafeInteger(data.lives)&&data.lives>0)s.lives=data.lives;
    s.mode='dead';s.time=data.time;s.coins=s.totalCoins=data.coins;
    s.score=data.score;s.secretUsed=!!data.secretUsed;
    s.medals.forEach((a,i)=>a.collected=data.medals[i]===true);
    // Vor der freien Platzierung standen die automatischen Münzbögen am Listenanfang.
    const taken=new Set(data.taken);
    if(data.coinLayout!==2){
      // Geheimtor und Keller werden in T.prepare hinter den Streckenmünzen angehängt.
      const prefix=oldArcCount[s.id]||0;
      const suffix={'1-4':[4,7],'5-1':[3,3],'5-4':[0,4],'6-2':[0,5],'8-1':[0,4]}[s.id];
      taken.clear();
      for(const index of data.taken){
        if(!Number.isInteger(index)||index<prefix)continue;
        const i=index-prefix;
        taken.add(suffix&&i>=suffix[0]?i+suffix[1]:i);
      }
    }
    s.coinsList.forEach((a,i)=>a.collected=taken.has(i));
    g.retry();return true;
  };
  T.restore=(g,fresh)=>{
    const s=g.state,p=s.player,cp=s.checkpoints[s.checkpoint-1];
    if(cp?.gift)Object.assign(p,cp.gift);
    s.reserve=cp?.reserve||null;g.resizePlayer();
    if(s.mount&&p.mounted)s.mount.available=false;
    if(!s.tour)return;
    s.escape=false;s.sections=fresh.sections;
    for(const k of ['rails','platforms','traps','crates','chase','zones','enemies','mount','lines','hatch','blocks','pickups'])s[k]=fresh[k];
    p.y=(cp?(cp.floor??444):(s.startFloor??444))-p.h;s.cameraY=Math.min(0,p.y-257);
    // Nach einem Sturz darf ein verlorener Anzug keinen Pflichtweg sperren.
    if(!p.form){
      const rescue=s.pickups.findLast(a=>a.x<s.checkpointX&&['ghost','glide','magnet'].includes(a.type));
      if(rescue&&!cp?.reserve){rescue.x=s.checkpointX+45;rescue.y=410;}
    }
    if(s.mount){s.mount.x=p.x+79;s.mount.y=p.y+p.h-72;s.mount.available=!p.mounted;}
    g.resizePlayer();
    for(const a of s.pickups)if(a.x<s.checkpointX-60)a.collected=true;
    for(const a of s.lines)if(a.x<s.checkpointX-100)a.said=true;
    if(cp?.escape){
      Object.assign(s.boss,{hp:0,phase:'defeated',defeatedAt:s.time-1});
      s.goalFlag.active=true;
      T.escape(s);
    }
    if(s.chase&&s.checkpointX>s.chase.start)s.chase.start=s.checkpointX+90;
  };
  T.retryRoom=g=>{
    const {time,deaths,room,lives}=g.state;
    g.state=g.outside;
    Object.assign(g.state,{time,deaths});
    if(lives!=null)g.state.lives=Math.min(g.state.lives-1,lives);
    g._mountCooldown=0;g._fireCooldown=0;enter(g,room);
  };
  function enter(g,kind=g.state.hatch.power){
    const s=g.outside=g.state;
    const player=g.newPlayer(102);
    const room=g.state={...s,room:kind,player,contact:null,cameraX:0,cameraY:0,worldWidth:960,section:0,
      sections:[{x:0,theme:'vault',name:'Laras Abstellkammer'}],boss:null,goalFlag:{x:2000},exit:{x:2100},princess:null,
      belts:[],presses:[],winds:[],rails:[],traps:[],pipes:[],signs:[],checkpoints:[],enemies:[],pickups:[],medals:[],tin:null,
      coinsList:[],particles:[],projectiles:[],lines:[],blocks:[],zones:[],ropes:[],switches:[],crates:[],mount:null,
      platforms:[{x:0,y:444,w:960,h:130,type:'ground'}],hatch:null,chase:null,nearSwitch:null,warpTime:.35,reserve:null};
    const hints={
      burger:'Stoss die goldene Kiste von unten an.',ice:'Friere den Wächter ein. Lande auf ihm.',
      magnet:'Zieh alle sechs Münzen an.',chili:'Triff den Zünder rechts mit einer Chili.',
      cat:'Klettere an der Rinde hoch.',glide:'Gleite durch den Ring.',ghost:'Gehe durch das Siegel.',
      off:'Erreiche den Knopf vor Feierabend.',joshi:'Lande mit Joshi auf der Pfote.'
    };
    if(kind==='cellar'){
      room.task='Münzkeller · Mit ↓ an einer Tür zurück.';
      room.sections[0].name='Münzkeller';
      for(let i=0;i<15;i++){
        room.coinsList.push({x:218+37*i,y:394-Math.round(116*Math.abs(Math.sin(i*Math.PI/7))),collected:false});
      }
      for(const x of [310,568])room.blocks.push({x,y:263,w:44,h:44,content:'coin',type:'question',bump:0});
      room.pickups.push({x:466,y:410,w:34,h:34,vx:0,vy:0,type:'prize',collected:false});
      g.say(room.task,2.5);g.emit('warp');g.downHeld=true;return;
    }
    if(kind==='joshi'){
      room.mount={x:231,y:372,w:70,h:72,available:true,anim:0};
      room.platforms.push({x:513,y:344,w:172,h:21,type:'paw',oneWay:true});
    }else {
      T.power(g,kind);
      room.score=s.score;
      room.currentPowerName=T.powers[kind][0];
    }
    if(kind==='burger')room.blocks.push({x:461,y:254,w:53,h:53,content:'coin',type:'question',bump:0});
    if(kind==='cat'||kind==='ghost')room.platforms.push({x:468,y:171,w:103,h:273,type:kind==='cat'?'scratch':'veil'});
    if(kind==='magnet')for(let i=0;i<6;i++)room.coinsList.push({x:305+i*74,y:221-i%2*34,collected:false});
    if(kind==='ice')room.enemies.push({x:512,y:406,w:43,h:38,originX:512,vx:-33,vy:0,patrol:50,kind:'walker',alive:true,anim:0,kickGrace:0});
    room.task=hints[kind];g.say('Lara · '+room.task,4);g.emit('warp');g.downHeld=true;
  }
  function roomAction(g,input){
    const s=g.state,p=s.player;
    if(s.room==='cellar'){
      if(input.downPressed&&p.grounded&&(mid(p)<164||mid(p)>786)){
        const out=g.state=g.outside;g.outside=null;
        out.time=s.time;out.cellarUsed=true;if(s.lives!=null)out.lives=s.lives;out.score=s.score;out.coins=out.totalCoins=s.coins;
        out.warpTime=.36;g.downHeld=true;g.say('Münzkeller geplündert!',1.6);g.emit('warp');
      }
      return true;
    }
    const solved={
      burger:s.blocks[0]?.used,ice:p.support?.frozen>0,magnet:s.coinsList.every(a=>a.collected),
      chili:s.lit,cat:p.support?.type==='scratch',glide:p.gliding&&Math.abs(mid(p)-536)<49&&p.y<292,
      ghost:p.phase>0&&p.x>571,off:p.off>0&&p.x>707,joshi:s.platforms[1]?.paid
    }[s.room];
    if(solved&&!s.solved){s.solved=true;g.say('Geheimausgang offen! Rechts mit ↓ hinaus.');g.emit('bonus');}
    if(input.downPressed&&p.grounded&&(mid(p)<164||mid(p)>786&&s.solved)){
      const out=g.state=g.outside;g.outside=null;out.time=s.time;out.deaths=s.deaths;
      if(s.solved&&!out.roomReward){
        out.roomReward=true;g.coin(12);g.reward(mid(out.player),out.player.y,600,'KAMMER +600');
      }
      out.warpTime=.36;g.emit('warp');g.downHeld=true;
      if(mid(p)>786){out.alt=true;out.next=out.hatch.to;g.win(true);}
      else g.say('Zurück auf der Hauptroute.',1.5);
    }
    return true;
  }
})(typeof window==='undefined'?globalThis:window);
