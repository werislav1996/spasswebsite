/* SEARCH ANCHOR: TEDOOM_MODEL */
(() => {
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
  const angleDiff=n=>Math.atan2(Math.sin(n),Math.cos(n));
  const clone=value=>JSON.parse(JSON.stringify(value));
  const WEAPONS=Object.freeze({
    1:{name:'PFOTENHIEB',pool:null,interval:.48,animation:.36,damage:34,range:1.4},
    2:{name:'MAUS-PISTOLE',pool:'mouse',interval:.30,animation:.24,damage:21,range:24},
    3:{name:'FUTTERFLINTE',pool:'food',interval:.90,animation:.78,damage:13,range:17},
    4:{name:'DOSENWERFER',pool:'rocket',interval:1,animation:.74,damage:126,range:36},
    5:{name:'MAUS-GATLING',pool:'mouse',interval:.10,animation:.10,damage:11,range:25},
    6:{name:'PLASMA-NAPF',pool:'energy',interval:.16,animation:.16,damage:18,range:30},
    7:{name:'BFG – BIG FUTTER GUN',pool:'energy',cost:40,charge:.60,interval:1.80,animation:1.20,damage:250,range:36},
    8:{name:'NASSFUTTER-SÄGE',pool:'fuel',interval:.12,animation:.12,damage:18,range:1.55},
    9:{name:'SUPER-FUTTERFLINTE',pool:'food',cost:2,interval:1.54,animation:1.48,damage:16,range:16}
  });
  const AMMO_CAPS=Object.freeze({mouse:200,food:50,rocket:20,energy:200,fuel:100});
  const WEAPON_PICKUPS=Object.freeze({shotgun:3,launcher:4,gatling:5,plasmaGun:6,bfg:7,chainsaw:8,super:9});
  const {levels:LEVELS,skills}=globalThis.TedoomCampaign;
  const indexOf=id=>LEVELS.findIndex(m=>m.id===id);
  const legacyId=i=>Number.isInteger(i)?LEVELS.find(m=>m.legacy===i)?.id:undefined;
  const bossOf=s=>{
    const meta=LEVELS[s.levelIndex],boss=BOSSES[meta.boss];
    return meta.bossName?{...boss,name:meta.bossName,ending:meta.reward||boss.ending}:boss;
  };
  // The first encounters share an old actor ID. Their lesson belongs to the map.
  const teaching=(s,e)=>e.type==='boss'&&e.attackCount<=3&&!!LEVELS[s.levelIndex].lesson;
  const pistolWindow=e=>e.state==='windup'&&e.attackKind==='projectile'&&e.attackProgress>=.5;
  const BOSSES=[
    {name:'CYBER-LARA',face:'lara',appearance:'lara',variant:'reactor',ending:'REAKTORKERN ZERSTÖRT. EXIT IST FREI.'},
    {name:'BARONIN DIANA',face:'diana',appearance:'baron',variant:'heart',ending:'HÖLLENKERN ZERSTÖRT. EXIT IST FREI.'},
    {name:'TITAN MARTIN',face:'martin',appearance:'martin',variant:'cannon',ending:'WAFFENKERN ZERSTÖRT. EXIT IST FREI.'}
  ];
  const MISSIONS=[
    {initial:'ROTE KARTE FINDEN · NAPFSTROM EINSCHALTEN',key:'ROTE FUTTERKARTE',power:'NAPFSTROM',needKey:'ROTE KARTE IM MUNITIONSBUNKER HOLEN',needPower:'NAPFSTROM IN DER ENERGIEKONTROLLE EINSCHALTEN',locked:'ROTE KARTE + NAPFSTROM BENÖTIGT',sign:'ROTE KARTE + NAPFSTROM'},
    {initial:'FREIGABEKARTE FINDEN · ABFÜLLUNG STARTEN',key:'FREIGABEKARTE',power:'ABFÜLLUNG',needKey:'FREIGABEKARTE IM DOSENLAGER HOLEN',needPower:'ABFÜLLUNG IN DER WERKSTEUERUNG STARTEN',locked:'FREIGABEKARTE + ABFÜLLUNG BENÖTIGT',sign:'FREIGABE + ABFÜLLUNG'},
    {initial:'KRYPTAKARTE FINDEN · DOSENALTAR AKTIVIEREN',key:'KRYPTAKARTE',power:'DOSENALTAR',needKey:'KRYPTAKARTE IN DER DOSENKRYPTA HOLEN',needPower:'DOSENALTAR IM GLUTALTAR AKTIVIEREN',locked:'KRYPTAKARTE + DOSENALTAR BENÖTIGT',sign:'KRYPTAKARTE + ALTAR'}
  ];
  const FINISHER_DURATION=.86,FINISHER_IMPACT=.44,STAGGER_DURATION=2.4;
  // Schussbilder, Unterstützung und Nahkampf werden in _attack ausgeführt.
  const species={};
  function role(type,label,face,hp,height,radius,speed,range,windup,cooldown,damage,extra={}){
    species[type]={label,face,hp,height,radius,speed,range,windup,cooldown,damage,
      flying:false,aimHeight:height*.54,projectile:6,...extra};
  }
  role('zombie','ZOMBIE-MARTIN','martin',33,1.64,.28,.78,11,.86,2.7,5);
  role('gunner','SCHROTFLINTEN-MARTIN','martin',59,1.8,.31,1.25,8,.64,2.1,12,{projectile:9});
  role('gatling','GATLING-DIANA','diana',88,1.92,.34,1.06,15,.98,2.25,5,{projectile:10});
  role('shadow','SCHATTEN-MARTIN','martin',100,1.18,.35,2.65,1.42,.36,1.1,11,{meleeRange:1.42});
  role('mother','SCHMERZENSMUTTER DIANA','diana',185,1.62,.43,.89,14,1.18,3.9,8,{flying:true,hover:.64});
  role('knight','HÖLLENRITTER MARTIN','martin',205,2.05,.42,1.42,12,.81,2.1,17,{meleeRange:1.55});
  role('skeleton','SKELETT-MARTIN','martin',107,1.98,.32,1.96,16,.71,2.55,12,{meleeRange:1.55});
  role('spider','SPINNEN-DIANA','diana',174,1.46,.46,1.56,16,.65,1.87,7,{projectile:8});
  role('reviver','FEUERPRIESTERIN LARA','lara',155,2,.33,1.63,13,1.65,3.45,19);
  role('general','GENERAL MARTIN','martin',196,1.66,.4,1.74,14,.74,2.6,10);
  role('worker','KLINGEN-MARTIN','martin',81,1.72,.29,2.08,1.5,.5,1.34,8,{meleeRange:1.5});
  role('vacuum','PANZERBRECHER',null,112,.92,.38,1.27,9,.97,1.96,15,{charge:6.9});
  role('soul','SEELENWÄCHTER',null,38,.68,.21,1.6,14,.68,2.9,4,{flying:true,hover:1.32});
  role('cat','HÖLLENHUND',null,57,.88,.26,2.5,4.3,.55,1.4,10,{charge:7.5});
  const ENEMY=Object.freeze({
    ...species,
    martin:{face:'martin',label:'STURM-MARTIN',flying:false,height:1.86,aimHeight:.95,hp:62,radius:.28,speed:1.30,windup:.55,cooldown:2.35,damage:6,projectile:5.7,range:13},
    diana:{face:'diana',label:'HÖLLEN-DIANA',flying:false,height:1.86,aimHeight:.95,hp:74,radius:.31,speed:1.32,windup:.74,cooldown:2.35,damage:9,projectile:4.65,range:13},
    lara:{face:'lara',label:'PANZER-LARA',flying:false,height:1.92,aimHeight:1.05,hp:145,radius:.4,speed:1.18,windup:.9,cooldown:2.4,damage:14,charge:5.3,range:8},
    boss:{face:'lara',label:'CYBER-LARA',flying:false,height:2.24,aimHeight:1.25,hp:800,radius:.53,speed:1.05,windup:1.05,cooldown:1.8,damage:18,charge:5.7,projectile:4.8,range:14},
    caco:{face:'lara',label:'SCHWEBE-LARA',flying:true,height:1.35,aimHeight:.70,hover:.65,hp:120,radius:.45,speed:1.0,windup:.9,cooldown:2.6,damage:12,projectile:4.4,range:14,meleeRange:1.4},
    skull:{face:null,label:'FLUCHSCHÄDEL',flying:true,height:.58,aimHeight:.30,hover:1.05,hp:36,radius:.23,speed:1.45,windup:.60,cooldown:1.7,damage:9,charge:6.4,range:9},
    pinky:{face:'martin',label:'PINKY-MARTIN',flying:false,height:1.10,aimHeight:.62,hp:115,radius:.39,speed:2.3,windup:.38,cooldown:1.15,damage:12,range:1.35,meleeRange:1.35},
    baron:{face:'diana',label:'BLUTWACHE DIANA',flying:false,height:1.90,aimHeight:1.15,hp:250,radius:.44,speed:.82,windup:.95,cooldown:2.45,damage:15,projectile:5.1,range:14,meleeRange:1.6}
  });
  const MAX_STEP=.26;
  // Doom's 35 Hz friction, integrated in seconds; release braking is tightened for this small map.
  const MOTION_DRAG=-Math.log(.90625)*35,COAST_DURATION=.35;
  const SPAWN={x:31.5,y:53.5,angle:-Math.PI/2};
  const SWITCH={x:55.5,y:18.5},BOWL={x:31.5,y:1.65};
  const BOSS_ADD_POSITIONS=[{x:22.5,y:8.5,door:'boss_left'},{x:42.5,y:8.5,door:'boss_right'}];
  const LAYOUTS=[
    {spawn:SPAWN,switch:SWITCH,bowl:BOWL,key:{x:7.5,y:12.5},checkpoint:{x:31.5,y:27.5},checkpointTrigger:{x:30.8,y:0,w:1.4,h:26.7},bossArea:{x:24,y:3,w:17,h:16.5},bossAdds:BOSS_ADD_POSITIONS,returnEnemies:[['return_martin','martin',30.5,32.5],['return_lara','lara',37.5,35.5]],switchLabel:'NAPFSTROM EINSCHALTEN',finalName:'REAKTORKERN'},
    {spawn:{x:20.5,y:38.5,angle:-Math.PI/2},switch:{x:35.5,y:11.5},bowl:{x:20.5,y:1.8},key:{x:6.5,y:11.5},checkpoint:{x:20.5,y:24.5},checkpointTrigger:{x:19.8,y:0,w:1.4,h:23.7},bossArea:{x:17,y:4,w:9,h:14},bossAdds:[],returnEnemies:[['return_pinky','pinky',20.5,30.5],['return_martin','martin',25.5,26.5]],switchLabel:'ABFÜLLUNG EINSCHALTEN',finalName:'ABFÜLLREAKTOR'},
    {spawn:{x:7.5,y:39.5,angle:-Math.PI/2},switch:{x:37.5,y:12.5},bowl:{x:21.5,y:3.5},key:{x:4.5,y:12.5},checkpoint:{x:21.5,y:25.5},checkpointTrigger:{x:20.8,y:0,w:1.4,h:24.7},bossArea:{x:15,y:6,w:13,h:14},bossAdds:[{x:12.5,y:7.5,door:'boss_left',type:'skull'},{x:30.5,y:7.5,door:'boss_right',type:'baron'}],returnEnemies:[['return_martin','martin',16.5,31.5],['return_pinky','pinky',27.5,33.5]],switchLabel:'DOSENALTAR AKTIVIEREN',finalName:'DOSENTHRON'}
  ];

  /* SEARCH ANCHOR: TEDOOM_V2_HANGAR_MAP */
  function hangarMap(){
    const width=61,height=57,grid=value=>Array.from({length:height},()=>Array(width).fill(value));
    const tiles=grid(2),floorHeights=grid(0),ceilingHeights=grid(2.6),light=grid(.68),sky=grid(false);
    const fill=(target,x,y,w,h,value)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)target[j][i]=value;};
    const paint=(x,y,w,h,material)=>fill(tiles,x,y,w,h,material),carve=(x,y,w,h)=>paint(x,y,w,h,0);
    // Every opening, cover column, pool and step belongs to the actual navigable world.
    paint(24,43,16,13,5);paint(20,26,23,20,1);paint(2,19,18,16,3);
    paint(44,16,15,15,3);paint(24,3,17,24,4);paint(27,0,10,4,6);
    carve(25,47,14,8);carve(29,43,4,5);carve(27,37,9,7);carve(22,31,19,7);carve(28,27,7,5);
    // West wing: magazine, toxic processing, elevated red-key dais and returning passage.
    carve(21,34,1,1);carve(16,33,5,3);carve(17,35,3,5);carve(12,38,9,6);carve(9,31,5,10);
    carve(3,20,16,13);carve(12,16,4,5);carve(5,10,14,7);carve(18,12,4,3);carve(20,12,3,17);carve(22,28,6,1);
    carve(1,12,3,5);carve(4,14,1,1);
    // East wing: stone archive, dogleg, computer gallery and an explorable outdoor yard.
    carve(41,34,1,1);carve(42,33,5,3);carve(44,35,4,5);carve(43,38,14,8);carve(54,28,4,12);
    carve(45,17,13,13);carve(41,20,5,3);carve(41,22,3,7);carve(35,28,7,1);
    carve(45,9,13,7);carve(50,15,4,4);
    // Two-condition final gate, ready room, boss hall, visible side closets and food exit.
    carve(31,25,1,3);carve(28,21,7,4);carve(29,19,5,4);carve(25,4,15,16);
    carve(21,7,3,3);carve(24,8,1,1);carve(41,7,3,3);carve(40,8,1,1);
    carve(31,3,1,1);carve(28,1,8,2);
    paint(28,34,2,2,1);paint(33,33,2,2,1);paint(28,40,1,2,1);paint(34,40,1,2,1);
    paint(15,39,2,2,2);paint(16,13,1,2,2);paint(47,40,2,3,2);paint(52,42,2,1,2);
    paint(48,24,2,2,3);paint(53,26,2,2,3);paint(48,11,2,2,2);paint(55,12,1,2,2);
    paint(28,10,2,3,4);paint(35,10,2,3,4);
    fill(floorHeights,25,52,14,3,.36);fill(floorHeights,25,51,14,1,.24);fill(floorHeights,25,50,14,1,.12);
    fill(floorHeights,1,12,4,5,.36);fill(floorHeights,5,10,4,5,.36);fill(floorHeights,9,10,1,5,.24);fill(floorHeights,10,10,1,5,.12);
    fill(floorHeights,50,15,4,1,.12);fill(floorHeights,50,16,4,1,.24);fill(floorHeights,50,17,8,3,.36);fill(floorHeights,50,20,8,1,.24);fill(floorHeights,50,21,8,1,.12);
    const safe=(x,y)=>(y>=30&&x>=5&&x<=15)||(x>=5&&x<=6&&y>=25)||(y>=25&&y<=26&&x>=5&&x<=14)||(x>=13&&x<=14&&y>=20&&y<=26);
    const hazards=[];
    for(let y=20;y<=32;y++){
      let start=-1;
      for(let x=3;x<=19;x++){
        const toxic=x<=18&&!safe(x,y);
        if(toxic){floorHeights[y][x]=-.24;if(start<0)start=x;}
        else if(start>=0){hazards.push({id:'slime_'+hazards.length,type:'slime',x:start,y,w:x-start,h:1});start=-1;}
      }
    }
    fill(ceilingHeights,25,47,14,8,3.2);fill(light,25,47,14,8,.86);
    fill(ceilingHeights,22,27,19,17,2.6);fill(light,22,27,19,17,.75);
    fill(ceilingHeights,3,20,16,13,3);fill(light,3,20,16,13,.78);
    fill(light,5,10,14,7,.83);fill(light,43,38,14,8,.57);fill(ceilingHeights,43,38,14,8,3.1);
    fill(light,45,17,13,13,.67);fill(ceilingHeights,45,17,13,13,2.75);
    fill(sky,45,9,13,7,true);fill(ceilingHeights,45,9,13,7,4.2);fill(light,45,9,13,7,.96);
    fill(ceilingHeights,25,4,15,16,3.7);fill(light,25,4,15,16,.65);fill(light,28,1,8,2,.92);
    const zones=[
      {id:'spawn',name:'HANGAR 01',x:24,y:43,w:16,h:13,color:'#7b8474'},
      {id:'courtyard',name:'AUSSENHOF',x:44,y:8,w:15,h:9,color:'#b8a181'},
      {id:'toxic',name:'TOXINWERK',x:2,y:19,w:18,h:15,color:'#72ad46'},
      {id:'carrot',name:'MUNITIONSBUNKER',x:1,y:9,w:24,h:10,color:'#a68a56'},
      {id:'carrot_armory',name:'ALTES MAGAZIN',x:8,y:32,w:13,h:13,color:'#8a785a'},
      {id:'archive',name:'STEINARCHIV',x:42,y:31,w:17,h:16,color:'#897058'},
      {id:'computer',name:'ENERGIEKONTROLLE',x:37,y:17,w:22,h:14,color:'#77a28d'},
      {id:'boss',name:'REAKTORKERN',x:21,y:4,w:23,h:22,color:'#9e6758'},
      {id:'bowl',name:'FUTTERAUSGANG',x:27,y:0,w:10,h:4,color:'#c5a458'},
      {id:'hub',name:'ZENTRALKREUZ',x:21,y:26,w:21,h:18,color:'#859285'}
    ];
    return{width,height,tiles,zones,hazards,floorHeights,ceilingHeights,light,sky,explored:grid(false)};
  }
  function makeDoor(id,x,y,label,requires='',hidden=false){return{id,x,y,open:0,targetOpen:false,locked:!!requires,label,requires,hidden};}
  function makeDoors(){return[
    makeDoor('carrot_entry',21,34,'TOXINWERK'),makeDoor('archive_entry',41,34,'STEINARCHIV'),
    makeDoor('carrot_short',27,28,'RÜCKWEG ZENTRALKREUZ','key'),makeDoor('archive_short',35,28,'RÜCKWEG ZENTRALKREUZ','switch'),
    makeDoor('main_gate',31,25,'REAKTORKERN','both'),makeDoor('bowl_gate',31,3,'FUTTERAUSGANG','boss'),
    makeDoor('secret_panel',4,14,'WANDPANEEL','',true),makeDoor('boss_left',24,8,'REAKTORSCHOTT','add_left'),makeDoor('boss_right',40,8,'REAKTORSCHOTT','add_right')
  ];}
  function enemy(id,type,x,y,group){
    const spec=ENEMY[type];return{id,type,face:spec.face,appearance:type==='boss'?'lara':type,label:spec.label,bossForm:type==='boss'?'reactor':null,finisherReady:false,x,y,z:0,flying:spec.flying,hoverPhase:id.length*.73,angle:Math.PI/2,hp:spec.hp,maxHp:spec.hp,radius:spec.radius,state:'idle',timer:0,
      anim:0,hit:0,deadTime:0,active:false,group,attackCooldown:.8,windupDuration:spec.windup,attackProgress:0,
      chargeX:0,chargeY:0,chargeZ:0,chargeHit:false,movePhase:0,strafeDir:id.length%2?1:-1,attackKind:'projectile',attackCount:0,burst:0,painCooldown:0,staggerTime:0,staggerUsed:false};
  }
  function initialEnemies(){return[
    enemy('hub_m1','martin',27.5,39.5,'hub'),enemy('hub_pinky','pinky',35.5,36.5,'hub'),enemy('hub_d1','diana',24.5,32.5,'hub'),
    enemy('mag_m1','martin',18.5,41.5,'magazine'),enemy('mag_m2','martin',12.5,39.5,'magazine'),enemy('mag_l1','lara',19.5,38.5,'magazine'),
    enemy('mag_skull','skull',13.5,42.5,'magazine'),
    enemy('toxic_caco','caco',8.5,28.5,'toxic'),enemy('toxic_m1','martin',5.5,25.5,'toxic'),enemy('toxic_skull','skull',14.5,23.5,'toxic'),
    enemy('key_m1','martin',14.5,14.5,'key'),enemy('key_skull','skull',7.5,11.5,'key'),enemy('key_baron','baron',17.5,12.5,'key'),enemy('key_pinky','pinky',11.5,15.5,'key'),
    enemy('archive_pinky','pinky',46.5,43.5,'archive'),enemy('archive_d1','diana',55.5,43.5,'archive'),enemy('archive_l1','lara',51.5,38.5,'archive'),enemy('archive_skull','skull',54.5,40.5,'archive'),
    enemy('computer_baron','baron',55.5,25.5,'computer'),enemy('computer_d2','diana',47.5,22.5,'computer'),enemy('computer_m1','martin',53.5,18.5,'computer'),
    enemy('yard_caco','caco',47.5,10.5,'yard'),enemy('yard_skull','skull',56.5,10.5,'yard'),enemy('yard_pinky','pinky',53.5,14.5,'yard'),
    enemy('ready_d1','diana',29.5,22.5,'ready'),enemy('ready_m1','martin',33.5,21.5,'ready'),
    enemy('turbo_lara','boss',31.5,8.5,'boss')
  ];}
  function makePickups(){
    let id=0;const p=(type,x,y,amount)=>({id:'item_'+(++id),type,x,y,amount,taken:false});
    return[
      p('armor',29.5,51.5,30),p('mouse',31.5,46.5,20),p('shotgun',31.5,39.5,10),p('health',38.5,35.5,25),p('food',25.5,36.5,5),
      p('gatling',18.5,35.5,45),p('food',13.5,42.5,5),p('health',10.5,37.5,30),p('armor',11.5,31.5,25),
      p('mouse',5.5,29.5,30),p('health',14.5,20.5,25),p('food',13.5,17.5,5),p('key',7.5,12.5,1),p('rocket',18.5,13.5,2),p('health',22.5,19.5,25),
      p('plasmaGun',44.5,35.5,60),p('food',45.5,44.5,5),p('health',56.5,38.5,30),p('armor',56.5,31.5,30),
      p('energy',46.5,27.5,30),p('food',56.5,22.5,5),p('health',51.5,19.5,25),p('rocket',42.5,25.5,2),
      p('bfg',52.5,10.5,40),p('mouse',46.5,14.5,25),p('health',57.1,14.5,25),
      p('health',29.5,28.5,35),p('armor',33.5,28.5,35),p('launcher',31.5,23.5,5),p('food',28.5,23.5,7),p('mouse',34.5,23.5,40),
      p('health',26.5,17.5,25),p('health',38.5,17.5,25),p('rocket',26.5,6.5,2),p('food',38.5,6.5,5),
      p('health',2.5,12.5,40),p('armor',2.5,15.5,45),p('rocket',1.5,15.5,3),
      p('energy',13.5,18.5,25),p('energy',32.5,23.5,60),p('energy',2.5,14.5,20),
      p('chainsaw',31.5,45.2,35),p('fuel',25.5,35.5,30),p('fuel',30.5,23.5,30)
    ];
  }
  function makeBarrels(){return[[25.5,34.5],[17.5,42.5],[9.5,25.5],[14.5,12.5],[53.5,41.5],[55.5,41.5],[46.5,25.5],[52.5,13.5],[26.5,14.5],[38.5,14.5]]
    .map(([x,y],i)=>({id:'barrel_'+i,type:'barrel',x,y,hp:24,maxHp:24,radius:.28,exploded:false,deadTime:0}));}
  function makeDecor(){return[
    {id:'start_sign',type:'sign',x:31.5,y:48.5,label:'HANGAR 01'},
    {id:'spawn_crates',type:'crate',x:26.5,y:53.5},{id:'spawn_crates2',type:'crate',x:37.4,y:51.5},
    {id:'hub_sign',type:'sign',x:31.5,y:35.5,label:'FUTTER GESPERRT'},
    {id:'carrot_sign',type:'sign',x:22.7,y:34.5,label:'TOXINWERK'},
    {id:'archive_sign',type:'sign',x:39.8,y:34.5,label:'ARCHIV'},
    {id:'gate_sign',type:'sign',x:31.5,y:26.7,label:'ROTE KARTE + STROM'},
    {id:'mag_crate1',type:'crate',x:20.4,y:42.6},{id:'key_crate',type:'crate',x:6.5,y:15.7},
    {id:'toxic_lamp1',type:'lamp',x:3.5,y:21.5},{id:'toxic_lamp2',type:'lamp',x:18.3,y:31.6},
    {id:'slime_sign',type:'sign',x:12.5,y:32.3,label:'GIFTIG · STEG BENUTZEN'},
    {id:'archive_bag1',type:'crate',x:43.5,y:44.4},{id:'computer_bank1',type:'terminal',x:45.4,y:19.5,label:'ENERGIEKONTROLLE'},
    {id:'computer_bank2',type:'terminal',x:57.3,y:28.5,label:'REAKTOR 13'},
    {id:'archive_lamp',type:'lamp',x:44.5,y:39.2},{id:'yard_lamp',type:'lamp',x:57.3,y:9.8},
    {id:'napf_switch',type:'switch',x:SWITCH.x,y:SWITCH.y,label:'NAPFSTROM'},
    {id:'secret_panel',type:'secret',x:4.5,y:14.5,label:'VERSCHOBENES PANEEL'},
    {id:'boss_lamp_left',type:'lamp',x:24.6,y:8.5},{id:'boss_lamp_right',type:'lamp',x:40.4,y:8.5},
    {id:'exit_sign',type:'sign',x:31.5,y:4.2,label:'EXIT · FUTTER'},
    {id:'final_bowl',type:'bowl',x:BOWL.x,y:BOWL.y,label:'TEDS FUTTERNAPF'},
    {id:'bowl_terminal',type:'terminal',x:34.8,y:1.5,label:'HÖLLENBRUT GESTOPPT'}
  ];}
  /* SEARCH ANCHOR: TEDOOM_V4_EPISODE_GEOMETRY */
  function originalWing(level){
    const inferno=level===2,width=inferno?43:41,height=inferno?45:43,grid=value=>Array.from({length:height},()=>Array(width).fill(value));
    const map={width,height,tiles:grid(inferno?4:1),floorHeights:grid(0),ceilingHeights:grid(2.8),light:grid(inferno?.72:.78),sky:grid(false),explored:grid(false),hazards:[],zones:[]};
    const fill=(field,x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[field][j][i]=v;};
    const room=(x,y,w,h)=>fill('tiles',x,y,w,h,0),wall=(x,y,w,h)=>fill('tiles',x,y,w,h,inferno?4:1);
    const zone=(id,name,x,y,w,h,color)=>map.zones.push({id,name,x,y,w,h,color});
    const pool=(x,y,w,h,type)=>{map.hazards.push({id:type+'_'+map.hazards.length,type,x,y,w,h});fill('floorHeights',x,y,w,h,-.20);};
    let enemies,doors,pickups,barrels;let itemId=0;
    const item=(type,x,y,amount)=>({id:'item_'+(++itemId),type,x,y,amount,taken:false});
    const npc=(id,type,x,y,group)=>enemy(id,type,x,y,group);
    if(!inferno){
      room(15,35,11,6);room(18,30,5,6);room(14,25,13,7);room(13,28,1,1);room(4,24,9,9);room(4,17,3,8);room(5,9,8,10);
      room(12,10,4,3);room(14,11,2,12);room(15,23,1,2);room(1,10,3,5);room(4,13,1,1);
      room(27,28,1,1);room(28,24,10,10);room(35,17,3,8);room(28,9,10,10);room(27,10,2,13);room(26,21,3,3);room(26,24,1,1);
      room(30,3,8,5);room(32,7,3,4);room(19,23,3,3);room(20,22,1,1);room(18,19,5,3);room(19,16,3,4);room(17,4,9,13);room(20,3,1,1);room(18,1,6,2);
      wall(17,27,2,2);wall(23,28,1,2);wall(9,28,1,2);wall(9,15,1,2);wall(31,28,2,2);wall(31,14,1,2);wall(18,9,1,2);wall(24,9,1,2);
      fill('floorHeights',15,38,11,3,.24);fill('floorHeights',15,37,11,1,.12);
      fill('floorHeights',5,9,4,4,.36);fill('floorHeights',5,13,4,1,.24);fill('floorHeights',5,14,4,1,.12);fill('floorHeights',1,10,4,5,.24);
      fill('floorHeights',32,9,6,4,.36);fill('floorHeights',32,13,6,1,.24);fill('floorHeights',32,14,6,1,.12);fill('floorHeights',32,8,3,1,.24);fill('floorHeights',32,7,3,1,.12);
      pool(8,26,1,6,'slime');pool(10,26,3,6,'slime');
      fill('sky',30,3,8,5,true);fill('ceilingHeights',30,3,8,5,4.1);fill('light',30,3,8,5,.95);fill('ceilingHeights',17,4,9,13,3.5);fill('light',5,9,8,10,.58);
      zone('spawn','LIEFERHANGAR',15,34,11,8,'#bc8550');zone('toxic','ABFÜLLBECKEN',3,22,11,12,'#91ab48');zone('key','DOSENLAGER',1,8,15,14,'#bd9456');zone('east','PRESSWERK',27,23,12,12,'#b16b42');zone('computer','WERKSTEUERUNG',26,8,13,15,'#bf995a');zone('courtyard','KÜHLHOF',29,2,10,7,'#d4a070');zone('boss','ABFÜLLREAKTOR',16,4,11,19,'#c4784d');zone('bowl','WERKSAUSGANG',17,0,8,4,'#d7b278');zone('hub','FÖRDERKREUZ',13,23,15,11,'#ae8658');
      doors=[makeDoor('carrot_entry',13,28,'DOSENLAGER'),makeDoor('archive_entry',27,28,'PRESSWERK'),makeDoor('carrot_short',15,24,'RÜCKWEG','key'),makeDoor('archive_short',26,24,'RÜCKWEG','switch'),makeDoor('main_gate',20,22,'ABFÜLLREAKTOR','both'),makeDoor('bowl_gate',20,3,'WERKSAUSGANG','boss'),makeDoor('secret_panel',4,13,'VERSCHOBENES BLECH','',true)];
      enemies=[npc('f_hub_m','martin',18.5,31.5,'hub'),npc('f_hub_p','pinky',24.5,28.5,'hub'),npc('f_hub_d','diana',15.5,26.5,'hub'),
        npc('f_west_d','diana',7.5,29.5,'west'),npc('f_west_c','caco',10.5,27.5,'west'),npc('f_west_l','lara',11.5,30.5,'west'),npc('f_pipe_s','skull',5.5,20.5,'west'),
        npc('f_key_b','baron',11.5,11.5,'key'),npc('f_key_m','martin',6.5,16.5,'key'),npc('f_east_p','pinky',33.5,31.5,'east'),npc('f_east_m','martin',36.5,28.5,'east'),npc('f_east_l','lara',34.5,25.5,'east'),
        npc('f_control_b','baron',29.5,12.5,'control'),npc('f_control_s','skull',35.5,15.5,'control'),npc('f_yard_c','caco',35.5,4.5,'yard'),npc('f_yard_s','skull',30.5,5.5,'yard'),npc('f_ready_d','diana',19.5,20.5,'ready'),npc('turbo_lara','boss',20.5,7.5,'boss')];
      pickups=[item('health',19.5,38.5,30),item('mouse',20.5,35.5,45),item('fuel',21.5,35.5,35),item('armor',25.5,30.5,30),item('food',15.5,30.5,7),item('plasmaGun',12.5,28.5,55),item('health',5.5,30.5,30),item('energy',5.5,20.5,30),item('key',6.5,11.5,1),item('food',10.5,11.5,7),item('rocket',14.5,16.5,3),item('health',14.5,21.5,30),
        item('launcher',28.5,28.5,4),item('food',29.5,32.5,8),item('health',37.5,30.5,30),item('energy',36.5,20.5,35),item('armor',29.5,17.5,35),item('fuel',34.5,12.5,30),item('bfg',33.5,5.5,40),item('health',30.5,4.5,25),item('mouse',27.5,19.5,40),item('energy',21.5,20.5,60),item('health',18.5,15.5,30),item('rocket',24.5,14.5,3),item('health',2.5,10.5,35),item('energy',2.5,13.5,30),item('armor',1.5,13.5,35)];
      barrels=[[16.5,26.5],[11.5,25.5],[9.5,17.5],[35.5,31.5],[36.5,11.5],[23.5,14.5]];
    }else{
      room(3,36,9,7);room(7,33,4,4);room(7,30,23,6);room(12,25,18,11);room(11,28,1,1);room(3,24,8,8);room(4,18,3,7);room(3,10,9,10);
      room(11,11,3,3);room(12,12,2,12);room(13,24,1,1);room(1,5,3,4);room(4,8,1,1);room(5,8,1,3);
      room(30,31,1,1);room(31,26,9,10);room(36,19,3,8);room(31,10,9,11);room(29,12,4,3);room(29,14,2,10);room(29,24,1,1);
      room(21,23,1,3);room(18,20,7,3);room(19,19,5,2);room(15,6,13,14);room(11,6,3,3);room(14,7,1,1);room(29,6,3,3);room(28,7,1,1);room(21,5,1,1);room(19,2,6,3);
      wall(7,14,2,2);wall(9,26,1,2);wall(34,14,2,2);wall(35,28,1,2);wall(17,11,2,3);wall(24,11,2,3);
      fill('floorHeights',3,40,9,3,.24);fill('floorHeights',3,39,9,1,.12);fill('floorHeights',3,10,4,3,.36);fill('floorHeights',3,13,4,1,.24);fill('floorHeights',3,14,4,1,.12);
      fill('floorHeights',1,5,4,4,.12);fill('floorHeights',5,8,1,1,.12);fill('floorHeights',5,9,1,1,.24);fill('floorHeights',35,30,5,5,.36);fill('floorHeights',34,30,1,5,.24);fill('floorHeights',33,30,1,5,.12);
      pool(15,28,5,3,'lava');pool(23,28,3,3,'lava');pool(15,33,5,1,'lava');pool(23,33,3,1,'lava');pool(15,7,2,9,'lava');pool(26,7,2,9,'lava');
      fill('sky',12,25,18,11,true);fill('ceilingHeights',12,25,18,11,4.4);fill('sky',31,10,9,11,true);fill('ceilingHeights',31,10,9,11,4.3);fill('sky',15,6,13,14,true);fill('ceilingHeights',15,6,13,14,4.6);fill('light',3,10,9,10,.52);fill('light',15,6,13,14,.82);
      zone('spawn','ASCHEPORTAL',2,35,11,9,'#c77c4c');zone('west','KNOCHENGANG',2,21,10,13,'#b07551');zone('key','DOSENKRYPTA',1,4,13,17,'#a57c63');zone('east','BEUTELSCHMIEDE',30,25,11,12,'#c3693c');zone('temple','GLUTALTAR',28,9,13,16,'#c2854c');zone('boss','DOSENTHRON',14,5,15,18,'#db7544');zone('bowl','LETZTER FUTTERNAPF',18,1,8,5,'#d7ad73');zone('hub','LAVAHOF',7,24,24,12,'#c87d48');
      doors=[makeDoor('carrot_entry',11,28,'DOSENKRYPTA'),makeDoor('archive_entry',30,31,'BEUTELSCHMIEDE'),makeDoor('carrot_short',13,24,'RÜCKWEG','key'),makeDoor('archive_short',29,24,'RÜCKWEG','switch'),makeDoor('main_gate',21,23,'DOSENTHRON','both'),makeDoor('bowl_gate',21,5,'LETZTER FUTTERNAPF','boss'),makeDoor('secret_panel',4,8,'LOSE STEINPLATTE','',true),makeDoor('boss_left',14,7,'THRONSCHOTT','add_left'),makeDoor('boss_right',28,7,'THRONSCHOTT','add_right')];
      enemies=[npc('i_entry_m','martin',9.5,34.5,'hub'),npc('i_hub_p','pinky',18.5,34.5,'hub'),npc('i_hub_c','caco',25.5,28.5,'hub'),npc('i_west_l','lara',8.5,28.5,'west'),npc('i_west_s','skull',4.5,25.5,'west'),
        npc('i_key_b','baron',10.5,12.5,'key'),npc('i_key_d','diana',5.5,17.5,'key'),npc('i_east_p','pinky',37.5,33.5,'east'),npc('i_east_m','martin',38.5,28.5,'east'),npc('i_east_s','skull',32.5,27.5,'east'),
        npc('i_temple_b','baron',32.5,11.5,'temple'),npc('i_temple_c','caco',37.5,18.5,'temple'),npc('i_temple_d','diana',38.5,12.5,'temple'),npc('i_ready_l','lara',19.5,21.5,'ready'),npc('i_ready_m','martin',23.5,21.5,'ready'),
        npc('i_west_return','skull',12.5,20.5,'key'),npc('i_east_return','diana',29.5,19.5,'temple'),npc('turbo_lara','boss',21.5,9.5,'boss')];
      pickups=[item('health',6.5,39.5,30),item('mouse',8.5,37.5,45),item('fuel',8.5,34.5,35),item('gatling',13.5,32.5,40),item('armor',28.5,34.5,35),item('energy',13.5,27.5,35),item('health',4.5,29.5,35),item('food',5.5,22.5,8),item('key',4.5,12.5,1),item('bfg',10.5,11.5,40),item('rocket',12.5,17.5,3),item('health',12.5,22.5,30),
        item('food',32.5,33.5,8),item('health',38.5,33.5,30),item('energy',37.5,23.5,40),item('fuel',38.5,17.5,30),item('armor',32.5,18.5,35),item('energy',37.5,11.5,30),item('mouse',29.5,21.5,35),item('energy',21.5,21.5,60),item('health',16.5,17.5,30),item('rocket',26.5,17.5,3),item('food',21.5,6.5,8),item('health',2.5,5.5,40),item('armor',1.5,7.5,40),item('energy',2.5,7.5,40)];
      barrels=[[10.5,32.5],[7.5,25.5],[10.5,18.5],[32.5,30.5],[37.5,14.5],[19.5,17.5],[23.5,17.5]];
    }
    const layout=LAYOUTS[level],decor=[{id:'start_sign',type:'sign',x:layout.spawn.x,y:layout.spawn.y-2,label:LEVELS.find(m=>m.legacy===level).name},{id:'napf_switch',type:'switch',...layout.switch,label:layout.switchLabel},{id:'final_bowl',type:'bowl',...layout.bowl,label:'TEDS FUTTERNAPF'}];
    for(const d of doors){if(d.hidden)decor.push({id:'secret_panel',type:'secret',x:d.x+.5,y:d.y+.5,label:d.label});else if(d.id==='main_gate')decor.push({id:'gate_sign',type:'sign',x:d.x+.5,y:d.y+1.7,label:MISSIONS[level].sign});}
    for(const z of map.zones)if(['toxic','computer','temple','east'].includes(z.id))decor.push({id:'lamp_'+z.id,type:'lamp',x:z.x+1.5,y:z.y+1.5});
    barrels=barrels.map(([x,y],i)=>({id:'barrel_'+i,type:'barrel',x,y,hp:24,maxHp:24,radius:.28,exploded:false,deadTime:0}));
    return{map,doors,enemies,pickups,barrels,decor,totalEnemies:enemies.length+layout.returnEnemies.length+layout.bossAdds.length};
  }
  function legacy(level){
    const data=level===0?{map:hangarMap(),doors:makeDoors(),enemies:initialEnemies(),pickups:makePickups(),barrels:makeBarrels(),decor:makeDecor()}:originalWing(level);
    return {...data,layout:clone(LAYOUTS[level])};
  }
  const {build,labels}=globalThis.TedoomMaps({enemy,makeDoor,legacy,ENEMY,skills});
  const levelData=(i,difficulty='normal')=>build(LEVELS[i],difficulty);
  const makeMap=(level=0)=>levelData(level).map;

  const segmentBody=(ax,ay,az,bx,by,bz,cx,cy,r,zMin,zMax)=>{
    const dx=bx-ax,dy=by-ay,dz=bz-az,fx=ax-cx,fy=ay-cy,a=dx*dx+dy*dy,c=fx*fx+fy*fy-r*r;let lo=0,hi=1;
    if(a<1e-12){if(c>0)return null;}else{
      const b=2*(fx*dx+fy*dy),disc=b*b-4*a*c;if(disc<0)return null;
      lo=Math.max(lo,(-b-Math.sqrt(disc))/(2*a));hi=Math.min(hi,(-b+Math.sqrt(disc))/(2*a));
    }
    if(Math.abs(dz)<1e-12){if(az<zMin||az>zMax)return null;}else{
      const t1=(zMin-az)/dz,t2=(zMax-az)/dz;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));
    }return lo<=hi&&lo>=0&&lo<=1?lo:null;
  };

  if(typeof module!=='undefined'&&module.exports)require('./modes.js');
  const modes=globalThis.TedoomModes(enemy);
  class TedoomModel{
    constructor(options={}){
      this.difficulty=Object.hasOwn(skills,options.difficulty)?options.difficulty:'normal';
      this.skill=skills[this.difficulty];this.seed=(Number.isInteger(options.seed)?options.seed:314159)>>>0;
      this._rng=this.seed||1;this._seq=0;this._events=[];this._checkpoint=null;this._flows=new Map();this._flowAge=1;
      this._revealTimer=0;this._useHeld=false;this._finishHeld=false;
      const entry=modes.entry(options.mode);
      const i=entry?indexOf(entry):typeof options.level==='string'?indexOf(options.level):options.level;
      const level=Number.isInteger(i)&&LEVELS[i]?i:0,meta=LEVELS[level];
      const data=options.mode==='survival'?modes.ashenRing():levelData(level,this.difficulty),{map,pickups,layout}=data;
      const sidearm=options.pistol||meta.episode===1,ep=meta.episode;
      this.state={version:5,levelId:meta.id,levelIndex:level,levelName:meta.name,theme:meta.theme,
        bossName:meta.bossName||BOSSES[meta.boss]?.name||'',campaign:{start:meta.id,completed:[],pistol:!!options.pistol},
        next:meta.next,finisher:null,phase:'playing',time:0,difficulty:this.difficulty,seed:this.seed,
        player:{...layout.spawn,z:0,hp:100,armor:sidearm?0:ep*10,weapon:sidearm?2:3,
          ammo:{mouse:sidearm?50:90,food:sidearm?0:12,rocket:sidearm?0:4,energy:sidearm?0:70,fuel:sidearm?0:40},
          owned:sidearm?[1,2]:meta.legacy===1?[1,2,3,5,8]:meta.legacy===2?[1,2,3,4,6,8]:[1,2,3],
          unlimited:!!options.unlimited,onPad:false,pack:false,suit:0,visor:0,invisible:0,god:0,berserk:false,padLock:0,
          hurt:0,heal:0,fireAnim:0,lastShotTime:null,weaponCooldown:0,firing:0,chargeTime:0,chargeWeapon:0,chargeAimAssist:false,sawActive:0,sawHit:0,
          slow:0,invulnerable:0,hitAngle:0,face:'normal',faceTime:0,moving:0,walkDistance:0,vx:0,vy:0,coastTime:0,inSlime:false,hazardClock:0},
        map,layout,enemies:data.enemies,projectiles:[],pickups,barrels:data.barrels,doors:data.doors,decor:data.decor,
        objectives:{key:false,blue:false,yellow:false,switch:false,plate:false,leader:false,boss:false,secret:false,relays:[],found:[],stage:''},
        stats:{kills:0,totalEnemies:data.totalEnemies,items:0,totalItems:pickups.length,shots:0,hits:0,secrets:0,totalSecrets:data.doors.filter(d=>d.hidden).length,finishers:0},
        checkpoint:null,checkpointTier:0,bossActive:false,bossAdds:0,returnEncounter:false,
        roomId:'spawn',roomName:meta.name,damageTaken:0,hazardWarned:false};
      const s=this.state;this._indexDoors();s.player.z=this.floorAt(layout.spawn.x,layout.spawn.y);
      for(const e of s.enemies){
        if(e.type==='boss'){
          const b=bossOf(s);Object.assign(e,{face:b.face,appearance:b.appearance,bossForm:b.variant,label:s.bossName});
          if(meta.id==='E4M8')e.crowned=true;
        }
        this._syncAltitude(e,0,true);
      }
      this._refreshObjectives();
      if(entry)modes.start(this,options.mode);
      this._explore();this._saveCheckpoint(0,meta.name+' · START');
      this._events=[];
    }
    layout(){return this.state.layout;}
    nextMission(){
      const s=this.state;
      if(s.phase!=='won'||indexOf(s.next)<0||s.campaign.completed.some(entry=>entry.id===s.levelId))return false;
      const campaign=clone(s.campaign),old=s.player;
      campaign.completed.push({id:s.levelId,time:s.time,stats:clone(s.stats)});
      const next=new TedoomModel({level:s.next,difficulty:this.difficulty,seed:this.seed,pistol:campaign.pistol,unlimited:old.unlimited});
      if(!campaign.pistol)for(const k of ['owned','weapon','hp','armor','ammo','pack'])next.state.player[k]=clone(old[k]);
      next.state.campaign=campaign;next._saveCheckpoint(0,next.state.levelName+' · START');
      return next;
    }
    advanceLevel(){
      const next=this.nextMission();if(!next)return false;
      Object.assign(this,next);this.emit('levelStart',{levelIndex:this.state.levelIndex,theme:this.state.theme,message:this.state.levelName});return true;
    }
    random(){this._rng=(Math.imul(this._rng,1664525)+1013904223)>>>0;return this._rng/4294967296;}
    emit(type,extra={}){this._events.push({type,...extra});}
    consumeEvents(){const events=this._events;this._events=[];return events;}
    _indexDoors(){
      const {map,doors}=this.state;
      this._doorCells=new Array(map.width*map.height);
      for(const d of doors)this._doorCells[d.y*map.width+d.x]=d;
    }
    doorAt(x,y){return this._doorCells[y*this.state.map.width+x];}
    floorAt(x,y){return this.state.map.floorHeights[Math.floor(y)]?.[Math.floor(x)]??0;}
    ceilingAt(x,y){return this.state.map.ceilingHeights[Math.floor(y)]?.[Math.floor(x)]??2.6;}
    _syncAltitude(e,dt,initial=false){
      const floor=this.floorAt(e.x,e.y);if(!e.flying){e.z=floor;return;}const spec=ENEMY[e.type];
      if(e.hp<=0){e.z=Math.max(floor,e.z-2.8*dt);return;}
      if(e.state==='attack'&&e.attackKind==='charge')return;
      const target=Math.max(floor+.12,Math.min(floor+spec.hover+Math.sin(this.state.time*2.1+e.hoverPhase)*.12,this.ceilingAt(e.x,e.y)-spec.height-.08));
      e.z=initial?target:e.z+(target-e.z)*(1-Math.exp(-7*dt));
    }
    _bodyHeight(actor){return actor===this.state.player?1.35:actor.type==='barrel'?.82:actor.height||ENEMY[actor.type].height;}
    _bodyBottom(actor,x=actor.x,y=actor.y){return actor.flying||actor.type==='cat'&&actor.state==='attack'?actor.z:this.floorAt(x,y);}
    _aimZ(actor){return this._bodyBottom(actor)+(actor.type==='barrel'?.45:ENEMY[actor.type].aimHeight);}
    hazardAt(x,y){return this.state.map.hazards.find(h=>x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h)||null;}
    isSolid(x,y){const m=this.state.map;if(x<0||y<0||x>=m.width||y>=m.height||m.tiles[y][x]!==0)return true;const d=this.doorAt(x,y);return!!d&&d.open<.85;}
    isWalkable(x,y,radius=.22){
      if(!Number.isFinite(x)||!Number.isFinite(y))return false;
      for(let ty=Math.floor(y-radius);ty<=Math.floor(y+radius);ty++)for(let tx=Math.floor(x-radius);tx<=Math.floor(x+radius);tx++){
        if(!this.isSolid(tx,ty)&&this.ceilingAt(tx,ty)-this.floorAt(tx,ty)>=1.35)continue;const dx=x-clamp(x,tx,tx+1),dy=y-clamp(y,ty,ty+1);if(dx*dx+dy*dy<radius*radius+.00001)return false;
      }return true;
    }
    canStep(x1,y1,x2,y2){return this.floorAt(x2,y2)-this.floorAt(x1,y1)<=MAX_STEP+.00001;}
    /* SEARCH ANCHOR: TEDOOM_RAY_COLLISION */
    // The slab fills its entire grid cell. Both the raycaster and combat use
    // this open interval, independently of the clearance needed to walk.
    static doorOpening(door,floor,ceiling){
      const gap=(ceiling-floor)*clamp(finite(door.open),0,1);
      return door.sunken?{low:ceiling-gap,high:ceiling}:{low:floor,high:floor+gap};
    }
    // Clip the segment to each crossed row, then to the cells in that strip.
    // A projectile also touches adjacent cells. At a corner, refine the
    // expanded bounds against the round footprint instead of a square.
    _gridHit(x,y,z,x2,y2,z2,radius=0,ignoreEndCell=null){
      const map=this.state.map,dx=x2-x,dy=y2-y,dz=z2-z;
      if(x<0||x>=map.width||y<0||y>=map.height)return {type:'wall',t:0,x:Math.floor(x),y:Math.floor(y),side:0};
      const minX=Math.max(-1,Math.floor(Math.min(x,x2)-radius)),maxX=Math.min(map.width,Math.floor(Math.max(x,x2)+radius));
      const minY=Math.max(-1,Math.floor(Math.min(y,y2)-radius)),maxY=Math.min(map.height,Math.floor(Math.max(y,y2)+radius));
      let first=null;
      for(let ty=minY;ty<=maxY;ty++){
        const y0=dy?(ty-radius-y)/dy:0,y1=dy?(ty+1+radius-y)/dy:1;
        const start=Math.max(0,Math.min(y0,y1)),end=Math.min(1,Math.max(y0,y1));
        const ax=x+dx*start,bx=x+dx*end;
        // Include both cells at an internal corner. Never look past an endpoint.
        const left=Math.max(minX,Math.floor(Math.min(ax,bx)-radius-1e-10));
        const right=Math.min(maxX,Math.floor(Math.max(ax,bx)+radius+1e-10));
        for(let tx=left;tx<=right;tx++){
          const x0=dx?(tx-radius-x)/dx:0,x1=dx?(tx+1+radius-x)/dx:1;
          let enter=Math.max(start,Math.min(x0,x1)),exit=Math.min(end,Math.max(x0,x1));
          if(enter>exit+1e-10||first&&enter>=first.t)continue;
          if(z===null){
            if(this.isSolid(tx,ty)&&!(ignoreEndCell&&tx===ignoreEndCell.x&&ty===ignoreEndCell.y))
              first={type:'wall',t:enter,x:tx,y:ty,side:enter>start?0:1};
            continue;
          }
          if(radius>0){
            const px=x+dx*enter,py=y+dy*enter,cx=clamp(px,tx,tx+1),cy=clamp(py,ty,ty+1);
            if(px!==cx&&py!==cy){
              const t=segmentBody(x,y,0,x2,y2,0,cx,cy,radius,0,0);
              if(t===null||t>exit)continue;
              enter=t;
            }
            const qx=x+dx*exit,qy=y+dy*exit,ex=clamp(qx,tx,tx+1),ey=clamp(qy,ty,ty+1);
            if(qx!==ex&&qy!==ey){
              const t=segmentBody(x2,y2,0,x,y,0,ex,ey,radius,0,0);
              if(t===null||1-t<enter)continue;
              exit=1-t;
            }
            if(first&&enter>=first.t)continue;
          }
          if(map.tiles[ty]?.[tx]!==0){first={type:'wall',t:enter,x:tx,y:ty,side:enter>start?0:1};continue;}
          let low=map.floorHeights[ty][tx],high=map.ceilingHeights[ty][tx];
          const door=this.doorAt(tx,ty);
          if(door)({low,high}=TedoomModel.doorOpening(door,low,high));
          low+=radius;high-=radius;
          // Entry may clear the slab while the far edge catches a rising shot.
          const a=z+dz*enter,b=z+dz*exit;
          if(low>=high||a<low||a>high)first={type:'sector',t:enter};
          else if(b<low||b>high){
            const t=((dz<0?low:high)-z)/dz;
            if(!first||t<first.t)first={type:'sector',t};
          }
        }
      }
      return first;
    }
    trace(x,y,angle,maxDistance=40,ignoreEndCell=null){
      const ex=x+Math.cos(angle)*maxDistance,ey=y+Math.sin(angle)*maxDistance;
      const hit=this._gridHit(x,y,null,ex,ey,null,0,ignoreEndCell);
      return hit?{distance:hit.t*maxDistance,x:hit.x,y:hit.y,side:hit.side}:
        {distance:maxDistance,x:Math.floor(ex),y:Math.floor(ey),side:0,clear:true};
    }
    lineClear(x1,y1,x2,y2,ignoreEnd=false){
      return !this._gridHit(x1,y1,null,x2,y2,null,0,ignoreEnd?{x:Math.floor(x2),y:Math.floor(y2)}:null);
    }
    _verticalClear(x1,y1,z1,x2,y2,z2,radius=0){
      return !this._gridHit(x1,y1,z1,x2,y2,z2,radius);
    }
    _overlapHeight(a,b,x=a.x,y=a.y){const az=this._bodyBottom(a,x,y),bz=this._bodyBottom(b);return az<this._bodyHeight(b)+bz-.02&&bz<this._bodyHeight(a)+az-.02;}
    _blockedByActor(x,y,radius,ignore=null){
      const actor=ignore||this.state.player;
      // Most actors are nowhere near the proposed step. Only sample sector
      // elevations when the two footprints actually overlap.
      for(const e of this.state.enemies){
        if(e===ignore||e.hp<=0)continue;
        const dx=e.x-x,dy=e.y-y,r=e.radius+radius-.035;
        if(dx*dx+dy*dy<r*r&&this._overlapHeight(actor,e,x,y))return true;
      }
      for(const b of this.state.barrels){
        if(b.hp<=0)continue;
        const dx=b.x-x,dy=b.y-y,r=b.radius+radius-.025;
        if(dx*dx+dy*dy<r*r&&this._overlapHeight(actor,b,x,y))return true;
      }
      return false;
    }
    _move(actor,dx,dy,radius,actorCollision=true){
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.1));let moved=0,blockedX=false,blockedY=false;const player=this.state.player;
      for(let i=0;i<n;i++){
        const sx=dx/n,sy=dy/n,ox=actor.x,oy=actor.y;
        const allowed=(x,y)=>this.isWalkable(x,y,radius)&&(actor.flying||this.canStep(actor.x,actor.y,x,y))&&(!actorCollision||!this._blockedByActor(x,y,radius,actor))&&(actor===player||actor.state==='attack'||!this._overlapHeight(actor,player,x,y)||Math.hypot(x-player.x,y-player.y)>radius+.24);
        if(allowed(actor.x+sx,actor.y))actor.x+=sx;else if(sx)blockedX=true;
        if(allowed(actor.x,actor.y+sy))actor.y+=sy;else if(sy)blockedY=true;
        moved+=Math.hypot(actor.x-ox,actor.y-oy);
      }if(!actor.flying)actor.z=this.floorAt(actor.x,actor.y);if(actor===player){if(blockedX)actor.vx=0;if(blockedY)actor.vy=0;}return moved;
    }
    releaseFire(){const p=this.state.player;p.firing=0;p.sawActive=0;}
    resetMotion(){const p=this.state.player;p.vx=0;p.vy=0;p.moving=0;p.coastTime=0;p.sawHit=0;this.releaseFire();}
    /* SEARCH ANCHOR: TEDOOM_CLASSIC_MOMENTUM */
    _movePlayer(dt,input){
      const p=this.state.player,forward=clamp(finite(input.forward),-1,1),strafe=clamp(finite(input.strafe),-1,1);
      const active=Math.abs(forward)+Math.abs(strafe)>.001,speed=(input.run?4.5:3.2)*(p.slow>0?.68:1),side=input.run?.8:.96;
      // Independent axes deliberately preserve classic strafe-running's diagonal speed bonus.
      const tx=(Math.cos(p.angle)*forward-Math.sin(p.angle)*strafe*side)*speed;
      const ty=(Math.sin(p.angle)*forward+Math.cos(p.angle)*strafe*side)*speed;
      const oldCoast=p.coastTime;p.coastTime=active?0:Math.min(COAST_DURATION,oldCoast+dt);
      const motionDt=active?dt:Math.max(0,Math.min(dt,COAST_DURATION-oldCoast)),drag=MOTION_DRAG*(active?1:3.2),decay=Math.exp(-drag*motionDt);
      const targetX=active?tx:0,targetY=active?ty:0,oldX=p.vx,oldY=p.vy;
      const dx=targetX*motionDt+(oldX-targetX)*(1-decay)/drag,dy=targetY*motionDt+(oldY-targetY)*(1-decay)/drag;
      p.vx=targetX+(oldX-targetX)*decay;p.vy=targetY+(oldY-targetY)*decay;
      if(!active&&(p.coastTime>=COAST_DURATION||Math.hypot(p.vx,p.vy)<.025)){p.vx=0;p.vy=0;}
      const moved=this._move(p,dx,dy,.22,true);p.walkDistance+=moved;p.moving=moved/dt;
    }
    selectWeapon(slot){const p=this.state.player;if(this.state.phase!=='playing'||this.state.finisher||!p.owned.includes(slot)||!WEAPONS[slot]||(p.chargeTime>0&&slot!==p.chargeWeapon))return false;if(p.weapon!==slot){this.releaseFire();p.weapon=slot;p.weaponCooldown=Math.max(p.weaponCooldown,.28);p.fireAnim=0;p.lastShotTime=null;p.sawHit=0;}return true;}
    _firstImpact(ax,ay,az,bx,by,bz,radius,source=null){
      const {player,enemies,barrels}=this.state;
      let hit=this._gridHit(ax,ay,az,bx,by,bz,radius);
      const left=Math.min(ax,bx),right=Math.max(ax,bx),top=Math.min(ay,by),bottom=Math.max(ay,by);
      const test=target=>{
        if(target.hp<=0||target.id===source)return;
        const r=radius+(target===player?.22:target.radius);
        if(target.x<left-r||target.x>right+r||target.y<top-r||target.y>bottom+r)return;
        const base=this._bodyBottom(target);
        const t=segmentBody(ax,ay,az,bx,by,bz,target.x,target.y,r,base-radius,base+this._bodyHeight(target)+radius);
        if(t!==null&&(!hit||t<hit.t))hit={type:target===player?'player':target.type,target,t};
      };
      if(source!==null)test(player);
      for(const e of enemies)test(e);
      for(const b of barrels)test(b);
      return hit;
    }
    _aimShot(angle,range,assist,radius=0){
      const {player:p,enemies,barrels}=this.state,z=p.z+.78,dx=Math.cos(angle),dy=Math.sin(angle);
      let best=Infinity,heading=angle,slope=0;
      for(const e of enemies.concat(barrels)){
        if(e.hp<=0)continue;
        const ex=e.x-p.x,ey=e.y-p.y,along=ex*dx+ey*dy,cross=ey*dx-ex*dy,r=e.radius+radius;
        if(along<0||along-r>Math.min(range,best)||Math.abs(cross)>r+Math.min(.24,along*assist))continue;
        // Assist steers the actual ray just inside the target. Never enlarge
        // a hitbox across a corner or test a different line from the shot.
        let a=angle;
        if(Math.abs(cross)>r)a=Math.atan2(ey,ex)-Math.sign(cross)*Math.asin((r-.001)/Math.hypot(ex,ey));
        const ux=Math.cos(a),uy=Math.sin(a),distance=ex*ux+ey*uy,bottom=this._bodyBottom(e),height=this._bodyHeight(e);
        // Keep the normal aim point. An exposed upper torso is a second
        // option above low cover, including a partially sunken door.
        for(const aimZ of [this._aimZ(e),bottom+height*.76]){
          const pitch=(aimZ-z)/Math.max(.3,distance);
          const t=segmentBody(p.x,p.y,z,p.x+ux*range,p.y+uy*range,z+pitch*range,e.x,e.y,r,bottom-radius,bottom+height+radius);
          if(t===null||t*range>=best)continue;
          const d=t*range;
          if(!this._verticalClear(p.x,p.y,z,p.x+ux*d,p.y+uy*d,z+pitch*d,radius))continue;
          heading=a;slope=pitch;best=d;break;
        }
      }
      return {heading,slope};
    }
    // Props shatter without absorbing combat damage or blocking a mission trigger.
    _breakProp(d){
      if(d.broken)return;
      d.broken=true;
      this.emit('shatter',{x:d.x,y:d.y,z:this.floorAt(d.x,d.y)+(d.type==='lamp'?1.5:.62),
        surface:d.type==='lamp'?'glass':d.type==='crate'||d.type==='carrotcrate'?'wood':d.type==='ice'?'glass':'stone'});
    }
    _breakables(){
      const s=this.state;
      if(this._decorSource!==s.decor){
        this._decorSource=s.decor;
        this._fragile=s.decor.filter(d=>!d.monument&&['lamp','crate','carrotcrate','ice','skullpile'].includes(d.type));
      }
      return this._fragile;
    }
    _breakAlong(ax,ay,az,bx,by,bz){
      for(const d of this._breakables()){
        if(d.broken)continue;
        const bottom=this.floorAt(d.x,d.y),lamp=d.type==='lamp';
        if(segmentBody(ax,ay,az,bx,by,bz,d.x,d.y,lamp?.16:.36,bottom,bottom+(lamp?1.76:.9))!==null)
          this._breakProp(d);
      }
    }
    _shotTarget(angle,range,assist=0,pellet=null){
      const p=this.state.player,z=p.z+.78,{heading,slope}=this._aimShot(angle,range,assist);
      const dx=Math.cos(heading),dy=Math.sin(heading);
      const hit=this._firstImpact(p.x,p.y,z,p.x+dx*range,p.y+dy*range,z+slope*range,0);
      if(pellet!==null){
        const dist=(hit?.t??1)*range,x=p.x+dx*dist,y=p.y+dy*dist;
        this._breakAlong(p.x,p.y,z,x,y,z+slope*dist);
        if(hit&&!hit.target&&dist>.12&&p.weapon!==1){
          const mat=this.state.map.tiles[hit.y]?.[hit.x];
          // Vary the vertical impact within the struck face without changing auto-aim.
          const lift=pellet===0?0:Math.sin(pellet*317+p.lastShotTime*23)*Math.min(.46,dist*.049);
          this.emit('spark',{x:x-dx*.025,y:y-dy*.025,z:z+slope*dist+lift,
            wall:hit.type==='wall',axis:hit.side,surface:mat===5?'wood':mat===1||mat===6?'stone':'metal'});
        }
      }
      return hit?.target||null;
    }
    _recordShot(slot){
      const s=this.state,p=s.player;
      p.lastShotTime=s.time;p.fireAnim=WEAPONS[slot].animation;s.stats.shots++;
    }
    _fire(aimAssist=false,overrun=null){
      const p=this.state.player,spec=WEAPONS[p.weapon];if(this.state.finisher||p.weaponCooldown>1e-7||p.chargeTime>0)return;
      const cost=p.weapon===8&&p.unlimited?0:spec.cost||1;if(spec.pool&&p.ammo[spec.pool]<cost){this.releaseFire();p.weaponCooldown=.38;p.face='empty';p.faceTime=.65;this.emit('empty',{weapon:p.weapon,cost});return;}
      if(spec.pool)p.ammo[spec.pool]-=cost;
      // Only step supplies a held trigger. A direct shot or an exhausted pool ends the sequence.
      p.firing=overrun!==null&&(!spec.pool||p.ammo[spec.pool]>=cost)?p.weapon:0;
      p.weaponCooldown=spec.interval-(overrun??0);
      if(p.weapon===7){p.chargeTime=spec.charge;p.chargeWeapon=7;p.chargeAimAssist=aimAssist;p.fireAnim=0;this.emit('bfgCharge',{x:p.x,y:p.y,z:p.z+.78,weapon:7,duration:spec.charge});return;}
      this._recordShot(p.weapon);if(p.weapon===8)p.sawActive=.16;
      if(p.face!=='hurt'&&p.face!=='heal'){p.face='fire';p.faceTime=.22;}
      if(p.weapon===4||p.weapon===6){
        this._launchPlayerProjectile(p.weapon,aimAssist);return;
      }
      const hits=new Map(),pellets=p.weapon===9?Array.from({length:20},(_,i)=>(i-9.5)*.024):p.weapon===3?[-.14,-.105,-.07,-.035,0,.035,.07,.105,.14]:[0];
      for(const spread of pellets){
        const target=this._shotTarget(p.angle+spread,spec.range,p.weapon===1||p.weapon===8?.08:(aimAssist?.04:.006),spread);if(!target)continue;
        const distance=Math.hypot(target.x-p.x,target.y-p.y);let damage=spec.damage*(p.weapon===1&&p.berserk?4:1);
        if(p.weapon===3||p.weapon===9)damage*=clamp(1-distance/25,.46,1);if(target.type==='boss'&&target.state==='recover')damage*=1.2;
        hits.set(target,(hits.get(target)||0)+damage);
      }
      this.emit(p.weapon===1?'melee':'shot',{x:p.x,y:p.y,z:p.z+.78,weapon:p.weapon,hit:hits.size>0});if(hits.size)this.state.stats.hits++;
      if(p.weapon===8&&hits.size){p.sawHit=.085;this.emit('sawHit',{x:p.x,y:p.y,z:p.z+.78,weapon:8});}
      for(const [target,damage]of hits){
        if(target.type==='barrel'){this._damageBarrel(target,damage);continue;}
        this._damageEnemy(target,damage,false,p.weapon);
        if(target.type==='boss'&&this.state.bossActive&&LEVELS[this.state.levelIndex].counter==='pistol'&&
           p.weapon===2&&pistolWindow(target)){
          target.state='recover';target.timer=1.6;target.attackProgress=0;target.attackCooldown=ENEMY.boss.cooldown;
          this.emit('notice',{message:'LADEHEMMUNG · LARA IST OFFEN!'});
        }
      }
    }
    _launchPlayerProjectile(slot,aimAssist=false){
      const p=this.state.player,spec=WEAPONS[slot],type=slot===4?'rocket':slot===6?'plasma':'bfg',speed=slot===4?10.5:slot===6?15:9;
      const radius=slot===7?.22:slot===6?.10:.12,z=p.z+.78;
      const {heading,slope}=this._aimShot(p.angle,spec.range,aimAssist?.04:.012,radius);
      this.state.projectiles.push({id:'p'+(++this._seq),type,owner:'player',x:p.x,y:p.y,z,vx:Math.cos(heading)*speed,vy:Math.sin(heading)*speed,vz:slope*speed,radius,life:slot===6?2.2:4,damage:spec.damage,blastRadius:slot===7?4:slot===4?2.8:0,slow:0});
      this.emit('shot',{x:p.x,y:p.y,z,weapon:slot,hit:false});if(slot===4)this.emit('rocket',{x:p.x,y:p.y,z,weapon:4});
    }
    _updateCharge(dt){
      const p=this.state.player;if(p.chargeTime<=0)return;p.chargeTime=Math.max(0,p.chargeTime-dt);
      if(p.chargeTime<=1e-7){const assist=p.chargeAimAssist;p.chargeTime=0;p.chargeWeapon=0;p.chargeAimAssist=false;this._recordShot(7);p.face='fire';p.faceTime=.35;this._launchPlayerProjectile(7,assist);}
    }
    _damageEnemy(e,amount,finisherImpact=false,weapon=0){
      if(e.hp<=0||(e.type==='boss'&&e.finisherReady&&!finisherImpact))return;
      if(e.frozen)return;
      if(e.type==='boss'&&!finisherImpact){
        const s=this.state;
        if(!s.bossActive)return;
        if(s.barrels.some(b=>b.core&&b.hp>0)){amount*=.18;amount=Math.min(amount,Math.max(0,e.hp-e.maxHp*.34));}
      }
      const bossProfile=bossOf(this.state);e.hp=Math.max(0,e.hp-amount);e.hit=.17;e.active=true;this.emit('hit',{x:e.x,y:e.y,z:this._aimZ(e),value:amount,enemyType:e.type});
      if(e.type==='boss'&&e.hp<=0&&!finisherImpact){e.hp=1;e.finisherReady=true;e.state='exhausted';e.timer=0;e.attackProgress=0;e.attackCooldown=9999;this.emit('bossExhausted',{x:e.x,y:e.y,z:this._aimZ(e),bossName:bossProfile.name,variant:bossProfile.variant,message:bossProfile.name+' ERSCHÖPFT · F/E: FINALE'});this._refreshObjectives();return;}
      if(e.hp<=0){
        // Use the actual impact, even if Ted switched weapons during flight.
        e.deathWeapon=finisherImpact?1:weapon;
        e.state='dead';e.finisherReady=false;e.deadTime=0;e.timer=0;if(!e.counted){this.state.stats.kills++;e.counted=true;}this.emit('enemyDeath',{x:e.x,y:e.y,z:this._aimZ(e),enemyType:e.type,finisher:finisherImpact,bossName:e.type==='boss'?bossProfile.name:undefined,variant:e.type==='boss'?bossProfile.variant:undefined});
        if(!e.dropped&&(e.type==='martin'||e.type==='lara'||e.type==='gunner'&&this.random()<.55)){
          e.dropped=true;
          const type=e.type==='martin'?'mouse':'food';this.state.pickups.push({id:'drop_'+e.id,type,x:e.x,y:e.y,amount:type==='mouse'?5:2,taken:false,dropped:true});
        }
        const player=this.state.player;player.face=e.type==='boss'?'win':'grin';player.faceTime=e.type==='boss'?3:.48;
        if(e.leader){this.state.objectives.leader=true;this._refreshObjectives();this.emit('notice',{message:e.label+' BESIEGT'});}
        if(e.type==='boss'){
          if(LEVELS[this.state.levelIndex].arena)this.state.collapse=3.6;
          this.state.objectives.boss=true;this.state.bossActive=false;this.emit('bossDead',{x:e.x,y:e.y,z:this._aimZ(e),bossName:bossProfile.name,variant:bossProfile.variant,finisher:finisherImpact,message:this.state.arena?this.state.bossName+' BESIEGT':bossProfile.ending});this._refreshObjectives();}
      }else if(e.type!=='boss'&&!e.staggerUsed&&e.hp<=e.maxHp*(e.type==='skull'?.5:.35)){
        e.staggerUsed=true;e.staggerTime=STAGGER_DURATION;e.state='stagger';e.timer=STAGGER_DURATION;e.attackProgress=0;this.emit('stagger',{x:e.x,y:e.y,z:this._aimZ(e),enemyType:e.type,duration:STAGGER_DURATION});
      }else if(e.type!=='boss'&&e.state!=='stagger'&&e.painCooldown<=0&&this.random()<(e.type==='baron'?.16:.34)){
        e.state='hurt';e.timer=.16;e.painCooldown=.8;e.attackCooldown=Math.max(.28,e.attackCooldown);e.attackProgress=0;
      }
    }
    /* SEARCH ANCHOR: TEDOOM_V4_FINISHER */
    finisherTarget(){
      const s=this.state,p=s.player;if(s.phase!=='playing'||s.finisher||p.chargeTime>0)return null;let target=null,best=2.25;
      for(const e of s.enemies){
        const boss=e.type==='boss';if(e.hp<=0||(boss?!e.finisherReady:e.state!=='stagger'||e.staggerTime<=0))continue;const d=Math.hypot(e.x-p.x,e.y-p.y),dz=this._aimZ(e)-(p.z+.85);
        if(d>Math.min(best,boss?2.25:1.8)||Math.abs(dz)>1.35||Math.hypot(d,dz)>(boss?2.55:1.95)||Math.abs(angleDiff(Math.atan2(e.y-p.y,e.x-p.x)-p.angle))>.75)continue;
        if(this.lineClear(p.x,p.y,e.x,e.y)&&this._verticalClear(p.x,p.y,p.z+.85,e.x,e.y,this._aimZ(e))){target=e;best=d;}
      }return target;
    }
    startFinisher(){
      const e=this.finisherTarget();if(!e)return false;const s=this.state,p=s.player,boss=e.type==='boss',profile=bossOf(s);this.resetMotion();p.fireAnim=0;p.lastShotTime=null;
      s.finisher={enemyId:e.id,enemyType:e.type,x:e.x,y:e.y,z:e.z,elapsed:0,duration:boss?2.2:FINISHER_DURATION,impactTime:boss?1.18:FINISHER_IMPACT,impactDone:false,boss,variant:boss?profile.variant:e.flying?'air':'ground'};
      this.emit('finisherStart',{enemyId:e.id,enemyType:e.type,x:e.x,y:e.y,z:this._aimZ(e),duration:s.finisher.duration,impactTime:s.finisher.impactTime,boss,bossName:boss?profile.name:undefined,variant:s.finisher.variant});return true;
    }
    _updateFinisher(dt){
      const s=this.state,f=s.finisher,p=s.player;if(!f)return;f.elapsed=Math.min(f.duration,f.elapsed+dt);
      if(!f.impactDone&&f.elapsed>=f.impactTime){
        f.impactDone=true;const e=s.enemies.find(e=>e.id===f.enemyId);if(e&&e.hp>0){this._damageEnemy(e,e.hp,true);s.stats.finishers++;const before=p.hp;p.hp=Math.max(p.hp,Math.min(100,p.hp+25));p.heal=.8;p.face=f.boss?'win':'heal';p.faceTime=f.boss?4:.85;this.emit('finisherImpact',{enemyId:e.id,enemyType:e.type,x:e.x,y:e.y,z:this._aimZ(e),value:25,healed:p.hp-before,boss:f.boss,bossName:f.boss?s.bossName:undefined,variant:f.variant});}
      }
      if(f.elapsed>=f.duration-1e-7){s.finisher=null;p.weaponCooldown=Math.max(.12,p.weaponCooldown);this.emit('finisherEnd',{enemyType:f.enemyType,boss:f.boss,bossName:f.boss?s.bossName:undefined,variant:f.variant});}
    }
    _damageBarrel(b,amount){if(b.hp<=0)return;b.hp=Math.max(0,b.hp-amount);this.emit('hit',{x:b.x,y:b.y,z:this._aimZ(b),value:amount,enemyType:'barrel'});if(b.hp===0){b.exploded=true;b.deadTime=0;
      if(b.core){const left=this.state.barrels.filter(t=>t.core&&t.hp>0).length;this.emit('notice',{message:left?'NOCH '+left+' ENERGIEKERNE':'SCHILD ZERSTÖRT'});this._refreshObjectives();}this._explode(b.x,b.y,112,2.65,'barrelExplosion',this._aimZ(b));}}
    /* Blast propagation uses wall/door sight lines; dead barrels cannot trigger twice. */
    _explode(x,y,damage,radius,type='explosion',z=this.floorAt(x,y)+.45){
      this.emit(type,{x,y,z,value:damage,radius});let hits=0;
      for(const d of this._breakables())if(!d.broken&&Math.hypot(d.x-x,d.y-y)<radius&&
        this._verticalClear(x,y,z,d.x,d.y,this.floorAt(d.x,d.y)+.62))this._breakProp(d);
      for(const e of this.state.enemies){const targetZ=clamp(z,e.z+.04,e.z+this._bodyHeight(e)-.04),d=Math.hypot(e.x-x,e.y-y,targetZ-z);if(e.hp>0&&d<radius+e.radius&&this._verticalClear(x,y,z,e.x,e.y,targetZ)){this._damageEnemy(e,damage*clamp(1-d/(radius+e.radius),.18,1),false,type==='bfgExplosion'?7:4);hits++;}}
      for(const b of this.state.barrels){const d=Math.hypot(b.x-x,b.y-y,this._aimZ(b)-z);if(b.hp>0&&d<radius+b.radius&&this._verticalClear(x,y,z,b.x,b.y,this._aimZ(b))){this._damageBarrel(b,damage*clamp(1-d/(radius+b.radius),.15,1));hits++;}}
      const p=this.state.player,d=Math.hypot(p.x-x,p.y-y,p.z+.65-z);if(d<radius&&this._verticalClear(x,y,z,p.x,p.y,p.z+.65))this._hurt(Math.min(34,damage*.27)*clamp(1-d/radius,.15,1),x,y,0,'blast');return hits;
    }
    _hurt(amount,x,y,slow=0,source='enemy'){
      const s=this.state,p=s.player;if(s.phase!=='playing'||s.finisher||p.invulnerable>0||p.god>0)return false;
      const incoming=amount*this.skill.damage,absorbed=Math.min(p.armor,incoming*.6);
      p.armor=Math.max(0,p.armor-absorbed);p.hp=Math.max(0,p.hp-(incoming-absorbed));s.damageTaken+=incoming-absorbed;
      p.hurt=.38;p.invulnerable=.3;p.hitAngle=Math.atan2(y-p.y,x-p.x);p.slow=Math.max(p.slow,slow);p.face='hurt';p.faceTime=.48;
      this.emit('hurt',{x,y,value:incoming-absorbed,slow:slow>0,source});
      if(p.hp<=0){s.phase='dead';p.face='dead';p.faceTime=99;p.chargeTime=0;p.chargeWeapon=0;p.chargeAimAssist=false;this.resetMotion();this.emit('dead',{message:s.arena?'ARENA BEENDET':'NEUN LEBEN. EIN KONTROLLPUNKT.'});}return true;
    }
    _flowField(flying=false){
      const s=this.state,m=s.map,p=s.player,key=Math.floor(p.x)+','+Math.floor(p.y)+':'+flying;if(this._flowAge>=.4){this._flows.clear();this._flowAge=0;}
      if(this._flows.has(key))return this._flows.get(key);
      const dist=new Int16Array(m.width*m.height);dist.fill(-1);const queue=new Int32Array(dist.length),start=Math.floor(p.y)*m.width+Math.floor(p.x);let head=0,tail=1;queue[0]=start;dist[start]=0;
      const {width,height,tiles,floorHeights,ceilingHeights}=m;
      const visit=(i,x,y,from)=>{
        if(dist[i]>=0||tiles[y][x]!==0||this._doorCells[i]?.open<.85)return;
        const floor=floorHeights[y][x];
        if(ceilingHeights[y][x]-floor<1.35||!flying&&from-floor>MAX_STEP+.00001)return;
        dist[i]=dist[queue[head-1]]+1;queue[tail++]=i;
      };
      while(head<tail){
        const cell=queue[head++],x=cell%width,y=(cell/width)|0,floor=floorHeights[y][x];
        if(x>0)visit(cell-1,x-1,y,floor);
        if(x+1<width)visit(cell+1,x+1,y,floor);
        if(y>0)visit(cell-width,x,y-1,floor);
        if(y+1<height)visit(cell+width,x,y+1,floor);
      }
      this._flows.set(key,dist);return dist;
    }
    _toward(e,dt,speed,strafe=false,p=this.state.player){
      const dist=Math.hypot(p.x-e.x,p.y-e.y);let tx=p.x,ty=p.y;
      if(!this.lineClear(e.x,e.y,p.x,p.y)||(!e.flying&&!this.canStep(e.x,e.y,p.x,p.y))){
        const flow=this._flowField(e.flying),m=this.state.map,x=Math.floor(e.x),y=Math.floor(e.y);let score=Infinity,best=null;
        for(const[nx,ny]of[[x,y],[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
          if(nx<0||ny<0||nx>=m.width||ny>=m.height||this.isSolid(nx,ny)||(!e.flying&&!this.canStep(e.x,e.y,nx+.5,ny+.5)))continue;
          const f=flow[ny*m.width+nx];if(f<0)continue;const c=f+Math.hypot(nx+.5-e.x,ny+.5-e.y)*.25;if(c<score){score=c;best={x:nx+.5,y:ny+.5};}
        }if(!best)return;tx=best.x;ty=best.y;
      }
      const a=Math.atan2(ty-e.y,tx-e.x);let vx=Math.cos(a),vy=Math.sin(a);
      if(strafe&&dist<6.5&&this.lineClear(e.x,e.y,p.x,p.y)){
        const sign=e.strafeDir*(Math.sin(this.state.time*.65+e.id.length)>0?1:-1);vx=Math.cos(a+sign*Math.PI/2);vy=Math.sin(a+sign*Math.PI/2);
        if(dist<2.5){vx-=Math.cos(a)*.45;vy-=Math.sin(a)*.45;}else if(dist>4.8){vx+=Math.cos(a)*.35;vy+=Math.sin(a)*.35;}const n=Math.hypot(vx,vy);vx/=n;vy/=n;
      }
      const oldX=e.x,oldY=e.y;
      let moved=this._move(e,vx*speed*dt,vy*speed*dt,e.radius,true);
      if(moved<speed*dt*.15){const side=e.strafeDir; moved+=this._move(e,-vy*speed*dt*side,vx*speed*dt*side,e.radius,true);}
      e.angle=Math.atan2(p.y-e.y,p.x-e.x);
      if(moved>.0001){
        // Keep the weapon facing the target when backpedalling or strafing.
        const step=Math.atan2(e.y-oldY,e.x-oldX);
        e.walkAngle=strafe?e.angle+clamp(angleDiff(step-e.angle),-.85,.85):step;
      }
      e.anim+=moved*3.8;e.movePhase+=moved;e.state=moved>.0001?'move':'idle';
    }
    _projectile(e,type,offset=0,lockedAngle=null){
      const spec=ENEMY[e.type],p=this._target(e),angle=(lockedAngle===null?Math.atan2(p.y-e.y,p.x-e.x):lockedAngle)+offset,speed=spec.projectile||4.8;
      const radius=type==='bag'?.17:['fireball','cacoBall','baronBall'].includes(type)?.18:.1;
      let x=e.x+Math.cos(angle)*(e.radius+.14),y=e.y+Math.sin(angle)*(e.radius+.14);
      // A muzzle against cover must neither skip the obstruction nor use the
      // walkability gate. Start inside the shooter if the offset isn't clear.
      if(this._firstImpact(e.x,e.y,this._aimZ(e),x,y,this._aimZ(e),radius,e.id)){x=e.x;y=e.y;}
      const z=this._aimZ(e),vz=(p.z+.65-z)/Math.max(.3,Math.hypot(p.x-x,p.y-y))*speed;
      this.state.projectiles.push({id:'p'+(++this._seq),type,owner:'enemy',source:e.id,target:p.id||null,seek:e.type==='skeleton'&&e.attackCount%2===1,x,y,z,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,vz,radius,life:4.4,damage:e.type==='boss'?11:spec.damage,slow:type==='bag'?1.4:0});
      this.emit(type,{x:e.x,y:e.y,z,enemyType:e.type});
    }
    _target(e){
      if(e.rivalUntil>this.state.time){
        const rival=this.state.enemies.find(a=>a.id===e.rival&&a.hp>0);
        if(rival&&this._verticalClear(e.x,e.y,this._aimZ(e),rival.x,rival.y,this._aimZ(rival)))return rival;
      }
      return this.state.player;
    }
    _friendlyFire(e,bullet){
      const s=this.state,shooter=s.enemies.find(a=>a.id===bullet.source);
      if(!shooter||e.type==='boss'||shooter.type===e.type||e.frozen)return;
      this._damageEnemy(e,bullet.damage*.8);
      if(shooter.hp<=0||e.rivalUntil>s.time-3||shooter.rival===e.id&&shooter.rivalUntil>s.time)return;
      if(this.random()<(e.type==='baron'||e.type==='knight'?.92:.59)){
        e.rival=shooter.id;e.rivalUntil=s.time+3.8;this.emit('windup',{enemyType:e.type,x:e.x,y:e.y});
      }
    }
    _summon(e){
      const s=this.state;
      if((e.spawned||0)>=4||s.enemies.filter(a=>a.summoned&&a.hp>0).length>=6)return false;
      for(let i=0;i<8;i++){
        const a=e.angle+i*Math.PI/4,x=e.x+Math.cos(a),y=e.y+Math.sin(a);
        if(!this.isWalkable(x,y,.24)||this._blockedByActor(x,y,.24)||Math.hypot(s.player.x-x,s.player.y-y)<2)continue;
        const add=enemy('soul'+(++this._seq),'skull',x,y,e.group);
        add.summoned=add.active=true;add.attackCooldown=1.2;this._syncAltitude(add,0,true);
        s.enemies.push(add);s.stats.totalEnemies++;e.spawned=(e.spawned||0)+1;
        this.emit('warp',{x,y});return true;
      }return false;
    }
    /* SEARCH ANCHOR: TEDOOM_BOSS_LESSONS */
    bossHint(e){
      const s=this.state,m=LEVELS[s.levelIndex];
      if(e?.type!=='boss'||!s.bossActive||s.finisher||e.finisherReady||e.hp<=0)return '';
      const rushing=e.state==='attack'||e.state==='windup'&&e.attackKind==='charge';
      if(m.lesson&&!teaching(s,e))return '';
      if(e.state==='recover')return 'PAUSE · JETZT ZURÜCKSCHIESSEN';
      if(rushing)return m.counter==='ram'&&s.barrels.some(b=>b.core&&b.hp>0)?
        'ANSTURM · HINTERS SIEGEL!':'ANSTURM · ZUR SEITE!';
      if(m.lesson==='fan')return 'FEUERFÄCHER · SEITLICH AUSWEICHEN';
      if(m.lesson==='burst')return 'SALVE · DECKUNG BRICHT SIE AB';
      if(m.lesson==='rush')return 'ZWEI FÄCHER, DANN ANSTURM';
      if(m.counter==='pistol')return pistolWindow(e)?'JETZT · PISTOLE AUF LARA!':'HINTER PFEILER ODER PISTOLE ZÜCKEN';
      if(!s.barrels.some(b=>b.core&&b.hp>0))return '';
      if(m.counter==='overload')return 'SALVE AUF AKKU LENKEN · WEG!';
      if(m.counter==='ram')return 'MARTIN ZUM SIEGEL LOCKEN';
      return '';
    }
    _attack(e,p,visible,d){
      const s=this.state,spec=ENEMY[e.type],a=Math.atan2(e.chargeY,e.chargeX);
      const shoot=(kind,spread=[0])=>{if(visible)for(const angle of spread)this._projectile(e,kind,angle,a);};
      const hurt=n=>p===s.player?this._hurt(n,e.x,e.y):this._damageEnemy(p,n);
      const near=(r)=>s.enemies.filter(t=>t!==e&&t.type!=='boss'&&Math.hypot(t.x-e.x,t.y-e.y)<r&&this.lineClear(e.x,e.y,t.x,t.y));
      e.state='recover';e.timer=teaching(s,e)?1.1:.43;e.attackCooldown=spec.cooldown;
      if(e.attackKind==='melee'){
        if(d<(spec.meleeRange||1.45)+.1&&visible&&this._overlapHeight(e,p))hurt(e.type==='diana'?11:spec.damage);
        this.emit('enemyMelee',{x:e.x,y:e.y,z:this._aimZ(e),enemyType:e.type});
        if(e.type==='worker'&&d<1.7&&visible&&p===s.player){p.slow=Math.max(p.slow,.55);this._move(p,-e.chargeY*.6,e.chargeX*.6,.22);}
        return;
      }
      if(e.attackKind==='charge'){
        e.state='attack';e.timer=e.type==='cat'?.56:e.type==='boss'?1.1:1.02;e.chargeHit=false;
        this.emit(e.type==='skull'?'skullCharge':'vacuum',{x:e.x,y:e.y,enemyType:e.type});return;
      }
      switch(e.type){
        case 'gunner':shoot('carrot',[-.19,-.09,0,.09,.19]);break;
        case 'gatling':case 'spider':case 'martin':
          e.burst=e.type==='martin'?2:e.type==='gatling'?6:4;e.timer=0;e.state='burst';break;
        case 'zombie':shoot('carrot');break;
        case 'mother':if(!this._summon(e))shoot('cacoBall');break;
        case 'soul':{
          const ally=near(8).find(t=>t.hp>0&&t.hp<t.maxHp&&t.type!=='soul'&&!t.frozen);
          if(ally){ally.hp=Math.min(ally.maxHp,ally.hp+25);this.emit('heal',{x:ally.x,y:ally.y,z:this._aimZ(ally)});}
          else shoot('cacoBall');break;
        }
        case 'general':
          for(const t of near(e.hp<e.maxHp*.5?15:9))if(t.hp>0&&!t.frozen){t.active=true;t.rally=s.time+2.6;t.attackCooldown=Math.min(t.attackCooldown,.45);}
          shoot('carrot',e.hp<e.maxHp*.5?[-.14,0,.14]:[0]);break;
        case 'reviver':{
          const fallen=near(7).find(t=>t.hp===0&&!t.raised&&!t.leader&&!t.summoned&&t.type!=='reviver'&&
            this.isWalkable(t.x,t.y,t.radius)&&!this._blockedByActor(t.x,t.y,t.radius)&&Math.hypot(t.x-s.player.x,t.y-s.player.y)>1);
          if(fallen){
            Object.assign(fallen,{hp:fallen.maxHp*.55,raised:true,active:true,state:'idle',deadTime:0,attackCooldown:1});
            this.emit('warp',{x:fallen.x,y:fallen.y,message:'DIE TOTEN ERHEBEN SICH'});
          }else if(visible&&!e.interrupted){hurt(spec.damage);this.emit('explosion',{x:p.x,y:p.y,z:p.z+.2,radius:.8});}
          break;
        }
        case 'lara':shoot('fireball',e.attackCount%2?[0,.2,.4]:[-.4,-.2,0]);break;
        case 'boss':{
          const phase=e.phase||1;
          e.attackCooldown=1.95-phase*.29;
          if(e.bossForm==='reactor'){shoot('fireball',[-.22,0,.22]);e.state='burst';e.timer=.31;e.burst=phase;}
          if(e.bossForm==='heart'){e.state='burst';e.timer=.08;e.burst=4+2*phase;shoot('baronBall',[-.32,.32]);}
          if(e.bossForm==='cannon'){
            shoot('fireball',Array.from({length:3+phase*2},(_,i)=>(i-phase-1)*.165));
            if(phase>=2&&e.attackCount%2===0)this._summon(e);
          }break;
        }
        case 'knight':shoot('baronBall',[-.07,.07]);break;
        case 'diana':shoot('bag');break;
        case 'baron':shoot('baronBall');break;
        default:shoot('cacoBall');
      }
    }
    // Offset the release of up to two nearby squadmates. Each ally still has
    // to aim, play its own warning and keep line of sight before firing.
    _signalVolley(e){
      const s=this.state,p=s.player;
      if(!e.group||e.volleyUntil>s.time||p.invisible>0||this.skill.pace<1)return;
      let n=0;
      for(const a of s.enemies){
        if(a===e||a.hp<=0||a.frozen||a.type==='boss'||!a.active||a.group!==e.group||
           a.volleyUntil>s.time||a.rivalUntil>s.time||a.state!=='move'&&a.state!=='idle')continue;
        const spec=ENEMY[a.type];
        if(spec.range<5||spec.charge||Math.hypot(a.x-e.x,a.y-e.y)>8||
           Math.hypot(a.x-p.x,a.y-p.y)>=spec.range||!this.lineClear(e.x,e.y,a.x,a.y)||
           !this._verticalClear(a.x,a.y,this._aimZ(a),p.x,p.y,p.z+.73))continue;
        const delay=e.windupDuration+.23*(1+n)-spec.windup/this.skill.pace;
        // Don't bypass a recent attack's recovery to coordinate a volley.
        if(delay*this.skill.pace+.45<a.attackCooldown)continue;
        a.attackCooldown=Math.max(.12,delay*this.skill.pace);
        a.volleyUntil=e.volleyUntil=s.time+3;
        if(++n===2)break;
      }
    }
    _sidestep(e,dt){
      const distance=dt*2.85,moved=this._move(e,e.evadeX*distance,e.evadeY*distance,e.radius);
      if(moved<distance*.5){e.evadeUntil=0;return false;}
      e.walkAngle=e.angle+clamp(angleDiff(Math.atan2(e.evadeY,e.evadeX)-e.angle),-.85,.85);e.anim+=moved*3.8;
      e.movePhase+=moved;e.state='move';return true;
    }
    _evadeProjectile(e,dt){
      const s=this.state;
      if(e.evadeUntil>s.time)return this._sidestep(e,dt);
      if(this.skill.pace<1||e.evadeReady>s.time||e.volleyUntil>s.time||
         !['spider','martin','diana','worker','skeleton','caco'].includes(e.type))return false;
      for(const q of s.projectiles){
        if(q.owner!=='player'||q.life<=0)continue;
        const x=e.x-q.x,y=e.y-q.y,speed=Math.hypot(q.vx,q.vy);
        if(!speed)continue;
        const u=q.vx/speed,v=q.vy/speed,eta=(x*u+y*v)/speed,offset=y*u-x*v;
        // No last-instant dodges against close-range shots.
        if(eta<.25||eta>Math.min(.43,q.life)||Math.abs(offset)>e.radius+q.radius+.08)continue;
        const z=q.z+q.vz*eta;
        if(z<e.z-q.radius||z>e.z+this._bodyHeight(e)+q.radius||
           !this._verticalClear(q.x,q.y,q.z,e.x,e.y,z,q.radius))continue;
        const sign=Math.abs(offset)<.04?e.strafeDir:Math.sign(offset);
        for(const side of [sign,-sign]){
          const dx=-side*v,dy=side*u,nx=e.x+dx*.78,ny=e.y+dy*.78;
          if(!this.isWalkable(nx,ny,e.radius)||this._blockedByActor(nx,ny,e.radius,e)||
             !e.flying&&(!this.canStep(e.x,e.y,nx,ny)||this.hazardAt(nx,ny)))continue;
          e.evadeX=dx;e.evadeY=dy;e.evadeUntil=s.time+.27;e.evadeReady=s.time+2.6;
          return this._sidestep(e,dt);
        }
      }
      return false;
    }
    _updateEnemies(dt){
      const s=this.state;
      for(const e of s.enemies){
        e.hit=Math.max(0,e.hit-dt);e.painCooldown=Math.max(0,e.painCooldown-dt);this._syncAltitude(e,dt);
        if(e.hp<=0){e.deadTime+=dt;continue;}
        if(e.frozen||e.type==='boss'&&(!s.bossActive||e.finisherReady))continue;
        const p=this._target(e),spec=ENEMY[e.type],d=Math.hypot(p.x-e.x,p.y-e.y),pace=this.skill.pace*(e.rally>s.time?1.38:1);
        const visible=d<19&&this._verticalClear(e.x,e.y,this._aimZ(e),p.x,p.y,p.z+.73);
        if(!e.active){
          if(!visible||d>(p.invisible>0?5.5:12.5)*this.skill.pace)continue;
          e.active=true;e.attackCooldown=(.55+this.random()*.65)/pace;
          for(const a of s.enemies)if(a.hp>0&&a.group===e.group&&Math.hypot(a.x-e.x,a.y-e.y)<6.2)a.active=true;
        }
        if(e.state==='stagger'){e.staggerTime=Math.max(0,e.staggerTime-dt);if(!e.staggerTime){e.state='recover';e.timer=.36;}continue;}
        e.attackCooldown=Math.max(0,e.attackCooldown-dt*pace);
        if(e.state!=='attack')e.angle=Math.atan2(p.y-e.y,p.x-e.x);
        if(e.state==='hurt'||e.state==='recover'){e.timer-=dt;e.attackProgress=0;if(e.timer<=0)e.state='idle';else continue;}
        if(e.state==='windup'){
          if(!visible)e.interrupted=true;
          e.timer=Math.max(0,e.timer-dt);e.attackProgress=1-e.timer/e.windupDuration;
          if(!e.timer)this._attack(e,p,visible,d);continue;
        }
        if(e.state==='burst'){
          e.timer-=dt;if(e.timer>0)continue;
          const heavy=e.type==='boss'&&e.bossForm==='reactor';
          if(visible)this._projectile(e,heavy?'fireball':e.type==='spider'||e.type==='boss'?'cacoBall':'carrot',
            (e.burst%2?1:-1)*(heavy?.14:.023),Math.atan2(e.chargeY,e.chargeX));
          e.timer=heavy?.28:.13;if(--e.burst<=0||!visible){e.state='recover';e.timer=teaching(s,e)?1.1:.32;}
          continue;
        }
        if(e.state==='attack'){
          const desired=spec.charge*dt,moved=this._move(e,e.chargeX*desired,e.chargeY*desired,e.radius,false);
          e.anim+=moved*4;e.timer-=dt;
          if(e.flying)e.z=clamp(e.z+e.chargeZ*desired,this.floorAt(e.x,e.y)+.12,this.ceilingAt(e.x,e.y)-spec.height-.08);
          if(e.type==='cat')e.z=this.floorAt(e.x,e.y)+Math.max(0,Math.sin(e.timer/.56*Math.PI))*.65;
          if(!e.chargeHit&&this._overlapHeight(e,p)&&Math.hypot(p.x-e.x,p.y-e.y)<e.radius+.33){
            e.chargeHit=true;
            if(p===s.player){this._hurt(spec.damage,e.x,e.y);this._move(p,e.chargeX*.4,e.chargeY*.4,.22,true);}
            else this._damageEnemy(p,spec.damage);e.timer=0;
          }
          for(const b of s.barrels){
            if(b.hp<=0||Math.hypot(b.x-e.x,b.y-e.y)>=b.radius+e.radius)continue;
            if(!b.core){this._damageBarrel(b,24);continue;}
            if(e.type==='boss'&&LEVELS[s.levelIndex].counter==='ram'&&!e.chargeHit&&this._overlapHeight(e,b)){
              // Set recovery first. The exploding last seal can still exhaust Martin.
              e.state='recover';e.timer=1.6;e.attackCooldown=spec.cooldown;
              this._damageBarrel(b,b.hp);break;
            }
          }
          if(e.state==='attack'&&(e.timer<=0||moved<desired*.45)){
            e.state='recover';e.timer=teaching(s,e)?1.1:.8;e.attackCooldown=spec.cooldown;
          }
          continue;
        }
        const boss=e.type==='boss';
        if(!boss&&!e.sentry&&p===s.player&&visible&&d>2.4&&this._evadeProjectile(e,dt))continue;
        if(visible&&d<spec.range&&e.attackCooldown<=0){
          e.attackCount++;e.interrupted=false;
          e.attackKind=(e.type==='diana'||spec.meleeRange)&&d<=(spec.meleeRange||1.4)?'melee':
            spec.charge&&(!boss||e.bossForm!=='heart'&&e.attackCount%3===0)&&e.type!=='lara'?'charge':'projectile';
          e.windupDuration=(e.attackKind==='melee'?.36:spec.windup)/this.skill.pace+(teaching(s,e)?.65:0);
          if(!boss&&p===s.player&&e.attackKind==='projectile')this._signalVolley(e);
          e.state='windup';e.timer=e.windupDuration;e.attackProgress=0;
          const a=e.angle+(p.invisible>0?(this.random()-.5)*.8:0);e.chargeX=Math.cos(a);e.chargeY=Math.sin(a);e.chargeZ=(p.z+.65-this._aimZ(e))/Math.max(.4,d);
          this.emit('windup',{x:e.x,y:e.y,z:this._aimZ(e),enemyType:e.type,attackKind:e.attackKind,
            message:e.type==='reviver'?'FLUCH · IN DECKUNG!':undefined});
        }else if(!e.sentry){
          const dodge=visible&&d<6.5&&(['martin','diana','caco','spider','soul'].includes(e.type)||e.bossForm==='heart'||e.type==='worker'&&Math.sin(s.time*5)>.3);
          this._toward(e,dt,spec.speed*(dodge?.72:1)*(e.rally>s.time?1.3:1),dodge,p);
          if(boss&&e.bossForm==='reactor'&&Math.floor(s.time*1.65)!==Math.floor((s.time-dt)*1.65))this.emit('ambient',{x:e.x,y:e.y,kind:'foot'});
        }
      }
    }
    _updateProjectiles(dt){
      const s=this.state,p=s.player;
      for(const bullet of s.projectiles){
        if(bullet.life<=0)continue;
        if(bullet.seek&&bullet.life>2.9){
          const target=s.enemies.find(e=>e.id===bullet.target&&e.hp>0)||p;
          const a=Math.atan2(bullet.vy,bullet.vx),to=Math.atan2(target.y-bullet.y,target.x-bullet.x);
          const turn=a+clamp(angleDiff(to-a),-dt*1.2,dt*1.2),speed=Math.hypot(bullet.vx,bullet.vy);
          bullet.vx=Math.cos(turn)*speed;bullet.vy=Math.sin(turn)*speed;
        }
        const ax=bullet.x,ay=bullet.y,az=finite(bullet.z,this.floorAt(bullet.x,bullet.y)+.78),nx=ax+bullet.vx*dt,ny=ay+bullet.vy*dt,nz=az+finite(bullet.vz)*dt,span=Math.hypot(nx-ax,ny-ay);
        const impact=this._firstImpact(ax,ay,az,nx,ny,nz,bullet.radius,bullet.owner==='player'?null:bullet.source??'');
        if(bullet.owner==='player'){
          const f=impact?.t??1;
          this._breakAlong(ax,ay,az,ax+(nx-ax)*f,ay+(ny-ay)*f,az+(nz-az)*f);
        }
        if(impact){
          const t=Math.max(0,impact.t-.015/(span||1));bullet.x=ax+(nx-ax)*t;bullet.y=ay+(ny-ay)*t;bullet.z=az+(nz-az)*t;bullet.life=0;
          if(bullet.type==='rocket'||bullet.type==='bfg'){const hits=this._explode(bullet.x,bullet.y,bullet.damage,bullet.blastRadius||2.8,bullet.type==='bfg'?'bfgExplosion':'explosion',bullet.z);if(hits)s.stats.hits++;}
          else if(bullet.type==='plasma'){
            this.emit('plasmaHit',{x:bullet.x,y:bullet.y,z:bullet.z,hit:!!impact.target});if(impact.target){if(impact.type==='barrel')this._damageBarrel(impact.target,bullet.damage);else this._damageEnemy(impact.target,bullet.damage,false,6);s.stats.hits++;}
          }
          else if(impact.type==='player')this._hurt(bullet.damage,bullet.x,bullet.y,bullet.slow||0);
          else if(impact.type==='barrel'){
            // Only Diana's own follow-up shots can overload a battery.
            const b=impact.target,overload=b.core&&LEVELS[s.levelIndex].counter==='overload'&&
              bullet.type==='cacoBall'&&bullet.owner==='enemy'&&s.enemies.some(e=>e.type==='boss'&&e.id===bullet.source);
            this._damageBarrel(b,overload?b.hp:bullet.damage);
          }
          else if(impact.target)this._friendlyFire(impact.target,bullet);
        }else{
          bullet.x=nx;bullet.y=ny;bullet.z=nz;bullet.life-=dt;if(bullet.life<=0&&(bullet.type==='rocket'||bullet.type==='bfg')){const hits=this._explode(bullet.x,bullet.y,bullet.damage,bullet.blastRadius||2.8,bullet.type==='bfg'?'bfgExplosion':'explosion',bullet.z);if(hits)s.stats.hits++;}
        }
      }s.projectiles=s.projectiles.filter(p=>p.life>0);for(const b of s.barrels)if(b.exploded)b.deadTime+=dt;
    }
    _updateHazard(dt){
      const p=this.state.player,toxic=!!this.hazardAt(p.x,p.y);
      const hazard=this.hazardAt(p.x,p.y);if(toxic&&!this.state.hazardWarned){this.state.hazardWarned=true;this.emit('hazard',{x:p.x,y:p.y,message:hazard.type==='lava'?'LAVA! ZURÜCK AUF DEN STEG.':'GIFTIG! ZURÜCK AUF DEN STEG.'});}
      p.inSlime=toxic;if(!toxic||p.suit>0){p.hazardClock=0;return;}p.hazardClock+=dt;
      if(p.hazardClock>=.65){p.hazardClock-=.65;this._hurt(7,p.x,p.y,0,hazard.type);}
    }
    _capacity(pool){return AMMO_CAPS[pool]*(this.state.player.pack?2:1);}
    _pickupItems(){
      const s=this.state,p=s.player,o=s.objectives;
      for(const item of s.pickups){
        if(item.taken||Math.abs(this.floorAt(item.x,item.y)-p.z)>.72||Math.hypot(item.x-p.x,item.y-p.y)>.65||!this.lineClear(p.x,p.y,item.x,item.y))continue;
        const k=item.type,n=item.amount;let type='pickup',message='';
        if(['health','bonus'].includes(k)){
          const cap=k==='bonus'?200:100;if(p.hp>=cap)continue;
          p.hp=Math.min(cap,p.hp+n);p.heal=.8;p.face='heal';p.faceTime=.85;type='heal';message='NASSFUTTER +'+n;
        }else if(k==='armor'||k==='heavy'||k==='blueArmor'){
          const cap=k==='armor'?100:200;if(p.armor>=cap)continue;
          p.armor=Math.min(cap,p.armor+(cap===100?n:200));type='armor';message=cap===100?'KARTONRÜSTUNG':'STAHLKARTON';
        }else if(Object.hasOwn(AMMO_CAPS,k)){
          if(p.ammo[k]>=this._capacity(k))continue;
          p.ammo[k]=Math.min(this._capacity(k),p.ammo[k]+n);
          message=({mouse:'MÄUSE',food:'SCHROT',rocket:'DOSEN',energy:'ENERGIE',fuel:'SÄGENFUTTER'})[k]+' +'+n;
        }else if(WEAPON_PICKUPS[k]){
          const slot=WEAPON_PICKUPS[k],pool=WEAPONS[slot].pool;
          if(!p.owned.includes(slot)){p.owned.push(slot);p.face='joy';p.faceTime=1;}
          p.ammo[pool]=Math.min(this._capacity(pool),p.ammo[pool]+n);this.selectWeapon(slot);
          message=WEAPONS[slot].name+' · '+slot;
        }else if(['key','blue','yellow'].includes(k)){
          o[k]=true;type='key';message='FUTTERKARTE · '+labels[k];
        }else if(k==='mega'){p.hp=p.armor=200;message='KÖNIGSDOSE · 200 %';}
        else if(k==='berserk'){p.berserk=true;p.hp=Math.max(100,p.hp);this.selectWeapon(1);message='BERSERKERPFOTE';}
        else if(k==='scanner'){for(const row of s.map.explored)row.fill(true);message='BAUPLAN GEFUNDEN';}
        else if(k==='backpack'){
          p.pack=true;for(const pool of Object.keys(AMMO_CAPS))p.ammo[pool]=Math.min(this._capacity(pool),p.ammo[pool]+Math.ceil(AMMO_CAPS[pool]/6));
          message='RUCKSACK · DOPPELTE KAPAZITÄT';
        }else{
          const [field,seconds,name]={invuln:['god',23,'UNVERWUNDBAR'],suit:['suit',65,'SCHUTZANZUG'],invisible:['invisible',38,'SCHATTENFELL'],visor:['visor',80,'NACHTSICHT']}[k];
          p[field]=seconds;message=name+' · '+seconds+' S';
        }
        item.taken=true;if(!item.dropped)s.stats.items++;this.emit(type,{x:item.x,y:item.y,value:n,message});
        if(type==='key'){this._refreshObjectives();this._saveCheckpoint(1,message);}
      }
    }
    _unlocked(req){
      const s=this.state,o=s.objectives;
      if(!req)return true;
      if(req==='both')return o.key&&o.switch;
      if(req.startsWith('add_'))return s.bossAdds>=(req==='add_left'?1:2);
      return !!o[req];
    }
    _refreshObjectives(){
      const s=this.state,o=s.objectives,l=s.layout,m=LEVELS[s.levelIndex];
      for(const d of s.doors)if(d.locked&&this._unlocked(d.requires)){
        d.locked=false;d.targetOpen=true;this.emit('door',{x:d.x+.5,y:d.y+.5});
        if(d.ambush)for(const a of s.enemies)if(a.group===d.id){a.active=true;a.attackCooldown=1.5;}this._flowAge=1;
      }
      if(o.key&&o.switch&&!s.returnEncounter&&l.returnEnemies.length){
        s.returnEncounter=true;
        for(const [id,type,x,y]of l.returnEnemies){
          const e=enemy(id,type,x,y,'return');this._syncAltitude(e,0,true);s.enemies.push(e);
        }
        this.emit('notice',{message:'AUF DEM RÜCKWEG REGT SICH ETWAS.'});
      }
      const missing=l.tasks.filter(t=>!o[t]),cores=s.barrels.filter(b=>b.core&&b.hp>0).length;
      o.ready=!missing.length;
      const describe=t=>{
        if(t==='switch'){const relays=l.stations.filter(r=>r.kind==='switch');
          return (m.circuit||'SCHALTER')+' '+relays.filter(r=>o.relays.includes(r.id)).length+'/'+relays.length;}
        if(t==='boss')return s.bossName;
        if(t==='leader')return m.minor[0];
        return labels[t];
      };
      const mission=MISSIONS[m.legacy];
      o.stage=o.ready&&s.arena?'RUNDE GESCHAFFT':o.ready?'EXIT · FUTTERNAPF SICHERN':
        s.enemies.some(e=>e.finisherReady)?s.bossName+' · F/E FINALE':
        cores?'ENERGIEKERNE ZERSTÖREN · '+cores:
        s.bossActive?s.bossName+' STOPPEN':
        mission?(o.key&&o.switch?'ZUM '+l.finalName:o.key?mission.needPower:o.switch?mission.needKey:mission.initial):
        missing.map(describe).join(' · ');
    }
    _nearFacing(x,y,distance=1.75,ignoreEnd=false){
      const p=this.state.player,d=Math.hypot(x-p.x,y-p.y);
      return d<distance&&(d<.55||Math.abs(angleDiff(Math.atan2(y-p.y,x-p.x)-p.angle))<.95)&&this.lineClear(p.x,p.y,x,y,ignoreEnd);
    }
    context(){
      const s=this.state,o=s.objectives,l=s.layout;if(s.phase!=='playing'||s.finisher)return null;
      const finisher=this.finisherTarget();
      if(finisher)return{type:'finisher',id:finisher.id,label:finisher.type==='boss'?'BOSS-FINALE · '+s.bossName:'RIP & TEAR · VERBANNUNG'};
      if(l.switch&&!o.switch&&this._nearFacing(l.switch.x,l.switch.y,1.85))return{type:'switch',label:l.switchLabel,id:'napf_switch'};
      for(const r of l.stations)if(r.kind==='switch'&&!o.relays.includes(r.id)&&this._nearFacing(r.x,r.y,1.85))
        return{type:'switch',label:r.label+' SCHALTEN',id:r.id};
      for(const [id,exit] of [['secretExit',l.secretExit],['bowl',l.bowl]])if(exit&&this._nearFacing(exit.x,exit.y,1.9))
        return o.ready?{type:id,label:id==='bowl'?'FUTTERNAPF SICHERN':'GEHEIMWEG NEHMEN'}:{type:'locked',label:o.stage};
      let best=null,bestDistance=Infinity;
      for(const d of s.doors){
        if(d.targetOpen||d.open>=.85||!this._nearFacing(d.x+.5,d.y+.5,1.85,true))continue;
        const distance=Math.hypot(d.x+.5-s.player.x,d.y+.5-s.player.y);if(distance>=bestDistance)continue;bestDistance=distance;
        const label=d.hidden?d.label+' UNTERSUCHEN':d.locked?
          (d.requires==='both'?MISSIONS[LEVELS[s.levelIndex].legacy].locked:(labels[d.requires]||'SCHOTT')+' · GESPERRT'):d.label+' ÖFFNEN';
        best={type:d.hidden?'secret':d.locked?'locked':'door',label,id:d.id};
      }return best;
    }
    _relay(r){
      const s=this.state,o=s.objectives;
      if(r.id==='napf_switch')o.switch=true;
      else{
        if(o.relays.includes(r.id))return;
        o.relays.push(r.id);o[r.kind]=s.layout.stations.filter(t=>t.kind===r.kind).every(t=>o.relays.includes(t.id));
      }
      if(o.switch)for(const e of s.enemies)if(e.frozen){e.frozen=false;e.active=true;e.attackCooldown=1.4;}
      this.emit('switch',{x:r.x,y:r.y,message:r.label+' AKTIV'});this._refreshObjectives();this._saveCheckpoint(1,r.label);
    }
    use(){
      const target=this.context(),s=this.state,o=s.objectives;if(!target)return false;
      if(target.type==='finisher')return this.startFinisher();
      if(target.type==='locked'){this.emit('notice',{message:target.label});return false;}
      if(target.type==='switch'){
        this._relay(s.layout.stations.find(r=>r.id===target.id)||{...s.layout.switch,id:target.id,label:s.layout.switchLabel});return true;
      }
      if(target.type==='bowl'||target.type==='secretExit'){
        const m=LEVELS[s.levelIndex];s.next=target.type==='secretExit'?m.secret:m.next;
        s.phase='won';s.player.face='win';s.player.faceTime=99;this.resetMotion();
        o.stage=m.reward||'NAPF GESICHERT.';this.emit('win',{message:o.stage});return true;
      }
      const d=s.doors.find(d=>d.id===target.id);d.targetOpen=true;d.hold=3.5;this.emit('door',{x:d.x+.5,y:d.y+.5});
      if(d.hidden&&!o.found.includes(d.id)){o.found.push(d.id);o.secret=true;s.stats.secrets=o.found.length;this.emit('secret',{message:'GEHEIMVERSTECK GEFUNDEN!'});}
      this._flowAge=1;return true;
    }
    _mechanisms(dt,restore=false){
      const s=this.state,p=s.player,l=s.layout,o=s.objectives,map=s.map;
      const stopped=s.levelId==='E2M2'&&o.plate;
      const inside=(a,r)=>a.x>=r.x&&a.y>=r.y&&a.x<r.x+r.w&&a.y<r.y+r.h;
      for(const d of s.doors)if(d.timed&&d.open>0){
        d.hold-=dt;
        if(d.hold<=0){
          if([p,...s.enemies].some(a=>a.hp>0&&Math.abs(a.x-d.x-.5)<1&&Math.abs(a.y-d.y-.5)<1))d.hold=.5;
          else{d.targetOpen=false;d.open=Math.max(0,d.open-dt*1.3);this._flowAge=1;}
        }
      }
      if(!restore)for(const r of l.stations)if(r.kind==='plate'&&!o.relays.includes(r.id)&&Math.hypot(p.x-r.x,p.y-r.y)<.9)this._relay(r);
      if(!restore&&!l.pads.some(a=>Math.hypot(p.x-a.x,p.y-a.y)<.98))p.onPad=false;
      if(!restore)for(const a of l.pads)if(!p.onPad&&!p.padLock&&Math.hypot(p.x-a.x,p.y-a.y)<.78){
        const b=l.pads.find(b=>a!==b&&a.pair===b.pair);
        if(!b)continue;
        p.x=b.x;p.y=b.y;p.z=this.floorAt(p.x,p.y);p.padLock=.35;p.onPad=true;this.resetMotion();
        for(const e of s.enemies)if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<e.radius+.25)this._damageEnemy(e,999);
        this.emit('warp',{x:p.x,y:p.y,message:'PORTAL '+a.pair});break;
      }
      if(s.collapse>0&&!restore){
        const remaining=Math.max(0,s.collapse-dt);
        if(Math.floor(remaining*4)<Math.floor(s.collapse*4)){
          const a=l.sectors.filter(v=>v.kind==='column'),pillar=a[Math.floor(remaining*4)%a.length];
          if(pillar)this.emit('explosion',{x:pillar.x+1.5,y:pillar.y+1.5,z:1.4,radius:3});
        }
        s.collapse=remaining;
      }
      for(const r of l.sectors){
        const phase=s.time+(r.offset||0),wave=.5+.5*Math.sin(phase*1.25);
        let floor;
        if(r.kind==='belt'){if(!stopped&&inside(p,r))this._move(p,dt*1.48,0,.22);continue;}
        if(r.kind==='drain'){
          if(!o.switch||r.done)continue;
          map.hazards=map.hazards.filter(h=>h.x!==r.x||h.y!==r.y);floor=0;r.done=true;map.revision=(map.revision||0)+1;
        }else if(r.kind==='bridge')floor=o.switch?0:Math.min(.85,Math.max(0,wave-.4)*1.6);
        else if(r.kind==='press'){
          const roof=stopped?3.65:.85+wave*2.8;
          for(let y=r.y;y<r.y+r.h;y++)map.ceilingHeights[y].fill(roof,r.x,r.x+r.w);
          if(!restore&&roof<1.45&&inside(p,r))this._hurt(9,p.x,p.y,0,'press');
          continue;
        }else if(r.kind==='column'){
          // The fortress raises its blast shields, the heart pulses in pairs
          // and the titan loses cover as the throne room breaks apart.
          const stage=s.bossActive?s.enemies.find(e=>e.type==='boss')?.phase||1:1;
          const lift=s.levelId==='E2M8'?.5+.5*Math.sin(s.time*1.25+(r.x>38?Math.PI:0)):wave;
          const height=s.levelId==='E3M8'?2.25-(stage-1)*.75:2.25+(stage-1)*.38;
          floor=s.objectives.boss?0:lift*height;
          if(floor>.22&&[p,...s.enemies].some(a=>a.hp>0&&inside(a,r)))floor=.2;
        }else floor=(r.base||0)+wave*(LEVELS[s.levelIndex].tower?2.4:1.1);
        for(let y=r.y;y<r.y+r.h;y++)map.floorHeights[y].fill(floor,r.x,r.x+r.w);
      }
      if(Math.floor(s.time/3)!==Math.floor((s.time-dt)/3)){
        const near=a=>Math.hypot(a.x-p.x,a.y-p.y)<12;
        const e=s.enemies.find(e=>e.hp>0&&!e.active&&near(e));
        const open=map.sky[p.y|0]?.[p.x|0],hot=this.hazardAt(p.x,p.y);
        const room=hot?'boil':open?'wind':s.theme==='inferno'?'cavern':
          /KÜHL|KANAL|KLÄR|WASSER|PUMPE/i.test(s.roomName)?'drip':s.theme==='factory'?'press':'grid';
        this.emit('roomTone',{kind:room});
        const a=l.sectors.find(near)||s.decor.find(d=>['torch','pump','reactor','terminal'].includes(d.type)&&near(d));
        if(e||a){const v=e||a;this.emit('ambient',{x:v.x,y:v.y,enemyType:e?.type,kind:a?.kind||a?.type});}
        if(!e&&Math.floor(s.time/3)%2===1){
          const source=s.decor.filter(d=>!d.broken&&d.sound&&near(d)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
          if(source)this.emit('ambient',{x:source.x,y:source.y,kind:source.sound,scenery:true});
        }
        const secret=s.doors.find(d=>d.hidden&&!d.targetOpen&&Math.hypot(d.x+.5-p.x,d.y+.5-p.y)<4);
        if(secret)this.emit('ambient',{x:secret.x,y:secret.y,kind:'secret'});
      }
    }
    _updateProgress(){
      const s=this.state,p=s.player,l=s.layout,m=LEVELS[s.levelIndex],inside=r=>r&&p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h;
      if(s.objectives.key&&s.objectives.switch&&s.checkpointTier<2&&inside(l.checkpointTrigger))this._saveCheckpoint(2,'Vor dem '+l.finalName);
      const boss=m.boss==null?null:s.enemies.find(e=>e.type==='boss');
      if(boss&&!s.objectives.boss&&!s.bossActive&&inside(l.bossArea)){
        s.bossActive=boss.active=true;this.emit('bossStart',{bossName:s.bossName,variant:bossOf(s).variant,message:s.bossName+' · '+l.finalName});this._refreshObjectives();
      }
      if(s.bossActive&&boss?.hp>0){
        const phase=boss.hp<=boss.maxHp/3?3:boss.hp<=boss.maxHp*2/3?2:1;
        if(phase>(boss.phase||1)){
          boss.phase=phase;
          const lines=[['ZIEL ERFASST','SALVE GELADEN'],['DIE TOTEN DIENEN MIR!','MEIN HERZ BRENNT NOCH!'],['ALLE GESCHÜTZE FEUERN!','DAS TOR BLEIBT OFFEN!']];
          this.emit('notice',{message:s.bossName+' · '+lines[m.boss][phase-2]});
          if(m.id==='E2M8'){s.map.hazards.push({x:phase===2?26:46,y:26,w:4,h:9,type:'slime'});s.map.revision=(s.map.revision||0)+1;}
        }
        while(s.bossAdds<Math.min(l.bossAdds.length,phase-1)){
          const a=l.bossAdds[s.bossAdds],add=enemy('boss_add_'+s.bossAdds,a.type||(s.bossAdds===0?'diana':'martin'),a.x,a.y,'boss_add');
          add.active=true;add.attackCooldown=1.6;this._syncAltitude(add,0,true);s.enemies.push(add);s.bossAdds++;this._refreshObjectives();this.emit('warp',{x:a.x,y:a.y});
        }
      }
      const z=s.map.zones.find(inside);if(z){s.roomId=z.id;s.roomName=z.name;}
    }
    _explore(){const s=this.state,p=s.player,m=s.map;for(let y=Math.max(0,Math.floor(p.y)-7);y<Math.min(m.height,Math.floor(p.y)+8);y++)for(let x=Math.max(0,Math.floor(p.x)-7);x<Math.min(m.width,Math.floor(p.x)+8);x++)if(Math.hypot(x+.5-p.x,y+.5-p.y)<7.2&&this.lineClear(p.x,p.y,x+.5,y+.5,true))m.explored[y][x]=true;}
    _saveCheckpoint(tier,label){
      if(this.state.arena)return;
      const s=this.state;s.checkpointTier=tier;s.checkpoint=label;
      this._checkpoint=this._snapshot();
      this.emit('checkpoint',{message:'KONTROLLPUNKT · '+label});
    }
    _snapshot(){
      const {map,layout,decor,...state}=this.state;
      // Static level geometry is rebuilt from the ID. Moving sectors use the saved clock.
      const explored=map.explored.map(row=>row.map(Number).join(''));
      const broken=decor.flatMap((d,i)=>d.broken?[i]:[]);
      return clone({state:{...state,explored,hazards:map.hazards,broken},rng:this._rng,seq:this._seq});
    }
    exportCheckpoint(live=false){
      if(!this._checkpoint||live&&this.state.phase!=='playing')return null;
      return {game:'tedoom',version:5,difficulty:this.difficulty,seed:this.seed,snapshot:live?this._snapshot():clone(this._checkpoint)};
    }
    _migrate(snapshot){
      const old=snapshot.state,i=old.levelIndex,m=LEVELS[indexOf(legacyId(i))];
      const v4Names=['HANGAR 01','NASSFUTTERWERK','KATHEDRALE DER DOSEN'];
      if(old.version!==4||!m||old.levelName!==v4Names[i]||old.theme!==m.theme||old.bossName!==BOSSES[m.boss].name)return null;
      const baseline=build(m,old.difficulty,true);
      for(const k of ['width','height','tiles','floorHeights','ceilingHeights'])if(JSON.stringify(old.map[k])!==JSON.stringify(baseline.map[k]))return null;
      const {map,decor,...state}=old;
      state.version=5;state.levelId=m.id;state.levelIndex=m.index;state.next=m.next;
      state.explored=map.explored.map(row=>row.map(Number).join(''));state.hazards=map.hazards;
      state.campaign={start:legacyId(old.campaign.startLevel),pistol:false,legacy:true,
        completed:old.campaign.completed.map(v=>({id:legacyId(v.levelIndex),time:v.time,stats:v.stats}))};
      const fresh=this.state;
      state.player={...fresh.player,...old.player};
      state.objectives={...fresh.objectives,...old.objectives,found:old.objectives.secret?['secret_panel']:[]};
      const merge=(base,list)=>[...base.map(a=>list.find(b=>b.id===a.id)||a),...list.filter(b=>!base.some(a=>a.id===b.id))];
      // V4 used the same stock for both skills. Keep taken flags and drops while
      // matching the new skill-dependent stock on the remaining shelves.
      if(baseline.pickups.some((p,i)=>['id','type','x','y','amount'].some(k=>old.pickups[i]?.[k]!==p[k])))return null;
      state.pickups=merge(fresh.pickups,old.pickups);
      fresh.pickups.forEach((p,i)=>{state.pickups[i].amount=p.amount;});
      state.enemies=merge(fresh.enemies,old.enemies);state.doors=merge(fresh.doors,old.doors);
      for(const e of state.enemies){
        if(e.type==='martin'&&e.state==='attack')e.state='burst';
        e.counted=e.hp<=0;e.dropped=state.pickups.some(p=>p.id==='drop_'+e.id);}
      state.stats={...state.stats,totalEnemies:fresh.stats.totalEnemies,totalItems:fresh.stats.totalItems,totalSecrets:fresh.stats.totalSecrets,
        items:state.pickups.filter(p=>!p.dropped&&p.taken).length};
      return {...snapshot,state};
    }
    _restore(snapshot){
      const s=snapshot.state,base=this.state,p=s.player,m=LEVELS[base.levelIndex],map=base.map;
      // v5 saves from before episode four ended at E3M8.
      if(s.levelId==='E3M8'&&s.next===null)s.next=m.next;
      const finiteFields=(obj,keys)=>keys.split(' ').every(k=>Number.isFinite(obj[k]));
      const validPos=a=>finiteFields(a,'x y')&&map.tiles[Math.floor(a.y)]?.[Math.floor(a.x)]===0;
      const unique=list=>new Set(list.map(t=>t.id)).size===list.length;
      const matches=(a,b,fields)=>fields.split(' ').every(k=>a[k]===b[k]);
      if(!Number.isInteger(snapshot.rng)||!Number.isInteger(snapshot.seq)||s.version!==5||s.phase!=='playing'||s.difficulty!==this.difficulty||
        s.levelId!==m.id||s.next!==m.next||!Number.isFinite(s.time)||s.time<0||!validPos(p)||
        !finiteFields(p,'angle z hp armor weaponCooldown fireAnim chargeTime hurt heal slow vx vy invulnerable walkDistance faceTime padLock suit god visor invisible')||
        p.hp<=0||p.hp>200||p.armor<0||p.armor>200||!Array.isArray(p.owned)||!p.owned.includes(p.weapon)||!p.owned.includes(1)||!p.owned.includes(2)||new Set(p.owned).size!==p.owned.length||p.owned.some(k=>!Number.isInteger(k)||!WEAPONS[k]))return false;
      for(const [pool,cap] of Object.entries(AMMO_CAPS))if(!Number.isInteger(p.ammo[pool])||p.ammo[pool]<0||p.ammo[pool]>cap*(p.pack?2:1))return false;
      const c=s.campaign;
      if(indexOf(c.start)<0||!Array.isArray(c.completed)||!unique(c.completed)||c.completed.length>=LEVELS.length)return false;
      let expected=c.start;
      for(const a of c.completed){
        const level=LEVELS[indexOf(a.id)];
        if(!level||a.id!==expected||!Number.isFinite(a.time)||a.time<0||a.id===s.levelId)return false;
        const next=c.completed[c.completed.indexOf(a)+1]?.id||m.id;
        if(next!==level.next&&next!==level.secret&&!(c.legacy&&level.legacy!=null&&next===legacyId(level.legacy+1)))return false;
        expected=next;
      }
      if(expected!==s.levelId)return false;
      if(s.explored.length!==map.height||s.explored.some(row=>typeof row!=='string'||row.length!==map.width||/[^01]/.test(row)))return false;
      if(!Array.isArray(s.hazards)||s.hazards.length>map.hazards.length+2||s.hazards.some(r=>!finiteFields(r,'x y w h')))return false;
      if(!Array.isArray(s.enemies)||!unique(s.enemies)||s.enemies.length>220||s.enemies.some(e=>!ENEMY[e.type]||!validPos(e)||
        !finiteFields(e,'hp maxHp radius z timer attackCooldown angle anim hit deadTime attackCount')||
        ['evadeUntil','evadeReady','evadeX','evadeY','volleyUntil'].some(k=>e[k]!==undefined&&!Number.isFinite(e[k]))||
        e.evadeUntil>s.time&&(!finiteFields(e,'evadeX evadeY')||Math.hypot(e.evadeX,e.evadeY)>1.001)||
        e.deathWeapon!==undefined&&(!Number.isInteger(e.deathWeapon)||e.deathWeapon<0||e.deathWeapon>9)||
        e.hp<0||e.hp>e.maxHp||e.radius!==ENEMY[e.type].radius))return false;
      if(base.enemies.some(b=>!s.enemies.some(e=>matches(b,e,'id type maxHp'))))return false;
      if(!Array.isArray(s.projectiles)||s.projectiles.length>512||s.projectiles.some(q=>!finiteFields(q,'x y z vx vy vz life radius damage')))return false;
      if(s.finisher&&(!s.enemies.some(e=>e.id===s.finisher.enemyId)||!finiteFields(s.finisher,'elapsed duration impactTime')))return false;
      if(!unique(s.pickups)||s.pickups.length>base.pickups.length+s.enemies.length||base.pickups.some((b,i)=>!matches(b,s.pickups[i],'id type x y amount')))return false;
      if(s.pickups.slice(base.pickups.length).some(a=>!a.dropped||!['mouse','food'].includes(a.type)||!validPos(a)))return false;
      // Before the gallery expansion, v5 saves ended one door earlier.
      const passage=base.doors.at(-1);
      if(passage?.id==='passage'&&s.doors.length===base.doors.length-1)
        s.doors.push({...passage});
      if(s.doors.length!==base.doors.length||s.doors.some((d,i)=>!matches(d,base.doors[i],'id x y requires hidden')||typeof d.locked!=='boolean'||typeof d.targetOpen!=='boolean'||
        !!d.timed!==!!base.doors[i].timed||d.timed&&d.open>0&&!Number.isFinite(d.hold)||!Number.isFinite(d.open)||d.open<0||d.open>1))return false;
      if(s.barrels.length!==base.barrels.length||s.barrels.some((b,i)=>!matches(b,base.barrels[i],'id x y maxHp core')||!Number.isFinite(b.hp)))return false;
      const o=s.objectives,t=s.stats;
      if(!Array.isArray(o.relays)||new Set(o.relays).size!==o.relays.length||
        o.relays.some(id=>!(base.layout.switch&&id==='napf_switch')&&!base.layout.stations.some(r=>r.id===id))||
        !Array.isArray(o.found)||new Set(o.found).size!==o.found.length||o.found.some(id=>!s.doors.some(d=>d.hidden&&d.id===id))||
        t.totalSecrets!==base.stats.totalSecrets||t.secrets!==o.found.length||t.totalItems!==base.stats.totalItems||t.items!==s.pickups.filter(q=>q.taken&&!q.dropped).length||
        t.totalEnemies!==base.stats.totalEnemies+s.enemies.filter(e=>e.summoned).length||t.kills!==s.enemies.filter(e=>e.counted).length)return false;
      // Keep saved actor IDs and combat state, refresh campaign identities.
      const identities=new Map(base.enemies.map(e=>[e.id,e]));
      for(const enemy of s.enemies){
        const source=identities.get(enemy.id)||ENEMY[enemy.type];
        enemy.face=source.face;
        enemy.label=source.label;
        if(source.crowned)enemy.crowned=true;else delete enemy.crowned;
      }
      map.explored=s.explored.map(row=>Array.from(row,c=>c==='1'));map.hazards=s.hazards;
      delete s.explored;delete s.hazards;
      if(s.broken!==undefined){
        if(!Array.isArray(s.broken)||s.broken.length>base.decor.length||new Set(s.broken).size!==s.broken.length)return false;
        const fragile=new Set(this._breakables());
        for(const i of s.broken){
          if(!Number.isInteger(i)||!fragile.has(base.decor[i]))return false;
          base.decor[i].broken=true;
        }
        delete s.broken;
      }
      this.state={...s,layout:base.layout,map,decor:base.decor,theme:m.theme,levelName:m.name,levelIndex:m.index,bossName:base.bossName};
      this._indexDoors();this._rng=snapshot.rng;this._seq=snapshot.seq;
      // Older v5 saves only carried the animation timer. Input itself never survives loading.
      p.firing=0;p.sawHit=clamp(finite(p.sawHit),0,.085);
      if(!Number.isFinite(p.lastShotTime)||p.lastShotTime>s.time)p.lastShotTime=p.fireAnim>0?s.time-WEAPONS[p.weapon].animation+p.fireAnim:null;
      this._refreshObjectives();this._mechanisms(0,true);p.z=this.floorAt(p.x,p.y);
      if(s.doors.some(d=>d.open<.85&&Math.floor(p.x)===d.x&&Math.floor(p.y)===d.y))return false;
      this._events=[];this._checkpoint=this._snapshot();return true;
    }
    importCheckpoint(data){
      try{
        if(data?.game!=='tedoom'||![4,5].includes(data.version)||!Object.hasOwn(skills,data.difficulty)||!Number.isInteger(data.seed))return false;
        const {state}=data.snapshot,id=data.version===4?legacyId(state.levelIndex):state.levelId;
        if(state.arena||indexOf(id)<0)return false;
        const fresh=new TedoomModel({level:id,difficulty:data.difficulty,seed:data.seed});
        const copy=clone(data.snapshot);
        if(!fresh._restore(data.version===4?fresh._migrate(copy):copy))return false;
        Object.assign(this,fresh);return true;
      }catch{return false;}
    }
    restartCheckpoint(){
      if(!this.importCheckpoint(this.exportCheckpoint()))return false;
      this.resetMotion();this.state.player.invulnerable=Math.max(.8,this.state.player.invulnerable);
      this.emit('checkpoint',{message:'KONTROLLPUNKT GELADEN · '+this.state.checkpoint});return true;
    }
    step(dt,input={}){
      if(this.state.phase!=='playing')return this.state;dt=clamp(finite(dt),0,.05);if(dt<=0)return this.state;
      const s=this.state,p=s.player;s.time+=dt;this._flowAge+=dt;
      if(s.finisher){
        this._updateFinisher(dt);this._useHeld=!!input.use;this._finishHeld=!!input.finish;
        // Resolve a finished wave before any suspended projectile gets a turn.
        if(s.arena&&!s.finisher)modes.update(this,dt);
        return s;
      }
      if(!input.fire||p.firing!==p.weapon)this.releaseFire();
      // dt is capped below every weapon interval. Carry only this frame's excess,
      // never idle time, and leave shot effects on the actual launch clock.
      const overrun=p.firing&&p.weaponCooldown>0?Math.max(0,dt-p.weaponCooldown):0;
      for(const key of['hurt','heal','fireAnim','weaponCooldown','sawActive','sawHit','slow','invulnerable','faceTime','suit','god','invisible','visor','padLock'])p[key]=Math.max(0,p[key]-dt);if(p.faceTime<=0)p.face='normal';
      p.angle=angleDiff(p.angle+clamp(finite(input.turn),-Math.PI,Math.PI));if(input.weapon)this.selectWeapon(input.weapon);
      if(input.finish&&!this._finishHeld)this.startFinisher();this._finishHeld=!!input.finish;
      if(input.use&&!this._useHeld)this.use();this._useHeld=!!input.use;if(s.phase!=='playing'||s.finisher)return s;
      this._mechanisms(dt);this._movePlayer(dt,input);
      // Everyone fires through the aperture that will be rendered this tick.
      for(const d of s.doors)if(d.targetOpen&&d.open<1){const before=d.open;d.open=Math.min(1,d.open+dt*1.55);if(before<.85&&d.open>=.85)this._flowAge=1;}
      this._updateCharge(dt);
      if(input.fire)this._fire(!!input.aimAssist,overrun);
      if(s.phase!=='playing')return s;this._pickupItems();this._updateProgress();this._updateEnemies(dt);this._updateProjectiles(dt);this._updateHazard(dt);
      modes.update(this,dt);
      if((this._revealTimer-=dt)<=0){this._explore();this._revealTimer=.2;}return s;
    }
  }
  TedoomModel.WEAPONS=WEAPONS;TedoomModel.ENEMY=ENEMY;TedoomModel.AMMO_CAPS=AMMO_CAPS;TedoomModel.makeMap=makeMap;TedoomModel.angleDiff=angleDiff;
  TedoomModel.SPAWN=SPAWN;TedoomModel.SWITCH=SWITCH;TedoomModel.BOWL=BOWL;TedoomModel.skills=skills;TedoomModel.legacyId=legacyId;
  TedoomModel.LEVELS=LEVELS;
  if(typeof module!=='undefined'&&module.exports)module.exports=TedoomModel;if(typeof window!=='undefined')window.TedoomModel=TedoomModel;
})();
