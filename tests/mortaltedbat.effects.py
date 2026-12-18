"""Canvas regression scenes for Mortal Tedbat. Optionally pass --before old.html and --shots PATH."""
import argparse
import base64
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

CLOCK = """
const raf = requestAnimationFrame.bind(window);
window.requestAnimationFrame = cb => cb.name === 'loop' ? (window.stepGame=cb,1) : raf(cb);
"""
PREPARE = """
async () => {
  window.mdl=TedbatModel;
  const find=mdl.createMatch;
  mdl.createMatch=opts=>(window.match=find(opts));
  const original=TedbatRenderer.prototype.draw;
  TedbatRenderer.prototype.draw=function(...args){window.r=this;return original.apply(this,args)};
  TedbatGame.start({mode:'training',fighter:'martin',opponent:'diana',arena:'office'});
  let clock=performance.now();
  window.step=(n=1)=>{for(let i=0;i<n;i++)stepGame(clock+=1000/60)};
  step(85);
  if(match.s.phase!=='fight')throw Error('training did not start');
  await r.ready;
  const flame=r.blaze;
  window.fire=[];
  r.blaze=function(g,x,y,h,...args){
    if(h>1)fire.push([Math.round(x),Math.round(y)]);
    flame.call(this,g,x,y,h,...args);
  };
  window.duel=(gap=137,slot=0,arena='office',foe='diana')=>{
    const m=find({mode:'local',p1:slot?foe:'martin',p2:slot?'martin':foe,arena});
    m.skipIntro();
    const [left,right]=m.s.fighters;
    left.x=640-gap/2;right.x=640+gap/2;
    m.events.splice(0);
    r.resetCamera();
    return m;
  };
  window.paint=m=>{r.consume(m.events.splice(0));fire.length=0;r.draw(m.s,m.s.time);return fire.length};
  window.shot=()=>r.canvas.toDataURL('image/png').split(',')[1];
  window.press=key=>{
    for(const kind of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(kind,{code:key,bubbles:true}));
  };
}
"""

# Use actual training shortcuts, then count flame draws at controlled energy levels outside training.
FIRE = """
() => {
  const [a,b]=match.s.fighters;
  a.x=525;b.x=657;
  press('KeyZ');step();
  const trial={};
  for(const key of ['stand','KeyD','KeyJ','KeyK','KeyM','sweep','airKick','uppercut']){
    press('KeyX');
    const held=key==='sweep'||key==='uppercut'?'KeyS':key==='KeyD'?'KeyD':null;
    if(held)document.dispatchEvent(new KeyboardEvent('keydown',{code:held,bubbles:true}));
    if(key==='airKick'){press('KeyW');step(8)}
    if(!['stand','KeyD'].includes(key))press(key==='airKick'||key==='sweep'?'KeyK':key==='uppercut'?'KeyJ':key);
    fire.length=0;step(15);
    trial[key]=fire.length;
    if(held)document.dispatchEvent(new KeyboardEvent('keyup',{code:held,bubbles:true}));
  }
  press('KeyX');step();
  r.resize(320,180,1);
  let idle=0,ordinary=0,kicks=0,special=0,finishes=0;
  for(const reduced of [false,true]){
    r.reduced=reduced;
    for(const slot of [0,1])for(const meter of [0,80,99,100]){
      const m=duel(360,slot),a=m.s.fighters[slot];
      for(let i=0;i<=600;i++){
        if(i)m.update(1/60);
        a.meter=meter;
        if(i%60===0)idle+=paint(m);
      }
      const commands=[{},{}];
      for(let rep=0;rep<10;rep++){
        commands[slot]={kick:true};m.update(1/60,commands);commands[slot]={};
        if(a.action?.kind!=='kick')throw Error('missing kick');
        kicks++;
        for(let t=0;t<42;t++){
          m.update(1/60);a.meter=meter;
          if([4,12,20,37].includes(t))ordinary+=paint(m);
        }
      }
    }
    for(const slot of [0,1])for(const key of ['special1','special2','special3','special4','ultimate']){
      const m=duel(390,slot),a=m.s.fighters[slot],commands=[{},{}];
      a.meter=100;commands[slot]={[key]:true};
      m.update(1/60,commands);
      for(let i=0;i<Math.ceil(a.action.definition.startup*60)+1;i++)m.update(1/60);
      if(!paint(m))throw Error('missing special '+key);
      special++;
    }
  }
  r.reduced=false;
  for(const s of ['ppk','pkp','kpk','ppK']){
    const m=duel(133),a=m.s.fighters[0];
    let i=0,prev=0;
    for(let t=0;t<120;t++){
      let cmd={};
      if(i===0||i<3&&a.action?.confirmed&&a.action.id!==prev){
        const k=s[i++];prev=a.action?.id||0;cmd={[k==='p'?'punch':'kick']:true,down:k==='K'};
      }
      m.update(1/60,[cmd]);
      if(a.action?.step===3&&a.action.phase==='active'){
        finishes++;trial[s]=paint(m);break;
      }
    }
  }
  return {trial,idle,ordinary,kicks,special,finishes};
}
"""

