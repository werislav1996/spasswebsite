'use strict';
// Game-space hit confirmation. The character's animated face follows its own joint.
window.boardingFeedback=function(T,crisp=false){
  const focus=new T.Vector3(),nearest=new T.Vector3();
  function head(ray,actor,margin){
    const mesh=actor.mesh;
    if(mesh.userData.headPoint)mesh.userData.headPoint(focus);
    else{focus.copy(mesh.position);focus.y+=.71;}
    // The larger touch allowance of the torso must not promote shoulder hits.
    ray.closestPointToPoint(focus,nearest).sub(focus);
    const pad=Math.min(.022,margin*.07);
    const width=.165*mesh.scale.x+pad,height=.156*mesh.scale.y+pad;
    return (nearest.x**2+nearest.z**2)/(width*width)+nearest.y**2/(height*height)<=1;
  }
  // Original three-layer click, made entirely in Web Audio. No sampled clip.
  function clip(ctx,critical,final){
    const rate=ctx.sampleRate,len=critical?.146:final?.127:.096;
    const result=ctx.createBuffer(1,Math.ceil(rate*len),rate),data=result.getChannelData(0);
    let seed=481,mid=0,prev=0;
    for(let i=0;i<data.length;i++){
      seed=(Math.imul(1664525,seed)+1013904223)|0;
      const n=seed/2147483648,t=i/rate,u=t-.014,w=t-.031,turn=Math.PI*2;
      mid+=.43*(n-mid);
      const edge=(n-prev)*.23+(n-mid)*.42;
      const chip=edge*Math.exp(-t*205)+.31*Math.sin(turn*(1470-7800*t)*t)*Math.exp(-t*123);
      const returnClick=u<0?0:(.34*Math.sin(turn*(critical?2260:1175)*u)+.38*mid)*Math.exp(-u*77);
      const tail=w<0?0:(critical?.27:final?.19:.082)*Math.sin(turn*(critical?2840:835)*w)*Math.exp(-w*45);
      data[i]=Math.tanh((chip+returnClick+tail)*1.4)*Math.min(1,i/5,(data.length-i)/80);
      prev=n;
    }
    return result;
  }
  // Two closely spaced transients distinguish the confirmation from a shot.
  // The initial attack is identical on a phone speaker and in stereo.
  function impact(ctx,critical,final){
    const rate=ctx.sampleRate,len=critical?.127:final?.108:.073;
    const result=ctx.createBuffer(1,Math.ceil(rate*len),rate),data=result.getChannelData(0);
    let seed=481,mid=0,prev=0;
    const tau=Math.PI*2;
    for(let i=0;i<data.length;i++){
      seed=(Math.imul(1664525,seed)+1013904223)|0;
      const n=seed/2147483648,t=i/rate,u=t-.009,w=t-.022;
      mid+=.45*(n-mid);
      const edge=(n-prev)*.33+(n-mid)*.48;
      const chip=(edge+.5*Math.sin(tau*(2130-20800*t)*t))*Math.exp(-t*224);
      const body=.48*Math.sin(tau*(695-3700*t)*t)*Math.exp(-t*105);
      const snap=u<0?0:(.54*Math.sin(tau*(critical?2480:1550)*u)+.68*mid)*Math.exp(-u*129);
      const ring=w<0?0:(critical?.39:final?.26:.075)*Math.sin(tau*(critical?3260:1120)*w)*Math.exp(-w*50);
      const close=final&&w>=0?(.46*edge+.5*Math.sin(tau*(523-1800*w)*w))*Math.exp(-w*86):0;
      data[i]=.92*Math.tanh((chip+body+snap+ring+close)*1.64)*Math.min(1,i/4,(data.length-1-i)/70);
      prev=n;
    }
    return result;
  }
  return {head,clip:crisp?impact:clip};
};

// HUD and ballistics share the shot pulse. Reduced camera motion only
// affects the animation of the four bars, never the simulated dispersion.
window.boardingSpread=function(){
  const spacing={pistol:5,smg:7,ar:8,shotgun:15,lmg:10,sniper:12};
  let motion=0,pulse=0,previous=null;
  function reset(){motion=pulse=0;previous=null;}
  function select(spec){
    if(previous!==spec){pulse=0;previous=spec;}
  }
  function shot(spec){
    select(spec);
    pulse=Math.min(17,pulse+5.4+Math.min(6,13*spec.delay)+spec.weight);
  }
  function tick(dt,spec,p,stride){
    select(spec);
    const target=p.moving*5.5+p.sprint*6+Number(stride.airborne)*8-stride.crouching*2.5;
    motion+=(target-motion)*(1-Math.exp(-dt*(target>motion?17:10)));
    pulse*=Math.exp(-dt*7.8);
  }
  function gap(spec,aim,calm,player,stance,projection){
    select(spec);
    const air=window.boardingBallistics;
    if(air&&player&&stance&&projection){
      const cone=air.dispersion(spec,aim,player,stance,pulse);
      const radius=air.envelope(spec,aim,cone)*projection;
      // CSS pixels at the actual camera FOV, with a readable minimum on mobile.
      return Math.round(Math.min(64,Math.max(3,radius+2)));
    }
    const idle=(spacing[spec.kind]||8)+2.4*(spec.weight-1);
    const opening=idle+(motion+pulse)*(calm?.46:1);
    return Math.max(2,Math.round(Math.min(38,opening)*(1-aim*.83)));
  }
  return {reset,shot,tick,gap,get pulse(){return pulse;}};
};
