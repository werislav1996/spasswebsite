"""Stummer Spielmitschnitt inklusive HUD aus der vollständigen Eingabefahrt.

python -B tests/kranfilm.py Pfad/zu/ffmpeg
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from subprocess import run, Popen, PIPE
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright
from kranfahrt import GAME, Site

cli=ArgumentParser(description=__doc__)
cli.add_argument('ffmpeg',type=Path)
cli.add_argument('--output',type=Path,default=GAME/'previews/kran/fahrt.webm')
args=cli.parse_args()
args.output.parent.mkdir(exist_ok=True,parents=True)
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    file=Path(tmp)/'spur.json'
    run(['node',str(GAME/'tests/sondereinsaetze.mjs'),'port','--out',str(file)],check=True)
    frames=json.loads(file.read_text('utf-8'))['frames']+[{}]*720
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent)))
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
    try:
        p=browser.new_page(viewport={'width':960,'height':540})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/')
        p.click('#sonder');p.click('#special')
        p.click('#port');p.click('#ausgabeplan .red')
        p.wait_for_selector('#game:visible')
        cmd=[str(args.ffmpeg),'-hide_banner','-loglevel','error','-f','image2pipe','-framerate','20',
             '-c:v','mjpeg','-i','pipe:0','-c:v','libvpx','-threads','3','-b:v','1350k','-y',str(args.output)]
        with Popen(cmd,stdin=PIPE) as encoder:
            for i in range(0,len(frames),6):
                state=p.evaluate('a=>kai.route(a)',frames[i:i+6])
                encoder.stdin.write(p.screenshot(type='jpeg',quality=90))
                if i%600==0:
                    print(i//120,state[0],state[2],flush=True)
            encoder.stdin.close()
            assert encoder.wait()==0
        assert state[0] in ['finale','report'] and state[2]==2 and not errors,(state,errors)
    finally:
        browser.close()
        server.shutdown()
