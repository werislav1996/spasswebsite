'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../where-is-my-nassfutter.html'),'utf8');
const src=html.slice(html.indexOf('/* @NF:LEVELS'),html.indexOf('/* @NF:RENDER'));
const NF={};new Function('globalThis',src)({NF});
function stroke(e,path,r=13){
  for(let i=1;i<path.length;i++)e.carve(...path[i-1],...path[i],r);
}
function runTicks(e,n=900){
  for(let i=0;i<n&&e.status==='playing';i++)e.step(1/60);
  assert.ok(Math.abs(e.massBalance().error)<.001,'Massenbilanz in Level '+e.level.id);
}
function pipeRoute(x){
  const e=new NF.Engine(6);
  stroke(e,[[x,305],[x,478],[260,490]]);
  stroke(e,[[100,190],[100,76]]);
  return {e,d:e.devices.find(v=>v.id==='pipe-a')};
}
test('Rohrpost für Ted: beide Seiten bleiben bis zum Verbindungsstrich dicht',()=>{
  for(const x of [235,260,285]){
    const {e,d}=pipeRoute(x),{cols,cell}=NF.WORLD;
    const i=Math.floor(d.out.y/cell)*cols+Math.floor(d.out.x/cell);
    runTicks(e);
    assert.deepEqual(d.outlet,[i-1,i]);
    if(x!==260){
      assert.ok(d.outlet.every(j=>e.terrain[j]===1));
      assert.equal(e.status,'playing');assert.equal(e.bowl.filled,0);
      assert.equal(e.fish.filter(f=>f.got).length,1);
      assert.ok(d.buffer[0]>114&&e.massBalance().cleanPotential>=d.buffer[0]);
      assert.equal(e.bowl.feedAt,-Infinity);
      assert.ok(!e.drainEvents().some(v=>v.type==='release'||v.type==='feed'));
      stroke(e,[[260,305],[x,305]]);
      runTicks(e,1);
      assert.ok(!d.blocked&&d.emitted[0]>0&&d.flowAt===e.time);
      runTicks(e);
    }
    assert.ok(d.outlet.every(j=>!e.terrain[j]));
    assert.equal(e.status,'won');assert.ok(e.bowl.filled>=e.bowl.goal);
    assert.equal(e.fish.filter(f=>f.got).length,3);
    assert.equal(e.drainEvents().filter(v=>v.type==='release').length,x===260?0:1);
    assert.equal(e.bowl.feedAt,e.time);
    if(x!==260)assert.ok((e.bowl.feedX-260)*(x-260)>0);
  }
});
test('Ausfluss pro Physikschritt entspricht dem Zuwachs unterhalb der Trennwand',()=>{
  for(const x of [260,290]){
    const {e,d}=pipeRoute(x);
    const firstRow=Math.floor(d.out.y/NF.WORLD.cell)*NF.WORLD.cols;
    let previous=0,flowTicks=0,emptyTicks=0;
    for(let i=0;i<240&&e.status==='playing';i++){
      e.step(1/60);
      let below=e.bowl.filled+e.losses[0];
      for(let j=firstRow;j<e.fluid[0].length;j++)below+=e.fluid[0][j];
      const out=below-previous;previous=below;
      assert.ok(Math.abs(out-d.emitted[0])<.001);
      if(out>.01){
        flowTicks++;if(d.buffer[0]<.01)emptyTicks++;
        assert.equal(d.flowAt,e.time);assert.equal(d.flowKind,0);
        assert.ok(!d.blocked&&d.flowCells.length&&d.flowCells.every(j=>!e.terrain[j]));
      }
    }
    if(x===260)assert.ok(flowTicks>0&&emptyTicks>0);
    else{
      assert.equal(flowTicks,0);assert.equal(d.flowAt,-Infinity);
      assert.ok(d.blocked&&d.buffer[0]>114&&!d.flowCells.length);
    }
    e.reset();
    const fresh=e.devices[0];
    assert.ok(!fresh.blocked&&!fresh.flowCells.length&&fresh.emitted.every(n=>n===0));
    assert.equal(fresh.flowAt,-Infinity);assert.equal(fresh.flowKind,null);
  }
});
// Kleine, vollständig eingefasste Testkammer. Der Einlass liegt direkt in der Quelle.
const slot=(col,row=55)=>({x:col*5,y:row*5,w:5,h:5});
function chamber(x,open,{amounts=[6],gate}={}){
  const devices=[{type:'pipe',x:10,y:40,w:90,h:5,out:{x,y:275}}];
  if(gate!==undefined)devices.push({...slot(gate),type:'gate'});
  const e=new NF.Engine({
    soil:[{x:0,y:0,w:360,h:560}],air:open.map(c=>typeof c==='number'?slot(c):c),devices,
    sources:amounts.map((amount,kind)=>({x:10+30*kind,y:40,w:30,h:5,amount,kind}))
  });
  e.carve(10,20,10,20,5);runTicks(e,1);
  return {e,d:e.devices[0],at:col=>e.fluid[0][55*NF.WORLD.cols+col]};
}
test('Mündung und Zwischenzellen: schmale Kanäle, volle Zellen, Tor und Kartenrand',()=>{
  for(const sign of [-1,1]){
    const near=20+sign,far=20+2*sign;
    const {d,at}=chamber(102.5,[20,near,far,20-sign,20-2*sign],{gate:near});
    assert.equal(at(far),0);assert.equal(at(near),0);
    assert.equal(at(20-2*sign),1);assert.ok(Math.abs(d.emitted[0]-3)<1e-6);
    const diagonal=chamber(102.5,[20,slot(near,56),far]);
    assert.equal(diagonal.d.emitted[0],1);assert.equal(diagonal.at(far),0);
    const narrow=chamber(100,[sign<0?19:20]);
    assert.equal(narrow.d.emitted[0],1);assert.equal(narrow.d.buffer[0],5);
  }
  for(const [x,col,row] of [[0,0,54],[360,71,56]]){
    const {d,at}=chamber(x,[col,slot(71-col,row)]);
    assert.equal(at(col),1);assert.equal(d.emitted[0],1);
  }
  const {at}=chamber(100,[19,20],{amounts:[1]});
  assert.equal(at(19),.5);assert.equal(at(20),.5);
});
test('Beide Ausgaben zusammen halten die Rate und das Verhältnis aller drei Sorten ein',()=>{
  const {d}=chamber(102.5,[18,19,20,21,22],{amounts:[1,2,3]});
  for(let k=0;k<3;k++){
    assert.ok(Math.abs(d.emitted[k]-(k+1)*.6)<1e-6);
    assert.ok(Math.abs(d.buffer[k]-(k+1)*.4)<1e-6);
  }
  assert.equal(d.flowKind,2);
});
test('Zwei getrennte Strahlen erzeugen keinen Napfimpuls im trockenen Zwischenraum',()=>{
  const e=new NF.Engine({
    soil:[{x:0,y:0,w:360,h:560}],sources:[slot(21,97),slot(29,97)],
    air:[slot(21,98),slot(29,98)],bowl:{x:100,y:490,w:55,h:5,goal:1}
  });
  e.carve(10,20,10,20,5);runTicks(e,1);
  const hit=e.drainEvents().find(v=>v.type==='feed');
  assert.ok(hit&&hit.amount===e.bowl.filled&&hit.impactX===e.bowl.feedX);
  assert.equal(hit.x,127.5);
  assert.ok(Math.abs(hit.impactX-107.5)<=2.5||Math.abs(hit.impactX-147.5)<=2.5);
});
test('Verschüttete und vom Schwamm verbrauchte Sauce fehlen beim erreichbaren Ziel',()=>{
  for(const id of [6,20]){
    const e=new NF.Engine(id);
    if(id===6){
      stroke(e,[[260,305],[185,475],[180,490]]);
      stroke(e,[[100,190],[100,76]]);
    }else stroke(e,[[180,490],[180,280],[260,120],[260,97]]);
    runTicks(e);const b=e.massBalance();
    assert.equal(e.status,'lost');assert.ok(b.cleanPotential<e.bowl.goal);
    assert.ok((id===6?b.spilled:b.stored)[0]>b.initialClean-e.bowl.goal);
  }
});
test('Die einfache Gerade gewinnt mit je einem Fisch in 12 und 38',()=>{
  for(const [id,path] of [[12,[[300,490],[300,332],[95,184]]],[38,[[135,496],[255,96]]]]){
    const e=new NF.Engine(id);
    stroke(e,path);
    for(let i=0;i<2000&&e.status==='playing';i++)e.step(1/60);
    assert.equal(e.status,'won');assert.equal(e.fish.filter(x=>x.got).length,1);
  }
});
test('50 Leitfäden einschliesslich aller vier Finalgänge, jeweils drei Fischmarken',()=>{
  for(let id=1;id<=50;id++){
    const e=new NF.Engine(id);
    for(let n=0;n<1000&&e.status==='playing';n++){
      const a=NF.guide(e,23);
      if(!a.wait){
        if(a.path)stroke(e,a.path);else e.activate(a.device);
      }
      const round=e.round;
      for(let j=0;j<(a.wait?6:2);j++)e.step(1/60);
      if(e.round!==round){
        assert.equal(e.bowl.feedAt,-Infinity);
        assert.ok(e.devices.every(d=>d.flowAt===-Infinity&&!d.blocked));
      }
    }
    assert.equal(e.status,'won','Level '+id);
    assert.equal(e.fish.filter(f=>f.got).length,3,'Level '+id);
    assert.ok(Math.abs(e.massBalance().error)<.001,'Level '+id);
    const kinds=e.devices.filter(d=>d.out).map(d=>d.flowKind);
    if(id===7)assert.deepEqual(kinds,[0,null]);
    if(id===16||id===25){
      assert.equal(e.stats.pumps,2);assert.deepEqual(kinds,id===16?[0]:[1,0,0]);
    }
    if(id===42)assert.ok(e.devices[0].fired&&!e.devices[0].turns&&kinds[0]===0);
    if(id===47||id===50)assert.ok(e.devices.every(d=>d.latched&&d.flowKind===0));
    if(id===50){assert.equal(e.round,3);assert.deepEqual(e.medals,[3,3,3]);}
  }
});

