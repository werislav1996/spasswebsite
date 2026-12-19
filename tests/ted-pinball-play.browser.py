"""Isolierte Chrome-Profile, 240-Hz-Physik und simulierte Bildintervalle."""
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'ted-pinball/index.html').as_uri()
INIT = """const raf = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = cb => cb.name === 'frame' ? 1 : raf(cb);
sessionStorage.setItem('intro:Ted Pinball', '1');"""

FIXTURE = """() => {
  data.seen = true;
  data.music = data.fx = 0;
  const buttons = Array.from({length: 10}, () => ({pressed: false}));
  navigator.getGamepads = () => [{buttons}];
  window.pad = (i, down) => { buttons[i].pressed = down; gamepad(); };
  window.check = (ok, msg) => { if (!ok) throw Error(msg); };
  window.ticks = (n=1) => { for(let i=0; i<n; i++) step(1/240); };
  window.tap = key => { control(key,true); control(key,false); };
  window.begin = (id=0, type=0) => {
    if (playing) shell(false);
    mode = type; select(id); start(); acc = 0;
    check(index===id && playing && !paused, 'start ' + id);
  };
  window.enter = side => {
    const r = ramps[side], b = {x:r.x, y:r.y+14, vx:0, vy:-480};
    balls.push(b); ticks();
    check(b.ramp===r, 'ramp entry ' + side);
    return b;
  };
  window.ringRide = (side=0, id=0) => { begin(id); balls=[]; return enter(side); };
  window.seek = (b, z) => {
    for(let i=0; i<300 && b.ramp && b.z<z; i++) ticks();
    check(b.ramp && b.z>=z && b.z<z+.01, 'unreachable ring position ' + z);
  };
}"""

RING = """() => {
  for (const side of [0,1]) {
    const key = side ? 'l' : 'r', wrong = side ? 'r' : 'l';
    for (const [z, expected] of [[.41,false],[.417,true],[.577,true],[.586,false]]) {
      const b = ringRide(side);
      seek(b,z);
      control(key,true);
      seek(b,.69);
      check(!!b.awarded===expected && p.score===2200+(expected?3500:0), 'window ' + [side,z]);
      control(key,false);
    }
    const b = ringRide(side);
    control(wrong,true);
    seek(b,.46);
    tap(key);
    check(!b.awarded, 'both flippers must be released');
    control(wrong,false);
    tap(wrong);
    check(!b.awarded, 'wrong side');
    tap(key); tap(key); ticks();
    check(b.awarded && p.score===5700, 'release, re-press, pay once');

    const a = ringRide(side);
    seek(a,.36);
    control(key,true,'keyboard');
    seek(a,.48);
    control(key,true,'pointer');
    control(key,false,'keyboard');
    ticks();
    check(!a.awarded && input[key], 'second source is not another press');
    control(key,false,'pointer');
    tap(key); ticks();
    check(a.awarded, 'fresh press after both sources released');

    const padBall = ringRide(side);
    seek(padBall,.49);
    pad(side ? 4 : 5,true); pad(side ? 4 : 5,false); ticks();
    check(padBall.awarded && !input[key], 'shoulder button ' + side);

    for (const reverse of [false,true]) {
      const first = ringRide(side);
      ticks(12);
      const second = enter(side);
      if (reverse) balls.reverse();
      seek(second,.49);
      check(first.ready && second.ready && first.z<.585, 'two eligible balls');
      const hits = p.hits;
      tap(key); ticks();
      check(!first.awarded && second.awarded && p.hits===hits+1, 'nearest ball only');
      tap(key); ticks();
      check(first.awarded && p.hits===hits+2, 'second press for other ball');
    }
  }

  const b = ringRide();
  seek(b,.36); pad(5,true); seek(b,.48);
  const stamp = gameTime;
  pause(); frame(last+33);
  check(paused && gameTime===stamp && !input.r && !sources.size, 'pause');
  $('content').querySelector('button').click();
  frame(last+17);
  check(!b.awarded, 'held pad across pause');
  pad(5,false); pad(5,true); pad(5,false); ticks();
  check(b.awarded, 'new pad press after pause');
  control('l',true); start();
  check(!input.l && !sources.size && !flippers.some(f=>f.pulse), 'restart');
  control('r',true); menu(); select(1); start();
  check(index===1 && !input.r && !sources.size && !flippers.some(f=>f.pulse), 'table change');
}"""

