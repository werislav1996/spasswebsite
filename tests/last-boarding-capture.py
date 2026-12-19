"""Aufnahme aus dem Training mit Chrome, Playwright und dem originalen Web-Audio-Mix.

python -X utf8 tests/last-boarding-capture.py --baseline
python -X utf8 tests/last-boarding-capture.py

Der Testserver liefert nur im Browser einen Zugang zur Trainingsszene aus.
Das Video zeigt das 3D-Bild mit Testbeschriftung und der aus den HUD-Werten
gezeichneten Ziel- und Trefferanzeige. Die Musik bleibt für den Vergleich aus.
"""
import argparse
import base64
from http.server import ThreadingHTTPServer
import importlib.util
import json
import sys
from pathlib import Path
from tempfile import gettempdir
from threading import Thread
from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('scenes', Path(__file__).with_name('last-boarding-scenes.py'))
scenes = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scenes)
scenes.BASE = '16989236564d6ae8945010c298b8ad1073f25c1e'

INIT = """
localStorage.setItem('ted.boarding.quality','2');
HTMLElement.prototype.requestPointerLock=()=>Promise.resolve();
let seed=71;
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
// Record only this page's audio output. No microphone or screen sharing.
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dest,...args){
  if(dest===this.context.destination){
    if(!window.tap){
      window.tap=this.context.createMediaStreamDestination();
      // Identical headroom on both recordings. Analyse the mix before encoding.
      window.captureBus=this.context.createGain();
      const reserve=this.context.createGain(),split=this.context.createChannelSplitter(2);
      reserve.gain.value=.5;
      captureBus.connect(reserve).connect(tap);captureBus.connect(split);
      window.meters=[0,1].map(ch=>{
        const meter=this.context.createAnalyser();meter.fftSize=8192;split.connect(meter,ch);return meter;
      });
    }
    connect.call(this,captureBus,...args);
  }
  return connect.call(this,dest,...args);
};
"""

