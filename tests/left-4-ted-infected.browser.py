"""B3 · Vergleich desselben Spielzustands mit einer optionalen früheren Projektkopie.
Chrome und Playwright. Der erste Pfad ist die Bildausgabe, der zweite der alte Stand.
Mit --clips zeichnet OpenCV zusätzlich WebM-Dateien aus den echten Canvas-Bildern auf.
"""
import base64
import json
import math
import os
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ARGS = [a for a in sys.argv[1:] if a != '--clips']
OUT = Path(ARGS[0] if ARGS else os.environ.get('L4_SHOTS', Path(tempfile.gettempdir())/'left-4-ted-infected'))
BEFORE = Path(ARGS[1]) if len(ARGS) > 1 else None
SCRIPTS = ('portraits','world','nav','sim','models-geometry','models-actors','models-arms','models')

SETUP = r"""() => {
  const T=THREE,L=L4,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  r.setSize(880,496);
  document.body.style.margin=0;document.body.append(r.domElement);
  const camera=new T.PerspectiveCamera(44,880/496,.035,42),scene=new T.Scene();
  const rig={blocks:[{x:0,z:1.6,w:12,d:.14,h:2.61}],floor:()=>0,bounds:{x1:-20,z1:-20,x2:20,z2:20}};
  const status={open:{0:true},stage:0},nav=L.nav(rig,status);
  const edge=new T.DirectionalLight(0x95e4f8,2.8),light=new T.DirectionalLight(0xffddbc,2.72);
  light.position.set(-3,4,4);edge.position.set(4,2,-2);
  const floor=new T.Mesh(new T.PlaneGeometry(48,48),new T.MeshStandardMaterial({color:0x344148}));
  floor.rotation.x=-Math.PI/2;
  const wall=new T.Mesh(new T.BoxGeometry(12,2.61,.14),new T.MeshLambertMaterial({color:0x54656b}));
  wall.position.set(0,1.305,1.6);wall.visible=false;
  const sheet=new T.MeshBasicMaterial({color:0x101312});
  scene.background=new T.Color(0x172128);
  scene.add(floor,wall,light,edge,new T.HemisphereLight(0xc9e5ff,0x9b9089,1.5));
  const models=L.models(scene,camera,nav.sight,nav),base={...r.info.memory};
  const s={time:0,heroes:[],enemies:[],items:[],events:[],projectiles:[]};
  const types=['springer','faenger','blaeh','koloss','trauernde','common'];
  function foe(id,kind,x=0,patch={}){
    return {id,kind,x,z:0,y:0,yaw:Math.PI-.41,hp:100,speed:0,variant:id%16,action:'idle',rage:1,hit:0,...patch};
  }
  let seq=0,mode='',start=0,previous=0;
  const kinds={springer:'leap',faenger:'pull',blaeh:'spray',koloss:'rock',trauernde:'lunge',common:'melee',schlag:'melee'};
  const durations={springer:.46,faenger:.67,blaeh:.48,koloss:.89,trauernde:.48,common:.265,schlag:.55};
  const begin=k=>k==='trauernde'?1.04:.36;
  const setup=(k,covered=false)=>{
    start+=5;mode=k;previous=-.04;
    s.time=start;s.events=[];s.enemies=[];
    models.skipEvents(s);models.update(s,-1,0);
    status.open[0]=!covered;wall.visible=covered;
    const shadow=k==='umrisse';
    scene.overrideMaterial=shadow?sheet:null;floor.visible=!shadow;
    scene.background.set(shadow?0xe8e9de:0x172128);
    const wide=k==='sprint'||shadow,giant=k==='koloss'||k==='schlag',drop=k==='platzen'||k==='blaeh';
    const z=wide?4.83:giant?5.12:drop?4.1:k==='springer'?3.56:3.09;
    camera.position.set(0,drop?1.92:1.42,z);camera.lookAt(0,giant?1.56:k==='springer'?1.09:.97,0);
    camera.updateMatrixWorld();
    if(shadow){
      s.enemies=[foe(8,'springer',-1.28,{yaw:Math.PI-.88}),foe(9,'faenger',1.18,{yaw:Math.PI-.88})];
    }else if(k==='sprint'){
      s.enemies=[0,1,2,3].map((v,i)=>foe(16+v,'common',(i-1.5)*1.32));
    }else s.enemies=[foe(12,k==='platzen'?'blaeh':k==='schlag'?'koloss':k)];
    if(k==='trauernde')s.enemies[0].yaw=Math.PI-.34;
    if(k==='faenger')s.enemies[0].yaw=Math.PI+.24;
  };
  function draw(t){
    const k=mode,age=t-begin(k),duration=durations[k],after=age-duration;
    s.time=start+t;
    for(const a of s.enemies){
      if(k==='umrisse'||k==='sprint')Object.assign(a,{speed:3.78,action:'hunt'});
      else if(k==='platzen'){
        if(t>.45)Object.assign(a,{dead:true,death:t-.45,hitZone:'body',impactYaw:0,impactPower:1,action:'dead'});
      }else{
        const attack=Math.max(0,(k==='trauernde'?.68:.42)-after);
        const active=age>=0&&after<0;
        Object.assign(a,{action:active?'wind':after>=0&&attack>0?'attack':'idle',
          attackKind:age>=0&&attack>0?kinds[k]:null,attack:after>=0?attack:0,wind:active?-after:0,
          windAt:start+begin(k),windDuration:duration});
        if(k==='common'){
          if(t<.13)Object.assign(a,{action:'hit'});
          if(t>=.13&&age<0)Object.assign(a,{action:'hunt',speed:3.8,yaw:Math.PI-.07});
          if(after>=0&&attack>0&&!s.events.length){
            s.events.push({kind:'strike',id:++seq,enemy:'common',who:a.id,time:s.time,landed:false});
          }
          if(after>=.42&&after<.91)Object.assign(a,{action:'climb',speed:1.2,climb:(after-.42)/.49,y:.61*Math.sin(Math.PI*(after-.42)/.49)});
          else if(after>=.91)Object.assign(a,{action:'stun',slow:1,hitZone:'leg',hit:Math.max(0,1.2-after),climb:0,y:0});
          if(after>1.12)Object.assign(a,{action:'dead',dead:true,death:after-1.12,impactYaw:0,impactPower:.86});
        }
        if(k==='trauernde'){
          a.rage=Math.min(1,t/.58);a.rageAt=a.rage<1?null:start+.58;
          if(a.rage>=1&&age<0){a.speed=6;a.action='hunt';}else a.speed=0;
        }
        if(k==='springer'&&after>=0&&after<.55){
          a.action='leap';a.leap=after/.55;a.y=.64*Math.sin(a.leap*Math.PI);
        }else if(k==='springer'){a.leap=a.y=0;}
        if(k==='faenger'&&after>.04&&after<1.02){a.action='grab';a.victim=0;}
        else a.victim=null;
      }
    }
    if(!s.events.length&&(k==='blaeh'&&after>=0||k==='platzen'&&t>.45)){
      const death=k==='platzen';
      s.events.push({kind:'burst',id:++seq,who:12,time:start+(death?.45:begin(k)+duration),
        x:0,y:0,z:0,radius:death?4.3:5.5,mode:death?'death':'spray'});
    }
    const dt=Math.min(.065,Math.max(0,t-previous));previous=t;
    models.update(s,-1,dt);
    const shadows=scene.getObjectByName('shadows');
    if(k==='umrisse')shadows.visible=false;
    r.render(scene,camera);
  }
  function measure(){
    const result={};
    scene.traverseVisible(o=>{
      if(!o.name.startsWith('Figur '))return;
      const bones={};
      for(const b of o.skeleton.bones)bones[b.name]={p:b.getWorldPosition(new T.Vector3()).toArray(),r:b.rotation.toArray().slice(0,3),s:b.scale.toArray()};
      const hand=o.skeleton.bones.find(b=>b.name==='fore1');
      if(o.name==='Figur trauernde')bones.fore1.hand=hand.localToWorld(new T.Vector3(0,-.402,0)).toArray();
      result[o.name.slice(6)]=bones;
    });
    return result;
  }
  window.pose=(k,t,covered=false)=>{
    setup(k,covered);
    for(let n=0;n<t;n+=1/30)draw(n);
    draw(t);
    return measure();
  };
  window.videoFrame=(k,i)=>{
    if(i===0)setup(k);
    draw(i/25);
    return r.domElement.toDataURL('image/jpeg',.97).split(',')[1];
  };
  window.fixture={models,scene,s,r,setup,draw,measure,types,foe,nav,status,camera};
}"""

