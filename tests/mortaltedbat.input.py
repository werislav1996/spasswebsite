"""Input-to-pose timing under a controlled 60 Hz game clock. Keyboard and touch in Firefox."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import runpy
import argparse
here=Path(__file__).resolve().parent
helpers=runpy.run_path(str(here/"mortaltedbat.browser.py"))
def run(browser,path,touch):
    p=browser.new_page(viewport={'width':844 if touch else 1152,'height':390 if touch else 650},has_touch=touch,is_mobile=False)
    p.add_init_script(helpers['CLOCK'])
    p.goto(path.resolve().as_uri(),timeout=90000)
    p.wait_for_function("window.TedbatGame?.getReady()",polling=40,timeout=90000)
    ev=p.evaluate;ev(helpers['SETUP'])
    result=[]
    for id in ('ted','martin','diana','lara'):
        for after in (False,True):
            ev("""([id,after])=>{
              game.start({mode:'training',fighter:id,opponent:'diana',arena:'pit'});step(4);
              if(after){
                dispatch('KeyJ',true);step();dispatch('KeyJ',false);
                window.skipPaint=true;
                for(let i=0;i<36&&current.s.fighters[0].action;i++)step();
                window.skipPaint=false;
              }
              const f=current.s.fighters[0];
              if(f.action)throw Error('previous action not done');
              window.before=TedbatModel.Rig.debugPose(f).joints;
              window.beforeTime=f.animTime;
            }""",[id,after])
            if touch:p.tap('#touchKick', timeout=3800)
            else:p.keyboard.press('k')
            r=ev("""()=>{let start=null;
              for(let i=1;i<=5;i++){
                step();
                const f=current.s.fighters[0];
                const joints=TedbatModel.Rig.debugPose(f).joints;
                const delta=Math.max(...before.map(([x,y],j)=>Math.hypot(joints[j][0]-x,joints[j][1]-y)));
                if(f.action?.key==='kick'&&!start)start=i;
                if(start&&delta>=2)return [start,i,Math.round(delta*10)/10, Math.round(1000*(f.animTime-beforeTime))];
              }
              return [start,-1,0,null];
            }""")
            result.append([id,'recovery' if after else 'idle',*r])
    print(path.name,'touch' if touch else 'keys',result,flush=True)
    if touch:
        for w,h in [(390,844),(844,390)]:
            p.set_viewport_size(dict(width=w,height=h))
            # Real browser taps above. Here two synthetic pointers are kept
            # down together, so only browser-level pointer capture is stubbed.
            assert ev("""()=>{
              game.start({mode:'training',fighter:'martin',opponent:'ted'});step(5);
              const finger=(id,type,n)=>{
                const el=by(id);el.setPointerCapture=()=>{};
                el.dispatchEvent(new PointerEvent(type,{pointerId:n,pointerType:'touch',bubbles:true,cancelable:true}));
                delete el.setPointerCapture;
              };
              finger('touchDown','pointerdown',10);finger('touchSpecial1','pointerdown',20);step(2);
              const low=current.s.fighters[0].action?.key==='extra1';
              finger('touchSpecial1','pointercancel',20);step();
              const held=statusNow().downHeld;
              finger('touchDown','pointerup',10);step();
              return low&&held&&!statusNow().downHeld&&!document.querySelector('#touchControls .pressed');
            }""")
    else:
        ev("game.start({mode:'local',fighter:'martin',opponent:'lara'});readyFight()")
        p.keyboard.down('j');p.keyboard.down('Numpad2')
        ev('step(2)')
        assert ev("current.s.fighters.map(f=>f.action?.key)")==['punch','kick']
        ev("window.dispatchEvent(new Event('blur'))")
        assert ev("statusNow().screen==='paused'")
        p.keyboard.up('j');p.keyboard.up('Numpad2')
        ev('game.resume();step(50)')
        assert ev("current.s.fighters.every(f=>!f.action)")
    p.close()
    return result

if __name__=='__main__':
    cli=argparse.ArgumentParser(description='Count rendered game frames after a kick, from idle and after recovery.')
    cli.add_argument('--before',type=Path)
    args=cli.parse_args()
    with sync_playwright() as pl:
        browser=pl.firefox.launch(headless=True)
        for html in [args.before,here.parent/'mortaltedbat.html']:
            if html is None:
                continue
            for touch in (False,True):
                results=run(browser,html,touch)
                if html!=args.before:
                    assert all(row[2]==1 and row[3]==1 for row in results),results
        browser.close()
