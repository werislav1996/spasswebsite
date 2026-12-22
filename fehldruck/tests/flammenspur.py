"""Schwenk und Anschlag als reproduzierbare Folge echter WebGL-Bilder.
--root darf auch auf einen unveränderten älteren fehldruck-Ordner zeigen.
Mit --frames wird jeder vierte Welttakt als JPEG ausgegeben (30 Hz).
--film <ffmpeg> fasst diese Bilder als stummes WebM zusammen.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from subprocess import run
from threading import Thread
from playwright.sync_api import sync_playwright
import browser
import wirkung


def trial(page, url, args):
    page.goto(url)
    page.click('#practice')
    page.wait_for_timeout(240)
    page.wait_for_selector('#game:visible')

    def frame(n=0, **opts):
        return page.evaluate('([n,o])=>probeShot.frame(n,o)', [n, opts])

    def picture(name):
        if args.shots:
            args.shots.mkdir(exist_ok=True, parents=True)
            page.screenshot(path=args.shots / (name+'.jpg'), quality=92)

    for fan in (False, True):
        label = 'faecher' if fan else 'buendel'
        page.evaluate('probeShot.reset()')
        page.keyboard.press('Shift+Digit9')
        ready = frame(312)
        assert ready['id'] == 'flamer', ready
        if fan:
            page.keyboard.press('b')
        # Vom linken Ende der Abschirmung über deren Kante in die freie Bahn.
        start = frame(60, at=[14.1, 1.22, 69])
        assert start['alt'] == fan
        assert not start['plume']
        if args.root is None:
            assert start['modern']
        page.mouse.down()
        for i in range(52):
            if i == 33:
                page.mouse.up()
            current = frame(4, turn=.019 if 14 <= i < 25 else 0)
            if i in (13, 20, 24, 29, 36):
                if current['modern'] and i < 33:
                    assert current['plume'] and current['lip'] < .001, current
                if i == 13:
                    assert any(lo < hi for lo, hi in current['ends'])
                name = {13:'anschlag', 20:'kante', 24:'schwenk', 29:'bahn', 36:'rest'}[i]
                picture(label+'-'+name)
                print(label, name, current['mag'], current['waves'], current['zones'], current['ends'], flush=True)
            if args.frames:
                picture(label+'/%03d' % i)
        assert current['waves'] == 0 and not current['plume']
        page.mouse.down()
        again = frame(20)
        page.keyboard.press('p')
        page.mouse.up()
        assert again['waves'] == 1 and again['mag'] == current['mag'] - (2 if fan else 1)
        paused = frame()
        assert paused['mode'] == 'paused' and not paused['ignite']
        page.click('#resume')
        back = frame(78)
        assert back['mag'] == again['mag'] and not back['ignite'] and not back['waves']
        page.mouse.down()
        frame(25)
        page.keyboard.press('1')
        page.mouse.up()
        changed = frame(140)
        assert changed['id'] == 'pistol' and not changed['ignite'] and not changed['waves']


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--shots', type=Path)
    parser.add_argument('--root', type=Path)
    parser.add_argument('--frames', action='store_true')
    parser.add_argument('--film', type=Path)
    parser.add_argument('--low', action='store_true')
    args = parser.parse_args()
    if args.film:
        args.frames = True
    if args.frames and not args.shots:
        parser.error('--frames benötigt --shots <Ordner>')
    if args.frames:
        for label in ('faecher', 'buendel'):
            (args.shots / label).mkdir(exist_ok=True, parents=True)
    browser.GAME = wirkung.GAME = (args.root or browser.GAME).resolve()
    wirkung.PROBE = (wirkung.PROBE
        .replace('options.low=true', 'options.low='+str(args.low).lower())
        .replace('step(s,i,dt,listen)', 'if(opts.turn)i.dx=opts.turn;step(s,i,dt,listen)')
        .replace('return {t:s.t,mode:', """
          const plume=scene.getObjectByName('Hitzesatz · Kern und Flammenzungen')
          let lip=Infinity
          if(plume?.visible&&Number.isFinite(s.w.ignite)){
            const nozzle=arms.scene.getObjectByName('Fächerdüse')
            const coord=new THREE.Vector3(0,0,-50).applyMatrix4(nozzle.matrixWorld).project(arms.camera)
            const geom=plume.geometry,p=new THREE.Vector3()
            for(let j=0;j<geom.drawRange.count;j++){
              p.fromBufferAttribute(geom.attributes.position,geom.index.getX(j)).project(camera)
              lip=Math.min(lip,Math.hypot(p.x-coord.x,p.y-coord.y))
            }
          }
          return {modern:!!plume,plume:!!plume?.visible,lip,
            ends:(s.fireWaves||[]).map(q=>[Math.min(...q.stops),Math.max(...q.stops)].map(n=>+n.toFixed(2))),
            t:s.t,mode:"""))
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(wirkung.Site, directory=browser.GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        chrome = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11'])
        page = chrome.new_page(viewport={'width':1280, 'height':720})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        try:
            trial(page, f'http://127.0.0.1:{host.server_port}/fehldruck/', args)
            assert not errors, errors
        finally:
            if errors:
                print(errors)
            chrome.close()
            host.shutdown()
    if args.film:
        frames = (args.shots / label / ('%03d.jpg' % i) for label in ('buendel', 'faecher') for i in range(52))
        run([str(args.film), '-hide_banner', '-loglevel', 'error', '-framerate', '30',
             '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', 'pipe:0', '-vcodec', 'libvpx',
             '-pix_fmt', 'yuv420p', '-b:v', '1600k', '-crf', '14', '-deadline', 'good',
             '-cpu-used', '4', '-y', str(args.shots / 'schwenk.webm')],
            input=b''.join(p.read_bytes() for p in frames), check=True)
