"""Die gleichen Raumansichten ohne HUD, Gegner oder Zielhilfen bei vier Lichteinstellungen.
Als Argument einen Ausgabeordner ausserhalb der Website angeben.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
import json
import tempfile

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1]) if len(sys.argv)>1 else Path(tempfile.gettempdir())/'left-4-ted-orte'
OUT.mkdir(parents=True,exist_ok=True)
SHOTS={0:[('Wohnung',3)],1:[('Restaurant',2)],3:[('Stellwerk',0),('Gleisbild',4)],
       5:[('Westgalerie',2)],6:[('Notstrom',7)],8:[('Empfang',4),('Hotel',5)],
       11:[('Antrieb',4),('Seilrad',5)]}
BOOT="""()=>{
  for(const id of ['home','backdrop','hud'])document.getElementById(id).hidden=true;
  document.getElementById('screen').hidden=false;
  document.body.dataset.screen='photos';
  const options={motion:false,quality:'high',effects:0};
  const build=L4.world;
  let wheel,sceneRoot;
  L4.world=(scene,map,settings)=>{
    const room=build(scene,map,settings);
    sceneRoot=scene;
    scene.traverse(o=>{
      for(const arr of [o.geometry?.attributes?.position?.array,o.instanceMatrix?.array,o.instanceColor?.array]){
        if(arr&&!arr.every(Number.isFinite))throw Error(map.name+' · ungültige Koordinaten '+o.name);
      }
    });
    wheel=scene.getObjectByName('Seilrad');
    return room;
  };
  const display=L4.display(options),r=display.renderer;
  let game,map,state;
  window.load=level=>{
    game=L4.game({level,seed:1017});
    map=game.map;state=game.state;
    state.enemies=[];state.heroes.length=1;state.events=[];state.time=4.2;
    display.load(map,state);
    if(level===11){
      if(!wheel)throw Error('Seilrad fehlt');
      const restore=state.stage;
      state.stage=1;
      const angle=(motion,t)=>{
        state.time=t;options.motion=motion;
        display.draw(state,0,1/60,null,true);
        return wheel.rotation.z;
      };
      if(angle(false,3)!==angle(false,4)||angle(true,3)===angle(true,4))throw Error('Bewegungsoption am Seilrad');
      state.stage=restore;state.time=4.2;options.motion=false;
    }
    return map.tasks.map(a=>a.relay?.sign??null);
  };
  window.shot=({n,light,quality,stage,mode})=>{
    options.quality=quality;
    const h=state.heroes[0],task=map.tasks[stage];
    let a=map.photos[n];
    if(mode){
      const t=task.relay;
      const dx=t.x-task.x,dz=t.z-task.z;
      a={x:task.x,z:task.z,yaw:Math.atan2(dx,-dz),pitch:-.042};
      state.stage=stage;
      state.relay={stage,done:mode==='done',ready:mode==='on'};
    }
    Object.assign(h,a,{light,eye:1.62,y:map.floor(a.x,a.z),zoom:false});
    display.draw(state,0,1/60,null,true);
    if(mode){
      const id=task.relay.sign;
      const on=sceneRoot.getObjectByName('Zusatzpult aktiv '+id).visible;
      const done=sceneRoot.getObjectByName('Zusatzpult erledigt '+id).visible;
      if(on!==(mode==='on')||done!==(mode==='done'))throw Error(id+' · falscher Lampenzustand '+mode);
    }
    const gl=r.getContext().getError();
    return {gl,x:h.x,z:h.z,yaw:h.yaw,pitch:h.pitch,light,quality,
      width:r.domElement.width,height:r.domElement.height,mem:{...r.info.memory}};
  };
  window.finish=()=>{display.dispose();return {...r.info.memory}};
}"""
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1184,'height':666})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:800]) if m.type=='error' else None)
    page.goto((ROOT/'left-4-ted/index.html').as_uri())
    page.evaluate(BOOT)
    results={}
    for lv in range(12):
        relays=page.evaluate('lv=>load(lv)',lv)
        def render(key,**kwargs):
            for _ in range(2):
                data=page.evaluate('a=>shot(a)',kwargs)
            assert data['gl']==0 and not errors,(key,data,errors)
            page.screenshot(path=OUT/(key+'.jpg'),quality=93)
            results[key]=data
        for label,n in SHOTS.get(lv,[]):
            for quality in ['high','low']:
                for light in (False,True):
                    render(label+('-Sparsam' if quality=='low' else '')+('-Lampe' if light else ''),
                           n=n,quality=quality,light=light)
        for i,relay in enumerate(relays):
            if relay:
                for mode in ['off','on','done']:
                    render(relay+'-'+mode,n=0,quality='high',light=False,stage=i,mode=mode)
    final=page.evaluate('finish()')
    assert len(results)==52 and not errors,(len(results),errors)
    (OUT/'Orte.json').write_text(json.dumps({'bilder':results,'speicher':final},indent=2),encoding='utf8')
    print(len(results),'Ansichten mit echter Spielkamera, WebGL fehlerfrei. Nach Freigabe',final)
    browser.close()
