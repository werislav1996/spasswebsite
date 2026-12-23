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
    if(window.klangprobe&&([.43,.72].includes(Math.abs(pan))||channel==='ui')){
     const samples=buffer.getChannelData(0)
     let peak=0
     for(const x of samples)peak=Math.max(peak,Math.abs(x))
     window.klangprobe.push({name,channel,level,pan,low,rate,peak,start,ctx:ctx.state})
    }"""))
    pg.route('**/audio.js',ton)
    film.BRIDGE+='\nwindow.tonBereit=()=>audio.unlock();window.tonstand=()=>audio.stats()\n'
    film.laden(pg,url,name)
    assert pg.evaluate('tonBereit()')
    pg.evaluate("()=>{window.klangprobe=[]}")
    # Erster Viererdruck und Teilnachladung im Normaldurchgang. Die Quelle
    # läuft in Echtzeit, die Spieluhr in Schritten von sechs Takten.
    pg.evaluate('spurBild([14400,false,false])')
    pg.wait_for_timeout(1200)
    pg.evaluate('()=>{window.klangprobe=[]}')
    werte=[]
    for i in range(14406,15181,6):
        pg.evaluate('i=>spurBild([i,false,false])',i)
        werte.append(pg.evaluate('tonstand()'))
        pg.wait_for_timeout(43)
    daten=pg.evaluate('({klang:klangprobe,ereignisse:spurZeit().ereignisse.filter(q=>q[0]>14400)})')
    daten['werte']=werte
    starts=[s for s in daten['klang'] if s['channel']=='effects']
    for e in ('bugmg','rakete'):
        pan=.43 if e=='bugmg' else .72
        links=[v[2] for v in daten['ereignisse'] if v[1]==e]
        tonseite=[round(v['pan']/pan) for v in starts if abs(v['pan'])==pan]
        print(e,len(links),len(tonseite),tonseite[:10],flush=True)
        assert links and set(links)=={1,-1} and links==tonseite,(links,tonseite)
    assert all(v['ctx']=='running' and v['peak']>0 for v in starts)
    mg=[v['start'] for v in starts if abs(v['pan'])==.43]
    schuss=[v[0] for v in daten['ereignisse'] if v[1]=='bugmg']
    paare=[b-a for j,(a,b) in enumerate(zip(mg,mg[1:]))
           if (schuss[j]-1)//6==(schuss[j+1]-1)//6 and schuss[j+1]-schuss[j]==3]
    print('MG-Paare im selben Bild',len(paare),min(paare),max(paare),flush=True)
    assert len(paare)>5 and min(paare)>=.0249
    daten['paarabstand']=paare
    assert [v[2] for v in daten['ereignisse'] if v[1]=='rakete']==[-1,1,-1,1]
    assert max(w['miniguns'] for w in werte)==2
    assert 1<=max(w['raketen'] for w in werte)<=4
    assert werte[-1]['raketen']==0
    toene=[v['name'] for v in daten['klang'] if v['channel']=='ui']
    assert all(k in toene for k in ['airValve','insert','lock','latch']),toene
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
