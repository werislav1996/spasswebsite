"""Die 47 Waffen in der echten Werkstattansicht aus drei Blickrichtungen prüfen.
python -B -X utf8 tests/arsenal47-bild.py [--bilder Ordner] [--gpu]
"""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

LAUF = """async bilder=>{
 const W=await import('./weapons.js'),A=await import('./arms.js');
 const {groups,canPair,capacity,config,validConfig}=await import('./ausruestung.js');
 const {neu47}=await import('./werkstatt-teile.js');
 const r=new THREE.WebGLRenderer({antialias:true}),rig=A.createArms(),dt=1/60;
 r.setClearColor(0x635c58);
 const tafel=document.createElement('canvas'),ctx=tafel.getContext('2d');
 const check=(q,t)=>{if(!q)throw Error(t)};
 const {alle142}=await import('./tests/arsenal142-liste.mjs');
 const {alt47}=await import('./tests/arsenal63-liste.mjs');
 const katalog=Object.keys(W.GUNS).filter(x=>x!=='dual');
 check(katalog.length===alle142.length&&alle142.every(id=>katalog.includes(id)),'Gesamtkatalog');
 // Dieselbe Modellgruppe wie in arsenal47-bild.mjs, in der Reihenfolge der Bildtafeln.
 const liste=katalog.filter(id=>alt47.includes(id));
 check(liste.length===47&&neu47.every(id=>liste.includes(id)),'Arsenal 47');
 window.pics={};
 const auswahl={
  revolver:{muzzle:'suppressor',silencer:true,laser:'on',grip:'wood'},
  mp5:{schaft:'telescopic',optic:'hybrid',support:'vertical'},
  rifle:{schaft:'precision',support:'bipod',optic:'scope'},eagle:{muzzle:'suppressor',silencer:true},
  lmg:{muzzle:'suppressor',silencer:true},lever:{muzzle:'suppressor',silencer:true,grip:'wood'},double:{muzzle:'suppressor',silencer:true,grip:'leather'},
  shield:{muzzle:'suppressor',silencer:true},mg42:{muzzle:'suppressor',silencer:true},m82:{muzzle:'suppressor',silencer:true},
  g18:{akimbo:true,muzzle:'suppressor',silencer:true,magazine:'extra'},mp7:{akimbo:true,support:'fold',muzzle:'suppressor',silencer:true},
  p90:{magazine:'clear'},g36c:{magazine:'coupled',optic:'hybrid'},scar:{support:'flamme'},
  carbine:{support:'flamme'},spas:{schaft:'fold'},harpoon:{support:'reel',optic:'ring'},
  nail:{extra:'clear',magazine:'long',support:'guard'},flamer:{optic:'screen',magazine:'light'},rivet:{extra:'gauge',magazine:'extra'},bar:{extra:'glow'},
  quad:{extra:'gauge',grip:'carry',optic:'frame'},gatling:{magazine:'pack',extra:'cooling',optic:'reflex',temp:.75},aa12:{magazine:'drum'},
  aug:{magazine:'clear',support:'fold'},bizon:{magazine:'long'},vector:{magazine:'drum'},m60:{support:'bipod',muzzle:'suppressor',silencer:true}
 };
 let zaehler=0,anker=0;
 for(const [breite,hoehe,nx,ny,links] of [[480,270,4,4,false],[390,844,3,2,false],[844,390,3,3,true]]){
  r.setSize(breite,hoehe);tafel.width=nx*breite;tafel.height=ny*hoehe;
  for(const [i,id] of liste.entries()){
   const s={t:6,practice:true,w:W.createWeapons(),p:{x:0,y:0,z:0,speed:0,ground:true,yaw:0,pitch:0}};
   const g=s.w.slots[0]=W.makeGun(id);
   Object.assign(g,auswahl[id]||{});
   check(validConfig(g,null,config(g)),id+' Profil');
   g.mag=capacity(g);if(g.akimbo){g.left=g.mag;g.leftLoaded=true;}
   if(g.magazine==='coupled'){g.zweitMag=11;g.zweitAktiv=false;}
   if(g.support==='flamme')g.under={active:true,rounds:Array(18).fill('normal')};
   s.montage={gun:g,time:.7,left:links,narrow:breite<hoehe};
   r.clear();rig.render(r,s,dt);
   const pos=rig.anchors();
   for(const feld of groups(g)){
    const xy=pos[feld.key];
    check(xy&&Number.isFinite(xy.x+xy.y)&&xy.x>0&&xy.x<1&&xy.y>0&&xy.y<1,
        id+' '+feld.key+' '+breite+' '+JSON.stringify(xy));anker++;
   }
   const fehler=r.getContext().getError();check(!fehler,id+' WebGL '+fehler);
   zaehler++;
   if(!bilder||breite!==480&&!neu47.includes(id))continue;
   const k=i%(nx*ny),x=(k%nx)*breite,y=Math.floor(k/nx)*hoehe;
   if(k===0)ctx.clearRect(0,0,tafel.width,tafel.height);
   ctx.drawImage(r.domElement,x,y);ctx.fillStyle='#15161a';ctx.fillRect(x,y,132,21);
   ctx.fillStyle='#f6b953';ctx.font='bold 14px monospace';ctx.fillText(id,x+8,y+16);
   if(k===nx*ny-1||i===liste.length-1||breite!==480&&i===15)
    window.pics[breite+'-'+Math.floor(i/(nx*ny))]=tafel.toDataURL('image/jpeg',.9).split(',')[1];
  }
 }
 return {modelle:liste.length,ansichten:zaehler,anker};
}"""

def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--bilder',type=Path)
    parser.add_argument('--gpu',action='store_true')
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        chrome=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        page=chrome.new_page()
        fehler=[]
        page.on('pageerror',lambda e:fehler.append(str(e)))
        page.on('console',lambda m:fehler.append(m.text) if m.type=='error' else None)
        page.route('**/bildprobe',lambda q:q.fulfill(content_type='text/html',body='<link rel="icon" href="data:,"><script src="../assets/cast/three.min.js"></script>'))
        try:
            page.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/bildprobe')
            print(page.evaluate(LAUF,bool(args.bilder)),flush=True)
            assert not fehler,fehler
        finally:
            if args.bilder:
                args.bilder.mkdir(parents=True,exist_ok=True)
                for key,bild in page.evaluate('window.pics||{}').items():
                    (args.bilder/f'{key}.jpg').write_bytes(b64decode(bild))
            chrome.close()
            srv.shutdown()

if __name__=='__main__':
    main()
