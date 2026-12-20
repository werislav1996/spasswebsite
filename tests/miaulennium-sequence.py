"""Seitlicher Dodge auf der Mittelinsel. Zwei Ansichten desselben Eingabeablaufs."""
import base64
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


repo = Path(__file__).resolve().parents[1]
source = repo / "miaulennium" / os.getenv("MIA_DOCUMENT", "index.html")
target = repo / "miaulennium/pruefung/dodge-landung.webp"

sequence = r"""async () => {
  const { view: v, settings } = MIA.session();
  Object.assign(settings, { detail: 1, resolution: 100, bob: true });
  const dt = 1 / 60, tiles = [
    [4, 'Absprung'], [14, 'Scheitel'], [26, 'Sinkflug'], [28, 'Landung & Schuss'], [44, 'Stand']
  ];
  const w = 336, h = 440, fp = 210, gap = 20, margin = 24;
  const sheet = document.createElement('canvas');
  sheet.width = 2 * margin + tiles.length * (w + gap) - gap;
  sheet.height = 150 + h + gap + fp + 68;
  const ctx = sheet.getContext('2d'), gold = '#ffbd49', white = '#f6f8f9', grey = '#a6bccd';
  await document.fonts.load('800 34px Barlow');
  function label(str, x, y, size, color = white, align = 'left') {
    ctx.font = '800 ' + size + 'px Barlow, sans-serif';
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }
  ctx.fillStyle = '#080e16';
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  label('UNREAL TEDAMENT', margin, 37, 22, gold);
  label('Seitlicher Dodge', margin, 82, 48);
  label('SUNKEN TEMPLE    /    MITTELINSEL    /    60 Hz', sheet.width - margin, 80, 25, grey, 'right');

  async function capture(firstPerson) {
    let tick = 0;
    const events = [], states = [];
    const g = new MIA.Game({ map: 5, mode: 'tdm', count: 2, rng: () => .4 }, (type, p, data = {}) => {
      if (type === 'dodge' || type === 'fire' || data.landing) events.push([type, tick, data.material]);
      v.fx(type, p, data);
    });
    const a = g.player;
    Object.assign(a, { x: 4, y: 0, z: -2.7, yaw: 0, grace: 0 });
    Object.assign(g.actors[1], { dead: true, respawn: 10 });
    v.load(g.map, g);
    v.watch = firstPerson ? a : g.actors[1];
    const { cam, r, canvas } = v;
    document.body.append(canvas);
    canvas.style.cssText = 'width:' + 2 * w + 'px;height:' + 2 * (firstPerson ? fp : h) + 'px';
    v.resize();
    // Auf die Texturen der echten Spielmodelle warten, auch beim Dateistart.
    await new Promise((resolve, reject) => {
      THREE.DefaultLoadingManager.onLoad = resolve;
      THREE.DefaultLoadingManager.onError = path => reject(Error('Textur fehlt: ' + path.slice(0, 80)));
      new THREE.ImageLoader().load(MIA.portrait(0));
    });
    for (const [i, [frame, title]] of tiles.entries()) {
      while (tick < frame) {
        tick++;
        g.step(dt, { x: tick === 1 ? -1 : 0, dodge: tick === 1, fire: tick === 28 });
        if (tick !== frame) v.animate(g.time, dt);
      }
      if (firstPerson) v.draw(a, dt);
      else {
        // Nur die Aussenkamera folgt der Figur horizontal. Ihre Höhe ist fest.
        cam.position.set(a.x - 1.65, 1.6, a.z - 3.75);
        cam.lookAt(a.x, 1.27, a.z);
        cam.fov = 37;
        cam.updateProjectionMatrix();
        v.animate(g.time, dt);
        v.drawBeams();
        r.clear();
        r.render(v.world, cam);
      }
      if (r.getContext().getError() || !r.info.render.calls) throw Error('WebGL / Tick ' + tick);
      const x = margin + i * (w + gap), accent = tick === 28 ? gold : grey;
      ctx.drawImage(canvas, x, firstPerson ? 150 + h + gap : 150, w, firstPerson ? fp : h);
      if (!firstPerson) {
        ctx.fillStyle = tick === 28 ? gold : '#3b5062';
        ctx.fillRect(x, 103, w, 3);
        label(title, x, 138, 29, tick === 28 ? gold : white);
        label(Math.round(tick * 1000 * dt) + ' ms', x + w, 138, 21, accent, 'right');
        label('Höhe ' + a.y.toFixed(2).replace('.', ',') + ' m', x, sheet.height - 27, 22, grey);
        label(a.ammo[2] + ' Patronen', x + w, sheet.height - 27, 22, accent, 'right');
      }
      states.push([tick, a.x, a.y, a.grounded, a.ammo[2]]);
    }
    return { states, events };
  }
  const outside = await capture(false), inside = await capture(true);
  if (JSON.stringify(outside) !== JSON.stringify(inside)) throw Error('Abweichende Simulation');
  return { ...outside, image: sheet.toDataURL('image/webp', .94) };
}"""


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda msg: errors.append(msg.text[:200]) if msg.type == "error" else None)
        page.context.set_offline(True)
        page.add_init_script("""{
            window.requestAnimationFrame = () => 0;
            let seed = 42;
            Math.random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
        }""")
        page.goto(source.as_uri())
        result = page.evaluate(sequence)
        assert not errors, errors
        print(browser.version, source.name, result["events"], result["states"])
        browser.close()
    assert result["events"] == [["dodge", 1, None], ["foot", 28, "stone"], ["fire", 28, None]]
    assert [row[3:] for row in result["states"]] == [[False, 48]] * 3 + [[True, 47]] * 2
    assert abs(result["states"][3][1] + 3.84) < .001
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(base64.b64decode(result["image"].split(",")[1]))


if __name__ == "__main__":
    main()
