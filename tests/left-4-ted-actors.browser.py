"""B2 · Reproduzierbare Bildfolge und Messungen an den animierten 3D-Figuren.

Ein zweites Argument kann auf die frühere Kopie des Projektstamms verweisen.
Für beide Durchläufe sind Kamera, Figurenpositionen und Zeitpunkte gleich.
Die Sonnenhof-Szene stellt die Treffer absichtlich dicht nebeneinander.
Die Strahlprüfung benutzt separat das echte Schussverhalten der Simulation.
"""
import json
import math
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else os.environ.get('L4_SHOTS', Path(tempfile.gettempdir())/'left-4-ted-actors'))
BEFORE = Path(sys.argv[2]) if len(sys.argv) > 2 else None
OUT.mkdir(parents=True, exist_ok=True)
SCRIPTS = ('portraits','world','world-art','world-details','world-crossings','world-surfaces','world-render',
           'nav','sim','models-geometry','models-actors','models-arms','models')
SETUP = r"""() => {
  const T=THREE,L=L4,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  r.setSize(1024,576);document.body.style.margin=0;document.body.append(r.domElement);
  const camera=new T.PerspectiveCamera(49,16/9,.025,180);
  const g=L.game({level:0,seed:2701}), s=g.state, scene=new T.Scene();
  const world=L.world(scene,g.map,{motion:false,quality:'high'});
  const figures=L.models(scene,camera,()=>true,{...g.nav,zoneAt:g.map.zoneAt});
  function cameraAt(x,y,z,u,v,w){
    camera.position.set(x,y,z);camera.lookAt(u,v,w);camera.updateMatrixWorld();
  }
  const zones=['head','arm','leg','body'];
  const foes=zones.map((hitZone,i)=>({
    id:13+i,variant:[2,3,11,13][i],kind:'common',x:(i-1.5)*1.34,y:0,z:[-2.18,-2.98,-2.48,-2.6][i],
    yaw:Math.PI,hp:0,dead:true,death:0,attack:0,hit:0,speed:0,action:'dead',hitZone,
    deathSpeed:[2.6,1.3,4.2,3.6][i],impactPower:[.8,.43,.52,.72][i],impactYaw:[-.35,.29,.19,.46][i],hitSide:[0,-1,1,0][i]
  }));
  s.heroes=[];s.items=[];s.events=[];s.enemies=foes;
  const vec=o=>o.getWorldPosition(new T.Vector3()).toArray();
  const inspect=root=>{
    const results=[];
    root.traverseVisible(m=>{
      if(!m.name.startsWith('Figur '))return;
      const pose={kind:m.name.slice(6),joints:{},yaw:m.rotation.y};
      for(const b of m.skeleton.bones)pose.joints[b.name]=vec(b);
      results.push(pose);
    });
    return results;
  };
  window.dusk=age=>{
    s.enemies=foes;
    cameraAt(0,2.7,1.45,0,.38,-2.63);
    for(const f of foes)Object.assign(f,{death:age,dead:age>0,hp:age>0?0:58,
      speed:age>0?0:f.deathSpeed,action:age>0?'dead':'hunt',hit:age>0?.28:0});
    s.time=2+Math.max(0,age);
    for(let n=0;n<6;n++)figures.update(s,-1,1/24);
    world.update(s,camera,1/24);
    r.render(scene,camera);
    return {poses:inspect(scene),calls:r.info.render.calls,triangles:r.info.render.triangles,gl:r.getContext().getError()};
  };
  window.surface=mode=>{
    const stairs=mode==='treppe',zone=g.map.zones.find(q=>q.kind==='stairs');
    const x=stairs?zone.x:-9.51,z=stairs?zone.z:-7;
    const floor=g.map.floor(x,z);
    cameraAt(x+2.6,floor+1.53,z+1.95,x,floor+.26,z);
    s.enemies=[{...foes[0],id:stairs?100:102,variant:8,x,z,y:floor,impactYaw:stairs?0:-Math.PI/2,
      hitZone:'body',deathSpeed:0,impactPower:1,dead:true,death:1.3}];
    figures.update(s,-1,.04);world.update(s,camera,.04);r.render(scene,camera);
    const actor=inspect(scene)[0],checks={};
    for(const [key,[u,v,w]] of Object.entries(actor.joints)){
      const n=Math.ceil(Math.abs(zone.rise)/.16);
      const tread=zone.y+zone.rise*(Math.floor((zone.front-w)*n/zone.d)+.5)/n+.075;
      checks[key]={free:g.nav.free(u,w,.038),height:v-(stairs?Math.max(g.map.floor(u,w),tread):g.map.floor(u,w)+(u<-8.65?.106:u<-8.51?.178:0))};
    }
    return {checks,actor};
  };
  window.clean=()=>{figures.dispose();world.dispose();scene.clear();r.render(scene,camera);return {...r.info.memory};};
  window.fixture={r,camera,cameraAt,inspect,g,zones};
}"""


