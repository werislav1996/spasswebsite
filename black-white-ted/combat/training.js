import {angle,clamp,dist} from './rules.js';
import {offset} from './foeMoves.js';
import {mountDevices} from './roomCombat.js';
import {readyDevice} from './devices.js';
import {openArc} from './throws.js';

export const lessons=['Freies Training','Wurfkette','Konter','Luftserie','Rollenangriff','Griff-Finisher','Bahnsteigwechsel','Schichtwechsel'];
// Reihenfolge und gespeicherte Nummern der bisherigen Übungen sind unabhängig.
export const lessonOrder=[0,1,6,7,2,3,4,5];
const throws={
  6:{level:0,stations:['Vorplatzlüftung','Gepäcksortierung'],starts:[[-.9,11.35],[.9,11.25]]},
  7:{level:1,stations:['Einzugspresse','Lastwiege'],starts:[[-2.4,9.2],[-1,10.75]]}
};
export const trainingLevel=config=>config.mode==='sandbox'&&Number.isInteger(config.lesson)?throws[config.lesson]?.level:undefined;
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

function setupThrows(g,t,scene){
  mountDevices(g);
  g.roomMounts=g.roomMounts.filter(m=>scene.stations.includes(m.name));
  g.roomInventory=g.floor.machines=g.props=g.roomMounts.map(m=>m.source);
  t.round=g.config.round===1?1:0;
  t.passed=false;
  t.goal=g.props.find(o=>o.mountName===scene.stations[t.round]);
  t.other=g.props.find(o=>o!==t.goal);
  const [x,z]=scene.starts[t.round],p=g.player;
  // Die Wache steht zunächst in Richtung des anderen Geräts. Ausrichten
  // oder Wechseln bleibt dem Spieler überlassen, auch ohne Zielhilfe.
  Object.assign(p,{x,z,y:g.floor.height({x,z}),yaw:angle({x,z},t.other)});
  const slot=offset(p,p.yaw,1.45);
  slot.y=g.floor.height(slot);
  t.slots=[slot];
}

export function startTraining(g){
  const lesson=lessonOrder.includes(g.config.lesson)?g.config.lesson:0;
  const count=lesson?1:Math.max(1,index(g.config.count,3));
  const form=lesson?1:index(g.config.formation,formations.length-1);
  const t=g.training={lesson,count,form,step:0,done:false,reason:'',until:0,slots:[],actor:null};
  if(!lesson&&count===1&&form===0&&g.config.foeMode!=='dummy'){
    g.waveStart();g.enemies[0].drillSlot=0;return;
  }
  const chain=lesson===1;
  if(throws[lesson])setupThrows(g,t,throws[lesson]);
  else t.slots=arrange(g,chain?[[1.45,0],[3.85,-2.42],[6.28,0]]:layout(count,form));
  if(lesson){
    if(!t.goal)g.floor.machines=g.props=[];
    g.player.weapon=-1;g.player.durability=0;g.player.inv=0;g.attackDelay=1.06;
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
  const t=g.training,same=t.goal&&t.lesson===lesson;
  const round=same&&!t.done&&(t.passed||t.round===1)?1:0;
  const fresh=new g.constructor({...g.config,...options,lesson,round,autoAim:g.autoAim},g.emit);
  if(same){
    // Dieselbe Wache wieder aufstellen, auch nach K. o. Keine alten
    // Flugkontakte, Glieder oder Sperrzeiten in den zweiten Wurf mitnehmen.
    for(const k of Object.keys(t.actor))delete t.actor[k];
    fresh.training.actor=fresh.enemies[0]=Object.assign(t.actor,fresh.training.actor);
  }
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
    reset(g,input,lessonOrder[(lessonOrder.indexOf(t.lesson)+dx+lessonOrder.length)%lessonOrder.length]);
    return true;
  }
  if(!t.lesson||t.done||t.passed)return false;
  const p=g.player,e=t.actor;
  if((t.lesson===1||t.lesson===5||t.goal)&&pressed.grab&&!g.held&&dist(p,e)>=2.08)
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
function markStation(g,station,text){
  g.training.mark={station,text,until:g.time+2.6};
}
function throwFrame(g,t){
  const e=t.actor;
  if(t.passed){
    // In Zürich genügt der Lüfter als Erstkontakt. Bleibt die Wache
    // unterwegs, folgt das Schild erst beim Aufprall auf die Sortierung.
    if(t.mark.station===t.goal&&t.flight.has(t.other.id))
      markStation(g,t.other,'Über die '+t.goal.mountName);
    return;
  }
  t.blocked='';
  if(g.held){
    const busy=!readyDevice(t.goal)?t.goal:t.lesson===7&&t.round&&!readyDevice(t.other)?t.other:null;
    if(busy)t.blocked=busy.mountName+' gesperrt. Warte kurz.';
    else if(g.throwAim!==t.goal&&!openArc(g,g.player,t.goal,e.radius))
      t.blocked='Flugbahn blockiert. Wechsle den Standort.';
    progress(g,g.throwAim===t.goal?2:1);
    return;
  }
  if(g.stats.throws>(t.throws||0)){
    t.throws=g.stats.throws;t.flight=e.trapHistory;progress(g,3);
  }
  if(!t.flight){
    if(!e.hp)miss(g,'Wache besiegt. Neu aufstellen.');
    else if(g.stats.finishers)miss(g,'Zum Werfen nochmals greifen.');
    return;
  }
  // Nur die vom echten Abwurf begonnene Kontaktfolge werten. Ein Schlag,
  // ein benutztes Gerät oder die blosse Vorwahl lösen die Übung nicht.
  const [first,second]=t.flight;
  if(first!==undefined&&first!==t.goal.id){
    t.flight=null;miss(g,'Zuerst '+t.goal.mountName+' treffen. Neu aufstellen.');return;
  }
  if(first===t.goal.id){
    const relay=t.goal.trapStyle==='fan';
    if(!t.mark)markStation(g,t.goal,!relay?'Direkt getroffen':
      e.trapTarget===t.other?'Lenkt zur '+t.other.mountName:'Erster Kontakt');
    if(t.lesson===6||!relay||second===t.other.id){
      t.passed=true;t.reason='';
      if(second)markStation(g,t.other,'Über die '+t.goal.mountName);
      if(t.round===1)complete(g);
      return;
    }
    if(e.trapTarget!==t.other){
      t.flight=null;t.mark=null;miss(g,'Keine Umlenkung. Neu aufstellen.');return;
    }
  }
  if(e.trapHistory!==t.flight||e.state!=='thrown'&&!e.caught){
    t.flight=null;t.mark=null;miss(g,first?'Umlenkung verfehlt. Neu aufstellen.':'Wurf verfehlt. Neu aufstellen.');
  }
}
function lessonFrame(g,t){
  const p=g.player,e=t.actor,d=dist(p,e);
  if(t.done)return;
  if(t.until<g.time)t.reason='';
  if(t.goal)return throwFrame(g,t);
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
      addFoe(g,j);g.updateContext();break;
    }
  }
}
