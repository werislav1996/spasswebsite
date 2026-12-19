// node --test tests/teddy-depot.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const html=readFileSync(join(__dirname,'..','callofteddy.html'),'utf8');
const scope={};
vm.runInNewContext(html.split('/* SEARCH ANCHOR: TEDDY_MODEL */')[1].split('/* CALL OF TEDDY — AUDIO')[0],scope);
const {createGame,WEAPONS,reloadMarks}=scope.TeddyModel;
const held={fire:true};
function advance(g,seconds,input={}){
  while(seconds>1e-9){
    const dt=Math.min(.037,seconds);
    g.update(dt,input);
    seconds-=dt;
  }
}

test('Depot 17: individual shot times, intervals and magazines at seven frame rates',()=>{
  for(const hz of [20,30,45,60,90,120,144])for(const index of [0,1]){
    const def=WEAPONS[index],g=createGame(),times=[];
    assert.deepEqual([def.capacity,def.rate,def.reload,def.damage],index?[12,.32,1.3,55]:[30,.14,2.2,34]);
    const tick=1/hz,w=g.s.weapons[index];
    if(index)g.nextWeapon();
    for(let i=0;i<hz;i++)g.update(tick);
    assert.equal(g.s.shotAge,Infinity);
    for(let i=0;i<hz*4;i++){
      const {shots}=g.s;
      g.update(tick,held);
      if(g.s.shots===shots)continue;
      const t=i/hz,ideal=times.length*def.rate;
      assert.ok(t>=ideal-1e-9&&t<=ideal+tick+1e-9,hz+' Hz, shot '+(times.length+1));
      if(times.length)assert.ok(Math.abs(t-times.at(-1)-def.rate)<tick+1e-9);
      else assert.equal(t,0);
      assert.equal(g.s.shotAge,0);
      times.push(t);
      assert.equal(g.s.shots,times.length);
      assert.equal(w.ammo,def.capacity-times.length);
    }
    const shots=g.events.filter(e=>e.type==='shoot');
    assert.equal(times.length,index?12:29);
    assert.equal(shots.length,times.length);
    assert.ok(shots.every(e=>e.weapon===index));
    assert.equal(w.reserve,def.startReserve);
    assert.equal(g.s.status,'playing');
    assert.ok(Math.abs(times.at(-1)-(index?3.52:3.92))<tick+1e-9);
    console.log(hz,def.name,shots.length,'last ms',Math.round(times.at(-1)*1000),'left',w.ammo);
  }
});

test('No banked shots from idle, release, long frames, a dry trigger or a new case',()=>{
  const g=createGame();
  advance(g,1);
  assert.ok(g.fire());
  g.update(30,held);
  assert.equal(g.s.shots,1);
  assert.equal(g.s.shotAge,.05);
  g.update(.05,held);g.update(30,held);
  assert.equal(g.s.shots,2);
  g.releaseTrigger();
  advance(g,.12);
  g.update(.05,held);
  assert.equal(g.s.shots,3);
  advance(g,.139,held);
  assert.equal(g.s.shots,3);
  g.update(.001,held);
  assert.equal(g.s.shots,4);
  const saved={version:1,difficulty:'normal',time:72,shots:38,hits:30,weaponIndex:0,
    weapons:[{ammo:0,reserve:0},{ammo:12,reserve:48}],pickups:[]};
  const copy=createGame({},saved);
  advance(copy,.5,held);
  assert.equal(copy.s.shots,38);
  assert.equal(copy.s.shotAge,Infinity);
  assert.equal(copy.events.filter(e=>e.type==='empty').length,2);
  copy.nextWeapon();
  advance(copy,.159,held);
  assert.equal(copy.s.shots,38);
  copy.update(.001,held);
  assert.equal(copy.s.shots,39);
  assert.equal(copy.s.weapons[1].ammo,11);
  copy.nextWeapon();copy.nextWeapon();
  advance(copy,.319,held);
  assert.equal(copy.s.shots,39);
  copy.update(.001,held);
  assert.equal(copy.s.shots,40);
});

test('Each reload contact occurs once, clips are credited on completion only, switching cancels',()=>{
  for(const index of [0,1]){
    const g=createGame(),def=WEAPONS[index],w=g.s.weapons[index];
    if(index)g.nextWeapon();
    advance(g,.2);
    assert.ok(g.fire());assert.ok(g.reload());
    assert.equal(g.reload(),false);
    advance(g,def.reload-.001,held);
    assert.equal(w.ammo,def.capacity-1);
    assert.equal(w.reserve,def.startReserve);
    assert.equal(g.s.shots,1);
    assert.deepEqual(Array.from(g.events.filter(e=>e.type==='reloadMark'),e=>e.mark),Object.keys(reloadMarks));
    g.update(.001);
    assert.equal(w.ammo,def.capacity);
    assert.equal(w.reserve,def.startReserve-1);
    assert.equal(g.events.filter(e=>e.type==='reloadComplete').length,1);
    assert.ok(g.fire());assert.ok(g.reload());
    advance(g,.36*def.reload);
    g.events.length=0;
    assert.ok(g.nextWeapon());
    advance(g,def.reload);
    assert.equal(g.events.filter(e=>e.type.startsWith('reload')).length,0);
    assert.equal(w.ammo,def.capacity-1);
    assert.equal(w.reserve,def.startReserve-1);
  }
});

test('Touch ownership, independent mouse and stick, duplicate releases, and sub-frame taps',()=>{
  const buttons={},looks=new Map(),stick={pointer:5,x:.5,y:-.7};
  function $(id){
    const classes=new Set();
    return buttons[id]??={style:{},setPointerCapture(){},addEventListener(type,handler){this[type]=handler},
      classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)}};
  }
  const ctx={window:$('window'),$,stick,looks,touchFire:false,mouseDown:true,tapPending:false,running:true};
  const code=html.slice(html.indexOf('  function touchLook('),html.indexOf('  function loop(ms)'));
  vm.runInNewContext(code,ctx);
  function send(id,type,pointerId){
    const evt={type,pointerId,stopPropagation(){},preventDefault(){}};
    $(id)[type](evt);
    if(type!=='pointerdown')ctx.window[type](evt);
  }
  const check=on=>assert.deepEqual([looks.has(1),$('fireBtn').classList.contains('pressed'),ctx.touchFire],[on,on,on]);
  send('fireBtn','pointerdown',1);
  send('lookPad','pointerdown',2);
  send('lookPad','pointercancel',2);
  check(true);
  send('fireBtn','pointerdown',3);
  send('fireBtn','lostpointercapture',3);
  send('fireBtn','pointerup',3);
  check(true);
  assert.equal(ctx.tapPending,false);
  assert.equal(ctx.mouseDown,true);
  assert.deepEqual(stick,{pointer:5,x:.5,y:-.7});
  send('fireBtn','pointercancel',1);
  check(false);
  assert.equal(ctx.tapPending,false);
  send('fireBtn','pointerdown',1);
  send('fireBtn','pointerup',1);
  send('fireBtn','lostpointercapture',1);
  check(false);
  assert.equal(ctx.tapPending,true);
});
