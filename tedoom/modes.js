/* Independent arcade runs, plus campaign-only Nightmare resurrection. */
globalThis.TedoomModes = enemy => {
  'use strict';
  const bosses=['E1M8','E2M8','E3M8'];
  const entry=mode=>mode==='rush'?bosses[0]:mode==='survival'?'E3M7':null;

  // Open lanes between four stepped bastions. The perimeter stays accessible
  // to ground enemies even when Ted camps behind a pillar.
  function ashenRing(){
    const width=31,height=27;
    const grid=f=>Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>f(x,y)));
    const tiles=grid((x,y)=>{
      if(!x||!y||x===30||y===26)return (x+y)%4===0?4:2;
      const dx=Math.abs(x-15),dy=Math.abs(y-13);
      if(dx>=12&&dy>=10)return 3;
      if(dx===7&&dy>=4&&dy<=6||dy===6&&dx===6)return 4;
      if(dx===11&&dy<=1||dy===9&&dx<=1)return 5;
      return 0;
    });
    const radius=(x,y)=>Math.max(Math.abs(x-15),Math.abs(y-13));
    const map={width,height,tiles,explored:grid(()=>true),hazards:[],
      floorHeights:grid((x,y)=>Math.max(0,Math.min(3,6-radius(x,y)))*.16),
      ceilingHeights:grid((x,y)=>radius(x,y)>10?3.1:5.4),
      light:grid((x,y)=>.67+.22*Math.cos(radius(x,y)*.93)),
      sky:grid((x,y)=>radius(x,y)<=9),
      zones:[{id:'ring',name:'ASCHENRING',x:1,y:1,w:29,h:25,material:4}]};
    const layout={spawn:{x:15.5,y:19.5,angle:-Math.PI/2},lights:[],
      hall:{x:15,y:13,w:14,h:12},tasks:[],stations:[],pads:[],sectors:[],returnEnemies:[],bossAdds:[]};
    const decor=[],barrels=[];
    for(const side of [-1,1])for(const end of [-1,1]){
      const x=15.5+7*side,y=13.5+3*end;
      decor.push({id:'torch'+decor.length,type:'torch',x,y,scene:true,sound:'rift'});
      layout.lights.push({x:Math.floor(x),y:Math.floor(y),kind:'beat'});
      decor.push({id:'spire'+decor.length,type:'spire',scene:true,x:15.5+13*side,y:13.5+8*end});
      barrels.push({id:'barrel'+barrels.length,type:'barrel',x:15.5+5*side,y:13.5+7*end,
        hp:24,maxHp:24,radius:.28,exploded:false,deadTime:0});
    }
    return {map,layout,decor,barrels,doors:[],pickups:[],enemies:[],totalEnemies:0};
  }

  const ranks=[
    ['zombie','martin','pinky','diana','worker'],
    ['gunner','skull','caco','shadow'],
    ['gatling','skeleton','lara','cat'],
    ['spider','knight','mother','general'],
    ['baron','reviver','vacuum']
  ];
  // Prefer the north lanes on the first wave, then rotate around all gates.
  const gates=[[13,5],[17,5],[6,8],[24,8],[15,10],[3,4],[27,4],[2,9],[28,9],
    [9,3],[21,3],[2,16],[28,16],[5,14],[25,14],[10,22],[20,22],[3,21],
    [27,21],[6,22],[24,22],[12,24],[18,24],[10,13],[20,13],[15,17]];
  function wave(game){
    const s=game.state,p=s.player,a=s.arena,n=a.wave;
    const tier=Math.min(ranks.length-1,Math.floor(n/2));
    const count=Math.min(16,4+n+(game.skill.pace>1?1:0));
    s.enemies=[];s.pickups=[];s.projectiles=[];
    for(let j=0;j<gates.length&&s.enemies.length<count;j++){
      const [i,k]=gates[(j+(n-1)*7)%gates.length],x=i+.5,y=k+.5;
      if(Math.hypot(x-p.x,y-p.y)<5)continue;
      const band=ranks[s.enemies.length===0?tier:Math.floor(game.random()*(tier+1))];
      const type=band[Math.floor(game.random()*band.length)];
      const e=enemy('wave'+n+'_'+j,type,x,y,'wave');
      e.hp=e.maxHp=Math.round(e.hp*(1+Math.min(2,Math.max(0,n-6)*.1)));
      e.active=true;e.attackCooldown=1+game.random()*.9;
      game._syncAltitude(e,0,true);s.enemies.push(e);
      game.emit('warp',{x,y});
    }
    s.stats.totalEnemies+=s.enemies.length;
    const supplies=[['health',25,3,12],['armor',25,27,12],['food',10,15,6],['energy',55,15,20]];
    for(const [type,amount,x,y] of supplies)
      s.pickups.push({id:'wave'+n+'_'+type,type,amount,x:x+.5,y:y+.5,taken:false});
    s.stats.totalItems+=s.pickups.length;
    a.started=s.time;
    game.emit('notice',{message:'WELLE '+n+' · '+s.enemies.length+' GEGNER'});
  }

  function rush(game){
    const s=game.state,a=s.arena,p=s.player,boss=s.enemies.find(e=>e.type==='boss');
    // Reuse the real campaign fights, including moving cover, core shields,
    // reinforcements and finishers, but start in sight of the boss.
    s.layout.bowl=null;
    s.decor=s.decor.filter(d=>d.type!=='bowl');
    s.enemies=[boss];s.bossActive=boss.active=true;boss.attackCooldown=1.65;
    p.x=boss.x;p.y=boss.y+8;p.z=game.floorAt(p.x,p.y);p.angle=-Math.PI/2;
    p.owned=[1,2,3,4,5,6,7,8,9];p.pack=true;
    p.ammo={mouse:180,food:42,rocket:22,energy:240,fuel:75};
    p.invulnerable=1.5;
    s.stats.totalEnemies+=1+s.layout.bossAdds.length;
    s.stats.totalItems+=s.pickups.length;
    s.stats.totalSecrets+=s.doors.filter(d=>d.hidden).length;
    a.started=s.time;
  }

  function start(game,mode){
    const s=game.state,p=s.player,trial=mode==='rush';
    s.arena={mode,label:trial?'BOSS-RUSH':'SURVIVAL',wave:1,total:trial?bosses.length:0,
      countdown:0,score:0,bonus:0};
    s.next=null;s.stats.totalEnemies=s.stats.totalItems=s.stats.totalSecrets=0;
    p.armor=50;p.weapon=trial?9:3;
    if(trial){rush(game);game._refreshObjectives();}
    else{
      s.levelName=s.roomName='ASCHENRING';
      p.owned=[1,2,3,5,8];p.ammo={mouse:110,food:24,rocket:0,energy:0,fuel:40};
      wave(game);
    }
    describe(s);
  }

  function nextBoss(game){
    const s=game.state,{arena,stats,time,player,damageTaken}=s;
    const next=new game.constructor({level:bosses[arena.wave],difficulty:game.difficulty,
      seed:game.seed,unlimited:player.unlimited});
    // Keep the state object and timer stable for UI, controls and scoring.
    Object.assign(s,next.state,{time,stats,arena,damageTaken,next:null,collapse:0,checkpoint:null});
    game._indexDoors();game._flows.clear();game._flowAge=1;
    arena.wave++;
    rush(game);
    s.player.weapon=player.weapon;
    s.player.hp=Math.min(200,Math.max(100,player.hp+25));
    s.player.armor=Math.min(200,player.armor+50);
    game._explore();
    game.emit('levelStart',{levelIndex:s.levelIndex,theme:s.theme});
    game.emit('bossStart',{bossName:s.bossName,variant:s.enemies[0].bossForm,message:s.bossName+' · NACHSCHUB'});
  }

  function restock(game){
    const {player:p,arena:a}=game.state;
    p.hp=Math.min(200,p.hp+20);p.armor=Math.min(200,p.armor+15);
    for(const [pool,amount] of Object.entries({mouse:64,food:12,rocket:5,energy:66,fuel:25}))
      p.ammo[pool]=Math.min(game._capacity(pool),p.ammo[pool]+amount);
    const slot=[9,4,6,7][a.wave-1];
    if(slot)p.owned.push(slot);
    game.emit('notice',{message:'NACHSCHUB'+(slot?' · '+game.constructor.WEAPONS[slot].name:'')});
  }

  function describe(s){
    const a=s.arena;
    a.score=a.bonus+100*s.stats.kills+150*s.stats.finishers;
    if(a.countdown>0){
      s.objectives.stage=(a.mode==='rush'?'NÄCHSTER BOSS':'WELLE '+(a.wave+1))+' IN '+Math.ceil(a.countdown)+' S';
    }else if(a.mode==='survival'){
      s.objectives.stage='WELLE '+a.wave+' · '+s.enemies.filter(e=>e.hp>0).length+' GEGNER';
    }
  }

  function update(game,dt){
    const s=game.state,a=s.arena;
    if(!a){if(game.difficulty==='nightmare')nightmare(game);return;}
    if(s.phase!=='playing'){describe(s);return;}
    const trial=a.mode==='rush';
    if(a.countdown>0){
      a.countdown=Math.max(0,a.countdown-dt);
      if(a.countdown===0){
        if(trial)nextBoss(game);
        else{a.wave++;wave(game);}
        game._refreshObjectives();
      }
    }else if(trial?s.objectives.boss:s.enemies.every(e=>e.hp<=0)){
      a.bonus+=a.wave*250+Math.max(0,Math.floor((90-(s.time-a.started))*10));
      s.projectiles=[];
      if(trial){
        s.enemies=s.enemies.filter(e=>e.type==='boss');
        if(a.wave===a.total){
          s.phase='won';s.objectives.stage='ALLE DREI BOSSE BESIEGT';
          game.resetMotion();game.emit('win',{message:s.objectives.stage});
        }else{
          a.countdown=2;s.player.invulnerable=2.1;
          game.emit('notice',{message:'BOSS BESIEGT · NACHSCHUB'});
        }
      }else{
        a.countdown=4;restock(game);
      }
    }
    describe(s);
  }

  // Reuse the fallen actor's ID and kill credit; neither loot nor mission
  // totals may multiply across revivals or a checkpoint round-trip.
  function nightmare(game){
    const s=game.state;
    if(s.phase!=='playing')return;
    for(const [i,e] of s.enemies.entries()){
      if(e.hp>0||e.deadTime<15||e.type==='boss'||e.leader||e.summoned||e.frozen)continue;
      if(Math.hypot(s.player.x-e.x,s.player.y-e.y)<5||
         !game.isWalkable(e.x,e.y,e.radius)||game._blockedByActor(e.x,e.y,e.radius,e))continue;
      const risen=enemy(e.id,e.type,e.x,e.y,e.group);
      Object.assign(risen,{hp:e.maxHp,maxHp:e.maxHp,active:true,attackCooldown:1.6,
        counted:true,dropped:true,raised:true});
      if(e.sentry)risen.sentry=true;
      if(e.spawned)risen.spawned=e.spawned;
      s.enemies[i]=risen;
      game._syncAltitude(risen,0,true);
      game.emit('warp',{x:risen.x,y:risen.y,message:risen.label+' KEHRT ZURÜCK'});
    }
  }

  return {entry,ashenRing,start,update};
};
