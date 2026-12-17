// Pure, fixed-step simulation shared by the game, route verifier and Node tests.
(function(root) {
  'use strict';
  const L = typeof module !== 'undefined' ? require('./levels.js') : root.TedLevels;
  const {abs, sin, cos, min, max, round, floor, PI} = Math;
  const HZ = 60, HOP = 15, EDGE = 4, TAU = 2*PI;
  const mod = (x,n) => x - floor(x/n)*n;
  const clamp = (v,a,b) => max(a,min(b,v));
  const actions = {up:[0,1],down:[0,-1],left:[-1,0],right:[1,0]};
  const eventText = {
    lara:'Lara bremst', race:'Diana gibt Gas!', burger:'Martin verliert Burger!',
    ducks:'Entenfamilie – alle bremsen!', blackout:'Ampel fällt aus!', parade:'Katzenparade!',
    rocks:'Steinschlag!', vacuum:'Saugroboter im Anflug!', rail:'Gleis frei halten!', dive:'Stamm taucht ab!'
  };
  function cycle(r,t) { return mod(t+r.phase,8); }
  // Distance is an integral of speed. Even stopping and restarting leave no phase jumps.
  function travel(r,t) {
    if (r.belt) return r.dir*t*.89;
    if (!r.len) return 0;
    const u = t+r.phase, f = r.freq;
    let distance = u + .115/f*sin(f*u);
    if (r.act === 'lara' || r.duckStop) {
      const stamp = r.duckStop ? t+r.duckStop.phase : u, p = mod(stamp,8);
      // One second each for braking and accelerating, 1.5 s completely stopped.
      distance = floor(stamp/8)*5.5 + (p<2 ? p : p<3 ? 2.5-(3-p)**2/2 :
        p<4.5 ? 2.5 : p<5.5 ? 2.5+(p-4.5)**2/2 : p-2.5);
    } else if (r.act === 'race' || r.act === 'blackout') {
      distance = u - (r.act==='race'?.49:.36)*cos(u*TAU/8)*8/TAU;
    }
    return r.dir*r.speed*distance;
  }
  function center(r,t,x=0) {
    const a = r.offset + travel(r,t);
    return a + round((x-a)/r.pitch)*r.pitch;
  }
  function depth(r,t) {
    if (r.act!=='dive') return 0;
    const p = cycle(r,t);
    return clamp(min((p-3)*3,(4.9-p)*3),0,1);
  }
  function warning(r,t,x=0) {
    if (!r.act || !eventText[r.act]) return '';
    const p = cycle(r,t);
    if (r.act==='rail' || r.act==='rocks') {
      const dist = mod(r.dir*(x-center(r,t))-r.len/2,r.pitch);
      return dist < r.speed*1.1 || dist > r.pitch-r.len ? eventText[r.act] : '';
    }
    if (r.act==='dive') return p>1.35 && p<4.9 ? eventText.dive : '';
    if (r.act==='race'||r.act==='blackout') return p<3.1 || p>7.15 ? eventText[r.act] : '';
    if (r.act==='vacuum') return '';
    return p>1 && p<4.5 ? eventText[r.act] : '';
  }
  function create(level,x=0) {
    const ducks=level.rows.find(r=>r.act==='ducks');
    if (ducks) for(const r of level.rows) if (r.hz && r!==ducks && !r.act) r.duckStop=ducks;
    return {level,x,y:0,t:0,ticks:0,row:0,jump:null,dir:'up',height:0,furthest:0,
      fish:0,mask:0,score:0,bonus:0,until:[0,0,0,0,0,0],vacuum:0,burgers:[],
      reason:'',win:false,near:false,grace:0,signals:[],idle:0};
  }
  const active = (s,id)=>s.until[id]>s.ticks;
  function launch(s,action) {
    if (s.jump || !actions[action] || s.reason || s.win) return false;
    const [dx,dy]=actions[action], to=s.row+dy;
    const r=s.level.rows[to], from=s.level.rows[s.row];
    if (!r) return false;
    const x = (dy===0 && (from.platform || from.belt) ? s.x : round(s.x))+dx;
    if (abs(x)>EDGE+.01) return false;
    s.dir=action;
    s.jump={from:s.row,to,start:s.x,x,age:0,arc:r.platform?.58:r.belt||r.ice?.43:.34,
      ride:dy===0 && (from.platform||from.belt), slide:from.ice || r.ice};
    s.idle=0;
    s.signals.push('hop');
    return true;
  }
  function lose(s,why) {
    if (s.grace>s.ticks && why!=='time') return;
    if (active(s,2) && why!=='time') {
      s.until[2]=0;
      s.grace=s.ticks+60;
      s.signals.push('shield');
      s.x=clamp(s.x,-4,4);
      return;
    }
    s.reason=why;
  }
  function collect(s) {
    for(const [idx,item] of s.level.items.entries()) {
      if (s.mask & (1<<idx)) continue;
      const fish=item.kind==='fish';
      if (Math.hypot(s.x-item.x,s.row-item.y)>(fish && active(s,1)?2.45:.48)) continue;
      s.mask|=1<<idx;
      if (fish) {
        s.fish++; s.score+=active(s,5)?300:100; s.signals.push('fish');
      } else {
        s.until[item.id]=s.ticks+[300,540,1200,900,600,480][item.id];
        s.score+=item.id===5?300:25;
        s.signals.push('power'+item.id);
      }
    }
    for (const b of s.burgers) {
      if (b.taken || b.y!==s.row || abs(s.x-b.x)>.5) continue;
      b.taken=true; s.bonus++; s.score+=75; s.signals.push('burger');
    }
  }
  function events(s,old) {
    for (let i=max(1,s.row-2);i<=min(s.level.end,s.row+3);i++) {
      const r=s.level.rows[i];
      if (r.act==='burger' && cycle(r,old)<2.5 && cycle(r,s.t)>=2.5) {
        const x=center(r,s.t)-r.dir*r.len/2;
        s.burgers.push({x,y:i,expires:s.t+5});
      }
      if (r.act==='vacuum' && abs(i-s.y)<1.55) {
        s.vacuum+=clamp(s.x-s.vacuum,-.032,.032)*(s.t-old)*HZ;
        if(abs(i-s.y)<.52 && abs(s.vacuum-s.x)<.57) lose(s,'vacuum');
      }
    }
    while(s.burgers.length && s.burgers[0].expires<s.t) s.burgers.shift();
  }
  // Every tick tests BOTH rows touched by Ted. Jump height never bypasses traffic.
  function collisions(s) {
    for(let i=max(0,Math.ceil(s.y-.54)); i<=min(s.level.end,floor(s.y+.54)); i++) {
      const r=s.level.rows[i];
      if(!r.len || r.platform || r.act==='vacuum') continue;
      const gap=abs(center(r,s.t,s.x)-s.x)-r.len/2;
      if (gap<.205) return lose(s, r.key==='n'?'snow':r.key==='x'?'rocks':'traffic');
      if (gap<.39) s.near=true;
      if (r.act==='race' && gap<1.15 && s.ticks>=(s.horn||0)) {
        s.horn=s.ticks+100; s.signals.push('horn');
      }
    }
  }
  function footing(s,r) {
    if (abs(s.x)>4.48) { lose(s,r.water?'water':'edge'); return; }
    if (!r.platform) return;
    const gap=abs(center(r,s.t,s.x)-s.x);
    if (depth(r,s.t)<.55 && gap<=r.len/2-.085) return;
    if (r.water && active(s,4)) return;
    if (active(s,3) && s.row<s.level.end) {
      s.until[3]=0;
      launch(s,'up'); s.jump.arc=.8; s.signals.push('double');
      return;
    }
    lose(s,r.water?'water':'edge');
  }
  function tick(s) {
    if (s.reason || s.win) return;
    s.ticks++; s.idle++;
    const old=s.t;
    s.t+=(active(s,0)?.45:1)/HZ;
    if (s.ticks>s.level.limit*HZ) {lose(s,'time');return;}
    const j=s.jump, r=s.level.rows[s.row];
    const carry=(r.platform || r.belt) ? travel(r,s.t)-travel(r,old) : 0;
    if (j) {
      const f=++j.age/HOP, p=max(0,(f-.066)/.934);
      if (j.ride) {j.start+=carry;j.x+=carry;}
      const move=j.slide ? 1-(1-p)**1.7 : p*p*(3-2*p);
      s.x=j.start+(j.x-j.start)*move; s.y=j.from+(j.to-j.from)*move;
      s.height=4*j.arc*p*(1-p);
      if (j.age===HOP) {
        s.row=j.to; s.x=j.x; s.y=j.to; s.height=0; s.jump=null;
        if (s.row>s.furthest) {s.furthest=s.row; s.score+=active(s,5)?30:10;}
      }
    } else s.x+=carry;
    events(s,old); collisions(s);
    if (s.reason || s.jump) return;
    const here=s.level.rows[s.row];
    footing(s,here);
    if (s.reason || s.jump) return;
    collect(s);
    if (s.near && here.safe) {s.signals.push('near');s.near=false;}
    if (here.belt) s.x=clamp(s.x,-4,4);
    if (s.row===s.level.end && (s.level.goal===null || (s.level.goals||[s.level.goal]).includes(round(s.x)))) {
      s.win=true;
      s.score+=200+floor(s.level.limit-s.ticks/HZ)*5;
    }
  }
  function copy(s) {
    return {...s,until:s.until.slice(),signals:[],burgers:s.burgers.map(b=>({...b}))};
  }
  function step(s,action,frames=HOP) {
    if (action && !launch(s,action)) return false;
    for(let i=0;i<frames && !s.reason && !s.win;i++) tick(s);
    return !s.reason;
  }
  function cross(base,next,delay) {
    const probe=copy(base), moves=[];
    if(delay && !step(probe,null,delay)) return null;
    while(probe.row<next && !probe.reason && !probe.win) {
      if(probe.jump) {step(probe,null);moves.push(HOP);}
      else {
        moves.push('up');
        if(!step(probe,'up')) return null;
      }
    }
    return !probe.reason && probe.row===next ? {probe,moves} : null;
  }
  // A constructive certificate. Search departures at safe banks and replay each
  // crossing at 60 Hz, including acceleration, drift, diving, power-ups and timers.
  function route(level,start=0,withFish=false) {
    let s=create(level,start);
    const path=[];
    function moveTo(x) {
      while(!s.win && abs(s.x-x)>.49) {
        const a=s.x<x?'right':'left';
        if (!step(s,a)) return false;
        path.push(a);
      }
      return true;
    }
    while(!s.win && s.row<level.end) {
      const fish=level.items.find(it=>it.kind==='fish' && it.y===s.row);
      if(withFish && fish && !moveTo(fish.x)) return null;
      let next=s.row+1;
      while(!level.rows[next].safe) next++;
      let best=null, cost=Infinity;
      for(const dx of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8]) {
        if (abs(s.x+dx)>EDGE || abs(dx)*HOP>=cost) continue;
        const base=copy(s), way=Array(abs(dx)).fill(dx<0?'left':'right');
        if(!way.every(a=>step(base,a))) continue;
        for(let wait=0;wait<=480 && wait+abs(dx)*HOP<cost;wait+=6) {
          if (wait && !step(base,null,6)) break;
          const crossing=cross(base,next,0);
          // Prefer a usable departure window over a single frame at the edge of a bumper.
          if (crossing && cross(base,next,6) && cross(base,next,12)) {
            const {probe,moves}=crossing;
            best={probe,way:[...way,...(wait?[wait]:[]),...moves]};
            cost=wait+abs(dx)*HOP;break;
          }
        }
      }
      if (!best) return null;
      s=best.probe; path.push(...best.way);
    }
    if(!s.win && !moveTo(level.goals?.[0]??level.goal)) return null;
    return s.win && (!withFish || s.fish===3) ? {path,ticks:s.ticks,fish:s.fish} : null;
  }
  function generate(seed,section=0,start=0,daily=false) {
    for(let attempt=0;attempt<32;attempt++) {
      const level=L.procedural(seed,section,attempt,daily);
      if (route(level,start,true)) return level;
    }
    // No unchecked fallback. Separated single lanes have long safe windows.
    const fallback=L.build('Panoramaweg','c.L.f.l',[1,-1,2],daily?0:null,section%8,.5,seed);
    if (!route(fallback,start,true)) throw Error('Keine geprüfte Route');
    return fallback;
  }
  const api={HZ,HOP,EDGE,actions,clamp,mod,travel,cycle,depth,center,warning,create,launch,tick,step,route,generate,active};
  if (typeof module !== 'undefined') module.exports=api;
  else root.TedEngine=api;
})(globalThis);

