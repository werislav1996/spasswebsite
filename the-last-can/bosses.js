import {angle,dist,fx,sound} from './common.js';
import {difficulty} from './threats.js';
import {freePoint,summon} from './waves.js';
import {missile,warn} from './hazards.js';

export function phaseBoss(s,e){
  const phase=e.hp>e.max*.68?1:e.hp>e.max*.34?2:3;
  if(phase>e.phase){
    e.phase=phase;e.cycle=0;e.cd=Math.min(e.cd,.36);
    fx(s,'blast',e.x,e.y,{r:82,life:.6,color:'#ffd46c'});
    sound(s,'boss',e,e.boss);
  }
  if(e.boss===3||e.boss===8) {
    e.parts=0;
    for(const p of s.enemies)if(p.parent===e.id&&p.hp>0)e.parts++;
    e.armor=e.parts*(e.boss===3?.17:.106);
  }
  if(e.boss===6)e.front=Math.sin(e.age*2.2)>-.25?.74:0;
  if(e.boss===9){
    e.front=phase===1?.65:0;
    e.overheat=phase===3&&e.age%4<1.85;
    e.armor=e.overheat?-.55:0;
    if(e.overheat&&e.marked<.15)e.marked=.25;
  }
}
export function bossAttack(s,e,t){
  const p=e.phase,n=e.cycle++%3,a=angle(e,t),d=e.damage,hero=s.hero;
  e.angle=a;
  e.cd=(3.8-.52*p)*(s.diff>=3?.88:1);
  e.windup=.78*difficulty[s.diff].reaction;
  const mark=(k,at,r,delay=.85,mul=1,extra={})=>warn(s,e,k,at,r,delay,d*mul,extra);
  const line=(k,dir,width,length,delay=.94,mul=1)=>mark(k,e,width,delay,mul,
    {x2:e.x+Math.cos(dir)*length,y2:e.y+Math.sin(dir)*length,channel:true});
  const volley=(kind,count,spread,velocity=260)=>{
    e.volley={kind,count,spread,velocity,damage:d*.62,dir:a};
  };
  const ring=(kind,at,count,radius,zone,delay,scale=1)=>{
    for(let i=0;i<count;i++) {
      const b=a+Math.PI*2*i/count;
      mark(kind,{x:at.x+Math.cos(b)*radius,y:at.y+Math.sin(b)*radius},zone,delay+i*.09,scale);
    }
  };
  const barrage=()=>{
    mark('Artillerie',s.core,63,1.5,.7);
    mark('Artillerie',hero,67,1.05);
    for(let i=0;i<p&&i<s.buildings.length;i++)mark('Artillerie',s.buildings[(e.cycle+i)%s.buildings.length],55,1.2+i*.25,.7);
  };
  const laser=()=>{line('Laser',a,17,548,1.05);if(p>=2)line('Laser',a+.39,15,490,1.4,.82)};
  const ram=()=>line('Ramme',a,37,Math.min(340,dist(e,t)+35),1.14,1.4);
  const dig=()=>{
    const q=freePoint(s,hero.x+Math.cos(a)*158,hero.y+Math.sin(a)*158,e.r,120);
    e.underground=true;e.relocate=q;e.windup=1.4*difficulty[s.diff].reaction;
    mark('Spur',e,19,1.4,0,{x2:q.x,y2:q.y});
    mark('Bohrkopf',q,96,1.6,1.25);
  };
  switch(e.boss){
    case 0:
      if(n===0)volley('Schrott',3+2*p,.21);
      else if(n===1)ram();
      else summon(s,e,10,p);
      break;
    case 1:
      if(n===0){mark('Sog',e,337,.63,0,{persist:2.4});e.cd=1.55}
      else if(n===1){ring('Bürste',e,8,97,53,.54,.9);mark('Bürste',e,68,.9)}
      else {mark('Staub',hero,93,1,.55,{persist:3});ring('Staub',t,2+p,152,64,1.14,.45)}
      break;
    case 2:
      if(n===0)dig();
      else if(n===1)for(let i=-1;i<2;i++)line('Bodenriss',a+i*.45,24,372,.8+i*.15);
      else {mark('Bohrkopf',e,159,.8,1.2);volley('Geröll',3+p,.34,208)}
      break;
    case 3:
      if(n===0&&e.parts)summon(s,e,7,e.parts+p-1);
      else if(n===1)laser();
      else {line('Kreuzfeuer',a-.6,18,460);line('Kreuzfeuer',a+.6,18,460);mark('Drohnenbombe',t,54,1.25)}
      break;
    case 4:
      if(n===0)mark('Frost',hero,86+17*p,1.25,.74,{persist:2.75});
      else if(n===1){mark('Stoss',e,158,.8);ring('Frost',e,7,204,52,1.11,.6)}
      else volley('Frost',5+2*p,.15,256);
      break;
    case 5:
      if(n===0)barrage();
      else if(n===1){e.turret=a;volley('Panzergranate',3+p,.13,310)}
      else {ram();mark('Artillerie',hero,60,1.51,.78)}
      break;
    case 6:
      if(n===0)summon(s,e,2,3+p*2);
      else if(n===1)mark('Gift',t,96,1,.65,{persist:3.8});
      else {ring('Gift',e,6,167,70,1,.65);volley('Gift',3+p,.19)}
      break;
    case 7:
      if(n===0){
        const b=s.buildings.find(b=>b.type===12)||s.core;
        mark('Strom',b,113,1.48,.6,{disable:3,grid:1+p*.35});
      }else if(n===1){mark('Blitz',hero,58,.8);ring('Blitz',hero,3+p,130,49,1.1,.68)}
      else {line('Strom',a,23,506,1.17);volley('Blitz',2+p,.23,335)}
      break;
    case 8:
      if(n===0)mark('Stampfer',e,93+e.parts*32,1.1,1.2);
      else if(n===1){mark('Einsturz',hero,126,1.42,1.2);mark('Einsturz',s.core,99,2,.85)}
      else {ring('Stampfer',e,4+e.parts,170,80,.9,.7);ram()}
      break;
    case 9:
      if(p===1){
        if(n===0){line('Greifer',a-.25,29,343,1.25);line('Greifer',a+.25,29,343,1.25)}
        else if(n===1)ram();
        else mark('Dosenpresse',t,102,1.42,1.35);
      }else if(p===2){
        if(n===0)summon(s,e,7,4);
        else if(n===1)laser();
        else {volley('Splitter',7,.16);mark('Laser',hero,67,1.3)}
      }else {
        if(n===0)ring('Schneidrad',e,11,146,54,.54,.77);
        else if(n===1){mark('Überhitzung',e,215,1.48,1.35);e.marked=2.1}
        else {laser();barrage()}
      }
      break;
  }
  sound(s,'enemy',e,24+e.boss);
}
export function releaseVolley(s,e) {
  const v=e.volley;
  if(!v)return;
  for(let i=0;i<v.count;i++)missile(s,e,v.dir+(i-(v.count-1)/2)*v.spread,v.kind,v.velocity,v.damage);
  e.volley=null;
}
