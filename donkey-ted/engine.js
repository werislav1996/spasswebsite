"use strict";
(() => {
  const {worlds,levels,powers}=DT;
  const step=1/120, pitch=110, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const approach=(x,to,d)=>clamp(to,x-d,x+d);
  const height=(s,x)=>s.y+s.rise*((x-s.a)/(s.b-s.a)-.5);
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
  const switches=["brake","valve","reader","radio","coil","rod"];
  const hazards=["press","gate","wash","steam","arm","bolt"];
  const moving=["lift","slide","gondola","swing","car"];
  const metal=["can","big","bounce","mint","bucket","tool"];
  function create(id,mode="campaign",round=0,lives=mode==="time"?1:3,score=0){
    const L=levels[id], w=L.world, floors=[], ladders=[], devices=[], items=[];
    function at(row,x){
      const s=floors.find(s=>s.row===row && covers(s,x));
      if(!s) throw Error(L.name+" – kein Träger bei "+row+"/"+x);
      return height(s,x);
    }
    L.rows.forEach(({rails,spans},row)=>{
      for(const [a,b,rise,kind] of spans) floors.push({a,b,rise,kind,row,y:row*pitch,gone:0});
      for(const x of rails) ladders.push({x,lo:at(row-1,x),hi:at(row,x),row});
    });
    for(const [kind,row,x,range] of L.devices){
      if(moving.includes(kind)){
        const half=kind==="car"?53:39;
        floors.push({a:x-half,b:x+half,y:row*pitch,kind,rise:0,row,range,origin:x,gone:0,half});
      }else if(kind==="rope") devices.push({kind,x,y:row*pitch+169,row});
      else devices.push({kind,x,y:at(row,x),row,active:false,on:false,value:0});
    }
    const [power,r,x]=L.power;
    for(const [row,x] of L.gold) items.push({kind:"gold",x,y:at(row,x)+28});
    items.push({kind:power,x,y:at(r,x)+27});
    const goal={x:L.goal,y:at(L.rows.length-1,L.goal)};
    const p={x:L.start,y:0,vx:0,vy:0,dir:L.start<380?1:-1,floor:floors[0],ladder:null,
      coyote:0,buffer:0,detach:0,stun:0,immune:1,idle:0,walk:0,powers:{},jumping:false};
    const top=pitch*(L.rows.length-1), ted={x:380,y:top+79,pose:"watch",timer:0,turn:0,
      ammo:worlds[w].ammo[0],next:2.05,aim:L.start,base:L.goal>380?176:584};
    return {L,w,mode,round,top,ted,p,floors,ladders,devices,items,goal,shots:[],events:[],fx:[],
      score,lives,time:0,left:L.limit,state:"play",gold:0,hits:0,used:0,wind:0,belt:1,
      slow:0,speech:null,talkAt:0,recent:[],dianaAt:8,aidAt:15,door:0,caught:0,
      unlocked:!L.boss,speed:mode==="endless"?1+1.75*round/(42+round):1+id*.012,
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
  function beltSpeed(g,s){return !g.slow && s ? (s.kind==="left"?-1:s.kind==="right"?1:0)*g.belt*68:0}
  function tickFloors(g,dt){
    for(const f of g.floors){
      if(f.gone>0)f.gone=Math.max(0,f.gone-dt);
      if(f.fall>0 && (f.fall-=dt)<=0){
        f.gone=3;burst(g,(f.a+f.b)/2,f.y,"#ccdeeb");sound(g,"break");
      }
      if(!f.range)continue;
      const phase=g.time*(f.kind==="lift"?1.28:1.67)+f.row;
      const dx=f.kind==="lift"?0:f.range*Math.sin(phase);
      const dy=f.kind==="lift"?f.range*(.5-.5*Math.cos(phase)):
        ["swing","gondola"].includes(f.kind)?dx*dx/330:0;
      const a=f.origin+dx-f.half,y=f.row*pitch+dy;
      if(g.p.floor===f){g.p.x+=a-f.a;g.p.y+=y-f.y}
      for(const b of g.shots)if(b.floor===f){b.x+=a-f.a;b.y+=y-f.y}
      f.a=a;f.b=a+f.half*2;f.y=y;
    }
  }
  function landing(g,x,from,to,edge=0){
    let best=null;
    for(const f of g.floors){
      if(!covers(f,x,edge))continue;
      const y=height(f,x);
      if(from>=y-1 && to<=y && (!best||y>height(best,x)))best=f;
    }
    return best;
  }
  // Crossing a bolted seam is a step, not a fall through the higher beam.
  function adjoining(g,old,x){
    return g.floors.find(f=>f!==old && f.row===old.row && !f.range && !old.range &&
      covers(f,x) && Math.min(Math.abs(old.a-f.b),Math.abs(old.b-f.a))<=1 &&
      Math.abs(height(f,x)-height(old,x))<=12);
  }
  function move(g,k,dt){
    const p=g.p, h=(+!!k.right)-(+!!k.left), v=(+!!k.up)-(+!!k.down), fast=p.powers.speed?1.4:1;
    p.buffer=k.jumpPress?.14:Math.max(0,p.buffer-dt);
    p.coyote=p.floor?.095:Math.max(0,p.coyote-dt);
    p.immune=Math.max(0,p.immune-dt); p.detach=Math.max(0,p.detach-dt);
    for(const key of Object.keys(p.powers))if(p.powers[key]>0)p.powers[key]=Math.max(0,p.powers[key]-dt);
    if(p.stun>0){p.stun-=dt;return}
    if(h)p.dir=h;
    p.idle=h||v||k.jump||k.use?0:p.idle+dt;
    if(p.idle>5)say(g,"wait");
    p.duck=!!(p.floor && v<0 && !h);
    if(!p.detach && !p.ladder && !p.rope && v){
      const l=g.ladders.find(l=>Math.abs(l.x-p.x)<23 && (v>0 ?
        p.y>=l.lo-6 && p.y<l.hi-3:p.y>l.lo+3 && p.y<=l.hi+7));
      if(l){
        p.ladder=l;p.x=l.x;p.vx=p.vy=0;p.floor=p.edge=null;p.jumping=false;say(g,"ladder");
      }
    }
    if(p.edge && (v<0||h===-p.edge.dir)){p.edge=null;p.detach=.22}
    if(p.edge && (v>0||k.usePress)){
      p.x+=p.edge.dir*15;p.floor=p.edge.f;p.y=height(p.floor,p.x);p.edge=null;
    }
    if(p.rope && k.usePress){p.rope=null;p.detach=.2}
    else if(!p.rope && k.usePress){
      const rope=g.devices.find(d=>d.kind==="rope" && Math.hypot(p.x-d.bx,p.y+38-d.by)<65);
      if(rope){p.rope=rope;p.floor=p.edge=p.ladder=null}
    }
    if(p.buffer && (p.coyote||p.ladder||p.edge||p.rope)){
      p.vy=p.powers.boots?627:468;p.vx=p.rope?(h||Math.sign(p.rope.vx))*261:p.vx;
      p.ladder=p.floor=p.edge=p.rope=null;p.coyote=p.buffer=0;p.detach=.2;
      p.jumping=true;sound(g,"jump");burst(g,p.x,p.y,"#fff3ce","",5);
    }
    if(p.ladder){
      const l=p.ladder;
      p.y+=v*156*dt*fast;p.walk+=v*dt*13;
      if(v && Math.floor(g.time*6)!==Math.floor((g.time-dt)*6))sound(g,"climb");
      if(p.y<=l.lo||p.y>=l.hi||(!v && h)){
        p.y=clamp(p.y,l.lo,l.hi);p.ladder=null;
        p.floor=landing(g,p.x,p.y+1,p.y-1);
        if(p.floor)p.y=height(p.floor,p.x);
      }
      return;
    }
    if(p.rope){p.x=p.rope.bx;p.y=p.rope.by-39;p.vx=p.vy=0;return}
    if(p.edge && p.edge.f.gone>0)p.edge=null;
    if(p.edge)return;
    const ice=p.floor?.kind==="ice", speed=(p.duck?77:214)*fast;
    p.vx=approach(p.vx,h*speed,(ice?445:p.floor?1890:1190)*dt);
    const before=p.y;
    p.x=clamp(p.x+(p.vx+beltSpeed(g,p.floor)+(p.floor?0:g.wind))*dt,15,745);
    if(p.floor){
      if(!covers(p.floor,p.x,4))p.floor=adjoining(g,p.floor,p.x)||p.floor;
      if(covers(p.floor,p.x,4)){
        p.y=height(p.floor,p.x);
        if(p.floor.kind==="fragile" && !(p.floor.fall>0))p.floor.fall=.88;
        p.walk+=Math.abs(p.vx)*dt*.074;
        if(h && Math.floor(p.walk*2)!==Math.floor((p.walk-Math.abs(p.vx)*dt*.074)*2))
          burst(g,p.x-p.dir*9,p.y,"#fff4d3","",3);
        return;
      }
      p.floor=null;
    }
    if(p.jumping&&!k.jump)p.vy=Math.min(200,p.vy);
    p.vy-=1240*dt;p.y+=p.vy*dt;
    if(p.vy<=0){
      p.floor=landing(g,p.x,before,p.y,4);
      if(p.floor){
        p.y=height(p.floor,p.x);p.vy=0;p.jumping=false;
        burst(g,p.x,p.y,"#fff6d2","",5);
      }else if(!p.detach && h && v>=0){
        for(const f of g.floors){
          const edge=h>0?f.a:f.b,y=height(f,edge);
          if(!f.gone && (edge-p.x)*h>4 && (edge-p.x)*h<14 && y-p.y>15 && y-p.y<40){
            p.edge={f,dir:h};p.x=edge-h*7;p.y=y-36;p.vy=0;break;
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
    g.hits++;g.lives--;g.shake=.27;p.immune=2.25;p.stun=.39;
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
    const brakes=g.L.boss&&g.w===0?g.used:0;
    t.x=t.base+Math.sin(g.time*(g.w===2?1.45:.73))*(g.w===2?109:g.L.boss?72:24)*(1-brakes/2);
    if(close && !t.startled){pose(g,"scared",.65);say(g,"close");t.startled=true}
    if(!close)t.startled=false;
    if(t.timer>0)t.timer-=dt;
    else t.pose=close?(p.y>g.top-28?"flee":"nervous"):["watch","lick","point","sit","stomp","watch"][Math.floor(g.time/3)%6];
    const old=t.next;
    t.next-=dt*(g.slow?.42:1);
    if(t.next>1.28)t.aim=p.x;
    if(t.next<=1.28 && old>1.28){
      t.dir=t.aim<t.x?-1:1;sound(g,g.L.boss?"boss":"warn");say(g,"toss");
    }
    if(t.next<1.28 && t.timer<=0)t.pose=t.next>.95?"reach":t.next>.5?"lift":"windup";
    if(t.next<=0){
      const pool=worlds[g.w].ammo;
      throwItem(g,t.ammo,t.x+t.dir*35,t.y+35,t.dir);
      t.turn++;t.ammo=pool[t.turn%pool.length];pose(g,"throw",.38);
      t.next=Math.max(1.93,(g.L.boss?3.04:3.65)/g.speed-(close?.32:0));
    }
    if(g.L.diana && g.time>=g.dianaAt){
      g.belt*=-1;g.dianaAt+=9;
      throwItem(g,g.w===1?"burger":"box",g.L.goal>380?66:694,g.top+57,g.L.goal>380?1:-1);
      say(g,"diana",true);sound(g,"switch");
    }
    if(g.time>=g.aidAt){
      g.slow=3.2;g.aidAt+=19;say(g,"help",true);sound(g,"switch");
    }
    g.slow=Math.max(0,g.slow-dt);
  }
  function shots(g,dt){
    const p=g.p;
    for(const b of g.shots){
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
      const magnet=g.devices.find(d=>d.kind==="magnet"&&d.active&&Math.abs(d.x-b.x)<77&&Math.abs(d.y-b.y)<87);
      if(magnet && metal.includes(b.type) && !b.pulled){
        b.vy=357;b.floor=null;b.pulled=true;b.vx=Math.sign(magnet.x-b.x)*90;
      }
      if(b.floor){
        const f=b.floor;
        b.vx=approach(b.vx,Math.sign(b.vx)*b.speed,34*dt)-b.slope*f.rise/(f.b-f.a)*dt;
        b.vx=clamp(b.vx,-b.speed*1.65,b.speed*1.65);
        if(b.type==="box")b.vx*=1-dt*.38;
      }
      b.x+=(b.vx+beltSpeed(g,b.floor))*dt;b.spin+=(b.x-prev)/b.r;
      if(b.x<0||b.x>760){
        b.x=clamp(b.x,0,760);b.vx*=-1;b.turn++;
      }
      if(b.floor && !covers(b.floor,b.x))b.floor=adjoining(g,b.floor,b.x)||null;
      if(b.floor)b.y=height(b.floor,b.x)+b.r;
      else{
        b.vy-=(735+b.mass*120)*dt;b.y+=b.vy*dt;
        const f=b.vy<0 && landing(g,b.x,was,b.y-b.r);
        if(f){
          b.y=height(f,b.x)+b.r;
          const impact=-b.vy;
          b.lands++;
          if(impact>140)sound(g,b.type==="tyre"?"bounce":"roll");
          if(b.type==="snow" && b.lands>=2)b.dead=true;
          if(b.type==="bucket" && !b.spilled){b.spilled=true;burst(g,b.x,b.y,"#41dfff","",14);b.vx*=-.81}
          if(b.type==="yarn"&&b.lands%3===0)b.vx*=-1;
          if(impact*b.bounce>77 && b.lands<8)b.vy=impact*b.bounce;
          else {b.floor=f;b.vy=0}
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
        if(!p.immune){hit(g,b.vy<-65);b.dead=true}
      }else if(!b.passed && (prev-p.x)*(b.x-p.x)<=0 && p.y>b.y+b.r-4 && p.y<b.y+b.r+79 && !p.floor){
        b.passed=true;points(g,p.x,p.y+45,125);g.near=.82;say(g,"near");sound(g,"near");
      }
      if(b.y<-50 || b.age>13 || b.turn>3 || (b.floor?.row===0 && b.age>8))b.dead=true;
    }
    g.shots=g.shots.filter(b=>!b.dead);
  }


  function deviceTick(g,k,dt){
    const p=g.p;
    g.wind=g.w===3 && !(g.L.boss&&g.unlocked) ? Math.sin(g.time*1.13)*73:0;
    g.prompt="";
    if(g.w===2 && g.L.boss && g.door>0){
      g.door=Math.max(0,g.door-dt);
      if(!g.door){g.unlocked=false;g.devices.find(d=>d.kind==="reader").on=false}
    }
    for(const d of g.devices){
      const dx=Math.abs(p.x-d.x), dy=p.y-d.y, nearby=dx<39 && Math.abs(dy)<37;
      if(d.kind==="rope"){
        const phase=g.time*2.6+d.row;
        d.bx=d.x+Math.sin(phase)*87;d.by=d.y-134+(d.bx-d.x)**2/280;d.vx=226*Math.cos(phase);
        if(Math.hypot(p.x-d.bx,p.y+38-d.by)<65)g.prompt=p.rope?"Abspringen":"Seil greifen";
      }
      if(d.kind==="spring" && p.floor && dx<21 && Math.abs(dy)<7){
        p.vy=773;p.floor=null;p.jumping=false;p.detach=.22;d.pulse=.39;sound(g,"bounce");
      }
      if(d.pulse>0)d.pulse-=dt;
      if(hazards.includes(d.kind)||d.kind==="magnet"){
        const period=d.kind==="bolt"?5.4:4.35, phase=(g.time+d.x*.013)%period;
        const previous=d.warn;
        const stopped=g.slow || (g.L.boss && g.unlocked && ["press","gate","bolt","arm"].includes(d.kind));
        d.warn=!stopped && phase>=period-1.95 && phase<period-.93;
        d.active=!stopped && phase>=period-.93;
        if(d.warn&&!previous)sound(g,"warn");
        if(d.active && d.kind==="bolt" && !d.fired){g.flash=.13;d.fired=true;sound(g,"boss")}
        if(!d.active)d.fired=false;
        if(d.active && hazards.includes(d.kind) && dx<(d.kind==="arm"?40:22) &&
          dy>-13 && dy<(d.kind==="gate"?32:d.kind==="bolt"?86:55))hit(g,d.kind==="press");
      }
      if(!switches.includes(d.kind) || d.on)continue;
      if(!nearby){
        if(d.kind==="valve")d.value=0;
        continue;
      }
      g.prompt={brake:"Bremse lösen",valve:"Ventil halten",reader:"Schranke öffnen",
        radio:"Funk einschalten",coil:"Magnet umpolen",rod:"Dose einsetzen"}[d.kind];
      if(d.kind==="radio" && d.row===4){
        if(!g.used){g.prompt="Erst zum unteren Funkmast";continue}
        if(Math.abs(g.wind)>40){g.prompt="Windstille abwarten";continue}
      }
      if(d.kind==="rod" && g.used>=g.gold){g.prompt="Goldene Dose holen";continue}
      if(d.kind==="valve"){
        d.value=k.use?d.value+dt:0;
        if(d.value<1.2)continue;
      }else if(!k.usePress)continue;
      d.on=true;g.used++;sound(g,"switch");points(g,d.x,d.y+41,250);
      if(d.kind==="reader")g.door=8;
      if(d.kind==="valve")burst(g,d.x,d.y+16,"#aeffff","Psssch!",21);
      if(d.kind==="rod"){g.flash=.21;sound(g,"boss")}
      if(d.kind==="coil"){g.ted.ammo="big";g.ted.next=Math.min(1.5,g.ted.next)}
      g.unlocked=d.kind!=="coil" && g.devices.every(s=>!switches.includes(s.kind)||s.on);
    }
    if(g.w===4 && g.L.boss && g.used && !g.unlocked){
      const coil=g.devices.find(d=>d.kind==="coil");
      let needed=2-g.caught-g.shots.filter(b=>b.target).length;
      for(const b of g.shots)if(needed>0 && metal.includes(b.type) && !b.target){
        b.target=coil;b.floor=null;needed--;
      }
    }
    if(p.edge)g.prompt="Hochziehen";
  }
  function objective(g){
    if(g.unlocked)return g.door>0?"Zum Ausgang · "+g.door.toFixed(1)+" s":"Erreiche Lara";
    if(g.w===0)return "Kranbremsen lösen · "+g.used+"/2";
    if(g.w===4&&g.used)return "Magnet aktiv · "+g.caught+"/2";
    if(g.w===5)return "Blitzableiter laden · "+g.used+"/2";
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
    tickFloors(g,dt);deviceTick(g,k,dt);move(g,k,dt);tedTick(g,dt);shots(g,dt);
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
  Object.assign(DT,{create,tick,step,height,clamp,pitch,objective,beltSpeed,ammo,switches,hazards,lines});
})();
