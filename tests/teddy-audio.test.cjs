'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const read=file=>readFileSync(join(__dirname,'..',file),'utf8');
const env={window:{}};
vm.runInNewContext(read('assets/callofteddy/weapon-audio.js'),env);
const sound=env.window.teddyWeaponSound;
function context(sampleRate){
  return {sampleRate,createBuffer(channels,length,rate){
    assert.equal(channels,1);
    assert.equal(rate,sampleRate);
    const data=new Float32Array(length);
    return {getChannelData:()=>data,duration:length/rate};
  }};
}
const rms=data=>Math.sqrt(data.reduce((total,v)=>total+v*v,0)/data.length);

test('one shared dry attack, three reflections, bounded and cached at hardware sample rates',()=>{
  for(const rate of [44100,48000,96000]){
    const ctx=context(rate),cut=(data,a,b)=>data.slice(Math.round(rate*a),Math.round(rate*b));
    for(const weapon of [0,1]){
      const [yard,passage,hall]=['yard','passage','hall'].map(room=>{
        const sample=sound(ctx,weapon,'shot',room);
        assert.equal(sound(ctx,weapon,'shot',room),sample);
        const data=sample.getChannelData(0);
        assert.ok(data.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
        assert.ok(rms(cut(data,0,.01))>.07);
        return data;
      });
      assert.deepEqual(cut(yard,0,.01),cut(passage,0,.01));
      assert.deepEqual(cut(yard,0,.03),cut(hall,0,.03));
      assert.notDeepEqual(cut(yard,.011,.022),cut(passage,.011,.022));
      assert.ok(rms(cut(hall,.164,.19))>rms(cut(yard,.164,.19)));
    }
  }
});

test('an empty MIAU-7 catches the slide instead of playing the forward stroke',()=>{
  const ctx=context(48000);
  for(const [room,ms] of [['yard',108],['passage',108],['hall',67]]){
    const sample=locked=>sound(ctx,1,'shot',room,locked).getChannelData(0);
    const normal=sample(false),empty=sample(true);
    assert.deepEqual(normal.slice(0,1000),empty.slice(0,1000));
    const stroke=data=>rms(data.slice(ms*48,(ms+12)*48));
    assert.ok(stroke(normal)>3*stroke(empty));
  }
});

test('Depot dispatches one source per report or contact, and no delayed contacts on stop',()=>{
  const html=read('callofteddy.html');
  vm.runInNewContext(html.slice(html.indexOf('/* CALL OF TEDDY — AUDIO'),
    html.indexOf('/* CALL OF TEDDY — mouse look')),env);
  const audio=new env.window.TeddyAudio(),starts=[],noop=()=>{};
  audio.ctx={...context(48000),state:'running',currentTime:2,
    createGain:()=>({gain:{},connect:noop,disconnect:noop}),
    createBufferSource:()=>({connect:noop,disconnect:noop,start(t){starts.push([t,this.buffer]);},stop:noop})};
  audio.master={};
  audio.weaponBus={gain:{cancelScheduledValues:noop}};
  for(const weapon of [0,1]){
    audio.shot(weapon,'passage');
    for(const mark of ['start','unlatch','withdraw','seat','bolt','grip'])audio.reload(weapon,mark);
  }
  assert.equal(starts.length,14);
  assert.equal(audio.voices.size,14);
  assert.ok(starts.every(([time,buffer])=>time===2&&rms(buffer.getChannelData(0))>.001));
  audio.stop();
  assert.equal(audio.voices.size,0);
  audio.muted=true;audio.shot(1);audio.reload(0);
  assert.equal(starts.length,14);
});
