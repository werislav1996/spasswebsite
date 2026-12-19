"""Measure actual Chrome frame intervals while sampling a long seeded route.
No absolute FPS threshold. Run on the same machine twice to compare revisions.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'tedple-run/index.html').as_uri()
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    p = browser.new_page(viewport=dict(width=960, height=540))
    errors = []
    p.on('pageerror', lambda err: errors.append(str(err)))
    p.goto(url)
    p.evaluate("""() => {
      const stats = window.stats = { frames: [], counts: {}, scenes: [], maxPool: 0 };
      const limits = ['obstacles', 'pickups', 'rooms', 'turns', 'powers'];
      // Take the original timing for the first and last 90 frames. In the
      // middle, sample every 0.75 s, still stepping the model at 120 Hz.
      window.TedRunModel = class extends TedRunModel {
        constructor(seed, levels) { super(42, levels); window.run = this; }
        step(dt) {
          const n = stats.frames.length;
          const advance = n >= 90 && this.time < 900 ? 90 : Math.max(1, Math.round(dt * 120));
          for (let i = 0; i < advance && !this.over; i++) {
            const cue = this.prompt;
            if (cue?.active) this.input(cue.action);
            super.step(1/120);
          }
          for (const k of limits) stats.counts[k] = Math.max(stats.counts[k] || 0, this[k].length);
          if (this.danger || this.over) stats.hit = this.time;
          if (this.time >= 900 && !stats.last) stats.last = n;
        }
      };
      window.TedWorld = class extends TedWorld {
        render(m, dt, pose) {
          const contacts = super.render(m, dt, pose);
          if (pose.intro || !m.time) return contacts;
          const time = performance.now();
          if (stats.at) stats.frames.push(time - stats.at);
          stats.at = time;
          if (m.section.scene) {
            const key = m.section.scene + (m.section.variant || '');
            if (!stats.scenes.includes(key)) stats.scenes.push(key);
          }
          stats.counts.bursts = Math.max(stats.counts.bursts || 0, this.bursts.length);
          for (const b of this.batches)
            stats.maxPool = Math.max(stats.maxPool, b.mesh.count / b.mesh.instanceMatrix.count);
          const info = this.renderer.info;
          // Three uploads each material on first use. Compare after a full
          // cycle has visited all eleven rooms and all four power-ups.
          if (m.time >= 300 && !stats.warm) stats.warm = {...info.memory};
          if (m.time >= 600 && !stats.middle) stats.middle = {...info.memory};
          if (stats.last && stats.frames.length >= stats.last + 90) {
            stats.end = {...info.memory};
            stats.quality = this.quality;
            stats.metres = Math.round(m.distance);
            const gl = this.renderer.getContext();
            const debug = gl.getExtension('WEBGL_debug_renderer_info');
            stats.gpu = debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
            stats.done = true;
            document.querySelector('#stop').click();
          }
          return contacts;
        }
      };
    }""")
    p.locator('[data-open=options]').click()
    for key in ['effects', 'music']:
        p.locator(f'[data-toggle={key}]').click()
    p.locator('[data-act=back]').click()
    p.locator('#start').click()
    p.keyboard.press('ArrowUp')
    p.wait_for_function('stats.done || stats.hit', timeout=240000)
    stats = p.evaluate('stats')
    browser.close()
    print('Chrome', browser.version, errors)
    frames = stats.pop('frames')
    print(json.dumps(stats, ensure_ascii=False))
    assert not errors and 'hit' not in stats and stats['done']
    assert stats['maxPool'] <= 1 and stats['counts']['bursts'] <= 6
    assert stats['counts']['pickups'] < 200 and stats['counts']['obstacles'] < 80
    assert stats['warm'] == stats['middle'] == stats['end']
    for name, values in [('start', frames[15:90]), ('route', frames[90:-90]), ('end', frames[-90:])]:
        print(name, len(values), 'frames', round(1000 * len(values) / sum(values), 1), 'fps',
              'p95', round(sorted(values)[int(len(values) * .95)], 1), 'ms')
