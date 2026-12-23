"""Seitlicher Aufstieg in Zürich, jeder 120-Hz-Schritt wird zu einem 30-Hz-Bild."""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from io import BytesIO
import os
from pathlib import Path
import shutil
from subprocess import PIPE, Popen
from threading import Thread

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
import browser

AUFBAU = """
async markieren=>{
 const T=window.THREE
 const {newGame}=await import('./mission.js')
 const {gangStart,gangSchritt}=await import('./gang.js')
 const {floorAt}=await import('./layout.js')
 const {cast}=await import('./actors.js')
 const s=newGame(false,'swiss01'),e=s.enemies[2],dt=1/120
 for(const w of s.enemies)if(w!==e)w.drillAbsent=true
 Object.assign(e,{x:-3.04,y:11.61,z:8.83,state:'combat',shield:false,yaw:Math.PI/2})
 e.y=floorAt(e.x,e.z,e.y,s)
 const bild=document.createElement('canvas');bild.width=36;bild.height=42
 const gruppe=cast(new T.Scene(),{ted:bild,martin:bild,diana:bild,lara:bild},s)
 const szene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(960,408)
 const licht=new T.DirectionalLight(0xfff5da,1.75)
 licht.position.set(6,9,-4)
 szene.add(gruppe.rigs[e.id].root,new T.HemisphereLight(0xffffff,0x9f9eb1,1.62),licht)
 szene.background=new T.Color(0xcddad6)
 const kameras=[[7,0],[0,-7]].map(([x,z])=>{
  const k=new T.PerspectiveCamera(28,480/408,.05,50)
  k.position.set(-3.04+x,13.32,7.88+z)
  k.lookAt(-3.04,11.95,7.88)
  return k
 })
 for(let i=0;i<12;i++){
  const stufe=new T.Mesh(new T.BoxGeometry(1.68,.215,.29),new T.MeshLambertMaterial({color:i%2?0x82918c:0x9aaba4}))
  stufe.position.set(-3.04,10+(i+.5)*2/12+.0005-.1075,6.03+(i+.5)*.29)
  szene.add(stufe)
 }
 const ringe=[0x009389,0xf47111].map(color=>{
  const ring=new T.Mesh(new T.RingGeometry(.154,.182,32),new T.MeshBasicMaterial({color,side:T.DoubleSide}))
  ring.rotation.x=-Math.PI/2;szene.add(ring);return ring
 })
 let t=0
 window.foto=k=>{
  while(t<k){
   gangStart(s);s.t+=dt;++t
   e.z+=(t<=268?-1:1)*2.12/268;e.y=floorAt(e.x,e.z,e.y,s)
   gangSchritt(s,dt,()=>{})
   gruppe.update(s,dt,{})
  }
  for(const [j,f] of e.gang.fuesse.entries()){
   const ring=ringe[j]
   ring.visible=markieren&&f.boden
   ring.position.set(f.x,f.sohle+.007,f.z)
  }
  if(!gruppe.rigs[e.id].root.visible)throw Error('Figur ausgeblendet')
  renderer.setScissorTest(true)
  for(const [j,kamera] of kameras.entries()){
   renderer.setViewport(j*480,0,480,408)
   renderer.setScissor(j*480,0,480,408)
   renderer.render(szene,kamera)
  }
  return [e.x,e.y,e.z,renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]]
 }
}
"""


def aufnehmen(a, chrome, wurzel):
    browser.GAME = wurzel.resolve()
    handler = partial(browser.Handler, directory=browser.GAME.parent)
    frames = []
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        p = chrome.new_page()
        try:
            p.route('**/versuch.html', lambda r: r.fulfill(content_type='text/html', body=
                    '<script src="../assets/cast/three.min.js"></script>'))
            p.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/versuch.html')
            p.evaluate(AUFBAU, not a.ohne_ringe)
            for k in range(324, 516):
                frames.append(p.evaluate('foto', k))
        finally:
            p.close()
            server.shutdown()
    return frames


def main():
    arg = ArgumentParser(description=__doc__)
    arg.add_argument('basis', type=Path)
    arg.add_argument('ziel', type=Path)
    arg.add_argument('--ohne-ringe', action='store_true')
    a = arg.parse_args()
    aktuell = browser.GAME
    a.ziel.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--mute-audio'])
        browser.graphics(chrome)
        alt = aufnehmen(a, chrome, a.basis)
        neu = aufnehmen(a, chrome, aktuell)
        chrome.close()
    werk = Path(os.getenv('LOCALAPPDATA', '')) / 'ms-playwright'
    ffmpeg = shutil.which('ffmpeg') or next(werk.glob('ffmpeg-*/ffmpeg-win64.exe'))
    video = a.ziel / 'gang.webm'
    cmd = [str(ffmpeg), '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe',
           '-framerate', '30', '-vcodec', 'mjpeg', '-i', 'pipe:0', '-c:v', 'libvpx',
           '-cpu-used', '4', '-threads', '4', '-b:v', '2600k', '-pix_fmt', 'yuv420p', str(video)]
    try:
        font = ImageFont.truetype('consolab.ttf', 20)
    except OSError:
        font = ImageFont.load_default(size=20)
    with Popen(cmd, stdin=PIPE) as encoder:
        for k, paar in enumerate(zip(alt, neu, strict=True), 324):
            assert paar[0][:3] == paar[1][:3]
            montage = Image.new('RGB', (960, 888), '#121819')
            d = ImageDraw.Draw(montage)
            for j, bild in enumerate(paar):
                with Image.open(BytesIO(b64decode(bild[3]))) as foto:
                    montage.paste(foto, (0, j*444+36))
                d.text((13, j*444+5), ('V4' if not j else 'V6')+'   /   FRONT', fill='#f3f1e8', font=font)
                d.text((492, j*444+5), f'SEITE     0.25x     TAKT {k}', fill='#7fe0d3', font=font)
            if k in [324, 366, 476, 515]:
                montage.save(a.ziel / f'gang-{k}.jpg', quality=96)
            montage.save(encoder.stdin, format='JPEG', quality=95)
    assert encoder.returncode == 0 and video.stat().st_size > 30000
    print(video, len(neu), 'Bilder')


if __name__ == '__main__':
    main()
