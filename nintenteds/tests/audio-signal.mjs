// Nur für einen leeren lokalen Testtab. Der Messzweig liest den fertigen Stereomix ohne Mikrofon.
import {createAudio} from '../core/audio.js';
const processor = `
class Levels extends AudioWorkletProcessor {
  constructor(){
    super();
    this.sum=0;this.top=0;this.count=0;this.clips=0;
  }
  process(inputs) {
    const channels=inputs[0];
    if(!channels.length)return true;
    for(const mono of channels) for(const x of mono){
      this.sum+=x*x;
      this.top=Math.max(this.top,Math.abs(x));
      if(Math.abs(x)>=1)this.clips++;
      this.count++;
    }
    if(this.count>=sampleRate*.1*channels.length){
      this.port.postMessage({time:currentTime,peak:this.top,rms:Math.sqrt(this.sum/this.count),clips:this.clips,channels:channels.length,samples:this.count});
      this.sum=this.top=this.count=this.clips=0;
    }
    return true;
  }
}
registerProcessor('nintenteds-pegel',Levels);
`;
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const dB=x=>20*Math.log10(Math.max(x,1e-8));
function aggregate(rows) {
  if (!rows.length) throw Error('Kein Messfenster');
  const rms=rows.map(r=>r.rms).sort((a,b)=>a-b);
  const quantile=q=>rms[Math.floor((rms.length-1)*q)];
  const peak=Math.max(...rows.map(r=>r.peak));
  const average=Math.sqrt(rms.reduce((sum,v)=>sum+v*v,0)/rows.length);
  return {windows:rows.length,peak,rms:average,crestDB:dB(peak/average),spreadDB:dB(quantile(.9)/quantile(.1)),
    clips:rows.reduce((n,row)=>n+row.clips,0),samples:rows.reduce((n,row)=>n+row.samples,0)};
}

export async function measure(factory=createAudio) {
  if(location.hostname!=='127.0.0.1' || location.search!=='?nintenteds-audio-test')throw Error('Nur im lokalen Testtab.');
  const audio=factory(), rows=[], saved=Math.random;
  const connect=AudioNode.prototype.connect;
  let end, probe, seed=853;
  try{
    Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    // Parallel zur Ausgabe messen. Der produktive Mixer benötigt keine Testoptionen.
    AudioNode.prototype.connect=function(dest,...rest){
      if(dest===this.context.destination)end=this;
      return connect.call(this,dest,...rest);
    };
    if(!await audio.unlock() || !end)throw Error('Audiostart fehlgeschlagen.');
    AudioNode.prototype.connect=connect;
    const ctx=end.context;
    const url=URL.createObjectURL(new Blob([processor],{type:'text/javascript'}));
    try {await ctx.audioWorklet.addModule(url);} finally {URL.revokeObjectURL(url);}
    probe=new AudioWorkletNode(ctx,'nintenteds-pegel',{numberOfOutputs:0});
    probe.port.onmessage=e=>rows.push(e.data);
    end.connect(probe);
    audio.setVolumes({master:1,purr:1,voice:0,music:0,toys:0,ambience:0,ui:0});
    let hits=0;
    async function run(duration,env,stress=false) {
      const start=ctx.currentTime;
      let next=start;
      while(ctx.currentTime-start<duration) {
        const t=ctx.currentTime;
        audio.update({breath:.5+.5*Math.sin(2.38*t+.21*Math.sin(.73*t)),music:'off',purr:1,...env});
        if(stress && t>=next){
          for(const name of ['hungry','wet','ball','dry','can','land','drink','paper','bell','scratch','sniff','chatter','brush','unlock']) {
            if(audio.play(name,{volume:1.2,surface:'tile'}))hits++;
          }
          next+=.19;
        }
        await sleep(18);
      }
      return ctx.currentTime;
    }
    const nearEnd=await run(7.7,{distance:.68});
    const farEnd=await run(2.25,{distance:6,room:0,catRoom:1});
    audio.setVolumes({voice:1,music:1,toys:1,ui:1});
    const endTime=await run(3.5,{distance:.4},true);
    await sleep(120);
    const part=(a,b)=>aggregate(rows.filter(row=>row.time>=a&&row.time<b));
    const near=part(nearEnd-6.32,nearEnd),far=part(farEnd-1,farEnd),stress=part(farEnd,endTime);
    const q=audio.probe();
    return {rate:ctx.sampleRate,channels:rows.at(-1).channels,near,far,distanceDB:dB(far.rms/near.rms),stress,hits,
      decodeErrors:q.failed,breaths:q.breaths};
  } finally {
    AudioNode.prototype.connect=connect;
    Math.random=saved;
    probe?.port.close();
    await audio.dispose();
  }
}

// Den Spielzeugkanal allein messen. Die zufälligen Aufnahmevarianten können
// unterschiedliche Spitzen haben, daher nur Signal, Stille und Sperren prüfen.
export async function measureImpacts() {
  if(location.hostname!=='127.0.0.1' || location.search!=='?nintenteds-audio-test')throw Error('Nur im lokalen Testtab.');
  const audio=createAudio();
  try {
    if(!await audio.unlock())throw Error('Audiostart fehlgeschlagen.');
    audio.setVolumes({master:1,toys:1,purr:0,voice:0,ambience:0,music:0,ui:0});
    audio.update({distance:.4,music:'off'});
    await sleep(650);
    const peaks={};
    async function sample(surface) {
      if(!audio.play('impact',{surface,volume:.55}))throw Error('Aufsetzer gesperrt');
      let peak=0;
      for(let i=0;i<32;i++){
        await sleep(10);
        peak=Math.max(peak,audio.probe().peak);
      }
      return peak;
    }
    for(const surface of ['wood','tile','carpet','grass']){
      peaks[surface]=await sample(surface);
      if(!peaks[surface])throw Error('Kein Signal für '+surface);
    }
    if(!audio.play('impact',{surface:'wood',volume:.4}) || !audio.play('impact'))throw Error('Schlag nach Aufsetzer blockiert');
    audio.setVolumes({toys:0});
    await sleep(1000);
    const muted=await sample('tile');
    if(muted>1e-6)throw Error('Spielzeugspur nicht stumm');
    await audio.suspend();
    if(audio.play('impact',{surface:'wood',volume:.6}))throw Error('Klang in Pause');
    await audio.resume();
    const {failed,state}=audio.probe();
    if(failed || state!=='running')throw Error('Wiederaufnahme oder Dekodierung fehlgeschlagen');
    return {peaks,muted,failed,state};
  } finally {await audio.dispose();}
}
