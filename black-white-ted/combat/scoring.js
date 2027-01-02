import {districtObjective,checkpointReached} from './district.js';
import {clamp} from './rules.js';

// Die fünf Regieaufträge verwenden Ereignisse der laufenden Begegnung.
// Jedes Technikziel lässt sich auch mit K. o. lösen. Überschüssige Punkte bleiben
// erhalten, der Zähler für den nächsten Auftrag beginnt erst nach Freigabe.
const tasks={
  W:['weaponHits','Waffentreffer',4], T:['trapHits','Fallentreffer',2],
  A:['air','Lufttreffer',4], F:['finishers','Griff-Finisher',2],
  D:['dashHits','Ausweichschläge',3], C:['counters','Konter',2],
  R:['throwHits','Wurftreffer',3], H:['chargedHits','Ladetreffer',4],
  B:['plunges','Sturzschläge',2], J:['juggles','Luftketten',2]
};
const direction=['WTAFR','RWHFT','DWTRB','WRTJC','ADJTF','CRFTB','HRWTF','DCBFT'];
const quotas=[5,8,9,10,11];

export function nextObjective(g) {
  g.objective=null;
  if(g.mode!=='story'||g.unlocked>=5)return;
  const [key,label,goal]=tasks[direction[g.level][g.unlocked]];
  const limit=quotas[g.unlocked]+Math.floor(g.level/3);
  g.objective={label,key,progress:0,goal,kills:0,limit,done:false,
    start:g.stats[key],initialKills:g.stats.kills};
}

export function progress(g) {
  const objective=g.objective;
  if(g.boss||g.challenge||g.phase!=='play')return;
  const onSite=districtObjective(g);
  if(!objective)return;
  objective.kills=Math.min(objective.limit,g.stats.kills-objective.initialKills);
  objective.progress=Math.min(objective.goal,g.stats[objective.key]-objective.start);
  objective.done=objective.progress>=objective.goal||objective.kills>=objective.limit;
  if(!onSite||!objective.done||g.score<g.plan.thresholds[g.unlocked])return;
  const index=g.unlocked++;
  g.checkpoint=g.unlocked;
  if(index===0)for(const o of g.props)if(o.locked)o.active=true;
  if(index===2)g.floor.open=true;
  if(index===4)g.bossReady=true;
  const name=['Waffenstation',g.trials[0].name,g.plan.areas[3],g.trials[1].name,g.plan.boss][index];
  checkpointReached(g);nextObjective(g);
  g.emit('unlock',{index,name});
}

export function award(g,kind,value,env=0,bonus=0,routeMove=null) {
  if(g.combo>=99)settle(g);
  const h=g.history;
  // Treffer zählen je Körper. Auch nach einem dazwischen ausgelösten Gerät
  // bleibt derselbe Slalom für Wiederholung und Abwechslung eine Aktion.
  const continuation=routeMove?.scored&&h.length;
  if(routeMove){kind='route:'+routeMove.route;routeMove.scored=true;}
  let same=0;
  for(let i=h.length-1;i>=0 && h[i]===kind;i--) same++;
  if(!continuation){
    h.push(kind);
    if(h.length>7) h.shift();
    if(routeMove)routeMove.repeat=same;
  }else same=routeMove.repeat;
  const variety=new Set(h).size;
  const weight=Math.max(.28,1/(1+same*.46));
  if(!continuation&&same===3) g.emit('repeat',{kind});
  if(!continuation&&variety>=4 && !g.creative) {
    bonus+=2000;g.creative=true;g.stats.creative++;g.emit('creative',{kind});
  }
  if(!continuation&&g.combo && g.comboTime>2.25 && same===0) bonus+=90;
  // Time attack rewards different environmental moves within the same combo.
  if(g.mode==='time' && env>0 && !continuation){
    if(g.lastEnvironment && g.lastEnvironment!==kind)bonus+=500;
    g.lastEnvironment=kind;
  }
  if(kind==='counter'||kind.startsWith('counter:'))bonus+=120;
  if(g.player.perfectUntil>g.time){bonus+=150;g.player.perfectUntil=0;}
  const gain=continuation?.25:same>3?-.05:same?.65*weight:1.5+.25*variety+(env?.7:0);
  g.style=clamp(g.style+gain,0,32);
  g.combo++;g.comboTime=3.2;
  g.stats.bestCombo=Math.max(g.stats.bestCombo,g.combo);
  updateRank(g);
  g.multiplier=+(Math.min(5,1+.16*g.rank+.07*(g.combo-1)+.13*(variety-1))*(1+.15*g.mods.score)).toFixed(2);
  const base=Math.round(value*weight),environment=Math.round(env*weight),creativity=Math.round(bonus*weight);
  const points=Math.round((base+environment+creativity)*g.multiplier);
  const b=g.bill;
  b.base+=base;b.environment+=environment;b.creativity+=creativity;b.total+=points;
  g.score+=points;
  if(g.combo%5===0)g.emit('combo',{combo:g.combo,multiplier:g.multiplier});
}
function updateRank(g) {
  const rank=[3,6,10,15,21,28].filter(n=>g.style>=n).length;
  if(rank===g.rank)return;
  const up=rank>g.rank;
  g.rank=rank;
  g.stats.bestRank=Math.max(rank,g.stats.bestRank);
  g.emit('rank',{rank,up});
}
export function decay(g,dt) {
  g.comboTime-=dt;
  if(g.comboTime<=0) {
    g.style=Math.max(0,g.style-dt*1.7);
    if(g.combo) settle(g);
  }
  updateRank(g);
}
export function settle(g) {
  const b=g.bill;
  if(g.combo)g.emit('breakdown',{...b,multiplier:+(b.total/(b.base+b.environment+b.creativity)).toFixed(2)});
  g.bill={base:0,environment:0,creativity:0,total:0};
  g.lastEnvironment=null;g.creative=false;g.combo=0;g.comboTime=0;g.multiplier=1;g.history=[];
}