function finishChallenge(e){
  runTicks(e,1500);
  assert.equal(e.status,'won');
}

test('Erst stauen, dann öffnen · beide Seiten, ab 60 Einheiten und drei Fischen',()=>{
  for(const x of [235,285]){
    const e=new NF.Engine(6,true),d=e.devices[0];
    stroke(e,[[x,305],[x,478],[260,490]]);
    assert.equal(e.challenge.phase,'store');
    stroke(e,[[100,190],[100,76]]);
    for(let i=0;i<240&&d.buffer[0]<60;i++){
      assert.equal(e.challenge.phase,'store');
      e.step(1/60);
    }
    assert.ok(d.buffer[0]>=60);
    assert.equal(e.challenge.phase,'ready');
    assert.equal(e.bowl.filled,0);
    assert.equal(e.challengeWon,false);
    stroke(e,[[260,305],[x,305]]);
    finishChallenge(e);
    assert.ok(e.fish.every(f=>f.got));
    assert.equal(e.challengeWon,true);
  }
});

test('Rohrpost · zu früh geöffnet oder ohne vorbereitete Rinne bleibt der normale Sieg gültig',()=>{
  for(const mode of ['early','no channel','disconnected']){
    const e=new NF.Engine(6,true),d=e.devices[0];
    if(mode==='early')stroke(e,[[235,305],[235,478],[260,490]]);
    if(mode==='disconnected')stroke(e,[[235,305],[235,340]]);
    stroke(e,[[100,190],[100,76]]);
    for(let i=0;i<240&&d.buffer[0]<(mode==='early'?54:60);i++)e.step(1/60);
    if(mode==='early')assert.ok(d.buffer[0]>0&&d.buffer[0]<60);
    else assert.ok(d.buffer[0]>=60);
    stroke(e,[[260,305],[260,490]]);
    finishChallenge(e);
    assert.ok(e.fish.every(f=>f.got));
    assert.equal(e.challengeWon,false);
  }
});

