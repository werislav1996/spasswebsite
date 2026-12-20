"""Exercise the arsenal with Chrome, Firefox, WebKit or another Chromium channel."""
import base64
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from rex_browser import REPORTS, game_url, launch, monitor

name = os.getenv("REX_BROWSER", "chrome")
errors = []
screens = {}
missing = {}


def resize(page, width, height):
    page.set_viewport_size({"width": width, "height": height})
    page.wait_for_function("""([w,h])=>{
      const weather=document.querySelector('#weather');
      return innerWidth===w && innerHeight===h && weather.width===w && weather.height===h;
    }""", arg=[width, height])


def capture(page, title):
    # A WebGL draw and the browser compositor can be several frames apart.
    page.evaluate("""async()=>{for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)}""")
    path = out / (title+".jpg") if not title.startswith("live-") or "REX_OUT" in os.environ else None
    data = page.screenshot(path=path, type="jpeg", quality=91)
    # Inspect the actual composite, independent of the WebGL readback. Ignore
    # borders, HUD buttons, stage labels and the two archive navigation arrows.
    contrast = page.evaluate("""async data=>{
      const image=new Image();
      image.src='data:image/jpeg;base64,'+data;
      await image.decode();
      const archive=!document.querySelector('#archive').hidden;
      const bounds=document.querySelector(archive?'#exhibit':'#screen').getBoundingClientRect();
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      canvas.width=180;canvas.height=100;
      ctx.drawImage(image,bounds.x+.2*bounds.width,bounds.y+.24*bounds.height,
        bounds.width*.6,bounds.height*.52,0,0,180,100);
      const pixels=ctx.getImageData(0,0,180,100).data;
      let edges=0;
      for(let i=0;i<pixels.length-720;i+=4){
        if(Math.abs(pixels[i+1]-pixels[i+721])>16)edges++;
      }
      return edges;
    }""",base64.b64encode(data).decode("ascii"))
    screens[title] = contrast
    if contrast < 650:
        # A screenshot can lose the WebGL layer even when pixels are present
        # in the canvas. Keep both results, and fail on a blank source canvas.
        edges = page.evaluate("""async()=>{
          const archive=!document.querySelector('#archive').hidden;
          const c=document.querySelector(archive?'#exhibit':'#screen');
          if(archive)document.querySelector('#grade [aria-pressed=true]').click();
          return new Promise(resolve=>requestAnimationFrame(()=>{
            if(window.step)step(1,0);
            const sample=document.createElement('canvas'),pen=sample.getContext('2d');
            sample.width=180;sample.height=100;
            pen.drawImage(c,0,0,180,100);
            const data=pen.getImageData(0,0,180,100).data;
            let n=0;
            for(let i=1;i<data.length-720;i+=4)if(Math.abs(data[i]-data[i+720])>16)n++;
            resolve(n);
          }));
        }""")
        if edges < 150:
            raise AssertionError(f"Missing WebGL content in {title} ({edges} edges)")
        missing[title] = edges
        print(f"Low screenshot contrast in {title} ({contrast} edges), canvas {edges}", flush=True)


def webgl_control(browser):
    # Isolate the screenshot path from game code, Three.js and assets.
    probe = browser.new_page(viewport={"width": 320, "height": 240})
    probe.set_content("""<body style="margin:0;background:blue"><canvas></canvas>
      <script>
        const c=document.querySelector('canvas'),gl=c.getContext('webgl2');
        function paint(){
          if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
          gl.clearColor(1,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
        }
        function loop(){paint();requestAnimationFrame(loop)}loop();
      </script>""")
    colors = []
    for width,height in [(320,240),(240,320)]:
        probe.set_viewport_size({"width":width,"height":height})
        probe.wait_for_function("c.width===innerWidth&&c.height===innerHeight")
        probe.evaluate("async()=>{for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)}")
        png=base64.b64encode(probe.screenshot()).decode("ascii")
        colors.append(probe.evaluate("""async png=>{
          const img=new Image();img.src='data:image/png;base64,'+png;await img.decode();
          const ctx=document.createElement('canvas').getContext('2d');
          ctx.drawImage(img,0,0);
          const pixel=new Uint8Array(4);paint();gl.readPixels(20,20,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          return {webgl:[...pixel],screenshot:[...ctx.getImageData(20,20,1,1).data]};
        }""",png))
    probe.close()
    return colors


