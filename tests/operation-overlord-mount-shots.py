"""Kontrollbilder der Lafetten im echten WebGL-Spiel, unabhängig vom Kampagnenpiloten."""
from pathlib import Path
from runpy import run_path
from threading import Thread
from playwright.sync_api import sync_playwright
import os

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("OVERLORD_MOUNT_SHOTS", ROOT / "operation-overlord/previews/morning"))
server_types = run_path(str(ROOT / "tests/operation-overlord.browser.py"))


def capture(browser, port):
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(f"http://127.0.0.1:{port}/operation-overlord/?test")
    page.wait_for_function("!!window.overlord", timeout=60000)
    OUT.mkdir(exist_ok=True, parents=True)
    page.evaluate("""async () => {
      await document.fonts.ready;
      const g = window.overlord;
      const { seeded, chapters, mounts, bearing, dist } = await import('/operation-overlord/campaign.js');
      const { mountFrame } = await import('/operation-overlord/mount-frame.js');
      Object.assign(window, {chapters, mounts, bearing, dist, mountFrame});
      Math.random = seeded(4300);
      g.frozen = true;
      Object.assign(g.opts,{guide:false,quality:2,resolution:100,fov:65});
      g.start(4,0);
      g.renderer.resize();
      g.advance(5.5);
    }""")

    def shot(name, code):
        info = page.evaluate("""() => {const g=overlord, s=g.s, p=s.p;
          """ + code + """
          g.draw(1/60);
          return [g.s.ch,g.s.mount,g.s.p.hp,g.s.movie]
        }""")
        if info[2] <= 0:
            raise AssertionError((name, info))
        page.screenshot(path=str(OUT / (name + ".jpg")), type="jpeg", quality=91)
        print(name, info, flush=True)
        assert not errors, errors

    # Three-quarter inspection, then successive substeps of a real takeover.
    shot("18-mg-vorher", """
        Object.assign(p,{x:1.48,z:-216.31,pitch:-.207});
        p.yaw=bearing(p,mounts.nest);
    """)
    shot("18a-waffe-senken", "g.input.action('KeyE');g.advance(.215)")
    shot("18b-griffe", "g.advance(.236)")
    shot("19-mg-bedient", "g.advance(.43)")
    shot("20-mg-feuer", "g.combat.fire()")
    shot("20a-verschluss", "g.advance(.038)")
    shot("20b-huelse", "g.advance(.118);g.fx.tick(.103,g.opts.quality,g.world)")
    shot("20c-visier", "g.input.aim=true;g.advance(.5);g.fx.tick(.48,g.opts.quality,g.world)")
    shot("21-mg-verlassen", """
        g.input.aim=false;
        g.advance(.4);
        g.input.look(72,24);
        g.input.action('KeyE');
        g.advance(.73);
    """)
    shot("22-gegenangriff", """
        g.input.action('KeyE');
        g.advance(20);
        const f=mountFrame(s);
        const enemy=s.actors.filter(a=>a.group==='counter' && a.hp>0)
          .sort((a,b)=>dist(a,f.pivot)-dist(b,f.pivot))[0];
        if (!enemy) throw new Error('Leeres Vorfeld');
        p.yaw=bearing(f.pivot,enemy);
        p.pitch=Math.atan2(enemy.y+1.08-f.pivot.y,dist(f.pivot,enemy));
        g.advance(.05);
        g.combat.fire();
    """)
    shot("23-flak", """
        g.start(5,0);
        const state=g.s, gun=mounts.aa;
        Object.assign(state.p,{x:gun.x,z:gun.z+1.12});
        state.step=chapters[5].goals.findIndex(q=>q.mode==='flak');
        g.mission.enter();
        g.input.action('KeyE');
        g.advance(7.7);
        const plane=state.vehicles.find(a=>a.kind==='foePlane'&&!a.destroyed);
        const base=mountFrame(state).pivot;
        state.p.yaw=bearing(base,plane)-.105;
        state.p.pitch=Math.atan2(plane.y-base.y,dist(base,plane))-.08;
        g.advance(.055);
    """)
    shot("24-jeep", """
        g.start(6,0);
        g.advance(10);
        Object.assign(g.s.p,{x:0,z:-487});
        g.input.action('KeyE');
        g.advance(24.2);
    """)
    shot("25-bruecke", """
        g.start(8,0);
        Object.assign(g.s.p,{x:0,z:-1054.74});
        g.s.step=chapters[8].goals.findIndex(q=>q.mode==='bridge');
        g.mission.enter();
        g.input.action('KeyE');
        g.advance(12.95);
        g.input.look(-26,19);
        g.advance(.15);
    """)
    shot("29-fahrzeug", """
        g.start(2,0);
        g.advance(13.4);
        const tank=g.s.vehicles.find(v=>v.id==='support');
        Object.assign(g.s.p,{x:tank.x+4.23,z:tank.z-4.24,y:tank.y+.23,deck:false,pitch:-.084});
        g.s.p.yaw=bearing(g.s.p,tank);
    """)
    shot("30-waffe", """
        g.drill('range','garand',0);
        g.advance(3.1);
        g.combat.fire();
        g.advance(.48);
        g.combat.fire();
        g.advance(.48);
        g.input.action('KeyR');
        g.advance(1.62);
        g.fx.tick(1,g.opts.quality,g.world);
    """)
    page.close()


if __name__ == "__main__":
    with server_types["GameServer"](("127.0.0.1",0),server_types["Files"]) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            try:
                browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
            except Exception:
                browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
            try:
                capture(browser, server.server_port)
            finally:
                browser.close()
        finally:
            server.shutdown()
