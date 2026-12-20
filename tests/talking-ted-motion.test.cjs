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

function hunt(kind,half=850,reduce=false){
  let seed=96;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const sounds=[],audio={fx(...args){sounds.push(args);},loop(){},say(){},listen(){},frame(){return {open:0};}};
  const b=new TedBall(audio,random),vertical=half<538;
  const layout={...room,half,vertical,scale:vertical?half/267:1.025,seat:vertical?565:566};
  b.kind=kind;
  b.layout({half,top:730,bottom:843,chair:vertical?half*.8:half*.44,sofa:-half*.805,seatY:layout.seat});
  const life=new TedLife(audio,{settings:{reduce},status(){}},b);
  life.act('ball');
  const step=(dt=1/120)=>life.step(dt,layout);
  return {b,step,sounds,life};
}

function gap(b,p){
  return Math.hypot(p.x-b.x,p.y-b.y)-p.r-b.r;
}

test('Beide Pfoten treffen im Physikschritt, auch ohne Zeichnen. Pro Schlag ein Impuls und ein Materialklang',t=>{
  let count=0,worst=-Infinity;
  for(const half of [850,390*500/844])for(const kind of [0,1,2])for(const hz of [30,60,120]){
    const sides=new Set(),times=[];
    for(const reduce of [false,true]){
      const {b,step,sounds}=hunt(kind,half,reduce);
      const kick=b.kick,change=b.switch,hits=[];
      b.switch=function(mode){
        if(mode==='hold'||mode==='rest'||mode==='stalk'&&b.kicks){
          const p=b.cat.foot, d=gap(b,p);
          assert.ok(d<=0,[mode,kind,hz,b.clock,d].join(' '));
          worst=Math.max(worst,d);count++;
          hits.push([mode,b.clock,p.side]);
          sides.add(p.side);
        }
        change.call(this,mode);
      };
      b.kick=function(soft){
        const xyz=[b.x,b.floor,b.z], n=b.kicks, start=sounds.length;
        kick.call(this,soft);
        assert.deepEqual([b.x,b.floor,b.z],xyz);
        assert.ok(b.kicks===n+1&&b.power>0&&b.squash>0&&b.mode==='stalk');
        assert.deepEqual(sounds.slice(start).map(s=>s[0]),[['thud','click','bounce'][kind]]);
        assert.equal(sounds.at(-1)[3],kind===1);
      };
      for(let i=0;i<hz*26&&b.active;i++){
        const {hunt:p,scale}=step(1/hz);
        if(p){
          assert.ok(Math.hypot(p.x-p.ax,p.y-p.ay)<=218*scale+1e-6);
          assert.ok(p.height>0&&p.side===b.cat.pawSide);
        }
      }
      assert.ok(!b.active&&b.x===b.homeX&&b.floor===b.homeY);
      assert.ok(hits.filter(([mode])=>mode==='stalk').length>=4);
      assert.equal(hits.at(-1)[0],'rest');
      times.push(hits);
    }
    assert.deepEqual(times[0],times[1]);
    assert.equal(sides.size,2);
  }
  t.diagnostic(count+' Kontakte, grösster projizierter Abstand '+worst.toFixed(2));
});

test('Schulter, gezeichnete Pfote und Berührungszone teilen einen Punkt. Das Standbein bleibt unten',t=>{
  const draw=new Proxy({},{get:(o,k)=>o[k]??(()=>draw)});
  const old=global.document;
  global.document={createElement:()=>({getContext:()=>draw})};
  t.after(()=>{if(old)global.document=old;else delete global.document;});
  const {b,step}=hunt(0),cat=new TedCat({}),holds=[];
  for(let i=0;i<60*8;i++){
    const mode=b.mode,v=step(1/60);
    cat.step(1/60,v);
    if(!v.hunt)continue;
    cat.draw(draw,v,()=>{});
    cat.overBall();
    const p=v.hunt,index=p.side>0?1:0;
    const zone=cat.zones.find(z=>z.kind==='paw'+index);
    assert.ok(Math.hypot(p.x-zone.x,p.y-zone.y)<1e-6);
    assert.equal(cat.feet[1-index].y,0);
    if(mode!=='hold'&&b.mode==='hold')holds.push([b.clock,gap(b,p)]);
  }
  assert.ok(holds.length>=3&&holds.every(([,d])=>d<=0));
  t.diagnostic('Seed 96, 1360 × 800, dritter Stopp bei '+holds[2][0].toFixed(3)+' s, Abstand '+holds[2][1].toFixed(2));
});

