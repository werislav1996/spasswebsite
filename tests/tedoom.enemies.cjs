'use strict';
const assert=require('node:assert/strict');
require('../tedoom/campaign.js');
require('../tedoom/maps.js');
const Model=require('../tedoom/model.js');

function fight(count=1,difficulty='normal'){
  const game=new Model({level:'E1M1',difficulty}),s=game.state;
  const martin=s.enemies.find(e=>e.type==='martin');
  s.enemies=Array.from({length:count},(_,i)=>({...martin,id:'guard'+i,
    x:31.5+[0,1,-1,2][i],y:48.5,z:0,active:true,attackCooldown:i?.50:0}));
  s.barrels=[];
  return game;
}
{
  const game=fight(4),s=game.state;
  game._updateEnemies(.01);
  assert.deepEqual(s.enemies.map(a=>!!a.volleyUntil),[true,true,true,false]);
  const times={};
  for(let i=0;i<110;i++){
    s.time+=.01;game._updateEnemies(.01);
    for(const q of s.projectiles)if(q.owner==='enemy'&&times[q.source]===undefined)times[q.source]=s.time;
    s.projectiles=[];
  }
  assert(times.guard0<times.guard1&&times.guard1<times.guard2,'staggered fire');
  const [leader,ally]=s.enemies;
  s.time=5;
  Object.assign(ally,{state:'idle',group:'other',attackCooldown:.5});
  game._signalVolley(leader);
  assert(ally.volleyUntil<s.time,'other squad');
  ally.group=leader.group;ally.frozen=true;game._signalVolley(leader);
  assert(ally.volleyUntil<s.time,'frozen ally');
}
{
  const game=fight(),s=game.state,e=s.enemies[0];
  const q={owner:'player',life:1,x:31.5,y:52.5,z:.9,vx:0,vy:-15,vz:0,radius:.1};
  s.projectiles=[q];e.attackCooldown=1;
  for(let i=0;i<15;i++){s.time+=1/60;game._updateEnemies(1/60);}
  assert(Math.abs(e.x-31.5)>.65&&e.evadeReady>s.time,'sidesteps a collision course');
  assert(game.isWalkable(e.x,e.y,e.radius));
  assert(Math.cos(e.walkAngle-e.angle)>.5,'dodge keeps the target in view');
  s.time=.4; q.x=e.x;
  assert(!game._evadeProjectile(e,.01),'respects recovery');
  s.time=3;q.vy=15;
  assert(!game._evadeProjectile(e,.01),'ignores a receding projectile');
  q.vy=-15;q.z=4;
  assert(!game._evadeProjectile(e,.01),'ignores an overhead shot');
}
for(const weapon of [1,2,3,4,5,6,7,8,9]){
  const game=fight(),s=game.state,p=s.player,e=s.enemies[0];
  p.weapon=weapon;p.ammo={food:50,mouse:100,energy:200,fuel:90,rocket:10};
  e.hp=1;
  if(weapon===1||weapon===8){e.y=p.y-1;e.z=game.floorAt(e.x,e.y);}
  if([4,6,7].includes(weapon)){
    game._launchPlayerProjectile(weapon);
    p.weapon=2;
    for(let i=0;i<60&&e.hp>0;i++)game._updateProjectiles(1/60);
  }else game._fire(true);
  assert.equal(e.hp,0,'lethal hit '+weapon);
  assert.equal(e.deathWeapon,weapon,'cause of death '+weapon);
}
console.log('Squad volley, projectile evasion and all nine weapon death causes OK');
