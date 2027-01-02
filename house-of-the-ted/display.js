'use strict';
House.display = function(g,canvas,coarse,scores){
  const ctx=canvas.getContext('2d'),{camera,V}=g.world;
  let w,h,u,portrait,low,dpr;
  const red='#ff493b',gold='#ffda72',mint='#73ffc1',cream='#fbf4df',black='#060b10ed';
  const faces={},weapons=House.weapons(g,coarse);
  for(const key of ['martin','lara','diana','ted']){
    const image=new Image();image.src='../assets/cast/'+key+'.webp';faces[key]=image;
  }
  function resize(){
    w=innerWidth;h=innerHeight;low=h<510;portrait=w<h;
    u=Math.max(.7,Math.min(w/980,h/620,1.65));dpr=Math.min(devicePixelRatio,1.65);
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  const rect=(x,y,width,height,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,width,height);};
  function label(str,x,y,size,color=cream,align='center',max=w,mono=false){
    ctx.font=mono?'bold '+size+'px Consolas, monospace':size+'px Block, sans-serif';
    ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=color;ctx.shadowColor='#000';ctx.shadowBlur=3;
    ctx.fillText(str,x,y,max);ctx.shadowBlur=0;
  }
  function arc(x,y,r,c,width=2,start=0,end=Math.PI*2){
    ctx.beginPath();ctx.arc(x,y,r,start,end);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();
  }
  function line(x,y,xx,yy,c,width=2){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();
  }
  function icon(key,x,y,r){
    ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();rect(x-r,y-r,r*2,r*2,'#1e3038');
    const im=faces[key];if(im?.naturalWidth){const k=Math.max(2*r/im.naturalWidth,2*r/im.naturalHeight);ctx.drawImage(im,x-im.naturalWidth*k/2,y-im.naturalHeight*k*.5,im.naturalWidth*k,im.naturalHeight*k);}ctx.restore();
  }
  function project(a,height=0){
    const v=a.clone();v.y+=height;v.project(camera);g.world.curve(v,true);
    return [(v.x*.5+.5)*w,(.5-v.y*.5)*h];
  }
  function tag(x,y,text,color,cap=.4){
    const size=Math.max(13,16*u),width=Math.min(w*cap,Math.max(62,text.length*size*.51+18));
    x=Math.max(width/2+4,Math.min(w-width/2-4,x));y=Math.max(38,Math.min(h-50,y));
    rect(x-width*.5,y-size*.71,width,size*1.4,black);rect(x-width*.5,y+size*.64,width,2,color);
    label(text,x,y,size,color,'center',width-5);
  }
  function gun(x,y,index,c,s){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    const length=[31,29,58,42,46,51,55][index];
    rect(-length/2,-6,length,8,c);rect(length/2-12,1,10,11,c);
    if(index===1)rect(-22,-11,29,3,c);
    if(index===2)rect(-22,3,21,4,c);
    if(index===3)rect(-4,3,6,11,c);
    if(index===4)arc(4,0,6,c,3);
    if(index>=5){rect(-17,-10,21,4,c);rect(-length/2-2,-8,6,13,c);}
    if(index===6)for(let i=0;i<4;i++)rect(-23+i*5,-13,2,6,c);
    ctx.restore();
  }
  function arcade(str,x,y,size,color=cream,align='center',width=w,pixel=false){
    ctx.save();ctx.translate(x,y);ctx.transform(1,0,-.105,1,0,0);
    ctx.font=size+'px '+(pixel?'Score,monospace':'Block,sans-serif');
    ctx.textBaseline='middle';ctx.textAlign=align;ctx.lineJoin='round';
    ctx.strokeStyle='#090307';ctx.lineWidth=Math.max(2,size*.147);ctx.strokeText(str,0,1.7,width);
    ctx.fillStyle='#492122';ctx.fillText(str,0,2.5,width);
    const metal=ctx.createLinearGradient(0,-.41*size,0,.42*size);
    metal.addColorStop(0,'#fffbe6');metal.addColorStop(.27,color);metal.addColorStop(.68,color);metal.addColorStop(1,'#874527');
    ctx.fillStyle=metal;ctx.fillText(str,0,0,width);ctx.restore();
  }
  function life(x,y,full,c){
    ctx.save();ctx.translate(x,y);ctx.beginPath();
    ctx.moveTo(0,10);ctx.bezierCurveTo(-3,6,-14,-1,-9,-8);ctx.quadraticCurveTo(-5,-13,0,-7);
    ctx.bezierCurveTo(7,-15,15,-6,8,2);ctx.lineTo(0,10);
    const gem=ctx.createLinearGradient(0,-10,0,10);
    gem.addColorStop(0,'#fff');gem.addColorStop(.24,c);gem.addColorStop(.66,c);gem.addColorStop(1,'#382336');
    ctx.lineWidth=4;ctx.strokeStyle='#0c090e';ctx.stroke();ctx.fillStyle=full?gem:'#232127';ctx.fill();
    ctx.lineWidth=1.1;ctx.strokeStyle=full?'#ffefbd':'#736267';ctx.stroke();
    if(full)line(-7,-5,-4,-7,'white',2.3);ctx.restore();
  }
  function chain(p){
    const calm=g.options.calm,age=g.time-p.lastHit,bump=g.time-p.streakAt;
    const out=p.broken&&g.time-p.broken.at<.54,broken=out&&p.combo<3;
    if(!p.lives||p.combo<3&&!broken)return;
    const n=broken?p.broken.count:p.combo,m=g.multiplier(n);
    const color=broken?red:n>=25?mint:n>=15?'#ff6354':n>=10?'#ff9f34':gold;
    const surge=calm||broken?0:Math.max(0,1-age/.19);
    const flash=broken?0:Math.max(0,1-bump/.56);
    ctx.save();
    ctx.translate(2,p.load||!p.ammo?-91:-37);
    if(broken){
      const f=(g.time-p.broken.at)/.54;
      ctx.globalAlpha=1-f*f;if(!calm)ctx.translate(-24*f*f,0);
    }
    ctx.transform(1,0,-.13,1,0,0);
    const bg=ctx.createLinearGradient(0,0,192,0);
    bg.addColorStop(0,'#090a12f5');bg.addColorStop(1,'#06071321');
    rect(0,-9,192,39,bg);
    rect(0,-9,4,39,p.color);
    for(let j=0;j<5;j++)rect(8+32*j,26,29,3,m===5||n%5>j?color:'#554a42');
    if(flash&&!calm){
      ctx.save();ctx.globalAlpha=flash*.42;
      rect(5,-8,164,34,color);ctx.restore();
    }
    arcade(String(n),57,8,46+surge*9,color,'right',49,true);
    arcade(broken?'ABBRUCH':'COMBO',63,9,broken?22:20,color,'left',broken?108:60);
    if(!broken)arcade('×'+m,129,8,31+flash*(calm?0:7),cream,'left',45);
    if(flash&&!calm&&n>=10){
      ctx.globalAlpha=flash;line(7,-11,8+158*flash,-11,cream,2);
    }
    ctx.restore();
  }
  function hitCards(){
    for(const p of g.players){
      const tag=p.headTag;
      if(!tag)continue;
      const t=g.time-tag.at;if(t>.72)continue;
      const two=g.players.length===2,unit=Math.min(u,w/(two?430:268));
      const width=184*unit,tx=tag.x*w,ty=tag.y*h;
      const center=two?w*(p.i?.76:.24):Math.max(width*.56,Math.min(w-width*.56,tx));
      const above=ty>h*.38;
      const y=two?h*.31:ty+(above?-1:1)*(67+(g.options.calm?0:19*t))*unit;
      ctx.save();ctx.translate(center,y);
      ctx.globalAlpha=Math.min(1,(.72-t)*5);
      const k=unit*(1+(g.options.calm?0:.18*Math.max(0,1-t/.13)));
      ctx.scale(k,k);ctx.transform(1,0,-.12,1,0,0);
      rect(-88,-17,176,34,'#210608d6');rect(-89,-17,4,34,p.color);
      rect(-85,15,171*(1-t/.72),2,gold);
      arcade('HEADSHOT',-79,0,24,'#ff8462','left',101);
      arcade('+'+tag.bonus,82,0,28,gold,'right',55,true);
      ctx.restore();
    }
    const f=g.finish;
    if(f){
      const t=g.time-f.at;
      ctx.save();ctx.globalAlpha=Math.min(1,Math.max(0,(.91-t)*4));
      const edge=h*.013*(g.options.calm?.4:Math.min(1,t*9));
      rect(0,0,w,edge,black);rect(0,h-edge,w,edge,black);
      if(f.actor.struck!=='head'){
        const x=f.who?w-16:16;
        arcade('FINISH!',x,h*.36,32*u,gold,f.who?'right':'left',w*.34);
      }
      ctx.restore();
    }
    const badge=g.unlocked;
    if(badge&&g.time-badge.at<2.65){
      const t=g.time-badge.at,card=Math.min(w*.92,420*u),x=(w-card)/2,y=portrait?h*.59:h*.76;
      ctx.save();ctx.globalAlpha=Math.min(1,(2.65-t)*3);
      rect(x,y,card,41*u,'#100f13ee');rect(x,y,4,41*u,gold);
      label(g.lockerSaved?'GOLD IM ARSENAL FREIGESCHALTET':'GOLD  /  NUR DIESE SITZUNG',w/2,y+10*u,12*u,gold,'center',card*.94,true);
      arcade(House.guns[badge.id].name.toUpperCase(),w/2,y+28*u,22*u,cream,'center',card*.86);
      ctx.restore();
    }
  }
  function results(s,elapsed){
    const calm=g.options.calm,t=calm?4:elapsed;
    const W=portrait?390:660,H=portrait?444:366;
    const reserve=portrait?160:low?96:106*u;
    const unit=Math.min((w-24)/W,(h-reserve-16)/H,1.47);
    const left=22,right=W-22;
    const y=Math.max(10,(h-unit*H-reserve)*.5+(portrait?22:0));
    const rows=[
      ['TREFFER',s.hits+' / '+s.shots+'   ·   '+s.accuracy+' %',s.points.combat],
      ['KOPFTREFFER',s.headshots,s.points.head],
      ['ABSCHÜSSE',s.kills,s.points.kills],
      ['AKTIONEN',g.rush?'BOSS-RUSH':s.saved?'GERETTET':'VERMISST',s.points.actions],
      ['WERKSMARKEN',s.marks,s.points.secrets]
    ];
    const pad=portrait?68:77,end=portrait?right:W-209;
    ctx.save();ctx.translate((w-W*unit)/2,y);
    ctx.scale(unit,unit);
    const bg=ctx.createLinearGradient(0,0,W,H);
    bg.addColorStop(0,'#1d202ceF');bg.addColorStop(.58,'#090d15f5');bg.addColorStop(1,'#2b0c0deF');
    rect(0,0,W,H,bg);rect(0,0,W,4,red);rect(0,H-3,W,3,gold);
    for(let i=5;i<H;i+=5)rect(1,i,W-2,1,'#f5e1b509');
    arcade((g.rush?'BOSS':'KAPITEL')+' 0'+(s.chapter+1),left,27,26,gold,'left',W*.49);
    arcade('STAGE CLEAR',right,27,26,cream,'right',W*.43);
    label(House.chapters[s.chapter].title.toUpperCase(),left,51,15,mint,'left',W-44,true);
    let total=0;
    rows.forEach(([name,info,value],j)=>{
      const progress=Math.max(0,Math.min(1,(t-j*.32)/.32)),v=Math.round(value*progress);
      total+=v;
      const yy=pad+19+j*40;
      rect(left,yy-19,end-left,1,'#c2e6fb45');
      ctx.save();ctx.globalAlpha=.46+.54*progress;
      label(name,left,yy,portrait?17:19,cream,'left',portrait?118:139);
      label(String(info),end-107,yy,portrait?15:17,'#b6c8d8','right',portrait?117:161,true);
      arcade((v>0?'+':'')+v,end,yy,26,v<0?red:gold,'right',96,true);
      ctx.restore();
    });
    const bottom=pad+200;
    rect(left,bottom,end-left,2,gold);
    arcade('PUNKTE',left,bottom+25,25,cream,'left',116);
    arcade(String(total).padStart(7,'0'),end,bottom+25,40,gold,'right',end-left-118,true);
    const gx=portrait?W-84:W-106,gy=portrait?367:182;
    label('BESTE COMBO',portrait?left:gx,portrait?348:287,16,mint,portrait?'left':'center',142,true);
    arcade(s.best+' HIT',portrait?left:gx,portrait?380:313,30,cream,portrait?'left':'center',128);
    const stamp=Math.min(1,Math.max(0,(t-1.6)*5));
    if(stamp>0){
      ctx.save();ctx.translate(gx,gy);ctx.rotate(-.12);
      const zoom=1+.44*(1-stamp);
      ctx.scale(zoom,zoom);ctx.globalAlpha=stamp;
      const hue=s.grade==='S'?gold:s.grade==='A'?mint:cream,r=portrait?60:78;
      arc(0,0,r,hue,3);arc(0,0,r-6,hue,1);
      arcade(g.rush?'BOSSRANG':'KAPITELRANG',0,-r*.55,16,hue,'center',r*1.44);
      arcade(s.grade,0,r*.13,r*1.23,hue);
      ctx.restore();
    }
    rect(0,H-7,W*Math.min(1,elapsed/4.47),3,mint);ctx.restore();
  }
  function hud(p){
    const two=g.players.length===2,unit=Math.min(u,w*(two?.456:.75)/239);
    const x=p.i?w-239*unit-12:12,bottom=h-(coarse&&portrait?81:coarse&&low&&two?57:14);
    const color=p.i?'#ff5635':'#38baff',weapon=g.weapon(p);
    const pad=p.i?60:12,tx=p.i?w-pad:pad;
    const compact=g.mode==='boss'&&(portrait||low);
    const top=compact?(portrait?79:62):13;
    const size=Math.min(39*u,w*(two?.29:.42)/4.88);
    ctx.save();ctx.translate(x,bottom-unit*64);ctx.scale(unit,unit);
    ctx.beginPath();ctx.moveTo(0,62);ctx.lineTo(8,1);ctx.lineTo(202,1);ctx.lineTo(232,20);ctx.lineTo(222,62);ctx.closePath();
    const backdrop=ctx.createLinearGradient(0,0,232,0);
    backdrop.addColorStop(0,'#050509de');backdrop.addColorStop(.74,'#07070ac9');backdrop.addColorStop(1,'#08080c20');
    ctx.fillStyle=backdrop;ctx.fill();line(31,27,221,27,color,2.1);
    icon(p.name.toLowerCase(),25,26,21);arc(25,26,22,'#0a0c11',5);arc(25,26,22,color,2.5);
    arcade('LIFE',53,13,18,color,'left',38);
    for(let i=0;i<5;i++)life(106+i*24,14,i<p.lives,color);
    if(p.power){ctx.save();ctx.translate(223,13);ctx.rotate(.78);rect(-6,-6,12,12,gold);rect(-3,-3,6,6,'#f87c20');ctx.restore();}
    const gap=Math.min(16,163/weapon.cap),bw=Math.min(11,gap*.77);
    for(let j=0;j<weapon.cap;j++){
      const u=51+j*gap,full=j<p.ammo;
      ctx.save();ctx.translate(u,32);ctx.transform(1,0,-.16,1,0,0);
      const brass=ctx.createLinearGradient(0,0,bw,0);
      brass.addColorStop(0,'#71411c');brass.addColorStop(.31,'#fff3ab');brass.addColorStop(1,p.gun>=5?weapon.color:'#dc8729');
      rect(0,5,bw,15,full?brass:'#3c3635');rect(0,21,bw,2,full?gold:'#50484a');
      ctx.beginPath();ctx.moveTo(.4,5);ctx.lineTo(bw*.34,0);ctx.lineTo(bw*.67,0);ctx.lineTo(bw-.4,5);
      ctx.fillStyle=full?p.gun>4?weapon.color:'#f89850':'#413535';ctx.fill();ctx.restore();
    }
    arcade(String(p.ammo).padStart(2,'0'),217,45,28,cream,'left',23,true);
    const plated=g.gilded(p.gun);
    gun(18,56,p.gun,plated?gold:color,.61);
    arcade(weapon.name.toUpperCase()+(plated?' · GOLD':''),45,65,13,plated?gold:cream,'left',166);
    chain(p);
    if(p.load>0)rect(45,57,170*(1-p.load/weapon.load),3,gold);
    if(!p.lives)arcade('DOWN',127,29,46,red);
    if(p.lives&&(!p.ammo||p.load)){
      const colour=p.load?gold:Math.sin(g.time*15)>0?red:cream;
      arcade(p.load?'LÄDT ...':coarse?'NACHLADEN!':p.i?'NACHLADEN!  X':'NACHLADEN!  R',121,-34,32,colour,'center',226);
    }
    ctx.restore();
    const score=String(p.score).padStart(7,'0'),limit=w*(g.mode==='boss'&&!compact?.168:two?.4:.52);
    arcade((p.i?'2P ':'1P ')+score,compact?(p.i?w-14:14):tx,top+size*.44,size,color,p.i?'right':'left',limit,true);
  }
  function reticle(p){
    if(!p.lives)return;
    const x=p.x*w,y=p.y*h;
    const zone=g.intersect(p.x,p.y)?.object.userData;
    const safe=zone?.actor.role==='civil'||p.block>0;
    const c=safe?mint:p.color,span=[15,17,28,13,19,20,23][p.gun]*Math.max(.9,u)+p.kick*43;
    ctx.save();ctx.translate(x,y);
    if(safe){arc(0,0,span+4,c,3);line(-span,-span,span,span,c,3);label('SCHÜTZEN',0,-span-20,16*u,mint);}
    if(p.i||p.gun===4)ctx.rotate(Math.PI/4);
    ctx.shadowColor='black';ctx.shadowBlur=4;
    if(p.i)for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);line(0,span,span,0,c,2.1);}
    else if(p.gun!==3){
      for(let i=0;i<4;i++){
        arc(0,0,span,'#0d1016',4,i*1.571+.21,i*1.571+1.36);
        arc(0,0,span,c,2,i*1.571+.21,i*1.571+1.36);
      }
    }
    if(p.gun===2||p.gun===5)arc(0,0,span*.58,c,1);
    const n=p.gun===6?6:4;
    for(let j=0;j<n;j++){ctx.rotate(Math.PI*2/n);rect(-1,span*.64,2,span*.76,c);}
    rect(-2,-2,4,4,'#fffae7');rect(-1,-1,2,2,c);
    if(p.hit>0)for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);line(5,5,13,13,p.crit?gold:cream,3);}
    if(p.load)arc(0,0,span+8,gold,3,-Math.PI/2,Math.PI*(1.5-2*p.load/g.weapon(p).load));
    ctx.restore();
    for(const shot of p.recentShots){
      const x=shot.x*w,y=shot.y*h,kick=.134-(g.time-shot.at);
      const color=g.weapon(p).color;
      ctx.save();ctx.globalAlpha=Math.min(1,kick*9);
      const from=g.options.weapon&&weapons.tracer(p.i,shot);
      line(from?from.x*w:w*(p.i?.65:g.players.length===2?.35:.5),from?from.y*h:h,x,y,color+'77',p.gun===5?5:1.6);
      const r=(16+p.gun*3)*u*(1.3-kick*4);
      for(let i=0;i<6+p.gun;i++){
        const a=i*2.4+shot.at*13;
        line(x+Math.cos(a)*6,y+Math.sin(a)*6,x+Math.cos(a)*r,y+Math.sin(a)*r,color,2.4);
      }
      ctx.restore();
    }
  }
  function subtitle(){
    if(!g.line)return;
    const [who,str]=g.line.split('|'),actor={M:'martin',T:'ted',D:'diana',L:'lara'}[who];
    const overWeapon=g.options.weapon&&(g.active()||g.mode==='clear'||
      (g.mode==='exit'||g.mode==='rail')&&g.n!==5);
    const betweenScores=overWeapon&&w>=750&&w/h>=1.27&&g.mode!=='boss'&&(!g.event||g.event.done);
    const scoring=g.mode==='after'&&g.t>=2.15&&(g.c!==5||g.rush);
    const max=Math.min(scoring&&!portrait?Math.max(.54*w,w-330):w*(betweenScores?.50:.92),665*u),size=Math.max(15,(betweenScores?19:21)*u);
    const lines=[''];ctx.font=size+'px Block, sans-serif';
    for(const word of str.split(' ')){
      if(ctx.measureText(lines.at(-1)+word).width>max-80*u)lines.push('');
      lines[lines.length-1]+=word+' ';
    }
    const ht=lines.length*size*1.1+32*u;
    const top=portrait?116:low?74:99*u;
    const y=g.mode==='intro'?h*.72:g.mode==='dossier'||g.mode==='ted'?Math.min(h*.84,h-ht-8):
      scoring?h-ht-(portrait?68:10):betweenScores?8*u:overWeapon?Math.max(top,g.noticeTime>0?Math.max(h*.23,90)+18*u:0):
      portrait?Math.min(h*.73,h-ht-148):low?h-ht-65:h-91*u-ht;
    rect((w-max)/2,y,max,ht,'#040a0de6');
    rect((w-max)/2,y,3,ht,mint);
    if(actor)icon(actor,(w-max)/2+30*u,y+ht/2,21*u);
    const x=(w-max)/2+(actor?61:14)*u;
    label(House.names[who].toUpperCase(),x,y+13*u,13*u,mint,'left',max,true);
    lines.forEach((s,i)=>label(s,x,y+26*u+size*(.46+1.1*i),size,cream,'left',max-69*u));
  }
  function threat(a){
    if(!a.root.visible||a.dead||a.escape)return;
    const [x,y]=project(a.root.position,a.height+.14);
    if(a.role==='civil')tag(x,y-(g.room.low&&a.rail?.visible?Math.max(18,20*u):0),'✚  SCHÜTZEN',mint);
    if(a.role==='item'&&a.text){tag(x,y,a.text.toUpperCase(),gold);const [cx,cy]=project(a.root.position);arc(cx,cy,20*u,gold,2);}
    if(a.role==='hazard'||a.warn&&!a.boss&&!a.entryLocked){
      const [cx,cy]=project(a.root.position,a.role==='hazard'?0:a.air?.1:.58*a.height);
      const size=a.role==='hazard'?23:34;
      arc(cx,cy,size*u,red,3,-1.57,-1.57+Math.PI*2*Math.max(.08,1-a.age/a.duration));
      label('!',cx+size*u,cy-18,29*u,red);
    }
  }
  function bossHud(){
    const a=g.boss,phase=a.boss.phases[a.phase],width=Math.min(portrait?w-112:low?.55*w:.53*w,655*u),x=(w-width)/2;
    const paint=['#ff784e','#ffc443','#68e0ff','#8ded98','#e6a0ff','#ff4054'][g.c];
    const top=portrait?10:7;
    arcade(a.boss.number,x,top+13*u,19*u,paint,'left',width*.148,true);
    arcade(a.boss.name.toUpperCase(),w/2,top+12*u,28*u,cream,'center',width*.64);
    arcade('0'+(a.phase+1)+'/03',x+width,top+12*u,18*u,paint,'right',width*.154,true);
    ctx.save();ctx.translate(x,top+31*u);ctx.transform(1,0,-.19,1,0,0);
    rect(-4,-3,width+8,16*u+6,'#07070b');rect(-2,-1,width+4,16*u+2,'#cfb68c');
    rect(0,0,width,16*u,'#40121c');rect(0,0,width*a.hp/a.max,16*u,paint);
    rect(0,2*u,width*a.hp/a.max,4*u,'#fff8cc82');
    for(let j=1;j<40;j++)rect(width*j/40,0,1,16*u,'#1a0b0e77');
    for(const hp of [a.bars[2],a.bars[2]+a.bars[1]])rect(width*hp/a.max,0,3,16*u,'#120c0e');
    ctx.restore();
    const color=a.interrupted?mint:a.locked||a.armor?gold:red;
    if(!a.submerged&&!a.locked){
      const [cx,cy]=project(a.focus.getWorldPosition(new V()));
      arc(cx,cy,20*u,color,3);arc(cx,cy,(25+Math.sin(g.time*6)*2)*u,color,1);
      for(let j=0;j<4;j++)arc(cx,cy,30*u,color,3,j*1.57,j*1.57+.38);
    }
    const text=a.submerged?'WELLEN BEOBACHTEN':a.armor?'SCHUTZ ×'+a.armor:a.devices.length?
      (g.c===2?'HEIZSTÄBE':'STEUERUNG')+' ×'+a.devices.length:
      a.locked?'MAUL GESCHLOSSEN':a.interrupted?'SALVE GESTOPPT':g.c<4?'ROTES ZIEL TREFFEN':phase.hint.toUpperCase();
    const line=portrait?text:phase.label.toUpperCase()+'  ·  '+text;
    arcade(line,w/2,72*u+6,18*u,color,'center',.78*w);
    rect(x,92*u,width*(1-a.age/a.duration),3,color);
  }
  function dossier(){
    const a=g.boss,b=a.boss,W=Math.min(.93*w,810*u),H=Math.min(h*.68,378*u);
    ctx.save();ctx.translate((w-W)/2,(h-H)/2-h*.04);
    rect(0,0,W,H,'#071316f7');rect(0,0,W,4,red);rect(0,H-2,W,2,red);
    const side=Math.min(W*.416,H-12);
    if(g.portrait)ctx.drawImage(g.portrait,4,(H-side)/2,side,side);
    for(let y=9;y<H-3;y+=5)rect(4,y,side,1,'#87dab01a');
    const scan=(g.t*.54%1)*H;
    rect(4,scan,side,2,'#83ffca80');
    label('◉  '+b.number+' / ARCHIV',14,H-17*u,12*u,mint,'left',side*.9,true);
    const x=W*.445;
    label('AKTE  '+b.number,x,H*.16,18*u,gold,'left',W*.52,true);
    arcade(b.name.toUpperCase(),x,H*.32,42*u,cream,'left',W*.52);
    label('GEFAHRENSTUFE  '+b.risk,x,H*.49,15*u,red,'left',W*.52,true);
    b.phases.forEach((p,i)=>label('0'+(i+1)+'   '+p.hint,x,H*(.63+i*.107),22*u,cream,'left',W*.52));
    ctx.restore();
  }
  function titleCard(){
    rect(0,0,w,h,'#020709bc');
    arcade('STAGE   0'+(g.c+1),w/2,h*.34,46*u,red,'center',w*.85,true);
    arcade(g.cfg.title.toUpperCase(),w/2,h*.48,79*u,cream,'center',w*.89);
    arcade(g.cfg.site.toUpperCase()+'   /   '+g.cfg.time+' UHR',w/2,h*.61,27*u,gold,'center',w*.89,true);
  }
  function attract(){
    rect(0,0,w,h*.1,black);rect(0,h*.89,w,h*.11,black);
    label('HOUSE OF THE TED    //    VORSCHAU',w/2,h*.05,21*u,cream,'center',w*.85,true);
    if(g.demo<6){
      const [name,job]=[['Martin','Inhaber'],['Lara','Einsatzpartnerin'],['Diana','Sicherheitszentrale'],['Ted','Vermisst'],
        ['Diana','Bergungsteam'],['Ted','General']][g.demo];
      rect(.06*w,h*.65,274*u,102*u,black);icon(name.toLowerCase(),.06*w+50*u,h*.65+51*u,43*u);
      label(name.toUpperCase(),.06*w+104*u,h*.65+33*u,36*u,gold,'left');
      label(job,.06*w+104*u,h*.65+68*u,20*u,cream,'left');
      if(g.demo%2===1)arc(.5*w,.54*h,21,red,2);
    }else{
      rect(0,h*.1,w,h*.79,'#010407ed');arcade('HIGH SCORES',w/2,h*.21,53*u,red);
      const rows=scores().slice(0,6);
      if(!rows.length)label('Noch kein Eintrag',w/2,h*.46,22*u);
      rows.forEach((r,i)=>label((i+1)+'   '+r.name+'    '+r.score,w/2,h*(.33+i*.083),23*u,gold,'center',w*.9,true));
    }
    arcade(coarse?'ZUM STARTEN TIPPEN':'ZUM STARTEN SCHIESSEN',w/2,h*.94,24*u,gold);
  }
  function draw(){
    ctx.clearRect(0,0,w,h);const m=g.mode;
    if(m==='title')return;
    if(m==='attract'){attract();return;}
    if(m==='intro'){
      rect(0,0,w,h,'#020911c2');
      label('LETZTER FUNKSPRUCH',w/2,h*.23,45*u,gold,'center',w*.9);
      const who=g.line?.[0];icon({M:'martin',L:'lara',D:'diana',T:'ted'}[who]||'ted',w/2,h*.465,Math.min(91*u,h*.15));
      for(let i=-20;i<=20;i++)rect(w/2+i*6*u,h*.666,3*u,(3+Math.sin(i*5+g.time*15)*9)*u,mint);
    }
    if(m==='card')titleCard();
    if(m==='dossier')dossier();
    if(m==='ending'){
      rect(0,0,w,h*.235,'#050909d9');
      label('ENDE 0'+(g.ending+1)+'   ·   GESAMTRANG '+g.report().grade,w/2,h*.07,19*u,gold);
      label(House.endings[g.ending][0],w/2,h*.15,44*u,cream,'center',w*.94);
    }
    if(m==='after'&&g.t<2.15){
      const f=Math.min(1,g.t*4,(2.15-g.t)*4);
      ctx.save();ctx.globalAlpha=f;
      rect(0,0,w,45*u,'#030408d4');rect(0,h-10*u,w,10*u,black);
      arcade(g.cfg.boss.number+'    /    '+g.cfg.boss.name.toUpperCase(),w/2,22*u,24*u,gold,'center',w*.81);
      ctx.restore();
    }
    if(m==='after'&&g.t>=2.15){
      if(g.c===5&&!g.rush){
        rect(0,h*.31,w,h*.19,'#3d0b0ccd');arcade('EVAKUIEREN!',w/2,h*.4,68*u,gold,'center',w*.88);
      }else results(g.grades.at(-1),g.t-2.15);
    }
    if(m==='tally')results(g.grades.at(-1),g.t);
    if(m==='over')rect(0,0,w,h,'rgba(0,0,0,'+Math.min(.86,g.t*.32)+')');
    if(['live','boss','rail','clear','exit'].includes(m)){
      if(g.damage>0){
        const stain=ctx.createRadialGradient(.5*w,.5*h,h*.19,.5*w,.5*h,Math.max(h,w)*.61);
        stain.addColorStop(0,'#9c080000');stain.addColorStop(1,'#b00706f3');
        ctx.save();ctx.globalAlpha=g.damage;rect(0,0,w,h,stain);ctx.restore();
      }
      if(g.slow>0)rect(0,0,w,h,'#0c98ac1d');
      if(m!=='boss'){
        const title='0'+(g.c+1)+'   /   '+g.room.name.toUpperCase();
        if(!g.players[1]||m==='rail')arcade(title,15,15+46*u,18*u,gold,'left',Math.min(.63*w,246*u));
      }
      if(m!=='exit')for(const a of g.actors)threat(a);
      const e=g.event;
      if(e&&!e.done){
        const text=e.type==='water'?'PEGEL WÄHLEN':e.type==='save'?e.lock?'SCHLOSS TREFFEN':'DECKUNG GEBEN':g.cfg.switch.toUpperCase()+' TREFFEN';
        tag(w/2,portrait?100:69*u+8,text+' · '+Math.ceil(e.left)+' s',e.type==='save'?mint:gold,.78);
      }
      if(m==='boss'&&g.boss)bossHud();
      for(const p of g.players)hud(p);
      if(g.waiting)arcade('2P   ·   GAMEPAD VERBINDEN',w-13,g.mode==='boss'&&(portrait||low)?(portrait?127:101):Math.max(61,63*u),16*u,gold,'right',w*.34);
      if(m==='rail'&&g.t<1.93)arcade(g.room.clue,15,20+66*u,19*u,cream,'left',w*.76,true);
      if(g.noticeTime>0)label(g.notice,w/2,Math.max(h*.23,90),23*u,gold,'center',w*.9);
      for(const p of g.labels){
        ctx.save();ctx.globalAlpha=Math.min(1,p.life*5);
        const rise=(31+(.54-p.life)*27)*u;
        label('+'+p.points,p.x*w,Math.max(14*u,p.y*h-rise),22*u,p.color);ctx.restore();
      }
      if(g.active()||m==='clear'){
        subtitle();hitCards();
        for(const p of g.players)reticle(p);
      }
      if(g.escape&&m==='clear'){
        label('LANDEPLATZ GESICHERT',w/2,h*.35,43*u,gold,'center',w*.96);
      }
      if(g.fade>0)rect(0,0,w,h,'rgba(1,4,6,'+g.fade+')');
    }
    if(!g.active()&&m!=='clear')subtitle();
  }
  resize();return {draw,resize,weapons};
};
