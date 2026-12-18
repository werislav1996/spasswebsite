'use strict';
// Reale Kehren und Spawnpunkte aus allen Kapiteln. Für den isolierten Versuch
// starten die vier Menschen am Abzweig bzw. bleiben in der Startzone zurück.
// Position, Schaden und Aufstehzeit der Trauernden stammen aus der Simulation.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const file of ['world','nav','sim'])require('../left-4-ted/'+file+'.js');
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const yaw=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
const round=n=>+n.toFixed(3);

function crossing(level,hz,mode){
  let g,e,seed=0;
  // Kein künstlicher Gegnertausch. Den ersten Spielstart mit dieser Figur nehmen.
  while(!e && seed<50){
    g=L4.game({level,humans:[0,1,2,3],seed:++seed,difficulty:1});
    e=g.state.enemies.find(q=>q.kind==='trauernde');
  }
  assert.ok(e);
  const {state:s,map,nav}=g,p=s.heroes[0];
  const {lanes}=map.zones.find(zone=>zone.bend?.loop).bend;
  const from=lanes[0][0],end=lanes[0].at(-1);
  const detour=lanes.find(lane=>Math.abs(lane[2].z-e.z)>7);
  assert.ok(detour && nav.free(e.x,e.z,.52));
  let prev=from,short=0;
  for(const point of nav.path(from,end)){short+=gap(prev,point);prev=point;}
  assert.ok(short>0);
  s.enemies=[e];s.items=[];s.projectiles=[];
  Object.assign(p,from,{y:map.floor(from.x,from.z)});
  const quiet=mode==='Umweg',goals=quiet?detour.slice(1):[end];
  let next=null,readAt=0,spoken=null,rage=null,wind=null,last=0,hit=null,reached=false;
  let nearest=gap(p,e),travelled=0;
  for(let i=0;i<hz*25 && s.status==='playing';i++){
    if(gap(p,goals[0])<.33){
      goals.shift();next=null;
      if(!goals.length){reached=true;break;}
    }
    if(!next || gap(p,next)<.16 || readAt<s.time){
      next=nav.next(p,goals[0]);readAt=s.time+.23;
    }
    assert.ok(next);
    const look=!quiet && gap(p,e)<6.4 && nav.sight(p,e);
    const shooting=mode==='Gegenwehr' && rage!=null && s.time>=rage+.2;
    const input={yaw:yaw(p,next),forward:1,light:look && !p.light};
    if(look || rage!=null){
      input.forward=0;
      const pose=L4.bodyPose(e,s.time);
      const head={x:e.x+Math.sin(e.yaw)*pose.lean,z:e.z-Math.cos(e.yaw)*pose.lean};
      input.yaw=yaw(p,head);
      input.pitch=Math.atan2(e.y+(shooting?pose.height*.9:.8)-p.y-p.eye,gap(p,head));
      input.fire=shooting;
    }
    const before={x:p.x,z:p.z};
    g.step(1/hz,{0:input});
    travelled+=gap(p,before);nearest=Math.min(nearest,gap(p,e));
    for(const ev of s.events)if(ev.id>last){
      last=ev.id;
      if(ev.kind==='warn' && ev.who===e.id){
        if(ev.cue==='call' && gap(p,e)<19)spoken??=ev.time;
        if(ev.cue==='rage')rage??=ev.time;
        if(ev.cue==='wind')wind??=ev.time;
      }
      if(ev.kind==='hit' && ev.source===e.id)hit??=ev.time;
    }
    if(e.dead || hit!=null)break;
  }
  return {level,hz,mode,seed,short:round(short),travelled:round(travelled),nearest:round(nearest),
    spoken,rage,wind,hit,damage:100-p.hp,dead:e.dead,reached};
}
const runs=[];
for(const hz of [30,60])for(let level=0;level<12;level++){
  for(const mode of ['Umweg','Provokation','Gegenwehr'])runs.push(crossing(level,hz,mode));
}
for(const hz of [30,60])for(const mode of ['Umweg','Provokation','Gegenwehr']){
  const group=runs.filter(r=>r.hz===hz && r.mode===mode);
  console.log(hz,mode,'Ausgang erreicht',group.filter(r=>r.reached).length,'gerufen',group.filter(r=>r.spoken!=null).length,
    'erregt',group.filter(r=>r.rage!=null).length,'Treffer',group.filter(r=>r.hit!=null).length,'besiegt',group.filter(r=>r.dead).length);
}
if(process.env.L4_SHOTS){
  fs.mkdirSync(process.env.L4_SHOTS,{recursive:true});
  fs.writeFileSync(path.join(process.env.L4_SHOTS,'begegnungen.json'),JSON.stringify(runs,null,2)+'\n');
}
for(const r of runs){
  const note=JSON.stringify(r);
  if(r.mode==='Umweg'){
    assert.ok(r.reached && r.nearest>5 && r.travelled>r.short && r.rage==null && !r.damage,note);
  }else if(r.mode==='Provokation'){
    assert.ok(r.spoken!=null && r.spoken<r.rage && r.wind>r.rage && r.hit>r.wind && r.damage===58,note);
  }else assert.ok(r.rage!=null && r.dead && r.damage===0,note);
}
