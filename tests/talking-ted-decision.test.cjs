const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../talking-ted/lines.js');
require('../talking-ted/audio.js');
require('../talking-ted/motion.js');
require('../talking-ted/cat.js');
require('../talking-ted/ball.js');
require('../talking-ted/life.js');

const layout={half:850,seat:566,floor:854,scale:1.025,phone:{x:-440,y:554,w:185},
  food:{x:-340,y:842,w:142},water:{x:-180,y:843,w:128},dry:{x:-592,y:783},
  packet:{x:-468,y:790},win:{x:572,y:241}};

function visit(reduce=false) {
  const sounds=[],lines=[];
  const audio={fx(name){sounds.push([name,life.age]);},loop(){},stop(){},listen(){},frame(){return {};},
    decide(){lines.push('Wahl');return -1;},say(group){lines.push(group);}};
  const life=new TedLife(audio,{settings:{reduce},status(){},caption(){}},new TedBall(audio));
  function advance(duration,hz=60) {
    for(let i=0;i<Math.round(duration*hz);i++)life.step(1/hz,layout);
  }
  return {life,sounds,lines,advance};
}

test('50 verschiedene gesprochene Antworten und feste Wahrscheinlichkeitsgrenzen',()=>{
  const all = Object.values(TedLines).flat();
  assert.equal(all.length,282);
  const seen = new Set();
  const counts = {ja:0,nein:0,vielleicht:0,typisch:0};
  const audio = Object.create(TedAudio.prototype);
  audio.history={recent:{}};
  audio.say=(group,id)=>{
    const line=TedLines[group].find(row=>row.id===id);
    assert.ok(line.audio && line.mouth && fs.existsSync(path.join(__dirname,'../talking-ted',line.audio)));
    seen.add(id);
    counts[group==='typisch'?'typisch':group==='vielleicht'||id==='nein_09'||id==='telefon_09'?
      'vielleicht':group==='ja'||group==='zuspruch'?'ja':'nein']++;
  };
  // Die Zufallsfolge reproduzierbar über jede ID laufen lassen.
  const saved = Math.random;
  try {
    for(let i=0;i<100;i++) {
      Math.random=()=>i<80?((i%20)+.5)/20:((i%10)+.5)/10;
      assert.equal(audio.decide(i/100),i<40?1:i<80?-1:0);
    }
  } finally { Math.random=saved; }
  assert.deepEqual(counts,{ja:40,nein:40,vielleicht:10,typisch:10});
  assert.equal(seen.size,50);
});

test('Überlegen läuft auf der Spieluhr und ein Doppeltipp erzeugt nur eine Antwort',()=>{
  const {life,advance,lines}=visit();
  life.act('decide');advance(.25);
  assert.ok(life.view.lookX<-.6 && life.view.ear0<0);
  life.act('decide');advance(.6);
  assert.ok(life.view.lookX>.6 && life.view.ear1<0);
  assert.deepEqual(lines,[]);
  advance(.4);assert.deepEqual(lines,['Wahl']);assert.equal(life.view.sign,-1);
  life.act('decide');life.act('yes');advance(2);
  assert.deepEqual(lines,['Wahl','ja']);
  const quiet=visit(true);
  quiet.life.act('phone');quiet.life.act('decide');quiet.advance(.52);
  assert.deepEqual(quiet.lines,['Wahl']);assert.ok(quiet.life.phone);
});

test('Jedes Futter hat eigene Geräusche, die sieben Zungenschläge beginnen erst am Wasser',()=>{
  for(const hz of [15,30,60,120])for(const scene of ['water','wet','dry']){
    const {life,advance,sounds}=visit();
    life.act(scene);advance(5.5,hz);
    const effects=sounds.filter(([name])=>['pour','box','pouch','tear','drink','kibble','crunch','eat','wetFood','lick'].includes(name));
    const expected=scene==='dry'?['box','kibble','crunch','crunch','lick']:
      scene==='wet'?['pouch','tear','wetFood','eat','eat','eat','eat','lick']:[...Array(7).fill('drink'),'lick'];
    assert.deepEqual(effects.map(([name])=>name),expected);
    if(scene==='water')effects.slice(0,-1).forEach(([,t],i)=>assert.ok(Math.abs(t-2.23-i*2*Math.PI/17)<1/hz+.0001));
    else assert.ok(effects.at(-2)[1]>3.5 && effects.find(([name])=>['kibble','wetFood'].includes(name))[1]>=1.02);
  }
});

test('Höhere Stimme nur im Echo, der Mikrofontest bleibt neutral',()=>{
  const audio=Object.create(TedAudio.prototype),rates=[];
  audio.release=()=>{};audio.start=()=>({nodes:[],sources:[]});audio.mic=()=>{};
  audio.ctx={
    sampleRate:48000,createBuffer:()=>({copyToChannel(){}}),createAnalyser:()=>({}),
    createBufferSource(){return {playbackRate:{value:1},connect(){return this;},start(){rates.push(this.playbackRate.value);}};}
  };
  audio.phrase=[new Float32Array([.5,.2])];audio.quietSeconds=0;
  audio.micMode='echo';audio.tedEcho=true;audio.finishEcho();
  audio.playRecording(audio.phrase);
  audio.tedEcho=false;audio.finishEcho();
  assert.deepEqual(rates,[1.28,1,1]);
});
