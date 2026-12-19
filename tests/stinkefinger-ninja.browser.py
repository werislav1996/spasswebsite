"""Playwright-Prüfung ohne Netz oder Spielstandsmanipulation. Optional --frames ORDNER."""
import argparse
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://ninja.test/unterpfad/stinkefinger-ninja.html'
RECORDS = '{"classic":{"score":2310,"bestCombo":7},"zen":{"score":405,"bestCombo":4},"revenge":{"score":91,"bestCombo":3}}'
SIZES = [(360, 800), (844, 390), (1366, 768)]

# Control only the page clock and the next paint. The actual app consumes timestamped
# PointerEvents through its own fixed-step loop, including on the ready screen.
CLOCK = """
let now=1000, frameCallback;
const raf=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = fn => fn.name==='frame' ? (frameCallback=fn,1) : raf(fn);
performance.now=()=>now;
window.advance=(ticks=1)=>{
  while(ticks>0){const n=Math.min(6,ticks);ticks-=n;now+=n*1000/60;frameCallback(now);}
};
window.swipe=(x,y,u,v,ticks=4)=>{
  const canvas=document.getElementById('game'),rect=canvas.getBoundingClientRect();
  const start=now;
  for(let i=0;i<=ticks;i++){
    const e=new PointerEvent(!i?'pointerdown':i===ticks?'pointerup':'pointermove',{
      bubbles:true,cancelable:true,pointerId:7,pointerType:innerWidth<900?'touch':'mouse',
      buttons:i===ticks?0:1,button:0,clientX:rect.left+x+(u-x)*i/ticks,clientY:rect.top+y+(v-y)*i/ticks
    });
    Object.defineProperty(e,'timeStamp',{value:start+i*1000/60});
    canvas.dispatchEvent(e);
  }
};
"""
PLAY = """
({win,frames})=>{
  const s=SN.app.game.state, e=s.exam, shots={}, hit=new Set(), hands=new Set();
  const capture=name=>{if(frames)shots[name]=document.getElementById('game').toDataURL()};
  const line=(a,b,offset=0)=>{
    const x=b.x-a.x,y=b.y-a.y, n=Math.hypot(x,y)||1, dx=x/n,dy=y/n;
    const extra=Math.min(1.6*a.r,Math.max(5,a.x-3),Math.max(5,s.width-b.x-3));
    swipe(a.x-dx*extra,a.y-dy*extra+offset,b.x+dx*extra,b.y+dy*extra+offset,6);
  };
  if(s.status!=='ready'||s.time!==0)throw Error('Startzustand');
  swipe(s.width*.35,s.height*.5,s.width*.65,s.height*.5);
  advance(5);
  if(s.status!=='playing')throw Error('Erster Wisch');
  let nextShot=0, prior=0;
  for(let i=0;i<1900&&s.status==='playing';i++){
    const objects=s.objects;
    for(const actor of Object.values(s.actors)){
      if(actor.phase==='windup'&&actor.progress>.94&&!hands.has(actor.id)){
        hands.add(actor.id);capture(actor.id+'-windup');
      }
      if(actor.phase==='follow'&&actor.progress<.001){
        const o=objects.find(o=>o.source===actor.id&&o.age===0), p=SN.castLayout(s.width,s.height)[actor.id].hand;
        if(!o||Math.hypot(o.x-p.x,o.y-p.y)>.01)throw Error('Abwurf '+actor.id);
        capture(actor.id+'-release');
      }
    }
    if(s.halves.length>prior){
      if(e.index<2&&SN.app.renderer.fingerDraws.length!==1)throw Error('Genau eine Wischhand erwartet');
      capture('cut-'+e.attempt+'-'+s.halves.at(-1).kind);nextShot=s.time+.1;
    }
    if(nextShot&&s.time>=nextShot-1e-8){
      capture('flight-'+e.attempt+'-'+s.halves.at(-1)?.kind);nextShot=0;
    }
    prior=s.halves.length;
    if(win){
      const single=objects.find(o=>!hit.has(o.id)&&o.age>=.94&&
        (e.index<2||o.kind==='mix'));
      if(single){
        hit.add(single.id);const {x,y,r}=single;
        const yy=y+(single.kind==='apple'?.60*r:0);
        swipe(x-r*1.65,yy,x+r*1.65,yy);
      }else if(e.index===2){
        const a=objects.find(o=>o.kind==='apple'),b=objects.find(o=>o.kind==='burger');
        if(a&&b&&a.age>=1.24&&!hit.has(a.id)){hit.add(a.id);capture('mix');line(a,b);}
      }else if(e.index===3){
        for(const side of ['left','right']){
          const [a,b]=objects.filter(o=>o.pair===side).sort((a,b)=>a.x-b.x);
          const apple=objects.find(o=>o.pair===side&&o.kind==='apple');
          if(!a||!b||!apple||apple.age<(side==='left'?2.95:3.15)||hit.has(apple.id))continue;
          hit.add(apple.id);capture('pair-'+side);
          line(a,b);
        }
      }
    }
    // Capture adjacent frames around release and contact, skip only paints between them.
    const nearby=Object.values(s.actors).some(a=>a.phase==='windup'&&a.progress>.70);
    advance(nearby||nextShot||SN.app.input.segments.length||e.index===3&&objects.length?1:6);
  }
  return {shots,pass:e.passed,complete:e.complete,status:s.status,progress:e.progress,
    task:e.title,attempt:e.attempt,time:s.time,feedback:e.feedback,hands:[...hands],stats:s.stats};
}
"""


