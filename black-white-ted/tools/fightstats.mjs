// Exakt die aktiven Befehle aus tests/sim-content.mjs, 32 Runden im Normalbetrieb.
// Pro Gegner zählen wir Zustandswechsel. Eine Ausführung kann verfehlen.
import {Game,enemies} from '../combat/game.js';
import {dist} from '../combat/rules.js';
const dt=1/60;
const direction=(a,b)=>{const r=Math.max(.01,dist(a,b));return {x:(b.x-a.x)/r,z:(b.z-a.z)/r};};
function auto(g,i){
  const e=g.target,p=g.player,d=e?dist(p,e):0;
  const dodge=g.enemies.some(o=>o.state==='windup'&&o.t+dt*3>=o.duration&&o.t<o.duration&&dist(o,p)<=o.reach+.2);
  return {light:!dodge,heavy:i%81===0,dodge,...(d>1.8?direction(p,e):{}),special:p.energy===100&&d<5,boss:g.bossReady};
}
const details={bossOptions:{},variants:{},attacked:{},ms:[]};const effects={},count=enemies.map(e=>[e.name,0,0,0,0]);
let data={wins:0,enemySignals:0,normalActs:0,enemyKinds:{},normalTech:{},bossSignals:0,bossActs:0,playerStarts:{},kills:0,finishers:0,trapHits:0};
const inc=(o,k)=>o[k]=(o[k]||0)+1;
const flags=new WeakMap();
for(let hero=0;hero<4;hero++)for(let level=0;level<8;level++){
 const g=new Game({hero,level,difficulty:1},(kind,d)=>{if(kind==='swing')inc(data.playerStarts,g.player.move?.name||d.kind)});
 for(let i=0;i<60*120&&g.phase==='play';i++){
  const before=g.enemies.filter(e=>!e.boss&&e.state==='windup');
  g.step(dt,auto(g,i));
  for(const e of before){
    if(e.state==='windup'&&g.enemies.includes(e))continue;
    const reason=!g.enemies.includes(e)?'removed':e.state;
    inc(effects,reason);
    if(reason==='dead')count[e.type][3]++; else if(reason!=='attack')count[e.type][4]++;
  }
  for(const e of g.enemies){
   if(e.state===flags.get(e))continue;
   flags.set(e,e.state);
   if(e.state==='windup') {
    if(e.boss){if(e.variant)inc(details.bossOptions,e.variant);data.bossSignals++;continue;}
    if(e.variant)inc(details.variants,e.variant);
    count[e.type][1]++;data.enemySignals++;inc(data.enemyKinds,enemies[e.type].style);inc(data.normalTech,e.tech);
   }
   if(e.variant&&e.state==='attack')inc(details.attacked,e.variant);if(!e.boss&&e.state==='attack')count[e.type][2]++;
   if(e.state==='attack')data[e.boss?'bossActs':'normalActs']++;
  }
 }
 details.ms.push(Math.round(g.time));data.wins+=+(g.phase==='win');
 for(const key of ['kills','finishers','trapHits'])data[key]+=g.stats[key];
}
console.log(JSON.stringify({effects,legend:['Klasse','Ansagen','Ausführungen','K. o.','sonstige Abbrüche'],count,details,data},null,2));
