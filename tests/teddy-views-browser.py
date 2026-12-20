"""python -X utf8 tests/teddy-views-browser.py [Bilderordner]

Die Testantwort hält nur die Spieluhr an. Das Spiel führt Eingaben, Projektion,
Schuss und Nachladen aus. Die Messwerte sind CSS-Pixel, unabhängig von der
internen Auflösung der Zeichenfläche. Kein Testzugang im ausgelieferten Spiel.
"""
import sys
from pathlib import Path
from runpy import run_path

from playwright.sync_api import sync_playwright

campaign = run_path(str(Path(__file__).with_name('teddy-browser.py')))
DEPOT = """
const optic=drawOptic, cross=renderCrosshair;
let lens, dot;
drawOptic=function(...args){
  lens=ctx.getTransform().transformPoint({x:0,y:0});
  return optic(...args);
};
renderCrosshair=function(){
  const arc=ctx.arc;
  dot=null;
  ctx.arc=function(x,y,...args){
    if(dot)throw Error('Mehrfachmarkierung');
    dot=ctx.getTransform().transformPoint({x,y});
    return arc.call(ctx,x,y,...args);
  };
  try{cross()}finally{ctx.arc=arc}
};
window.inspectPose = {
  tick:ms=>loop(lastTime*1000+ms),
  mix:()=>focusMix, age:()=>game.s.shotAge,
  loading:()=>game.s.reloading ? 1-game.s.reloadRemaining/game.s.reloadTotal : 1,
  weapon:()=>game.s.weaponIndex, ammo:()=>game.s.weapons[game.s.weaponIndex].ammo,
  measure(){
    const p=game.s.player, axis=project(p.x+Math.cos(p.a)*3,p.y+Math.sin(p.a)*3,p);
    const y=horizon-Math.tan(p.pitch||0)*projection, rect=canvas.getBoundingClientRect();
    const error=pt=>Math.hypot((pt.x-axis.x)*rect.width/W,(pt.y-y)*rect.height/H);
    if(!dot||!lens)throw Error('Punkt oder Rahmen fehlt');
    return [error(dot),error(lens)];
  }
};
"""
TERMINAL = """
window.inspectPose = {
  tick:ms=>draw(last+ms),
  mix:()=>aimMix, age:()=>player.shotAge,
  loading:()=>1-player.reload/loadout[player.weapon].duration,
  weapon:()=>player.weapon, ammo:()=>player.ammo,
  measure(){
    const r=$('reticle'), rect=r.getBoundingClientRect();
    const lenses=[];
    camera.traverseVisible(o=>{if(o.name==='lens')lenses.push(o)});
    if(lenses.length!==1||r.textContent||rect.width<2||getComputedStyle(r).opacity==='0')
      throw Error('Punkt oder Rahmen fehlt bzw. doppelt');
    const lens=lenses[0].getWorldPosition(new T.Vector3()).project(camera);
    const axis=camera.getWorldDirection(new T.Vector3()).multiplyScalar(3).add(camera.position).project(camera);
    const x=innerWidth/2,y=innerHeight/2;
    return [Math.hypot(rect.x+rect.width/2-x*(1+axis.x),rect.y+rect.height/2-y*(1-axis.y)),
            Math.hypot((lens.x-axis.x)*x,(lens.y-axis.y)*y)];
  }
};
"""


def run(browser, output, width, height, terminal, weapon):
    context = browser.new_context(viewport=dict(width=width, height=height),
                                  is_mobile=width < 1000, has_touch=width < 1000)
    extra = TERMINAL if terminal else DEPOT
    context.route("**/*", lambda route: campaign['serve'](route, extra=extra))
    context.add_init_script(path=Path(__file__).with_name('teddy-browser.js'))
    context.add_init_script("""let seed=13177; Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)""")
    p = context.new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(campaign['BASE'] + ('terminal-ted.html' if terminal else 'callofteddy.html'))
    if not terminal:
        p.wait_for_function("window.TeddyGame?.getState().ready")
    p.select_option('#quality' if terminal else '#graphicsMenu', '2' if terminal else 'high')
    p.click('#go' if terminal else '#startBtn')
    name = ('terminal' if terminal else 'depot') + ('-miau' if weapon else '-ar')
    if output:
        dest = output / f'{width}x{height}' / name
        dest.mkdir(exist_ok=True, parents=True)

    def tick(ms):
        p.evaluate("ms=>{while(ms>41){inspectPose.tick(40);ms-=40} if(ms>0)inspectPose.tick(ms)}", ms)

    def snap(pose):
        if output:
            p.screenshot(path=dest / (pose + '.png'), animations='disabled')

    if weapon:
        p.keyboard.press('q')
    tick(640)
    assert p.evaluate('inspectPose.weapon()') == weapon
    snap('00-huefte')
    p.keyboard.press('c')
    # Beide Fokuskurven bei einem Viertel, der Hälfte und drei Vierteln auswerten.
    for i, ms in enumerate([40, 43, 42] if terminal else [17, 24, 41]):
        tick(ms)
        assert abs(p.evaluate('inspectPose.mix()') - (i + 1) * .25) < .025
        snap(f'0{i+1}-anlegen')
    tick(480)
    assert p.evaluate('inspectPose.mix()') > .99
    dot, lens = p.evaluate('inspectPose.measure()')
    print(f'{width}x{height} {name} Punkt {dot:.4f} px, Rahmen {lens:.4f} px', flush=True)
    assert max(dot, lens) <= 2
    snap('04-visier')
    p.keyboard.press('Space')
    tick(10)
    assert p.evaluate('inspectPose.age()') < .02
    snap('05-schuss')
    peak = (24 if weapon else 35) if terminal else 40
    tick(peak)
    snap('06-rueckstoss')
    tick(212 - peak)
    p.keyboard.press('c')
    tick(380)
    p.keyboard.press('Space')
    tick(10)
    tick(32)
    snap('07-hueftschuss')
    tick(350)
    p.keyboard.press('r')
    duration = ([1350, 1040] if terminal else [2200, 1300])[weapon]
    capacity = 12 if weapon else 30
    poses = [('loesen', .18), ('heraus', .40), ('einsetzen', .57), ('sitz', .66),
             ('verschluss', .78), ('rueckgriff', .94), ('bereit', 1.08)]

    def magazine(start, prefix, initial):
        elapsed = 0
        for i, (pose, progress) in enumerate(poses, start):
            at = round(progress * duration)
            tick(at - elapsed)
            elapsed = at
            assert abs(p.evaluate('inspectPose.loading()') - min(1, progress)) < .003
            assert p.evaluate('inspectPose.ammo()') == (initial if progress < 1 else capacity)
            snap(f'{i:02}-{prefix}{pose}')

    magazine(8, '', capacity - 2)
    if width == 1366:
        # Dasselbe volle Magazin mit echter Feuereingabe leeren. Vor dem
        # nächsten Schussintervall loslassen und den leeren Wechsel prüfen.
        p.mouse.move(width / 2, height / 2)
        p.mouse.down()
        p.evaluate("""() => {
          for(let i=0;i<125 && inspectPose.ammo();i++) inspectPose.tick(40);
        }""")
        p.mouse.up()
        assert p.evaluate('inspectPose.ammo()') == 0
        tick(160)
        snap('15-leer')
        p.keyboard.press('r')
        magazine(16, 'leer-', 0)
    assert not errors, errors
    context.close()


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        print('Chrome', browser.version, flush=True)
        for size in [(1366, 768), (390, 844), (844, 390)]:
            for terminal in (False, True):
                for weapon in (0, 1):
                    run(browser, folder, *size, terminal, weapon)
        browser.close()
