"""Die vier Ausgaben über echte Routen, Auswahl und Rückkehr aus dem Archiv prüfen.
Mit --shots werden die Ansichten zusätzlich gespeichert. Ohne --tapes entstehen die
Eingaben im temporären Ordner aus der aktuellen Fassung von tests/route.mjs.
"""
import argparse,json,subprocess,tempfile
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler,GAME

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--shots',type=Path)
parser.add_argument('--tapes',type=Path)
parser.add_argument('--gpu',action='store_true')
parser.add_argument('--only',choices=['original','tour','foto','bund','ted'],nargs='+')
args=parser.parse_args()
if args.shots:args.shots.mkdir(parents=True,exist_ok=True)
CHECK="""
 window.review={
  state:()=>({mode:s.mode,t:s.t,flags:s.flags,checkpoint:s.checkpoint,conversation:s.conversation,reply:s.reply}),
  async run(a,b,manual=false){
   for(let j=a;j<b;j++){
    const mode=s.mode
    previous=eyes(s.p)
    const i=manual?controls.sample(Infinity):window.tape[j]||{}
    step(s,i,dt,emit)
    if(s.mode!==mode){
     controls.flush()
     if(s.mode==='table'||s.mode==='lock'){previous=null;resetTrigger(s.w);unlock()}
    }
    if(s.mode==='dead')throw Error('Tod im Takt '+j)
   }
   if(s.mode==='ending'&&s.t-s.endAt>15.32)finish()
   if(s.mode!=='credits'){lag=dt;audio.update(s,.04);render(.04);await strip.ready}
   return review.state()
  }
 }
"""
class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':return super().do_GET()
        src=(GAME/'main.js').read_text('utf8')
        assert src.count('requestAnimationFrame(animate)')==2 and 'resize();menu()' in src
        src=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CHECK+'\n resize();menu()')
        data=src.encode()
        self.send_response(200);self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)

editions={'original':('direkt','MARTIN LEBT.'),'tour':('direkt','DIE NACHTSCHICHT'),
          'foto':('direkt','DAS FOTO'),'bund':('erkunden','ACHTZIGTAUSEND'),'ted':('leise','ACHTZIGTAUSEND')}
def shot(p,name):
    if args.shots:p.screenshot(path=str(args.shots/(name+'.jpg')),quality=92)

