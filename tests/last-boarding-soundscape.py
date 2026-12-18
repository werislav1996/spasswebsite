"""Render the game soundscape through native Web Audio in an offline stereo buffer."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1] / 'last-boarding'
CHECK = """async () => {
  const data={};
  async function render(name,setup){
    const ac=new OfflineAudioContext(2,48000,48000);
    // The offline graph is suspended until all nodes are scheduled. Provide the
    // same readiness signal as a running game without using the output device.
    const ctx={sampleRate:ac.sampleRate,state:'running',currentTime:0};
    for(const method of ['createBuffer','createGain','createBiquadFilter','createStereoPanner','createBufferSource']){
      ctx[method]=ac[method].bind(ac);
    }
    const sound=boardingSoundscape(ctx,ac.destination,()=>{});
    sound.enable(true);
    const before=performance.now();
    setup(sound);
    const elapsed=performance.now()-before;
    const audio=await ac.startRendering();
    const result=[];
    for(let side=0;side<2;side++){
      const channel=audio.getChannelData(side);
      if(!channel.every(Number.isFinite))throw Error('invalid samples '+name);
      const energy=channel.reduce((sum,v)=>sum+v*v,0)/channel.length;
      result.push(+Math.sqrt(energy).toFixed(6));
    }
    data[name]={rms:result,buildMs:elapsed};
    return result;
  }
  const step=await render('footstep',s=>s.step(1,.9,.1,.55));
  const muffled=await render('muffled',s=>s.step(1,.9,.1,.55,true));
  if(!(step[1]>step[0]*2 && step[1]>muffled[1]*2))throw Error('footstep direction or attenuation');
  const shot=await render('nearMiss',s=>s.pass({
    prev:{x:-.52,y:1,z:-.2},mesh:{position:{x:-.52,y:1,z:.2}},v:{x:0,y:0,z:20}
  },{x:-.52,y:1,z:0},{x:0,y:1,z:0},0));
  if(!(shot[0]>.005 && shot[0]>shot[1]*3))throw Error('near miss direction');
  const alarm=await render('alarm',s=>s.alarm());
  if(!(alarm[0]>.015 && alarm[1]>.005))throw Error('alarm');
  const hall=(s,clear)=>s.tick({x:0,z:9,yaw:0,hp:100},{},0,0,()=>clear,'');
  const open=await render('terminal',s=>hall(s,true));
  const closed=await render('behindWall',s=>hall(s,false));
  if(!(open[0]>closed[0]*2 && open[1]>closed[1]*2))throw Error('occlusion');
  const stop=await render('mute',s=>{hall(s,true);s.alarm();s.enable(false);});
  if(stop.some(v=>v!==0))throw Error('sound after mute');
  return data;
}"""

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--firefox',action='store_true')
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.firefox.launch() if args.firefox else pw.chromium.launch(channel='chrome')
        try:
            page=browser.new_page()
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            for script in ('field-events.js','soundscape.js'):
                page.add_script_tag(path=ROOT/script)
            measurements=page.evaluate(CHECK)
            assert not errors,errors
            print(browser.browser_type.name,browser.version,measurements,flush=True)
        finally:
            browser.close()

if __name__=='__main__':
    main()
