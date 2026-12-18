"""Sichtprüfung der Varianten mit Spielkamera und WebGL in Chrome.
Das Ergebnisverzeichnis liegt ausserhalb der Website. Mit weiteren Zahlen
hinter dem Verzeichnis lassen sich einzelne Kapitel (0 bis 11) auswählen.
"""
import json
from pathlib import Path
import sys
import tempfile
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1]) if len(sys.argv)>1 else Path(tempfile.gettempdir())/'left-4-ted-layouts'
OUT.mkdir(parents=True,exist_ok=True)
LEVELS=list(map(int,sys.argv[2:])) or [2,6,8,0,1,3,4,5,7,9,10,11]
BOOT="""()=>{
  for(const id of ['home','backdrop','hud'])document.getElementById(id).hidden=true;
  document.getElementById('screen').hidden=false;
  document.body.dataset.screen='photos';
  const settings={motion:false,quality:'high',effects:0};
  const build=L4.world;
  let scene;
  L4.world=(s,map,options)=>{
    scene=s;
    const w=build(s,map,options);
    scene.traverse(o=>{
      for(const a of [o.geometry?.attributes?.position?.array,o.instanceMatrix?.array,o.instanceColor?.array]){
        if(a&&!a.every(Number.isFinite))throw Error('Ungültige Koordinate auf '+map.name);
      }
    });
    return w;
  };
  const display=L4.display(settings),r=display.renderer;
  let game,map,s,inventory;
  window.prepare=({level,lane})=>{
    const variant=lane===null?null:{seed:13,cache:['mini','m16','auto'][level%3],
      medical:level%2?'pills':'kit',throwable:level%2?'pipe':'molotov',lane,incident:'alarm',ambush:false};
    game=L4.game({level,seed:13,variant});
    map=game.map;s=game.state;
    s.enemies=[];s.heroes.length=1;s.events=[];s.time=26;
    s.stage=map.tasks.length;
    for(const [i,b] of map.blocks.entries())if(b.door)s.open[i]=true;
    inventory=s.items;
    display.load(map,s);
    if(!!variant!==!!map.cache||!!variant!==!!map.barrier||!!variant!==!!scene.getObjectByName('Einsatzschrank'))throw Error('Ausstattung');
    if(!!map.sensor!==!!scene.getObjectByName('Alarmfeld armed'))throw Error('Sensor');
    return !!map.sensor;
  };
  window.view=({mode,low})=>{
    const f=map.wing,q=map.zones.find(q=>q.bend?.loop),b=q.bend,p=s.heroes[0];
    let x,z,yaw,pitch;
    settings.quality=low?'low':'high';
    s.items=mode==='leer'?inventory.filter(i=>!i.bonus):inventory;
    if(mode==='lager'||mode==='leer'){
      x=f.sideX+f.dir*.98;z=f.front-2.69;
      yaw=f.dir*Math.PI/2;pitch=-.179;
    }else if(mode==='zugang'){
      x=f.sideX-f.dir*4.9;z=f.front-1.63;
      yaw=f.dir*.922;pitch=.037;
    }else if(mode==='abzweig'){
      x=b.entry;z=q.front+.98;yaw=b.sign*.21;pitch=-.035;
    }else if(mode==='sperre'){
      const bar=map.barrier;
      x=bar.x-b.sign*5.98;z=bar.z;
      yaw=b.sign*Math.PI/2;pitch=-.043;
    }else{
      const a=map.sensor,t=map.zones[a.zone-1].opening;
      x=t.x;z=t.z-.64;yaw=Math.atan2(a.x-x,z-a.z+.73);pitch=-.07;
      Object.assign(s.incident,{phase:mode,at:25,until:mode==='active'?33:mode==='warning'?28:0});
    }
    const spot=game.nav.free(x,z,.32)?{x,z}:game.nav.nearest(x,z);
    Object.assign(p,spot,{yaw,pitch,eye:1.62,y:map.floor(spot.x,spot.z),light:false});
    for(let i=0;i<2;i++)display.draw(s,0,1/60,null,true);
    if(map.sensor){
      for(const a of ['armed','warning','active']){
        if(scene.getObjectByName('Alarmfeld '+a).visible!==(s.incident.phase===a))throw Error('Signallampe '+a);
      }
    }
    if(map.cache)for(const a of ['Einsatzschrank','Vorrat -1','Vorrat 1']){
      if(scene.getObjectByName(a).visible!==(mode!=='leer'))throw Error('Lagerhinweis '+a);
    }
    if(r.getContext().getError()!==0)throw Error('WebGL-Fehler');
    return {level:map.level,lane:map.barrier?.lane,mode,low,x:p.x,z:p.z,yaw,pitch,
      width:r.domElement.width,height:r.domElement.height,mem:{...r.info.memory}};
  };
  window.release=()=>{display.dispose();return {...r.info.memory}};
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1184,'height':666})
    data={}
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda msg:errors.append(msg.text[:700]) if msg.type=='error' else None)
    page.goto((ROOT/'left-4-ted/index.html').as_uri())
    page.evaluate(BOOT)
    for level in LEVELS:
        def frame(mode,low=False):
            key=f"{level:02}-"+("grund" if lane is None else str(lane))+'-'+mode+('-klein' if low else '')
            data[key]=page.evaluate('a=>view(a)',dict(mode=mode,low=low))
            assert not errors,errors
            page.screenshot(path=OUT/(key+'.jpg'),quality=93)
        for lane in [None,0,1]:
            sensor=page.evaluate('a=>prepare(a)',dict(level=level,lane=lane))
            if lane is None:
                frame('lager')
                continue
            if lane==0:
                for mode in ['lager','leer','zugang']:
                    frame(mode)
                if sensor:
                    for mode in ['armed','warning','active','done','cancelled','skipped']:
                        frame(mode)
                    frame('warning',True)
            frame('abzweig')
            frame('sperre')
            if level in [2,6,8]:
                frame('sperre',True)
        print(level,len(data),'Bilder',flush=True)
    memory=page.evaluate('release()')
    assert not errors,errors
    assert memory['textures']==0,memory
    (OUT/'Bilder.json').write_text(json.dumps({'bilder':data,'speicher':memory},indent=2),encoding='utf8')
    print(len(data),'Ansichten mit fehlerfreiem WebGL. Nach Freigabe',memory)
    browser.close()
