"""H5 · Browserprobe der wirklich gestarteten Tonquellen einer Eingabespur."""
import importlib
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

film=importlib.import_module('swiss-luftfilm')
def pruefen(pg,url,name):
    # Messpunkt unmittelbar am Start des AudioBufferSourceNode. Erst dort
    # ist bekannt, ob die Priorisierung den Klang tatsächlich zugelassen hat.
    def ton(route):
        datei=(film.GAME/'audio.js').read_text(encoding='utf8')
        anker='src.start(start,offset,buffer.duration*cut-offset)'
        assert datei.count(anker)==1
        route.fulfill(content_type='text/javascript',body=datei.replace(anker,anker+"""
    if(window.klangprobe&&[.43,.72].includes(Math.abs(pan))){
     const samples=buffer.getChannelData(0)
     let peak=0
     for(const x of samples)peak=Math.max(peak,Math.abs(x))
     window.klangprobe.push({name,channel,level,pan,low,rate,peak,start,ctx:ctx.state})
    }"""))
    pg.route('**/audio.js',ton)
    film.BRIDGE+='\nwindow.tonBereit=()=>audio.unlock()\n'
    film.laden(pg,url,name)
    assert pg.evaluate('tonBereit()')
    pg.evaluate("()=>{window.klangprobe=[]}")
    # Die drei ersten Starts bei 121,53, 123,49 und 124,20 s im ersten
    # Normaldurchgang. Dazwischen spielt der Audio-Thread in Echtzeit.
    pg.evaluate('spurBild([14400,false,false])')
    pg.wait_for_timeout(1200)
    pg.evaluate('()=>{window.klangprobe=[]}')
    for i in range(14406,14953,6):
        pg.evaluate('i=>spurBild([i,false,false])',i)
        pg.wait_for_timeout(43)
    daten=pg.evaluate('({klang:klangprobe,ereignisse:spurZeit().ereignisse.filter(q=>q[0]>14400)})')
    starts=[s for s in daten['klang'] if s['channel']=='effects']
    for e in ('bugmg','rakete'):
        pan=.43 if e=='bugmg' else .72
        links=[v[2] for v in daten['ereignisse'] if v[1]==e]
        tonseite=[round(v['pan']/pan) for v in starts if abs(v['pan'])==pan]
        print(e,len(links),len(tonseite),tonseite[:10],flush=True)
        assert links and set(links)=={1,-1} and links==tonseite,(links,tonseite)
    assert all(v['ctx']=='running' and v['peak']>0 for v in starts)
    return daten
if __name__=='__main__':
    web=film.server()
    try:
        with sync_playwright() as pw:
            chrome=pw.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--autoplay-policy=no-user-gesture-required'])
            pg=chrome.new_page(viewport={'width':1280,'height':720})
            daten=pruefen(pg,'http://127.0.0.1:%d/fehldruck/'%web.server_port,Path(sys.argv[1]))
            Path(sys.argv[2]).write_text(json.dumps(daten,indent=2),encoding='utf8')
            chrome.close()
    finally:
        web.shutdown()
