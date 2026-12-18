"""Lokale statische Vorschau. Keine Pakete oder Schreibzugriffe erforderlich."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = {'.html', '.css', '.js', '.mjs', '.woff2', '.woff', '.ttf', '.svg', '.ico',
          '.webp', '.avif', '.png', '.jpeg', '.jpg', '.gif', '.wav', '.ogg', '.mp3',
          '.m4a', '.webm', '.mp4', '.glb', '.gltf', '.wasm', '.webmanifest'}

class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        # Nur öffentliche Webdateien. Keine Verzeichnislisten oder Projektmetadaten.
        path = unquote(urlsplit(self.path).path)
        if any(c in path for c in ('\\', ':', '\x00')) or any(p.startswith('.') for p in path.split('/')):
            return self.send_error(404)
        file = Path(self.translate_path(self.path)).resolve()
        if file.is_dir():
            file = (file / 'index.html').resolve()
        if not file.is_relative_to(ROOT) or file.suffix.lower() not in PUBLIC or not file.is_file():
            return self.send_error(404)
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)

    def log_message(self, *args):
        pass

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', port), Preview) as server:
        print(f'http://127.0.0.1:{server.server_port}/the-last-can/', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
