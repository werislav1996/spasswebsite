import {angle,clamp,dist,state} from './rules.js';
import {offset} from './foeMoves.js';

export const lessons=['Freies Training','Wurfkette','Konter','Luftserie','Rollenangriff','Griff-Finisher'];
export const formations=['Freier Anlauf','Reihe','Flanken','Einkreisung'];
const index=(n,max)=>clamp(Number.isInteger(n)?n:0,0,max);
const opponentType=g=>index(g.config.enemy,15);

function layout(count,form){
  if(count===1)return [[form===0?3.8:1.5,0]];
  if(form===1)return count===2?[[1.48,-.68],[1.48,.68]]:[[1.45,0],[1.6,-1.26],[1.6,1.26]];
  if(form===2)return [[1.54,-1.12],[1.54,1.12],[3.6,0]].slice(0,count);
  if(form===3)return [[2.5,0],[-1.7,1.83],[-1.7,-1.83]].slice(0,count);
  return [[3.8,0],[4.2,2.4],[4.2,-2.4]].slice(0,count);
}

// Eine Aufstellung darf weder im Geländer stecken noch von der unteren
// Ebene auf den Steg zielen. Alternative Standorte liegen auf der Bezirksroute.
function arrange(g,positions){
  for(const [x,z] of [g.plan.spawn,...g.plan.route]){
    const a={x,z,y:g.floor.height({x,z})};
    if(!g.floor.free(a,.56))continue;
    for(const shift of [0,-1,1,2,-2,3,-3,4]){
      a.yaw=Math.PI+shift*Math.PI/4;
      const slots=positions.map(([d,side])=>offset(a,a.yaw,d,side));
      for(const q of slots)q.y=g.floor.height(q);
      if(!slots.every(q=>Math.abs(a.y-q.y)<.65&&g.floor.free(q,.65)&&g.floor.clear(a,q,.41)))continue;
      if(slots.length===3&&!g.floor.clear(slots[1],slots[2],.16))continue;
      Object.assign(g.player,a);
      return slots;
    }
  }
  return [];
}

function addFoe(g,slot){
  const t=g.training,q=t.slots[slot],type=t.lesson?0:opponentType(g);
  const free=q&&g.floor.free(q,.61)&&dist(g.player,q)>.95&&
    !g.enemies.some(o=>o.hp>0&&Math.abs(o.y-q.y)<1.6&&dist(o,q)<1.2);
  const e=g.spawn(type,free?[q.x,q.z]:undefined);
  if(free)e.y=q.y;
  e.drillSlot=slot;e.yaw=angle(e,g.player);
  if(t.lesson){
    e.hp=e.maxHp=240;
    e.drill=t.lesson===2?'counter':t.lesson===4?'follow':'hold';
    e.cooldown=0;
    t.actor=e;
  }else if(g.config.foeMode==='dummy'){
    e.drill='hold';e.hp=e.maxHp=240;
  }else if(t.form===1||t.form===2){
    // Genügend Zeit, die beabsichtigte Formation vor dem Anlaufen zu lesen.
    e.assembleUntil=g.time+1.48;
  }
  return e;
}

export function startTraining(g){
  const lesson=index(g.config.lesson,lessons.length-1);
  const count=lesson?1:Math.max(1,index(g.config.count,3));
  const form=lesson?1:index(g.config.formation,formations.length-1);
  const t=g.training={lesson,count,form,step:0,done:false,reason:'',until:0,slots:[],actor:null};
  if(!lesson&&count===1&&form===0&&g.config.foeMode!=='dummy'){
    g.waveStart();g.enemies[0].drillSlot=0;return;
  }
  const chain=lesson===1;
  t.slots=arrange(g,chain?[[1.45,0],[3.85,-2.42],[6.28,0]]:layout(count,form));
  if(lesson){
    g.props=[];g.player.weapon=-1;g.player.durability=0;g.player.inv=0;g.attackDelay=1.06;
    if(chain){
      const device=(slot,type,trapStyle)=>g.item({...t.slots[slot],kind:'prop',type,trap:true,trapStyle});
      t.spring=device(1,9,'spring');
      t.press=device(2,5,'press');
    }
  }
  for(let j=0;j<count;j++)addFoe(g,j);
}

