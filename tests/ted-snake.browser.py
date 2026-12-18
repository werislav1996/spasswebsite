"""Chrome integration checks. Set TED_SNAKE_SHOTS for reproducible full-size previews."""
import os
import json
import subprocess
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = os.getenv('TED_SNAKE_SHOTS')


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            # Chrome may cancel lazy image requests when following the catalog link.
            pass


def shot(page, name):
    if OUT:
        Path(OUT).mkdir(parents=True, exist_ok=True)
        page.screenshot(path=Path(OUT)/f'{name}.jpg', quality=94)


# Stop at exact animation frames without adding a debug mode to the game.
CLOCK = """() => {
  const raf = requestAnimationFrame;
  window.realFrame = raf.bind(window);
  window.simTime = 100;
  performance.now = () => simTime;
  window.requestAnimationFrame = cb => {window.frameFn=cb;return 1};
  window.advance = dt => {
    while(dt>0) {
      const amount=Math.min(dt,100);
      window.simTime+=amount; dt-=amount;
      window.frameFn(simTime);
    }
  };
}"""
CAPTURE = """() => {
  const make=Snake.create,rand=()=>.68;
  Snake.create = args => {
    let seed=window.routeSeed;
    const random=seed ? ()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296 : rand;
    window.state=make({...args,random});
    return state;
  };
}"""


def advance(page, ms=100):
    page.evaluate('ms=>advance(ms)', ms)
    page.evaluate('new Promise(r=>realFrame(()=>realFrame(r)))')


def open_game(browser, base, errors, fallback=False):
    page = browser.new_page(viewport=dict(width=1366, height=768), has_touch=True)
    page.set_default_timeout(5500)
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.add_init_script('('+CLOCK+')()')
    if fallback:
        page.add_init_script("""const original=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(k,...args){
            return k==='webgl2'?null:original.call(this,k,...args)
          };""")
    page.goto(base + 'ted-snake/index.html')
    page.evaluate('Promise.all([document.fonts.ready,TedArt.face.decode(),TedArt.food.decode()])')
    page.evaluate(CAPTURE)
    advance(page, 120)
    return page


def layout(page, w, h):
    page.set_viewport_size(dict(width=w, height=h))
    advance(page, 240)
    assert page.evaluate("""() => ['panel','start','guide','arcade'].every(id=>{
        const r=document.getElementById(id).getBoundingClientRect();
        return r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight;
    })"""), (w,h)
    assert page.evaluate("""() => {
        const logo=document.querySelector('h1').getBoundingClientRect();
        return [...document.querySelectorAll('header .tool:not([hidden])')].every(el=>{
            const r=el.getBoundingClientRect();
            return r.bottom<=logo.top || r.right<=logo.left || r.left>=logo.right;
        });
    }"""), (w,h,'logo collision')
    assert page.evaluate("""() => {
        const r=document.querySelector('#start').getBoundingClientRect();
        return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('#start')
    }""")


def press(page, button):
    page.locator('#'+button).click()


def start(page, mode):
    page.locator('[data-mode='+mode+']').click()
    press(page, 'start')
    advance(page, 100)
    assert page.evaluate('state.mode') == mode


