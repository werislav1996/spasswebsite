'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const folder=path.join(__dirname,'../last-boarding');
const script=fs.readFileSync(path.join(folder,'radio.js'),'utf8');
function setup(){
  const urls=[],starts=[],levels=[];
  const scope={fetch:async url=>{
    urls.push(url);
    return {arrayBuffer:()=>fs.readFileSync(path.join(folder,url.split('?')[0]))};
  }};
  scope.window=scope;
  vm.runInNewContext(script,scope);
  const node=()=>({gain:{},Q:{},frequency:{},playbackRate:{},connect(){},disconnect(){},
    start(...args){starts.push(args);},stop(){}});
  const ctx={state:'running',currentTime:0,createGain:node,createBiquadFilter:node,
    createBufferSource:node,decodeAudioData:data=>({length:data.length})};
  const radio=scope.cabinRadio(on=>levels.push(on));
  return {urls,starts,levels,ctx,radio,lines:scope.boardingLines};
}
test('all airport lines have unique, non-overlapping cues on one cached reel',async()=>{
  const {lines,radio,ctx,urls,starts}=setup();
  const cues=Object.values(lines);
  assert.equal(cues.length,20);
  assert.equal(new Set(cues.map(c=>c[1])).size,cues.length);
  let end=0;
  for(const [who,text,offset,length] of cues){
    assert.ok(offset>=end&&length>0);
    await radio.say(ctx,text,1,who);
    assert.deepEqual(starts.at(-1),[0,offset,length]);
    radio.cancel();
    end=offset+length;
  }
  assert.equal(urls.length,1);
  assert.match(urls[0],/^dispatch\.mp3/);
  await radio.say(ctx,'Geh zur Markierung, wenn du bereit bist.',1);
  assert.match(urls[1],/^radio\.mp3/);
  assert.equal(starts.length,21);
});
test('a paused or superseded dispatch cannot start after decoding or lower the music',async()=>{
  const {lines,radio,ctx,starts,levels}=setup();
  const first=radio.say(ctx,lines.contact[1],1);
  const second=radio.say(ctx,lines.arrival[1],1);
  await Promise.all([first,second]);
  assert.deepEqual(starts,[[0,...lines.arrival.slice(2)]]);
  assert.equal(levels.at(-1),true);
  const next=radio.say(ctx,lines.greeting[1],1);
  radio.cancel();
  await next;
  assert.equal(starts.length,1);
  assert.equal(levels.at(-1),false);
});
