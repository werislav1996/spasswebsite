'use strict';
// Die Simulation kennt weder DOM noch Bildrate.
const WIDTH=320, PLAYER_Y=307, STEP=1/120, VALUE=[40,30,20,10];

// Die Standardpose definiert den Körper. Ohr, Flügel oder Klappe dürfen sich
// im Bild bewegen, ohne ein anderes Ziel aus einem Marschtakt zu machen.
const SPRITE_X=8, SPRITE_Y=5;
const bat=[
 'p...............p','ppp...p...p...ppp','pppp..ppppp..pppp','pphppppppppppphpp',
 'p.hhppdpppdpphh.p','..phppwpppwpphp..','..p.ppppdpppp.p..','....pprrrrrpp....',
 '.....rrwrwrr.....','......r...r......'
];
const fish=[
 '.........y.......','.......yyy.......','y....yyyyyyyyy...','yy..yyyywwwwyyy..',
 'yyyyyyyyyyydyyyy.','yoyyyoyyoyydyyyyy','yyyyyoyyoyyyoooo.','yy..oyyyyyyoyyyy.',
 'y....oooooooooo..','........oo.......','.........o.......'
];
const mouse=[
 '..vvv.......vvv..','.vvllv.....vllvv.','.vlllvvvvvvvlllv.','.vvvvlvvvvvlvvvv.',
 '..vvlvvvvvvvlvv..','...vvdvvvvvdvv...','...vvdvvvvvdvv...','..lllvlllllvlll..',
 'vvv.lllppplll.vvv','...llvllpllvl....','.vv...lllll...vv.','......v...v......'
];
const vacuum=[
 '.......cc........','.......c.........','...ccccccccccc...','..cwwwwwwwwwwcc..',
 '.cccdddddddddccc.','.ccddcdddddcddcc.','.ccddddddddddecc.','..eecccccccccee..',
 '...eeeeeeeeeee...','..cc..eeeee..cc..','.ee...ccccc...ee.'
];
const actors=[bat,fish,mouse,vacuum];
const actorKinds=['bat','fish','mouse','vacuum'];
const bodies=actors.map(rows=>rows.map(line=>{
  let bits=0;
  for(let x=0;x<line.length;x++)if(line[x]!=='.')bits|=1<<x;
  return bits;
}));
// Der gezackte Nachlauf der Gegner und die Flügel der Dose sind Dekoration.
function core(left,width,height){
  const columns=Array.from({length:width},(_,k)=>left+k).sort((a,b)=>Math.abs(a)-Math.abs(b));
  return {left,width,height,columns};
}
const SHOT=core(-1,3,5), BOLT=core(0,2,1);
const CAN={left:-6,width:12,top:-5,height:11};
const shotBits=(1<<SHOT.width)-1, round=Math.round;
const WARNING_TIME=.16;
const shelters=[46,122,198,274];
function makeShelter(x){
  const mask=new Uint8Array(38*22);
  for(let y=0;y<22;y++) for(let i=0;i<38;i++){
    const edge=Math.min(i,37-i);
    const ear=edge>=3 && edge<=12 && y>=Math.floor(Math.abs(edge-5)*.84);
    const body=y>=6 && edge>=Math.max(0,9-y);
    const arch=y>=15 && edge>=Math.max(10,29-y);
    const eye=(y===10||y===11)&&edge>=8&&edge<=12;
    if((ear||body)&&!arch&&!eye) mask[y*38+i]=1;
  }
  return {x:x-19,y:249,mask};
}
const waves=[
  {name:'Keil',cover:[57,160,263],drop:7},
  {name:'Flanken',cover:[72,128,192,248],drop:9},
  {name:'Raute',cover:[100,220],drop:10}
];
function gameState(arcade=false,wave=0,rng=Math.random,endless=false){
  const patternIndex=wave%waves.length;
  const fleet=[],pattern=arcade?waves[patternIndex]:null;
  for(let row=0;row<4;row++)for(let col=0;col<9;col++){
    const offset=Math.abs(col-4);
    let x=36+31*col,y=111+23*row;
    if(!arcade){
      if(row===0&&offset===4)continue;
    }else if(patternIndex===0){
      // Eine tiefe Spitze hinter der mittleren Deckung.
      if(offset===4)continue;
      y+=10*(3-offset);
    }else if(patternIndex===1){
      // Freier Mittelgang, zwei vorstehende Aussenflügel.
      if(!offset)continue;
      y+=6*(offset-1);
    }else{
      if(offset>[1,3,4,2][row])continue;
      x=160+(col-4)*29;y+=10;
    }
    if(endless)y+=Math.min(30,wave*3);
    fleet.push({row,col,x,y});
  }
  return {state:'ready',arcade,wave,endless,fleet,shields:(pattern?.cover||shelters).map(makeShelter),x:160,score:0,lives:3,
    dx:1,march:.42,beat:0,fireIn:1.64,incoming:[],shot:null,bonus:null,
    bonusIn:5.5,invul:0,t:0,fx:[],salvo:0,warning:null,rng,tilt:0,recoil:0};
}
function advanceWave(g){
  if(g.mission)return advanceRoom(g);
  if(g.state!=='between'||!g.arcade||(!g.endless&&!waves[g.wave+1]))return g;
  const next=gameState(true,g.wave+1,g.rng,g.endless);
  next.score=g.score;next.lives=g.endless?g.lives:Math.min(3,g.lives+1);next.t=g.t;
  return next;
}

