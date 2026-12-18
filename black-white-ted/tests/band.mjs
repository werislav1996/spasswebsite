import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Band} from '../audio/band.js';

// Eine kleine Aufzeichnung der Web-Audio-Befehle. Die eigentliche Mischung
// wird zusätzlich mit Chromes OfflineAudioContext geprüft.
function fixture(){
  const events=[];
  const ctx={currentTime:0,
    createBuffer(channels,n,rate){
      const data=Array.from({length:channels},()=>new Float32Array(n));
      return {duration:n/rate,data,getChannelData:i=>data[i]};
    },
    createBufferSource(){
      let pitch;
      return {
        playbackRate:{setValueAtTime:v=>{pitch=v;},exponentialRampToValueAtTime:v=>assert.ok(v>0)},
        connect(){},disconnect(){},
        start(t){events.push({at:t,pitch,buffer:this.buffer});},
        stop(t){assert.ok(t>events.at(-1).at);}
      };
    },
    createGain(){return {connect(){},disconnect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}};}
  };
  return {band:new Band(ctx,{}),events};
}
test('Zwölf Instrumente sind deterministisch, begrenzt und werden wiederverwendet',()=>{
  const {band}=fixture();
  for(const name of ['kick','snare','tom','hat','open','crash','rail','bell','palm','chord','bass','lead']){
    const a=band.sample(name),b=band.sample(name);
    assert.equal(a,b);
    for(const data of a.data){
      assert.ok(data.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));
      assert.ok(data.some(x=>Math.abs(x)>.25));
      assert.equal(Math.abs(data[data.length-1]),0);
    }
    if(a.data.length===2)assert.notDeepEqual(a.data[0],a.data[1]);
  }
  assert.equal(band.bank.size,12);
});
test('Eigene Schlagfolgen und Phrasen je Bezirk, dichteres Finale bei gleichem Zeittakt',()=>{
  const {band,events}=fixture(),patterns=new Set();
  const riff=[0,0,3,0,7,6,3,-2],speed=.12;
  let now=0;
  for(let level=0;level<8;level++){
    const density=[];
    for(let tier=0;tier<6;tier++){
      const begin=events.length,from=now;
      for(let i=0;i<32;i++){
        band.step(level,tier,i,speed,now,38,riff);
        assert.ok(band.active.size<40);
        now+=speed;
      }
      const phrase=events.slice(begin);
      assert.ok(phrase.every(e=>Number.isFinite(e.pitch)&&e.pitch>0&&e.at>=from));
      density.push(phrase.length);
      if(tier===1)patterns.add(phrase.filter(e=>e.buffer===band.sample('kick')).map(e=>Math.round((e.at-from)/speed)).join());
    }
    assert.ok(density[5]>density[0]*1.6);
  }
  assert.equal(patterns.size,8);
});
