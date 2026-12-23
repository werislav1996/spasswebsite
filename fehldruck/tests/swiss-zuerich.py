"""Ego-Bilder mit Waffe, HUD und Gegnern während des Eingabelaufs in Zürich.

Start und Bericht kommen aus dem Spiel. Nur die lokale Testseite darf den
Eingabespieler nach einem Physiktakt für ein Bild unterbrechen.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from runpy import run_path
from threading import Thread
from playwright.sync_api import sync_playwright

Folge = run_path(str(Path(__file__).with_name("swiss-kampagne.py")))["Folge"]
TEST = """
window.rundgang=async modus=>{
 const {spielen}=await import('./tests/swiss-weg.mjs')
 const {karte}=await import('./swiss-karte.js')
 const m=karte(s.op),n=m.nodes
 const punkte=modus===0
  ?['Stockflur','Treppe 3. OG','Haus Antritt 12','Haus Austritt 10','Absatz 2','Haus Antritt 6',
    'Windfang','Hoftor','Hofgang','Velounterstand','Gemeinschaftshof','Tiefgarage','Garagenrampe',
    'Vorplatz','Tramhalt','Marktplatz','Arkaden','Ladenpassage','Versand','Rollenbahn','Drucksaal','Hofausgang']
  :['Garderobe','Hoftreppe','Hof Antritt 12','Hof Austritt 10','Wäschesteg','Servicetür','Spielhof',
    'Gemeinschaftshof','Parkfelder','Einkaufshalle','Durchfahrt','Haltekante','Tramquerung','Südtrottoir',
    'Hofdurchfahrt','Hallentor','Werkplatz','Instandhaltung','Werkstattgang','Warenprüfung',
    'Gewerbehof','Anlieferung','Seiteneingang','Papierlager','Drucksaal','Hofausgang']
 const offen=new Set(punkte)
 for(const a of offen)if(!n[a])throw Error(a+' fehlt')
 // Bei geraffter Wiedergabe keine Partikel aus 180 Takten in einem Bild stapeln.
 let r17=0,hinweis=false
 const lauf=spielen(s,modus,e=>{
  if(e.type==='hint'&&e.text==='R17 · Zürich Flughafen'){
   if(s.sw.done||s.mode!=='play')throw Error('Hinweis nach Abschluss')
   r17++;hinweis=true
  }
  if(['swissSave','hint','sitzwechsel'].includes(e.type))emit(e)
 })
 let t=0
 previous=null
 render(0)
 window.weiter=()=>{
  for(;;){
   const q=lauf.next()
   if(q.done){
    if(s.mode!=='report'||!s.sw.done||r17!==1||hinweis)throw Error('Durchlauf ohne Abschluss oder eindeutigen Hinweis')
    return {fertig:true,...q.value,ausgelassen:[...offen]}
   }
   const p=s.p
   let nah
   for(const name of offen){
    const ziel=n[name]
    if(Math.hypot(p.x-ziel.x,p.y-ziel.y,p.z-ziel.z)<.84){nah=name;break}
   }
   if(hinweis){nah='R17';hinweis=false}
   if(nah||++t%180===0)render(1/60)
   if(nah){
    offen.delete(nah)
    return {ort:nah,pos:[p.x,p.y,p.z],sekunden:s.sw.active,schuesse:s.stats.shots}
   }
  }
 }
}
"""

def spieler(route):
    result=route.fetch()
    src=result.text()
    # Nur der Eingabespieler wird ein pausierbarer Generator. Der Spielcode,
    # der Gegendienst und der Zeitschritt bleiben unverändert.
    for before,after in [
        ('function spielen(', 'function* spielen('), ('function lauf(', 'function* lauf('),
        ('function gehe(', 'function* gehe('), ('teile)lauf(q', 'teile)yield* lauf(q'),
        ('  gehe(N.Diele)', '  yield* gehe(N.Diele)'), ('  gehe(N.Schlafzimmer)', '  yield* gehe(N.Schlafzimmer)'),
        ('   lauf(q)', '   yield* lauf(q)'), ('>.55)gehe(z)', '>.55)yield* gehe(z)'),
        ('   tick(i)\n', '   tick(i)\n   yield ziel\n')]:
        assert src.count(before)==1,before
        src=src.replace(before,after)
    route.fulfill(response=result,body=src)

def pruefe(browser,url,modus,ordner,mobil):
    page=browser.new_page(viewport=dict(width=844,height=390) if mobil else dict(width=1366,height=768),
                          is_mobile=mobil,has_touch=mobil)
    errors=[]
    page.on("pageerror",lambda e:errors.append(e.stack))
    page.on("response",lambda r:errors.append(r.url) if r.status>=400 else None)
    def start(route):
        result=route.fetch()
        src=result.text()
        assert src.count("resize();menu()")==1
        route.fulfill(response=result,body=src.replace("resize();menu()",TEST+"\nresize();menu()"))
    page.route("**/fehldruck/main.js",start)
    page.route("**/fehldruck/tests/swiss-weg.mjs",spieler)
    page.goto(url)
    page.click("#swissman")
    page.click("#alpenrot .swStart button")
    page.click("#ausgabeplan .red")
    page.evaluate("m=>rundgang(m)",modus)
    nr=0
    def bild(name):
        if ordner:
            prefix="Mobil" if mobil else "Desktop"
            page.screenshot(path=ordner/f"{prefix}-{modus}-{nr:02}-{name}.jpg",quality=91)
    bild("Wohnzimmer")
    while True:
        daten=page.evaluate("weiter()")
        assert not errors,errors
        print(daten,flush=True)
        if daten.get("fertig"):
            assert not daten["ausgelassen"],daten
            break
        nr+=1
        bild(daten["ort"])
    page.close()

if __name__=="__main__":
    parser=ArgumentParser()
    parser.add_argument("--shots",type=Path)
    parser.add_argument("--mobil",action="store_true")
    parser.add_argument("--modus",choices=[0,1],type=int,nargs="+",default=[0,1])
    args=parser.parse_args()
    if args.shots:args.shots.mkdir(exist_ok=True,parents=True)
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Folge,directory=Path(__file__).resolve().parents[2])) as site,sync_playwright() as pw:
        Thread(target=site.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel="chrome",args=["--enable-gpu","--use-angle=d3d11","--mute-audio"])
        try:
            for modus in args.modus:
                pruefe(b,f"http://127.0.0.1:{site.server_port}/fehldruck/",modus,args.shots,args.mobil)
        finally:
            b.close()
            site.shutdown()
