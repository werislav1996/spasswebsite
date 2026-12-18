"""Render terrain, chambers and fracture states without a local server.

Run from tedolution/world with Python, Playwright and Chrome installed.
The asset handler serves only this game's scenery modules and local Three.js.
"""
import base64
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parent.parent
site = game.parent
source = {"/world.js": game / "world.js", "/three.js": site / "assets/cast/three.min.js"}
source.update({"/world/" + f.name: f for f in (game / "world").glob("*.js")})


def route(request):
    url = request.request.url.split("https://aurelis.invalid")[-1]
    if url == "/":
        request.fulfill(content_type="text/html", body='<body style="margin:0"><script src="three.js"></script>')
    elif url in source:
        request.fulfill(content_type="application/javascript", path=source[url])
    else:
        request.fulfill(status=404)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 800, "height": 450})
    page.route("**/*", route)
    page.on("console", lambda m: print(m.text, file=sys.stderr) if m.type == "error" else None)
    page.goto("https://aurelis.invalid/")
    page.evaluate("""async()=>{
      const T=THREE, {buildWorld}=await import('/world.js');
      const scene=new T.Scene(), renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      document.body.appendChild(renderer.domElement);
      renderer.setSize(innerWidth,innerHeight);
      renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.17;
      const cam=new T.PerspectiveCamera(63,innerWidth/innerHeight,.06,300);
      window.review=([chapter,x,z,y,yaw=0,pitch=-.09,blast=0])=>{
        const w=buildWorld(scene,chapter,2);
        cam.position.set(x,y+w.ground(x,z),z);cam.rotation.set(pitch,yaw,0,'YXZ');
        if(blast){
          const a=w.rooms[0];
          w.impact({type:'explode',x:a.x+3.2,y:w.ground(a.x,a.z)+1.5,z:a.z+a.half,power:550,radius:5.1});
          for(let i=0;i<blast;i++)w.update(i/60,1/60);
        }
        w.update(11,.016,{stage:2,power:1});
        renderer.render(scene,cam);
        const frame=renderer.domElement.toDataURL('image/jpeg',.87);
        w.dispose();
        return frame;
      }
    }""")
    views = sys.argv[1:] or ["1,-11,-21,2,0,.14", "1,-11,-31,2", "1,-11,-21,2,0,.14,22", "5,0,3,2,0,.11"]
    for index,view in enumerate(views):
        data=page.evaluate("(v)=>review(v)", [float(arg) for arg in view.split(",")])
        path=game / "world" / ("proof-%s.jpg" % index)
        path.write_bytes(base64.b64decode(data.split(",")[1]))
        print(view, path.name, flush=True)
    browser.close()
