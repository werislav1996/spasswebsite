"""Render input-only movement studies. --before accepts a second repository root."""
import argparse
import base64
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class LocalServer(ThreadingHTTPServer):
    request_queue_size = 64  # Chrome starts module downloads in parallel.


class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def capture(browser, root, output, previous=None):
    handler = functools.partial(Site, directory=str(root))
    with LocalServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        page = browser.new_page()
        # Keep the speckles on the stone and the motes in the air comparable.
        page.add_init_script("""(() => {
            let seed = 42;
            Math.random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
        })()""")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        page.on("requestfailed", lambda r: errors.append(f"{r.url} {r.failure}"))
        page.route("**/study.html", lambda route: route.fulfill(
            content_type="text/html", body='<script src="../assets/cast/three.min.js"></script>'))
        # Use identical camera framing and input traces in both trees.
        page.route("**/tests/lara-frames.mjs", lambda route: route.fulfill(
            path=Path(__file__).with_suffix(".mjs"), content_type="text/javascript"))
        try:
            page.goto(f"http://127.0.0.1:{server.server_port}/tests/study.html")
            keys = page.evaluate("""async () => {
                const study = await import('./lara-frames.mjs');
                window.shots = study.capture();
                window.sheet = study.sheet;
                return Object.keys(shots);
            }""")
            if not output:
                return page.evaluate("shots")
            output.mkdir(parents=True, exist_ok=True)
            for key in keys:
                data = page.evaluate("([k, old]) => sheet(k, shots[k], old)", [key, previous and previous[key]])
                path = output / f"{key}.jpg"
                path.write_bytes(base64.b64decode(data.split(",")[1]))
                print(path, flush=True)
        finally:
            page.close()
            server.shutdown()
            assert not errors, errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT, help="checkout to render")
    parser.add_argument("--before", type=Path, help="optional reference checkout, including tests and assets")
    parser.add_argument("--output", type=Path, required=True)
    options = parser.parse_args()
    with sync_playwright() as api:
        browser = api.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
        print("Chrome", browser.version, flush=True)
        reference = capture(browser, options.before, None) if options.before else None
        capture(browser, options.root, options.output, reference)
        browser.close()