const presets=[[1,0],[2,2],[3,1],[3,2],[3,3],[2,1],[2,3],[3,0],[2,0],[1,1]];
function reset(g,input,lesson,options={}){
  // Wie bei einem Neustart alle abgeleiteten Werte zurücksetzen. Die
  // bestehende Instanz bleibt für Kamera und Eingabeschleife erreichbar.
  const fresh=new g.constructor({...g.config,...options,lesson,autoAim:g.autoAim},g.emit);
  Object.assign(g,fresh);
  g.previous={...input};g.shells=[];g.observed=null;g.tacticFloor=null;g.nextFoe=null;
  g.foeStats=null;g.squad=null;
  g.emit('trainingReset',{lesson});
}

function miss(g,reason){
  const t=g.training;
  t.reason=reason;t.until=g.time+2.15;
}
function progress(g,n){
  const t=g.training;
  if(t.step===n)return;
  t.step=n;t.reason='';
}
function complete(g){
  const t=g.training;
  t.done=true;t.reason='';
  g.emit('trained',{lesson:t.lesson,name:lessons[t.lesson]});
}

// R und die beiden Aufgabentasten sind während der Sandbox frei. Dieselben
// Befehle kommen von den Touchflächen und dem Steuerkreuz des Controllers.
export function trainingInput(g,pressed,input){
  const t=g.training;
  if(pressed.formation&&!t.lesson){
    const n=presets.findIndex(([size,form])=>size===t.count&&form===t.form);
    const [count,formation]=presets[(n+1)%presets.length];
    reset(g,input,0,{count,formation});return true;
  }
  if(pressed.boss||pressed.challenge1||pressed.challenge2){
    const dx=pressed.boss?0:pressed.challenge2?1:-1;
    reset(g,input,(t.lesson+dx+lessons.length)%lessons.length);
    return true;
  }
  if(!t.lesson||t.done)return false;
  const p=g.player,e=t.actor;
  if((t.lesson===1||t.lesson===5)&&pressed.grab&&!g.held&&dist(p,e)>=2.08)
    miss(g,'Zu weit weg. Geh näher an die Wache.');
  if(t.lesson===1&&g.held&&pressed.grab&&g.throwAim!==t.spring)
    miss(g,g.throwAim?'Direkt zur Tür. Wähle zuerst die Schleuder.':'Kein Ziel. Schau zur Schleuder.');
  if(t.lesson===2&&pressed.dodge){
    t.dodgeAt=g.time;
    if(!parryNow(g,e))miss(g,'Zu früh. Warte auf den letzten Takt.');
    else if(Math.hypot(input.x||0,input.z||0)<.1)miss(g,'Rolle nach vorn auf die Wache zu.');
  }
  if(t.lesson===3){
    if(pressed.jump&&!input.heavy&&p.state!=='charge')miss(g,'Halte Schwer schon vor dem Sprung.');
    if(pressed.light&&p.state==='idle')miss(g,'Erst mit Schwer und Sprung anheben.');
  }
  if(t.lesson===4&&pressed.heavy){
    if(p.state!=='dodge')miss(g,'Zuerst rollen. Noch in der Rolle Schwer antippen.');
    else if(p.t+1/60<.11)miss(g,'Zu früh. Erst rollen, dann Schwer antippen.');
  }
  if(t.lesson===5&&pressed.heavy&&!g.held)miss(g,'Erst greifen. Warte, bis du die Wache trägst.');
  return false;
}

