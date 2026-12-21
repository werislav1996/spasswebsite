"""Run the actual practice loop, check shot ownership and optionally record the rendered frames."""
import base64
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor, REPORTS

out = Path(os.environ.get("REX_OUT", REPORTS))
out.mkdir(exist_ok=True, parents=True)
errors = []
with game_url() as url, sync_playwright() as pw:
    browser = launch(pw, os.getenv("REX_BROWSER", "firefox"))
    page = browser.new_page(viewport={"width": 960, "height": 540})
    monitor(page, errors)
    page.add_init_script("""
      const native=requestAnimationFrame.bind(window);
      let seed=383;
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      window.requestAnimationFrame=f=>f.name==='frame'?(window.rexFrame=f,1):native(f);
      localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:false,reduce:false}));
    """)
    page.goto(url + "?waffentest")
    page.click("#start")
    print(browser.browser_type.name, browser.version, flush=True)
    ev = page.evaluate
    ev("""()=>{
      const {match:m,world:w}=rexGame;
      if(!(m instanceof Rex.RangeMatch))throw Error('No rehearsal');
      let clock=1000;
      const film=document.createElement('canvas'),pen=film.getContext('2d');
      film.width=960;film.height=540;
      const sheet=document.createElement('canvas'),rows=sheet.getContext('2d');
      sheet.width=1440;sheet.height=1080;
      window.record=(dt,title='',column=-1)=>{
        rexFrame(clock+=dt);
        if(rexGame.state!=='play'||w.renderer.getContext().isContextLost())throw Error('Lost game');
        if(!title)return;
        pen.drawImage(document.querySelector('#screen'),0,0,960,540);
        pen.fillStyle='#101418db';pen.fillRect(0,0,312,42);
        pen.fillStyle='#ffe1a1';pen.font='bold 19px monospace';
        pen.fillText(Rex.gear[m.item.id].model,15,28);
        pen.fillStyle='#eee5d5';pen.font='16px monospace';pen.fillText(title,128,27);
        if(column>=0)rows.drawImage(film,column*480,m.slot*270,480,270);
        return film.toDataURL('image/jpeg',.925).split(',')[1];
      };
      window.sheetImage=()=>sheet.toDataURL('image/jpeg',.95).split(',')[1];
      window.advance=(n,ms=50)=>{while(n--)record(ms)};
      window.m=m;window.w=w;
      m.random=()=>0; // keep the target centred for the impact/tracer assertions
      advance(14);
    }""")
    encoder = os.getenv("REX_FFMPEG")
    video = None
    if encoder:
        video = subprocess.Popen([encoder, "-hide_banner", "-loglevel", "error", "-y",
            "-f", "image2pipe", "-vcodec", "mjpeg", "-r", "24", "-i", "pipe:0",
            "-an", "-c:v", "libvpx", "-b:v", "2400k", "-deadline", "realtime",
            "-cpu-used", "5", str(out / "waffentest.webm")], stdin=subprocess.PIPE)

    def frames(n, caption, column=-1, dt=1000/24):
        for frame in range(n):
            pic = ev("args=>record(...args)", [dt, caption if video or frame == n-1 else "",
                                              column if frame == n-1 else -1])
            if video:
                video.stdin.write(base64.b64decode(pic))

    try:
        for i, weapon in enumerate([33, 23, 38, 43]):
            page.keyboard.press(str(i+1))
            ev("Object.assign(m.player,{x:0,z:7.1,yaw:0,pitch:0});m.player.stamina=1")
            page.keyboard.down("Shift")
            page.keyboard.down("w")
            frames(10, "Anlaufen")
            page.keyboard.up("w")
            page.keyboard.up("Shift")
            frames(9, "Bereit", 0)
            assert ev("m.item.id") == weapon
            page.keyboard.down("c")
            frames(12, "Visier", 1)
            assert ev("w.prop.sighted && Math.abs(w.prop.scope-m.aim)<1e-7")
            before = ev("m.shots")
            page.keyboard.down("Space")
            frames(1, "Feuer")
            assert ev("w.fx.some(q=>q.contact && q.serial===m.shots)")
            assert ev("w.fx.some(q=>q.tracer)")
            frames(6, "Feuer")
            page.keyboard.up("Space")
            page.keyboard.up("c")
            frames(6, "Rückkehr")
            assert ev("m.shots") >= before+2
            page.keyboard.press("r")
            duration = ev("m.reloadDuration")
            halfway = round(24*duration*.45**(1/ev("Rex.gear[m.item.id].reloadPhase")))
            frames(halfway, "Nachladen", 2)
            assert ev("m.reload>0")
            frames(round(24*duration)-halfway+5, "Nachladen")
            assert ev("m.item.ammo===m.item.cap && !m.reload")
            print("Verified", weapon, flush=True)
        if video:
            # Record the hands at quarter speed using smaller steps in the real loop.
            for i in range(4):
                page.keyboard.press(str(i+1))
                ev("advance(12);m.item.ammo=0;m.fill()")
                frames(round(ev("m.reloadDuration")*96)+3, "Details  /  0,25×", dt=1000/96)
                assert ev("!m.reload && m.item.ammo===m.item.cap")
        (out / "waffentest.jpg").write_bytes(base64.b64decode(ev("sheetImage()")))
    finally:
        if video:
            video.stdin.close()
            assert video.wait() == 0

    # Force the switch between simulation and drawing. A point must survive it
    # without a flash on the new weapon, extra damage or a second hit marker.
    ev("""()=>{
      m.random=()=>0;m.item.ammo=2;m.cool=0;m.fire();
      const shot=m.events.find(q=>q.type==='shot');
      if(!shot?.contacts.length)throw Error('Missing test shot');
      m.change();record(16);
      const visual=w.fx.find(q=>q.contact&&q.serial===shot.serial);
      if(!visual||visual.obj.position.distanceTo(shot.contacts[0])>.0001)
        throw Error('Lost contact on swap');
      if(w.fx.some(q=>q.tracer||q.casing))throw Error('Wrong muzzle');
      advance(10);
      if(w.fx.some(q=>q.contact||q.casing||q.tracer))throw Error('Transient leak');
    }""")
    page.keyboard.press("n")
    page.keyboard.press("2")
    ev("advance(10)")
    page.keyboard.press("Space")
    ev("record(16)")
    assert ev("m.item.id===19 && w.fan.paths.length>=3 && w.fan.paths.length<=5")
    ev("advance(3)")
    assert ev("w.fan.paths.length===0")
    page.keyboard.press("e")
    assert ev("m.item.level===1")
    # Actually fire each model on the range. The archive suite exercises all levels.
    ev("""()=>{
      for(let group=0;group<12;group++){
        m.setGroup(group);
        for(let i=0;i<4;i++){
          m.change(i);advance(4,100);
          const count=m.shots;
          m.item.level=3;m.restock(m.item);m.fire();
          record(16);
          if(m.shots!==count+1)throw Error('No shot '+m.item.id);
        }
      }
      m.setGroup(0);advance(10,100);
      m.fire();for(const e of m.events.splice(0))w.event(e,m);
      w.update(m,.016,m.time,{reduce:true});
      if(w.fx.some(q=>q.tracer||q.casing))throw Error('Reduced motion');
    }""")
    assert not errors, errors
    browser.close()
