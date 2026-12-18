import {Game} from '../combat/game.js';
import assert from 'node:assert/strict';
let seed=1486;
const q=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const modes=['story','endless','time','arena','sandbox','rush','challenge'];
let ticks=0, rounds=0,maxBody=0,maxProps=0;
for(let i=0;i<80;i++){
  const mode=modes[i%7];
  const g=new Game({mode,level:i%8,difficulty:i%4,hero:i%4,seed:100+i,prop:i%54,weapon:i%24,enemy:i%16,challenge:i%2,checkpoint:i%6});
  let dir=0;
  for(let t=0;t<60*42;t++){
    if(g.phase==='choose')g.choose(0);
    if(g.phase!=='play')break;
    if(t%15===0)dir=q()*6.283;
    const move=q()>.1;
    g.step(1/60,{x:move?Math.sin(dir):0,z:move?Math.cos(dir):0,light:q()>.22,heavy:q()<.05,grab:q()<.03,dodge:q()<.025,block:q()<.08,jump:q()<.015,target:q()<.002,challenge1:q()<.001,challenge2:q()<.001,boss:g.bossReady&&q()<.012,special:q()<.03});
    for(const a of [g.player,...g.enemies,...g.props,...g.shots]){
      assert.ok(Number.isFinite(a.x+a.y+a.z),mode+' '+g.level+' '+a.kind);
    }
    assert.ok(Number.isFinite(g.score)&&Number.isFinite(g.player.hp));
    assert.ok(g.shots.length<=32&&g.player.hp>=0);
    maxBody=Math.max(maxBody,g.enemies.length);maxProps=Math.max(maxProps,g.props.length);
    ticks++;
  }
  rounds++;
}
console.log({rounds,ticks,maxBody,maxProps});
