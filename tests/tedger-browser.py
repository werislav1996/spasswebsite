"""Chrome/Playwright integration and frame sample. Run from the repository root."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("TEDGER_SHOTS")


class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def capture(page, name):
    if SHOTS:
        page.screenshot(path=Path(SHOTS) / (name + ".jpg"), quality=91)


def click(page, action):
    scope = page.locator("#card") if page.locator("#veil").is_visible() else page
    scope.locator('[data-do="' + action + '"]:visible').first.click()


def inspect(page):
    # Observe actual runs and renderer counters without a test interface in shipped code.
    page.add_init_script("""{
      let factory;
      Object.defineProperty(window, 'TedScene', {
        set(fn){factory=canvas=>window.view=fn(canvas)},get(){return factory}
      });
    }""")
    page.goto(base)
    page.wait_for_function("window.view && view.renderer.info.render.frame>0")
    page.evaluate("""() => {
      const original=TedEngine.create;
      TedEngine.create=(...args)=>window.state=original(...args);
      localStorage.setItem('test-unrelated-save','kept');
      return document.fonts.ready;
    }""")


def test_menu(page):
    for w, h in [(1440, 900), (1366, 768), (1024, 768), (768, 1024),
                 (390, 844), (320, 568), (844, 390)]:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_timeout(170)
        assert page.evaluate("""() => [...document.querySelectorAll('#home button,#home a,#home h1')].every(b=>{
            const r=b.getBoundingClientRect();
            return r.x>=-1&&r.y>=-1&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&
                (b.tagName==='H1'||b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
                && b.scrollWidth<=b.clientWidth+2
        })"""), (w, h)
        capture(page, "menu-" + str(w))
    page.set_viewport_size(dict(width=1280, height=720))
    for tab in ["records", "hats", "help", "settings"]:
        click(page, tab)
        assert page.locator("#card").is_visible()
        page.keyboard.press("Escape")
    click(page, "campaign")
    for w in range(8):
        assert page.locator(".level").count() == 5
        assert page.locator(".level").first.get_attribute("data-do") == "level" + str(w * 5)
        click(page, "next")
    click(page, "level0")
    page.wait_for_timeout(340)
    capture(page, "game-1280")
    page.keyboard.press("a")
    page.keyboard.press("ArrowRight")
    page.wait_for_function("state.dir==='right' && !state.jump && state.x===0")
    page.keyboard.press("p")
    tick = page.evaluate("state.ticks")
    page.wait_for_timeout(240)
    assert page.evaluate("state.ticks") == tick
    click(page, "resume")
    page.wait_for_function("state.ticks>" + str(tick))
    page.keyboard.press("r")
    page.wait_for_function("state.ticks<55 && state.dir==='up'")
    # Frame pacing on the actual browser, including the game loop and WebGL.
    print("Chrome 1280x720", page.evaluate("""async () => {
      const frames=[];
      for(let i=0;i<42;i++)frames.push(await new Promise(requestAnimationFrame));
      const gl=view.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {fps:Math.round(41000/(frames.at(-1)-frames[0])),calls:view.renderer.info.render.calls,
        triangles:view.renderer.info.render.triangles, GPU:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'-'};
    }"""))
    page.keyboard.press("Escape")
    click(page, "home")
    for mode in ["classic", "endless", "daily"]:
        click(page, mode)
        if mode == "classic":
            assert page.locator("#life").inner_text() == "9"
        if mode == "daily":
            seed = page.evaluate("state.level.seed")
            page.keyboard.press("r")
            assert page.evaluate("state.level.seed") == seed
        page.keyboard.press("Escape")
        click(page, "home")
    assert page.evaluate("localStorage.getItem('test-unrelated-save')") == "kept"
    assert page.evaluate("Object.keys(JSON.parse(localStorage['tedger.v1']).days).length") == 1


def toggle_settings(page, *options, back="resume"):
    click(page, "pause")
    click(page, "settings")
    for option in options:
        click(page, "set-" + option)
    click(page, "pause")
    click(page, back)


def mobile(page, browser):
    inspect(page)
    click(page, "campaign")
    click(page, "level0")
    assert page.locator("#pad").is_visible()
    toggle_settings(page, "pad")
    assert not page.locator("#pad").is_visible()
    toggle_settings(page, "pad")
    client = browser.new_cdp_session(page)
    for w, h in [(390, 844), (844, 390)]:
        page.set_viewport_size(dict(width=w, height=h))
        page.keyboard.press("ArrowRight")
        page.wait_for_function("state.x===1 && !state.jump")
        page.keyboard.press("a")
        page.wait_for_function("state.x===0 && !state.jump")
        page.locator('[data-dir="left"]').tap()
        page.wait_for_function("state.x===-1 && !state.jump")
        for event, x in [("touchStart", 105), ("touchMove", 192), ("touchEnd", None)]:
            points = [] if x is None else [dict(x=x, y=h//2)]
            client.send("Input.dispatchTouchEvent", dict(type=event, touchPoints=points))
        page.wait_for_function("state.x===0 && !state.jump")
        capture(page, "game-" + str(w))
        toggle_settings(page, "hold")
        button = page.locator('[data-dir="right"]').bounding_box()
        point = dict(x=button["x"]+button["width"]/2, y=button["y"]+button["height"]/2)
        client.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[point]))
        page.wait_for_function("state.x===4 && !state.jump")
        client.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[]))
        page.keyboard.press("a")
        page.wait_for_function("state.x===3 && !state.jump && state.idle>30")
        toggle_settings(page, "hold", back="retry")
    toggle_settings(page, "pad")
    assert not page.locator("#pad").is_visible()
    page.reload()
    click(page, "classic")
    assert not page.locator("#pad").is_visible()


def timing(page):
    # Only replace the rAF clock. Count real draws, sound events and Web Audio starts.
    page.add_init_script("""{
      const raf=requestAnimationFrame, start=AudioScheduledSourceNode.prototype.start;
      window.requestAnimationFrame=fn=>fn.name==='frame'?(window.simFrame=fn):raf(fn);
      window.sounds=[]; window.tones=0; window.draws=0; window.bells=0;
      AudioScheduledSourceNode.prototype.start=function(...args){tones++;return start.apply(this,args)};
      const schedule=AudioParam.prototype.setValueAtTime;
      AudioParam.prototype.setValueAtTime=function(value,time){
        if(value===930)bells++;
        return schedule.call(this,value,time);
      };
      let scene, sound;
      Object.defineProperty(window,'TedScene',{
        set(fn){scene=canvas=>{
          const view=fn(canvas),draw=view.draw;
          view.draw=(...args)=>{
            window.relief=args[2].relief;
            if(!window.fast){draws++;draw(...args)}
          };
          return view;
        }},get(){return scene}
      });
      Object.defineProperty(window,'TedSound',{
        set(fn){sound=()=>{
          const audio=fn(),play=audio.play;
          audio.play=key=>{
            const before=tones;
            play(key);
            sounds.push([key,window.state?.ticks,tones-before]);
          };
          return audio;
        }},get(){return sound}
      });
    }""")
    page.goto(base)
    page.evaluate("""() => {
      const create=TedEngine.create;
      TedEngine.create=(...args)=>window.state=create(...args);
      let now=performance.now();
      simFrame(now);
      window.redraw=()=>simFrame(now);
      window.advance=(n,hz=60)=>{for(let i=0;i<n;i++)simFrame(now+=1000/hz)};
      window.moves=path=>{
        window.fast=true;
        for(const action of path) {
          if(typeof action==='number')advance(action);
          else {
            const key='Arrow'+action[0].toUpperCase()+action.slice(1);
            dispatchEvent(new KeyboardEvent('keydown',{key}));
            dispatchEvent(new KeyboardEvent('keyup',{key}));
            advance(TedEngine.HOP);
          }
        }
        window.fast=false;
      };
      window.keysPlayed=()=>sounds.map(([key])=>key);
    }""")
    click(page, "campaign")
    click(page, "level2")
    for hz in [30, 60, 120]:
        page.keyboard.press("r")
        page.evaluate("draws=0; sounds.length=0")
        for key in ["a", "ArrowRight", "ArrowLeft"]:
            page.keyboard.press(key)
        page.evaluate("hz=>advance(16*hz/60,hz)", hz)
        assert page.evaluate("state.ticks===16 && state.jump.age===1 && state.dir==='right'")
        page.evaluate("hz=>advance(44*hz/60,hz)", hz)
        assert page.evaluate("[state.ticks,state.x,state.jump,draws]") == [60, 0, None, hz]
        assert page.evaluate("sounds.filter(([key])=>key==='land').map(([,tick])=>tick)") == [15, 30]
        assert page.evaluate("keysPlayed().join()==='hop,land,hop,land' && sounds.every(s=>s[2]>0)")
    toggle_settings(page, "hold", "sound")
    page.evaluate("tones=0")
    page.keyboard.down("a")
    page.evaluate("advance(20)")
    page.keyboard.up("a")
    page.evaluate("advance(30)")
    assert page.evaluate("state.x===-2 && !state.jump && tones===0")
    page.keyboard.down("d")
    page.evaluate("advance(5);dispatchEvent(new Event('blur'))")
    frozen = page.evaluate("[state.ticks,state.t,state.x,state.jump.age]")
    page.evaluate("advance(30)")
    assert frozen == page.evaluate("[state.ticks,state.t,state.x,state.jump.age]")
    click(page, "resume")
    page.evaluate("advance(35)")
    page.keyboard.up("d")
    assert page.evaluate("state.x===-1 && !state.jump && tones===0")
    client = page.context.new_cdp_session(page)
    box = page.locator('[data-dir="left"]').bounding_box()
    point = dict(x=box["x"]+box["width"]/2, y=box["y"]+box["height"]/2)
    client.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[point]))
    page.evaluate("advance(18)")
    client.send("Input.dispatchTouchEvent", dict(type="touchCancel", touchPoints=[]))
    page.evaluate("advance(31)")
    assert page.evaluate("state.x===-3 && !state.jump && tones===0")
    # A released alias or cancelled touch must not release a keyboard key.
    for other in ["ArrowLeft", "touch"]:
        page.keyboard.press("r")
        page.keyboard.down("a")
        page.evaluate("advance(1)")
        if other == "touch":
            client.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[point]))
            client.send("Input.dispatchTouchEvent", dict(type="touchCancel", touchPoints=[]))
        else:
            page.keyboard.press(other)
        page.evaluate("advance(44)")
        page.keyboard.up("a")
        page.evaluate("advance(15)")
        assert page.evaluate("state.x===-3 && !state.jump && tones===0"), other
    toggle_settings(page, "hold", "sound", back="retry")
    print("30/60/120 Hz controlled rAF, buffered hop, hold, touch cancel, blur, resume and mute passed.")


def tasks(page):
    def intro(name):
        page.wait_for_function("world.width===innerWidth && world.height===innerHeight")
        page.evaluate("redraw()")
        assert name in page.locator("#message .task").inner_text()
        assert page.locator("#message").evaluate("""el=>{
          const b=el.getBoundingClientRect();
          return b.top>=document.querySelector('#hud').getBoundingClientRect().bottom &&
            b.bottom<=innerHeight/2 && b.left>=0 && b.right<=innerWidth && el.scrollWidth<=el.clientWidth+1;
        }""")

    # Collect a ring on row 2 and miss the boat on row 6 using ordinary inputs.
    save_keys = "Object.keys(JSON.parse(localStorage['tedger.v1'])).sort()"
    before = page.evaluate(save_keys)
    page.evaluate("""sounds.length=0; moves(['up','up','right','left','left','left','left',
        'up','up','up','up',10])""")
    assert page.evaluate("state.row===6 && !state.reason && TedEngine.support(state).kind==='ring'")
    assert page.evaluate("keysPlayed().filter(k=>['water','splash','wood'].includes(k))") == ["splash"]
    page.evaluate("state.until[4]=state.ticks+1;advance(1)")
    assert page.evaluate("state.reason==='water' && keysPlayed().at(-1)==='loss'")
    assert page.evaluate("keysPlayed().filter(k=>['water','splash'].includes(k))") == ["splash"]
    for delay, label, bonus in [(110, "Erfüllt", 2), (95, "Verpasst", 1)]:
        page.keyboard.press("r")
        page.set_viewport_size(dict(width=390, height=844))
        intro("Eine Schnurrhaarbreite")
        capture(page, "truck-start")
        page.evaluate("""n=>{moves(['up','up','left','left','left','up','up','up','right','up','up','up',n]);
            sounds.length=0;moves(['up','up'])}""", delay)
        assert not page.locator("#message .task").count()
        assert page.evaluate("keysPlayed().filter(k=>['shield','near'].includes(k))") == [
            "near" if bonus == 2 else "shield"]
        assert page.locator("#toast").is_visible() == (bonus == 2)
        assert page.evaluate("relief>0") == (bonus == 2)
        if bonus == 2:
            assert page.locator("#toast").inner_text() == "Knapp vorbei! +50"
        page.evaluate("moves(['up','right','right','right','right']);advance(62)")
        assert page.evaluate("state.win")
        assert label in page.locator("#card .task").inner_text()
        assert f"Beinaheunfälle × {bonus}" in page.locator("#card").inner_text()
        assert f"+{bonus * 50}" in page.locator("#card").inner_text()
        capture(page, "truck-result-" + str(delay))
    click(page, "campaign")
    for _ in range(3):
        click(page, "next")
    page.set_viewport_size(dict(width=844, height=390))
    click(page, "level16")
    intro("Trockene Pfoten")
    capture(page, "logs-start")
    page.evaluate("sounds.length=0; moves(TedEngine.route(state.level,0,true).path);advance(62)")
    assert page.evaluate("state.win && state.fish===3")
    assert "Erfüllt" in page.locator("#card .task").inner_text()
    assert page.locator('#card [data-do="advance"]').evaluate("""el=>
        el.getBoundingClientRect().bottom<=document.querySelector('#card').getBoundingClientRect().bottom""")
    capture(page, "logs-result")
    assert page.evaluate("sounds.filter(([k,t])=>k==='wood'&&[51,207].includes(t)).map(s=>s[1])") == [51, 207]
    click(page, "retry")
    page.evaluate("sounds.length=0; moves([80,'up']);advance(45)")
    assert page.evaluate("state.reason==='water' && keysPlayed().join()==='hop,water'")
    assert "Verpasst" in page.locator("#card .task").inner_text()
    assert page.evaluate(save_keys) == before
    # A fresh attempt on the same track must rearm the first train warning.
    click(page, "campaign")
    click(page, "next")
    click(page, "level22")
    for attempt in range(2):
        if attempt:
            page.keyboard.press("r")
        page.evaluate("bells=0;advance(10)")
        assert page.evaluate("bells===1 && state.ticks===10"), attempt
    print("Campaign tasks, shield vs. near, wood, ring and single water loss sound passed.")


def contact_geometry(page):
    # Measure transformed Three.js vertices and the actual deck instance, independently of pose().
    click(page, "sound")
    assert page.evaluate("JSON.parse(localStorage['tedger.v1']).sound===false")
    for width, height in [(1280, 720), (390, 844)]:
        page.set_viewport_size(dict(width=width, height=height))
        page.wait_for_function("view.renderer.getSize(new THREE.Vector2()).x===innerWidth")
        values = page.evaluate("""() => {
          const E=TedEngine, T=THREE, opts={age:0,fear:0,relief:0,hat:0};
          const renderer=view.renderer,render=renderer.render;
          let scene;
          renderer.render=function(world,camera){scene=world;render.call(this,world,camera)};
          const check=(ok,msg)=>{if(!ok)throw Error(msg)};
          const state=()=>E.create(TedLevels.build('Messung','4',null,0,3,.6,991));
          const results=[],matrix=new T.Matrix4(),tint=new T.Color();
          function instances(color) {
            const found=[];
            for(const mesh of scene.children.filter(m=>m.isInstancedMesh && m.visible)) {
              for(let i=0;i<mesh.count;i++) {
                mesh.getColorAt(i,tint);
                if(tint.getHex()!==color)continue;
                mesh.getMatrixAt(i,matrix);
                found.push(matrix.elements.slice());
              }
            }
            return found;
          }
          try {
            for(const up of [false,true])for(const d of [0,.25,.5,.54,.56]) {
              let worst=0,top;
              for(const x of [-1.315,0,1.315]) {
                const s=state(),r=s.level.rows[1];
                s.row=s.y=s.furthest=1;s.x=x;
                r.phase=up?4.9-d/3:3+d/3;r.offset=-E.travel(r,0);
                view.draw(s,(up?4.9-d/3:3+d/3)+x,opts);
                const deck=scene.getObjectByName('Stamm · Trittfläche');
                top=null;
                for(let i=0;i<deck.count;i++) {
                  deck.getMatrixAt(i,matrix);
                  const m=matrix.elements;
                  if(Math.abs(m[12])<1e-5 && Math.abs(m[14]+1)<1e-5)top=m[13]+m[5]/2;
                }
                check(top!==null && Math.abs(top-(.39-.76*d))<1e-6,'deck '+d);
                check(E.support(s).kind===(d<.55?'platform':'none'),'support '+d);
                if(x===0 && d>0) {
                  const bubbles=instances(0xc8ffff).filter(m=>Math.abs(m[12])<r.len/2 && m[13]>-.065);
                  check(bubbles.length===6,'muted bubble warning '+d);
                }
                if(d>=.55)continue;
                const paws=scene.getObjectsByProperty('name','Ted · Pfote');
                check(paws.length===4,'paw count');
                for(const paw of paws) {
                  const bounds=new T.Box3().setFromObject(paw,true);
                  check(Math.abs(bounds.getCenter(new T.Vector3()).x)<=r.len/2,'paw outside log');
                  worst=Math.max(worst,Math.abs(bounds.min.y-top));
                }
              }
              check(worst<=.03,'paw error '+worst);
              results.push([up?'rising':'diving',d,+top.toFixed(4),d<.55?+worst.toFixed(5):null]);
            }
            // Compare the last riding pose to the first frame of a water loss.
            const rider=state(),log=rider.level.rows[1];
            log.phase=2;log.offset=-E.travel(log,0);rider.row=rider.y=1;
            E.step(rider,null,70);view.draw(rider,rider.t,opts);
            const soles=()=>scene.getObjectsByProperty('name','Ted · Pfote')
              .map(m=>new T.Box3().setFromObject(m,true).min.y);
            const before=soles();
            E.step(rider,null,2);view.draw(rider,rider.t,opts);
            check(rider.reason==='water' && soles().every((y,i)=>Math.abs(y-before[i])<.03),'loss transition');
            // Check eight strokes of the four corners against the eventual contact.
            for(const mode of ['straight','ride','gap','ring']) {
              const s=state(),r=s.level.rows[1];
              const gap=mode==='gap'||mode==='ring';
              r.phase=gap?3:1;r.offset=-E.travel(r,0);s.until[0]=7;
              if(mode==='ride')s.row=s.y=1;
              if(mode==='ring')s.until[4]=60;
              E.step(s,mode==='ride'?'right':'up',3);view.draw(s,s.t,opts);
              const corners=instances(0xfff687).map(m=>new T.Vector3(m[12],m[13],m[14]));
              E.step(s,null,12);
              check(corners.length===(gap?0:8) && !!s.reason===(mode==='gap'),'marker count');
              for(const p of corners) {
                check(Math.abs(p.y-E.support(s).height-.024)<1e-6,'marker elevation');
                check(Math.abs(Math.abs(p.x-s.x)-(Math.abs(p.z+s.row)>.35?.34:.42))<1e-6,'marker offset');
              }
            }
            // The bridge and lift must be level as soon as passage is allowed, in both directions.
            for(const [index,key,color] of [[0,'bridge',0xaa6742],[4,'lift',0x8ba6bc]]) {
              const s=E.create(TedLevels.adventure(index)),r=s.level.rows.find(row=>row.key===key);
              s.row=s.y=r.y;
              for(const phase of [.9,5.1]) {
                s.t=E.mod(phase-r.phase,8);view.draw(s,s.t,opts);
                const deck=instances(color).find(m=>Math.abs(m[12])<.01 && Math.abs(m[14]+r.y)<.01);
                const foot=E.support(s);
                check(foot.kind==='ground' && deck && Math.abs(deck[13]+deck[5]/2-foot.height)<1e-6,key);
              }
            }
            const truck=E.create(TedLevels.campaign(2));
            for(const a of ['up','up','left','left','left','up','up','up','right','up','up','up'])E.step(truck,a);
            E.step(truck,null,95);E.step(truck,'up',7);view.draw(truck,truck.t,opts);
            const carton=scene.getObjectByName('Schutzkarton'),size=carton.scale.y;
            check(carton.visible,'missing shield');
            E.tick(truck);
            const hit=truck.shieldHit;
            E.step(truck,null,2);view.draw(truck,truck.t,opts);
            check(carton.visible && carton.scale.y<size && carton.position.z===-hit.y &&
              carton.position.x===hit.x && truck.y!==hit.y,'carton should fold in place');
            E.step(truck,null,14);view.draw(truck,truck.t,opts);
            check(!carton.visible,'shield not released');
            return results;
          } finally {renderer.render=render}
        }""")
        print("Deck and paws", width, values)
    click(page, "sound")


def render_worlds(page):
    # Render all 40 courses, including hazards beyond the first camera position.
    page.evaluate("""() => {
      window.checkCourse=(i)=>{
        const end=TedLevels.campaign(i).end;
        for(const y of [0,Math.floor(end/2),end]){
          const s=TedEngine.create(TedLevels.campaign(i));
          s.row=s.y=s.furthest=y;s.t=2.6;s.ticks=156;
          view.draw(s,3,{age:0,fear:0,relief:0,hat:i%4,night:false,weather:0});
        }
      };
    }""")
    for i in range(40):
        page.evaluate("i=>checkCourse(i)", i)
    for width, height in [(390, 844), (1680, 720)]:
        page.set_viewport_size(dict(width=width, height=height))
        page.evaluate("""() => {
          for(let i=0;i<24;i++){
            const s=TedEngine.create(TedEngine.generate(105,i));
            s.row=s.y=Math.floor(s.level.end/2);
            view.draw(s,4,{age:0,fear:0,relief:0,hat:1,night:i%2===0,weather:1+i%2});
          }
        }""")
    print("40 courses rendered at start, mid-crossing and goal")


def adventures(page):
    # Step the actual input handlers and loop. Skip drawing only during fast replays.
    page.add_init_script("""{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?(window.simFrame=fn):raf(fn);
      let factory;
      Object.defineProperty(window,'TedScene',{
        set(fn){factory=canvas=>{
          const view=fn(canvas);
          window.renderSample=view.draw;
          view.draw=(...args)=>{if(!window.fast)renderSample(...args)};
          return view;
        }},get(){return factory}
      });
      if(!localStorage.getItem('tedger.v1'))localStorage.setItem('tedger.v1',JSON.stringify({
        marks:[3,2,1],points:[837,621,405],hat:1,best:5302,distance:89,days:{20261201:123},
        hold:false,pad:false,comments:true,sound:false,eco:false,legacy:'kept'
      }));
    }""")
    def boot():
        page.goto(base)
        page.evaluate("""() => {
          const original=TedEngine.create;
          TedEngine.create=(...args)=>window.state=original(...args);
          let now=performance.now();
          simFrame(now);
          window.advance=n=>{now+=.001;for(let i=0;i<n;i++)simFrame(now+=1000/60)};
          window.readSave=()=>JSON.parse(localStorage['tedger.v1']);
          window.playPath=(stop=100,checkIslands=false)=>{
            const visited=new Set();
            const solution=TedEngine.route(state.level,0,true,{from:state});
            if(!solution)throw Error('No route from '+state.row);
            window.fast=true;
            for(const move of solution.path){
              if(typeof move==='number')advance(move);
              else {
                const key='Arrow'+move[0].toUpperCase()+move.slice(1);
                dispatchEvent(new KeyboardEvent('keydown',{key}));
                dispatchEvent(new KeyboardEvent('keyup',{key}));
                advance(TedEngine.HOP);
              }
              const r=state.level.rows[state.row];
              if(checkIslands && r.island && !visited.has(state.row) && !state.jump &&
                  TedEngine.restTarget(r,state.x)===state.x) {
                visited.add(state.row);
                renderSample(state,state.t,{age:0,fear:0,relief:0,hat:1});
                const msg=document.getElementById('message'),box=msg.getBoundingClientRect();
                if(!msg.textContent || box.left<0 || box.right>innerWidth || box.bottom>innerHeight)
                  throw Error('Missing or clipped island hint');
              }
              if(state.checkpoint===stop)break;
            }
            window.fast=false;
            if(stop===100 && !state.win)throw Error('Replay failed at '+state.row+' '+state.reason);
            return visited.size;
          };
          return document.fonts.ready;
        }""")
    boot()
    click(page, "adventure")
    assert page.locator(".pin").count() == 8
    capture(page, "atlas")
    page.set_viewport_size(dict(width=320, height=568))
    click(page, "pin7")
    assert page.locator("#card").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    capture(page, "atlas-mobile")
    click(page, "pin2")
    click(page, "depart")
    page.evaluate("advance(2)")
    capture(page, "lake-mobile")
    page.set_viewport_size(dict(width=1120, height=700))
    page.evaluate("""() => {
      // Held OS auto-repeat must not produce additional inputs.
      dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
      for(let i=0;i<6;i++)dispatchEvent(new KeyboardEvent('keydown',{key:'a',repeat:true}));
      advance(38);
      if(state.x!==-1||state.jump)throw Error('Unwanted extra hop');
      dispatchEvent(new KeyboardEvent('keyup',{key:'a'}));
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'r',bubbles:true}));
      playPath(1);
    }""")
    assert page.evaluate("readSave().trails[2].checkpoint===1 && state.fish===1")
    boot()
    click(page, "adventure")
    click(page, "pin2")
    click(page, "continue")
    assert page.evaluate("state.fish===1 && state.row===state.level.sections[1].start")
    page.evaluate("state.reason='water';advance(45)")
    assert page.evaluate("!state.reason && state.wetUntil>state.ticks && state.checkpoint===1")
    assert page.locator("#life").inner_text() == "4"
    capture(page, "checkpoint")
    page.evaluate("playPath();advance(100)")
    assert page.evaluate("readSave().journeys[2]===3 && readSave().times.adventure2 && !readSave().trails[2]")
    capture(page, "victory")
    click(page, "advance")
    assert page.evaluate("state.level.adventure===3")
    for mode in ["race", "fish"]:
        page.keyboard.press("Escape")
        click(page, "home")
        click(page, mode)
        click(page, "level0")
        page.evaluate("playPath();advance(61)")
        assert page.evaluate(f"readSave().times.{mode}0>0")
        click(page, mode)
        click(page, "long")
        click(page, "pin6")
        click(page, "depart")
        if mode == "race":
            page.evaluate("state.reason='traffic';advance(46)")
            assert page.locator("#timer").inner_text().startswith("0:03")
        else:
            assert page.evaluate("state.level.requireFish && readSave().catches[0]===3")
    assert page.evaluate("""() => {
      const d=readSave();
      return d.best===5302 && d.distance===89 && d.days['20261201']===123 &&
        d.hat===1 && d.sound===false && d.legacy==='kept' && d.points[1]===621 &&
        d.marks.slice(0,3).join()==='3,2,1';
    }""")
    boot()
    click(page, "fish")
    world = 0
    for n, count in [(6, 1), (7, 1), (12, 1), (16, 2), (17, 2), (26, 2), (31, 3)]:
        while world < (n - 1) // 5:
            click(page, "next")
            world += 1
        width, height = [(390, 844), (844, 390), (1120, 700)][n % 3]
        page.set_viewport_size(dict(width=width, height=height))
        click(page, "level" + str(n - 1))
        assert page.evaluate("playPath(100,true)") == count, n
        assert page.locator("#count").inner_text() == "3/3"
        page.evaluate("advance(65)")
        click(page, "fish")
    boot()
    assert page.evaluate("[5,6,11,15,16,25,30].every(i=>readSave().catches[i]===3)")
    print("Seven fish hunts with 12 island stops, HUD and saved catches passed.")
    # Frame each district at its own safe bank with all live models in view.
    page.evaluate("""() => {
      window.sample=(index,section)=>{
        const l=TedLevels.adventure(index),s=TedEngine.create(l),part=l.sections[section];
        s.y=s.row=s.furthest=part.start;s.x=part.x;s.t=2.57;s.ticks=154;s.checkpoint=section;
        renderSample(s,4,{age:0,fear:0,relief:0,hat:0});
      };
      document.getElementById('field').hidden=true;
    }""")
    for i in range(8):
        page.evaluate("i=>{for(let j=0;j<TedLevels.adventures[i][2].length;j++)sample(i,j)}", i)
        if SHOTS:
            page.evaluate("i=>sample(i,[2,2,3,3,2,4,1,7][i])", i)
            capture(page, "district-" + str(i))
    print("Adventure map, 57 districts, saved checkpoint, wet respawn, finish, race, fish and legacy save passed.")


def play_to_win(page):
    # Drive real input handlers. Only the animation clock is stepped manually.
    page.add_init_script("""{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?(window.simFrame=fn):raf(fn);
    }""")
    page.goto(base)
    page.evaluate("""() => {
      let now=performance.now();
      const original=TedEngine.create;
      TedEngine.create=(...args)=>window.state=original(...args);
      const step=window.advance=n=>{for(let j=0;j<n;j++) simFrame(now+=1000/60)};
      simFrame(now);
      document.querySelector('[data-do=campaign]').click();
      document.querySelector('[data-do=level0]').click();
      window.crossLevel=()=>{
        const solution=TedEngine.route(state.level,state.x,true);
        now+=.01;
        for(const move of solution.path){
          if(typeof move==='number') step(move);
          else {
            const key='Arrow'+move[0].toUpperCase()+move.slice(1);
            window.dispatchEvent(new KeyboardEvent('keydown',{key}));
            window.dispatchEvent(new KeyboardEvent('keyup',{key}));
            step(TedEngine.HOP);
          }
        }
      };
      crossLevel();
      step(68);
    }""")
    assert page.evaluate("state.win && state.fish===3")
    assert page.locator("#card .won").count() == 3
    assert page.evaluate("JSON.parse(localStorage['tedger.v1']).marks[0]") == 3
    click(page, "home")
    click(page, "hats")
    click(page, "hat1")
    assert page.evaluate("JSON.parse(localStorage['tedger.v1']).hat") == 1
    click(page, "classic")
    for count in [2, 1, 3]:
        assert page.evaluate("""() => {
          crossLevel();
          if(!state.win) throw Error('Classic crossing failed');
          advance(57);
          return state.level.goals.length;
        }""") == count
    page.evaluate("state.ticks=state.level.limit*60;advance(75)")
    assert page.locator("#life").inner_text() == "8"
    page.keyboard.press("Escape")
    click(page, "home")
    click(page, "endless")
    assert page.evaluate("""() => {
      const first=state.level;
      crossLevel();advance(58);
      return state.level.world!==first.world && JSON.parse(localStorage['tedger.v1']).distance===first.end;
    }""")
    page.keyboard.press("Escape")
    click(page, "home")
    click(page, "daily")
    page.evaluate("crossLevel();advance(58)")
    assert page.evaluate("state.win && Object.values(JSON.parse(localStorage['tedger.v1']).days).includes(state.score)")


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Site, directory=ROOT))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/tedger/"
    errors = []
    with sync_playwright() as api:
        browser = api.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
        print("Chrome", browser.version)
        def watch(page):
            page.set_default_timeout(12000)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
            return page
        page = watch(browser.new_page())
        inspect(page)
        test_menu(page)
        contact_geometry(page)
        render_worlds(page)
        page.close()
        touch = watch(browser.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True))
        mobile(touch, touch.context)
        touch.close()
        timed = watch(browser.new_page(viewport=dict(width=640, height=480), has_touch=True, is_mobile=True))
        timing(timed)
        tasks(timed)
        timed.close()
        win = watch(browser.new_page(viewport=dict(width=640, height=480)))
        play_to_win(win)
        win.close()
        journey = watch(browser.new_page(viewport=dict(width=1120, height=700)))
        adventures(journey)
        journey.close()
        offline = watch(browser.new_page())
        offline.add_init_script("""Object.defineProperty(window, 'localStorage', {
            get(){throw Error('Storage disabled')}
        })""")
        offline.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        offline.goto((ROOT / "tedger" / "index.html").as_uri())
        click(offline, "records")
        assert "Speicher gesperrt" in offline.locator("#card").inner_text()
        click(offline, "home")
        click(offline, "classic")
        assert offline.locator("#life").inner_text() == "9"
        offline.wait_for_timeout(350)
        assert not errors, errors
        browser.close()
    server.shutdown()
    print("Menu, keyboard, queue, pause, restart, modes, touch, progression and persistence passed.")

