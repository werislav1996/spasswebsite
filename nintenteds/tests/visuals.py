"""Deterministic camera poses and time series using the live developer build, not static assets."""
from browser import ROOT, Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse, json
import base64

# name, motion, place, orbit, pitch, zoom, simulated seconds
STUDIES=[
 ('frontal','sit','blanket',0,.073,.84,1.4),('seitlich','stand','rug',1.57,.102,1.13,1.1),
 ('hinten','stand','rug',3.14159,.255,1.05,1.16),('dreiviertel','stand','rug',.789,.23,.93,1.31),
 ('sitzend','sit','blanket',.23,.084,.9,1.3),('liegend','lie','blanket',.59,.18,.74,1.25),
 ('schlafend','sleep','blanket',-.64,.21,.74,1.16),('gaehnen','yawn','blanket',.27,.15,.8,1.21),
 ('augen-zu','blink','blanket',0,.13,.86,1.25),('fressen','eat','food',1.05,.49,.93,1.12),
 ('trinken','drink','water',.84,.52,.93,1.17),('spielen','bat','rug',-.5,.31,.99,.33),
 ('springen','jump','rug',.92,.24,1.23,.535),('sofa','lie','sofa',.55,.47,.89,1.16),
 ('fensterbank','sit','window',.12,.13,.98,1.23),('garten','tilt','grass',.17,.16,1.05,1.06),
 ('pflege','groom','mat',.45,.21,.9,1.21),('milchtritt','knead','blanket',-.62,.31,1,.85)]
