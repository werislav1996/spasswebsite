"""Zusätzliche Prüfung für den echten Katalog und das neue Spiel."""
from browser import web, sync_playwright, OUT
from http.server import ThreadingHTTPServer
ThreadingHTTPServer.request_queue_size=128
with web() as base, sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for width,height in [(1366,768),(390,844)]:
        page=browser.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        page.goto(base)
        page.locator('#start [data-genre=strategie]').click()
        page.keyboard.press('/')
        page.locator('#search-input').fill('the last can')
        card=page.locator('.projects [data-game=the-last-can]')
        assert page.locator('.projects li:visible').count()==1 and card.is_visible()
        card.locator('.info').click()
        assert 'survival roguelite' in page.inner_text('#detail-tag').lower()
        page.locator('#dismiss').click()
        card.scroll_into_view_if_needed()
        card.locator('img').evaluate('e=>e.decode()')
        card.locator('.save').click()
        assert card.locator('.save').get_attribute('aria-pressed')=='true'
        page.screenshot(path=OUT/f'katalog-{width}.jpg',quality=92)
        card.locator('a').click()
        page.wait_for_url(base+'the-last-can/index.html')
        page.locator('[data-do=crew]').wait_for()
        page.locator('.studio a').click()
        page.wait_for_url(base+'index.html#the-last-can-title')
        assert page.locator('.recent-grid [data-game=the-last-can]').count()==1
        assert card.locator('.save').get_attribute('aria-pressed')=='true'
        assert not errors,errors
        print(width,'Katalog, Kategorie, Suche, Favorit, Verlauf und Rückkehr OK.')
        page.close()
    browser.close()