def check_silhouettes(page):
    # At age zero the union of the two clipped paintings must cover the original.
    # Ignore partially transparent antialiased boundary pixels.
    count = page.evaluate("""() => {
      const canvas=document.createElement('canvas');canvas.width=canvas.height=160;
      const renderer=new SN.Renderer(canvas),c=renderer.ctx, game=new SN.Game({seed:1});
      const pixels=()=>c.getImageData(0,0,160,160).data;
      let count=0;
      for(const [kind,def] of Object.entries(SN.ITEMS)){
        if(def.bomb)continue;
        c.clearRect(0,0,160,160);c.save();c.translate(80,80);c.rotate(.41);
        renderer.paintObject(kind,0);c.restore();
        const src=pixels();
        for(let i=0;i<16;i++)for(const offset of [0,23,32,42]){
          game.reset('zen');
          const item=game.spawnObject(kind,{x:80,y:80,r:40,angle:.41});
          game._slice(item,{strokeId:1,cut:{x:80,y:80,angle:i*Math.PI/8,offset,speed:2600,
            rotation:.41,vx:0,vy:0,spin:.5,age:0,physicsAge:0}});
          c.clearRect(0,0,160,160);
          for(const h of game.state.halves)renderer.drawHalf(h);
          const dst=pixels();
          for(let j=3;j<dst.length;j+=4)if((dst[j]<128&&src[j]>192)||(dst[j]>128&&src[j]<32))
            throw Error('Abweichende Silhouette '+[kind,i,offset,j]);
          count++;
        }
      }
      return count;
    }""")
    print('Geprüfte Teilungen im Kontaktbild', count, flush=True)


def direct_start(browser, check_pixels):
    """Use the browser mouse, actual animation frames and an isolated file origin."""
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((ROOT / 'stinkefinger-ninja.html').as_uri())
    assert page.evaluate('SN.ready'), errors
    assert page.evaluate('SN.app.audio.context === null')
    if check_pixels:
        check_silhouettes(page)
    page.locator('#start-button').click()
    rect = page.locator('#game').bounding_box()
    x, y = rect['x'] + rect['width']*.5, rect['y'] + rect['height']*.49
    page.mouse.move(x-100, y)
    page.mouse.down()
    page.mouse.move(x+100, y, steps=5)
    page.mouse.up()
    page.wait_for_function('SN.app.game.state.score===10', timeout=3000)
    page.keyboard.press('p')
    page.locator('#resume-button').wait_for(timeout=3000)
    page.locator('#sound-button').evaluate('(b)=>b.click()')
    assert page.evaluate('SN.app.audio.mute')
    page.locator('#sound-button').evaluate('(b)=>b.click()')
    assert not page.evaluate('SN.app.audio.mute')
    if not page.evaluate("!!(window.AudioContext||window.webkitAudioContext)"):
        print('Direktstart und Maus OK. Web Audio in diesem Browser nicht verfügbar.',flush=True)
        assert not errors, errors
        page.close()
        return
    page.wait_for_function("SN.app.audio.context?.state === 'running'", timeout=4000)
    # Pause leaves the music sequencer idle. Exercise dense hits on real Web Audio nodes.
    audio = page.evaluate("""async () => {
      const a=SN.app.audio, wait=ms=>new Promise(r=>setTimeout(r,ms));let peak=0;
      for(let b=0;b<10;b++){
        a.play({type:'throw',source:'martin',kind:'burger'});
        for(let i=0;i<9;i++)a.play({type:'slice',kind:['apple','paper','burger'][i%3],id:b*9+i,at:b*.2+i*.01});
        if(b%3===2)a.play('warning');
        peak=Math.max(peak,a.voices.size);await wait(115);
      }
      await wait(1600);
      return {peak,voices:a.voices.size,contacts:a.contacts.size,local:a.scene.live.size};
    }""")
    assert 0 < audio['peak'] <= 64 and audio['contacts'] <= 32, audio
    assert audio['voices'] == audio['local'] == 0, audio
    print('Direktstart, Maus und Web Audio', audio, flush=True)
    assert not errors, errors
    page.close()