STILLS = {'umrisse':('umrisse',.39), 'sprung':('springer',.794), 'zug':('faenger',1.18),
          'ansatz':('blaeh',.765), 'spruehen':('blaeh',1.014), 'platzen':('platzen',.658),
          'ruhe':('trauernde',.048), 'ausfall':('trauernde',1.467), 'wurf':('koloss',1.114),
          'schlag':('schlag',.837), 'sprint':('sprint',.46)}


def start(browser,root):
    page=browser.new_page(viewport={'width':880,'height':496})
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda msg:errors.append(msg.text[:500]) if msg.type=='error' else None)
    page.add_script_tag(path=root/'assets/cast/three.min.js')
    for name in SCRIPTS:
        page.add_script_tag(path=root/'left-4-ted'/(name+'.js'))
    page.evaluate(SETUP)
    return page


def stills(page,folder):
    dst=OUT/folder
    dst.mkdir(parents=True,exist_ok=True)
    proof={}
    for name,(k,t) in STILLS.items():
        proof[name]=page.evaluate('a=>pose(...a)',[k,t])
        assert proof[name] and not errors,(name,errors)
        page.screenshot(path=dst/(name+'.png'))
    return proof

RAYS = r"""() => {
  const {models,s,setup,scene,r,camera,foe}=fixture,T=THREE;
  const samples=[
    ['springer','leap',.46],['springer','grab'],['faenger','pull',.67],
    ['blaeh','spray',.48],['koloss','rock',.89],['koloss','melee',.55],
    ['trauernde','sit'],['trauernde','lunge',.48],['common','melee',.265]
  ];
  const rows=[];
  for(const [kind,action,duration=0] of samples){
    setup(kind);
    const time=5;
    const patch={variant:1,yaw:Math.PI,rage:action==='sit'?0:1,
      action:duration?'wind':action==='grab'?'grab':'idle',attackKind:duration?action:null,
      victim:action==='grab'?0:null,wind:duration?.001:0,windDuration:duration,windAt:time-duration+.001};
    const a=foe(72,kind,0,patch);
    s.time=time;s.events=[];s.enemies=[a];models.update(s,-1,0);r.render(scene,camera);
    const model=scene.getObjectByName('Figur '+(kind==='common'?'common1':kind));
    const shape=L4.bodyPose(a,time),scale=shape.height/1.8,bulk=kind==='blaeh'?1.58:kind==='koloss'?1.44:1;
    const centre=model.skeleton.bones.find(b=>b.name==='head').getWorldPosition(new T.Vector3()).toArray();
    for(const gun of ['mini','pistol'])for(const zone of ['head','body','arm','leg']){
      const match=L4.game({seed:418,humans:[0,1,2,3],carry:[{primary:'mini'}]});
      const state=match.state,p=state.heroes[0],e=state.enemies[0];
      state.time=time-1/60;state.enemies=[e];state.items=[];state.projectiles=[];
      Object.assign(p,{x:0,y:0,z:0});
      if(gun==='pistol')Object.assign(p,{slot:2,mag:p.side,weapon:gun});Object.assign(e,patch,{kind,x:0,y:0,z:-4,hp:58,speed:0});
      const special=kind==='springer'||action==='lunge';
      const x=special?(zone==='arm'?(kind==='springer'?.255:.26):zone==='leg'?(kind==='springer'?.135:.115):0):
        ({head:0,body:0,arm:.285,leg:.115})[zone]*scale*bulk;
      // Beim weiten Ausholen den Oberarm und den Oberschenkel wählen.
      const high=zone==='arm'&&['melee','spray','lunge'].includes(action)||
        zone==='leg'&&(action==='lunge'||kind==='koloss'&&action==='melee');
      const y=({head:1.64,body:1.14,arm:1.145,leg:.465})[zone]*scale+(high?.11:0);
      const d=4-shape.lean*(zone==='head'?1:zone==='leg'?0:.6);
      const yaw=Math.atan2(x,d),pitch=Math.atan2(y-p.eye,Math.hypot(d,x));
      match.step(1/60,{0:{yaw,pitch,fire:true}});
      const hit=state.events.find(e=>e.kind==='blood');
      const shot=state.events.find(e=>e.kind==='shot');
      if(!hit||shot?.weapon!==gun)throw new Error(JSON.stringify({gun,kind,action,zone,hit,shot}));
      // Rekonstruierte Schussbahn einschliesslich der tatsächlichen Streuung.
      const ray=new T.Raycaster(new T.Vector3(0,p.eye,4),new T.Vector3(hit.x,hit.y-p.eye,hit.z).normalize());
      const hits=ray.intersectObject(model,false);
      const joint=hits.length?model.skeleton.bones[model.geometry.attributes.skinIndex.getX(hits[0].face.a)].name:null;
      rows.push({kind,action,gun,zone,joint,hit:hit?.zone,centre,expected:[0,1.64*scale,shape.lean],x,y,d});
    }
  }
  return rows;
}"""

