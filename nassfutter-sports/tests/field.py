"""Echte Schläge, Laufwege und beide Würfe eines Doppelspiels in Chrome."""
from browser import browser, click, errors, page, pw, run, select, server, shot, start


def swing(x,y):
    run(f"qa.stroke();qa.step(1);qa.stroke(1,{x},{y})")
    events=[]
    for _ in range(200):
        run("qa.step(.05,false)")
        hint,call=run("[document.querySelector('#hint').innerText,document.querySelector('#call').textContent]")
        if 'Wurf zur' in hint and hint not in events:
            events.append(hint)
            run("qa.step(.12)")
            shot('wurf-'+str(len(events))+'-'+str(x)+'-'+str(y))
        if call and call!='Aus an der zweiten!':
            print(events,call,flush=True)
            return events,call
    raise AssertionError('Spielzug blieb offen')


if __name__=='__main__':
    try:
        page.locator('.hero button').tap()
        run('qa.freeze()')
        select()
        start(3)
        hints,call=swing(.21,.075)
        assert call=='Single' and 'zweiten' in hints[0]
        run("qa.step(1.57)")
        hints,call=swing(.21,-.09)
        assert len(hints)==2 and 'zweiten' in hints[0] and 'ersten' in hints[1]
        assert call=='Double Play',call
        assert 'Aus 2' in page.locator('#score').inner_text()
        assert '◇ ◇ ◇' in page.locator('#score').inner_text()
        run("qa.step(1.57)")
        hints,call=swing(.65,.075)
        assert call=='Fly Out · Seitenwechsel' and not hints
        assert not errors, errors
    finally:
        browser.close()
        pw.stop()
        server.shutdown()
