"""Synthetisiere die echte Partitur und die Effekte ohne Lautsprecherausgabe."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

def local(route):
    rel = route.request.url.removeprefix("http://dose.test/")
    if not rel:
        return route.fulfill(body="<!doctype html><title>Tonprüfung</title>", content_type="text/html")
    path = (ROOT / rel).resolve()
    if ROOT not in path.parents or path.suffix != ".js":
        return route.abort()
    route.fulfill(path=path, content_type="text/javascript")
CHECK = """
async () => {
  const {AudioBus,sounds,surface}=await import('./audio.js');
  const rate=22050, OfflineAudioContext=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!OfflineAudioContext){
    if(window.AudioContext||window.webkitAudioContext)throw Error('OfflineAudioContext fehlt');
    const audio=new AudioBus();
    audio.unlock({master:1});audio.play(null,'ui');audio.scene('final',5);audio.suspend();audio.resume();
    if(audio.ctx||audio.timer||audio.voices)throw Error('Aktivität ohne Web Audio');
    return {silentFallback:true,music:'nicht messbar',sounds:'nicht messbar'};
  }
  async function render(scene,kind,index=0,side=0,muted=false){
    const ctx=new OfflineAudioContext(2,rate*1.25|0,rate);
    const audio=new AudioBus();
    audio.init(ctx);
    if(muted)audio.mix({effects:0});
    if(scene){
      audio.scene(scene,index%6);
      for(let i=0;i<8;i++)audio.score(.025+i*.14,i,.14);
    }else audio.play({hero:{x:0,y:0}},kind,{x:side,y:0},index);
    if(audio.voices>86)throw Error('Stimmenlimit');
    const buffer=await ctx.startRendering();
    const result=[];
    for(const channel of [0,1]) {
      const x=buffer.getChannelData(channel);
      let sum=0,peak=0;
      for(const value of x) {sum+=value*value;peak=Math.max(peak,Math.abs(value));}
      if(!Number.isFinite(sum)||peak>1.01)throw Error([scene,kind,index,peak]);
      result.push(Math.sqrt(sum/x.length));
    }
    if(!muted && Math.max(...result)<.0001)throw Error('Still: '+[scene,kind,index]);
    return result;
  }
  if(new AudioBus().ctx)throw Error('Kontext vor dem ersten Kontakt');
  const transition=new AudioBus();
  transition.scene('boss',4);transition.scene('choice',4);
  if(transition.name!=='boss'||transition.map!==4)throw Error('Musikwechsel während der Wahl');
  const classes=['menu','crew','research','build','early','mid','late','elite','boss','final','win','loss'];
  for(const [i,name] of classes.entries())await render(name,null,i);
  for(const name of sounds)await render(null,name,0);
  for(let i=0;i<24;i++)await render(null,'weapon',i);
  const [l,r]=await render(null,'weapon',0,425);
  if(!(r>l*1.5))throw Error('Panorama');
  if((await render(null,'weapon',0,0,true)).some(x=>x!==0))throw Error('Stummschaltung');
  const weatherCtx=new OfflineAudioContext(2,rate,rate),effects=new AudioBus();
  effects.init(weatherCtx);
  const world={map:0,time:0,phase:'fight',hero:{x:0,y:0},drones:[{x:210,y:0}],shots:[{kind:'rocket',x:-223,y:0,angle:0,life:.4,maxLife:.7}]};
  if(surface(0,-475,74)!=='bridge'||surface(0,0,0)!=='dirt'||surface(0,550,-760)!=='grass')throw Error('Boden');
  effects.update(world);
  const brightness=effects.sky.night;
  world.time=133;effects.update(world);
  if(effects.sky.night<=brightness)throw Error('Tag/Nacht');
  world.map=2;world.blizzard=true;
  effects.play(world,'weapon',world.hero,6);
  effects.play(world,'weapon',world.hero,11);
  effects.update(world);
  for(const key of ['wind','snow','storm','motor0','rocket0','weapon6','weapon11']){
    if(!effects.loops.has(key))throw Error('Dauerstimme fehlt '+key);
  }
  const motor=effects.loops.get('motor0'), total=effects.loops.size;
  for(let i=0;i<30;i++){world.time+=.1;world.drones[0].x-=10;effects.update(world);}
  if(effects.loops.get('motor0')!==motor||effects.loops.size!==total||effects.voices>24)throw Error('Schicht doppelt');
  const wind=await weatherCtx.startRendering();
  const samples=wind.getChannelData(0);
  if(!samples.every(Number.isFinite)||!samples.slice(-2000).some(x=>Math.abs(x)>.001))throw Error('Dauerpegel');
  effects.update(null);
  if(effects.loops.size||effects.burning.size)throw Error('Rückkehr');
  const ctx=new OfflineAudioContext(2,rate,rate),audio=new AudioBus();
  audio.init(ctx);
  for(let i=0;i<1000;i++)audio.play(null,'weapon',null,i%24);
  if(audio.voices>86)throw Error('Überlast');
  const crowd=await ctx.startRendering();
  let peak=0;
  for(const value of crowd.getChannelData(0))peak=Math.max(peak,Math.abs(value));
  if(!Number.isFinite(peak)||peak>1.01)throw Error('Spitzenpegel unter Last '+peak);
  return {music:classes.length,sounds:sounds.length,weapons:24,rightToLeft:r/l,peak,sustained:total};
}
"""
with sync_playwright() as playwright:
    browser = getattr(playwright, sys.argv[1] if len(sys.argv)>1 else "firefox").launch()
    page = browser.new_page()
    page.route("http://dose.test/**", local)
    page.goto("http://dose.test/")
    print(page.evaluate(CHECK))
    browser.close()
