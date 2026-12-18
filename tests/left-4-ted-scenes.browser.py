"""Bildproben aus festen Blickwinkeln. L4_PREVIOUS verweist optional auf die gesicherte Website."""
import base64
import json
import os
import re
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.getenv('L4_SHOTS') or tempfile.mkdtemp(prefix='L4T-Szenen-')).resolve()
OUT.mkdir(parents=True, exist_ok=True)
PREVIOUS = os.getenv('L4_PREVIOUS')
LEVELS = [int(n) for n in os.getenv('L4_LEVELS', ','.join(map(str, range(12)))).split(',')]
VIEWS = {
    # x, Augenhöhe über dem lokalen Boden, z, Blickziel x, Höhe über Szenenboden, z
    0: [(-31.95, 1.54, -105.15, -29.75, 1.13, -109.27),
        (2.61, 1.58, -2.5, -8.3, 10.5, -12.0),
        (-33.84, 1.54, -48.97, -32.54, 3.54, -52.44)],
    1: [(23, 1.56, -68.2, 24, 3.2, -76)],
    2: [(-21, 1.56, -116.6, -15.15, 1.6, -123)],
    3: [(26.8, 1.56, -123, 31.5, 1.83, -131)],
    4: [(42.6, 1.56, -103.64, 38.8, 1.59, -110.6)],
    5: [(-32.5, 1.58, -85.48, -32.5, 1.45, -91.4),
        (-38.4, 1.58, -96.91, -35, 1.87, -103),
        (-33.7, 1.55, -87, -33.9, .81, -89.3)],
    6: [(35.2, 1.55, -72.7, 38.4, 1.18, -77.3)],
    7: [(27.2, 1.56, -151, 31.4, 1.5, -155)],
    8: [(-34.67, 1.56, -74.86, -40.32, 2.44, -72.5)],
    9: [(10.6, 1.56, -119.5, 11.43, 1.1, -124.5),
        (55.14, 1.55, -76.26, 52, 1.16, -80.47),
        (15.7, 1.56, -121.5, 12, 1.25, -126)],
    10: [(-9.6, 1.54, -153.97, -13, 2.15, -159.17)],
    11: [(16.82, 1.56, -135.2, 18.79, 1.77, -142)],
}
RENDER = r"""({level,views,before})=>{
  const T=THREE,r=window.shotsRenderer??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  const compact=window.innerWidth<900;
  const width=compact?640:960,height=compact?320:540;
  r.setSize(width,height);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,width/height,.04,180);
  const g=L4.game({level,seed:2701,difficulty:1,humans:[0]}),map=g.map,s=g.state;
  const options={motion:!compact,quality:compact?'low':'high'},world=L4.world(scene,map,options);
  const a=map.scene,frames=[],nodes=[];
  if(!before&&!a)throw Error('Kapitelanker fehlt in '+level);
  scene.traverse(n=>{if(n.name.startsWith('Szene/'))nodes.push(n);});
  const position=(v)=>{
    const [x,h,z,u,vh,w]=v;
    camera.position.set(x,map.floor(x,z)+h,z);
    camera.lookAt(u,(a?a.y:map.floor(views[0][0],views[0][2]))+vh,w);
    camera.updateMatrixWorld();
  };
  function sample(v,phase,f,save){
    position(v);s.time=13.5+f*(a?.duration||3);
    if(!before)s.scene={...a,phase,progress:f,rare:true,at:13.5,until:13.5+a.duration};
    world.update(s,camera,1/60);
    scene.updateMatrixWorld(true);
    const pose=nodes.map(n=>[n.name,n.visible,...n.matrixWorld.elements,
        ...(n.isPoints&&n.visible?n.geometry.attributes.position.array.slice(0,12):[])]);
    if(pose.flat().some(i=>typeof i==='number'&&!Number.isFinite(i)))throw Error('Ungültige Pose '+level);
    if(save){
      r.render(scene,camera);
      const gl=r.getContext();
      if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL-Fehler '+level);
      frames.push({name:save,calls:r.info.render.calls,triangles:r.info.render.triangles,
                   jpeg:r.domElement.toDataURL('image/jpeg',.91).split(',')[1]});
    }
    return JSON.stringify(pose);
  }
  try{
    if(compact){
      if(!navigator.maxTouchPoints)throw Error('Kein Touchprofil');
      const steady=sample(views[0],'active',.53,'touch-reduziert');
      if(steady!==sample(views[0],'active',.53))throw Error('Instabile reduzierte Pose '+level);
      return {level,views:views.slice(0,1),frames};
    }
    views.forEach((v,i)=>sample(v,'armed',0,(before?'vorher':'nachher')+'-'+i));
    if(!before){
      const idle=sample(views[0],'armed',0);
      sample(views[0],'warning',0,'warnung');
      const half=sample(views[0],'active',.48,'aktiv');
      const done=sample(views[0],'done',1,'ende');
      if(idle===half&&half===done)throw Error('Unveränderte Szene '+level);
      sample(views[0],'cancelled',.21);
      if(half!==sample(views[0],'active',.48))throw Error('Pose nach Beitritt weicht ab '+level);
      options.motion=false;options.quality='low';
      sample(views[0],'active',.56);
      sample(views[0],'skipped',0);
    }
    return {level,nodes:nodes.map(n=>n.name),views,frames};
  }finally{world.dispose();r.renderLists.dispose();}
}"""


def capture(browser, root, previous, touch=False):
    game = root / 'left-4-ted'
    dimensions = {'width': 640, 'height': 320} if touch else {'width': 960, 'height': 540}
    page = browser.new_page(viewport=dimensions, has_touch=touch)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    scripts = re.findall(r'<script src="([^"]+)"', (game / 'index.html').read_text(encoding='utf-8'))
    for name in scripts:
        page.add_script_tag(path=game / name)
        if name == 'sim.js':
            break
    results = []
    for level in LEVELS:
        if previous and level not in (0, 5, 9):
            continue
        shot = page.evaluate(RENDER, dict(level=level, views=VIEWS[level], before=previous))
        for frame in shot['frames']:
            path = OUT / f"{level:02d}-{frame['name']}.jpg"
            path.write_bytes(base64.b64decode(frame.pop('jpeg')))
        results.append(shot)
        print(level, [frame['calls'] for frame in shot['frames']], flush=True)
    page.close()
    assert not errors, errors
    return results


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
        result = dict(chrome=browser.version, seed=2701, difficulty=1, quality='high', motion=True,
                      view='Feste Kamera ohne Eingabe, kontrollierte Szenenphasen', resolution=[960, 540])
        if PREVIOUS:
            result['before'] = capture(browser, Path(PREVIOUS), True)
        result['after'] = capture(browser, ROOT, False)
        result['touch'] = dict(quality='low', motion=False, resolution=[640, 320],
                               shots=capture(browser, ROOT, False, touch=True))
        (OUT / 'Szenen.json').write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding='utf8')
        browser.close()
    print(OUT)
