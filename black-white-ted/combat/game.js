import {placeHeld,throwDirection} from './throws.js';
import {initRooms,stepRooms,hitFurnishing,roomFollow} from './roomCombat.js';
import {initRailway,tickRailway} from './railway.js';
import {setupDistrict,refresh,useSwitch,miniStep,blockMini} from './district.js';
import {startTraining,trainingLevel,trainingInput,trainingFrame} from './training.js';
import {hitCover,prepareDevices} from './scenery.js';
import {startTechnique,techniqueStep} from './arsenal.js';
import {levels} from '../levels/data.js';
import {heroes,enemies,weapons,perks,actor,state,angle,cone,dist,clamp,impulse,tick,moves,forgetRoute} from './rules.js';
import {confirmBlow,currentRoute,queueAction,beginCharge,releaseCharge,playRoute} from './routes.js';
import {defend,planGroup} from './tactics.js';
import {award,decay,settle,nextObjective,progress} from './scoring.js';
import {Floor} from './collision.js';
import {ragdoll} from './ragdoll.js';
import {prepareSpecial,specialPulse,styleWeapon,ranged,projectileStep,finishGrab,finishContact,airContact,airLimit} from './arsenal.js';
import {beginTrial,playTrial,challenges} from './challenges.js';
import {opponent} from './opponents.js';
import {activate,interact,objects,contextAction} from './props.js';
export {heroes,enemies,weapons,perks,ranks,titles,routes} from './rules.js';
export {challenges} from './challenges.js';
export {finishers} from './arsenal.js';

