const {test}=require('node:test'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require.resolve('../tedris.html'),'utf8');
const part=(from,to)=>html.slice(html.indexOf(from),html.indexOf(to,html.indexOf(from)));
function play(jobIndex, mode=2){
  const saved={'tedris.mode':mode,'tedris.job':jobIndex,'tedris.high0':222,'tedris.high1':333};
  const fx=[];
  const code=part('const shapes=[','const pawPhoto=')+
    'shapes.forEach(s=>{'+part('let cells=[];s.rows.forEach','s.texture=texture(s);')+'});'+
    part('// SUCHANKER RUNDE','// SUCHANKER SPIELFELD')+
    `start();
    return {shift,swap,slam,spin,update,down,pause,resume,landing,
      deadline(ms){elapsed=timeLimit()-ms},
      get s(){return {state,remaining,active,hold,swapOK,targets:targets(),lines,caught,bonus,fulfilled,clear,fish,points,elapsed,finishText,record}}};`;
  const noop=()=>{};
  const context={matchMedia:()=>({matches:true}),localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=JSON.parse(v)},
    rand:n=>n-1,sfx:(...args)=>fx.push(args),stopEffects:noop,updateTempo:noop,repeatInputs:noop,resetInput:noop,syncMusic:noop,refreshUI:noop};
  const game=Function(...Object.keys(context),code)(...Object.values(context));
  return Object.assign(game,{saved,fx});
}
function aim(g,x,r=0,swap=false){
  if(swap){
    const before=g.s.remaining;
    g.swap();const id=g.s.active.id;g.swap();
    assert.equal(g.s.active.id,id);assert.equal(g.s.swapOK,false);assert.equal(g.s.remaining,before);
  }
  for(let n=0;n<r;n++)g.spin(1);
  while(g.s.active.x!==x)assert.ok(g.shift(Math.sign(x-g.s.active.x)));
}
function drop(g,...args){aim(g,...args);g.slam();g.update(240)}
test('Doppelnapf · beide Seiten zuerst und getrennte Rekorde',()=>{
  for(const first of [1,6]){
    const g=play(0);
    drop(g,first);drop(g,7-first);drop(g,3);
    assert.ok(g.s.fulfilled&&g.s.record);
    assert.equal(g.s.targets,0);assert.equal(g.s.remaining,1);
    assert.equal(g.saved['tedris.high2.0'],g.s.points);
    assert.equal(g.saved['tedris.high0'],222);assert.equal(g.saved['tedris.high1'],333);
  }
});
test('Viererfang · Fisch, vier Reihen und die letzte Zielreihe gleichzeitig',()=>{
  const g=play(1);
  drop(g,3);drop(g,0);aim(g,7,1);g.slam();
  assert.equal(g.s.clear.rows.length,5);
  assert.equal(g.s.clear.bonusRow,14);
  g.update(250);
  assert.equal(g.s.bonus,1);assert.equal(g.s.lines,7);
  assert.ok(g.s.fulfilled);
  assert.deepEqual(g.fx.filter(e=>e[0]==='fish3'),[['fish3',4]]);
});
test('Pfotenwechsel · vier Steine mit Hold bis genau zum Zeitlimit',()=>{
  const g=play(2);
  drop(g,2,2,true);drop(g,5,2,true);drop(g,2,0,true);
  assert.equal(g.s.remaining,1);
  aim(g,4);while(g.down()){}
  g.update(465);g.deadline(20);g.update(25);
  assert.equal(g.s.elapsed,60000);
  assert.equal(g.s.remaining,0);assert.ok(g.s.fulfilled);
  assert.equal(g.s.state,'end');assert.equal(g.s.clear,null);
});
test('Abgelaufene Uhr mit offener Animation, Pause und verbrauchte Steine',()=>{
  const g=play(1);
  g.pause();g.update(80000);assert.equal(g.s.elapsed,0);g.resume();
  g.deadline(5);g.slam();g.update(25);
  assert.equal(g.s.lines,2);assert.equal(g.s.targets,6);
  assert.equal(g.s.finishText,'Zeit ist um!');assert.equal(g.s.clear,null);
  assert.ok(!g.s.record&&!g.s.fulfilled);
  const h=play(0);
  for(const x of [3,0,5,4])drop(h,x);
  assert.equal(h.s.finishText,'Steine verbraucht!');
  assert.equal(h.s.remaining,0);assert.ok(!h.s.fulfilled&&!h.s.active);
  assert.equal(h.saved['tedris.high2.0'],undefined);
});
test('Die alten Modi starten leer, nur der Kurzmodus läuft nach drei Minuten ab',()=>{
  for(const mode of [0,1]){
    const g=play(0,mode);assert.equal(g.s.targets,0);
    g.deadline(5);g.update(10);
    assert.equal(g.s.state,mode?'play':'end');
  }
});
