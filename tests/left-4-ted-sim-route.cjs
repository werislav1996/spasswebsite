'use strict';
// Tatsächliche Kapitelwege mit Eingaben an einen Überlebenden. Kein Setzen
// von Positionen, Gesundheit, Türen, Gegnern oder Auftragsfortschritt.
const routeDriver=require('./left-4-ted-driver.js');
const assert=require('node:assert/strict');
for(const script of ['world','nav','sim']) require('../left-4-ted/'+script+'.js');
const levels=process.argv[2] == null || process.argv[2]==='all' ? Array.from({length:12},(_,i)=>i) : [Number(process.argv[2])];
const difficulty=Number(process.argv[3]||0);
const seed=Number(process.argv[4]||7342);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
const active=p=>!p.dead && !p.down && p.pinned==null;
let failures=0, carry=null;
for (const level of levels) {
  if (level%4===0) carry=null;
  const game=L4.game({level,difficulty,seed:seed+level,carry});
  const {state:s,map,nav}=game,p=s.heroes[0];
  const drive=routeDriver(game);
  let last=0, shots=0, seen=0;
  const start=Date.now();
  let combat=null, value=-Infinity;
  const collect=process.env.L4_CAPTURE;
  const frames=[];
  function picture(){
    // Aus der laufenden Simulation den für die Anzeige benutzten Zustand kopieren.
    const s0=JSON.parse(JSON.stringify(s));
    s0.events=s0.events.filter(e=>e.time>s0.time-.11);
    return s0;
  }
  for (let step=0;step<30*195 && s.status==='playing';step++) {
    const {input,nearby,point,yaw}=drive(step);
    game.step(1/30,{0:input});
    if(collect){
      if(frames.length<8 && p.z<=map.photos[frames.length].z+.2)frames.push(picture());
      if(p.flash>.016 && nearby){
        const occluded=map.tasks.some(t=>distance(t,p)<3.8&&Math.cos(bearing(p,{x:t.x,z:t.z-.7})-p.yaw)>.3) || s.heroes.some(h=>h!==p&&distance(h,p)<.85&&Math.cos(bearing(p,h)-p.yaw)>.48);
        const score=(occluded?-18:0)+s.enemies.filter(e=>!e.dead&&distance(p,e)<13&&
          Math.cos(bearing(p,e)-yaw)>.82&&nav.sight(p,e)).length-Math.abs(distance(p,nearby)-5)*.32;
        if(score>value){combat=picture();value=score;}
      }
    }
    for(const e of s.events) if(e.id>last) {
      last=e.id;
      if(e.kind==='shot') shots++;
      if(e.kind==='horde') seen++;
    }
    if(process.env.L4_VERBOSE && !(step%90)) console.log(s.time.toFixed(1),s.phase,s.objective,p.prompt,s.heroes.map(q=>
      [q.id,q.x.toFixed(1),q.z.toFixed(1),q.hp.toFixed(0),q.down,q.pinned,q.kills].join('/')).join(' '),point);
  }
  console.log(level,map.name,s.status,s.time.toFixed(1)+'s',shots+' Schüsse',seen+' Horden',s.heroes.map(p=>p.kills).join('/')+' Abschüsse',Date.now()-start+' ms');
  if (s.status!=='won') {
    failures++;
    console.log('Ort',s.heroes.map(q=>[q.x,q.z,q.hp,q.dead].map(x=>typeof x==='number'?Math.round(x*10)/10:x)),s.objective,p.prompt);
  } else {
    assert.equal(s.stage,map.tasks.length);
    assert.equal(s.defend,0);
    assert.ok(s.heroes.every(q=>q.dead || active(q) && Math.abs(q.x-map.exit.x)<map.exit.w/2 && Math.abs(q.z-map.exit.z)<map.exit.d/2));
    if (map.exit.doorIndex!=null) assert.ok(!s.open[map.exit.doorIndex]);
    carry=JSON.parse(JSON.stringify(game.carry()));
    if(collect){
      assert.ok(combat);
      while(frames.length<8)frames.push(picture());
      require('node:fs').writeFileSync(require('node:path').join(collect,level+'.json'),JSON.stringify({frames,combat}));
    }
  }
}
assert.equal(failures,0);
