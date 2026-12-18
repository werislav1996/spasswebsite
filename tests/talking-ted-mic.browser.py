"""Mikrofontest der echten Spielseite mit Chromes virtuellem WAV-Eingang."""
import argparse
import tempfile
import wave
import zipfile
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


def manual_echo(page, mobile):
    mic = page.locator('[data-action="mic"]')
    tap = mic.tap if mobile else mic.click
    before = page.evaluate("log.filter(s=>s==='playing').length")
    tap()
    page.wait_for_function("g.life.mic==='recording' && g.audio.activeSeconds>=.55")
    assert mic.get_attribute("aria-label") == "Aufnahme beenden und abspielen"
    assert mic.locator("use").get_attribute("href") == "#art-listen"
    # Den tatsächlichen Sprachkanal nach dem Lautstärkeregler messen.
    page.evaluate("""()=>{
      window.meter=g.audio.ctx.createAnalyser();
      g.audio.channels.voice.connect(meter);
      window.samples=new Float32Array(meter.fftSize);
    }""")
    tap()
    assert page.evaluate("""g.life.mic==='playing' && !!g.audio.speech?.echo && !g.audio.input &&
        tracks.every(track=>track.readyState==='ended')""")
    assert mic.get_attribute("aria-label") == "Wiedergabe stoppen"
    assert mic.locator("use").get_attribute("href") == "#art-stop"
    page.wait_for_function("""()=>{
      meter.getFloatTimeDomainData(samples);
      return samples.some(x=>Math.abs(x)>.01);
    }""")
    page.evaluate("g.audio.channels.voice.disconnect(meter)")
    tap()
    assert page.evaluate("g.life.mic==='off' && !g.audio.speech && !g.life.echoAt")
    assert mic.locator("use").get_attribute("href") == "#art-mic"
    page.wait_for_timeout(850)
    assert page.evaluate("log.filter(s=>s==='playing').length") == before+1
    assert page.evaluate("!g.audio.input && !g.audio.speech && g.life.mic==='off'")


def exercise(browser, url, mobile, offline=False):
    page = browser.new_page(viewport={"width": 390, "height": 844} if mobile else {"width": 1366, "height": 768},
                            has_touch=mobile, is_mobile=mobile)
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
    # Der echte WAV-Eingang bleibt erhalten. Wir steuern die Reihenfolge der Fensterereignisse.
    page.add_init_script("""const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async options=>{
      if(!window.simulate)return get(options);
      dispatchEvent(new Event('blur'));
      const stream=await get(options);
      window.latest=stream.getAudioTracks()[0];
      if(simulate==='after') setTimeout(()=>dispatchEvent(new Event('focus')),150);
      if(simulate==='before')dispatchEvent(new Event('focus'));
      return stream;
    };
    window.peaks=[0,0];
    window.addEventListener('DOMContentLoaded',()=>{
      ['micLevel','testLevel'].forEach((id,i)=>{
        const meter=document.getElementById(id);
        new MutationObserver(()=>peaks[i]=Math.max(peaks[i],meter.value)).observe(meter,{attributes:true});
      });
    });""")
    if offline:
        page.context.set_offline(True)
    page.goto(url + ("index.html" if offline else "talking-ted/index.html"))
    page.wait_for_function("window.g?.life.view")
    assert page.evaluate("!log.length&&!g.audio.input")
    page.evaluate("window.simulate='after'")
    if mobile:
        page.locator('[data-action=mic]').tap()
    else:
        click(page,"mic")
    page.wait_for_function("g.life.mic==='listening'")
    assert page.locator("#micLevel").is_visible()
    page.wait_for_function("log.includes('playing')")
    assert page.evaluate("g.audio.speech.echo&&tracks.every(t=>t.readyState==='ended')")
    page.wait_for_function("g.life.mic==='off'")
    assert page.evaluate("log.indexOf('recording')<log.indexOf('playing')&&log.includes('recording')")
    assert page.evaluate("peaks[0]>.15 && !g.audio.input && latest.readyState==='ended'")
    page.evaluate("window.simulate='before'")
    manual_echo(page,mobile)
    if offline:
        assert not errors, errors
        print("ZIP offline · automatische und manuelle Wiedergabe, Ausgangspegel und Stopp OK",flush=True)
        page.close()
        return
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
    page.evaluate("window.simulate='after'")
    page.locator("#testMic").click()
    page.wait_for_function("testInfo.textContent.includes('Sprich jetzt')")
    page.wait_for_function("testInfo.textContent.includes('abgespielt')")
    assert page.evaluate("latest.readyState==='ended' && peaks[1]>.15 && !g.audio.input")
    page.wait_for_function("testInfo.textContent.includes('verworfen')")
    page.locator("#testMic").click()
    page.wait_for_function("testInfo.textContent.includes('Sprich jetzt')")
    page.locator("#done").click()
    page.wait_for_function("latest.readyState==='ended' && !g.audio.paused")
    # Fokusverlust bei laufender Aufnahme und ein nachträglich bewilligter Abbruch.
    page.evaluate("window.simulate=''")
    click(page,"mic")
    page.wait_for_function("g.life.mic==='listening'")
    page.evaluate("dispatchEvent(new Event('blur')); dispatchEvent(new Event('focus'))")
    assert page.evaluate("g.life.mic==='off' && !g.audio.input && !g.audio.paused")
    page.evaluate("""()=>{navigator.mediaDevices.getUserMedia=()=>new Promise(res=>window.allow=()=>{
      const dest=g.audio.ctx.createMediaStreamDestination();
      window.late=dest.stream.getAudioTracks()[0];res(dest.stream);
    });}""")
    click(page,"mic")
    click(page,"mic")
    page.evaluate("allow()")
    assert page.evaluate("late.readyState==='ended' && !g.audio.input && !g.audio.asking")
    print(browser.version, "mobil" if mobile else "Desktop", page.evaluate("log"), "Pegel",page.evaluate("peaks"),"Antworten",page.evaluate("answers"),flush=True)
    assert not errors, errors
    page.close()


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--browser", choices=["chrome","chromium"], default="chrome")
parser.add_argument("--zip", action="store_true", help="Auch die entpackte Offline-Fassung prüfen")
args = parser.parse_args()
ThreadingHTTPServer.request_queue_size = 128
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
            browser=pw.chromium.launch(channel="chrome" if args.browser=="chrome" else None,headless=True,args=[
                "--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream",
                f"--use-file-for-fake-audio-capture={fake}",
            ])
            exercise(browser,url,False)
            exercise(browser,url,True)
            if args.zip:
                dest = Path(tmp)/"spiel"
                with zipfile.ZipFile(ROOT/"talking-ted.zip") as archive:
                    archive.extractall(dest)
                exercise(browser,dest.as_uri()+"/",True,offline=True)
            browser.close()
        server.shutdown()
