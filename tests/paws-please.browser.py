"""Lokaler Dateistart. Die Schichten werden nur aus den sichtbaren Belegen gelöst."""
import re
from pathlib import Path

from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[1] / 'paws-please.html').as_uri()
VIEWS = [(1280, 720), (360, 800), (844, 390)]
INTERNAL_ID = re.compile(r'PF-17-|\b[123]-[MLD]-[A-Z]', re.I)


def read(page, key):
    """Nur lesbare Werte verwenden. Auch im schmalen Prüffach hinblättern."""
    node = page.locator('#' + key)
    node.scroll_into_view_if_needed()
    assert node.is_visible() and node.evaluate('''el => {
        const r = el.getBoundingClientRect();
        const scroller = el.closest('#inspection-scroll');
        const box = scroller?.getBoundingClientRect();
        return r.left >= -1 && r.right <= innerWidth + 1 &&
            r.top >= (box?.top ?? 0) - 1 && r.bottom <= (box?.bottom ?? innerHeight) + 1 &&
            el.scrollWidth <= el.clientWidth + 2;
    }'''), (page.viewport_size, key, node.bounding_box(), node.inner_text())
    return node.inner_text().strip()


def check_photos(page, click):
    click('btn-portrait')
    # Dieselben beiden Fotos wie unter der Lupe, ohne Dateiname, Alt-Text oder Fall-ID.
    matches = page.locator('.portrait-comparison img:visible').evaluate_all('''async photos => {
        if (photos.length !== 2) throw new Error('Beide Fotos müssen sichtbar sein');
        await Promise.all(photos.map(photo => photo.decode()));
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 48;
        const ctx = canvas.getContext('2d', {willReadFrequently: true});
        const [a, b] = photos.map(photo => {
            ctx.clearRect(0, 0, 48, 48);
            ctx.drawImage(photo, 0, 0, 48, 48);
            return ctx.getImageData(0, 0, 48, 48).data;
        });
        return a.every((value, i) => value === b[i]);
    }''')
    click('btn-portrait-close')
    return matches


