"use strict";
(() => {
  const {worlds,levels,powers}=DT;
  const step=1/120, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const approach=(x,to,d)=>clamp(to,x-d,x+d);
  // Phase zero is the centre of the first bright rung below the upper deck.
  const rungs={first:4,step:12,face:3};
  const climbPhase=(l,y)=>(y-l.hi+rungs.first+rungs.face/2)/rungs.step;
  const poseTime={landing:.075,takeoff:.09,release:.16,miss:.4};
  const decay=t=>t-step>1e-10?t-step:0;
  const height=(s,x,rise=s.rise)=>rise?s.y+rise*((x-s.a)/(s.b-s.a)-.5):s.y;
  const covers=(s,x,edge=0)=>s.gone<=0 && x>=s.a-edge && x<=s.b+edge;
  // radius, rolling speed, slope response, restitution, initial kick, mass
  const ammo={
    can:[15,135,570,.17,12,1], big:[21,106,830,.08,3,2], bounce:[15,155,400,.8,90,.75],
    tyre:[20,176,760,.52,20,1.2], tool:[17,93,910,0,0,2.5], burger:[21,99,340,.35,40,1.1],
    bucket:[16,117,530,.28,0,1.4], yarn:[16,143,290,.6,55,.56], box:[16,82,375,.12,15,.8],
    mint:[16,113,455,.33,38,.9], snow:[17,149,505,.38,38,1.1]
  };
  const lines={
    intro:["Ted","Die Dose bleibt hier!","Martin, du brauchst eine Baugenehmigung.","Betreten der Baustelle verboten!","Ich leite hier die Bauaufsicht.","Futter oder Feierabend!"],
    toss:["Ted","Noch eine Lieferung!","Vorsicht, frisch verpackt!","Die fliegt aufs Haus!","Einmal mit Schwung!","Nachschub von oben!"],
    hit:["Ted","Volltreffer!","Das gibt Abzüge in der B-Note.","Lieferung zugestellt.","Du stehst im Weg, Martin!"],
    ladder:["Martin","Wer hat diese Leiter montiert?","Gibt es hier keinen Lift?","Wie viele Sprossen denn noch?","Höhenangst? Ich doch nicht!"],
    wait:["Martin","Ich wollte eigentlich nur essen.","Die Aussicht ist schon gut.","War da eben ein Miauen?","Pause ist auch Training."],
    near:["Lara","Martin, hinter dir!","Haarscharf!","Das war fast deine Frisur.","Kopf runter!","Pass auf die Pfoten auf!"],
    late:["Lara","Du könntest dich langsam beeilen.","Ich wäre inzwischen selbst runtergelaufen.","Der Lift wäre längst da.","Die Uhr, Martin!"],
    help:["Lara","Ich halte die Maschine an!","Jetzt! Der Weg ist frei.","Der rote Knopf war richtig!","Du hast kurz freie Bahn!"],
    diana:["Diana","Das sieht doch ganz einfach aus.","Soll ich dir eine Leiter bestellen?","Ich drück mal hier.","Die Richtung war langweilig.","Hopp, Martin!"],
    gold:["Martin","Eine für den Heimweg.","Gold! Ist da Burger drin?","Gilt das als Spesen?","Die kommt ins Regal!"],
    close:["Ted","Wieso bist du schon hier?","Das ist mein Stockwerk!","Ich war das nicht!","Lara, rück die Dose raus!"],
    clear:["Lara","Na endlich!","Gehen wir jetzt essen?","Die Dose lag im Kühlschrank.","Das war knapp, Held!"]
  };
  const switches=["brake","valve","reader","radio","coil","rod","dial","reverse"];
  const hazards=["press","gate","wash","steam","arm","bolt","load"];
  const metal=["can","big","bounce","mint","bucket","tool"];
  const maxSwingEnergy=.75, gravity=1240, runSpeed=214, jumpSpeed=468, bootSpeed=627, hand=56;
  function create(id,mode="campaign",round=0,lives=mode==="time"?1:3,score=0){
    const L=levels[id], w=L.world, floors=[], ladders=[], devices=[], items=[],extras=[];
    function at(row,x){
      const s=floors.find(s=>s.row===row && x>=s.a && x<=s.b);
      if(!s)throw Error(L.name+" – kein Träger bei "+row+"/"+x);
      return height(s,x);
    }
    L.rows.forEach(({rails,spans,y},row)=>{
      for(const s of spans){
        const f={...s,row,y,base:y,gone:0,dx:0,dy:0};
        if(s.kind==="bridge"){f.end=s.b;f.b=f.a;f.gone=Infinity}
        floors.push(f);
        if(s.ladder)ladders.push({row,x:s.origin,lo:y-s.ladder,hi:y,carrier:f});
      }
      for(const entry of rails){
        const {x,skip=0,key}=typeof entry==="number"?{x:entry}:entry;
        const bottom=at(row-1,x)+skip,hi=at(row,x);
        ladders.push({x,lo:key?hi:bottom,bottom,hi,row,key,skip});
      }
    });
    for(const [kind,row,x,value,feet] of L.devices){
      if(kind==="bonus"||kind==="step"){
        const lo=at(row,x),hi=lo+value;
        const f={a:x-41,b:x+41,y:hi,base:hi,row,short:true,rise:0,kind:"steel",gone:0,dx:0,dy:0};
        floors.push(f);ladders.push({x,lo,hi,row,short:true});
        if(kind==="bonus")extras.push({kind:"helmet",x:x+21,y:hi+27});
      }else if(kind==="rope"||kind==="hook"){
        const y=L.rows[row].y+feet+hand+value;
        const d={kind,row,x,y,origin:x,length:value,angle:x>380?.53:-.53,omega:0,pendulum:true};
        locateBob(d,0);devices.push(d);
      }else{
        devices.push({kind,x,y:hazards.includes(kind)?L.rows[row].y:at(row,x),row,active:false,on:false,value:0,origin:x,
          key:kind==="dial"?value:null,force:value});
      }
    }
    const [power,r,x]=L.power;
    for(const [row,x] of L.gold)items.push({kind:"gold",x,y:at(row,x)+28});
    items.push({kind:power,x,y:at(r,x)+27});
    items.push(...extras);
    const goal={x:L.goal,y:at(L.rows.length-1,L.goal)};
    const p={x:L.start,y:at(0,L.start),vx:0,vy:0,dir:L.start<380?1:-1,
      floor:floors.find(f=>f.row===0&&covers(f,L.start)),ladder:null,rope:null,
      coyote:0,buffer:0,grip:0,detach:0,stun:0,immune:1,idle:0,walk:0,powers:{},jumping:false,
      flight:null,takeoff:0,landing:0,impact:0,ropeTime:0,grabDX:0,grabDY:0,release:0};
    const top=L.rows.at(-1).y, ted={x:380,y:top+79,pose:"watch",timer:0,miss:0,turn:0,
      ammo:worlds[w].ammo[0],next:2.05,aim:L.start,base:L.goal>380?176:584};
    return {L,w,mode,round,top,ted,p,floors,ladders,devices,items,goal,shots:[],events:[],fx:[],
      checkpoint:{x:p.x,y:p.y,floor:p.floor},keys:{},score,lives,time:0,left:L.limit,state:"play",
      gold:0,hits:0,used:0,wind:0,belt:1,slow:0,speech:null,talkAt:0,recent:[],dianaAt:8,
      aidAt:15,door:0,caught:0,unlocked:!L.boss,speed:mode==="endless"?1+1.75*round/(42+round):1+id*.012,
      camera:0,near:0,shake:0,flash:0};
  }
  function say(g,key,force=false){
    if(!force && g.time<g.talkAt)return;
    const [who,...options]=lines[key];
    const available=options.filter(s=>!g.recent.includes(s));
    const pool=available.length?available:options;
    const text=pool[Math.floor(g.time*7+g.L.id+g.ted.turn)%pool.length];
    g.recent=[...g.recent.slice(-8),text];
    g.speech={who,text,end:g.time+2.35}; g.talkAt=g.time+5.6;
  }
  function sound(g,id){g.events.push(id)}
  function burst(g,x,y,color,label="",n=8){
    g.fx.push({x,y,color,label,life:.72,n});
  }
  function points(g,x,y,n){
    g.score+=n; burst(g,x,y,"#ffdf40","+"+n);
  }
  function pose(g,name,t){g.ted.pose=name;g.ted.timer=t}
  function beltSpeed(g,s){return !g.slow&&s?.speed?s.speed*g.belt:0}
  function locateBob(d,carrier){
    const sin=Math.sin(d.angle),cos=Math.cos(d.angle);
    d.bx=d.x+d.length*sin;d.by=d.y-d.length*cos;
    d.vx=carrier+d.length*d.omega*cos;d.vy=d.length*d.omega*sin;
  }
  function swing(g,d,k,dt){
    const rider=g.p.rope===d, push=rider?(+!!k.right)-(+!!k.left):0;
    const last=d.x;
    if(d.kind==="hook")d.x=d.origin+78*Math.sin(g.time*1.55);
    // Semi-implicit Euler. A small motor keeps the empty ring within reach.
    // With a rider, pump in the direction of travel to build up energy.
    const accel= -1080*Math.sin(d.angle)+push*470+(rider?g.wind*2:0);
    d.omega+=(accel/d.length-d.omega*(rider?.23:.035))*dt;
    d.angle+=d.omega*dt;
    const energy=d.omega**2*d.length/2160+1-Math.cos(d.angle);
    if(!rider&&energy<1-Math.cos(.52))d.omega*=1.002;
    if(Math.abs(d.angle)>1.12){
      d.angle=Math.sign(d.angle)*1.12;d.omega*=-.18;
    }
    // Limit stored energy, so pumping cannot turn the ring into a catapult.
    const limit=Math.sqrt(2160/d.length*(maxSwingEnergy-1+Math.cos(d.angle)));
    d.omega=clamp(d.omega,-limit,limit);
    locateBob(d,(d.x-last)/dt);
  }
  // The same displacement carries feet, edge grips, ladder hands and rolling objects.
  function tickFloors(g,dt){
    for(const f of g.floors){
      f.dx=f.dy=0;
      if(f.kind==="bridge"){
        if(g.keys[f.key]){f.gone=0;f.b=Math.min(f.end,f.b+305*dt)}
        continue;
      }
      if(f.gone>0){
        f.gone=Math.max(0,f.gone-dt);
        if(!f.gone){f.y=f.base;f.falling=0}
        continue;
      }
      if(f.fall>0 && (f.fall-=dt)<=0){
        if(f.kind==="drop")f.falling=1;
        else f.gone=2.15;
        burst(g,(f.a+f.b)/2,f.y,"#ccdeeb");sound(g,"break");
      }
      let a=f.a,y=f.y;
      if(f.falling){
        f.falling+=gravity*dt;y-=f.falling*dt;
        if(y<f.base-125)f.gone=1.65;
      }
      if(f.kind==="tilt"){
        const load=g.p.floor===f?g.p.x-(f.a+f.b)/2:0;
        f.prevRise=f.rise;
        f.rise=approach(f.rise,clamp(-load*1.2,-39,39),dt*122);
      }
      if(f.range){
        if(f.key&&g.keys[f.key])f.elapsed=(f.elapsed||0)+dt;
        const phase=2*Math.PI*((f.key?f.elapsed||0:g.time)/f.period+(f.phase||0));
        const ride=clamp(.5-.59*Math.cos(phase),0,1);
        if(f.kind==="lift")y=f.base+(f.key&&!g.keys[f.key]?0:ride*f.range);
        else if(f.kind==="counter"){
          // The empty car descends. Martin's weight releases the heavier ballast.
          if(g.p.floor===f)f.hold=.66;
          f.hold=Math.max(0,(f.hold||0)-dt);
          y=approach(y,f.base+(f.hold?f.range:0),dt*f.range*2/f.period);
        }else if(f.kind==="gondola"){
          const angle=Math.asin(f.range/174)*Math.sin(phase);
          a=f.origin-f.half+174*Math.sin(angle);y=f.base+174*(1-Math.cos(angle));
        }else if(f.kind==="rotor"){
          a=f.origin-f.half+f.range*Math.cos(phase);y=f.base+f.range*Math.sin(phase);
        }else a=f.origin-f.half+(ride*2-1)*f.range;
      }
      f.dx=a-f.a;f.dy=y-f.y;
      if(f.range){f.a=a;f.b=a+2*f.half}
      f.y=y;
      for(const body of [g.p,...g.shots]){
        if(body.floor!==f)continue;
        if(f.gone){body.floor=null;continue}
        body.x+=f.dx;body.y+=f.dy;
      }
    }
    for(const l of g.ladders){
      if(l.carrier){
        l.x=l.carrier.a+l.carrier.half;
        l.hi=l.carrier.y;l.lo=l.hi-l.carrier.ladder;
        if(g.p.ladder===l){g.p.x=l.x;g.p.y+=l.carrier.dy}
      }
      if(l.key&&g.keys[l.key])l.lo=Math.max(l.bottom,l.lo-260*dt);
    }
  }
  function landing(g,x,from,to,edge=0){
    let best=null;
    for(const f of g.floors){
      if(!covers(f,x,edge))continue;
      const y=height(f,x);
      if(from>=y-f.dy-1 && to<=y && (!best||y>height(best,x)))best=f;
    }
    return best;
  }
  function adjoining(g,old,x){
    return g.floors.find(f=>f!==old && f.row===old.row && !f.range && !old.range &&
      covers(f,x) && Math.min(Math.abs(old.a-f.b),Math.abs(old.b-f.a))<=1 &&
      Math.abs(height(f,x)-height(old,x))<=12);
  }
  function ladderInReach(g,l,v){
    const p=g.p;
    if(l.hi-l.lo<10||Math.abs(l.x-p.x)>16)return false;
    if(p.floor)return Math.abs(p.y-(v>0?l.lo:l.hi))<=4;
    if(p.y<l.lo-3||p.y>l.hi+3)return false;
    // Do not attach from the underside of a landing or across an intervening beam.
    return !g.floors.some(f=>covers(f,l.x)&&height(f,l.x)>p.y+3&&height(f,l.x)<l.hi-3);
  }
  // A spring starts a scoring flight too, but releasing Jump must not cut it short.
  function startFlight(p,kind){
    p.flight=kind;p.jumping=kind!=="spring";
    p.takeoff=poseTime.takeoff;p.landing=p.release=0;
  }
  function stopFlight(p){
    p.flight=null;p.takeoff=p.landing=p.release=0;
  }
  function climb(g,l,v,dt,fast){
    const p=g.p,from=climbPhase(l,p.y);
    p.y+=v*156*dt*fast;
    const to=climbPhase(l,clamp(p.y,l.lo,l.hi));
    // Click on arrival at every other grip. Re-arm after half a rung so
    // reversing on the boundary cannot play the same click twice.
    if(p.lastClick!=null && Math.abs(to-p.lastClick)>=.5)p.lastClick=null;
    const grip=2*(v>0?Math.floor(to/2):Math.ceil(to/2));
    if((grip-from)*v>0 && grip!==p.lastClick){
      p.lastClick=grip;sound(g,"climb");
    }
  }
  function grab(g,p,d){
    const transfer=p.fromRope&&p.fromRope!==d;
    g.prompt="Mit ← und → schwingen";
    stopFlight(p);p.ropeTime=0;
    p.grabDX=p.x-d.bx;p.grabDY=p.y+hand-d.by;
    p.rope=d;p.ladder=p.floor=p.edge=null;p.grip=p.coyote=p.buffer=0;
    p.jumping=false;p.fromRope=null;
    const tangential=p.vx*Math.cos(d.angle)+p.vy*Math.sin(d.angle);
    d.omega=clamp(d.omega*.65+.35*tangential/d.length,-2.45,2.45);
    sound(g,transfer?"transfer":"grip");
    burst(g,d.bx,d.by,"#ffe96b",transfer?"Wechsel!":"",5);
  }
  function move(g,k,dt,path){
    const p=g.p, h=(+!!k.right)-(+!!k.left), v=(+!!k.up)-(+!!k.down), fast=p.powers.speed?1.4:1;
    const heavy=g.mode==="automat" && p.powers.hammer>0;
    p.buffer=heavy?0:k.jumpPress?.14:Math.max(0,p.buffer-dt);
    p.grip=k.usePress?.18:Math.max(0,p.grip-dt);
    if(p.floor){p.coyote=.095;p.carry=beltSpeed(g,p.floor)+p.floor.dx/dt}
    else p.coyote=Math.max(0,p.coyote-dt);
    p.immune=Math.max(0,p.immune-dt);p.detach=Math.max(0,p.detach-dt);
    for(const key of Object.keys(p.powers))if(p.powers[key]>0)p.powers[key]=Math.max(0,p.powers[key]-dt);
    if(p.stun>0){p.stun-=dt;return}
    if(h)p.dir=h;
    p.idle=h||v||k.jump||k.use?0:p.idle+dt;
    if(p.idle>5)say(g,"wait");
    p.duck=!!(p.floor && v<0 && !h);
    if(!heavy && !p.detach && !p.ladder && !p.rope && !p.edge && v){
      const l=g.ladders.find(l=>ladderInReach(g,l,v));
      if(l){
        stopFlight(p);p.lastClick=null;
        p.ladder=l;p.x=l.x;p.vx=p.vy=p.coyote=0;p.floor=null;p.jumping=false;say(g,"ladder");
      }
    }
    if(p.edge){
      const {f,dir}=p.edge;
      p.x=(dir>0?f.a:f.b)-dir*7;p.y=height(f,p.x+dir*7)-32;
      if(f.gone||v<0||h===-dir){p.edge=null;p.detach=.22}
      else if(v>0||k.usePress||p.buffer){
        p.x+=dir*15;p.floor=f;p.y=height(f,p.x);p.edge=null;p.buffer=0;
      }
      return;
    }
    const attached=p.rope;
    if(!p.rope&&(p.grip||k.use)&&!p.ladder&&!p.floor){
      const d=g.devices.find(r=>r.pendulum&&(!p.detach||r!==p.fromRope)&&
        Math.hypot(p.x-r.bx,p.y+hand-r.by)<=28);
      if(d)grab(g,p,d);
    }
    if(p.rope){
      const d=p.rope;
      p.x=d.bx;p.y=d.by-hand;p.vx=d.vx;p.vy=d.vy;
      if(!attached||(!p.buffer&&!k.usePress))return;
      // The swing up to release is a grip, not part of the new jump.
      path.x=p.x;path.y=p.y;
      if(p.buffer){p.vx+=h*103;p.vy+=385;startFlight(p,"ring");sound(g,"launch")}
      p.release=poseTime.release;p.releaseVX=p.vx;p.releaseVY=p.vy;
      g.prompt="";p.fromRope=d;p.rope=null;p.detach=.28;p.grip=p.buffer=p.coyote=0;
    }else if(p.buffer&&(p.coyote||p.ladder)){
      if(p.ladder){path.x=p.x;path.y=p.y}
      p.vy=p.powers.boots?bootSpeed:jumpSpeed;
      p.vx+=p.ladder?(p.ladder.carrier?.dx||0)/dt:p.carry;
      p.ladder=p.floor=null;p.coyote=p.buffer=0;p.detach=.17;
      startFlight(p,"jump");sound(g,"jump");burst(g,p.x,p.y,"#fff3ce","",5);
    }
    if(p.ladder){
      const l=p.ladder;
      if(v)climb(g,l,v,dt,fast);
      if(p.y<=l.lo||p.y>=l.hi||(!v && h)){
        p.y=clamp(p.y,l.lo,l.hi);p.ladder=null;p.detach=.095;
        p.floor=g.floors.find(f=>covers(f,p.x)&&Math.abs(height(f,p.x)-p.y)<3)||null;
        if(p.floor)p.y=height(p.floor,p.x);
      }
      return;
    }
    const ice=p.floor?.kind==="ice", speed=(p.duck?77:runSpeed)*fast;
    const glide=!p.floor&&Math.abs(p.vx)>speed&&Math.sign(p.vx)===h;
    p.vx=approach(p.vx,h*speed,(ice?400:p.floor?1890:glide?100:1190)*dt);
    const before=p.y,prevX=p.x;
    p.x=clamp(p.x+(p.vx+beltSpeed(g,p.floor)+(p.floor?0:g.wind))*dt,15,745);
    if(p.floor){
      for(const d of g.devices)if(d.kind==="crate"&&Math.abs(p.y-d.y)<5){
        const dir=Math.sign(p.x-prevX);
        if(dir&&(d.x-prevX)*dir>=24&&(d.x-p.x)*dir<25){
          if(!d.on)d.x=clamp(p.x+dir*25,d.force,d.origin+74);
          p.x=d.x-dir*25;
          if(d.x===d.force&&!d.on){d.on=g.keys.weight=true;sound(g,"switch");burst(g,d.x,d.y,"#65ffca")}
        }
      }
      if(!covers(p.floor,p.x,4))p.floor=adjoining(g,p.floor,p.x)||p.floor;
      if(covers(p.floor,p.x,4)){
        p.y=height(p.floor,p.x);p.fromRope=null;
        if(p.floor.delay&&!(p.floor.fall>0||p.floor.falling))p.floor.fall=p.floor.delay;
        p.walk+=Math.abs(p.vx)*dt*.074;
        if(h && Math.floor(p.walk*2)!==Math.floor((p.walk-Math.abs(p.vx)*dt*.074)*2))
          burst(g,p.x-p.dir*9,p.y,"#fff4d3","",3);
        return;
      }
      p.floor=null;
    }
    if(p.jumping&&!k.jump)p.vy=Math.min(200,p.vy);
    p.vy-=gravity*dt;p.y+=p.vy*dt;
    if(p.vy<=0){
      p.floor=landing(g,p.x,before,p.y,4);
      if(p.floor){
        const f=p.floor,close=Math.min(p.x-f.a,f.b-p.x)<10;
        // Keep the unsnapped flight segment for shots(), clipped at touchdown.
        const ground=height(f,p.x),oldGround=height(f,path.x+f.dx,f.prevRise)-f.dy;
        const gap=path.y-oldGround,fall=gap+ground-p.y;
        path.endY=p.y;path.until=fall>0?clamp(gap/fall,0,1):0;
        p.impact=Math.max(0,(ground-oldGround)/dt-p.vy);p.landing=poseTime.landing;
        p.takeoff=p.release=0;
        p.y=ground;p.vy=0;p.jumping=false;p.fromRope=null;
        if(close)sound(g,"edge");
        burst(g,p.x,p.y,"#fff6d2","",5);
      }else if(!p.detach && h && v>=0){
        for(const f of g.floors){
          const edge=h>0?f.a:f.b,y=height(f,edge);
          if(!f.gone && (edge-p.x)*h>4 && (edge-p.x)*h<14 && y-p.y>0 && y-p.y<27){
            stopFlight(p);p.edge={f,dir:h};p.x=edge-h*7;p.y=y-32;p.vx=p.vy=p.coyote=0;sound(g,"edge");break;
          }
        }
      }
    }
  }

  function hit(g,falling=false){
    const p=g.p;
    if(p.immune||g.state!=="play")return;
    if(p.powers.helmet&&falling){p.immune=.7;sound(g,"clang");return}
    if(p.powers.shield){p.powers.shield=0;p.immune=1.6;burst(g,p.x,p.y+26,"#87fbcf","Geschützt");sound(g,"clang");return}
    stopFlight(p);g.hits++;g.lives--;p.hurtAt=g.time;g.shake=.27;p.immune=2.25;p.stun=.39;
    sound(g,"hit");burst(g,p.x,p.y+32,"#ff6439","Autsch!");
    pose(g,g.hits%2?"cheer":"laugh",1.15);say(g,"hit",true);
    if(!g.lives)g.state="lost";
  }
  function throwItem(g,type,x,y,dir){
    const [r,speed,slope,bounce,kick,mass]=ammo[type];
    g.shots.push({type,x,y,r,speed:speed*g.speed,slope,bounce,mass,vx:dir*speed*g.speed,vy:38+kick,
      age:0,spin:0,lands:0,turn:0});
    sound(g,"throw");
  }
  function tedTick(g,dt){
    const t=g.ted, p=g.p, close=p.y>g.top-125;
    t.miss=decay(t.miss);
    const brakes=g.L.boss&&g.w===0?g.used:0;
    t.x=t.base+Math.sin(g.time*(g.w===2?1.45:.73))*(g.w===2?109:g.L.boss?72:24)*(1-brakes/2);
    if(close && !t.startled){pose(g,"scared",.65);say(g,"close");t.startled=true}
    if(!close)t.startled=false;
    if(t.timer>0)t.timer-=dt;
    else t.pose=close?(p.y>g.top-28?"flee":"nervous"):["watch","lick","point","sit","stomp","watch"][Math.floor(g.time/3)%6];
    t.look=clamp((p.x-t.x)/215,-1,1);
    t.lookDown=clamp((t.y-p.y)/430,0,1);
    const old=t.next;
    t.next-=dt*(g.slow?.42:1);
    if(t.next>1.28)t.aim=p.x;
    if(t.next<=1.28 && old>1.28){
      t.dir=t.aim<t.x?-1:1;
      t.drop=(g.w>0||g.L.boss)&&t.turn%3===1&&!close;
      if(t.drop){
        // A locked target and a visible warning give Martin time to step away.
        const targets=g.floors.filter(f=>!f.gone&&!f.range&&f.y>p.y+45&&f.y<g.top);
        const target=targets.sort((a,b)=>a.y-b.y)[0];
        if(target){t.targetX=clamp(t.aim,target.a+18,target.b-18);t.targetY=target.y}
        else t.drop=false;
      }
      sound(g,g.L.boss?"boss":"warn");say(g,"toss");
    }
    if(t.next<=1.28 && t.pose==="miss")t.timer=0;
    if(t.next<=1.28 && t.timer<=0)t.pose=t.next>.95?"reach":t.next>.5?"lift":"windup";
    if(t.next<=0){
      const pool=worlds[g.w].ammo;
      throwItem(g,t.ammo,t.x+t.dir*35,t.y+35,t.dir);
      if(t.drop){
        const b=g.shots.at(-1),flight=(b.vy+Math.sqrt(b.vy**2+2*(735+b.mass*120)*(b.y-b.r-t.targetY)))/(735+b.mass*120);
        b.vx=(t.targetX-b.x)/flight;b.dropTo=t.targetY;b.rollDir=t.dir;t.drop=false;
      }
      t.turn++;t.ammo=pool[t.turn%pool.length];pose(g,"throw",.38);
      t.next=Math.max(1.93,(g.L.boss?3.04:3.65)/g.speed-(close?.32:0));
    }
    if(g.L.diana && g.time>=g.dianaAt){
      if(!g.devices.some(d=>d.kind==="reverse"&&!d.on))g.belt*=-1;
      g.dianaAt+=9;
      throwItem(g,g.w===1?"burger":"box",g.L.goal>380?66:694,g.top+57,g.L.goal>380?1:-1);
      say(g,"diana",true);sound(g,"switch");
    }
    if(g.time>=g.aidAt){
      g.slow=3.2;g.aidAt+=19;say(g,"help",true);sound(g,"switch");
    }
    g.slow=Math.max(0,g.slow-dt);
  }
  function nearMiss(g,b,path,start){
    const p=g.p;
    if(!p.flight||p.stun>0||b.passed||b.touched)return;
    const d0=path.x-start.x,d1=p.x-b.x,change=d1-d0;
    // The destination owns an exact tie. Leaving a tie (or staying tied)
    // cannot be a second crossing, even if the first was too high.
    if(!((d0<0&&d1>=0)||(d0>0&&d1<=0))||!Number.isFinite(change)||!change)return;
    const u=-d0/change;
    if(u>path.until)return;
    const feet=path.y+((path.endY??p.y)-path.y)*u;
    const top=start.top+(b.y+b.r-start.top)*u;
    if(!(feet-top> -4 && feet-top<79))return;
    b.passed=true;
    points(g,path.x+(p.x-path.x)*u,feet+45,125);
    if(!g.near)say(g,"near",true);
    g.near=.82;sound(g,"near");
    const t=g.ted;
    t.miss=poseTime.miss;
    if(t.next>1.28 && t.pose!=="throw")pose(g,"miss",t.miss);
  }
  function shots(g,dt,path,starts){
    const p=g.p;
    for(const [i,b] of g.shots.entries()){
      b.age+=dt;
      if(b.target){
        const dx=b.target.x-b.x,dy=b.target.y+44-b.y;
        const dist=Math.hypot(dx,dy);
        if(dist<10){
          b.dead=true;g.caught++;sound(g,"clang");burst(g,b.x,b.y,"#7ffff0","Klack!");
          if(g.caught>=2)g.unlocked=true;
        }else{
          const part=Math.min(1,dt*575/dist);
          b.x+=dx*part;b.y+=dy*part;b.spin+=9*dt;
        }
        continue;
      }
      const was=b.y-b.r, prev=b.x;
      // tedTick appends new throws after move. Only the projectile moves
      // during their first update, with Martin already at his destination.
      const start=starts[i]??{x:b.x,top:b.y+b.r};
      const flight=starts[i]?path:{x:p.x,y:p.y,until:p.floor?0:1};
      if(b.ladder){
        const l=b.ladder;
        start.x=b.x=l.x;b.y-=dt*184;b.spin+=dt*8;
        if(b.y-b.r<=l.lo){b.ladder=null;b.vx*=-1;b.vy=-80;b.y=l.lo+b.r+1}
      }
      const magnet=g.devices.find(d=>d.kind==="magnet"&&d.active&&Math.abs(d.x-b.x)<77&&Math.abs(d.y-b.y)<87);
      if(magnet && metal.includes(b.type) && !b.pulled){
        b.vy=357;b.floor=null;b.pulled=true;b.vx=Math.sign(magnet.x-b.x)*90;
      }
      if(b.floor&&!b.ladder){
        const f=b.floor;
        b.vx=approach(b.vx,Math.sign(b.vx)*b.speed,34*dt)-b.slope*f.rise/(f.b-f.a)*dt;
        b.vx=clamp(b.vx,-b.speed*1.65,b.speed*1.65);
        if(b.type==="box")b.vx*=1-dt*.38;
      }
      if(!b.ladder){
        b.x+=(b.vx+beltSpeed(g,b.floor))*dt;b.spin+=(b.x-prev)/b.r;
        if(b.x<0||b.x>760){
          b.x=clamp(b.x,0,760);b.vx*=-1;b.turn++;
        }
        if(b.floor && !b.descended && ["can","big","tool","tyre"].includes(b.type)){
          const l=g.ladders.find(l=>!l.carrier&&!l.short&&!l.skip&&l.lo<l.hi-12&&l.row===b.floor.row&&
            (prev-l.x)*(b.x-l.x)<=0&&Math.abs(p.x-l.x)<210);
          if(l){b.ladder=l;b.floor=null;b.descended=true;b.vy=0;sound(g,"clang")}
        }
        if(b.floor && !covers(b.floor,b.x))b.floor=adjoining(g,b.floor,b.x)||null;
        if(b.floor)b.y=height(b.floor,b.x)+b.r;
        else if(!b.ladder){
          b.vy-=(735+b.mass*120)*dt;b.y+=b.vy*dt;
          const f=b.vy<0 && (b.dropTo==null||b.y-b.r<=b.dropTo+16) && landing(g,b.x,was,b.y-b.r);
          if(f){
            b.y=height(f,b.x)+b.r;
            const impact=-b.vy;
            if(b.dropTo!=null){b.vx=b.speed*b.rollDir;delete b.dropTo}
            b.lands++;
            if(impact>140)sound(g,b.type==="tyre"?"bounce":"roll");
            if(b.type==="snow" && b.lands>=2)b.dead=true;
            if(b.type==="bucket" && !b.spilled){b.spilled=true;burst(g,b.x,b.y,"#41dfff","",14);b.vx*=-.81}
            if(b.type==="yarn"&&b.lands%3===0)b.vx*=-1;
            if(impact*b.bounce>77 && b.lands<8)b.vy=impact*b.bounce;
            else {b.floor=f;b.vy=0}
          }
        }
      }
      if(b.type==="mint"&&b.age>3.7){
        if(!b.burst){b.burst=true;burst(g,b.x,b.y,"#a7ff66","Puff!",17);sound(g,"break")}
        b.r=39;if(b.age>4.02)b.dead=true;
      }
      if(b.dead){burst(g,b.x,b.y,"#f1fcff");continue}
      const dx=Math.abs(p.x-b.x), dy=Math.abs(p.y+(p.duck?12:21)-b.y);
      if(p.powers.hammer && dx<52 && dy<54){b.dead=true;points(g,b.x,b.y,200);sound(g,"clang");continue}
      if(dx<b.r+8 && dy<b.r+(p.duck?9:15)){
        b.touched=true;
        if(!p.immune){hit(g,b.vy<-65);b.dead=true}
      }else nearMiss(g,b,flight,start);
      if(b.y<-50 || b.age>13 || b.turn>3 || (b.floor?.row===0 && b.age>8))b.dead=true;
    }
    g.shots=g.shots.filter(b=>!b.dead);
  }


  function resetFall(g){
    const p=g.p;
    stopFlight(p);
    // A fall caused by a hit costs one life in total.
    if(p.hurtAt==null||g.time-p.hurtAt>.85){g.lives--;g.hits++;sound(g,"hit")}
    p.hurtAt=null;pose(g,"laugh",1);say(g,"hit",true);
    if(!g.lives){g.state="lost";return}
    Object.assign(p,g.checkpoint,{vx:0,vy:0,coyote:0,buffer:0,grip:0,detach:0,stun:0,immune:1.6,
      jumping:false,ladder:null,rope:null,edge:null,fromRope:null});
    for(const f of g.floors)if(f.delay){f.gone=f.fall=f.falling=0;f.y=f.base}
    g.shots=[];burst(g,p.x,p.y,"#98ffe8","Weiter!");
  }
  function deviceTick(g,k,dt){
    const p=g.p;
    g.wind=g.L.wind&&!(g.w===3&&g.L.boss&&g.unlocked)?Math.sin(g.time*1.13)*g.L.wind:0;
    g.prompt="";
    if(g.door>0){
      g.door=Math.max(0,g.door-dt);
      if(!g.door){g.unlocked=false;g.devices.find(d=>d.kind==="reader").on=false;g.used--}
    }
    for(const d of g.devices){
      if(d.pendulum){
        swing(g,d,k,dt);
        if(p.rope===d)g.prompt="Mit ← und → schwingen";
        else if(!p.rope&&Math.hypot(p.x-d.bx,p.y+hand-d.by)<90)g.prompt="Halten zum Greifen";
        continue;
      }
      if(d.kind==="load"){
        const angle=.94*Math.sin(g.time*2.7);
        d.x=d.origin+Math.sin(angle)*d.force;
        d.y=g.L.rows[d.row].y+d.force*(1-Math.cos(angle));
      }
      if(d.kind==="press"||d.kind==="magnet"){
        d.x=d.origin+16*Math.sin(g.time*2+d.row);
        const platform=g.floors.find(f=>f.row===d.row&&covers(f,d.origin));
        if(platform)d.y=height(platform,d.origin);
      }
      const dx=Math.abs(p.x-d.x),dy=p.y-d.y,nearby=dx<33&&Math.abs(dy)<12&&p.floor;
      if(d.kind==="flag"&&nearby&&!d.on&&
          !g.devices.some(s=>switches.includes(s.kind)&&!s.on&&s.row<d.row)){
        d.on=true;g.checkpoint={x:d.x,y:d.y,floor:p.floor};
        sound(g,"flag");burst(g,d.x,d.y,"#9cffe2","Gesichert");
      }
      if(d.kind==="spring"&&p.floor&&dx<21&&Math.abs(dy)<7){
        p.vy=d.force;p.vx+=beltSpeed(g,p.floor);p.coyote=p.buffer=0;
        p.floor=null;startFlight(p,"spring");p.detach=.18;d.pulse=.34;sound(g,"bounce");
      }
      if(d.pulse>0)d.pulse-=dt;
      if(hazards.includes(d.kind)||d.kind==="magnet"){
        const period=d.kind==="bolt"?4.65:3.9, phase=(g.time+d.origin*.013)%period;
        const previous=d.warn;
        const stopped=g.slow || (g.L.boss&&g.unlocked&&["press","gate","bolt","arm"].includes(d.kind));
        d.warn=!stopped&&phase>=period-1.9&&phase<period-.83;
        d.active=!stopped&&phase>=period-.83;
        if(d.kind==="load"){d.active=true;d.warn=false}
        if(d.warn&&!previous)sound(g,"warn");
        if(d.active&&d.kind==="bolt"&&!d.fired){g.flash=.13;d.fired=true;sound(g,"boss")}
        if(!d.active)d.fired=false;
        if(d.active&&hazards.includes(d.kind)&&dx<(d.kind==="arm"?36:22)&&
          dy>-(d.kind==="load"?34:13)&&dy<(d.kind==="gate"?32:d.kind==="bolt"?86:d.kind==="load"?23:55))hit(g,d.kind==="press");
      }
      if(!switches.includes(d.kind)||d.on)continue;
      if(!nearby){if(d.kind==="valve")d.value=0;continue}
      g.prompt={brake:"Bremse lösen",valve:"Ventil halten",reader:"Schranke öffnen",
        radio:"Funk einschalten",coil:"Magnet umpolen",rod:"Dose einsetzen",reverse:"Band umdrehen",
        dial:{stairs:"Leiter ausfahren",ticket:"Ticket holen",line:"Brücke ausfahren",feed:"Strom einschalten",
          roof:"Dachlift starten",pump:"Zulauf öffnen"}[d.key]}[d.kind];
      if(d.kind==="radio"&&d.row>0){
        if(!g.used){g.prompt="Erst zum unteren Funkmast";continue}
        if(Math.abs(g.wind)>20){g.prompt="Windstille abwarten";continue}
      }
      if(d.kind==="rod"&&g.used>=g.gold){g.prompt="Goldene Dose holen";continue}
      if(d.kind==="reader"&&!g.keys.ticket){g.prompt="Erst das Ticket holen";continue}
      if(d.kind==="coil"&&!g.keys.feed){g.prompt="Erst den Strom einschalten";continue}
      if(d.kind==="dial"&&d.key==="roof"&&g.used<2){g.prompt="Erst beide Ableiter laden";continue}
      if(d.kind==="valve"){
        if(!g.keys.pump){g.prompt="Erst den Zulauf öffnen";continue}
        d.value=k.use?d.value+dt:0;
        if(d.value<1.2)continue;
      }else if(!k.usePress)continue;
      d.on=true;g.used++;sound(g,"switch");
      if(!d.scored){points(g,d.x,d.y+41,250);d.scored=true}
      if(d.key)g.keys[d.key]=true;
      if(d.kind==="reverse")g.belt*=-1;
      if(d.kind==="reader")g.door=8;
      if(d.kind==="valve")burst(g,d.x,d.y+16,"#aeffff","Psssch!",21);
      if(d.kind==="rod"){g.flash=.21;sound(g,"boss")}
      if(d.kind==="coil"){g.ted.ammo="big";g.ted.next=Math.min(1.5,g.ted.next)}
      if(g.L.boss){
        g.unlocked=d.kind!=="coil"&&g.devices.every(s=>!switches.includes(s.kind)||s.on);
        pose(g,"nervous",.84);g.reaction=.85;
        const replies=[["Martin","Eine Bremse weniger, Chef!"],["Diana","Kühlung läuft!"],
          ["Lara","Das Ticket nicht verlieren!"],["Martin","Hört mich jemand?"],
          ["Ted","Meine Dosen!"],["Lara","Jetzt aufs Dach!"]];
        const [who,text]=replies[g.w];g.speech={who,text,end:g.time+1.7};g.talkAt=g.time+2.1;
      }
    }
    if(g.w===4&&g.L.boss&&g.devices.some(d=>d.kind==="coil"&&d.on)&&!g.unlocked){
      const coil=g.devices.find(d=>d.kind==="coil");
      let needed=2-g.caught-g.shots.filter(b=>b.target).length;
      for(const b of g.shots)if(needed>0&&metal.includes(b.type)&&!b.target){
        b.target=coil;b.floor=b.ladder=null;needed--;
      }
    }
    if(p.edge)g.prompt="Hochziehen";
  }
  function objective(g){
    if(g.unlocked)return g.door>0?"Zum Ausgang · "+g.door.toFixed(1)+" s":"Erreiche Lara";
    if(g.w===0)return "Kranbremsen lösen · "+g.used+"/2";
    if(g.w===1&&g.keys.pump)return "Ventile halten · "+(g.used-1)+"/2";
    if(g.w===2&&g.keys.ticket)return "Am Leser E drücken · dann zu Lara";
    if(g.w===3&&g.used)return "Zweiter Mast · schwachen Wind abwarten";
    if(g.w===4&&g.used)return g.used===1?"Magnet mit E umpolen":"Magnet aktiv · "+g.caught+"/2";
    if(g.w===5)return g.used<2?"Blitzableiter laden · "+g.used+"/2":"Dachlift mit E starten";
    return g.L.hint;
  }
  function tick(g,k={}){
    if(g.state!=="play")return;
    const dt=step,p=g.p;
    g.time+=dt;g.left-=dt;
    if(g.left<=0){g.state="lost";g.left=0;return}
    g.shake=Math.max(0,g.shake-dt);g.near=Math.max(0,g.near-dt);g.flash=Math.max(0,g.flash-dt);
    if(!g.speech)say(g,"intro");
    if(g.left<16)say(g,"late");
    if(g.reaction>0)g.reaction-=dt;
    p.landing=decay(p.landing);p.takeoff=decay(p.takeoff);p.release=decay(p.release);
    if(p.rope)p.ropeTime+=dt;
    // Snapshot in world space before carriers, belts and devices move.
    const path={x:p.x,y:p.y,until:1};
    const starts=g.shots.map(b=>({x:b.x,top:b.y+b.r}));
    tickFloors(g,dt);deviceTick(g,k,dt);
    if(g.state!=="play")return;
    move(g,k,dt,path);
    if(p.y<-64){resetFall(g);return}
    tedTick(g,dt);shots(g,dt,path,starts);
    if(p.floor)p.flight=null;
    if(g.state!=="play")return;
    for(const i of g.items){
      if(!i.taken && Math.abs(i.x-p.x)<25 && Math.abs(i.y-p.y-23)<33){
        i.taken=true;
        if(i.kind==="gold"){g.gold++;points(g,i.x,i.y,500);say(g,"gold")}
        else{
          p.powers[i.kind]=i.kind==="shield"?-1:12;
          burst(g,i.x,i.y,"#fff38b",powers[i.kind]);
        }
        sound(g,i.kind);
      }
    }
    g.fx=g.fx.filter(f=>(f.life-=dt)>0);
    if(p.floor?.row===g.L.rows.length-1 && Math.abs(p.x-g.goal.x)<34 && Math.abs(p.y-g.goal.y)<28){
      if(g.unlocked){
        g.state="won";p.immune=0;g.rating=1+Number(g.gold===3)+Number(g.time<=g.L.par&&!g.hits);
        g.score+=Math.round(g.left*10)+500*g.rating;say(g,"clear",true);pose(g,"flee",2);sound(g,"win");
      }else g.prompt="Aufgabe abschliessen";
    }
  }
  Object.assign(DT,{create,tick,step,maxSwingEnergy,gravity,runSpeed,jumpSpeed,bootSpeed,hand,height,clamp,objective,beltSpeed,ammo,switches,hazards,lines,rungs,climbPhase,poseTime});
})();
