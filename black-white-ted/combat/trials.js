import {angle,clamp,dist,impulse,state} from './rules.js';

const label={light:'Leicht',heavy:'Schwer',grab:'Greifen'};
function move(g,o,x,z) {
  o.x=x;o.z=z;o.y=g.floor.height(o);
}
function at(g,o,n) {
  const r=g.plan.route;
  move(g,o,...r[n%r.length]);o.active=true;
}
function slot(g,n,kind,type) {
  const [x,z]=g.plan.route[n%g.plan.route.length];
  return g.item({x,z,kind,type});
}
function board(g,n) {
  const c=g.challenge;
  c.order=Array.from({length:n},()=>['light','heavy','grab'][Math.floor(g.random()*(n===1?2:3))]);c.key=0;
}
export function setup(g){
  const c=g.challenge,p=g.player;
  c.tick=0;c.progress=0;c.instructions=c.goal;c.cargo=false;
  c.toolItem=slot(g,0,'prop',c.tool);c.next=slot(g,0,'checkpoint',0);
  const o=c.toolItem;
  switch(c.rule){
    case 'crane': c.hook=slot(g,0,'prop',15);o.x-=2.2;break;
    case 'sign': c.target=slot(g,1,'target',0);c.next.active=false;c.distance=5;break;
    case 'shop':
      c.packages=[0,1,2,3,4].map(i=>slot(g,i,'prop',7));c.cart=o;c.count=0;
      move(g,c.next,p.x,p.z);break;
    case 'code':board(g,3);break;
    case 'copy':board(g,1);break;
    case 'jackpot': c.next.active=false;break;
    case 'trampoline': c.target=slot(g,0,'target',0);c.target.y+=2.5;break;
    case 'stack':c.hook=slot(g,0,'prop',42);break;
    case 'carry':c.box=slot(g,0,'prop',42);o.x-=1.5;at(g,c.next,1);break;
    case 'chair': c.cart=o;c.cartVx=c.cartVz=0;break;
  }
}
function relocate(g) {
  const c=g.challenge;
  at(g,c.next,c.points);at(g,c.toolItem,c.points);
  c.next.type=c.points%g.plan.route.length;
}
function follow(g,o) {
  const p=g.player;
  move(g,o,p.x+Math.sin(p.yaw)*.84,p.z+Math.cos(p.yaw)*.84);
  o.yaw=p.yaw;
}
function animate(g,key,obj) {
  const p=g.player;
  p.yaw=angle(p,obj);
  if(key==='grab')state(p,'throw',.26);
  else g.attack(key);
}