def solve_shift(page, touch):
    def click(key):
        node = page.locator('#' + key)
        node.tap() if touch else node.click()

    records, returned, sealed = {}, 0, None
    for index in range(12):
        if index % 4 == 0:
            rules = page.locator('#briefing-rules:visible').inner_text()
            shift = int(re.search(r'Schicht (\d+)', rules, re.I)[1])
            limit = re.search(r'höchstens (\d+) Burger', rules, re.I)
            cats = 'genehmigung' in rules.lower()
            assert (bool(limit), cats) == (index >= 4, index >= 8)
            click('btn-begin')

        visitor = read(page, 'visitor-name')
        returning = page.locator('#visitor-previous').is_visible()
        if returning:
            returned += 1
            assert read(page, 'visitor-number') == 'WIEDER DA'
            previous = read(page, 'visitor-previous')
            prior = next(key for key in records if key in previous)
            assert records[prior][:2] == (visitor, False) and 'ABGEWIESEN' in previous
            click('btn-speech')
            assert 'abgewiesen' in page.locator('#speech-context').inner_text().lower()
            assert page.locator('#speech-text').inner_text()
            click('btn-speech-close')

        click('tab-passport')
        name = read(page, 'passport-name')
        valid = int(read(page, 'passport-valid').split()[-1])
        seal = read(page, 'passport-seal')
        declared = read(page, 'passport-declared')
        permit = read(page, 'passport-catpass')
        serial = read(page, 'passport-serial')
        assert serial.isdecimal() and serial not in records
        for key, value in [('name', name), ('seal', seal), ('catpass', permit), ('declared', declared)]:
            assert value in page.locator(f'[data-mark="{key}"]').get_attribute('aria-label')
        if index == 0 and not touch:
            page.emulate_media(media='print')
            number = page.locator('#passport-serial')
            assert number.is_visible() and number.inner_text() == serial
            assert number.evaluate('''el => {
                const r = el.getBoundingClientRect();
                return document.elementFromPoint(r.x + r.width/2, r.y + r.height/2) === el;
            }''')
            assert not INTERNAL_ID.search(page.locator('body').aria_snapshot())
            page.emulate_media(media='screen')
        photo = check_photos(page, click)
        checks = (name == visitor, valid >= shift, seal == 'AMTLICHE PFOTE', photo)
        allow = all(checks)
        if returning:
            # Der benannte frühere Passmangel ist behoben. Andere Fehler sind möglich.
            old_values = records[prior][2]
            assert any(not before and now for before, now in zip(old_values, checks))

        if limit:
            field = 'catpass' if cats else 'declared'
            marked = permit if cats else declared
            click('passport-' + field)
            assert marked in read(page, 'marked-comparison')
            if index == 4:
                click('btn-ask')
                assert page.locator('#speech-text').inner_text()
                click('btn-speech-close')
                assert page.locator('#btn-ask').is_disabled()
                page.keyboard.press('q')
                assert not page.locator('#speech-panel').is_visible()
            click('tab-bag')
            comparison = read(page, 'marked-comparison')
            assert marked in comparison and 'verschlossen' in comparison
            assert page.locator('#bag-sealed').is_visible()
            assert not page.locator('#bag-contents').is_visible()
            assert not page.locator('#btn-bag-lift').is_visible()
            preview = page.locator('#bag-panel').aria_snapshot()
            if sealed is None:
                sealed = preview
            assert preview == sealed
            assert page.locator('#bag-items').locator('*').count() == 0
            assert page.locator('#bag-burgers, #bag-animals').all_text_contents() == ['—', '—']
            click('btn-search')
            assert read(page, 'compare-declared') == declared
            found = int(read(page, 'bag-burgers'))
            animals = read(page, 'bag-animals')
            assert animals in ('Keine Katze', '1 Katze')
            read(page, 'marked-comparison')
            left, right = page.locator('#marked-comparison span').all_inner_texts()
            assert left.split('·')[-1].strip() == marked
            assert right.split('·')[-1].strip() == (animals if cats else f'{found} Burger')
            allow &= found <= int(limit[1]) and found == int(declared.split()[0])
            if cats and animals == '1 Katze':
                allow &= permit == 'VORHANDEN'
            if index in (4, 8):
                click('tab-passport')
                assert page.locator(f'[data-mark="{field}"]').get_attribute('aria-pressed') == 'true'
                assert read(page, 'passport-' + field) == marked
                click('tab-bag')
                assert int(read(page, 'bag-burgers')) == found

        read(page, 'btn-allow')
        read(page, 'btn-deny')
        click('btn-allow' if allow else 'btn-deny')
        page.locator('#stamp-imprint').wait_for(state='visible')
        if page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"):
            assert page.locator('#stamp-imprint').evaluate(
                "el => !el.getAnimations().length && +getComputedStyle(el).opacity === 1")
        assert page.locator('#feedback-title').inner_text() == 'KORREKT.'
        if not allow:
            click('btn-feedback-details')
            pair = page.locator('#feedback-comparisons .evidence-pair').first
            assert pair.is_visible() and pair.locator('strong').inner_text().lower() in rules.lower()
            values = pair.locator('span').all_inner_texts()
            assert len(values) == 2 and all(values)
        records[serial] = (visitor, allow, checks)
        click('btn-next')

    assert returned == 1
    assert read(page, 'result-correct') == read(page, 'result-served') == '12/12'
    assert read(page, 'result-score') == '1950'
    tray = page.locator('#results .case-file')
    tray.locator('summary').click()
    rows = tray.locator('li').all_inner_texts()
    assert len(rows) == 12 and not INTERNAL_ID.search(tray.aria_snapshot())
    for serial, row in zip(reversed(records), rows):
        visitor, allow, _ = records[serial]
        assert serial in row and visitor in row and ('GENEHMIGT' if allow else 'ABGEWIESEN') in row
    assert tray.locator('.evidence-pair').count() >= sum(not value[1] for value in records.values())


