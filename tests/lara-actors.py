"""Render offline actor studies. Pass --output PATH to keep the contact sheets."""
import argparse
import os
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_actors(browser, url, output):
    page = browser.new_page(viewport={"width": 1360, "height": 1240})
    errors, images = [], []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("request", lambda req: images.append(req.url) if ".webp" in req.url else None)
    page.route("**/study.html", lambda route: route.fulfill(
        content_type="text/html",
        body='<style>body {margin:0}canvas{display:block}</style><script src="../assets/cast/three.min.js"></script>'
    ))
    page.goto(url + "lara-die-verlorene-dose/study.html")
    report = page.evaluate("""async () => {
      const T=THREE, {human,ted,animate,catPose}=await import('./actors.js');
      const renderer=new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
      renderer.setSize(1360,1240);
      document.body.appendChild(renderer.domElement);
      const scene=new T.Scene(), cam=new T.PerspectiveCamera(29,340/310,.01,45);
      scene.background=new T.Color(0xded3bd);
      const sky=new T.HemisphereLight(0xfff8e4,0xd6e2ef,1.99);
      const sun=new T.DirectionalLight(0xffeddb,2.39);
      sun.position.set(-3,4,4);
      const rim=new T.DirectionalLight(0xc8ebff,1.42);
      rim.position.set(3,2,-4);
      scene.add(sky,sun,rim);
      const cast=[human(scene),ted(scene),human(scene,'martin'),human(scene,'diana')];
      const report=[];
      for (const [i,a] of cast.entries()) {
        let faces=0;
        a.root.traverse(o=>{
          if(!o.isMesh)return;
          if(o.material.map || !o.material.vertexColors || o.material.isMeshBasicMaterial) throw Error('unlit or image-based actor');
          if(!o.geometry.attributes.position.array.every(Number.isFinite)) throw Error('broken geometry');
          faces+=o.geometry.index.count/3;
        });
        report.push(faces);
        a.root.visible=false;
      }
      const lara=cast[0], tedActor=cast[1];
      const point=(joint,y=0)=>joint.localToWorld(new T.Vector3(0,y,0));
      // Over one support phase the foot stays grounded and within 3 cm in world space.
      for (const [pose,speed,span] of [['walk',1.85,.258],['run',4.85,.353],['sprint',7.3,.397]]) {
        let first;
        for(let k=-7;k<=7;k++) {
          const time=k/7*span/speed, phase=Math.PI+time*(2+speed*1.78);
          lara.root.position.z=time*speed;
          animate(lara,pose,time,phase,1/120,{ground:true,vz:speed,vx:0});
          const sole=point(lara.limbs[1].foot,-.102);
          first??=sole;
          if(Math.abs(sole.y)>.004||sole.distanceTo(first)>.03)throw Error('Sliding sole '+pose+' '+sole.toArray());
        }
      }
      lara.root.position.z=0;
      lara.root.rotation.y=1.11;
      animate(lara,'inspect',.1,0,.1);
      animate(lara,'hang',.2,0,1/60,{hang:{}});
      for (const arm of lara.limbs) {
        const hand=lara.root.worldToLocal(point(arm.hand));
        if (Math.abs(hand.y-1.9)>.012 || Math.abs(hand.z-.35)>.012) throw Error('Ledge grip '+hand.toArray());
      }
      for(const pose of ['idle','press','sniff','crawl','leap','groom','sit']){
        for(let step=0;step<12;step++){
          catPose(tedActor,step/12,false,false,pose);
          const points=tedActor.legs.map(o=>point(o.paw,-.042));
          if(!points.every(p=>Number.isFinite(p.y)))throw Error('Paw position '+pose);
          if(pose!=='leap'&&points.filter(p=>Math.abs(p.y)<.022).length<2)
            throw Error('Paw support '+pose+' '+points.map(p=>p.y));
        }
      }
      const draw=(mode)=>{
        renderer.setScissorTest(true);
        for(const [i,a] of cast.entries()){
          const cat=i===1;
          a.root.visible=true;
          for(let j=0;j<4;j++){
            const full=mode===1||j===3;
            if(cat)catPose(a,1.95,false,false,mode===1?['alert','sniff','groom','sit'][j]:'idle');
            else animate(a,mode===1?['walk','sprint','idle','inspect'][j]:'idle',1.15,1.08,.1);
            a.root.rotation.y=[0,.72,1.49,-2.88][j];
            const y=full?(cat?.345:.92):(cat?.493:1.637);
            cam.position.set(0,y+(full?.175:.019),full?(cat?2.08:4.12):(cat?1.44:1.16));
            cam.lookAt(0,y,0);
            if(cat && !full){
              const pos=a.head.getWorldPosition(new T.Vector3());
              cam.position.set(pos.x,pos.y+.032,pos.z+1.18);
              cam.lookAt(pos);
            }
            renderer.setViewport(j*340,(3-i)*310,340,310);
            renderer.setScissor(j*340,(3-i)*310,340,310);
            renderer.render(scene,cam);
          }
          a.root.visible=false;
        }
      };
      window.drawStudy=draw;
      draw(0);
      return report;
    }""")
    if output:
        output.mkdir(parents=True, exist_ok=True)
        for i in range(2):
            page.evaluate("mode=>drawStudy(mode)", i)
            page.screenshot(path=output / f"actors-{i}.png")
    motion = page.evaluate("""async () => {
      const {harness, driver} = await import('../tests/lara-route.mjs');
      const {start, enter, blocked} = await import('./simulation.js');
      const {World} = await import('./world.js');
      const g = harness();
      enter(g, start(0));
      const world = new World(g), camera = new THREE.PerspectiveCamera(59, 16/9, 0.045, 135);
      const {run, go, assert} = driver(g);
      const p = g.s.p, original = g.level.afterStep;
      let samples = 0, peak = 0, grip = 0, last;
      g.level.afterStep = (game, dt) => {
        original?.call(g.level, game, dt);
        world.update(game.s.time, dt, camera);
        const h = p.hang || p.pull?.h;
        if (h && h.edge === 42) {
          const v = camera.position;
          assert(world.hero.root.visible && !blocked(g.level, v.x, -v.z, v.y, .05, .05), 'camera obstructed');
          if (last) peak = Math.max(peak, v.distanceTo(last));
          last = v.clone();
          if (p.hang) {
            const hand = world.hero.limbs[h.support].hand.getWorldPosition(new THREE.Vector3());
            const goal = new THREE.Vector3(h.hands[h.support].at, h.top, -h.edge);
            grip = Math.max(grip, hand.distanceTo(goal));
          }
          samples++;
        } else last = null;
      };
      go(0,25.4); go(-12,25.4); go(-12,40); go(-4,40); go(0,41.53);
      run(1,{jump:1,y:1}); run(41,{y:1,grip:1}); run(25,{x:1});
      run(1,{jump:1}); run(64);
      assert(p.ground && p.y === 2.6, 'pull');
      go(p.x,42.275); run(1,{hit:1}); run(90);
      assert(p.hang && samples >= 190 && grip < .025 && peak < .15, 'camera or grip '+[samples,grip,peak]);
      world.dispose();
      return {samples, grip, peak};
    }""")
    print("Villa hand error and maximum camera step [m]", motion)
    page.close()
    assert not errors and not images, (errors, images)
    print("Lit actor meshes, hand and foot contacts OK. Triangles", report)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path)
    options = parser.parse_args()
    handler = functools.partial(Site, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as playwright:
                if os.getenv("LARA_BROWSER") == "firefox":
                    browser = playwright.firefox.launch(headless=True, firefox_user_prefs={
                        "webgl.force-enabled": True, "gfx.webrender.software": True})
                else:
                    browser = playwright.chromium.launch(channel="chrome", headless=True, args=["--enable-unsafe-swiftshader"])
                check_actors(browser, f"http://127.0.0.1:{server.server_port}/", options.output)
                browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