SCRIPT="""async ([name,action,spot,angle,pitch,zoom,seconds])=>{
  const {actor:a,ted,view:v,world,play,scene,state,dev}=game;
  game.paused=true;game.hidden=true;dev.snap=true;dev.hour=12.8;
  v.set('follow');v.angle=angle;v.pitch=pitch;v.zoom=zoom;v.resize();
  a.stop();a.cat.copy(world.spots[spot]);a.spot=spot;ted.root.rotation.y=0;
  a.act(action,60);ted.time=0;state.food=.92;state.water=.86;
  const go=(act,dt)=>ted.update(dt,{action:act,quality:'high',freezeLook:true,light:.88});
  for(let i=0;i<18;i++)go('stand',1/18);
  for(let i=0;i<36;i++)go(action,seconds/36);
  const render=()=>v.draw({dt:.02,t:14,hour:12.8,weather:'Sonne',actor:a,play,intro:false,menu:false,dev});
  if(name==='spielen'){
    const {toyModel}=await import('./toys/objects.js');const ball=toyModel(1);
    scene.add(ball);ball.position.copy(a.cat);ball.position.z+=.47;ball.position.y+=.064;
    render();scene.remove(ball);
  } else render();
  return game.canvas.toDataURL('image/jpeg',.93);
}"""
def visuals(page,base,out):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text[:400]) if m.type=='error' else None)
    page.goto(base+'?dev')
    page.wait_for_function('!!window.game?.dev?.tick',timeout=9000)
    page.evaluate("""()=>{game.visit();game.paused=true;game.state.settings.quality='high';game.view.resize();
      document.querySelector('#ui').hidden=true;document.querySelector('#ted-dev').hidden=true;}""")
    def write(name,uri):
        (out/(name+'.jpg')).write_bytes(base64.b64decode(uri.split(',')[1]))
    for params in STUDIES: write(params[0],page.evaluate(SCRIPT,params))
    for i,name in enumerate(['wohnzimmer','kueche','schlafzimmer','bad','spielzimmer','garten']):
        write('raum-'+name,page.evaluate("""i=>{
          const {view:v,actor:a,ted,world:w,play,dev}=game;
          v.set('room',i);v.pitch=.68;v.zoom=.94;
          a.cat.copy(w.centers[i]);a.act('sit',22);ted.update(1,{action:'sit'});
          v.draw({dt:0,t:13,hour:13,weather:'Sonne',actor:a,play,dev});
          return game.canvas.toDataURL('image/jpeg',.92);
        }""",i))
    # The movement driver traverses a real edge of the navigation graph. Do not warp between frames.
    for name in ['walk','run','jump','knead','yawn','sit','lie','stand','drink','wash','bat','sleep','pet','eat','catch']:
        data=page.evaluate("""name=>{
          const {view:v,actor:a,world:w,ted,play,dev}=game;
          const target=name==='jump'||name==='pet'||name==='knead'?'blanket':name==='drink'?'water':name==='eat'?'food':'rug';
          v.set('follow');v.angle=name==='jump'||name==='walk'||name==='run'?1.47:-.17;v.pitch=.249;
          v.zoom=name==='jump'?1.27:1; a.stop();a.cat.copy(w.spots[target]);ted.root.rotation.y=0;
          const step=()=>{play.update(1/60);a.update(1/60,{active:play.active,noAI:!play.active,hour:13,light:1,quality:'high',focus:play.focus});};
          a.act(name==='stand'?'lie':'stand',10);for(let i=0;i<58;i++)step();
          if(name==='bat'){
            play.game(1);
            for(let j=0;j<300&&!play.framing;j++)step();
            const ray=new THREE.Raycaster();
            ray.setFromCamera(new THREE.Vector2(0,0),v.camera);
            play.pointer('down',ray,230,340);
            for(let j=0;j<12;j++)step();
            play.pointer('up',ray,302,340);
            for(let j=0;j<600&&a.action!=='bat';j++)step();
            if(a.action!=='bat')throw Error('No approach to the ball');
            v.angle=a.yaw()+.93;
          }else if(name==='jump')a.go({x:0,z:-1.06,y:0,room:0},'stand',3);
          else if(name==='walk'||name==='run')a.go({x:.43,z:2.24,y:0,room:0,gait:name},'stand',3);
          else a.act(({stand:'rise',sit:'settle',lie:'fold',pet:'sit'})[name]||name,6);
          const frames=[],stride=({run:7,jump:8,walk:12,bat:6,pet:11,catch:6})[name]??16;
          for(let i=0;i<7;i++){
            for(let j=0;j<stride;j++){
              if(name==='pet'&&i<5)a.stroke('chin',.23,1,1);
              step();
            }
            v.draw({dt:.02,t:14+i*stride/60,hour:13,weather:'Sonne',actor:a,play:{},dev});
            frames.push(game.canvas.toDataURL('image/jpeg',.82));
          }
          if(name==='bat')play.stop();
          return frames
        }""",name)
        for i,uri in enumerate(data):write(f'{name}-{i+1}',uri)
    poses=page.evaluate("""async()=>{
        const {motions}=await import('./ted/model.js'),{ted}=game;
        for(const hz of [15,30,60,120]){
          for(const action of Object.keys(motions)){
            for(let i=0;i<hz*.37;i++)ted.update(1/hz,{action});
            for(const l of ted.legs){
              if(!l.joints.every(v=>[v.x,v.y,v.z].every(Number.isFinite)))throw Error(action);
            }
            if(!Number.isFinite(ted.open)||!Number.isFinite(ted.headHeight))throw Error(action);
            if(action==='wash'&&ted.legs[1].paw.position.y>.065)throw Error('Stützpfote bei '+hz+' Hz');
          }
        }
        return Object.keys(motions);
    }""")
    print(len(poses),'motion states, 4 step sizes,',len(STUDIES),'poses, 6 rooms and 15 sequences. Errors:',errors)
    (out/'motions.json').write_text(json.dumps(poses),'utf8')
    assert not errors
if __name__=='__main__':
    cli=argparse.ArgumentParser();cli.add_argument('--output',type=Path,required=True)
    out=cli.parse_args().output.resolve();out.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server,sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try: visuals(b.new_page(viewport={'width':840,'height':620}),f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/',out)
        finally:b.close();server.shutdown()