PLAY = """() => {
  for (const side of [0,1]) {
    begin();
    const key = side ? 'r' : 'l', f = flippers[side];
    control(key,true); ticks(30);
    const b = {x:side?350:150, y:697, vx:0, vy:180};
    balls=[b]; ticks(240);
    check(balls.includes(b) && Math.hypot(b.x-f.x,b.y-f.y)<26 &&
          Math.hypot(b.vx,b.vy)<20, 'cradle ' + side);
    control(key,false); ticks(96);
    check((b.x-f.x)*(side?-1:1)>10, 'release ' + side);
  }
  begin();
  const fast = {x:35,y:505,vx:-1490,vy:0};
  balls=[fast]; ticks();
  check(fast.x>=32 && fast.vx>900 && fast.vx<1490, 'fast rail rebound');
  balls=[{x:250,y:600,vx:0,vy:0}];
  tap('n'); ticks(61); tap('n'); ticks(61); tap('n');
  check(tilted>0, 'tilt threshold');
  const r=ramps[0], before=data.ramps;
  balls=[{x:r.x,y:r.y+14,vx:0,vy:-480}];
  tap('l'); ticks(12);
  check(!balls[0].ramp && data.ramps===before && flippers[0].angle===.44, 'tilt block');
  ticks(730);
  check(tilted<=0, 'tilt recovery');

  begin(0,3);
  const drop = () => { balls=[{x:250,y:847,vx:0,vy:550}]; ticks(); };
  const first = p;
  p.score=4200; p.locked=2;
  tap('fire'); drop();
  check(saveBall===0 && p.left===3 && balls.length===1 && balls[0].vy<0, 'ball save');
  drop(); ticks(365);
  check(turn===1 && p!==first && !p.locked && !p.score && balls[0].held, 'player two');
  drop(); ticks(365);
  check(turn===0 && p===first && p.left===2 && p.score===4200 && p.locked===2, 'player one');
}"""

BONUS = """() => {
  check(!isUnlocked(6) && !isUnlocked(7), 'fresh bonus locks');
  // Feste Folge rechter Signale für beide vollständigen LED-Spiele.
  const random = Math.random;
  try {
    Math.random = () => .9;
    for (const id of [0,1]) {
      begin(id);
      data.miniEnabled=true;
      gameTime=2; p.hits=5;
      balls=[{x:120,y:460,vx:0,vy:0}];
      control('l',true); ticks();
      check(Showdown.busy() && !$('matrix').hidden && !input.l && !sources.size, 'LED start');
      for (let n=1; n<=2300 && Showdown.busy(); n++) {
        if (n===1 || (n>=411 && (n-411)%304===0)) tap('r');
        ticks();
      }
      check(gameTime===2 && p.score===10000 && data.miniWins===id+1 && isUnlocked(6) &&
            !Showdown.busy() && !sources.size && !flippers.some(f=>f.pulse), 'LED finish ' + id);
    }
  } finally { Math.random = random; }
  check(!isUnlocked(7), 'LED victory alone does not unlock Neonpass');
  begin();
  Showdown.beginBoss(3);
  balls=[{x:250,y:468,vx:0,vy:0}]; ticks();
  check(data.bossWins===1 && p.won && balls.length===5 && isUnlocked(7), 'boss unlock');
}"""


# Web-Audio im Browser. Die Zielwerte der echten Audioknoten aufzeichnen,
# damit der Test unabhängig von Soundkarte und Wandzeit bleibt.
AUDIO = """async () => {
  begin(); balls=[];
  await ac.resume();
  for (const name of ['clink','bell','clunk'])
    check((await cabinetAudio.decode(name))?.duration>0, 'audio clip ' + name);
  const targets = new Map(), orig = AudioParam.prototype.setTargetAtTime;
  AudioParam.prototype.setTargetAtTime = function(value, ...args) {
    targets.set(this, value);
    return orig.call(this, value, ...args);
  };
  const mix = () => rolling.reduce((sum, v) => sum + targets.get(v.gain.gain), 0);
  try {
    data.fx=.6;
    const b=enter(0);
    check(cabinetAudio.last.has('entry0'), 'metal entry');
    let left, right;
    for(let i=1; i<=250; i++) {
      const {x,y}=b;
      ticks();
      if (i===125) tap('r');
      if (!b.ramp) break;
      rollSound();
      const v=rolling[0], speed=Math.hypot(b.x-x,b.y-y)*240;
      check(Math.abs(targets.get(v.source.playbackRate)-.55-Math.min(1,speed/1300))<1e-6,
            'actual speed ' + i);
      if(i===20) left=targets.get(v.pan.pan);
      if(i===220) right=targets.get(v.pan.pan);
    }
    check(left<-.4 && right>.4 && b.awarded && cabinetAudio.last.has('ring') &&
          cabinetAudio.last.has('exit0'), 'pan, bell, return');
    extraBalls(5);
    for(const ball of balls) Object.assign(ball,{vx:1050,vy:900});
    rollSound();
    check(rolling.length===5 && Math.abs(mix()-.15)<1e-6, 'bounded mix');
    data.fx=0; rollSound(); check(!mix(), 'mute');
    data.fx=.3; rollSound(); check(Math.abs(mix()-.075)<1e-6, 'volume');
    pause(); check(!mix() && !cabinetAudio.live.size && !chimes.size, 'pause audio');
    $('content').querySelector('button').click();
    rollSound(); check(mix()>0 && rolling.length===5, 'resume');
  } finally {
    AudioParam.prototype.setTargetAtTime=orig;
    data.fx=0; rollSound();
  }
}"""


