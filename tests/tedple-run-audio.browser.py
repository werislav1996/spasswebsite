"""Lokaler Web-Audio-Test mit 145 simulierten Sekunden und den echten Pfotenkontakten."""
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = [
    "assets/cast/three.min.js", "assets/ted-audio.js", "assets/audio/clips.js",
    "assets/audio/scene.js", "tedple-run/voices.js", "tedple-run/sound.js",
    "tedple-run/model.js", "tedple-run/ted.js",
]

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.set_content('<button id="start">Test</button>')
    for script in SCRIPTS:
        page.add_script_tag(path=str(ROOT / script))
    page.evaluate("""() => {
      const stats = window.stats = {
        live: 0, peak: 0, peakScene: 0, saturated: 0, gains: [], visits: [],
        sampled: {}, failed: [], falseSteps: 0, slides: 0, hits: 0,
      };
      // Count the short Web Audio instruments as well as TedScene clips.
      for (const name of ['createBufferSource', 'createOscillator']) {
        const original = AudioContext.prototype[name];
        AudioContext.prototype[name] = function() {
          const source = original.call(this);
          stats.peak = Math.max(++stats.live, stats.peak);
          source.addEventListener('ended', () => stats.live--, { once: true });
          return source;
        };
      }
      const play = TedScene.prototype.play;
      TedScene.prototype.play = function(name, volume, opts = {}) {
        if (this.live.size >= 18) stats.saturated++;
        const ok = play.call(this, name, volume, opts);
        const group = opts.group || name;
        if (ok) stats.sampled[group] = 1 + (stats.sampled[group] || 0);
        return ok;
      };
      document.getElementById('start').onclick = () => {
        const a = window.audio = new RunSound();
        a.unlock();
        a.resetRun();
        a.chase(true, 0.7);
      };
    }""")
    page.click("#start")
    result = page.evaluate("""async () => {
      const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
      const a = window.audio, m = new TedRunModel(42), cat = new TedCat();
      const measure = () => [
        a.ctx.state, +a.song.gain.value.toFixed(2), +a.sfx.gain.value.toFixed(2), a.scene.live.size,
      ];
      const started = performance.now();
      let paused = false;
      while (m.time < 145 && !m.over) {
        // Run the model at 120 Hz and the pose at 30 Hz. The real mixer runs
        // continuously while this replay advances faster than wall time.
        for (let i = 0; i < 4; i++) {
          const p = m.prompt;
          if (p?.active) m.input(p.action);
          m.step(1 / 120);
        }
        for (const e of m.drainEvents()) {
          a.react(e, m);
          if (e.type === 'scene') stats.visits.push([e.scene, m.section.variant]);
          if (e.type === 'slide') stats.slides++;
          if (e.type === 'hit') stats.hits++;
        }
        cat.update(1 / 30, {
          speed: m.speed, x: m.x, distance: m.distance, jump: m.jump ? 1 - m.jump / 0.68 : -1,
          tuck: m.tuck, sliding: !!m.slide, rail: m.rail, landing: m.landing / 0.22,
        });
        if (m.jump || m.slide || m.rail) stats.falseSteps += cat.contacts;
        a.follow(m, cat.contacts);
        a.chase(true, 0.8, !!m.effects.boost);
        stats.peakScene = Math.max(stats.peakScene, a.scene.live.size);
        if (!paused && m.slide > 0 && m.slide < 0.53) {
          paused = true;
          for (const [method, on] of [
            ['pause', true], ['pause', false], ['setMusic', false],
            ['setEffects', false], ['setMusic', true], ['setEffects', true],
          ]) {
            a[method](on);
            await delay(160);
            stats.gains.push(measure());
          }
        }
        await delay(16);
      }
      stats.seconds = (performance.now() - started) / 1000;
      stats.metres = m.distance;
      stats.over = m.over;
      for (const [key, promise] of a.scene.buffers) if (!await promise) stats.failed.push(key);
      a.chase(false);
      await delay(3500);
      stats.afterTail = [a.scene.live.size, stats.live];
      a.pause(true);
      a.resetRun();
      stats.afterReset = measure();
      a.dispose();
      return stats;
    }""")
    print(browser.version, errors, json.dumps(result))
    browser.close()
    assert not errors and not result["failed"]
    assert not result["over"] and result["hits"] == result["falseSteps"] == 0
    assert len(result["visits"]) == 4 and result["sampled"]["paws"] > 0
    assert result["sampled"]["skid"] == result["slides"] > 0
    assert result["peakScene"] <= 18 and result["afterReset"][-1] == 0
    # The vacuum keeps one looping noise buffer and one oscillator between runs.
    assert result["afterTail"] == [0, 2]
    muted, resumed, fx_only, none, music_only, both = result["gains"]
    assert muted[0] == "suspended" and muted[-1] == 0 and resumed[0] == "running"
    assert fx_only[1] == 0 < fx_only[2] and none[1:] == [0, 0, 0]
    assert music_only[2] == 0 < music_only[1] and min(both[1:3]) > 0
