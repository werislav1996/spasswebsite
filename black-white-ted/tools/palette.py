"""Liest PNG-Abnahmen. Keine Änderung der Bilddateien."""
from pathlib import Path
import sys, json
from PIL import Image
import numpy as np
folder=Path(sys.argv[1])
rows={}
for file in sorted(folder.glob('*.png')):
    rgb=np.asarray(Image.open(file).convert('RGB'),dtype=np.int16)
    r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    # Mischpixel roter Tusche, Papier und Schwarz müssen G = B und R >= G behalten.
    violation=np.maximum(abs(g-b),np.maximum(g,b)-r)
    rows[file.name]={'pixel':int(r.size),'abweichungÜber8':int((violation>8).sum()),'maximum':int(violation.max())}
print(len(rows),'Bilder',sum(d['abweichungÜber8'] for d in rows.values()),'auffällige Pixel')
print(sorted(rows.items(),key=lambda x:-x[1]['abweichungÜber8'])[:5])
(folder/'palette.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False),encoding='utf-8')
if not rows or any(d['abweichungÜber8'] for d in rows.values()):sys.exit(1)