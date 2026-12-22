"""Mit allen schiessenden Grundmodellen über Kimme und Korn anlegen.

Das unbewegte erste Übungsziel steht bei (15, 54). Die Schüsse, die
Kollisionsprüfung und der Schaden laufen über das reguläre Spiel. Die
Mitte der realen Weltaufnahme wird vor und nach dem Waffenpass ausgelesen.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from handgriffe import Site,GAME

SETUP="""async key=>{
 const prisma=key==='prisma',id=prisma?'rifle':key
 const f=window.satzprobe
 f.neu()
 f.bild({},300)
 const dx=Math.atan2(-3,10),dy=Math.atan2(1.29-1.65,Math.hypot(3,10))-.015
 const first=f.bild({id,dx,dy},104)
 if(first.id!==id)throw Error('Auswahl '+id+' '+first.id)
 if(prisma){await f.variante('prisma');f.bild({},430)}
 const glas=first.tool==='scope'
 if(glas){
   f.oeffnen()
   f.teil(['zoom','1'])
   if(prisma)f.teil(['extra','fine'])
   f.bestaetigen()
   f.bild({},80)
   f.bild({aim:true},115)
   const blick=f.optisch(67)
   if(!blick.maske||prisma&&blick.absehen!==5)throw Error('Kein passendes Glas '+key)
   f.oeffnen()
   f.teil(['optic','iron'])
   f.bestaetigen()
   f.bild({},84)
 }
 f.bild({aim:true},126)
 // Nach dem Anlegen auch das leichte Atmen über eine reguläre Blickbewegung ausgleichen.
 f.zentrieren()
 return [54,88,67].map(k=>f.optisch(k))
}"""
SHOT="""key=>{
 const f=window.satzprobe,ammo=f.zustand().gun.mag
 if(key==='flamer'){
   // Das unbewegte Ziel liegt ausserhalb der Reichweite des Brenners.
   const started=f.bild({aim:true,tap:true,fire:true},1)
   const fired=f.bild({aim:true,fire:true},13)
   const after=f.bild({aim:true},129)
   if(started.loaded!==ammo||fired.loaded!==ammo-1||after.loaded!==fired.loaded||f.log.filter(e=>e[0]==='shot').length!==1)throw Error('Zündfolge')
   return {hp:after.hp,ko:after.ko,shortRange:true}
 }
 // Vor dem ersten eingerasteten Lauf bleiben alle Patronen im Kasten.
 // Nach 48 Hochlauftakten hält der Abzug nur noch einen Schusstakt.
 if(key==='gatling'){
   const motor=f.bild({aim:true,tap:true,fire:true},48)
   if(motor.loaded!==ammo||motor.spin!==1||f.log.some(e=>e[0]==='shot'))throw Error('Fehler im Gatling-Hochlauf')
 }
 const fired=f.bild(key==='gatling'?{aim:true,fire:true}:{aim:true,tap:true},1)
 const after=f.bild({aim:true},129)
 if(f.log.filter(e=>e[0]==='shot').length!==1||fired.loaded!==ammo-1||key==='gatling'&&after.loaded!==fired.loaded)throw Error('Kein Einzelschuss '+after.id)
 const result={hp:after.hp,ko:after.ko,kills:after.kills,signal:f.log.some(e=>e[0]==='signalHit')}
 if(['m82','rifle','bow','fern'].includes(after.id)){
   f.bild({reload:true},505)
   f.bild({aim:true},127)
   if(f.optisch(67).maske||f.zustand().gun.optic!=='iron')throw Error('Glas nach Nachladen '+after.id)
   f.oeffnen()
   f.teil(['optic','scope'])
   f.bestaetigen()
   f.bild({},78);f.bild({aim:true},130)
   const blick=f.optisch(67)
   if(!blick.maske||f.zustand().gun.zoom!==1)throw Error('Verlorene Zoomstufe '+key)
   if(key==='prisma'&&(f.zustand().variant!=='prisma'||blick.absehen!==5))throw Error('Prisma oder Feinabsehen verloren')
 }
 return result
}"""

def pruefen(page,base,args):
    page.goto(base+'/fehldruck/')
    page.click('#practice')
    page.wait_for_selector('#game:visible')
    ids=page.evaluate("""async()=>Object.keys((await import('./weapons.js')).GUNS).filter(id=>!['bar','dual'].includes(id))""")
    assert len(ids)==30 and {'quad','gatling'} <= set(ids),ids
    errors=[]
    for id in [*ids,'prisma']:
        states=page.evaluate(SETUP,id)
        for fov,view in zip([54,88,67],states):
            ok=view['kimme'] and view['korn'] and max(map(abs,view['kimme']+view['korn']))<.0003
            if (not ok or not view['frei'] or view['visible'] or view['maske'] or view['optic']!='iron'
                    or view['aim']<.999 or max(map(abs,view['ziel']))>.001):
                errors.append((id,fov,view))
        assert states[0]['fov']<states[2]['fov']<states[1]['fov']
        if args.bilder:
            args.bilder.mkdir(exist_ok=True,parents=True)
            page.screenshot(path=args.bilder/f'{args.format}-{id}.jpg',type='jpeg',quality=91)
        after=page.evaluate(SHOT,id)
        if id=='flamer':
            assert after['shortRange'] and after['hp']==85,(id,after)
        else:
            assert after['hp']<85 or after['ko'] or after['signal'],(id,after)
        print(id,states[-1]['frei'],after,flush=True)
    if errors:
        for id,fov,view in errors:
            if fov==67:print('Fehler',id,view,flush=True)
    assert not errors,(len(errors),errors[0] if errors else None)
    print('Freie Visierung',len(ids),'Grundmodelle und Prisma 7 mit je drei Sichtfeldern,',args.format)

if __name__=='__main__':
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('--gpu',action='store_true')
    cli.add_argument('--bilder',type=Path)
    cli.add_argument('--format',choices=['desktop','hoch','quer'],default='desktop')
    args=cli.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            w,h={'desktop':(928,522),'hoch':(390,844),'quer':(844,390)}[args.format]
            page=browser.new_page(viewport=dict(width=w,height=h),is_mobile=args.format!='desktop',has_touch=args.format!='desktop')
            page.set_default_timeout(30000)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            pruefen(page,f'http://127.0.0.1:{server.server_port}',args)
            assert not errors,errors
        finally:
            browser.close()
            server.shutdown()
