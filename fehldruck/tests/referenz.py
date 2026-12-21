"""Prüft die fünf belegten Modellwechsel am unveränderten Spiel vor dem Umbau."""
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import os
import subprocess

ROOT = Path(__file__).resolve().parents[2]
REF = '19b7547c0e8ef783c89559ee5edd7c4b3e2e1abd'


def pruefen():
    if subprocess.run(['git', 'cat-file', '-e', REF + ':fehldruck/mission.js'], cwd=ROOT,
                      stderr=subprocess.DEVNULL).returncode:
        raise SystemExit('Historie für die Referenzprobe fehlt. Benötigt wird ' + REF)
    files = subprocess.check_output(['git', 'archive', '--format=zip', REF,
                                     'fehldruck/*.js', 'fehldruck/tests/stufen.mjs',
                                     'assets/cast/three.min.js'], cwd=ROOT)
    with TemporaryDirectory(prefix='fehldruck-referenz-') as tmp:
        root = Path(tmp)
        with ZipFile(BytesIO(files)) as archive:
            for name in archive.namelist():
                rel = Path(name)
                if rel.parent == Path('fehldruck') and rel.suffix == '.js' or name in (
                        'fehldruck/tests/stufen.mjs', 'assets/cast/three.min.js'):
                    target = root / rel
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_bytes(archive.read(name))
        # Die gleiche direkte Eingabefahrt mit den Beobachtern aus dem aktuellen Testbaum.
        game = root / 'fehldruck'
        for name in ['anwesenheit.mjs', 'route.mjs']:
            (game / 'tests' / name).write_bytes(Path(__file__).with_name(name).read_bytes())
        env = dict(os.environ, POSTENPROBE='referenz', STUFE='normal', UNGENAU='0')
        for key in ['SCHWELLEN', 'POSTENDATEI', 'SEITE', 'TRACE', 'STUFENLAUF']:
            env.pop(key, None)
        subprocess.run(['node', 'tests/route.mjs', 'direkt'], cwd=game, env=env, check=True)


if __name__ == '__main__':
    pruefen()
