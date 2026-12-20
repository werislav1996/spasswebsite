"""Record real-time WebGL and the game's Web Audio mix to a local WebM file."""
import argparse
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("output", type=Path)
parser.add_argument("scene", choices=["saw", "hall", "gallery", "cannon"])
args = parser.parse_args()
args.output.parent.mkdir(parents=True, exist_ok=True)
driver = (ROOT / "tests" / "serious-ted-route.cjs").read_text(encoding="utf-8")
driver = driver[driver.index("function pilot("):driver.index("function play(")]
errors = []
with sync_playwright() as pw, args.output.open("wb") as target:
    browser = pw.chromium.launch(channel="chrome", args=[
        "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader",
        "--autoplay-policy=no-user-gesture-required",
        # Chrome can stall the captured 2D overlay for several seconds when
        # the WebGL context and video encoder share the GPU. Keep WebGL active.
        *(["--disable-accelerated-2d-canvas", "--disable-accelerated-video-encode"] if args.scene == "cannon" else []),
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
      const saw=scene==='saw',cannon=scene==='cannon',app=seriousTed;
      app.settings.guide=0;
      if(saw || cannon) app.settings.music=0;
      app.audio.unlock();
      app.start(saw?'lab':'campaign',2);
      const {g,render,audio}=app,p=g.p;
      if(saw) {
        g.enemies.length=0;
        p.z=10;
        ST.equip(g,16);
      }
      render.adapt(1);
      const canvas=document.getElementById('world');
      function cannonScene() {
        // Campaign geometry, stationary laboratory target. Restore the same
        // line for each take and measure the actual projectile and contact.
        g.mode='lab';
        g.enemies.length=g.reserves.length=g.pending.length=0;
        Object.assign(p,{x:-12,z:28,y:g.map.height(-12,28)+1.68,weapon:21});
        const column=g.map.blocks.find(b=>b.site==='pillar' && b.x===-15 && b.z===16);
        const film=document.createElement('canvas'),ctx=film.getContext('2d',{alpha:false});
        film.width=canvas.width;film.height=canvas.height;
        let target=ST.spawn(g,0,-12,10),ball,full=false;
        target.yaw=0;
        const emit=g.emit;
        g.emit=(kind,a,...rest)=>{
          if(kind==='impact' && a.source===21)seen.add(full?'leak':'clear');
          if(kind==='surface' && a.block===column) {
            seen.add(full?'blocked':'early');
            ball={x:a.x+a.normal.x*ball.radius,z:a.z+a.normal.z*ball.radius,radius:ball.radius};
          }
          emit(kind,a,...rest);
        };
        function step(i){
          if(i===360) {
            full=true;
            ball=null;
            g.bullets.length=0;
            target=ST.spawn(g,0,-12,10);
            target.yaw=0;
          }
          if(i===120) ST.fire(g); // Exact uncharged baseline.
          ST.update(g,{fire:i>=384 && i<540},dt);
          const b=g.bullets[0];
          if(b)ball={x:b.x,z:b.z,radius:b.radius};
        }
        function draw(slow){
          // The inset retains the physical radius even when the world
          // renderer shrinks the projectile close to the camera.
          const x=v=>142+(v+12)*11, y=v=>108+(v-10)*11;
          const dot=(a,r,c)=>{
            ctx.fillStyle=c;ctx.beginPath();ctx.arc(x(a.x),y(a.z),r,0,Math.PI*2);ctx.fill();
          };
          const text=(s,u,v,size,c='#fff')=>{
            ctx.font='bold '+size+'px Arial';ctx.fillStyle=c;ctx.fillText(s,u,v);
          };
          ctx.drawImage(canvas,0,0);
          ctx.fillStyle='rgba(5,22,31,.86)';ctx.fillRect(18,18,208,363);
          ctx.fillStyle='#ffbf42';ctx.fillRect(18,18,4,57);
          text('SONNENHOF    /    x = −12 m',34,40,13,'#ffcf70');
          text(full?'02   Volle Ladung':'01   Kurze Ladung',34,65,19);
          ctx.fillStyle='#18414d';ctx.fillRect(30,81,184,248);
          ctx.fillStyle='#88b0bd';ctx.fillRect(141,108,2,198);
          ctx.fillStyle='#c59e6b';
          ctx.fillRect(x(column.x-column.w/2),y(column.z-column.d/2),column.w*11,column.d*11);
          text('Säule',41,179,14);text('Ted',41,311,14);text('Ziel',41,113,14);
          dot(p,6,'#76f8ff');dot(target,6,target.hp>0?'#ff604f':'#94a8ae');
          if(ball && ball.z>=9)dot(ball,11*ball.radius,'#ffe86e');
          if(slow)text('1/4 Tempo',41,263,13,'#84f2fa');
          const r=ball?.radius??(.53+.79*p.charge);
          text('Radius '+r.toFixed(2).replace('.',',')+' m',34,350,14,'#ffcf70');
          if(full?seen.has('blocked'):seen.has('clear'))
            text(full?'An der Säule gestoppt':'Ziel getroffen',34,370,14,'#84f2fa');
        }
        return {film,step,draw,slow:i=>(i>=120 && i<180)||(i>=540 && i<600)};
      }
      const comparison=cannon?cannonScene():null;
      render.draw(.01,0);
      const tracks=[...(comparison?.film??canvas).captureStream(30).getVideoTracks(),...sink.stream.getAudioTracks()];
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
      const dt=(saw || cannon)?1/120:1/40;
      function lab(t) {
        // A free run, an organic and an armoured target, a miss and a weapon change.
        if(i===294 || i===641) {
          const target=ST.spawn(g,i===294?11:7,0,p.z-3.45);
          target.yaw=0;
        }
        if(i===1000) ST.equip(g,17);
        return {fire:(t>1.15 && t<3.45)||(t>4.95 && t<6.42)||(t>7.26 && t<8.09)};
      }
      if(cannon){
        // Let the first model and terrain shaders finish before the first take.
        for(let frame=0;frame<15;frame++){
          await new Promise(nextFrame);
          render.draw(.015,0);
          comparison.draw(false);
        }
      }
      recorder.start(1800);
      let last=performance.now();
      while(g.status==='play' && (cannon?g.time<6:elapsed<(saw?9.1:240))){
        const now=await new Promise(nextFrame);
        const slow=comparison?.slow(i);
        const delta=Math.max(0,Math.min(.35,(now-last)/1000))*(slow ? .25 : 1);last=now;
        carry+=delta;
        while(carry+1e-7>=dt && g.status==='play') {
          if(cannon)comparison.step(i);
          else ST.update(g,saw?lab(i*dt):pilot(g,i*dt,scene),dt);
          i++;carry-=dt;
          if(g.area===1 && g.p.x < -73 && g.p.z < -176 && g.p.z > -207)seen.add('gallery');
          if(saw && p.sawLoad>.56)seen.add(p.sawMetal?'metal':'organic');
        }
        elapsed+=delta;frames++;
        audio.tick(g,false);ST.hud(g,app.settings);render.draw(delta,elapsed);
        comparison?.draw(slow);
        meter.getFloatTimeDomainData(sample);
        const amp=Math.sqrt(sample.reduce((s,v)=>s+v*v,0)/sample.length);
        const key=cannon?'shot'+g.shots:!saw?'music':
          p.weapon!==16?'swap':p.sawLoad>.45?'cut':p.sawRPM>.95?'rev':'idle';
        levels[key]=Math.max(levels[key]||0,amp);
      }
      recorder.stop();await closed;await write;
      return {seconds:g.time,frames,levels,seen:Array.from(seen),status:g.status,kills:g.kills};
    }""", args.scene)
    print(args.scene, result, flush=True)
    assert not errors, errors
    assert target.tell() > 25000
    if args.scene == "cannon":
        assert result["kills"] == 1 and set(result["seen"]) == {"clear", "blocked"}
        assert min(result["levels"][key] for key in ["shot1", "shot2"]) > .002
    elif args.scene == "saw":
        assert result["kills"] == 2 and set(result["seen"]) == {"organic", "metal"}
        assert min(result["levels"][key] for key in ["idle", "cut", "rev"]) > .002
    else:
        assert result["status"] == "won" and result["levels"]["music"] > .002
        assert ("gallery" in result["seen"]) == (args.scene == "gallery")
    browser.close()