test('Genug Rückstau und ein Fisch reichen nur für den normalen Sieg',()=>{
  const e=new NF.Engine(6,true);
  stroke(e,[[290,305],[290,455],[260,490]]);
  stroke(e,[[100,190],[100,76]]);
  runTicks(e,240);
  assert.equal(e.challenge.phase,'ready');
  stroke(e,[[260,305],[290,305]]);
  finishChallenge(e);
  assert.equal(e.fish.filter(f=>f.got).length,1);
  assert.equal(e.challengeWon,false);
});

test('In einem Zug · Teds ganze Kurve bei 60 Abtastungen pro Sekunde',()=>{
  for(const seconds of [.5,1,2,3,5]){
    const e=new NF.Engine(38,true),path=NF.guide(e,23).path;
    assert.deepEqual(path,[[135,490],[114,408],[145,368],[205,335],[292,231],[300,198],[255,119],[255,97]]);
    e.beginGesture();
    const n=seconds*60;
    let last=path[0];
    for(let j=1;j<=n;j++){
      const t=j*(path.length-1)/n,k=Math.min(path.length-2,Math.floor(t));
      const point=path[k].map((v,i)=>v+(path[k+1][i]-v)*(t-k));
      e.carve(...last,...point,13);
      e.step(1/60);last=point;
    }
    e.endGesture(false);
    finishChallenge(e);
    assert.equal(e.challengeWon,true,seconds+' s');
    assert.ok(e.stats.actions>1);
  }
});

