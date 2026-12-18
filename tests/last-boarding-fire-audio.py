"""Compare isolated local shots, distant shots and the shared bank in Firefox."""
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
before=subprocess.check_output(['git','show','f8f829f:last-boarding/foley.js'],cwd=root).decode()
shared=subprocess.check_output(['git','show','f8f829f:last-boarding/feedback.js'],cwd=root).decode()
check="""async()=>{
  const context=new OfflineAudioContext(1,1,48000);
  for(const [critical,final] of [[false,false],[true,true]]){
    const a=priorFeedback(THREE).clip(context,critical,final).getChannelData(0);
    const b=boardingFeedback(THREE).clip(context,critical,final).getChannelData(0);
    if(a.length!==b.length||!a.every((n,i)=>n===b[i]))throw Error('shared hit sound changed');
  }
  const rate=32000;
  async function render(bank,id,quiet,distance=0,arsenal=true){
    const audio=new OfflineAudioContext(2,rate*.85,rate);
    // AudioContext is running when the user fires. Offline rendering starts
    // after we have scheduled that same graph, including the real compressor.
    const context=new Proxy(audio,{get:(ctx,name)=>{
      const value=ctx[name];
      if(name==='state')return 'running';
      return typeof value==='function'?value.bind(ctx):value;
    }});
    const gun=bank(context,audio.destination,arsenal);
    gun.play(id,'terminal',distance,0,quiet);
    const raw=(await audio.startRendering()).getChannelData(0);
    let sum=0,peak=0;
    for(const n of raw){sum+=n*n;peak=Math.max(peak,Math.abs(n));}
    if(!Number.isFinite(sum)||sum<=0||peak>=1)throw Error('invalid output '+id+' '+peak);
    return sum;
  }
  Math.random=()=>.5;
  const change=[];
  for(const {id} of boardingGear){
    const original=await render(previous,id,true);
    const local=await render(boardingFoley,id,true);
    const normal=await render(boardingFoley,id,false);
    const delta=10*Math.log10(local/original);
    if(delta<2||local>=normal)throw Error('unexpected mix '+id+' '+delta+' '+local/normal);
    change.push(delta);
  }
  for(const args of [[0,true,8],[0,false,0],[14,true,0,false],[0,false,0,false]]){
    const a=await render(previous,...args),b=await render(boardingFoley,...args);
    if(Math.abs(a-b)>1e-5*a)throw Error('unrelated mix changed '+args+' '+a+' '+b);
  }
  return {count:change.length,rangeDB:[Math.min(...change),Math.max(...change)],unchanged:6};
}"""
with sync_playwright() as w:
    browser=w.firefox.launch()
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
