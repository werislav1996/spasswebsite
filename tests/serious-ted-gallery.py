"""Reproducible frames from the real WebGL renderer. Output stays outside the site."""
import argparse
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("folder", type=Path)
parser.add_argument("sets", nargs="*", default=["guns", "actors", "maps"])
args = parser.parse_args()
args.folder.mkdir(parents=True, exist_ok=True)
errors = []

def grab(name, setup="", ui=False):
    frame = page.evaluate("""code=>{
      const {g,render,settings}=seriousTed, p=g.p;
      eval(code);
      ST.hud(g,settings);
      render.draw(g.shotDt || 1/60,g.time);
      return document.getElementById('world').toDataURL('image/jpeg',.94).split(',')[1];
    }""", setup)
    path = args.folder / (name+".jpg")
    if ui:
        page.screenshot(path=path, quality=92)
    else:
        path.write_bytes(base64.b64decode(frame))
    if errors:
        raise AssertionError(errors[:3])

def start(mode, i):
    page.evaluate("""([mode,id])=>{
      seriousTed.start(mode,id);
      const g=seriousTed.g;
      g.p.grace=90;
      g.talk=g.toast=0;
    }""",[mode,i])

def guns():
    start("lab",2)
    page.evaluate("""()=>{const g=seriousTed.g;g.enemies.length=0;g.p.z=16;}""")
    for i in range(26):
        page.evaluate("""i=>{
          const g=seriousTed.g,p=g.p;
          ST.equip(g,i);
          for(let j=0;j<120;j++)ST.update(g,{},.01);
          if(i===6){p.spin=1;p.heat=.88;}
          if(i===21)p.charge=0;
          g.talk=g.toast=0;
          g.shotDt=.016;g.bullets.length=0;
          seriousTed.render.draw(1.2,g.time);
          seriousTed.render.draw(.01,g.time);
        }""",i)
        grab(f"waffe-{i:02d}")
        if "short" in args.sets:
            continue
        for j, phase in enumerate([.025,.157,.312,.476,.601,.752,.87,1.01]):
            grab(f"zyklus-{i:02d}-{j}",f"""
              if ({j}===0) {{ if(p.weapon===21)p.charge=1;ST.fire(g); }}
              const end=g.actions.filter(Boolean).find(a=>a.serial===g.shots).start+p.cycleLength*{phase};
              g.shotDt=end-g.time;
              while(g.time<end-1e-6)ST.update(g,{{}},Math.min(end-g.time,1/144));
            """)
        if i in [0,1,15,25]:
            grab(f"zweiter-{i:02d}","ST.fire(g,true); ST.update(g,{},p.cycleLength*.31);")
        if i in [2,6,17,18,25]:
            grab(f"hud-{i:02d}",ui=True)

    if "short" in args.sets:
        return
    # Longer input sequences cover spin-up, powered fire, charge/release and zoom.
    for i in [6,16,19,20,21]:
        page.evaluate("""i=>{
          const g=seriousTed.g,p=g.p;
          ST.equip(g,i);g.bullets.length=0;
          for(let j=0;j<180;j++)ST.update(g,{},.01);
          seriousTed.render.draw(1.8,g.time);
          seriousTed.render.draw(.01,g.time);
          g.shotDt=.033;
        }""",i)
        steps=[1,2,3,6,9,15,22,32,40,55,79,102]
        for j,step in enumerate(steps):
            grab(f"folge-{i:02d}-{j:02d}",f"""
              for(let k={steps[j-1] if j else 0};k<{step};k++){{
                for(let q=0;q<4;q++)ST.update(g,{{fire:{i}!==20&&k<({i}===21?32:80),alt:{i}===20&&(k===0||k===31)}},1/120);
                render.draw(1/30,g.time);
              }}
            """)

def actors():
    start("lab",2)
    for i in range(29):
        page.evaluate("""i=>{
          const g=seriousTed.g,p=g.p;g.enemies.length=0;
          const e=ST.spawn(g,i,0,0), distance=Math.max(2.7,e.r*3.75,e.t.fly?0:e.t.y*2.6);
          e.yaw=.39;e.wind=0;e.clock=3.27;
          Object.assign(p,{x:0,y:e.y+.29*e.r,z:distance,yaw:0,pitch:-.066,weapon:17});
          g.time+=1.7;p.swap=.092;p.previous=17;seriousTed.render.draw(.32,g.time);
        }""",i)
        grab(f"gegner-{i:02d}")
        if i in [3,5,7,11,14,16,17,22,28]:
            grab(f"angriff-{i:02d}", "const e=g.enemies[0];e.wind=e.t.wind*.18;e.clock+=.44;e.tx=p.x;e.tz=p.z;g.time+=.44;")
        if i in [18,19,20,21,25,26,27]:
            for phase in (2,3):
                grab(f"boss-{i:02d}-{phase}", f"g.enemies[0].phase={phase};g.enemies[0].clock+=.62;g.enemies[0].hp*=.44;g.time+=.62;")

