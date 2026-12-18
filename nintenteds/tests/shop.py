"""Einrichten per Touch, einschliesslich des Spielstands nach einem Neustart."""
from browser import Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse, json, observe_page


def exercise(page, base, out):
    errors = []
    observe_page(page, errors)
    page.set_default_timeout(17000)

    def tap(selector):
        page.locator(selector).first.tap()

    def edit(action, item=None):
        tap('#decor [data-edit=' + action + ']' + (f'[data-id="{item}"]' if item else ''))

    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('nintenteds.save.v2'))")

    def capture(name):
        page.wait_for_timeout(160)
        page.screenshot(path=out/(name+'.jpg'),quality=91)

    def load():
        page.goto(base)
        tap('#wake')
        tap('#home [data-value=flat]')
        tap('#panel [data-value=shop]')
        page.wait_for_selector('#decor:visible')

    def category(value, count):
        page.locator('[data-catalog]').select_option(value)
        assert page.locator('#decorList .piece').count()==count
        assert page.evaluate("document.querySelector('#decorList').scrollWidth<=document.querySelector('#decorList').clientWidth+1")

    load()
    assert page.locator('#decorList .piece').count()==10
    edit('select','sofa')
    capture('sofa')
    edit('store')
    assert saved()['stored']==['sofa']
    assert page.locator('#decorList [data-id=sofa]').count()==0
    capture('eingelagert')
    edit('undo')
    assert saved()['stored']==[]
    edit('store')
    edit('select','floor0')
    edit('store')
    assert saved()['coins']==25
    edit('tab','stored')
    assert page.locator('#decorList .piece').count()==2
    capture('grundmoebel')
    page.reload()
    tap('#wake')
    tap('#home [data-do=visit]')
    tap('#dock [data-value=rooms]')
    tap('#panel [data-value=shop]')
    assert page.locator('#decorList .piece').count()==8
    edit('tab','stored')
    for key in ['floor0','sofa']:
        edit('select',key)
        edit('put')
        assert key not in saved()['stored']
        edit('tab','stored')
    assert saved()['stored']==[]
    edit('tab','catalog')
    category('owned',0)
    category('art',5)
    capture('wandbild')
    for item,coins in [('f51',18),('f52',9),('f51',9)]:
        edit('select',item)
        edit('put')
        data=saved()
        assert data['coins']==coins and [v['id'] for v in data['layout']]==[item], data['layout']
        edit('tab','catalog')
        category('art',5)
        edit('select',item)
        assert page.locator('#itemAction [data-edit=put]').count()==0
    category('owned',2)
    edit('select','f51')
    edit('store')
    assert saved()['layout']==[] and saved()['coins']==9
    edit('undo')
    assert saved()['layout'][0]['id']=='f51' and saved()['coins']==9
    edit('store')
    edit('done')
    load()
    edit('tab','stored')
    assert page.locator('#decorList .piece').count()==2
    capture('lager')
    edit('tab','catalog')
    category('sill',5)
    edit('select','f61')
    assert page.locator('#itemAction [data-edit=put]').count()==0
    assert 'fehlen' in page.locator('#itemAction').inner_text()
    assert saved()['coins']==9
    edit('done')
    tap('#top [data-value=menu]')
    tap('#panel [data-value=settings]')
    with page.expect_popup() as popup:
        tap('#panel a[href$="hoerprobe.html"]')
    child=popup.value
    child.wait_for_load_state()
    assert 'hoerprobe.html' in child.url and child.locator('button').count()>=4
    child.close()
    result={key:saved()[key] for key in ['unlocked','coins','layout','stored']}
    result.update(owned=result['unlocked'],errors=errors)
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
