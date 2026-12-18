async ([id,seconds])=>{
  const {match:m,world:w,audio}=rexGame,gl=w.renderer.getContext();
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const key=type=>dispatchEvent(new KeyboardEvent(type,{code:'Space'}));
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  const verify=()=>{
    if(rexGame.state!=='play'||m.enemies.length!==16||m.item.id!==id||
       gl.isContextLost()||audio.c.state!=='running')throw Error('Interrupted block '+id);
  };
  m.give(id);m.item.level=3;m.restock(m.item);
  await wait(1000);
  verify();
  const spans=[],start=await frame(),time=m.time,tick=w.tick,clock=audio.c.currentTime;
  const shots=m.shots,hits=m.hits;
  let last=start,maxFx=0,reloads=0,loading=false,minQuality=w.quality,refills=0;
  key('keydown');
  try{
    while(last-start<seconds*1000){
      const now=await frame();
      verify();
      spans.push(now-last);last=now;
      if(!m.item.reserve){m.item.reserve=m.item.stock;refills++}
      if(m.reload&&!loading)reloads++;
      loading=!!m.reload;
      maxFx=Math.max(maxFx,w.fx.length);
      minQuality=Math.min(minQuality,w.quality);
    }
  }finally{key('keyup')}
  const duration=last-start;
  const round=x=>+x.toFixed(2);
  spans.sort((a,b)=>a-b);
  const percentile=q=>round(spans[Math.ceil(q*spans.length)-1]);
  const result={id,wallSeconds:round(duration/1000),gameSeconds:round(m.time-time),
    audioSeconds:round(audio.c.currentTime-clock),gameFrames:w.tick-tick,
    fps:round((w.tick-tick)*1000/duration),medianMs:percentile(.5),p95Ms:percentile(.95),
    p99Ms:percentile(.99),maxMs:percentile(1),over50ms:spans.filter(t=>t>50).length,
    minQuality:round(minQuality),shots:m.shots-shots,hits:m.hits-hits,reloads,refills,maxFx};
  await wait(1800);
  verify();
  return {...result,restFx:w.fx.length,textures:w.renderer.info.memory.textures,
    geometries:w.renderer.info.memory.geometries,programs:w.renderer.info.programs.length};
}