with game_url() as url, sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = launch(pw, name)
    REPORTS.mkdir(exist_ok=True, parents=True)
    out = Path(os.getenv("REX_OUT", REPORTS if name == "chrome" else tmp))
    out.mkdir(exist_ok=True, parents=True)
    page = browser.new_page(viewport={"width": 1280, "height": 720}, has_touch=True)
    monitor(page, errors)
    # Stop only the game's RAF. Each step invokes the actual input, sound, HUD,
    # simulation and rendering code. Native RAF continues to pace the stress test.
    page.add_init_script("""
    const native=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'?(window.rexFrame=f,1):native(f);
    let clock=1000;
    window.step=(n=1,ms=100)=>{while(n--)rexFrame(clock+=ms)};
    """)
    page.goto(url)
    ev = page.evaluate
    def shot(title):
        capture(page, title)
    ev("""localStorage.setItem('rex-1957.v1', JSON.stringify({touchOpt:false,hero:1,
        mute:true,captions:false,runs:[{round:7,kills:65,earned:7000,date:10000,hero:1}]}))""")
    page.reload()
    page.click('[data-panel="archive"]')
    ev("""()=>{
      window.selectProp=(id,l)=>{
        const cat=document.querySelector('#category'),pick=document.querySelector('#catalog');
        const mode=Rex.gear[id].classic?'classic':'ted';
        if(cat.value!==mode){cat.value=mode;cat.onchange()}
        pick.value=id;pick.onchange();document.querySelectorAll('#grade button')[l].click();
        step();
      };
      selectProp(23,1);
    }""")
    page.mouse.move(390,320)
    page.mouse.down()
    page.mouse.move(433,335,steps=3)
    page.mouse.up()
    ev("step()")
    shot("lexikon")
    # Every variant is rendered and read back. Compare unlabelled series images.
    count = ev("""()=>{
      const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d'),canvas=document.querySelector('#exhibit');
      sheet.width=1920;sheet.height=8*185+65;
      ctx.fillStyle='#0f191d';ctx.fillRect(0,0,sheet.width,sheet.height);
      ctx.fillStyle='#ecc48b';ctx.font='bold 25px monospace';
      ctx.fillText('REX   /   REQUISITENARCHIV      30 KLASSIKER     +     18 TED-SPEZIAL',24,39);
      const sample=document.createElement('canvas');sample.width=250;sample.height=120;
      const pen=sample.getContext('2d',{willReadFrequently:true}),images=new Set();
      const check=(v,msg)=>{if(!v)throw Error(msg)};
      const guns=[...Rex.gear].sort((a,b)=>b.classic-a.classic||a.family-b.family||a.id-b.id);
      let count=0;
      for(const [i,g] of guns.entries()){
        const levels=new Set();
        for(let l=0;l<4;l++){
          selectProp(g.id,l);
          const model=Rex.collection().prop.preview(g.id,'archive',l,4,false);
          model.updateMatrixWorld(true);
          let meshes=0,vertices=0;
          model.traverseVisible(o=>{
            if(o.isMesh){
              check(o.geometry.attributes.position.count>=3&&o.matrixWorld.elements.every(Number.isFinite),g.name);
              meshes++;vertices+=o.geometry.attributes.position.count*(o.isInstancedMesh?o.count:1);
            }
          });
          // Each moving casting is one indexed mesh. Count its actual vertices.
          check(g.classic?meshes>=2&&vertices>450:meshes>6,g.name+' geometry');
          if(g.classic)check(model.getObjectByName('receiver')&&model.getObjectByName('magazine'),g.model+' parts');
          pen.clearRect(0,0,250,120);pen.drawImage(canvas,0,0,250,120);
          const data=pen.getImageData(0,0,250,120).data;
          let ink=0,hash=7;
          for(let j=3;j<data.length;j+=4){
            if(data[j])ink++;
            hash=Math.imul(31,hash)+data[j-2]|0;
          }
          check(ink>230,g.name+' silhouette '+ink);
          levels.add(hash);count++;
          if(l===0){
            images.add(hash);
            const x=i%6*320,y=Math.floor(i/6)*185+65;
            ctx.fillStyle=i%2?'#29383e':'#25343b';ctx.fillRect(x+2,y+2,316,181);
            ctx.drawImage(canvas,x+5,y+4,310,148);
            ctx.fillStyle='#f5dfb5';ctx.font='bold 16px monospace';
            ctx.fillText(String(g.id).padStart(2,'0')+'   '+(g.model||g.name),x+17,y+166);
          }
        }
        check(levels.size===4,g.name+' tiers');
      }
      check(images.size===48,'Duplicate series');
      window.sheet=sheet;return count;
    }""")
    assert count == 192
    (out / "vergleich.jpg").write_bytes(base64.b64decode(ev("sheet.toDataURL('image/jpeg',.94).split(',')[1]")))
    for i, title in enumerate(["serie", "goldkopie", "polarlicht", "premiere"]):
        ev("l=>selectProp(38,l)",i)
        shot(title)
    ev("selectProp(16,2)")
    shot("ted-spezial")
    page.keyboard.press("Escape")
    page.click("#start")
    ev("""()=>{
      const game=rexGame,m=game.match;
      Object.assign(window,{m,w:game.world});
      Object.assign(m,{open:new Set(Rex.rooms.keys()),power:true,time:10,points:42000,round:12,countdown:0,remaining:5,nextSpawn:500});
      m.rebuild();
      window.locate=(kind,id=0,d=1.83)=>{
        const s=Rex.sites.find(s=>s.id===id&&s.kind===kind&&(kind!=='box'||s.r===m.boxRoom));
        Object.assign(m.player,{x:s.x-s.dx*d,z:s.z-s.dz*d,yaw:-s.face,pitch:0,upper:false});
        if(m.closest()!==s)throw Error('site '+kind+' '+id);
      };
      step(3);locate('wall',23);step(3);
    }""")
    shot("wand")
    page.keyboard.press("e")
    ev("step(11)")
    assert ev("m.item.id") == 23
    ev("Object.assign(m.player,{x:0,z:24.5,yaw:0,pitch:0});step(4)")
    shot("ego")
    page.keyboard.press("i")
    ev("step(7)")
    shot("inspektion")
    page.keyboard.press("i")
    ev("m.give(44);step(11)")
    page.keyboard.down("c")
    ev("step(9)")
    shot("visier")
    page.keyboard.up("c")
    ev("m.give(38);step(11);m.item.ammo=2")
    page.keyboard.press("r")
    ev("step(7)")
    shot("nachladen")
    page.keyboard.press("q")
    ev("step(4)")
    assert ev("m.reload===0&&m.slots[1].ammo===2")
    ev("locate('box');m.random=()=>.85;m.use();step(15)")
    shot("kiste-lauf")
    ev("step(19)")
    ev('m.player.z+=Math.cos(m.player.yaw)*1.05;m.player.x-=Math.sin(m.player.yaw)*1.05;step(1)')
    shot("kiste")
    ev("locate('box')")
    ev("m.use();m.use();step(13);locate('upgrade');m.use();step(13)")
    assert ev("!!m.pack")
    ev('m.player.z+=Math.cos(m.player.yaw)*1.25;m.player.x-=Math.sin(m.player.yaw)*1.25;step(1)')
    shot("presse")
    ev("step(17)")
    assert ev("!m.pack&&m.item.level===1&&m.item.full")
    # Exercise all poses at every tier, checking for non-finite transforms.
    ev("""()=>{
      const hands=w.handCam;
      for(const g of Rex.gear){
        m.give(g.id);
        for(let level=0;level<4;level++){
          m.item.level=level;m.restock(m.item);m.item.ammo=0;m.fill();
          for(const f of [0,.3,.53,.84,1]){
            m.reload=m.reloadDuration*(1-f);
            const flash=w.prop(m,m.time,[],16/9,.1,{reduce:false});
            hands.updateMatrixWorld(true);
            if(!flash.matrixWorld.elements.every(Number.isFinite))throw Error(g.name);
          }
          m.item.ammo=1;m.reload=0;
        }
      }
      m.change(0);step(4);
    }""")
    ev("rexGame.menu()")
    page.reload()
    assert ev("JSON.parse(localStorage.getItem('rex-1957.v1')).runs[0].earned===7000")
    assert ev("JSON.parse(localStorage.getItem('rex-1957.v1')).found.includes(23)")
    resize(page, 390, 844)
    page.click('[data-panel="archive"]')
    ev("step()")
    shot("lexikon-hoch")
    resize(page, 844, 390)
    ev("step()")
    shot("lexikon-quer")
    page.keyboard.press("Escape")
    page.click('[data-panel="settings"]')
    page.check("#touchOpt")
    page.uncheck("#mute")
    page.click("#settings .close")
    page.click("#start")
    ev("""()=>{
      window.m=rexGame.match;window.w=rexGame.world;
      Object.assign(m,{time:9,countdown:0,round:50,remaining:5,nextSpawn:500});
      m.give(43);m.item.level=3;m.restock(m.item);step(11);
    }""")
    # Echte WebGL-Attribute und die Grenze des Reglers nach einem
    # Qualitätswechsel im laufenden Spiel prüfen, auch vor dem nächsten Schuss.
    assert ev("""()=>{
      const q=document.querySelector('#quality'),gl=w.renderer.getContext(),shots=m.shots;
      const choose=value=>{q.value=value;q.dispatchEvent(new Event('change'))};
      if(q.value!=='auto')return false;
      choose('ultra');
      w.tick=109;w.average=.09;step(1,1000/30);
      if(!gl.getContextAttributes().antialias||!w.renderer.shadowMap.enabled||
         !w.keyLight.castShadow||w.keyLight.shadow.map?.width!==512||
         w.quality!==1||w.dust.geometry.drawRange.count!==800)return false;
      choose('auto');
      if(w.renderer.shadowMap.enabled===matchMedia('(pointer:coarse)').matches)return false;
      choose('ultra');step(1,1000/60);
      return JSON.parse(localStorage['rex-1957.v1']).quality==='ultra'&&
        rexGame.world===w&&w.renderer.getContext()===gl&&rexGame.match===m&&m.shots===shots;
    }""")
    page.tap("#aim")
    ev("step(6)")
    assert ev("m.aim>.9")
    page.tap("#aim")
    page.tap("#fire")
    ev("step(4)")
    assert ev("m.shots>0")
    shot("handy-quer")
    resize(page, 390, 844)
    ev("step(3)")
    shot("handy-hoch")
    resize(page, 960, 540)
    perf = ev("""async()=>{
      const gl=w.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
      const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
      for(let i=0;i<16;i++){
        // As in arsenal.soak.py: zero speed stops walking, but not a timed dash.
        // Keep the same 16 stationary targets for every browser and weapon.
        m.spawn();Object.assign(m.enemies.at(-1),{inside:true,stage:'walk',speed:0,rest:1e6,type:i%3,
          crawl:false,boss:false,x:(i%4-1.5)*1.22,z:m.player.z-4-Math.floor(i/4)*1.48,hp:1e6,max:1e6});
      }
      m.player.yaw=Math.atan(.61/4);m.player.pitch=-.067;
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      const result={gpu,width:innerWidth,height:innerHeight};
      for(const id of [43,10,4]){
        m.give(id);m.item.level=3;m.restock(m.item);step(4);
        dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
        const spans=[],n=m.shots;
        let maxFx=0;
        for(let i=0;i<42;i++){
          const a=performance.now();step(1,60);await frame();
          maxFx=Math.max(maxFx,w.fx.length);
          if(i>=6)spans.push(performance.now()-a);
        }
        dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));
        spans.sort((a,b)=>a-b);
        result[id]={shots:m.shots-n,enemies:m.enemies.length,fx:maxFx,frames:spans.length,
          medianMs:+spans[18].toFixed(2),p95Ms:+spans[34].toFixed(2),textures:w.renderer.info.memory.textures,
          geometries:w.renderer.info.memory.geometries};
        if(m.shots===n||m.enemies.length!==16||!maxFx)throw Error('stress '+id);
      }
      return result;
    }""")
    shot("last")
    assert ev("rexGame.state==='play'"), (ev("rexGame.state"),errors)
    page.keyboard.press("p")
    assert ev("rexGame.state==='paused'"), (ev("rexGame.state"),errors)
    ev("window.pauseTime=m.time;step(5)")
    assert ev("m.time===pauseTime")
    page.click("#resume")
    ev("step()")
    assert ev("m.time>pauseTime")
    assert ev("rexGame.state==='play'")
    page.close()
    # Repeat both rotations with the original RAF and a fresh, isolated profile.
    live = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
    monitor(live, errors)
    live.goto(url)
    live.tap('[data-panel="archive"]')
    live.tap('#nextProp')
    live.tap('#grade button:last-child')
    live.wait_for_function("document.querySelector('#grade button:last-child').getAttribute('aria-pressed')==='true'")
    for width, height, label in [(390, 844, "hoch"), (844, 390, "quer")]:
        resize(live, width, height)
        capture(live, "live-lexikon-"+label)
    live.tap("#archive .close")
    live.tap('[data-panel="settings"]')
    live.check("#touchOpt")
    live.tap("#settings .close")
    live.tap("#start")
    live.wait_for_function("rexGame.state==='play' && rexGame.match.time>.6")
    for width, height, label in [(844, 390, "quer"), (390, 844, "hoch"), (844, 390, "zurueck")]:
        resize(live, width, height)
        live.wait_for_function("rexGame.match.cool<=0")
        n = live.evaluate("rexGame.match.shots")
        live.tap("#fire")
        live.wait_for_function("n=>rexGame.match.shots>n", arg=n)
        capture(live, "live-spiel-"+label)
    assert not errors, errors
    live.close()
    control = webgl_control(browser) if missing else []
    print(browser.version,count,perf)
    report = "browser.json" if name == "chrome" else f"browser-{name}.json"
    (REPORTS / report).write_text(json.dumps(dict(browser=name, version=browser.version, variants=count,
        errors=errors, screenEdges=screens, stress=perf,
        **({"lowContrastCanvasEdges":missing, "resizeControl":control} if missing else {})),
        ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    browser.close()
    if missing:
        raise AssertionError(f"Check composited screenshots {list(missing)}. Resize control: {control}")
