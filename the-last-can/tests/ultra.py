"""Ultra, unveränderte Gruppenanzeige und Schüsse bei identischem Simulationsstand."""
from browser import web, sync_playwright


def compare(browser, base, touch):
    p = browser.new_page(viewport={'width': 844, 'height': 390}, has_touch=touch, device_scale_factor=2)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    try:
        p.goto(base + 'the-last-can/?debug=1')
        p.wait_for_function('!!window.lab')
        result = p.evaluate("""() => {
          lab.show('settings');
          const q=document.querySelector('[data-opt=quality]');
          if(q.value!=='auto')throw Error('Grundeinstellung');
          q.value='ultra';q.dispatchEvent(new Event('input',{bubbles:true}));
          const s=lab.load({seed:71,wave:49,fort:true}),r=lab.renderer;
          s.director.remaining=0;s.director.boss=null;
          lab.group(70);
          s.weapons=[1,2,5,7,10,18].map(type=>({type,level:8,evolved:true,cd:0}));
          for(let i=0;i<5;i++)lab.tick(s);
          const shots=JSON.stringify(s.shots);
          const rows=[];
          function draw(n,quality) {
            if(n>s.enemies.length)lab.group(n-s.enemies.length);
            s.enemies.length=n;
            r.slow=36;
            r.draw(s,{quality});
            if(JSON.stringify(s.shots)!==shots)throw Error('Veränderte Flugbahnen');
            return [n,r.compact,r.el.width,r.el.height,s.shots.length];
          }
          for(const n of [70,140,141,171,120,117]){
            const pc=draw(n,'high'),ultra=draw(n,'ultra');
            if(JSON.stringify(pc)!==JSON.stringify(ultra))throw Error('Abweichung bei '+n);
            rows.push(ultra);
          }
          rows.push(draw(171,'auto'),draw(171,'ultra'));
          return rows;
        }""")
        assert [r[1] for r in result[:6]] == [False, False, True, True, True, False], result
        assert all(r[2:4] == [1688, 780] and r[4] > 0 for r in result[:6]), result
        assert result[6][2] < result[7][2] == 1688, result
        assert not errors, errors
        return result
    finally:
        p.close()


if __name__ == '__main__':
    with web() as url, sync_playwright() as api:
        browser = api.chromium.launch(channel='chrome')
        mouse, touch = [compare(browser, url, is_touch) for is_touch in (False, True)]
        assert mouse == touch, (mouse, touch)
        print(browser.version, mouse)
        browser.close()