def check(p,url,folder,issue,unlocked):
    mobile=issue=='ted'
    route,headline=editions[issue]
    file=folder/(issue+'.json')
    if not args.tapes:
        subprocess.run(['node',str(GAME/'tests/route.mjs'),route,'--edition',issue,'--out',str(file)],check=True,stdout=subprocess.DEVNULL)
    source=json.loads(file.read_text('utf8'))
    expected=issue if not mobile else 'bund'
    assert source['issue']==issue
    def load():
        p.wait_for_selector('#swissman:visible')
        p.evaluate('data=>window.tape=JSON.parse(data)',json.dumps(source['inputs'],separators=(',',':')))
    def click(q):
        if mobile:p.tap(q)
        else:p.click(q)
    def run(a,b):
        return p.evaluate('([a,b])=>review.run(a,b)',[a,b])
    def sample():
        return p.evaluate('review.run(0,1,true)')
    p.goto(url);load();click('#sonder');click('#erst');click('#new')
    if p.is_visible('#confirm'):click('#yes')
    p.wait_for_selector('#game:visible')
    j=0
    for trial in source['decisions']:
        key,choice=trial['key'],trial['choice']
        state=run(j,trial['open'])
        assert state['conversation']==key and state['mode']=='table',state
        p.wait_for_selector('#decision')
        assert p.locator('#decision [data-reply]').count()==2
        assert p.locator('#caller').evaluate('img=>img.complete&&img.naturalWidth>0')
        shot(p,issue+'-'+key)
        if mobile and key=='byline':
            p.set_viewport_size(dict(width=390,height=844));p.wait_for_timeout(150)
            shot(p,'ted-hoch')
            p.set_viewport_size(dict(width=844,height=390));p.wait_for_timeout(150)
        run(trial['open'],trial['open']+17)
        if mobile:click('#defer')
        else:p.keyboard.press('Escape')
        stop=sample()
        assert stop['mode']=='play' and stop['t']==state['t'],stop
        state=run(trial['open']+18,trial['reopen'])
        assert state['conversation']==key
        if key=='byline':
            p.evaluate("dispatchEvent(new Event('blur'))")
            assert p.evaluate('review.state().mode')=='paused'
            click('#resume');p.wait_for_selector('#escape',state='hidden')
            assert p.evaluate('review.state().conversation')==key
        if mobile or issue=='tour':
            click('#responses [data-reply="'+str(choice)+'"]')
        elif issue=='foto':
            if choice:
                p.keyboard.press('ArrowDown');assert sample()['reply']==1
            p.keyboard.press('Enter')
        else:p.keyboard.press(str(choice+1))
        result=sample()
        flag=dict(list='list',byline='foto',dispatch='tour')[key]
        assert result['mode']=='play' and result['flags'][flag]==(choice==0) and result['t']==state['t'],result
        if issue in ('bund','ted'):
            p.reload();load();click('#sonder');click('#erst');click('#continue');p.wait_for_selector('#game:visible')
            restored=p.evaluate('review.state()')
            assert restored['t']==result['t'] and restored['flags']==result['flags'],key
            if issue=='bund':
                get_chapter="n=>localStorage.getItem('nassfutter.fehldruck.archiv.v1.chapter.'+n+'.normal')"
                before=p.evaluate(get_chapter,result['checkpoint'])
                assert before and flag not in json.loads(before)['flags']
                p.evaluate("dispatchEvent(new Event('blur'))")
                click('#checkpoint');p.wait_for_selector('#escape',state='hidden')
                assert p.evaluate('review.state().flags')==result['flags']
                assert p.evaluate(get_chapter,result['checkpoint'])==before
        j=trial['end']
    n=len(source['inputs'])
    printing=next(x['tick'] for x in source['events'] if x.get('type')=='use' and x.get('key')=='start')
    if j<printing+1< n:
        run(j,printing+1);j=printing+1
        assert p.evaluate('review.state().flags.started')
    status=run(j,n)
    assert status['mode']=='ending' and status['checkpoint']==6
    if mobile:assert status['flags']['postTed'] and not status['flags'].get('list')
    run(n,n+812);shot(p,issue+'-kiosk')
    run(n+812,n+1430);shot(p,issue+'-nachwort')
    assert run(n+1430,n+1844)['mode']=='credits'
    assert p.get_attribute('#credits','data-edition')==expected
    assert headline in p.get_attribute('.coverpair canvas:last-child','aria-label')
    assert p.locator('.coverpair canvas').count()==2
    assert 'Nur Sitzung' not in p.inner_text('#lastLine')
    shot(p,issue+'-ende')
    click('#openIssue');p.wait_for_selector('#issueReader[open]')
    assert headline in p.get_attribute('#issuePaper canvas','aria-label')
    shot(p,issue+'-nachspiel')
    with p.expect_download() as save:click('#saveIssue')
    raw=save.value.path().read_bytes()
    assert raw[:8]==bytes.fromhex('89504e470d0a1a0a') and int.from_bytes(raw[16:20],'big')==800 and int.from_bytes(raw[20:24],'big')==1024
    click('#issueClose')
    if mobile or issue=='bund':
        click('#again')
        new=p.evaluate('review.state()')
        assert new['mode']=='play' and new['checkpoint']==1 and new['t']==0,new
        assert not any(k in new['flags'] for k in ('list','foto','tour','postTed','caseClosed')),new
    else:click('#creditsHome')
    p.reload();load()
    click('#archiveButton');click('#newspaperRack summary')
    unlocked.add(expected)
    assert p.locator('#backIssues button:enabled').count()==len(unlocked)
    shot(p,issue+'-archiv')
    click('#backIssues [data-issue="'+expected+'"]')
    assert headline in p.get_attribute('#issuePaper canvas','aria-label')
    if mobile:
        p.set_viewport_size(dict(width=390,height=844));p.wait_for_timeout(150)
        p.locator('#saveIssue').scroll_into_view_if_needed()
        assert p.locator('#issueClose').bounding_box()['y']>=0
        shot(p,'ted-leser');click('#issueClose')
    else:p.keyboard.press('Escape')
    p.wait_for_selector('#issueReader',state='hidden');assert p.is_visible('#archive')
    click('#archiveClose')
    print(issue,headline,'· Auswahl, Abbruch, Uhr, Abspann, PNG und Archiv nach Neuladen bestanden',flush=True)

with tempfile.TemporaryDirectory() as folder,ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as host,sync_playwright() as pw:
    Thread(target=host.serve_forever,daemon=True).start()
    url='http://127.0.0.1:'+str(host.server_port)+'/fehldruck/'
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    errors=[]
    for mobile in [False,True]:
        p=browser.new_page(viewport={'width':844,'height':390} if mobile else {'width':1366,'height':768},has_touch=mobile,is_mobile=mobile)
        p.set_default_timeout(13500)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
        p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        unlocked=set()
        for issue in editions:
            if (issue=='ted')!=mobile or args.only and issue not in args.only:continue
            try:check(p,url,args.tapes or Path(folder),issue,unlocked)
            except Exception:
                shot(p,'fehler-'+issue)
                print('Fehler in',issue,errors,flush=True)
                raise
            assert not errors,errors
        p.close()
    browser.close();host.shutdown()
