'use strict';
// Vergleich mehrerer Spielweisen unter denselben Startbedingungen.
// Sieg und Niederlage sind Messwerte. Ein Zeitlimit ist ein eigener Befund.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root=path.resolve(process.env.L4_BASE || path.join(__dirname,'..'));
const routeDriver = require(path.join(root,'tests/left-4-ted-driver.js'));
for (const name of ['world', 'nav', 'sim']) require(path.join(root,'left-4-ted',name+'.js'));

const fast = process.argv.includes('--kurz');
const normal=process.argv.includes('--normal');
// Historische Vergleichsläufe benutzen den alten Kampfwert. Mit --einsatz
// leitet das Spiel auch diese Folge wie in einem neuen Einsatz selbst ab.
const live=process.argv.includes('--einsatz');
const flag=(name,def)=>process.argv.find(a=>a.startsWith('--'+name+'='))?.split('=')[1]??def;
const round=Number(flag('round',4)),holdout=process.argv.includes('--validation');
assert.ok([0,.5,1,2,3,4].includes(round));
const part=Number(flag('part',1)),parts=Number(flag('parts',1));
assert.ok(Number.isInteger(parts) && Number.isInteger(part) && part>=1 && part<=parts && parts<=(holdout?10:5));
const firstSeed=Number(flag('seed-start',30000));
assert.ok(Number.isInteger(firstSeed) && firstSeed>=0 && firstSeed<=0xffffffff-9);
const runs = holdout?Array.from({length:10},(_,i)=>[1,firstSeed+i]):fast ? [[1, 7342]] : [[1, 9137], [1, 7342], [1, 1925], [2, 4821], [3, 1925]]
  .filter(([difficulty])=>!normal || difficulty===1);
const matrix=runs.filter((_,i)=>i%parts===part-1);
assert.ok(matrix.length,'Leere Startwertgruppe');
const names = ['Einfach', 'Normal', 'Schwer', 'Experte'];
const hz = Number(process.argv.find(a=>a.startsWith('--hz='))?.slice(5) ?? 30), limit = 180;
// Bei einem auffälligen Zeitlimit den identischen Weg zu Diagnosezwecken
// länger beobachten. Der reguläre Befund bleibt im Protokoll sichtbar.
const follow=process.argv.includes('--nachlauf'),end=follow?300:limit;
assert.ok(hz===30 || hz===60,'--hz=30 oder --hz=60');
const rows = [];
const diagnostics=process.argv.includes('--diagnose');

// Nur bereits gezählte Werte am Kapitelende auslesen. Mehrere getroffene
// Schrotkugeln zählen im Spiel als ein erfolgreicher Schuss.
function diagnose(s,status){
  const team=s.heroes.map(h=>({
    id:h.id,bot:h.bot,shots:h.shots,hits:h.hits,revives:h.revives,
    primary:h.primary,ammo:h.loaded+h.stock,kit:h.kit,pills:h.pills,
    dead:h.dead,down:h.down,pinned:h.pinned!=null
  }));
  const ready=team.some(h=>!h.dead&&!h.down&&!h.pinned);
  const reason=status==='timeout'?'timeout':status!=='lost'?null:
    ready?'rescue':team.some(h=>h.pinned&&!h.dead)?'pinned':
    team.some(h=>!h.dead)?'down':'dead';
  return {team,reason,phase:s.rescue?.phase??null};
}


