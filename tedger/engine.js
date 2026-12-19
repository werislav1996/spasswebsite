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
    rocks:'Steinschlag!', vacuum:'Saugroboter im Anflug!', rail:'Gleis frei halten!', dive:'Stamm taucht ab!',
    runway:'Startbahn frei halten!',turn:'Abbieger wechselt die Spur!',light:'Verkehr fährt an!'
  };
  // Belts feed a stationary refuge. Ted may jump off at any time en route.
  const BELT_TICKS=32, CLEARANCE=.75;
  function restTarget(r,x) {
    if(r.island==='middle') return clamp(x,-1,1);
    if(r.island==='sides' && abs(x)<2) return x<0?-2:2;
    return x;
  }
  function cycle(r,t) { return mod(t+r.phase,8); }
  // Distance is an integral of speed. Even stopping and restarting leave no phase jumps.
  function travel(r,t) {
    if (r.belt) return r.dir*t*(r.key==='escalator'?1.28:.89);
    if (!r.len) return 0;
    const u = t+r.phase, f = r.freq;
    let distance = u + .115/f*sin(f*u);
    if(r.act==='swing') return r.dir*2.1*sin(u*.79);
    if(r.act==='current') return r.dir*r.speed*(u-.51*cos(u*1.6));
    if (r.act === 'lara' || r.act==='light' || r.duckStop) {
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
  const afloat=(r,t)=>depth(r,t)<.55;
  const platformBase=(r,t,x)=>(r.water ? sin(t*2+x)*.018 : .036)-depth(r,t)*.76;
  function deckHeight(r) {
    if(r.act==='bridge'||r.act==='lift'||r.key==='escalator')return .105;
    if(!r.platform)return r.island ? .045 : r.safe||r.ice ? .018 : 0;
    if(r.key==='l'||r.key==='dive')return .39;
    if(r.key==='crane')return .27;
    if(r.key==='ferry')return .2455;
    if(['i','aBoat','rapid'].includes(r.key))return .26;
    return .2325;
  }
  // Sample the surface only. No pickups, rescues, collision checks or other side effects.
  function support(s,row=s.row,x=s.x,t=s.t,ticks=s.ticks) {
    const r=s.level.rows[row];
    const water=r.water || r.act==='bridge', surface=water?-.065:0;
    if(abs(x)>4.48 || !passage(r,x,t,s.unlocked)) {
      const why=water ? 'water' : abs(x)>4.48||r.act==='lift' ? 'edge' : 'machine';
      return {kind:'none',height:surface,why};
    }
    if(!r.platform)return {kind:'ground',height:deckHeight(r)};
    const c=center(r,t,x),base=platformBase(r,t,c);
    const holds=afloat(r,t) && abs(c-x)<=r.len/2-.085;
    const kind=holds ? 'platform' : water && s.until[4]>ticks ? 'ring' : 'none';
    return {kind,center:c,base,depth:depth(r,t),height:holds?base+deckHeight(r):surface,
      missed:!holds,why:kind==='none'?(water?'water':'edge'):''};
  }
  const timeStep=(s,ticks)=>(s.until[0]>ticks ? .45 : 1)/HZ;
  const beltPosition=x=>clamp(x,-EDGE,EDGE);
  // Match tick's increment-before-expiry order, including a mid-hop end to slow motion.
  function landing(s) {
    const j=s.jump;
    if(!j)return null;
    const r=s.level.rows[j.from];
    let t=s.t,x=j.x,ticks=s.ticks;
    for(let i=j.age;i<HOP;i++) {
      const old=t;
      t+=timeStep(s,++ticks);
      if(j.ride)x+=travel(r,t)-travel(r,old);
    }
    if(s.level.rows[j.to].belt)x=beltPosition(x);
    return {x,row:j.to,t,ticks,...support(s,j.to,x,t,ticks)};
  }
  function hopBase(s,target=landing(s)) {
    const j=s.jump;
    return j.takeoff+(target.height-j.takeoff)*j.age/HOP;
  }
  // A turning vehicle uses both rows. Renderer and contacts sample the same curve.
  function turn(r,x) {
    const f=clamp((r.dir*x+1.55)/3.1,0,1);
    return {row:r.y+f*f*(3-2*f),angle:Math.atan(6*f*(1-f)/3.1)};
  }
  function timed(r) {
    return r.shortcut || ['bridge','press','door','lift'].includes(r.act);
  }
  // 1 is fully open. During the amber phase Ted has time to leave the tile.
  function opening(r,t) {
    const p=cycle(r,t);
    return clamp(min((p-.5)*2,(5.5-p)*2),0,1);
  }
  function passage(r,x,t,unlocked=0) {
    if(r.key==='gate') return unlocked>=r.y;
    if(r.gap && abs(x-r.gap)<=1) return true;
    if(r.gap && (!r.shortcut || abs(x+r.gap)>.45)) return false;
    return !timed(r) || opening(r,t)>=CLEARANCE;
  }
  function signal(r,t) {
    const p=cycle(r,t);
    return p<2 || p>=4.5?'green':p<3?'amber':'red';
  }
  function warning(r,t,x=0) {
    if(timed(r)) {
      const name={bridge:'Brücke',door:'Tür',press:'Presse',lift:'Aufzug'}[r.key]||'Abkürzung';
      if(r.gap && abs(x+r.gap)>.5) return 'Durchgang '+(r.gap<0?'links':'rechts')+(r.shortcut?' · Blitz = Abkürzung':'');
      if(opening(r,t)<CLEARANCE) return name+' · Warten';
      return cycle(r,t)>4 ? name+' schliesst!' : '';
    }
    if(r.gap) return r.gap<0?'Durchgang links':'Durchgang rechts';
    if (!r.act || !eventText[r.act]) return '';
    const p = cycle(r,t);
    if(r.act==='light') return p>=4 && p<5.5?eventText.light:'';
    if(r.act==='turn') return abs(center(r,t,x)-x)<2.5?eventText.turn:'';
    if (r.act==='rail' || r.act==='rocks' || r.act==='runway') {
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
      reason:'',win:false,near:false,grace:0,signals:[],idle:0,checkpoint:0,
      unlocked:0,nearCount:0,nearBank:0,contacted:false,wetUntil:0,panicUntil:0,
      landTick:null,shieldHit:null,splash:null,inWater:false,standHeight:null,lossHeight:0,
      objective:level.task==='truck'?{ready:false,passed:false}:
        level.task==='logs'?{dives:0,rescued:false}:null};
  }
  function task(s) {
    const o=s.objective;
    if(s.level.task==='truck')return {name:'Eine Schnurrhaarbreite',
      description:'Mit Karton von Ufer 8 bis 10 knapp am Müllwagen vorbei und zum Napf.',
      complete:s.win && o.passed};
    if(s.level.task==='logs')return {name:'Trockene Pfoten',
      description:'Alle drei Fischli, auf beiden Tauchstämmen landen. Ohne Wasserrettung zum Napf.',
      complete:s.win && s.fish===3 && o.dives===3 && !o.rescued};
    return null;
  }
  // Respawns never rewind traffic, earned points, fish or the stopwatch.
  function revive(s) {
    const part=s.level.sections?.[s.checkpoint];
    if(!part || s.win) return false;
    if(s.reason==='water') s.wetUntil=s.ticks+6*HZ;
    Object.assign(s,{row:part.start,y:part.start,x:part.x,jump:null,dir:'up',height:0,
      reason:'',near:false,contacted:false,nearBank:max(s.nearBank,part.start),
      idle:0,skid:0,signals:[],burgers:[],grace:0,panicUntil:0,
      landTick:null,shieldHit:null,splash:null,inWater:false,standHeight:null,lossHeight:0});
    return true;
  }
  const active = (s,id)=>s.until[id]>s.ticks;
  function launch(s,action) {
    if (s.jump || !actions[action] || s.reason || s.win) return false;
    const [dx,dy]=actions[action], to=s.row+dy;
    const r=s.level.rows[to], from=s.level.rows[s.row];
    if (!r) return false;
    if(dy>0 && s.level.requireFish && missing(s,s.row))return false;
    const x = (dy===0 && (from.platform || from.belt) ? s.x : round(s.x))+dx;
    if (abs(x)>EDGE+.01 || !passage(r,x,s.t,s.unlocked)) return false;
    if(r.barrier && dy>0 && warning(r,s.t,x)) return false;
    s.dir=action;s.skid=0;s.inWater=false;
    s.jump={from:s.row,to,start:s.x,x,age:0,takeoff:support(s).height,arc:r.platform?.58:r.belt||r.ice?.43:dx?.29:.34,
      ride:dy===0 && (from.platform||from.belt), slide:from.ice || r.ice};
    s.idle=0;
    s.signals.push('hop');
    return true;
  }
  function lose(s,why) {
    // Protection changes the consequence of contact, never the crossing's eligibility.
    s.near=false;s.contacted=true;
    if (s.grace>s.ticks && why!=='time') return;
    if (active(s,2) && why!=='time') {
      const height=s.jump?hopBase(s)+s.height:support(s).height;
      s.shieldHit={x:s.x,y:s.y,height,tick:s.ticks};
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
  function missing(s,y) {
    return s.level.items.find((item,i)=>item.kind==='fish' && item.y===y && !(s.mask & (1<<i)));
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
      const row=s.level.rows[i],r=row.source===undefined?row:s.level.rows[row.source];
      if(!r.len || r.platform || r.act==='vacuum') continue;
      const x=center(r,s.t,s.x);
      if(r.act==='turn' && abs(s.y-turn(r,x).row)>.59) continue;
      const gap=abs(x-s.x)-r.len/2;
      if (gap<.205) {
        lose(s, r.key==='n'?'snow':r.key==='x'?'rocks':'traffic');
        if(s.reason)return;
        continue; // The other touched lane can still sound its horn.
      }
      if (gap<.39) {
        s.panicUntil=s.ticks+26;
        if(!s.contacted)s.near=true;
      }
      if (r.act==='race' && gap<1.15 && s.ticks>=(s.horn||0)) {
        s.horn=s.ticks+100; s.signals.push('horn');
      }
    }
  }
  function footing(s,r,landed) {
    const foot=support(s),wet=foot.kind==='ring'||foot.why==='water';
    if(wet && s.level.task==='logs')s.objective.rescued=true;
    if(foot.kind==='none') {
      if(foot.missed && active(s,3) && s.row<s.level.end) {
        s.until[3]=0;
        if(launch(s,'up')) {s.jump.arc=.8;s.signals.push('double');return false;}
      }
      s.lossHeight=landed?foot.height:s.standHeight??foot.height;
      lose(s,foot.why);
    }
    // Losing protection in the same stretch of water is not another entry.
    if(wet && !s.inWater) {
      s.splash={x:s.x,y:s.y,tick:s.ticks};
      if(!s.reason)s.signals.push('splash');
    }
    if(s.reason)return false;
    s.inWater=wet;
    s.standHeight=foot.height;
    if(foot.kind==='none')return false;
    if(landed) {
      s.landTick=s.ticks;
      if(!wet)s.signals.push(r.key==='l'||r.key==='dive'?'wood':'land');
      if(s.level.task==='logs' && r.key==='dive' && foot.kind==='platform') {
        if(s.row===3)s.objective.dives|=1;
        if(s.row===8)s.objective.dives|=2;
      }
    }
    return true;
  }
  function bank(s) {
    const bonus=s.near && !s.contacted && s.row>s.nearBank && s.row===s.furthest;
    // Reaching a new bank closes its scoring window even after a clear crossing.
    s.nearBank=max(s.nearBank,s.row);
    if(bonus) {s.nearCount++;s.score+=50;s.signals.push('near');}
    if(s.level.task==='truck') {
      const o=s.objective;
      if(bonus && o.ready && s.row===10 && active(s,2))o.passed=true;
      o.ready=s.row===8 && active(s,2);
    }
    s.near=false;s.contacted=false;
  }
  function tick(s) {
    if (s.reason || s.win) return;
    s.ticks++; s.idle++;
    const old=s.t;
    s.t+=timeStep(s,s.ticks);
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
        if(s.level.sections && r.ice && j.from===j.to) s.skid=Math.sign(j.x-j.start)*.059;
        if (s.row>s.furthest) {s.furthest=s.row; s.score+=active(s,5)?30:10;}
      }
    } else {
      s.x+=carry;
      if(r.island) {
        const dt=(s.t-old)*HZ/BELT_TICKS;
        s.x+=clamp(restTarget(r,s.x)-s.x,-dt,dt);
      }
      // A short slide stays inside the landing square. The next input cancels it.
      if(s.skid) {
        s.x=clamp(s.x+s.skid,-EDGE,EDGE);
        s.skid=abs(s.skid)<.002?0:s.skid*.82;
      }
    }
    events(s,old); collisions(s);
    if (s.reason || s.jump) return;
    const here=s.level.rows[s.row];
    if(!footing(s,here,!!j))return;
    collect(s);
    if(here.plate && here.safe && s.x===here.plate && s.unlocked<=s.row) {
      s.unlocked=s.row+1;s.plateTick=s.ticks;s.signals.push('plate');
    }
    if(here.safe && restTarget(here,s.x)===s.x)bank(s);
    if(here.checkpoint>s.checkpoint) {
      s.checkpoint=here.checkpoint;s.signals.push('checkpoint');
    }
    if (here.belt) s.x=beltPosition(s.x);
    if (s.row===s.level.end && (!s.level.requireFish || s.fish===s.level.fishTotal) &&
        (s.level.goal===null || (s.level.goals||[s.level.goal]).includes(round(s.x)))) {
      s.win=true;
      s.score+=200+(Number.isFinite(s.level.limit)?floor(s.level.limit-s.ticks/HZ)*5:0);
    }
  }
  function copy(s) {
    return {...s,jump:s.jump&&{...s.jump},objective:s.objective&&{...s.objective},
      until:s.until.slice(),signals:[],burgers:s.burgers.map(b=>({...b}))};
  }
  function step(s,action,frames=HOP) {
    if (action && !launch(s,action)) return false;
    for(let i=0;i<frames && !s.reason && !s.win;i++) tick(s);
    return !s.reason;
  }
  function cross(base,next,delay,rhythm) {
    const probe=copy(base), moves=[];
    if(delay && !step(probe,null,delay)) return null;
    while(probe.row<next && !probe.reason && !probe.win) {
      if(probe.jump) {step(probe,null);moves.push(HOP);}
      else {
        moves.push('up');
        if(!step(probe,'up')) return null;
        if(rhythm && probe.row<next && !probe.jump) {
          if(!step(probe,null,rhythm))return null;
          moves.push(rhythm);
        }
      }
    }
    if(probe.reason || probe.row!==next) return null;
    // Certificates include the ride to solid ground, even under slow motion.
    const bank=probe.level.rows[next];
    if(bank.island) {
      let ride=0;
      while(restTarget(bank,probe.x)!==probe.x) {
        if(!step(probe,null,1)) return null;
        ride++;
      }
      if(ride) moves.push(ride);
    }
    return {probe,moves};
  }
  // A constructive certificate. Search departures at safe banks and replay each
  // crossing at 60 Hz, including acceleration, drift, diving, power-ups and timers.
  function route(level,start=0,withFish=false,{delay=0,from=null,think=0,cadence=0,rhythm=0}={}) {
    let s=from?copy(from):create(level,start);
    const path=[];
    if(delay && !step(s,null,delay)) return null;
    if(delay) path.push(delay);
    function pause(frames) {
      if(!frames)return true;
      path.push(frames);return step(s,null,frames);
    }
    function moveTo(x) {
      while(!s.win && abs(s.x-x)>.49) {
        const a=s.x<x?'right':'left';
        if (!step(s,a)) return false;
        path.push(a);if(!pause(cadence))return false;
      }
      return true;
    }
    while(!s.win && s.row<level.end) {
      if(!pause(think))return null;
      const bank=level.rows[s.row];
      const fish=level.items.find(it=>it.kind==='fish' && it.y===s.row);
      if((withFish||level.requireFish) && fish && !moveTo(fish.x)) return null;
      if(bank.plate && s.unlocked<=s.row && !moveTo(bank.plate)) return null;
      let next=s.row+1;
      while(!level.rows[next].safe) next++;
      let best=null, cost=Infinity;
      for(const dx of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8]) {
        const costX=abs(dx)*(HOP+cadence);
        if (abs(s.x+dx)>EDGE || costX>=cost) continue;
        const base=copy(s), way=Array(abs(dx)).fill(dx<0?'left':'right');
        if(!way.every(a=>step(base,a,HOP+cadence))) continue;
        const first=level.rows[s.row+1];
        if(first.gap && abs(base.x-first.gap)>1 && !(first.shortcut && base.x===-first.gap)) continue;
        for(let wait=0;wait<=480 && wait+costX<cost;wait+=6) {
          if (wait && !step(base,null,6)) break;
          const crossing=cross(base,next,0,rhythm);
          // Prefer a usable departure window over a single frame at the edge of a bumper.
          if (crossing && cross(base,next,6,rhythm) && cross(base,next,12,rhythm)) {
            const {probe,moves}=crossing;
            best={probe,way:[...way.flatMap(a=>cadence?[a,cadence]:[a]),...(wait?[wait]:[]),...moves]};
            cost=wait+costX;break;
          }
        }
      }
      if (!best) return null;
      s=best.probe; path.push(...best.way);
    }
    if(!s.win && !moveTo(level.goals?.[0]??level.goal)) return null;
    return s.win && (!withFish || s.fish===(level.fishTotal||3)) ? {path,ticks:s.ticks,fish:s.fish} : null;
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
  const api={HZ,HOP,EDGE,CLEARANCE,actions,clamp,mod,restTarget,travel,cycle,depth,center,turn,signal,opening,passage,timed,
    warning,create,revive,launch,tick,step,route,generate,active,missing,task,
    afloat,platformBase,deckHeight,support,landing,hopBase};
  if (typeof module !== 'undefined') module.exports=api;
  else root.TedEngine=api;
})(globalThis);

