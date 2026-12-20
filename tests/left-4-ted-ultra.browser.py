"""Chrome: gleicher Detailpfad, lokale Schüsse und Wiedereinstieg auf Maus und Touch."""
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'left-4-ted/index.html').as_uri()


def compare(browser, touch):
    p = browser.new_page(viewport={'width': 1366, 'height': 768}, has_touch=touch, device_scale_factor=2)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    try:
        p.goto(URL)
        p.click('#options')
        assert p.locator('#quality').input_value() == '0'
        p.select_option('#quality', label='Ultra')
        p.reload()
        p.click('#options')
        assert p.locator('#quality').input_value() == '3'
        result = p.evaluate("""() => {
          const options=JSON.parse(localStorage['left-4-ted.v1']).options;
          const g=L4.game({seed:418,humans:[0,1],level:0}),s=g.state;
          const models=L4.models;
          let scene;
          L4.models=(world,...args)=>{scene=world;return models(world,...args)};
          const v=L4.display(options);
          v.load(g.map,s);
          const flash=scene.children.find(o=>o.isPointLight&&o.distance===6);
          const canvas=v.renderer.domElement;
          const draw=dt=>{v.draw(s,0,dt);return flash.intensity};
          g.step(1/60,{1:{yaw:0,pitch:0,fire:true}});
          if(!s.events.some(e=>e.kind==='shot'&&e.who===1)||draw(1/60)!==0)throw Error('Fernschuss');
          g.step(1/60,{0:{yaw:0,pitch:0,fire:true}});
          const peak=draw(1/60);
          if(!peak||draw(1/30)!==peak)throw Error('Lichtdauer bei gleicher Spielzeit');
          const t=s.time;
          s.time=t+.075;
          if(draw(1/60)!==0)throw Error('Licht klingt nicht ab');
          s.time=t;v.skipEvents(s);
          if(draw(1/60)!==0)throw Error('Alter Impuls nach Wiederverbindung');
          const size=()=>[canvas.width,canvas.height];
          const full=size();
          options.quality='low';draw(1/60);
          const low=size();
          options.quality='ultra';draw(1/30);
          const again=size();
          let rain=0;
          scene.traverse(o=>{
            if(o.isLineSegments&&o.geometry.attributes.position.count===2360)
              rain=o.geometry.drawRange.count;
          });
          v.dispose();v.renderer.dispose();
          return {full,low,again,rain,peak};
        }""")
        assert result['full'] == result['again'] == [1912, 1075], result
        assert result['low'] == [929, 522] and result['rain'] == 2360, result
        assert not errors, errors
        return result
    finally:
        p.close()


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(channel='chrome')
        mouse, touch = [compare(browser, is_touch) for is_touch in (False, True)]
        assert mouse == touch, (mouse, touch)
        print(browser.version, mouse)
        browser.close()
