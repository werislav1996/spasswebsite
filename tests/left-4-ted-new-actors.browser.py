"""Drei neue Rollen, perspektivische Silhouetten und identische Netzbilder.

Mit dem Renderer des Spiels. Der erste Teil hält Darstellungsphasen fest,
der zweite benutzt die echte Simulation. Die Bilder liegen nur im QA-Ordner.
"""
from pathlib import Path
from math import isfinite
import json
import os
import sys
import tempfile
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1] if len(sys.argv)>1 else os.environ.get('L4_SHOTS',Path(tempfile.gettempdir())/'L4T-Neue-Figuren'))
OUT.mkdir(exist_ok=True,parents=True)
BOOT="""()=>{
  const L=L4,T=THREE,cam=new T.PerspectiveCamera(45,16/9,.036,175);
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  r.setSize(1104,621);document.body.replaceChildren(r.domElement);
  document.body.style='margin:0;background:black';
  let game,scene,world,figures,map,state,actor,origin,forward,phase=0;
  const opts={motion:true,quality:'high'};
  const vec=o=>o.getWorldPosition(new T.Vector3());
  const pos=(fwd=0,side=0)=>({x:origin.x+forward*fwd,y:origin.y,z:origin.z+side});
  function unload(){if(figures){figures.dispose();world.dispose();scene.clear()}}
  window.init=(level,live=false,quality='high')=>{
    unload();
    opts.quality=quality;opts.motion=quality!=='low';
    r.setSize(quality==='low'?750:1104,quality==='low'?422:621,false);
    game=L.game({level,seed:47,variant:null,humans:[0,1,2,3],balanceRound:4});
    map=game.map;state=game.state;
    const q=map.zones.find(q=>q.bend?.loop);
    forward=-q.bend.sign;
    origin={x:q.bend.entry+q.bend.sign*9.2,y:q.y,z:q.front-2.68};
    scene=new T.Scene();world=L.world(scene,map,opts);
    figures=L.models(scene,cam,game.nav.sight,{...game.nav,zoneAt:map.zoneAt});
    if(live)return q;
    state.enemies=[];state.heroes=[];state.events=[];state.projectiles=[];state.items=[];
    actor={id:76,variant:2,...origin};
  };
  function center(target,d,height=1.38,look=.955,side=0){
    const eye=pos(d,side);
    cam.position.set(eye.x,eye.y+height,eye.z);
    cam.lookAt(target.x,target.y+look,target.z);cam.updateMatrixWorld();
  }
  function render(n=1){
    for(let i=0;i<n;i++)figures.update(state,-1,1/60,opts.motion);
    world.update(state,cam,1/60);
    r.render(scene,cam);
    if(r.getContext().getError()!==0)throw Error('WebGL');
  }
  function snap(){
    const objects=[];
    scene.traverseVisible(o=>{
      if(!o.name.startsWith('Figur '))return;
      const f={name:o.name};
      for(const key of ['head','hips','upper1','upper-1','fore1','fore-1','foot-1','foot1','sprayer','Absperrtafel']){
        const b=o.getObjectByName(key);
        if(b&&b.visible)f[key]=vec(b).toArray();
      }
      objects.push(f);
    });
    const patch=scene.getObjectByName('Ätzfläche'),items=[];
    scene.traverseVisible(o=>{if(o.name==='Druckkartusche')items.push(vec(o).toArray())});
    const layer=patch?.visible?patch.material.uniforms.layer.value:null;
    const count=key=>scene.getObjectByName(key)?.count||0;
    return {objects,items,layer,fizz:count('Säuretropfen'),fragments:count('fragments'),
      mem:{...r.info.memory},calls:r.info.render.calls};
  }
  window.show=({kind,mode,quality='high',motion=true})=>{
    const shield=kind==='shield',ram=kind==='rammer',acid=kind==='acid';
    opts.quality=quality;opts.motion=motion;
    const time=22.8,wind=mode==='wind'||mode==='target',w=ram?.95:acid?1.1:.265;
    Object.assign(actor,{...origin,kind:shield?'common':kind,gear:shield?'shield':null,
      shield:shield?(mode==='break'?0:mode==='hit'?42:100):0,shieldOpen:mode==='open'?1:0,
      yaw:forward*Math.PI/2+(mode==='side'?1.19:mode==='back'?2.69:.09),hp:100,dead:false,
      action:wind?'wind':mode==='charge'?'charge':mode==='wall'?'stun':mode==='throw'?'throw':'idle',
      windAt:time-w*.87,wind:wind?w*.13:0,windDuration:w,attackKind:ram?'charge':acid?'lob':'melee',
      attack:mode==='throw'?.31:0,charge:mode==='charge'?.72:0,stun:mode==='wall'?1.39:0,
      speed:mode==='charge'?10:0,hit:0,hitZone:null});
    state.time=time;state.enemies=[actor];state.projectiles=[];state.events=[];
    figures.skipEvents(state);
    const area={...pos(3.12,.15),radius:1.5,id:43,life:2.6,kind:'acid',warn:0};
    center(origin,3.62,1.31,.997);
    if(['target','throw','land','active','end'].includes(mode)){
      if(mode!=='end')state.projectiles=[{...area,kind:mode==='target'||mode==='throw'?'acidTarget':'acid',warn:mode==='land'?.306:0}];
      center(pos(1.91),6.96,2.25,.21,.15);
      if(mode==='throw')state.projectiles.push({...pos(1.57),y:origin.y+1.49,id:44,kind:'canister',vx:forward*8,vz:0,vy:-2,life:.68});
    }
    if(['hit','break','wall','land'].includes(mode)){
      const p=shield?L.shieldPose(actor):mode==='wall'?actor:area;
      state.events=[{kind:shield?'shield':ram?'charge':'acid',who:actor.id,cue:mode,time:time-.054,id:++phase,x:p.x,y:p.y,z:p.z}];
    }
    render(mode==='hit'?3:9);
    const m=snap(),model=scene.getObjectByName('Figur '+kind);
    if(!model)throw Error('Falsches Modell '+kind);
    const head=vec(model.getObjectByName('head'));
    m.height=head.y-origin.y;m.expected=L.bodyPose(actor,time).height*1.64/1.8;
    if(shield&&L.shieldRaised(actor)){
      const panel=model.getObjectByName('Absperrtafel'),p=L.shieldPose(actor);
      m.offset=vec(panel).distanceTo(new T.Vector3(p.x,p.y,p.z));
      const hit=(dx,dy)=>{
        const from=panel.localToWorld(new T.Vector3(dx,dy,2));
        const aim=panel.localToWorld(new T.Vector3(dx,dy,0)).sub(from).normalize();
        return new T.Raycaster(from,aim,0,2.08).intersectObject(panel,false).length>0;
      };
      m.probe=[hit(.353,.473),hit(-.353,.473),hit(0,0),hit(0,-.697)];
    }
    if(shield&&mode==='open'){
      const panel=model.getObjectByName('Absperrtafel');
      m.angle=panel.rotation.y;
    }
    return m;
  };
  window.checkWall=()=>{
    // Die Oberfläche bis auf 0,6 m an eine echte Metallwand legen.
    const q=map.zones.find(q=>q.bend?.loop);
    const a={x:q.bend.entry+q.bend.sign*17.5,y:q.y,z:q.front-.72,kind:'acid',radius:1.5,warn:0,id:87,life:2};
    const wall=game.nav.ray({...a,y:a.y+.18},{x:0,y:0,z:1},2);
    if(!wall)throw Error('Wand fehlt');
    origin=a;center(a,3.72,2.18,.21,-1.3);state.enemies=[];state.projectiles=[a];render();
    const p=scene.getObjectByName('Ätzfläche').geometry.attributes.position;
    let extent=-1,radius=0;
    for(let j=0;j<p.count;j++){
      extent=Math.max(extent,p.getZ(j)-a.z);
      radius=Math.max(radius,Math.hypot(p.getZ(j)-a.z,p.getX(j)-a.x));
    }
    return {extent,wall:wall.distance,radius};
  };
  // Nur die Startplätze und das Ziel sind vorgegeben. Ab hier entscheidet
  // der reguläre Spieltakt über Treffer, Zeiten, Unterbrechungen und Restdauer.
  window.live=({role,level,quality})=>{
    const q=init(level,true,quality),s=state,p=s.heroes[0],e=s.enemies.find(e=>e.kind==='common'&&!e.gear);
    const wall=role==='wall',acid=role==='acid'||role==='cancel',shove=role==='shove';
    const shield=role==='shield'||shove;
    origin={x:q.bend.entry+q.bend.sign*17.5,y:q.y,z:q.front-(wall?4.82:2.68)};
    // Ausreichend breite Flächen in den vorgesehenen Probeorten, jeweils
    // relativ zum Zonenmittelpunkt und zur vorderen Begrenzung.
    const sites={
      'shield9':['timber',-1.2,5], 'rammer5':['storage',-5.2,17.6],
      'acid5':['grocery',-2.7,19.7], 'acid6':['Ambulanzhof',-2.7,4.3],
      'acid9':['mill',-6.2,4.3], 'cancel6':['Ambulanzhof',-2.7,4.3]
    };
    const site=sites[role+level];
    if(site){
      const [tag,dx,dz]=site,z=map.zones.find(z=>z.kind===tag||z.label===tag);
      origin={x:z.x+dx,y:z.y,z:z.front-dz};forward=1;
    }
    const place=map.zoneAt(origin.x,origin.z).label;
    Object.assign(e,origin,{kind:shield?'common':acid?'acid':'rammer',hp:shield?58:acid?115:240,
      yaw:forward*Math.PI/2,gear:shield?'shield':null,shield:shield?100:0,shieldOpen:0});
    Object.assign(p,pos(shove?1.88:shield?6.2:wall?9.85:11.65,wall?4.23:0),{yaw:-e.yaw,light:true});
    s.enemies=[e];s.time=15.1;s.events=[];s.projectiles=[];
    let sequence=0,hit=false;
    const log=[],cuts={},t0=s.time;
    // Zustand wie beim Netzempfang serialisieren. Die restliche Gruppe
    // und Nachschub für die freie Beobachterkamera lediglich ausblenden.
    function cut(name){
      if(cuts[name])return;
      cuts[name]=JSON.parse(JSON.stringify({...s,enemies:[e],heroes:[],items:[]}));
    }
    for(let tick=0;tick<415;tick++){
      const fire=role==='shield'&&tick%16===3||role==='cancel'&&e.wind>0&&!hit;
      if(fire)hit=true;
      game.step(1/60,{0:{yaw:p.yaw,pitch:Math.atan2((shield?1.08:1.21)-p.eye,Math.abs(e.x-p.x)),fire,shove:shove&&tick===3}});
      for(const a of s.events)if(a.id>sequence){
        sequence=a.id;
        if(a.who===e.id&&['charge','shield','warn','acid'].includes(a.kind)){
          log.push([a.kind,a.cue,tick]);if(a.cue==='hit'&&a.kind==='shield')cut('Treffer');
        }
      }
      if(shove&&e.shieldOpen>.53&&e.shieldOpen<1)cut('Stoss');
      if(role==='shield'&&e.shield===0)cut('Bruch');
      if(e.wind>0&&e.wind/e.windDuration<.24&&e.attackKind===(acid?'lob':'charge'))cut('Ausholen');
      if(e.charge>.35&&e.charge<.7)cut('Lauf');
      if(wall&&e.stun>1.3)cut('Wand');
      if(acid&&s.projectiles.some(a=>a.kind==='canister'&&a.life<.57))cut('Flug');
      if(acid&&s.projectiles.some(a=>a.kind==='acid'&&a.warn>.3))cut('Landung');
      if(acid&&s.projectiles.some(a=>a.kind==='acid'&&a.warn===0))cut('Aktiv');
      if(acid&&cuts.Aktiv&&!s.projectiles.some(a=>a.kind==='acid'))cut('Ende');
      if(role==='cancel'&&hit&&tick>83){cut('Abbruch');break}
      if(shield&&tick>=73||!shield&&!acid&&tick>172||cuts.Ende)break;
    }
    window.frameAt=name=>{
      state=cuts[name];actor=state.enemies[0];origin=actor;
      const area=state.projectiles.find(a=>a.kind==='acid'||a.kind==='acidTarget');
      if(area&&name!=='Ausholen'){
        // Der Körper bleibt am oberen Rand, der gesamte Zielkreis im Bild.
        const d=Math.abs(area.x-actor.x);
        center(pos(d*.66),d+4.43,2.17,.18,name==='Flug'?-2.32:.37);
      }else center(actor,wall&&name==='Wand'?4.38:3.79,1.4,.991,wall&&name==='Wand'?-1.77:.04);
      figures.skipEvents({...state,events:state.events.filter(a=>a.time<state.time-.23)});
      render(6);
      return snap();
    };
    window.rejoin=()=>{
      const before=snap();
      figures.skipEvents(state);render(3);
      const after=snap();
      return {before,after};
    };
    return {log,segments:Object.keys(cuts),seconds:s.time-t0,hp:e.hp,place,quality,width:r.domElement.width};
  };
  window.finish=()=>{unload();r.renderLists.dispose();return {...r.info.memory}};
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1104,'height':621})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:900]) if m.type=='error' else None)
    page.goto((ROOT/'left-4-ted/index.html').as_uri())
    page.evaluate(BOOT)
    data={}
    for kind,level,modes in [('shield',2,['idle','side','wind','open','hit','break']),
                             ('rammer',3,['idle','side','wind','charge','wall']),
                             ('acid',6,['idle','back','wind','target','throw','land','active','end'])]:
        page.evaluate('n=>init(n)',level)
        for mode in modes:
            key=kind+'-'+mode
            shot=page.evaluate('a=>show(a)',dict(kind=kind,mode=mode))
            page.screenshot(path=OUT/(key+'.jpg'),quality=95)
            data[key]=shot
            print(key,round(shot['height'],2),round(shot['expected'],2),shot.get('probe'),flush=True)
            assert not errors,errors
            assert abs(shot['height']-shot['expected'])<.115,key
            assert len(shot['objects'])==1
            obj=shot['objects'][0]
            assert all(isfinite(n) for k,v in obj.items() if k!='name' for n in v),key
            if kind=='shield':
                assert ('Absperrtafel' in obj)==(mode!='break'),key
                if mode=='open':
                    assert shot['angle']>1.42
                elif mode not in ['break','wind']:
                    assert shot['offset']<1e-5 and shot['probe']==[False,True,True,False],key
                if mode in ['hit','break']:
                    assert shot['fragments']>0
            if kind=='acid':
                assert shot['layer']==dict(target=0,throw=0,land=1,active=2).get(mode),key
                assert len(shot['items'])==int(mode in ['target','wind','throw']),key
                assert shot['fizz']>0 and (mode!='active' or shot['fizz']>=44)
    wall=page.evaluate('checkWall()')
    print('Begrenzung',wall)
    assert wall['wall']-.05<wall['extent']<=wall['wall']+.01
    assert abs(wall['radius']-1.5)<.001
    page.screenshot(path=OUT/'Saeure-an-Wand.jpg',quality=94)
    runs={}
    for role,levels,segments in [
        ('shield',[2,4,9],['Treffer','Bruch']), ('shove',[2],['Stoss']),
        ('rammer',[3,5,8],['Ausholen','Lauf']),('wall',[3],['Wand']),
        ('acid',[3,6,9,5],['Ausholen','Flug','Landung','Aktiv','Ende']),('cancel',[6],['Abbruch'])]:
        for idx,level in enumerate(levels):
            quality='low' if idx==1 else 'high'
            key=f'{level+1:02}-{role}'
            run=page.evaluate('a=>live(a)',dict(role=role,level=level,quality=quality))
            print(key,run['place'],quality,run['segments'],run['log'][:9],flush=True)
            runs[key]=run
            assert run['width']==(750 if idx==1 else 1104)
            assert set(segments)<=set(run['segments']),run
            cues={row[1] for row in run['log']}
            if role=='shield':
                assert run['hp']==58 and {'hit','break'}<=cues
            if role=='rammer':
                assert {'run','hit'}<=cues
            if role=='cancel':
                assert 'throw' not in cues and run['hp']<115
            for segment in segments:
                shot=page.evaluate('s=>frameAt(s)',segment)
                assert not errors,errors
                pic=key+'-'+segment
                data[pic]=shot
                if idx==0 or segment in ['Bruch','Lauf','Aktiv']:
                    page.screenshot(path=OUT/(pic+'.jpg'),quality=94)
                if segment in ['Flug','Landung','Aktiv','Ende','Abbruch']:
                    assert shot['layer']==dict(Flug=0,Landung=1,Aktiv=2).get(segment),pic
                if segment=='Flug':
                    assert len(shot['items'])==1,pic
                if segment in ['Bruch','Wand','Aktiv','Flug']:
                    rejoin=page.evaluate('rejoin()')
                    assert rejoin['after']['fragments']==0
                    assert rejoin['after']['layer']==rejoin['before']['layer']
                    assert rejoin['after']['items']==rejoin['before']['items']
                    if segment in ['Bruch','Wand']:
                        assert rejoin['before']['fragments']>=8
    memory=page.evaluate('finish()')
    assert memory['geometries']<=1 and memory['textures']==0
    assert not errors,errors
    print('Nach Freigabe',memory)
    (OUT/'Bilder.json').write_text(json.dumps({'fotos':data,'ablauf':runs,'wand':wall,'speicher':memory},indent=2),encoding='utf8')
    browser.close()
