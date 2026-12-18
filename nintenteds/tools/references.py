"""Create a local review folder. Never write to the source checkout."""
import argparse, base64, hashlib, html, json, re
from pathlib import Path
from PIL import Image
from io import BytesIO

def extract(source, dest):
    text = source.read_text(encoding="utf8")
    block = re.search(r'<script[^>]+id="catAssets"[^>]*>(.*?)</script>', text, re.S)
    photos = json.loads(block[1])["photos"]
    dest.mkdir(exist_ok=True, parents=True)
    rows, seen, markup = [], {}, []
    for p in photos:
        kind, data = p["src"].split(",", 1)
        raw = base64.b64decode(data, validate=True)
        im = Image.open(BytesIO(raw)).convert("RGB")
        digest = hashlib.sha256(im.tobytes()).hexdigest()
        name = f'{p["number"]:02}-{p["id"]}.{kind.split("/")[1].split(";")[0]}'
        assert Path(name).name == name
        (dest / name).write_bytes(raw)
        rows.append(dict(file=name, id=p["id"], number=p["number"], original=p["filename"],
                         size=im.size, alt=p["alt"], pixels=digest, duplicate=seen.get(digest)))
        seen[digest] = name
        markup.append(f'<figure><img src="{name}"><figcaption>{p["number"]} · {html.escape(p["id"])}</figcaption></figure>')
    (dest / "photos.json").write_text(json.dumps(rows, indent=2, ensure_ascii=False), encoding="utf8")
    (dest / "index.html").write_text("""<!doctype html><meta charset=utf-8><title>Ted · CATGPT</title>
<style>body{margin:0;display:grid;grid-template-columns:repeat(6,1fr);background:#282925;color:white;font:16px system-ui}figure{margin:6px;text-align:center}img{width:100%;height:250px;object-fit:contain}figcaption{height:22px}</style>""" + "".join(markup),encoding="utf8")
    print(len(photos), "entries,",len(seen),"unique RGB,",sum(bool(p.get("sceneSrc")) for p in photos),"scene variants")
if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("source",type=Path)
    cli.add_argument("dest",type=Path)
    args = cli.parse_args()
    extract(args.source,args.dest)
