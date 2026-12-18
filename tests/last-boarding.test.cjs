'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../last-boarding/flightbook.js'),'utf8');
const key='ted.boarding.profile.2';
function open(profile,foes=[{}]){
  const storage=new Map(),elements=new Map();
  if(profile)storage.set(key,JSON.stringify(profile));
  const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  const $=id=>{
    if(!elements.has(id))elements.set(id,{type:id==="keepTask"?"checkbox":"range",hidden:false,style:{},nextElementSibling:{}});
    return elements.get(id);
  };
  const window={addEventListener(){}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../last-boarding/gear.js'),'utf8'),{window});
  const document={body:{classList:{toggle(){}}},documentElement:{style:{setProperty(){}}}};
  const location={reload(){}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../last-boarding/operation.js'),'utf8'),{window});
  vm.runInNewContext(source,{window,localStorage,document,innerHeight:700,confirm:()=>true,location});
  const book=window.createFlightBook({$,chapters:Array(8).fill('Chapter'),chapterFor:s=>s,foes,onStart(){},onChange(){}});
  return {book,$,read:()=>JSON.parse(storage.get(key))};
}
const save=(race,clock)=>({
  story:{level:1,route:'lounge',race,towerDone:true,sorted:true,found:0,legacySkip:false,sortBonus:false,towerBonus:false},
  stage:4,x:0,z:-8,yaw:0,stats:{shots:0,hits:0,retries:0},gear:[0,1],weapon:0,health:[2],clock
});
test('campaign and trial survive each other, reloading and finishing',()=>{
  const a=open(),campaign=save(false,101),trial=save(true,92);
  a.book.checkpoint(campaign,4);
  a.book.clearRun(true);
  a.book.checkpoint(trial,4);
  assert.deepEqual(a.read().slots[4],campaign);
  const b=open(a.read());
  assert.equal(b.$('raceResume').hidden,false);
  assert.equal(b.$('resumeRun').hidden,false);
  b.book.finish(trial.story,332,trial.stats,false);
  assert.deepEqual(b.read().run,campaign);
  assert.equal(b.read().trial,null);
  assert.equal(b.read().trialBest[1],332);
  assert.equal(b.read().best[1],0);
  b.book.checkpoint(trial,4);
  b.book.finish(campaign.story,399,campaign.stats,false);
  assert.deepEqual(b.read().trial,trial);
  assert.equal(b.read().best[1],399);
  assert.equal(b.read().trialBest[1],332);
});
test('v4 mixed records are archived and a race resumes in the correct slot',()=>{
  const a=open({revision:4,best:[200,310,0],run:save(true,71)});
  assert.equal(a.$('resumeRun').hidden,true);
  assert.equal(a.$('raceResume').hidden,false);
  a.book.flag(2);
  const v=a.read();
  assert.equal(v.trial.clock,71);
  assert.deepEqual(v.combined,[200,310,0]);
  assert.deepEqual(v.best,[0,0,0]);
  assert.deepEqual(v.trialBest,[0,0,0]);
  assert.equal(v.trial.story.legacySkip,false);
});
test('practice never replaces a checkpoint or awards a record',()=>{
  const {book,read}=open();
  const c=save(false,201),t=save(true,53);
  book.checkpoint(c,4);book.checkpoint(t,4);
  const before=read();
  t.story.practice=true;
  assert.equal(book.checkpoint(t,4),false);
  book.finish(t.story,85,t.stats,true);
  assert.deepEqual(read(),before);
});

test('older profiles keep their checkpoint when display preferences are changed',()=>{
  const run=save(false,38),a=open({revision:5,prefs:{music:19},run});
  assert.equal(a.$('touchAlpha').value,'75');
  assert.equal(a.$('cameraMotion').value,'70');
  assert.equal(a.$('keepTask').checked,false);
  a.$('keepTask').checked=true;
  a.$('keepTask').onchange();
  a.$('touchAlpha').value='55';
  a.$('touchAlpha').onchange();
  a.$('cameraMotion').value='0';
  a.$('cameraMotion').onchange();
  const b=open(a.read());
  assert.equal(b.$('touchAlpha').value,'55');
  assert.equal(b.$('cameraMotion').value,'0');
  assert.equal(b.$('keepTask').checked,true);
  assert.equal(b.$('music').value,'19');
  assert.equal(b.read().run.clock,38);
});

test('v7 saves keep prior encounters while the new airport areas start populated',()=>{
  const legacy=save(false,55);
  legacy.health=[0,0,...Array(13).fill(2)];
  const foes=Array.from({length:22},(_,i)=>({maxHp:i+1}));
  const b=open({revision:5,run:legacy,slots:[legacy]},foes);
  b.book.clearRun(true);
  const {run,slots}=b.read();
  assert.deepEqual(run.health,legacy.health.concat([16,17,18,19,20,21,22]));
  assert.deepEqual(run.health,slots.find(Boolean).health);
  assert.equal(run.clock,55);
  assert.equal(run.story.route,'lounge');
});

test('v9 campaign, race and chapter saves extend to 32 characters without replaying old encounters',()=>{
  const legacy=save(false,69);
  legacy.health=[0,0,...Array(20).fill(2)];
  Object.assign(legacy.story,{sector:'hall',beat:2});
  legacy.z=-594.7;
  const trial={...legacy,story:{...legacy.story,race:true}};
  const foes=Array.from({length:32},(_,i)=>({maxHp:i+1}));
  const b=open({revision:5,run:legacy,trial,slots:[legacy]},foes);
  b.book.paint(1);
  const {run,trial:race,slots}=b.read();
  for(const c of [run,race,slots.find(Boolean)]){
    assert.deepEqual(c.health,legacy.health.concat([23,24,25,26,27,28,29,30,31,32]));
    assert.equal(c.story.beat,2);
  }
});
test('sector exports can be imported, rejecting out-of-bounds, unknown and blocked locations',async()=>{
  const foes=Array.from({length:32},()=>({maxHp:3}));
  for(const [sector,x,z,valid] of [['tower',0,-300,true],['hall',5,-610,true],['apron',-7.9,-886.7,true],
    ['hall',0,-610,false],['tower',0,-600,false],['apron',-1,-891,false],['other',0,-600,false]]){
    const a=open(null,foes),s=save(false,25);
    Object.assign(s,{x,z,health:Array(32).fill(1)});
    Object.assign(s.story,{sector,beat:0});
    a.book.checkpoint(s,4);
    const b=open(null,foes);
    b.book.paint(0);
    const file={text:async()=>JSON.stringify({game:'last-boarding',profile:a.read()})};
    await b.$('saveFile').onchange({target:{files:[file]}});
    assert.equal(!!b.read().run,valid,sector+' '+z);
  }
});

test('v9.3 preserves old equipment IDs and campaigns, validates per-model modifications and keeps Gold Ted special',()=>{
  const run={...save(false,110),gear:[5,3]};
  const a=open({revision:5,unlocked:[0,1,3,5],kit:[3,5],preferred:1,run});
  assert.equal(a.book.unlocked.length,28);
  assert.equal(a.book.unlocked.includes(7),false);
  assert.equal(a.book.getMods(3).optic,'acog');
  assert.deepEqual(Array.from(a.book.kit),[3,5]);
  a.book.saveMods(14,{optic:'iron',silenced:true,extended:true,laser:1});
  a.book.saveMods(7,{extended:true});
  a.book.setKit([14,9],0);
  const b=open(a.read());
  assert.deepEqual(Array.from(b.book.kit),[14,9]);
  assert.deepEqual({...b.book.getMods(14)},{optic:'iron',laser:false,silenced:true,extended:true});
  assert.equal(b.book.getMods(7).extended,false);
  assert.equal(b.book.getMods(9).silenced,false);
  b.book.setKit([1,1],1);
  assert.deepEqual(Array.from(b.book.kit),[14,9]);
  b.book.saveMods(9,{optic:'unknown'});
  assert.deepEqual(b.read().run,run);
  assert.equal(b.read().mods[9].optic,'dot');
  assert.equal(open({...a.read(),won:true}).book.unlocked.length,29);
});

test('three loadout profiles preserve slot order and cosmetics without changing checkpoints',()=>{
  const run=save(false,97),a=open({revision:5,run});
  const sample={name:'  Nachtflug  ',kit:[14,6],preferred:1,mods:[{skin:'night',laser:true},{skin:'aurora'}]};
  assert.equal(a.book.savePreset(0,sample),true);
  assert.equal(a.book.savePreset(3,sample),false);
  assert.equal(a.book.savePreset(2,{...sample,kit:[9,9]}),false);
  sample.mods[0].laser=false;
  const b=open(a.read()),profile=b.book.presets[0];
  assert.equal(profile.mods[0].laser,true);
  assert.equal(profile.mods[0].skin,'night');
  assert.equal(profile.mods[1].skin,undefined);
  assert.equal(profile.name,'Nachtflug');
  assert.equal(profile.preferred,1);
  assert.deepEqual(Array.from(profile.kit),[14,6]);
  assert.deepEqual(b.read().run,run);
  assert.equal(open({...b.read(),won:true}).book.skins.length,4);
  assert.equal(open({...b.read(),career:{finds:1}}).book.skins.length,3);
});

test('a checkpoint can hold distinct field variants without changing workshop presets',()=>{
  const a=open(),c=save(false,29);
  c.story.findSeed=9845;c.gear=[4,4];
  c.fieldMods=[{optic:'iron',skin:'sand'},{optic:'acog',extended:true}];
  a.book.checkpoint(c,4);
  const b=open(a.read());
  b.book.clearRun(true);
  const profile=b.read();
  assert.deepEqual(profile.run.gear,[4,4]);
  assert.deepEqual(profile.kit,[0,1]);
  assert.equal(profile.run.story.findSeed,9845);
  assert.equal(profile.run.fieldMods[0].skin,'sand');
  assert.equal(profile.run.fieldMods[1].optic,'acog');
  assert.equal(profile.run.fieldMods[1].extended,true);
  assert.equal(b.book.getMods(4).optic,'dot');
  c.fieldMods=[{optic:'iron'},{optic:'iron'}];a.book.checkpoint(c,4);
  const invalid=open(a.read());invalid.book.clearRun(true);
  assert.deepEqual(invalid.read().run.gear,[0,1]);
});

test('v10 preserves existing 32-person save slots and rejects inconsistent event data',()=>{
  const foes=Array.from({length:37},()=>({maxHp:2}));
  const old={...save(false,100),health:Array(32).fill(0)};
  const book=open({revision:5,run:old,slots:[old]},foes);
  book.book.paint(1);
  const data=book.read();
  assert.equal(data.revision,6);
  assert.deepEqual(data.run.health,[...old.health,2,2,2,2,2]);
  assert.deepEqual(data.slots.find(Boolean).health,data.run.health);
  const invalid=[{reel:'constructor'},{reel:'decoy'},{ride:{active:true}}];
  for(const extra of invalid){
    const run={...data.run,story:{...data.run.story,...extra}};
    assert.equal(open({...data,run},foes).$('resumeRun').hidden,true);
  }
});

test('Holo and a compatible grip distinguish field copies after a storage round trip',()=>{
  const a=open(),c=save(false,43);
  c.gear=[15,15];
  c.fieldMods=[{optic:'holo',grip:true},{optic:'holo'}];
  a.book.checkpoint(c,4);
  const b=open(a.read());
  b.book.saveMods(28,{optic:'holo',grip:true});
  assert.deepEqual(b.read().run.gear,[15,15]);
  assert.equal(b.read().run.fieldMods[0].grip,true);
  assert.equal(b.read().run.fieldMods[1].optic,'holo');
  assert.equal(b.book.getMods(28).optic,'holo');
  assert.ok(!b.book.getMods(28).grip);
});
