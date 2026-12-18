// node tools/stress-sim.js [Schritte pro Messung]
// Synthetische Belastung der echten Spielschleife. Keine Render- oder FPS-Messung.
import {performance} from 'node:perf_hooks';
import {cpus} from 'node:os';
import {create,launch,tick,DT} from '../engine.js';
import {spawn} from '../director.js';
import {build,power} from '../combat.js';
import {freePoint} from '../waves.js';

const steps=Math.max(90,Math.floor(Number(process.argv[2])||300));
function scene(n){
  const s=create({debug:true,silent:true,seed:20261218,char:3});
  s.god=true;
  s.wave=49;
  s.scrap=50000;
  for(const [type,x,y] of [[12,0,128],[2,-128,0],[2,128,0],[2,0,-128],[6,128,-128],[5,-128,128],[8,-128,-128]]){
    const b=build(s,type,x,y);
    if(!b)throw Error('Bauplatz '+x+'/'+y);
    b.ready=0;
  }
  power(s);
  if(s.buildings.some(b=>!b.powered))throw Error('Stromversorgung');
  s.weapons=[1,2,5,7,10,18].map(type=>({type,level:8,evolved:true,cd:0}));
  launch(s);
  s.director.remaining=0;
  let num=0;
  function fill(){
    while(s.enemies.length<n){
      const i=++num, a=i*2.39996323,r=248+(i*103)%520;
      const p=freePoint(s,Math.cos(a)*r,Math.sin(a)*r,27,84);
      const e=spawn(s,i%24,p.x,p.y,i%11===0);
      // Keep kills from opening the choice menu during measurement.
      e.summoned=true;
    }
  }
  return {s,fill};
}
function measure(n){
  const {s,fill}=scene(n),times=[];
  let shots=0,hazards=0,peak=0,heap=0;
  for(let i=-60;i<steps;i++){
    fill();
    const before=performance.now();
    tick(s,{x:Math.sin(i*.031),y:Math.cos(i*.031),skill:true},DT);
    const elapsed=performance.now()-before;
    if(i<0)continue;
    times.push(elapsed);
    shots=Math.max(shots,s.shots.length);
    hazards=Math.max(hazards,s.hazards.length);
    peak=Math.max(peak,s.enemies.length);
    if(i%30===0)heap=Math.max(heap,process.memoryUsage().heapUsed);
    if(s.phase!=='fight'||s.enemies.some(e=>!Number.isFinite(e.x+e.y+e.hp)))throw Error('Fehler im Langlauf');
  }
  times.sort((a,b)=>a-b);
  const ms=x=>+x.toFixed(3);
  return {n,peak,shots,hazards,meanMs:ms(times.reduce((a,b)=>a+b,0)/steps),medianMs:ms(times[Math.floor(steps*.5)]),
    p95Ms:ms(times[Math.floor(steps*.95)]),overBudget:times.filter(t=>t>DT*1000).length,
    heapSampleMiB:ms(heap/1048576),damage:Math.round(Object.values(s.stats.damage).reduce((a,b)=>a+b,0))};
}
console.log(JSON.stringify({node:process.version,cpu:cpus()[0]?.model,steps,warmup:60,towers:6,evolutions:6,
  rows:[100,250,500,1000].map(measure)},null,2));