def input_and_clock(page):
    # Die Uhr steht zwischen Eingaben still. Kein Eingriff in Spielzustand oder Fallstapel.
    page.clock.install(time='2026-01-01T00:00:00Z')
    page.goto(URL)
    page.clock.pause_at('2026-01-01T00:01:00Z')
    page.locator('#btn-start').tap()
    page.locator('#btn-begin').tap()
    page.clock.fast_forward(179_999)
    assert page.locator('#shift-timer').inner_text() == '00:01'

    # Abweisen berühren, während des Kontakts Einlass drücken, dann loslassen.
    box = page.locator('#btn-deny').bounding_box()
    point = dict(x=box['x'] + box['width']/2, y=box['y'] + box['height']/2)
    cdp = page.context.new_cdp_session(page)
    cdp.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[point]))
    page.keyboard.down('a')
    cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
    page.keyboard.down('a')
    page.keyboard.press('d')
    page.clock.fast_forward(1000)
    assert page.locator('#shift-score').inner_text() == '100'
    assert page.locator('#feedback .case-file li').count() == 1
    assert page.locator('#shift-timer').inner_text() == '00:01'
    page.locator('#btn-next').tap()
    page.keyboard.down('a')  # gehaltene Taste aus der vorigen Kontrolle
    page.keyboard.up('a')
    assert page.locator('#btn-allow').is_enabled()
    page.clock.fast_forward(2)
    page.keyboard.press('d')  # nach Ablauf, ggf. noch vor dem nächsten Bild
    page.clock.fast_forward(30)
    assert page.locator('#results').is_visible()
    assert page.locator('#result-served').inner_text() == '1/12'
    assert page.locator('#result-score').inner_text() == '100'
    assert page.locator('#results .case-file li').count() == 1
    # Eine grundlos abgewiesene Übungsakte zeigt alle vier gültigen Vergleiche.
    page.locator('#btn-again').tap()
    page.locator('#btn-begin').tap()
    page.keyboard.press('d')
    assert page.locator('#feedback-text').is_visible()
    assert page.locator('#feedback-comparisons .evidence-pair:visible').count() == 4
    assert not page.locator('#btn-feedback-details').is_visible()
    print('Zeitgrenze, Tastatur und Berührung, Einmalbuchung und Fehlentscheid geprüft', flush=True)


def stamp_timing(browser):
    # Run the real frame loop and Canvas drawing code against a controlled clock.
    # Only the outputs of the audio graph are replaced. No loudspeaker latency is inferred.
    page = browser.new_page(viewport=dict(width=1280, height=720), reduced_motion='no-preference')
    page.add_init_script("""{
        let frames = [];
        window.requestAnimationFrame = fn => frames.push(fn);
        window.renderAt = time => {
            window.testTime = time;
            const run = frames;
            frames = [];
            run.forEach(fn => fn(time));
        };
        window.testTime = 0;
        performance.now = () => testTime;
    }""")
    page.goto(URL)
    page.wait_for_function("!!window.pawsPlease", polling=20)
    samples = page.evaluate("""() => {
        const result = [], a = pawsPlease, audio = a.audio, ctx = a.renderer.ctx;
        const ink = document.querySelector('#stamp-imprint');
        const check = (ok, msg) => { if (!ok) throw Error(msg + ' @ ' + testTime); };
        const sounds = [], output = (name, at) => sounds.push([name, at * 1000]);
        Object.assign(audio, {
            ctx: {state:'running', get currentTime(){return testTime / 1000;}},
            _unlocked:true, update(){}, unlock(){}, _noise(){},
            _sample: output, _tone:(hz,d,v,opts)=>output('tone',opts.at),
            _audit:(right,at)=>output(right ? 'right' : 'wrong',at),
            _say:(key,at)=>output('voice',at)
        });
        let touches = 0;
        const translate = ctx.translate.bind(ctx);
        ctx.translate = (x,y) => {
            translate(x,y);
            if (x === 370 && y >= 319) {
                touches++;
                check(ctx.getTransform().f <= ctx.canvas.height, 'Kontakt ausserhalb der Leinwand');
            }
        };
        function start() {
            a.start('relaxed', 30);
            a.begin();
            a.renderer.resize();
            renderAt(testTime + 1200);
            sounds.length = 0;
            touches = 0;
        }
        const visible = () => !!ink.getClientRects().length && +getComputedStyle(ink).opacity > .9;
        const hits = name => sounds.filter(([id])=>id===name);
        for (const hz of [30,60,120,0]) {
            start();
            const allowed = hz !== 60, zero = testTime;
            const before = document.querySelector('#visitor-speech').textContent;
            a.decide(allowed);
            check(a.engine.processed===1 && !visible() && !sounds.length, 'Vorzeitige Tinte oder Ton');
            let contact, imprint;
            const times = hz ? Array.from({length:hz},(_,i)=>(i+1)*1000/hz) : [150,310,810,930,1200];
            for (const ms of times) {
                renderAt(zero+ms);
                if (touches && contact===undefined) contact=ms;
                if (visible() && imprint===undefined) imprint=ms;
                if (ms < 340) {
                    check(!touches && !visible() && !sounds.length, 'Vorzeitiger Schlag');
                    check(document.querySelector('#visitor-speech').textContent===before, 'Vorzeitige Antwort');
                    check(!a.renderer.visitorPose.route, 'Vorzeitige Reaktion');
                }
            }
            const body = hits(allowed?'wood':'wood2');
            check(touches===1, 'Zweiter Papierkontakt');
            check(body.length===1 && hits('paper').length===1 && hits('relay').length===1, 'Mechanik');
            const wood=body[0][1]-zero, rustle=hits('paper')[0][1]-zero;
            const diff=Math.max(contact,imprint,wood,rustle)-Math.min(contact,imprint,wood,rustle);
            check(diff < .001 && contact>=340 && contact<= (hz ? 340+1000/hz : 810), 'Zeitversatz');
            check(hits('relay')[0][1]>body[0][1] && hits('voice')[0][1]>body[0][1], 'Entlastung und Stimme');
            check(hits(allowed?'right':'wrong').length===1, 'Prüfton');
            result.push([hz,contact,imprint,wood,rustle,diff]);
        }
        for (const action of ['next','restart','pause','hidden','end']) {
            start();
            if (action==='end') {
                for(let i=0;i<11;i++) { a.decide(true); a.next(); a.begin(); }
                sounds.length=0;
            }
            a.decide(false);
            renderAt(testTime+100);
            if (action==='restart') a.start('relaxed',30);
            else if (action==='pause') { a.pause(true); a.pause(false); }
            else if (action==='hidden') {
                Object.defineProperty(document,'hidden',{value:true,configurable:true});
                document.dispatchEvent(new Event('visibilitychange'));
                delete document.hidden;
                a.pause(false);
            } else a.next();
            renderAt(testTime+900);
            renderAt(testTime+900);
            check(!hits('wood2').length && !hits('relay').length,'Alter Schlag nach '+action);
            if (action==='end') check(a.mode==='result', 'Schichtende');
        }
        a.reduceMotion=true;
        start();
        a.decide(false);
        check(visible() && sounds.length===1 && hits('tone').length===1, 'Statischer Entscheid');
        renderAt(testTime+800);
        check(sounds.length===1, 'Verspäteter Ton');
        audio.setMuted(true);
        start();
        a.decide(true);
        renderAt(testTime+800);
        check(!sounds.length && visible(), 'Stummer Entscheid');
        return result;
    }""")
    for hz, contact, ink, wood, paper, diff in samples:
        label = f'{hz} Hz' if hz else 'Bildsprung'
        print(f'{label}, Kontakt {contact:.2f}, Tinte {ink:.2f}, '
              f'Holz {wood:.2f}, Papier {paper:.2f}, Differenz {diff:.2f} ms (geplant)', flush=True)
    page.close()



