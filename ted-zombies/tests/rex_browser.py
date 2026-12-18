"""Isolated browser fixtures for Ted Zombies. Only the static game and assets are served."""
import os
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "abnahme"


class GameServer(ThreadingHTTPServer):
    # Browsers request scripts, artwork and audio in parallel on first load.
    request_queue_size = 32


class GameFiles(SimpleHTTPRequestHandler):
    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if not (path.is_relative_to(ROOT) or path.is_relative_to(ROOT.parent / "assets")):
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)
        return None

    def log_message(self, *args):
        pass


@contextmanager
def game_url():
    if os.getenv("REX_URL"):
        yield os.environ["REX_URL"]
        return
    handler = partial(GameFiles, directory=str(ROOT.parent))
    with GameServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/ted-zombies/"
        finally:
            server.shutdown()
            thread.join()


def launch(pw, name):
    if name in ("firefox", "webkit"):
        return getattr(pw, name).launch()
    if name == "chromium-shell":
        return pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
    if name not in ("chrome", "chromium", "msedge"):
        raise ValueError(f"Unsupported REX_BROWSER {name}")
    return pw.chromium.launch(channel=name, args=["--allow-file-access-from-files", "--enable-unsafe-swiftshader"])


def monitor(page, errors):
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("requestfailed", lambda r: errors.append(f"{r.url} {r.failure}")
            if r.failure not in ("net::ERR_ABORTED", "NS_BINDING_ABORTED", "cancelled") else None)
    page.on("response", lambda r: errors.append(f"{r.url} {r.status}") if r.status >= 400 else None)
    page.on("crash", lambda _: errors.append("Page crashed"))


if __name__ == "__main__":
    # A local preview of the exact files under review, with the same path allowlist as the tests.
    port = int(os.getenv("REX_PORT", "8797"))
    with GameServer(("127.0.0.1", port), partial(GameFiles, directory=str(ROOT.parent))) as server:
        print(f"http://127.0.0.1:{server.server_port}/ted-zombies/?waffentest", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
