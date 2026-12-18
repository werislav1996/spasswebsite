"""Optionale Einzeldatei für lokale Vorführungen. Benötigt Python 3.10 und esbuild."""
from argparse import ArgumentParser
from base64 import b64encode
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import copytree, ignore_patterns
import json
import subprocess

here = Path(__file__).resolve().parents[1]
cast = here.parent / 'assets' / 'cast'
args = ArgumentParser()
args.add_argument('output', type=Path)
args.add_argument('--esbuild', default='esbuild')
args.add_argument('--back', default='../index.html', help='Relativer Rücklink zum lokalen Katalog')
opt = args.parse_args()
if opt.output.exists():
    raise FileExistsError(opt.output)


def url(path, mime='image/webp'):
    return 'data:' + mime + ';base64,' + b64encode(path.read_bytes()).decode('ascii')


def change(path, key, replacement):
    source = path.read_text(encoding='utf-8-sig')
    assert key in source, key
    path.write_text(source.replace(key, replacement), encoding='utf-8')


with TemporaryDirectory() as tmp:
    src = Path(tmp) / 'game'
    copytree(here, src, ignore=ignore_patterns('tests', 'tools', '*.md', '*.html', '*.bin'))
    change(src / 'characters' / 'portraits.js',
           "new URL('../../assets/cast/' + kind + '.webp', import.meta.url).href",
           '(' + json.dumps({k: url(cast / (k + '.webp')) for k in ('martin', 'diana', 'lara')}) + ')[kind]')
    change(src / 'audio.js', "new URL('./radio.bin', import.meta.url)",
           json.dumps(url(here / 'radio.bin', 'application/octet-stream')))
    change(src / 'soundscape.js', "new URL('./orchestra.bin', import.meta.url)",
           json.dumps(url(here / 'orchestra.bin', 'application/octet-stream')))
    change(src / 'main.js', '../index.html', opt.back)
    subprocess.run([opt.esbuild, 'main.js', '--bundle', '--format=iife', '--charset=utf8',
                    '--target=es2022', '--outfile=bundle.js'], cwd=src, check=True)
    js = (src / 'bundle.js').read_text(encoding='utf-8')
    three = (cast / 'three.min.js').read_text(encoding='utf-8-sig')
    css = (here / 'style.css').read_text(encoding='utf-8-sig')
    page = (here / 'index.html').read_text(encoding='utf-8-sig')
    page = page[:page.index('<script src=')]
    page = page.replace('../index.html', opt.back).replace('../assets/cast/ted.webp', url(cast / 'ted.webp'))
    page = page.replace('<link rel="stylesheet" href="style.css" />', '<style>' + css + '</style>')
    for source in (three, js):
        page += '<script>\n' + source.replace('</script', r'<\/script') + '\n</script>\n'
    page += '</body></html>\n'
    opt.output.write_text(page, encoding='utf-8')
    print(opt.output, opt.output.stat().st_size, 'Bytes')
