"""Unreal Tedament, Touch-Vorgaben und Waffen im Offline-Download.
Ausführen mit python tests/miaulennium-muzzle.py und Playwright für Chromium.
"""
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1] / "miaulennium"
BUNDLE = GAME / "MIAULENNIUM.html"


def test_mobile_muzzles():
    bundle = BUNDLE.read_text(encoding="utf-8")
    for file in ("models.js", "armory.js", "view.js"):
        js = (GAME / file).read_text(encoding="utf-8").replace("</script", r"<\/script")
        assert "<script>" + js + "\n</script>" in bundle, f"Offline-Version von {file} veraltet"

    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=which("chromium") or which("google-chrome"),
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--mute-audio"],
        )
        page = browser.new_page(viewport={"width": 760, "height": 428}, has_touch=True, is_mobile=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        # Nur die Einzeldatei ist verfügbar. Keine Skripte oder Bilder nachladen.
        url = "https://offline.test/MIAULENNIUM.html"
        page.route("**/*", lambda route: route.fulfill(path=BUNDLE) if route.request.url == url else route.abort())
        page.add_init_script("""{
          const frame = window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame = f => f.name === 'run' ? 1 : frame(f);
          HTMLElement.prototype.requestPointerLock = () => Promise.resolve();
        }""")
        page.goto(url)
        page.evaluate("document.querySelector('[data-page=quick]').click()")
        page.evaluate("document.querySelector('[data-page=begin]').click()")
        page.evaluate("""() => {
          const {game:g,view:v}=MIA.session(), a=g.player;
          const check=(ok,msg)=>{if(!ok)throw Error(msg)};
          check(MIA.offline && v.compact && !v.settings.calmDamage, 'Touch-Vorgaben');
          for(const actor of g.actors) actor.bot=false;
          const step=input=>g.step(1/60, actor=>actor===a?input:{});
          Object.assign(a,{weapon:7,swap:0,grace:0,cool:0,spin:1,loaded:0});
          a.ammo[7]=40;
          v.draw(a,1/60);
          step({fire:true});
          for(let j=0;j<5;j++) step({});
          check(a.kick<.67 && a.ammo[7]===39,'Ein Schuss vor dem verspäteten Bild');
          v.draw(a,.1);
          const tip=v.guns.get(7).userData.muzzle;
          check(tip.visible && tip.position.x<0 && tip.position.y>.067,'Minigun am oberen Lauf');
          check(v.flash.intensity>0 && v.casings.mesh.count===1,'Licht und Hülse');
          check(v.fxList.some(o=>o.shape==='smoke'),'Rauch auf niedriger Detailstufe');
          step({});
          v.draw(a,1/60);
          check(!tip.visible && v.casings.mesh.count===1,'Impuls genau einmal');
          v.settings.calmDamage=true;
          v.draw(a,1/60);
          check(!v.casings.mesh.visible,'Ruhige Anzeige');
          v.settings.calmDamage=false;
          Object.assign(a,{weapon:2,dual:true,hand:-1,kick:1,swap:0});
          v.poseHands(a,g.time,1/60,760/428);
          for(const key of [2,13]){
            const gun=v.guns.get(key);
            const panel=gun.getObjectByName('weapon/2/fine/gauge');
            const slide=gun.getObjectByName('weapon/2/fine/drive');
            check(panel.parent.parent===slide.parent,'Anzeige folgt dem Schlitten');
            check(gun.userData.muzzle.visible===(key===13),'Blitz nur an der feuernden Hand');
          }
          for(const id of [4,5,8,9]){
            const gun=MIA.weapon(id,true), tip=gun.userData.muzzle;
            gun.userData.animate({fp:true,kick:0,shotPulse:true});
            const width=tip.scale.x;
            check(tip.visible && width>0,'Impuls '+id);
            gun.userData.animate({fp:true,kick:1,calm:true});
            check(tip.scale.x<width,'Gedämpfter Blitz '+id);
          }
        }""")
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    test_mobile_muzzles()
    print("Mobil- und Offline-Prüfung bestanden")
