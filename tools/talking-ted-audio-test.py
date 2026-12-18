"""Lokaler Browsertest, ohne echtes Mikrofon und ohne externe Anfragen."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import copyfile, copytree
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1] / 'talking-ted'


class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == '/test':
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.end_headers()
            self.wfile.write(PAGE.encode())
            return
        super().do_GET()


PAGE = """<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">
<script src="lines.js"></script><script src="audio.js"></script>
<button onclick="a.unlock()">Ton</button>
<script>
const logs=[], states=[], responses=[];
const a = new TedAudio({ caption:(...args)=>logs.push(args), mic:s=>states.push(s),
                         heard:()=>responses.push(performance.now()) });
function fakeMic() {
  const oscillator=a.ctx.createOscillator(), gain=a.ctx.createGain();
  const dest=a.ctx.createMediaStreamDestination();
  oscillator.frequency.value=180;
  const now=a.ctx.currentTime;
  gain.gain.value=0;
  gain.gain.setValueAtTime(.007,now+.25);
  gain.gain.setValueAtTime(0,now+.72);
  oscillator.connect(gain).connect(dest);
  oscillator.start(); oscillator.stop(now+1);
  window.testTrack=dest.stream.getAudioTracks()[0];
  return Promise.resolve(dest.stream);
}
</script>"""


def test(browser, url):
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: errors.append(r.url) if not r.url.startswith(('http://127.0.0.1:', 'file:', 'data:', 'blob:')) else None)
    page.goto(url)
    page.click('button')
    assert page.evaluate("""() => {
        for(const group of Object.keys(TedLines)){
            let last=[];
            for(let i=0;i<13;i++){
                const row=a.say(group);
                if(last.slice(-Math.min(5,TedLines[group].length-1)).includes(row.id) || (['ja','nein'].includes(group)&&row.id.endsWith('_01')))return false;
                last=[...last,row.id].slice(-5);
            }
        }
        return Object.values(TedLines).flat().length===282;
    }""")
    assert page.evaluate("""()=>{
      const seen=[];
      for(let i=0;i<80;i++){
        const row=a.randomLine();
        if(!row?.audio||seen.includes(row.id))return false;
        seen.push(row.id);
        if(seen.length>5)seen.shift();
      }
      return a.voices.size===1;
    }""")
    page.evaluate("a.say('ja','ja_01')")
    page.wait_for_function('a.frame().open > .02')
    page.wait_for_function('!a.busy')
    assert page.evaluate('a.frame().open === 0')
    page.evaluate("""() => {
      for(let i=0;i<60;i++){const g=i%2?'nein':'ja'; a.say(g,g+'_01');}
    }""")
    page.wait_for_function('a.frame().open > .02')
    assert page.evaluate("logs.at(-1)[0]==='Nein.' && a.voices.size===1")
    page.wait_for_function('!a.busy')
    page.evaluate("""() => {
      for(const name of ['room','night','wind','purr','fly','roll','snore'])a.loop(name,true,.4);
      for(const name of ['ring','scratch','sigh','laugh','snore','sneeze','fart','roll','distant','rustle','hang'])a.fx(name);
    }""")
    page.wait_for_timeout(280)
    assert page.evaluate('a.loops.size===5 && !a.loops.has("room") && !a.loops.has("night") && [...a.loops.values()].every(v=>v.sources.length || (v.el&&!v.el.paused))')
    page.evaluate("a.pause()")
    assert page.evaluate('a.voices.size===0 && !a.busy')
    page.evaluate("a.resume()")
    assert page.evaluate('a.loops.size===5 && !a.loops.has("room") && !a.loops.has("night")')
    page.evaluate("for(const name of [...a.wanted.keys()])a.loop(name,false)")
    page.evaluate("""async () => {
      navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('Nein','NotAllowedError'));
      await a.listen('phone');
    }""")
    assert page.evaluate("states.at(-1)==='denied' && a.micMode===null")
    assert page.evaluate("""async () => {
      for(const [error,state] of [['NotFoundError','unavailable'],['NotReadableError','occupied']]){
        navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('Test',error));
        await a.listen('test');
        if(states.at(-1)!==state||a.micMode)return false;
      }
      navigator.mediaDevices.getUserMedia=async()=>a.ctx.createMediaStreamDestination().stream;
      await a.listen('test');
      const track=a.input.stream.getAudioTracks()[0];
      for(let n=0; n<300&&a.input; n++)a.detect(new Float32Array(2048));
      return states.at(-1)==='silent'&&!a.busy&&track.readyState==='ended';
    }""")
    page.evaluate("""async () => {
      navigator.mediaDevices.getUserMedia=fakeMic;
      await a.listen('echo');
    }""")
    page.wait_for_function("states.includes('playing') && a.frame().open>0", timeout=5000)
    assert page.evaluate("testTrack.readyState==='ended'")
    page.wait_for_function("states.at(-1)==='off' && !a.busy")
    page.wait_for_timeout(350)
    page.evaluate("a.listen('phone')")
    page.wait_for_function("responses.length===1", timeout=5000)
    page.wait_for_timeout(720)
    assert page.evaluate("responses.length===1 && testTrack.readyState==='live'")
    page.evaluate('a.listen(null)')
    assert page.evaluate("testTrack.readyState==='ended'")
    page.evaluate("""async () => {
      let allow;
      navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>allow=resolve);
      const request=a.listen('echo');
      a.pause();
      allow(await fakeMic());
      await request;
    }""")
    assert page.evaluate("testTrack.readyState==='ended' && !a.input && a.voices.size===0")
    page.evaluate('a.resume()')
    if url.startswith('http:'):
        assert page.evaluate("""async () => {
          const clips=Object.values(TedLines).flat().filter(r=>r.audio);
          for(const row of clips){
            const buffer=await a.buffer(row.audio);
            if(Math.abs(buffer.duration-row.seconds)>.02 ||
                !Array.from(atob(row.mouth)).some(x=>x.charCodeAt(0)&15) ||
                row.start>=buffer.duration || a.cache.size>26)return false;
          }
          return clips.length===282;
        }""")
        assert page.evaluate("""async () => {
          const original=a.buffer;
          a.buffer=async()=>{throw new Error('Simulierter Medienfehler');};
          a.say('ja','ja_01');
          await new Promise(r=>setTimeout(r,60));
          a.buffer=original;
          return logs.at(-1)[2] && !a.busy && a.frame().open===0;
        }""")
    page.evaluate("""() => {
      const line=TedLines.ja[0], saved=line.audio;
      line.audio=null; a.say('ja',line.id); line.audio=saved;
    }""")
    assert page.evaluate("logs.at(-1)[2] && a.frame().open===0")
    assert page.evaluate("a.history.recent.ja.length === 5 && Object.keys(a.history.at).length >= 120")
    page.evaluate("a.close()")
    assert page.evaluate("!a.busy && !a.ctx && a.voices.size===0")
    assert not errors, errors
    print(url.split(':')[0], page.evaluate("states.join(' > ')"), 'OK', flush=True)
    page.close()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Site, directory=ROOT)) as server, \
            TemporaryDirectory() as tmp, sync_playwright() as api:
        Thread(target=server.serve_forever, daemon=True).start()
        parser = argparse.ArgumentParser()
        parser.add_argument('--browser', choices=['chrome','chromium','firefox'], default='chrome')
        args = parser.parse_args()
        browser = (api.firefox.launch() if args.browser == 'firefox' else
                   api.chromium.launch(channel='chrome' if args.browser == 'chrome' else None))
        print(args.browser, browser.version, flush=True)
        test(browser, f'http://127.0.0.1:{server.server_port}/test')
        file = Path(tmp)/'test.html'
        # Firefox erlaubt file:// nur den eigenen Ordner und dessen Unterordner.
        for script in ('lines.js', 'audio.js'):
            copyfile(ROOT/script, file.parent/script)
        copytree(ROOT/'audio', file.parent/'audio')
        file.write_text(PAGE, encoding='utf-8')
        test(browser, file.as_uri())
        browser.close()
        server.shutdown()
