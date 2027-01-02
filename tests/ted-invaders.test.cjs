const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {join}=require('node:path');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const js=readFileSync(join(__dirname,'../ted-invaders/rules.js'),'utf8');
let seed=142;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const {gameState,step,fire,formation,STEP,advanceWave,actors,touchesBody}=runInNewContext(js+';({gameState,step,fire,formation,STEP,advanceWave,actors,touchesBody})',{Math:math});
function start(){
  const g=gameState();g.state='playing';return g;
}
function tick(g,count,axis=0){
  for(let n=0;n<count;n++)step(g,STEP,axis,()=>{});
}
const shoot=g=>fire(g,()=>{});
const solid=shield=>shield.mask.reduce((a,b)=>a+b,0);
test('Ein Schuss, ein Treffer. Pause friert Formation und Schüsse ein',()=>{
  const g=start();shoot(g);tick(g,12);const old=g.shot;shoot(g);
  assert.equal(g.shot,old);g.state='paused';
  const before=JSON.stringify(g);tick(g,200,1);assert.equal(JSON.stringify(g),before);
  g.state='playing';tick(g,55);assert.equal(g.score,10);assert.equal(g.fleet.length,33);
  assert.equal(g.shot,null);
});
test('Beide Seiten beschädigen die Deckung. Eine neue Runde füllt sie auf',()=>{
  const g=start(),cover=g.shields[0],original=solid(cover);
  g.x=46;shoot(g);tick(g,34);
  const dent=solid(cover);assert.ok(dent<original);
  g.incoming.push({x:46,y:241});tick(g,30);
  assert.ok(solid(cover)<dent);assert.equal(solid(start().shields[0]),original);
});
test('Die Formation fällt am Rand und beschleunigt bei wenigen Gegnern',()=>{
  const g=start();g.march=0;formation(g,()=>{});const slow=g.march;
  g.fleet=[{x:308,y:210,col:8,row:2}];g.march=0;
  formation(g,()=>{});assert.equal(g.fleet[0].y,218);assert.equal(g.dx,-1);
  assert.ok(g.march<slow);
  g.fleet[0].x=12;g.fleet[0].y=289;formation(g,()=>{});
  assert.equal(g.state,'lost');
});
test('Bonusdose, Trefferpause, drei Leben und kein Nachschuss nach dem Ende',()=>{
  const g=start();g.fleet=g.fleet.filter(a=>a.col===0);g.bonus={x:111,y:91};
  shoot(g);tick(g,115);assert.equal(g.score,125);
  for(let k=0;k<3;k++){
    g.invul=0;g.incoming=[{x:g.x,y:301},{x:g.x,y:301}];tick(g,2);assert.equal(g.lives,2-k);
  }
  assert.equal(g.state,'lost');shoot(g);assert.equal(g.shot,null);
});

// Der Testpilot wählt nur Richtung und Schuss. Die Runde läuft mit allen Gegnern.
function route(g){
 const threat=g.incoming.find(b=>b.y>258&&b.y<315&&Math.abs(b.x-g.x)<19);
 if(threat){
  const avoid=threat.x>g.x?-1:1;
  return g.x<34?1:g.x>286?-1:avoid;
 }
 const targets=g.fleet.map(a=>{
  const flight=(290-a.y)/225, interval=.061+.36*(g.fleet.length/34)**.86;
  const x=a.x+g.dx*4*Math.max(0,Math.ceil((flight-g.march)/interval));
  const blocked=g.shields.some(b=>x>=b.x&&x<b.x+38);
  return {x,cost:Math.abs(x-g.x)+(blocked?58:0)-a.row*3};
 }).sort((a,b)=>a.cost-b.cost);
 const gap=targets[0].x-g.x;
 if(Math.abs(gap)<=7||g.x<17&&gap<0||g.x>303&&gap>0)shoot(g);
 return Math.abs(gap)<2?0:Math.sign(gap);
}
function run(key,g=start()){
 seed=key;g.state='playing';
 let axis=0;
 for(let n=0;n<24000&&g.state==='playing';n++){
  if(n%5===0)axis=route(g);
  tick(g,1,axis);
 }
 return g;
}
test('Die ganze Formation lässt sich mit Richtung und Feuer besiegen',()=>{
  const g=run(84);
  assert.equal(g.state,'won');assert.equal(g.fleet.length,0);
  assert.equal(g.score,820);assert.ok(g.lives>0);
  const score=g.score;tick(g,600);assert.equal(g.score,score);
});

