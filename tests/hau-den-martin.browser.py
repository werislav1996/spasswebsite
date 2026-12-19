"""Run with python tests/hau-den-martin.browser.py (Playwright + Chrome)."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
import math
import statistics
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("HAMMER_SHOTS")


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        self.path = self.path.removeprefix("/spasswebsite")
        super().do_GET()

    def log_message(self, *args):
        pass


def shot(page, name):
    if SHOTS:
        page.screenshot(path=Path(SHOTS) / (name + ".png"))


def monitor(page):
    page.set_default_timeout(6000)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)


def ready(page, local=False):
    path = "hau-den-martin/index.html"
    page.goto((ROOT / path).as_uri() if local else base + path)
    page.wait_for_function("!document.querySelector('#start').disabled")
    page.wait_for_timeout(80)


def step(page, seconds=0):
    page.evaluate("dt=>window.drawNext(previous+1000*dt)", seconds)


def controlled(page, local=False):
    # Drive only the game's frame callback. Events, image decoding and Canvas remain native.
    page.add_init_script("""const raf = requestAnimationFrame.bind(window);
        window.requestAnimationFrame=callback=>{
          if(callback.name==='frame'){window.drawNext=callback; return 1}
          return raf(callback);
        }""")
    ready(page, local)
    step(page, .1)


def setup_actor(page, kind="martin", age=.4, act=1, trick=False, slot=4):
    page.evaluate("""([kind,age,act,trick,i])=>{
        const r=game.round;
        r.holes.fill(null);r.next=r.time+10;
        r.holes[i]={kind,i,id:++r.serial,act,trick,born:r.time-age,until:r.time+1,hit:null};
    }""", [kind, age, act, trick, slot])
    step(page)
    return page.evaluate("""i=>{
      const pos=stage.location(i,game.arena,game.round.time);
      const box=stage.canvas.getBoundingClientRect(), k=box.width/1000;
      const y=pos.y-60*pos.size*Math.min(1.35,stage.h/437);
      return [box.x+pos.x*k,box.y+y*k,box.y+(pos.y+34*pos.size)*k];
    }""", slot)


def begin(page, selector="#start"):
    page.click(selector)
    assert page.evaluate("game.phase==='count'")
    for sec, number in [(.6, "3"), (.78, "2"), (.78, "1")]:
        step(page, sec)
        assert page.locator("#count").inner_text() == number
    step(page, .8)
    step(page, .39)
    assert page.evaluate("game.phase==='play'")


def check_modes(page):
    for i in range(8):
        page.click("#arena")
        page.click(f'[data-choice="{i}"]')
        page.click("#mode")
        mode = i % 7
        page.click(f'[data-choice="{mode}"]')
        step(page, .2)
        assert page.evaluate("[game.mode,stage.cached.arena]") == [mode, i]
        shot(page, f"arena-{i}")
        begin(page, "#slot" if i == 7 else "#start")
        x, y, rim = setup_actor(page)
        if i == 3:
            assert page.evaluate('''() => {
              const b=stage.actors[0], original=b.lane;
              for (const t of [.25,1.25]) {
                const lane=Arcade.laneWindow(b.i,t);
                const sign=lane.right < -lane.left ? 1 : -1;
                const edge=b.x+b.size*(sign===1 ? lane.right : lane.left);
                const y=b.y-54*b.size;
                b.lane=null;
                if(!stage.pick(edge+sign,y))return false;
                b.lane=lane;
                if(stage.pick(edge+sign,y) || stage.pick(edge-sign,y)!==b.a)return false;
              }
              b.lane=original;
              return true;
            }''')
        page.mouse.click(x, rim)
        assert page.evaluate("game.round.score") == 0
        page.mouse.click(x, y)
        page.mouse.click(x, y)
        assert page.evaluate("[game.round.score,game.round.counts.martin]") == [100, 1]
        step(page, .08)
        assert page.evaluate("stage.actors[0].p.hit>0 && stage.fx.length>0")
        step(page, .4)
        assert page.evaluate("stage.actors.length===0")
        if i == 3:
            assert page.evaluate("stage.location(1,3,0).x!==stage.location(1,3,1).x")
        if i == 2:
            for lives in [2, 1, 0]:
                x, y, _ = setup_actor(page, "ted")
                page.mouse.click(x, y)
                assert page.evaluate("game.round.lives") == lives
        else:
            step(page, 8)
            assert page.evaluate("game.round.eventIndex>=1")
            step(page, 65)
        assert page.evaluate("game.phase==='finish'")
        step(page, 1)
        assert page.evaluate("stage.actors.every(b=>b.p.height===0)")
        step(page, 1.1)
        assert page.evaluate("game.phase==='result'")
        assert page.evaluate("stage.actors.length===0")
        assert page.locator(".stats span").count() == 6
        if i == 6:
            seed = page.evaluate("game.seed")
            begin(page, "#again")
            assert page.evaluate("[game.player,game.round.seed]") == [2, seed]
            step(page, 55)
            step(page, 2)
            assert "Spieler 1 gewinnt" in page.locator("#panelBody").inner_text()
        if i == 0:
            page.fill("#initials", "abc")
            page.click("#entry button")
            assert page.evaluate("results()[0].name") == "ABC"
            shot(page, "result")
        page.click("#home")
        step(page)
    page.reload()
    page.wait_for_function("!document.querySelector('#start').disabled")
    step(page)
    page.click("#scores")
    assert "ABC" in page.locator("#ranking").inner_text()
    page.select_option("#byMode", "1")
    assert "ABC" not in page.locator("#ranking").inner_text()
    page.click("#return")


def check_hits(page):
    begin(page)
    assert page.evaluate("new Set(Object.values(Lines).flat()).size>=60")
    for key in range(7):
        page.evaluate("""key=>{
          const r=game.round;r.seed=key;r.bonusIndex=0;r.power=-1;
          r.grant();cues()
        }""", key)
        step(page, .04)
        assert page.evaluate("game.round.power") == (-1 if key == 5 else key)
    page.evaluate("game.round.power=-1")
    # An opaque torso lies behind this lip. With the real mask it cannot be hit.
    x, y, rim = setup_actor(page, age=.7)
    assert page.evaluate("""()=>{
      const b=stage.actors[0];
      return !stage.pick(b.x,b.y+30*b.size) && stage.pick(b.x,b.y-42*b.size)===b.a
    }""")
    x, y, _ = setup_actor(page, age=-.3)
    page.mouse.click(x, y)
    assert page.evaluate("game.round.score===0 && stage.actors.length===0")
    x, y, _ = setup_actor(page, "lara", trick=True)
    page.mouse.click(x, y)
    assert page.evaluate("game.round.score===0 && stage.actors[0].p.shield")
    step(page, .32)
    page.mouse.click(x, y)
    assert page.evaluate("game.round.score") == 150
    for kind in ["martin", "diana", "lara", "ted"]:
        for act in range(16):
            setup_actor(page, kind, act=act)
            assert page.evaluate("stage.actors.length===1")
    x, y, _ = setup_actor(page, "ted")
    page.mouse.click(x, y)
    assert page.evaluate("[game.round.score,game.round.combo]") == [-250, 0]
    page.click("#pause")
    before = page.evaluate("game.round.remaining")
    step(page, 5)
    assert page.evaluate("game.round.remaining") == before
    page.click("#resume")
    step(page, .1)
    assert page.evaluate("game.round.remaining") < before
    frozen = page.evaluate("[game.now, game.round.time, game.round.score, game.round.attempts]")
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    page.keyboard.press("5")
    step(page, 2)
    assert page.evaluate("game.phase") == "paused"
    assert page.evaluate("[game.now, game.round.time, game.round.score, game.round.attempts]") == frozen
    page.keyboard.press("p")
    step(page, .1)
    assert page.evaluate("game.phase === 'play' && game.round.score === -250")
    page.keyboard.press("p")
    page.click("#leave")
    step(page)
    page.click("#options")
    page.locator("#mute").check()
    page.click("#return")
    assert page.evaluate("settings.mute && sound.ctx.state==='running'")
    page.click("#audio")
    begin(page, "#duel")
    assert page.evaluate("game.mode===6 && game.player===1")
    step(page, 36)
    assert page.locator(".clock").evaluate("e=>e.classList.contains('urgent')")


def observe_hammer(page):
    # Measure the red face in the actual drawImage transform, independently of Stage.cursor.
    page.evaluate("""() => {
        window.faces = [];
        window.sounds = [];
        const c = stage.c, draw = c.drawImage, play = sound.play;
        sound.play = function(type, kind, ...args) {
            if (['miss', 'hit', 'spawn', 'finish'].includes(type)) sounds.push([type, kind]);
            return play.call(this, type, kind, ...args);
        };
        stage.canvas.addEventListener('pointerdown', e => {
            const box = stage.canvas.getBoundingClientRect();
            window.pointer = [(e.clientX-box.left)*1000/box.width, (e.clientY-box.top)*stage.h/box.height];
        }, true);
        c.drawImage = function(image, ...args) {
            draw.call(this, image, ...args);
            if (image !== stage.images.hammer) return;
            const [x,y,w,h] = args, m = this.getTransform();
            const p = m.transformPoint({x:x+w*42/512, y:y+h*122/542});
            const [r,g,b] = this.getImageData(Math.floor(p.x),Math.floor(p.y),1,1).data;
            faces.push({x:p.x/stage.scale, y:p.y/stage.scale, size:w, red:r>g+50 && r>b+50,
                        flip:m.a*m.d < m.b*m.c});
        };
    }""")


def hammer_frame(page, dt):
    return page.evaluate("""dt => {
        faces.length = 0;
        window.drawNext(previous + dt * 1000);
        return faces;
    }""", dt)


def distance(face, point):
    return math.dist((face["x"], face["y"]), point)


def check_hammer(browser):
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    monitor(page)
    controlled(page)
    begin(page)
    observe_hammer(page)
    errors = []
    heights = set()
    for fps, w, h in [(30, 1024, 768), (60, 1366, 768), (120, 768, 1024)]:
        page.set_viewport_size({"width": w, "height": h})
        page.wait_for_timeout(100)
        heights.add(page.evaluate("Math.round(stage.h)"))
        for slot, power in [(0, -1), (8, 1)]:
            page.evaluate("""power => {
                const r=game.round;
                r.charge=0; r.power=power; r.powerEnd=r.elapsed+6;
                sounds.length=0;
            }""", power)
            x, y, _ = setup_actor(page, slot=slot)
            page.mouse.move(x, y)
            before = hammer_frame(page, .28)[-1]
            if fps == 60:
                shot(page, f"hammer-{slot}-before")
            page.mouse.click(x, y)
            aim = page.evaluate("pointer")
            assert distance(before, aim) > 10
            assert page.evaluate("""() => {
                const s=stage.swings.at(-1);
                return s.id===game.round.holes[s.i].id && s.method==='mouse' &&
                  s.result==='hit' && s.time===game.round.time && s.now===game.now;
            }""")
            box = page.locator("#deck").bounding_box()
            page.mouse.move(box["x"] + box["width"] / 2, y)
            assert abs(page.evaluate("stage.aim.x") - 500) < 2
            for frame in range(int(.042 * fps) + 1):
                [face] = hammer_frame(page, 1 / fps)
                assert face["red"] and face["flip"] == (slot == 8), face
                errors.append(distance(face, aim))
                if frame == 0 and fps == 60:
                    shot(page, f"hammer-{slot}-contact")
            assert page.evaluate("sounds") == [["hit", "martin"]]
            [up] = hammer_frame(page, .10 - frame / fps)
            assert up["y"] < aim[1] - 10 and distance(up, aim) > 20
            assert (up["x"] < aim[0]) == (slot == 8)
            if fps == 60:
                shot(page, f"hammer-{slot}-rebound")
            hammer_frame(page, .2)
    assert len(heights) > 1 and max(errors) <= 2, (heights, errors)
    print(f"30/60/120 Hz, {len(errors)} Kontaktbilder, max. Ankerfehler {max(errors):.5f}")
    check_sequences(page)
    page.close()


def check_sequences(page):
    # One switch of hammer between two strikes 50 ms apart, with the first mark still visible.
    setup_actor(page, slot=0)
    page.evaluate("""() => {
        const r=game.round;
        r.seed=1; r.bonusIndex=0; r.power=-1; r.charge=5;
        sounds.length=0; stage.fx.length=0;
        r.holes[8]={...r.holes[0],kind:'diana',id:++r.serial,i:8};
    }""")
    step(page)
    page.keyboard.press("7")
    [first] = hammer_frame(page, .016)
    hammer_frame(page, .034)
    page.keyboard.press("3")
    page.keyboard.press("3")
    [second] = hammer_frame(page, .016)
    assert abs(second["size"] / first["size"] - 1.45) < .001
    assert page.evaluate("sounds") == [["hit", "martin"], ["hit", "diana"]]
    assert page.evaluate("""() => stage.fx.length===2 && stage.swings.length===2 &&
        stage.actors.every(b=>b.p.hit>=0) && stage.swings.every(s=>s.method==='keyboard')""")
    marks = page.evaluate("stage.fx.map(f=>[f.x,f.y])")
    assert distance(first, marks[0]) <= 2 and distance(second, marks[1]) <= 2
    # Two contacts before a single paint must both appear without a delayed replay.
    step(page, .5)
    setup_actor(page, slot=0)
    page.evaluate("""() => {
        const r=game.round;
        r.power=-1; sounds.length=0;
        r.holes[2]={...r.holes[0],id:++r.serial,i:2};
    }""")
    step(page)
    page.keyboard.press("7")
    page.keyboard.press("9")
    pair = hammer_frame(page, .08)
    assert len(pair) == 2 and pair[0]["x"] < 300 and pair[1]["x"] > 700
    assert len(hammer_frame(page, .06)) == 1
    assert page.evaluate("sounds") == [["hit", "martin"]] * 2
    for power, slots in [(0, [0, 1]), (1, [0, 1, 6])]:
        step(page, .5)
        setup_actor(page, slot=0)
        page.evaluate("""power => {
            const r=game.round;
            r.power=power; r.powerEnd=r.elapsed+6; r.charge=5; sounds.length=0;
            for(let i=1;i<9;i++) r.holes[i]={...r.holes[0],id:++r.serial,i,
                kind:i===3?'ted':i===4?'lara':'martin', trick:i===4};
        }""", power)
        step(page)
        page.keyboard.press("7")
        faces = hammer_frame(page, 1/60)
        assert page.evaluate("game.round.holes.filter(a=>a.hit!=null).map(a=>a.i)") == slots
        assert page.evaluate("sounds") == [["hit", "martin"]] * len(slots)
        marks = page.evaluate("stage.fx.map(f=>[f.x,f.y])")
        assert len(marks) == len(slots)
        assert len(faces) == (2 if power == 0 else 1)
        assert all(distance(face, mark) <= 2 for face, mark in zip(faces, marks))
        assert abs(marks[-1][0] - (500 if power == 0 else 211)) < 2
        shot(page, f"multiple-{power}")
    step(page, .5)
    x, y, rim = setup_actor(page, "lara", trick=True)
    page.evaluate("sounds.length=0")
    page.mouse.click(x, rim)
    page.mouse.click(x, y)
    step(page, .035)
    assert page.evaluate("stage.actors[0].p.block>0 && game.round.holes[4].hit===null")
    setup_actor(page, age=-.1)
    page.keyboard.press("5")
    page.keyboard.press("7")
    results = page.evaluate("stage.fx.map(f=>f.text)")
    assert results == ["RAND", "BLOCK!", "ZU TIEF", "DANEBEN"], results
    assert page.evaluate("sounds") == [["miss", k] for k in ("rim", "shield", "early", "empty")]
    step(page, 1/60)
    step(page, .5)
    # Keyboard requires a visible pixel at half height. Slow motion only affects the actor.
    setup_actor(page, age=.079, act=2)
    page.evaluate("""() => {
        const r=game.round; r.power=2; r.powerEnd=r.elapsed+5; r.charge=0;
        sounds.length=0;
    }""")
    page.keyboard.press("5")
    assert page.evaluate("sounds") == [["miss", "early"]]
    step(page, 1/120)
    page.keyboard.press("5")
    assert page.evaluate("""() => {
        const s=stage.swings.at(-1), a=game.round.holes[4];
        return a.atHit>=.5 && a.atHit<.55 && stage.pick(s.x,s.y)===a;
    }""")
    contact = hammer_frame(page, 1/60)[-1]
    [up] = hammer_frame(page, .10)
    assert up["y"] < contact["y"] - 10
    assert page.evaluate("Math.abs(stage.actors[0].p.hit - .54*14/120) < .0001")
    step(page, .5)
    # A final input counts before the round advances. The closing frame must paint it once.
    x, y, _ = setup_actor(page)
    previous_score = page.evaluate("""() => {
        const r=game.round;
        r.charge=0; r.power=2; r.powerEnd=r.elapsed+5; r.remaining=1/120;
        sounds.length=0; return r.score;
    }""")
    page.mouse.click(x, y)
    [last] = hammer_frame(page, 1/30)
    assert distance(last, page.evaluate("pointer")) <= 2
    assert page.evaluate("game.phase") == "finish"
    page.mouse.click(x, y)
    step(page, 2)
    assert page.evaluate("[game.phase, game.round.score, stage.swings.length]") == [
        "result", previous_score + 100, 0]
    assert page.evaluate("sounds") == [["hit", "martin"], ["finish", None]]


def play_round(page, mode, keys, second=False):
    # Native inputs and real spawns. Sample the entire plan, including delayed and unhit actors.
    begin(page, "#again" if second else "#start")
    page.evaluate("window.plan = new Map()")
    penalty = False
    for _ in range(650):
        shot_data = page.evaluate("""([second, penalty]) => {
            const r = game.round;
            for (const a of r.holes) if (a && r.mode === 6)
                plan.set(a.id, [a.i, a.kind, a.born, a.until, a.act, a.trick]);
            if (game.phase !== 'play') return 'done';
            // Survive the opening, then let three regular targets escape.
            if (r.mode === 2 && r.elapsed >= 15) return null;
            for (const b of stage.actors) {
                const {a, p, x} = b;
                if (p.height < .9 || p.shield || a.hit != null || a.kind === 'ted') continue;
                const wrong = r.mode === 3 && !['martin', 'gold'].includes(a.kind);
                if ((wrong && penalty) || (second && a.id % 2)) continue;
                const y = b.y - 45 * b.size * b.body;
                if (second && stage.pick(x, y) !== a) continue;
                const box = stage.canvas.getBoundingClientRect();
                return [a.i, box.x + x * box.width / 1000, box.y + y * box.height / stage.h,
                        wrong, r.score];
            }
        }""", [second, penalty])
        if shot_data == "done":
            break
        if shot_data:
            slot, x, y, wrong, score = shot_data
            if second:
                page.mouse.click(x, y)
            else:
                # Playwright's US keyboard layout emits the numpad digit with Shift.
                key = "789456123"[slot]
                page.keyboard.press("Shift+Numpad" + key)
                keys.add(key)
            assert page.evaluate("i => game.round.holes[i].hit !== null", slot), (mode, slot)
            if wrong:
                assert page.evaluate("game.round.score") == score - 150
                penalty = True
        step(page, .26 if second else .16)
    assert page.evaluate("game.phase === 'finish' && game.round.over && !game.round.counts.ted")
    elapsed, score, hits = page.evaluate("[game.round.elapsed, game.round.score, game.round.success]")
    assert hits >= 8 and score > 0, (mode, elapsed, hits)
    if mode == 2:
        assert 15 < elapsed < 25 and page.evaluate("game.round.lives === 0")
    elif mode == 6:
        assert abs(elapsed - 45) < 1e-6
        assert page.evaluate("plan.size === game.round.serial && plan.size > 50")
    else:
        assert elapsed >= (20 if mode == 1 else 60) - 1e-6
        assert mode != 3 or penalty
    step(page, 2)
    assert page.evaluate("game.phase") == "result"
    assert page.locator(".total").inner_text() == f"{score} Punkte"
    return score, page.evaluate("Array.from(plan).sort(([a], [b]) => a - b)")


def full_rounds(browser):
    page = browser.new_page(reduced_motion="reduce")
    monitor(page)
    controlled(page)
    assert page.evaluate("settings.quiet && $('machine').classList.contains('quiet')")
    page.click("#options")
    page.check("#mute")
    page.uncheck("#comments")
    page.uncheck("#ambient")
    page.press("#volume", "Home")
    page.press("#volume", "ArrowRight")
    page.click("#return")
    page.wait_for_function("sound.volume.gain.value < .001")
    page.evaluate("""() => {
        localStorage.setItem('hau-den-martin.scores.6.6', JSON.stringify([{name:'ALT',score:1}]));
        // Fix only the starting seed. Both players still use the regular game and its own generator.
        crypto.getRandomValues = array => array.fill(35);
    }""")
    keys = set()
    for arena in range(8):
        mode = arena % 7
        for selector, number in [("#arena", arena), ("#mode", mode)]:
            page.click(selector)
            page.click(f'[data-choice="{number}"]')
        assert page.evaluate("[game.arena, game.mode]") == [arena, mode]
        score, plan = play_round(page, mode, keys)
        if mode == 6:
            page.fill("#initials", "ONE")
            page.click("#entry button")
            score2, plan2 = play_round(page, mode, keys, second=True)
            assert page.evaluate("[game.first, game.player, game.round.seed]") == [score, 2, 35]
            assert plan == plan2 and score > score2
            assert "Spieler 1 gewinnt" in page.locator("#panelBody").inner_text()
            page.fill("#initials", "TWO")
            page.click("#entry button")
            expected = [{"name": "ONE", "score": score}, {"name": "TWO", "score": score2},
                        {"name": "ALT", "score": 1}]
        page.click("#home")
    assert keys == set("123456789")
    page.emulate_media(reduced_motion="no-preference")
    ready(page)
    assert page.evaluate("results(6, 6)") == expected
    assert page.evaluate("[settings.mute, settings.volume, settings.comments, settings.ambient, settings.quiet]") == [
        True, 1, False, False, True]
    page.close()


def no_storage(browser):
    page = browser.new_page()
    monitor(page)
    page.add_init_script("""Object.defineProperty(window, "localStorage", {
        get(){throw new Error('blocked')}
    })""")
    controlled(page)
    begin(page)
    x, y, _ = setup_actor(page, "gold")
    page.mouse.click(x, y)
    step(page, 61)
    step(page, 2)
    page.fill("#initials", "XYZ")
    page.click("#entry button")
    page.click("#home")
    page.click("#scores")
    assert "XYZ" in page.locator("#ranking").inner_text()
    page.close()


def local_file(browser):
    page = browser.new_page()
    monitor(page)
    controlled(page, local=True)
    begin(page)
    for kind in ["martin", "diana", "lara", "ted"]:
        x, y, rim = setup_actor(page, kind)
        page.mouse.click(x, rim)
        assert page.evaluate("game.round.holes[4].hit===null")
        page.mouse.click(x, y)
        assert page.evaluate("game.round.holes[4].hit!==null")
    assert page.evaluate("game.round.score") == 50
    page.close()


def phone(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True,
                            device_scale_factor=2, has_touch=True)
    monitor(page)
    controlled(page)
    observe_hammer(page)
    for w, h in [(390, 844), (844, 390), (320, 568), (360, 800)]:
        page.set_viewport_size({"width": w, "height": h})
        page.wait_for_timeout(100)
        step(page, .2)
        check_layout(page, w, h)
        page.tap("#start")
        step(page, 3)
        step(page, .4)
        x, y, rim = setup_actor(page, "diana")
        page.touchscreen.tap(x, rim)
        assert page.evaluate("game.round.score===0")
        page.touchscreen.tap(x, y)
        page.touchscreen.tap(x, y)
        assert page.evaluate("game.round.score===200 && game.round.counts.diana===1")
        contact = hammer_frame(page, 1/60)[-1]
        aim = page.evaluate("pointer")
        assert contact["red"] and distance(contact, aim) <= 2
        assert page.evaluate("stage.swings.at(-1).method") == "touch"
        [up] = hammer_frame(page, .085)
        assert abs(up["x"] - aim[0]) > 45 and up["y"] < aim[1]
        shot(page, f"touch-{w}")
        if w == 390:
            # A second thumb may land before the first one lifts.
            step(page, .5)
            x1, y1, _ = setup_actor(page, slot=0)
            x2 = page.evaluate("""() => {
                const r=game.round;
                r.holes[2]={...r.holes[0],id:++r.serial,i:2};
                const b=stage.canvas.getBoundingClientRect();
                return b.left + b.width * .745;
            }""")
            step(page)
            fingers = [{"x": x1, "y": y1, "id": 1}, {"x": x2, "y": y1, "id": 2}]
            cdp = page.context.new_cdp_session(page)
            for count in [1, 2, 0]:
                cdp.send("Input.dispatchTouchEvent", {
                    "type": "touchStart" if count else "touchEnd", "touchPoints": fingers[:count]})
            cdp.detach()
            assert page.evaluate("game.round.counts.martin") == 2
            assert len(hammer_frame(page, 1/60)) == 2
        page.tap("#pause")
        page.tap("#leave")
    page.close()


def check_layout(page, w, h):
    assert page.evaluate("""()=>{
      const box=id=>document.querySelector(id).getBoundingClientRect();
      return document.documentElement.scrollWidth<=innerWidth &&
        box('.clock').bottom<=box('#meters').top+1 &&
        box('#meters').bottom<=box('#field').top+1 &&
        [...document.querySelectorAll('.key,#slot,#meters')].every(el=>{
          const b=el.getBoundingClientRect();
          return b.bottom<=innerHeight+1 && b.top>=0 && el.scrollWidth<=el.clientWidth+1;
        })
    }"""), (w, h)
    shot(page, f"menu-{w}")


def real_time(browser):
    page = browser.new_page()
    monitor(page)
    page.goto(base)
    page.keyboard.press("/")
    page.fill("#search-input", "Hau den Martin")
    card = page.locator('.projects [data-category=arcade][data-game=hau-den-martin]')
    card.locator("img").evaluate("img=>img.decode()")
    card.locator("a").click()
    page.wait_for_url("**/hau-den-martin/index.html")
    page.wait_for_function("stage.actors.length===4")
    for w, h in [(1920, 1080), (1366, 768), (1024, 768), (768, 1024), (600, 800)]:
        page.set_viewport_size({"width": w, "height": h})
        page.wait_for_timeout(150)
        check_layout(page, w, h)
    page.set_viewport_size({"width": 1366, "height": 768})
    page.click("#start")
    page.wait_for_function("game.phase==='play' && stage.actors.some(b=>b.p.height>.9 && !b.p.shield)")
    x, y = page.evaluate("""()=>{
      const b=stage.actors.find(b=>b.p.height>.9&&!b.p.shield),box=stage.canvas.getBoundingClientRect();
      return [box.x+b.x*box.width/1000,box.y+(b.y-46)*box.width/1000];
    }""")
    page.mouse.click(x, y)
    assert page.evaluate("game.round.score!==0")
    values = page.evaluate("""()=>new Promise(resolve=>{
      const frames=[];
      function read(t){frames.push(t);if(frames.length<91)requestAnimationFrame(read);
        else resolve(frames.slice(1).map((v,i)=>v-frames[i]))}
      requestAnimationFrame(read);
    })""")
    print(f"Chrome 1366x768, 90 frames: {1000/statistics.mean(values):.1f} fps, "
          f"median {statistics.median(values):.1f} ms, p95 {sorted(values)[85]:.1f} ms")
    shot(page, "game")
    page.close()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 0), Site)
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/spasswebsite/"
    errors = []
    with sync_playwright() as api:
        browser = api.chromium.launch(channel="chrome")
        print("Chrome", browser.version)
        real_time(browser)
        page = browser.new_page(viewport={"width": 1366, "height": 768})
        monitor(page)
        controlled(page)
        check_modes(page)
        check_hits(page)
        page.close()
        check_hammer(browser)
        full_rounds(browser)
        phone(browser)
        no_storage(browser)
        local_file(browser)
        browser.close()
    server.shutdown()
    assert not errors, errors
    print("OK: Katalog, HTTP, file://, 9 Layouts, Maus, Touch, Masken, Modi, Arenen, Duell, Rekorde, Animationen, Pause, Ton.")