function burst(g,x,y,color,duration=.32,points=0,kind='',dy=0){
  g.fx.push({x,y,color,duration,life:duration,points,kind,dy});
}
// Bei mehreren gleichzeitig berührten Spalten die Mitte bevorzugen.
// So liegt der Mittelpunkt des Kraters immer auf intaktem Material.
function hitCover(g,x,y,shape,emit){
  const left=x+shape.left, right=left+shape.width-1;
  for(const b of g.shields){
    const j=y-b.y;
    if(j<0||j>=22||right<b.x||left>=b.x+38)continue;
    for(const offset of shape.columns){
      const i=x+offset-b.x;
      if(i<0||i>=38||!b.mask[j*38+i])continue;
      for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
        if(i+dx>=0&&i+dx<38&&j+dy>=0&&j+dy<22&&dx*dx+dy*dy<=10)
          b.mask[(j+dy)*38+i+dx]=0;
      }
      burst(g,b.x+i,y,'#78ffcc',.26,0,'cover',shape===SHOT?-1:1);
      emit('cover');
      return true;
    }
  }
  return false;
}
function touchesBody(a,left,y,height){
  const rows=bodies[a.row], top=y-round(a.y)+SPRITE_Y;
  if(top>=rows.length||top+height<=0)return false;
  const offset=left-round(a.x)+SPRITE_X;
  if(offset>=actors[a.row][0].length||offset+SHOT.width<=0)return false;
  const bits=offset<0?shotBits>>>-offset:shotBits<<offset;
  for(let j=Math.max(0,top);j<top+height&&j<rows.length;j++)
    if(rows[j]&bits)return true;
  return false;
}
function finish(g,state,emit){
  g.warning=null;g.state=state;emit(state);
}
function nextSalvo(g){
  g.warning=null;
  g.fireIn=.66+g.fleet.length*.018+g.rng()*.32;
}
// Beim Vormarsch eines Ziels ist auch die Seite des fliegenden Kerns
// exponiert. Im freien Flug kommt nur die vordere Zeile neu hinzu.
function checkShot(g,emit,full=true){
  if(!g.shot)return false;
  const x=round(g.shot.x),y=round(g.shot.y),left=x+SHOT.left,height=full?SHOT.height:1;
  if(y<82){g.shot=null;return true}
  for(let j=0;j<height;j++){
    if(hitCover(g,x,y+j,SHOT,emit)){g.shot=null;return true}
  }
  for(const a of g.fleet){
    if(!touchesBody(a,left,y,height))continue;
    g.shot=null;g.fleet.splice(g.fleet.indexOf(a),1);
    if(g.warning?.foe===a){
      if(g.mission)g.warning=null;
      else nextSalvo(g);
    }
    const points=VALUE[a.row];
    g.score+=points;
    burst(g,a.x,a.y,'#aaffee',.4,points,actorKinds[a.row]);
    emit('hit',a.row);
    if(!g.mission&&!g.fleet.length)finish(g,g.arcade&&(g.endless||waves[g.wave+1])?'between':'won',emit);
    return true;
  }
  if(g.mission){
    for(let j=0;j<height;j++)if(missionContact(g,x,y+j,emit)){g.shot=null;return true}
  }
  if(g.bonus){
    const c=g.bonus,cx=round(c.x)+CAN.left,cy=round(c.y)+CAN.top;
    if(left<cx+CAN.width&&left+SHOT.width>cx&&y<cy+CAN.height&&y+height>cy){
      g.shot=null;g.bonus=null;g.score+=125;
      burst(g,c.x,c.y,'#ffdc62',.4,125,'can');emit('can');return true;
    }
  }
  return false;
}
function fire(g,emit){
  if(g.state!=='playing'||g.shot||g.mission?.outro)return;
  g.shot={x:round(g.x),y:PLAYER_Y-11};g.recoil=1;
  emit('fire');
  checkShot(g,emit);
}