test('Klassik, Keil, Flanken und Raute mit demselben Piloten und 50 gleichen Seeds',()=>{
  for(const wave of [-1,0,1,2]){
    const times=[];
    for(let key=1;key<=50;key++){
      const g=run(key,gameState(wave>=0,Math.max(0,wave)));
      if(g.state===([0,1].includes(wave)?'between':'won'))times.push(g.t);
    }
    console.log(wave,times.length,Math.min(...times).toFixed(2),Math.max(...times).toFixed(2));
    assert.equal(times.length,50);
    const g=gameState(wave>=0,Math.max(0,wave));g.state='playing';
    assert.equal(g.shields.length,[4,3,4,2][wave+1]);
    for(const b of g.shields){
      const amount=solid(b);g.x=b.x+19;shoot(g);tick(g,32);
      assert.ok(solid(b)<amount);
      const dent=solid(b);g.incoming.push({x:g.x,y:244});tick(g,20);
      assert.ok(solid(b)<dent);
    }
  }
});
test('Arcade trägt Punkte und Leben weiter und räumt die alten Geschosse ab',()=>{
  let g=gameState(true);
  for(let wave=0;wave<3;wave++){
    const score=g.score;
    run(84,g);
    assert.ok(g.score>score);
    if(wave===2){assert.equal(g.state,'won');break}
    assert.equal(g.state,'between');
    const next=advanceWave(g);
    assert.equal(next.score,g.score);assert.equal(next.lives,Math.min(g.lives+1,3));
    assert.equal(next.incoming.length,0);assert.equal(next.shot,null);g=next;
  }
});

// Dieselben Fahrbefehle wie bei der Reproduktion am linken Rand von Bunker 2.
test('Fünf Schusslinien ab Start, ohne sichtbares Eindringen in die Deckung',()=>{
  for(const [left,x,loss,score,target] of [
    [5,155,0,20,'2/4'],[6,154,0,0,null],[56,103,13,0,null],
    [57,102,13,0,null],[58,101,0,10,'3/2']
  ]){
    const g=start(),b=g.shields[1],before=b.mask.slice(),fleet=[...g.fleet],events=[];
    tick(g,left,-1);shoot(g);
    assert.equal(g.shot.x,x);
    for(let i=0;i<130&&g.shot;i++){
      const y=Math.round(g.shot.y);
      for(let j=y;j<y+5;j++)for(let k=x-1;k<=x+1;k++){
        if(j>=b.y&&j<b.y+22&&k>=b.x&&k<b.x+38)
          assert.equal(b.mask[(j-b.y)*38+k-b.x],0,'Schuss im Material nach '+left+' Schritten');
      }
      step(g,STEP,0,event=>{if(event!=='step')events.push(event)});
    }
    assert.equal(g.shot,null);
    assert.equal(g.score,score);
    assert.deepEqual(fleet.filter(a=>!g.fleet.includes(a)).map(a=>a.row+'/'+a.col),target?[target]:[]);
    assert.equal(before.reduce((s,v)=>s+v,0)-solid(b),loss);
    const expected=before.map((v,i)=>loss&&(i%38)**2+(Math.floor(i/38)-21)**2<=10?0:v);
    assert.deepEqual(b.mask,expected);
    assert.deepEqual(events,loss?['cover']:target?['hit']:[]);
  }
});

test('Restpixel, Augen, Bogen und exakt drei Pixel breiter Durchlass',()=>{
  const g=start(),b=g.shields[1],at=(x,y)=>y*38+x;
  for(const col of [10,27]){
    g.shot={x:b.x+col,y:b.y+12};
    tick(g,1);assert.ok(g.shot);
    tick(g,1);assert.equal(g.shot,null);
    assert.equal(g.fx.at(-1).y,b.y+9);
  }
  g.x=b.x+19;shoot(g);tick(g,19);
  assert.equal(g.shot,null);
  assert.equal(g.fx.at(-1).y,b.y+14);
  b.mask.fill(0);b.mask[at(18,12)]=1;
  shoot(g);tick(g,21);
  assert.equal(g.shot,null);assert.equal(solid(b),0);
  assert.equal(g.fx.at(-1).x,b.x+18);
  b.mask.fill(1);
  for(let y=0;y<22;y++)b.mask.fill(0,at(18,y),at(21,y));
  shoot(g);tick(g,30);
  assert.ok(g.shot&&g.shot.y+5<b.y);
  assert.equal(solid(b),35*22);
});

