'use strict';
House.display = function(g,canvas,coarse,scores){
  const ctx=canvas.getContext('2d'),{camera,V}=g.world;
  let w,h,u,portrait,low,dpr;
  const red='#ff493b',gold='#ffda72',mint='#73ffc1',cream='#fbf4df',black='#060b10ed';
  const faces={};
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
    const im=faces[key];if(im?.naturalWidth)ctx.drawImage(im,x-r,y-r,2*r,2*r);ctx.restore();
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
  function hud(p){
    const two=g.players.length===2;
    const scale=Math.min(u,(w*(two?.47:.81))/268),offset=coarse&&!low&&!portrait&&two?59:0;
    const x=p.i?w-268*scale-12:12,y=h-(coarse&&portrait?80:14)-offset-85*scale;
    const color=p.color,weapon=House.guns[p.gun];
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    rect(0,0,268,85,'#061016de');rect(0,0,268,3,color);rect(0,0,4,85,color);
    icon(p.name.toLowerCase(),34,35,24);arc(34,35,24,color,2);
    label(p.name.toUpperCase(),66,20,21,color,'left');
    label(String(p.score).padStart(7,'0'),258,20,20,cream,'right',117,true);
    for(let i=0;i<5;i++)label('♥',76+i*22,43,22,i<p.lives?color:'#425154');
    if(p.combo>=3)label(p.combo+'  ×'+Math.min(5,1+Math.floor(p.combo/5)),258,42,17,gold,'right',56);
    gun(26,71,p.gun,color,.66);label(weapon.name.toUpperCase(),48,71,13,cream,'left',97);
    const gap=106/weapon.cap;
    for(let i=0;i<weapon.cap;i++){
      const full=i<p.ammo,b=full?gold:!p.ammo&&Math.sin(g.time*18)>0?red:'#41494d';
      rect(150+i*gap,62,Math.min(8,gap-1),14,b);rect(150+i*gap,77,Math.min(8,gap-1),2,b);
    }
    if(p.load>0)rect(0,83,268*(1-p.load/weapon.load),4,gold);
    if(p.power)label('✦',197,43,20,mint);
    if(!p.lives)label('AUS',133,43,36,red);
    if(p.lives&&(!p.ammo||p.load)){
      rect(0,-36,268,34,p.load?black:Math.sin(g.time*10)>0?'#b61d16':'#721918');
      label(p.load?'LÄDT …':coarse?'NACHLADEN!':p.i?'NACHLADEN!   X':'NACHLADEN!   R / RECHTS',134,-18,22,p.load?gold:cream);
    }
    ctx.restore();
  }
  function reticle(p){
    if(!p.lives)return;
    const x=p.x*w,y=p.y*h;
    const zone=g.intersect(p.x,p.y)?.object.userData;
    const safe=zone?.actor.role==='civil'||p.block>0;
    const c=safe?mint:p.color,span=[15,17,28,13,19,20,23][p.gun]*Math.max(.9,u)+p.kick*43;
    ctx.save();ctx.translate(x,y);
    if(safe){arc(0,0,span+4,c,3);line(-span,-span,span,span,c,3);label('SCHÜTZEN',0,-span-20,16*u,mint);}
    if(p.i||p.gun===1||p.gun===4)ctx.rotate(Math.PI/4);
    ctx.shadowColor='black';ctx.shadowBlur=4;
    if(p.i)for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);line(0,span,span,0,c,2.1);}
    else if(p.gun!==3)arc(0,0,span,c,2);
    if(p.gun===2||p.gun===5)arc(0,0,span*.58,c,1);
    const n=p.gun===6?6:4;
    for(let j=0;j<n;j++){ctx.rotate(Math.PI*2/n);rect(-1,span*.64,2,span*.76,c);}
    rect(-2,-2,4,4,c);
    if(p.hit>0)for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);line(5,5,13,13,p.crit?gold:cream,3);}
    if(p.load)arc(0,0,span+8,gold,3,-Math.PI/2,Math.PI*(1.5-2*p.load/House.guns[p.gun].load));
    ctx.restore();
    if(p.kick>0){
      const color=House.guns[p.gun].color;
      ctx.save();ctx.globalAlpha=Math.min(1,p.kick*9);
      const side=p.i||p.gun===1&&p.ammo%2?-.13:.13;
      line(w*(.5+side),h,x,y,color+'77',p.gun===5?5:1.6);
      const r=(16+p.gun*3)*u*(1.3-p.kick*4);
      for(let i=0;i<6+p.gun;i++){
        const a=i*2.4+p.ammo;
        line(x+Math.cos(a)*6,y+Math.sin(a)*6,x+Math.cos(a)*r,y+Math.sin(a)*r,color,2.4);
      }
      ctx.restore();
    }
  }
  function weaponView(p){
    const wpn=House.guns[p.gun],q=Math.sin(Math.PI*p.load/wpn.load);
    const side=p.i?-1:1;
    ctx.save();ctx.translate(w*(.5+side*.13),h+125*q*u+12);ctx.scale(u*side,u);
    ctx.rotate(q*.76-p.kick*1.48);ctx.translate(0,p.kick*96);
    const length=[113,105,149,135,142,148,154][p.gun];
    const poly=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();};
    poly([[-39,0],[-27,-74],[8,-83],[63,-39],[78,0]],'#292f32');
    poly([[-27,-81],[-6,-length],[23,-length],[63,-78],[46,-24],[-9,-22]],'#0b0f14');
    poly([[-24,-81],[-6,-length],[22,-length],[46,-81]],'#737f85');
    poly([[-14,-84],[0,-length],[14,-length],[31,-84]],'#283338');
    rect(-18,-80,60,28,'#21262a');rect(-6,-73,36,9,'#101317');rect(4,-length-5,7,9,wpn.color);
    if(p.gun>1)rect(-30,-93,8,47,wpn.color);
    if(p.gun===4)arc(14,-64,28,'#555957',12);
    if(p.kick>.04)for(let i=0;i<8;i++){
      const a=i*.78;line(6,-length,6+Math.cos(a)*32,-length+Math.sin(a)*50,wpn.color,9);
    }
    ctx.restore();
  }
  function subtitle(){
    if(!g.line)return;
    const [who,str]=g.line.split('|'),actor={M:'martin',T:'ted',D:'diana',L:'lara'}[who];
    const max=Math.min(w*.92,665*u),size=Math.max(15,21*u);
    const lines=[''];ctx.font=size+'px Block, sans-serif';
    for(const word of str.split(' ')){
      if(ctx.measureText(lines.at(-1)+word).width>max-80*u)lines.push('');
      lines[lines.length-1]+=word+' ';
    }
    const ht=lines.length*size*1.1+32*u;
    const y=g.mode==='intro'?h*.72:g.mode==='dossier'||g.mode==='ted'?Math.min(h*.84,h-ht-8):
      portrait?Math.min(h*.73,h-ht-148):low?h-ht-65:h-113*u-ht;
    rect((w-max)/2,y,max,ht,'#040a0de6');
    rect((w-max)/2,y,3,ht,mint);
    if(actor)icon(actor,(w-max)/2+30*u,y+ht/2,21*u);
    const x=(w-max)/2+(actor?61:14)*u;
    label(House.names[who].toUpperCase(),x,y+13*u,13*u,mint,'left',max,true);
    lines.forEach((s,i)=>label(s,x,y+26*u+size*(.46+1.1*i),size,cream,'left',max-69*u));
  }
  function threat(a){
    if(!a.root.visible||a.dead||a.escape)return;
    const [x,y]=project(a.root.position,a.height+.22);
    if(a.role==='civil')tag(x,y,'✚  SCHÜTZEN',mint);
    if(a.role==='item'&&a.text){tag(x,y,a.text.toUpperCase(),gold);const [cx,cy]=project(a.root.position);arc(cx,cy,20*u,gold,2);}
    if(a.role==='hazard'||a.warn&&!a.boss){
      const [cx,cy]=project(a.root.position,a.role==='hazard'?0:.58*a.height);
      const size=a.role==='hazard'?23:34;
      arc(cx,cy,size*u,red,3,-1.57,-1.57+Math.PI*2*Math.max(.08,1-a.age/a.duration));
      label('!',cx+size*u,cy-18,29*u,red);
    }
  }
  function bossHud(){
    const a=g.boss,phase=a.boss.phases[a.phase],width=Math.min(.69*w,710*u),x=(w-width)/2;
    const paint=['#ff784e','#ffc443','#68e0ff','#8ded98','#e6a0ff','#ff4054'][g.c];
    rect(x-9,6,width+18,56*u,black);
    label(a.boss.number,x+4,20*u+4,14*u,paint,'left',width*.18,true);
    label(a.boss.name.toUpperCase(),w/2,20*u+4,23*u,cream,'center',width*.59);
    label('0'+(a.phase+1)+' / 03',x+width,20*u+5,13*u,paint,'right',width*.2,true);
    rect(x,38*u,width,13*u,'#45212a');rect(x,38*u,width*a.hp/a.max,13*u,paint);
    for(let j=1;j<32;j++)rect(x+width*j/32,38*u,1,13*u,'#18161e77');
    for(const hp of [a.bars[2],a.bars[2]+a.bars[1]])rect(x+width*hp/a.max,38*u,3,13*u,black);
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
    tag(w/2,72*u+4,line,color,.77);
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
    label(b.name.toUpperCase(),x,H*.32,42*u,cream,'left',W*.52);
    label('GEFAHRENSTUFE  '+b.risk,x,H*.49,15*u,red,'left',W*.52,true);
    b.phases.forEach((p,i)=>label('0'+(i+1)+'   '+p.hint,x,H*(.63+i*.107),22*u,cream,'left',W*.52));
    ctx.restore();
  }
  function titleCard(){
    rect(0,0,w,h,'#020709bc');
    label('K A P I T E L    0'+(g.c+1),w/2,h*.35,22*u,red,'center',w*.85,true);
    label(g.cfg.title.toUpperCase(),w/2,h*.48,77*u,cream,'center',w*.89);
    label(g.cfg.site.toUpperCase()+'   /   '+g.cfg.time+' UHR',w/2,h*.61,18*u,gold,'center',w*.89,true);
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
      rect(0,h*.1,w,h*.79,'#010407ed');label('HIGH SCORES',w/2,h*.21,53*u,red);
      const rows=scores().slice(0,6);
      if(!rows.length)label('Noch kein Eintrag',w/2,h*.46,22*u);
      rows.forEach((r,i)=>label((i+1)+'   '+r.name+'    '+r.score,w/2,h*(.33+i*.083),23*u,gold,'center',w*.9,true));
    }
    label(coarse?'ZUM STARTEN TIPPEN':'ZUM STARTEN SCHIESSEN',w/2,h*.94,24*u,gold);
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
      label('ENDE 0'+(g.ending+1)+'   ·   RANG '+g.grades.at(-1).grade,w/2,h*.07,19*u,gold);
      label(House.endings[g.ending][0],w/2,h*.15,44*u,cream,'center',w*.94);
    }
    if(m==='after'){
      const grade=g.grades.at(-1);
      if(g.c===5&&!g.rush){
        rect(0,h*.31,w,h*.19,'#3d0b0ccd');label('EVAKUIEREN!',w/2,h*.4,68*u,gold,'center',w*.88);
      }else if(grade){
        const {hits,accuracy,saved}=grade;
        rect(0,h*.25,w,h*.34,'#030910de');
        label((g.rush?'BOSS':'KAPITEL')+' 0'+(g.c+1)+'   /   RANG '+grade.grade,w/2,h*.38,60*u,gold,'center',w*.9);
        label(hits+' TREFFER   ·   '+accuracy+' %'+(g.rush?'':saved?'   ·   RETTUNG GELUNGEN':'   ·   PERSON VERMISST'),
          w/2,h*.51,20*u,cream,'center',w*.9,true);
      }
    }
    if(m==='over')rect(0,0,w,h,'rgba(0,0,0,'+Math.min(.86,g.t*.32)+')');
    if(['live','boss','rail','clear','exit'].includes(m)){
      if(g.damage>0){ctx.save();ctx.globalAlpha=g.damage*.28;rect(0,0,w,h,red);ctx.restore();}
      if(g.slow>0)rect(0,0,w,h,'#0c98ac1d');
      if(m!=='boss'){
        const title='0'+(g.c+1)+'   /   '+g.room.name.toUpperCase();
        rect(12,14,Math.min(.67*w,262*u),36*u,black);rect(12,14,4,36*u,red);
        label(title,23,14+18*u,19*u,cream,'left',Math.min(.62*w,241*u));
      }
      if(g.options.weapon&&g.active())for(const p of g.players)weaponView(p);
      for(const a of g.actors)threat(a);
      const e=g.event;
      if(e&&!e.done){
        const text=e.type==='water'?'PEGEL WÄHLEN':e.type==='save'?e.lock?'SCHLOSS TREFFEN':'DECKUNG GEBEN':g.cfg.switch.toUpperCase()+' TREFFEN';
        tag(w/2,portrait?100:69*u+8,text+' · '+Math.ceil(e.left)+' s',e.type==='save'?mint:gold,.78);
      }
      if(m==='boss'&&g.boss)bossHud();
      for(const p of g.players)hud(p);
      if(g.waiting)label('P2   ·   GAMEPAD VERBINDEN',w*.81,h*.82,17*u,gold,'center',w*.35);
      if(m==='rail'&&g.t<1.93)label(g.room.clue,22,20+47*u,15*u,gold,'left',w*.76,true);
      if(g.noticeTime>0)label(g.notice,w/2,Math.max(h*.23,90),23*u,gold,'center',w*.9);
      for(const p of g.labels)label('+'+p.points,p.x*w,p.y*h-32-(.54-p.life)*71,22*u,p.color);
      if(g.active()||m==='clear')for(const p of g.players)reticle(p);
      if(g.escape&&m==='clear'){
        label('LANDEPLATZ GESICHERT',w/2,h*.35,43*u,gold,'center',w*.96);
      }
      if(g.fade>0)rect(0,0,w,h,'rgba(1,4,6,'+g.fade+')');
    }
    subtitle();
  }
  resize();return {draw,resize};
};
