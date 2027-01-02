'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const read=name=>readFileSync(join(__dirname,'..',name),'utf8');
function section(text,from,to){
  const a=text.indexOf(from),b=text.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return text.slice(a,b);
}
const library={window:{},AbortController};
vm.runInNewContext(read('assets/cast/three.min.js'),library);
const T=library.window.THREE,noop=()=>{};

test('both escalators and the luggage gallery lead to the upper hall',()=>{
  const src=read('assets/callofteddy/terminal.js');
  const env={T,scene:new T.Scene(),window:{},blocks:[],jetZ:-30.1,stage:2,player:{},search:false,
    box:noop,round:noop,sign:noop,lamp:noop,shadow:noop,clamp:(v,l,h)=>Math.max(l,Math.min(h,v))};
  vm.runInNewContext(read('assets/callofteddy/terminal-lobby.js'),env);
  vm.runInNewContext(section(src,'function block(','function bake(')+
    section(src,'const rise=','box(0,-.16')+section(src,'const stairExit=','const chapters=')+
    section(src,'function walkable(','function sight(')+
    'Object.assign(globalThis,{floorAt,rise,sorter})',env);
  const {sorter,walkable,currentTask,floorAt}=env;
  const animate=env.buildSortation(env);
  assert.equal(currentTask()[1],sorter.x);
  assert.equal(floorAt(4),0);
  assert.equal(floorAt(-5),env.rise);
  for(let z=5.5;z>=-6.5;z-=.125){
    for(const x of [-1.1,1.1,sorter.x-1,sorter.x,sorter.x+1])assert.ok(walkable(x,z),x+','+z);
    if(z<=4&&z>=-5){
      for(const x of [0,5,sorter.x-sorter.half,sorter.x+sorter.half,14.5])assert.ok(!walkable(x,z));
    }
  }
  assert.ok(!walkable(8.95,12.35)&&!walkable(8.05,-14.24));
  env.stage=3;
  for(const x of [-1.1,1.1,sorter.x]){
    env.player.x=x;
    const [,target,z]=currentTask();
    assert.ok(target===x&&z<-5.32&&walkable(target,z));
  }
  const bags=env.scene.children.find(mesh=>mesh.isInstancedMesh);
  const sample=(time,calm)=>{
    animate(time,{x:sorter.x,z:0},calm,true);
    return bags.instanceMatrix.array.slice();
  };
  assert.notDeepEqual(sample(0,false),sample(1,false));
  assert.deepEqual(sample(2,true),sample(5,true));
});

test('Last Boarding cockpit entrance, suitcase, radar boundary and runway lights agree',()=>{
  const src=read('last-boarding/mission.js');
  const story={boarding:2,lastCall:false};
  const env={T,window:{},scene:new T.Scene(),blocks:[],story,stage:6,training:false,service:{x:0},
    box:noop,round:noop,lamp:noop,sign:()=>({}),rise:2.7};
  vm.runInNewContext(section(src,'const jetZ=','function fuselage(')+
    section(src,'function walkable(','function sight(')+'Object.assign(globalThis,{jetZ,deckPlan})',env);
  vm.runInNewContext(read('last-boarding/annex.js'),env);
  const {deckPlan:deck,jetZ,walkable}=env;
  const lights=env.window.buildFlightDeck(env);
  const strip=env.scene.children.find(mesh=>mesh.isInstancedMesh);
  const end=()=>strip.instanceMatrix.array[(strip.count-1)*16+12];
  lights(6,story,0,true,.02);
  assert.ok(!walkable(deck.door,jetZ)&&end()<deck.door);
  story.lastCall=true;
  lights(6,story,1,true,.02);
  assert.ok(walkable(deck.caseX,jetZ)&&Math.abs(end()-deck.caseX)<.1);
  assert.ok(walkable(deck.limit,jetZ)&&!walkable(deck.limit+.01,jetZ));

  const lines=[];
  const ctx=new Proxy({lineTo:(x,z)=>lines.push([x,z]),createLinearGradient:()=>({addColorStop:noop})},
    {get:(g,key)=>g[key]??noop});
  const canvas={getContext:()=>ctx};
  env.document={createElement:()=>canvas};
  vm.runInNewContext(read('last-boarding/radar.js'),env);
  const radar=env.window.createTerminalRadar(canvas,[],deck);
  assert.equal(Math.max(...lines.filter(([,z])=>z===-28).map(([x])=>x)),deck.limit);
  lines.length=0;
  radar({x:deck.caseX-6,z:jetZ,yaw:Math.PI/2},[],['',deck.caseX,jetZ,1.29],1,false);
  const edge=lines.find(([x,z])=>x<0&&z===0);
  assert.ok(edge&&Math.abs(edge[0])+1.2<(deck.limit-deck.caseX)*10);
});