def play(page):
    for width, height in [(1366,768),(1920,1080),(1024,768),(768,1024),(390,844),(360,740),(320,568),(360,640),(844,390)]:
        layout(page,width,height)
        if width in [390,1366,768,844]:
            shot(page, 'menu-'+str(width))
    page.set_viewport_size(dict(width=1366,height=768))
    page.keyboard.press('ArrowDown')
    assert page.locator('[data-mode=wrap]').get_attribute('aria-pressed')=='true'
    page.keyboard.press('ArrowUp')
    page.keyboard.press('ArrowRight')
    assert page.locator('#speed').evaluate('s=>s.selectedIndex')==2
    page.keyboard.press('ArrowLeft')
    # Verify that the animated menu reaches a second, visibly different pose.
    first=page.locator('#stage canvas').last.evaluate('c=>c.toDataURL()')
    advance(page, 325)
    assert page.locator('#stage canvas').last.evaluate('c=>c.toDataURL()') != first
    page.keyboard.press('Enter')
    advance(page,100)
    assert page.locator('#score').text_content()=='000000'
    assert page.locator('#record').text_content()=='000000'
    advance(page, 640)
    assert page.evaluate('state.cats[0].body.length') == 4
    assert page.locator('#score').text_content()=='000020'
    assert page.locator('#record').text_content()=='000020'
    press(page,'pause')
    shot(page,'pause')
    ticks=page.evaluate('state.ticks')
    advance(page, 450)
    assert ticks == page.evaluate('state.ticks')
    press(page,'resume')
    for k in ['w','ArrowLeft','s']:
        page.keyboard.press(k)
    advance(page, 525)
    assert page.evaluate('state.cats[0].dir') == 1
    page.keyboard.press('r')
    advance(page, 2650)
    assert page.evaluate('state.cats[0].dead') == 'wall'
    assert page.locator('#again').is_visible()
    press(page,'again')
    assert page.evaluate('state.ticks') == 0
    # A second meal on the following tick should still have a separate bulge.
    page.evaluate("state.food=new Map([[8+8*17,0]])")
    advance(page,180)
    page.evaluate("state.food=new Map([[9+8*17,0]])")
    advance(page,190)
    assert page.evaluate('state.cats[0].body.length')==5
    assert page.evaluate("JSON.parse(localStorage['ted-snake.v1']).double")
    advance(page,70)
    shot(page,'doppelschluck')
    page.keyboard.press('s')
    page.keyboard.press('a')
    page.keyboard.press('w')
    advance(page,600)
    assert page.evaluate("state.cats[0].dead")=='self'
    assert page.evaluate("JSON.parse(localStorage['ted-snake.v1']).self")==1
    press(page,'home')
    press(page,'stats')
    assert 'Höchstlänge' in page.locator('dialog').inner_text()
    press(page,'dismiss')
    press(page,'guide')
    assert page.locator('#content .snack').count() == 9
    press(page,'dismiss')
    start(page,'wrap')
    advance(page,1810)
    assert page.evaluate('state.cats[0].links.some(link=>link?.wrap)')
    shot(page,'rand')
    press(page,'home')
    start(page,'chaos')
    advance(page,460)
    assert page.evaluate('state.movers[0].progress') == 1
    shot(page,'chaos')
    press(page,'home')
    start(page,'duo')
    page.keyboard.press('w')
    page.keyboard.press('ArrowDown')
    advance(page,255)
    assert page.evaluate('state.cats.map(c=>c.dir)') == [3,1]
    shot(page,'duell')
    for w,h in [(320,568),(360,640),(390,844),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        advance(page,45)
        assert page.evaluate("""() => {
          const hud=document.querySelector('#hud');
          const pads=[...document.querySelectorAll('.dpad')];
          const board=document.querySelector('#stage').getBoundingClientRect();
          return hud.scrollWidth<=hud.clientWidth+1 && pads.every(el=>{
            const r=el.getBoundingClientRect();
            return r.bottom<=innerHeight && (r.top>=board.bottom || r.right<board.left || r.left>board.right);
          });
        }"""),(w,h,'duel layout')
    page.set_viewport_size(dict(width=1366,height=768))
    press(page,'home')
    page.locator('[data-mode=campaign]').click()
    press(page,'levels')
    assert page.locator('[data-level]').count()==30
    page.locator('[data-level="0"]').click()
    press(page,'start')
    # Finish the first collect mission, then continue via the normal victory dialog.
    page.evaluate("state.food = new Map([[8+8*17,0]])")
    advance(page,1050)
    assert page.evaluate("state.status")=='won'
    press(page,'again')
    assert page.evaluate('state.level')==1
    press(page,'home')
    press(page,'levels')
    page.locator('[data-level="29"]').click()
    press(page,'start')
    advance(page,400)
    assert page.evaluate('state.level')==29
    shot(page,'labor')
    press(page,'home')
    page.set_viewport_size(dict(width=390,height=844))
    start(page,'classic')
    page.locator('[aria-label="Ted oben"]').tap()
    advance(page,125)
    assert page.evaluate('state.cats[0].dir') == 3
    # Send a native touch gesture through the browser input pipeline.
    session=page.context.new_cdp_session(page)
    for kind, x in [('touchStart',190),('touchMove',120),('touchEnd',None)]:
        session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[] if x is None else [dict(x=x,y=250)]))
    advance(page,260)
    assert page.evaluate('state.cats[0].dir')==2
    shot(page,'mobil')
    press(page,'home')
    page.reload()
    assert page.evaluate("JSON.parse(localStorage['ted-snake.v1']).high.classic")>=20