def initialise(browser, root):
    page = browser.new_page(viewport={'width':1024,'height':576})
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('console',lambda msg:errors.append(msg.text[:400]) if msg.type=='error' else None)
    page.add_script_tag(path=root/'assets/cast/three.min.js')
    for name in SCRIPTS:
        page.add_script_tag(path=root/'left-4-ted'/(name+'.js'))
    page.evaluate(SETUP)
    return page


def street(page, folder):
    dst=OUT/folder
    dst.mkdir(exist_ok=True)
    data={}
    for name,age in [('anlauf',0),('sturz',.355),('boden',1.3)]:
        data[name]=page.evaluate('age=>dusk(age)',age)
        assert not data[name]['gl'] and len(data[name]['poses'])==4 and not errors,errors
        page.screenshot(path=dst/f'{name}.png')
    data['freigabe']=page.evaluate('clean()')
    return data


LAB = r"""() => {
  const L=L4,T=THREE,{r,camera,cameraAt,inspect,g,zones}=fixture;
  const scene=new T.Scene(),state=g.state;
  const source=L.game({seed:418,level:0,humans:[0,1,2,3]}).state.heroes;
  const rig={blocks:[{x:0,z:1.43,w:6,d:.165,h:2.66}],floor:()=>0,bounds:{x1:-100,z1:-100,x2:100,z2:100}};
  const status={open:{0:true},stage:0},nav=L.nav(rig,status);
  const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0x414d53}));
  ground.rotation.x=-Math.PI/2;
  const wall=new T.Mesh(new T.BoxGeometry(6,2.66,.165),new T.MeshStandardMaterial({color:0x465055}));
  wall.position.set(0,1.33,1.43);
  const light=new T.DirectionalLight(0xffe3bc,2.45),edge=new T.DirectionalLight(0xb9d6fb,2.34);
  light.position.set(-3,5,3);edge.position.set(3,3,-3);
  const shared=new T.Sprite(new T.SpriteMaterial({transparent:true,opacity:0}));
  scene.background=new T.Color(0x1c282e);
  scene.add(ground,wall,light,edge,shared,new T.HemisphereLight(0xd7ebf6,0xad9684,1.42));
  cameraAt(0,1.44,3.85,0,.9,0);r.render(scene,camera);
  const base={...r.info.memory},models=L.models(scene,camera,nav.sight,nav);
  const kinds=['springer','faenger','blaeh','koloss','trauernde'];
  function foe(id,kind='common',patch={}){
    return {id,kind,x:0,z:0,y:0,yaw:Math.PI,hp:100,speed:0,variant:id%16,action:'idle',rage:1,...patch};
  }
  function reset(covered=false){
    status.open[0]=!covered;wall.visible=covered;
    state.time+=1.2;state.events=[];state.projectiles=[];state.items=[];state.enemies=[];
    state.heroes=source.map(q=>({...q,x:0,z:8,y:0,yaw:Math.PI}));
    Object.assign(state.heroes[0],{z:3.85,yaw:0});
    models.update(state,0,0);
    cameraAt(0,1.44,3.85,0,.9,0);
  }
  function frame(n=5,who=0){
    for(let i=0;i<n;i++)models.update(state,who,.061);
    r.render(scene,camera);
    const labels=[];
    scene.traverseVisible(o=>{if(o.name.startsWith('Status '))labels.push(o.name.slice(7));});
    return {labels,poses:inspect(scene),mem:{...r.info.memory},gl:r.getContext().getError()};
  }
  let seq=0;
  window.rescue=(mode,covered)=>{
    reset(covered);
    const q=state.heroes[1],helper=state.heroes[2];
    Object.assign(q,{x:-.48,z:0,weapon:'pistol',hp:14});
    if(mode==='springer'||mode==='faenger'){
      const spring=mode==='springer';
      q.pinned=70;
      state.enemies=[foe(70,mode,{victim:1,action:'grab',x:spring?.088:1.64,z:0,yaw:-Math.PI/2})];
    }
    if(mode==='aufhelfen'||mode==='gefallen'){
      Object.assign(q,{down:true,bleed:98});
      if(mode==='aufhelfen')Object.assign(helper,{x:.394,z:.025,aidTarget:1,progress:.48,useKind:'revive'});
    }
    if(mode==='befreit'||mode==='aufgestanden'){
      state.events.push({kind:mode==='befreit'?'release':'revive',id:++seq,who:1,helper:2,time:state.time-.16});
    }
    const result=frame();
    if(state.events.length){
      models.skipEvents(state);
      result.afterSkip=frame().labels;
    }
    return result;
  };
  const types={common:1.8,springer:1.55,faenger:1.98,blaeh:1.95,koloss:2.55,trauernde:1.7};
  const shot=(kind,zone)=>{
    const match=L.game({seed:418,humans:[0,1,2,3],carry:[{primary:'mini'}]});
    const s=match.state,p=s.heroes[0],e=s.enemies[0];
    s.enemies=[e];s.items=[];s.projectiles=[];
    Object.assign(p,{x:0,y:0,z:0});
    Object.assign(e,{kind,x:0,y:0,z:-4,yaw:Math.PI,rage:1,hp:58,speed:3.15});
    const scale=types[kind]/1.8,bulk=kind==='blaeh'?1.58:kind==='koloss'?1.44:1;
    const x=({head:0,arm:.285,leg:.115,body:0})[zone]*scale*bulk;
    const y=({head:1.64,arm:1.145,leg:.465,body:1.14})[zone]*scale;
    const yaw=Math.atan2(x,4),pitch=Math.atan2(y-p.eye,Math.hypot(4,x));
    match.step(1/60,{0:{yaw,pitch,fire:true}});
    const hit=s.events.find(e=>e.kind==='blood');
    reset();
    const actor=foe(72,kind,{variant:1});state.enemies=[actor];
    frame();
    const m=scene.getObjectByName('Figur '+(kind==='common'?'common1':kind));
    const ray=new T.Raycaster(new T.Vector3(0,p.eye,4),new T.Vector3(x,y-p.eye,-4).normalize());
    const hits=ray.intersectObject(m,false);
    const joint=hits.length?m.skeleton.bones[m.geometry.attributes.skinIndex.getX(hits[0].face.a)].name:null;
    const head=m.skeleton.bones.find(b=>b.name==='head').getWorldPosition(new T.Vector3());
    return {kind,zone,joint,hit:hit?.zone,side:e.hitSide,impulse:e.impactYaw,power:e.impactPower,
      speed:e.deathSpeed,head:head.toArray(),expectedHead:1.64*scale};
  };
  window.hits=()=>Object.keys(types).flatMap(k=>zones.map(z=>shot(k,z)));
  window.compare=(mode,value)=>{
    reset();
    if(mode==='spezial'){
      state.enemies=kinds.map((k,i)=>foe(16+i,k,{x:(i-2)*1.23,speed:value?2.7:0,attack:value?.23:0,rage:value?1:0}));
      cameraAt(0,1.56,4.96,0,1.14,0);
    }else if(mode==='gang'||mode==='treffer'){
      state.enemies=zones.map((zone,i)=>foe(16+i,'common',{hitZone:zone,hit:mode==='treffer'?.14:0,speed:mode==='gang'?3.7:0,
        action:'hunt',x:(i-1.5)*1.15,hitSide:-1,impactYaw:.26,impactPower:.9}));
    }else{
      state.enemies=[foe(55,'common',{dead:true,death:1.25,impactYaw:0,impactPower:.53,hitZone:'leg',deathSpeed:0,...value})];
    }
    return frame();
  };
  window.stress=()=>{
    const snapshots=[];
    for(let pass=0;pass<5;pass++){
      reset();state.enemies=[];frame(1);
      for(let i=0;i<5;i++){
        state.heroes.slice(1).forEach((a,j)=>Object.assign(a,{x:j-1,z:-4,weapon:['pistol','pump','m16','mini','uzi'][i]}));
        state.enemies=Array.from({length:24},(_,j)=>foe(100+j,j%6?kinds[(i+j)%5]:'common',
          {variant:(j+i)%16,x:(j%8-3.5)*.91,z:-Math.floor(j/8)-.4,speed:2.7}));
        frame(1);
      }
      snapshots.push({...r.info.memory});
    }
    const calls=r.info.render.calls;
    const start=performance.now();
    for(let i=0;i<240;i++){state.time+=1/60;models.update(state,0,1/60);}
    const ms=(performance.now()-start)/240;
    models.setVisible(false);
    const hidden=frame(1).poses.length;
    models.setVisible(true);
    const visible=frame(1).poses.length;
    models.dispose();r.render(scene,camera);
    return {base,snapshots,ms,calls,hidden,visible,after:{...r.info.memory},gl:r.getContext().getError()};
  };
}"""


