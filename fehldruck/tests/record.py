"""Echten Spielausschnitt mit DOM, WebGL und dem Web-Audio-Mix aufnehmen.

python fehldruck/tests/record.py [--root Pfad/zur/Bibliothek] [--output clip.webm]
Erfordert Playwright, Chrome und ffmpeg (alternativ imageio-ffmpeg).
"""
import argparse
import base64
import functools
import http.server
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

# Eine zweite Verbindung am Ausgang der Tonmischung. Die reguläre Ausgabe bleibt
# angeschlossen. Weder Spieluhr noch Spielfigur oder Renderpfad werden verändert.
MICROPHONE = r"""
const connect=AudioNode.prototype.connect
AudioNode.prototype.connect=function(node,...args){
  if(node instanceof AudioDestinationNode && !window.tape){
    const ctx=this.context,stream=ctx.createMediaStreamDestination()
    connect.call(this,stream)
    const chunks=[],rec=new MediaRecorder(stream.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000})
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    window.tape={rec,ctx,start:performance.timeOrigin+performance.now()}
    tape.clock=[]
    function stamp(){
      tape.clock.push([performance.timeOrigin+performance.now(),ctx.currentTime*1000])
      if(!tape.end)requestAnimationFrame(stamp)
    }
    stamp()
    rec.start(250)
    window.finishTape=()=>new Promise((ok,fail)=>{
      rec.onerror=e=>fail(e.error)
      rec.onstop=async()=>{
        const reader=new FileReader()
        reader.onloadend=()=>ok({data:reader.result.split(',')[1],start:tape.start,
          end:tape.end,clock:tape.clock,elapsed:ctx.currentTime,ammo:document.querySelector('#ammo').innerText})
        reader.readAsDataURL(new Blob(chunks,{type:'audio/webm'}))
      }
      tape.end=performance.timeOrigin+performance.now()
      rec.stop()
    })
  }
  return connect.call(this,node,...args)
}
"""


def capture(page, address, length, directory, hardware):
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
    page.add_init_script(MICROPHONE)
    page.goto(address+'/fehldruck/index.html')
    page.wait_for_function("!document.querySelector('#menu').hidden || !document.querySelector('#fail').hidden",
                           timeout=45000)
    assert not page.is_visible('#fail'),(errors,page.locator('#fail').inner_text())
    page.wait_for_timeout(600)
    print(page.evaluate("""()=>{const gl=document.querySelector('#view').getContext('webgl2')
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}"""),flush=True)
    cdp=page.context.new_cdp_session(page)
    frames=[]
    def receive(event):
        stamp=event['metadata']['timestamp']*1000
        frames.append((stamp,event['data']))
        cdp.send('Page.screencastFrameAck',{'sessionId':event['sessionId']})
    cdp.on('Page.screencastFrame',receive)
    cdp.send('Page.startScreencast',{'format':'jpeg','quality':91,'everyNthFrame':2 if hardware else 1})
    page.locator('#sonder').click();page.locator('#erst').click();page.locator('#new').click()
    page.wait_for_function('!!window.tape')
    print('Eingabegerät',page.evaluate("({touch:navigator.maxTouchPoints,coarse:matchMedia('(pointer:coarse)').matches,hidden:document.querySelector('#touch').hidden})"),flush=True)
    if page.is_visible('#touch'):
        # An einem Rechner mit zusätzlichem Touchpanel die Maus als aktives Gerät wählen.
        page.mouse.down(button='right')
        page.mouse.up(button='right')
    def at(seconds):
        remain=seconds*1000-page.evaluate('performance.timeOrigin+performance.now()-tape.start')
        if remain>0:page.wait_for_timeout(remain)
    at(2.88)
    page.keyboard.press('i')
    at(3.05)
    page.keyboard.down('w')
    at(5.02)
    page.keyboard.up('w')
    if hardware:
        page.keyboard.down('d')
        page.wait_for_timeout(145)
        page.keyboard.up('d')
    # Beide Maustasten gleichzeitig, anschliessend nachladen.
    page.mouse.down(button='right')
    if not hardware and page.locator('#bubble b').text_content()=='Diana':
        page.wait_for_function("document.querySelector('#bubble b').textContent!=='Diana'",timeout=8000)
    base=max(5.5,page.evaluate('(performance.timeOrigin+performance.now()-tape.start)/1000')+.35)
    for t in [base,base+.61,base+1.21]:
        at(t)
        page.mouse.down()
        page.wait_for_timeout(70)
        page.mouse.up()
    page.mouse.up(button='right')
    at(base+1.93)
    page.keyboard.press('r')
    at(base+3.65)
    page.keyboard.down('w')
    if hardware:page.keyboard.down('a')
    at(base+4.49)
    page.keyboard.up('w')
    if hardware:page.keyboard.up('a')
    at(base+4.67)
    if 'Diana' in page.locator('#prompt').text_content():
        page.keyboard.press('f')
    at(length)
    audio=page.evaluate('finishTape()')
    cdp.remove_listener('Page.screencastFrame',receive)
    cdp.send('Page.stopScreencast')
    page.wait_for_timeout(250)
    assert not errors,errors
    start,end=audio['start'],audio['end']
    active=[(t,jpg) for t,jpg in frames if start<=t<=end]
    print('Aufnahme',len(active),'Bilder',round((end-start)/1000,2),'s, Audiouhr',
          round(audio['elapsed'],2),'s, Magazin',audio['ammo'],flush=True)
    assert len(active)>=35 and end-start>=8000
    assert not re.search(r'12\s*/\s*36',audio['ammo']),'Kein Schuss im Visier'
    (directory/'mix.webm').write_bytes(base64.b64decode(audio['data']))
    # Web Audio kann beim Start auf das Ausgabegerät warten. Die gemessene
    # Audiouhr bestimmt deshalb die Zeit jedes Bildes und die Dauer des Clips.
    def align(t):
        points=audio['clock']
        for (a,x),(b,y) in zip(points,points[1:]):
            if t<=b:
                return x+(y-x)*max(0,min(1,(t-a)/max(.01,b-a)))
        return points[-1][1]
    active=[(align(stamp),jpg) for stamp,jpg in active]
    end=audio['elapsed']*1000
    start=0
    files=[]
    for i,(stamp,jpg) in enumerate(active):
        path=directory/f'bild{i:04}.jpg'
        path.write_bytes(base64.b64decode(jpg))
        duration=(active[i+1][0] if i+1<len(active) else end)-(stamp if i else start)
        if duration<1:continue
        files.extend([f"file '{path.name}'",f"duration {duration*.001:.6f}"])
    files.append(files[-2])
    (directory/'frames.ffconcat').write_text('\n'.join(files)+'\n',encoding='ascii')


