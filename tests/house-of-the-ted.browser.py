"""Native Chrome, real Three renderer and real hit detection. No external server required."""
from base64 import b64decode
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = os.getenv("HOUSE_SHOTS")


class GameServer(ThreadingHTTPServer):
    # Allow parallel script and asset requests on the loopback interface.
    request_queue_size = 64


class Files(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def handle_one_request(self):
        # Closing a Chrome tab can abort the idle HTTP/1.1 socket on Windows.
        # Once a request line arrives, propagate every handler error as before.
        self.raw_requestline = None
        try:
            super().handle_one_request()
        except (ConnectionAbortedError, ConnectionResetError):
            if self.raw_requestline is not None:
                raise
            self.close_connection = True

    def translate_path(self, path):
        # Same static tree as a project published at /spasswebsite/.
        return super().translate_path(path.removeprefix('/spasswebsite') if path.startswith('/spasswebsite/') else path)

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            # Chrome cancels outstanding catalogue thumbnails on navigation.
            pass

    def log_message(self, *args):
        pass


# Pause the cabinet's RAF only. The harness advances its normal integration step, keeping
# pointer events, layout, Gamepad polling, collision tests and all gameplay code in Chrome.
INIT = """
let rng=97;window.resetRng=()=>{rng=97};Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);
const raf = window.requestAnimationFrame;
window.requestAnimationFrame = fn => fn.name==='draw' ? 1 : raf(fn);
window.pads=[];
Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads});
window.pad=index=>({index,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))});
window.sounds=0;
const sourceStart=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(...args){window.sounds++;return sourceStart.apply(this,args)};
"""
HARNESS = """
Object.assign(window,cabinet);const V=THREE.Vector3;
window.step=(time,render=true)=>{
  while(time>1e-6){const d=Math.min(.05,time);frame(d,false);time-=d;}
  if(render)frame(0);
};
window.aimAt=(a,zone)=>{
  const order=a.zones.filter(m=>!zone||zone===m.userData.zone);
  for(const m of order){
    const target=world.curve(m.getWorldPosition(new V()).project(world.camera),true);
    const x=.5+.5*target.x,y=.5-.5*target.y;
    if(x<=0||x>=1||y<=0||y>=1)continue;
    const hit=g.intersect(x,y)?.object.userData;
    if(hit?.actor===a&&(!zone||hit.zone===zone))return {x,y,zone:hit.zone};
  }
};
window.fireAt=(a,p=g.players.find(p=>p.lives))=>{
  const aim=aimAt(a,a.boss?'weak':a.spec.weak)||aimAt(a);
  if(!aim)return false;
  p.x=aim.x;p.y=aim.y;g.fire(p);return true;
};
window.pilot=(route,stop,water='high')=>{
  const r=window.run;
  for(let j=0;j<24000;j++){
    const before=g.mode,p=g.players.find(p=>p.lives);
    if(g.mode==='continue'){g.revive(false);continue;}
    if(g.mode==='report'||g.mode==='ending'||stop?.(g))break;
    if(g.mode==='boss'){
      r.phases.add(g.c+':'+g.boss.phase);
      if(g.boss.hp<g.boss.low||!Number.isFinite(g.boss.duration))throw Error('Invalid phase');
    }
    if(g.mode==='exit'&&g.fade)throw Error('Unconnected room transition');
    if(g.mode==='exit'&&g.t>g.rail.outTime-.2&&!r.portals.has(g.room.kit)){
      // Test what the lens sees through the gate, including instanced scenery
      // beyond the old room's collision volume.
      const ray=new THREE.Raycaster(world.camera.position,new V(0,0,-1),0,4.6);
      ray.camera=world.camera;world.scene.updateMatrixWorld(true);
      const blocked=ray.intersectObjects(world.scene.children,true).find(hit=>{
        if(!hit.object.isMesh)return false;
        for(let o=hit.object;o;o=o.parent)if(!o.visible)return false;
        return true;
      });
      if(blocked)throw Error('Obstructed doorway '+g.room.kit+' '+blocked.distance);
      r.portals.add(g.room.kit);
    }
    if(g.mode==='rail'&&g.active())r.railShots+=Number(p.delay>0);
    if(g.actors.some(a=>a.guide))r.guides.add(g.c);
    for(const a of g.actors){
      if(a.entry)r.entrances.add(a.entry);
      if(a.role==='hazard')r.missiles.add(a.id);
    }
    const pos=world.camera.position;
    if(['rail','exit','live','boss','dossier','ted'].includes(g.mode)){
      for(const box of world.obstacles)r.distance=Math.min(r.distance,box.distanceToPoint(pos));
      for(const a of g.actors)if(a.root.visible&&!a.dead){
        const d=Math.hypot(a.root.position.x-pos.x,a.root.position.z-pos.z);
        r.actor=Math.min(r.actor,d);
      }
    }
    const key=g.c+'-'+g.n+'-'+g.mode+'-'+(g.boss?.phase||0);
    if(!r.seen.has(key)){
      r.seen.add(key);frame(0);r.rendered++;
      if(g.mode==='live')r.rooms.add(g.room.kit);
    }
    if(g.line)r.lines.add(g.line);
    if(g.mode==='dossier'&&g.t<.01){
      const box=new THREE.Box3().setFromObject(g.boss.root);
      if(!(box.max.y-box.min.y>1))throw Error('Missing boss silhouette');
    }
    if(g.boss?.warn)r.warned.add(key);
    if(g.active())for(const p of g.players){
      if(!p.lives)continue;
      if(p.ammo===0)g.reload(p);
      if(!p.delay&&!p.load){
        const all=g.actors.filter(a=>!a.dead&&!a.escape&&a.root.visible);
        const targets=[
          ...all.filter(a=>a.role==='civil'&&route==='bad'),
          ...all.filter(a=>a.role==='item'&&(a.water?a.water===water:(a.device||(a.id==='crate'&&route!=='bad')||a.id==='lock'||route==='good'))),
          ...all.filter(a=>a.role==='hazard'),
          ...all.filter(a=>a.role==='enemy'&&!a.boss),
          ...all.filter(a=>a.boss&&!a.locked&&!a.submerged&&(route!=='good'||a.warn||r.warned.has(key)))
        ];
        targets.some(a=>fireAt(a,p));
      }
    }
    r.weapons.add(p.gun);
    for(const a of g.actors){
      if(!r.checked.has(a)){
        r.checked.add(a);
        if(a.zones.some(m=>!m.matrixWorld.elements.every(Number.isFinite)))
          throw Error('Invalid mesh transform: '+a.id);
      }
      if(a.role==='enemy'&&!a.boss)r.species.add(a.id);
    }
    frame(.05,false);
    if(before==='rail'&&g.damage)throw Error('damage during rail');
  }
  frame(0);
  return {mode:g.mode,ending:g.ending,used:g.used,saved:g.rescues,files:g.files,stops:g.stops,
    route:g.routeLog,phases:[...r.phases],distance:r.distance,actor:r.actor,rendered:r.rendered,
    weapons:[...r.weapons],species:[...r.species],lines:r.lines.size,grades:g.grades,
    entrances:[...r.entrances],missiles:[...r.missiles],railShots:r.railShots,guides:r.guides.size,
    announcements:House.announcements.filter(line=>r.lines.has(line)).length,warnings:r.warned.size,report:g.report()};
};
window.fresh=()=>{window.run={portals:new Set(),railShots:0,guides:new Set(),entrances:new Set(),missiles:new Set(),distance:100,actor:100,checked:new WeakSet(),seen:new Set(),warned:new Set(),rooms:new Set(),weapons:new Set(),
 species:new Set(),phases:new Set(),lines:new Set(),rendered:0};};
fresh();
"""


def resize_view(page, width, height):
    # The fixed-step driver suppresses the normal draw callback. Wait for the
    # actual canvas resize before drawing the first picture at the new size.
    page.set_viewport_size(dict(width=width, height=height))
    page.wait_for_function("""()=>document.querySelector('#hud').width===
      Math.floor(innerWidth*Math.min(devicePixelRatio,1.65))""")
    page.evaluate('frame(0)')


def remaster(page, shot):
    """Exercise live puppet transforms, contact, vulnerability and attack timelines."""
    page.evaluate("""()=>{
      window.one=(id,c=0,n=0,branch=false)=>{
        g.inspectRoom(c,n,branch);
        g.queue=[[id]];
        while(!g.approach)frame(.025,false);
        return g.actors.find(a=>a.id===id&&a.role==='enemy');
      };
      window.authored=id=>{
        const has=r=>r.wave.split(' ').includes(id);
        const c=House.chapters.findIndex(ch=>ch.route.flat().some(has));
        const rooms=House.chapters[c].route,n=rooms.findIndex(r=>[r].flat().some(has));
        return one(id,c,n,Array.isArray(rooms[n])&&has(rooms[n][1]));
      };
      window.atZone=(a,zone)=>{
        for(const m of a.zones.filter(o=>o.userData.zone===zone)){
          if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
          const q=m.localToWorld(m.geometry.boundingBox.getCenter(new THREE.Vector3()));
          const v=world.curve(q.project(world.camera),true),x=.5+.5*v.x,y=.5-.5*v.y;
          if(x<0||x>1||y<0||y>1)continue;
          const obj=g.intersect(x,y)?.object.userData;
          if(obj?.actor===a&&obj.zone===zone)return {x,y};
        }
      };
    }""")
    stats = page.evaluate("""()=>{
      const verify=(ok,msg)=>{if(!ok)throw Error(msg)};
      const routes=House.chapters.flatMap(c=>c.route.flat());
      const waves=routes.filter(r=>r.wave).flatMap(r=>r.wave.split(' / '));
      const roster=waves.flatMap(w=>w.split(' ')),humans=new Set(),profiles=new Set(),locations=new Set();
      let samples=0,contacts=0;
      for(const r of routes){
        verify(!locations.has(r.kit),'duplicate location');locations.add(r.kit);
        for(const id of r.wave.split(/[ /]+/).filter(Boolean)){
          const e=House.origin(id,r,1,1,false);
          verify(e.kind&&[e.x,e.y,e.z].every(Number.isFinite),'invalid entry '+r.kit);
          if(id==='spider')verify(e.kind==='vent'&&e.y>4,r.kit+' ceiling');
          if(id==='crawl')verify(e.kind==='cover',r.kit+' machine');
          if(id==='snow')verify(e.kind==='ice',r.kit+' frost');
          if(id==='hook')verify(e.kind==='chain',r.kit+' suspension');
        }
      }
      const entries=new Set(),animations=new Set(),weak=new Set();
      for(const s of House.species){
        const id=s.id,a=authored(id);
        entries.add(a.entry);profiles.add(JSON.stringify(House.profiles[id]));
        verify(a.entryLocked&&!aimAt(a),'premature shot '+id);
        verify(a.zones.some(o=>o.userData.zone===s.weak),'missing target '+id);
        verify(a.zones.some(o=>o.geometry.attributes.uv&&o.material.map),'no material '+id);
        if(a.human){
          humans.add(id);
          verify(a.legs.length===2&&a.legs.every(l=>l.knee&&l.foot)&&a.arms.every(l=>l.elbow&&l.wrist),id+' skeleton');
          for(const z of ['head','body','shoulder','leg','arm'])verify(a.zones.some(m=>m.userData.zone===z),id+' '+z);
        }
        const motion=new Set();
        for(let j=0;j<140&&a.age<a.duration&&!a.retreat;j++){
          frame(.05,false);samples++;animations.add(a.state);motion.add(a.state);
          verify(a.zones.every(m=>m.matrixWorld.elements.every(Number.isFinite)),'bad rig '+id);
          if(!a.air&&!a.airborne&&a.age>1.31){
            const y=cast.floor(a);
            verify(Math.abs(y-a.root.position.y)<.035,'ground '+id+' '+y);
            if(id==='bun')verify(Math.abs(a.root.position.y)<1e-6,'hopping');
            contacts++;
          }
          if(j%5===0&&a.age>1.28&&!weak.has(id)&&atZone(a,s.weak))weak.add(id);
        }
        verify(motion.has('windup')&&motion.has('attack')&&a.retreat>0,'attack sequence '+id+' '+[...motion]);
      }
      const ratio=roster.filter(id=>humans.has(id)).length/roster.length;
      verify(ratio>=.58&&ratio<=.62,'humanoid ratio '+ratio);
      verify(profiles.size===26&&locations.size===49&&contacts>500,'coverage');
      verify(weak.size===26,'not targetable '+House.species.filter(s=>!weak.has(s.id)).map(s=>s.id));
      return {roster:roster.length,humans:roster.filter(id=>humans.has(id)).length,
        samples,contacts,targets:weak.size,states:[...animations],entries:[...entries]};
    }""")
    print("Rig checks", stats, flush=True)
    page.evaluate("""()=>{
      const test=(ok,msg)=>{if(!ok)throw Error(msg)};
      for(const zone of ['head','shoulder','leg','body']){
        const a=one('shift');step(2.42,false);
        const target=atZone(a,zone);test(target,'no shot '+zone);
        const p=g.players[0];Object.assign(p,target);
        const before=a.age,pitch=a.head.rotation.x,twist=a.chest.rotation.y;
        g.fire(p);step(.075,false);
        test(a.struck===zone&&p.hits===1,'wrong hit '+zone);
        if(zone==='head'){
          test(a.dead&&a.state==='collapse'&&a.head.rotation.x<pitch-.2,'head recoil');
          step(.62,false);test(a.state==='dead'&&Math.abs(cast.floor(a,true))<.025,'death contact');
          step(.32,false);test(!g.actors.includes(a),'remove fallen actor');
        }else if(zone==='leg')test(a.state==='stagger'&&a.age===before,'interrupted gait');
        else if(zone==='body')test(a.body.position.z<-.025,'pushback');
        else test(Math.abs(a.chest.rotation.y-twist)>.19,'shoulder turn');
      }
      const a=one('guard',4);step(2.11,false);
      const p=g.players[0];p.gun=1;p.ammo=16;g.fire(p);
      test(p.hands[1]>0&&!p.hands[0],'left pistol');step(.14,false);g.fire(p);
      test(p.hands.every(h=>h>0),'independent slides');
      step(.4,false);p.gun=3;g.fire(p);test(p.casings.length===1,'ejection');
      step(.56,false);test(!p.casings.length,'spent case lifetime');
      const b=one('shift');step(3.16,false);g.swivel=4;step(1.91,false);
      test(g.players[0].lives===5&&b.exposure===0,'swivel safety');
      action('home');
    }""")
    for chapter in range(6):
        page.evaluate("""c=>{fresh();g.inspectRoom(c,5);step(g.rail.duration*.76)}""", chapter)
        shot(f"boss-{chapter+1}-1")
        page.evaluate("step(g.rail.duration*.24+.08)")
        assert page.evaluate("g.mode==='dossier'&&g.boss.intro===0")
        shot(f"boss-{chapter+1}-2")
        page.evaluate("""()=>{
          g.skip();const b=g.boss;
          for(let i=0;i<230&&b.drawBack<.37;i++)step(.04,false);
          if(b.drawBack<.37)throw Error('attack cue '+b.id);
          step(0);
        }""")
        shot(f"boss-{chapter+1}-3")
        page.evaluate("""()=>{
          const b=g.boss;for(let i=0;i<40&&b.follow<.5;i++)step(.025,false);
          if(b.follow<.5||!b.sent.size)throw Error('missing release '+b.id);step(0);
        }""")
        shot(f"boss-{chapter+1}-4")
        assert page.evaluate("""()=>{
          pilot('good',g=>g.mode==='after');step(.44);
          return g.mode==='after'&&g.defeated.state==='collapse'&&run.phases.size===3;
        }""")
        shot(f"boss-{chapter+1}-5")
        assert page.evaluate("""()=>{
          const a=g.defeated;
          return a.beat===2&&a.impactPoint.toArray().every(Number.isFinite)&&
            world.camera.position.distanceTo(g.deathCam)>.1&&
            (!['mill','cook','mech','ice'].includes(a.id)||cast.fragments.length>0);
        }""")
        page.evaluate("step(.67)")
        shot(f"arcade-boss-{chapter+1}-impact")
        page.evaluate("step(.65)")
        assert page.evaluate("""()=>{
          const a=g.defeated;
          if(a.id==='rat'&&a.root.position.y> -2.5)return false;
          if(['mill','colony'].includes(a.id)&&(Math.abs(a.body.position.y)>.2||
              Math.abs(cast.floor(a,true)-a.root.position.y)>.025))return false;
          return a.state==='dead'&&a.zones.every(m=>m.matrixWorld.elements.every(Number.isFinite));
        }""")
        shot(f"boss-{chapter+1}-6")
        assert page.evaluate("""()=>{
          const a=g.defeated;
          if(a.beat!==4)return false;
          if(a.id==='cook')return a.tool.severed;
          if(a.id==='mill')return a.rotors.filter(r=>r.severed).length===2;
          if(a.id==='ice')return a.zones.some(m=>m.severed);
          // The fourth mount is the exposed weak spot, with no plate to eject.
          if(a.id==='mech')return a.plates.length===4&&a.plates.filter(m=>m.severed).length===3&&
            a.plates.every(m=>!m.visible);
          return true;
        }""")
        page.evaluate("step(.95)")
        if chapter < 5:
            assert page.evaluate("""g.grades.length===1&&g.tallied===1&&
              g.grades[0].score===g.report().score&&g.grades[0].kills===g.report().kills&&
              g.grades[0].score===Object.values(g.grades[0].points).reduce((a,b)=>a+b,0)""")
            shot(f"arcade-tally-{chapter+1}-rolling")
            if chapter == 1:
                resize_view(page, 390, 844)
                page.evaluate("step(1.67)")
                shot('arcade-mobile-tally')
                resize_view(page, 1120, 630)
            else:
                page.evaluate("step(1.67)")
            assert page.evaluate("g.tallied===5&&g.grades[0].score===g.report().score")
            shot(f"arcade-tally-{chapter+1}-final")
            assert page.evaluate("""()=>{
              const before=g.report().score;g.skip();step(.1);
              return g.grades.length===1&&g.report().score===before&&g.mode!=='after';
            }""")
        else:
            assert page.evaluate("g.grades.length===0")
            shot('arcade-evacuation')
        page.evaluate("action('home')")
    print("Six boss introductions, attack cues and collapses passed", flush=True)
    if not OUT:
        return
    # Archive portraits and motion strips come from the same meshes as ray picking.
    names = page.evaluate("""()=>[...House.species.map(s=>s.id),...House.chapters.map(c=>c.boss.model)]""")
    for i, name in enumerate(names):
        jpeg = page.evaluate("""i=>{
          const b=House.chapters[i-26]?.boss;
          return photo(b?.model||House.species[i].id,b).toDataURL('image/jpeg',.94).split(',')[1];
        }""", i)
        (Path(OUT) / f"model-{i+1:02}-{name}.jpg").write_bytes(b64decode(jpeg))
    for chapter in range(6):
        rooms = page.evaluate("""c=>House.chapters[c].route.flatMap((r,n)=>[r].flat().map((v,i)=>[n,!!i,v.kit]))""", chapter)
        for n, branch, name in rooms:
            page.evaluate("""([c,n,branch])=>{
              g.inspectRoom(c,n,branch);step(g.rail.duration+.08,false);
              if(g.mode==='dossier'){g.skip();step(c===3?3.62:.87);}
              else step(1.12);
            }""", [chapter, n, branch])
            shot(f"room-{chapter+1}-{name}")
    for name in names[:26]:
        page.evaluate("""id=>{window.subject=authored(id);g.options.weapon=false;}""", name)
        for j, fraction in enumerate([.08,.24,.44,.64,.84,.967]):
            page.evaluate("f=>step(Math.max(0,subject.duration*f-subject.age))", fraction)
            shot(f"motion-{name}-{j+1}")
    for zone in ["head", "shoulder", "body", "leg"]:
        page.evaluate("""zone=>{
          const a=one('shift');step(2.42);const p=g.players[0];
          Object.assign(p,atZone(a,zone));g.fire(p);
        }""", zone)
        for j, dt in enumerate([.04, .072, .088, .12, .154, .216]):
            page.evaluate("dt=>step(dt)", dt)
            shot(f"hit-{zone}-{j+1}")
    page.evaluate("g.options.weapon=true;one('shift');step(1.76)")
    for i in range(7):
        page.evaluate("""i=>{const p=g.players[0];p.gun=i;p.ammo=House.guns[i].cap;p.delay=0;
          p.x=.51;p.y=.23;g.fire(p);step(.041)}""", i)
        shot(f"weapon-{i+1}")
        page.evaluate("step(.14)")
        shot(f"mechanism-{i+1}")
    page.evaluate("action('home')")


def weapon_checks(page, shot):
    """Sample the rendered gun joints without changing the simulation's hit ray."""
    page.evaluate("""()=>{
      window.gunPose=()=>display.weapons.inspect(0);
      window.practice=id=>{
        one('shift');step(1.29,false);
        const p=g.players[0];
        Object.assign(p,{gun:id,ammo:House.guns[id].cap,x:.44,y:.4});
        step(.31);
      };
      g.options.weapon=true;practice(0);
    }""")
    positions = []
    for name, x, y in [('left', 194, 284), ('right', 906, 284), ('high', 540, 95), ('low', 540, 469)]:
        page.mouse.move(x, y)
        positions.append(page.evaluate("()=>{step(.18);return gunPose()[0]}"))
        shot("aim-" + name)
    left, right, high, low = positions
    for part in ('grip', 'muzzle'):
        assert right[part]['x'] - left[part]['x'] > .25, positions
        assert low[part]['y'] - high[part]['y'] > .09, positions
    assert left['angle'] != right['angle'] and high['angle'] != low['angle']

    # Real pointer events with no frame in between the last move and the trigger.
    page.evaluate("practice(0)")
    target = page.evaluate("aimAt(g.actors.find(a=>a.role==='enemy'),'body')")
    page.mouse.click(round(target['x'] * 1120), round(target['y'] * 630))
    page.evaluate("step(.026)")
    anchor = page.evaluate("[display.weapons.tracer(0),g.players[0].shot]")
    assert page.evaluate("g.players[0].hits===1&&g.players[0].ammo===7")
    page.mouse.move(973, 173)
    page.evaluate("step(.035)")
    assert anchor == page.evaluate("[display.weapons.tracer(0),g.players[0].shot]")
    assert page.evaluate("g.players[0].x>.86")

    for i in range(7):
        poses = page.evaluate("""id=>{
          practice(id);
          const p=g.players[0],gun=House.guns[id],before=gunPose(),hand=id===1?1:0;
          g.fire(p);step(.033);
          const peak=gunPose();
          step(gun.cycle*.51-.033);
          const middle=gunPose();
          step(gun.cycle*.49+.046);
          const rest=gunPose();
          g.reload(p);step(gun.load*.315);
          return {before,peak,middle,rest,load:gunPose(),hand,ammo:p.ammo,remaining:p.load};
        }""", i)
        hand = poses['hand']
        before, peak, mid, rest, load = [poses[k][hand] for k in ('before','peak','middle','rest','load')]
        assert peak['muzzle']['y'] < before['muzzle']['y'] - .012, (i, poses)
        assert abs(before['muzzle']['y'] - rest['muzzle']['y']) < .012, (i, poses)
        assert poses['remaining'] > 0 and load['angle'] != rest['angle']
        if i in (0, 1, 3):
            assert peak['slide'] > 1 and rest['slide'] == 0
            if i == 1:
                assert len(poses['peak']) == 2 and poses['peak'][0]['slide'] == 0
                assert poses['load'][0]['mag'] < -10 and poses['load'][1]['mag'] == 0
            else:
                assert load['mag'] < -6
        if i == 2:
            assert mid['pump'] > 8 and rest['pump'] == 0
        if i == 4:
            assert mid['hammer'] != rest['hammer'] and mid['drum'] != rest['drum']
            assert abs(load['crane']) > 1 and rest['crane'] == 0
        if i in (5, 6):
            assert abs(load['rail']) > abs(rest['rail']) + 2 and load['cell'] > rest['cell'] + 10
            assert peak['coil'] != rest['coil']
        if i == 6:
            assert mid['rotor'] != rest['rotor']
        shot(f'reload-{i+1}')
        assert page.evaluate("""()=>{
          const p=g.players[0];step(p.load+.02);
          return !p.load&&p.ammo===House.guns[p.gun].cap&&world.renderer.autoClear;
        }""")
    page.evaluate("""()=>{
      practice(1);g.join();const [a,b]=g.players;
      Object.assign(a,{x:.25,y:.34});Object.assign(b,{gun:1,ammo:16,x:.81,y:.6});
      step(.32);g.fire(a);step(.037);
    }""")
    shot('four-pistols')
    assert page.evaluate("""()=>{
      const [a,b]=[gunPose(),display.weapons.inspect(1)];
      return a.length===2&&b.length===2&&a[1].slide>0&&!b.some(h=>h.slide)&&
        Math.max(...a.map(h=>h.grip.x))<Math.min(...b.map(h=>h.grip.x));
    }""")
    assert page.evaluate("""()=>{
      g.options.weapon=false;frame(0);
      const off=!gunPose().length&&world.renderer.autoClear;
      g.options.weapon=true;g.options.calm=true;practice(0);
      const a=gunPose()[0];g.players[0].x=.81;g.players[0].y=.83;frame(0);
      const b=gunPose()[0];g.options.calm=false;
      return off&&b.grip.x>a.grip.x+.12&&b.grip.y>a.grip.y+.06;
    }""")
    page.evaluate("action('home')")
    print('First-person view passed for 7 weapons, both axes, recoil, reload, four pistols and fixed shot origin', flush=True)


def discharge_checks(page):
    """Use real targets to change gun or phase on the first of two due rounds."""
    page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const arm=()=>{
        g.loadout[3]={...House.guns[3],spread:0};
        for(const p of g.players){
          Object.assign(p,{gun:3,ammo:28,x:.01,y:.01,held:true});
          g.fire(p);
        }
        frame(.07,false);
      };
      g.inspectRoom(0,0);step(3.5,false);arm();
      const martin=g.players[0],crate=g.actors.find(a=>a.id==='crate');
      Object.assign(martin,aimAt(crate));
      frame(.1,false);step(.3,false);
      check(martin.gun===1&&martin.ammo===16&&martin.shots===2&&!martin.held,'burst crossed crate');

      g.inspectRoom(0,5);step(g.rail.duration+.1,false);g.skip();g.join();
      step(.2,false);arm();
      const boss=g.boss,limit=boss.low;
      boss.armor=0;boss.hp=limit+.01;
      const target=aimAt(boss,'weak');
      check(target,'missing phase target');
      for(const p of g.players)Object.assign(p,target);
      frame(.1,false);
      check(boss.phase===1&&boss.hp===limit&&boss.armor===2,'damage crossed phase');
      check(g.players[0].shots===2&&g.players[1].shots===1,'rounds from old phase');
      frame(.077,false);
      check(g.players[0].shots===3&&g.players[1].shots===2,'held triggers after phase');

      // Fix the pellet angle and radius so six stray pellets hit the civilian.
      // The centre ray is clear. A direct hit on the same target must still count.
      g.inspectRoom(0,1);step(g.rail.duration+.25,false);
      const person=g.event.person,aim=aimAt(person),p=g.players[0];
      const at=y=>g.intersect(aim.x,y)?.object.userData.actor;
      const spread=House.guns[2].spread*.5;
      let y=aim.y;
      while(y>0&&at(y))y-=.004;
      check(y>0&&at(y+spread)===person,'missing scatter target');
      Object.assign(p,{gun:2,ammo:5,x:aim.x,y});
      const random=Math.random;
      try{Math.random=()=>.25;g.fire(p);}finally{Math.random=random;}
      check(!g.event.done&&p.ammo===4&&!p.block,'stray pellets harmed civilian');
      g.join();Object.assign(g.players[1],aim);g.fire(g.players[1]);
      check(g.event.done&&!g.event.ok&&g.players[1].block>0,'direct hit ignored');

      // Interrupt a telegraphed strike and a throw with a nonlethal head hit.
      for(const id of ['butcher','cook']){
        g.inspectRoom(0,0);g.queue=[[id]];
        step(g.rail.duration*.6,false);
        const foe=g.actors.find(a=>a.id===id),p=g.players[0];
        step(foe.duration*.91-foe.age,false);
        const age=foe.age,head=aimAt(foe,'head');
        check(foe.warn&&head,'wind-up '+id);
        Object.assign(p,head);g.fire(p);g.reload(p);
        check(!foe.dead&&!foe.warn&&foe.retreat>0&&!foe.exposure,'interrupted '+id);
        step(.05,false);check(foe.age<=age&&foe.state==='stagger','no forward jump '+id);
        step(1.02,false);
        check(p.lives===5&&p.ammo===8&&!g.actors.some(a=>a.role==='hazard'),'reload window '+id);
      }
      action('home');
    }""")
    print('Crate, co-op phase boundary, civilian scatter protection and attack interruptions passed', flush=True)


def arsenal_checks(page):
    """A fresh touch profile can start with any model before finding a single token."""
    page.tap('nav [data-do=arsenal]')
    page.tap('[data-do=mod6]')
    page.tap('[data-do=equip]')
    page.tap('[data-do=startGun]')
    page.reload()
    page.evaluate(HARNESS)
    page.tap('nav [data-do=duo]')
    page.evaluate('g.skip();g.skip();step(3.62)')
    assert page.evaluate('g.players.every(p=>p.gun===6&&g.weapon(p)===House.mods[6]&&!g.gilded(6))')
    page.tap('[data-do=swap]')
    assert page.evaluate('g.players[0].gun===0&&g.players[1].gun===6')
    for i in range(7):
        page.keyboard.press(str(i+1))
        assert page.evaluate('i=>g.players[0].gun===i', i)
    assert page.evaluate("""()=>{
      pads=[pad(0)];frame(.05,false);pads[0].buttons[4].pressed=true;frame(.05,false);
      return g.players[0].gun===6&&g.players[1].gun===5;
    }""")
    # Existing discoveries grant gold. Previously equipped variants keep their stats.
    page.evaluate("localStorage.setItem('house.ted.arsenal',JSON.stringify({found:[2],equipped:[2]}))")
    page.reload()
    page.evaluate(HARNESS)
    page.tap('nav [data-do=arsenal]')
    page.tap('[data-do=mod2]')
    page.tap('[data-do=gold]')
    page.tap('[data-do=startGun]')
    page.tap('[data-do=back]')
    page.tap('nav [data-do=rush]')
    page.tap('[data-do=fight]')
    assert page.evaluate("g.rush&&g.gilded(2)&&g.weapon(g.players[0])===House.mods[2]")
    print('Fresh arsenal, restored rewards, touch, key slots, gamepad and Boss Rush passed', flush=True)


def arcade_checks(page, shot):
    """Exercise shots, rewards, the local profile and real decoded announcer cues."""
    page.click('nav [data-do=arsenal]')
    assert page.locator('#sample canvas').bounding_box()['height'] > 95
    assert page.locator('[data-do=gold]').count() == 0
    assert '10 Treffer' in page.inner_text('.goal')
    shot('arcade-arsenal-new')
    for i in range(7):
        page.click(f'[data-do=mod{i}]')
        page.click('[data-do=equip]')
        assert page.evaluate('i=>g.equipped(i)&&!g.gilded(i)', i)
        assert page.locator('[data-do=gold]').count() == 0
        page.click('[data-do=standard]')
    page.keyboard.press('Escape')
    page.evaluate("""()=>{
      window.single=(count=0,id='shift')=>{
        g.inspectRoom(0,0);g.queue=[[id]];
        while(!g.approach)frame(.025,false);
        step(2.42,false);
        window.foe=g.actors.find(a=>a.role==='enemy');window.p1=g.players[0];
        p1.combo=count;Object.assign(p1,aimAt(foe,'head'));frame(0);
      };
      single();g.fire(p1);step(.12);
    }""")
    assert page.evaluate("""()=>p1.score===490&&p1.headshots===1&&p1.kills===1&&
      p1.points.combat===110&&p1.points.head===150&&p1.points.kills===230&&
      g.finish.actor===foe&&!g.slow&&p1.power===1""")
    shot('arcade-head')
    assert page.evaluate("""()=>{
      g.reload(p1);const load=p1.load;step(.08);
      const t=g.time,left=foe.fall;
      g.pause(true);step(.5);g.pause(false);
      return t===g.time&&foe.fall===left&&foe.fallTime-left<.13&&Math.abs(p1.load-load+.08)<.001;
    }""")
    page.evaluate("step(1.04)")
    assert page.evaluate("!g.finish&&!g.actors.includes(foe)&&p1.ammo===g.weapon(p1).cap")
    assert page.evaluate("""()=>{
      single();g.queue.push(['shift']);g.fire(p1);if(g.finish)return false;
      single();foe.hp=200;p1.gun=2;g.fire(p1);
      return !g.finish&&foe.hp<200&&p1.hits===1&&p1.shots===1&&p1.headshots===1&&
        p1.combo===1&&p1.points.head===150&&p1.kills===0;
    }""")
    page.evaluate("single(9);g.fire(p1);step(.13)")
    assert page.evaluate("""p1.combo===10&&p1.headTag.bonus===450&&p1.score===1010&&
      p1.top===10&&p1.bestHere===10&&g.unlocked.id===0&&g.weapon(p1)===House.guns[0]""")
    shot('arcade-combo')
    page.evaluate("step(.15);p1.x=p1.y=.02;g.fire(p1);step(.1)")
    assert page.evaluate("!p1.combo&&p1.broken.count===10&&p1.top===10")
    shot('arcade-break')
    page.evaluate("""()=>{
      single(24);g.join();const p2=g.players[1];
      foe.hp=100;g.fire(p1);Object.assign(p2,aimAt(foe,'head'));p2.combo=4;g.fire(p2);step(.14);
    }""")
    assert page.evaluate("""p1.combo===25&&p1.points.head===750&&g.players[1].combo===5&&
      g.players[1].points.head===300&&g.report().headshots===2""")
    shot('arcade-duo')
    page.evaluate("single();foe.hp=1;Object.assign(p1,aimAt(foe,'body'));g.fire(p1)")
    for j, dt in enumerate([.055, .105, .109, .161, .183, .17]):
        page.evaluate("dt=>step(dt)", dt)
        shot(f'arcade-finish-{j+1}')
    assert page.evaluate("!p1.headshots&&g.finish.actor===foe&&p1.kills===1")
    resize_view(page, 390, 844)
    page.evaluate("single(24);g.fire(p1);step(.13)")
    shot('arcade-mobile-head')
    resize_view(page, 1120, 630)
    # Every regular room including the alternate water level. A scatter shot may
    # open the cover, but collecting the token must require a second trigger.
    found = page.evaluate("""()=>{
      const found=[];
      for(let c=0;c<6;c++)for(let n=0;n<5;n++){
        const branches=c===3&&n===1?2:[House.chapters[c].route[n]].flat().length;
        for(let i=0;i<branches;i++){
          g.inspectRoom(c,n,!!i);while(!g.approach)frame(.05,false);step(.95,false);
          const d=g.actors.find(a=>a.breakable),p=g.players[0];p.combo=4;
          if(!d||!fireAt(d)||p.score!==180||g.actors.includes(d)||!cast.fragments.length)
            throw Error('cover '+g.room.kit);
          const token=g.actors.find(a=>a.id==='token');
          if(d.mark!==!!token||p.combo!==4||p.marks)throw Error('hidden token '+g.room.kit);
          if(token){
            step(.34,false);
            if(!fireAt(token)||g.actors.includes(token)||p.marks!==1||p.points.secrets!==2500||
                p.score!==2680||p.combo!==4)throw Error('collection '+g.room.kit);
          }
          found.push([c,g.room.kit,!!token,g.room.name]);
        }
      }
      return found;
    }""")
    assert len({(r[1],r[3]) for r in found}) == 43 and len({r[1] for r in found}) == 42, found
    assert [r[0] for r in found if r[2]] == [0,0,1,1,2,3,4,5,5]
    page.evaluate("""()=>{
      g.inspectRoom(0,2);while(!g.approach)frame(.05,false);step(.95);
      window.cover=g.actors.find(a=>a.breakable);window.p1=g.players[0];
      p1.gun=2;Object.assign(p1,aimAt(cover));step(.16);
    }""")
    shot('arcade-cover')
    page.evaluate("g.fire(p1);step(.28)")
    assert page.evaluate("p1.marks===0&&p1.score===180&&g.actors.some(a=>a.id==='token')")
    shot('arcade-token')
    assert page.evaluate("()=>{step(.52);fireAt(g.actors.find(a=>a.id==='token'));step(.17);return p1.score===2680}")
    shot('arcade-bonus')
    page.evaluate("action('home')")
    page.click('nav [data-do=arsenal]')
    for i in range(7):
        page.click(f'[data-do=mod{i}]')
        page.click('[data-do=equip]')
        page.click('[data-do=gold]')
        assert page.evaluate('i=>g.gilded(i)', i)
        assert page.locator('#sample canvas').bounding_box()['width'] > 220
        shot(f'arcade-variant-{i+1}')
    resize_view(page, 390, 844)
    page.click('[data-do=mod0]')
    shot('arcade-mobile-arsenal')
    resize_view(page, 1120, 630)
    page.reload()
    page.evaluate(HARNESS)
    assert page.evaluate("""()=>{
      g.start(0,true);g.skip();g.skip();step(3.62);
      if(g.players.some(p=>p.ammo!==10)||!fireAt(g.actors.find(a=>a.id==='crate')))return false;
      const p=g.players[0];return p.gun===1&&p.ammo===12&&g.weapon(p)===House.mods[1];
    }""")
    for i in range(7):
        assert page.evaluate("""i=>{
          g.inspectRoom(0,0);step(3.19,false);
          const p=g.players[0],mod=House.mods[i];Object.assign(p,{gun:i,ammo:mod.cap,x:.43,y:.32});
          step(.29);const hands=display.weapons.inspect(0);
          if(!hands.length||hands.some(h=>!h.variant||!h.gilded||h.id!==i)||g.weapon(p)!==mod)return false;
          g.fire(p);if(p.ammo!==mod.cap-1||p.delay!==mod.rate)return false;
          g.reload(p);if(p.load!==mod.load)return false;
          step(mod.load+.1,false);return p.ammo===mod.cap&&!p.load;
        }""", i), i
    page.evaluate("action('home')")
    page.click('nav [data-do=arsenal]')
    page.click('[data-do=mod0]')
    page.click('[data-do=standard]')
    page.reload()
    page.evaluate(HARNESS)
    assert page.evaluate("()=>{g.start();return g.gilded(0)&&!g.equipped(0)&&g.equipped(1)&&g.players[0].ammo===8}")
    page.evaluate("action('home')")
    page.evaluate("""()=>{
      window.announcementsPlayed=0;window.decoded=[];
      const decode=AudioContext.prototype.decodeAudioData,play=AudioBufferSourceNode.prototype.start;
      AudioContext.prototype.decodeAudioData=function(...args){
        const promise=decode.apply(this,args);
        promise.then(data=>decoded.push(data));return promise;
      };
      AudioBufferSourceNode.prototype.start=function(...args){
        if(decoded.includes(this.buffer)&&Math.abs(this.playbackRate.value-.93)<.0001)announcementsPlayed++;
        return play.apply(this,args);
      };
      audio.unlock();
    }""")
    page.wait_for_function("decoded.length>=11")
    assert page.evaluate("""async ()=>{
      const clips=Object.values(House.announcer),ctx=new AudioContext();
      for(const clip of clips){
        const b=await ctx.decodeAudioData(Uint8Array.from(atob(clip),ch=>ch.charCodeAt(0)).buffer);
        if(b.duration<.2||b.duration>3.5||!b.getChannelData(0).some(v=>Math.abs(v)>.08))return false;
      }
      await ctx.close();return clips.length===11;
    }""")
    page.evaluate("audio.call('head');audio.tick(.01,0)")
    assert page.evaluate("announcementsPlayed===1")
    page.click('nav [data-do=options]')
    page.uncheck('[data-key=announcer]')
    page.evaluate("audio.call('ten',2);audio.tick(.01,0)")
    assert page.evaluate("announcementsPlayed===1&&g.options.voice&&g.options.sound")
    page.reload()
    assert page.evaluate("!cabinet.g.options.announcer&&cabinet.g.options.voice")
    print('Headshots, combos, finisher, 43 breakables, 9 token sites, 7 variants and 11 local calls passed', flush=True)


def passage_checks(page, shot):
    """Walk every possible connection. Check real solids, both doors and scene identity."""
    page.evaluate("""()=>{
      const {V}=world,probe=new THREE.Raycaster(),bounds=new THREE.Box3();
      const require=(ok,msg)=>{if(!ok)throw Error(g.room.kit+' '+g.mode+' '+g.t.toFixed(3)+' '+msg)};
      probe.camera=world.camera;probe.far=.74;
      window.handover=(c,n,b,route)=>{
        action('home');fresh();resetRng();g.inspectRoom(c,n,b);
        pilot(route,s=>s.mode===(n===5?'after':'clear'),route==='good'?'high':'low');
        require(g.mode===(n===5?'after':'clear'),'could not reach the exit');
        const duration=n===5?3.94:g.actors.some(a=>a.role==='item'&&a.text)?2.35:1.12;
        step(Math.max(0,duration-g.t-.07));
        const frames=world.fx.barriers.map(o=>[o,o.getWorldPosition(new V()),o.visible]);
        const items=g.actors.filter(a=>a.role==='item').map(a=>[a,a.root.position.clone()]);
        window.cross={from:g.room.kit,hall:world.walls[0].parent,frames,items,mid:false,
          clearance:10,frame:10,steps:0,look:new V(),pos:new V()};
      };
      window.crossUntil=f=>{
        const r=cross;
        if(!r.gate){
          for(let j=0;j<220&&g.mode!=='exit';j++)frame(1/30,false);
          require(g.mode==='exit','missing travel');
          r.gate=world.fx.exit;r.x=g.rail.exitX;r.duration=g.rail.outTime;
          r.next=world.scene.children.find(o=>o.isGroup&&o.position.z===-20.5);
          require(r.gate.position.x===r.x&&r.next?.position.x===r.x,'wrong door or destination');
          require(r.gate.leaves.every(m=>m.visible&&Math.abs(m.position.x)<.001),'door was already open');
          r.staged=new Set();
          r.next.traverse(o=>{if(o.userData.actor)r.staged.add(o.userData.actor)});
          require(g.n===5||r.staged.size,'empty destination');
          require([...r.staged].every(a=>!g.actors.includes(a)),'premature actor activation');
          const t=g.time;g.pause(true);step(.23,false);g.pause(false);
          require(g.time===t&&r.gate.leaves[1].position.x===0,'door moved while paused');
          if(g.n!==5){
            const p=g.players[0],shots=p.shots;g.fire(p);
            require(shots===p.shots,'shot during a non-interactive passage');
          }
        }
        for(let j=0;g.mode==='exit'&&j<160&&g.t<f*r.duration;j++){
          const eye=world.camera.position,dir=world.camera.getWorldDirection(r.look);
          r.pos.copy(eye);
          require(!g.fade&&world.fx.exit===r.gate&&r.hall.parent===world.scene,'hall disappeared');
          require(r.items.every(([a,pos])=>a.root.visible&&a.root.parent&&g.actors.includes(a)&&
            a.root.position.distanceTo(pos)<.001),'item removed or moved in view');
          for(const [part,home,visible] of r.frames){
            require(part.visible===visible&&part.getWorldPosition(new V()).distanceTo(home)<.0001,
                    'enemy entrance moved during travel');
            if(visible)r.frame=Math.min(r.frame,bounds.setFromObject(part).distanceToPoint(eye));
          }
          const [left,right]=r.gate.leaves;
          require(left.visible&&right.visible&&left.parent===r.gate&&right.parent===r.gate&&
            Math.abs(left.position.x+right.position.x)<.001,'lost door leaf');
          if(right.position.x>.1&&right.position.x<1.7)r.mid=true;
          for(const box of world.obstacles)r.clearance=Math.min(r.clearance,box.distanceToPoint(eye));
          // Include rotating machinery, set dressing, the boss and instanced
          // geometry, which need not have an axis-aligned collision volume.
          if(++r.steps%2===0){
            probe.set(eye,dir);
            const blocked=probe.intersectObjects(world.scene.children,true).find(hit=>{
              if(!hit.object.isMesh||hit.object.material.transparent)return false;
              for(let o=hit.object;o;o=o.parent)if(!o.visible)return false;
              return true;
            });
            require(!blocked,'solid in front of the lens '+blocked?.object.geometry.type);
          }
          frame(1/30,false);
        }
        frame(0);
        if(f<1)return;
        require(r.mid&&r.gate.leaves[1].position.x>1.78,'incomplete opening animation');
        require(r.clearance>.18&&r.frame>.23,'camera too close to an obstacle');
        const oldSpace=world.camera.position.clone().add(new V(r.x,0,-20.5));
        const gap=oldSpace.distanceTo(r.pos);
        require(g.mode==='rail'&&!g.fade&&gap<.14&&world.camera.getWorldDirection(new V()).dot(r.look)>.998,
          'camera jump at the threshold '+gap);
        require(!r.hall.parent&&world.walls[0].parent===r.next&&r.next.position.length()===0,
          'destination replaced on arrival');
        if(g.n!==5){
          require(!g.event&&!g.approach,'rescue timer started on the other side of the door');
          step(g.rail.duration*.6,false);
        }
        require([...r.staged].every(a=>g.actors.includes(a)),'destination props rebuilt on arrival');
        return {from:r.from,to:g.room.kit,x:r.x,gap,clearance:r.clearance,frame:r.frame};
      };
    }""")
    strips = {('yard', 'bad'), ('diner', 'good'), ('grill', 'bad'),
              ('sewer', 'bad'), ('reactor', 'good'), ('heart', 'bad')}
    results = []
    for chapter in range(6):
        for n in range(5 + int(chapter == 5)):
            variants = n in (2, 4) or (chapter, n) == (3, 1)
            exits = n in (1, 3) or (chapter, n) == (3, 0)
            for branch in ([False, True] if variants else [False]):
                for route in (['good', 'bad'] if exits else ['bad']):
                    name = page.evaluate("args=>{handover(...args);return cross.from}",
                                         [chapter, n, branch, route])
                    if OUT and (name, route) in strips:
                        shot(f"passage-{name}-1")
                        for i, fraction in enumerate([.23,.39,.61,.77,.982], 2):
                            page.evaluate("fraction=>crossUntil(fraction)", fraction)
                            shot(f"passage-{name}-{i}")
                    record = page.evaluate("crossUntil(1)")
                    if exits:
                        assert record['x'] == (4.36 if route == 'good' else -4.36), record
                    else:
                        assert record['x'] == 0, record
                    results.append(record)
    assert len(results) == 58
    resize_view(page, 390, 844)
    for calm, route in [(True, 'good'), (False, 'bad')]:
        page.evaluate("args=>{g.options.calm=args[0];handover(3,0,false,args[1]);crossUntil(.68)}", [calm, route])
        assert page.evaluate("world.fx.moor&&display.weapons.inspect(0).length===1")
        shot('passage-portrait-' + route)
        assert page.evaluate("crossUntil(1).to==='pump'&&g.flags.water") == ('high' if calm else 'low')
    print('58 crossings passed', {k: round(f(r[k] for r in results), 3)
                                  for k, f in [('gap', max), ('clearance', min), ('frame', min)]}, flush=True)


def trigger_checks(page):
    """Exercise Chrome's actual primary/secondary touch dispatch and pointer capture."""
    cdp = page.context.new_cdp_session(page)
    a = dict(x=99, y=222, id=1)

    def touch(event, *points):
        cdp.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=list(points)))

    def hold():
        page.evaluate("""()=>{
          action('home');g.inspectRoom(0,0);step(3.5,false);
          const p=g.players[0];Object.assign(p,{gun:3,ammo:g.loadout[3].cap});
          document.querySelector('#world').addEventListener('pointerdown',e=>window.finger=e.pointerId,{once:true});
        }""")
        touch('touchStart', a)
        assert page.evaluate("""g.players[0].held&&g.players[0].shots===1&&
          document.querySelector('#world').hasPointerCapture(finger)""")

    def tap_second(key):
        box = page.locator(f'[data-do={key}]').bounding_box()
        b = dict(x=box['x']+box['width']/2, y=box['y']+box['height']/2, id=2)
        touch('touchStart', a, b)
        b['y'] += 100 if key == 'pause' else -100
        touch('touchMove', a, b)
        touch('touchEnd', b)

    def stopped():
        assert page.evaluate("""()=>{
          const p=g.players[0],count=p.shots;
          if(p.held)return false;
          step(1.6,false);return !p.held&&p.shots===count;
        }""")

    results = []
    for second in (False, True):
        hold()
        aim = page.evaluate("[g.players[0].x,g.players[0].y]")
        if second:
            tap_second('special')
        else:
            page.evaluate("action('special')")
        result = page.evaluate("""()=>{
          for(let i=0;i<30;i++)frame(1/60,false);
          const p=g.players[0];return [p.shots,p.held,p.power,p.x,p.y];
        }""")
        assert result == [7, True, 0, *aim], result
        results.append(result)
        touch('touchEnd')
        stopped()
    assert results[0] == results[1]

    for end in ('cancel', 'capture', 'outside', 'reload', 'swap', 'pause', 'blur'):
        hold()
        if end == 'cancel':
            touch('touchCancel')
        elif end == 'capture':
            touch('touchMove', dict(a, x=a['x']+17))  # Commit Chrome's pending capture.
            page.wait_for_function("g.players[0].x*innerWidth>110")
            page.evaluate("document.querySelector('#world').releasePointerCapture(finger)")
            touch('touchMove', dict(a, x=a['x']+35))
        elif end == 'outside':
            touch('touchMove', dict(a, x=-15))
        elif end == 'blur':
            page.evaluate("dispatchEvent(new Event('blur'));dispatchEvent(new Event('focus'))")
        else:
            tap_second(end)
            if end == 'pause':
                assert page.evaluate('g.paused')
                page.evaluate("action('resume')")
            elif end == 'swap':
                assert page.evaluate('g.players[0].gun===4&&g.players[0].magazines[3]===27')
            else:
                assert page.evaluate('g.players[0].load>0')
        if end in ('capture', 'outside'):
            page.wait_for_function('!g.players[0].held')  # Chrome may coalesce pointer moves.
        stopped()
        if end != 'cancel':
            touch('touchEnd')
    cdp.detach()
    print('Multi-touch control / second finger', results, 'and seven trigger interruptions passed', flush=True)


