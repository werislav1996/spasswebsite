"""Check the actual near muzzle, window jamb, spell endpoint and echo draw in WebGL."""
import os

from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor

SETUP = """
()=>{
  const w=rexGame.world,opts={reduce:false},results=[];
  const check=(ok,label)=>{if(!ok)throw Error(label)};
  const draw=(m,dt=0)=>{
    w.begin(m,opts);
    for(const e of m.events.splice(0))w.event(e,m);
    w.update(m,dt,m.time,opts);
  };
  const ready=(id,pitch=0)=>{
    const m=new Rex.Match(()=>0);m.time=12;m.give(id);m.cool=0;
    m.player.pitch=pitch;w.resize();
    for(const dt of [.5,.6,.2]){m.time+=dt;draw(m,dt)}
    return m;
  };
  const guest=(m,d)=>{
    m.spawn();
    return Object.assign(m.enemies[0],{x:0,z:m.player.z-d,hp:1000,type:0,inside:true,stage:'walk'});
  };
  for(const distance of [.5,1,3]){
    const m=ready(1),e=guest(m,distance);
    const origin={x:0,y:1.56,z:m.player.z};
    const bore=w.shotMuzzle(m,{},origin);
    check(bore.z<origin.z-.6,'posed muzzle');
    m.fire();draw(m);
    if(distance===.5)check(!w.corn[0].visible&&m.projectiles[0].blocked,'no oversized kernel');
    for(let j=0;j<25&&m.projectiles.length;j++){m.time+=.016;m.tickCorn(.016)}
    const pulse=m.events.find(e=>e.type==='pulse');
    check(e.hp<1000&&m.hits===1&&pulse.z>e.z,'near shot '+distance);
    results.push([distance,bore.z,pulse.z]);draw(m,.016);
  }
  for(const id of [9,47]){
    const m=ready(id,.06),e=guest(m,4);
    m.fire();draw(m);e.x+=.4;m.player.x-=.5;
    m.time+=.31;m.tickMagic(.31);
    const arc=m.events.find(e=>e.type==='arc');
    const old=w.fx.length;
    w.event(arc,m);
    const added=w.fx.slice(old);
    check(added.length===1&&added[0].echo,'an echo drew a full line');
    check(added[0].obj.position.distanceTo(arc.echo)<1e-8,'detached echo');
    m.events=[];draw(m,.016);
    check(added[0].obj.children.every(q=>q.geometry===w.waveCircle),'wrong echo shape');
    draw(m,.2);check(!added[0].obj.parent,'echo not retired');
  }
  for(const id of [13,14]){
    const m=ready(id,.055);guest(m,4.5).x=.18;
    m.fire();
    const shot=m.events.find(e=>e.type==='shot'),hit=shot.contacts[0];
    draw(m);
    const beam=w.fx.find(q=>id===13?q.bolt:q.obj.geometry?.type==='BoxGeometry'&&q.obj.scale.z>2);
    const end=id===13?beam.end:beam.obj.localToWorld(new THREE.Vector3(0,0,.5));
    check(end.distanceTo(hit)<1e-6,'beam missed the contact '+id);
  }
  const m=ready(18),frame=Rex.windows[1];
  m.boards[1]=0;
  m.enemies=Rex.windows.filter(a=>a!==frame).map(entry=>({entry,inside:false}));
  m.spawn();const e=m.enemies.at(-1);m.enemies=[e];m.stepEnemy(e,.68);
  Object.assign(m.player,{x:7.4828949633,z:26.8922974925,yaw:.9664636347});
  draw(m,0);
  m.fire();
  const shot=m.events.find(e=>e.type==='shot');
  // This grazing sight ray is identical. The landscape bore crosses the
  // jamb, while its narrower portrait pose still clears the opening.
  if(innerWidth>innerHeight){
    check(shot.blocked&&!shot.contacts.length&&shot.ends[0].surface==='wood','straight through jamb');
  }else{
    check(!shot.blocked&&shot.contacts[0]?.enemyId===e.id,'false block inside the opening');
  }
  results.push(['jamb',!!shot.blocked,shot.muzzle.x,shot.muzzle.z]);
  draw(m);
  check(!w.renderer.getContext().isContextLost(),'lost WebGL');
  return results;
}
"""

if __name__ == "__main__":
    with game_url() as url, sync_playwright() as pw:
        browser = launch(pw, os.getenv("REX_BROWSER", "chrome"))
        page = browser.new_page()
        errors = []
        monitor(page, errors)
        page.add_init_script("""
          const raf=requestAnimationFrame.bind(window);
          window.requestAnimationFrame=fn=>fn.name==='frame'?1:raf(fn);
          localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,reduce:false,touchOpt:false}));
        """)
        page.goto(url)
        page.click("#start")
        for width, height in [(844, 390), (390, 844)]:
            page.set_viewport_size({"width": width, "height": height})
            print(browser.version, width, height, page.evaluate(SETUP), flush=True)
        assert not errors, errors
        browser.close()
