"""Bildfolgen aus dem echten Spiel-Canvas, alle Orte, aktiven Figuren, Plätze und Revanchen."""
import base64
import os
from pathlib import Path

from scenes import URL, setup, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = os.getenv("DUELS_REFERENCE") == "1"
OUT = Path(os.getenv("DUELS_CONTACTS", ROOT / "previews" / "kontakte"))
PROBE = (ROOT / "tests" / "contacts.js").read_text(encoding="utf-8")
SIZES = [(360, 800), (390, 844), (768, 1024), (1440, 900)]

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    page, errors = setup(browser)
    page.emulate_media(reduced_motion="no-preference")
    page.evaluate("duelsData.audio.mute = true")
    # Auch die zweiten und dritten Karten in allen geforderten Grössen laden.
    for width, height in SIZES + [(844, 390)]:
        page.set_viewport_size(dict(width=width, height=height))
        page.evaluate("""async () => {
          for (const meta of duelsGames) for (const level of meta.levels.keys()) {
            await chooseGame(meta, level)
            const g = matchGame.game, cv = document.querySelector('#field')
            const r = cv.getBoundingClientRect()
            if (r.x < -1 || r.y < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 ||
                g.w !== (meta.wide && innerWidth > innerHeight ? 720 : 400)) throw Error(meta.id + ' / ' + level)
            g.render(cv.getContext('2d'))
            exitGame()
          }
        }""")
        assert not errors, errors
    print('100 Feldgrenzen in fünf Formaten geprüft', flush=True)
    total = 0
    OUT.mkdir(parents=True, exist_ok=True)
    for m in page.evaluate("duelsGames"):
        for level, name in enumerate(m["levels"]):
            w, h = (844, 390) if m["wide"] else SIZES[(m["i"] + level) % len(SIZES)]
            page.set_viewport_size({"width": w, "height": h})
            result = page.evaluate(PROBE, dict(index=m["i"], level=level, reference=REFERENCE, gallery=True))
            total += result["count"]
            assert not errors, errors
            path = OUT / (m["id"] + str(level) + ".webp")
            path.write_bytes(base64.b64decode(result["sheet"].split(",")[1]))
            print(m["name"], name, w, h, "OK", flush=True)
    assert total == 160
    print(total, "Aktionsfolgen mit je drei Bildern, 20 Ergebnisse und Revanchen")
    if not REFERENCE and OUT == ROOT / "previews" / "kontakte":
        page.goto(URL + "previews/kontakte/")
        for width, height in [(360, 800), (1440, 900)]:
            page.set_viewport_size(dict(width=width, height=height))
            assert page.evaluate("""async () => {
              const images = Array.from(document.images)
              // Auch die Bilder weit unter dem sichtbaren Ausschnitt sofort laden.
              for (const im of images) im.loading = 'eager'
              await Promise.all(images.map(im => im.decode()))
              return images.length === 20 && images.every(im =>
                im.naturalWidth === Number(im.getAttribute('width')) &&
                im.naturalHeight === Number(im.getAttribute('height'))) &&
                document.documentElement.scrollWidth <= innerWidth
            }"""), (width, height)
        assert not errors, errors
        print("Galerie mit allen 20 Originalen bei 360 und 1440 Pixel Breite geprüft")
    browser.close()