def render(exe,directory,output):
    output.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run([exe,'-y','-hide_banner','-loglevel','error','-f','concat','-safe','1',
        '-i','frames.ffconcat','-i','mix.webm','-map','0:v:0','-map','1:a:0',
        '-vf','fps=25,format=yuv420p','-c:v','libvpx-vp9','-row-mt','1','-threads','4',
        '-deadline','realtime','-cpu-used','5','-b:v','0','-crf','25','-c:a','copy','-shortest',
        str(output)],cwd=directory,check=True)
    report=subprocess.run([exe,'-hide_banner','-i',str(output),'-af','volumedetect','-f','null','-'],
        stderr=subprocess.PIPE,text=True,check=True).stderr
    audible=re.search(r'mean_volume: ([-.0-9]+) dB',report)
    duration=re.search(r'Duration: 00:00:([.0-9]+)',report)
    print('\n'.join(line for line in report.splitlines() if any(key in line for key in
        ['mean_volume','max_volume','Duration:','Video: vp9','Audio: opus'])),flush=True)
    assert audible and float(audible[1])>-49,report
    assert duration and 8<=float(duration[1])<=15,report
    print(output,output.stat().st_size,'Bytes',flush=True)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=GAME.parent)
    parser.add_argument('--output',type=Path,default=GAME/'previews'/'nachtschicht.webm')
    parser.add_argument('--seconds',type=float,default=12.8)
    parser.add_argument('--width',type=int,default=1280)
    parser.add_argument('--software',action='store_true',help='SwiftShader statt lokaler GPU verwenden')
    parser.add_argument('--ffmpeg',default=shutil.which('ffmpeg'))
    args=parser.parse_args()
    if not args.ffmpeg:
        from imageio_ffmpeg import get_ffmpeg_exe
        args.ffmpeg=get_ffmpeg_exe()
    handler=functools.partial(Handler,directory=str(args.root.resolve()))
    with TemporaryDirectory(prefix='fehldruck-film-') as work:
        directory=Path(work)
        with http.server.ThreadingHTTPServer(('127.0.0.1',0),handler) as host,sync_playwright() as pw:
            Thread(target=host.serve_forever,daemon=True).start()
            chrome=pw.chromium.launch(channel='chrome',headless=True,
                args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if args.software else
                     ['--enable-gpu','--use-angle=d3d11'])
            try:
                page=chrome.new_page(is_mobile=False,has_touch=False,viewport={'width':args.width,'height':args.width*9//16})
                capture(page,f'http://127.0.0.1:{host.server_port}',args.seconds,directory,not args.software)
            finally:
                chrome.close()
                host.shutdown()
        render(args.ffmpeg,directory,args.output.resolve())


if __name__=='__main__':
    main()