// Mit fixer Reaktionszeit, endlicher Drehgeschwindigkeit und kontrollierter
// Zielabweichung feuern. Die Wegvorgabe bleibt im Weltkoordinatensystem gleich.
function pacedInput(g){
  const p=g.state.heroes[0];
  let target,seen=0,nextShot=0,nextPush=0;
  return ({input,nearby})=>{
    const t=g.state.time;
    if(nearby?.id!==target){target=nearby?.id;seen=t;}
    const steering=Math.atan2(input.right,input.forward)+input.yaw;
    const speed=Math.hypot(input.forward,input.right);
    const turn=(angle,from,max)=>from+Math.max(-max,Math.min(max,Math.atan2(Math.sin(angle-from),Math.cos(angle-from))));
    const ready=nearby && t-seen>=.24;
    const d=nearby?Math.hypot(p.x-nearby.x,p.z-nearby.z):100;
    const aim=nearby && !ready ? p.yaw : input.yaw;
    input.yaw=turn(aim+(ready?.038*Math.sin(t*6.1):0),p.yaw,4.8/hz);
    const aimLow=nearby?.shield>0 && typeof L4.shieldRaised==='function' && L4.shieldRaised(nearby);
    const pitch=aimLow?Math.atan2(nearby.y+.32-p.y-p.eye,d):input.pitch;
    input.pitch=turn(pitch+(ready?.025*Math.sin(t*4.7):0),p.pitch,3.8/hz);
    input.right=Math.sin(steering-input.yaw)*speed;
    input.forward=Math.cos(steering-input.yaw)*speed;
    input.shove=!!ready && d<1.65 && t>=nextPush;
    if(input.shove)nextPush=t+.87;
    input.fire=!!ready && !input.shove && (t-seen)%1.04<.65 && (p.slot===1 || t>=nextShot);
    if(input.fire && p.slot!==1)nextShot=t+.26;
    return input;
  };
}

