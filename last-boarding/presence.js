'use strict';
// Cosmetic inertia in camera space. The simulation and input keep their own coordinates.
window.boardingPresence=function(){
  const weights=[1,.69,1.32,1.48,1.14,.8,.57,.91];
  const damp=(a,b,k,dt)=>a+(b-a)*-Math.expm1(-k*dt);
  const limit=x=>Math.max(-1,Math.min(1,x));
  const v={};
  let yaw,pitch,speed,trauma,elapsed,sign;
  function reset(){
    yaw=pitch=null;speed=trauma=elapsed=0;sign=1;
    Object.assign(v,{x:0,y:0,turn:0,nod:0,roll:0,blur:0,brake:0,stride:0,weight:1,shock:0});
  }
  reset();
  function impact(force){
    trauma=Math.min(1,trauma+force);elapsed=0;sign*=-1;
  }
  function tick(dt,p,id,amount,focus,landing){
    const size=window.boardingGear?.[id]?.weight||weights[id]||1;
    const dx=yaw===null?0:p.yaw-yaw,dy=pitch===null?0:p.pitch-pitch;
    yaw=p.yaw;pitch=p.pitch;
    // Scripted camera cuts are not player turns.
    const scale=Math.abs(dx)+Math.abs(dy)>.76?0:1/Math.max(.005,dt);
    const u=limit(dx*scale*.21),w=limit(dy*scale*.24);
    const pace=Math.min(1,Math.hypot(p.vx,p.vz)/6.9);
    const free=amount*(1-focus);
    speed=damp(speed,pace,8,dt);
    elapsed+=dt;trauma*=Math.exp(-10.4*dt);
    v.weight=damp(v.weight,size,13,dt);
    v.stride=damp(v.stride,p.moving,12/v.weight,dt);
    v.brake=damp(v.brake,speed-pace,19,dt);
    v.turn=damp(v.turn,u,13/v.weight,dt);
    v.nod=damp(v.nod,w,15/v.weight,dt);
    v.shock=trauma*Math.sin(elapsed*46)*sign*free;
    v.x=v.turn*.032*v.weight*free;
    v.y=(v.nod*.024+v.brake*.036-.018*landing)*v.weight*free;
    v.roll=free*(.009*v.turn-.012*v.brake);
    v.blur=damp(v.blur,Math.max(0,Math.hypot(u,w)-.53)*free,18,dt);
  }
  return {v,tick,reset,impact};
};