EFFECTS = r"""() => {
  const {scene,models,s,r,camera,setup,draw,status,foe}=fixture,T=THREE;
  const pools=['spray','droplets','splatters'];
  function sample(){
    const out={max:0,front:-10,ground:0,angle:[],counts:[],axis:1e6};
    const matrix=new T.Matrix4(),p=new T.Vector3(),forward=new T.Vector3();
    camera.getWorldDirection(forward);
    for(const name of pools){
      const cloud=scene.getObjectByName(name);
      out.counts.push(cloud.count);
      for(let i=0;i<cloud.count;i++){
        cloud.getMatrixAt(i,matrix);
        p.setFromMatrixPosition(matrix);
        out.max=Math.max(out.max,Math.hypot(p.x,p.z));
        out.front=Math.max(out.front,p.z);
        if(name==='splatters'){
          out.ground=Math.max(out.ground,Math.abs(p.y));
          out.angle.push(Math.floor((Math.atan2(p.z,p.x)+Math.PI)*4/Math.PI));
        }else{
          p.sub(camera.position);
          const view=p.dot(forward);
          out.axis=Math.min(out.axis,Math.sqrt(Math.max(0,p.lengthSq()-view**2))/Math.max(.001,view));
        }
      }
    }
    out.angle=[...new Set(out.angle)];
    return out;
  }
  const checks=[];
  for(const mode of ['blaeh','platzen'])for(const covered of [false,true]){
    setup(mode,covered);
    const at=mode==='blaeh'?.84:.45;
    draw(at+.154);const air=sample();
    draw(at+.53);const ground=sample();
    models.skipEvents(s);models.update(s,-1,.04);const skip=sample();
    checks.push({mode,covered,air,ground,skip});
  }
  setup('blaeh');
  for(let i=0;i<13;i++)s.events.push({kind:'burst',who:12,id:1000+i,time:s.time-.15,
    x:0,y:0,z:0,radius:5.5,mode:'spray'});
  models.update(s,-1,0,false);const overload=sample();
  models.update(s,-1,0,false);const paused=sample();
  s.time+=1.25;models.update(s,-1,.06);const expired=sample();
  setup('koloss');draw(.85);
  const rock=scene.getObjectByName('Wurfstein'),before=rock.visible;
  Object.assign(s.enemies[0],{action:'stun',attackKind:null,wind:0,windDuration:0,windAt:0});
  models.update(s,-1,.04);const cancel=rock.visible;
  draw(.94);Object.assign(s.enemies[0],{dead:true,death:.02,wind:0,attackKind:null});
  models.update(s,-1,.04);const death=rock.visible;
  setup('sprint');
  s.enemies=Array.from({length:16},(_,i)=>foe(i+80,'common',(i%4-1.5)*.76,
    {variant:i,z:-Math.floor(i/4),speed:3.95,action:'hunt'}));
  draw(.36);draw(.495);
  const variants=[],feet=[];
  scene.traverseVisible(o=>{
    if(!o.name.startsWith('Figur common'))return;
    variants.push(o.name);
    feet.push(o.skeleton.bones.find(b=>b.name==='foot1').getWorldPosition(new T.Vector3()).z-o.position.z);
  });
  function reaction(landed){
    setup('common');
    const a=s.enemies[0];
    a.attack=.25;a.action='attack';a.attackKind='melee';a.speed=0;
    s.time=22;
    s.events=[{id:10000,kind:'strike',landed,who:a.id,time:s.time-.17}];
    models.update(s,-1,.06);return fixture.measure().common12;
  }
  const missed=reaction(false),hit=reaction(true);
  const gl=r.getContext().getError();
  return {checks,overload,paused,expired,rock:{before,cancel,death},gl,
    variants:new Set(variants).size,footPhases:new Set(feet.map(f=>f.toFixed(3))).size,
    missTwist:Math.abs(missed.chest.r[1]-hit.chest.r[1])};
}"""