COMPARE = """
() => {
  const cases={};
  for(const [label,cmd] of Object.entries({
    jab:{punch:true},kick:{kick:true},high:{highKick:true},sweep:{down:true,kick:true},
    uppercut:{down:true,punch:true},air:{kick:true},glow:{special3:true}
  }))for(const scenario of ['hit','block','miss']){
    const m=duel(scenario==='miss'?408:138),a=m.s.fighters[0],b=m.s.fighters[1];
    if(label==='air'){m.update(1/60,[{up:true}]);for(let j=0;j<5;j++)m.update(1/60);}
    const guard=scenario==='block'?{block:true,down:label==='sweep'||label==='glow'}:{};
    for(let t=0;t<53;t++){
      m.update(1/60,[t===0?cmd:{},guard]);
      const contact=m.events.find(e=>e.type==='hit'||e.type==='block');
      if(contact||t===52){
        cases[label+'-'+scenario]=[contact?.type||'miss',t+1,contact?.damage||0,Math.round(a.x),Math.round(b.x)];
        break;
      }
      m.events.length=0;
    }
  }
  return cases;
}
"""

BENCH = """
() => {
  const results={};
  r.resize(960,540,1);
  for(const busy of [false,true]){
    const m=duel(344,0,busy?'inferno':'office',busy?'martin':'diana');
    for(const f of m.s.fighters)f.meter=100;
    if(busy)m.update(1/60,[{ultimate:true},{ultimate:true}]);
    for(const f of m.s.fighters)if(f.action){f.action.phase='active';f.action.t=f.action.definition.startup+.15}
    const samples=[];
    for(let batch=0;batch<9;batch++){
      const start=performance.now();
      for(let j=0;j<12;j++){
        if(busy&&j%4===0)r.consume([{type:'hit',color:'#ff8232',damage:25,dir:j===4?1:-1,x:640,y:462,kind:'rush'}]);
        m.s.time+=1/60;r.draw(m.s,m.s.time);
      }
      // Include deferred Canvas2D work, not just argument preparation.
      r.g.getImageData(471,259,1,1);
      if(batch>1)samples.push((performance.now()-start)/12);
    }
    samples.sort((a,b)=>a-b);
    results[busy?'twoMartins':'quiet']=+samples[3].toFixed(2);
  }
  return results;
}
"""

EFFECT_LIFETIME = """
() => {
  const ensure=(ok,label)=>{if(!ok)throw Error(label)};
  const m=duel(168),a=m.s.fighters[0];
  const expected=['special1','special2','special3','ultimate'];
  for(const key of Object.keys(mdl.MOVES.martin)){
    const v=TedbatFighterArt.martinFlare({key});
    ensure(!!v===expected.includes(key),'fire permission '+key);
  }
  m.update(1/60,[{special2:true}]);
  for(let i=0;i<20;i++)m.update(1/60);
  ensure(paint(m)>0,'cast missing');
  a.action=null;a.state='hurt';a.x=1100;a.facing=-1;
  ensure(!paint(m),'cancelled cast emitted');
  const event={type:'hit',fighter:'lara',zone:'head',x:502,y:392,dir:1,damage:22};
  r.consume([event]);
  const p=r.impacts.at(-1);
  ensure(p.x===event.x&&p.y===event.y&&p.element==='lara','wrong contact position');
  paint(m);
  const freeze=JSON.stringify([r.sparks,r.impacts,r.shake,r.flash,r.cameraX,r.cameraScale]);
  for(let n=0;n<4;n++)paint(m);
  ensure(freeze===JSON.stringify([r.sparks,r.impacts,r.shake,r.flash,r.cameraX,r.cameraScale]),'pause drift');
  for(let n=0;n<40;n++)r.consume([event]);
  ensure(r.sparks.length<=120&&r.impacts.length<=8,'unbounded particles');
  r.resetCamera();
  ensure(!r.impacts.length&&!r.sparks.length&&!r.shake&&!r.flash,'leftover impact after reset');
  const [l,b]=m.s.fighters;
  for(const [width,height] of [[390,844],[844,390],[1280,720]]){
    r.resize(width,height);
    for(const [x,y] of [[90,252],[1190,90],[1190,1040],[250,90],[90,1190]]){
      l.x=x;b.x=y;m.s.time+=1/60;paint(m);
      // cameraX smooths motion; the final transform is clamped to both players.
      ensure(Number.isFinite(r.cameraScale)&&r.cameraScale>0,'invalid lens');
      ensure((Math.abs(x-y)+140)*r.cameraScale<=width+.01,'view too narrow');
    }
  }
  r.resetCamera();
  return true;
}
"""