def vector(pose):
    joints = pose['joints']
    x,z = (joints['head'][i]-joints['hips'][i] for i in [0,2])
    return x/math.hypot(x,z),z/math.hypot(x,z)


def dot(a,b):
    return sum(x*y for x,y in zip(a,b))


def posture(page):
    poses={}
    for mode in ['treppe','wand']:
        result=page.evaluate('v=>surface(v)', mode)
        page.screenshot(path=OUT/(mode+'.png'))
        check=result['checks']
        assert all(j['free'] and j['height']>-.01 for j in check.values()), result
        assert .06<check['head']['height']<.24 and .07<check['hips']['height']<.29, result
        poses[mode]=result
    return poses


def verify_hits(page):
    active=page.evaluate('hits()')
    joints={'head':['head'], 'body':['chest'], 'arm':['upper1','fore1'], 'leg':['thigh1','calf1']}
    assert len(active)==24
    for sample in active:
        zone=sample['zone']
        expected=['belly'] if sample['kind']=='blaeh' and zone=='body' else joints[zone]
        assert sample['hit']==zone and sample['joint'] in expected, sample
        assert sample['side']==(-1 if zone in ['leg','arm'] else 0), sample
        assert math.isfinite(sample['impulse']) and 0<sample['power']<=1, sample
        assert sample.get('speed')==3.15, sample
        assert abs(sample['head'][1]-sample['expectedHead'])<.1, sample
    return active


