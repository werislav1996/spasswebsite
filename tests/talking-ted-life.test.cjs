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

const vm=require('node:vm');
const script=require('node:fs').readFileSync(require.resolve('../talking-ted/game.js'),'utf8');

// Die echten Handler laufen gegen eine kontrollierte Spieluhr. Nur die Trefferflächen,
// die Ausgabe und die Browser-Ereignisse sind ersetzt.
async function canvasSession(part='head'){
  let now=0,frame,g;
  const events={},reactions=[],loops=[];
  const listen=(name,fn)=>{events[name]=fn;};
  const canvas={style:{},addEventListener:listen,setPointerCapture(){},
    getBoundingClientRect:()=>({left:0,top:0,width:1700,height:1000})};
  const audio={unlock(){},volume(){},fx(){},pause(){},resume(){},listen(){},say(){},frame(){return {};},
    loop(name,on){if(name==='purr')loops.push([now,on]);}};
  const room={ready:async()=>{},draw(){},hit:()=>'',layout:()=>({...layout,ball:{
    half:850,top:730,bottom:843,chair:280,sofa:-684,seatY:layout.seat}})};
  const cat={step(){},headX:0,s:{x:0,scale:1},hit:x=>Math.abs(x)>550?'':part};
  vm.runInNewContext(script,{TedLife,TedBall,performance:{now:()=>now},
    TedRoom:class{constructor(){return room;}},TedCat:class{constructor(){return cat;}},
    TedAudio:class{constructor(){return audio;}},
    TedUI:class{constructor(act){this.act=act;this.settings={};}status(){}},
    document:{getElementById:()=>canvas,addEventListener:listen},
    window:{onTalkingTedReady:api=>{g=api;},addEventListener:listen},
    requestAnimationFrame(fn){frame=fn;return 1;},cancelAnimationFrame(){frame=null;}});
  await Promise.resolve();
  const {life}=g;
  life.mood.cuddle=.8;life.likes.company=.75;life.next=1e4;
  const react=life.pet.bind(life);
  life.pet=(part,style,x)=>{reactions.push([now,style,part]);react(part,style,x);};
  function paint(t){now=t;frame(t);}
  function pointer(type,t,x=0,y=300,id=1,extra={}){
    now=t;
    events['pointer'+type]({timeStamp:t,pointerId:id,clientX:850+x,clientY:y,button:0,preventDefault(){},...extra});
  }
  paint(0);
  return {...g,paint,pointer,events,reactions,loops};
}

async function gesture(hz,fps,duration,path){
  const game=await canvasSession(),{pointer,paint,life}=game;
  pointer('down',0,...path(0));
  let i=1,j=1;
  while(life.scene!=='distance'){
    const t=Math.min(duration,1000*i/hz);
    while(1000*j/fps<t&&life.scene!=='distance')paint(1000*j++/fps);
    if(life.scene==='distance')break;
    pointer('move',t,...path(t));
    if(t===duration)break;
    i++;
  }
  return game;
}

test('Gerade Züge bleiben Streicheln, mit identischer Kontaktdauer bei verschiedenen Eingabe- und Bildraten',async()=>{
  for(const hz of [20,30,60,120,240])for(const fps of [30,60,120])for(const [dx,dy] of [[120,0],[0,120],[72,96]]){
    const {life,reactions,loops}=await gesture(hz,fps,200,t=>[-60+dx*t/200,300+dy*t/200]);
    assert.deepEqual(reactions.map(a=>a[1]),['tap','stroke','stroke'],[hz,fps,dx,dy].join('/'));
    assert.ok(Math.abs(life.patTime-.2)<1e-8);
    assert.equal(loops.length,1);
    assert.ok(loops[0][0]>=67&&loops[0][0]<=100.01);
  }
});

test('Kurze bestätigte Wenden lösen Kraulen aus, Fingerzittern und gleichmässiges Ziehen kein zusätzliches Halten',async()=>{
  for(const hz of [30,60,120,240]){
    const rub=await gesture(hz,60,800,t=>[0,300+24*Math.cos(t*Math.PI/100)]);
    assert.ok(rub.reactions.slice(-4).every(a=>a[1]==='rub'));
    assert.ok(rub.life.patTime>.95&&rub.life.patTime<1.03);
    const long=await gesture(hz,30,1250,t=>[-80+t*.14,300+Math.sin(t)*1.2]);
    assert.ok(long.reactions.slice(1).every(a=>a[1]==='stroke'));
    const hold=await gesture(hz,120,780,t=>[Math.sin(t)*1.1,300+Math.cos(t)]);
    assert.ok(hold.reactions[1][0]>=470&&hold.reactions[1][0]<480);
    assert.ok(hold.reactions.slice(1).every(a=>a[1]==='hold'));
    assert.ok(Math.abs(hold.life.patTime-.78)<1e-8);
  }
});

