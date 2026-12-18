import {setup,trialTick} from './trials.js';
import {dist,angle,impulse,state} from './rules.js';
import {levels} from '../levels/data.js';
import {award,settle} from './scoring.js';

function trial(name,goal,time,targets,rule,tool) {return {name,goal,time,targets,rule,tool};}
export const challenges=[[
  trial('Gepäckwagen-Slalom','Lenke den Gepäckwagen durch die roten Tore.',25,[4,8,12],'slalom',0),
  trial('Gleis-Bowling','Schiebe den Wagen mit Greifen auf die Zielscheiben.',28,[3,6,10],'bowl',0),
],[
  trial('Kran-Steuerung','Greifen, wenn die Last über dem Ring hängt.',24,[3,6,9],'crane',12),
  trial('Förderband-Rodeo','Bleib trotz Seitenschub im wechselnden Ring.',27,[5,10,16],'belt',13),
],[
  trial('Schilderwurf','Halte Greifen, lass bei passender Weite los.',30,[2,4,7],'sign',18),
  trial('Freie Fahrt','Räume die Sperren mit schweren Schlägen.',28,[3,7,11],'barrier',19),
],[
  trial('Einkaufsrausch','Sammle Pakete. Greifen am roten Ring kassiert.',32,[3,6,10],'shop',24),
  trial('Jackpot','Schlage beim roten Blitz am Automaten zu.',22,[3,6,10],'jackpot',25),
],[
  trial('Trampolin-Kombo','Spring auf die Matte. Triff oben mit Leicht.',28,[3,6,10],'trampoline',30),
  trial('Autoscooter','Ramme fahrende Scooter mit Ausweichen.',30,[3,6,9],'cars',31),
],[
  trial('Schleusendienst','Rolle durch offene Gitter, warte auf den Ring.',28,[3,6,9],'grate',36),
  trial('Zugangscode','Am Pult die angezeigte Tastenkette eingeben.',30,[3,6,9],'code',37),
],[
  trial('Dosenstapel','Greifen im Takt stapelt die wandernden Dosen.',24,[4,8,12],'stack',42),
  trial('Greifarm-Express','Hole mit Greifen eine Dose und liefere sie im Ring ab.',34,[2,4,7],'carry',43),
],[
  trial('Kopierer-Chaos','Kopiere den Auftrag am Gerät mit Leicht oder Schwer.',30,[4,8,12],'copy',48),
  trial('Bürostuhlrennen','Lenke den rollenden Stuhl. Greifen bremst.',34,[4,8,13],'chair',49),
]];

function marker(g,n,kind='checkpoint') {
  const c=g.challenge,route=levels[g.level].route;
  const [x,z]=route[n%route.length];
  const item=g.item({x,z,type:n%route.length,kind});
  item.mark=true;
  return item;
}

export function beginTrial(g,index) {
  const spec=g.trials[index],p=g.player;
  if(!spec || g.challenge || g.boss) return;
  settle(g);
  g.saved={props:g.props,enemies:g.enemies,x:p.x,y:p.y,z:p.z,yaw:p.yaw,weapon:p.weapon,durability:p.durability};
  if(g.held) state(g.held,'idle');
  g.held=g.target=null;
  g.enemies=[];g.props=[];g.shots=[];g.floor.machines=g.props;
  g.challenge={...spec,index,points:0,remaining:spec.time,delay:0};
  const c=g.challenge;
  [p.x,p.z]=levels[g.level].spawn;
  p.y=g.floor.height(p);p.vx=p.vy=p.vz=0;p.yaw=Math.PI;
  p.weapon=-1;state(p,'idle');
  if(c.rule==='slalom') {
    c.cart=g.item({x:p.x,z:p.z-1,kind:'prop',type:c.tool});
    c.next=marker(g,0);
  } else if(c.rule==='bowl') {
    c.cart=g.item({x:p.x,z:p.z-1,kind:'prop',type:c.tool});
    for(let i=0;i<5;i++)marker(g,i,'target');
  }else setup(g);
  g.emit('challenge',{index,name:c.name,goal:c.goal});
}

function point(g,o,amount=1) {
  const c=g.challenge;
  c.points+=amount;
  o.active=false;
  g.emit('prop',{x:o.x,y:o.y,z:o.z,kind:c.rule,name:c.name});
}
export function playTrial(g,dt,pressed,held) {
  const c=g.challenge,p=g.player;
  c.remaining=Math.max(0,c.remaining-dt);c.delay-=dt;
  const cart=c.cart;
  if(c.rule==='slalom') {
    cart.x=p.x+Math.sin(p.yaw)*.87;cart.z=p.z+Math.cos(p.yaw)*.87;
    cart.yaw=p.yaw;cart.y=g.floor.height(cart);
    if(dist(cart,c.next)<1.65) {
      point(g,c.next);c.next=marker(g,c.points);
    }
  }else if(c.rule==='bowl') {
    const pins=g.props.filter(o=>o.mark&&o.active);
    if(!pins.length)for(let i=0;i<5;i++)marker(g,i,'target');
    if(c.delay<=0) {
      const target=pins.sort((a,b)=>dist(a,p)-dist(b,p))[0];
      cart.yaw=target?angle(p,target):p.yaw;
      cart.x=p.x+Math.sin(cart.yaw)*.85;cart.z=p.z+Math.cos(cart.yaw)*.85;
      cart.y=g.floor.height(cart);
      if(pressed.grab && target) {
        p.yaw=cart.yaw;state(p,'throw',.33);
        impulse(cart,p.yaw,17);c.delay=1.25;
        g.emit('throw',{});
      }
    } else {
      cart.x+=cart.vx*dt;cart.z+=cart.vz*dt;
      g.floor.resolve(cart,.88);cart.y=g.floor.height(cart);
      for(const pin of pins)if(dist(cart,pin)<1.15)point(g,pin);
    }
  }
  if(c.rule!=='slalom'&&c.rule!=='bowl')c.focus=trialTick(g,dt,pressed,held,point);
  const focus=c.focus||c.next;
  if(focus&&dist(p,focus)>1.2)g.target={...focus,hp:1};
  if(c.remaining<=0)finishTrial(g);
}

export function finishTrial(g) {
  const c=g.challenge,p=g.player,medal=c.targets.filter(v=>c.points>=v).length;
  g.medals[c.index]=Math.max(medal,g.medals[c.index]);
  g.emit('medal',{index:c.index,medal,points:c.points});
  if(g.mode==='challenge') {
    g.score=c.points*500;
    return g.end(medal>0);
  }
  const {props,enemies,...original}=g.saved;
  g.props=props;g.floor.machines=props;g.enemies=enemies;g.shots=[];g.saved=null;g.challenge=null;g.target=null;
  Object.assign(p,original,{vx:0,vy:0,vz:0,inv:1.5});
  state(p,'idle');
  // Bereits bezahlte Medaillen bringen bei Wiederholung keine weiteren Punkte.
  const delta=medal-g.rewarded[c.index];
  if(delta>0){award(g,'medal',2000*delta);g.rewarded[c.index]=medal;}
}
