"""Mikrofontest der echten Spielseite mit Chromes virtuellem WAV-Eingang."""
import tempfile
import wave
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def click(page, name):
    page.locator(f'button[data-action="{name}"]').click()


def exercise(browser, url):
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("request", lambda r: errors.append(r.url) if not r.url.startswith((url,"blob:","data:")) or
            r.method!="GET" else None)
    page.set_default_timeout(12000)
    page.add_init_script("""window.onTalkingTedReady=game=>{
      window.g=game;window.log=[];window.answers=0;window.tracks=[];
      const mic=g.audio.mic;
      g.audio.mic=state=>{
        log.push(state);mic(state);
        if(state==='listening')tracks.push(...g.audio.input.stream.getTracks());
      };
      const answer=g.audio.heard;
      g.audio.heard=()=>{answers++;answer();};
    }""")
    page.goto(url + "talking-ted/index.html")
    page.wait_for_function("window.g?.life.view")
    assert page.evaluate("!log.length&&!g.audio.input")
    click(page,"mic")
    page.wait_for_function("log.includes('playing')")
    assert page.evaluate("g.audio.speech.echo&&tracks.every(t=>t.readyState==='ended')")
    page.wait_for_function("g.life.mic==='off'")
    assert page.evaluate("log.indexOf('recording')<log.indexOf('playing')&&log.includes('recording')")
    click(page,"phone")
    page.wait_for_function("g.life.age>2.6&&!g.audio.busy")
    click(page,"mic")
    page.wait_for_function("answers===1")
    page.wait_for_function("!!g.audio.speech?.line")
    assert page.evaluate("answers===1&&g.life.phone")
    click(page,"phone")
    assert page.evaluate("!g.audio.input&&tracks.every(t=>t.readyState==='ended')")
    click(page,"mic")
    page.wait_for_function("g.life.mic==='recording'")
    page.locator("#options").click()
    assert page.evaluate("g.life.mic==='off'&&!g.audio.input&&tracks.every(t=>t.readyState==='ended')")
    page.locator("#done").click()
    print(browser.version, page.evaluate("log"), "Telefonantworten",page.evaluate("answers"))
    assert not errors, errors
    page.close()


with tempfile.TemporaryDirectory() as tmp:
    source = ROOT / "talking-ted/audio/anruf_01.wav"
    fake = Path(tmp)/"ted-mic.wav"
    with wave.open(str(source),"rb") as original, wave.open(str(fake),"wb") as stream:
        stream.setparams(original.getparams())
        stream.writeframes(bytes(original.getframerate()))
        stream.writeframes(original.readframes(original.getnframes()))
        stream.writeframes(bytes(original.getframerate()*4))
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Local,directory=str(ROOT))) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel="chrome",headless=True,args=[
                "--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream",
                f"--use-file-for-fake-audio-capture={fake}",
            ])
            exercise(browser,url)
            browser.close()
        server.shutdown()