// Die Parade gilt ab dem ersten Schritt der Rolle. Die Vorschau berücksichtigt
// die Rundung beider Zeitfenster auf ganze Simulationsschritte.
function parryNow(g,e){
  if(e.state==='attack')return e.t<e.active;
  return e.state==='windup'&&(Math.ceil((e.duration-e.t)*60)+Math.ceil(.09*60)-1)/60<=g.c.parry;
}
function lessonFrame(g,t){
  const p=g.player,e=t.actor,d=dist(p,e);
  if(t.done)return;
  if(t.until<g.time)t.reason='';
  if(t.lesson===1){
    if(g.stats.throws&&e.trapChain>=2&&e.trapHistory?.has(t.spring.id)&&e.trapHistory.has(t.press.id))return complete(g);
    if(g.held)progress(g,g.throwAim===t.spring?2:1);
    if(g.stats.throws&&e.state==='thrown'&&!t.reason)progress(g,3);
    if(g.stats.throws&&e.state!=='thrown'&&!g.held&&!t.reason)
      miss(g,'Keine Kette. Die Schleuder muss zuerst treffen.');
    if(g.stats.finishers)miss(g,'Finisher statt Wurf. Nochmals Greifen wirft.');
  }
  if(t.lesson===2){
    if(g.stats.counters&&p.state==='counter'&&p.move?.hit.size)return complete(g);
    if(e.state==='windup'){
      const now=parryNow(g,e);
      progress(g,now?2:1);
    }else if(e.state==='attack'&&e.t<=e.active)progress(g,2);
    else if(t.step&&p.state!=='counter'&&e.state!=='attack')progress(g,0);
    if(g.stats.damage>(t.damage||0)){
      t.damage=g.stats.damage;
      miss(g,t.dodgeAt&&g.time-t.dodgeAt<.78?'Zu früh gerollt. Warte auf den letzten Takt.':'Zu spät. Rolle kurz vor dem Kontakt.');
    }
  }
  if(t.lesson===3){
    if(t.linked&&g.stats.plunges>t.plunges)return complete(g);
    if(p.aerial>=2){
      if(!t.linked)t.plunges=g.stats.plunges;
      t.linked=true;progress(g,3);
    }
    else if(p.aerial===1)progress(g,2);
    else if(p.state==='launch'&&p.move?.landed)progress(g,1);
    if(p.state==='plunge'&&!t.linked)miss(g,'Zu früh nach unten. Erst zwei Lufttreffer.');
    if(p.state==='launch'&&p.t>p.end&&!p.move.landed)miss(g,'Aufwärtshieb verfehlt. Geh näher heran.');
    if(t.step&&p.vy<=0&&p.y<=g.floor.height(p)+.04&&!['launch','air','plunge'].includes(p.state)){
      t.linked=false;t.step=0;miss(g,'Schon gelandet. In der Luft Schnell halten.');
    }
  }
  if(t.lesson===4){
    if(p.state==='route'&&p.move.route==='evade'){
      if(p.move.hit.size)return complete(g);
      if(p.t>p.end)miss(g,'Verfehlt. Rolle von der Wache weg.');
    }
    if(p.state==='dodge')progress(g,p.t>=.11?2:1);
    else if(p.state==='charge'&&p.chargeRoute)progress(g,3);
    else if(p.state==='charged')miss(g,'Zu lange gehalten. Schwer nur kurz antippen.');
    else if(p.state==='idle'&&t.step){t.step=0;if(!t.reason)miss(g,'Rolle vorbei. Schwer noch in der Rolle antippen.');}
  }
  if(t.lesson===5){
    if(g.stats.finishers)return complete(g);
    if(g.held)progress(g,1);
    if(g.stats.throws&&!g.held)miss(g,'Das war ein Wurf. Beim Tragen Schwer drücken.');
  }
  if(e.hp<=0&&!t.done&&!t.reason)miss(g,'Wache besiegt. Stelle die Übung zurück.');
  if(d>3.5&&!t.reason&&!g.held&&e.state!=='thrown'&&t.lesson!==4)miss(g,'Zu weit weg. Geh näher an die Wache.');
}
export function trainingFrame(g,dt){
  const t=g.training;
  if(t.lesson){lessonFrame(g,t);return;}
  // In der Flankenübung liegt das Ziel zwischen beiden Körpern. Eine
  // bewusste Zielbindung und das freie Zielen haben weiterhin Vorrang.
  const p=g.player;
  if(t.form===2&&t.count>1&&g.autoAim&&!g.lock&&p.state==='light'){
    const pair=g.enemies.filter(e=>e.drillSlot<2&&e.hp>0&&dist(p,e)<3.6&&g.floor.clear(p,e));
    if(pair.length===2){
      const [a,b]=pair;
      p.yaw=angle(p,{x:(a.x+b.x)*.5,z:(a.z+b.z)*.5});
    }
  }
  g.respawn-=dt;
  if(g.respawn>0)return;
  g.respawn=g.enemies.length?1.3:.45;
  for(let j=0;j<t.count;j++){
    if(!g.enemies.some(e=>e.hp>0&&!e.partner&&(e.drillSlot??0)===j)){
      addFoe(g,j);break;
    }
  }
}
