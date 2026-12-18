"""Orbital Dominion offline in Chrome. Mit MIA_SHOTS zusätzlich Bilder sichern."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

repo = Path(__file__).resolve().parents[1]
out = Path(os.environ["MIA_SHOTS"]) if os.environ.get("MIA_SHOTS") else None

def run(browser, source):
    p = browser.new_page(viewport={"width":1440,"height":810},device_scale_factor=1)
    errors = []
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.on("console",lambda e: errors.append(e.text[:280]) if e.type=="error" else None)
    p.context.set_offline(True)
    p.add_init_script('''let tick=1;
      window.requestAnimationFrame=cb=>{window.paint=cb;return tick++};
      window.advance=n=>{const base=performance.now();for(let i=0;i<n;i++)paint(base+(i+1)*120)};
      window.aim=(i)=>{const {view:v}=MIA.session();v.watch=v.game.player;v.view=v.map.views[i];v.preview(0,.01)};
      window.tap=k=>document.querySelector('[data-page="'+k+'"]').click();
    ''')
    p.goto((repo/'miaulennium'/source).as_uri())
    p.evaluate('document.fonts.ready')
    assert not errors,errors
    def shot(name):
        if out:
            p.screenshot(path=out/(name+'.jpg'),quality=94,timeout=12000)
    p.evaluate("advance(1)")
    p.wait_for_timeout(300)
    p.evaluate("advance(1)")
    shot('Start')
    p.evaluate("""() => {tap('quick');document.querySelector('[data-pick="8"]').click();advance(1)}""")
    p.wait_for_timeout(500)
    p.evaluate('advance(1)')
    shot('Auswahl')
    p.evaluate("tap('home');tap('dominion')")
    assert p.evaluate("MIA.session().game.actors.length===8 && !MIA.session().input.touch")
    p.evaluate("document.getElementById('hud').hidden=true")
    p.wait_for_timeout(350)
    assert not errors,errors
    for i in range(8):
        info=p.evaluate('''i=>{const {game:g,view:v}=MIA.session();aim(i);
         return [g.map.id,g.player.weapon,v.r.info.render.calls,v.r.info.render.triangles,v.r.getContext().getError()] }''',i)
        assert info[0]==8 and info[1]==4 and info[2]>10 and info[-1]==0,info
        print('Ansicht',i+1,info, flush=True)
        shot(f'Dominion-{i+1}')
    p.evaluate("""() => {document.getElementById('hud').hidden=false; const {game:g,view:v}=MIA.session(); const draw=v.draw;
        v.draw=()=>{};advance(28);v.draw=draw;advance(1)}""")
    shot('Dock')
    # Gameplay nach der Eröffnungsansage. Modellansichten nutzen danach kontrollierte Positionen.
    p.evaluate("""() => {const {game:g,view:v}=MIA.session();const draw=v.draw;
      g.player.bot=true;v.draw=()=>{};advance(56);g.player.bot=false;v.draw=draw;advance(1)}""")
    shot('Gefecht')
    p.evaluate('''() => {const {game:g}=MIA.session();
       Object.assign(g.player,{x:6,y:11,z:-28,yaw:-.9,pitch:.03});advance(1)}''')
    shot('Aussensteg')
    # Separater Direktstart ohne Restmeldungen oder Effekte aus dem Bot-Gefecht.
    p.reload()
    p.evaluate('document.fonts.ready')
    p.evaluate("tap('dominion')")
    p.wait_for_timeout(350)
    p.evaluate('''() => {const {game:g,view:v}=MIA.session(),a=g.player,draw=v.draw;
        g.step=()=>{};v.draw=()=>{};advance(65);v.draw=draw;
        Object.assign(a,{x:-13,y:7,z:13,yaw:.71,pitch:.01,swap:0,grace:0,dead:false,health:100,
          armor:0,shield:0,hit:0,confirm:0,vx:0,vy:0,vz:0,remote:null});
        for(const n of [4,5,8,9]){a.owned[n]=true;a.ammo[n]=13}
    }''')
    for n in [4,5,8,9]:
        p.evaluate('n=>{MIA.session().game.player.weapon=n;advance(1)}',n)
        assert p.evaluate("document.getElementById('banner').textContent==='' && MIA.session().game.player.weapon") == n
        shot('Modell-'+str(n))
    # Kontrollierter Schaden von rechts, ohne Zufallstreffer im gleichen Bild.
    p.evaluate('''() => {const {game:g}=MIA.session(),a=g.player;
       const enemy=g.actors.find(b=>b.team!==a.team);
       Object.assign(enemy,{x:a.x+4*Math.cos(a.yaw),z:a.z+4*Math.sin(a.yaw),y:a.y,damage:0,dead:false});
       a.health=40;a.armor=40;advance(1)}''')
    shot('Treffer-vorher')
    losses=p.evaluate('''() => {const {game:g}=MIA.session(),a=g.player;
       const enemy=g.actors.find(b=>b.team!==a.team);
       const source={x:enemy.x-a.x,y:0,z:enemy.z-a.z};
       const ok=g.hurt(a,enemy,40,4,false,source);
       advance(1);return [ok,a.health,a.armor,a.confirm]}''')
    assert losses==[True,26,14,0],losses
    shot('Treffer-rechts')
    assert p.evaluate("""() => {
      const {damageHud:h}=MIA.session();
      return h.active.has(2) && !h.critical.hidden && h.health.textContent.trim()==='−14'
        && h.armor.textContent.trim()==='−26';
    }""")
    # Echter gegnerischer Schuss aus dem rechten Sektor. Die Simulation ruht weiterhin
    # zwischen den gezielten Kommandos, die Waffenauflösung läuft unverändert.
    assert p.evaluate("""() => {
      const {game:g,damageHud:h}=MIA.session(),a=g.player,b=g.actors.find(b=>b.team!==a.team);
      h.reset();
      Object.assign(a,{health:100,armor:0,hit:0,confirm:0});
      MIA.resetCombat(b);
      Object.assign(b,{weapon:4,yaw:Math.atan2(a.x-b.x,b.z-a.z),pitch:0,damage:0});
      b.ammo[4]=20;b.owned[4]=true;
      MIA.combat(g,b,{fire:true},1/60);
      advance(1);
      return h.active.has(2) && a.health===55 && a.confirm===0 && b.confirm>0;
    }""")
    # Die Hand- und Weltkameras haben unterschiedliche Sichtfelder. Der sichtbare
    # Anfang des Strahls soll trotzdem genau auf der projizierten Mündung liegen.
    for w,h,fov in [(1440,810,97),(844,390,118),(390,844,75)]:
        p.set_viewport_size(dict(width=w,height=h))
        result=p.evaluate("""fov=>{
          const {game:g,view:v,settings}=MIA.session(),a=g.player;
          // Eine übrig gebliebene Kugel würde beim nächsten Strahl eine Kombo am Spieler auslösen.
          g.projectiles.length=0;
          settings.fov=fov;
          MIA.resetCombat(a);a.weapon=4;a.ammo[4]=20;
          MIA.combat(g,a,{fire:true},1/60);
          const target=v.beams.at(-1).to.clone();
          advance(1);
          const beam=v.fxList.filter(o=>o.shape==='box' && o.size===.06).at(-1).mesh;
          const start=beam.position.clone().multiplyScalar(2).sub(target).project(v.cam);
          const tip=v.guns.get(4).userData.muzzle.getWorldPosition(new THREE.Vector3()).project(v.fpCam);
          const error=Math.hypot(start.x-tip.x,start.y-tip.y);
          MIA.resetCombat(a);
          MIA.combat(g,a,{alt:true},1/60);
          const orb=g.projectiles.at(-1),simulated=[orb.x,orb.y,orb.z];
          advance(1);
          const model=v.missiles.get(orb);
          const offset=model.position.distanceTo(v.muzzle(a,4,1));
          return [error,offset,simulated.every((n,i)=>n===[orb.x,orb.y,orb.z][i])];
        }""",fov)
        assert result[0]<1e-5 and result[1]<1e-5 and result[2], (w,h,result)
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
        run(b,os.getenv('MIA_DOCUMENT','MIAULENNIUM.html'))
        b.close()
