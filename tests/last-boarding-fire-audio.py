"""Compare full Web Audio graphs in Firefox or Chrome, including saturation and the shared bank."""
import argparse
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--chrome',action='store_true',help='Use the locally installed Chrome browser.')
args=parser.parse_args()
root=Path(__file__).resolve().parents[1]
before=subprocess.check_output(['git','show','1698923:last-boarding/foley.js'],cwd=root).decode()
shared=subprocess.check_output(['git','show','1698923:last-boarding/feedback.js'],cwd=root).decode()
check="""async()=>{
  const context=new OfflineAudioContext(1,1,48000);
  for(const [critical,final] of [[false,false],[true,true]]){
    const a=priorFeedback(THREE).clip(context,critical,final).getChannelData(0);
    const b=boardingFeedback(THREE).clip(context,critical,final).getChannelData(0);
    if(a.length!==b.length||!a.every((n,i)=>n===b[i]))throw Error('shared hit sound changed');
  }
  const rate=32000;
  async function render(bank,id,quiet,distance=0,arsenal=true,storm=false){
    const audio=new OfflineAudioContext(2,rate*.85,rate);
    // AudioContext is running when the user fires. Offline rendering starts
    // after we have scheduled that same graph, including the real compressor.
    const context=new Proxy(audio,{get:(ctx,name)=>{
      const value=ctx[name];
      if(name==='state')return 'running';
      return typeof value==='function'?value.bind(ctx):value;
    }});
    const gun=bank(context,audio.destination,arsenal);
    if(storm)for(let i=0;i<40;i++)gun.play(4,'hall',.1,.5);
    const started=gun.play(id,'terminal',distance,0,quiet);
    if(storm&&!started)throw Error('own shot refused');
    const raw=(await audio.startRendering()).getChannelData(0);
    let sum=0,peak=0,low=0,high=0,band=0;
    for(const n of raw){
      sum+=n*n;peak=Math.max(peak,Math.abs(n));
      // Approximate the band from 250 to 3500 Hz. This is a signal check,
      // not a listening test or a model of a particular phone.
      low+=.048*(n-low);high+=.497*(n-high);band+=(high-low)**2;
    }
    if(!Number.isFinite(sum)||sum<=0||peak>=1)throw Error('invalid output '+id+' '+peak);
    return {raw,sum,peak,band:band/sum};
  }
  Math.random=()=>.5;
  const change=[],damping=[],phone=[];
  for(const {id} of boardingGear){
    const original=await render(previous,id,true);
    const local=await render(boardingFoley,id,true);
    const normal=await render(boardingFoley,id,false);
    const distant=await render(boardingFoley,id,false,18);
    const delta=10*Math.log10(local.sum/original.sum);
    const quieter=10*Math.log10(local.sum/normal.sum);
    if(quieter>=-1||quieter<-13||distant.sum>=local.sum)throw Error('unexpected mix '+id+' '+quieter);
    if(normal.band<.1||local.band<.1)throw Error('missing midrange '+id+' '+normal.band+' '+local.band);
    change.push(delta);damping.push(quieter);phone.push(local.band,normal.band);
  }
  const storm=await render(boardingFoley,14,false,0,true,true);
  if(storm.peak>.825)throw Error('ceiling '+storm.peak);
  for(let id=0;id<15;id++)for(const quiet of [true,false]){
    const a=await render(previous,id,quiet,0,false),b=await render(boardingFoley,id,quiet,0,false);
    if(!a.raw.every((n,i)=>n===b.raw[i]))throw Error('shared mix changed '+id+' '+quiet);
  }
  // Drive the idle queue explicitly and count Web Audio PCM allocations.
  // The benchmark covers buffer reuse and scheduling, not device frame rate.
  const tasks=[];
  window.requestIdleCallback=fn=>tasks.push(fn);
  let buffers=0,bytes=0;
  const proxy=new Proxy(context,{get:(ctx,key)=>{
    if(key==='state')return 'running';
    if(key==='createBuffer')return (channels,length,rate)=>{
      buffers++;bytes+=channels*length*4;return ctx.createBuffer(channels,length,rate);
    };
    const value=ctx[key];
    return typeof value==='function'?value.bind(ctx):value;
  }});
  const pair=boardingFoley(proxy,context.destination,true);
  pair.warm([0,21],'terminal',[false,true]);
  while(tasks.length)tasks.shift()();
  const warm=buffers,begin=performance.now();
  for(let i=0;i<1000;i++){
    pair.play(i%2?21:0,'terminal',0,0,!!(i%2));
    pair.stop();
  }
  const schedulingMs=performance.now()-begin;
  if(buffers!==warm)throw Error('PCM allocation during prepared fire');
  const range=values=>[Math.min(...values),Math.max(...values)];
  return {count:change.length,suppressedVsPreviousDB:range(change),suppressedVsOpenDB:range(damping),
    minMidrangeFraction:Math.min(...phone),stressPeak:storm.peak,unchanged:32,
    warmBuffers:warm,pcmBytes:bytes,scheduleAndStop1000Ms:schedulingMs};
}"""
with sync_playwright() as w:
    browser=w.chromium.launch(channel='chrome') if args.chrome else w.firefox.launch()
    try:
        page=browser.new_page()
        page.add_script_tag(path=root/'assets'/'cast'/'three.min.js')
        page.add_script_tag(path=root/'last-boarding'/'gear.js')
        page.add_script_tag(content=shared+'\nwindow.priorFeedback=window.boardingFeedback;')
        page.add_script_tag(path=root/'last-boarding'/'feedback.js')
        page.add_script_tag(content=before+'\nwindow.previous=window.boardingFoley;')
        page.add_script_tag(path=root/'last-boarding'/'foley.js')
        print(browser.version,page.evaluate(check))
    finally:
        browser.close()
