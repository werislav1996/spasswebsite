"""Je eine Figur in Ruhe und während des Aufstehens, mit dem echten Spielrenderer."""
from pathlib import Path
import os, tempfile, json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get('L4_SHOTS',Path(tempfile.gettempdir())/'L4T-Figuren'))
OUT.mkdir(exist_ok=True,parents=True)

VIEW="""()=>{
  const L=L4,T=THREE,cam=new T.PerspectiveCamera(44,16/9,.036,175);
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  r.setSize(960,540);document.body.replaceChildren(r.domElement);
  document.body.style='margin:0;background:black';
  const g=L.game({level:0,seed:9,humans:[0,1,2,3]});
  const scene=new T.Scene(),s=g.state;
  const world=L.world(scene,g.map,{quality:'high',motion:true});
  const figures=L.models(scene,cam,g.nav.sight,{...g.nav,zoneAt:g.map.zoneAt});
  const q=g.map.zones.find(q=>q.bend?.loop);
  const origin={x:q.bend.entry+q.bend.sign*9.2,y:q.y,z:q.front-2.68};
  s.enemies=[];s.heroes=[];s.events=[];s.projectiles=[];s.items=[];
  window.shot=([habit,index,view,rising])=>{
    s.time=8.42;
    const actor={...origin,id:80+index,variant:2,occupation:16+index,kind:'common',hp:58,action:'idle',
      yaw:Math.PI/2,pitch:0,hurt:0,speed:0,attack:0,hit:0,wind:0,leap:0,climb:0,
      habit,habitAt:3.5,wakeAt:rising?s.time-(habit==='sit'?.32:habit==='search'?.25:.15):null};
    const pose=L.bodyPose(actor,s.time);
    const barrier=g.map.props.find(p=>p.kind==='barrier');
    if(view===2){
      Object.assign(actor,{x:barrier.x-.89,y:barrier.y,z:barrier.z-1.03,yaw:Math.PI});
    }
    s.enemies=[actor];
    const look=pose.height*.48;
    cam.position.set(origin.x+(view===1?.03:2.86),origin.y+(view===2?1.7:1.23),
      origin.z+(view===1?-2.73:view===2?-1.41:.15));
    if(view===2){
      cam.position.set(barrier.x-2,barrier.y+1.68,barrier.z+2.6);
      cam.lookAt(actor.x,actor.y+.87,actor.z);
    }else cam.lookAt(origin.x+pose.lean*.6,origin.y+look,origin.z);
    cam.updateMatrixWorld();
    for(let i=0;i<4;i++)figures.update(s,-1,1/60,true);
    world.update(s,cam,1/60);r.render(scene,cam);
    if(r.getContext().getError()!==0)throw Error('WebGL');
    const bones=[];
    scene.traverseVisible(o=>{
      if(o.isSkinnedMesh)for(const b of o.skeleton.bones){
        const v=b.getWorldPosition(new T.Vector3());
        if(!Number.isFinite(v.x+v.y+v.z))throw Error('Gelenk '+b.name);
        bones.push([b.name,v.x-actor.x,v.y-actor.y,v.z-actor.z]);
      }
    });
    return {pose,bones};
  };
}"""
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':960,'height':540})
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.goto((ROOT/'left-4-ted/index.html').as_uri())
    page.evaluate(VIEW)
    rows={}
    for n,pose in enumerate(['knock','lean','sit','search',None,None]):
        for i,side in enumerate(['Vorne','Seite','Deckung','Aufstehen'] if pose else ['Vorne']):
            key=f'{n+1}-{pose or "Beruf"}-{side}'
            data=page.evaluate('p=>shot(p)',[pose,n,i%3,i==3])
            assert data['bones'] and not errors, (key,errors)
            rows[key]=data
            page.screenshot(path=OUT/(key+'.jpg'),quality=93)
    (OUT/'Gelenke.json').write_text(json.dumps(rows,indent=2),encoding='utf8')
    print(len(rows),'Posen im Spielrenderer')
    browser.close()
