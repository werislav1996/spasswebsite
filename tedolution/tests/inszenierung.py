"""Reproduzierbare Spielaufnahmen im Entwicklungsmodus, über lokale Antworten ohne Server."""
import argparse
import json
import mimetypes
from pathlib import Path
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('output',type=Path)
parser.add_argument('--site',type=Path,default=Path(__file__).resolve().parents[2])
parser.add_argument('--only',choices=('guns','boss','contact','archive','army','touch','check','bastion','motion','all'),default='all')
parser.add_argument('--width',type=int,default=1366)
parser.add_argument('--height',type=int,default=768)
args=parser.parse_args()
dest=args.output
dest.mkdir(exist_ok=True,parents=True)
site=args.site.resolve()
errors=[]
metrics={}
def serve(route):
    url=urlparse(route.request.url)
    rel=unquote(url.path).lstrip('/')
    if rel.endswith('/'):rel+='index.html'
    f=(site/rel).resolve()
    if url.netloc!='localhost' or not f.is_relative_to(site) or not f.is_file():
        errors.append(rel)
        return route.fulfill(status=404)
    route.fulfill(path=f,content_type='application/javascript' if f.suffix=='.js' else mimetypes.guess_type(rel)[0] or 'application/octet-stream')

def measure_bastion(s):
    s.goto("http://localhost/tedolution/?dev")
    s.wait_for_function('!!window.ted && !!document.getElementById("dgo")')
    s.evaluate("""()=>{ted.stats=false;ted.god=true;ted.jump(5,2);ted.skip();ted.equip(6);
    const u=ted.sim.player;ted.sim.space.place(u,.11,-45);
    ted.control.yaw=0;ted.control.pitch=-.08;
    const read=ted.control.read;
    ted.control.read=(...a)=>({...read(...a),fire:ted.sim.time%6<3,aim:false,assist:true})}""")
    s.wait_for_function("ted.sim.time>1.6")
    s.screenshot(path=dest/'start.jpg',quality=94)
    result=s.evaluate("""async()=>{
      const gl=ted.engine.renderer.getContext();
      let t=await new Promise(requestAnimationFrame);const end=t+60000,start=ted.sim.time,rows=[],teams=new Set();
      while(t<end){
       const x=await new Promise(requestAnimationFrame);
       if(ted.mode!=='play')throw Error(ted.mode);
       const {render,memory}=ted.engine.renderer.info;
       const enemies=ted.sim.units.filter(u=>u.spec&&!u.dead);
       for(const u of enemies)teams.add(u.team);
       rows.push([x-t,render.calls,render.triangles,ted.engine.scale,enemies.length,performance.memory?.usedJSHeapSize,memory.geometries,memory.textures,ted.sim.time-start,ted.mission.index]);
       t=x;
      }
      return {renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),teams:[...teams],rows};
    }""")
    (dest/'frames.json').write_text(json.dumps(result),encoding='utf-8')
    s.screenshot(path=dest/'ende.jpg',quality=94)

    rows=result.pop('rows')
    print(result,errors)
    print('Frames',len(rows),'FPS',len(rows)*1000/sum(f[0] for f in rows),'p95 ms',sorted(f[0] for f in rows)[int(.95*len(rows))],'letztes Bild',rows[-1])
    print('Min/max',[(min(c),max(c)) for c in zip(*rows) if None not in c])
    assert not errors and len(result['teams'])==3 and sum(f[0] for f in rows)>=60000


