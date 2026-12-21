"""Sweep actual first-person magazine geometry in every stage, with both orientations."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor, REPORTS

scan = """
([width,height])=>{
  const {match:m,world:w}=rexGame,cam=w.handCam,p=new THREE.Vector3(),results=[];
  cam.aspect=width/height;
  m.regen=m.countdown=1e6;
  const opts={reduce:false};
  for(const g of Rex.gear){
    let bottom=0,right=0,left=0,top=0,visible=0;
    for(let level=0;level<4;level++){
      m.give(g.id);m.item.level=level;m.tick(.58);m.restock(m.item);m.item.ammo=0;m.fill();
      for(let i=0;i<=50;i++){
        const f=i/50;
        m.reload=m.reloadDuration*(1-f**(1/g.reloadPhase));
        const root=w.prop(m,m.time,[],cam.aspect,.01,opts).parent;
        cam.updateMatrixWorld(true);
        const cell=root.getObjectByName('magazine')?.parent||root.getObjectByName('feed assembly');
        if(!cell.matrixWorld.elements.every(Number.isFinite))throw Error('pose '+g.name);
        if(!cell.visible||f<.04||f>.96||g.id===18&&f<.48)continue;
        visible++;
        const body=g.classic?cell.getObjectByName('magazine'):null;
        if(!body){
          cell.getWorldPosition(p).project(cam);
          if(!Number.isFinite(p.x+p.y+p.z))throw Error('cell '+g.name);
          right=Math.max(right,p.x);left=Math.max(left,-p.x);
          top=Math.max(top,p.y);bottom=Math.max(bottom,-p.y);
          continue;
        }
        const {min,max}=body.geometry.boundingBox;
        for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
          p.set(x,y,z).applyMatrix4(body.matrixWorld).project(cam);
          if(!Number.isFinite(p.x+p.y+p.z))throw Error('clip '+g.name);
          right=Math.max(right,p.x);left=Math.max(left,-p.x);
          top=Math.max(top,p.y);bottom=Math.max(bottom,-p.y);
        }
      }
    }
    if(!visible)throw Error('no feed '+g.name);
    results.push({id:g.id,model:g.model||g.name,visible,bottom,right,left,top});
  }
  return results;
}
"""

errors = []
out = Path(os.environ.get("REX_OUT",REPORTS))
out.mkdir(exist_ok=True, parents=True)
with game_url() as url,sync_playwright() as pw:
    browser=launch(pw,os.getenv("REX_BROWSER","chrome"))
    page=browser.new_page()
    monitor(page,errors)
    page.add_init_script("""
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>f.name==='frame'?1:raf(f);
      localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:false}));
    """)
    page.goto(url)
    page.click("#start",timeout=90000)
    report={}
    for width,height in [(360,800),(568,320)]:
        page.set_viewport_size(dict(width=width,height=height))
        rows=page.evaluate(scan,[width,height])
        report[width]=rows
        print(width,[(r["model"],[round(r[k],2) for k in ("bottom","left","right","top")])
                     for r in rows if max(r[k] for k in ("bottom","left","right","top"))>1],flush=True)
        assert len(rows)==48 and all(max(r[k] for k in ("bottom","left","right","top"))<=1 for r in rows)
    assert not errors,errors
    (out/"feeds.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf8")
    browser.close()