TIMELINE = r"""() => {
  const {setup,draw,measure}=fixture,t=L4.attackTimes;
  const table={springer:t.leap,faenger:t.pull,blaeh:t.spray,koloss:t.rock,schlag:t.smash,trauernde:t.lunge,common:t.melee};
  const report={};
  const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  for(const [name,seconds] of Object.entries(table)){
    setup(name);
    const at=name==='trauernde'?1.04:.36;
    function frame(t){
      draw(t);
      return Object.values(measure())[0];
    }
    const idle=frame(at-.0001),first=frame(at),wind=frame(at+seconds-.005);
    const reach=frame(at+seconds+.098),rest=frame(at+seconds+.82);
    const change=(a,b)=>Math.max(...Object.keys(a).map(k=>distance(a[k].r,b[k].r)+distance(a[k].p,b[k].p)));
    report[name]={seconds,firstFrame:change(idle,first),wind:change(idle,wind),
      release:change(wind,reach),recover:change(reach,rest),
      lower:idle.head.p[1]-wind.head.p[1],weight:wind.hips.p[0]-idle.hips.p[0]};
  }
  setup('blaeh');
  function wet(name,t){draw(t);return measure().blaeh[name];}
  const pre=wet('belly',.01),pressure=wet('belly',.82),fold=wet('chest',.938);
  const mouth=wet('jaw',.949),recovery=wet('belly',1.41);
  setup('platzen');
  const blast=wet('belly',.502),spent=wet('belly',.92);
  setup('trauernde');draw(.021);
  const seated=measure().trauernde;
  draw(.31);const looks=measure().trauernde;
  draw(.56);const braces=measure().trauernde;
  draw(.83);const standing=measure().trauernde;
  return {report,belly:{pre,pressure,fold,mouth,recovery,blast,spent},mourning:{
    seated:seated.head.p[1],look:seated.head.r[0]-looks.head.r[0],
    brace:seated.fore1.hand[1]-braces.fore1.hand[1],standing:standing.head.p[1]}};
}"""

