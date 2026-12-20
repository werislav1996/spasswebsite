"""Exercise live game rounds and renderer resource lifetimes using an isolated, non-saving session."""
from browser import Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse, json

def exercise(page,base,out):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    page.on('console',lambda m:errors.append(m.text[:500]) if m.type=='error' else None)
    page.goto(base+'?dev')
    page.wait_for_function('!!window.game?.dev?.tick')
    page.locator('#wake').click()
    page.locator('#home [data-do=visit]').click()
    page.evaluate('''()=>{
      const g=game;
      g.dev.speed=0;g.dev.hour=14;g.dev.snap=true;
      g.dev.noAI=true;g.state.settings.quality='high';g.view.resize();
      g.actor.cat.copy(g.world.spots.rug);g.actor.act('sit',100);
    }''')
    # Use the application commands, including the menu dispatch, cancellation and camera reset.
    # The clock advances in fixed increments so background-tab throttling cannot stall a walk.
    result=page.evaluate("""async()=>{
      const {actor:a,view:v,world:w,dev,play:p,command:cmd,scene}=game;
      let t=0;
      const render=()=>v.draw({dt:1/60,t,hour:14,weather:'Sonne',actor:a,play:p,dev});
      const step=()=>{t+=1/30;p.update(1/30);a.update(1/30,{noAI:true,active:p.active,focus:p.focus,hour:14,weather:'Sonne'})};
      const count=()=>{
        const geometries=new Set();
        scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry.uuid)});
        return {objects:scene.children.length,sceneGeometries:geometries.size,...v.renderer.info.memory,programs:v.renderer.info.programs.length}
      };
      // Die Lampe wird vor der Runde auf der typischen Wurfbahn neu platziert.
      const moved=[{x:1.8,z:-.6},{x:1.14,z:.35}];
      for(const point of moved){
        if(!w.place('f36',point,a.cat))throw Error('Lampe nicht verschoben');
      }
      const descents=[];
      for(const key of ['window','pillow','tree','bed','hammock']){
        await cmd('sleep',key);
        for(let i=0;i<1500 && a.action!=='sleep';i++)step();
        if(a.spot!==key || a.action!=='sleep')throw Error('Schlafplatz '+key);
        const height=a.cat.y;
        await cmd('toy','2');
        let jumped=false;
        for(let i=0;i<900 && !scene.getObjectByName('Tennisball');i++){
          step();jumped ||= a.air>0;
        }
        if(!jumped || !p.active || !scene.getObjectByName('Tennisball') ||
           a.cat.y!==0 || !w.free(a.cat))throw Error('Abstieg '+key);
        const sample={key,height,landing:a.cat.toArray()};
        descents.push(sample);
        const coins=game.state.coins;
        if(key==='window'){
          const ball=scene.getObjectByName('Tennisball').position;
          const ray=new THREE.Raycaster(new THREE.Vector3(.35,2,.48),new THREE.Vector3(0,-1,0));
          const rect={width:390,height:844};
          v.camera.quaternion.identity();
          p.pointer('down',ray,100,100,1000,rect);
          p.pointer('up',ray,270,100,1200,rect);
          const xs=[];
          for(let i=0;i<11;i++){
            step();xs.push(ball.x);
            if(!w.free(ball,.07))throw Error('Ball in der Lampe');
          }
          const max=Math.max(...xs);
          if(max<.72 || xs.at(-1)>=max-.08)throw Error('Kein Rückprall '+xs);
          sample.rebound=xs;
        }
        await cmd('cancel');
        for(let i=0;i<90;i++)step();
        if(p.active || scene.getObjectByName('Tennisball') || game.state.coins!==coins)
          throw Error('Verspätete Wertung nach Abbruch '+key);
      }
      if(!w.remove('f36',a.cat))throw Error('Lampe belegt');
      await cmd('room','0');
      for(let i=0;i<1500 && a.route.length;i++)step();
      const cycles=[];
      for(let c=0;c<4;c++){
        for(let i=0;i<28;i++){
          await cmd('open','play');
          if(i<20){await cmd('open','toys');await cmd('toy',String(i));}
          else if(i<26){await cmd('open','games');await cmd('game',String(i-20));}
          else if(i===26){await cmd('open','training');await cmd('train','0');}
          else {await cmd('open','missions');await cmd('mission','0');}
          if(!p.active||p.mode!==(i<20?-1:i-20))throw Error('Runde '+i);
          for(let k=0;k<720&&(k<10||a.moving);k++)step();
          render();
          await cmd('cancel');step();render();
          if(p.active||scene.children.some(o=>o.name.startsWith('NINTENTEDS · ')))throw Error('Abbruch '+i);
        }
        for(let i=5;i>=0;i--){
          // Present the same litter state and flight phase of the birds on each pass.
          game.state.litter=.5;
          v.set('room',i);t+=23-(t%23)+23;render();
        }
        v.set('follow');a.cat.copy(w.spots.rug);a.act('sit',20);step();render();
        cycles.push(count());
      }
      return {moved,descents,cycles,limits: [performance.memory?.usedJSHeapSize,performance.memory?.jsHeapSizeLimit]};
    }""")
    print('Cycles',result)
    prev,last=result['cycles'][-2:]
    for key in ['objects','sceneGeometries','geometries','textures','programs']:
        assert last[key]<=prev[key],result
    page.evaluate("()=>{game.dev.speed=1;game.actor.event(38)}")
    for phase in ['inspect','lost','reach']:
        page.wait_for_function("name=>game.actor.surprise?.phase===name",arg=phase,timeout=15000)
        page.wait_for_timeout(402 if phase=='reach' else 660)
        page.screenshot(path=str(out/('ball-'+phase+'.jpg')),quality=92)
    page.locator('#dock [data-do=call]').click()
    page.wait_for_function("()=>game.actor.action==='handSniff'&&game.actor.greeting",timeout=14000)
    page.wait_for_timeout(800)
    page.screenshot(path=str(out/'begruessung.jpg'),quality=92)
    page.wait_for_function("!game.actor.greeting",timeout=5000)
    assert not errors,errors
    (out/'session.json').write_text(json.dumps(dict(result,errors=errors),indent=2),'utf8')
    print('112 rounds, 24 changes of view, bell and greeting passed.')
if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--output',type=Path,required=True)
    out=cli.parse_args().output.resolve()
    out.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server,sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            page=b.new_page(viewport={'width':880,'height':640})
            exercise(page,f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/',out)
        finally:
            b.close();server.shutdown()
