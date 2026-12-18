'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
for(const file of ['world','nav','sim'])require('../left-4-ted/'+file+'.js');
const distance=(p,e)=>Math.hypot(p.x-e.x,p.z-e.z);

function prepare(level=0,seed=1){
  const g=L4.game({seed,level,humans:[0,1,2,3]});
  for(let i=0;i<34;i++)g.step(.25);
  return g;
}

test('Beruf und Beschäftigung sind wiederholbar, fern von Schilden und Spezialisten',()=>{
  const jobs=new Set(),poses=new Set();
  for(let level=0;level<12;level++){
    const g=prepare(level),copy=prepare(level);
    assert.deepEqual(g.state.enemies,copy.state.enemies);
    for(const e of g.state.enemies){
      if(e.occupation!=null)jobs.add(e.occupation);
      if(!e.habit)continue;
      poses.add(e.habit);
      assert.ok(e.kind==='common' && !e.gear && g.nav.free(e.x,e.z,.31));
      const pose=L4.bodyPose(e,g.state.time);
      assert.ok(pose.height>=1 && pose.height<1.81);
      if(['lean','knock'].includes(e.habit)){
        const hit=g.nav.ray({...e,y:e.y+1.24},{x:Math.sin(e.yaw),y:0,z:-Math.cos(e.yaw)},.78);
        assert.ok(hit && !hit.block.safe && hit.block.gate==null);
        if(e.habit==='knock')assert.ok(hit.block.door);
      }
    }
  }
  assert.deepEqual([...jobs].sort(),[16,17,18,19,20,21]);
  assert.deepEqual([...poses].sort(),['knock','lean','search','sit']);
});

function alone(kind){
  for(let seed=1;seed<20;seed++){
    const g=prepare(0,seed),s=g.state;
    const e=s.enemies.find(q=>q.habit===kind);
    if(!e)continue;
    s.enemies=[e];
    for(let k=0;k<24;k++){
      const a=k*Math.PI/12,x=e.x+Math.sin(a)*3,z=e.z+Math.cos(a)*3;
      if(!g.nav.free(x,z,.4))continue;
      const p=s.heroes[0];
      Object.assign(p,{x,z,y:g.map.floor(x,z),yaw:Math.atan2(e.x-x,z-e.z),light:false});
      if(g.nav.sight(p,e))return {g,p,e,s};
    }
  }
  throw Error('Kein freier Blick auf '+kind);
}

for(const kind of ['knock','lean','sit','search']){
  test(kind+' reagiert auf Sichtkontakt und kann beim Aufstehen nicht schlagen',()=>{
    const {g,p,e,s}=alone(kind),initial=L4.bodyPose(e,s.time).height;
    for(let i=0;i<25 && e.wakeAt==null;i++)g.step(1/30);
    assert.ok(e.wakeAt!=null);
    const start=s.time;
    for(let i=0;i<40 && e.habit;i++){
      assert.equal(p.hp,100);assert.equal(e.wind,0);
      const restored=JSON.parse(JSON.stringify(e));
      assert.deepEqual(L4.bodyPose(e,s.time),L4.bodyPose(restored,s.time));
      g.step(1/60);
    }
    assert.ok(s.time-start>=.28 && !e.habit);
    assert.ok(L4.bodyPose(e,s.time).height>initial);
    assert.equal(s.events.filter(q=>q.who===e.id && q.cue==='rise').length,1);
  });
  test(kind+' ist schon vor dem ersten Aufstehen verwundbar',()=>{
    const {g,p,e,s}=alone(kind);
    const {lean,height}=L4.bodyPose(e,s.time);
    const x=e.x+Math.sin(e.yaw)*lean-p.x,z=e.z-Math.cos(e.yaw)*lean-p.z;
    const pitch=Math.atan2(e.y+height-.16-p.y-p.eye,Math.hypot(x,z)),yaw=Math.atan2(x,-z);
    const before=e.hp;
    g.step(1/60,{0:{fire:true,yaw,pitch}});
    assert.ok(e.hp<before,[kind,e.hp,e.action,distance(p,e)]);
    assert.equal(e.hitZone,'head');
  });
}

test('Löschnebel nimmt die Sicht, ein Schuss weckt weiterhin',()=>{
  const {g,e,p,s}=alone('sit');
  s.projectiles.push({kind:'foam',x:(p.x+e.x)/2,z:(p.z+e.z)/2,y:e.y,life:5.2,radius:4.5,owner:0});
  for(let i=0;i<36;i++)g.step(1/30);
  assert.equal(e.wakeAt,undefined);
  assert.equal(e.habit,'sit');
  g.step(1/30,{0:{fire:true,yaw:p.yaw+Math.PI}});
  assert.ok(e.wakeAt>0 && e.hp===58);
});

test('Nach dem Verfliegen des Löschnebels sieht die Gruppe wieder',()=>{
  const {g,e,p,s}=alone('search');
  s.projectiles.push({kind:'foam',x:(p.x+e.x)/2,z:(p.z+e.z)/2,y:e.y,life:2.8,radius:4.5,owner:0});
  for(let i=0;i<25;i++)g.step(1/30);
  assert.equal(e.wakeAt,undefined);
  for(let i=0;i<48;i++)g.step(1/30);
  assert.equal(e.habit,undefined);
});

test('Eine Lampe macht das Team auch jenseits der normalen Sichtschwelle erkennbar',()=>{
  for(let seed=1;seed<=3;seed++){
    const g=prepare(0,seed),s=g.state,p=s.heroes[0];
    for(const e of s.enemies.filter(v=>v.habit))for(let j=0;j<32;j++){
      const yaw=j*Math.PI/16,x=e.x-11.2*Math.sin(yaw),z=e.z+11.2*Math.cos(yaw);
      if(!g.nav.free(x,z,.55))continue;
      Object.assign(p,{x,z,y:g.map.floor(x,z),yaw});
      if(!g.nav.sight(e,p) || s.heroes.some(q=>q!==p && distance(e,q)<12))continue;
      s.enemies=[e];
      for(let k=0;k<24;k++)g.step(1/30);
      assert.equal(e.wakeAt,undefined);
      g.step(1/30,{0:{light:true,yaw}});
      assert.equal(p.light,true);
      assert.ok(e.wakeAt>0);
      return;
    }
  }
  assert.fail('Keine Sichtprüfung möglich');
});
