'use strict';
// All distances are in game metres. Dispersion is the tangent of the cone angle,
// independent of zoom, field of view, resolution and display aspect.
window.boardingBallistics=(()=>{
  // Full power range, end of falloff, retained power, standing accuracy,
  // lateral movement and recovery rate.
  const profiles={
    pistol:[5,16,.52,.0028,.44,8.2],smg:[6,19,.58,.0035,.65,6.7],
    ar:[10,28,.71,.0018,.47,5.4],lmg:[9,27,.7,.0034,.59,4.7],
    sniper:[22,46,.88,.00063,.23,4.4],shotgun:[3.5,13,.36,.0042,.28,5]
  };
  // Pellet count, outer cone and full-power distance for each shotgun.
  const shells={9:[9,.067,4],10:[8,.077,3.5],26:[8,.058,4.5],27:[7,.049,5]};
  const ranges=[3,6,12];
  function pellets(spec){return shells[spec.id]?.[0]||1;}
  function damage(spec,distance,head=false){
    const [near,far,retain]=profiles[spec.kind],from=shells[spec.id]?.[2]??near;
    const u=Math.min(1,Math.max(0,(distance-from)/(far-from)));
    return (spec.power+Number(head))*(1-(1-retain)*u)/pellets(spec);
  }
  function dispersion(spec,aim,player,stance,pulse){
    const [, , ,accuracy]=profiles[spec.kind];
    const travel=player.moving+player.sprint+1.5*Number(stance.airborne);
    const steady=1-.32*stance.crouching;
    const ads=accuracy*(spec.mods.grip?.87:1)*(1+travel*2.8+pulse*.084);
    const hip=spec.spread*(1.32+travel*.8+pulse*.095);
    return (ads+(hip-ads)*(1-aim)**2)*steady;
  }
  // Include the outer pellet ring in the envelope shown by the HUD.
  function envelope(spec,aim,cone){
    const shell=shells[spec.id];
    return cone+(shell?shell[1]*(1+.14*(1-aim)):0);
  }
  function pattern(spec,aim,cone,trace,random=Math.random){
    const a=random()*Math.PI*2,r=cone*Math.sqrt(random());
    const x=r*Math.cos(a),y=r*Math.sin(a);
    trace(x,y);
    const shell=shells[spec.id];
    if(!shell)return;
    // One pellet near the axis and a rotated, stratified spread. The same
    // shell keeps its physical width even when sighted.
    const [count,width]=shell,rotation=random()*Math.PI*2;
    for(let i=1;i<count;i++){
      const angle=rotation+i*2.399963;
      const radius=width*(1+.14*(1-aim))*Math.sqrt((i-.32+.3*random())/(count-1));
      trace(x+radius*Math.cos(angle),y+radius*Math.sin(angle));
    }
  }
  function recoil(p,spec,aim,event){
    const h=spec.handling;
    const pull=.0078*spec.kick*(1-.42*aim)*Math.sqrt(h.rise)*(event?.power??1);
    const n=p.recoilShot||0;
    const wind=(event?.side??Math.sin(n*1.21+.37*spec.id+.4))*h.side;
    p.recoil=Math.min(.045,p.recoil+pull);
    p.recoilSide=Math.max(-.025,Math.min(.025,(p.recoilSide||0)+pull*profiles[spec.kind][4]*wind));
    p.recoilShot=n+1;
  }
  function settle(p,spec,dt){
    const h=spec.handling;
    const k=Math.exp(-profiles[spec.kind][5]*(.55+.45*h.returnSpeed/27)*dt);
    p.recoil*=k;p.recoilSide=(p.recoilSide||0)*k;
    if(p.recoil<.00036)p.recoil=p.recoilSide=p.recoilShot=0;
  }
  // A shell can touch multiple actors. Resolve all rays against the same pose
  // and return at most one reaction per actor, including mixed head/body hits.
  function record(hits,actor,spec,distance,zone,pool){
    let item=hits.get(actor);
    if(!item){
      item=pool?.[hits.size]||{};
      item.head=false;item.total=0;item.zone=zone;item.nearest=Infinity;
      hits.set(actor,item);
    }
    item.total+=damage(spec,distance,zone==='head');
    if(zone==='head')item.head=true;
    if(distance<item.nearest){item.zone=zone;item.nearest=distance;}
    if(item.head)item.zone='head';
  }
  // A model has one shared reserve even if both slots hold different builds
  // of it. Picking up a weapon transfers its magazine only.
  function stock(story,loadout){
    if(!Array.isArray(story.ammoStock?.rounds)){
      const rounds=[];
      for(const spec of loadout)rounds[spec.id]=spec.capacity;
      story.ammoStock={rounds,used:0};
    }
    return story.ammoStock;
  }
  function left(cache,spec){
    if(!cache)return Infinity;
    const n=cache.rounds[spec.id];
    return Number.isSafeInteger(n)&&n>=0?Math.min(n,Math.ceil(window.boardingGear[spec.id].capacity*1.5)):0;
  }
  function load(cache,spec,ammo,limit=Infinity){
    const n=Math.min(limit,spec.capacity-ammo,left(cache,spec));
    if(cache)cache.rounds[spec.id]=left(cache,spec)-n;
    return ammo+n;
  }
  function empty(cache,loadout,p){
    return loadout.every((s,i)=>!p.clips[i]&&!left(cache,s));
  }
  function collect(cache,loadout,p,index){
    const bit=1<<index;
    if(cache.used&bit){
      // A player who exhausts both guns can return to a depleted counter for
      // one emergency magazine. Walking back and forth cannot stockpile it.
      if(!empty(cache,loadout,p))return false;
      const gun=loadout[p.weapon];
      cache.rounds[gun.id]=gun.capacity;
      return 'NOTRESERVE';
    }
    if(!loadout.some(s=>left(cache,s)<s.capacity))return false;
    for(const s of loadout)cache.rounds[s.id]=Math.max(left(cache,s),s.capacity);
    cache.used|=bit;
    return 'MUNITION';
  }
  return {ranges,pellets,damage,dispersion,envelope,pattern,recoil,settle,record,stock,left,load,empty,collect};
})();