test('Wolle wird weich herangezogen und bleibt jederzeit greifbar',()=>{
  for(const grab of [false,true]){
    const {b,step}=hunt(0);
    for(let i=0;i<600&&b.mode!=='hold';i++)step();
    assert.equal(b.mode,'hold');
    const x=b.x,side=b.cat.pawSide,dist=Math.abs(x-b.cat.x);
    for(let i=0;i<42;i++){
      const old=b.x;step();
      assert.ok(Math.abs(old-b.x)<1.2&&b.cat.pawSide===side&&gap(b,b.cat.foot)<=0);
    }
    assert.ok(Math.abs(b.x-b.cat.x)<dist-6);
    if(grab){
      assert.ok(b.down(b.x,b.y,0));b.move(36,410,40);
      for(let i=0;i<120;i++)step();
      assert.ok(b.drag&&!b.kicks&&b.x===36&&b.y===410);
    }else{
      for(let i=0;i<28;i++)step();
      assert.equal(b.kicks,1);
      assert.ok(b.power>0&&b.power<520);
      assert.ok(b.sweep&&b.cat.paw>0);
    }
  }
});

test('Schelle dreht erst das Ohr, dann den Blick. Nach einer Ruhepause angelt Ted unter dem Sessel',()=>{
  const {b,step,sounds}=hunt(1);
  for(let i=0;i<180;i++)step();
  Object.assign(b,{x:b.limit-3,floor:821,z:0,vx:840,vy:0,vz:0,cool:0});
  const prior=step(),first=step();
  assert.ok(b.vx<0&&first.ear1>first.ear0&&first.lookX===prior.lookX);
  for(let i=0;i<13;i++)step();
  assert.equal(b.cat.lookX,b.x);
  Object.assign(b,{x:0,floor:732,z:0,vx:0,vy:-360,vz:0});
  step();
  assert.equal(b.hidden,'chair');
  const n=sounds.length;
  for(let i=0;i<66;i++)step();
  assert.ok(!b.cat.paw&&b.hidden==='chair');
  assert.equal(sounds.slice(n).filter(s=>s[3]).length,0);
  assert.ok(step().dip>.65);
  for(let i=0;i<160&&b.hidden;i++)step();
  assert.ok(b.kicks===1&&!b.hidden&&b.vy>0&&b.floor<b.top);
  assert.equal(sounds.slice(n).filter(s=>s[3]).length,1);
});

test('Gummi folgt dem Scheitel, fliegt über die Pfote und erlaubt eine Korrektur beim Aufprall',()=>{
  for(const high of [true,false]){
    const {b,step}=hunt(2);
    for(let i=0;i<240;i++)step();
    Object.assign(b.cat,{x:20,y:810,vx:0,vy:0});
    Object.assign(b,{x:high?-120:86,z:high?200:45,floor:815,vx:high?1500:50,vy:0,vz:0});
    b.switch('chase');
    const v=step();
    if(high)assert.ok(v.lookY<0&&v.dip<0);
    for(let i=0;i<80&&b.vz<=0;i++)step();
    assert.equal(b.kicks,0);
    assert.ok(b.vz>0);
    if(high)assert.ok(b.cat.turn>0&&b.cat.pawSide===1);
    for(let i=0;i<130&&!b.kicks;i++)step();
    assert.ok(b.kicks===1&&b.z>0);
  }
});