HOOK = r"""
window.capture=async label=>{
  settings.music=0;
  draw(last+50);draw(last+50);
  startTraining();
  await context.resume();
  const screen=document.createElement('canvas'),pen=screen.getContext('2d');
  screen.width=canvas.width;screen.height=canvas.height;
  const w=screen.width,h=screen.height;
  const marker=new Path2D(hitX.firstElementChild.getAttribute('d'));
  function compose(){
    pen.drawImage(canvas,0,0,w,h);
    pen.save();pen.translate(w/2,h/2);
    pen.shadowColor='#081319';pen.shadowBlur=3;
    if(!reticle.hidden){
      if(!$('hud').classList.contains('aim')){
        const gap=parseFloat(reticle.style.getPropertyValue('--gap'));
        pen.fillStyle='#fff';
        for(let i=0;i<4;i++){pen.fillRect(gap,-1,8,2);pen.rotate(pi/2);}
      }else{
        pen.fillStyle=getComputedStyle(reticle).backgroundColor;
        pen.beginPath();pen.arc(0,0,2.5,0,2*pi);pen.fill();
      }
    }
    if(hit>0){
      const css=getComputedStyle(hitX),scale=new DOMMatrix(css.transform).a;
      pen.globalAlpha=Number(css.opacity);pen.scale(scale,scale);
      pen.strokeStyle=css.stroke;pen.lineWidth=parseFloat(css.strokeWidth);pen.stroke(marker);
    }
    pen.restore();
    const spec=loadout[player.weapon];
    const fade=pen.createLinearGradient(0,0,0,110);
    fade.addColorStop(0,'#061319eb');fade.addColorStop(1,'#06131900');
    pen.fillStyle=fade;pen.fillRect(0,0,w,110);
    pen.font='bold 16px Arial';pen.fillStyle='#f8cf73';
    pen.fillText('LAST BOARDING    /    TRAINING    /    '+label,30,32);
    pen.font='bold 26px Arial';pen.fillStyle='white';
    pen.fillText(spec.name+(spec.mods.silenced?'   ·   Schalldämpfer':''),30,66);
    pen.textAlign='right';pen.font='bold 23px Consolas, monospace';
    pen.fillText(player.ammo+' / '+spec.capacity,w-30,47);pen.textAlign='left';
  }
  function equip(a,b,quiet=false){
    clear();view.reset();spread.reset();stride.reset();trainingRoom.reset();
    setLoadout([a,b],[{...boardingKit.defaults(a),silenced:quiet},boardingKit.defaults(b)]);
    Object.assign(player,{weapon:0,next:0,swap:0,reload:0,emptyReload:false,inspect:0,cooldown:0,
      ammo:loadout[0].capacity,clips:loadout.map(item=>item.capacity),yaw:0,pitch:0});
    if(b===14)player.clips[1]=2;
    aimMix=hit=0;pointCamera();drawTraining(0);
  }
  const down=()=>$('look').dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,pointerType:'mouse',bubbles:true}));
  const up=()=>window.dispatchEvent(new PointerEvent('pointerup',{pointerId:1,pointerType:'mouse'}));
  const tapShot=()=>{down();up();};
  const schedule=[
    [.55,tapShot],[1.08,()=>focus(true)],[1.58,down],[2.58,up],[2.86,()=>focus(false)],
    [3.15,reload],[5,()=>switchWeapon()],[5.95,tapShot],[6.58,tapShot],
    [9.5,()=>equip(9,1)],[10.18,tapShot],[11.14,tapShot],[12.15,reload],
    [14.75,()=>equip(1,2,true)],[15.4,down],[16.24,up],[16.83,()=>switchWeapon()],
    [17.9,tapShot],[19.1,()=>equip(27,16)],[19.8,tapShot],[21,()=>switchWeapon()],
    [21.96,tapShot],[22.65,tapShot],[23.5,()=>equip(21,0)],[24.22,down],[25.54,up]
  ];
  // Compile each rig and warm the audio cache before starting the recorder.
  muted=true;
  for(const id of [9,1,2,27,16,21,14,0]){
    equip(id,id===14?0:14,id===1);fire();drawTraining(.016);drawTraining(.016);
  }
  equip(0,14);stats.shots=stats.hits=stats.heads=stats.loads=0;
  muted=false;remix();
  for(let i=0;i<35;i++){drawTraining(.016);await new Promise(requestAnimationFrame);}
  const stream=screen.captureStream(60);
  stream.addTrack(tap.stream.getAudioTracks()[0]);
  const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:5500000,audioBitsPerSecond:160000});
  const chunks=[],intervals=[],shots={},calls=[];
  recorder.ondataavailable=e=>chunks.push(e.data);
  const done=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=reject;});
  compose();recorder.start();
  const begin=performance.now();
  const sample=new Float32Array(meters[0].fftSize);
  let prev=begin,idx=0,mixPeak=0;
  while(prev-begin<26500){
    const now=await new Promise(requestAnimationFrame);
    if(now<=prev)continue;
    const t=(now-begin)/1000,prior=stats.shots;
    while(idx<schedule.length&&schedule[idx][0]<=t)schedule[idx++][1]();
    intervals.push(now-prev);
    drawTraining(Math.min(.065,(now-prev)/1000));prev=now;
    calls.push(renderer.info.render.calls);
    for(const meter of meters){
      meter.getFloatTimeDomainData(sample);
      for(let i=0;i<sample.length;i++)mixPeak=Math.max(mixPeak,Math.abs(sample[i]));
    }
    compose();
    if(stats.shots>prior){
      const id=equipped[player.weapon];
      shots[id]=(shots[id]||0)+stats.shots-prior;
    }
  }
  recorder.stop();await done;
  const blob=new Blob(chunks,{type:recorder.mimeType});
  const samples=await context.decodeAudioData(await blob.arrayBuffer());
  let peak=0,power=0;
  for(let c=0;c<samples.numberOfChannels;c++){
    for(const n of samples.getChannelData(c)){peak=Math.max(peak,Math.abs(n));power+=n*n;}
  }
  const rms=Math.sqrt(power/samples.length/samples.numberOfChannels);
  if(!Number.isFinite(rms)||rms<.001||mixPeak<=0||peak>=1||samples.duration<26||Object.keys(shots).length!==8)
    throw Error(JSON.stringify({rms,shots,peak,mixPeak,duration:samples.duration}));
  window.recording=await new Promise(resolve=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',').at(-1));reader.readAsDataURL(blob);
  });
  intervals.sort((a,b)=>a-b);
  const gl=renderer.getContext();
  return {width:w,height:h,device:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
    frames:intervals.length,renderHz:intervals.length*1000/(prev-begin),p95ms:intervals[Math.floor(.95*intervals.length)],
    largestMs:intervals.at(-1),drawCalls:[Math.min(...calls),Math.max(...calls)],shots,hits:stats.hits,loads:stats.loads,
    seconds:samples.duration,mixPeak,recordingGain:.5,peak,rms,channels:samples.numberOfChannels,bytes:blob.size};
};
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline', action='store_true')
    parser.add_argument('--out', type=Path, default=Path(gettempdir())/'Last-Boarding-Vergleich')
    args = parser.parse_args()
    label = 'Vorher' if args.baseline else 'Nachher'
    args.out.mkdir(parents=True, exist_ok=True)
    source = scenes.sources(args.baseline)
    key = '/last-boarding/mission.js'
    text = source[key].decode().replace('\r\n', '\n').replace('requestAnimationFrame(draw);', '')
    tail = 'reset();resize();\n})();'
    assert tail in text
    source[key] = text.replace(tail, 'reset();resize();\n'+HOOK+'\n})();').encode()
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', 0), scenes.Files) as server, sync_playwright() as engine:
        server.source = source
        Thread(target=server.serve_forever, daemon=True).start()
        browser = engine.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader', '--disable-accelerated-video-encode'])
        try:
            errors = []
            page = browser.new_page(viewport={'width': 1280, 'height': 720})
            page.add_init_script(INIT)
            page.on('pageerror', lambda e: errors.append(str(e)+str(e.stack)))
            page.goto(f'http://127.0.0.1:{server.server_port}/last-boarding/', timeout=90000)
            assert not errors, errors
            report = page.evaluate('label=>capture(label)', label.upper())
            report['source'] = scenes.BASE if args.baseline else 'working tree'
            report['browser'] = browser.version
            assert not errors, errors
            video = base64.b64decode(page.evaluate('window.recording'))
            assert len(video) == report['bytes']
            (args.out/(label+'.webm')).write_bytes(video)
            # Wenn OpenCV vorhanden ist, auch die Zeitstempel der kodierten Bilder prüfen.
            try:
                import cv2
            except ImportError:
                pass
            else:
                clip = cv2.VideoCapture(str(args.out/(label+'.webm')))
                timestamps = [0]
                while clip.grab():
                    timestamps.append(clip.get(cv2.CAP_PROP_POS_MSEC))
                clip.release()
                report['videoFrames'] = len(timestamps)-1
                report['maxVideoGapMs'] = max((b-a for a,b in zip(timestamps,timestamps[1:])), default=0)
                assert timestamps[-1] > 26000 and report['maxVideoGapMs'] < 180, report
            (args.out/(label+'.json')).write_text(json.dumps(report, indent=2), encoding='utf8')
            print(label, report, args.out, flush=True)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main()
