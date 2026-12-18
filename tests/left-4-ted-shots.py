"""Acht Szenenansichten und eine Kampfaufnahme pro Kapitel. Ausgabepfad als Argument."""
from pathlib import Path
import sys
import os
import tempfile
import json
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
target = Path(sys.argv[1]).resolve()
target.mkdir(parents=True,exist_ok=True)
campaigns = ['Letzte Verbindung','Nachtschicht','Letzte Talfahrt']
errors=[]

# Pro Fotopunkt stammt die Szene vom passenden Streckenabschnitt der echten
# Eingabefahrt. Nur die Kamera wechselt für die Architekturserie die Position.
# Die neunte Aufnahme zeigt den unveränderten Spielerblick im Kampf mit HUD.
setup = """()=>{
  document.querySelector('#home').hidden=true;
  document.querySelector('#backdrop').hidden=true;
  document.querySelector('#screen').hidden=false;
  document.body.dataset.screen='photos';
  // Auch eine einfarbige Fläche mit ungültigen UV-Werten kann ohne WebGL-Fehler
  // gerendert werden. Jede Bodenplatte muss in beiden Richtungen texturiert sein.
  const buildWorld=L4.world;
  L4.world=(scene,map,options)=>{
    const world=buildWorld(scene,map,options);
    let floors=0;
    scene.traverse(node=>{
      if(node.geometry?.type!=='PlaneGeometry')return;
      if(!node.material?.isMeshLambertMaterial || !node.material.map)return;
      const uv=node.geometry.attributes.uv;
      for(const get of ['getX','getY']){
        const values=Array.from({length:uv.count},(_,i)=>uv[get](i));
        if(!values.every(Number.isFinite) || Math.max(...values)<=Math.min(...values))
          throw Error(map.name+' · Ungültige Texturkoordinaten bei '+node.position.toArray());
      }
      floors++;
    });
    if(floors<map.zones.length+1)throw Error(map.name+' · Bodenplatte fehlt');
    return world;
  };
  window.options={motion:false,quality:'high'};
  window.v=L4.display(options);
  window.loadLevel=async ({level,frames,combat,finale})=>{
    window.finalFrames=finale;
    options.quality='high';
    window.replay=frames.concat(combat);
    window.map=L4.map(level,frames[0].variant);
    v.load(map,frames[0]);
    await document.fonts.ready;
    return map.name;
  };
  window.paint=(n,light=false,quality='high')=>{
    const still=typeof n==='number'&&n<8;
    const s=typeof n==='number'?replay[n]:finalFrames[n];
    options.quality=quality;
    document.querySelector('#hud').hidden=still;
    if(still){
      const a=map.photos[n];
      const h={...s.heroes[0],...a,light,eye:1.62,y:map.floor(a.x,a.z),zoom:false};
      v.draw({...s,heroes:[h,...s.heroes.slice(1)]},0,1/60,null,true);
    }else v.draw(s,0,1/60);
    return v.renderer.getContext().getError();
  };
}"""

def contact(page,i,chapters):
    page.set_viewport_size(dict(width=1620,height=2070))
    rows=''
    for j,title in enumerate(chapters):
        folder=f'{i+1}-{j+1}'
        images=''.join(f'<a href="{folder}/{n:02d}.jpg"><img src="{folder}/{n:02d}.jpg" alt="{title} {n}"></a>' for n in range(1,9))
        rows+=f'<h2>0{j+1} &nbsp; {title} <a href="{folder}/09.jpg">Kampf mit HUD ↗</a></h2><section>{images}</section>'
    out=target/f'Kampagne-{i+1}.html'
    out.write_text('''<!DOCTYPE html><html lang="de-CH"><meta charset="utf-8">
    <style>*{box-sizing:border-box}body{font:16px Arial;margin:0;padding:24px 30px;background:#0e1417;color:#fff4e2}
    h1,h2{font-family:Impact,Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;font-weight:normal}
    h1{margin:0;font-size:42px}h2{margin:16px 0 8px;font-size:23px}b{color:#f15744}
    section{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}img{width:100%;display:block}
    h2 a{float:right;font:14px/2 Arial;letter-spacing:.05em;color:#ffb899}
    @media(max-width:850px){section{grid-template-columns:repeat(2,1fr)}body{padding:10px}h1{font-size:27px}h2{font-size:17px}}</style>'''
    +f'<title>LEFT 4 TED · {campaigns[i]}</title><h1>LEFT <b>4</b> TED &nbsp; / &nbsp; {campaigns[i]}</h1>'+rows+'</html>',encoding='utf8')
    page.goto(out.as_uri())
    page.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
    page.screenshot(path=out.with_suffix('.jpg'),quality=92,full_page=True)

with tempfile.TemporaryDirectory() as out,sync_playwright() as api:
    subprocess.run(['node','tests/left-4-ted-sim-route.cjs','all','0','7342'],cwd=ROOT,check=True,env={**os.environ,'L4_CAPTURE':out})
    subprocess.run(['node','tests/left-4-ted-plans.cjs',out,str(target)],cwd=ROOT,check=True)
    browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=1280,height=720),device_scale_factor=1)
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
    page.goto((ROOT/'left-4-ted/index.html').as_uri())
    page.evaluate(setup)
    sheet=browser.new_page(viewport=dict(width=1280,height=1920))
    sheet.goto((target/'wege.svg').as_uri())
    assert sheet.locator('svg polyline').count()>=48
    sheet.screenshot(path=target / 'wege.png')
    chapters=[]
    for level in range(12):
        folder=target/f'{level//4+1}-{level%4+1}'
        folder.mkdir(exist_ok=True)
        frames=json.loads((Path(out)/f'{level}.json').read_text(encoding='utf8'))
        title=page.evaluate('args=>loadLevel(args)',dict(level=level,**frames))
        chapters.append(title)
        assert len(frames['frames'])==8
        for n in range(9):
            # Das Gefecht kann vor dem letzten Architektur-Bild liegen.
            # Neu laden, damit keine Türen oder Treffer aus der Zukunft bleiben.
            if n==8:
                page.evaluate('()=>v.load(map,replay[8])')
            assert page.evaluate('n=>paint(n)',n)==0
            page.wait_for_timeout(60)
            assert page.evaluate('n=>paint(n)',n)==0
            page.screenshot(path=folder/f'{n+1:02d}.jpg',quality=92)
        # Identischer Blick auf eine Verzweigung oder einen Schalter mit drei
        # Lichteinstellungen. Auch das Umschalten ohne neuen Szenenaufbau prüfen.
        focus=[5,4,6,7,4,5,6,7,5,5,4,7][level]
        for light,quality,label in [(True,'high','Lampe'),(False,'low','Sparsam')]:
            assert page.evaluate('args=>paint(...args)',[focus,light,quality])==0
            page.screenshot(path=folder/f'{label}.jpg',quality=92)
        if level%4==3:
            for phase in ('action','approach','boarding'):
                assert frames['finale'][phase]['rescue']['phase']==phase
                page.evaluate('phase=>v.load(map,finalFrames[phase])',phase)
                assert page.evaluate('phase=>paint(phase)',phase)==0
                page.screenshot(path=folder/f'{phase}.jpg',quality=92)
        print(title,'8 Ansichten, Kampf und Lichtvergleich',flush=True)
        if level%4==3:contact(sheet,level//4,chapters[-4:])
    page.evaluate('v.dispose()')
    browser.close()
    assert not errors,errors
    print('96 Ansichten und 12 Kampfbilder in',target)