function campaign(difficulty, seed, index, style) {
  const armed=style!=='passive';
  const result = { difficulty, seed, campaign: index, armed, style, chapters: [] };
  let carry = null;
  for (let level = 4 * index; level < 4 * index + 4; level++) {
    const game = L4.game({ level, difficulty, seed: live ? undefined : seed + level, runSeed: seed, carry, humans: [0], balanceRound:round });
    const { state: s } = game, drive = routeDriver(game), p = s.heroes[0];
    const counts = { down: 0, revive: 0, heal: 0, hit: 0, grab: 0, horde: 0, release:0 };
    const directorEvents=[],paced=pacedInput(game),reasons={},grips=[];
    const crowd={steps:0,near3:0,near5:0,peak:0,visible:0,within6:0,shields:0};
    const visible=new Set(),nearbyIds=new Set(),shields=new Set();
    const seen=new Set(),enemies={},attacks={},supplies={kits:0,pills:0,ammo:0,shots:0};
    const held=new Map(),rescues=[],priorSwitch=new Map(),rapidSwitches=[];
    const calls=new Map(),contacts=[],attacker=new Map(),damageBy={};
    let botSwitches=0,adjacent=0,damage=0,sprays=0;
    // Messpunkte liegen ausserhalb von Simulation und Eingabe. Die erste
    // Annäherung zählt relativ zum Blick der Testperson, pro Gegner einmal.
    const flow={first:null,pauses:[],goals:[],arrivals:[0,0,0,0],path:0,retreat:0};
    const arrived=new Set();
    let last = 0,contact=null,stage=0,goalTime=0,px=p.x,pz=p.z;
    for (let tick = 0; tick < hz * end && s.status === 'playing'; tick++) {
      const sample=drive(tick);
      const input=style==='paced'?paced(sample):sample.input;
      if (!armed) Object.assign(input, { fire: false, shove: false, reload: false, slot: 0 });
      const before=s.heroes.map(h=>h.hp+h.temp);
      game.step(1 / hz, { 0: input });
      flow.path+=Math.hypot(p.x-px,p.z-pz);
      flow.retreat+=Math.max(0,p.z-pz);
      px=p.x;pz=p.z;
      const site=game.map.tasks[stage];
      if(site && Math.hypot(p.x-site.x,p.z-site.z)<3)goalTime+=1/hz;
      if(stage!==s.stage){
        flow.goals.push({stage,seconds:+goalTime.toFixed(2),at:+s.time.toFixed(2)});
        stage=s.stage;goalTime=0;
      }
      if(tick%Math.round(hz/10)===0){
        for(const e of s.enemies){
          if(e.dead || (p.x-e.x)**2+(p.z-e.z)**2>100 || !game.nav.sight(p,e))continue;
          if(flow.first==null)flow.first=+s.time.toFixed(2);
          if(contact!=null && s.time-contact>=2)flow.pauses.push(+(s.time-contact).toFixed(2));
          contact=s.time;
          if(!arrived.has(e.id) && (p.x-e.x)**2+(p.z-e.z)**2<=36){
            arrived.add(e.id);
            const relative=Math.atan2(e.x-p.x,p.z-e.z)-p.yaw;
            flow.arrivals[(Math.round(relative*2/Math.PI)%4+4)%4]++;
          }
        }
      }
      for(const e of s.enemies)if(!seen.has(e.id)){
        seen.add(e.id);enemies[e.kind]=(enemies[e.kind]||0)+1;
      }
      let near=0;
      for(const e of s.enemies){
        if(e.gear==='shield' && !shields.has(e.id)){shields.add(e.id);crowd.shields++;}
        if(e.dead || e.kind!=='common')continue;
        if(s.heroes.some(h=>!h.dead && (e.x-h.x)**2+(e.z-h.z)**2<36)){
          near++;
          nearbyIds.add(e.id);
        }
        if(!visible.has(e.id) && (tick%Math.round(hz/10)===0 || e.hit>0) &&
           s.heroes.some(h=>!h.dead && (e.x-h.x)**2+(e.z-h.z)**2<400 && game.nav.sight(h,e)))visible.add(e.id);
      }
      crowd.steps++;crowd.near3+=+(near>=3);crowd.near5+=+(near>=5);
      crowd.peak=Math.max(crowd.peak,s.enemies.length);
      const hurt=new Set();
      for (const event of s.events) {
        if (event.id <= last) continue;
        assert.equal(event.id, last + 1, 'Ereignis im Ringpuffer verpasst');
        last = event.id;
        if (Object.hasOwn(counts, event.kind)) counts[event.kind]++;
        if(['approach','incident','push','skip','horde','task','door','responder','shield','charge','acid','scene','habit'].includes(event.kind))directorEvents.push(event);
        if(event.kind==='hit'){
          hurt.add(event.who);
          attacker.set(event.who,s.enemies.find(q=>q.id===event.source)?.kind || 'sonstige');
        }
        if(event.kind==='grab')held.set(event.target,event.time);
        if(event.kind==='release' && held.has(event.who)){
          const delay=event.time-held.get(event.who),reason=event.reason||'unknown';
          reasons[reason]=(reasons[reason]||0)+1;
          grips.push({target:event.who,helper:event.helper,reason,ticks:Math.round(delay*hz),delay:+delay.toFixed(4)});
          if(!s.heroes[event.who].dead)rescues.push(+delay.toFixed(3));
          held.delete(event.who);
        }
        if(event.kind==='switch' && s.heroes[event.who].bot){
          botSwitches++;
          const prior=priorSwitch.get(event.who);
          if(prior && tick-prior.tick<=1){
            adjacent++;
            rapidSwitches.push({time:event.time,who:event.who,from:prior.weapon,to:event.weapon});
          }
          priorSwitch.set(event.who,{tick,weapon:event.weapon});
        }
        if(event.kind==='heal')supplies[event.weapon==='pills'?'pills':'kits']++;
        if(event.kind==='pickup' && event.weapon==='ammo')supplies.ammo++;
        if(event.kind==='shot')supplies.shots++;
        if(event.kind==='warn' && event.cue==='call' && event.enemy==='blaeh' && !calls.has(event.who)){
          const group=s.heroes.filter(q=>!q.dead);
          const c={id:event.who,time:event.time,hidden:group.every(q=>!game.nav.sight(q,event)),
            nearest:Math.min(...group.map(q=>Math.hypot(q.x-event.x,q.z-event.z)))};
          calls.set(event.who,c);contacts.push(c);
        }
        if(event.kind==='warn' && event.cue==='wind'){
          attacks[event.attackKind]=(attacks[event.attackKind]||0)+1;
          if(event.attackKind==='spray' && calls.has(event.who))calls.get(event.who).wind??=event.time;
        }
        if(event.kind==='burst' && event.mode==='spray')sprays++;
        if (!armed && event.who === 0) {
          assert.ok(!['shot', 'shove', 'throw'].includes(event.kind), 'Unerlaubter Angriff der Testfigur');
        }
      }
      // Effektiver Lebensverlust im Trefferschritt. Gleichzeitige Treffer
      // auf dieselbe Figur nur einmal zählen, Blutungsreserve auslassen.
      for(const id of hurt){
        const h=s.heroes[id];
        const loss=Math.max(0,before[id]-h.hp-h.temp-(h.temp>0?.245/hz:0)),kind=attacker.get(id);
        damage+=loss;
        damageBy[kind]=(damageBy[kind]||0)+loss;
      }
    }
    if (!armed) assert.equal(p.shots, 0);
    const status = s.status === 'playing' ? 'timeout' : s.status;
    const overtime=s.time>limit+1e-6;
    if(overtime)console.log('Nachlauf',hz,seed,level,style,status,s.time.toFixed(2));
    result.chapters.push({
      ...(diagnostics?{diagnosis:diagnose(s,status)}:{}),
      level, variant:s.variant, scene:s.scene, flow, directorEvents, status, overtime, seconds: +s.time.toFixed(2), objective: s.objective, stage: s.stage,
      crowd:{...crowd,visible:visible.size,within6:nearbyIds.size},grips,reasons,counts, shots: p.shots, kills: s.heroes.map(h => h.kills), hp: s.heroes.map(h => Math.round(h.hp)),
      enemies,attacks,sprays,contacts,botSwitches,adjacent,rapidSwitches,damage:+damage.toFixed(2),damageBy,rescues,supplies
    });
    if (status !== 'won') break;
    assert.equal(s.stage, game.map.tasks.length, 'Sieg mit offenem Auftrag');
    carry = JSON.parse(JSON.stringify(game.carry()));
  }
  result.status = result.chapters.at(-1).status;
  return result;
}

