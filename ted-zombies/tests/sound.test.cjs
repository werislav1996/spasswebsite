const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const Rex={...require('../game.js').Rex};
require('node:vm').runInNewContext(readFileSync(require.resolve('../armory.js'),'utf8'),{Rex,THREE:{}});
require('node:vm').runInNewContext(readFileSync(require.resolve('../audio.js'),'utf8'),{Rex});

function probe(){
  const calls=[],shots=[];
  const sound=Object.assign(Object.create(Rex.Sound.prototype),{
    c:{currentTime:10},opts:{mute:false},playing:new Set(),transients:new Set(),
    dual:['left','right'],guns:{gain:param()},tone:(...args)=>calls.push(['tone',...args]),
    noise:(...args)=>calls.push(['noise',...args])
  });
  sound.blast=e=>{
    shots.push([e.id,e.serial,sound.onset,sound.shotBus]);
    Rex.Sound.prototype.blast.call(sound,e);
  };
  return {sound,calls,shots};
}
function param(){return {setTargetAtTime(target){this.target=target}}}
const shot=(id,serial,at,level=0)=>({type:'shot',id,serial,at,level,plus:!!level,turn:serial});

test('192 distinct shot arrangements keep a stable attack, body and action per prop',()=>{
  const voices=new Set(),base=new Set();
  for(const g of Rex.gear){
    let signature;
    for(let level=0;level<=3;level++){
      const {sound,shots,calls}=probe();
      sound.cue(shot(g.id,1,1,level));
      assert.equal(shots.length,1);
      assert.ok(calls.every(([kind,...args])=>args.slice(0,kind==='tone'?4:3).every(x=>Number.isFinite(x)&&x>0)));
      assert.equal(calls[4][6],Rex.ShotMotion.actionAt(g.id));
      const attack=JSON.stringify(calls.slice(0,5));
      if(!level){signature=attack;base.add(signature)}
      assert.equal(attack,signature,g.name);
      voices.add(JSON.stringify(calls));
    }
  }
  assert.equal(base.size,48);
  assert.equal(voices.size,192);
});

test('Queued shots retain simulation spacing and hand, including a whole fan and a later hit',()=>{
  const {sound,shots}=probe();
  for(const [serial,at] of [[1,3],[2,3.061],[3,3.12]])sound.cue({...shot(0,serial,at,1),left:serial===2});
  assert.deepEqual(shots.map(x=>x[3]),['right','left','right']);
  assert.deepEqual(shots.map(x=>Math.round(1000*x[2])),[10000,10061,10120]);
  const shells=Array.from({length:12},()=>({surface:'wood'}));
  sound.cue({...shot(19,4,3.9),ends:shells});
  assert.equal(shots.at(-1)[2],10);
  for(const type of ['impact','pulse','arc'])sound.cue({type,id:19,serial:4,at:4,lethal:true});
  assert.equal(shots.length,4);
  assert.equal(sound.onset,undefined);
  const stopped=[];
  sound.pendingActions=new Map([9.99,10.03].map(time=>[{stop:()=>stopped.push(time)},time]));
  sound.cue({type:'switch',id:18,interrupted:true});
  assert.deepEqual(stopped,[10.03]);
  assert.equal(sound.clock,null);
});

test('End-of-tick hits and late echoes do not collapse fast shot or reload intervals',()=>{
  const {sound,shots}=probe(),beats=[];
  sound.loadSound=()=>beats.push(Math.round(1000*sound.onset));
  // Vector Premiere: the next nominal shot precedes a coalesced
  // projectile impact by part of one 60 Hz simulation step.
  const interval=Rex.gear[24].levels[3].interval;
  assert.ok(interval<.06);
  for(let i=0;i<3;i++){
    const at=4+i*interval;
    sound.cue({type:'impact',id:1,serial:1,at:at+.009});
    sound.cue(shot(24,10+i,at,3));
    sound.cue({type:'impact',id:24,serial:10+i,at:at+.012});
  }
  for(const [i,q] of shots.entries())assert.ok(Math.abs(q[2]-10-i*interval)<1e-8);
  sound.cue({type:'loadBeat',at:5,step:0});
  sound.cue({type:'impact',id:17,serial:2,at:5.041});
  sound.cue({type:'loadBeat',at:5.034,step:2});
  sound.cue({type:'loadBeat',at:5.068,step:2});
  assert.deepEqual(beats,[10000,10034,10068]);
});

