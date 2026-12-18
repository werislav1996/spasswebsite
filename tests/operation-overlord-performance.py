"""Renderleistung im Spiel. python tests/operation-overlord-performance.py [--inland]

Eigene Browserprofile, Standardqualität pro Eingabegerät, Schwierigkeit Normal.
Gemessen wird der reale Spiel-Loop. Keine Zeitraffung, keine eingefrorene Simulation.
"""
from pathlib import Path
from runpy import run_path
from threading import Thread
import argparse
import json

from playwright.sync_api import sync_playwright


BASE = run_path(str(Path(__file__).with_name("operation-overlord.browser.py")))
SIZES = [("desktop", 1280, 720, False), ("touch", 844, 390, True)]

MEASURE = """async ({touch, chapter}) => {
  const g = window.overlord;
  if (g.touch !== touch) throw Error('Unerwartete Eingabemethode');
  let seed = 19440606;
  Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  g.start(chapter,1);
  if (g.s.movie) g.input.action("Enter");
  const renderer = g.renderer.r;
  const canvas = renderer.domElement, gl = renderer.getContext();
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  // Three resets counters before *each* pass by default. Collect the world,
  // weapon and any additional passes together, without forcing a GPU readback.
  const info = renderer.info;
  info.autoReset = false;
  const draw = g.renderer.draw;
  let drawn = 0, submitted = 0;
  g.renderer.draw = (...args) => {
    const start = performance.now();
    info.reset();
    draw(...args);
    submitted = performance.now() - start;
    drawn++;
  };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const first = performance.now();
  while (drawn < 5) await frame();
  const warmed = performance.now(), startTime = g.s.t, startFrame = drawn;
  let previous = warmed, last = warmed, previousDraw = drawn;
  const times = [], draws = [], calls = [], triangles = [];
  while ((last - warmed < 4600 || times.length < 12) && last - warmed < 45000) {
    await frame();
    if (!g.playing || g.frozen || document.hidden || g.s.ch !== chapter || g.s.movie)
      throw Error('Messung unterbrochen bei ' + g.s.t + ' s');
    if (drawn === previousDraw) continue;
    last = performance.now();
    times.push(last - previous);
    draws.push(submitted);
    calls.push(info.render.calls);
    triangles.push(info.render.triangles);
    previous = last;
    previousDraw = drawn;
  }
  if (times.length < 12 || !(g.s.t > startTime)) throw Error('Zu wenige aktive Bilder');
  function quantile(values, q) {
    const ordered = values.slice().sort((a,b) => a-b);
    return +ordered[Math.ceil(q * ordered.length) - 1].toFixed(1);
  }
  return {
    gpu, quality:g.opts.quality, resolution:g.opts.resolution, pixels:[canvas.width,canvas.height],
    frames:drawn-startFrame, elapsedMs:Math.round(last-warmed), warmupMs:Math.round(warmed-first),
    gameSeconds:[+startTime.toFixed(2),+g.s.t.toFixed(2)], health:g.s.p.hp,
    fps:+((drawn-startFrame) * 1000 / (last-warmed)).toFixed(2),
    frameMedianMs:quantile(times,.5), frameP95Ms:quantile(times,.95),
    drawMedianMs:quantile(draws,.5), callsMedian:quantile(calls,.5), trianglesMedian:quantile(triangles,.5)
  };
}"""


def run(browser, url, chapter):
    for label, width, height, mobile in SIZES:
        page = browser.new_page(
            viewport={"width": width, "height": height},
            is_mobile=mobile, has_touch=mobile, device_scale_factor=2 if mobile else 1,
        )
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
        try:
            page.goto(url)
            page.wait_for_function("!!window.overlord")
            result = page.evaluate(MEASURE, {"touch": mobile, "chapter": chapter})
            assert not errors, errors
            print(json.dumps({"profile": label, "chapterId": chapter, "browser": browser.version, "css": [width, height],
                              **result}, ensure_ascii=False), flush=True)
        finally:
            page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inland", action="store_true", help="Kapitel 6 bis 12 am jeweiligen Einstieg")
    args = parser.parse_args()
    with BASE["GameServer"](("127.0.0.1", 0), BASE["Files"]) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        opts = {"args": ["--enable-unsafe-swiftshader"]}
        try:
            browser = p.chromium.launch(channel="chrome", **opts)
        except Exception:
            browser = p.chromium.launch(**opts)
        try:
            for chapter in ([5, 6, 7, 8, 10, 11, 9] if args.inland else [1]):
                run(browser, f"http://127.0.0.1:{server.server_port}/operation-overlord/?test", chapter)
        finally:
            browser.close()
            server.shutdown()
