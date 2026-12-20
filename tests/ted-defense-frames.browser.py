"""Bildfolgen aus dem echten Canvas. Aufruf mit python tests/ted-defense-frames.browser.py AUSGABEORDNER."""
import base64
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parents[1] / "ted-defense.html").as_uri()
CAPTURE = """async ({id, placement, steps, reducedMotion}) => {
  const M=TedDefenseModel, game=M.create(id,{seed:418,deck:placement?[placement[0]]:undefined});
  const canvas=document.createElement('canvas'),renderer=new TedDefenseRenderer(canvas,TED_DEFENSE_ASSETS);
  await renderer.ready;
  const l=renderer.resize(990,450,1);
  if(placement&&!game.place(...placement).ok)throw Error('Aufstellung');
  game.startWave();
  const draw=()=>renderer.draw(game.s,game.s.time,{reducedMotion});
  draw();
  const sheet=document.createElement('canvas');
  const guard=id===32,yarn=id===5,cols=guard?1:2;
  const x=guard?0:Math.floor(l.x+l.cellW*(id===30?1.45:.76));
  const y=Math.floor(l.y+l.cellH*(guard?1:id===2?1:0))-3;
  const width=guard?canvas.width:canvas.width-x;
  const height=Math.ceil(l.cellH*(yarn?2:1))+5;
  sheet.width=(width+14)*cols+14;
  sheet.height=(height+47)*Math.ceil(steps.length/cols)+14;
  const g=sheet.getContext('2d');
  g.fillStyle='#2e2a32';g.fillRect(0,0,sheet.width,sheet.height);
  g.font='bold 18px system-ui';g.fillStyle='#ffedbd';
  let index=0;
  for(let j=1;j<=steps.at(-1);j++){
    game.step(1/60);
    renderer.consume(game.events.splice(0));
    renderer.updateEffects(game.s);
    if(j!==steps[index])continue;
    draw();
    const dx=14+(index%cols)*(width+14),dy=14+Math.floor(index/cols)*(height+47);
    g.fillText(game.s.levelName+'   ·   Schritt '+j,dx,dy+21);
    g.drawImage(canvas,x,y,width,height,dx,dy+32,width,height);
    if(yarn&&j===11){
      const ball=game.s.projectiles[0],pos=M.projectilePosition(ball);
      const p=renderer.point(pos.x,pos.row,pos.lift*l.cellH);
      const pixel=renderer.g.getImageData(p.x,p.y,1,1).data;
      if(p.y>l.y+l.cellH||pixel[0]<170||pixel[2]<110)throw Error('Wolle an der Pfote fehlt');
    }
    if(guard&&j>=1139){
      const effect=renderer.effects.find(e=>e.type==='guard'&&e.row===1);
      if(j===1139&&(!effect||effect.victims.length!==4||effect.victims.at(-1).x<5.6))
        throw Error('Fehlende Rettung am Eingang');
      if(reducedMotion&&j>=1164&&effect)throw Error('Stern bewegt sich zu lange');
      if(!reducedMotion&&j===1186){
        const p=renderer.point(5.72,1,l.cellH*.33),pixel=renderer.g.getImageData(p.x,p.y,1,1).data;
        if(pixel[0]<220||pixel[1]<200)throw Error('Der Stern erreicht den Eingang nicht');
      }
    }
    index++;
  }
  game.dispose();
  return sheet.toDataURL('image/png').split(',')[1];
}"""

if __name__ == "__main__":
    output = Path(sys.argv[1])
    output.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page()
        page.goto(GAME)
        page.wait_for_function("TedDefenseGame.getState().ready")
        for name, level, placement, steps in [
            ("Querwurf", 5, ["yarn", 0, 1], [9, 11, 14, 19, 44, 46]),
            ("Rettungsstern", 32, None, [1138, 1139, 1149, 1164, 1182, 1186]),
            ("Doppelwurf", 2, ["twin", 1, 1], [5, 9, 15, 21, 46, 57]),
            ("Plattform", 30, ["twin", 0, 2], [456, 474, 481, 486, 494, 510]),
        ]:
            for reduced in (False, True) if level in (5, 32) else (False,):
                data = page.evaluate(CAPTURE, dict(id=level, placement=placement, steps=steps, reducedMotion=reduced))
                path = output / (name + ("-reduziert" if reduced else "") + ".png")
                path.write_bytes(base64.b64decode(data))
                print(path)
        browser.close()
