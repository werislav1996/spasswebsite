const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../talking-ted/motion.js');
require('../talking-ted/cat.js');
require('../talking-ted/ball.js');
require('../talking-ted/life.js');

const room={half:850,seat:566,floor:854,scale:1.025,phone:{x:-440,y:554,w:185},
  food:{x:-340,y:842,w:142},water:{x:-180,y:843,w:128},dry:{x:-592,y:783},
  packet:{x:-468,y:790},win:{x:572,y:241}};

function setup(scene,reduce=false){
  const loops=new Set(),sounds=[];
  const audio={fx(name){sounds.push(name);},loop(name,on){if(on)loops.add(name);else loops.delete(name);},
    say(){},listen(){},frame(){return {open:0,round:0,tongue:0};}};
  const life=new TedLife(audio,{settings:{reduce},status(){}},new TedBall(audio));
  life.enter(scene);life.seed=.1;life.mood.hour=13;
  function until(t){
    while(life.age<t-1e-8)life.step(Math.min(1/60,t-life.age),room);
    for(const [key,value] of Object.entries(life.view)){
      if(typeof value==='number')assert.ok(Number.isFinite(value),key);
    }
    return life.view;
  }
  return {life,until,loops,sounds};
}

test('Decke kneten, zwei Runden, einrollen, aufwachen und beide Türseiten besuchen',()=>{
  const {until,loops,life}=setup('night');
  const first=until(1.03),second=until(1.54);
  assert.ok(first.knead0>.6 && second.knead1>.9);
  assert.equal(until(4.6).bedPhase,'circle');
  assert.ok(Math.abs(until(6.635).yaw-2*Math.PI)<.001);
  assert.ok(Math.abs(until(9.46).yaw-4*Math.PI)<.001);
  assert.equal(until(12).pose,'curl');assert.ok(loops.has('snore'));
  assert.equal(until(23).bedPhase,'wake');assert.ok(!loops.has('snore'));
  assert.ok(until(29.5).paw0>.5);assert.ok(until(40.5).paw1>.5);
  assert.equal(until(47.2).bedPhase,'knead');
  until(58);life.act('night');assert.equal(life.scene,'idle');assert.ok(!loops.has('snore'));
});

test('Antippen weckt Ted im Bett und beendet das Schnarchen. Weniger Bewegung lässt die Kreise aus',()=>{
  const {until,loops,life}=setup('night',true);
  assert.equal(until(5.4).turn,0);
  until(12);life.pet('head','tap',1);
  assert.ok(!loops.has('snore'));assert.equal(until(23.1).bedPhase,'wake');
  assert.equal(life.scene,'night');
});

test('Hörer wechselt zweimal, Augen rollen erst im längeren Telefonat. Auflegen startet an der richtigen Pfote',()=>{
  const {life,until}=setup('phone');
  assert.equal(until(8).hand,0);assert.equal(life.view.glance,0);
  assert.ok(Math.abs(until(9.775).hand-.5)<.001);
  assert.equal(until(11).hand,1);
  assert.ok(until(12.42).glanceX<0);assert.ok(until(13.18).glanceX>0);
  assert.equal(until(23).hand,0);
  assert.equal(until(35).hand,1);
  life.act('phone');assert.equal(life.scene,'hang');
  assert.ok(until(.04).hand>.95);assert.equal(until(1.4).lift,0);
  life.act('phone');assert.equal(until(.2).hand,0);assert.equal(life.eyeRoll,0);
});

test('Kauen hebt das Kinn, ein Stück kann abprallen. Wasser bleibt beim Schlecken',()=>{
  for(const [scene,t] of [['wet',2.80],['dry',3.40]]){
    const {life,until}=setup(scene);
    const bite=until(t);assert.ok(bite.chew>.94&&bite.chin>.5&&bite.morsel.y<0);
    const bounce=until(t+.34);assert.ok(bounce.morsel.x>.49);
    life.seed=.8;assert.equal(until(t+.4).morsel,undefined);
    assert.equal(setup(scene,true).until(t).morsel,undefined);
  }
  const water=setup('water').until(2.8);
  assert.equal(water.chew,0);assert.equal(water.morsel,undefined);assert.ok(water.drink>0);
});

test('Pupillen folgen dem Licht, Ohren reagieren einzeln und der Schweif auf Ungeduld',()=>{
  const {life,until}=setup('idle');life.next=100;
  const day=until(.2);
  life.mood.hour=23;life.mood.patience=0;
  life.pet('ear1','tap',1);const night=until(.4);
  assert.ok(night.pupil>day.pupil&&night.ear1>night.ear0&&night.irritation>day.irritation);
  assert.ok(setup('night').until(12).calm===1);
});

test('Absprung, Flug, Landung und Rücksprung mit stabilem Bodenkontakt bei 20 bis 120 Hz',()=>{
  for(const hz of [20,30,60,120]){
    let prev=0,peak=0,loaded=false,landed=false;
    for(let i=0;i<=hz;i++){
      const {f,air,push,land}=TedMotion.leap(i/hz);
      assert.ok(f>=prev&&air>=0&&air<=1);
      if(i/hz<.19)assert.equal(air,0);
      if(i/hz>.78)assert.equal(air,0);
      prev=f;peak=Math.max(peak,air);loaded||=push>.8;landed||=land>.8;
    }
    assert.ok(loaded&&landed&&peak>.99);assert.equal(prev,1);
  }
  const {until}=setup('wet');
  assert.ok(until(1.56).push>.9);
  assert.ok(until(1.88).jump>85);assert.ok(until(2.2).land>.9);
  assert.ok(until(6.18).jump>110);assert.equal(until(6.74).jump,0);
  assert.ok(setup('wet',true).until(1.88).jump<30);
});
