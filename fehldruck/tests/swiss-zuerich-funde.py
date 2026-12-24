"""Lokale Fundortproben mit Spielrenderer, F-Taste und emuliertem Touch."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME


PROBE = """
window.fundprobe=async name=>{
 const {focus}=await import('./mission.js'),{stand,dist,face}=await import('./space.js')
 clear()
 s=fresh('swiss01')
 s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 s.difficulty='normal';s.t=8
 const m=editions[s.op],p=s.p
 const f=m.ablagen.find(({f})=>f.art===name||f.traeger===name||f.raum===name).f
 const r=name==='einsatzwagen'?1.83:name==='dienstwagen'?2.12:1.45
 const versatz=name==='einsatzwagen'?-.68:0
 Object.assign(p,{x:f.x+r*Math.sin(f.winkel)+versatz,z:f.z+r*Math.cos(f.winkel),y:f.boden,hp:80,armor:0})
 p.yaw=face(p,f);p.pitch=Math.atan2(f.y+.13-eyes(p).y,dist(p,f))
 if(!stand(s,p.x,p.y,p.z))throw Error('Keine Standfläche '+name)
 if(s.enemies.some(e=>Math.abs(e.y-p.y)<1.6&&dist(e,p)<.7))throw Error('Standort belegt '+name)
 resetFocus(s);selectMap();resetTrigger(s.w);previous=null
 step(s,{autoAmmo:false,autoCare:false},1/120)
 $('menu').hidden=true;$('game').hidden=false;options.mobile=controls.mobile()
 options.autoAmmo=false;options.autoCare=false
 const bild=()=>{
  render(0)
  const q=focus(s)
  return {key:q?.key,id:q?.extra,waffe:s.w.slots[s.w.slot].id,ablage:s.items[name]?.id}
 }
 window.entnahme=()=>{
  const i=controls.sample(performance.now()+30)
  step(s,i,1/120,emit);controls.applied(s,i)
  return bild()
 }
 return bild()
}
"""


def pruefen(browser, url, mobil, ziel):
    page = browser.new_page(viewport={"width": 844 if mobil else 1152, "height": 390 if mobil else 648},
                            is_mobile=mobil, has_touch=mobil)
    fehler = []
    page.on("pageerror", lambda e: fehler.append(str(e)))
    page.on("response", lambda r: fehler.append(r.url) if r.status >= 400 else None)
    src = (GAME / "main.js").read_text("utf8")
    src = src.replace("function animate(now){", "function animate(now){if(s.sw)return;")
    src = src.replace("resize();menu()", PROBE + "\nresize();menu()")
    page.route("**/fehldruck/main.js", lambda route: route.fulfill(content_type="text/javascript", body=src))
    page.goto(url, wait_until="domcontentloaded")
    page.wait_for_selector("#swissman:visible", timeout=90000)
    for name in ["einsatzwagen", "werkschutz", "dienstwagen", "Bad", "Trockenplatz"]:
        vor = page.evaluate("name=>fundprobe(name)", name)
        print("Touch" if mobil else "Desktop", name, vor, flush=True)
        if ziel and not mobil:
            page.evaluate("document.getElementById('game').style.opacity='0'")
            page.screenshot(path=ziel / (name + ".jpg"), quality=90)
            page.evaluate("document.getElementById('game').style.opacity=''")
        if name in ("einsatzwagen", "werkschutz"):
            assert vor["key"] == name, vor
            if mobil:
                page.tap('[data-key="use"]')
            else:
                page.keyboard.press("f")
            nach = page.evaluate("entnahme()")
            assert (nach["ablage"], nach["waffe"]) == (vor["waffe"], vor["ablage"]), nach
        else:
            assert vor["key"] == "vorrat", vor
        assert not fehler, fehler
    page.close()


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--shots", type=Path)
    ziel = parser.parse_args().shots
    if ziel:
        ziel.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=GAME.parent)) as site, sync_playwright() as pw:
        Thread(target=site.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel="chrome", args=["--enable-gpu", "--use-angle=d3d11", "--mute-audio"])
        try:
            for mobil in [False, True]:
                pruefen(browser, f"http://127.0.0.1:{site.server_port}/fehldruck/", mobil, ziel)
        finally:
            browser.close()
            site.shutdown()
