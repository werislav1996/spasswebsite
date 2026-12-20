import {mod, rand, clamp, dist, angle, near, enemyRadius, circleEntry, fx, sound, animate} from './common.js';
import {weapons,weaponDamage} from './arsenal.js';
import {fortify} from './fortress.js';
import {clearLine,coverEntry,blocked} from './maps.js';
export * from './arsenal.js';
export * from './fortress.js';

const tau=Math.PI*2;
const offset=(a,dir,r)=>({x:a.x+r*Math.cos(dir),y:a.y+r*Math.sin(dir)});
const boss=e=>e.boss!=null;
const exposed=e=>e.hp>0 && !e.underground && !e.hidden;
const element={6:'fire',7:'explosion',8:'explosion',9:'explosion',10:'electric',11:'laser',12:'plasma',13:'ice',14:'poison',17:'melee',20:'explosion',22:'explosion'};
const colors=['#ffe3ac','#ffd06b','#89dbff'];
const savedShots=[];
function create(s,origin,type,kind,source,damage,life,props) {
  if(s.shots.length>=600)return;
  const a=savedShots.pop()||{};
  Object.assign(a,{x:origin.x,y:origin.y,angle:0,type,kind,source,damage,life,maxLife:life,
    color:weapons[type].color,r:4,z:0,next:0,evolved:false,owner:origin.id??-1},props);
  s.shots.push(a);return a;
}
function beam(s,a,b,color,r=3) {
  fx(s,'beam',a.x,a.y,{x2:b.x,y2:b.y,r,color,life:.115});
}
function push(s,e,from,amount,dir=angle(from,e)) {
  if(boss(e))amount*=.09;
  const pos=offset(e,dir,amount*(1+mod(s,'knock')));
  if(!blocked(s,pos.x,pos.y,Math.min(e.r,20))) {e.x=pos.x;e.y=pos.y;}
}

