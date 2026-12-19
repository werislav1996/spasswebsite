/* Angriffe verwenden die gleichen Warnzustände wie die Zeichnung. */
(function(root){
  'use strict';
  const T=root.SM.Tour;
  const mid=a=>a.x+a.w/2;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const rect=(x,y,w,h)=>({x,y,w,h});
  const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
  function shot(g,x,y,vx,vy,r=11,kind='spark'){
    g.state.projectiles.push({x,y,vx,vy,r,kind,age:0,life:4.7,owner:'boss',alive:true});
    g.emit('bossFire');
  }
  T.enemy=(g,e,dt)=>{
    const s=g.state,p=s.player,d=mid(p)-mid(e),near=Math.abs(d),aim=Math.sign(d)||1;
    const t=e.anim,k=e.kind;
    e.guarded=Math.max(0,(e.guarded||0)-dt);
    e.warning=false;
    function pulse(period,duration=.63){
      const beat=t%period;
      e.warning=beat>period-duration;
      e.windup=e.warning?(beat-period+duration)/duration:0;
      e.aim=aim;
      return beat<dt&&t>dt;
    }
    function float(x,y){
      e.vx=(x-e.x)/dt;e.vy=(y-e.y)/dt;e.x=x;e.y=y;
    }
    function walk(speed){
      e.vx=(Math.sign(e.vx)||-1)*speed;
      if(Math.abs(e.x-e.originX)>e.patrol)e.vx=-Math.sign(e.x-e.originX)*speed;
      const foot=e.x+(e.vx<0?-5:e.w+5);
      if(e.grounded&&!s.platforms.some(a=>foot>a.x&&foot<a.x+a.w&&Math.abs(a.y-e.y-e.h)<9))e.vx*=-1;
      const vx=e.vx;e.vy=Math.min(766,e.vy+dt*1450);g.moveBody(e,dt);if(!e.vx)e.vx=-vx;
    }
    const x=e.originX,y=e.originY;
    switch(k){
      case 'wing':
        float(x+Math.sin(t*2.2)*e.patrol,y-79*Math.abs(Math.sin(t*3.1)));break;
      case 'thorn':walk(55);break;
      case 'snap':{
        const u=t%3.6;
        if(u<.75)e.blocked=near<65;
        const rise=e.blocked?0:clamp(Math.min((u-.75)*2.2,(3.1-u)*2.2),0,1);
        e.warning=!e.blocked&&u<.75;e.hidden=rise<.14;
        float(x,432-91*rise);break;
      }
      case 'lobber':
        if(pulse(2.45)&&near<503)shot(g,mid(e),e.y,aim*185,-398,13,'wrench');
        walk(32);break;
      case 'cannon':
        if(pulse(2.75,.83)&&near<650)shot(g,mid(e)+aim*24,e.y+10,aim*253,0,14,'pellet');
        e.vx=aim;break;
      case 'stamp':
        if(!e.slam&&near<124&&p.y>e.y)e.slam=.001;
        if(e.slam){
          e.slam+=dt;e.warning=e.slam<.54;
          const lift=clamp(Math.min((e.slam-.54)*3.1,(2.4-e.slam)*.94),0,1);
          float(x,y+lift*(444-e.h-y));
          if(lift===1&&!e.down){e.down=true;g.burst(mid(e),444,'#fbd693',8);g.emit('block');}
          if(e.slam>2.4){e.slam=0;e.down=false;}
        }break;
      case 'shy':
        e.watched=aim*p.facing<0;
        if(!e.watched&&near<525)float(e.x+aim*81*dt,e.y+clamp(p.y+9-e.y,-67,67)*dt);
        break;
      case 'cloud':
        float(clamp(e.x+clamp(d-90,-116,116)*dt,x-370,x+440),y+14*Math.sin(t*3));
        if(pulse(2.8,.8)&&near<398)shot(g,mid(e),e.y+36,aim*44,85,14,'burr');
        break;
      case 'burger':
        if(pulse(2.5)&&e.grounded){e.vx=aim*133;e.vy=-494;}
        walk(e.grounded?49:132);break;
      case 'mixer':
        if(pulse(3.3))for(const v of [-1,1])shot(g,mid(e),e.y+9,184*v,-16);
        walk(13);break;
      case 'fish':
        e.warning=t%2.66>2.23;float(x+Math.sin(t*2.36)*66,y-155*Math.max(0,Math.sin(t*2.36)));break;
      case 'scrubbot':
        if(pulse(2.8))e.launch=aim;
        if(e.launch)e.vx=e.launch*120;
        if(t%2.8>.68)e.launch=0;
        walk(e.launch?213:24);break;
      case 'eel':
        e.warning=Math.cos(t*1.7)>.85;float(x+Math.sin(t*1.7)*124,y+Math.sin(t*3.4)*65);break;
      case 'handvac':
        float(x+Math.sin(t*2)*51,y+Math.sin(t*1.6)*37);
        e.warning=t%3.8>2.3;if(near<246&&t%3.8>2.91)p.vx-=aim*dt*525;break;
      case 'goat':
        if(pulse(3.12)&&near<490){e.vx=aim*66;e.vy=-603;}
        walk(e.grounded?31:209);break;
      case 'snowball':
        e.warning=near<310;
        if(near<242)e.rolling=true;
        if(e.rolling){e.patrol=590;e.vx=-1;}walk(e.rolling?204:.01);break;
      case 'clip':
        e.warning=t%3.5>2.77;
        float(x+Math.sin(t*3)*51,y+161*Math.max(0,Math.sin(t*1.795))**4);break;
      case 'tin':
        if(pulse(2.4)){e.vy=-293;e.vx=aim*21;}
        walk(e.grounded?16:176);break;
      case 'drone':
        if(pulse(3.1)&&near<526)shot(g,mid(e),e.y+33,clamp(d*1.7,-180,180),239,10);
        float(x+88*Math.sin(t*1.53),y+12*Math.sin(t*4));break;
      case 'crab':
        e.warning=near<182&&near>83;e.vx=aim*47;walk(near<83?155:34);break;
      case 'shield':
        e.warning=near<225;walk(near<150?12:48);break;
      case 'medic':{
        const ally=s.enemies.find(a=>a!==e&&a.alive&&Math.abs(a.x-x)<285);
        float(x+Math.sin(t*2)*93,y+23*Math.cos(t*4));
        if(pulse(3.4)&&ally){ally.guarded=2.25;g.burst(mid(ally),ally.y,'#6fffbe');}
        break;
      }
      case 'puff':{
        e.warning=t%3>1.25;const r=t%3>2.04?74:38;
        e.w=r;e.h=r;float(x-r/2,y-r/2+22*Math.sin(3*t));break;
      }
      case 'pirate':
        if(pulse(3.6)&&near<620)shot(g,mid(e),e.y-9,aim*225,-31,15,'ball');
        walk(37);break;
      case 'gull':{
        // Warnung und Bahn teilen sich den Takt. Ein Sturzflug gilt nur für die angekündigte Runde.
        if(pulse(3.4))e.dive=near<460?aim:0;
        const cycle=t%3.4,wave=Math.sin(cycle*2*Math.PI/3.4);
        if(cycle>=1.7)e.dive=0;
        float(x+wave*141*(e.dive||1),y+(e.dive?166:39)*Math.max(0,wave));break;
      }
      case 'box':
        e.warning=near<280;walk(near<205&&p.grounded?115:.1);break;
      case 'wasp':
        e.warning=Math.sin(t*2.2)>.66;float(x+128*Math.sin(t*2.2),y+Math.cos(t*4.4)*59);break;
      case 'seed':
        if(pulse(3.9)&&near<532)for(const v of [-82,0,59])shot(g,mid(e),e.y,aim*144,v,9,'spore');
        walk(0);break;
      case 'sleep':
        if(!e.awake&&near<345&&Math.abs(p.vx)>242)e.awake=2.5;
        e.awake=Math.max(0,(e.awake||0)-dt);e.warning=e.awake>1.96;
        e.sleepSafe=!e.awake||e.warning;
        if(e.warning)e.aim=aim;
        if(!e.sleepSafe)e.vx=aim*66;
        walk(e.sleepSafe?0:142);break;
      case 'moth':
        e.warning=near<210;
        float(x+clamp(mid(p)-x,-133,133)*.58,y+Math.sin(t*2.8)*60+(e.warning?54:0));break;
      case 'traffic':
        e.warning=t%3.3>2.52;
        e.patrol=187;walk(t%3.3<1.75?205:5);break;
      case 'chair':
        if(pulse(2.82))e.vx=-aim*95;
        walk(56+Math.max(0,1-t%2.82)*240);break;
      case 'parachute':
        e.warning=t%4.6>3.8;float(x+64*Math.sin(t*2.6),y+Math.min(251,t%4.6*79));break;
      case 'pilotfish':
        if(pulse(3.85)&&near<580)shot(g,mid(e),e.y,aim*208,115,10);
        float(x+99*Math.cos(t*1.9),y+51*Math.sin(t*1.9));break;
      default:throw Error('Unbekannter Gegner '+k);
    }
  };
  // Erst abbremsen, dann neu anfahren. Der Rückweg braucht seinen eigenen Warnmoment.
  T.sweep=(b,dt,speed)=>{
    if(b.turn>0){b.turn=Math.max(0,b.turn-dt);return;}
    b.x+=b.facing*speed*dt;
    const left=b.arenaLeft+10,right=b.arenaRight-b.w-10;
    if(b.x<=left||b.x>=right){
      b.x=clamp(b.x,left,right);b.facing*=-1;b.turn=.95;b.timer+=b.turn;
    }
  };
  T.bossHint=b=>{
    if(b.vulnerable)return 'Sterne! Jetzt draufspringen oder schiessen.';
    if(b.phase==='recover')return 'Treffer! Zurückweichen.';
    return ({
      sweeper:'↓ am Schrank. Lock Saugbert in die offene Tür!',
      blizzard:'Rolle überspringen. Auf Eis früh bremsen!',
      presser:'↓ am Hebel. Förderband nach rechts zum Stampfer!',
      captain:'↓ halten und unter den Kugeln durchtauchen!',
      plant:'Rote Wurzeln meiden. Auf die grünen Blätter!',
      chief:'Auf die Stühle springen oder den Lift nehmen!',
      pilot:'Bleib auf den Flügeln. Weiche den Paketen aus!',
      final:['','Kartonroboter! Den Stempel meiden.','Zwei Kugeln! Spring auf die Mauer!','Ted springt. Weiche seitlich aus!'][b.hp]
    })[b.kind];
  };
  T.escape=s=>{
    s.chase={start:s.escapeStart-80,end:s.exit.x-110,kind:'collapse',speed:162};
    s.sections.push({x:s.escapeStart-80,name:'Flucht!',theme:'keep'});
    s.escape=true;
  };
  T.hit=(g,b)=>{
    const s=g.state;
    b.danger=null;
    if(b.kind==='presser')s.reversed=false;
    if(b.kind==='final'){
      if(!b.hp)T.escape(s);
      else g.emit('bossWarn');
    }
  };
  T.guardian=(g,dt,oldY)=>{
    const s=g.state,b=s.boss,p=s.player,k=b.kind,L=b.arenaLeft,R=b.arenaRight;
    if(!b.active){
      if(p.x<b.trigger)return;
      Object.assign(b,{active:true,arrivedAt:s.time,timer:1.4});g.emit('bossStart');
    }
    b.timer-=dt;b.invulnerable=Math.max(0,b.invulnerable-dt);
    const since=s.time-b.arrivedAt;
    const recover=()=>{
      b.danger=null;b.drop=null;g.recoverBoss();
      if(k==='pilot')b.y-=36;
      if(k==='captain')b.y-=23;
    };
    if(b.phase==='recover'){
      if(b.timer<=0){
        b.phase='idle';b.vulnerable=false;b.timer=.62;b.cycle++;b.h=b.standing;b.y=444-b.h;b.x=b.spawnX;
      }
    }else if(b.phase==='idle'){
      if(k==='presser')b.x=L+323;
      if(b.timer<=0){
        b.facing=mid(p)<mid(b)?-1:1;
        b.target=clamp(mid(p),L+60,R-60);
        b.phase='windup';b.timer=k==='sweeper'?1.55:1.35;b.fired=0;g.emit('bossWarn');
        if(k==='chief')b.liftX=mid(b.lifts[b.facing<0?1:0]);
        if(k==='pilot')b.drop=b.target;
        if(k==='plant'||k==='final'&&b.hp===1)b.danger=rect(b.target-62,317,124,127);
        if(k==='presser')b.danger=rect(L+546,187,126,257);
      }
    }else if(b.phase==='windup'){
      if(b.timer<=0){
        b.phase='attack';b.age=0;b.timer=2.1;b.turn=0;
        if(k==='blizzard'){g.roll('snow',b.facing);b.timer=4.95;b.phase='snow';}
        if(k==='sweeper'||k==='presser')b.timer=5;
        if(k==='chief')shot(g,b.liftX,413,b.facing*207,0,23,'seat');
        if(k==='final'&&b.hp===3)g.emit('bossJump');
      }
    }else{
      b.age+=dt;
      const a=b.age;
      if(k==='sweeper'){
        T.sweep(b,dt,224);
        const door=s.switches.find(d=>d.open&&Math.abs(d.x-mid(b))<53);
        if(door){door.open=false;b.jammedAt=door.x;recover();}
      }else if(k==='presser'){
        b.x=clamp(b.x+(s.reversed?183:-72)*dt,L+184,L+552);
        if(mid(b)>=L+578)recover();
      }else if(k==='captain'){
        b.y=308+Math.sin(since*2)*23;
        if(a>b.fired*.94&&b.fired<2){shot(g,mid(b),b.fired?298:314,b.facing*195,0,17,'ball');b.fired++;}
      }else if(k==='plant'){
        b.y=332-68*Math.sin(a*1.48);b.x=b.spawnX+Math.sin(a*3)*57;
      }else if(k==='chief'){
        b.x=b.spawnX+Math.sin(a*2.99)*73;b.y=332-86*Math.abs(Math.sin(a*2.99));
      }else if(k==='pilot'){
        b.x=L+353+229*Math.sin(since*2.6);b.y=171+44*Math.cos(a*4);
        if(a>b.fired*.98&&b.fired<2){
          shot(g,b.drop,128,0,213,17,'parcel');b.fired++;
          b.drop=b.fired===1?clamp(mid(p),L+40,R-40):null;
        }
      }else if(k==='final'){
        if(b.hp===3){
          const u=Math.min(1,a/1.3);b.x=b.spawnX+(b.target-b.w/2-b.spawnX)*u;b.y=332-145*Math.sin(u*Math.PI);
        }else if(b.hp===2){
          b.x=b.spawnX+Math.sin(a*3)*152;
          if(a>b.fired*1.03&&b.fired<2){shot(g,mid(b),401,b.facing*208,0,15,'ball');b.fired++;}
        }else b.y=318+14*Math.cos(a*9);
      }
      if(b.danger&&a<.52&&hit(p,b.danger))g.hurt(mid(b.danger),k==='plant'?'Die Wurzeln haben dich erwischt.':
        k==='presser'?'Du bist unter den Dosenpresser geraten.':'Teds Kartonroboter hat dich erwischt.');
      if(b.timer<=0){
        if(['sweeper','blizzard','presser'].includes(k)){b.phase='idle';b.timer=.6;b.danger=null;}
        else recover();
      }
    }
    if(hit(p,b)){
      if(b.vulnerable&&p.vy>=0&&oldY+p.h<=b.y+24){
        g.hitBoss();p.vy=-527;p.grounded=false;p.support=null;g.protect(.86,'Bosstreffer');
      }else if(!b.turn&&(b.phase==='attack'||b.phase==='snow'))g.hurt(mid(b),b.name+' hat dich erwischt.');
    }
  };
})(typeof window==='undefined'?globalThis:window);