test('Eine einzelne Wende bleibt Streicheln, nach dem Anhalten beginnt die Wartezeit neu',async()=>{
  const {life,paint,pointer,reactions}=await canvasSession();
  pointer('down',0,-24);
  pointer('move',240,-24,300,1,{getCoalescedEvents:()=>[
    {clientX:826,clientY:300,timeStamp:240},{clientX:874,clientY:300,timeStamp:80},
    {clientX:850,clientY:300,timeStamp:160}]});
  paint(250);
  assert.ok(life.view.lookX<0&&life.view.ear0>life.view.ear1&&life.view.press<0);
  paint(710-1);assert.equal(life.touch.style,'stroke');
  paint(710);assert.equal(life.touch.style,'hold');
  pointer('up',740,-24);
  assert.deepEqual(reactions.map(a=>a[1]),['tap','stroke','stroke','stroke','hold']);
  assert.ok(Math.abs(life.patTime-.74)<1e-8);
});

test('Mit gleicher Stimmung schnurrt Ted beim Streicheln und zieht sich beim Kraulen früher zurück',async()=>{
  const times=[[],[]];
  for(const hz of [20,30,60,120,240])for(const fps of [30,60,120]){
    for(const [kind,path] of [t=>[-200+.07*t,300],t=>[0,300+24*Math.cos(t*Math.PI/100)]].entries()){
      const {life,loops,paint,pointer}=await gesture(hz,fps,7000,path);
      assert.equal(life.scene,'distance');
      assert.deepEqual(loops.map(a=>a[1]),[true,false]);
      times[kind].push(loops[1][0]);
      pointer('move',7200,0,300);paint(7220);
      assert.equal(life.touch,null);
    }
  }
  for(const values of times)assert.ok(Math.max(...values)-Math.min(...values)<65,values.join(' '));
  assert.ok(Math.max(...times[1])+700<Math.min(...times[0]));
});

test('Abbruch, Herausziehen, schneller Neubeginn und zweiter Finger hinterlassen keine Schnurrschleife',async()=>{
  for(const part of ['chin','head','belly','paw0','paw1']){
    const {life,pointer,loops,events,ui}=await canvasSession(part);
    pointer('down',0);
    pointer('move',80,24);
    assert.equal(life.touch.part,part);
    pointer('down',81,0,300,2);pointer('move',86,600,300,2);pointer('cancel',90,0,300,2);
    assert.equal(life.touch.part,part);
    pointer('move',92,600);assert.equal(life.touch,null);assert.ok(!life.purring);
    pointer('move',96,5);assert.equal(life.touch.style,'stroke');
    pointer('cancel',100);assert.equal(life.touch,null);assert.ok(!life.purring);
    pointer('down',120);pointer('move',200,-20);
    events.lostpointercapture({pointerId:1});
    assert.equal(life.touch,null);assert.ok(!life.purring);
    pointer('down',220);pointer('move',300,20);
    ui.act('pause');assert.equal(life.touch,null);assert.ok(!life.purring);
    ui.act('resume');pointer('move',600,30);
    assert.equal(life.touch,null);
    const soft=['head','chin'].includes(part);
    assert.equal(loops.length,soft?8:0);
    assert.ok(loops.every(([,on],i)=>on===(i%2===0)));
  }
});

test('Sortierte Sammelereignisse, Griffvorrang und Abbruch über die wirklichen Canvas-Handler',async()=>{
  const {ball,room,cat,pointer,life,events}=await canvasSession();
  room.hit=()=>'wet';
  const x=ball.x,y=ball.y;
  pointer('down',0,x,y);assert.equal(life.scene,'ball');
  const moves=[],move=ball.move.bind(ball);
  ball.move=(...args)=>{moves.push(args);move(...args);};
  const pack=(...times)=>({getCoalescedEvents:()=>times.map(t=>({timeStamp:t,clientX:850+x-t,clientY:y-t/2}))});
  pointer('move',90,x-90,y-45,1,pack(90,60,30,60));
  pointer('up',140,x-90,y-45);
  assert.deepEqual(moves.map(a=>a[2]),[30,60,90,140]);
  assert.ok(Math.abs(ball.vx+940)<1e-7);
  pointer('down',200,ball.x,ball.y);pointer('move',240,x-120,y-80);
  events.resize();assert.equal(ball.drag,null);assert.equal(ball.power,0);
  life.enter('idle');
  pointer('down',300);assert.equal(life.touch.part,'head');pointer('up',310);
  cat.hit=()=>'tail';
  pointer('down',320);assert.equal(life.scene,'wet');
});
