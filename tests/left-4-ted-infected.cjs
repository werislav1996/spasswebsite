'use strict';
// Reproduzierbare Aufstellung im Sonnenhof aus INFIZIERTE.md. Der Versuch
// setzt einmalig die Szene und wertet danach nur Eingaben und Zustände aus.
// L4_BASE kann auf einen gesicherten älteren Website-Stamm zeigen.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=process.env.L4_BASE || path.join(__dirname,'..');
for(const part of ['world','nav','sim'])require(path.resolve(root,'left-4-ted',part+'.js'));
const seeds=[1,5,6,7,8,10,11,12,13,15,17,20,23,26,31,35,37,41,42,43];
const round=n=>Math.round(n*1000)/1000;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function run(seed,hz,distance,mode){
  const humans=mode==='passiv'?[0,1,2,3]:[0];
  const g=L4.game({seed,level:0,difficulty:1,humans}),s=g.state,p=s.heroes[0];
  const e=s.enemies.find(x=>x.kind==='trauernde');
  assert.ok(e);assert.equal(e.hp,520);
  s.enemies=[e];s.items=[];s.projectiles=[];
  for(const q of s.heroes)Object.assign(q,{
    x:[0,-1.8,1.8,0][q.id],z:[0,1.3,1.3,3][q.id],y:0,yaw:0
  });
  Object.assign(e,{x:0,y:0,z:-distance,yaw:Math.PI});
  const shooters=[0,0,0,0],shoves=[0,0,0,0],timeline=[];
  // Ein blood-Ereignis fasst mehrere Schrotkugeln zusammen. Daher direkt
  // die tatsächliche Abnahme der Lebenspunkte der einzigen Gegnerin dem
  // unmittelbar vorausgehenden Schuss bzw. Stoss zuordnen.
  let hp=e.hp;
  Object.defineProperty(e,'hp',{enumerable:true,configurable:true,get:()=>hp,set(value){
    const event=s.events.findLast(ev=>ev.kind==='shot'||ev.kind==='shove');
    assert.ok(event && event.who>=0 && event.who<4);
    shooters[event.who]+=hp-value;
    hp=value;
  }});
  let last=0,rage=null,wind=null,hit=null,dead=null,down=null,first=null,initialTarget=null;
  let slow=0,changes=0,blocked=0,stuns=0,stoppedWind=0,minDistance=Infinity;
  let breakAt=null,misses=0,firstTrigger=null;
  for(let i=0;i<hz*10;i++){
    const action=e.action,target=e.target,hasWind=e.wind>0;
    const input={light:i===0,yaw:0,pitch:0};
    if(mode==='ausweichen' && wind!=null && s.time-wind>=.14 && s.time-wind<.92)input.right=1;
    if(mode==='feuer' && rage!=null && s.time-rage>=.24){
      const pose=L4.bodyPose?.(e,s.time) || {height:1.7,lean:0};
      const dx=e.x+Math.sin(e.yaw)*pose.lean-p.x,dz=p.z-e.z+Math.cos(e.yaw)*pose.lean;
      input.yaw=Math.atan2(dx,dz);
      input.pitch=Math.atan2(e.y+pose.height*.9-p.y-p.eye,Math.hypot(dx,dz));
      input.fire=true;
    }
    g.step(1/hz,{0:input});
    if(e.rage>=1 && rage==null){rage=s.time;initialTarget=e.target;}
    if(e.target!==target && rage!=null && s.time>rage && e.target!=null)changes++;
    if(rage!=null){
      minDistance=Math.min(minDistance,gap(p,e));
      if(e.slow>0)slow+=1/hz;
      if(e.action==='hunt' && s.time-rage>.26 && e.speed<.15 && !e.dead)blocked+=1/hz;
    }
    if(e.wind>0 && !hasWind)wind??=s.time;
    if(e.action==='stun' && action!=='stun'){
      stuns++;
      if(hasWind){stoppedWind++;breakAt??=s.time;}
    }
    for(const ev of s.events)if(ev.id>last){
      last=ev.id;
      if(ev.kind==='shove')shoves[ev.who]++;
      if(ev.kind==='shot')first??=s.time;
      if(ev.kind==='hit' && ev.source===e.id)hit??=s.time;
      if(ev.kind==='strike' && !ev.landed)misses++;
      if(ev.kind==='warn' && ev.cue==='rage')firstTrigger??=ev.time;
      if(['shove','strike','hit'].includes(ev.kind)||ev.kind==='warn'&&['wind','rage'].includes(ev.cue)){
        timeline.push({time:ev.time,kind:ev.kind,who:ev.who,cue:ev.cue,attack:ev.attackKind,
          target:ev.target,landed:ev.landed,distance:round(gap(p,e))});
      }
    }
    if(p.down)down??=s.time;
    if(e.dead){dead=s.time;break;}
    if(mode==='passiv' && down!=null)break;
  }
  assert.ok(rage!=null);
  if(!process.env.L4_BASE)assert.equal(firstTrigger,rage);
  assert.ok(Math.abs(shooters.reduce((n,x)=>n+x,0)+hp-520)<.0001);
  const relative=t=>t==null?null:round(t-rage);
  const cause=hit!=null?null:changes?'Zielwechsel':breakAt!=null?'Stoss':misses?'ausgewichen':
    blocked>.25?'Blockade':dead!=null?'vor Kontakt getötet':'kein Kontakt';
  return {seed,mode,hz,distance,rage:round(rage),wind:relative(wind),hit:relative(hit),dead:relative(dead),
    down:relative(down),first:relative(first),initialTarget,changes,minDistance:round(minDistance),
    blocked:round(blocked),shoves,stuns,stoppedWind,slow:round(slow),shooters:shooters.map(round),
    damage:round(100-p.hp),misses,cause,timeline:timeline.map(e=>({...e,time:relative(e.time)}))};
}

