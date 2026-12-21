"""Check reload contacts on the actual first-person rig, independent of frame pacing."""
import os
from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor

engine = os.getenv("REX_BROWSER", "chrome")
with game_url() as url, sync_playwright() as pw:
    browser = launch(pw, engine)
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    errors = []
    monitor(page, errors)
    page.add_init_script("""
      const native=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>f.name==='frame'?1:native(f);
      localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:false}));
    """)
    page.goto(url)
    page.click("#start", timeout=90000)
    result = page.evaluate("""()=>{
      const {match:m,world:w}=rexGame;
      m.time=10;m.countdown=m.regen=1e5;
      const check=(ok,label)=>{if(!ok)throw Error(Rex.gear[m.item.id].model+' '+label)};
      const start=(id,missing=99,reserve=99,level=0)=>{
        m.give(id);m.item.level=level;m.item.ammo=Math.max(0,m.item.cap-missing);
        m.item.reserve=reserve;m.fill();m.events=[];
      };
      const sample=()=>{
        const root=w.prop(m,m.time,[],16/9,.005,{reduce:false}).parent;
        const fresh=root.getObjectByName('magazine').parent,spent=root.getObjectByName('spent magazine');
        // The Colt now has two physical magazine groups. Measure the visible
        // one at release, withdrawal, insertion and seat, including hand contact.
        if(m.item.id===18)check(fresh.visible||spent.visible,'missing magazine');
        const mag=fresh.visible||!spent?fresh:spent,hand=w.handCam.getObjectByName('support hand');
        return {visible:mag.visible,pos:mag.position.clone(),angle:mag.rotation.x,
          wrist:hand.position.clone().sub(mag.position).applyQuaternion(mag.quaternion.clone().invert()),
          action:root.getObjectByName('action')?.parent};
      };
      const pose=f=>{
        m.reload=m.reloadDuration*(1-f**(1/Rex.gear[m.item.id].reloadPhase));
        return sample();
      };
      const counts=[];
      for(const [id,missing,reserve,level] of [[19,1,10],[19,3,10],[19,6,10],[19,6,2],[27,14,16,3],[41,9,12,3]]){
        start(id,missing,reserve,level);
        const home=w.prop.preview(id,'during-load').getObjectByName('magazine').parent.position.clone();
        let shown=false,cycles=0,beats=0;
        while(m.reload){
          m.tick(.002);
          const q=sample(),seated=m.events.splice(0).some(e=>e.action==='shell');
          if(!shown&&q.visible)cycles++;
          check(seated===(shown&&!q.visible),'round/foley mismatch at '+m.reload);
          if(seated){
            beats++;
            check(q.pos.distanceTo(home)<.012,'round outside gate');
          }
          if(q.visible)check(q.wrist.distanceTo(new THREE.Vector3(-.077,-.049,.048))<1e-6,'lost shell');
          shown=q.visible;
        }
        check(cycles===Math.min(missing,reserve)&&cycles===beats,'stroke count');
        counts.push(cycles);
      }
      for(const id of [18,23,33,38,26,29,40,43,44]){
        start(id);
        const home=pose(.22),out=pose(.43),seat=pose(.64);
        check(out.pos.distanceTo(home.pos)>.1&&home.pos.distanceTo(seat.pos)<1e-7,'seat');
        check(out.wrist.distanceTo(pose(.51).wrist)<1e-7,'lost magazine');
        if(id===33)check(out.pos.y>home.pos.y+.09&&Math.abs(pose(.27).pos.x)<1e-5,'top feed');
        if(id===38)check(out.angle>.4&&pose(.27).pos.z<home.pos.z,'hook');
        if([26,29,43].includes(id)){
          check(pose(.22).action.rotation.x<-.8&&pose(.75).action.rotation.x<-.8,'hinge');
          check(Math.abs(pose(.91).action.rotation.x)<1e-6,'open cover');
        }
        if(id===44||id===18){
          check(pose(.76).action.position.z>.04&&pose(.91).action.position.z<1e-6,'rack');
          start(id,1);
          check(pose(.76).action.position.z<1e-6,'tactical reload');
        }
      }
      for(const id of [19,41,44])for(const rounds of [2,1]){
        m.give(id);m.item.ammo=rounds;m.item.reserve=m.cool=0;m.events=[];m.fire();
        const shot=m.events.find(e=>e.type==='shot'),[rear,front]=Rex.gear[id].cycle;
        const travel=(seconds,pending=[])=>{
          m.time=shot.at+seconds;
          const root=w.prop(m,m.time,pending,16/9,.005,{reduce:false}).parent;
          const moving=root.getObjectByName(id===44?'action':'fore-end').parent;
          return id===41?moving.rotation.x:moving.position.z;
        };
        check(travel(0,[{match:m,shot}])===0,'early cycle');
        check(rounds===1?travel(rear)===0:travel(rear)>.07,'rear stop');
        check(travel(front)<1e-6,'front stop');
      }
      return {shells:counts,magazines:9,cycles:6};
    }""")
    assert not errors, errors
    print(engine, result)
    browser.close()
