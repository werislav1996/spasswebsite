"""Record real-time WebGL and the game's Web Audio mix to a local WebM file."""
import argparse
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("output", type=Path)
parser.add_argument("scene", choices=["saw", "hall", "gallery"])
args = parser.parse_args()
args.output.parent.mkdir(parents=True, exist_ok=True)
driver = (ROOT / "tests" / "serious-ted-route.cjs").read_text(encoding="utf-8")
driver = driver[driver.index("function pilot("):driver.index("function play(")]
errors = []
with sync_playwright() as pw, args.output.open("wb") as target:
    browser = pw.chromium.launch(channel="chrome", args=[
        "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader",
        "--autoplay-policy=no-user-gesture-required",
    ])
    page = browser.new_page(viewport={"width": 960, "height": 540})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.expose_function("writeVideoPart", lambda data: target.write(base64.b64decode(data)))
    # Split the final limiter to a recorder and meter, without changing the game mix.
    page.add_init_script("""
      window.nextFrame = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = () => 1;
      window.AudioContext = class extends AudioContext {
        createDynamicsCompressor(){
          const node=super.createDynamicsCompressor();
          // The shared foley bank creates a second, effects-only compressor.
          if(window.sink)return node;
          window.sink=this.createMediaStreamDestination();
          window.meter=this.createAnalyser();
          node.connect(sink);node.connect(meter);
          return node;
        }
      };
    """)
    page.goto((ROOT/"serious-ted"/"index.html").as_uri()+"?test")
    result = page.evaluate("""async scene => {
      """ + driver + """
      const saw=scene==='saw',app=seriousTed;
      app.settings.guide=0;
      if(saw) app.settings.music=0;
      app.audio.unlock();
      app.start(saw?'lab':'campaign',2);
      const {g,render,audio}=app,p=g.p;
      if(saw) {
        g.enemies.length=0;
        p.z=10;
        ST.equip(g,16);
      }
      render.adapt(1);
      render.draw(.01,0);
      const canvas=document.getElementById('world');
      const tracks=[...canvas.captureStream(30).getVideoTracks(),...sink.stream.getAudioTracks()];
      const recorder=new MediaRecorder(new MediaStream(tracks), {
        mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:3700000,audioBitsPerSecond:160000
      });
      let write=Promise.resolve();
      recorder.ondataavailable=({data})=>{
        write=write.then(async()=>{
          const bytes=new Uint8Array(await data.arrayBuffer());
          let binary='';
          for(let i=0;i<bytes.length;i+=24576)binary+=String.fromCharCode(...bytes.subarray(i,i+24576));
          await writeVideoPart(btoa(binary));
        });
      };
      const closed=new Promise(resolve=>recorder.onstop=()=>resolve());
      const sample=new Float32Array(meter.fftSize),levels={},seen=new Set();
      let i=0,frames=0,elapsed=0,carry=0;
      const dt=saw?1/120:1/40;
      function lab(t) {
        // A free run, an organic and an armoured target, a miss and a weapon change.
        if(i===294 || i===641) {
          const target=ST.spawn(g,i===294?11:7,0,p.z-3.45);
          target.yaw=0;
        }
        if(i===1000) ST.equip(g,17);
        return {fire:(t>1.15 && t<3.45)||(t>4.95 && t<6.42)||(t>7.26 && t<8.09)};
      }
      recorder.start(1800);
      let last=performance.now();
      while(g.status==='play' && elapsed<(saw?9.1:240)){
        const now=await new Promise(nextFrame);
        const delta=Math.max(0,Math.min(.35,(now-last)/1000));last=now;
        carry+=delta;
        while(carry+1e-7>=dt && g.status==='play') {
          const input=saw?lab(i*dt):pilot(g,i*dt,scene);
          ST.update(g,input,dt);i++;carry-=dt;
          if(g.area===1 && g.p.x < -73 && g.p.z < -176 && g.p.z > -207)seen.add('gallery');
          if(saw && p.sawLoad>.56)seen.add(p.sawMetal?'metal':'organic');
        }
        elapsed+=delta;frames++;
        audio.tick(g,false);ST.hud(g,app.settings);render.draw(delta,elapsed);
        meter.getFloatTimeDomainData(sample);
        const amp=Math.sqrt(sample.reduce((s,v)=>s+v*v,0)/sample.length);
        const key=!saw?'music':p.weapon!==16?'swap':p.sawLoad>.45?'cut':p.sawRPM>.95?'rev':'idle';
        levels[key]=Math.max(levels[key]||0,amp);
      }
      recorder.stop();await closed;await write;
      return {seconds:g.time,frames,levels,seen:Array.from(seen),status:g.status,kills:g.kills};
    }""", args.scene)
    print(args.scene, result, flush=True)
    assert not errors, errors
    assert target.tell() > 25000
    if args.scene == "saw":
        assert result["kills"] == 2 and set(result["seen"]) == {"organic", "metal"}
        assert min(result["levels"][key] for key in ["idle", "cut", "rev"]) > .002
    else:
        assert result["status"] == "won" and result["levels"]["music"] > .002
        assert ("gallery" in result["seen"]) == (args.scene == "gallery")
    browser.close()