const selected=flag('campaign');
assert.ok(selected===undefined||['0','1','2'].includes(selected));
const chosen=flag('style');
assert.ok(chosen===undefined || ['active','paced','passive'].includes(chosen));
const styles=chosen?[chosen]:process.argv.includes('--all-styles')?['passive','paced','active']:['passive','active'];
for (const style of styles) {
  for (const [difficulty, seed] of matrix) {
    for (let c = 0; c < (fast ? 1 : 3); c++){
      if(selected===undefined || c===Number(selected))rows.push(campaign(difficulty, seed, c, style));
    }
    const group = rows.filter(r => r.style === style && r.seed === seed && r.difficulty === difficulty);
    const downs = group.flatMap(r => r.chapters).reduce((n, c) => n + c.counts.down, 0);
    console.log(names[difficulty], seed, style,
      group.map(r => r.status).join(' / '), 'am Boden', downs);
  }
}
if (process.env.L4_SHOTS) {
  fs.mkdirSync(process.env.L4_SHOTS, { recursive: true });
  const suffix=(fast?'-kurz':normal?'-normal':'')+(hz===60?'-60':'')+(live?'-einsatz':'')+(follow?'-nachlauf':'')+
    (holdout?'-validierung'+(firstSeed!==30000?'-'+firstSeed:''):'')+(chosen?'-'+chosen:styles.length===3?'-drei':'')+(flag('round')!=null?'-r'+round:'')+
    (selected===undefined?'':'-kampagne'+selected)+(parts>1?'-teil'+part+'von'+parts:'');
  const file = path.join(process.env.L4_SHOTS, 'balance'+suffix+'.json');
  fs.writeFileSync(file, JSON.stringify({ hz, limit, end, round, ...(diagnostics?{live}:{}), rows }, null, 2) + '\n');
  console.log(file);
}
if (rows.some(r => r.status === 'timeout')) process.exitCode = 1;
