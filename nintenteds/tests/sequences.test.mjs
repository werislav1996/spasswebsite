import test from 'node:test';
import assert from 'node:assert/strict';
import {sample,sequences} from '../ted/sequences.js';
import {defaultState} from '../core/storage.js';
import {events,choose} from '../ted/behavior.js';
import {navigation} from '../rooms/navigation.js';
globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {motions}=await import('../ted/model.js');
const {createActor}=await import('../ted/actor.js');

test('Jede Folge mischt erreichbare Grundhaltungen stetig und begrenzt ihre Steuerwerte',()=>{
  assert.equal(Object.keys(motions).length,90);
  assert.equal(Object.keys(sequences).length,21);
  assert.equal(sample('sleep',0),null);
  for(const [key,[,keys,loop]] of Object.entries(sequences)){
    const end=keys.at(-1)[0];
    assert.equal(keys[0][0],0);
    for(const [j,[t,base]] of keys.entries()){
      assert.ok(motions[base] && !sequences[base],base);
      if(j)assert.ok(keys[j-1][0]<t);
      const left=sample(key,Math.max(0,t-1e-5)),right=sample(key,t+1e-5);
      for(const id of ['pitch','yaw','roll','lid','ear'])assert.ok(Math.abs(left[id]-right[id])<.001,key+' '+id);
      const pose=s=>s.k<.5?s.a:s.b;
      assert.equal(pose(left),base);assert.equal(pose(right),base);
    }
    for(let i=0;i<=3*end*60;i++){
      const p=sample(key,i/60);
      assert.ok(p.k>=0 && p.k<=1,key);
    }
    if(!loop)assert.deepEqual(sample(key,1000),sample(key,end));
  }
});

test('Freundschaft öffnet die Mäusejagd, die Geschäftsleitung bringt einen Fisch und merkt sich das Geschenk',()=>{
  const state=defaultState(),world=navigation(),log=[];
  const a=createActor({world,state,ted:{root:new THREE.Group(),update(){}},audio:{play:s=>log.push(s)},notify(){}});
  const picks=trust=>{
    state.trust=trust;
    const set=new Set();
    const ctx={recent:[],room:0,spots:world.spots,hour:12,weather:'Sonne'};
    for(let i=0;i<1500;i++)set.add(choose(state,ctx,()=>(i+.5)/1500));
    return set;
  };
  const mouse=events.findIndex(e=>e[0]==='Lieblingsmaus'),fish=events.findIndex(e=>e[0]==='Geschenk der Geschäftsleitung');
  assert.equal(picks(51).has(mouse),false);
  assert.equal(picks(52).has(mouse),true);
  assert.equal(picks(93).has(fish),false);
  assert.equal(picks(94).has(fish),true);
  for(const [id,kind] of [[fish,9],[mouse,4]]){
    a.event(id);
    const phases=new Set();
    for(let i=0;i<60*30;i++){
      a.update(1/60,{noAI:true});
      if(a.surprise){
        assert.equal(a.surprise.kind,kind);
        phases.add(a.surprise.phase);
        assert.equal(!!a.carrying,a.surprise.phase==='carry');
      }
    }
    assert.deepEqual([...phases],['inspect','carry','drop']);
    assert.ok(!a.surprise&&!a.carrying);
  }
  assert.equal(state.memories.filter(m=>m.id==='gift').length,1);
  assert.equal(log.filter(s=>s==='trill').length,2);
});
