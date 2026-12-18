"""Prüft Berührungen, Pfotenpflege, Zielkontakt und abgebrochene Tricks am echten Spielmodell."""
import argparse
import base64
import json
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Server, ThreadingHTTPServer, observe_page
from motion_review import SCENE

REVIEW = """
window.review=()=>{
  c={id:'gesture'};reset();
  const tongue=ted.head.getObjectByName('Zungenspitze');
  if(!tongue)throw Error('Zungenspitze fehlt');
  const cam=new T.PerspectiveCamera(32,W/H,.01,15),frames={},metrics={};
  sun.position.set(2.6,4.9,1.4);scene.background=new T.Color(0xead7c0);
  const wash=['wash','groom'], finger={zone:'cheekL',dir:-1,along:.8,power:1};
  const targets={bat:vec(.098,.061,.43),catch:vec(-.105,.51,.427)};
  const surface=(leg,tip)=>{
    const g=leg.skin.geometry,attr=g.attributes.position;
    const local=leg.skin.worldToLocal(tip.clone()),centre=leg.skin.worldToLocal(leg.paw.getWorldPosition(vec()));
    const tri=new T.Triangle(),near=vec(),closest=vec();
    let distance=Infinity;
    // Measure the continuous skin rather than the closest tessellation point.
    for(let i=0;i<g.index.count;i+=3){
      tri.a.fromBufferAttribute(attr,g.index.getX(i));
      if(tri.a.distanceToSquared(centre)>.09**2)continue;
      tri.b.fromBufferAttribute(attr,g.index.getX(i+1));
      tri.c.fromBufferAttribute(attr,g.index.getX(i+2));
      tri.closestPointToPoint(local,near);
      const d=local.distanceToSquared(near);
      if(d<distance){distance=d;closest.copy(near)}
    }
    const offset=leg.skin.localToWorld(closest).sub(tip);
    return {tipGap:round(Math.sqrt(distance)*1000),tipToPawMm:offset.multiplyScalar(1000).toArray().map(round)};
  };
  function run(id,steps,time,shots){
    const m=metrics[id]={maxPawMm:0,maxHeadMm:0,peakYaw:0,maxPawChange:0,licks:0,probe:{}};
    const focus=targets[id],clean=wash.includes(id);
    const initial=clean||id==='touch'?'sit':'stand';
    feather.visible=id==='catch';ball.visible=id==='bat';
    if(focus)(feather.visible?feather:ball).position.copy(focus);
    const aim=clean?vec(0,.374,.09):vec(0,.38,.05);
    cam.position.set(clean?-1.24:1.16,clean?.91:1.08,clean?1.12:1.72);cam.lookAt(aim);
    let before,velocities,rot,peak=0;
    for(let i=-80;i<=time;i++){
      const [start,action,pet,turn]=i<0?[0,initial]:steps.findLast(row=>row[0]<=i);
      ted.update(dt,{action,turn,pet,focus:i>=0?focus:null,freezeLook:true,onLick:()=>{if(i>=0)m.licks++}});
      ted.root.updateMatrixWorld(true);
      const pos=ted.legs.map(l=>l.paw.getWorldPosition(vec()));pos.push(ted.head.getWorldPosition(vec()));
      const q=ted.head.getWorldQuaternion(new T.Quaternion());
      if(i>=0){
        const vs=pos.map((p,j)=>p.clone().sub(before[j]));
        const paw=round(1000*Math.max(...vs.slice(0,4).map(v=>v.length())));
        if(paw>m.maxPawMm){m.maxPawMm=paw;m.peakFrame=i}
        if(velocities){
          const change=round(1000*Math.max(...vs.slice(0,4).map((v,j)=>v.distanceTo(velocities[j]))));
          if(change>m.maxPawChange){m.maxPawChange=change;m.changeFrame=i}
        }
        velocities=vs;
        m.maxHeadMm=Math.max(m.maxHeadMm,round(vs[4].length()*1000));
        m.peakYaw=Math.max(m.peakYaw,round(q.angleTo(rot)*180/Math.PI));
        if(focus&&i>=8&&i<=21){
          const toeGap=Math.min(...ted.legs.slice(id==='bat'?1:0,2).map(l=>l.paw.localToWorld(vec(0,0,.045)).distanceTo(focus)));
          m.minTargetMm=Math.min(m.minTargetMm??Infinity,round(toeGap*1000));
        }
        if(shots.includes(i)){
          m.probe[i]={...surface(ted.legs[0],tongue.getWorldPosition(vec())),height:round(pos[0].y*1000),
            frontR:round(pos[1].y*1000),head:pos[4].toArray().map(round),angle:round(ted.rest.angle),open:round(ted.open)};
          if(id==='jump')cam.position.set(1.46,1.14,2.18),cam.lookAt(0,.62,.08);
          r.render(scene,cam);frames[id+'-'+i]=r.domElement.toDataURL('image/jpeg',.93).split(',')[1];
        }
        peak=Math.max(peak,pos[0].y,pos[1].y);
      }
      before=pos;rot=q;
    }
    m.maxHeight=round(peak*1000);
  }
  run('wash',[[0,'wash']],149,[8,31,50,68,84,98,113,143]);
  run('groom',[[0,'groom'],[77,'sit']],130,[31,50,115]);
  run('bat',[[0,'bat'],[21,'stand']],65,[5,13,36,61]);
  run('catch',[[0,'catch'],[19,'stand']],66,[6,13,23,51]);
  run('touch',[[0,'pet',finger],[25,'pet',{...finger,zone:'cheekR',dir:1}],
    [53,'brush',{...finger,zone:'chin',brush:true}],[81,'pet',{...finger,zone:'back',dir:1}],
    [110,'sit']],168,[0,22,48,75,103,165]);
  run('jump',[[0,'highJump'],[28,'stand']],89,[20,27,28,44,65]);
  run('roll',[[0,'roll'],[38,'stand']],109,[23,37,38,39,49,68,109]);
  run('turn',[[0,'stand',null,3.2],[65,'stand',null,0]],95,[15,48,93]);
  // A completed reach must stay finished even when the toy keeps moving.
  c={id:'play',steps:[[0,'pounce'],[.65,'feather']]};reset();
  const featherRun=metrics.feather={maxPawMm:0,lateRise:0,settledHeight:0};
  let previous=null;
  for(let i=0;i<154;i++){
    move();
    const pair=ted.legs.slice(0,2).map(l=>l.paw.getWorldPosition(vec()));
    if(previous)for(const [j,p] of pair.entries()){
      featherRun.maxPawMm=Math.max(featherRun.maxPawMm,round(p.distanceTo(previous[j])*1000));
      // The trailing paw can still be descending at 1.83 s. Test for renewed
      // upward motion, then verify that both paws finish on the floor.
      if(i>=110)featherRun.lateRise=Math.max(featherRun.lateRise,round((p.y-previous[j].y)*1000));
      if(i>=142)featherRun.settledHeight=Math.max(featherRun.settledHeight,round(p.y*1000));
    }
    previous=pair;
  }
  return {frames,metrics};
};
"""

