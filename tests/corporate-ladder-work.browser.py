"""Corporate Ladder im isolierten Chrome-Profil, mit simulierten Bildzeiten und Testspielständen."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# Die Seite registriert ihre echte Spielschleife. Auch zwischen zwei Bildern kann
# die Uhr weiterlaufen, damit ein später Druck keine frühere Spielzeit mitnimmt.
CLOCK = """
let now = 0, queue = [];
performance.now = () => now;
window.requestAnimationFrame = fn => queue.push(fn);
window.elapse = ms => now += ms;
window.step = ms => {
  now += ms;
  const callbacks = queue.splice(0);
  if (!callbacks.length) throw Error('Spielschleife steht');
  for (const fn of callbacks) fn(now);
  return CorporateLadder.state.stats.tasks;
};
document.addEventListener('pointerdown', e => window.lastPointer = e.pointerId, true);
"""


@contextmanager
def game(browser, url, width=1366, height=768):
    mobile = width < 1000
    context = browser.new_context(viewport=dict(width=width, height=height),
                                  has_touch=mobile, is_mobile=mobile)
    context.add_init_script(CLOCK)
    context.set_default_timeout(5000)
    errors = []
    context.on("page", lambda p: p.on("pageerror", lambda e: errors.append(str(e))))
    try:
        page = context.new_page()
        page.goto(url)
        assert not errors, errors
        page.locator('[data-action="release-play"]').click()
        assert tasks(page) == 0
        yield page
        assert not errors, errors
    finally:
        context.close()


def tasks(page, ms=0):
    return page.evaluate("ms => step(ms)", ms)


def press(page):
    button = page.locator("#work-button")
    button.evaluate("el => el.scrollIntoView({block:'center'})")
    button.hover()
    page.mouse.down()


def inbox(page):
    assert page.evaluate("""() => {
      const {engine:e, state:s, render} = CorporateLadder;
      if (!e.buyStaff(s,'intern',1) || !e.acceptOrder(s,'inbox')) return false;
      render();
      return s.order.tasksTarget === 40;
    }""")


def cadence(page, hz, foreign=False):
    inbox(page)
    press(page)
    assert tasks(page) == 1
    result = page.evaluate("""([hz,foreign]) => {
      const {engine:e, state:s} = CorporateLadder;
      const gaps = [7, 32, 55, 11, 105, 17, 48, 73];
      let previous=0, ready=null, due=null, shown=null;
      for (let i=1; ; i++) {
        const t = hz ? i*1000/hz : previous + gaps[i % gaps.length];
        if (t >= 10000) break;
        if (foreign && i===hz)
          document.dispatchEvent(new PointerEvent('pointerup',{pointerId:lastPointer+1}));
        const count = step(t-previous);
        if (count !== 1+Math.floor(t/250))
          throw Error(hz+' Hz, '+t+' ms: '+count+' Aufgaben');
        if (ready===null && e.orderReady(s)) {
          ready=t;
          due=(s.playSeconds-s.sinceTask)*1000;
        }
        if (shown===null && document.querySelector('#board-mini-title').textContent.includes('Auftrag fertig'))
          shown=t;
        previous=t;
      }
      return {ready,due,shown,count:s.stats.tasks};
    }""", [hz, foreign])
    assert result["count"] == 40 and abs(result["due"] - 9750) < 1e-6, (hz, result)
    assert result["shown"] == result["ready"], (hz, result)
    page.mouse.up()
    assert tasks(page, 1000) == 40
    print(hz or "variabel", "Hz + fremde Freigabe" if foreign else "Hz", result, flush=True)


def controls(page):
    # Erst 173 ms nach dem letzten Bild drücken. Auch erneutes Drücken
    # innerhalb der laufenden Sperre verschiebt den nächsten Termin nicht.
    page.evaluate("elapse(173)")
    press(page)
    assert tasks(page, 100) == 1
    page.mouse.up()
    press(page)
    assert tasks(page, 149) == 1
    assert tasks(page, 1) == 2
    page.keyboard.press("Space")
    page.mouse.move(1, 1)
    assert tasks(page, 875) == 5
    page.mouse.up()
    assert tasks(page, 500) == 5

    key = page.keyboard
    page.locator("#work-button").focus()
    key.down("Space")
    page.locator("#work-button").click()
    assert tasks(page, 750) == 9
    key.up("Space")
    assert tasks(page, 500) == 9
    key.down("Enter")
    assert tasks(page, 500) == 10
    key.down("Enter")  # Betriebssystem wiederholt die gehaltene Taste.
    key.up("Enter")
    assert tasks(page, 500) == 10

    # Auch beim Loslassen zwischen Bildern zählt der bereits fällige Anschlag.
    press(page)
    page.evaluate("""() => {
      document.dispatchEvent(new PointerEvent('pointerup',{pointerId:lastPointer,button:2}));
      elapse(270);
    }""")
    page.mouse.up()
    assert tasks(page, 1000) == 12

    key.down("NumpadEnter")
    assert tasks(page, 500) == 13
    key.down("NumpadEnter")
    key.up("NumpadEnter")
    assert tasks(page, 500) == 13
    press(page)
    page.mouse.down(button="right")
    page.mouse.up(button="left")
    assert tasks(page, 500) == 14
    page.mouse.up(button="right")
    press(page)
    page.mouse.move(1, 1)
    page.evaluate("document.querySelector('#work-button').releasePointerCapture(lastPointer)")
    page.mouse.move(2, 2)
    assert tasks(page, 500) == 15
    page.mouse.up()
    press(page)
    page.locator("#work-button").evaluate("el => el.remove()")
    assert tasks(page, 500) == 16
    page.mouse.up()


def interruptions(page):
    for cause in ("blur", "hidden", "dialog", "menu"):
        page.locator("#work-button").focus()
        before = tasks(page)
        page.keyboard.down("Space")
        if cause == "blur":
            page.evaluate("dispatchEvent(new Event('blur'))")
        elif cause == "hidden":
            page.evaluate("""() => {
              Object.defineProperty(document,'hidden',{value:true, configurable:true});
              document.dispatchEvent(new Event('visibilitychange'));
              step(4000);
              delete document.hidden;
              document.dispatchEvent(new Event('visibilitychange'));
            }""")
        elif cause == "dialog":
            page.locator('.topbar [data-action="release-help"]').click()
            assert page.locator("#modal").is_visible()
            page.keyboard.press("Escape")
        else:
            page.locator('.topbar [data-action="release-main-menu"]').click()
            clock = page.evaluate("CorporateLadder.state.playSeconds")
            tasks(page, 4000)
            assert page.evaluate("CorporateLadder.state.playSeconds") == clock
            page.locator('[data-action="release-play"]').click()
        assert tasks(page, 1000) == before + 1, cause
        page.keyboard.up("Space")


def offline(page):
    inbox(page)
    press(page)
    assert tasks(page, 3000) == 13
    assert page.evaluate("""() => {
      const {engine:e,state:s}=CorporateLadder;
      s.runOrders=3;
      e.setAssistant(s,'enabled',true);
      e.setAssistant(s,'claim',true);
      s.order.tasksDone=s.order.tasksTarget;
      const expected=e.production(s).stable * e.offlineInfo(s).efficiency * 3.001;
      const cash=s.cash;
      step(3001);
      return Math.abs(s.cash-cash-expected)<1e-8 && s.stats.tasks===13 &&
        s.playSeconds===3 && s.stats.offlineSeconds===3.001 && s.stats.orders===0 &&
        s.focus===0 && s.order && s.assistant.clock===0 && s.assistant.taskClock===0;
    }""")
    assert tasks(page, 999) == 13
    assert page.evaluate("CorporateLadder.state.stats.orders") == 0
    assert tasks(page, 1) == 13
    assert page.evaluate("CorporateLadder.state.stats.orders") == 1
    page.mouse.up()


def mobile_dock(page):
    page.locator('#main-nav [data-view="board"]').tap()
    dock = page.locator("#work-dock [data-work]")
    dock.tap()
    assert tasks(page, 300) == 1
    rect = dock.bounding_box()
    point = dict(id=1, x=rect["x"] + 16, y=rect["y"] + 12)
    cdp = page.context.new_cdp_session(page)
    cdp.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[point]))
    assert tasks(page) == 2
    first = page.evaluate("lastPointer")
    other = dict(id=2, x=rect["x"] + 45, y=rect["y"] + 20)
    cdp.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[point, other]))
    assert page.evaluate("lastPointer") != first
    # CDP beendet alle Finger zusammen. Die einzelne Freigabe simulieren wir
    # deshalb mit der ID der zweiten real zugestellten Berührung.
    dock.evaluate("""el => {
      for (const type of ['pointerup','pointercancel','lostpointercapture'])
        el.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:lastPointer,bubbles:true}));
    }""")
    assert tasks(page, 1000) == 6
    cdp.send("Input.dispatchTouchEvent", dict(type="touchCancel", touchPoints=[]))
    assert tasks(page, 1000) == 6


def automation(page):
    inbox(page)
    # Teststand direkt vor dem letzten Eintrag. Bis zur ersten Prüfung bleibt
    # die Routine aus. Der Druck unmittelbar danach muss eine Sekunde warten.
    assert page.evaluate("""() => {
      const {engine:e,state:s}=CorporateLadder;
      s.stats.orders=s.personal.manualOrders=s.runOrders=5;
      s.order.tasksDone=s.order.tasksTarget-1;
      for(const key of ['enabled','claim']) if(!e.setAssistant(s,key,true)) return false;
      if(!e.setAssistant(s,'repeat','inbox')) return false;
      for(let i=0;i<30;i++) step(1000/30);
      return s.assistant.clock<1e-8 && s.stats.orders===5;
    }""")
    page.locator("#work-button").click()
    assert tasks(page, 999) == 1
    assert page.evaluate("CorporateLadder.state.stats.orders") == 5
    assert tasks(page, 1) == 1
    assert page.evaluate("""() => {
      const {engine:e,state:s}=CorporateLadder;
      if(s.order || s.stats.orders!==6 || s.personal.assistedOrders!==1) return false;
      e.credit(s,e.RANKS[6].at,'event');
      for(const skill of ['a1','a2','a4','a6']) if(!e.buySkill(s,skill)) return false;
      if(!e.setAssistant(s,'process',true)) return false;
      const active=s.stats.active;
      for(let i=0;i<10;i++) step(3000);
      if(s.order?.id!=='inbox' || s.order.tasksDone!==0) return false;
      step(1000);
      return s.order.assistedTasks===1 && s.stats.tasks===1 && s.stats.active===active &&
        s.stats.orders===6 && s.focus===0 && s.settings.tab==='team';
    }""")


def desk_feedback(page):
    inbox(page)
    # Die Spiellogik läuft mit kontrollierten Bildern. Die Web Animations API
    # bleibt aktiv, damit die letzte Pose auch wirklich endet.
    page.evaluate("""async () => {
      const {audio:a,state:s}=CorporateLadder;
      Object.assign(s.settings.audio,{enabled:true,work:.4,effects:.25,music:.1});
      if(!await a.activate())throw Error('Kein AudioContext');
      window.cues=[];
      for(const method of ['effect','device']){
        const original=a[method].bind(a);
        a[method]=kind=>{cues.push(kind);return original(kind)};
      }
      window.strokes=[];
      const animate=Element.prototype.animate;
      Element.prototype.animate=function(...args){
        if(this.id.endsWith('-hand'))strokes.push(this.id);
        return animate.apply(this,args);
      };
      window.svgSize=document.querySelectorAll('#office-svg *').length;
      window.sheets=()=>document.querySelectorAll('#inbox-stack [display="inline"]').length;
    }""")
    assert page.evaluate("sheets()") == 8
    press(page)
    assert tasks(page, 250) == 2
    assert page.evaluate("strokes") == ["worker-left-hand", "worker-right-hand"]
    assert tasks(page, 1000) == 6
    assert page.evaluate("strokes.length===3 && cues.filter(k=>k==='work').length===3 && !cues.includes('print')")
    assert page.evaluate("sheets()") == 7
    page.mouse.up()
    page.wait_for_function("!document.querySelector('.office-worker').getAnimations({subtree:true}).length",
                           polling=50)
    assert page.evaluate("""() => {
      const {audio:a,state:s}=CorporateLadder;
      if(a.keys.output!==a.workGain || a.desk.output!==a.effectGain || a.musicGain===a.workGain)
        return false;
      s.stats.tasks=s.runTasks=23;
      s.order.tasksDone=23;
      return a.ctx.state==='running' && a.keys.last.size>0;
    }""")
    tasks(page, 250)
    press(page)
    assert page.locator("#task-name").inner_text() == "Excel aktualisieren"
    assert page.locator("#worker-screen").get_attribute("data-task") == "0"
    assert tasks(page, 250) == 25
    assert page.locator("#worker-screen").get_attribute("data-task") == "1"
    assert tasks(page, 3000) == 37
    assert tasks(page, 750) == 40
    page.mouse.up()
    assert page.evaluate("""() => sheets()===0 && document.querySelector('#phone-signal').getBBox().width>0 &&
        getComputedStyle(document.querySelector('#phone-signal')).display!=='none' &&
        cues.filter(x=>x==='call').length===1 && !cues.includes('print') &&
        document.querySelectorAll('#office-svg *').length===svgSize &&
        document.querySelectorAll('.float-text').length<=5""")
    assert page.locator("#desk-title").inner_text() == "Posteingang leer"
    page.locator("#desk-claim").click()
    assert page.evaluate("""() => {
      const {audio:a,state:s}=CorporateLadder;
      return a.desk.last.has('print') && cues.filter(x=>x==='print').length===1 &&
        s.stats.orders===1 && s.personal.manualOrders===1 && !s.order;
    }""")
    # Beide Wege müssen laufende Bewegungen beenden und den Status erhalten.
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_selector("body.reduced-motion", state="attached")
    for setting in ("system", "game"):
        if setting == "game":
            page.evaluate("CorporateLadder.state.settings.motion=false;CorporateLadder.render()")
            page.emulate_media(reduced_motion="no-preference")
        tasks(page, 300)
        count = tasks(page)
        page.locator("#work-button").click()
        assert tasks(page) == count + 1
        assert page.evaluate("""() => !document.querySelector('.float-text') &&
          !document.querySelector('#office-svg').getAnimations({subtree:true}).length""")
        assert "abgeholt" in page.locator("#desk-title").inner_text()


def order_scenes(page):
    assert page.evaluate("""() => {
      const {state:s,engine:e,render}=CorporateLadder;
      window.setup=(id,staff)=>{
        s.order=null;s.orderCooldown=0;s.staff.intern=staff;
        if(!e.acceptOrder(s,id))throw Error(id);
        render();return s.order;
      };
      const o=setup('handover',1);
      o.passiveDone=o.passiveTarget-e.production(s).passive*.5;
      s.stats.orders=s.personal.manualOrders=s.runOrders=3;
      e.setAssistant(s,'enabled',true);e.setAssistant(s,'claim',true);render();
      return o.tasksTarget===0;
    }""")
    assert page.locator("#team-stand").is_visible()
    assert tasks(page, 500) == 0
    assert "100 %" in page.locator("#desk-team-text").inner_text()
    assert page.locator("#desk-claim").is_visible()
    assert tasks(page, 500) == 0
    assert "automatisch abgeholt" in page.locator("#desk-title").inner_text()
    assert page.evaluate("CorporateLadder.state.personal.assistedOrders===1")
    assert page.evaluate("""() => {
      const {state:s,engine:e,render}=CorporateLadder;
      e.setAssistant(s,'enabled',false);
      const o=setup('client',10);
      o.tasksDone=o.tasksTarget;render();
      return !e.orderReady(s);
    }""")
    assert page.locator(".scene-team.visible").count() == 1
    assert not page.locator("#team-stand").is_visible()
    assert "25/25" in page.locator("#desk-tasks-text").inner_text()
    assert "Teamprüfung 0 %" in page.locator("#desk-team-text").inner_text()
    assert not page.locator("#phone-signal").is_visible()
    page.evaluate("const o=CorporateLadder.state.order;o.passiveDone=o.passiveTarget;CorporateLadder.render()")
    assert page.locator("#phone-signal").is_visible()
    page.evaluate("""() => {
      const {state:s,render}=CorporateLadder;
      s.skills.f13=1;s.upgrades.keyboard=s.upgrades.coffee=1;
      const o=setup('retainer',25);
      o.passiveDone=o.passiveTarget;o.tasksDone=o.tasksTarget;render();
    }""")
    assert page.locator(".scene-team.visible").count() == 2
    assert "Unterschrift ausstehend" in page.locator("#desk-title").inner_text()
    assert not page.locator("#desk-signature").is_visible()
    page.locator("#desk-claim").click()
    assert page.locator("#desk-signature").is_visible()
    page.locator('#main-nav [data-view="board"]').click()
    assert "unterschrieben" in page.locator(".order-receipt").inner_text()
    page.locator('#main-nav [data-view="team"]').click()
    page.evaluate("""() => {
      const {state:s,render}=CorporateLadder;
      s.event={id:'coffee',remaining:10,started:false,progress:0,payout:0};render();
    }""")
    page.locator('[data-action="claim-event"]').click()
    assert page.evaluate("document.querySelector('#office-steam').getAnimations().length===1")
    page.evaluate("""() => {
      const {state:s,engine:e,render}=CorporateLadder;
      e.credit(s,200,'event');s.focus=80;
      s.event={id:'boss',remaining:20,started:false,progress:0,payout:0};render();
    }""")
    assert "Chef" not in page.locator("#focus-mult").inner_text()
    page.locator('[data-action="claim-event"]').click()
    tasks(page, 1000)
    assert "1/15 s" in page.locator("#focus-mult").inner_text()
    assert page.locator("#rank-gallery > g").count() > 0
    for width, height in ((1366, 768), (390, 844), (844, 390)):
        page.set_viewport_size(dict(width=width, height=height))
        assert page.evaluate("""() => document.documentElement.scrollWidth<=innerWidth &&
          ['.scene-chip','#desk-order','.work-panel'].every(sel=>{
            const el=document.querySelector(sel);
            return el.clientWidth>=el.scrollWidth-1 && el.getBoundingClientRect().right<=innerWidth+1;
          })"""), (width, height)



def persistence(page):
    inbox(page)
    press(page)
    assert tasks(page, 500) == 3
    assert page.evaluate("CorporateLadder.save()")
    second = page.context.new_page()
    second.goto(page.url)
    assert second.locator('[data-action="release-play"]').is_disabled()
    assert not second.evaluate("CorporateLadder.save()")
    second.locator('#start-content [data-action="takeover"]').click()
    page.locator('#storage-warning [data-action="takeover"]').wait_for()
    assert tasks(page, 1000) == 3 and not page.evaluate("CorporateLadder.save()")
    assert tasks(second, 1000) == 3
    page.locator('#storage-warning [data-action="takeover"]').click()
    assert tasks(page, 1000) == 3
    page.mouse.up()
    second.close()
    # pagehide speichert nochmals. Erst beim nächsten Start beschädigen,
    # damit die Wiederherstellung wirklich aus der Sicherung liest.
    page.add_init_script("""{
      const key='corporate-ladder.save.v1';
      if (JSON.parse(localStorage.getItem(key+'.backup'))?.order?.tasksDone===3)
        localStorage.setItem(key,'{');
    }""")
    page.reload()
    assert "Sicherung" in page.locator("#storage-warning").text_content()
    page.locator('[data-action="release-play"]').click()
    assert page.evaluate("""() => {
      const s=CorporateLadder.engine.validateSave(JSON.parse(localStorage.getItem('corporate-ladder.save.v1')));
      return s.order.tasksDone===3 && s.stats.tasks===3 && s.staff.intern===1;
    }""")


def career(page):
    inbox(page)
    page.evaluate("""() => {
      const {engine:e,state:s}=CorporateLadder;
      e.credit(s,e.CONFIG.prestigeAt,'event');
      s.customers.bakery=s.customerArchive.bakery=3;
      s.personal.manualCustomers=3;
      s.stats.orders=s.personal.manualOrders=s.runOrders=22;
      e.setAssistant(s,'enabled',true);
      CorporateLadder.render();
    }""")
    page.keyboard.down("Space")
    page.locator(".career-nav").click()
    page.locator('[data-action="prestige-confirm"]').click()
    page.locator('[data-action="do-prestige"]').click()
    assert tasks(page, 1000) == 1
    assert page.evaluate("""() => {
      const {engine:e,state:s}=CorporateLadder;
      return s.intermission && s.cp===5 && s.personal.pp===0 && e.personalPending(s)===1 &&
        !s.order && !s.assistant.enabled && s.customers.bakery===3 && !e.totalStaff(s);
    }""")
    page.locator("#global-start-run").click()
    assert tasks(page, 1000) == 1
    page.keyboard.up("Space")
    page.evaluate("""() => {
      const {engine:e,state:s}=CorporateLadder;
      e.credit(s,e.RANKS.at(-1).at,'event');
      for(const {id} of e.CUSTOMERS) s.customers[id]=s.customerArchive[id]=3;
      s.personal.manualCustomers=90;
      CorporateLadder.render();
    }""")
    page.locator("#campaign-strip-button").click()
    for _ in range(3):
        page.locator('[data-action="release-final-start"]').click()
        assert page.locator("#final-finish-button").is_disabled()
        page.evaluate("""() => {
          const {engine:e,state:s}=CorporateLadder;
          e.credit(s,s.campaign.quote.teamTarget,'passive');
          CorporateLadder.render();
        }""")
        page.locator("#final-finish-button").click()
    page.locator('[data-action="do-ending"]').click()
    assert page.locator("#modal-title").inner_text() == "Feierabend"
    page.reload()
    assert page.evaluate("""() => {
      const {engine:e,state:s}=CorporateLadder;
      return s.intermission && s.campaign.totalCompletions===1 && s.prestiges===2 &&
        s.cp===5+s.lastEnding.cp && s.lastEnding.pp===4 && s.personal.pp===4 &&
        e.campaignStories(s)===0 && e.archiveStories(s)===30;
    }""")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(QuietHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            url = f"http://127.0.0.1:{server.server_port}/corporate-ladder/"
            browser = pw.chromium.launch(channel="chrome", headless=True)
            print("Chrome", browser.version, flush=True)
            for hz in (30, 50, 60, 75, 90, 120, 144, 0):
                with game(browser, url) as page:
                    cadence(page, hz)
            with game(browser, url) as page:
                cadence(page, 60, foreign=True)
            for check in (controls, interruptions, offline, automation, desk_feedback, order_scenes, persistence, career):
                with game(browser, url) as page:
                    check(page)
                print("OK", check.__name__, flush=True)
            for width, height in ((390, 844), (844, 390)):
                with game(browser, url, width, height) as page:
                    mobile_dock(page)
                print("OK Touch-Emulation", width, height, flush=True)
            browser.close()
        finally:
            server.shutdown()
