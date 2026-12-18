"""Real WebGL stills and motion samples. Run after the input-only campaign checks.
The pilot supplies actual mission states. The documentary views reposition only the
camera/player in *copies* of these states, never in gameplay acceptance runs.
"""
import runpy
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'operation-overlord/previews/morning'
suite = runpy.run_path(str(ROOT / 'tests/operation-overlord.browser.py'))


def capture(page):
    def run(script):
        return page.evaluate("async()=>{const g=window.overlord;g.frozen=true;" + script + "}")

    def shot(name, script="", dt=.033):
        run(script + f";g.draw({dt})")
        page.screenshot(path=OUT / f'{name}.jpg', type='jpeg', quality=89)
        print(name, flush=True)

    def scene(key, name, x, z, yaw, pitch, duration=.09, zoom=0, stance=0):
        shot(name, f"""
        g.restore(structuredClone(views['{key}']));
        const p=g.s.p;
        Object.assign(p,{{x:{x},z:{z},y:g.world.floor({x},{z}),yaw:{yaw},pitch:{pitch},stance:{stance},
          eye:[1.61,1.06,.47][{stance}],vx:0,vz:0,aim:{zoom},moving:0,sprint:0}});
        g.input.aim=!!{zoom};
        g.s.info=null;
        g.advance({duration});
        """)

    run("""g.opts.quality=1;g.opts.fov=63;g.start(0,1);
        let n=160; Math.random=()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296""")
    shot('01-ueberfahrt', "g.advance(11.7)")
    shot('boot-02-ted', "g.advance(14.5)")
    shot('boot-03-einschlag', "g.advance(23.1);g.s.p.yaw=-1.28;g.s.p.pitch=.14")
    shot('02-kueste', "g.advance(13);g.s.p.yaw=-.51;g.s.p.pitch=.04")
    shot('rampe-01-riegel', "g.advance(2.89);g.s.p.yaw=0;g.s.p.pitch=.012")
    shot('03-rampe', "g.advance(1.42)")
    shot('04-kreuzfeuer', "g.advance(1.5)")
    run('g.input.dz=-1')
    for name,dt in [('landung-02-ted',.75),('landung-03-ausstieg',1.05),('05-wasserlinie',1.65),
                    ('feuer-01',.13),('feuer-02',.13),('feuer-03',.13)]:
        shot(name,f'g.advance({dt})')
    run("""g.start(1,1);window.views={};
      const {landingPilot}=await import('/tests/operation-overlord-landing.js');
      const advance=g.advance;
      g.advance=t=>{
        advance(t);
        const job=g.s.beach.chores;
        if (job.evans?.progress>1 && !views.aid) views.aid=structuredClone(g.s);
        if (Object.values(job).some(a=>a.name==='cut' && a.progress>2.9) && !views.wire)
          views.wire=structuredClone(g.s);
      };
      const result=await landingPilot(g,1,{through:false,event:([ch,step])=>{
        views[ch+'.'+step]=structuredClone(g.s);
      }});
      g.advance=advance;
      if(result.failure) throw Error(JSON.stringify(result));""")
    # At the edge of the surf, fire two real Garand rounds into different surfaces.
    # Drive the render loop as well so the splash has time to rise.
    shot('09-einschlaege', '''
        g.restore(structuredClone(views['1.1']));
        const p=g.s.p;
        Object.assign(p,{x:-10,z:4,y:g.world.floor(-10,4),yaw:-.23,pitch:-.19,
            vx:0,vz:0,moving:0,sprint:0});
        const impact=g.fx.impact, hits=[];
        g.fx.impact=(at,mat)=>{hits.push(mat);impact(at,mat)};
        g.input.aim=false;
        for(let i=0;i<14;i++){
          p.yaw=i<6?-.23:.12;
          p.pitch=i<6?-.19:-.083;
          g.input.fire=i===0||i===8;
          g.advance(.04);
          g.draw(.04);
        }
        g.fx.impact=impact;
        p.pitch=-.09;p.yaw=0;
        if (!hits.includes('water') || !hits.includes('earth')) throw Error('shore impacts '+hits);
    ''')
    scene('1.1','07-kameraden',-4,7,.34,.006,2.8)
    for i in range(3):
        shot('trupp-0'+str(i+1), 'g.advance(.19)')
    scene('1.1','08-kasematten',-1,-32,-.23,.092,1.19,1)
    scene('1.2','06-deckung',-7.65,-16.73,-.32,.07,.08,0,1)
    for i in range(3):
        shot('deckung-0'+str(i+1), "g.input.action('KeyC');g.advance(.22)" if i==0 else "g.advance(.2)")
    scene('1.3','10-wrack',-16,-48,.52,-.025)
    scene('1.4','11-kieswall',-2,-80,.31,.045)
    scene('aid','12-evans',-9,-47.5,-.53,-.2)
    scene('wire','13-bresche',2.9,-99,.3,-.1)
    shot('draht-02', 'g.advance(.55)')
    shot('draht-03', 'g.advance(.65)')
    scene('3.0','14-anstieg',4,-117,0,.16)
    scene('3.1','15-graben',4,-153,0,.155)
    scene('3.4','16-kartenraum',-6.35,-200,-.86,-.14)
    run('g.opts.fov=55')
    scene('3.5','17-rueckblick',-8.25,-196.2,3.0716,-.085,.14,1)


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True, parents=True)
    with suite['GameServer'](('127.0.0.1',0),suite['Files']) as server, sync_playwright() as pl:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            browser=pl.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        except Exception:
            browser=pl.chromium.launch(args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':1280,'height':720})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/operation-overlord/?test')
        page.wait_for_function('!!window.overlord')
        capture(page)
        assert not errors,errors
        browser.close()
        server.shutdown()