with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    print('Chrome', browser.version, flush=True)
    errors, pairs = [], set()
    # Ein regulärer Menüstart. Die fünf weiteren Stapel enthalten alle 18 neuen Akten.
    seeds = iter([None, 4, 14, 4247, 492, 8])
    for motion in ('reduce', 'no-preference'):
        for w, h in VIEWS:
            touch = w < 1000
            p = browser.new_page(viewport=dict(width=w, height=h), has_touch=touch,
                                 is_mobile=touch, reduced_motion=motion)
            p.on('pageerror', lambda error: errors.append(str(error)))
            p.on('requestfailed', lambda request: errors.append(request.url))
            p.set_default_timeout(6000)
            p.goto(URL)
            seed = next(seeds)
            if motion == 'reduce':
                p.locator('#btn-sound').click()
                assert p.locator('#btn-sound').get_attribute('aria-pressed') == 'true'
            if seed is None:
                p.locator('#btn-relaxed').click()
            else:
                p.evaluate("seed => pawsPlease.start('relaxed', seed)", seed)
            solve_shift(p, touch)
            # Erst nach der Auswertung die erreichten Akten für das Protokoll zählen.
            pairs.update(p.evaluate("pawsPlease.engine.deck.filter(c => c.pairId).map(c => c.id)"))
            print(w, h, motion, 'Seed', p.evaluate('pawsPlease.seed'),
                  '12/12, Wiederkehr und Ablage geprüft', flush=True)
            assert not errors, errors
            p.close()
    assert len(pairs) == 18, pairs
    print('Alle 18 neuen Akten am Schalter kontrolliert', flush=True)
    p = browser.new_page(viewport=dict(width=360, height=800), has_touch=True,
                         is_mobile=True, reduced_motion='reduce')
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.set_default_timeout(6000)
    input_and_clock(p)
    assert not errors, errors
    stamp_timing(browser)
    browser.close()