def poses(page):
    data={}
    for k in ['gang','treffer','spezial','angriff']:
        result=page.evaluate("k=>compare(k==='angriff'?'spezial':k,k==='angriff')", k)
        page.screenshot(path=OUT/(k+'.png'))
        assert not result['gl'] and len(result['poses'])==(5 if k in ['spezial','angriff'] else 4)
        data[k]=result
    assert len({round(p['joints']['foot1'][2],2) for p in data['gang']['poses']})>=3
    assert abs(data['spezial']['poses'][-1]['joints']['head'][1]-.91)<.115
    assert data['angriff']['poses'][-1]['joints']['head'][1]>1.35
    for k, expected in [('springer','trapped'),('faenger','trapped'),('befreit','released'),
                        ('gefallen','down'),('aufhelfen','aid'),('aufgestanden','revived')]:
        for covered in [False,True]:
            result=page.evaluate('a=>rescue(...a)',[k,covered])
            name=k+('-verdeckt' if covered else '')
            assert result['labels']==[expected] and not result['gl'], (name,result)
            assert result.get('afterSkip',[])==[]
            if k=='springer':
                m=next(p for p in result['poses'] if p['kind']=='springer')
                assert abs(m['joints']['head'][1]-1.64*1.22/1.8)<.12, m
            page.screenshot(path=OUT/(name+'.png'))
            data[name]=result
    return data


def fall_directions(page):
    configs=[
        {'deathSpeed':0}, {'deathSpeed':4.9},
        {'hitZone':'body','impactYaw':-1.55}, {'hitZone':'body','impactYaw':1.55},
        {'hitZone':'arm','hitSide':-1}, {'hitZone':'arm','hitSide':1}
    ]
    directions=[vector(page.evaluate("q=>compare('impuls',q).poses[0]",cfg)) for cfg in configs]
    for i in [0,2,4]:
        assert dot(directions[i],directions[i+1])<.65, (i,directions)
    return [{'settings':cfg,'axis':a} for cfg,a in zip(configs,directions)]


errors = []
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    proof={'chrome':browser.version}
    if BEFORE:
        page=initialise(browser,BEFORE)
        proof['vorher']=street(page,'vorher')
        page.close()
    page=initialise(browser,ROOT)
    proof['flaechen']=posture(page)
    proof['nachher']=street(page,'nachher')
    axes=[vector(p) for p in proof['nachher']['boden']['poses']]
    assert any(dot(axes[0],other)<0 for other in axes[1:]), axes
    if BEFORE:
        old=[vector(p) for p in proof['vorher']['boden']['poses']]
        print('Kleinste Übereinstimmung der Sturzrichtungen vorher/nachher',
              round(min(dot(old[0],d) for d in old[1:]),3),round(min(dot(axes[0],d) for d in axes[1:]),3))
    page.evaluate(LAB)
    proof['treffer']=verify_hits(page)
    proof['bilder']=poses(page)
    proof['richtungen']=fall_directions(page)
    stress=proof['last']=page.evaluate('stress()')
    assert stress['after']==stress['base'] and not stress['gl'], stress
    assert stress['hidden']==0 and stress['visible']==27,stress
    assert all(m==stress['snapshots'][0] for m in stress['snapshots']),stress
    assert not errors, errors
    (OUT/'figuren.json').write_text(json.dumps(proof,indent=2,ensure_ascii=False),encoding='utf-8')
    print('24 Treffer, fünf Spezialgegner, verdeckte und sichtbare Rettung, Treppe, Wand und fünf Modellwechsel bestanden.')
    print('Nur CPU-Zeit der Modellaktualisierung für 27 Figuren pro Schritt', round(stress['ms'],3),'ms. Speicher danach',stress['after'])
    browser.close()