def maps():
    for i in range(8):
        start("campaign",i)
        for j in range(3):
            page.evaluate("""i=>{
              const g=seriousTed.g,p=g.p,c=g.map.centres[i];
              const gate=g.map.links[i-1];
              if(i) {
                g.enemies.length=g.bullets.length=g.marks.length=0;
                ST.enter(g,i);
              }
              const x=gate?gate.x:0, z=i?c.z+c.d/2-5:36;
              Object.assign(p,{x,z,y:g.map.height(x,z)+1.68,yaw:Math.atan2(c.x-x,z-c.z),pitch:.078});
              g.time+=1;g.world+=1;g.talk=g.toast=0;
              for(const e of g.enemies)e.yaw=Math.atan2(p.x-e.x,p.z-e.z);
            }""",j)
            grab(f"mission-{i+1}-{j+1}",ui=True)
        grab(f"panorama-{i+1}","const c=g.map.centres[2];p.x=c.x-20;p.y=g.map.datum(c.z)+11;p.z=c.z+42;p.pitch=-.18;p.yaw=.49;")
        if i in [0,2,5,7]:
            grab(f"formation-{i+1}", """
              g.enemies.length=g.bullets.length=0;
              g.limit=300;g.task=null;g.world+=2;
              const c=g.map.centres[2];
              g.reserves.length=0;
              Object.assign(p,{x:c.x,z:c.z+38,y:g.map.datum(c.z)+6.4,pitch:-.12,yaw:0});
              ST.enlist(g,300,[0,11,8,6,23,9,24,15,5,17,14,28]);
              if(g.enemies.length!==300)throw Error('Incomplete assault');
              for(let step=0;step<270;step++){
                ST.crowd(g,1/90); g.world+=1/90; g.time+=1/90;
              }
              render.draw(.04,g.time);
            """)

def action():
    # Approach shots at player eye height, including the new parallel crossings.
    locations = [
        ("werkstatt", 0, 1, 7, -131, -.15, .13, ""),
        ("weide", 0, 1, 36, -120, .1, .035, "ST.direct(g,{},.01);g.world+=.5;"),
        ("flussbett", 1, 1, -23, -253, .18, .1, "g.map.activated[1]=0;"),
        ("sonnentor", 2, 0, -39, -54, -.1, .13, ""),
        ("westgalerie", 2, 1, -72, -157, -.08, .055, ""),
        ("siegel", 2, 1, -37, -218, .45, -.08,
         "p.x=-35;p.z=-225;ST.direct(g,{},.02);g.world+=.82;p.x=-37;p.z=-218;"),
        ("kuehlraum", 3, 1, 59, -139, .27, .12, ""),
        ("viadukt", 4, 0, -45, -56, -.25, .12, ""),
        ("schleuse", 5, 1, 16, -162, -.83, -.18,
         "g.defended.push(0);g.map.state.drain=0;"),
        ("presse", 6, 1, -26, -129, .22, .16,
         "g.task={kind:'escape',deadline:g.time+12.23,x:-22,z:-223};"),
        ("glassteg", 7, 1, 28, -269, .26, -.25, "g.map.activated[0]=0;"),
        ("hangar", 7, 2, 38, -417, .62, .21, "g.map.state.hangar=0;"),
    ]
    for name, mission, area, x, z, yaw, pitch, effect in locations:
        start("campaign", mission)
        grab(name, f"""
            g.enemies.length=g.bullets.length=g.marks.length=0;
            ST.enter(g,{area});g.enemies.length=g.reserves.length=0;
            g.time=g.world=3;g.talk=g.toast=0;
            Object.assign(p,{{x:{x},z:{z},y:g.map.height({x},{z})+1.68,yaw:{yaw},pitch:{pitch}}});
            {effect}
            render.draw(.1,g.time);
        """)
    start("lab", 4)
    grab("flughoehen", """
        g.enemies.length=0;Object.assign(p,{x:0,y:1.68,z:20,pitch:.26,yaw:0});
        for(const [id,x,z] of [[1,-8,1],[6,1,-4],[14,-9,-14],[13,10,-7],[0,1,1],[11,-4,-5]]) {
          const e=ST.spawn(g,id,x,z);e.yaw=Math.atan2(-e.x,p.z-e.z);
        }
    """)