// Ein Treffer erzeugt keine Rekursion. Fläche, Kette und Nachwirkung bleiben
// zeitlich begrenzt und zählen für die verursachende Waffe oder Anlage.
export function strike(s,e,damage,source='skill',origin=s.hero,normal) {
  if(!e || !exposed(e) || !(damage>0))return 0;
  const tick=origin===e, m=s.mods;
  // Für Flächen zählt ihr Zentrum, für direkte Geschosse die Eintrittsseite.
  const side=tick?0:normal??angle(e,origin);
  const directional=!tick && Math.cos(side-(e.angle||0))>0;
  const crit=!tick && rand(s)<clamp(.05+(m.crit||0),0,.78);
  const tower=source[0]==='b', hero=source[0]==='w'||source==='skill';
  const bonus=(e.marked>0?.2+(tower?m.crossfire||0:m.lara||0):0)+
    (e.hp<e.max*.30?m.execute||0:0)+(e.elite||boss(e)?m.giant||0:0)+(e.freeze>0?m.shatter||0:0)+
    (s.core.hp<s.core.max*.4?m.lastStand||0:0)+(hero?(s.battleBonus||0):0);
  const armor=clamp((e.armor||0)-(m.pierceArmor||0),0,.82);
  const facing=tick?1:directional?1-(e.front||0):1+(e.rear||0);
  const value=damage*(1-armor)*facing*(1+Math.min(2,bonus))*(crit?1.75+(m.critDamage||0):1);
  const absorbed=Math.min(value,e.shield||0), loss=Math.min(value-absorbed,e.hp);
  e.shield=(e.shield||0)-absorbed;e.hp-=loss;e.flash=.105;
  const actual=loss+absorbed;
  s.stats.damage[source]=(s.stats.damage[source]||0)+actual;
  // Nachwirkungen müssen auch in der Einzelstatistik des Turms ankommen.
  const owner=tick ? (source===e.burnSource?e.burnOwner:e.poisonOwner) : origin.owner??origin.id;
  if(tower&&owner>0){
    const b=s.buildings.find(x=>x.id===owner);
    if(b)b.damage=(b.damage||0)+actual;
  }
  if(!s.silent){
    const color=colors[absorbed?2:crit?1:0],r=crit?12:6;
    if(tick)fx(s,'hit',e.x,e.y,{r,life:.12,color});
    else {
      const kind=directional&&e.front>0?'plate':'hit',edge=offset(e,side,e.r);
      fx(s,kind,edge.x,edge.y,{r,life:.19,color,owner:e.id,angle:side});
      sound(s,kind,e,e.type);
    }
    if(actual>=.5)fx(s,'text',e.x,e.y-e.r,{color,text:String(Math.round(actual)),life:crit?.72:.42,crit});
  }
  return actual;
}
function impact(s,e,damage,a,normal) {
  if(!exposed(e))return;
  switch(a.type) {
    case 6:
      if(e.slow>0)damage*=1+mod(s,'thermal');
      e.burn=2;e.burnDmg=damage*.84;e.burnSource=a.source;e.burnOwner=a.owner;break;
    case 10: if(e.poison>0)damage*=1+mod(s,'conduction');break;
    case 13:
      if(e.slow>0)e.freeze=boss(e)?.12:.48;
      e.slow=1.6;break;
    case 14:
      e.poison=2;e.poisonDmg=damage*.65;e.poisonSource=a.source;e.poisonOwner=a.owner;
      if(a.evolved)e.armor=Math.max(0,(e.armor||0)-.06);break;
    case 15:
      if(a.evolved)e.stun=.33;
      break;
  }
  strike(s,e,damage,a.source,a,normal);
  if(a.type===15)push(s,e,a,10,normal==null?angle(a,e):normal+Math.PI);
}
function splash(s,a,r,force=10) {
  r*=1+mod(s,'blast');
  fx(s,'blast',a.x,a.y,{r,life:.44,color:a.color});sound(s,'blast',a,a.type);
  for(const e of near(s,a.x,a.y,r))if(exposed(e)) {
    impact(s,e,a.damage,a);
    if(force)push(s,e,a,force);
  }
  const n=Math.min(10,mod(s,'shards'));
  for(let i=0;i<n;i++)create(s,a,a.type,'bullet',a.source,a.damage*.28,.32,
    {owner:a.owner,angle:i*tau/n,speed:455,hits:[],left:1});
}
function field(s,a,kind,r,life,damage=a.damage,extra={}) {
  return create(s,a,a.type,kind,a.source,damage,life,{r,owner:a.owner,evolved:a.evolved,...extra});
}
function stepShot(s,a,dt) {
  const flight=Math.min(dt,a.life);
  a.life-=dt;a.next-=dt;
  const age=a.maxLife-a.life;
  switch(a.kind){
    case 'fire':case 'gas':case 'gravity':case 'quake': {
      if(a.kind==='gas'&&a.evolved)a.r+=dt*17;
      if(a.next<=0){
        a.next+=a.kind==='gravity'?.14:.34;
        for(const e of near(s,a.x,a.y,a.r))if(exposed(e)) {
          if(a.kind==='gravity')push(s,e,a,-Math.min(dist(e,a),17*(1+mod(s,'pull'))));
          if(a.kind==='quake'){e.stun=.42;push(s,e,a,12);}
          impact(s,e,a.damage,a);
        }
      }
      if(a.kind==='gravity'&&a.life<=0&&a.evolved)splash(s,{...a,damage:a.damage*8},a.r,24);
      return;
    }
    case 'orbital':
      if(a.life<=0) {beam(s,{x:a.x,y:a.y-620},a,a.color,15);splash(s,a,a.r,19);}
      return;
    case 'grenade':case 'mortar':case 'vial': {
      const t=clamp(age/a.maxLife,0,1);
      a.x=a.ox+(a.tx-a.ox)*t;a.y=a.oy+(a.ty-a.oy)*t;
      a.z=a.kind==='grenade'?Math.abs(Math.sin(t*Math.PI*2))*(1.1-t)*88:Math.sin(Math.PI*t)*133;
      if(a.life>0)return;
      if(a.kind==='vial')field(s,a,'gas',83,2.1);
      else {
        splash(s,a,a.kind==='mortar'?108:a.child?53:83);
        if(a.kind==='grenade'&&a.evolved)for(let i=0;i<4;i++){
          const p=offset(a,i*tau/4,80);
          create(s,a,a.type,'grenade',a.source,a.damage*.55,.38,
            {child:true,owner:a.owner,ox:a.x,oy:a.y,tx:p.x,ty:p.y,r:5});
        }
      }
      return;
    }
    case 'mine': {
      if(age<.34)return;
      const trigger=51*(1+mod(s,'mine')), e=near(s,a.x,a.y,trigger+(a.evolved?140:0)).find(exposed);
      if(!e)return;
      if(dist(a,e)>trigger) {
        a.angle=angle(a,e);Object.assign(a,offset(a,a.angle,dt*154));return;
      }
      splash(s,a,a.child?62:96);a.life=0;
      if(a.evolved)for(const sign of [-1,1])create(s,offset(a,a.angle+sign*1.57,58),20,'mine',a.source,a.damage*.55,5,
        {child:true,owner:a.owner,r:8});
      return;
    }
    case 'saw': {
      a.angle+=dt*5.5;Object.assign(a,offset(s.hero,a.angle,a.orbit));
      if(a.next<=0) {
        a.next+=.20;
        for(const e of near(s,a.x,a.y,a.r+14))impact(s,e,a.damage,a);
      }
      return;
    }
  }
  if(a.kind==='rocket'&&a.evolved){
    const target=s.enemies.find(e=>e.id===a.target&&exposed(e));
    if(target)a.angle=angle(a,target);
  }
  if(a.kind==='boomerang'&&age>a.maxLife*.46) {
    if(!a.returning){a.returning=true;a.hits.length=0;}
    a.angle=angle(a,s.hero);
    if(dist(a,s.hero)<19){a.life=0;return;}
  }
  const travel=a.speed*flight, dx=Math.cos(a.angle)*travel, dy=Math.sin(a.angle)*travel;
  const ox=a.x,oy=a.y;
  const wall=coverEntry(s,a,{x:ox+dx,y:oy+dy});
  const end=Math.min(1,wall);
  // Die Zellen liefern Kandidaten, keine Trefferreihenfolge. Bei einem
  // Einzeltreffer genügt das nächste Ereignis ohne sortierte Liste.
  const multi=a.kind!=='rocket'&&a.left>1,contacts=multi?[]:null;
  let first=null;
  const half=travel*end*.5,reach=half+a.r+Math.max(62,enemyRadius(s));
  for(const e of near(s,ox+dx*end*.5,oy+dy*end*.5,reach)){
    if(!exposed(e)||a.hits.includes(e.id))continue;
    const t=circleEntry(ox,oy,dx,dy,e,a.r+e.r);
    if(t===Infinity||t>=wall||!clearLine(s,a,e))continue;
    if(multi)contacts.push({t,e});
    else if(!first||t<first.t||t===first.t&&e.id<first.e.id)first={t,e};
  }
  if(multi)contacts.sort((a,b)=>a.t-b.t||a.e.id-b.e.id);
  a.x=ox+dx*end;a.y=oy+dy*end;
  if(a.kind==='plasma'&&a.evolved&&a.next<=0) {
    a.next+=.24;fx(s,'ring',a.x,a.y,{r:82,color:a.color,life:.22});
    for(const e of near(s,a.x,a.y,82))impact(s,e,a.damage*.49,a);
  }
  const count=multi?contacts.length:Number(first!==null);
  for(let i=0;i<count;i++){
    const {e,t}=multi?contacts[i]:first;
    if(!exposed(e))continue;
    a.x=ox+dx*t;a.y=oy+dy*t;
    if(a.kind==='rocket'){a.life=0;break;}
    if(a.kind==='ice'&&a.evolved) {
      field(s,a,'gas',88,1.3,a.damage*.36);
      fx(s,'ring',a.x,a.y,{r:88,color:a.color,life:.38});
    }
    const inside=t===0&&(ox-e.x)**2+(oy-e.y)**2<(a.r+e.r)**2;
    impact(s,e,a.damage,a,inside?a.angle+Math.PI:angle(e,a));
    a.hits.push(e.id);
    if(--a.left<=0){a.life=0;break;}
  }
  if(a.life>0){
    a.x=ox+dx*end;a.y=oy+dy*end;
    if(wall<=1)a.life=0;
  }
  if(a.kind==='rocket'&&a.life<=0)splash(s,a,88);
}
function choose(s,a,range,type,priority,omit=-1) {
  let best=null,score=-1e8;
  const manual=a===s.hero&&Number.isFinite(s.aim), indirect=[8,9,17,20,21,22,23].includes(type);
  for(const e of near(s,a.x,a.y,range)) {
    if(!exposed(e) || e.id===omit)continue;
    const d=dist(a,e), gap=manual?Math.cos(angle(a,e)-s.aim):1;
    if(manual&&gap<.91)continue;
    const base=dist(e,s.core);
    const danger=(boss(e)?78:e.elite?31:0)+(e.hp<e.max*.2?18:0)+Math.max(0,125-base)*.6;
    let value=-d+danger;
    if(priority===1)value=e.max-d*.05;
    if(priority===2)value=-e.hp-d*.05;
    if(priority===3)value=-base+danger*.25;
    if(priority===4)value+=(boss(e)?3000:e.elite?600:0);
    if((type===9||type===22)&&s.enemies.length<160)value+=near(s,e.x,e.y,96).length*55;
    if(manual)value+=gap*5000;
    if(value>score&&(indirect||clearLine(s,a,e))) {best=e;score=value;}
  }
  return best;
}
function rail(s,a,range,dir,damage,hard) {
  const to=offset(a,dir,range);beam(s,a,to,a.color,hard?8:4);
  for(const e of near(s,a.x,a.y,range)) {
    const t=angle(a,e)-dir;
    if(exposed(e)&&Math.cos(t)>0&&Math.abs(Math.sin(t)*dist(a,e))<=e.r+8) {
      if(hard)e.armor=Math.max(0,(e.armor||0)-.19);
      impact(s,e,damage,a);
    }
  }
}
function arc(s,a,target,kind,scale=1,delay=0) {
  const d=dist(a,target);
  create(s,a,a.type,kind,a.source,a.damage*scale,.19+d/a.speed+delay,
    {owner:a.owner,evolved:a.evolved,ox:a.x,oy:a.y,tx:target.x,ty:target.y,angle:angle(a,target),r:7});
}
function bolt(s,a,range,dir,kind='bullet',scale=1,extras={}) {
  const r=({rocket:7,arrow:5,plasma:16,boomerang:12,ice:6})[kind]||4;
  const base=({4:3,12:6,15:2,16:80})[a.type]||1;
  create(s,a,a.type,kind,a.source,a.damage*scale,range/a.speed*(kind==='boomerang'?2.3:1),
    {owner:a.owner,angle:dir,r,evolved:a.evolved,speed:a.speed,hits:[],left:base+mod(s,'pierce'),...extras});
}
function intercept(s,drone,a) {
  const i=s.hazards.findIndex(z=>z.projectile&&dist(z,drone)<158);
  if(i<0)return false;
  const z=s.hazards.splice(i,1)[0];
  beam(s,drone,z,a.color,5);fx(s,'shield',z.x,z.y,{r:32,color:a.color});
  if(a.evolved){
    s.hero.shield=Math.min(Math.max(28,s.hero.maxShield||0),(s.hero.shield||0)+4);
    bolt(s,{...a,x:z.x,y:z.y},400,Math.atan2(-z.vy,-z.vx),'bullet',2.5);
  }
  return true;
}
function discharge(s,a,target,range,dir,gun,body) {
  const {type,evolved:ev,damage:d,color}=a;
  // Anbauteile liefern schwächere Nebengeschosse.
  if([0,1,2,3,4,5,7,12,13,15,16].includes(type))
    for(let i=0;i<Math.min(4,mod(s,'projectiles'));i++)bolt(s,a,range,dir+(i%2?1:-1)*(.08+.04*i),'bullet',.46);
  switch(type){
    case 0: {
      bolt(s,a,range,dir);
      if(ev){
        const other=choose(s,body,range,type,body.priority,target.id)||target;
        const second=angle(body,other);
        bolt(s,bodyAt(a,offset(body,second,20)),range,second,'bullet',.88);
      }
      break;
    }
    case 1:
      bolt(s,a,range,dir+(rand(s)-.5)*.14);
      if(ev)for(const sign of [-1,1])bolt(s,a,range,dir+.105*sign,'bullet',.51);
      break;
    case 2:
      for(let i=0;i<6;i++)bolt(s,a,range,dir+(i-2.5)*.105+(rand(s)-.5)*.04);
      if(ev)for(const e of near(s,a.x,a.y,range))if(exposed(e)&&Math.cos(angle(a,e)-dir)>.83){
        impact(s,e,d*1.5,a);push(s,e,a,63);
      }
      break;
    case 3:
      if(ev&&gun.burst===0)rail(s,a,range,dir,d*2.3,false);
      else bolt(s,a,range,dir);
      break;
    case 4:
      if(ev)rail(s,a,range,dir,d,true);else bolt(s,a,range,dir);
      break;
    case 5:
      bolt(s,a,range,dir+(rand(s)-.5)*.056);
      if(ev)bolt(s,a,range,dir+Math.sin(s.time*27)*.096,'bullet',.58);
      break;
    case 6: {
      const to=offset(a,dir,Math.min(range,dist(a,target)+50));
      beam(s,a,to,color,16);
      for(const e of near(s,a.x,a.y,range)) if(Math.cos(angle(a,e)-dir)>.91)impact(s,e,d,a);
      if(ev && !(gun.napalm>0)){field(s,{...a,x:to.x,y:to.y},'fire',83,2.6,d*1.2);gun.napalm=.69;}
      break;
    }
    case 7: {
      const targets=ev?near(s,a.x,a.y,range).filter(exposed):[];
      for(let i=0;i<(ev?3:1);i++)bolt(s,a,range,dir+(i===1?-.38:i===2?.38:0),'rocket',ev?.59:1,
        {target:i===0?target.id:(targets[i]?.id??target.id)});
      break;
    }
    case 8:arc(s,a,target,'grenade');break;
    case 9:
      arc(s,a,target,'mortar');
      if(ev)for(const i of [1,2])arc(s,a,offset(target,dir,i*74),'mortar',.81,.12*i);
      break;
    case 10: {
      const seen=new Set([target.id]),q=[target];beam(s,a,target,color,5);
      for(let i=0;i<q.length&&i<(ev?9:3);i++) {
        const node=q[i];impact(s,node,d*Math.pow(.92,i),a);
        let left=ev?2:1;
        for(const e of near(s,node.x,node.y,161))if(exposed(e)&&!seen.has(e.id)&&q.length<(ev?9:3)){
          seen.add(e.id);q.push(e);beam(s,node,e,color);if(!--left)break;
        }
      }
      break;
    }
    case 11: {
      gun.focus=gun.lock===target.id?Math.min(.84,(gun.focus||0)+.09):0;gun.lock=target.id;
      beam(s,a,target,color,3+gun.focus*4);impact(s,target,d*(1+gun.focus),a);
      if(ev)for(const e of near(s,target.x,target.y,220).filter(e=>exposed(e)&&e!==target).slice(0,2)){
        beam(s,target,e,'#ffbad0');impact(s,e,d*.84,a);
      }
      break;
    }
    case 12:bolt(s,a,range,dir,'plasma');break;
    case 13:bolt(s,a,range,dir,'ice');break;
    case 14:arc(s,a,target,'vial');break;
    case 15:
      bolt(s,a,range,dir,'arrow');
      for(let i=0;i<mod(s,'bolts');i++)bolt(s,a,range,dir+(i%2?1:-1)*(.055+i*.042),'arrow',.64);
      if(ev)bolt(s,{...a,...offset(a,dir,-47)},range+47,dir,'arrow',.84);
      break;
    case 16:
      bolt(s,a,range,dir,'boomerang');
      if(ev)for(const sign of [-1,1])bolt(s,a,range,dir+.31*sign,'boomerang');
      break;
    case 17:
      for(const e of near(s,body.x,body.y,range))impact(s,e,d,a);
      for(let i=0;i<(ev?3:1);i++)
        field(s,bodyAt(a,body),'saw',24,.32,d*.45,{angle:s.time*5.5+i*Math.PI,orbit:range*(i?1.09:.61)});
      break;
    case 18:case 19:
      bolt(s,a,range,dir);break;
    case 20: {
      const pos=body===s.hero?offset(body,body.moveAngle+Math.PI,25):offset(body,dir,Math.max(35,dist(body,target)-31));
      field(s,bodyAt(a,pos),'mine',11,10);
      break;
    }
    case 21:
      fx(s,'ring',body.x,body.y,{r:range,color,life:.36});
      for(const e of near(s,body.x,body.y,range))if(exposed(e)) {impact(s,e,d,a);push(s,e,body,51);}
      if(ev)field(s,bodyAt(a,body),'quake',range*1.16,.63,d*.59,{next:.39});
      break;
    case 22:
      for(let i=0;i<(ev?3:1);i++) {
        const t=i?offset(target,dir+(i===1?1:-1),97):target;
        field(s,bodyAt(a,t),'orbital',117,.82/(1+mod(s,'orbital'))+.19*i,d*(i?.74:1));
      }
      break;
    case 23:field(s,bodyAt(a,target),'gravity',ev?169:123,1.52);break;
  }
}
function bodyAt(a,p){return {...a,x:p.x,y:p.y};}
function fire(s,gun,body,type,dt,range,damage,rate) {
  const hero=body===s.hero, core=body===s.core, h=s.hero, m=s.mods, d=weapons[type];
  const drone=type===18||type===19;
  const count=gun.squad?3:drone?1+(type===18&&hero?(gun.evolved?2:0)+mod(s,'droneCount')+(s.char===3&&h.special>0?3:0):0):1;
  const source=gun.squad?'skill':hero?'w'+type:core?'core':'b'+body.type;
  const cool=gun.cd=(gun.cd||0)-dt;
  if(gun.napalm>0)gun.napalm-=dt;
  if(cool>0&&!drone)return;
  const rage=hero&&s.char===1&&h.special>0;
  if(rage)rate*=1.7;
  if(type===5)rate*=gun.evolved?1.25:.52+.48*(gun.spin||0);
  const multiplier=hero?(drone?m.drone:m.damage):core?0:(m.tower||0)+(drone?m.drone||0:0);
  damage*=(1+(multiplier||0))*(1+(m[element[type]]||0))*(rage?1.25:1);
  if(gun.evolved) damage*=1.22+mod(s,'evolution');
  let fired=false, previous=-1, speaker=body;
  for(let i=0;i<count;i++) {
    const dronePos=drone?{...offset(body,s.time*1.8+i*tau/count+(type===19?Math.PI:0),hero?61:44),
      angle:body.angle||0,type,evolved:!!gun.evolved}:null;
    if(drone)s.drones.push(dronePos);
    if(cool>0)continue;
    const origin=dronePos||body, priority=drone&&s.char===3&&hero&&h.special>0?4:body.priority||0;
    const target=choose(s,origin,range,type,priority,previous)||(previous>=0?choose(s,origin,range,type,priority):null);
    const dir=target?angle(origin,target):body.moveAngle||0;
    const a={...offset(origin,dir,drone?4:hero?20:27),owner:body.id,type,source,color:d.color,
      damage:i||gun.squad?damage*.76:damage,speed:d.speed*(1+mod(s,'projectileSpeed')),evolved:!!gun.evolved};
    if(type===19&&intercept(s,origin,a)){fired=true;speaker=origin;continue;}
    if(!target&&!(type===20&&hero))continue;
    if(type===3)gun.burst=gun.burst?gun.burst-1:2;
    if(target)previous=target.id;
    origin.angle=dir;fired=true;speaker=origin;
    if(hero&&!gun.squad){
      if(!drone || s.weapons.length===1){h.weapon=type;h.evolved=!!gun.evolved;}
      if(drone&&s.weapons.length===1)h.angle=dir;
      if(!drone&&(!(h.animTime>0)||h.anim==='fire'||h.anim==='reload'))animate(s,'fire',.12);
    }
    if(!drone)body.recoil=.14;
    fx(s,'shot',a.x,a.y,{color:d.color,r:type===4?13:8,life:.14,type,angle:dir,owner:body.id,
      originX:origin.x,originY:origin.y,hand:hero&&!drone,evolved:a.evolved,source,burst:gun.burst||0});
    discharge(s,a,target,range,dir,gun,body);
  }
  if(cool>0)return;
  if(!fired){gun.cd=.11;gun.spin=0;gun.focus=0;gun.burst=0;return;}
  sound(s,hero?'weapon':'tower',speaker,type);
  gun.cd=(gun.burst?.075:1/rate)+Math.max(-.034,cool);
  if(type===5)gun.spin=Math.min(1,(gun.spin||0)+.14);
  if(hero&&d.mag&&!gun.burst) {
    gun.ammo=(gun.ammo??d.mag)-1;
    if(gun.ammo<=0){
      gun.ammo=d.mag;
      const duration=(type===1&&gun.evolved?.23:type===4?1.1:.82)/(1+(m.reload||0)+(rage?.9:0));
      gun.cd+=duration;
      if(!h.animTime||h.anim==='fire'){h.reloadTime=gun.cd;animate(s,'reload',gun.cd);}
      sound(s,'reload',h,type);
    }
  }
}
function bonus(s,dt) {
  const h=s.hero,m=s.mods, r=dist(s.core,h);
  s.dashBuff=h.dash>0?2:Math.max(0,(s.dashBuff||0)-dt);
  return (h.moving?m.moving||0:m.focus||0)+(s.dashBuff>0?m.afterDash||0:0)
    +(r<=180?m.sentry||0:r>325?m.scout||0:0)+(h.hp<h.max/2?m.risk||0:0)
    +(h.invuln>0?m.counter||0:0)+(m.surrounded&&near(s,h.x,h.y,168).length>=5?m.surrounded:0)
    +(h.special>0?(m.diana||m.martin||m.ted||0):0);
}
export function combat(s,dt) {
  (s.drones??=[]).length=0;s.battleBonus=bonus(s,dt);
  fortify(s,dt,fire);
  const h=s.hero;
  // Mit einer regulären Kampfdrohne fliegt die Staffel in deren Formation.
  // Sonst besitzt nur die Fähigkeit ihre eigene, speicherbare Feuerpause.
  const squad=s.char===3&&h.special>0&&!s.weapons.some(w=>w.type===18);
  if(!squad && h.squadCd!==undefined)delete h.squadCd;
  if(s.phase!=='fight') {
    for(const w of s.weapons)w.cd=Math.max(0,(w.cd||0)-dt);
    return;
  }
  for(const w of s.weapons){
    if(s.auto===false && !Number.isFinite(s.aim) && w.type!==18 && w.type!==19) {
      w.cd=Math.max(0,(w.cd||0)-dt);continue;
    }
    const d=weapons[w.type];
    fire(s,w,s.hero,w.type,dt,d.range*(1+mod(s,'range')),weaponDamage(w),d.rate*(1+mod(s,'rate')));
  }
  if(squad) {
    const squadGun={squad:true,cd:h.squadCd||0};
    const d=weapons[18];
    fire(s,squadGun,h,18,dt,d.range*(1+mod(s,'range')),d.damage,d.rate*(1+mod(s,'rate')));
    h.squadCd=Math.max(0,squadGun.cd);
  }
  // Neue Splitter und verzögerte Felder greifen erst im nächsten Takt ein.
  for(let i=s.shots.length-1;i>=0;i--){
    const a=s.shots[i];stepShot(s,a,dt);
    if(a.life<=0) {
      const end=s.shots.pop();
      if(i<s.shots.length)s.shots[i]=end;
      if(savedShots.length<350){
        for(const k in a)delete a[k];
        savedShots.push(a);
      }
    }
  }
}
