"""Packt nur die zum Spielen nötigen Dateien und ihre Quellenangaben.

Aufruf im Repository: python tools/talking-ted-offline.py [--check]
"""
import argparse
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "talking-ted"
DEST = ROOT / "talking-ted.zip"
scripts = ["index.html","style.css","game.js","ui.js","motion.js","cat.js","room.js",
           "life.js","ball.js","audio.js","lines.js","AUDIO.md"]
fonts = ["lilita.woff2", "nunito.woff2", "lilita-one-OFL.txt", "nunito-OFL.txt"]


def payload(source):
    # Textdateien mit denselben Zeilenenden packen, auch nach einem Windows-Checkout.
    data = source.read_bytes()
    if source.suffix.lower() in {".js", ".md", ".txt", ".json", ".csv"}:
        return data.replace(b"\r\n", b"\n")
    return data


def files():
    for filename in scripts:
        source = GAME / filename
        if filename in ("style.css", "index.html"):
            text = source.read_text(encoding="utf-8").replace("../flappy-ted/art/","fonts/")
            if filename == "index.html":
                assert '<html lang="de-CH">' in text
                text = text.replace('<html lang="de-CH">','<html lang="de-CH" data-offline>')
                text = re.sub(r'      <a id="offline".*?</a>\n', '', text)
                text = text.replace('../index.html#spiele', 'https://werislav1996.github.io/spasswebsite/#spiele')
            yield filename, text.encode("utf-8")
        else:
            yield filename, payload(source)
    for sub in ["art","audio","credits"]:
        for source in sorted((GAME / sub).iterdir()):
            # Die Schnittvorlagen liegen im Projekt, im Spiel sind nur die kurzen Fassungen nötig.
            if sub == 'audio' and source.name in {'water.mp3','crunch.mp3','blob0.mp3','blob1.mp3',
                                                   'drop0.mp3','drop1.mp3','drop2.mp3','bite1.mp3','bite2.mp3','bite3.mp3'}:
                continue
            if source.is_file() and source.suffix.lower() in {".wav",".mp3",".webp",".png",".txt",".json",".csv",".md"}:
                yield source.relative_to(GAME).as_posix(), payload(source)
    for name in fonts:
        yield "fonts/"+name, payload(ROOT/"flappy-ted/art"/name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    contents = dict(files())
    assert len([name for name in contents if name.endswith(".wav")]) == 282
    if not args.check:
        with zipfile.ZipFile(DEST, "w", compression=zipfile.ZIP_DEFLATED) as out:
            for name, data in contents.items():
                info=zipfile.ZipInfo(name, (2026,12,17,0,0,0))
                out.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=7)
    with zipfile.ZipFile(DEST) as archive:
        assert set(archive.namelist()) == set(contents)
        for name,data in contents.items():
            assert archive.read(name) == data, name
    print(f"{DEST.name} · {len(contents)} Dateien · {DEST.stat().st_size} Bytes")
