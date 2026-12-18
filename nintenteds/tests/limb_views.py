"""Local WebGL comparison of the continuous paw mesh and its poses, outside the site."""
from browser import Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse
import base64

SCENE = """async () => {
  const {leg} = await import('../ted/limb.js');
  const {V,createFur} = await import('../ted/fur.js');
  const {createTed} = await import('../ted/model.js');
  const T = THREE, scene = new T.Scene(), cam = new T.PerspectiveCamera(31,innerWidth/innerHeight,.005,16);
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  r.setSize(innerWidth,innerHeight); scene.background=new T.Color(0xe8d7c3);
  const sun=new T.DirectionalLight(0xffebcd,2.15),fill=new T.DirectionalLight(0xffeee3,.65);
  sun.position.set(2,3,1);fill.position.set(-1,1,2);
  scene.add(new T.HemisphereLight(0xfff9ed,0xcab2bd,1.75),sun,fill);
  const ted=createTed(),sample=new T.Group(),mat=createFur(),s=1;
  scene.add(sample,ted.root);
  const limbs=[true,false].map(front=>leg(sample,s,front,mat));
  function draw(eye,focus){
    cam.position.set(...eye);cam.lookAt(...focus);
    r.render(scene,cam);return r.domElement.toDataURL('image/jpeg',.96);
  }
  window.pawStudy=(front,mode)=>{
    sample.visible=true;ted.root.visible=false;
    const l=limbs[front?0:1];
    for(const limb of limbs)limb.skin.visible=limb===l;
    sample.rotation.z=0;
    if(mode==='stand'){
      l.set(V(.073,.35,0),V(.08,.0385,.011),0,0);
      return draw([.285,.138,.358],[.08,.081,.024]);
    }
    const f=V(front?.093:.143,front?-.01:-.109,front?.067:.05);
    l.set(V(.073,front?.155:.116,0),f,0,1,{back:1,side:0,flex:.33,t:.6});
    sample.rotation.z=Math.PI;
    const target=[-f.x,-f.y,f.z];
    return mode==='sole'?draw([-f.x+.035,-f.y+.297,f.z+.104],target):
      draw([-.89,-.02,.28],[-.129,-.033,.053]);
  };
  window.fullStudy=(action,angle)=>{
    sample.visible=false;ted.root.visible=true;
    for(let i=0;i<36;i++)ted.update(1/36,{action:'stand',freezeLook:true});
    ted.time=0;
    for(let i=0;i<60;i++)ted.update((action==='bellyUp'?1.89:1.53)/60,{action,freezeLook:true});
    if(action==='stand')return draw([.1,.32,1.67],[0,.343,.154]);
    if(action==='sit')return draw([.53,.36,1.6],[0,.35,.105]);
    return draw(angle==='over'?[.25,2.37,-.465]:[1.795,.83,.67],[0,.201,.015]);
  };
}"""

def study(page,url,out):
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:500]) if m.type=='error' else None)
    page.goto(url+'tools/study.html')
    page.wait_for_function('typeof pose==="function"')
    page.evaluate("pose('stand')")
    page.evaluate(SCENE)
    def shot(name, src):
        (out/(name+'.jpg')).write_bytes(base64.b64decode(src.split(',')[1]))
    for front in [True,False]:
        for view in ['stand','sole','profile']:
            shot(('front-' if front else 'hind-')+view,
                 page.evaluate('args=>pawStudy(...args)', [front,view]))
    for action in ['stand','sit','backSleep','sideSleep','bellyUp']:
        for view in (['profile','over'] if action in ['backSleep','sideSleep'] else ['profile']):
            shot(action+'-'+view,page.evaluate('args=>fullStudy(...args)',[action,view]))
    assert not errors, errors
    print('13 Chrome WebGL views, no runtime errors')

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--output',type=Path,required=True)
    out=cli.parse_args().output.resolve()
    out.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server, sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            tab=browser.new_page(viewport={'width':704,'height':528})
            study(tab,f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/',out)
        finally:
            browser.close()
            server.shutdown()
