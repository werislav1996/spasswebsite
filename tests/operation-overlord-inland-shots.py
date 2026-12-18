"""WebGL captures from snapshots of a continuous campaign pilot.

These are photo setups. Camera position, angle and view settings are changed in
copies after the run. The two convoy shots replay a short stretch without fire.
"""
from base64 import b64decode
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "operation-overlord/previews/inland"
STILLS = ROOT / "operation-overlord/stills"
# Stable chapter IDs in dossier.js. The estate is played after the mill.
BRIEFINGS = {
    "04-geschuetz": 5,
    "06-heck": 6,
    "08-baeckerei": 7,
    "13-bruecke": 8,
    "15-bahndamm": 10,
    "18-muehle": 11,
    "24-landgut": 9,
}
suite = run_path(str(ROOT / "tests/operation-overlord.browser.py"))


def capture(page):
    page.add_script_tag(path=str(ROOT / "tests/operation-overlord-route.js"))

    def run(script):
        return page.evaluate("async()=>{const g=overlord;" + script + "}")

    print(run("""
      const {seeded,bearing,dist} = await import('/operation-overlord/campaign.js');
      Object.assign(window,{bearing,dist,views:{}});
      g.frozen=true;
      Math.random=seeded(543);
      g.start(5,0);
      const keep=key=>{ if(!views[key]) views[key]=structuredClone(g.s); };
      const advance=g.advance;
      g.advance=dt=>{
        advance(dt);
        const s=g.s;
        if(s.assignment?.progress>.75) keep(s.assignment.field || s.assignment.task);
        if(s.ch===8 && s.phase===2 && s.bridgeCall &&
          s.vehicles.some(v=>v.id==='evac' && v.z>=-1076)) keep('evac');
        if(s.ch===11 && s.step===7 && s.relayWave>=2) keep('relay');
      };
      try {
        await driveCampaign(g,([ch,step])=>keep(ch+'.'+step),false);
      } finally { g.advance=advance; }
      return Object.keys(views)
    """), flush=True)

    run("g.opts.fov=65;g.opts.quality=2;g.renderer.resize()")

    def shot(name, state, pose=None, script=""):
        look = ""
        if pose:
            x, z, yaw, pitch = pose
            look = f"""
              Object.assign(p,{{x:{x},z:{z},yaw:{yaw},pitch:{pitch},y:g.world.floor({x},{z}),
                aim:0,moving:0,stance:0,eye:1.61,vx:0,vz:0,sprint:0}});
            """
        run(f"""
          if(!views['{state}']) throw Error('missing {state}');
          g.restore(structuredClone(views['{state}']));
          g.input.reset();
          const s=g.s,p=s.p;
          s.info=null;
          {look}
          {script}
          g.draw(.035)
        """)
        page.screenshot(path=OUTPUT / f"{name}.jpg", type="jpeg", quality=90)
        if name in BRIEFINGS:
            # Render the world pass at the dossier aspect ratio, before hands and HUD.
            raw = run("""
              const {r,scene,cam} = g.renderer, lens = cam.clone();
              lens.aspect=620/316;
              lens.updateProjectionMatrix();
              try {
                r.setPixelRatio(1);
                r.setSize(620,316,false);
                r.clear();
                r.render(scene,lens);
                return r.domElement.toDataURL('image/jpeg',.92).split(',')[1];
              } finally { g.renderer.resize(); }
            """)
            (STILLS / f"{BRIEFINGS[name]}.jpg").write_bytes(b64decode(raw, validate=True))
        print(name, flush=True)

    shot("01-westtor","5.0",(-22,-355,-.4,.1))
    shot("02-generator","generator",(-29,-381,.41,-.02))
    shot("03-aufzug","lift",(-6,-405,-.37,.015))
    shot("04-geschuetz","5.3",(-14,-417,-.31,.08))
    shot("05-flak","5.5",(0,-449,0,0),"""
      g.input.action('KeyE');g.advance(7.6);p.yaw=.24;p.pitch=.14;
      if(s.mount!=='aa') throw Error('flak');
    """)
    shot("06-heck","6.1",script="""
      g.advance(22);
      const chase=s.vehicles.find(a=>a.id==='pursuer');
      p.yaw=bearing(p,chase);p.pitch=-.03
    """)
    shot("07-landstrasse","6.1",script="g.advance(11.2);p.pitch=.02")
    shot("08-baeckerei","7.0",(-15,-914,-.23,.085))
    shot("09-feldtelefon","phone",(12,-939,1.31,-.05))
    shot("10-kirchturm","7.2",(-12,-943,-.643,.45))
    shot("11-aussicht","7.2",(-19,-965,.2,-.094))
    shot("12-familie","7.4",(9,-971,1.02,-.12))
    shot("13-bruecke","8.0",(-14,-1058,.8,-.03))
    shot("14-evakuierung","evac",script="p.yaw=-.084;p.pitch=-.032")
    shot("15-bahndamm","10.0",(-15,-1399,-.21,.12))
    shot("16-waggon","waggon",(0,-1543,-1,-.035))
    shot("17-signal","10.5",(19,-1593,.63,.22))
    shot("18-muehle","11.0",(8,-1840,.34,.055))
    shot("19-pumpenhaus","11.2",(12,-1945,.44,.065))
    shot("20-funkhof","relay",(3,-2180,-.12,.31))
    shot("21-scheune","9.1",(12,-1141,.37,.07))
    shot("22-panzer","9.2",(-17,-1186,1.35,.015))
    shot("23-hoftor","breach",(-2,-1203,.36,.045))
    shot("24-landgut","9.4",(0,-1238,-.015,.08))


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True,parents=True)
    with suite["GameServer"](("127.0.0.1",0),suite["Files"]) as server, sync_playwright() as pl:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            browser=pl.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
        except Exception:
            browser=pl.chromium.launch(args=["--enable-unsafe-swiftshader"])
        try:
            page=browser.new_page(viewport=dict(width=1280,height=720))
            errors=[]
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{server.server_port}/operation-overlord/?test")
            page.wait_for_function("!!window.overlord")
            capture(page)
            assert not errors,errors
        finally:
            browser.close()
            server.shutdown()