def run(browser, width, height, frames):
    import base64
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width < 900,
                            reduced_motion='reduce' if width == 844 else 'no-preference')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def serve(route):
        relative = urlparse(route.request.url).path.removeprefix('/unterpfad/')
        if relative in ('stinkefinger-ninja.html', 'assets/audio/clips.js', 'assets/audio/scene.js'):
            route.fulfill(path=ROOT / relative)
        else:
            errors.append(relative)
            route.abort()
    page.route('**/*', serve)
    page.add_init_script(CLOCK)
    page.add_init_script(f"""localStorage.setItem('stinkefinger-ninja:records:v2','{RECORDS}');
      localStorage.setItem('stinkefinger-ninja:mute:v1','true');""")
    page.goto(URL)
    assert page.evaluate('SN.ready'), errors
    assert page.evaluate('typeof TedScene==="function" && !!window.TED_SOUNDS')
    def click(selector):
        page.locator(selector).click(timeout=6000)

    def screenshot(name):
        if frames:
            page.screenshot(path=frames / f'{width}-{name}.png')

    for mode in ['classic', 'zen', 'revenge']:
        click(f'[data-mode={mode}]')
        click('#start-button')
        page.evaluate('''()=>{const {width:w,height:h}=SN.app.game.state;
          swipe(.3*w,.49*h,.7*w,.49*h);advance(6)}''')
        assert page.evaluate('SN.app.game.state.score') == 10
        click('#pause-button')
        click('#pause-help')
        click('#help-close')
        click('#resume-button')
        click('#pause-button')
        click('#restart-button')
        assert page.evaluate('SN.app.game.state.status') == 'ready'
        click('#pause-button')
        click('#pause-menu')
    click('[data-mode=exam]')
    page.evaluate('advance(1)')
    screenshot('menu')
    click('#start-button')
    all_hands = set()
    for task in range(4):
        for win in (False, True):
            assert page.evaluate('SN.app.game.state.exam.index') == task
            if win:
                screenshot(f'{task}-ready')
            result = page.evaluate(PLAY, {'win': win, 'frames': bool(frames and win)})
            for name, data in result.pop('shots').items():
                (frames / f'{width}-{task}-{name}.png').write_bytes(base64.b64decode(data.split(',')[1]))
            print(width, result['task'], win, round(result['time'], 2), result['progress'], flush=True)
            assert result['status'] == 'ended' and result['pass'] is win, (result, errors)
            assert result['complete'] == (win and task == 3)
            all_hands.update(result['hands'])
            if not result['complete']:
                click('#exam-next')
    assert all_hands == {'martin','lara','diana','ted'}, all_hands
    assert page.locator('#exam-receipt li').count() == 4
    assert page.evaluate('localStorage.getItem("stinkefinger-ninja:records:v2")') == RECORDS
    assert page.evaluate('JSON.parse(localStorage.getItem("stinkefinger-ninja:exam:v1")).receipt.length') == 4
    assert page.evaluate('SN.app.audio.mute && localStorage.getItem("stinkefinger-ninja:mute:v1")==="true"')
    screenshot('receipt')
    click('#exam-menu')
    assert page.evaluate('SN.app.game.state.status') == 'menu'
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--browser', choices=['chrome','firefox','webkit'], default='chrome')
    parser.add_argument('--frames', type=Path)
    args = parser.parse_args()
    if args.frames:
        args.frames.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome') if args.browser=='chrome' else getattr(p,args.browser).launch()
        print(args.browser, browser.version, flush=True)
        direct_start(browser, args.browser == 'chrome')
        for size in SIZES:
            run(browser,*size,args.frames)
        browser.close()