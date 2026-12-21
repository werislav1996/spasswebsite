"""Check live sight alignment under fire. Set REX_FFMPEG for a four-way comparison film."""
import base64
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright
from rex_browser import REPORTS, game_url, launch, monitor

out = Path(os.environ.get("REX_OUT", REPORTS))
out.mkdir(exist_ok=True, parents=True)
errors = []
with game_url() as url, sync_playwright() as pw:
    browser = launch(pw, os.getenv("REX_BROWSER", "firefox"))
    page = browser.new_page(viewport={"width": 576, "height": 324})
    monitor(page, errors)
    page.add_init_script("""
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>f.name==='frame'?1:raf(f);
      let seed=513;
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:false,reduce:false}));
    """)
    page.goto(url + "?waffentest")
    page.click("#start")
    ev = page.evaluate
    result = ev("""recordVideo=>{
      let m=rexGame.match;
      const w=rexGame.world,screen=document.querySelector('#screen');
      const point=new THREE.Vector3(),ray=new THREE.Vector3();
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      let worst=0,samples=0;
      function equip(id){
        const index=m.rack.findIndex(a=>a.id===id);
        m.setGroup(Math.floor(index/4));m.change(index%4);m.restock(m.item);
        m.events.length=0;m.time+=1;m.cool=0;m.aim=1;m.focus=true;
        m.item.bloom=m.item.heat=m.item.turn=0;
        Object.assign(m.player,{pitch:0,yaw:0});
        for(const e of m.enemies)e.hp=e.max=1e7;
        w.prop(m,m.time,[],16/9,1/24,{reduce:false});
      }
      function render(dt,reduce){
        w.begin(m,{reduce});
        for(const e of m.events.splice(0))w.event(e,m);
        w.update(m,dt,m.time,{reduce});
      }
      render(1/60,false);
      for(const reduce of [false,true]){
        for(const g of Rex.gear){
          equip(g.id);m.fire();
          for(const moment of [g.feel.peak,.12]){
            if(moment===.12){
              // A changed input angle and stride must survive the impulse.
              m.player.yaw=.25;m.player.pitch=-.14;m.stride=1.17;
            }
            const dt=moment-(m.time-m.recoil.last);
            m.tick(dt,{});render(dt,reduce);
            const cam=w.camera;
            ray.set(Math.sin(m.sightYaw),Math.tan(m.sightPitch),-Math.cos(m.sightYaw))
              .add(cam.position).project(cam);
            check(Math.hypot(ray.x-w.aimOffset.x,ray.y-w.aimOffset.y)<1e-6,'camera '+g.name);
            if(reduce)check(cam.rotation.x===m.player.pitch&&cam.rotation.y===-m.player.yaw,'camera moved '+g.name);
            else check(cam.rotation.x===m.sightPitch&&cam.rotation.y===-m.sightYaw,'second kick '+g.name);
            check(cam.position.distanceTo(new THREE.Vector3(m.player.x,Rex.altitude(m.player)+1.56,m.player.z))<1e-8,
              'eye is off-axis '+g.name);
            if(!g.classic)continue;
            const root=w.handCam;
            let sight;
            root.traverseVisible(q=>{if(q.name==='sight axis')sight=q});
            check(sight&&w.prop.sighted,'no sight '+g.name);
            for(const obj of [sight,sight.parent.parent.getObjectByName('reticle')]){
              if(!obj)continue;
              obj.getWorldPosition(point).project(root);
              const px=Math.hypot((point.x-ray.x)*288,(point.y-ray.y)*162);
              check(px<.01,g.model+' sight error '+px+' px');
              worst=Math.max(worst,px);
            }
            samples++;
          }
        }
      }
      const frames=[],total=60;
      // Four simultaneous views with identical input timing. Paths use a common
      // screen scale for yaw and pitch, taken from the simulation after each step.
      if(recordVideo)for(let i=0;i<total;i++){
        const c=document.createElement('canvas');c.width=1152;c.height=648;
        frames.push(c);
      }
      window.shoot=id=>{
        // Each view starts with the same four untouched targets and the same clock.
        m=new Rex.RangeMatch(()=>.37);w.begin(m,{reduce:false});equip(id);m.aim=0;
        const g=Rex.gear[id],j=window.column++,path=[];
        w.quality=1;w.resize();
        m.focus=false;render(.01,false);
        let seed=12345;
        m.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        for(let i=0;i<total;i++){
          const firing=i>=9&&i<41;
          for(let k=0;k<5;k++)m.tick(1/120,{fire:firing,pressed:firing});
          // Fixed offline resolution, irrespective of the capture machine's frame pacing.
          w.average=1/60;
          render(1/24,false);
          const ctx=frames[i].getContext('2d'),x=(j%2)*576,y=Math.floor(j/2)*324;
          ctx.save();ctx.translate(x,y);ctx.drawImage(screen,0,0,576,324);
          ctx.fillStyle='#0d1317e8';ctx.fillRect(0,0,576,37);
          ctx.fillStyle='#f7d291';ctx.font='bold 16px monospace';
          ctx.fillText(g.model||g.name,13,24);
          ctx.fillStyle='#c6d4d5';ctx.font='14px sans-serif';
          ctx.textAlign='right';ctx.fillText(g.feel.label,560,23);
          ctx.fillStyle='#0b1116c9';ctx.fillRect(11,199,109,113);
          ctx.beginPath();ctx.moveTo(65,204);ctx.lineTo(65,305);
          ctx.moveTo(17,289);ctx.lineTo(113,289);
          ctx.strokeStyle='#d8d2b450';ctx.lineWidth=1;ctx.stroke();
          const px=65+m.recoil.yaw*1400,py=289-m.recoil.pitch*1400;
          path.push([px,py]);
          ctx.lineWidth=2;ctx.strokeStyle='#ffc46a';ctx.beginPath();
          for(const p of path)ctx.lineTo(...p);
          ctx.stroke();ctx.beginPath();ctx.arc(px,py,3,0,2*Math.PI);ctx.fillStyle='#fff';ctx.fill();
          ctx.strokeStyle='#11191c';ctx.lineWidth=2;ctx.strokeRect(0,0,576,324);ctx.restore();
        }
        check(!w.renderer.getContext().isContextLost(),'lost context');
      };
      window.frameData=i=>frames[i].toDataURL('image/jpeg',.925).split(',')[1];
      return {samples,worst};
    }""", bool(os.getenv("REX_FFMPEG")))
    assert result["samples"] == 120 and not errors, (result, errors)
    print(browser.browser_type.name, browser.version, result, flush=True)
    encoder = os.getenv("REX_FFMPEG")
    if encoder:
        groups = [[33, 23, 38, 43], [21, 24, 22, 34], [25, 37, 36, 35],
                  [31, 30, 18, 20], [19, 27, 40, 41], [44, 45, 46, 47],
                  [26, 29, 42, 28], [32, 39, 0, 2], [1, 3, 4, 5],
                  [6, 7, 8, 9], [10, 11, 12, 13], [14, 15, 16, 17]]
        assert sorted(sum(groups, [])) == list(range(48))
        with subprocess.Popen([encoder, "-hide_banner", "-loglevel", "error", "-y",
            "-f", "image2pipe", "-vcodec", "mjpeg", "-r", "24", "-i", "pipe:0",
            "-an", "-c:v", "libvpx", "-b:v", "3000k", "-deadline", "realtime",
            "-cpu-used", "5", str(out / "rueckstoss.webm")], stdin=subprocess.PIPE) as video:
            for ids in groups:
                ev("window.column=0")
                for weapon in ids:
                    ev("id=>shoot(id)", weapon)
                for i in range(60):
                    data = base64.b64decode(ev("i=>frameData(i)", i))
                    if ids[0] == 33 and i == 37:
                        (out / "rueckstoss.jpg").write_bytes(data)
                    video.stdin.write(data)
                print(ids, flush=True)
                assert not errors, errors
        assert video.returncode == 0
    browser.close()
