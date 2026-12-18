"""Lokale Downloads, Rettungsfilm und Offline-Klang ohne HTTP-Verbindung.

Der Läufer bedient die echten Missionsziele. Sobald die letzte Eingabe erfolgt
ist, übernimmt die normale Bildschleife den Film und die Abschlusskarte.
"""
from pathlib import Path
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import tempfile
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
FOLDER=ROOT/'left-4-ted'
OUT=Path(os.environ.get('L4_SHOTS',Path(tempfile.gettempdir())/'left-4-ted-film'))
OUT.mkdir(parents=True,exist_ok=True)

CHECK="""()=>{
  const display=L4.display,create=L4.game,voices=L4.speechBank;
  window.probe={film:[],calls:[],times:[],levels:[],starts:0};
  L4.speechBank=ctx=>{
    const bank=voices(ctx);
    return {get(e,level){
      const clip=bank.get(e,level);
      if(clip)probe.calls.push([e.reason,e.speaker,clip.duration]);
      return clip;
    }};
  };
  L4.game=o=>window.game=create({...o,seed:7342+o.level});
  L4.display=o=>{
    const v=display(o),depart=v.departure;
    v.departure=(s,dt)=>{
      const eye=depart(s,dt);
      const t=s.time-s.rescue.phaseAt;
      if(t===0)probe.starts++;
      if(v.renderer.getContext().getError())throw Error('WebGL-Fehler bei Abfahrt');
      probe.film.push([t,eye.x,eye.y,eye.z,eye.yaw,eye.pitch]);
      probe.times.push(game.state.time);
      return eye;
    };
    return v;
  };
  const ctx=new OfflineAudioContext(1,8000,16000),bank=voices(ctx);
  for(const [id,actor] of L4.clips.entries())for(const [key,clip] of Object.entries(actor)){
    const named=['springer','faenger','blaeh','koloss','trauernde'].includes(key);
    const campaign=key.match(/(defend|action|approach)([0-2])/);
    const e={speaker:id,enemy:named?key:null,reason:named?'warning':campaign?.[1]||key,finalCall:!!campaign};
    const level=campaign?+campaign[2]*4+3:0;
    if(L4.spokenLine(e,level)!==clip)throw Error(key);
    const b=bank.get(e,level),data=b.getChannelData(0);
    if(b!==bank.get(e,level)||b.duration<.25||b.duration>4)throw Error('Puffer '+key);
    const rms=Math.sqrt(data.reduce((acc,v)=>acc+v*v,0)/data.length);
    if(!(rms>.055&&rms<.22))throw Error(key+' · '+rms);
    probe.levels.push(rms);
  }
  return probe.levels.length;
}"""

RUN="""()=>{
  document.getElementById('start').click();
  const drive=routeDriver(game);
  for(let i=0;i<30*195&&game.state.status==='playing';i++)game.step(1/30,{0:drive(i).input});
  return [game.state.status,game.state.rescue.phase];
}"""


class Site(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=ROOT,**kwargs)

    def log_message(self,*args):
        pass


def check(browser,tmp,url):
    context=browser.new_context(viewport={'width':1280,'height':720})
    page=context.new_page()
    page.set_default_timeout(20000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto(url)
    for n in (1,2):
        with page.expect_download() as action:
            page.click('#download')
        copy=Path(tmp)/f'Ted-{n}.html'
        action.value.save_as(copy)
        assert copy.read_bytes()==(FOLDER/'Left-4-Ted-offline.html').read_bytes()
        page.reload()
    context.set_offline(True)
    page.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
    page.goto(copy.as_uri())
    assert not page.locator('#download').count()
    assert page.evaluate(CHECK)==78
    page.add_script_tag(path=str(ROOT/'tests/left-4-ted-driver.js'))
    report=[]
    for index in range(3):
        page.click('#campaign')
        page.click(f'[data-campaign="{index}"]')
        page.select_option('#chapter','3')
        page.select_option('#difficulty','0')
        assert page.evaluate(RUN)==['won','depart'],errors
        page.wait_for_selector('#skipFilm')
        page.wait_for_function("probe.film.length>1")
        assert page.evaluate("document.body.dataset.screen==='departure' && !document.pointerLockElement")
        assert page.locator('#farewell').inner_text().strip()
        page.screenshot(path=OUT/f'{index+1}-Los.jpg',quality=93)
        page.wait_for_function("probe.film.at(-1)[0]>2.45")
        page.screenshot(path=OUT/f'{index+1}-Fahrt.jpg',quality=93)
        if index==1:
            page.keyboard.press('Escape')
        else:
            page.wait_for_function("probe.film.at(-1)[0]>4.35")
            page.screenshot(path=OUT/f'{index+1}-Fern.jpg',quality=93)
        page.wait_for_selector('#next')
        r=page.evaluate("""()=>{
          const f=probe.film,x=JSON.parse(localStorage['left-4-ted.v1']);
          const result={level:game.state.level,start:f[0][0],end:f.at(-1)[0],starts:probe.starts,
             frozen:probe.times.every(t=>t===probe.times[0]),wins:x.stats.completed,
             saved:x.save,lines:probe.calls.filter(c=>c[0]==='depart'),
             moved:Math.hypot(...[1,2,3].map(i=>f[0][i]-f.at(-1)[i]))};
          probe.film=[];probe.times=[];probe.calls=[];
          return result;
        }""")
        assert r['starts']==r['wins']==index+1 and r['start']==0 and r['frozen'] and r['saved'] is None,r
        assert len(r['lines'])==1 and r['moved']>.3, r
        assert r['end']<4.8 if index==1 else 4.8<r['end']<=5, r
        report.append(r)
        print(r,flush=True)
        page.click('#quit')
    assert not errors,errors
    context.close()
    (OUT/'Abfahrten.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')


with ThreadingHTTPServer(('127.0.0.1',0),Site) as srv,tempfile.TemporaryDirectory() as tmp,sync_playwright() as api:
    Thread(target=srv.serve_forever,daemon=True).start()
    browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    try:
        check(browser,tmp,f'http://127.0.0.1:{srv.server_port}/left-4-ted/index.html')
    finally:
        browser.close()
        srv.shutdown()