def pad_checks(page):
    """Sparse hardware indices survive disconnect, reassignment and simultaneous mouse input."""
    page.evaluate("""()=>{
      action('home');g.inspectRoom(0,0);g.join();step(3.5,false);
      for(const p of g.players)Object.assign(p,{gun:3,ammo:28,x:.15,y:.15});
      window.verify=(ok,msg)=>{if(!ok)throw Error(msg)};
      const [m,l]=g.players,first=pad(2),last=pad(5);
      pads=[null,null,first,null,null,last];frame(0,false);
      first.buttons[7].pressed=true;frame(.1,false);
      verify(m.shots===1&&m.held&&!l.shots,'new RT inherited elapsed time');
      frame(.075,false);verify(m.shots===1,'early second shot');
      frame(.001,false);verify(m.shots===2,'missing second shot');
      pads=[last];frame(.1,false);step(.2,false);
      verify(m.shots===2&&!m.held&&!l.held&&!l.shots,'removed RT');
      last.buttons[0].pressed=true;frame(.1,false);
      verify(l.shots===1&&l.held,'single pad A');
      pads=[first,last];frame(.1,false);
      verify(l.shots===2&&l.held&&!m.held&&m.shots===2,'stale RT or surviving A interrupted');
      pads=[first];step(.2,false);
      verify(!m.held&&!l.held&&m.shots===2&&l.shots===2,'RT transferred to Lara');
      first.buttons[7].pressed=false;frame(.1,false);
      first.buttons[7].pressed=true;frame(.1,false);
      verify(l.shots===3&&l.held,'new RT on Lara');
      pads=[first,last];step(.2,false);
      verify(!m.held&&!l.held&&m.shots===2&&l.shots===3,'held A or RT replayed on reassignment');
      first.buttons[7].pressed=last.buttons[0].pressed=false;frame(.1,false);
      action('pause');first.buttons[7].pressed=true;action('resume');step(.2,false);
      verify(!m.held&&m.shots===2,'RT pressed while polling was suspended');
      first.buttons[7].pressed=false;frame(.1,false);
    }""")
    page.mouse.move(119, 158)
    page.mouse.down()
    page.evaluate("""()=>{
      const p=g.players[0],n=p.shots;
      pads[0].buttons[7].pressed=true;frame(.05,false);
      pads=[pads[1]];frame(.05,false);
      verify(p.held&&p.shots===n+1,'unplug released mouse');
      pads=[pad(2),pads[0]];frame(.05,false);
      pads[0].buttons[7].pressed=true;frame(.05,false);
    }""")
    page.mouse.up()
    page.evaluate("""()=>{
      const [m,l]=g.players,first=pads[0];
      verify(m.held,'mouse release interrupted RT');
      pads[1].buttons[0].pressed=true;frame(.1,false);
      for(const event of ['blur','pause']){
        const count=m.shots+l.shots;
        if(event==='pause'){action('pause');step(.4,false);action('resume');}
        else{dispatchEvent(new Event('blur'));frame(.1,false);dispatchEvent(new Event('focus'));}
        step(.3,false);
        verify(!m.held&&!l.held&&m.shots+l.shots===count,'stale buttons after '+event);
        first.buttons[7].pressed=pads[1].buttons[0].pressed=false;frame(.1,false);
        first.buttons[7].pressed=pads[1].buttons[0].pressed=true;frame(.1,false);
        verify(m.held&&l.held&&m.shots+l.shots===count+2,'fresh press after '+event);
      }
      m.lives=l.lives=1;
      for(let j=0;j<800&&g.mode!=='continue';j++)frame(.1,false);
      verify(g.mode==='continue','missed Continue');
      const count=m.shots+l.shots;
      first.buttons[0].pressed=true;frame(.1,false);step(.3,false);
      verify(g.active()&&!m.held&&!l.held&&m.shots+l.shots===count,'Continue A caused shots');
      first.buttons[0].pressed=first.buttons[7].pressed=false;frame(.1,false);
      first.buttons[0].pressed=true;frame(.1,false);
      verify(m.held&&!l.held&&m.shots===count-l.shots+1,'A after Continue');
      pads=[];action('home');
    }""")
    # The second input starts in precisely the frame in which the pointer hits a crate.
    page.evaluate("""()=>{
      g.inspectRoom(0,0);g.join();pads=[pad(2),pad(5)];step(3.5,false);
      g.loadout[3]={...House.guns[3],spread:0};Object.assign(g.players[0],{gun:3,ammo:28});
    }""")
    page.mouse.move(100, 105)
    page.mouse.down()
    target = page.evaluate("""()=>{
      frame(.07,false);return aimAt(g.actors.find(a=>a.id==='crate'));
    }""")
    page.mouse.move(round(target['x']*1120), round(target['y']*630))
    assert page.evaluate("""()=>{
      pads[0].buttons[7].pressed=true;frame(.1,false);step(.3,false);
      const p=g.players[0];return p.gun===1&&p.shots===2&&p.ammo===16&&!p.held;
    }""")
    page.mouse.up()
    page.evaluate("pads=[];action('home')")
    print('Two indexed pads, hotplug, concurrent mouse, crate, pause, blur and Continue passed', flush=True)


