"""WebP aus den Spielmodellen von Unreal Tedament, ohne laufenden Webserver.

Aus dem Hauptordner von spasswebsite, mit Python 3, Playwright und Chrome:
  python tools/miaulennium-model-art.py --check
  python tools/miaulennium-model-art.py --arsenal
  python tools/miaulennium-model-art.py --icons
  python tools/miaulennium-model-art.py

--check rendert und prüft nur im Arbeitsspeicher. --arsenal schreibt nur
die vier Symbole für Schockgewehr, Fusion Link, Splitterkanone und Raketenwerfer.
--icons schreibt alle 13 Waffensymbole. Ohne Option werden genau
miaulennium/icons/0..12.webp und miaulennium/portraits/4..15.webp ersetzt.
Die vier Originalporträts aus assets/cast bleiben unverändert. Farben und
WebP-Kompression können je nach Chrome-Version leicht abweichen.
"""

import argparse
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "miaulennium"

RENDER = r"""
async photos => {
  const M = MIA, T = THREE;
  M.asset = url => photos[url.split('/').pop()];
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true});
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xd1e4ff, 0x705a63, 1.76));
  function lamp(x,y,z,color,power) {
    const light = new T.DirectionalLight(color, power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  lamp(-3,6,-4,0xffe4c9,2.4);
  lamp(4,3,4,0x76cdff,2.29);
  lamp(2,0,-3,0xffb58c,.51);

  const assets = {};
  function render(name,object,camera,width,height,quality,sampling=1) {
    renderer.setSize(width*sampling,height*sampling);
    scene.add(object);
    renderer.render(scene,camera);
    scene.remove(object);
    const card = document.createElement('canvas');
    card.width=width;
    card.height=height;
    const ctx=card.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(renderer.domElement,0,0,width,height);
    const pixels=ctx.getImageData(0,0,width,height).data;
    let visible=0;
    for(let i=3;i<pixels.length;i+=4) if(pixels[i]>0) ++visible;
    if(visible<width*height*.08||visible===width*height) throw Error(name+' ist leer oder undurchsichtig');
    assets[name]=card.toDataURL('image/webp',quality);
  }

  const faceCamera = new T.PerspectiveCamera(31,1,.01,10);
  faceCamera.position.set(.212,1.655,-1.057);
  faceCamera.lookAt(0,1.588,-.02);
  for(let id=4;id<M.roster.length;id++) {
    const model=M.character(id,-1);
    model.userData.animate({weapon:4,grounded:true},1.42,.016);
    render('portraits/'+id+'.webp',model,faceCamera,256,256,.94);
  }
  const guns=Array.from({length:13},(_,i)=>M.weapon(i,true));
  for(const [id,gun] of guns.entries()) {
    gun.userData.animate({},0,0);
    const box=gun.userData.bounds;
    const c=box.getCenter(new T.Vector3()), size=box.getSize(new T.Vector3());
    const width=1.064*Math.max(size.z,(size.y+.05)*160/72), height=width*72/160;
    const camera=new T.OrthographicCamera(-width*.5,width*.5,height*.5,-height*.5,.05,10);
    // Leichte Schrägsicht macht die Öffnungen im Ring und in den Rohren sichtbar.
    camera.position.set(c.x+2.5,c.y+.45,c.z-(id===5?1.52:id===9?.98:.21));
    camera.lookAt(c);
    render('icons/'+id+'.webp',gun,camera,160,72,.98,3);
  }

  // Bewegte Gelenke, Kombinationswaffen und Ausscheiden auch mit beiden
  // Teamfarben prüfen. Matrixprüfungen belegen keine Treffer oder Bot-Entscheide.
  const poses=[
    {vx:8,vz:-4.5,yaw:.21,pitch:.14,grounded:true,spin:1,kick:.64},
    {vx:0,vz:-9.2,yaw:0,pitch:-.48,grounded:false,dodge:.17,dual:true,kick:1,hand:-1},
    {vx:-21,vz:0,yaw:0,pitch:.76,grounded:false,loaded:4,charge:.75,hit:.23},
    {vx:0,vz:0,yaw:0,pitch:0,grounded:true,dead:true}
  ];
  let states=0;
  function verify(model){
    model.updateMatrixWorld(true);
    model.traverse(o=>{
      if(!o.matrixWorld.elements.every(Number.isFinite)) throw Error('Ungültige Gelenkmatrix');
      const g=o.geometry;
      if(g?.index && g.drawRange.count!==Infinity && g.drawRange.count>g.index.count)
        throw Error('Zeichenbereich ausserhalb des Indexpuffers');
    });
  }
  for(let team=-1;team<2;++team)for(let id=0;id<M.roster.length;++id){
    const rig=M.character(id,team);
    for(const [weapon,gun] of guns.entries())for(const pose of poses) {
      rig.userData.animate({...pose,weapon},1,1/60);
      gun.userData.animate({...pose,weapon,fp:true},1,1/60);
      verify(rig);
      verify(gun);
      states++;
    }
  }
  renderer.dispose();
  return {assets,states};
}
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--check", action="store_true", help="Keine Dateien schreiben")
    modes.add_argument("--arsenal", action="store_true", help="Nur die vier Spezialwaffen schreiben")
    modes.add_argument("--icons", action="store_true", help="Alle 13 Waffensymbole schreiben")
    args = parser.parse_args()
    cast = ROOT / "assets" / "cast"
    photos = {}
    for name in ("ted.webp", "martin.webp", "diana.webp", "lara.webp"):
        data = base64.b64encode((cast / name).read_bytes()).decode("ascii")
        photos[name] = "data:image/webp;base64," + data

    errors = []
    with sync_playwright() as api:
        browser = api.chromium.launch(
            channel="chrome",
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"],
        )
        page = browser.new_page()
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.add_script_tag(path=cast / "three.min.js")
        page.add_script_tag(path=GAME / "models.js")
        page.add_script_tag(path=GAME / "armory.js")
        result = page.evaluate(RENDER, photos)
        browser.close()
    if errors:
        raise RuntimeError("\n".join(errors))
    if len(result["assets"]) != 25 or result["states"] != 2496:
        raise RuntimeError("Unerwartete Anzahl Modelle oder Waffen. Exportgrenzen prüfen.")
    saved = 0
    for file, data in result["assets"].items():
        kind, encoded = data.split(",", 1)
        if kind != "data:image/webp;base64":
            raise RuntimeError("Chrome hat kein WebP geliefert")
        if args.check or args.icons and not file.startswith("icons/"):
            continue
        if args.arsenal and file not in {"icons/4.webp", "icons/5.webp", "icons/8.webp", "icons/9.webp"}:
            continue
        path = GAME / file
        path.parent.mkdir(exist_ok=True)
        path.write_bytes(base64.b64decode(encoded, validate=True))
        saved += 1
    print("25 Bilder und 2496 Modellzustände geprüft.")
    if not args.check:
        print(f"{saved} Waffensymbole gespeichert." if args.arsenal or args.icons else
              "13 Waffensymbole und 12 Kämpferporträts gespeichert.")


if __name__ == "__main__":
    main()