def reactions():
    start("lab", 2)
    for i in range(29):
        for far in [False, True]:
            label = f"{i:02d}-{'fern' if far else 'nah'}"
            grab("treffer-"+label, f"""
               g.enemies.length=0;g.world+=5;g.time+=5;
               const e=ST.spawn(g,{i},0,0);
               const distance={42 if far else 0} || Math.max(4.8,e.r*5.1,e.t.y*1.38);
               Object.assign(p,{{x:0,y:e.t.fly?2.5:e.y+.28*e.r,z:distance,yaw:0,
                 pitch:Math.atan2(e.t.fly?e.y-2.5:-.28*e.r,distance),weapon:17}});
               e.yaw=.31;
               ST.hit(g,e,Math.max(3,e.hp*.38),false,false,2,-1,{{x:e.x+e.r*.61,y:e.y+.39*e.r,z:e.z}});
               ST.update(g,{{}},.063);
               render.draw(.061,g.time);
            """)
            grab("sturz-"+label, """
               const e=g.enemies[0];
               ST.hit(g,e,1e6,false,false,7,-1,{originX:-6,originZ:4,blast:true});
               const age=e.t.boss?1.33:e.t.fly?.56:.37;
               ST.update(g,{},age);render.draw(.016,g.time);
            """)


def sequences(assault_only=False):
    # Fixed camera and input for the comparison. Four simulation steps per draw, two draws per saved frame.
    scenes = [
        ('sandfront','campaign',2, """Object.assign(p,{x:0,z:13,y:2.05,pitch:-.02});""", 'false', 9),
        ('ueberleben','survival',2, """Object.assign(p,{x:0,z:16,y:1.7,pitch:.01});""", 'false', 7),
        ('wrack','campaign',0, """g.enemies.length=0;Object.assign(p,{x:4,z:-8,y:1.68,yaw:.525,pitch:.235});""", 'false', 4),
        ('flammenwerfer','lab',2,"""g.enemies.length=0;ST.equip(g,19);p.z=16;
          for(let k=0;k<100;k++)ST.update(g,{},.01);
          for(const x of [-3,-1.2,1.2,3])ST.spawn(g,2,x,4);""", '(k>5&&k<35)||(k>48&&k<72)', 4),
        ('explosion','lab',2,"""g.enemies.length=0;ST.equip(g,7);p.z=16;
          for(let k=0;k<100;k++)ST.update(g,{},.01);
          ST.spawn(g,2,0,-1);""", 'k===6', 3),
        ('rauch','lab',2,"""g.enemies.length=0;ST.equip(g,2);p.z=16;
          for(let k=0;k<100;k++)ST.update(g,{},.01);""", 'k===6||k===42', 3),
    ]
    if assault_only:
        scenes = [('ansturm','survival',2, """
            g.limit=300;g.hazard=100;g.enemies.length=0;
            ST.enlist(g,300,[0,11,8,6,23,9,24,15,5,17,14,28]);
            if(g.enemies.length!==300)throw Error('Incomplete assault');
            p.owned[19]=true;p.ammo[4]=250;ST.equip(g,19);
        """, 'k>118 && (k<166 || k>178)', 9)]
    for name,mode,id,setup,fire,seconds in scenes:
        start(mode,id)
        page.evaluate("""code=>{
          const {g,render}=seriousTed,p=g.p;
          g.p.power[3]=90;
          eval(code);
          render.draw(.1,g.time);
        }""",setup)
        for i in range(seconds*12):
            frame=page.evaluate("""([i,fire,scene])=>{
              const {g,render}=seriousTed,p=g.p;
              for(let k=i*2;k<i*2+2;k++){
                if(scene==='flammenwerfer')p.yaw=-.205*Math.cos(k*.079);
                if(scene==='ansturm' && k>118)p.yaw=.285*Math.sin((k-118)*.067);
                const pressed=eval(fire);
                for(let step=0;step<4;step++)ST.update(g,{fire:pressed},1/96);
                render.draw(1/24,g.time);
              }
              return document.getElementById('world').toDataURL('image/jpeg',.87).split(',')[1];
            }""",[i,fire,name])
            (args.folder/f"{name}-{i:03d}.jpg").write_bytes(base64.b64decode(frame))
            assert not errors, errors[:3]
        print(name, 'OK', flush=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome",args=["--enable-webgl","--ignore-gpu-blocklist","--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":1280,"height":720})
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.on("console", lambda msg:errors.append(msg.text) if msg.type=="error" else None)
    # Stop just the browser loop. Advance the game's own simulation clock per shot.
    page.add_init_script("window.requestAnimationFrame=()=>1;")
    page.goto((ROOT/"serious-ted"/"index.html").as_uri()+"?test")
    page.evaluate("document.fonts.ready")
    assert not errors, errors
    for key,run in [("guns",guns),("actors",actors),("maps",maps),("action",action),("reactions",reactions),("sequences",sequences)]:
        if key in args.sets:
            run()
            print(key, "OK", flush=True)
    if "assault" in args.sets:
        sequences(assault_only=True)
    browser.close()
assert not errors, errors