def main(out):
    out.mkdir(parents=True, exist_ok=True)
    errors=[]
    with ThreadingHTTPServer(('127.0.0.1',0), Server) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
        try:
            page=browser.new_page(viewport={'width':480,'height':350})
            observe_page(page,errors)
            url=f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/gesture-review.html'
            body=SCENE.rsplit('</script>',1)[0]+REVIEW+'</script>'
            page.route(url, lambda route: route.fulfill(body=body,content_type='text/html; charset=utf-8'))
            page.goto(url)
            page.wait_for_function('typeof window.review==="function"',timeout=14000)
            data=page.evaluate('review()')
            for name,jpg in data['frames'].items():
                (out/(name+'.jpg')).write_bytes(base64.b64decode(jpg))
            report=data['metrics']
            (out/'gestures.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),'utf-8')
            for name,m in report.items():
                print(name,{key:val for key,val in m.items() if key!='probe'},flush=True)
            assert not errors,errors
        finally:
            browser.close()
            server.shutdown()
    for name in ['wash','groom']:
        assert report[name]['licks']>=2
        for i in ['31','50']:
            assert report[name]['probe'][i]['tipGap']<4,(name,report[name]['probe'][i])
    assert report['wash']['probe']['84']['height']>report['wash']['probe']['50']['height']+120
    assert report['wash']['probe']['143']['height']<55
    for name in ['bat','catch']:
        assert report[name]['minTargetMm']<87,name
    assert report['catch']['maxPawMm']<65
    assert report['bat']['probe']['61']['frontR']<50
    assert report['touch']['maxHeadMm']<26 and report['touch']['peakYaw']<9
    assert report['jump']['maxHeadMm']<65 and report['jump']['maxHeight']>560
    assert report['roll']['maxPawMm']<75
    assert report['turn']['maxHeight']>60
    assert report['feather']['maxPawMm']<55
    assert report['feather']['lateRise']<2
    assert report['feather']['settledHeight']<50


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',type=Path,required=True)
    main(parser.parse_args().output.resolve())