test('Slide lock and manual actions use distinct stops, one short sound per shell',()=>{
  const {sound,calls}=probe();
  for(const id of [18,19,41,44])for(const last of [true,false]){
    calls.length=0;sound.cue({...shot(id,1,1),last});
    const clicks=calls.filter(c=>c[0]==='noise').map(c=>c[4]);
    const marks=Rex.gear[id].cycle??[.077];
    for(const at of marks)assert.equal(clicks.includes(at),!last);
  }
  for(const count of [1,3,6,Rex.gear[27].levels[3].cap]){
    calls.length=0;
    for(let i=0;i<count;i++)sound.cue({type:'loadBeat',id:19,level:3,action:'shell',step:2,index:i+1,count});
    assert.equal(calls.filter(c=>c[0]==='noise').length,count);
    assert.equal(calls.filter(c=>c[0]==='tone').length,count);
    assert.ok(calls.every(c=>c[c[0]==='tone'?3:2]<.034));
  }
  const hit=new Set();
  for(const crit of [true,false])for(const lethal of [true,false]){
    calls.length=0;sound.cue({type:'impact',crit,lethal});
    hit.add(JSON.stringify(calls));
  }
  assert.equal(hit.size,4);
});

test('Narrow passage, foyer and cinema have separate returns, sustained fire yields to warnings',()=>{
  const {sound,shots,calls}=probe();
  Object.assign(sound,{roomWet:{gain:param()},roomDelay:{delayTime:param()},feedback:{gain:param()},beds:[]});
  const room=(id,x,z)=>{
    const m={time:4,room:id,player:{x,z},pass:()=>true};
    sound.space(m,Rex.floor.threshold(m));
    return [sound.roomDelay.delayTime.target,sound.roomWet.gain.target,sound.feedback.gain.target];
  };
  const foyer=room(7,0,20),hall=room(4,0,0),passage=room(8,37.5,20.5);
  assert.ok(passage[0]<foyer[0]&&foyer[0]<hall[0]&&hall[1]>foyer[1]);
  for(let n=1;n<=12;n++){sound.c.currentTime+=.066;sound.cue(shot(33,n,n*.066))}
  const hot=room(4,0,0);
  assert.ok(hot[1]<hall[1]/2&&hot[2]<hall[2]/2);
  assert.equal(shots.length,12);
  sound.transients=new Set(Array.from({length:38},(_,i)=>i));
  calls.length=0;sound.cue({type:'arc',id:17});
  assert.equal(calls.length,0);
  sound.cue(shot(33,13,.858));
  assert.equal(shots.length,13);
  sound.playSample=()=>{};
  sound.cue({type:'breach'});room(4,0,0);
  assert.ok(sound.guns.gain.target<1);
  sound.c.currentTime+=1;
  assert.deepEqual(room(4,0,0),hall);
  assert.equal(sound.guns.gain.target,1);
});

test('A crowded front leaves voices for footsteps behind the player',()=>{
  const {sound}=probe(),m=new Rex.Match(()=>.21),played=[];
  m.time=2;m.weather=null;m.stride=0;m.player.yaw=0;
  const guest=dz=>({x:m.player.x,z:m.player.z+dz,inside:true,walk:4,type:0,heard:0,stage:'walk'});
  m.enemies=[guest(-3),guest(3)];m.projected=()=>false;m.clear=()=>true;
  Object.assign(sound,{bus:{gain:param()},space:()=>{},step:0,playing:new Set(Array.from({length:11},()=>({}))),
    playSample:(match,e)=>played.push(e)});
  sound.ambience(m);
  assert.deepEqual(played,[m.enemies[1]]);
  assert.ok(sound.warningUntil>sound.c.currentTime);
});

test('Material accents distinguish cover, frozen ground and cartridge landings',()=>{
  const accents=new Set();
  for(const surface of ['metal','wood','plaster','concrete','glass','snow','ice']){
    const {sound,calls}=probe();
    sound.cue({...shot(18,1,1),ends:[{surface}]});
    accents.add(JSON.stringify(calls));
  }
  assert.equal(accents.size,7);
  const landing=(id,material,warning=false)=>{
    const {sound,calls}=probe();
    if(warning)sound.warningUntil=11;
    sound.cue({type:'casing',id,material,at:1});
    return calls;
  };
  assert.deepEqual(landing(18,'snow').map(c=>c[0]),['noise']);
  assert.equal(landing(18,'metal')[1][1],3700);
  assert.equal(landing(19,'metal')[1][1],960);
  assert.equal(landing(18,'concrete')[1][1],2470);
  assert.deepEqual(landing(18,'metal',true),[]);
});
