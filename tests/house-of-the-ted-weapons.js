async () => {
  const check=(ok,label)=>{if(!ok)throw Error(label);};
  // Inspect the actual scene submitted by the first-person pass. Only the
  // ejected cases are detached meshes directly under the weapon stage.
  const rig=display.weapons;
  function effects(){
    let result;
    rig.draw({clearDepth(){},render(scene){
      const stage=scene.children.find(o=>o.isGroup);
      result={cases:stage.children.filter(o=>o.isMesh).length,
        cores:scene.children.filter(o=>o.name==='muzzle-core'&&o.visible),
        embers:scene.children.filter(o=>o.name==='muzzle-embers'&&o.visible),
        light:scene.children.find(o=>o.isPointLight).intensity};
    }});
    return result;
  }
  function equip(id,variant=false){
    practice(id);
    const p=g.players[0];
    if(variant)g.loadout[id]=House.mods[id];
    Object.assign(p,{ammo:g.weapon(p).cap,x:.04,y:.035});
    frame(0);
    return p;
  }
  const shots=[],original=audio.shot,calm=g.options.calm;
  try{
    g.options.calm=false;
    audio.shot=(w,c,shot)=>shots.push(shot);
    const p=equip(3);
    p.held=true;g.fire(p);
    p.x=.92;frame(.1);
    const origins=p.recentShots.map(shot=>rig.tracer(0,shot));
    check(origins.length===2&&origins[0].x+.15<origins[1].x,'traces at both discharge positions');
    p.x=.49;frame(.04);
    check(rig.tracer(0)===origins[1],'fixed trace after aim change');
    // The next 100 ms contain shots at 152 and 228 ms.
    frame(.1);
    check(p.shots===4&&p.ammo===24&&!p.hits&&shots.length===4&&shots[3]===p.shot,'four misses, four sounds');
    check(p.recentShots.length===2&&p.recentShots.every((s,i)=>s===shots[i+2]&&rig.tracer(0,s)),'both traces');
    check(p.casings.length===4&&effects().cases===3&&effects().light>0,'burst cases and light');
    check(gunPose()[0].slide>4,'short bolt stroke');
    p.held=false;step(.045);
    check(gunPose()[0].slide===0&&effects().cases===4,'bolt returns before next round');
    step(.53);
    check(!p.casings.length&&!p.recentShots.length&&!effects().cases&&!effects().light,'expired burst');

    const twins=equip(1,true);
    twins.held=true;g.fire(twins);frame(.1,false);frame(.013);
    check(twins.recentShots.map(s=>s.hand).join()==='1,0'&&twins.hands[0]>twins.hands[1]&&
      twins.hands[1]>0&&gunPose()[0].slide>0&&gunPose()[1].slide===0,'independent hands');
    twins.held=false;step(.06);
    check(!twins.hands[1]&&twins.hands[0]>0&&effects().cases===2,'left hand recovered');
    for(const variant of [false,true]){
      const p=equip(2,variant),cycle=g.weapon(p).cycle;
      g.fire(p);step(cycle*.4-.002);
      const before=gunPose()[0];
      check(!effects().cases&&before.pump>4,'shell stays in breech until pump opens');
      step(.004);
      check(effects().cases===1&&gunPose()[0].pump>before.pump,'shell ejected during pump stroke');
    }
    const energy=equip(5);
    g.fire(energy);step(.016);
    const peak=gunPose()[0].coil;
    check(!energy.casings.length&&!effects().cases&&effects().light>0,'energy flash without brass');
    step(.067);
    check(peak>gunPose()[0].coil+.3,'coil pulse decays between shots');
    const mp=equip(3);g.fire(mp);
    // The first paint may arrive after a whole automatic interval.
    frame(.09,false);frame(0);
    const short=effects().cores[0];
    check(short&&short.scale.x<short.scale.y,'late SMG flash lost or too broad');
    const martin=equip(2);
    g.join();frame(0);
    const camera=world.camera.matrixWorld.clone(),lara=rig.inspect(1)[0].muzzle;
    g.fire(martin);frame(0);
    check(camera.equals(world.camera.matrixWorld)&&lara.x===rig.inspect(1)[0].muzzle.x&&
      lara.y===rig.inspect(1)[0].muzzle.y,'no recoil on the shared camera or other player');
    const {light:bright,cores}=effects();
    check(cores.length===1&&cores[0].scale.x>cores[0].scale.y,'wide pump flash');
    g.fire(g.players[1]);frame(0);
    check(effects().cores.length===2&&effects().embers.length===2,'independent co-op discharge');
    g.options.calm=true;frame(0);
    check(effects().light>0&&effects().light<bright&&!effects().embers.length,'reduced muzzle flash');
  }finally{g.options.calm=calm;audio.shot=original;action('home');}

  // Use the real Foley, room responses, compressor and fan. The offline
  // context advances only at the scheduled trigger instants or while rendering.
  async function mix(gun,players,stacked=false,radio=false){
    const rate=48000,w=House.guns[gun],ctx=new OfflineAudioContext(2,(stacked?2.75:.85)*rate,rate);
    const count=stacked?w.cap:w.auto?Math.floor(.4/w.rate)+1:1;
    const sound=House.sound({sound:true,voice:true,announcer:true}),native=window.AudioContext;
    const random=Math.random;
    let seed=781;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    try{
      window.AudioContext=function(){return ctx;};
      Object.defineProperty(ctx,'state',{value:'running'});
      ctx.resume=()=>{};
      sound.unlock();delete ctx.resume;
      if(radio){
        const pending=[],decode=ctx.decodeAudioData.bind(ctx);
        ctx.decodeAudioData=data=>{
          const clip=decode(data);pending.push(clip);return clip;
        };
        sound.talk(House.intro[0]);
        check(pending.length>0,'missing dialogue');
        await Promise.all(pending);
      }
      let sources=0;
      const times=new Map(),create=ctx.createBufferSource.bind(ctx);
      ctx.createBufferSource=()=>{sources++;return create();};
      for(let i=0;i<count;i++){
        const t=i*w.rate,frame=stacked?Math.ceil(t*10)/10:t;
        if(!times.has(frame))times.set(frame,[]);
        times.get(frame).push(i);
      }
      const events=[...times].map(([t,indices])=>ctx.suspend(.05+t).then(()=>{
        for(const i of indices)for(let player=0;player<players;player++)
          sound.shot(w,3,{player,gun,hand:gun===1?1-i%2:0,at:i*w.rate},players);
        return ctx.resume();
      }));
      const buffer=await ctx.startRendering();await Promise.all(events);
      const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
      let peak=0,stereo=0;
      for(let i=0;i<buffer.length;i++){
        peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
        stereo+=(left[i]-right[i])**2;
      }
      check(peak>.2&&peak<.9&&Math.sqrt(stereo/buffer.length)>.006,'shot mix '+gun+' / '+players+' peak '+peak);
      check(sources===2*count*players,'every discharge needs a direct sound and room reflection');
      return {peak:Number(peak.toFixed(4)),stereo:Math.sqrt(stereo/buffer.length)};
    }finally{
      window.AudioContext=native;Math.random=random;
    }
  }
  const peaks=[];
  for(let gun=0;gun<7;gun++)peaks.push([(await mix(gun,1)).peak,(await mix(gun,2)).peak]);
  const full=await mix(3,2,true),radio=await mix(3,2,true,true);
  // The voice is mono. The side signal measures how far the weapons recede.
  check(radio.stereo<full.stereo*.75,'room for speech during two full magazines');
  return {weapons:'traces, ejection, motion, 48 kHz stereo peaks [solo, coop]',peaks,
    fullMagazines:{coop:full.peak,withRadio:radio.peak,sideRatio:Math.round(100*radio.stereo/full.stereo)/100}};
}
