"""Griffe im Studio, in der Werkstatt und in der Hand vergleichen.

python -B -X utf8 tests/griffe.py --bilder ORDNER [--vorher 2c43849] [--gpu]
Die alte Fassung wird aus dem lokalen Git-Objekt gelesen. Beide Durchgänge
nutzen denselben Testaufbau und dieselbe lokale Three.js-Version.
"""
import argparse
import io
import re
import subprocess
import zipfile
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright
from browser import GAME, Handler

PROBE = """async () => {
 const A=await import('./arms.js'),W=await import('./weapons.js');
 const {plateLight}=await import('./arms-mesh.js');
 const {validConfig,config}=await import('./ausruestung.js');
 const T=THREE,r=new T.WebGLRenderer({antialias:true}),rig=A.createArms();
 const cam=new T.OrthographicCamera(-128,128,84,-84,1,2000);
 const scene=new T.Scene(),out={},dt=1/60;
 const haupt=[
  ['pistol','factory'],['revolver','wood'],['eagle','chrome'],
  ['g18','tape'],['carbine','rubber'],['mp5','contour'],
  ['harpoon','wet'],['scar','rush'],['m60','weight']
 ];
 const vorn=[
  ['carbine','rubber','vertical',-316,-85],['mp5','contour','kurz',-240,-64],['akm','wood','schraeg',-303,-62],
  ['scar','rush','angled',-344,-63],['mp7','rubber','fold',-164,-75],['aug','tape','fold',-198,-78],
  ['harpoon','wet','loop',-308,-55],['mg42','wood','carrier',-322,63],['m60','wide','vertical',-389,-91]
 ];
 const praxis=[
  ['pistol','rush'],['revolver','wood'],['eagle','chrome'],
  ['mp5','contour','kurz'],['carbine','rubber','vertical'],['akm','wood','schraeg'],
  ['scar','weight','angled'],['mp7','rubber','fold'],['harpoon','wet','loop']
 ];
 let bilder=0;
 for(const [name,liste,breite,hoehe] of [['haupt',haupt,480,315],['vorn',vorn,480,315],['werkstatt',praxis,560,315],['hand',praxis,560,315]]){
  const tafel=document.createElement('canvas'),ctx=tafel.getContext('2d');
  tafel.width=breite*3;tafel.height=hoehe*3;
  r.setSize(breite,hoehe);r.setClearColor(0x625c59);plateLight(breite,hoehe,0);
  for(const [i,[id,grip,support='none',z=-6,y=-64]] of liste.entries()){
   const s={w:W.createWeapons(),t:4,practice:true,p:{x:0,y:0,z:0,pitch:0,yaw:0,hp:100,speed:0,ground:true}};
   const g=s.w.slots[0]=W.makeGun(id);
   Object.assign(g,{grip,support});
   if(!validConfig(g,null,config(g)))throw Error([id,grip,support].join('/'));
   r.clear();
   if(name==='haupt'||name==='vorn'){
    const o=A.benchModel(id,g);
    scene.add(o);
    cam.position.set(-600,y+82,z+205);cam.lookAt(0,y,z);cam.updateMatrixWorld();
    r.render(scene,cam);
    scene.remove(o);
   }else{
    if(name==='werkstatt')s.montage={gun:g,time:.73};
    rig.render(r,s,dt);
   }
   const gl=r.getContext();if(gl.getError()!==gl.NO_ERROR)throw Error(id+' WebGL');
   const x=i%3*breite,v=Math.floor(i/3)*hoehe;
   ctx.drawImage(r.domElement,x,v);
   const titel=id+'  /  '+(name==='vorn'?support:grip);
   ctx.font='bold 14px monospace';
   ctx.fillStyle='#17191d';ctx.fillRect(x,v,ctx.measureText(titel).width+26,23);
   ctx.fillStyle='#ffcf79';ctx.fillText(titel,x+12,v+16);
   bilder++;
  }
  out[name]=tafel.toDataURL('image/png').split(',')[1];
 }
 return {bilder,out};
}"""


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--bilder',required=True,type=Path)
    cli.add_argument('--gpu',action='store_true')
    cli.add_argument('--vorher')
    args=cli.parse_args()
    if args.vorher and not re.fullmatch('[0-9a-f]{7,40}',args.vorher):
        cli.error('Als Ausgangsstand bitte eine lokale Git-Commit-ID verwenden.')
    args.bilder.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            for ref in ([args.vorher] if args.vorher else [])+[None]:
                page=browser.new_page()
                fehler=[]
                page.on('pageerror',lambda e:fehler.append(str(e)))
                page.on('console',lambda m:fehler.append(m.text) if m.type=='error' else None)
                page.route('**/griffprobe',lambda q:q.fulfill(content_type='text/html',body='<link rel="icon" href="data:,"><script src="../assets/cast/three.min.js"></script>'))
                if ref:
                    raw=subprocess.check_output(['git','archive','--format=zip',ref,'--','*.js'],cwd=GAME)
                    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
                        vorher={k:archive.read(k) for k in archive.namelist() if k.endswith('.js')}
                    def stand(q):
                        name=urlsplit(q.request.url).path.removeprefix('/fehldruck/')
                        if name not in vorher:
                            q.fulfill(status=404)
                        else:
                            q.fulfill(content_type='text/javascript',body=vorher[name])
                    page.route('**/fehldruck/**.js',stand)
                page.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/griffprobe')
                result=page.evaluate(PROBE)
                assert not fehler,fehler
                for k,bild in result['out'].items():
                    (args.bilder/f'{ref or "aktuell"}-{k}.png').write_bytes(b64decode(bild))
                print(ref or 'Arbeitsstand',result['bilder'],'Ansichten',flush=True)
                page.close()
        finally:
            browser.close()
            srv.shutdown()


if __name__=='__main__':
    main()
