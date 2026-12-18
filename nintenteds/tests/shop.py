"""Kaufen, Wechseln und Einlagern über die Touch-Oberfläche in einem leeren Testprofil."""
from browser import Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse, json


def exercise(page, base, out):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.set_default_timeout(10000)
    def tap(selector):
        page.locator(selector).first.tap()
    def open_shop():
        tap('#top [data-value=menu]')
        tap('#panel [data-value=flat]')
        tap('#panel [data-value=shop]')
    def filter_type(category, count):
        page.locator('[data-catalog]').select_option(category)
        assert page.locator('#panel [data-do=place]').count() == count
        assert page.evaluate("document.querySelector('#sheet').scrollWidth<=document.querySelector('#sheet').clientWidth+1")
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('nintenteds.save.v2'))")
    page.goto(base)
    tap('#wake')
    tap('[data-do=visit]')
    open_shop()
    filter_type('owned',0)
    filter_type('art',5)
    page.screenshot(path=out/'wandbild.jpg',quality=90)
    for item, coins in [('f51',18),('f52',9),('f51',9)]:
        tap('#panel [data-do=place][data-value='+item+']')
        data=saved()
        assert data['coins']==coins and [v['id'] for v in data['layout']]==[item], data['layout']
        open_shop()
        filter_type('art',5)
        assert page.locator('[data-value='+item+'][data-do=place]').is_disabled()
    filter_type('owned',2)
    tap('#panel [data-do=remove]')
    assert saved()['layout']==[] and saved()['coins']==9
    page.reload()
    tap('#wake')
    tap('[data-do=visit]')
    open_shop()
    filter_type('owned',2)
    page.screenshot(path=out/'lager.jpg',quality=90)
    filter_type('sill',5)
    assert page.locator('#panel [data-do=place]:disabled').count()==5
    tap('#sheet [data-do=close]')
    tap('#top [data-value=menu]')
    tap('#panel [data-value=settings]')
    with page.expect_popup() as popup:
        tap('#panel a[href$="hoerprobe.html"]')
    child=popup.value
    child.wait_for_load_state()
    assert 'hoerprobe.html' in child.url and child.locator('button').count()>=4
    child.close()
    result={'owned':saved()['unlocked'],'coins':saved()['coins'],'layout':saved()['layout'],'errors':errors}
    (out/'bericht.json').write_text(json.dumps(result,indent=2),encoding='utf8')
    assert not errors, errors
    print(result)


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--output',type=Path,required=True)
    out=cli.parse_args().output.resolve()
    out.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server, sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            page=b.new_page(viewport={'width':375,'height':667},is_mobile=True,has_touch=True)
            exercise(page,f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/',out)
        finally:
            b.close()
            server.shutdown()
