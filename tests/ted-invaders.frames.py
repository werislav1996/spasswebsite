"""Drei Bildfolgen für den Prüfbericht aus dem echten Canvas aufnehmen."""
from pathlib import Path
from sys import argv
from playwright.sync_api import sync_playwright

tests = Path(__file__).resolve().parent
game = tests.parent / 'ted-invaders'
out = Path(argv[1]) if len(argv)>1 else game/'pruefung'
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    p = browser.new_page(viewport=dict(width=1440,height=800))
    p.add_init_script("window.requestAnimationFrame=()=>1")
    p.goto((game/'index.html').as_uri())
    p.add_script_tag(content=(tests/'ted-invaders.pilot.js').read_text(encoding='utf8'))
    p.evaluate("""async () => {
      await Promise.all([tedSoft.decode(),tedAlert.decode()]);
      const sheet=document.createElement('canvas');
      document.body.append(sheet);
      sheet.style='position:fixed;inset:0;z-index:10';
      sheet.id='sequence';
      const c=sheet.getContext('2d');
      window.capture=(x,y,w,h,scale)=>{
        const width=w*scale;
        sheet.width=3*width+32;sheet.height=h*scale+60;
        c.imageSmoothingEnabled=false;
        box(c,0,0,sheet.width,sheet.height,'#171c38');
        let i=0;
        return (name,green=false)=>{
          render(g,g.t);
          const left=8+(width+8)*i++;
          box(c,left,8,width,h*scale,'#070918');
          if(green)c.filter='url(#green)';
          c.drawImage($('screen'),x*2,y*2,w*2,h*2,left,8,width,h*scale);
          c.filter='none';
          label(c,name,left+width/2,h*scale+27,2,'#fff1bf');
        };
      };
    }""")
    def take(name,script):
        p.evaluate("""() => {
          const quiet=()=>{},tick=(count,axis=0)=>{for(let i=0;i<count;i++)step(g,STEP,axis,quiet)};
          const start=game=>{g=game;g.state='playing'};
        """+script+"}")
        p.locator('#sequence').screenshot(path=out/(name+'.png'))

    take('bunkerrand',"""
      start(gameState());tick(57,-1);fire(g,quiet);
      const shot=capture(92,242,52,46,7);
      tick(9);shot('ANFLUG');
      tick(4);shot('RECHTE KANTE');
      tick(8);shot('13 PIXEL WEG');
      if(g.shot||g.score||g.fx[0].x!==103)throw Error('Bunker');
    """)
    take('warnung',"""
      start(gameState());const shot=capture(129,148,90,58,5);
      tick(168);shot('MARSCH',true);
      tick(15);if(!g.warning)throw Error('Ansage fehlt');
      shot('KLAPPE AUF',true);
      tick(28);if(g.incoming.length!==1)throw Error('Schuss fehlt');
      shot('SCHUSS',true);
    """)
    take('chefsauger',"""
      start(missionState(3));const shot=capture(60,116,200,212,2);
      const m=g.mission;let photos=0;
      for(let i=0;i<3600 && g.state==='playing';i++){
        const cmd=warehouseInput(g);
        if(cmd.press && (g.t>5.25 || !m.targets[2].open))fire(g,quiet);
        tick(1,cmd.axis);
        if(!photos && m.targets[0].hits===1 && g.shot && g.shot.y<215){
          shot('ZWEI TREFFER JE BÜRSTE');photos++;
        }
        if(photos===1 && m.targets[2].open && g.warning?.lanes.length===2){
          shot('MOTOR UND DOPPELSPUR');photos++;
        }
        if(photos===2 && m.outro>.79){shot('DIE LETZTE DOSE');photos++;break}
      }
      if(photos!==3)throw Error('Bossphase '+photos);
    """)
    browser.close()
