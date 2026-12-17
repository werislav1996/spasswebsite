const {MC}=require('../martin-city/game.js');
function run(h,offset=0,day=false){
 const g=new MC.Game();g.start(true);const s=g.s;s.clockOffset=h*60;s.time=offset;s.weather=2;
 const metrics=MC.Metro.stops.map(p=>({name:p.label,seen:new Set,models:new Set,empty:0,max:0,sum:0,wait:0,metres:0,hits:0,people:0}));
 const cars=s.cars.filter(c=>c.traffic);
 const history=new Map(),milk=[];
 const hz=day?10:30,seconds=day?1440:180;
 for(let frame=0;frame<seconds*hz;frame++){
   s.time+=1/hz;g.updateTraffic(1/hz);g.crowd(1/hz);
   const m=cars.find(c=>c.id==='trip-0-0');
   if(m?.phase==='wait'&&m.stop!==milk.at(-1))milk.push(m.stop);
   if(frame%hz)continue;
   for(const [i,q] of MC.Metro.stops.entries()){
     const b=metrics[i],inside=v=>Math.abs(v.x-q.x)<500&&Math.abs(v.y-q.y)<300;
     const a=cars.filter(v=>v.active&&inside(v));
     b.people+=s.pedestrians.filter(v=>!v.inside&&inside(v)).length;
     let n=0;
     for(const [k,c] of a.entries()){
       if(c.speed>10){b.seen.add(c.id);b.models.add(c.type);n++}
       else if(c.hold==='signal'||c.hold==='exit'||c.held>0)b.wait++;
       const prev=history.get(c.id);if(prev)b.metres+=MC.distance(c,prev)/5;
       for(let j=0;j<k;j++)if(MC.Layout.overlaps(c,a[j]))b.hits++
     }
     b.sum+=n;b.empty=n?0:b.empty+1;b.max=Math.max(b.max,b.empty)
   }
   for(const c of cars)history.set(c.id,{x:c.x,y:c.y})
 }
 return {h,offset,seconds,hz,weather:s.weather,cars:cars.length,people:s.pedestrians.length,milk:milk.slice(0,6),places:metrics.map(b=>({place:b.name,cars:b.seen.size,models:b.models.size,mean:+(b.sum/seconds).toFixed(2),people:+(b.people/seconds).toFixed(2),longestEmpty:b.max,waiting:b.wait,metres:Math.round(b.metres),overlapSamples:b.hits}))}
}
// Run from the repository root. Each run starts with a fresh map and a fixed clock.
const hours=[6,8,13,17,20,2];
for(const h of process.argv.includes('--all')?hours:[6]){
 for(const offset of process.argv.includes('--all')?[0,3,7,11,15]:[0])console.log(JSON.stringify(run(h,offset)))
}
if(process.argv.includes('--day'))console.log(JSON.stringify(run(0,0,true)))
