'use strict';
// Game-space hit confirmation. The character's animated face follows its own joint.
window.boardingFeedback=function(T){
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
  return {head,clip};
};