def gates(page):
    runs=json.loads(subprocess.check_output(
        ["node","-p","JSON.stringify(require('./tests/ted-snake-gate-routes.cjs'))"],cwd=ROOT))
    page.locator('[data-mode=campaign]').click()
    press(page,'sound')
    page.evaluate("""()=>{
      const tick=Snake.tick;
      Snake.tick=s=>{
        tick(s);
        const c=s.cats[0];
        for(const g of s.gates){
          if(c.body[0]===g.pad){
            if(c.body.length<20)throw Error('Ted too short');
            window.order+=g.letter;
          }
          if(g.state==='waiting'&&g.cells.some(id=>c.body.includes(id)))window.waiting++;
          if(c.body.some(id=>s.walls.has(id)))throw Error('Gate closed on Ted');
        }
      };
    }""")
    for n,seed,order,path in runs:
        w,h={20:(1366,768),25:(360,800),30:(844,390)}[n]
        page.set_viewport_size(dict(width=w,height=h))
        press(page,'levels')
        page.locator(f'[data-level="{n-1}"]').click()
        page.evaluate("seed=>{window.routeSeed=seed;window.order='';window.waiting=0}",seed)
        press(page,'start')
        snapped=False
        for command in path.split():
            d='RDLU'.index(command[0])
            if page.evaluate('state.cats[0].dir')!=d:
                if w==1366:
                    page.keyboard.press(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'][d])
                else:
                    page.locator('.dpad button').nth(d).tap()
            status=page.evaluate("""count=>{
              for(let i=0;i<count;i++){
                // The ice fish extends a tick beyond the frame's 250 ms cap.
                const before=state.ticks;
                window.advance(Snake.interval(state));
                if(state.ticks!==before+1)throw Error('Clock drift at '+before);
              }
              const info=document.querySelector('#info');
              if(info.scrollWidth>info.clientWidth+1)throw Error('Gate HUD overflow');
              return [state.status,state.ticks,window.order,window.waiting];
            }""",int(command[1:]))
            assert status[0]!='lost',(n,command,status)
            if status[3] and not snapped:
                snapped=True
                shot(page,'gate-'+str(n)+'-'+order)
                press(page,'pause')
                assert 'Tore A und B' in page.locator('#content').inner_text()
                press(page,'resume')
        assert status[0]=='won' and status[2]==order and snapped,(n,order,status)
        advance(page,900)
        press(page,'backMenu')
    page.reload()
    assert page.evaluate("[19,24,29].every(i=>JSON.parse(localStorage['ted-snake.v1']).completed.includes(i))")
    print('Six long-Ted gate routes, occupied passages, pause and progress passed.')


def animation(page):
    # Observe the real menu hit area and oscillator creation without a test API in the game.
    page.evaluate("""() => {
      const menu=TedArt.menuCat, actor=TedArt.gameCat;
      const oscillator=AudioContext.prototype.createOscillator;
      window.notes=0;
      AudioContext.prototype.createOscillator=function(){
        notes++;
        return oscillator.call(this);
      };
      TedArt.menuCat=(...args)=>{
        const fx=args[9];
        window.petState=TedMotion.menuPose(args[5],fx.seed,fx.pet);
        window.petArea=menu(...args);
        return petArea;
      };
      TedArt.gameCat=(...args)=>{
        window.fx=args[8];
        return actor(...args);
      };
    }""")
    advance(page,80)
    area=page.evaluate("petArea")
    page.mouse.click(area['x'],area['y'])
    advance(page,220)
    assert page.evaluate("petState.pet>.99 && notes===3")
    shot(page,'streicheln')
    press(page,'sound')
    advance(page,1900)
    area=page.evaluate("petArea")
    page.touchscreen.tap(area['x'],area['y'])
    advance(page,220)
    assert page.evaluate("petState.pet>.99 && notes===3")
    assert not page.locator('#menu').is_hidden()
    page.evaluate("""() => {
      window.reviewStage=SnakeStage(document.querySelector('#stage'));
      window.showPose=t=>reviewStage.menu(t,null,-20,false,{seed:0});
    }""")
    for t,name in [(9.33,'putzen'),(16.25,'gaehnen'),(18.8,'schlafen')]:
        page.evaluate('showPose('+str(t)+')')
        shot(page,name)
    for speed in range(5):
        page.locator('#speed').select_option(index=speed)
        press(page,'start')
        step=page.evaluate("Snake.interval(state)")
        page.evaluate("state.food=new Map([[8+8*17,2]])")
        advance(page,step+38)
        assert page.evaluate("fx.gait")==speed
        assert page.evaluate("fx.meal.bonus===2 && Number.isFinite(fx.record) && fx.nextRear===fx.rear")
        advance(page,95)
        if speed==4:
            shot(page,'gold')
        press(page,'home')
    page.locator('#speed').select_option(index=1)
    press(page,'start')
    page.evaluate("state.food=new Map([[8+8*17,5]])")
    advance(page,365)
    assert page.evaluate("fx.gait===0 && fx.meal.bonus===5")
    shot(page,'eis')
    advance(page,560)
    assert page.evaluate("Number.isFinite(fx.flick)")
    press(page,'pause')
    before=page.evaluate("JSON.stringify([fx.angles,fx.x,fx.y,fx.front,fx.rear])")
    advance(page,630)
    assert before==page.evaluate("JSON.stringify([fx.angles,fx.x,fx.y,fx.front,fx.rear])")
    press(page,'resume')
    press(page,'home')


def gallery(page):
    # Use production renderers with controlled cell paths, including a hairpin
    # and a serpentine route with tightly spaced lanes.
    page.evaluate("""() => {
      window.demo=SnakeStage(document.querySelector('#stage'));
      window.pose=(points, n, swallows, food=0)=>{
        const state=Snake.create({mode:'classic',size:n});
        const cat=state.cats[0];
        cat.body=points.map(([x,y])=>y*n+x);cat.dir=0;
        state.food=new Map([[food,0]]);
        document.getElementById('length').textContent=Snake.meters(cat)+' m';
        document.getElementById('mission').textContent=n+' × '+n+'  /  Tempo 2';
        const score=String(20*(points.length-3)).padStart(6,'0');
        document.getElementById('score').lastChild.textContent=score;
        document.getElementById('record').lastChild.textContent=score;
        document.getElementById('toast').hidden=true;
        window.drawPose=(t)=>demo.game(state,1,t,[{swallows,bite:-30,death:-30}]);
        drawPose(10);
      };
      window.sweep=(n,count,margin)=>Array.from({length:count},(_,i)=>{
        const width=n-margin*2, y=Math.floor(i/width), x=i%width;
        return [margin+(y%2?x:width-1-x),margin+y];
      });
    }""")
    for name, args in [
        ('kurz','[[8,8],[7,8],[6,8]],17,[],8*17+11'),
        ('kurven','[[10,7],[9,7],[8,7],[7,7],[6,7],[6,8],[6,9],[7,9],[8,9],[9,9],[10,9],[11,9],[12,9],[12,8],[12,7],[12,6],[12,5],[11,5],[10,5],[9,5],[8,5],[7,5],[6,5],[5,5],[4,5],[4,6],[4,7],[4,8],[4,9],[4,10],[4,11],[5,11],[6,11],[7,11],[8,11],[9,11],[10,11]],17,[9.35,8.24],3*17+12'),
        ('parallel','sweep(17,147,2),17,[9.32,8.55],16*17+7'),
        ('lang','sweep(33,825,1),33,[9.4,8.25],31*33+26')
    ]:
        page.evaluate('pose('+args+')')
        shot(page,name)
    result=page.evaluate("""async () => {
      const frames=[];
      for(let i=0;i<65;i++){
        const begin=Date.now();drawPose(10+i/60);
        await new Promise(r=>realFrame(r));
        if(i>=5) frames.push(Date.now()-begin);
      }
      frames.sort((a,b)=>a-b);
      return {mean_ms:frames.reduce((a,b)=>a+b)/frames.length,median_ms:frames[30],p95_ms:frames[56]};
    }""")
    print('825 cells, 60 animation frames',result)


if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),Site)
    Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/'
    errors=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome')
        print('Chrome',browser.version)
        page=open_game(browser,base,errors)
        play(page)
        page.close()
        page=open_game(browser,base,errors)
        gates(page)
        page.close()
        page=open_game(browser,base,errors)
        animation(page)
        page.close()
        # Desktop layout without touch controls.
        page=browser.new_page(viewport=dict(width=1366,height=768))
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.add_init_script('('+CLOCK+')()')
        page.goto(base+'ted-snake/index.html')
        page.evaluate(CAPTURE)
        page.evaluate('Promise.all([document.fonts.ready,TedArt.face.decode(),TedArt.food.decode()])')
        start(page,'classic')
        gallery(page)
        page.close()
        page=open_game(browser,base,errors,True)
        start(page,'classic')
        advance(page,710)
        shot(page,'canvas')
        assert page.evaluate('state.cats[0].body.length')==4
        page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})")
        page.reload()
        page.evaluate(CAPTURE)
        start(page,'classic')
        advance(page,680)
        assert page.evaluate('state.cats[0].score')==20
        page.goto(base + '#spiele')
        link=page.locator('.projects [data-category=arcade][data-game=ted-snake] a')
        assert link.get_attribute('href')=='ted-snake/index.html'
        link.click()
        assert page.url.endswith('/ted-snake/index.html')
        browser.close()
    server.shutdown()
    assert not errors,errors
    print('Modes, gaits, petting, special food, pause, layouts, fallback, storage and catalog passed.')
