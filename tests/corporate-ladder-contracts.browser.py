"""Isolated browser checks for the stories board. Run with Python and Playwright."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def check(browser,width,height):
    mobile=width<1000
    context=browser.new_context(viewport={'width':width,'height':height},has_touch=mobile,is_mobile=mobile)
    page=context.new_page()
    page.set_default_timeout(4500)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    def hit(selector):
        link=page.locator(selector).first
        link.evaluate("el=>el.scrollIntoView({block:'center'})")
        (link.tap if mobile else link.click)()
    def values():
        return page.evaluate('''() => {const {engine:e,state:s}=CorporateLadder;
          return [s.clientOrder?.mode||null,e.rushCrew(s),s.staff.intern,s.customers.bakery];}''')
    try:
        page.goto(f'http://127.0.0.1:{server.server_port}/corporate-ladder/')
        page.evaluate("""() => {
          const {state:s,engine:e}=CorporateLadder;
          e.credit(s,10000,'event');e.buyStaff(s,'intern',5);
          s.settings.tab='board';s.settings.boardTab='customers';
          CorporateLadder.save();
        }""")
        page.reload()
        hit('[data-action="release-play"]')
        review='#customer-bakery [data-action="rush-review"]'
        assert page.locator('[data-customer-quote]').count()==9
        for phase in ('reject','accept','reload'):
            if phase!='reload':
                hit(review)
                assert values()==[None,0,5,0]
            bad=page.evaluate("""() => [...document.querySelectorAll('.customer-mode, .customer-mode small, .customer-mode button, .customer-active, #modal[open] .modal-actions button, .customer-card, #modal[open] .modal-body')].filter(e=>e.clientWidth && (e.scrollWidth>e.clientWidth+2 || e.getBoundingClientRect().right>innerWidth+2 || e.getBoundingClientRect().left < -2)).map(e=>[e.tagName,e.className,e.clientWidth,e.scrollWidth])""")
            assert not bad,(width,height,bad)
            if phase=='reject':
                hit('#modal .modal-actions [data-action="close-modal"]')
                assert values()==[None,0,5,0]
            if phase=='accept':
                hit('#modal [data-action="customer-accept"]')
                assert values()==['rush',5,5,0]
                page.reload()
                hit('[data-action="release-play"]')
        assert values()==['rush',5,5,0]
        hit('[data-action="customer-cancel"]')
        assert values()==[None,0,5,0]
        hit('#customer-bakery [data-mode="active"] button')
        assert values()==['active',0,5,0]
        assert 'Zuerst eigene Aufgaben' in page.locator('#contract-status').inner_text()
        # The outgoing page must release its own lease on reload without giving a second tab write access.
        second=context.new_page()
        second.goto(page.url)
        assert second.locator('#start-content [data-action="takeover"]').count()==1
        assert second.locator('[data-action="release-play"]').is_disabled()
        second.close()
        assert not errors,errors
        print('OK',width,height,'Touch' if mobile else 'Mouse',flush=True)
    finally:
        context.close()

if __name__=='__main__':
    root=Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(root))) as server,sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            browser=playwright.chromium.launch(channel='chrome',headless=True)
            for viewport in [(1366,768),(360,800),(844,390)]:
                check(browser,*viewport)
            browser.close()
        finally:
            server.shutdown()