test('Gegnerspitze trifft mit zwei Spalten, gezackter Nachlauf bleibt optisch',()=>{
  for(const [x,y,vx,hit] of [[102,248,0,true],[101.49,248,0,false],[101.5,248,0,true],
                            [101.49,251,0,false],[101.4,249,40,true]]){
    const g=start(),b=g.shields[1],events=[];
    b.mask.fill(0);b.mask[0]=1;
    g.incoming.push({x,y,vx});step(g,STEP,0,e=>events.push(e));
    assert.equal(g.incoming.length,hit?0:1);
    assert.equal(solid(b),hit?0:1);
    assert.deepEqual(events,hit?['cover']:[]);
    if(hit)assert.equal(g.fx[0].dy,1);
  }
  for(const x of [145,146]){
    const g=start();
    g.incoming.push({x,y:298.1});tick(g,1);
    assert.equal(g.lives,x===146?2:3);
  }
});

test('Frühester Kontakt gewinnt, im gleichen Pixel schützt intakte Deckung',()=>{
  for(const same of [true,false]){
    const g=start(),b=g.shields[1],events=[],before=solid(b);
    const foe={row:3,col:1,x:103,y:same?265:266};
    g.fleet.push(foe);g.shot={x:103,y:272};
    step(g,STEP,0,e=>events.push(e));
    assert.deepEqual(events,[same?'cover':'hit']);
    assert.equal(g.fleet.includes(foe),same);
    assert.equal(g.score,same?0:10);
    assert.equal(before-solid(b),same?13:0);
    assert.equal(g.fx.length,1);assert.equal(g.shot,null);
  }
});

test('Alle vier Masken folgen der Grundpose und der Rundung im Raster',()=>{
  for(const [row,lines] of actors.entries())for(const fraction of [.49,.5]){
    const a={row,x:140+fraction,y:170+fraction};
    for(let y=163;y<=179;y++)for(let x=129;x<=151;x++){
      const line=lines[y-Math.round(a.y)+5]||'';
      const expected=[x-1,x,x+1].some(k=>(line[k-Math.round(a.x)+8]||'.')!=='.');
      assert.equal(touchesBody(a,x-1,y,1),expected,[row,x,y,fraction].join('/'));
    }
  }
});

test('Seitenschritt und Abstieg treffen den bereits fliegenden Kern im ersten Kontaktpixel',()=>{
  for(const drop of [false,true]){
    const g=start(),a={row:3,col:0,x:drop?308:160,y:180};
    g.fleet=[a,{row:1,col:1,x:50,y:120}];
    g.shot=drop?{x:308,y:186}:{x:170,y:175};
    formation(g,()=>{});
    assert.equal(g.shot,null);assert.equal(g.score,10);
    assert.equal(g.fleet.includes(a),false);
    assert.deepEqual([g.fx[0].x,g.fx[0].y],drop?[308,181]:[162,180]);
  }
});

test('Einmarsch räumt nur Pixel unter den tatsächlich durchlaufenen Silhouetten ab',()=>{
  for(const [row,lines] of actors.entries())for(const drop of [false,true]){
    const g=start(),b=g.shields[1],x=drop?122:94,y=drop?242:255;
    const expected=b.mask.slice().fill(1);
    b.mask.fill(1);
    g.fleet=[{row,x,y,col:0}];
    if(drop)g.fleet.push({row:1,x:308,y:138,col:8});
    for(let d=1;d<=(drop?8:4);d++){
      lines.forEach((line,j)=>[...line].forEach((ch,i)=>{
        const px=x-8+i+(drop?0:d)-b.x,py=y-5+j+(drop?d:0)-b.y;
        if(ch!=='.'&&px>=0&&px<38&&py>=0&&py<22)expected[py*38+px]=0;
      }));
    }
    formation(g,()=>{});
    assert.ok(solid(b)<38*22);assert.deepEqual(b.mask,expected);
  }
});

test('Die Warnung bindet den vordersten Schützen, Pause hält auch den Vorlauf an',()=>{
  for(const arcade of [false,true]){
    const g=gameState(arcade),events=[];
    g.state='playing';
    const stepOnce=()=>step(g,STEP,0,e=>{if(e==='warn')events.push(g.t)});
    while(!g.warning&&g.t<2)stepOnce();
    const a=g.warning.foe;
    assert.ok(!g.fleet.some(b=>b.col===a.col&&b.y>a.y));
    assert.equal(g.incoming.length,0);
    g.state='paused';const before=JSON.stringify(g);tick(g,100,1);
    assert.equal(JSON.stringify(g),before);g.state='playing';
    while(!g.incoming.length&&g.t<2)stepOnce();
    assert.equal(g.warning,null);assert.equal(events.length,1);
    assert.ok(Math.abs(g.t-events[0]-.16)<=STEP);
    assert.ok(Math.abs(g.t-1.64)<=STEP);
    assert.equal(g.incoming[0].x,a.x);
  }
});

