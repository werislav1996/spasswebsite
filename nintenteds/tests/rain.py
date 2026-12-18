"""65 s reale Renderzeit in Chrome. Aufruf: python -B tests/rain.py --output ../proof/neu/regen"""
import argparse
import json
import os
import platform
import time
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Server, ThreadingHTTPServer


PREPARE = """() => {
    const {state, view, world, dev, actor} = game;
    document.getElementById('ted-dev').style.display = 'none';
    state.settings.weather = 'Regen';
    dev.hour = 14;
    if (state.settings.quality !== 'auto' || dev.speed !== 1 || game.paused)
        throw Error('Für den Langtest werden Automatik und normale Geschwindigkeit benötigt.');
    if (!actor.go({...world.centers[4], gait:'run', yaw:0}, 'sit', 180))
        throw Error('Spielzimmer nicht erreichbar');
}"""

FURNISH = """async () => {
    const {world, state, actor, view} = game;
    const {furniture} = await import('./rooms/furniture.js');
    const added = [], count = world.layout.length;
    for (const [id,x,z] of [['f32',-3,4.1],['f36',-3,7.3],['f40',-2.2,4.1],['f31',-1.6,4.1]]) {
        if (world.roomAt({x,z}) !== 4 || !world.place(id,{x,z},actor.cat)) continue;
        added.push({id, name:furniture.find(it=>it.id===id).name, x, z});
    }
    if (!added.length || world.layout.length !== added.length + count)
        throw Error('Keine zusätzlichen Möbel im Spielzimmer');
    state.layout = world.layout;
    view.set('room',4);
    return added;
}"""

MEASURE = """async () => {
    const {state, view:v, actor, world, dev} = game;
    const renderer = v.renderer, gl = renderer.getContext();
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const samples = [], invalid = new Set(), times = [];
    const hardware = {
        userAgent:navigator.userAgent, logicalProcessors:navigator.hardwareConcurrency,
        webGL:gl.getParameter(gl.VERSION),
        renderer:gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
        vendor:gl.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR)
    };
    const viewport = {width:innerWidth,height:innerHeight,dpr:devicePixelRatio};
    const nextFrame = () => new Promise(requestAnimationFrame);
    await nextFrame();
    const startUTC = new Date().toISOString();
    const start = performance.now(), frame0 = v.frame;
    let previous = start, previousFrame = frame0, last = start;
    function sample(now) {
        const info = renderer.info;
        samples.push({
            elapsedMs:Math.round(now-start), frames:v.frame-frame0,
            fps:now===start ? null : +((v.frame-previousFrame)*1000/(now-previous)).toFixed(2),
            autoEstimatorFps:+v.fps.toFixed(2), quality:v.quality, scale:+v.scale.toFixed(3),
            drawingBuffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
            geometries:info.memory.geometries, textures:info.memory.textures,
            programs:info.programs.length, drawCalls:info.render.calls,
            triangles:info.render.triangles, points:info.render.points,
            room:v.currentRoom, weather:state.settings.weather, layoutCount:world.layout.length
        });
        previous = now;
        previousFrame = v.frame;
    }
    sample(start);
    for (let bin=1; bin<=13; ++bin) {
        let now;
        do {
            await nextFrame();
            now = performance.now();
            times.push(now-last);
            last = now;
            if (state.settings.quality !== 'auto' || state.settings.weather !== 'Regen') invalid.add('settings');
            if (document.hidden || game.paused || dev.speed !== 1 || game.panels.current) invalid.add('paused');
            if (v.currentRoom !== 4 || world.roomAt(actor.cat) !== 4 || v.mode !== 'room') invalid.add('room');
            if (gl.isContextLost()) invalid.add('webgl');
        } while (now-start < 5000*bin);
        sample(now);
    }
    times.sort((a,b)=>a-b);
    const fps = samples.slice(1).map(s=>s.fps);
    return {startUTC, endUTC:new Date().toISOString(), hardware, viewport,
        configuration:{quality:state.settings.quality,weather:state.settings.weather,hour:dev.hour,
            camera:v.mode,noAI:dev.noAI,speed:dev.speed,isolatedContext:true,headless:true},
        summary:{elapsedMs:Math.round(last-start),frames:v.frame-frame0,
            meanFps:+((v.frame-frame0)*1000/(last-start)).toFixed(2),
            minIntervalFps:Math.min(...fps),maxIntervalFps:Math.max(...fps),
            p95FrameMs:+times[Math.ceil(.95*times.length)-1].toFixed(2),
            maxFrameMs:+times.at(-1).toFixed(2)},
        invalid:[...invalid],samples};
}"""


def measure(page, base):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text[:512]) if msg.type == 'error' else None)
    page.on('response', lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.goto(base + '/spasswebsite/nintenteds/?dev')
    page.wait_for_function('!!window.game?.dev?.tick')
    page.locator('#wake').tap()
    page.locator('#home [data-do=visit]').tap()
    page.evaluate(PREPARE)
    page.wait_for_function('!game.actor.route.length && game.world.roomAt(game.actor.cat) === 4', timeout=60000)
    added = page.evaluate(FURNISH)
    page.wait_for_function('game.view.currentRoom===4 && game.view.mode==="room"')
    page.wait_for_timeout(3500)  # Camera settles while the ordinary render loop continues.
    print('Messstart im Spielzimmer', added, flush=True)
    t0 = time.monotonic()
    result = page.evaluate(MEASURE)
    result['pythonWallSeconds'] = round(time.monotonic() - t0, 3)
    result.update(placements=added, errors=errors)
    result['hardware'].update(system=platform.system(), machine=platform.machine(),
                              processor=platform.processor(), hostLogicalProcessors=os.cpu_count())
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), Server) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-unsafe-swiftshader'])
        try:
            context = browser.new_context(viewport={'width':844,'height':390}, device_scale_factor=2,
                                          is_mobile=True, has_touch=True)
            result = measure(context.new_page(), f'http://127.0.0.1:{server.server_port}')
            result['chromeVersion'] = browser.version
        finally:
            browser.close()
            server.shutdown()
    path = args.output / 'rain.json'
    path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(path, result['summary'], result['samples'][-1], result['hardware']['renderer'])
    assert not result['errors'] and not result['invalid'], (result['errors'], result['invalid'])
    assert result['pythonWallSeconds'] >= 65 and result['summary']['elapsedMs'] >= 65000
    assert len(result['samples']) == 14 and result['summary']['minIntervalFps'] > 0


if __name__ == '__main__':
    main()