def persistence(page):
    page.evaluate(BONUS)
    page.reload()
    assert page.evaluate('isUnlocked(6) && isUnlocked(7) && data.miniWins===2 && data.bossWins===1')
    # Sechs Kampagneneinträge aus einem v1-Spielstand ohne Boss- und Bonusfelder.
    old = dict(records=[41000+i for i in range(8)], timed=[16000+i for i in range(8)],
               campaign=[[i % 4 + 1, i, 1, 0] for i in range(6)], wins=[False]*6,
               ballColor='#71eaff', music=.12, fx=.45, seen=True)
    page.evaluate("v=>localStorage.setItem('tedpinball.v1', JSON.stringify(v))", old)
    page.reload()
    assert page.evaluate('!isUnlocked(6) && !isUnlocked(7)')
    page.evaluate("""() => {
      mode=1;
      for (let i=0;i<6;i++) {
        select(i); start();
        if (index!==i || JSON.stringify(p.tasks)!==JSON.stringify(data.campaign[i])) throw Error('campaign '+i);
        task(3); shell(false);
      }
      data.wins[0]=true;
      if (!isUnlocked(6) || isUnlocked(7)) throw Error('one campaign win');
      data.wins[1]=data.wins[2]=true;
      save();
    }""")
    page.reload()
    saved = page.evaluate('data')
    for k in ('records', 'timed', 'ballColor', 'music', 'fx'):
        assert saved[k] == old[k], k
    assert saved['campaign'][:6] == [row[:3]+[1] for row in old['campaign']]
    assert page.evaluate('isUnlocked(6) && isUnlocked(7) && campaignNext()===3')
    # Alle 16 Rekorde über das reguläre Rundenende verbessern und neu laden.
    page.evaluate("""() => {
      for (mode of [0,2]) for (let i=0; i<8; i++) {
        select(i);
        const best = (mode===2 ? data.timed : data.records)[i];
        if (index!==i || +$('score').textContent!==best) throw Error('record '+[mode,i]);
        start(); p.score=best+50; end();
        $('modal').close(); shell(false);
      }
    }""")
    page.reload()
    for k in ('records', 'timed'):
        assert page.evaluate('key=>data[key]', k) == [value+50 for value in old[k]]


def taps(page, mobile, webgl):
    # Vollständiger Tipp an der gezeigten Position zwischen zwei Aufrufen von frame.
    for hz in (30, 60, 120):
        for side, key in enumerate(('r', 'l')):
            page.evaluate("""([side,hz]) => {
              const b=ringRide(side); seek(b,.47); frame(last+1000/hz);
              check(b.ready && Math.abs(b.z-.5)<.085, 'displayed ring');
            }""", [side, hz])
            if mobile:
                page.locator('#'+key).tap()
            else:
                page.keyboard.press('ArrowLeft' if side else 'ArrowRight')
            result = page.evaluate("""([key,hz]) => {
              const pulse=flippers.find(f=>f.side===Number(key==='r')).pulse, previous=gameTime;
              frame(last+1000/hz);
              check(Math.abs(gameTime-previous-1/hz)<.0042, 'frame interval');
              return [!!balls[0].awarded, p.score, !!input[key], pulse>0];
            }""", [key, hz])
            assert result == [True, 5700, False, True], (side, hz, result)
    page.evaluate('() => { const b=ringRide(); seek(b,.49); draw(); }')
    area = page.locator('#board').bounding_box()
    pointer = page.touchscreen.tap if mobile else page.mouse.click
    pointer(area['x'] + .75*area['width'], area['y'] + .6*area['height'])
    assert page.evaluate('() => { ticks(); return balls[0].awarded && !input.r; }')
    assert page.evaluate("""() => {
      const r=board.getBoundingClientRect();
      check(r.width>100 && r.height>150 && r.left>=0 && r.top>=0 &&
            r.right<=innerWidth+1 && r.bottom<=innerHeight+1, 'board bounds ' + JSON.stringify(r));
      if (!window.renderCabinet) return false;
      const surface=board.nextElementSibling, gl=surface.getContext('webgl2');
      return !!gl && !gl.isContextLost() && surface.checkVisibility() && gl.getError()===gl.NO_ERROR;
    }""") == webgl


with sync_playwright() as api:
    for webgl in (False, True):
        args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] if webgl else ['--disable-webgl']
        browser = api.chromium.launch(channel='chrome', args=args)
        for width, height in [(1280,800), (390,844), (844,390)]:
            mobile = width < 1000
            page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=mobile,
                                    has_touch=mobile, reduced_motion='no-preference' if webgl else 'reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('requestfailed', lambda r: errors.append((r.url, r.failure)))
            page.add_init_script(INIT)
            page.goto(URL)
            page.evaluate(FIXTURE)
            taps(page, mobile, webgl)
            if not mobile:
                page.evaluate(RING)
                page.evaluate(PLAY)
                page.evaluate(AUDIO)
                persistence(page)
            assert not errors, errors
            print(browser.version, width, height, 'WebGL2' if webgl else 'Canvas', '30/60/120 Hz OK')
            page.close()
        browser.close()
