"""Project the actual default props to HUD paths. Run from the repo root with Node, numpy and OpenCV."""
from pathlib import Path
import subprocess
import json
import cv2
import numpy as np

root = Path(__file__).resolve().parents[1]
geometry = subprocess.check_output(['node', '-e', """
const fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({window:{},console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['assets/cast/three.min.js','last-boarding/gear.js','last-boarding/foundry.js','last-boarding/view.js']){
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
const w=context.window;
for(const {id} of w.boardingGear){
  const g=w.createGearProp(w.THREE,id).children[0].geometry;
  const p=g.attributes.position;
  const out=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){out[2*i]=p.getZ(i);out[2*i+1]=-p.getY(i);}
  const size=Buffer.alloc(4);size.writeUInt32LE(out.byteLength);
  process.stdout.write(size);process.stdout.write(Buffer.from(out.buffer));
}
"""], cwd=root)
paths = []
while geometry:
    count = int.from_bytes(geometry[:4], 'little')
    coords = np.frombuffer(geometry[4:4+count], dtype='<f4').reshape(-1, 2)
    geometry = geometry[4+count:]
    ratio = min([1160, 267] / np.ptp(coords, axis=0))
    triangles = np.rint(coords*ratio+[600, 144]).astype('int32').reshape(-1, 3, 2)
    mask = np.zeros((288, 1200), dtype='uint8')
    for triangle in triangles:
        cv2.fillConvexPoly(mask, triangle, 255)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    contours, _ = cv2.findContours(mask, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    def path(contour):
        points = cv2.approxPolyDP(contour, 5.2, True).reshape(-1, 2)
        return 'M'+' '.join(f'{x/12:.1f} {y/12:.1f}' for x,y in points)+'Z'
    paths.append(''.join(path(c) for c in contours if cv2.contourArea(c) > 190))
(root/'last-boarding/outlines.js').write_text(
    '// Generated from the default 3D models by tests/last-boarding-outlines.py\n'
    'window.boardingOutlines='+json.dumps(paths, indent=2)+';\n', encoding='utf8')
