"""Alle Motivkameras aus dem Posenatelier auf einem frischen lokalen Chrome-Profil prüfen und exportieren."""
import argparse
import base64
import hashlib
import json
import math
from pathlib import Path
from threading import Thread
from browser import Server, ThreadingHTTPServer, sync_playwright


IDS = [n for n in range(1, 35) if n != 14]
CAPTURE = """id => {
  const meta = showPortrait(id);
  const image = document.querySelector('#portrait').toDataURL('image/jpeg', .95).split(',')[1];
  return {meta, image};
}"""


def views(page, out, size):
    entries = page.evaluate("""async () => (await import('../ted/portraits.js')).portraits
      .map(({id,title,action,aspect,camera}) => ({id,title,action,aspect,camera}))""")
    assert [entry['id'] for entry in entries] == IDS
    result = []
    for entry in entries:
        n = entry['id']
        capture = page.evaluate(CAPTURE, n)
        meta = capture['meta']
        data = base64.b64decode(capture['image'])
        assert data[:2] == b'\xff\xd8' and data[-2:] == b'\xff\xd9' and len(data) > 500, n
        for field, value in entry.items():
            assert meta[field] == value, (n, field, meta[field], value)
        assert not meta['playing'] and abs(meta['elapsed'] - 1.2) < 1e-8 and meta['fov'] == 32, meta
        az, el, roll, dist, x, y, z = meta['camera']
        assert dist > 0 and math.isfinite(roll)
        pos = (x+math.sin(az)*math.cos(el)*dist, y+math.sin(el)*dist, z+math.cos(az)*math.cos(el)*dist)
        assert all(abs(a-b) < 1e-7 for a, b in zip(pos, meta['position'])), meta
        assert max(meta['width'], meta['height']) == size, meta
        assert abs(meta['width'] - meta['height'] * meta['aspect']) <= max(1, meta['aspect']), meta
        filename = f'{n:02d}.jpg'
        (out / filename).write_bytes(data)
        meta.update(file=filename, sha256=hashlib.sha256(data).hexdigest())
        result.append(meta)
    return result


