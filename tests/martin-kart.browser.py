"""Playwright + Chrome. Set MARTIN_KART_SCREENSHOTS to a directory for finish photos."""
from os import getenv
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / "martin-kart.html").as_uri()
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True,
        args=["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1080, "height": 720}, reduced_motion="reduce")
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.add_init_script("""if(!localStorage.getItem("seeded")){
      localStorage.setItem("seeded","1");
      localStorage.setItem('martin-kart-v1',JSON.stringify({
       character:'ted',trackId:'chefetage',custom:123,autoGas:false,
       bests:{'burgerhof:ted:route4:trial':{time:81},'chefetage:ted:route4':{time:42},'chefetage:ted:route3':{time:64},
        'chefetage:ted:route4:trial':{time:78},'chefetage:ted:route4:handling6:trial':{time:79}}
      }));
      localStorage.setItem('martin-kart-v1:ghost:burgerhof:ted:route4:trial',
        JSON.stringify({time:81,run:[1,2,3,4,5,6,7,8]}));
      localStorage.setItem('martin-kart-v1:ghost:chefetage:ted:route4:handling6:trial',
        JSON.stringify({time:79,run:[20,40,60,0,60,80,100,100]}));
    }""")

    def load():
        page.goto(url)
        page.wait_for_function("window.__KART_APP__?.ready||document.querySelector('#app').dataset.screen==='error'")
        assert page.evaluate("__KART_APP__.ready"), errors

    def click(selector):
        page.evaluate("s=>document.querySelector(s).click()", selector)

    def frame():
        page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))")
        assert not errors, errors

    def capture(view, name):
        if folder := getenv("MARTIN_KART_SCREENSHOTS"):
            Path(folder).mkdir(parents=True, exist_ok=True)
            view.screenshot(path=Path(folder) / f"{name}.png")

    load()
    page.locator("#cupMode").click()
    assert page.locator("#menuBest").inner_text() == "0:42.00"
    # Real WebGL builds, audio arrangements, cup rotation and score accumulation.
    # Only finish order/times are injected. The Node tests drive full laps separately.
    for cup in page.evaluate("KART_CUPS"):
        click("#" + cup["id"] + "Cup")
        order = cup["tracks"][1:] + cup["tracks"][:1]
        click('[data-track="' + order[0] + '"]')
        for i, track in enumerate(order):
            click("#againButton" if i else "#startButton")
            frame()
            assert page.evaluate("__KART_APP__.game.track.id") == track
            assert page.evaluate("__KART_APP__.audio.trackId") == track
            assert page.evaluate("__KART_APP__.renderer.metrics.drawCalls") > 30
            if track in ("chefetage", "katzenbaum", "minze"):
                # Match the painted corners to the exact contact coordinates on the curve.
                assert page.evaluate("""()=>{
                  const {game:g,renderer:v}=__KART_APP__,pad=g.track.boostPads.find(p=>p.jump);
                  const {position,uv,color}=v.padVisuals.get(pad.id).mesh.geometry.attributes;
                  for(const u of [0,1])for(const w of [0,1]){
                    const p=g.track.sample(pad.s+(w-.5)*pad.length,pad.offset+(u-.5)*pad.width);
                    let found=false;
                    for(let i=0;i<uv.count;i++)if(Math.abs(uv.getX(i)-u)<1e-4&&Math.abs(uv.getY(i)-w)<1e-4&&
                      Math.hypot(position.getX(i)-p.x,position.getZ(i)-p.z)<.001)found=true;
                    if(!found)return false;
                  }
                  const peak=age=>{
                    v._lightPads({padId:pad.id,padAt:0},age);
                    let k=0;
                    for(let i=1;i<uv.count;i++)if(color.getX(i)>color.getX(k))k=i;
                    return color.getX(k)>1?uv.getY(k):-1;
                  };
                  v.reducedMotion=false;
                  const before=peak(-.1),start=peak(.05),end=peak(.2),after=peak(.3);
                  v.reducedMotion=true;
                  peak(.05);
                  const lit=color.getX(0);
                  const steady=lit>1&&Array.from({length:color.count},(_,i)=>color.getX(i)).every(n=>n===lit);
                  return steady&&peak(.3)===-1&&before===-1&&start>=0&&start<.35&&end>.65&&after===-1;
                }"""), track
            page.evaluate("""()=>{
              const a=__KART_APP__,g=a.game;
              g.phase='racing';g.time=120;
              g._finishRacer(g.player);g._endRace();
            }""")
            frame()
            click("#skipScene")
            assert page.evaluate("__KART_APP__.screen") == "result", errors
            assert page.evaluate("__KART_APP__.cup.results.length") == i + 1
            assert page.locator("#cupTable .points").first.locator("strong").inner_text() == f"{(i+1)*5} P."
            assert page.locator("#photo").is_visible()
        click("#resultMenuButton")
        print(cup["name"], "passed", flush=True)
    # A shared win splits 5 + 3 equally, even when the second finisher is the player.
    click("#startButton")
    page.evaluate("""()=>{
      const g=__KART_APP__.game;g.phase='racing';g.time=122;
      g._finishRacer(g.racers.find(r=>!r.isPlayer));g._finishRacer(g.player);g._endRace();
    }""")
    frame()
    click("#skipScene")
    assert page.locator("#cupTable .points strong").all_inner_texts() == ["4 P.", "4 P.", "2 P.", "1 P."]
    assert page.locator("#cupTable .points b").all_inner_texts() == ["1.", "1.", "3.", "4."]
    assert page.locator("#resultRankings .result-row span:first-child").all_inner_texts()[:3] == ["1.", "1.", "3."]
    assert page.locator("#sprintButton").is_hidden()
    # A tie in the last race must not award the cup to the first ID alone.
    for i in range(1, len(order)):
        click("#againButton")
        page.evaluate("""final=>{
          const a=__KART_APP__,g=a.game;g.phase='racing';g.time=122;
          a.prefs.effects=final;
          g._finishRacer(g.player);g._finishRacer(g.racers.find(r=>!r.isPlayer));g._endRace();
        }""", i == len(order) - 1)
        if i == len(order) - 1:
            page.wait_for_function("__KART_APP__.renderer.podium.visible")
            assert page.evaluate("""()=>{const [a,b]=__KART_APP__.renderer.plinths;
              return a.base.scale.y===b.base.scale.y && a.sign.material===b.sign.material}""")
            assert "&" in page.locator("#raceTag").inner_text()
        click("#skipScene")
    assert page.locator("#cupTable .points b").all_inner_texts()[:3] == ["1.", "1.", "3."]
    assert page.locator("#cupPodium [data-rank='1']").count() == 2
    load()
    assert page.evaluate("Object.keys(__KART_APP__.prefs.awards).length") == 4
    assert page.evaluate("__KART_APP__.prefs.custom") == 123
    assert page.evaluate("__KART_APP__.prefs.bests['chefetage:ted:route4'].time") == 42
    assert page.evaluate("__KART_APP__.prefs.bests['chefetage:ted:route3'].time") == 64
    click("#challengeMode")
    click("#startButton")
    frame()
    assert page.evaluate("__KART_APP__.game.cc===150 && __KART_APP__.game.mirror && !__KART_APP__.game.boxes.length")
    assert page.locator("#raceCanvas").evaluate("c=>c.style.transform") == "scaleX(-1)"
    page.evaluate("__KART_APP__.menu()")
    click("#toTitle")
    click("#trialMode")
    click("#burgerCup")
    # A faster pre-handling time must not hide an existing handling6 ghost.
    click("[data-track=chefetage]")
    assert page.locator("#menuBest").inner_text() == "1:19.00"
    assert "1:18.00" in page.locator("#menuBest").get_attribute("title")
    click("#startButton")
    assert page.evaluate("KART_RULES.handlingVersion") == 6
    assert page.evaluate("""()=>{const p=__KART_APP__.game.ghostAt(.05);
      return p.x===2&&p.y===3&&p.z===4&&Math.abs(p.yaw-.05)<1e-9}""")
    # The approach cue must change at 72 km/h, even when the rounded speedometer already reads 72.
    page.evaluate("""()=>{
      const g=__KART_APP__.game,r=g.player,c=g.track.shortcut;
      const p=c.sample(c.centre-36);
      g.phase='racing';g.pause(true);
      Object.assign(r,p,{index:r.index,speed:19.99});g._syncSurface(r);
    }""")
    page.wait_for_function("document.querySelector('#surfaceLabel').textContent.includes('72 km/h')")
    page.evaluate("__KART_APP__.game.player.speed=20")
    page.wait_for_function("document.querySelector('#surfaceLabel').textContent.includes('Tempo reicht')")
    page.evaluate("__KART_APP__.menu()")
    click("[data-track=burgerhof]")
    click("#startButton")
    assert page.evaluate("__KART_APP__.game.ghost?.length") == 8
    assert page.locator("#mapCaption").inner_text() == "FRÜHERER GEIST"
    # Complete a real three-lap trial using the same controller as the CPUs.
    result = page.evaluate("""()=>{
      const a=__KART_APP__,g=a.game;
      while(g.phase!=='finished'){
        if(g.player._rampAir&&g.player._airTime>.11)g.trick();
        g.update(1/30,g.getAIInput());
      }
      a.prefs.effects=true;
      return [g.result.finished,g.result.lapTimes.length,g.run.length,g.result.time,g.player.stats]
    }""")
    assert result[0] and result[1] == 3 and result[2] > 2000 and result[4]["tricks"] > 0, result
    page.wait_for_function("document.querySelector('#raceTag').innerText.includes('WIEDERHOLUNG')")
    frame()
    assert page.evaluate("""()=>{const a=__KART_APP__,g=a.game,v=a.renderer.lastGame;
      return a.screen==='finish'&&g.phase==='finished'&&v!==g&&v.time<g.time&&v.player!==g.player}""")
    assert page.evaluate("""()=>{const a=__KART_APP__,g=a.game;a.prefs.effects=false;
      return [g.run.length,g.player.finishTime,g.player.stats]}""") == result[2:]
    click("#skipScene")
    load()
    click("#trialMode")
    click("#startButton")
    assert page.evaluate("__KART_APP__.game.ghost.length") == result[2]
    assert page.evaluate("__KART_APP__.prefs.bests['burgerhof:ted:route4:handling6:trial'].time") == result[3]
    assert page.evaluate("JSON.parse(localStorage.getItem('martin-kart-v1:ghost:burgerhof:ted:route4:handling6:trial')).run.length") == result[2]
    assert page.evaluate("JSON.parse(localStorage.getItem('martin-kart-v1:ghost:burgerhof:ted:route4:handling6:trial')).time") == result[3]
    assert page.evaluate("__KART_APP__.prefs.bests['burgerhof:ted:route4:trial'].time") == 81
    assert page.evaluate("JSON.parse(localStorage.getItem('martin-kart-v1:ghost:burgerhof:ted:route4:trial')).run.length") == 8
    assert page.locator("#mapCaption").inner_text() == "GEIST AKTIV"
    page.evaluate("""()=>{let g=__KART_APP__.game;g.phase='racing';g.update(.1,{throttle:1})}""")
    frame()
    assert page.evaluate("__KART_APP__.renderer.ghostKart.visible")
    page.evaluate("__KART_APP__.menu()")
    click("#toTitle")
    click("#battleMode")
    click("#two")
    for arena in ["napf", "orbit", "hafen"]:
        click("[data-arena=" + arena + "]")
        click("#startButton")
        frame()
        assert page.evaluate("__KART_APP__.game.track.id") == arena
        if arena == "hafen":
            assert page.evaluate("__KART_APP__.renderer.trackGroup.getObjectByName('harbor-cover').count") == 4
        page.keyboard.down("a")
        page.keyboard.down("ArrowRight")
        controls = page.evaluate("__KART_APP__.input")
        assert controls["steer"] == 1 and controls["second"]["steer"] == -1
        page.keyboard.up("a")
        page.keyboard.up("ArrowRight")
        page.evaluate("""()=>{const g=__KART_APP__.game;g.phase='racing';g.second.item='fish';}""")
        page.keyboard.press("Enter")
        assert page.evaluate("__KART_APP__.game.second.fish") == 2
        page.keyboard.press("Escape")
        assert page.evaluate("__KART_APP__.screen") == "paused"
        click("#resumeButton")
        page.evaluate("__KART_APP__.menu()")
    click("#toTitle")
    # Two real WebGL viewports at the same transverse gate, five metres apart in height.
    click("#singleMode")
    click("#radauCup")
    click("[data-track=mine]")
    click("#two")
    click("#startButton")
    click("#skipScene")
    heights = page.evaluate("""()=>{
      const g=__KART_APP__.game,c=g.track.shortcut;
      g.phase='racing';g.pause(true);
      for(const [r,p] of [[g.player,c.sample(c.centre)],[g.second,g.track.sample(c.centre)]]){
        Object.assign(r,p,{index:r.index});r._moveYaw=r.yaw;
        g._syncSurface(r);
      }
      return [g.second.y-g.player.y,g.player.sectionName,g.second.sectionName];
    }""")
    assert heights[0]==5 and heights[1]=='Goldader' and heights[2]!='Goldader',heights
    page.wait_for_function("document.querySelector('#splitHUD div').innerText.includes('Goldader')")
    frame()
    assert 'Goldader' not in page.locator('#splitHUD div').nth(1).inner_text()
    assert page.evaluate("__KART_APP__.renderer.metrics.drawCalls") > 30
    # Two independent trick keys and opposite landing decisions on the same step.
    page.evaluate("""()=>{
      const g=__KART_APP__.game;g.pause(false);
      for(const [r,offset] of [[g.player,-3],[g.second,3]]){
        const p=g.track.sample(31,offset);
        Object.assign(r,p,{index:r.index,_prevS:p.s,_projectIndex:p.index,_moveYaw:p.yaw,airborne:true,
          _legalProgress:p.s,_geometricProgress:p.s,progress:p.s,_nextGate:1,
          _rampAir:true,_airTime:.12,airY:12,airVy:6,y:p.y+12});
      }
    }""")
    page.keyboard.down("ShiftRight")
    assert page.evaluate("!__KART_APP__.game.player.trickReady && __KART_APP__.game.second.trickReady")
    page.keyboard.down("Space")
    page.keyboard.down("s")
    page.keyboard.down("ArrowUp")
    assert page.evaluate("""()=>{
      const a=__KART_APP__,g=a.game;
      if(!g.player.trickReady||!g.second.trickReady)return false;
      for(const r of [g.player,g.second]){
        r.y=g.track.sample(r.s,r.offset).y+.01;r.airY=.01;r.airVy=-9;
      }
      g.update(1/120,a.input);g.pause(true);
      return !g.player.airborne&&!g.second.airborne&&!g.player.boostTime&&g.second.boostKind==='trick';
    }""")
    for key in ["ShiftRight", "Space", "s", "ArrowUp"]:
        page.keyboard.up(key)
    page.wait_for_function("document.querySelector('#splitHUD > div:nth-child(2) em')?.textContent==='Saubere Landung. Trick-Boost!'")
    assert "trick-boost" not in page.locator("#splitHUD > div").first.inner_text().lower()
    assert "trick-boost" not in page.locator("#toast").inner_text().lower()
    page.evaluate("__KART_APP__.menu()")
    click("#toTitle")
    for width,height in [(390,844),(360,760),(844,390),(1366,768)]:
        page.set_viewport_size({"width":width,"height":height})
        frame()
        assert page.locator("#menu").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        click("#singleMode")
        click("#minzeCup")
        assert page.locator(".track-card:visible").count() == 5
        assert page.locator("#menu").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        click("#toTitle")
    assert not errors, errors
    print("Trial, old/new ghosts, saves, challenges, split-screen and responsive menu passed.", flush=True)
    # Inspect the live race and reduced-motion renderers using the same prepared state.
    click("#singleMode")
    click("#burgerCup")
    click("[data-track=burgerhof]")
    click("#startButton")
    animated = page.evaluate("""()=>{
      const a=__KART_APP__,g=a.game,v=a.renderer,t=g.track,z=t.encounter;
      g.phase='racing';g.sectorLap=3;g.time=92;
      g.traffic=t.obstacles.map(h=>kartObstacle(t,h,g.time,3));
      for(const r of g.racers){
        const s=z.start+12+r.index*8,p=t.sample(s,t.sectorAt(s,3,g.time).lane);
        Object.assign(r,{s,yaw:p.yaw,_moveYaw:p.yaw,x:p.x,y:p.y,z:p.z,offset:p.offset,
          lap:3,speed:37,boostTime:1,boostKind:'drift',perfectExit:.8,driftCombo:2,boostStrength:1,boostTier:3});
        g._syncSurface(r);
        for(const type of ['overtake','nearMiss','itemReady'])v.event({type,racerId:r.id});
      }
      for(let i=0;i<3;i++)v.render(g,.05);
      const ok=v.airLines.visible&&v.raceLines.length===3&&v.raceLines.every(o=>o.pos.array.every(Number.isFinite))&&
        [...v.models.values()].every(m=>m.kit.springs.length===4&&m.kit.outlets.length&&m.fx.near>0&&m.fx.pass>0&&m.fx.pickup>0);
      let finite=true;v.kartGroup.traverse(o=>{finite&&=o.matrixWorld.elements.every(Number.isFinite)});
      g.pause(true);v.render(g,0,{reducedMotion:true});
      return ok&&finite&&!v.airLines.visible;
    }""")
    assert animated, errors
    page.wait_for_function("document.querySelector('#roadInfo').dataset.cue==='line'")
    assert "SENFDUELL" in page.locator("#sectionLabel").inner_text().upper()
    assert page.locator("#driftText").inner_text()=="PERFEKT!"
    # A pad lights the road under the strong flame. Its remaining time gets no second camera kick.
    assert page.evaluate("""()=>{
      const {game:g,renderer:v}=__KART_APP__,r=g.player,m=v.models.get(r.id),pad=g.track.boostPads[0];
      g.pause(false);g._clearBoosts(r);
      Object.assign(r,g.track.sample(pad.s,pad.offset),{index:r.index,speed:32});
      g._boost(r,.4,'drift',3);v.render(g,.05);
      const flame=m.flames[0],color=flame.material.color.getHex(),kick=m.kick;
      g._pickups(1/120);v.render(g,0);
      if(!flame.visible||m.boostStrength!==1||m.boostTier!==3||color!==flame.material.color.getHex()||
         !(kick>0&&kick===m.kick)||v.padVisuals.get(pad.id).phase<0)return false;
      g.time+=.4;g._updateBoosts(r,.4);v.render(g,0);g.pause(true);
      return r.boostKind==='pad'&&m.boostStrength===.6&&m.kick===0&&flame.visible&&
        color!==flame.material.color.getHex()&&v.padVisuals.get(pad.id).phase<0;
    }""")
    # Drive the real chassis with a fixed road pose. Only the sprung body should dip.
    assert page.evaluate("""()=>{
      const {game:g,renderer:v}=__KART_APP__;
      v.event({type:'countdown',value:3});
      for(const source of g.racers){
        const m=v.models.get(source.id),r={...source,speed:30,steer:.1,driftSlip:.3,
          surfaceRumble:0,longAccel:0,wheelSpin:0,boostTime:0,visualLean:0};
        const step=()=>v._updateKart(m,r,1/60,'race',{paused:false,phase:'racing'});
        const dip=(impact,reduced)=>{
          v.reducedMotion=reduced;step();
          v.event({type:'land',racerId:r.id,impact});
          const trace=[];
          for(let j=0;j<18;j++){
            step();trace.push(-m.motion.heave);
            for(let i=0;i<4;i++){
              const y=m.wheels.instanceMatrix.array[16*i+13],radius=m.wheelCenters[i][1];
              if(!(y>=.85*radius&&y<=radius+.0001))throw Error(r.id+' lost road contact');
            }
          }
          const peak=Math.max(...trace),at=trace.indexOf(peak);
          if(at<2||at>5||Math.abs(trace.at(-1))>.005||trace.slice(at+1).some((h,i)=>h>trace[at+i]+.001))
            throw Error(r.id+' landing '+trace);
          return peak;
        };
        const full=dip(1,false);
        if(!(full>.05&&dip(.2,false)<full&&dip(1,true)<full))return false;
        if(m.steering.parent!==m.body||!m.steering.children.length)return false;
        for(const slip of [.3,-.3]){
          r.driftSlip=slip;step();
          const a=m.wheels.instanceMatrix.array;
          for(let i=0;i<2;i++){
            const yaw=Math.atan2(-a[16*i+2],a[16*i]);
            const grip=m.gripLocal[i].clone().applyMatrix4(m.steering.matrix);
            if(yaw*slip>=0||m.steering.rotation.z*yaw>=0||grip.distanceTo(m.arms[i].hand.position)>.001)return false;
          }
        }
      }
      return true;
    }"""), errors
    assert not errors, errors
    page.evaluate("__KART_APP__.menu()")
    print("Chassis, motion cues, lap event and reduced motion passed.",flush=True)

    def photo_finish(view, track, touch=False):
        def activate(selector):
            control = view.locator(selector)
            if touch:
                control.tap()
            else:
                control.click()

        activate("#toTitle")
        activate("#singleMode")
        activate("#wgCup" if track == "zuerichsee" else "#burgerCup")
        activate(f"[data-track={track}]")
        activate("[data-character=martin]")
        activate("#two")
        view.locator("#secondDriver").select_option("ted")
        activate("#settingsButton")
        view.locator("#effectsSetting").set_checked(not touch)
        view.locator("#soundSetting").set_checked(not touch)
        activate("#settingsDone")
        activate("#startButton")
        if not touch:
            view.keyboard.press("Enter")
            view.keyboard.down("w")
            view.keyboard.down("ArrowUp")
            assert view.evaluate("__KART_APP__.input.throttle && __KART_APP__.input.second.throttle")
        # Prepare positions only. Two keyboard players in the desktop run. In touch
        # emulation the two-player driving layout is keyboard-only, so feed both pedals.
        drive_finish = """({touch,tie})=>{
          const a=__KART_APP__,g=a.game,t=g.track,p=t.start,X=Math.sin(p.yaw),Z=Math.cos(p.yaw);
          g.phase='racing';g.time=100;g._accumulator=0;a.renderer.cameraReady=false;
          const field=[g.player,g.second,...g.racers.filter(r=>r!==g.player&&r!==g.second)];
          for(const [i,r] of field.entries()){
            const d=tie&&i<2?.075:[2.37,touch?2.73:2.49,28,36][i],o=i%2*3,x=p.x+Z*o-X*d,z=p.z-X*o-Z*d;
            const q=t.project(x,z,0),progress=(q.s>t.length/2?2:3)*t.length+q.s;
            Object.assign(r,{x,y:q.y,z,s:q.s,_prevS:q.s,yaw:p.yaw,_moveYaw:p.yaw,
              offset:q.offset,speed:30,_projectIndex:q.index,progress,_geometricProgress:progress,
              _legalProgress:progress,_nextGate:3*t.checkpointCount,_completedLaps:2,
              lap:3,lapTimes:[33,33],_lapStarted:66});
            g._syncSurface(r);
          }
          if(tie){g.update(1/120,{});return;}
          const input=touch?{throttle:1,second:{throttle:1}}:a.input;
          for(let i=0;i<10;i++)g.update(1/120,input);
          if(touch)g.pause(true);
        }"""
        view.evaluate(drive_finish, {"touch": touch, "tie": False})
        if touch:
            # Inspect both real viewports between the two crossing steps.
            view.wait_for_function("""document.querySelector('#raceNotice').hidden&&
                document.querySelector('#splitHUD b').innerText.includes('ZIEL')""")
            assert view.locator("#splitHUD").is_visible()
            assert view.evaluate("""()=>{const a=__KART_APP__,g=a.game;
              return a.screen==='playing'&&g.player.finished&&!g.second.finished&&!g.photo&&
                a.renderer.lastGame===g&&!!a.renderer.secondCamera&&!a.audio.enabled}""")
            capture(view, track + "-split")
            view.evaluate("""()=>{const g=__KART_APP__.game;g.pause(false);
              g.update(1/120,{throttle:1,second:{throttle:1}})}""")
        else:
            view.keyboard.up("w")
            view.keyboard.up("ArrowUp")
        view.wait_for_function("""()=>{const a=__KART_APP__,g=a.game;
          return a.screen==='finish'&&a.renderer.lastGame.time===g.finishFrame?.time&&
            document.querySelector('#raceTag').innerText.toLowerCase().includes('fotofinish')}""")
        assert view.locator("#raceTag").is_visible() and view.locator("#splitHUD").is_hidden()
        assert view.locator("#finishStill").is_visible()
        gap = view.evaluate("Math.round(__KART_APP__.game.photoFinish.gap*1000)")
        assert gap == (10 if touch else 3), gap
        label = f"martin gewinnt mit {gap} ms"
        assert label in view.locator("#raceTag").inner_text().lower()
        assert view.evaluate("""()=>{const a=__KART_APP__,g=a.game,v=a.renderer,f=v.lastGame;
          const screen=id=>v.models.get(id).root.position.clone().project(v.finishCamera);
          const winner=screen('martin'),runnerUp=screen('ted');
          return !v.models.get('martin').salute&&v.finishCamera.isOrthographicCamera&&Math.abs(winner.x)<1e-6&&runnerUp.x<0&&
            runnerUp.x>-1&&Math.abs(winner.y)<1&&Math.abs(runnerUp.y)<1&&
            f!==g&&f.time===g.player.finishTime&&f.racers.length===g.racers.length&&
            f.racers.find(r=>r.id==='martin').finished&&!f.racers.find(r=>r.id==='ted').finished&&
            v.reducedMotion===!a.prefs.effects&&v.metrics.drawCalls>0}""")
        capture(view, track + "-fotofinish")
        if touch:
            activate("#skipScene")
        else:
            view.wait_for_function("""()=>{const v=__KART_APP__.renderer,g=v.lastGame;
              return !!g.salute && g.time>g.player.finishTime && v.models.get('martin').salute}""")
            capture(view, track + "-jubel")
            view.keyboard.press("Space")
        assert view.locator("#resultGap").is_visible() and label in view.locator("#resultGap").inner_text().lower()
        assert view.locator("#finishStill").is_hidden()
        assert view.locator("#photo").is_visible() and view.locator("#sprintButton").is_visible()
        assert "martin" in view.locator("#resultRankings .result-row").first.inner_text().lower()
        capture(view, track + "-ergebnis")
        saved = "JSON.stringify([__KART_APP__.cup,__KART_APP__.prefs.bests,{...localStorage}])"
        before = view.evaluate(saved)
        lanes = []
        for attempt in (1, 2):
            activate("#sprintButton")
            assert view.evaluate("__KART_APP__.game.sprint") == attempt
            lanes.append(view.evaluate("__KART_APP__.game.player.offset-__KART_APP__.game.second.offset"))
            assert view.evaluate("""()=>{
              const g=__KART_APP__.game;
              if(g.racers.length!==2||g.result||g.photoFinish||g.finishFrame)return false;
              for(let i=0;i<2400&&g.phase!=='finished';i++)
                g.update(1/30,{...g.getAIInput(g.player),second:g.getAIInput(g.second)});
              return g.result?.rankings.every(r=>r.finished);
            }""")
            activate("#skipScene")
            assert view.evaluate(saved) == before
        assert lanes[0]*lanes[1] < 0, lanes
        activate("#againButton")
        assert view.evaluate("""()=>{const g=__KART_APP__.game;
          return !g.sprint&&g.racers.length===4&&g.player.lap===1&&!!g.second&&!g.result}""")
        if not touch:
            view.keyboard.press("Enter")
            view.evaluate(drive_finish, {"touch": False, "tie": True})
            view.wait_for_function("!document.querySelector('#finishStill').hidden")
            assert view.evaluate("__KART_APP__.game.photoFinish.gap===0")
            assert "Zeitgleich" in view.locator("#raceTag").inner_text()
            capture(view, track + "-gleichstand")
            view.keyboard.press("Space")
            assert view.locator("#resultRankings .result-row span:first-child").all_inner_texts()[:3] == ["1.", "1.", "3."]
        view.evaluate("__KART_APP__.menu()")
        assert not errors, errors
        print(track, "photo finish, two practice sprints and full restart passed.", flush=True)

    photo_finish(page, "burgerhof")
    # Touch targets in a separate profile and graceful recovery from malformed storage.
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, reduced_motion="reduce")
    mobile.on("pageerror", lambda error: errors.append(str(error)))
    mobile.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    mobile.add_init_script("localStorage.setItem('martin-kart-v1','{broken')")
    mobile.goto(url)
    mobile.wait_for_function("window.__KART_APP__?.ready")
    assert mobile.evaluate("__KART_APP__.prefs.autoGas")
    mobile.locator("#battleMode").tap()
    mobile.locator("[data-arena=hafen]").tap()
    mobile.locator("#balloons").tap()
    assert mobile.evaluate("""()=>[...document.querySelectorAll('[data-arena]')].every(b=>
      b.getBoundingClientRect().right<=innerWidth && b.scrollWidth<=b.clientWidth)""")
    mobile.locator("#startButton").tap()
    assert mobile.evaluate("__KART_APP__.game.balloons && __KART_APP__.game.track.id==='hafen'")
    mobile.evaluate("__KART_APP__.menu()")
    mobile.locator("#toTitle").tap()
    mobile.locator("#trialMode").tap()
    mobile.locator("#settingsButton").tap()
    mobile.locator("#autoGasSetting").uncheck()
    mobile.locator("#settingsDone").tap()
    mobile.locator("#mirror").tap()
    # Chrome hit-tests three actual contacts. Explicit gas makes a missed touch observable.
    cdp = mobile.context.new_cdp_session(mobile)
    for width, height in [(390, 844), (844, 390)]:
        mobile.set_viewport_size({"width": width, "height": height})
        mobile.locator("#startButton").tap()
        mobile.wait_for_function("__KART_APP__.screen==='playing'&&__KART_APP__.layout.w===innerWidth")
        assert mobile.locator("#touchControls").is_visible()
        points = []
        for i, selector in enumerate(["#leftButton", "#gasButton", "#driftButton"]):
            rect = mobile.locator(selector).bounding_box()
            assert rect, selector
            points.append({"x": rect["x"]+rect["width"]/2, "y": rect["y"]+rect["height"]/2, "id": i+1})
        assert mobile.evaluate("""()=>{
          const a=__KART_APP__,g=a.game,r=g.player;
          for(let i=0;i<4000&&!(r._rampAir&&r._airTime>.11);i++)g.update(1/30,g.getAIInput());
          return g.mirror&&r._rampAir&&!r.trickReady&&!a.input.throttle&&a.renderer.reducedMotion;
        }""")
        cdp.send("Input.dispatchTouchEvent", {"type":"touchStart", "touchPoints":points})
        assert mobile.evaluate("""()=>{const a=__KART_APP__,i=a.input,r=a.game.player;
          return i.steer===-1&&i.throttle===1&&i.drift&&r.trickReady&&r.stats.tricks===1}""")
        cdp.send("Input.dispatchTouchEvent", {"type":"touchCancel", "touchPoints":[]})
        assert mobile.evaluate("""()=>{const i=__KART_APP__.input;return !i.steer&&!i.throttle&&!i.drift}""")
        mobile.locator("#pauseButton").tap()
        snapshot = """()=>{const g=__KART_APP__.game,r=g.player;return [r.airborne,g.time,r.airY,r.trickRotation,r.boostTime]}"""
        frozen = mobile.evaluate(snapshot)
        mobile.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))")
        assert frozen[0] and mobile.evaluate(snapshot) == frozen
        mobile.locator("#resumeButton").tap()
        mobile.wait_for_function("!__KART_APP__.game.player.airborne")
        assert mobile.evaluate("__KART_APP__.game.player.boostKind==='trick'")
        assert mobile.locator("#toast").inner_text() == "Saubere Landung. Trick-Boost!"
        mobile.evaluate("__KART_APP__.menu()")
    photo_finish(mobile, "zuerichsee", touch=True)
    assert not errors, errors
    print("Mirrored three-touch tricks, pause in flight, landing and malformed save recovery passed.")
    browser.close()
