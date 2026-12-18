const {test}=require('node:test'),assert=require('node:assert/strict');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
globalThis.TedDraw={clamp,ease:clamp,mix:(a,b,t)=>a+(b-a)*t};
require('../talking-ted/motion.js');
require('../talking-ted/ball.js');
require('../talking-ted/life.js');
const layout={half:850,seat:610,scale:1,floor:810,win:{x:310,y:220},phone:{x:-320,y:430}};
function session(){
  const captions=[],audio={fx(){},loop(){},say(){},listen(){},frame(){return {};}};
  const ball=new TedBall(audio);
  const life=new TedLife(audio,{settings:{},status(){},caption(t){captions.push(t);}},ball);
  const wait=n=>{for(let i=0;i<Math.round(n*60);i++){
    life.next=1e4; // isolate the reminders from the random idle scenes
    life.step(1/60,layout);
  }};
  function fling(){
    life.act('ball');
    ball.down(ball.x,ball.y);
    life.releaseToy(ball.x-170,ball.y-25);
    life.enter('idle');
  }
  return {life,wait,fling,captions,ball,audio};
}
test('Nur echte Spielereignisse bleiben für diesen Besuch im Gedächtnis',()=>{
  const {life,wait,captions,ball}=session();
  life.act('ball');life.enter('idle');
  life.releaseToy(ball.x,ball.y);
  life.act('phone');wait(life.maxCall+2);
  wait(68);
  assert.deepEqual(captions,[]);
  assert.equal(life.memories.size,0);
  for(let i=0;i<30;i++)life.pet('chin','tap',1);
  assert.equal(life.scene,'distance');
});
test('Wurf und Abbruch · keine Überlagerung mit Mikrofon oder laufender Stimme',()=>{
  const {life,fling,wait,captions,audio}=session();
  fling();life.act('phone');wait(1);life.act('phone');wait(9);
  assert.equal(captions.length,0);
  life.micChanged('listening');wait(10);
  life.micChanged('denied');wait(4);
  audio.busy=true;wait(6);
  assert.equal(captions.length,0);
  audio.busy=false;wait(1);
  assert.match(captions[0],/Wollknäuel/);
  assert.ok(life.view.paw1>0);
  wait(20);assert.equal(captions.length,1);
  wait(5);assert.match(captions[1],/aufgelegt/);
  assert.equal(life.memories.size,0);
  assert.equal(session().life.memories.size,0);
});
test('Mehrere Würfe bündeln, höchstens zwei Erinnerungen pro Auslöser',()=>{
  const {life,fling,wait,captions}=session();
  for(let i=0;i<5;i++){fling();fling();life.act('phone');life.act('phone');wait(55);}
  assert.equal(captions.length,4);
  assert.deepEqual(life.reminders,{ball:2,phone:2});
});
