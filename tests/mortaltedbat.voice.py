"""Offline speaker integration with real Web Audio, file URLs and a local HTTP subpath."""
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import argparse
import base64
import io
import runpy
import wave
from playwright.sync_api import sync_playwright

BASE=runpy.run_path(str(Path(__file__).with_name("mortaltedbat.browser.py")))
HTML=BASE["HTML"]
INSTRUMENT="""
() => {
  const cls=TedbatAudio.prototype, load=cls._callBuffer, play=cls.sequence;
  const names=new WeakMap(), proto=AudioBufferSourceNode.prototype;
  window.starts=[];window.stops=[];window.groups=[];
  cls._callBuffer=function(name){
    const buffer=load.call(this,name);
    if(buffer)names.set(buffer,name);
    return buffer;
  };
  cls.sequence=function(keys,kind){
    window.mix=this;
    const result=play.call(this,keys,kind);
    if(result)groups.push([kind,...keys]);
    return result;
  };
  for(const key of ['start','stop']){
    const original=proto[key];
    proto[key]=function(time,...args){
      const name=names.get(this.buffer);
      if(name)(key==='start'?starts:stops).push([name,time,this.buffer.duration]);
      return original.call(this,time,...args);
    };
  }
  window.bout=(id='martin',opponent='diana')=>{
    window.skipPaint=true;
    game.start({mode:'local',fighter:id,opponent,arena:'pit'});
    readyFight();groups.length=starts.length=stops.length=0;
  };
  window.endWith=(id,opponent,variant)=>{
    bout(id,opponent);
    decisive();
    const s=current.s;
    if(s.phase!=='finish')throw Error('finish missing');
    const prompt=by('finishTitle').textContent;
    if(variant!=='expire')current.beginFinisher(0,variant==='alt',variant==='stage',variant);
    for(let i=0;i<90&&statusNow().screen!=='result';i++)step(1,100);
    if(statusNow().screen!=='result')throw Error('no result');
    return {prompt,calls:groups.map(g=>g.slice(1)),quote:by('resultQuote').textContent};
  };
}
"""

