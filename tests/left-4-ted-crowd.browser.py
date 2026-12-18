"""Identischer Gedränge-Test in zwei lokalen Spielordnern, mit festen Grafikstufen.
L4_PREVIOUS ist der alte Projektordner, L4_SHOTS das externe Messverzeichnis.
Die Figuren bewegen sich auf vorgegebenen kurzen Bahnen ohne Spielentscheidungen.
"""
import json
import os
import statistics
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OLD=Path(os.environ['L4_PREVIOUS'])
OUT=Path(os.environ['L4_SHOTS'])
OUT.mkdir(exist_ok=True,parents=True)
SCENE="""([quality,added])=>{
  const g=L4.game({level:4,seed:9137,variant:null,humans:[0,1,2,3]}),s=g.state;
  const p=s.heroes[0],model=s.enemies.find(q=>q.kind==='common');
  Object.assign(p,{x:0,y:g.map.floor(0,-9),z:-9,yaw:0,pitch:0,light:true});
  s.enemies=Array.from({length:32},(_,i)=>{
    const x=(i%6-2.5)*.95,z=-13-1.37*Math.floor(i/6);
    const q={...model,id:i+200,x,z,y:g.map.floor(x,z),yaw:Math.PI,speed:3,action:'hunt',variant:i%4};
    if(added && i===1)Object.assign(q,{gear:'shield',shield:100,shieldOpen:0});
    if(added && i===3)Object.assign(q,{kind:'rammer',hp:240,charge:.6});
    if(added && i===9)Object.assign(q,{kind:'acid',hp:115,wind:.7,attackKind:'lob'});
    return q;
  });
  const v=L4.display({quality,motion:true,infected:.6});
  v.load(g.map,s);
  const gl=v.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
  const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  const canvas=document.getElementById('screen');
  document.body.dataset.screen='play';
  for(const id of ['home','panel','backdrop'])document.getElementById(id).hidden=true;
  canvas.hidden=false;
  if(canvas.getBoundingClientRect().width!==innerWidth || getComputedStyle(canvas).visibility==='hidden')
    throw Error('Das Spielfeld muss die gesamte Ansicht einnehmen');
  return new Promise((resolve,reject)=>{
    let start,last;
    const frames=[],sizes=[];
    function draw(t){
      try{
        start??=t;
        const elapsed=t-start,dt=Math.min(.09,(t-(last??t-16))/1000);
        s.time=20+elapsed/1000;
        for(let i=0;i<32;i++){
          const q=s.enemies[i];
          q.z=-13-1.37*Math.floor(i/6)+.65*Math.sin(s.time*2+i*.12);
          q.attack=i%4===0 && s.time%1<.21?.22:0;
        }
        p.flash=s.time%.2<.075?.07:0;
        v.draw(s,0,dt);
        const size=gl.drawingBufferWidth+'x'+gl.drawingBufferHeight;
        if(sizes.at(-1)!==size)sizes.push(size);
        if(elapsed>1800)frames.push(t-last);
        last=t;
        if(elapsed<7200 || frames.length<32)return requestAnimationFrame(draw);
        frames.sort((a,b)=>a-b);
        resolve({renderer,quality,actors:32,sizes,count:frames.length,p95:frames[Math.floor(.95*frames.length)],median:frames[frames.length>>1]});
      }catch(e){reject(e);}
    }
    requestAnimationFrame(draw);
  });
}"""


def probe(browser,old,touch,quality):
    width,height=(844,390) if touch else (1366,768)
    page=browser.new_page(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch)
    try:
        page.goto(((OLD if old else ROOT)/'left-4-ted/index.html').as_uri())
        row=page.evaluate(SCENE,[quality,not old])
        row.update(old=old,touch=touch,chrome=browser.version)
        if quality!='auto':
            assert len(row['sizes'])==1
        page.screenshot(path=OUT/f"{'Alt' if old else 'Neu'}-{quality}.jpg",quality=89)
        print(quality,old,row['sizes'],round(row['p95'],2),flush=True)
        return row
    finally:
        page.close()


with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    rows=[]
    try:
        for touch,quality in [(False,'high'),(True,'low'),(True,'auto')]:
            for i in range(1 if quality=='auto' else 2):
                for old in ([True,False] if not i else [False,True]):
                    rows.append(probe(browser,old,touch,quality))
            before,after=[[r for r in rows if r['quality']==quality and r['old']==x] for x in (True,False)]
            if quality!='auto':
                assert all(r['sizes']==before[0]['sizes'] for r in before+after)
                median=lambda group:statistics.median(r['p95'] for r in group)
                print(quality,'p95',round(100*(median(after)/median(before)-1),1),'%',flush=True)
            (OUT/'Bilddauer.json').write_text(json.dumps(rows,indent=2)+'\n',encoding='utf8')
    finally:
        browser.close()