def controls(page, out):
    # Die Nummer 14 war in der Originalserie ausgelassen.
    assert page.locator('#poses option').count() == 33
    page.locator('#poses').select_option('13')
    page.click('#next')
    assert page.evaluate('portraitInfo().id') == 15
    page.click('#prev')
    assert page.evaluate('portraitInfo().id') == 13
    page.locator('#poses').select_option('1')
    page.click('#prev')
    assert page.evaluate('portraitInfo().id') == 34
    page.click('#next')
    assert page.evaluate('portraitInfo().id') == 1
    page.locator('#poses').select_option('15')
    first = page.evaluate('portraitInfo()')
    assert page.locator('#title').inner_text() == first['title']
    rect = page.locator('#portrait').bounding_box()
    x, y = rect['x']+rect['width']/2, rect['y']+rect['height']/2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x+45, y+18, steps=3)
    page.mouse.up()
    assert page.evaluate('portraitInfo().camera[0]') != first['camera'][0]
    page.mouse.wheel(0, -120)
    page.wait_for_function('v => portraitInfo().camera[3] < v', arg=first['camera'][3])
    page.locator('#light').press('End')
    assert page.evaluate('portraitInfo().light') == 150
    page.click('#reset')
    reset = page.evaluate('portraitInfo()')
    assert reset['camera'] == first['camera'] and reset['light'] == first['light']
    page.click('#breathe')
    page.wait_for_function('portraitInfo().playing && portraitInfo().elapsed > 1.25')
    page.click('#breathe')
    still = page.evaluate('portraitInfo()')
    page.wait_for_timeout(110)
    assert not still['playing'] and still['elapsed'] == page.evaluate('portraitInfo().elapsed')
    assert abs(page.evaluate('showPortrait(15).elapsed') - 1.2) < 1e-8
    page.locator('#portrait').press('ArrowLeft')
    assert page.evaluate('portraitInfo().camera[0]') != first['camera'][0]
    page.locator('#portrait').press('Home')
    assert page.evaluate('portraitInfo().camera') == first['camera']
    page.evaluate('document.activeElement.blur(); document.fonts.ready')
    layouts = []
    for w, h in [(1280,820), (390,844), (375,667), (320,568), (844,390), (667,375), (568,320)]:
        page.set_viewport_size({'width':w, 'height':h})
        page.wait_for_timeout(120)
        stats = page.evaluate("""() => {
          const f = document.getElementById('frame').getBoundingClientRect();
          const c = document.getElementById('portrait').getBoundingClientRect();
          const invalid = [...document.querySelectorAll('button,input,select,a,canvas')].filter(el => {
            const r = el.getBoundingClientRect();
            return r.left < -.5 || r.right > innerWidth+.5 || r.top < -.5 || r.bottom > innerHeight+.5;
          }).map(el=>el.id || el.tagName);
          return {width:innerWidth, height:innerHeight, invalid,
            letterbox: c.left >= f.left-1 && c.top >= f.top-1 && c.right <= f.right+1 && c.bottom <= f.bottom+1,
            aspectError:Math.abs(c.width-c.height*portraitInfo().aspect), overflow:document.documentElement.scrollWidth-innerWidth};
        }""")
        layouts.append(stats)
        page.screenshot(path=str(out / f'atelier-{w}x{h}.jpg'), quality=91)
        assert not stats['invalid'] and stats['overflow'] == 0 and stats['letterbox'] and stats['aspectError'] < 1, stats
    page.set_viewport_size({'width':390, 'height':844})
    page.wait_for_timeout(110)
    box = page.locator('#portrait').bounding_box()
    x, y = box['x']+box['width']/2, box['y']+box['height']/2
    cdp = page.context.new_cdp_session(page)

    def touch(phase, pts):
        cdp.send('Input.dispatchTouchEvent', {'type':'touch'+phase, 'touchPoints':[
            {'x':px, 'y':py, 'id':i+1} for i, (px, py) in enumerate(pts)]})

    touch('Start', [(x, y)])
    touch('Move', [(x-44, y+25)])
    touch('End', [])
    page.wait_for_function('v => portraitInfo().camera[0] !== v', arg=first['camera'][0])
    touch('Start', [(x-25, y), (x+25, y)])
    touch('Move', [(x-60, y), (x+60, y)])
    touch('End', [])
    page.wait_for_function('v => portraitInfo().camera[3] < v', arg=first['camera'][3])
    page.locator('#reset').tap()
    assert page.evaluate('portraitInfo().camera') == first['camera']
    return {'layouts':layouts, 'touch':True, 'pinch':True, 'mouse':True, 'keyboard':True, 'controls':True}


def render(browser, base, out, size, only_images=False):
    page = browser.new_page(viewport={'width':1280, 'height':820}, has_touch=True)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda msg: errors.append(msg.text[:500]) if msg.type == 'error' else None)
    page.on('response', lambda res: errors.append(str(res.status)+' '+res.url) if res.status >= 400 else None)
    page.set_default_timeout(15000)
    try:
        page.goto(base + f'tools/posen.html?size={size}')
        page.wait_for_function('typeof window.showPortrait === "function"')
        result = {'browser':browser.version, 'size':size, 'errors':errors}
        result['portraits'] = views(page, out, size)
        (out/'portraits.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), 'utf-8')
        if not only_images:
            result.update(controls(page, out))
        assert not errors, errors
        (out/'portraits.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), 'utf-8')
        print(f'{len(result["portraits"])} Kameras, Chrome {browser.version}, {len(errors)} Fehler')
    finally:
        if errors:
            print(errors)
        page.close()


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument('--output', type=Path, required=True)
    cli.add_argument('--size', type=int, default=1100)
    cli.add_argument('--only-images', action='store_true', help='Bedienungstests für eine kurze Bildserie überspringen')
    args = cli.parse_args()
    if not 100 <= args.size <= 2400:
        cli.error('Die Bildgrösse muss zwischen 100 und 2400 liegen.')
    out = args.output.resolve()
    out.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), Server) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader', '--mute-audio'])
        try:
            render(browser, f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/', out, args.size, args.only_images)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main()
