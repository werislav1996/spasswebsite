"""H6 und A7 über echte Eingabeschichten. Chrome, Touch via CDP, Gamepad-API emuliert."""
import argparse,base64
import importlib
import json
from pathlib import Path

from playwright.sync_api import sync_playwright
film=importlib.import_module('swiss-luftfilm')

def pruefen(pg,url,datei,ziel,geraet):
    touch=geraet in ('touch','links','eng')
    if geraet=='links':
        pg.add_init_script("""localStorage.setItem('nassfutter.fehldruck.touch.v1',JSON.stringify({landscape:{mirror:true,profil:'kompakt'}}))""")
    pad=geraet=='pad'
    if pad:
        pg.add_init_script("""window.tasten=[];window.stick=0;
          Object.defineProperty(navigator,'getGamepads',{value:()=>[{index:0,connected:true,axes:[stick,0,0,0],
           buttons:Array.from({length:17},(_,j)=>({value:+tasten.includes(j),pressed:tasten.includes(j)}))}]})""")
    film.laden(pg,url,datei)
    tab=pg.context.new_cdp_session(pg)
    tasten={'alt':5,'fire':7,'aim':6,'swap':3,'use':0,'paveModus':3,'paveLaden':2}
    finger={}
    def punkt(key):
        if key=='walk':
            return (732 if geraet=='links' else 98,min(299,pg.viewport_size['height']-55))
        b=pg.locator('#game [data-key='+key+']:visible').first.bounding_box()
        assert b,(key,'Taste fehlt')
        return (b['x']+b['width']/2,b['y']+b['height']/2)
    def sende(event):
        tab.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':list(finger.values())})
    def druck(*keys):
        if touch:
            for key in keys:
                x,y=punkt(key)
                finger[key]={'id':len(finger)+1,'x':x,'y':y}
                sende('touchStart')
            if 'walk' in keys:
                finger['walk']['x']+=55
                if 'fire' in keys:
                    finger['fire']['x']+=14
                    finger['fire']['y']+=6
                sende('touchMove')
        elif pad:
            pg.evaluate('([t,x])=>{window.tasten=t;window.stick=x}',[[tasten[q] for q in keys if q!='walk'],int('walk' in keys)])
        else:
            for key in keys:
                if key in ('aim','fire'):
                    pg.mouse.down(button='left' if key=='fire' else 'right')
                elif key=='swap':
                    pg.mouse.wheel(0,-100)
                else:
                    pg.keyboard.down({'walk':'d','alt':'b','use':'f','paveModus':'h','paveLaden':'r'}[key])
    def los():
        if touch:
            finger.clear()
            sende('touchEnd')
        elif pad:
            pg.evaluate('()=>{window.tasten=[];window.stick=0}')
        else:
            for key in ['b','d','f','h','r']:
                pg.keyboard.up(key)
            for b in ['left','right']:
                pg.mouse.up(button=b)
    daten=[]
    video=None
    def tick(n,titel):
        if video:
            assert not n%4
            for j in range(n//4):
                q,jpeg=pg.evaluate('geraetFilm(4)')
                video.stdin.write(base64.b64decode(jpeg))
        else:
            q=pg.evaluate('n=>eingabetest(n)',n)
        daten.append([titel,q])
        print(geraet,titel,q['index'],q.get('sitz',q.get('waffe')),q.get('munition'),q['schuss'],round(q['fov'],1),flush=True)
        assert q['mode']=='play'
        return q
    def foto(name):
        pg.screenshot(path=ziel/(datei.name+'-'+geraet+'-'+name+'.jpg'),type='jpeg',quality=94)
    try:
        if not pad and not touch:
            pg.mouse.click(410,280)
        tick(3,'Bereit')
        if datei.name.startswith('10'):
            for j,name in enumerate(['minigun','spreng','schwer']):
                if j:
                    druck('alt');tick(4,'Wahl');los();tick(28,'Entriegelt')
                    druck('swap');tick(3,'Optik');los();tick(49,'Vergrösserung')
                start=tick(1,'Ziel')
                assert start['waffe']==name and start['stufe']==j,(name,start)
                druck('fire')
                q=tick(47,'Schuss')
                assert q['schuss']>start['schuss']
                los();tick(16,'Losgelassen')
                foto(name)
        else:
            pg.evaluate('a=>spurBild(a)',[79*120,False,False])
            vor=tick(4,'Tür')
            if touch:assert pg.evaluate("document.getElementById('touch').classList.contains('mirrored')")==(geraet=='links')
            if geraet in ('desktop','touch'):video=film.encoder(ziel/(geraet+'-hin.webm'),30)
            druck('fire','aim','alt','walk')
            tick(108,'Gehaltener Druck')
            an=tick(52,'Hingang')
            nach=tick(560,'Vorne')
            if video:
                video.stdin.close()
                assert video.wait()==0
                video=None
            assert vor['hand']==nach['hand']
            assert nach['sitz']=='bug' and nach['munition']==[4,4] and an['schuss']==nach['schuss']
            assert nach['zoom']==0 and abs(nach['quer'])<.001
            los();tick(10,'Neue Belegung')
            druck('walk','fire','aim','alt')
            q=tick(155,'Gleichzeitig')
            foto('versetzt')
            assert q['munition']==[2,2] and q['reserve']==24 and q['seite']==-1 and q['schuss']>nach['schuss']+1 and q['quer']>1 and q['zoom']>.9,q
            assert pg.evaluate('halteprobe()')
            ruhe=tick(38,'Wiederaufnahme')
            assert ruhe['schuss']==q['schuss'] and ruhe['munition']==q['munition']
            los();tick(12,'Gelöst')
            druck('paveModus')
            assert tick(8,'Moduswechsel')['modus']=='lock'
            foto('lock')
            los();tick(5,'Gelöst')
            druck('paveModus')
            assert tick(9,'Zurück')['modus']=='frei'
            los();tick(5,'Gelöst')
            druck('paveLaden','fire')
            q=tick(62,'Nachladen mit MG')
            assert q['laden'] and all(m['spin']>.9 for m in q['mg']) and q['hand']==vor['hand'],q
            foto('laden')
            los();tick(8,'Gelöst')
            druck('alt')
            q=tick(390,'Während Laden gehalten')
            assert q['munition']==[4,4] and q['reserve']==20 and not q['laden']
            los();tick(12,'Gelöst')
            druck('fire','alt')
            q=tick(27,'Zwei Daumen')
            assert q['munition']==[3,3],q
            if touch:
                finger.clear()
                sende('touchCancel')
                nach=tick(55,'Finger abgebrochen')
                assert q['munition']==nach['munition'] and nach['schuss']==q['schuss']
            else:los()
            q=tick(20,'Gelöst')
            # Alle weiteren Takte gehen weiterhin durch sample und merge.
            tick(182*120-q['index'],'Voller Cockpitdurchgang')
            if geraet in ('desktop','touch'):video=film.encoder(ziel/(geraet+'-zurueck.webm'),30)
            druck('fire','aim','alt','walk')
            an=tick(200,'Rückweg')
            nach=tick(520,'Zurück')
            if video:
                video.stdin.close()
                assert video.wait()==0
                video=None
            assert nach['hand']==vor['hand']
            assert nach['sitz']=='tuer' and an['schuss']==nach['schuss']
            los();tick(12,'Neu belegen')
            druck('fire');q=tick(67,'Wieder Minigun')
            assert q['schuss']>nach['schuss']
            foto('wieder-tuer')
            los()
            an=tick(252*120-q['index']+2,'Landung')
            assert an['status']=='halt'
            foto('aufgesetzt')
            druck('use')
            tick(24,'Aussteigen')
            los()
            fuss=tick(190,'Fussweg')
            assert fuss['status']=='Fuss',fuss
            foto('ausgestiegen')
    finally:
        if video and not video.stdin.closed:video.stdin.close();video.wait()
        (ziel/(datei.name+'-'+geraet+'.json')).write_text(json.dumps(daten,indent=2),encoding='utf-8')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('spur',type=Path)
    p.add_argument('ziel',type=Path)
    p.add_argument('geraete',nargs='*')
    opt=p.parse_args()
    opt.ziel.mkdir(parents=True,exist_ok=True)
    server=film.server()
    try:
        with sync_playwright() as pw:
            chrome=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
            fehler=[]
            for ger in opt.geraete or (['desktop','pad','touch'] if opt.spur.name.startswith('10') else ['pad','links','eng','desktop','touch']):
                touch=ger in ('touch','links','eng')
                w,h=(667,320) if ger=='eng' else (844,390) if touch else (1280,720)
                pg=chrome.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1)
                try:
                    pruefen(pg,'http://127.0.0.1:%d/fehldruck/'%server.server_port,opt.spur,opt.ziel,ger)
                except Exception as ex:
                    fehler.append((ger,str(ex)))
                    print('FEHLER',ger,repr(ex),flush=True)
                finally:
                    pg.close()
            chrome.close()
            assert not fehler,fehler
    finally:
        server.shutdown()