def run(browser, base):
    errors = []

    def open_page(mobile=False, local=False, freeze=True):
        page = browser.new_page(viewport=dict(width=390 if mobile else 1120, height=844 if mobile else 630),
                                is_mobile=mobile, has_touch=mobile)
        page.set_default_timeout(15000)
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.on('requestfailed', lambda req: errors.append(f'{req.url} {req.failure}')
                if req.resource_type == 'script' else None)
        page.on('console', lambda msg: errors.append(msg.text[:400]) if msg.type == 'error' else None)
        if freeze:
            page.add_init_script(INIT)
        page.goto(((ROOT / "house-of-the-ted/index.html").as_uri() if local else base + 'house-of-the-ted/') + '?test')
        assert not errors, errors
        page.wait_for_function("!!window.cabinet||!document.getElementById('overlay').hidden", polling=100, timeout=30000)
        assert page.evaluate('!!window.cabinet'), (page.inner_text('#sheet'), errors)
        page.evaluate('document.fonts.ready')
        page.evaluate(HARNESS)
        return page

    def shot(name):
        if OUT:
            Path(OUT).mkdir(exist_ok=True, parents=True)
            page.screenshot(path=str(Path(OUT) / (name + '.jpg')), quality=90)

    page = open_page()
    assert 'SCHIESSEN' in page.inner_text('#prompt').upper()
    shot('menu')
    remaster(page, shot)
    weapon_checks(page, shot)
    print('Weapons', page.evaluate((ROOT / 'tests/house-of-the-ted-weapons.js').read_text(encoding='utf-8')), flush=True)
    page.close()
    page = open_page()
    arcade_checks(page, shot)
    page.close()
    page = open_page(mobile=True)
    arsenal_checks(page)
    page.close()
    page = open_page()
    passage_checks(page, shot)
    page.close()
    page = open_page()
    discharge_checks(page)
    print('Rescues', page.evaluate((ROOT / 'tests/house-of-the-ted-rescues.js').read_text(encoding='utf-8')), flush=True)
    page.close()

    # Save data written by earlier versions still addresses the same IDs.
    page = browser.new_page(viewport=dict(width=1120, height=630))
    requests = []
    page.on("request", lambda req: requests.append(req.url))
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script(INIT)
    page.add_init_script("""localStorage.setItem('house.ted.options',JSON.stringify({weapon:false,level:1}));
      localStorage.setItem('house.ted.archive',JSON.stringify(['bun','Ω–00']));
      localStorage.setItem('house.ted.scores',JSON.stringify([{mode:0,name:'ALT',score:45678,grade:'A'}]));""")
    page.goto(base+'spasswebsite/house-of-the-ted/?test')
    page.evaluate("document.fonts.ready")
    assert page.evaluate("cabinet.g.options.weapon===false&&House.surfaces.length===20")
    assert '0045678' in page.inner_text('#high')
    for panel in ['select', 'rush', 'options', 'scores', 'archive']:
        page.click(f'nav [data-do={panel}]')
        if panel == 'scores':
            assert 'ALT' in page.inner_text('#sheet')
        shot('menu-'+panel)
        if panel == 'archive':
            assert page.locator('.specimens button:enabled').count()==2
            for index, name in [(10, 'Brutkriecher'), (31, 'Die Mutterkultur')]:
                page.click(f'[data-do=entry{index}]')
                assert page.inner_text('#sheet h2').lower() == name.lower()
                page.click('#sheet [data-do=archive]')
        page.click('#sheet [data-do=back]')
    page.evaluate("""()=>{const {g,frame}=cabinet;g.inspectRoom(4,2,true);
        for(let i=0;i<120;i++)frame(.05,false);frame(0);}""")
    assert page.evaluate("!!cabinet.world.renderer.shadowMap.enabled&&cabinet.g.mode==='live'")
    assert all(url.startswith((base+'spasswebsite/', 'data:', 'blob:')) for url in requests), requests[:35]
    page.close()
    print('Project subpath, local requests, settings, old scores and archive IDs passed', flush=True)
    page = open_page()
    page.evaluate('step(30)')
    assert page.evaluate("g.mode==='attract'")
    page.evaluate('step(32)')
    assert page.evaluate("g.mode==='title'")
    page.click('nav [data-do=solo]')
    page.evaluate('step(.8)')
    page.click('#skip')
    page.click('#skip')
    page.evaluate('step(5.2)')
    shot('parking')
    target = page.evaluate("aimAt(g.actors.find(a=>a.id==='shift'),'head')")
    assert target['zone'] == 'head'
    page.mouse.click(target['x'] * 1120, target['y'] * 630)
    assert page.evaluate("g.players[0].hits===1&&g.players[0].ammo===7")
    page.mouse.click(500, 200, button="right")
    assert page.evaluate('g.players[0].load>0')
    page.evaluate('step(1.2)')
    assert page.evaluate('g.players[0].ammo===8')
    page.keyboard.press("Space")
    assert page.evaluate('g.slow>0')
    page.keyboard.press("Escape")
    assert page.evaluate('g.paused')
    shot('pause')
    page.click('[data-do=resume]')
    page.evaluate('pads=[pad()];pads[0].buttons[9].pressed=true;step(.06)')
    assert page.evaluate('g.players.length===2'), page.evaluate('[g.mode,g.paused,g.players.length,navigator.getGamepads(),document.querySelector("#overlay").hidden]')
    page.evaluate('pads[0].buttons[9].pressed=false;pads[0].axes[0]=.8;pads[0].buttons[7].pressed=true;step(.2)')
    assert page.evaluate('g.players[1].ammo===7&&g.players[1].x>.62&&g.players[0].ammo===8')
    page.evaluate('pads=[];for(let i=0;i<900&&g.mode!=="continue";i++)step(.05,false);step(.25)')
    assert page.evaluate("g.mode==='continue'"), page.evaluate("g.mode")
    shot('continue')
    page.click('[data-do=repeat]')
    assert page.evaluate("g.mode==='rail'&&g.credits===8&&g.players.length===2")
    page.evaluate('for(let i=0;i<900&&g.mode!==\'continue\';i++)step(.05,false);step(.25)')
    assert page.evaluate("g.mode==='continue'")
    page.click('[data-do=continue]')
    assert page.evaluate("g.active()&&g.credits===7")
    page.evaluate("while(g.mode!=='continue'&&g.t<80)step(.1,false);step(10.05)")
    assert page.inner_text('#counter') == '0'
    page.evaluate('step(4)')
    assert page.evaluate("g.mode==='report'")
    page.fill('#initials', 'TED')
    page.click('[data-do=save]')
    assert 'TED' in page.inner_text('#sheet .row')
    assert page.evaluate('sounds>0')
    page.reload()
    page.click('nav [data-do=scores]')
    assert 'TED' in page.inner_text('#sheet .row')
    page.close()

    page = open_page()
    assert page.evaluate("""async ()=>{
      const ctx=new AudioContext(),clips=Object.values(House.voices);
      for(const [duration,encoded] of clips){
        const data=await ctx.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
        if(data.duration<.2||Math.abs(duration-data.duration)>.25)return false;
      }
      await ctx.close();return clips.length===116;
    }""")
    rooms = set()
    for variant, end in [('good', 2), ('middle', 1), ('bad', 0)]:
        page.evaluate("""route=>{action('home');fresh();g.start(0);pilot(route,s=>s.mode==='tally');step(.7)}""", variant)
        assert page.evaluate("g.mode==='tally'&&g.grades.length===6&&g.grades[5].chapter===5")
        if variant == 'bad':
            shot('arcade-tally-6-rolling')
            page.evaluate("step(1.5)")
            shot('arcade-tally-6-final')
        result = page.evaluate("route=>pilot(route)", variant)
        print(variant, result, flush=True)
        assert result['mode'] == 'ending'
        assert result['ending'] == end
        assert result['distance'] > .18 and result['actor'] > .75
        assert len(result['phases']) == 18 and len(result['route']) == 37
        if variant == 'good':
            assert result['saved'] == len(result['files']) == result['stops'] == 6
            assert len(result['species']) == 26 and len(result['weapons']) == 7
            assert result['warnings'] == 18
            assert result['announcements'] == 2 and result['guides'] == 6
            assert set(result['entrances']) >= {'door','window','vent','rise','rail','cover'}
            assert result['railShots'] > 0
            assert page.evaluate("g.actors.filter(a=>a.role==='civil').length===6")
        assert len(result['grades']) == 6 and all(g['hits'] > 0 for g in result['grades'])
        rooms.update(result['route'])
        grades, report = result['grades'], result['report']
        assert all(sum(ch['points'].values()) == ch['score'] for ch in grades)
        for key in ('headshots','marks','kills','score'):
            assert sum(ch[key] for ch in grades) == report[key], (variant, key)
        if variant == 'good':
            assert report['marks'] == 6 and all(ch['marks'] == 1 for ch in grades)
        if variant == 'bad':
            assert grades[-1]['grade'] == 'A' and report['grade'] == 'S'
        drawn = page.evaluate("""()=>{
          const ctx=document.querySelector('#hud').getContext('2d'),old=ctx.fillText,labels=[];
          ctx.fillText=function(text,...rest){labels.push(String(text));return old.call(this,text,...rest)};
          try{frame(0);}finally{ctx.fillText=old;}
          return labels.filter(text=>text.includes('GESAMTRANG'));
        }""")
        assert len(drawn) == 1 and drawn[0].endswith('GESAMTRANG '+report['grade']), drawn
        if variant == 'bad':
            shot('arcade-ending-rank')
        page.evaluate('step(22)')
        assert page.evaluate("g.mode==='report'&&g.ended")
        assert page.inner_text('#sheet small').upper().endswith('GESAMTRANG '+report['grade'])
        if variant == 'bad':
            shot('arcade-report-rank')
            page.fill('#initials', 'RANK')
            page.click('[data-do=save]')
            saved = page.evaluate("JSON.parse(localStorage.getItem('house.ted.scores')).find(s=>s.name==='RANK')")
            assert (saved['grade'],saved['score']) == (report['grade'],report['score'])
    assert len(rooms) == 49, rooms
    print('49 sets, 18 phases, 3 endings and 116 local voice clips passed')
    for level, worker in [('high','security'), ('low','repair')]:
        for variant,end in [('good',2),('middle',1),('bad',0)]:
            result = page.evaluate('''([level,route])=>{
              action('home');fresh();g.start(0);resetRng();
              const atPump=pilot(route,s=>s.c===3&&s.n===1&&s.mode==='rail',level);
              const path=[g.rail.side,g.room.name,g.flags.water,JSON.parse(g.checkpoint).flags.water];
              const result=pilot(route,null,level);
              return {path,worker:g.pumpWorker,end:result.ending,files:result.files,
                route:result.route,saved:result.saved,stops:result.stops};
            }''',[level,variant])
            assert result['path'] == ([-1,'Pumpstation','high','high'] if level=='high'
                                      else [1,'Wartungssteg','low','low']), result
            assert result['end'] == end, result
            assert result['worker'] == (None if variant=='bad' else worker), result
            assert ('boat' if variant!='bad' else 'drain') in result['route']
            assert (3 in result['files']) == (variant=='good')
            assert result['stops'] == 6 if variant=='good' else result['stops'] < 6
            print(level, variant, result['path'], result['end'], flush=True)
    page.evaluate("action('home')")
    page.click('nav [data-do=archive]')
    assert page.locator('.specimens button:enabled').count() == 32
    page.click('[data-do=entry31]')
    assert page.locator('#photo canvas').count() == 1
    shot('archive-colony')
    page.reload()
    page.click('nav [data-do=archive]')
    assert page.locator('.specimens button:enabled').count() == 32
    page.close()

    # Shoot the protection first, check that closed vulnerabilities cannot lose HP.
    page = open_page()
    page.evaluate("""()=>{
      window.encounter=i=>{
        action('home');g.start(i,false,true);g.skip();step(5.15,false);
        if(g.mode!=='dossier'||!g.portrait?.width)throw Error('Missing case file '+i);
        g.skip();step(.12);
      };
      window.check=(test,msg)=>{if(!test)throw Error(msg)};
      encounter(0);const chef=g.boss;
      check(fireAt(chef)&&chef.hp===chef.max&&chef.armor===2,'cookware');
      step(1.01);const pan=g.actors.find(a=>a.id==='pan');
      check(pan&&fireAt(pan)&&!g.actors.includes(pan),'enemy pan');
      encounter(1);const mill=g.boss,breaker=mill.devices[0];
      check(fireAt(mill)&&mill.hp===mill.max,'locked conveyor');
      for(let i=0;i<2;i++){step(.27,false);check(fireAt(breaker),'breaker');}
      check(!mill.locked&&world.fx.motor===0,'conveyor shutdown');
      encounter(2);const ice=g.boss;
      check(fireAt(ice)&&ice.hp===ice.max,'ice armour');
      step(.29,false);check(fireAt(ice.devices[0])&&!ice.locked&&world.fx.heat===1,'heating');
      step(ice.duration,false);check(ice.locked&&ice.devices.length===1,'refreeze');
      encounter(3);const rat=g.boss;
      check(rat.submerged&&world.fx.wake>0&&!aimAt(rat),'dive');
      step(3.51,false);check(!rat.submerged&&aimAt(rat,'weak'),'surfacing');
      encounter(4);const mech=g.boss,at=mech.focus.position.clone();
      step(.45,false);check(at.distanceTo(mech.focus.position)>.15,'moving target');
      check(mech.plates.filter(p=>p.visible).length===3,'armour rotation');
      const plate=aimAt(mech,'shield'),p=g.players[0];p.x=plate.x;p.y=plate.y;g.fire(p);
      check(mech.hp===mech.max,'shield blocked');
      encounter(5);fresh();pilot('good',g=>g.mode==='boss'&&g.boss.phase===2);
      check(g.boss.locked&&world.fx.fall>.5,'meltdown');
      step(2.1);check(!g.boss.locked,'open jaws');
    }""")
    shot('core')
    # The two revive modes have intentionally different transactional boundaries.
    page.evaluate("""()=>{
      encounter(1);const b=g.boss;
      fireAt(b.devices[0]);step(.33,false);fireAt(b.devices[0]);step(.32,false);fireAt(b);
      const hp=b.hp;
      const waitForDeath=()=>{
        for(let i=0;i<1800&&g.mode!=='continue';i++)step(.1,false);
        check(g.mode==='continue','continue not reached');
      };
      waitForDeath();action('continue');
      check(g.boss===b&&g.boss.hp===hp&&!b.locked&&g.players[0].inv>0,'resume current boss');
      waitForDeath();action('repeat');step(5,false);g.skip();
      check(g.boss!==b&&g.boss.hp===b.max&&g.boss.locked&&g.credits===7,'restore room');
      check(g.routeLog.length===1&&g.players[0].score===0,'no duplicate points');
      action('home');g.start(0);g.skip();g.skip();step(3.3,false);
      check(fireAt(g.actors.find(a=>a.id==='cache')),'breakable cover');
      step(.28,false);const bonus=g.actors.find(a=>a.id==='bonus');
      check(fireAt(bonus)&&g.players[0].score===1000,'hidden can');
    }""")
    page.evaluate("action('home')")
    page.click('nav [data-do=rush]')
    page.select_option('[data-key=level]', '2')
    page.check('#two')
    page.click('[data-do=fight]')
    rush = page.evaluate("""()=>{fresh();return pilot('good')}""")
    print('Boss-Rush', rush, flush=True)
    assert rush['mode'] == 'report' and len(rush['phases']) == 18
    assert len(rush['grades']) == len(rush['route']) == 6
    assert page.evaluate("g.players.length===2&&g.players.every(p=>p.hits>20)&&g.ended&&g.difficulty.name==='Albtraum'")
    page.fill('#initials','RUSH')
    page.click('[data-do=save]')
    assert 'RUSH' in page.inner_text('#sheet .row')
    page.click('[data-do=board]')
    assert page.locator('#sheet .row').count() == 0
    page.close()

    # A narrow field of view deliberately puts both attacks outside the frame.
    # Keep the normal camera controller and simulation running past both deadlines.
    page = open_page()
    assert page.evaluate("""()=>{
      g.start(0);g.skip();g.skip();step(3.3,false);
      const lens=world.camera,old=lens.fov;
      lens.fov=2;lens.updateProjectionMatrix();step(4.15,false);
      const safe=g.players[0].lives===5&&g.actors.some(a=>a.retreat>0);
      lens.fov=old;lens.updateProjectionMatrix();
      step(4.1,false);return safe&&g.players[0].lives<5;
    }""")
    # Let the rescue time expire on easy, then continue with the door choice intact.
    page.evaluate("""()=>{
      action('home');g.options.level=0;g.start(2);fresh();
      pilot('good',g=>g.active()&&g.n===1);
    }""")
    assert page.evaluate("""()=>{
      if(g.event.done||g.difficulty.name!=='Einsteiger')return false;
      for(let i=0;i<350&&!g.event.done;i++){
        if(g.mode==='continue')action('continue');
        step(.05,false);
      }
      if(!g.event.done||g.event.ok||g.rescues)return false;
      pilot('middle',g=>g.n===2);return g.room.kit==='cargo';
    }""")
    page.close()

    # Touch and rotation on the actual offline entry point, unlimited campaign and CRT toggle.
    page = open_page(mobile=True, local=True)
    assert "TIPPEN" in page.inner_text("#prompt").upper()
    shot('touch-menu')
    trigger_checks(page)
    page.evaluate("action('home')")
    page.tap('[data-do=options]')
    quality=page.locator('[data-key=quality]')
    assert quality.input_value()=='auto'
    assert page.evaluate('world.renderer.domElement.width===Math.round(innerWidth*.98)')
    quality.select_option('ultra')
    assert page.evaluate("world.renderer.domElement.width===innerWidth && !world.renderer.getContext().getContextAttributes().antialias")
    page.reload()
    page.wait_for_function('!!window.cabinet',polling=100)
    page.evaluate(HARNESS)
    assert page.evaluate("g.options.quality==='ultra' && world.renderer.domElement.width===innerWidth")
    page.tap('[data-do=options]')
    page.check('[data-key=retro]')
    retro=page.evaluate('world.renderer.domElement.height')
    quality.select_option('auto')
    assert page.evaluate('world.renderer.domElement.height')==retro
    quality.select_option('ultra')
    page.check('[data-key=campaign]')
    page.tap('[data-do=back]')
    page.tap('[data-do=select]')
    page.tap('[data-do=ch2]')
    page.tap('#skip')
    page.evaluate("step(5.62)")
    assert page.evaluate("g.campaign&&g.c===2&&g.mode==='live'&&document.body.classList.contains('retro')")
    target = page.evaluate("aimAt(g.actors.find(a=>a.id==='leap'))")
    page.touchscreen.tap(round(target['x'] * 390), round(target['y'] * 844))
    assert page.evaluate("g.players[0].ammo===7&&g.players[0].hits===1")
    page.tap('[data-do=reload]')
    assert page.evaluate("g.players[0].load>0")
    page.evaluate("step(1.1)")
    assert page.evaluate("g.players[0].ammo===8")
    assert page.evaluate("display.weapons.inspect(0).length===1&&world.renderer.getRenderTarget()===null")
    shot("touch")
    page.set_viewport_size(dict(width=844, height=390))
    page.wait_for_function("Math.abs(world.camera.aspect-844/390)<.01", polling=50)
    page.evaluate("step(.2)")
    shot("landscape")
    target=page.evaluate("g.actors.filter(a=>!a.dead&&a.role==='enemy').map(a=>aimAt(a)).find(Boolean)")
    assert target and page.evaluate("g.options.quality==='ultra'")
    hits=page.evaluate('g.players[0].hits')
    page.touchscreen.tap(round(target['x']*844),round(target['y']*390))
    assert page.evaluate('g.players[0].hits')==hits+1
    for i in range(10):
        page.evaluate("""() => { for(let j=0;j<1000&&g.mode!=='continue';j++)step(.05,false);step(.12) }""")
        assert page.evaluate("g.mode==='continue'")
        page.tap("[data-do=repeat]")
        assert page.evaluate("g.credits===9&&g.n===0&&g.players[0].lives===5")
    page.close()

    # The catalogue link must open the actual game and the large cover must decode.
    page = browser.new_page(viewport=dict(width=1366,height=768))
    page.goto(base + '#spiele')
    card = page.locator('.projects [data-category="action"][data-game="house-of-the-ted"]')
    assert card.count()==1
    assert page.evaluate("""async ()=>{const img=new Image();img.src='assets/thumbnails/house-of-the-ted.webp';
        await img.decode();return img.naturalWidth===1600&&img.naturalHeight===900;}""")
    card.locator('.project').click()
    page.wait_for_url(base+'house-of-the-ted/index.html')
    page.wait_for_selector('#start')
    assert page.is_hidden('#overlay')
    page.close()

    # Two independent devices. Both pads can move simultaneously and reload separately.
    page = open_page()
    page.click('[data-do=duo]')
    page.evaluate("""()=>{g.skip();g.skip();pads=[pad(),pad()];step(5.2);
        pads[0].axes[0]=-.7;pads[1].axes[0]=.9;
        pads[0].buttons[7].pressed=true;pads[1].buttons[7].pressed=true;step(.1);
        pads[0].buttons[2].pressed=true;step(.1)}""")
    assert page.evaluate("g.players[0].load>0&&!g.players[1].load&&g.players[1].ammo===7&&g.players[0].x<.5&&g.players[1].x>.62")
    assert page.evaluate("display.weapons.inspect(0)[0].grip.x<display.weapons.inspect(1)[0].grip.x")
    shot("pads")
    pad_checks(page)
    page.close()

    # Unmodified requestAnimationFrame loop on an emulated mobile viewport.
    page = open_page(mobile=True, freeze=False)
    page.tap('nav [data-do=solo]')
    page.tap('#skip')
    page.tap('#skip')
    page.wait_for_function("g.mode==='live'")
    stats = page.evaluate("""async () => {
      const now=performance.now(),first=cabinet.rendered;
      await new Promise(resolve=>setTimeout(resolve,2500));
      const elapsed=performance.now()-now,frames=cabinet.rendered-first;
      return {frames,elapsed,fps:Math.round(frames*10000/elapsed)/10,
        size:[world.renderer.domElement.width,world.renderer.domElement.height],calls:world.calls};
    }""")
    print('Mobile emulation', stats, flush=True)
    assert stats['frames']>0
    page.close()
    assert not errors, errors


if __name__ == '__main__':
    with GameServer(('127.0.0.1', 0), Files) as server, sync_playwright() as api:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = api.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
        try:
            print(browser.version)
            run(browser, 'http://127.0.0.1:%s/' % server.server_port)
        finally:
            browser.close()
            server.shutdown()