test('In einem Zug · kein Extrasieg bei Abbruch, zweitem Zug, Neustart oder nur einem Fisch',()=>{
  for(const mode of ['cancel','second','restart','straight','held']){
    const e=new NF.Engine(38,true),path=NF.guide(e,23).path;
    e.beginGesture();
    stroke(e,mode==='straight'?[[135,496],[255,96]]:path);
    if(mode==='restart'){
      e.reset(38,true);
      assert.equal(e.challenge.phase,'start');
      stroke(e,path);
    }
    if(mode!=='held')e.endGesture(mode==='cancel');
    if(mode==='second'){
      for(let i=0;i<60;i++)e.step(1/60);
      e.beginGesture();stroke(e,[[50,340],[50,350]]);e.endGesture(false);
    }
    finishChallenge(e);
    assert.equal(e.fish.filter(f=>f.got).length,mode==='straight'?1:3);
    assert.equal(e.challengeWon,false,mode);
    if(mode==='held'){e.endGesture(false);assert.equal(e.challengeWon,true);}
  }
});

test('Identisch terminierte Gesten und Pumpenhübe bei 30, 60 und 120 Hz Anzeige',()=>{
  function replay(id,hz){
    const e=new NF.Engine(id,id!==16),sample=[],path=id===38?NF.guide(e,23).path:null;
    // Inputs on a common 1/30 s timeline. Only the display interval varies.
    for(let t=0;t<600&&e.status==='playing';t++){
      if(id===6){
        if(t===0)stroke(e,[[285,305],[285,478],[260,490]]);
        if(t===15)stroke(e,[[100,190],[100,76]]);
        if(t===90)stroke(e,[[260,305],[285,305]]);
      }else if(id===16){
        if(t<3)stroke(e,NF.routes[15][0][t].path);
        if(t===29||t===37)assert.ok(e.activate('pump'));
      }else if(t<path.length){
        if(!t)e.beginGesture();
        if(t)stroke(e,[path[t-1],path[t]]);
        else e.carve(...path[0],...path[0]);
        if(t===path.length-1)e.endGesture(false);
      }
      for(let frame=0;frame<hz/30;frame++)e.step(1/hz);
      sample.push([e.tick,e.bowl.filled,e.challenge?.phase,e.devices[0]?.emitted[0],e.drainEvents()]);
    }
    assert.equal(e.status,'won');assert.ok(e.fish.every(f=>f.got));
    if(id!==16)assert.ok(e.challengeWon);
    return {sample,fluid:e.fluid,balance:e.massBalance()};
  }
  for(const id of [6,16,38]){
    const expected=replay(id,60);
    for(const hz of [30,120])assert.deepEqual(replay(id,hz),expected,'Level '+id+' bei '+hz+' Hz');
  }
});

test('Dampfküche · Schacht staut Dampf, am Kühler wird er wieder flüssig',()=>{
  const e=new NF.Engine(1,true);
  const d=e.devices[0];
  stroke(e,[[270,490],[270,150]]);
  stroke(e,[[90,330],[90,75]]);
  stroke(e,[[212,332],[212,250]]);
  runTicks(e,330);
  assert.ok(d.steam.some(n=>n>0));
  assert.equal(e.bowl.filled,0);
  assert.equal(e.challengeWon,false);
  stroke(e,[[212,245],[212,142]]);
  runTicks(e,1200);
  assert.equal(e.status,'won');
  assert.equal(e.challengeWon,true);
});
