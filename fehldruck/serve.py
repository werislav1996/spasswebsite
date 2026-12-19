"""Lokaler Start aus jedem Ordner mit python fehldruck/serve.py."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from pathlib import Path
import argparse
import mimetypes

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--port',type=int,default=8197)
    args=cli.parse_args()
    mimetypes.add_type('text/javascript','.js')
    mimetypes.add_type('image/webp','.webp')
    mimetypes.add_type('font/woff2','.woff2')
    ThreadingHTTPServer.request_queue_size=128
    root=Path(__file__).resolve().parent.parent
    with ThreadingHTTPServer(('127.0.0.1',args.port),partial(SimpleHTTPRequestHandler,directory=root)) as server:
        print(f'http://127.0.0.1:{server.server_port}/fehldruck/',flush=True)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
