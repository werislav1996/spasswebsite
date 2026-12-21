"""Render three complete passes of all variants and compare WebGL resource counts."""
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor, REPORTS

engine = os.getenv("REX_BROWSER", "firefox")
out = Path(os.environ.get("REX_OUT", REPORTS))
errors = []
with game_url() as url, sync_playwright() as pw:
    browser = launch(pw, engine)
    page = browser.new_page(viewport={"width": 568, "height": 320}, has_touch=True)
    monitor(page, errors)
    page.add_init_script("""
        const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>f.name==='frame'?1:raf(f);
        let seed=716;
        Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:true,reduce:false}));
    """)
    page.goto(url, timeout=120000)
    page.tap("#start", timeout=120000)
    page.wait_for_function("rexGame.state==='play'")
    page.evaluate("""()=>{
      const w=rexGame.world,renderer=w.renderer,gl=renderer.getContext(),opts={reduce:false};
      const check=(ok,label)=>{if(!ok)throw Error(label)};
      const resources=()=>({...renderer.info.memory,programs:renderer.info.programs.length});
      const capacity=w.casings.length;
      check(capacity>0&&gl&&!gl.isContextLost(),'no active WebGL or casing pool');
      window.exercise=()=>{
        // Keep the world and renderer intact, restarting only the combat state.
        const m=new Rex.Match(()=>.417);
        Object.assign(m,{countdown:1e6,weatherAt:1e6,ringAt:1e6,regen:1e6});
        w.begin(m,opts);
        let peakFx=0,maxTracers=0,maxCases=0,peakHistory=0;
        const paint=dt=>{
          for(const e of m.events.splice(0))w.event(e,m);
          w.update(m,dt,m.time,opts);
          const liveCases=w.fx.filter(q=>q.casing).length,tracers=w.fx.filter(q=>q.tracer).length;
          check(!w.pendingShots.length&&w.fx.length<=(w.quality<.7?64:144),'effect budget');
          check(liveCases+w.casings.length===capacity&&tracers+w.tracers.length<=8,'pool ownership');
          peakFx=Math.max(peakFx,w.fx.length);maxTracers=Math.max(maxTracers,tracers);
          maxCases=Math.max(maxCases,liveCases);peakHistory=Math.max(peakHistory,w.prop.motion.history.length);
        };
        for(const level of [0,1,2,3]){
          w.setQuality(level%2?'ultra':'auto');
          for(const g of Rex.gear){
            m.give(g.id);m.item.level=level;m.restock(m.item);
            m.tick(.2);paint(.2);
            const previous=m.shots;
            m.fire();m.tick(1/60);paint(1/60);
            check(m.shots===previous+1&&w.prop.motion.latest?.serial===m.shots,
              'lost discharge '+g.id+' / '+level);
          }
        }
        for(let j=0;j<90;j++){m.tick(.1);paint(.1)}
        gl.finish();
        check(!gl.isContextLost()&&gl.getError()===gl.NO_ERROR,'WebGL error');
        check(!w.fx.length&&!w.fan?.paths.length&&!m.recoil.shots.length&&
          !w.prop.motion.history.length&&!m.projectiles.length&&!m.burgers.length,'unfinished effects');
        check(w.casings.length===capacity&&w.casings.every(q=>!q.obj.parent),'lost casing');
        check(w.tracers.every(q=>!q.obj.parent)&&w.fragments.every(q=>!q.obj.parent),'lost fragment or tracer');
        check(maxCases&&maxTracers&&peakHistory===1,'effects or repeated history');
        return {...resources(),shots:m.shots,peakFx,maxTracers,maxCases,peakHistory,capacity};
      };
    }""")
    report = {"engine": engine, "version": browser.version, "passes": []}
    for iteration in range(3):
        run = page.evaluate("exercise()")
        print(iteration + 1, run, flush=True)
        assert not errors, errors
        assert run["shots"] == 192, run
        report["passes"].append(run)
    # The first pass populates the model cache. Nothing may keep accumulating.
    for metric in ("geometries", "textures", "programs"):
        assert report["passes"][2][metric] == report["passes"][1][metric], report
    browser.close()
    out.mkdir(exist_ok=True, parents=True)
    (out / f"waffenwechsel-{engine}.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