const actions=['dodge','special','jump','grab','heavy','light'];
const neutral=['idle','run','jump','land','block','carry'];
const empty=()=>{};
const armourWindow=difficulty=>[0,.05,.24,.38][difficulty];
const formations=[
  ['Sprintstaffel',[7,1,10]],['Deckungstrupp',[3,4,13]],['Schwertransport',[9,2,6]],
  ['Flugshow',[11,10,7]],['Nachtwache',[14,12,8]],['Werksschutz',[15,13,5]]
];
export class Game {
  constructor(config={},emit=empty) {
    this.config=config;this.emit=emit;
    this.hero=config.hero??0;
    this.mode=config.mode??'story';this.difficulty=config.difficulty??1;
    this.autoAim=config.autoAim!==false;this.c=heroes[this.hero];
    this.seed=config.seed??(567+this.hero*157+(config.level||0)*73);
    this.serial=0;this.wave=1;this.phase='play';this.hitstop=this.time=this.score=this.style=this.rank=0;
    this.combo=0;settle(this);
    this.mods=Object.fromEntries(perks.map(k=>[k.key,0]));
    this.stats={kills:0,counters:0,perfect:0,throws:0,props:0,specials:0,pickups:0,bestCombo:0,bestRank:0,damage:0,air:0,creative:0,bosses:0,
      roomHits:0,roomKills:0,roomCombos:0,trapHits:0,weaponHits:0,finishers:0,dashHits:0,throwHits:0,chargedHits:0,plunges:0,juggles:0};
    this.remaining=this.mode==='time'?120:null;
    this.options=this.challenge=this.lock=this.target=this.held=this.queue=null;
    this.previous={};this.buttons={};this.slowTime=0;
    this.player=actor(0,0,0,0,this.c.hp);
    Object.assign(this.player,{hero:this.hero,costume:config.costume??0,energy:75,radius:.48,mass:this.c.grip});
    this.load(this.mode==='rush'?0:trainingLevel(config)??config.level??0);
  }
  random() {
    this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  clearInput(){
    this.buttons={};this.previous={};this.queue=null;
    const p=this.player;
    forgetRoute(p);
    if(p.state==='charge')state(p,'idle');
    if(p.state==='dodge')p.rollOrigin=null;
  }
  load(level) {
    this.clearInput();
    this.level=level;this.plan=levels[level];this.trials=challenges[level];this.floor=new Floor(level);
    this.enemies=[];this.props=[];this.shots=[];this.secrets=[];this.medals=[0,0];this.rewarded=[0,0];
    this.boss=this.held=this.lock=this.target=null;this.bossReady=false;
    this.respawn=1.8;this.attackDelay=.6;this.spawnCount=0;
    this.checkpoint=this.mode==='story'?clamp(Math.floor(Number(this.config.checkpoint)||0),0,5):0;
    this.unlocked=this.mode==='story'?this.checkpoint:5;
    if(this.checkpoint)this.score=this.plan.thresholds[this.checkpoint-1];
    this.throwPlan=this.throwAim=this.throwLock=null;this.trapCycle=false;nextObjective(this);
    this.floor.open=this.unlocked>=3;this.bossReady=this.mode==='story'&&this.unlocked>=5;
    const p=this.player;
    [p.x,p.z]=this.plan.spawn;p.y=this.floor.height(p);p.yaw=Math.PI;p.inv=1;
    p.vx=p.vy=p.vz=0;p.aerial=0;p.juggle=null;
    state(p,'idle');
    for(const info of this.plan.items)this.item(info);
    prepareDevices(this);initRooms(this);setupDistrict(this);initRailway(this);
    if(this.mode==='sandbox') {
      if(this.config.weapon!==-1)this.equip(this.config.weapon??0,false);
      this.item({kind:'prop',type:this.config.prop??0,x:p.x-.85,z:p.z-1.3});
      p.energy=100;
    }
    if(this.mode==='rush') {this.emit('level',{level});this.startBoss();}
    else if(this.mode==='challenge') beginTrial(this,this.config.challenge??0);
    else if(this.mode==='sandbox')startTraining(this);
    else this.waveStart();
    this.updateContext();
  }
  item(info) {
    const item={id:++this.serial,active:!info.locked||this.unlocked>0,y:this.floor.height(info),yaw:0,flash:0,
      cooldown:0,vx:0,vy:0,vz:0,radius:.42,origin:[info.x,info.z],...info};
    this.props.push(item);return item;
  }
  waveStart() {
    const count=this.mode==='sandbox'?1:Math.min(7,3+Math.floor((this.wave-1)/2)+Math.max(0,this.difficulty-1));
    this.waveName='Auftakt';
    const waveMode=this.mode==='arena'||this.mode==='endless';
    const [title,squad]=formations[(this.level+this.wave+4)%formations.length];
    const reinforcements=waveMode&&this.wave>1?Math.min(3,Math.floor((this.wave+1)/2)):0;
    if(reinforcements)this.waveName=title;
    for(let i=0;i<count;i++)this.spawn(i<reinforcements?squad[i]:undefined);
  }
  spawn(type,point) {
    const p=this.player,boss=type>=16;
    const roster=this.plan.roster||[0,1,3,2];
    if(type==null) {
      const advanced=this.difficulty>=2&&this.level>0&&this.spawnCount%5===4;
      const deck=advanced?(this.difficulty===3?[6,12,13,15]:[5,8,10,11]):roster;
      type=this.mode==='sandbox'?(this.config.enemy??0):deck[(this.spawnCount+Math.max(0,this.difficulty-1))%deck.length];
    }
    const sheet=enemies[type]||{hp:560+this.level*40,mass:3.1,name:this.plan.boss};
    const initial=this.spawnCount===0 && !this.time;
    const r=boss?.88:sheet.mass>=1.5?.6:.427;
    let x,z,spawnY;
    const above=this.floor.elevated(p);
    if(point)[x,z]=point;
    else for(let i=0;i<108;i++){
      // An einer Rampenecke kann der ganze Zufallsbereich verdeckt sein.
      // Dann drei engere Kreise auf derselben Ebene vollständig absuchen.
      const ring=i>=60;
      const dir=p.yaw+(ring?(i-60)*Math.PI/8:initial?0:(this.random()-.5)*(i>15?6.28:3.4));
      const d=ring?5-1.25*Math.floor((i-60)/16):initial?3.8:5.8+this.random()*4;
      x=p.x+Math.sin(dir)*d;z=p.z+Math.cos(dir)*d;
      const loc={x,z};
      const deck=above?this.floor.deckHeight(loc):-Infinity;
      if(Number.isFinite(deck))loc.y=deck;
      if((!ring||!above||loc.y!==undefined)&&this.floor.free(loc,r)&&this.enemies.every(e=>dist(e,loc)>1.9)&&this.floor.clear(p,loc,.45)){
        spawnY=loc.y;break;
      }
      if(i===107){
        const route=this.plan.route.slice().sort((a,b)=>dist(p,{x:a[0],z:a[1]})-dist(p,{x:b[0],z:b[1]}));
        [x,z]=route.find(([x,z])=>this.floor.free({x,z},r)&&dist(p,{x,z})>2&&
          this.enemies.every(e=>dist(e,{x,z})>1.9))||this.plan.spawn;
      }
    }
    const hp=Math.round(sheet.hp*[.82,1,1.12,1.25][this.difficulty]*(1+Math.min(.9,(this.wave-1)*.05)));
    const a=actor(++this.serial,x,spawnY??this.floor.height({x,z}),z,hp);
    Object.assign(a,{type,boss,name:sheet.name,mass:sheet.mass,radius:r,yaw:angle(a,p),cooldown:initial?1.15:.74+this.random(),attacks:0,slot:(this.spawnCount++%2)*2-1,pathTime:0});
    this.enemies.push(a);return a;
  }
  startBoss() {
    if(this.boss||this.challenge)return;
    this.clearInput();
    this.enemies=[];this.shots=[];this.target=this.lock=this.held=null;this.bossReady=false;
    this.throwPlan=this.throwAim=this.throwLock=null;this.trapCycle=false;this.queue=this.objective=null;
    const p=this.player,[x,z]=this.plan.gate;
    const sites=[[0,4],[0,-4],[-4,0],[4,0],[0,3],[-3,1],[3,1]];
    const offset=sites.find(([u,v])=>this.floor.free({x:x+u,z:z+v},.55)&&this.floor.clear({x,z},{x:x+u,z:z+v},.5));
    [p.x,p.z]=offset?[x+offset[0],z+offset[1]]:this.plan.spawn;
    p.y=this.floor.height(p);p.yaw=angle(p,{x,z});p.vx=p.vy=p.vz=0;p.inv=1.2;
    p.aerial=0;p.juggle=null;this.slowTime=0;
    p.hp=Math.min(p.maxHp,p.hp+Math.round(p.maxHp*.36));p.energy=Math.max(55,p.energy);
    state(p,'idle');
    this.boss=this.target=this.lock=this.spawn(16+this.level,this.plan.gate);
    this.boss.cooldown=1.45;
    this.emit('boss',{index:this.level,name:this.plan.boss});
  }
  equip(type,notify=true) {
    const p=this.player;
    p.weapon=type;p.durability=weapons[type].durability+this.mods.uses*3;
    if(notify){this.stats.pickups++;this.emit('pickup',{weapon:type,name:weapons[type].name});}
  }
  choose(i) {
    if(this.phase!=='choose'||!this.options||!perks[this.options[i]])return;
    const {name,key}=perks[this.options[i]];
    this.mods[key]++;this.options=null;this.phase='play';
    if(key==='heal')this.player.hp=Math.min(this.player.maxHp,this.player.hp+40);
    if(key==='uses'&&this.player.weapon>=0)this.player.durability+=3;
    this.waveStart();this.emit('perk',{name});
  }
  end(win) {
    if(this.phase!=='play')return;
    this.phase=win?'win':'loss';state(this.player,this.phase);settle(this);this.emit('end',{win});
  }
  updateContext(){
    if(this.challenge){this.context=this.challenge.goal;return;}
    const a=contextAction(this);
    if(this.roomLink&&!this.held){this.context=this.roomLink.setup.name+' → '+this.roomLink.setup.target.name;return;}
    this.context=this.district?.inRange&&!this.district.cleared&&!this.boss&&!this.held?this.district.switch.label:a.label;
  }
  step(dt,input={}) {
    if(this.phase!=='play')return;
    for(const k in input)if(input[k]&&!this.previous[k])this.buttons[k]=true;
    this.previous={...input};
    if(this.hitstop>0){this.hitstop=Math.max(0,this.hitstop-dt);return;}
    const pressed=this.buttons;this.buttons={};
    if(this.mode==='sandbox'&&trainingInput(this,pressed,input))return;
    this.time+=dt;
    const p=this.player;
    if(this.boss?.state==='dead'){
      const b=this.boss;
      tick(p,dt);tick(b,dt);
      this.floor.integrate(p,dt);this.floor.integrate(b,dt,true);ragdoll(this,b,dt);
      if(p.t>=p.duration)state(p,'idle');
      this.advance(dt);return;
    }
    if(this.remaining!=null && (this.remaining-=dt)<=0) {this.remaining=0;return this.end(true);}
    if(this.mode==='story'&&!this.challenge&&!this.boss)refresh(this);
    if(this.bossReady&&!this.challenge&&pressed.boss)this.startBoss();
    if(this.mode==='story'&&!this.challenge&&!this.boss) {
      if(pressed.challenge1&&this.unlocked>=2){this.clearInput();beginTrial(this,0);}
      else if(pressed.challenge2&&this.unlocked>=4){this.clearInput();beginTrial(this,1);}
    }
    decay(this,dt);tick(p,dt);
    if(roomFollow(this,pressed.grab))delete pressed.grab;
    this.control(dt,input,pressed);
    if(this.challenge) {
      playTrial(this,dt,pressed,input);this.updateContext();return;
    }
    const scaled=this.slowTime>0?dt*.34:dt;this.slowTime=Math.max(0,this.slowTime-dt);
    this.attackDelay-=scaled;
    planGroup(this,scaled);
    for(const e of this.enemies) {
      const phase=e.phase;
      tick(e,scaled);if(!miniStep(this,e,scaled))opponent(this,e,scaled);ragdoll(this,e,scaled);
      if(e.boss&&phase===1&&e.phase===2)e.secondStart=e.attacks;
      if(this.phase!=='play')return;
    }
    this.separate();
    objects(this,scaled);projectileStep(this,scaled);
    stepRooms(this,scaled);
    if(this.railway)tickRailway(this,scaled);
    if(this.held)placeHeld(this);
    if(this.phase!=='play')return;
    this.enemies=this.enemies.filter(e=>e.hp>0||e.boss||e.t<.67);
    progress(this);
    if(this.mode==='sandbox'){
      // Die Übung liest das bereits bestätigte Ziel desselben Schritts.
      p.hp=p.maxHp;p.energy=100;
      this.updateContext();this.advance(dt);
    }else{
      this.advance(dt);this.updateContext();
    }
    p.routeReady=currentRoute(this,p)?.route??null;
  }
  advance(dt) {
    if(this.mode==='sandbox')return trainingFrame(this,dt);
    if(this.boss) {
      if(this.boss.hp<=0 && this.boss.t>=this.boss.duration){
        if(this.mode==='rush'&&this.level<7){this.player.hp=this.player.maxHp;this.load(this.level+1);}
        else this.end(true);
      }
      return;
    }
    if(['endless','arena'].includes(this.mode)){
      if(!this.enemies.length){
        this.clearInput();
        this.wave++;this.emit('wave',{wave:this.wave});
        this.player.hp=Math.min(this.player.maxHp,this.player.hp+12);
        if(this.mode==='endless'){
          const pool=perks.map((_,i)=>i);this.options=[];this.phase='choose';
          for(let i=0;i<3;i++)this.options.push(pool.splice(Math.floor(this.random()*pool.length),1)[0]);
        }else this.waveStart();
      }
    }else if((this.respawn-=dt)<=0){
      this.respawn=this.enemies.length?1.3:.45;
      const cap=this.mode==='sandbox'?1:Math.min(7,3+Math.floor(this.unlocked/2)+Math.max(0,this.difficulty-1));
      if(this.enemies.filter(e=>e.hp>0).length<cap)this.spawn();
    }
  }
  separate() {
    const body=[this.player,...this.enemies.filter(e=>e.hp>0&&!e.gift&&e!==this.held&&e.state!=='thrown')];
    for(let i=0;i<body.length;i++){
      const a=body[i];
      for(let j=i+1;j<body.length;j++) {
        const b=body[j],r=a.radius+b.radius,d=dist(a,b);
        if(d>=r||Math.abs(a.y-b.y)>1.5)continue;
        const k=(r-d)/(d||1),dx=(a.x-b.x||(!d?1:0))*k,dz=(a.z-b.z)*k;
        const fraction=i===0?.18:b.mass/(a.mass+b.mass);
        a.x+=dx*fraction;a.z+=dz*fraction;b.x-=dx*(1-fraction);b.z-=dz*(1-fraction);
      }
      this.floor.resolve(a);
    }
  }

  aim(input,change) {
    if(this.held){if(change)this.trapCycle=true;this.target=this.lock=null;return;}
    const p=this.player;
    const candidates=this.enemies.filter(e=>e.hp>0&&!e.gift&&e!==this.held&&e.state!=='thrown'&&this.floor.clear(p,e));
    const facing=Math.atan2(input.aimX||0,input.aimZ??-1);
    const weight=e=>dist(p,e)-.75*Math.cos(angle(p,e)-facing)-(e.state==='windup'?.55:0)-(this.target===e?.52:0);
    if(!candidates.includes(this.lock))this.lock=null;
    if(change||!candidates.includes(p.juggle))p.juggle=null;
    if(change&&candidates.length)this.lock=candidates[(candidates.indexOf(this.lock||this.target)+1)%candidates.length];
    this.target=p.juggle||this.lock||(this.autoAim?candidates.sort((a,b)=>weight(a)-weight(b))[0]??null:null);
  }
  control(dt,i,pressed) {
    const p=this.player;
    this.aim(i,pressed.target);
    const x=i.x||0,z=i.z||0,speed=Math.min(1,Math.hypot(x,z)),dir=Math.atan2(x,z);
    const wasAir=p.y>this.floor.height(p)+.05||p.vy>0;
    if(!wasAir&&p.state!=='plunge'){p.aerial=0;p.juggle=null;}
    const launch=!this.challenge&&!this.held&&((pressed.jump&&(i.heavy||p.state==='charge'))||
      (pressed.heavy&&i.jump&&(!wasAir||p.state==='jump'&&p.t<.16)));
    if(p.state==='special'&&p.specialBranch==='base'&&p.t<p.active&&!p.move.hit.size&&(pressed.heavy||pressed.light)){
      prepareSpecial(this,p,pressed.heavy?'power':'rush');
      this.emit('branch',{hero:p.hero,branch:p.specialBranch});
    }
    // Während des Tragens gehört Greifen dem Wurf. Nur ein neuer Druck auf
    // Schwer darf den Finisher wählen, nie eine noch gehaltene Angriffstaste.
    const key=this.held?(pressed.grab?'grab':pressed.heavy?'heavy':null):launch?'launch':actions.find(k=>pressed[k]);
    queueAction(this,p,pressed,key);
    const want=this.queue?.key||(!this.challenge&&!this.held&&!p.rollChoice&&(i.light?'light':i.heavy?'heavy':null));
    const release=this.held&&want==='grab'&&p.state==='grab'&&p.t>=p.duration;
    if(!release&&p.t>=p.duration&&p.state!=='charge')state(p,wasAir?'jump':this.held?'carry':'idle');
    const ready=release||neutral.includes(p.state);
    if(ready&&!this.held&&!this.lock&&!this.autoAim){
      if(speed>.06)p.yaw=dir;
      else if(i.aimX||i.aimZ)p.yaw=Math.atan2(i.aimX,i.aimZ);
    }
    const cancellable=p.move&&p.state!=='finisher'&&p.state!=='route'&&(p.state!=='special'||p.pulse+1===p.move.pulses);
    const cancel=cancellable&&(p.t>=p.end&&p.t>p.duration*.68||want==='dodge'&&p.t>=p.active&&p.state!=='special');
    if(p.state==='charge') {
      if(want==='launch'){this.attack('launch');this.queue=null;}
      else if(!i.heavy||p.t>=.8)releaseCharge(this,p,i);
    }else if(want&&(ready||cancel||((p.state==='dodge'||p.state==='land')&&p.t>.11&&want==='light'))) {
      if(want==='dodge' && p.cooldown<=0 && !this.held) {
        const roll=speed>.1?dir:p.yaw+Math.PI;
        state(p,'dodge',.35);p.parried=false;p.parry=this.c.parry;p.inv=.265;p.cooldown=.5;
        p.roll=roll;p.rollOrigin={route:'evade',x:p.x,z:p.z,yaw:p.yaw,roll};
        this.emit('dodge',{});
      }else if(want==='launch'&&!this.held&&!this.challenge&&(!wasAir||p.state==='jump'))this.attack('launch');
      else if(want==='jump'&&!wasAir&&!this.held) {
        p.vy=7.6;state(p,'jump');this.emit('jump',{});
      }else if(want==='grab'&&!this.challenge){
        if(this.held)this.held.pushed=false;
        if(!useSwitch(this))interact(this,i);
      }
      else if(want==='special'&&p.energy>=100&&!this.held&&!this.challenge){
        this.attack('special',wasAir?'sky':i.heavy?'power':i.light?'rush':'base');
      }else if(want==='light'&&!this.held&&!this.challenge){
        this.attack(wasAir?(p.aerial>=airLimit[p.hero]?'plunge':'air'):p.state==='dodge'?'dash':'light');
      }else if(want==='heavy'&&!this.challenge){
        if(this.held)finishGrab(this);
        else if(wasAir)this.attack('plunge');
        else if(i.block&&p.weapon>=0&&pressed.heavy&&!this.queue?.choice)startTechnique(this,p);
        else beginCharge(this,p);
      }
      this.queue=null;
    }
    if(neutral.includes(p.state)) {
      const label=this.held?'carry':wasAir?'jump':i.block?'block':speed>.06?'run':'idle';
      if(label!==p.state && !(p.state==='land'&&p.t<.085))state(p,label);
      if(this.held)p.yaw=throwDirection(p,i).dir;
      else if(this.lock)p.yaw=angle(p,this.lock);
      else if(speed>.06)p.yaw=dir;
      else if(!this.autoAim && (i.aimX||i.aimZ)) p.yaw=Math.atan2(i.aimX,i.aimZ);
    }
    if(p.state==='special')specialPulse(this,p);
    if(p.state==='route')playRoute(this,p);
    else if(p.move?.technique)techniqueStep(this,p);
    else if(p.move&&p.t>=p.active&&p.t<=p.end){
      if(p.state==='finisher')finishContact(this,p);else this.contact(p);
    }
    const k=p.state==='route'?0:p.state==='block'?.35:this.held?.61:neutral.includes(p.state)?1:p.state==='charge'?.42:p.move?.23:0;
    p.speed=speed*this.c.speed*k/(1+.016*(weapons[p.weapon]?.weight||0));
    const walk=p.state==='dodge'?11*(1-.55*p.t/p.duration):p.speed;
    const heading=p.state==='dodge'?p.roll:dir;
    p.x+=Math.sin(heading)*walk*dt;p.z+=Math.cos(heading)*walk*dt;
    p.side=Math.sin(heading-p.yaw)*speed;p.forward=Math.cos(heading-p.yaw)*speed;
    this.floor.integrate(p,dt);
    if(wasAir&&p.vy===0 && p.state==='jump')state(p,'land',.11);
  }
  attack(kind,branch='base') {
    if(this.held)return;
    const p=this.player,special=kind==='special';
    const aerial=kind==='launch'||kind==='air'||kind==='plunge';
    const w=aerial||special?null:weapons[p.weapon];
    const firstHit=p.follow?.route==='single'&&p.follow.until>this.time;
    p.follow=null;
    if(kind==='counter')this.queue=null;
    if(kind==='light') {
      p.chain=this.time<(p.chainUntil||0)?(p.chain+1)%3:0;
      p.chainUntil=this.time+.73;
    }else p.chainUntil=0;
    const name=kind==='light'?['light','link','finish'][p.chain]:kind;
    const [start,end,duration,reach,arc,damage,kick,stun,stop]=moves[name];
    const factor=Math.max(.39,(special?1:this.c.tempo*(w?.tempo||1))/(1+.12*this.mods.tempo));
    state(p,kind,duration*factor);p.active=start*factor;p.end=end*factor;
    p.move={name,firstHit,reach:reach+(special||!w?0:w.reach-2.18),arc:w?.effect==='sweep'?Math.min(-.68,arc):arc,
      damage:(damage+(special?0:w?.damage||0))*this.c.power*(special?1+.2*this.mods.special:1),
      kick:(kick+(w?.force||0)*.55)*(1+.25*this.mods.kick),stun,stop,hit:new Set(),w,used:false};
    if(this.target&&dist(p,this.target)<p.move.reach+1.3)p.yaw=angle(p,this.target);
    if(!special){
      impulse(p,p.yaw,kind==='dash'?8:aerial?1.45:2.9);
      if(kind==='plunge')p.vy=-8;
      if(kind==='air')p.move.damage+=p.aerial*1.25;
      if(p.hero===2&&['air','counter'].includes(kind)){p.move.damage*=1.34;p.move.reach+=.56;}
      if(p.hero===1&&name==='finish')p.move.stun+=.23;
      if(p.hero===0)p.move.stun*=1.15;
      styleWeapon(this,p,p.move);
    }
    if(special){prepareSpecial(this,p,branch);p.energy=0;this.stats.specials++;this.emit('special',{hero:this.hero,branch});}
    this.emit('swing',{kind,weapon:p.weapon,hero:this.hero});
  }
  contact(p) {
    const m=p.move,w=m.w;
    hitCover(this,p,m);
    hitFurnishing(this,p,m);
    ranged(this,p,m);
    for(const e of this.enemies) {
      if(e.hp<=0||m.hit.has(e)||e===this.held||dist(p,e)>m.reach+e.radius||
        Math.abs(e.y-p.y)>2.25||cone(p,e)<m.arc||!this.floor.clear(p,e))continue;
      m.hit.add(e);
      const extra=m.hit.size===2?750:0;
      const burst=m.pulses>1 && p.pulse+1<m.pulses;
      this.strike(e,m.name,m.damage,angle(p,e),burst?1:m.kick,m.stun,m.stop,extra,w);
      if(!e.reaction?.blocked&&p.state==='light')confirmBlow(this,p,m,e);
      if(['launch','air','plunge'].includes(m.name))airContact(this,p,e,m);
    }
    if(!m.used&&(m.hit.size||m.launched) && w && p.state!=='special') {
      m.used=true;
      if(--p.durability<=0){this.emit('break',{weapon:p.weapon});p.weapon=-1;}
    }
    if(!m.activated && ['charged','special'].includes(p.state)){
      m.activated=true;
      const prop=this.props.find(o=>o.active&&o.kind==='prop'&&o.cooldown<=0&&dist(p,o)<m.reach&&this.floor.clear(p,o));
      if(prop)activate(this,prop,p.yaw);
    }
  }
  strike(e,kind,raw,yaw,kick,stun,stop=.055,extra=0,w=null,routeMove=null) {
    if(e.hp<=0||blockMini(this,e,kind))return;
    const p=this.player,special=kind==='special',environment=kind.startsWith('prop:');
    const heavy=['technique','route','ricochet','heavy','charged','counter','finish','throw','finisher','aftershock','launch','plunge'].includes(kind)||special||environment;
    const armour=e.type===3&&cone(e,p)>.32||e.type===6&&e.slow<=0||e.type===12&&e.state==='windup'&&e.t<.23;
    const blocked=defend(this,e,kind,heavy,w,armour&&!heavy&&w?.effect!=='pierce'&&e.state!=='stun');
    const fx=w?.effect;
    if(fx==='bat' && ['windup','attack'].includes(e.state))kick+=7;
    if(!routeMove&&fx==='slap')yaw+=Math.PI*.42;
    if(fx==='cash'&&e.hp<=raw)extra+=420;
    if(fx==='chord'&&e.state==='windup')stun=1.18;
    if(fx==='gold')p.energy=Math.min(100,p.energy+22);
    if(fx==='foam'){e.slow=3.5;stun=.74;}
    if(!routeMove&&fx==='hook'&&dist(p,e)<1.9)kick=9;
    if(fx==='magnet'&&e.type>=5)raw*=1.8;
    const building=kind==='light'||kind==='link';
    // Der volle Federhub und der Boxhandschuhschub gehören dem Abschluss.
    // Sonst wäre die Wache schon vor dem Folgeschlag ausser Reichweite.
    if(building&&(fx==='punch'||fx==='gold'))kick=Math.min(kick,7);
    // Ein angekündigter Boss-Schlag lässt sich auskontern. Danach ist die Walze offen.
    const weak=e.boss&&(e.exposed>0||kind==='counter'||environment);
    const factor=!e.boss?1:weak?1.6:special?1:e.state==='windup'?[.77,.63,.48,.34][this.difficulty]:.85;
    let amount=Math.max(1,Math.round(raw*(blocked?.23:1)*factor));
    if(w?.effect==='jam'&&e.type>=5)e.slow=2;
    if(e.boss) amount=Math.min(amount,92);
    e.hp=Math.max(0,e.hp-amount);e.flash=.115;
    e.reaction={yaw,heavy,blocked};
    if(routeMove&&!e.boss)e.pushed=true;
    if(blocked)p.rebound=.14;
    const kill=e.hp===0;
    const lift=routeMove?0:special?(p.move?.pulses>1&&p.pulse+1<p.move?.pulses?1.65:5.8):fx==='fold'?4.4:fx==='golf'?6.65:fx==='spring'?(building?5.5:8.5):kind==='charged'||kind==='air'?3.45:0;
    if(!routeMove||!e.boss)impulse(e,yaw,clamp((blocked?.2:e.boss?.3:1)*kick/e.mass,-26,26),e.boss?0:lift);
    if(kill){
      state(e,'dead',e.boss?2.35:.68);this.stats.kills++;this.stats.bosses+=+e.boss;
      if(e===this.held)this.held=null;
      if(e.boss){
        p.inv=4;this.shots=[];this.slowTime=0;this.queue=null;this.target=this.lock=null;
        this.emit('bossWin',{index:this.level});
      }
      else p.hp=Math.min(p.maxHp,p.hp+(this.difficulty<=1?3:1));
    }else if(!blocked&&!e.boss&&(heavy||e.state!=='windup'||(e.mass<1.5&&e.t/e.duration<1-armourWindow(this.difficulty)))) {
      state(e,stun>.75?'fall':stun>.45?'stun':'hurt',stun/e.mass);
      e.cooldown=Math.max(e.cooldown,e.duration+.16);
    }
    const base=kill?(e.boss?5000:enemies[e.type].value):0;
    const bonus=special?Math.floor(1000/(p.move?.pulses||1)):kind==='air'?400:kind==='counter'?250:kind==='throw'?350:heavy?240:115;
    if(kind==='air'){this.stats.air++;extra+=Math.min(400,p.aerial*85);}
    if(kind==='plunge')extra+=Math.min(800,p.aerial*170);
    if(kind==='dash')this.stats.dashHits++;
    if(kind==='charged')this.stats.chargedHits++;
    if(kind==='throw')this.stats.throwHits++;
    if(w)this.stats.weaponHits++;
    const family=special?'special:'+p.specialBranch:['link','finish'].includes(kind)?'light':kind;
    award(this,family+(w?':'+w.effect:''),base+bonus,environment?500:0,extra,routeMove);
    if(!special)p.energy=Math.min(100,p.energy+(heavy?9:6)+(kill?7:0));
    this.hitstop=Math.max(this.hitstop,stop);
    this.emit('hit',{x:e.x,y:e.y+1,z:e.z,yaw,amount,heavy,kill,kind,weapon:p.weapon,enemy:e.type,player:false,special,blocked,
      device:environment&&e.trapRest>this.time,route:routeMove?.route});
  }
}
