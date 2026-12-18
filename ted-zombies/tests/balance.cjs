// Run from any directory. Real waves in a controlled firing lane, no AI or loot.
const {Rex:R}=require('../game.js');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const waves=[1,5,10,15,20,30,40,50];
const results=[];
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const baseline=new R.Match(rng(1));
function simulate(g,level,wave){
  const m=Object.assign(Object.create(R.Match.prototype),baseline,{
    random:rng(111+wave),player:{...baseline.player},slots:[null,null],
    pickups:[],enemies:[],projectiles:[],ghosts:[],burgers:[],events:[],echoes:[],
    traps:baseline.traps.map(t=>({...t})),effects:{...baseline.effects},round:wave-1,
    stepEnemy(){},navAt:Infinity,regen:Infinity
  });
  m.give(g.id);m.item.level=level;m.restock(m.item);m.cool=0;
  m.startRound();
  const count=m.remaining,queue=[];
  // Draw the entire roster before shooting, independent of the gun's spread RNG.
  while(m.remaining){
    m.spawn();const e=m.enemies.pop();
    Object.assign(e,{inside:true,stage:'walk',angle:Math.PI});queue.push(e);
  }
  const health=guests=>guests.reduce((sum,e)=>sum+Math.max(0,e.hp),0);
  const total=health(queue);
  m.countdown=200;m.focus=true;
  let fireTime=0,shotsAtBoss=0,firstBoss=queue[0].boss;
  while(m.time<100&&(queue.length||m.enemies.length)){
    while(queue.length&&m.enemies.length<6)m.enemies.push(queue.shift());
    for(const [i,e] of m.enemies.entries()){
      e.x=[0,0,.85,-.85,0,1.3][i];e.z=m.player.z-[3,4.4,4.6,4.6,5.9,6.1][i];
    }
    const front=m.enemies[0],head=(m.shots%4===0);
    const h=(front.type===3?.48:front.crawl?.37:1.2)*(head?1.52:1)*(front.boss?1.29:1);
    m.player.pitch=Math.atan((h-1.56)/3);
    const before=m.shots;
    m.tick(1/60,{fire:true,pressed:true});
    if(before!==m.shots){
      fireTime=m.time;
      if(front.boss)shotsAtBoss++;
    }
    m.events.length=0;
    if(!m.item.ammo&&!m.item.reserve&&m.time-fireTime>12)break;
  }
  assert.ok(m.kills<=count&&m.hits<=m.shots&&Number.isFinite(m.earned));
  const v=g.levels[level],mag=v.cap*v.damage;
  return {id:g.id,name:g.name,level,wave,count,boss:firstBoss?shotsAtBoss:'',kills:m.kills,
    shots:m.shots,hits:m.hits,points:m.earned,seconds:+m.time.toFixed(3),left:m.item.ammo+m.item.reserve,
    mag:+mag.toFixed(2),nominalDps:+(v.damage/v.interval).toFixed(1),
    effectiveDps:+((total-health(queue)-health(m.enemies))/m.time).toFixed(1),
    clear:m.kills===count?1:0,rate:+(m.kills/m.time).toFixed(3)};
}
for(const wave of waves)for(const g of R.gear)for(const stage of g.levels.keys())results.push(simulate(g,stage,wave));
const keys=Object.keys(results[0]);
const out=path.join(__dirname,'../abnahme');
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'balance.csv'),[keys,...results.map(r=>keys.map(k=>r[k]))].map(r=>r.join(';')).join('\n')+'\n');
for(const wave of waves){
  for(const level of [0,3]){
    const rows=results.filter(r=>r.wave===wave&&r.level===level).sort((a,b)=>b.rate-a.rate);
    const median=key=>{const values=rows.map(r=>r[key]).sort((a,b)=>a-b);return (values[23]+values[24])/2};
    console.log(wave,level,rows.filter(r=>r.clear).length,median('shots'),median('points'),median('seconds'),
      rows.slice(0,3).map(r=>r.name+' '+r.rate).join(', '),'|',rows.slice(-3).map(r=>r.name+' '+r.rate).join(', '));
  }
}
console.log('Unvollständig',results.filter(r=>!r.clear).length);
