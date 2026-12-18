"""Check live opening, settings, damage, voice samples and an uninterrupted campaign."""
from pathlib import Path
import runpy
import sys
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

scenes=runpy.run_path(str(Path(__file__).with_name('last-boarding-scenes.py')))
root=Path(__file__).parent
out=scenes['OUT']/'immersion'
out.mkdir(exist_ok=True,parents=True)
source=scenes['sources'](False)
key='/last-boarding/mission.js'
game=source[key].decode().replace('\r\n','\n').replace('requestAnimationFrame(draw);','')
route=(root/'last-boarding-browser.js').read_text(encoding='utf8')
hook=r"""
window.liveProof=function(phase){
  const visible=id=>!$(id).hidden&&getComputedStyle($(id)).display!=='none';
  const check=(ok,why)=>{if(!ok)throw Error(why);};
  const frames=window.boardingTest.frames;
  const gaze=(x,z,yaw,pitch=0)=>{
    Object.assign(player,{x,z,yaw,pitch,moving:0,vx:0,vz:0});pointCamera();
  };
  if(phase==='start'){
    check(settings.immersive&&story.liveIntro&&!film.name&&stage===0,'live launch');
    check($('notice').textContent.includes('TED 141'),'departure call');
    frames(4,true);
    check(passingDiana.visible,'Diana absent at check-in');
  }
  if(phase==='theft'){
    keys.add('KeyW');frames(8,true);keys.clear();
    check(player.z<16.5&&!film.name,'movement under announcement');
    const before=passingDiana.position.x;
    keys.add('KeyS');frames(14,true);keys.clear();
    check(player.z>16.5&&passingDiana.visible&&story.caseLifted,'theft during movement');
    frames(9,true);
    check(passingDiana.position.x>before+.15&&!film.name,'Diana leaving the trolley');
  }
  if(phase==='aisle'){
    for(let i=0;i<86;i++){
      frames(1);
      const {x,z}=passingDiana.position;
      check(walkable(x,z)&&Math.hypot(x-2.95,z-9.62)>.58,'Diana blocked in aisle '+x+','+z);
    }
    check(Math.abs(passingDiana.position.z-6.08)<.01,'did not reach the escalator');
  }
  if(phase==='alarm'){
    // Face the board and trigger stage 2 via the real transition.
    stage=1;gaze(6.49,8.45,.095,.21);const yaw=player.yaw;
    advance();frames(5,true);
    check(stage===2&&story.liveAlarm&&!film.name&&!story.reel,'live alarm');
    check(player.yaw===yaw&&player.pitch===.21,'camera forced');
    check(!visible('skipFilm')&&visible('notice'),'subtitle or skip');
  }
  if(phase==='glass'){
    gaze(5.87,9.92,-.30,.06);keys.add('KeyA');frames(9,true);keys.clear();
    check(player.x<5.5,'strafe during alarm');
    frames(30,true);
    check(story.glassAt&&story.siren&&clock-story.alarm>2,'alarm events');
    check(!film.name&&visible('notice'),'lost control');
    const saved=clock;
    overlay('pause');frames(3);check(saved===clock,'paused simulation');play();
  }
  if(phase==='hud'){
    gaze(-1.18,10.35,.085,0);frames(45,true);
    check(!visible('ammo')&&!visible('compass')&&!visible('marker')&&!visible('timer'),'quiet HUD '+['ammo','compass','marker','timer'].filter(visible));
    check(visible('notice')&&visible('recall'),'keep subtitles and help');
    const when=clock;
    recall();hud();check(visible('map')&&visible('compass')&&visible('ammo')&&visible('objective'),'manual recall');
    recallUntil=when;player.clips[player.weapon]=player.ammo=8;reload();hud();
    check(player.reload>0&&visible('ammo'),'reload visibility');
    player.reload=0;player.ammo=2;hud();check(visible('ammo'),'low ammo');
    player.ammo=player.clips[player.weapon]=30;player.hp=20;hud();
    check(visible('critical')&&$('hud').classList.contains('wounded'),'danger visibility');
    player.hp=100;frames(40,true);check(!visible('ammo'),'ammo lingered');
  }
  if(phase==='spray'){
    gaze(-6.45,11.45,.1,.59);
    const pipe=new T.Ray(new T.Vector3(-6,4,7.86),new T.Vector3(0,1,0));
    const depth=contacts.trace(pipe,4);
    check(depth<2.58&&hitScenery(pipe,depth)&&story.leakX===-6,'supply pipe collision '+depth);
    const original=story.leakAt;
    saveProgress();frames(11,true);restoreProgress(true);
    check(story.leakAt===original&&story.leakX===-6,'stored supply pipe');
    gaze(-4.92,5.58,-2.67,.35);frames(28,true);
  }
  if(phase==='guard'){
    const pair=foes.filter(f=>f.stage===2&&f.cue!=='runner').slice(0,2);
    pair.forEach((f,i)=>{Object.assign(f,{x:-1.35+i,z:9.86,hp:1,entry:0,wait:0});f.mesh.visible=true;});
    story.nextWitness=0;noticeUntil=0;story.nextCallout=0;
    damage(pair[0],2,false,'torso');
    check(pair[1].brain.signal>clock&&pair[1].wait>=.8,'no witness gesture');
    check($('notice').textContent.includes('Deckung'),'missing guard response');
  }
  if(phase==='again'){
    window.boardingTest.restart();check(!story.leakAt&&!story.liveAlarm&&!story.evacGroup,'state leaked');
    check(settings.immersive,'preference cleared');
    frames(3,true);check(stage===0&&story.liveIntro&&!film.name,'restart lost opening');
  }
  return {phase,clock,stage};
};
"""
tail='reset();resize();\n})();'
assert tail in game
source[key]=game.replace(tail,'reset();resize();\n'+route+'\n'+hook+'\n})();').encode()
ThreadingHTTPServer.request_queue_size=128
with ThreadingHTTPServer(('127.0.0.1',0),scenes['Files']) as server,sync_playwright() as pw:
    server.source=source
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.firefox.launch(firefox_user_prefs={'webgl.force-enabled':True,'media.autoplay.default':0})
    try:
        page=browser.new_page(viewport={'width':960,'height':540})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)+str(e.stack)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.add_init_script("""localStorage.setItem('ted.boarding.quality','2');
          HTMLElement.prototype.requestPointerLock=()=>Promise.resolve();
          const start=AudioBufferSourceNode.prototype.start;
          AudioBufferSourceNode.prototype.start=function(...args){
            if(this.buffer&&args.length===3)window.playing=[this.buffer.duration,...args];
            if(this.buffer&&args.length===3&&this.buffer.duration>59&&this.buffer.duration<62)window.lastTerminalVoice=args.slice(1);
            return start.apply(this,args);
          };""")
        page.goto(f'http://127.0.0.1:{server.server_port}/last-boarding/',timeout=90000)
        page.evaluate('boardingTest.frames(2,true)')
        page.locator('#options').click(timeout=5000)
        page.locator('#immersive').check(timeout=6000)
        page.keyboard.press('Escape')
        page.reload(wait_until='load')
        page.evaluate('boardingTest.frames(2,true)')
        assert page.locator('#immersive').is_checked()
        page.locator('#go').click()
        page.wait_for_function('window.lastTerminalVoice?.length===2',timeout=10000)
        print('opening',page.evaluate("[boardingTest.snapshot().film,boardingTest.snapshot().story.liveIntro,document.getElementById('notice').textContent,window.playing,performance.getEntriesByType('resource').filter(e=>e.name.includes('radio.mp3')).map(e=>e.name)]"),flush=True)
        result=page.evaluate("""async()=>{
          const ctx=new OfflineAudioContext(1,1,16000);
          const reel=await ctx.decodeAudioData(await (await fetch('terminal-radio.mp3?v=14')).arrayBuffer());
          const wave=reel.getChannelData(0),clips=Object.values(boardingTerminalClips);
          let end=0;
          for(const [at,d] of clips){
            if(at<end||at+d>reel.duration||!wave.subarray(Math.round(at*16000),Math.round((at+d)*16000)).some(v=>Math.abs(v)>.045))
              throw Error('bad cue at '+at);
            end=at+d;
          }
          return [clips.length,reel.duration,window.lastTerminalVoice];
        }""")
        assert result[0]==20
        print('German audio',result,flush=True)
        assert result[2] and result[2][0]==page.evaluate('Object.values(boardingTerminalClips)[9][0]'),result
        for key in ['start','theft','aisle','alarm','glass','hud','spray','guard','again']:
            print(page.evaluate('key=>liveProof(key)',key),flush=True)
            assert not errors,errors
            if key in ['start','theft','alarm','glass','hud','spray']:
                page.screenshot(path=out/(key+'.jpg'),quality=92)
        if '--campaign' in sys.argv:
            page.reload(wait_until='load')
            page.evaluate('boardingTest.frames(2,true)')
            page.locator('#audio').evaluate('(e)=>e.click()')
            page.locator('#go').click()
            for _ in range(18):
                result=page.evaluate("boardingTest.run('lounge',false,false,false)")
                if result.get('won'):break
                assert result.get('more'),result
            assert result.get('won') and result.get('stealth'),result
            print('Live campaign',result['route'],result['seen'],flush=True)
        assert not errors,errors
    finally:
        if errors:print(errors[:3])
        browser.close()
        server.shutdown()