const runs=[],summary=[];
function median(values){
  const a=values.filter(x=>x!=null).sort((a,b)=>a-b);
  return a.length?round((a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2):null;
}
for(const mode of ['passiv','Team','ausweichen','feuer'])for(const hz of [30,60])for(const distance of [3.5,6,10]){
  const batch=seeds.map(seed=>run(seed,hz,distance,mode));
  const hits=batch.filter(r=>r.hit!=null).length;
  const med=k=>median(batch.map(r=>r[k]));
  const causes={};
  for(const r of batch)if(r.cause)causes[r.cause]=(causes[r.cause]||0)+1;
  const record={mode,hz,distance,hits,down:batch.filter(r=>r.down!=null).length,
    stuns:batch.filter(r=>r.stuns).length,changes:batch.filter(r=>r.changes).length,causes,
    medians:{hit:med('hit'),dead:med('dead'),down:med('down'),wind:med('wind'),first:med('first'),slow:med('slow')}};
  summary.push(record);runs.push(...batch);
  console.log(mode,hz,distance,hits+'/20 Treffer',med('hit'),'s bis Treffer,',med('dead'),'s bis Tod',JSON.stringify(causes));
}
const scale=[.55,1,1.46,2.14].flatMap((factor,difficulty)=>[0,1,3,10,20].map(wave=>{
  const scale=factor*(1+Math.min(1.5,wave*.078));
  const opening=round(58*scale);
  return {difficulty,wave,opening,limited:Math.min(94,opening),follow:round(43*scale)};
}));
if(process.env.L4_SHOTS){
  const dir=process.env.L4_SHOTS;
  const simSHA256=require('node:crypto').createHash('sha256')
    .update(fs.readFileSync(path.join(root,'left-4-ted/sim.js'))).digest('hex');
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'Infizierte.json'),JSON.stringify({simSHA256,scale,summary,runs},null,2)+'\n');
}
if(!process.env.L4_BASE)for(const hz of [30,60]){
  const count=mode=>summary.find(r=>r.hz===hz && r.mode===mode && r.distance===6).hits;
  assert.equal(count('passiv'),20);
  assert.ok(count('Team')>=8 && count('Team')<=16);
  assert.ok(count('ausweichen')<count('Team') && count('feuer')<count('Team'));
}
