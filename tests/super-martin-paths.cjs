// Offline: Suche mit Tasteneingaben. Die fertigen Folgen sind unabhängig von der Suche abspielbar.
const S=require('./super-martin-engine.cjs'),fs=require('node:fs'),path=require('node:path');
const dest=path.join(__dirname,'super-martin-inputs.json');
function key(code,f){
  return {left:code.includes('<'),right:code.includes('>'),action:!code.includes('w'),
    jump:code.includes('j')||code.includes('h'),jumpPressed:!f&&code.includes('j'),actionPressed:!f&&code.includes('x'),
    down:code.includes('d'),downPressed:!f&&code.includes('d'),reservePressed:!f&&code.includes('r'),dismountPressed:!f&&code.includes('c')};
}
function advance(g,code,n){
  for(let i=0;i<n&&g.state.mode==='playing';i++)g.update(1/60,key(code,i));
  g.events.length=0;g.state.particles.length=0;
}
function attempt(id,beam,seed,verbose=false){
  const g=new S.Game(),s=g.reset(id);g.start();
  const start=[];
  if(!s.tour){
    const firstJump={'2-2':96,'3-3':167}[id];
    const limit=id==='1-1'?388:1000;
    for(let i=0;i<limit&&!s.tin?.collected;i++){
      const u=S.replayInput(id,i,s.player,true);
      if(i===firstJump){u.jumpPressed=true;u.jump=true;}
      if(firstJump&&i>firstJump&&i<firstJump+5)u.jump=false;
      g.update(1/60,u);
      const code=(u.right?'>':u.left?'<':'')+(u.jumpPressed?'j':u.jump?'h':'')+(u.down?'d':'')+(u.actionPressed?'x':'');
      const last=start.at(-1);
      if(last&&last[0]===code&&!/[jdx]/.test(code))last[1]++;else start.push([code,1]);
    }
    if(verbose)console.log('Abzweig',id,g.frame,s.player.x,s.mode,s.medals.map(a=>a.collected));
  }
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  let paths=[{g,seq:start,value:0}],peak=-1,stuck=0;
  const tower=s.checkpoints[0].floor!=null;
  const goals=s.medals.map((m,i)=>({...m,i})).sort((a,b)=>tower?b.y-a.y:a.x-b.x);
  if(s.id==='3-5'||s.id==='6-1')for(const rail of s.rails)if(['van','drum'].includes(rail.type))rail.planned=true;
  const scores=(s,p)=>{
    const target=goals.find(m=>!s.medals[m.i].collected),got=s.medals.filter(m=>m.collected).length;
    const b=s.boss,progress=(got+(b?b.maxHp-b.hp:0))*10000;
    const x=target?target.x+18:s.exit.x+60,y=target?target.y+20:s.exit.y+95;
    const dx=Math.abs(x-p.x-19);
    const dy=Math.abs(y-p.y-p.h/2);
    if(tower)return progress-Math.max(0,p.y+p.h-y)*2.4-dx*.28-Math.max(0,y-p.y-p.h-71)*.5+(p.grounded?41:0);
    if(!target&&b?.active){
      const aim=b.arenaLeft+(b.kind==='sweeper'?161:['chief','final','captain'].includes(b.kind)?268:115);
      return progress-Math.abs(p.x-aim)*.47+(b.vulnerable?210:0)+(p.form==='chili'?590:p.power*42)+(s.reversed?57:0)+(s.switches.some(a=>a.open)?53:0);
    }
    let danger=0;
    if(p.y+p.h>457&&!p.water)danger=600+(p.y-355)*6;
    if(p.support?.planned&&p.support.x<p.support.baseX+p.support.dx-130)danger-=173;
    if(p.mounted)danger-=48;
    return progress-dx-Math.max(0,dy-31)*(dx<196 ? .86 : .05)-danger+(p.grounded?11:0)+p.power*16;
  };
  for(let turn=0;turn<215;turn++){
    let pool=[];
    for(const prev of paths){
      const s=prev.g.state,p=s.player,b=s.boss;
      let cmds;
      if(b?.active){
        const goal=b.arenaLeft+(b.kind==='sweeper'?161:115);
        const dir=p.x>goal+32?'<':p.x<goal-28?'>':'';
        cmds=[dir,dir+'j',dir+'x','>x','>jx','<','<j','x','jx','d','>dx','>','h','>h'];
        if(s.reserve==='chili'&&p.form!=='chili')cmds.push('r');
        if(b.kind==='presser'&&!s.reversed||b.kind==='sweeper'&&!s.switches.some(a=>a.open))cmds.push(dir+'d');
      }else{
        cmds=['>','>j','>h','>x','>jx','j','','<j','<','h','>w','>d'];
        if(p.mounted)cmds.push('>jx','>j','c');
        if(s.reserve&&s.reserve!==p.form)cmds.push('>r');
        if(tower)cmds.push('j','<h','<w','<jw','>jw');
        if(p.support?.planned)cmds.push('','d');
        if(!p.grounded&&!p.water&&!p.mounted&&!tower)cmds=cmds.filter(c=>!['<j','>jx','j'].includes(c));
      }
      for(const code of cmds){
        const copy=Object.assign(Object.create(S.Game.prototype),prev.g,{state:structuredClone(s),events:[]});
        const n=turn%4===1?11:turn%4===3?22:16;
        advance(copy,code,n);
        const a=copy.state;if(a.room||a.mode==='dead')continue;
        const seq=prev.seq.concat([[code,n]]);
        if(!a.tour&&a.boss?.active&&a.medals.every(m=>m.collected)){
          const trigger={'1-1':2115,'1-3':412,'2-3':475,'3-3':590}[id];
          const first=trigger+1+Math.round((a.time-a.boss.arrivedAt)*60);
          for(let i=first;i<first+2000&&a.mode==='playing';i++){
            const u=S.replayInput(id,i,a.player);
            copy.update(1/60,u);
            const code=(u.right?'>':u.left?'<':'')+(u.jumpPressed?'j':u.jump?'h':'')+(u.down?'d':'')+(u.actionPressed?'x':'');
            const last=seq.at(-1);
            if(last[0]===code&&!/[jdx]/.test(code))last[1]++;else seq.push([code,1]);
          }
          if(a.mode==='won')return seq;
          continue;
        }
        if(a.mode==='won'){
          if(a.medals.every(m=>m.collected))return seq;
          continue;
        }
        const value=scores(a,a.player);
        pool.push({g:copy,seq,value,rank:value+random()*43});
      }
    }
    pool.sort((a,b)=>b.rank-a.rank);
    const seen=new Set();paths=[];
    for(const h of pool){
      const p=h.g.state.player;
      const key=[Math.floor(p.x/42),Math.floor(p.y/47),Math.floor(p.vy/350),p.power,p.facing,!!p.support,h.g.state.boss?.phase].join();
      if(seen.has(key))continue;
      paths.push(h);seen.add(key);if(paths.length===beam)break;
    }
    if(!paths.length)break;
    const best=paths[0],a=best.g.state;
    if(verbose&&turn%5===0)console.log(turn,Math.round(a.player.x),Math.round(a.player.y),a.player.power,a.medals.map(m=>+m.collected).join(''),a.boss?.hp,a.boss?.phase,a.player.support?.type);
    if(best.value>peak+27){stuck=0;peak=best.value;}else stuck++;
    if(stuck>35&&!a.boss?.active)break;
  }
  if(paths.length){
    const a=paths[0].g.state;console.log('Halt',id,Math.round(a.player.x),Math.round(a.player.y),a.medals.map(m=>+m.collected).join(''),a.boss?.hp,a.player.form);
  }else console.log('Halt',id,'keine Route');
}
if(require.main===module){
  let records=fs.existsSync(dest)?JSON.parse(fs.readFileSync(dest)):{};
  const [group='',beam='7',seed='1']=process.argv.slice(2);
  for(const c of S.courses){
    if(!c.id.startsWith(group==='all'?'':group)||records[c.id])continue;
    const seq=attempt(c.id,+beam,+seed,group===c.id);
    if(seq){
      records[c.id]=seq;
      const lines=Object.keys(records).sort().map(id=>'  '+JSON.stringify(id)+': '+JSON.stringify(records[id]));
      fs.writeFileSync(dest,'{\n'+lines.join(',\n')+'\n}\n');
      console.log(c.id,'OK',seq.length);
    }else process.exitCode=1;
  }
}
module.exports={key,advance,attempt};