with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    s=b.new_page(viewport={'width':args.width,'height':args.height}, has_touch=args.only=='touch',is_mobile=args.only=='touch')
    s.route('**/*',serve)
    s.on('pageerror',lambda e:errors.append(str(e)))
    s.on('console',lambda m:errors.append(m.text[:170]) if m.type=='error' else None)
    if args.only=='bastion':
        measure_bastion(s)
        b.close()
        raise SystemExit(0)
    s.add_init_script("""{
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>{if(fn.name==='tick'){window.clockStep=fn;return 0}return raf(fn)};
      let seed=174;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    }""")
    s.goto('http://localhost/tedolution/?dev')
    s.wait_for_function("window.ted && window.clockStep && document.getElementById('dgo')",timeout=60000)
    ev=s.evaluate
    ev("""()=>{
      ted.stats=false;ted.god=true;let ms=100;
      window.keys={};
      ted.control.read=()=>({mx:0,mz:0,yaw:ted.control.yaw,pitch:ted.control.pitch,slot:-1,assist:true,...keys});
      const renderer=ted.engine.renderer,render=renderer.render.bind(renderer);
      // Advance the full simulation, model poses and camera. Only the last frame needs rasterisation.
      let present=true;
      renderer.render=(scene,camera)=>{if(present)return render(scene,camera);
        scene.updateMatrixWorld();camera.updateMatrixWorld()};
      window.step=(n=1)=>{for(let i=0;i<n;i++){present=i===n-1;ms+=1000/60;clockStep(ms)}};
      window.run=(id=0,side=1,c=1)=>{
        ted.launch(c);ted.skip();ted.equip(id);
        ted.control.yaw=0;ted.control.pitch=-.068;ted.control.shoulder=side;
        keys={aim:id<12};step(32);
      };
      window.boss=(c,i)=>{keys={};ted.control.shoulder=1;ted.jump(c,i);step(1);if(ted.mode!=='film')throw Error('Auftritt fehlt')};
      window.probe=()=>{
        const a=ted.sim?.player, e=ted.engine, m=e.cast.get(a);
        const p=m?.userData.muzzle?.getWorldPosition(new THREE.Vector3());
        const v=p?.clone().project(e.camera);
        const f=ted.mission?.boss, model=e.cast.get(f);
        return {mode:ted.mode,cam:e.camera.position.toArray(),fov:e.camera.fov,gun:a?.weapon??e.model?.userData.last,visible:m?.visible,
          ammo:a?.ammo,tip:p?.toArray(),ndc:v?.toArray(),side:ted.control.shoulder,clearance:a?.clearance,
          boss:f?.kind,stage:f?.entrance,at:model?.position.toArray(),frame:e.renderer.info.render.triangles};
      };
      step(2)
    }""")
    def shot(name,frames=0):
        if frames:ev("n=>step(n)",frames)
        metrics[name]=ev("probe()")
        s.screenshot(path=dest/(name+'.jpg'),quality=94)
        print(name,metrics[name].get('mode'),[round(x,3) for x in (metrics[name].get('ndc') or [])][:2],flush=True)
    if args.only=='motion':
        # Draw at 60 Hz and keep one image per 1/30 s, captured directly after WebGL rendering.
        import base64
        for weapon,count in [(0,16),(6,36),(13,30)]:
            ev("""w=>{run(w);if(w===13){const a=ted.sim.spawn(3,.54,-2.45);a.stun=3;keys={melee:true}}else keys.fire=true}""",weapon)
            for frame in range(count):
                image=ev("""q=>{const [w,n]=q;
                  if(w===6&&n===24||w===0&&n===1)keys.fire=false;
                  step(n===0?1:2);
                  return ted.engine.renderer.domElement.toDataURL('image/jpeg',.87).split(',')[1]}""",[weapon,frame])
                (dest/f'motion-{weapon}-{frame}.jpg').write_bytes(base64.b64decode(image))
            print('Bewegungsfolge',weapon,count)
    if args.only in ('all','guns','touch'):
        ev("run()")
        shot('judicator')
        ev("keys.fire=true")
        shot('schuss',2)
        ev("run(0,-1)")
        shot('links')
        ev("run(6);keys.fire=true")
        shot('bastion',36)
        ev("run(13);ted.sim.spawn(3,.65,-2.5);keys={melee:true}")
        shot('hammer',14)
        shot('schlag',14)
        if args.only!='touch':
            ev("run(0);keys={};step(20)")
            shot('gehen')
            for i in [0,6,13]:
                ev("i=>{ted.inspect('ted');ted.equip(i);ted.engine.angle=-.72;step(32)}",i)
                shot('profil-'+str(i))
    if args.only in ('all','boss'):
        for c,i,who in [(2,4,'gromm'),(3,3,'vorax'),(6,4,'malachor')]:
            ev("q=>boss(...q)",[c,i])
            for j,n in enumerate([49,66,91,51]):
                shot(who+'-'+str(j),n)
            shot(who+'-kampf',17)
            assert ev("ted.mode==='play' && ted.mission.boss && !Number.isFinite(ted.mission.boss.entrance)")
            ev("q=>{boss(...q);step(50);ted.skip();step(18)}",[c,i])
            assert ev("ted.mode==='play' && ted.mission.boss && !Number.isFinite(ted.mission.boss.entrance)")
    if args.only in ('all','army'):
        for c,i,name in [(1,2,'treppe'),(2,2,'panzerzug'),(4,5,'resonanz'),(5,2,'bastion-front')]:
            ev("q=>{keys={};ted.jump(...q);step(38)}",[c,i])
            shot(name)
        for k in [0,3,7,13,15,22,23]:
            ev("""k=>{run(0); const t=ted.sim.spawn(k,1.12,-6);t.stun=4;window.victim=t;keys.aim=false;step(15)}""",k)
            shot('klasse-'+str(k))
    if args.only in ('all','archive'):
        for kind in range(27):
            ev("k=>{ted.inspect(k);ted.engine.angle=.4;step(10)}",kind)
            shot('gegner-'+str(kind))
        for i in range(18):
            ev("i=>{ted.inspect('ted');ted.equip(i);ted.engine.angle=-1.61;step(33)}",i)
            shot('waffe-'+str(i))
            assert metrics['waffe-'+str(i)]['gun']==i
    if args.only in ('all','contact'):
        for k in [0,3,19,15]:
            ev("k=>{run();const a=ted.sim.spawn(k,1,-5);a.stun=4;a.yaw=Math.PI;ted.control.pitch=k===0?-.16:-.067;step(12);keys.fire=true}",k)
            shot('treffer-'+str(k),2)
        ev("""()=>{
         run();const p=ted.sim.player;const box=ted.engine.world.obstacles.find(o=>!o.overhead&&o.h>2.3&&o.w>3.5&&o.z< -8&&o.z> -80&&Math.abs(o.x)<14);
         ted.sim.space.place(p,box.x,box.z+box.d*.5+.78);step(24)
        }""")
        shot('deckung')
        assert ev('ted.sim.player.clearance<1')
    if args.only in ('all','check'):
        s.mouse.click(12,12)
        ev("""()=>{
          window.arenas=[];
          for(const c of [1,3,6]){
            ted.launch(c,null,5);ted.skip();step(6);
            if(!ted.mission.boss||ted.mission.wave!==5)throw Error('Elitewelle fehlt');
            arenas.push(ted.mission.boss.kind);
          }
          ted.jump(1,2);ted.skip();ted.equip(0);
          keys={aim:true};step(35)
        }""")
        shot('treppe-zielen')
        assert metrics['treppe-zielen']['visible']
        ev("""()=>{run();ted.data.options.shake=0;keys.fire=true;step(2);
          for(let w=0;w<18;w++)ted.sfx(w<12?'shot':'contact',w);
          for(const type of ['impact','hit','step','parry','armor','break','warn'])ted.sfx(type,0);
        }""")
        shot('ruhig')
        assert ev("""()=>{const r=ted.engine.reticle;
          return ted.audio.state==='running' && Math.abs(r.x-50)<.01&&Math.abs(r.y-50)<.01&&ted.sim.player.ammo===29}""")
        print('Elitewellen, Schallereignisse, ruhiges Fadenkreuz, Wand im Rücken OK',ev('arenas'))
    (dest/('messwerte-'+args.only+'.json')).write_text(json.dumps(metrics,indent=2),encoding='utf-8')
    b.close()
    print('Fehler',errors)
    assert not errors
