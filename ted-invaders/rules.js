'use strict';
// Die Simulation kennt weder DOM noch Bildrate.
const WIDTH=320, PLAYER_Y=307, STEP=1/120, VALUE=[40,30,20,10];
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
function gameState(arcade=false,wave=0){
  const fleet=[],pattern=arcade?waves[wave]:null;
  for(let row=0;row<4;row++)for(let col=0;col<9;col++){
    const offset=Math.abs(col-4);
    let x=36+31*col,y=111+23*row;
    if(!arcade){
      if(row===0&&offset===4)continue;
    }else if(wave===0){
      // Eine tiefe Spitze hinter der mittleren Deckung.
      if(offset===4)continue;
      y+=10*(3-offset);
    }else if(wave===1){
      // Freier Mittelgang, zwei vorstehende Aussenflügel.
      if(!offset)continue;
      y+=6*(offset-1);
    }else{
      if(offset>[1,3,4,2][row])continue;
      x=160+(col-4)*29;y+=10;
    }
    fleet.push({row,col,x,y});
  }
  return {state:'ready',arcade,wave,fleet,shields:(pattern?.cover||shelters).map(makeShelter),x:160,score:0,lives:3,
    dx:1,march:.42,beat:0,fireIn:1.64,incoming:[],shot:null,bonus:null,
    bonusIn:5.5,invul:0,t:0,fx:[],salvo:0};
}
function advanceWave(g){
  if(g.state!=='between'||!g.arcade||!waves[g.wave+1])return g;
  const next=gameState(true,g.wave+1);
  next.score=g.score;next.lives=Math.min(3,g.lives+1);next.t=g.t;
  return next;
}
function hitCover(g,x,y){
  for(const b of g.shields){
    const i=Math.round(x-b.x),j=Math.round(y-b.y);
    if(i<0||i>37||j<0||j>21||!b.mask[j*38+i])continue;
    for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
      if(i+dx>=0&&i+dx<38&&j+dy>=0&&j+dy<22&&dx*dx+dy*dy<=10)
        b.mask[(j+dy)*38+i+dx]=0;
    }
    burst(g,x,y,'#78ffcc',.18);
    return true;
  }
  return false;
}
function burst(g,x,y,color,duration=.32,points=0){
  g.fx.push({x,y,color,duration,life:duration,points});
}
function fire(g,emit){
  if(g.state!=='playing'||g.shot)return;
  g.shot={x:Math.round(g.x),y:PLAYER_Y-11};
  emit('fire');
}
function formation(g,emit){
  const edge=g.fleet.some(a=>a.x+g.dx*4<12||a.x+g.dx*4>308);
  if(edge)g.dx*=-1;
  for(const a of g.fleet){
    if(edge)a.y+=g.arcade?waves[g.wave].drop:8; else a.x+=g.dx*4;
    if(a.y>=239)for(const b of g.shields){
      if(Math.abs(a.x-b.x-19)>30)continue;
      for(let y=Math.max(0,a.y-b.y-6);y<Math.min(22,a.y-b.y+7);y++)
        for(let x=Math.max(0,a.x-b.x-9);x<Math.min(38,a.x-b.x+10);x++) b.mask[y*38+x]=0;
    }
  }
  g.march+=.061+.36*(g.fleet.length/34)**.86;
  emit('step',g.beat++);
  if(g.fleet.some(a=>a.y+7>=PLAYER_Y-9)){g.state='lost';emit('lost')}
}
function shootBack(g){
  const front=new Map();
  for(const a of g.fleet)front.set(a.col,a);
  const choices=[...front.values()].sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x));
  const a=choices[g.salvo++%3===0?0:Math.floor(Math.random()*choices.length)];
  g.incoming.push({x:a.x,y:a.y+7});
}
function step(g,dt,axis,emit){
  if(g.state!=='playing')return;
  g.t+=dt;
  g.x=Math.min(304,Math.max(16,g.x+axis*123*dt));
  g.invul=Math.max(0,g.invul-dt);
  g.fx=g.fx.filter(p=>(p.life-=dt)>0);
  g.march-=dt;
  if(g.march<=0)formation(g,emit);
  if(g.state!=='playing')return;
  if((g.fireIn-=dt)<=0){
    if(g.incoming.length<3)shootBack(g);
    g.fireIn=.66+g.fleet.length*.018+Math.random()*.32;
  }
  if(g.bonus){
    g.bonus.x+=dt*55;
    if(g.bonus.x>335)g.bonus=null;
  }else if((g.bonusIn-=dt)<=0){
    g.bonus={x:-14,y:91};g.bonusIn=8;emit('bonus');
  }
  if(g.shot){
    const b=g.shot,dy=dt*225;
    // Ein-Pixel-Teilschritte lassen auch dünne Reste der Deckung stehen.
    for(let part=0,n=Math.ceil(dy);part<n;part++){
      b.y-=dy/n;
      if(b.y<82||hitCover(g,b.x,b.y)){g.shot=null;break}
      const foe=g.fleet.find(a=>Math.abs(b.x-a.x)<=9&&Math.abs(b.y-a.y)<=6);
      const can=g.bonus&&Math.abs(b.x-g.bonus.x)<=11&&Math.abs(b.y-g.bonus.y)<=5;
      if(!foe&&!can)continue;
      const target=foe||g.bonus,points=foe?VALUE[foe.row]:125;
      if(foe)g.fleet.splice(g.fleet.indexOf(foe),1); else g.bonus=null;
      g.score+=points;g.shot=null;
      burst(g,target.x,target.y,foe?'#aaffee':'#ffdc62',.4,points);
      emit('hit');
      if(!g.fleet.length){
        g.state=g.arcade&&waves[g.wave+1]?'between':'won';
        emit(g.state);return;
      }
      break;
    }
  }
  for(let i=g.incoming.length-1;i>=0;i--){
    const bullet=g.incoming[i];
    bullet.y+=dt*92;
    if(bullet.y>=331||hitCover(g,bullet.x,bullet.y)){g.incoming.splice(i,1);continue}
    if(Math.abs(bullet.x-g.x)<14&&Math.abs(bullet.y-PLAYER_Y)<=8){
      g.incoming.splice(i,1);
      if(g.invul>0)continue;
      g.lives--;g.invul=1.6;burst(g,g.x,PLAYER_Y,'#ff777c');emit('ouch');
      if(!g.lives){g.state='lost';emit('lost');return}
    }
  }
}