SCENES = """
() => {
  const shots={}; r.resize(1024,576,1);
  for(const k of ['stand','kick','special2','special3','uppercut','ultimate','combo']){
    const m=duel(k==='ultimate'?390:139,0,k==='ultimate'?'inferno':'office',k==='ultimate'?'martin':'diana');
    const [a,b]=m.s.fighters;a.meter=b.meter=100;
    let impact=-1,i=0,prev=0;
    for(let n=0;n<93;n++){
      let cmd=n>0||k==='stand'?{}:k==='uppercut'?{down:true,punch:true}:{[k]:true};
      if(k==='combo'){
        cmd={};
        if(i===0||i<3&&a.action?.confirmed&&a.action.id!==prev){
          prev=a.action?.id||0;cmd={[i++===2?'kick':'punch']:true};
        }
      }
      m.update(1/60,[cmd,k==='ultimate'&&n===0?cmd:{}]);
      if((k!=='combo'||i===3)&&m.events.some(e=>e.type==='hit')&&impact<0)impact=n;
      paint(m);
      if(k==='stand'){shots[k]=shot();break}
      if(n===impact&&impact>=0)shots[k]=shot();
      if(impact>=0&&(n===impact+9||n===impact+30))shots[k+'-'+(n-impact)]=shot();
      if(impact>=0&&n===impact+30)break;
    }
  }
  return shots;
}
"""

def run(browser, html, folder, before=False):
    page = browser.new_page(viewport={'width': 1024, 'height': 640}, reduced_motion='no-preference')
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.add_init_script(CLOCK)
    page.goto(html.resolve().as_uri(),timeout=90000)
    page.wait_for_function('window.TedbatGame?.getReady()', polling=80,timeout=90000)
    page.evaluate(PREPARE)
    stats = page.evaluate(FIRE)
    print(html.name, 'fire draws', stats, flush=True)
    assert stats['kicks'] == 160 and stats['finishes'] == 4
    if not before:
        assert stats['ordinary'] == stats['idle'] == 0, stats
        assert stats['trial']['ppk'] > 0
        assert all(not v for k,v in stats['trial'].items() if k != 'ppk'), stats
    if not before:
        assert page.evaluate(EFFECT_LIFETIME)
    cases = page.evaluate(COMPARE)
    for label, trace in cases.items():
        assert trace[0] == label.split('-')[-1], (label, trace)
    print(html.name, 'interactions', json.dumps(cases), flush=True)
    timings = page.evaluate(BENCH)
    print(html.name, 'median ms per frame', timings, flush=True)
    if folder:
        target = folder / ('before' if before else 'after')
        target.mkdir(parents=True, exist_ok=True)
        for name,data in page.evaluate(SCENES).items():
            (target / (name+'.png')).write_bytes(base64.b64decode(data))
    assert not errors, errors[:3]
    page.close()
    return cases


if __name__=='__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--html', type=Path, default=Path(__file__).resolve().parents[1]/'mortaltedbat.html')
    args.add_argument('--before', type=Path)
    args.add_argument('--shots', type=Path)
    args.add_argument('--browser', choices=('firefox','chrome'), default='firefox')
    options = args.parse_args()
    with sync_playwright() as pw:
        browser = (pw.firefox.launch(headless=True) if options.browser == 'firefox' else
                   pw.chromium.launch(channel='chrome', headless=True))
        previous=run(browser,options.before,options.shots,True) if options.before else None
        current=run(browser,options.html,options.shots)
        if previous is not None:
            assert previous==current, 'contact timing, damage or position changed'
        browser.close()
