'use strict';
// Alarm im Dosenlager. Alle Bewegungen, Ansagen und Fenster laufen auf der Spieluhr.
const BELT_SPEED=32, CRATE_EXIT=.48, MOTOR_WAIT=1.35, MOTOR_WINDOW=2.5;
const ROOM_END=1.35, BOSS_END=2.15;
const rewards={lock:75,clip:40,switch:90,fuse:120,brush:50,motor:150};
// Eine Reihe enthält [Typ, Höhe, x-Positionen]. Der Takt läuft auch ohne Wachen weiter.
const rooms=[
  {name:'Martins Wareneingang',cover:[46,126,194,274],march:.46,span:16,first:4.6,period:1.85,
    rows:[[3,181,[32,56,220,244,280]]]},
  {name:'Dianas Förderband',cover:[48,194,272],march:.55,span:16,first:4.8,period:1.6,
    rows:[[0,137,[56,126,194,264]],[1,159,[56,126,194,264]]]},
  {name:'Laras Sicherungskasten',cover:[40,122,198,280],march:1.35,span:16,first:4.2,period:1.48,
    rows:[[2,139,[40,72,104]],[1,161,[216,248,280]]]},
  {name:'Ted gegen den Chefsauger',cover:[69,251],march:.26,span:28,first:3.8,period:1.72,rows:[]}
];
function objective(kind,x,y,w,h,need=1,open=true){
  return {kind,x,y,w,h,need,open,hits:0,done:false};
}
function missionState(room=0,practice=false,rng=Math.random){
  const g=gameState(false,0,rng),plan=rooms[room];
  g.practice=practice;g.wave=room;
  g.fleet=[];g.shields=plan.cover.map(makeShelter);
  g.fireIn=plan.first;g.march=plan.march;
  const m=g.mission={name:plan.name,offset:0,targets:[],outro:0};
  for(const [row,y,xs] of plan.rows){
    for(const x of xs)g.fleet.push({row,col:x,x,y,circuit:Number(x>160)});
  }
  if(room===0)m.targets=[88,160,232].map(x=>objective('lock',x,148,13,13));
  if(room===1){
    m.crate={x:46,y:208,index:0,passes:0,release:0};
    loadClips(m);
  }
  if(room===2)m.targets=[
    objective('switch',88,191,17,15),objective('switch',232,191,17,15,1,false),
    objective('fuse',160,146,17,17,1,false)
  ];
  if(room===3){
    m.boss={x:160,y:159,window:0,wait:0};
    m.targets=[objective('brush',119,186,29,15,2),objective('brush',201,186,29,15,2),
      objective('motor',160,163,23,21,3,false)];
  }
  brief(g);
  return g;
}
function advanceRoom(g){
  if(g.state!=='between'||g.practice||!rooms[g.wave+1])return g;
  const next=missionState(g.wave+1,false,g.rng);
  next.lives=Math.min(3,g.lives+1);next.score=g.score;next.t=g.t;
  return next;
}
function loadClips(m){
  m.targets=[-14,14].map(dx=>objective('clip',Math.round(m.crate.x)+dx,211,9,11));
}
function brief(g){
  const m=g.mission,done=m.targets.filter(a=>a.done).length;
  const [left,right,centre]=m.targets;
  if(g.wave===0){
    m.progress='RIEGEL '+done+'/3';
    m.hint=done?'NUTZE DIE LÜCKE IM TAKT':'TRIFF DIE DREI RIEGEL';
  }else if(g.wave===1){
    m.progress='KLAMMERN '+(2*m.crate.index+done)+'/6';
    m.hint=m.crate.release?'KISTE FREI!':'ZIELE VOR DIE BLINKENDEN KLAMMERN';
  }else if(g.wave===2){
    m.progress=done<2?'SCHALTER '+done+'/2':'SICHERUNG '+(done-2)+'/1';
    m.hint=done<2?'TRIFF DEN OFFENEN SCHALTER':'JETZT DIE SICHERUNG IN DER MITTE';
  }else{
    m.progress=done<2?'BÜRSTEN '+(left.hits+right.hits)+'/4':'MOTOR '+centre.hits+'/3';
    m.hint=done<2?'TRIFF JEDE BÜRSTE ZWEIMAL':centre.open?'MOTOR OFFEN! JETZT FEUERN':'WARTE AUF DIE OFFENE KLAPPE';
  }
  if(m.outro)m.hint=['MARTIN ÖFFNET DAS ROLLTOR','DIANA LIEFERT NEUE DECKUNG','LARA LEGT DEN HEBEL UM','DIE LETZTE DOSE!'][g.wave];
}
function completeRoom(g,emit){
  g.mission.outro=STEP/(g.mission.boss ? BOSS_END : ROOM_END);
  g.incoming=[];g.warning=null;g.shot=null;
  brief(g);emit('clear');
}
function missionContact(g,x,y,emit){
  const m=g.mission;
  const a=m.targets.find(t=>!t.done&&Math.abs(y-t.y)<t.h/2&&
    x+SHOT.left<=t.x+(t.w-1)/2&&x+SHOT.left+SHOT.width-1>=t.x-(t.w-1)/2);
  if(!a)return false;
  if(!a.open){
    burst(g,x,y,'#93a4ca',.14);emit('block');return true;
  }
  const points=rewards[a.kind];
  g.score+=points;
  burst(g,a.x,a.y,'#ffe181',.32,points);
  a.done=++a.hits===a.need;
  const [left,right,centre]=m.targets;
  if(a.kind==='switch'){
    if(g.warning?.foe&&m.targets[g.warning.foe.circuit].done)g.warning=null;
    centre.open=left.done&&right.done;
  }
  if(g.wave===3&&left.done&&right.done){
    // Auch nach einem frühen Treffer kommt der nächste Punkt erst im nächsten Fenster.
    centre.open=false;m.boss.window=0;m.boss.wait=MOTOR_WAIT;
  }
  if(m.targets.every(t=>t.done)){
    if(m.crate&&m.crate.index<2)m.crate.release=CRATE_EXIT;
    else {completeRoom(g,emit);return true}
  }
  brief(g);
  emit('target');
  return true;
}
function moveCrate(g,dt,emit){
  const m=g.mission,c=m.crate;
  if(c.release>0){
    c.release=Math.max(0,c.release-dt);
    if(c.release>0)return;
    c.index++;c.x=-24;c.passes=0;loadClips(m);brief(g);
  }
  const old=Math.round(c.x);
  c.x+=dt*BELT_SPEED;
  // Ein Umlauf versetzt dieselbe Kiste. Erst eine Befreiung erzeugt neue Klammern.
  if(c.x>344){c.x=-24;c.passes++}
  if(Math.round(c.x)===old)return;
  m.targets[0].x=Math.round(c.x)-14;m.targets[1].x=Math.round(c.x)+14;
  if(g.shot)checkShot(g,emit);
}
function motorClock(g,dt){
  const m=g.mission,b=m.boss,engine=m.targets[2];
  if(b.wait>0){
    b.wait=Math.max(0,b.wait-dt);
    if(!b.wait){b.window=MOTOR_WINDOW;engine.open=true;brief(g)}
  }else if(b.window>0){
    b.window=Math.max(0,b.window-dt);
    if(!b.window){b.wait=MOTOR_WAIT;engine.open=false;brief(g)}
  }
}
function warehouseMarch(g,emit){
  const m=g.mission,plan=rooms[g.wave];
  g.march+=plan.march;emit('step',g.beat++);
  const stride=m.boss?2:4;
  if(Math.abs(m.offset+g.dx*stride)>plan.span)g.dx*=-1;
  const dx=g.dx*stride;
  if(m.boss&&g.warning)return; // Fest markierte Spuren bis zum Schuss halten.
  m.offset+=dx;
  if(g.fleet.length)moveFleet(g,dx,0,emit);
  if(m.outro)return;
  if(g.wave===2){
    for(let i=0;i<2;i++){
      const a=m.targets[i];
      a.open=a.done||Math.floor(g.beat/2)%2===i;
    }
  }
  if(g.wave!==0&&!m.boss)return;
  // Auch ein bereits fliegender Schuss kann seitlich von einem Ziel berührt werden.
  const moving=m.boss?m.targets:[m.targets[1]];
  for(let k=0;k<stride;k++){
    if(m.boss)m.boss.x+=g.dx;
    for(const t of moving)t.x+=g.dx;
    if(g.shot)checkShot(g,emit);
    if(m.outro)break;
  }
}
function warehouseWarning(g){
  const m=g.mission;
  if(m.boss){
    const x=m.boss.x,aim=Math.min(x+54,Math.max(x-54,Math.round(g.x)));
    const lanes=[{x:aim,y:197,vx:0}];
    if(g.salvo>0&&m.targets[0].done&&m.targets[1].done)
      lanes.push({x:aim+(aim>x?-42:42),y:197,vx:0});
    return {lanes};
  }
  const foe=frontShooter(g,a=>g.wave!==2||!m.targets[a.circuit].done);
  if(!foe)return null;
  const vx=m.crate&&g.salvo%2===0?(foe.x<g.x?26:-26):0;
  return {foe,vx};
}
function warehouseFire(g,dt,emit){
  const m=g.mission,lead=m.boss ? .55 : .38;
  g.fireIn-=dt;
  if(g.fireIn>lead)return;
  if(!g.warning){
    const plan=warehouseWarning(g);
    if(!plan||g.incoming.length+(plan.lanes?.length||1)>3){
      g.fireIn=rooms[g.wave].period;return;
    }
    g.fireIn=lead;g.warning=plan;emit('warn');return;
  }
  if(g.fireIn>0)return;
  const {lanes,foe,vx}=g.warning;
  if(lanes)g.incoming.push(...lanes);
  else g.incoming.push({x:foe.x,y:foe.y+7,vx});
  g.warning=null;g.salvo++;g.fireIn=rooms[g.wave].period;
}
function missionStep(g,dt,emit){
  const m=g.mission;
  if(m.outro){
    m.outro=Math.min(1,m.outro+dt/(m.boss?BOSS_END:ROOM_END));
    if(m.outro===1){
      g.state=g.practice||m.boss?'won':'between';emit(g.state);
    }
    return;
  }
  if(m.crate)moveCrate(g,dt,emit);
  if(m.outro)return;
  if(m.boss)motorClock(g,dt);
  if((g.march-=dt)<=0)warehouseMarch(g,emit);
}
