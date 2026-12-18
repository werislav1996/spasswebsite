"""LAN-Browserprüfung mit isolierten Chrome-Profilen und flüchtigem Loopback-Server."""
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
if 'src="network.js"' not in (root / "miaulennium" / "index.html").read_text(encoding="utf8"):
    print("LAN deaktiviert. Der frühere Zwei-Client-Test entfällt.")
    raise SystemExit(0)

node = "const s=require('./miaulennium/server.cjs').createServer();s.listen(0,'127.0.0.1',()=>console.log(s.address().port))"
proc = subprocess.Popen(["node", "-e", node], stdout=subprocess.PIPE, cwd=root, text=True)
try:
    url = f"http://127.0.0.1:{int(proc.stdout.readline())}/miaulennium/"
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True, args=["--enable-unsafe-swiftshader"])
        print(browser.version)
        errors = []

        def launch():
            page = browser.new_page(viewport={"width": 1280, "height": 720})
            page.set_default_timeout(12000)
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.on("response", lambda res: errors.append(f"{res.status} {res.url}") if res.status >= 400 else None)
            page.goto(url)
            page.click('[data-page="lan"]')
            return page

        host, guest = launch(), launch()
        host.click("#lanCreate")
        code = host.locator("#lobby code").inner_text()
        guest.fill("#lanCode", code)
        guest.click("#lanJoin button")
        guest.select_option("#netSide", "1")
        guest.wait_for_function("document.querySelector('#netSide').value==='1'")
        guest.select_option("#netCharacter", "3")
        host.wait_for_function("document.querySelector('#lobby').textContent.includes('Lara')")
        host.select_option("#netMap", "1")
        guest.wait_for_function("document.querySelector('#lobby').textContent.includes('Iron Cathedral')")
        guest.fill("#lanText", "Sichern und melden.")
        guest.click("#lanChat button")
        host.wait_for_function("document.querySelector('#lanTalk').textContent.includes('Sichern und melden.')")
        host.click("#netStart")
        for p in (host, guest):
            p.wait_for_function("MIA.session().game?.time>0.4")
            assert p.evaluate("MIA.session().game.map.id") == 1
            assert p.evaluate("MIA.session().game.actors.filter(a=>!a.bot).length") == 2
        guest.bring_to_front()
        if guest.evaluate("MIA.session().paused"):
            guest.click('[data-page="resume"]')
        guest.keyboard.press('t')
        guest.fill('#lanRadio input', "Auf die Empore")
        guest.keyboard.press('Enter')
        host.wait_for_function("document.querySelector('#lanRadio output').textContent.includes('Auf die Empore')")
        guest.keyboard.down('w')
        guest.wait_for_timeout(550)
        guest.keyboard.up('w')
        guest.wait_for_function("MIA.session().game.player.ack>3")
        ident=guest.evaluate("MIA.session().game.player.id")
        guest.reload()
        guest.click('[data-page="lan"]')
        guest.click("#lanResume")
        guest.wait_for_function("MIA.session().game?.time>0.5")
        assert guest.evaluate("MIA.session().game.player.id") == ident
        assert guest.evaluate("MIA.session().game.player.index") == 3
        assert guest.evaluate("MIA.session().game.player.team") == 1
        guest.keyboard.press("Escape")
        guest.click('[data-page="exit"]')
        host.bring_to_front()
        host.wait_for_function("MIA.session().game.actors.filter(a=>!a.bot).length===1")
        assert not errors, errors
        print("LAN-Lobby, Team-, Charakter- und Kartenwahl, Chat, Start, Eingabe, Wiederverbindung, Bot-Übernahme bestanden.")
        browser.close()
finally:
    proc.terminate()
    proc.wait(timeout=5)
