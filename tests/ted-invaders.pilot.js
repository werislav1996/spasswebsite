'use strict';
// Für Node und den Browser. Nur die sichtbare Lage auswerten, keine Spielwerte ändern.
function warehouseInput(g,reverse=false){
  const m=g.mission;
  if(m.outro)return {axis:0,press:false};
  const danger=g.incoming.find(b=>b.y>260&&b.y<316&&Math.abs(b.x+(b.vx||0)*(307-b.y)/92-g.x)<22);
  if(danger){
    const away=g.x<40?1:g.x>280?-1:danger.x>g.x?-1:1;
    return {axis:away,press:false};
  }
  const list=reverse?[...m.targets].reverse():m.targets;
  let target=list.find(a=>!a.done&&a.open);
  if(!target&&m.boss)target=m.targets[2];
  if(!target&&g.wave===2)target=m.targets.find(a=>!a.done);
  if(!target)return {axis:0,press:false};
  // Eine Klammer bewegt sich während des Flugs um elf Pixel. Vor dem
  // ersten freien Schusskanal warten, auch wenn die Kiste erneut einfährt.
  let x=target.x;
  if(m.crate)x+=11;
  if(m.crate&&x<73)return {axis:Math.abs(g.x-82)<2?0:Math.sign(82-g.x),press:false};
  const delta=x-g.x;
  return {axis:Math.abs(delta)<1.5?0:Math.sign(delta),press:target.open&&!g.shot&&Math.abs(delta)<=2.5};
}
if(typeof module!=='undefined')module.exports=warehouseInput;