function clearUnder(g,a){
  const rows=bodies[a.row],top=round(a.y)-SPRITE_Y,left=round(a.x)-SPRITE_X;
  for(const b of g.shields){
    if(top+rows.length<=b.y||top>=b.y+22||left>=b.x+38||left+actors[a.row][0].length<=b.x)continue;
    for(let j=0;j<rows.length;j++){
      const y=top+j-b.y;
      if(y<0||y>=22)continue;
      for(let bits=rows[j],x=left-b.x;bits;bits>>>=1,x++)
        if((bits&1)&&x>=0&&x<38)b.mask[y*38+x]=0;
    }
  }
}
// Alle Körper bewegen sich gemeinsam um je einen Rasterpunkt. Kollisionen
// vor dem Abräumen prüfen, damit Deckung auch bei Gleichstand schützt.
function moveFleet(g,dx,dy,emit){
  const n=Math.max(Math.abs(dx),Math.abs(dy));
  for(let i=0;i<n;i++){
    for(const a of g.fleet){a.x+=dx/n;a.y+=dy/n}
    checkShot(g,emit);
    if(g.state!=='playing'||g.mission?.outro)return;
    for(const a of g.fleet)clearUnder(g,a);
  }
}
function formation(g,emit){
  const edge=g.fleet.some(a=>a.x+g.dx*4<12||a.x+g.dx*4>308);
  if(edge)g.dx*=-1;
  moveFleet(g,edge?0:g.dx*4,edge?(g.arcade?waves[g.wave%waves.length].drop:8):0,emit);
  if(g.state!=='playing')return;
  g.march+=.061+.36*(g.fleet.length/34)**.86;
  emit('step',g.beat++);
  if(g.fleet.some(a=>a.y+7>=PLAYER_Y-9))finish(g,'lost',emit);
}
// Für alle Spielarten dieselbe Vorderreihe und dieselbe Zielwahl.
function frontShooter(g,eligible){
  const front=new Map();
  for(const a of g.fleet){
    if(eligible&&!eligible(a))continue;
    if(!front.has(a.col)||a.y>front.get(a.col).y)front.set(a.col,a);
  }
  if(!front.size)return null;
  const choices=[...front.values()].sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x));
  return choices[g.salvo%3===0?0:Math.floor(g.rng()*choices.length)];
}
function shootBack(g,dt,emit){
  g.fireIn-=dt;
  if(g.fireIn>WARNING_TIME)return;
  if(g.incoming.length>=3){nextSalvo(g);return}
  if(!g.warning){
    const foe=frontShooter(g);
    if(!foe)return;
    g.salvo++;
    g.fireIn=Math.max(g.fireIn,WARNING_TIME-STEP);
    g.warning={foe,vx:0};
    emit('warn');
  }else if(g.fireIn<=0){
    const a=g.warning.foe;
    if(g.fleet.includes(a))g.incoming.push({x:a.x,y:a.y+7});
    nextSalvo(g);
  }
}
function classicStep(g,dt,emit){
  g.march-=dt;
  if(g.march<=0)formation(g,emit);
  if(g.state!=='playing')return;
  if(g.bonus){
    g.bonus.x+=dt*55;
    if(g.bonus.x>335)g.bonus=null;
    else checkShot(g,emit);
  }else if((g.bonusIn-=dt)<=0){
    g.bonus={x:-14,y:91};g.bonusIn=8;emit('bonus');
  }
}
function moveBolt(g,b,dt,emit){
  const dx=(b.vx||0)*dt,dy=dt*92;
  let x=round(b.x),y=round(b.y);
  const endX=round(b.x+dx),endY=round(b.y+dy),sx=Math.sign(dx);
  // Bei schrägem Flug die Grenzen der gerundeten Pixel in zeitlicher
  // Reihenfolge besuchen, auch wenn beide Achsen im selben Takt wechseln.
  for(;;){
    if(y>=331||hitCover(g,x,y,BOLT,emit))return true;
    const left=x+BOLT.left,player=round(g.x);
    if(left<=player+13&&left+BOLT.width>player-13&&Math.abs(y-PLAYER_Y)<=8){
      if(!g.invul){
        g.lives--;g.invul=1.6;
        burst(g,g.x,PLAYER_Y,'#ff777c',.32,0,'ouch');emit('ouch');
        if(!g.lives)finish(g,'lost',emit);
      }
      return true;
    }
    if(x===endX&&y===endY)break;
    const tx=x===endX?Infinity:(x+.5*sx-b.x)/dx;
    const ty=y===endY?Infinity:(y+.5-b.y)/dy;
    if(tx<=ty)x+=sx;
    if(ty<=tx)y++;
  }
  b.x+=dx;b.y+=dy;
  return false;
}
function step(g,dt,axis,emit){
  if(g.state!=='playing')return;
  g.t+=dt;
  // Nach genau 192 Schritten darf kein Rundungsrest der 1,6 s übrig sein.
  g.invul=g.invul>dt+1e-9?g.invul-dt:0;
  g.recoil=Math.max(0,g.recoil-dt/.09);
  if(g.fx.length)g.fx=g.fx.filter(p=>(p.life-=dt)>0);
  if(g.mission?.outro)axis=0;
  const old=g.x;
  g.x=Math.min(304,Math.max(16,g.x+axis*123*dt));
  const lean=Math.sign(g.x-old),rate=dt/(lean ? .045 : .075);
  g.tilt+=Math.max(-rate,Math.min(rate,lean-g.tilt));
  if(g.mission)missionStep(g,dt,emit);
  else classicStep(g,dt,emit);
  if(g.state!=='playing'||g.mission?.outro)return;
  if(g.shot){
    const b=g.shot,dy=dt*225,n=Math.ceil(dy);
    for(let part=0;part<n;part++){
      b.y-=dy/n;
      if(checkShot(g,emit,false))break;
    }
  }
  if(g.state!=='playing'||g.mission?.outro)return;
  if(g.mission)warehouseFire(g,dt,emit);
  else shootBack(g,dt,emit);
  for(let i=g.incoming.length-1;i>=0;i--){
    if(moveBolt(g,g.incoming[i],dt,emit))g.incoming.splice(i,1);
    if(g.state!=='playing')return;
  }
}
