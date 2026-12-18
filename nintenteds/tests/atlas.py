"""Je eine Bewegungsphase pro Werkstatt-Eintrag direkt vom WebGL-Modell."""
from browser import Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse, json
import base64
from html import escape

def atlas(page, base, out):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base+'tools/study.html')
    page.wait_for_function("typeof pose==='function'")
    names = page.evaluate("async()=> (await import('../ted/model.js')).motions")
    cards = []
    for key, title in names.items():
        image, when = page.evaluate("""id=>{
            const when=({settle:.66,fold:.82,rise:.71,bellyUp:1.89,coil:2.2,pawPillow:1.78,
              turnSleep:1.73,track:1.33,pounce:.49,ascend:.45,descend:.49,feather:.48,
              tunnelRun:.69,listen:.51,nuzzle:1.18,handSniff:1.15,jump:.49,highJump:.48,
              roll:.57,spin:.55,catch:.81,yawn:1.18,bat:.66,lick:.86,openEyes:1.52})[id]||1.21;
            const high=['highJump','jump','ascend','descend','rear','scratch','feather','catch'].includes(id);
            const low=['lie','side','sleep','backSleep','sideSleep','coil','bellyUp','turnSleep',
                'dreamTail','dream','kick','nap','bellyGroom','cover','roll','pawPillow','curlPaws'].includes(id);
            const profile=['walk','stroll','run','creep','jump','highJump','tunnelRun','hindStretch','back','arch','stretch','drink','eat','dry'].includes(id);
            window.pose('stand',.28,.37,1.85,1);
            window.pose(id,profile?1.18:['earScratch','tailGroom','hindGroom','bellyGroom','shoulderGroom'].includes(id)?-.79:low?.61:.34,high?.58:low?.23:.38,high?2.46:profile||id==='spin'?2.17:low?1.62:1.83,when,
                id==='pet'||id==='brush'?{zone:'chin',dir:1,power:.93,brush:id==='brush'}:null);
            return [document.querySelector('canvas').toDataURL('image/jpeg',.9),when];
        }""", key)
        (out/(key+'.jpg')).write_bytes(base64.b64decode(image.split(',')[1]))
        cards.append(f'<figure><a href="{key}.jpg"><img alt="{escape(title)}" src="{key}.jpg"></a>'
                     f'<figcaption>{escape(title)}<small>{key} · {str(when).replace(".", ",")} s</small></figcaption></figure>')
    assert len(cards)==90 and not errors, errors
    intro="""<!doctype html><html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ted · 90 Bewegungsstudien</title><style>
body{margin:4vw auto;padding:0 3vw;max-width:1480px;color:#402e28;background:#fff9ef;font:17px/1.5 system-ui}h1{font:bold clamp(2rem,4vw,4rem) Georgia;margin:.45em 0}
p{max-width:76ch}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(215px,100%),1fr));gap:16px}figure{margin:0;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 6px #60452e16}
img{width:100%;display:block}figcaption{padding:10px 14px;font-weight:600}small{display:block;font-weight:400;color:#796659}a{color:#195e52}</style>
<a href="../index.html">← Zum Fotovergleich</a><h1>90 Bewegungsstudien</h1>
<p>Je ein Moment aus den 69 Grundhaltungen und Bewegungen und den 21 zusammengesetzten Folgen. Die Zeit bezieht sich auf die gewählte Pose. Das Modell steht für die Aufnahme an einem festen Ort. In der Wohnung kommen Laufwege, Höhenunterschiede, Futter, Spielzeug und Blickziele hinzu.</p>
<p>Ein Klick öffnet das Einzelbild. Die Standbilder helfen dabei, Haltung und Silhouette zu prüfen. Bewegungsabläufe findest du in den 15 Bildfolgen im Fotovergleich.</p><main>"""
    (out/'index.html').write_text(intro+''.join(cards)+'</main></html>',encoding='utf8')
    print(len(cards),'motion frames, errors:', errors)

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--output',type=Path,required=True)
    out=cli.parse_args().output.resolve()
    out.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server, sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            page=b.new_page(viewport={'width':440,'height':333})
            atlas(page,f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/',out)
        finally:
            b.close()
            server.shutdown()