// Die Sonderaufgaben ersetzen die Gegner für eine Runde. Keine Rohpunkte
// gelangen in den Storylauf, nur die Verbesserung der persönlichen Medaille.
export function trialTick(g,dt,keys,held,score) {
  const c=g.challenge,p=g.player,o=c.toolItem,n=c.next,s=c.points;
  c.tick+=dt;
  const within=(a,r)=>dist(a,p)<=r&&g.floor.clear(p,a);
  const action=keys.light?'light':keys.heavy?'heavy':keys.grab?'grab':null;
  const available=c.delay<=0;
  c.goal=c.instructions;
  switch(c.rule){
    case 'crane': {
      const wave=3.7*Math.sin(c.tick*2.05);
      move(g,c.hook,n.x+wave,n.z);c.hook.y+=1.2;
      if(keys.grab&&available){
        animate(g,'grab',n);c.delay=.62;
        if(Math.abs(wave)<1.03){score(g,c.hook);c.hook.active=true;c.hook.flash=.22;}
      }
      c.hook.flash=Math.max(0,(c.hook.flash||0)-dt);break;
    }
    case 'belt': {
      p.x+=Math.sin(c.tick*2.8)*5.4*dt;g.floor.resolve(p);
      if(within(n,1.52))c.progress+=dt;
      else c.progress=Math.max(0,c.progress-dt*.34);
      if(c.progress>=.64){
        score(g,n);c.progress=0;
        if(c.points%3===0){at(g,n,c.points/3);at(g,o,c.points/3);}else n.active=true;
      }
      break;
    }
    case 'sign': {
      if(c.flight>0){
        c.flight-=dt;
        const t=clamp(1-c.flight/.51,0,1);
        move(g,o,c.x+Math.sin(o.yaw)*t*c.throw,c.z+Math.cos(o.yaw)*t*c.throw);
        o.y+=Math.sin(Math.PI*t)*2.3+.4;
        if(!c.flight||c.flight<0){
          if(dist(c.target,o)<1.55){score(g,c.target);at(g,c.target,1+c.points%4);}
          c.charge=0;
        }
      }else{
        const d=dist(p,c.target);
        follow(g,o);
        c.distance=d;
        if(held.grab)c.charge=Math.min(35,(c.charge||0)+12*dt);
        else if(c.charge>0){
          c.throw=c.charge;c.x=p.x;c.z=p.z;c.flight=.51;
          o.yaw=angle(p,c.target);animate(g,'grab',c.target);
        }
        c.goal='Greifen halten · Ziel '+d.toFixed(1)+' m · Wurf '+(c.charge||0).toFixed(1)+' m';
      }
      break;
    }
    case 'barrier':
      if(keys.heavy&&available&&within(o,2.9)){animate(g,'heavy',o);c.delay=.51;c.smash=.2;}
      if(c.smash>0&&(c.smash-=dt)<=0&&within(o,3.24)){score(g,o);relocate(g);}
      break;
    case 'shop':
      follow(g,o);
      for(const a of c.packages)if(a.active&&within(a,1.65)){a.active=false;c.count++;}
      c.goal='Pakete im Wagen '+c.count+' · Greifen am Kassenring';
      if(keys.grab&&within(n,2.1)&&c.count){
        score(g,n,c.count);n.active=true;c.count=0;
        for(const a of c.packages)a.active=true;
      }
      break;
    case 'jackpot': {
      const phase=(c.tick+.25)%1.55;
      n.active=phase<.49;o.flash=n.active?.25:0;
      c.goal=(n.active?'JETZT! ':'Warten · ')+'Leicht am Automaten';
      if(keys.light&&available&&within(o,2.65)){
        animate(g,'light',o);c.delay=1.05;
        if(n.active){score(g,n);if(c.points%3===0){at(g,o,c.points/3);at(g,n,c.points/3);}}
      }
      break;
    }
    case 'trampoline': {
      if(within(o,1.6)&&p.y<=g.floor.height(p)+.12&&p.vy<=0) {
        p.vy=9.9;state(p,'jump');g.emit('jump',{});
      }
      if(keys.light&&available&&within(o,2.2)&&p.y>g.floor.height(p)+1.2){
        animate(g,'air',o);score(g,c.target);relocate(g);at(g,c.target,c.points);c.target.y+=2.5;c.delay=.59;
      }
      break;
    }
    case 'cars':
      move(g,o,n.x+1.65*Math.sin(c.tick*2.33),n.z+.7*Math.cos(c.tick*1.9));o.yaw=c.tick*2;
      if(p.state==='dodge'&&within(o,1.92)&&available){
        score(g,o);relocate(g);c.delay=.43;impulse(p,angle(o,p),7);
      }
      break;
    case 'grate':
      n.active=(c.tick%1.68)<1.01;o.y=g.floor.height(o)+(n.active?2.25:0);
      if(p.state==='dodge'&&within(n,1.61)&&available){
        if(n.active){score(g,n);relocate(g);}
        else impulse(p,angle(o,p),13);
        c.delay=.45;
      }
      break;
    case 'code':
    case 'copy': {
      const isCopy=c.rule==='copy';
      c.goal=(isCopy?'Kopie · ':'Code · ')+c.order.slice(c.key).map(k=>label[k]).join('  ›  ');
      if(action&&available&&within(o,2.44)){
        animate(g,action,o);c.delay=.25;
        if(action===c.order[c.key])c.key++;else {c.key=0;c.delay=.68;}
        if(c.key===c.order.length){
          score(g,o);board(g,isCopy?1:3);relocate(g);
          if(isCopy&&c.points%2===1){at(g,o,c.points-1);at(g,n,c.points-1);}
        }
      }
      break;
    }
    case 'stack': {
      const drift=2.6*Math.sin(c.tick*(2.14+.021*Math.min(20,s)));
      move(g,c.hook,n.x+drift,n.z);c.hook.y+=1.44+(s%4)*.45;
      c.goal='Greifen in der Mitte · Turmhöhe '+s%4+' / 4';
      if(keys.grab&&available){
        animate(g,'grab',c.hook);c.delay=.45;
        if(Math.abs(drift)<.84){score(g,c.hook);c.hook.active=true;}
        else c.points-=c.points%4;
      }
      o.y=g.floor.height(o)+(c.points%4)*.45;break;
    }
    case 'carry':
      if(!c.cargo&&keys.grab&&within(c.box,2.25)){c.cargo=true;state(p,'pickup',.21);}
      if(c.cargo){
        follow(g,c.box);c.box.y+=.54;
        if(within(n,1.43)){
          score(g,n);c.cargo=false;at(g,n,c.points+1);at(g,c.box,c.points);at(g,o,c.points);o.x-=1.5;
        }
      }
      c.goal=c.cargo?'Dose zum Ring bringen':'Greifen an der Dose';
      break;
    case 'chair': {
      const drag=Math.exp(-(held.grab?10:2.1)*dt);
      c.cartVx=(c.cartVx+(held.x||0)*8*dt)*drag;c.cartVz=(c.cartVz+(held.z||0)*8*dt)*drag;
      p.x+=c.cartVx*dt;p.z+=c.cartVz*dt;g.floor.resolve(p);follow(g,o);
      if(within(n,1.75)){score(g,n);at(g,n,c.points);n.type=c.points%8;}
      break;
    }
  }
  return c.rule==='sign'?c.target:c.rule==='shop'?null:c.rule==='carry'&&!c.cargo?c.box:n;
}
