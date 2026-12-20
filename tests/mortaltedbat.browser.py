"""Offline browser integration checks for Mortal Tedbat. Run with Python Playwright."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

HTML = Path(__file__).resolve().parents[1] / 'mortaltedbat.html'

# Hold only the game's RAF callback. Browser layout, canvas, audio and DOM events stay live.
CLOCK = """
const schedule=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=fn=>fn.name==='loop'?(window.gameFrame=fn,1):schedule(fn);
window.simTime=0;
window.step=(frames=1,ms=1000/60)=>{for(let n=0;n<frames;n++)gameFrame(simTime+=ms)};
"""

SETUP = """
() => {
  const original=TedbatModel.createMatch;
  TedbatModel.createMatch=opts=>(window.current=original(opts));
  window.game=TedbatGame;
  window.statusNow=()=>game.getState();
  window.by=id=>document.getElementById(id);
  const draw=TedbatRenderer.prototype.draw;
  TedbatRenderer.prototype.draw=function(...args){
    window.painter=this;
    if(!window.skipPaint)return draw.apply(this,args);
  };
  window.readyFight=()=>{
    if(by('tour').open)by('tourAlt').click();
    step(14,100);
    if(current.s.phase!=='fight')throw Error('round did not start');
  };
  window.until=predicate=>{
    for(let i=0;i<260&&!predicate();i++)step(1,20);
    if(!predicate())throw Error(JSON.stringify(statusNow().drill));
  };
  window.decisive=()=>{
    const [a,b]=current.s.fighters;
    a.x=510;b.x=640;a.wins=1;b.hp=1;
    if(current.s.duo){
      current.s.fighters[2].hp=1;
      current.s.bossPhase=2;current.s.phaseBurst=0;
    }
    b.stun=.3;b.action=null;b.invulnerable=0;b.guardStun=0;b.blocking=false;
    dispatch('KeyJ',true);step(1,20);dispatch('KeyJ',false);step(10,20);
    if(current.s.phase!=='finish')throw Error('KO missing: '+[current.s.phase,current.s.tier,a.action?.kind,a.x,b.x,b.hp,b.stun]);
  };
  window.dispatch=(code,down)=>document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}));
  window.finishFight=()=>{
    dispatch('KeyJ',true);dispatch('KeyF',true);step(1,20);
    dispatch('KeyF',false);dispatch('KeyJ',false);
    if(current.s.finisher?.variant!=='show')throw Error('wrong finisher');
    window.skipPaint=true;
    for(let n=0;n<95&&statusNow().screen!=='replay';n++)step(1,100);
    if(statusNow().screen!=='replay')throw Error('automatic replay missing');
    window.skipPaint=false;step(1,90);by('skipReplay').click();
    if(statusNow().screen!=='result')throw Error('result missing');
  };
  step();
}
"""

DRAW = """
() => {
  const model=TedbatModel,ids=Object.keys(model.FIGHTERS);
  const render=painter,real=render.canvas;
  const phases=[.16,.48,.76,.94];
  let count=0;
  for(const [index,arena] of Object.keys(model.ARENAS).entries()){
    const m=model.createMatch({p1:ids[index%4],p2:ids[(index+1)%4],mode:'local',arena});
    m.skipIntro();const [a,b]=m.s.fighters;
    render.resetCamera();render.draw(m.s,0);
    a.wins=1;b.hp=0;m.update(1/60);m.beginFinisher(0,false,true);
    for(const u of phases){
      const scene=m.s.finisher;scene.t=a.action.t=scene.duration*u;
      render.draw(m.s,scene.t);count++;
    }
  }
  for(const [i,id] of ids.entries())for(const variant of ['signature','alt','show','friend','vacuum']){
    const m=model.createMatch({p1:ids[(i+1)%4],p2:id,mode:'local',arena:'city'});
    m.skipIntro();const [a,b]=m.s.fighters;
    b.wins=1;a.hp=0;m.update(1/60);m.beginFinisher(1,variant==='alt',false,variant);
    render.resetCamera();
    for(const u of phases){
      const scene=m.s.finisher;scene.t=b.action.t=scene.duration*u;
      render.draw(m.s,scene.t);count++;
    }
  }
  for(const [i,id] of ids.entries()){
    for(const key of Object.keys(model.MOVES[id]).filter(k=>k!=='finisher')){
      const m=model.createMatch({p1:id,p2:ids[(i+1)%4],mode:'local',arena:'factory'});
      m.skipIntro();const [a,b]=m.s.fighters;a.hp=66;a.meter=100;
      m.update(1/60,[{[key]:true}]);
      if(!a.action)throw Error(id+' / '+key);
      const startup=a.action.definition.startup;
      for(let n=0;n<Math.ceil(startup*60)+3;n++)m.update(1/60);
      render.draw(m.s,m.s.time);count++;
    }
  }
  if(!real.width||!Number.isFinite(render.cameraScale))throw Error('camera');
  return count;
}
"""

def throw_duel(page,touch=False):
    ev=page.evaluate
    if touch:
        page.tap('#pauseBtn')
    else:
        page.keyboard.press('Escape')
    page.select_option('#counterMode','throwDuel')
    assert page.is_disabled('#guardMode')
    (page.tap if touch else page.click)('#resumeBtn')
    for side,cue,result in [(1,'Jetzt gemeinsam greifen!','Gleichzeitig abgewehrt'),
                            (-1,'Jetzt früher greifen!','Dein Griff war früher')]:
        assert ev('Math.sign(current.s.fighters[1].x-current.s.fighters[0].x)')==side
        ev("text=>until(()=>by('practiceGoal').textContent===text)",cue)
        if touch:
            page.tap('#touchBlock')
            page.tap('#touchPunch')
        else:
            page.keyboard.press('g')
        ev("text=>until(()=>by('practiceGoal').textContent===text)",result)
        assert ev("statusNow().drill.result==='success'")
        if side==1:
            if touch:
                page.tap('#trainingQuickResetBtn')
            else:
                page.keyboard.press('r')
    assert ev("statusNow().drill.wins===2 && statusNow().drill.tries===2")


def smoke(browser):
    page=browser.new_page(viewport={'width': 1024, 'height': 640}, reduced_motion='no-preference')
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.add_init_script(CLOCK)
    page.goto(HTML.as_uri(),timeout=90000)
    page.wait_for_function('window.TedbatGame?.getReady()',polling=80,timeout=90000)
    ev=page.evaluate
    ev(SETUP)
    assert page.locator('#modeRack button').count()==6
    assert page.locator('[data-select-arena]').count()==15
    ev('step(1,performance.now()+20000)')
    assert ev("by('menuOverlay').classList.contains('demo')")
    page.keyboard.press('Enter')
    assert ev("!by('menuOverlay').classList.contains('demo')")
    page.click('#modeRack button[data-mode=training]')
    page.click('[data-select-fighter=martin]')
    page.click('#chooseHero')
    page.click('[data-select-fighter=ted]')
    page.click('#chooseHero')
    page.click('[data-select-arena=office]')
    page.click('#startBtn')
    ev("step(4)")
    assert ev("statusNow().arena==='office' && statusNow().practice")
    page.keyboard.press('b')
    assert ev("by('combatDebug').getAttribute('aria-pressed')==='true'")
    page.keyboard.down('s')
    page.keyboard.press('u')
    ev("step(5)")
    assert ev("statusNow().fighters[0].action.key==='extra1' && by('inputHistory').textContent.includes('U')")
    page.keyboard.up('s')
    page.keyboard.press('z')
    ev('step(10)')
    page.keyboard.press('x')
    assert ev('statusNow().fighters[0].action.t<.11')
    page.keyboard.press('Escape')
    page.select_option('#guardMode','low')
    page.click('#resumeBtn')
    ev('step(4)')
    assert ev('statusNow().fighters[1].crouching && statusNow().fighters[1].blocking')
    page.keyboard.press('r')
    assert ev('!statusNow().projectiles.length && statusNow().history.length===0')

    # Wait for the actual HUD, since the trainer runs its own slow motion.
    page.keyboard.press('Escape')
    page.select_option('#counterMode','high')
    assert page.is_disabled('#guardMode')
    page.click('#resumeBtn')
    page.keyboard.down('Space')
    ev("until(()=>by('practiceGoal').textContent.includes('Zu früh'))")
    assert page.is_visible('#practiceGoal')
    page.keyboard.up('Space')
    page.keyboard.press('r')
    ev("until(()=>by('practiceGoal').textContent.includes('Jetzt stehend'))")
    page.keyboard.down('Space')
    ev("until(()=>by('practiceGoal').textContent.includes('Perfekt'))")
    page.keyboard.up('Space')
    page.keyboard.press('k')
    ev("until(()=>by('practiceReadout').dataset.result==='success')")
    assert ev("statusNow().drill.tries===2 && statusNow().drill.wins===1")
    page.keyboard.press('Escape')
    page.select_option('#counterMode','cross')
    page.click('#resumeBtn')
    for side in (1,-1):
        assert ev('Math.sign(current.s.fighters[1].x-current.s.fighters[0].x)')==side
        ev("until(()=>by('practiceGoal').textContent==='Jetzt Faust!')")
        page.keyboard.press('j')
        ev("until(()=>by('practiceGoal').textContent==='Landung abgefangen')")
        assert ev("statusNow().drill.result==='success'")
        page.keyboard.press('r')
    throw_duel(page)
    page.keyboard.press('Escape')
    page.select_option('#counterMode','off')
    assert not page.is_disabled('#guardMode')
    page.click('#resumeBtn')
    ev('step(5)')
    assert ev("statusNow().fighters[1].crouching && statusNow().fighters[1].blocking")
    ev("game.start({mode:'challenge',fighter:'ted',arena:'mine'});step(5)")
    assert ev("by('practiceGoal').textContent.includes('Krallensturm')")
    ev("game.start({mode:'local',fighter:'lara',opponent:'ted',arena:'lounge'});readyFight()")
    page.keyboard.press('NumpadAdd')
    ev('step(2)')
    assert ev("statusNow().fighters[1].action.key==='highKick'")
    ev("game.start({mode:'local',fighter:'martin',opponent:'diana'});readyFight();current.s.fighters[0].x=577;current.s.fighters[1].x=703")
    page.keyboard.down('g')
    page.keyboard.down('Numpad8')
    ev('step(12,17)')
    assert ev("current.s.fighters.every(f=>f.action?.kind==='grabBreak')")
    ev('step(24,17)')
    assert ev("current.s.fighters.every(f=>!f.action&&f.hp===f.maxHp)")
    page.keyboard.up('g')
    page.keyboard.up('Numpad8')
    ev('current.s.fighters[0].x=400;current.s.fighters[1].x=880')
    page.keyboard.press('n')
    page.keyboard.press('NumpadDecimal')
    ev('step(2)')
    assert ev("current.s.fighters.every(f=>f.action?.key==='lowPunch')")
    ev('step(35)')
    ev('current.s.fighters[0].x=90;current.s.fighters[1].x=216;step(2)')
    page.keyboard.down('Numpad0')
    ev('step(2)')
    assert ev('current.s.fighters[1].blocking')
    page.keyboard.press('g')
    ev('step(24,17)')
    page.keyboard.up('Numpad0')
    assert ev('current.s.grapple?.from===0 && current.s.grapple.t>0')
    frozen=ev('current.s.grapple.t')
    page.keyboard.press('Escape')
    ev('step(12,100)')
    assert ev("statusNow().screen==='paused'")
    assert ev("current.s.grapple.t")==frozen
    page.click('#resumeBtn')
    ev('step(40,17)')
    assert ev("!current.s.grapple && current.s.fighters[1].damageTaken===17")
    assert ev('statusNow().matchStats.hits')==[1,0]
    # Two independently held keys, audible steps until contact, then a real trade.
    ev("""() => {
      game.start({mode:'local',fighter:'diana',opponent:'diana',arena:'office'});readyFight();
      const [a,b]=current.s.fighters;a.x=510;b.x=770;
      const consume=painter.consume,play=TedbatAudio.prototype.step;
      window.feet=[];window.sounds=0;
      painter.consume=function(events){
        for(const e of events)if(e.type==='footfall')feet.push(e.slot);
        return consume.call(this,events);
      };
      TedbatAudio.prototype.step=function(id,land){if(!land)sounds++;return play.call(this,id,land)};
      window.stopCounting=()=>{delete painter.consume;TedbatAudio.prototype.step=play};
    }""")
    page.keyboard.down('d')
    page.keyboard.down('ArrowLeft')
    ev("window.skipPaint=true;step(60);window.skipPaint=false;step()")
    assert ev("current.s.fighters.every(f=>f.state==='brace')&&feet.includes(0)&&feet.includes(1)&&feet.length===sounds")
    count=ev('sounds')
    ev("window.skipPaint=true;step(120);window.skipPaint=false;step();stopCounting()")
    assert ev('[sounds,feet.length]')==[count,count]
    page.keyboard.up('d')
    page.keyboard.up('ArrowLeft')
    ev("current.s.fighters.forEach(f=>f.hp=1)")
    page.keyboard.down('j')
    page.keyboard.down('Numpad1')
    ev('step(9)')
    assert ev("current.s.draw&&current.s.phase==='roundover'&&current.s.fighters.every(f=>!f.hp)")
    page.keyboard.up('j')
    page.keyboard.up('Numpad1')
    ev("game.start({mode:'survival',fighter:'martin',opponent:'ted',arena:'gate'});readyFight();current.s.fighters[0].hp=47;decisive();finishFight()")
    assert ev("statusNow().streak===1 && !by('reviewReplay').hidden")
    page.click('#reviewReplay')
    ev('step(2,100)')
    page.keyboard.press('Escape')
    assert ev("statusNow().streak===1 && statusNow().screen==='result'")
    page.click('#nextMatchBtn')
    assert ev("statusNow().fighters[0].hp===59 && statusNow().matchNumber===2 && statusNow().arena!=='gate'")
    ev("game.menu();game.start({mode:'arcade',fighter:'ted',arena:'mine'})")
    for n,tier in enumerate(['duel','midboss','rival','final']):
        assert ev('statusNow().tier')==tier
        ev("by('tourNext').click();by('tourNext').click();step(3,100);readyFight();decisive();finishFight()")
        if n<3:
            ev("by('nextMatchBtn').click()")
    assert ev("statusNow().tournamentComplete && by('tour').dataset.view==='ending'")
    assert ev("JSON.parse(localStorage.getItem('mortaltedbat.tournamentWins'))===1")
    ev("by('tourAlt').click();by('reviewReplay').click();step(29,100)")
    assert ev("statusNow().screen==='result' && JSON.parse(localStorage.getItem('mortaltedbat.tournamentWins'))===1")
    assert ev("JSON.parse(localStorage.getItem('mortaltedbat.arcadeTop10'))[0].wins===4")
    assert ev(DRAW)>=200
    assert not errors,errors[:2]
    page.close()

def touch(browser):
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=browser.browser_type.name!='firefox')
    page.goto(HTML.as_uri(),timeout=90000)
    page.wait_for_function('window.TedbatGame?.getReady()',timeout=90000)
    for width,height in [(390,844),(844,390)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.tap('#modeRack button[data-mode=training]')
        page.tap('#chooseHero')
        page.tap('#chooseHero')
        page.tap('[data-select-arena=mine]')
        page.tap('#startBtn')
        page.tap('#touchKick')
        page.wait_for_function("TedbatGame.getState().history.includes('K')",timeout=5000)
        assert page.evaluate("""() => ['trainingBar','touchKick','touchPunch','touchBlock','touchUltimate','touchSpecial4','practiceReadout'].every(id=>{
          const b=document.getElementById(id).getBoundingClientRect();
          return b.width>0&&b.x>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1;
        })""")
        page.evaluate("TedbatGame.menu()")
    page.close()


def touch_counters(browser):
    for width,height in [(390,844),(844,390)]:
        page=browser.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=browser.browser_type.name!='firefox')
        errors=[]
        page.on('pageerror',lambda e:errors.append(e.stack))
        page.add_init_script(CLOCK)
        page.goto(HTML.as_uri(),timeout=90000)
        page.wait_for_function('window.TedbatGame?.getReady()',polling=80,timeout=90000)
        ev=page.evaluate
        ev(SETUP)
        ev("game.start({mode:'training',fighter:'ted',opponent:'diana',arena:'mine'});step(5)")
        # Each chord reaches the next game frame as individual touch pulses.
        page.tap('#touchBlock')
        ev('step()')
        assert ev('current.s.fighters[0].blocking && !current.s.fighters[0].action')
        for low,key in [(False,'grab'),(True,'lowPunch')]:
            page.tap('#trainingQuickResetBtn')
            if low:
                page.tap('#touchDown')
            page.tap('#touchBlock')
            page.tap('#touchPunch')
            ev('step(2)')
            assert ev('current.s.fighters[0].action?.key')==key
        page.tap('#pauseBtn')
        page.select_option('#counterMode','throw')
        page.tap('#resumeBtn')
        ev("""for(let i=0;i<150&&!by('practiceGoal').textContent.includes('Jetzt Faust');i++)step(1,20)""")
        assert ev("by('practiceGoal').textContent.includes('Jetzt Faust')")
        page.tap('#touchPunch')
        ev('step(37,20)')
        assert ev("statusNow().drill.result==='success'"),ev('statusNow().drill')
        assert ev("""() => {
          const b=by('practiceReadout').getBoundingClientRect();
          return b.width>0&&b.left>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&
            ['trainingBar','touchPunch','touchBlock','pauseBtn'].every(id=>{
              const c=by(id).getBoundingClientRect();
              return b.left>=c.right||b.right<=c.left||b.top>=c.bottom||b.bottom<=c.top;
            });
        }"""),(width,height)
        page.tap('#trainingQuickResetBtn')
        assert ev("statusNow().drill.phase==='ready' && statusNow().drill.wins===1")
        page.tap('#pauseBtn')
        page.select_option('#counterMode','cross')
        page.tap('#resumeBtn')
        ev("for(let i=0;i<260&&by('practiceGoal').textContent!=='Jetzt Faust!';i++)step(1,20)")
        assert ev("by('practiceGoal').textContent==='Jetzt Faust!'")
        page.tap('#touchPunch')
        ev('step(37,20)')
        assert ev("by('practiceGoal').textContent==='Landung abgefangen'")
        page.tap('#trainingQuickResetBtn')
        assert ev("statusNow().fighters[1].x<statusNow().fighters[0].x")
        throw_duel(page,touch=True)
        assert not errors,errors[:2]
        page.close()

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--browser',choices=('chrome','firefox','webkit','chromium'),default='chrome')
    args=cli.parse_args()
    with sync_playwright() as p:
        browser=(p.chromium.launch(channel='chrome',headless=True) if args.browser=='chrome' else getattr(p,args.browser).launch(headless=True))
        smoke(browser)
        touch(browser)
        touch_counters(browser)
        browser.close()
    print('Mortal Tedbat browser checks passed.')
