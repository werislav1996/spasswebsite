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
  const game=L4.game({level,difficulty,seed:seed+level,runSeed:seed,carry});
  const {state:s,map,nav}=game,p=s.heroes[0];
  const drive=routeDriver(game);
  let last=0, shots=0, seen=0;
  const start=Date.now();
  let combat=null, value=-Infinity;
  const collect=process.env.L4_CAPTURE;
  const frames=[],track=[],finale={},phases=[];
  let victories=0;
  function picture(){
    // Aus der laufenden Simulation den für die Anzeige benutzten Zustand kopieren.
    const s0=JSON.parse(JSON.stringify(s));
    s0.events=s0.events.filter(e=>e.time>s0.time-.11);
    return s0;
  }
  for (let step=0;step<30*195 && s.status==='playing';step++) {
    const {input,nearby,point,yaw}=drive(step);
    game.step(1/30,{0:input});
    const r=s.rescue;
    if(r && phases.at(-1)!==r.phase)phases.push(r.phase);
    if(collect){
      if(r && !finale[r.phase] && (r.phase==='action'&&r.progress>=.4 ||
          r.phase==='approach'&&s.time-r.phaseAt>=1 || r.phase==='boarding'))finale[r.phase]=picture();
      if(!(step%4))track.push([+p.x.toFixed(2),+p.z.toFixed(2)]);
      if(frames.length<8 && p.z<=map.photos[frames.length].z+.2)frames.push(picture());
      if(nearby && !nearby.dead && (p.attack>0 || nearby.wind>0 || input.fire)){
        // Den tatsächlichen Spielerblick einschliesslich Rückstoss prüfen.
        // Ein freier Weg zum Gegner genügt neben einem Pfeiler nicht.
        const aim=L4.aimAngles(p),eye={x:p.x,y:p.y+p.eye,z:p.z};
        const blocked=[-.42,-.15,0,.15,.42].some(offset=>{
          const a=aim.yaw+offset,c=Math.cos(aim.pitch);
          return nav.ray(eye,{x:Math.sin(a)*c,y:Math.sin(aim.pitch),z:-Math.cos(a)*c},Math.abs(offset)>.3?2.3:4);
        });
        const crowded=s.enemies.some(e=>distance(p,e)<1.65 && (!e.dead || e.death<.5));
        // Die sichtbaren Türrahmen ragen etwas über den Kollisionskörper
        // hinaus. Die Kamera für ein Übersichtsbild von der Schwelle fernhalten.
        const doorway=map.zones.some(q=>q.opening && Math.abs(q.back-p.z)<2.6 && Math.abs(q.opening.x-p.x)<q.opening.w/2+1);
        const corner=!nav.free(p.x,p.z,1.15);
        const occluded=blocked||map.tasks.some(t=>distance(t,p)<3.8&&Math.cos(bearing(p,{x:t.x,z:t.z-.7})-p.yaw)>.3) || s.heroes.some(h=>h!==p&&distance(h,p)<.85&&Math.cos(bearing(p,h)-p.yaw)>.48);
        // Mindestens bis zur Hüfte sichtbar, auch hinter halbhoher Deckung.
        const clearBody=nav.sight(p,{x:nearby.x,y:nearby.y,z:nearby.z,eye:.75});
        const aligned=s.enemies.some(e=>{
          const range=distance(p,e);
          if(e.dead||range>9||range<1.8||Math.cos(bearing(p,e)-aim.yaw)<.998)return false;
          return [-.33,.33].every(side=>nav.sight(p,{
            x:e.x+Math.cos(aim.yaw)*side,z:e.z+Math.sin(aim.yaw)*side,y:e.y,eye:1.2
          }));
        });
        const score=(crowded?-26:0)+(doorway?-14:0)+(corner?-14:0)+(occluded?-18:0)+(clearBody?0:-18)+
          (p.marked>0?-10:0)+(p.reload?-6:0)+
          (aligned?12:0)+(p.flash>.016?2:0)+s.enemies.filter(e=>!e.dead&&distance(p,e)<13&&
          Math.cos(bearing(p,e)-yaw)>.82&&nav.sight(p,e)).length-Math.abs(distance(p,nearby)-5)*.32;
        if(score>value){combat=picture();value=score;}
      }
    }
    for(const e of s.events) if(e.id>last) {
      last=e.id;
      if(e.kind==='shot') shots++;
      if(e.kind==='horde') seen++;
      if(e.kind==='victory') victories++;
    }
    if(process.env.L4_VERBOSE && !(step%90)) console.log(s.time.toFixed(1),s.phase,s.objective,p.prompt,s.heroes.map(q=>
      [q.id,q.x.toFixed(1),q.z.toFixed(1),q.hp.toFixed(0),q.down,q.pinned,q.kills].join('/')).join(' '),point);
  }
  console.log(level,map.name,s.status,s.time.toFixed(1)+'s',shots+' Schüsse',seen+' Horden',s.heroes.map(p=>p.kills).join('/')+' Abschüsse',Date.now()-start+' ms');
  if (s.status!=='won') {
    failures++;
    console.log('Ort',s.heroes.map(q=>[q.x,q.z,q.hp,q.dead].map(x=>typeof x==='number'?Math.round(x*10)/10:x)),s.objective,p.prompt);
  } else {
    assert.equal(victories,1);
    if(level%4===3){
      assert.deepEqual(phases,['idle','defend','action','approach','boarding','depart']);
      assert.equal(s.rescue.kind,map.rescue.kind);
    }else assert.equal(s.rescue,null);
    assert.equal(s.stage,map.tasks.length);
    assert.equal(s.defend,0);
    assert.ok(s.heroes.every(q=>q.dead || active(q) && Math.abs(q.x-map.exit.x)<map.exit.w/2 && Math.abs(q.z-map.exit.z)<map.exit.d/2));
    if (map.exit.doorIndex!=null) assert.ok(!s.open[map.exit.doorIndex]);
    carry=JSON.parse(JSON.stringify(game.carry()));
    if(collect){
      assert.ok(combat);
      while(frames.length<8)frames.push(picture());
      require('node:fs').writeFileSync(require('node:path').join(collect,level+'.json'),JSON.stringify({frames,combat,track,finale,variant:s.variant}));
    }
  }
}
assert.equal(failures,0);
