import {angle,clamp,dist,fx,hurt,sound} from './common.js';
import {blocked,maps,obstacle,terrainBlocked,footprint} from './maps.js';
import {difficulty} from './threats.js';

const palette={Frost:'#90dfff',Gift:'#a6ec45',Blitz:'#dd83ff',Strom:'#c99dff',Lawine:'#b5ebff',Dampf:'#ffbe74',Sog:'#9fd0ff',Portal:'#77ffdc',Staub:'#e3bb85'};
export function warn(s,e,kind,at,r,delay,damage,extra={}) {
  if(s.hazards.length>=384)return;
  const time=delay*difficulty[s.diff].reaction;
  const zone={kind,x:at.x,y:at.y,r,time,maxTime:time,damage,color:palette[kind]||'#ff5945',
    cause:e?e.name+' · '+kind:kind,owner:e?.id??0,projectile:false,active:false,...extra};
  s.hazards.push(zone);
  return zone;
}
export function missile(s,e,dir,kind,speed,damage) {
  if(s.hazards.length>=384)return;
  const vx=Math.cos(dir),vy=Math.sin(dir);
  s.hazards.push({kind,x:e.x+vx*e.r,y:e.y+vy*e.r,r:kind==='Frost'?9:6,time:2.9,maxTime:2.9,
    damage,color:palette[kind]||'#ff8541',cause:e.name+' · '+kind,owner:e.id,projectile:true,air:e.flying,
    vx:vx*speed,vy:vy*speed,active:true});
}
function inside(h,t){
  // A small allowance around the feet avoids hits through the raised sprite.
  const r=h.r+(t.id===-1?5:t.r*.82);
  if(h.x2==null)return (t.x-h.x)**2+(t.y-h.y)**2<r*r;
  const dx=h.x2-h.x,dy=h.y2-h.y;
  const f=clamp(((t.x-h.x)*dx+(t.y-h.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return (t.x-h.x-f*dx)**2+(t.y-h.y-f*dy)**2<r*r;
}
export function breakCover(s,p,damage) {
  if(!p?.max||p.hp<=0)return;
  p.hp=Math.max(0,p.hp-damage);
  fx(s,p.hp?'hit':'blast',p.x,p.y,{r:p.r,color:'#efbe73'});
  sound(s,p.kind==='fence'||p.kind==='hay'||p.kind==='log'?'wood':'metal',p);
  if(!p.hp){
    s.mapRevision++;
    if(p.kind==='container'){s.scrap+=8;s.stats.earned+=8}
  }
}
export function drift(s,o,dx,dy) {
  const x=clamp(o.x+dx,-980,980),y=clamp(o.y+dy,-980,980);
  if(blocked(s,x,y,o.r)||Math.hypot(x,y)<s.core.r+o.r)return;
  for(const b of s.buildings)if(b.hp>0&&b.type!==1&&(x-b.x)**2+(y-b.y)**2<(b.r+o.r)**2)return;
  o.x=x;o.y=y;
}
function affect(s,h,t,scale=1) {
  if(t.hp<=0||!inside(h,t))return;
  if(h.terrain&&t!==s.hero)return;
  if(t===s.hero&&t.invuln<=0) {
    if(['Frost','Lawine','Staub'].includes(h.kind))t.slow=Math.max(t.slow||0,h.kind==='Frost'?(scale===1?1.25:.45):.8);
    if(h.kind==='Stoss'||h.kind==='Stampfer')drift(s,t,Math.cos(angle(h,t))*34,Math.sin(angle(h,t))*34);
  }
  if(h.kind==='Strom'&&t.id>0&&t.type>1)t.disabled=Math.max(t.disabled||0,h.disable||2.6);
  hurt(s,t,h.damage*scale,h.cause,h.kind);
  return true;
}
function detonate(s,h,source) {
  h.active=true;
  h.time=h.persist||.16;
  h.tick=.55;
  if(h.kind==='Portal'||h.kind==='Spur')return;
  if(h.kind==='Ramme'&&source?.hp>0) {
    // Stop the charge at the first hard impact. The warning extends to the
    // intended destination even if a new wall intercepts it.
    const a=Math.atan2(h.y2-h.y,h.x2-h.x),d=Math.hypot(h.x2-h.x,h.y2-h.y);
    for(let i=5;i<=d;i+=5){
      const x=h.x+Math.cos(a)*i,y=h.y+Math.sin(a)*i;
      if(!source.flying&&terrainBlocked(s.map,x,y,source.r))break;
      const p=obstacle(s,x,y,footprint(source));
      if(p){breakCover(s,p,h.damage*2);break}
      if(Math.hypot(x,y)<source.r+s.core.r||s.buildings.some(b=>b.hp>0&&Math.hypot(x-b.x,y-b.y)<b.r+source.r))break;
      source.x=x;source.y=y;
    }
    h.x2=source.x+Math.cos(a)*source.r;h.y2=source.y+Math.sin(a)*source.r;
  }
  if(h.kind==='Sprengladung'&&source)source.hp=0;
  fx(s,h.x2==null?'blast':'beam',h.x,h.y,{x2:h.x2,y2:h.y2,r:h.r,color:h.color,life:.22});
  if(h.kind==='Strom'&&h.grid)s.blackout=Math.max(s.blackout||0,h.grid);
  affect(s,h,s.hero);
  if(!h.terrain){
    affect(s,h,s.core);
    for(const b of s.buildings)affect(s,h,b);
  }
  if(h.kind==='Lawine'||h.kind==='Dampf'){
    for(const e of s.enemies)if(e.hp>0&&inside(h,e)) {
      e.slow=Math.max(2.3,e.slow);
      e.hp=Math.max(0,e.hp-Math.min(e.max*.2,h.damage*3));
    }
  }
}
function projectile(s,h,dt){
  h.x+=h.vx*dt;h.y+=h.vy*dt;
  if(Math.abs(h.x)>1020||Math.abs(h.y)>1020)return false;
  const p=!h.air&&obstacle(s,h.x,h.y,1);
  if(p){breakCover(s,p,h.damage);return false}
  let hit=affect(s,h,s.hero)||affect(s,h,s.core);
  if(!hit&&!h.air)for(const b of s.buildings)if(affect(s,h,b)){hit=true;break}
  if(hit)fx(s,'hit',h.x,h.y,{color:h.color,r:h.r*2});
  return !hit;
}
export function hazards(s,dt,byId) {
  let n=0;
  for(const h of s.hazards){
    h.time-=dt;
    if(h.projectile){
      if(h.time>0&&projectile(s,h,dt))s.hazards[n++]=h;
      continue;
    }
    const source=byId.get(h.owner);
    if(!h.active){
      if(h.channel&&(!source||source.hp<=0||source.freeze>0||source.stun>0))continue;
      if(h.time<=0)detonate(s,h,source);
    }else if(h.time>0&&h.persist){
      if(h.kind==='Sog'&&inside(h,s.hero)&&s.hero.invuln<=0){
        const a=angle(s.hero,h);
        drift(s,s.hero,Math.cos(a)*dt*111,Math.sin(a)*dt*111);
      }
      h.tick-=dt;
      if(h.tick<=0){
        h.tick+=.55;
        // Eis bremst beim Einschlag stärker als beim Verlassen des Feldes.
        affect(s,h,s.hero,h.kind==='Frost'?.26:.5);
      }
    }
    if(h.time>0)s.hazards[n++]=h;
  }
  s.hazards.length=n;
}
function message(s,text,seconds=2.6) {
  s.mapWarning=text;s.warningLeft=seconds;
}
export function environment(s,dt){
  if(s.warningLeft>0 && (s.warningLeft-=dt)<=0)s.mapWarning='';
  const d=s.director;
  s.mapClock+=dt;
  if(s.map===2){
    s.blizzard=s.mapClock%42>=31;
    if(d.time>=d.nextWeather){
      const x=s.hero.x<0?-197:224;
      message(s,'Lawine · Schneise verlassen!');
      warn(s,null,'Lawine',{x,y:-702},70,2.8,13,{x2:x-103,y2:707,terrain:true});
      d.nextWeather+=s.blizzard?8:14;
    }
  }
  if(s.map===3){
    const h=s.hero;
    if(Math.abs(h.y+174)<34 && h.x<611)drift(s,h,62*dt,0);
    if(Math.abs(h.y-162)<34 && h.x>-619)drift(s,h,-62*dt,0);
    if(d.time>=d.nextWeather){
      const vents=s.props.filter(p=>p.kind==='vent');
      const f=maps[3].fields[1+(s.wave+d.weatherCount)%2];
      const vent=vents[(s.wave+d.weatherCount++)%vents.length];
      warn(s,null,'Dampf',vent,69,1.6,12,{terrain:true,persist:1.55});
      warn(s,null,'Dampf',{x:f.x-f.w/2,y:f.y},42,1.8,11,{x2:f.x+f.w/2,y2:f.y,terrain:true,persist:1.25});
      message(s,'Dampfventile öffnen',1.5);
      d.nextWeather+=8;
    }
  }
  if(s.map===5){
    if(d.time>=d.nextWeather){
      const next=4+(s.portal-3)%4,[x,y]=maps[5].spawns[next];
      message(s,'Portalwechsel · Stromfeld meiden!');
      warn(s,null,'Portal',{x,y},64,1.7,0);
      warn(s,null,'Strom',{x:s.hero.x,y:s.hero.y},70,1.7,8,{disable:2});
      d.swapAt=d.time+2.1;
      d.nextWeather+=10;
    }
    if(d.swapAt && d.time>=d.swapAt){
      d.swapAt=0;s.portal=4+(s.portal-3)%4;
      for(const p of s.props)if(p.kind==='fence'&&p.hp>0){
        // Never close a barrier on top of an occupant.
        p.open=!p.open||dist(s.hero,p)<s.hero.r+p.r||s.buildings.some(b=>dist(b,p)<b.r+p.r)||s.enemies.some(e=>dist(e,p)<e.r+p.r);
      }
      s.mapRevision++;
    }
  }
}