def clips(page):
    import cv2
    import numpy as np

    files={}
    for k in ['umrisse','springer','faenger','blaeh','platzen','koloss','schlag','trauernde','common','sprint']:
        path=OUT/'nachher'/(k+'.webm')
        writer=cv2.VideoWriter(str(path),cv2.VideoWriter_fourcc(*'VP80'),25,(880,496))
        assert writer.isOpened(),path
        length={'trauernde':61,'common':69}.get(k,56)
        try:
            for i in range(length):
                raw=base64.b64decode(page.evaluate("a=>videoFrame(...a)",[k,i]))
                frame=cv2.imdecode(np.frombuffer(raw,np.uint8),cv2.IMREAD_COLOR)
                writer.write(frame)
        finally:
            writer.release()
        reader=cv2.VideoCapture(str(path))
        n=0
        try:
            while reader.grab():
                n+=1
        finally:
            reader.release()
        assert n==length and path.stat().st_size>8000 and not errors,(k,n,errors)
        files[k]={'frames':n,'fps':25,'bytes':path.stat().st_size}
        print(k,n,'Bilder',flush=True)
    return files

def verify(page):
    hits=page.evaluate(RAYS)
    joints={'head':['head'],'body':['chest','belly'],'arm':['upper1','fore1'],'leg':['thigh1','calf1']}
    assert len(hits)==72
    for row in hits:
        assert row['hit']==row['zone'] and row['joint'] in joints[row['zone']],row
        assert math.dist(row['centre'],row['expected'])<.14,row
    timing=page.evaluate(TIMELINE)
    for name,trial in timing['report'].items():
        assert trial['firstFrame']>.03 and trial['wind']>.32 and trial['release']>.17 and trial['recover']>.12,(name,trial)
    assert timing['report']['springer']['lower']>.28 and timing['report']['trauernde']['lower']>.16,timing
    assert timing['report']['schlag']['weight']>.06 and timing['report']['koloss']['weight']<-.015,timing
    wet=timing['belly']
    assert wet['pressure']['s'][2]>1.19 and wet['mouth']['r'][0]>.94 and wet['fold']['r'][0]>.36,wet
    assert wet['blast']['s'][2]>1.28 and wet['spent']['s'][2]<.5 and wet['recovery']['s'][2]==1,wet
    w=timing['mourning']
    assert w['seated']<.99 and w['look']>.64 and w['brace']>.43 and w['standing']>1.39,w
    effects=page.evaluate(EFFECTS)
    for row in effects['checks']:
        air,ground=row['air'],row['ground']
        assert air['counts'][0]>16 and air['counts'][1]>48 and air['axis']>.021,row
        assert len(ground['angle'])==8 and ground['ground']<.035,row
        limit=5.5 if row['mode']=='blaeh' else 4.3
        assert limit-.31<ground['max']<=limit,row
        if row['covered']:
            assert max(ground['front'],air['front'])<1.53,row
        else:
            assert ground['front']>limit-.65,row
        assert row['skip']['counts']==[0,0,0],row
    assert effects['overload']==effects['paused'] and effects['expired']['counts']==[0,0,0],effects
    assert all(a<=b for a,b in zip(effects['overload']['counts'],[192,576,576]))
    assert effects['rock']=={'before':True,'cancel':False,'death':False},effects
    assert effects['variants']==16 and effects['footPhases']>=12 and effects['missTwist']>.19,effects
    assert not errors and not effects['gl'],errors
    return {'treffer':hits,'bewegung':timing,'effekte':effects}


errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    if BEFORE:
        old=start(browser,BEFORE)
        stills(old,'vorher')
        old.close()
    page=start(browser,ROOT)
    stills(page,'nachher')
    report=verify(page)
    if '--clips' in sys.argv:
        report['clips']=clips(page)
    page.evaluate('()=>{const {models,scene,r}=fixture;models.dispose();scene.clear();r.dispose()}')
    assert not errors,errors
    (OUT/'B3.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf8')
    browser.close()
    print('72 echte Schüsse, sieben Angriffsabläufe, 16 Varianten, Sprühstoss und Druckknall mit und ohne Deckung bestanden.')