test('Abgeschossen, letzter Gegner oder alle drei Spuren belegt – keine Nachschüsse',()=>{
  for(const last of [false,true]){
    const g=start();g.march=5;g.fireIn=.16;
    if(last)g.fleet=[g.fleet.at(-1)];
    tick(g,1);const a=g.warning.foe;
    g.shot={x:a.x,y:a.y+6};g.fireIn=STEP;
    tick(g,1);
    assert.equal(g.fleet.includes(a),false);assert.equal(g.warning,null);
    assert.equal(g.state,last?'won':'playing');
    tick(g,60);assert.equal(g.incoming.length,0);
    if(last)continue;
    for(let i=0;i<220&&!g.warning;i++)tick(g,1);
    assert.ok(g.warning&&g.warning.foe!==a);
    assert.ok(g.fireIn>=.16-STEP);assert.equal(g.incoming.length,0);
  }
  const g=start();g.fireIn=.16;
  g.incoming=[30,120,230].map(x=>({x,y:110}));tick(g,1);
  assert.equal(g.warning,null);assert.equal(g.salvo,0);
  g.incoming=[];tick(g,60);assert.equal(g.incoming.length,0);
  assert.equal(g.warning,null);
});

test('Neigung und Rückstoss ändern weder Schussachse noch Bremsweg',()=>{
  const g=start();tick(g,9,-1);
  assert.equal(g.tilt,-1);
  const x=g.x;shoot(g);assert.equal(g.shot.x,Math.round(x));
  assert.equal(g.recoil,1);tick(g,7);assert.ok(g.tilt<0);
  tick(g,4);assert.ok(Math.abs(g.tilt)<1e-9);assert.equal(g.recoil,0);
  assert.equal(g.x,x);
});

test('Zwei überlagerte Ziele zählen nur einmal. Ein neuer Schütze erhält die volle Ansage',()=>{
  const g=gameState(false,0,()=>.999);
  g.state='playing';g.march=100;
  const a={x:160,y:180,row:3,col:4},b={...a};
  g.fleet=[a,b,{x:154,y:147,row:0,col:2},{x:287,y:155,row:1,col:6}];
  g.shot={x:160,y:186};
  const sounds=[];step(g,STEP,0,e=>sounds.push(e));
  assert.deepEqual(sounds,['hit']);assert.equal(g.score,10);assert.equal(g.fleet.length,3);
  let last;
  for(const expected of [4,6,6,4]){
    for(let i=0;i<240&&!g.warning;i++)tick(g,1);
    assert.equal(g.warning.foe.col,expected);
    assert.ok(g.fireIn>=.16-STEP);
    if(last)assert.notEqual(g.warning,last);
    last=g.warning;
    for(let i=0;i<25&&g.warning;i++)tick(g,1);
    assert.equal(g.warning,null);
  }
});

test('Nach genau 1,6 Sekunden gehören neue Treffer wieder zur Wertung',()=>{
  const g=start(),impact=()=>{g.incoming=[{x:g.x,y:299}];tick(g,1)};
  impact();assert.equal(g.lives,2);assert.equal(g.invul,1.6);
  tick(g,190);impact();assert.equal(g.lives,2);
  impact();assert.equal(g.lives,1);
});

require('./ted-invaders.mission.cjs');

test('Endlos behält Leben und Punkte über alle Formationen und versetzt die nächste Flotte',()=>{
  let g=gameState(true,0,Math.random,true);
  g.lives=2;
  for(let i=0;i<15;i++){
    const a=g.fleet.at(-1);
    const first=gameState(true,i%3).fleet.at(-1);
    assert.equal(a.y,first.y+Math.min(i*3,30));
    g.state='playing';
    g.fleet=[a];
    g.shot={x:a.x,y:a.y+6};
    tick(g,1);
    assert.equal(g.state,'between');
    const points=g.score;
    g=advanceWave(g);
    assert.equal(g.wave,i+1);
    assert.equal(g.lives,2);
    assert.equal(g.score,points);
  }
});