@contextmanager
def hosted():
    class Game(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path!='/spiele/mortaltedbat.html':
                self.send_error(404)
                return
            data=HTML.read_bytes()
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        def log_message(self,*args):
            pass
    with ThreadingHTTPServer(('127.0.0.1',0),Game) as server:
        worker=Thread(target=server.serve_forever,daemon=True)
        worker.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/spiele/mortaltedbat.html'
        finally:
            server.shutdown()
            worker.join()

def open_game(page,url):
    page.goto(url,timeout=90000)
    page.wait_for_function('window.TedbatGame?.getReady()',polling=100,timeout=90000)
    page.evaluate(BASE['SETUP'])
    page.evaluate(INSTRUMENT)

def exercise(browser):
    errors=[]
    page=browser.new_page(viewport={'width':1200,'height':760},reduced_motion='no-preference')
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script(BASE['CLOCK'])
    ev=page.evaluate
    open_game(page,HTML.as_uri())
    assert ev('game.getSettings().voiceLanguage')=='en'
    page.click('#menuSettingsBtn')
    assert page.is_hidden('#jokeSetting')
    page.click('#voicePreview')
    page.wait_for_function("starts.length===3",polling=80)
    captured=ev('starts')
    assert [x[0] for x in captured]==['round1','fight','tedWin'],captured
    assert all(right[1]>left[1]+left[2] for left,right in zip(captured,captured[1:]))
    page.select_option('#voiceLanguage','de')
    assert ev('!mix.announcer && stops.length>0')
    assert page.is_visible('#jokeSetting')
    page.uncheck('#jokeToggle')
    assert not ev('game.getSettings().showJokes')
    page.check('#jokeToggle')
    page.select_option('#voiceLanguage','en')
    page.click('#voicePreview')
    page.click('#closeSettingsBtn')
    assert ev('!mix.announcer')
    assert ev('mix.ctx.state')=='running'
    print('Offline Web Audio preview and cancellation passed.',flush=True)

    # Check the real source scheduling on a live clock through victory. The game
    # animation clock stays on the pose deliberately, without advancing a replay.
    ev("""bout();decisive();current.beginFinisher(0,false,false,'friend');
      for(let i=0;i<45&&current.s.phase!=='matchover';i++)step(1,100)""")
    assert ev("groups.filter(g=>g[0]==='verdict').length") == 1
    assert ev('groups.at(-1).slice(1)')==['martinWin','friendship']
    assert ev("by('announcementText').textContent")== 'FRIENDSHIP!'
    assert ev("starts.slice(-2).map(e=>e[0])")==['martinWin','friendship']
    page.wait_for_function("mix.announcer===null",polling=100,timeout=10000)
    assert not ev("stops.some(e=>['martinWin','friendship'].includes(e[0]))")
    ev("step(62,100)")
    assert ev("statusNow().screen==='result'")
    old=ev('groups.length')
    ev("by('reviewReplay').click();step(32,100)")
    assert ev("statusNow().screen==='result' && groups.length")==old
    print('Onyx winner and Friendship completed on the audio clock. Replay silent for calls.',flush=True)

    for hero,other,variant,wanted in [
        ('martin','diana','expire',['martinWin','perfect']),
        ('diana','ted','stage',['dianaWinPower','tedbalityPower']),
        ('lara','martin','signature',['laraWinPower','tedbality']),
        ('ted','lara','show',['tedWinPower','tedbalityPower']),
        ('ted','ted','friend',['tedWin','friendship'])]:
        data=ev("([a,b,c])=>endWith(a,b,c)",[hero,other,variant])
        who='Her' if other in ['lara','diana'] else 'Him'
        assert data['prompt']=='FINISH '+who.upper()+'!',data
        assert data['calls']==[['finish'+who],wanted],data
    ev("game.setVoiceLanguage('de')")
    for hero in ['ted','lara','martin','diana']:
        data=ev("id=>endWith(id,'lara','show')",hero)
        assert data['calls']==[['finish'],[hero+'Win',hero+'Joke']],data
    ev("game.setShowJokes(false)")
    assert ev("endWith('ted','martin','show').calls.at(-1)")==['tedWin','tedbality']
    ev("game.setVoiceLanguage('en');bout();current.s.timer=.001;current.s.fighters[1].hp=25;step(2)")
    assert ev("groups.at(-1)")==['verdict','time','martinWin']
    ev("bout();current.s.timer=.001;step(2)")
    assert ev("groups.at(-1)")==['verdict','draw']
    ev("game.setMuted(true)")
    assert ev("endWith('martin','lara','friend').calls")==[]
    ev("game.setMuted(false);game.setVoiceEnabled(false)")
    assert ev("endWith('ted','diana','show').calls")==[]
    ev("game.setVoiceEnabled(true);bout();current.s.fighters[1].hp=8;step(5)")
    assert ev('mix.danger===3')
    ev("game.start({mode:'training'});step(6)")
    assert ev('mix.danger===0')
    print('All four fighters, both languages, alternate endings, timed decisions, draw and mute passed.',flush=True)
    buf=io.BytesIO()
    with wave.open(buf,'wb') as f:
        f.setparams((1,2,22050,0,'NONE',''))
        f.writeframes(bytes(44100))
    wav=base64.b64encode(buf.getvalue()).decode()
    ev("""async b64=>{await game.importMusic(new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],
          'lokal.wav',{type:'audio/wav'}));}""",wav)
    assert ev("mix.imported?.name==='lokal.wav' && !mix.musicTimer")
    ev("game.setMusicEnabled(false);step(15)")
    assert ev("mix.imported.audio.paused && !mix.musicTimer")
    ev("game.clearMusic();game.setMusicEnabled(true)")
    ev("""for(let i=0;i<10;i++){game.restart();step(2);game.pause();game.resume();game.menu()}
      game.setMuted(true)""")
    metrics=ev("()=>[mix.announcer?.cues,mix.musicTimer,mix.voices.size,mix.muted,mix.musicWanted,mix.ctx.state,game.getSettings().muted]")
    print('Audio after ten restarts',metrics,flush=True)
    assert metrics[:3]==[None,0,0],metrics
    assert not errors,errors
    page.close()

    with hosted() as url:
        page=browser.new_page()
        page.add_init_script(BASE['CLOCK'])
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("""if(!localStorage.getItem('mortaltedbat.tournamentWins')){
          for(const [k,v] of Object.entries({tournamentWins:3,survivalBest:8,arcadeTop10:[{wins:2}],volume:.34,
            voiceEnabled:false,fxLevel:.61}))localStorage.setItem('mortaltedbat.'+k,JSON.stringify(v));
        }""")
        open_game(page,url)
        ev=page.evaluate
        assert ev("game.getSettings().voiceLanguage==='de' && !game.getSettings().voiceEnabled")
        ev("game.setVoiceLanguage('en');game.setShowJokes(false);game.start({mode:'training'});step(6)")
        open_game(page,url)
        assert ev("""()=>{const p=game.getSettings();
          return p.voiceLanguage==='en'&&!p.showJokes&&!p.voiceEnabled&&p.fxLevel===.61&&p.volume===.34&&
            localStorage.getItem('mortaltedbat.tournamentWins')==='3'&&
            localStorage.getItem('mortaltedbat.survivalBest')==='8'&&
            JSON.parse(localStorage.getItem('mortaltedbat.arcadeTop10'))[0].wins===2}""")
        assert not errors,errors
        page.close()
    print('Music import, ten restarts, local HTTP subpath and preserved saves passed.',flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--browser',choices=('firefox','webkit','chromium','chrome'),default='firefox')
    name=parser.parse_args().browser
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome') if name=='chrome' else getattr(p,name).launch()
        try:
            exercise(browser)
        finally:
            browser.close()
