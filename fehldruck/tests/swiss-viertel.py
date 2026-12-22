"""Zürich in Spielerhöhe. Keine Zielmarker, keine nachträgliche Bildmontage."""
import importlib
import json
from argparse import ArgumentParser
from pathlib import Path

basis = importlib.import_module("swiss-zuerich-treppen")
basis.BLICKE = {
    "fenster": ([18.895, 6, 19.78], [23.82, 3.33, 34]),
    "hof": ([24.1, 0, 38.94], [19.2, 5.44, 18.95]),
    "durchfahrt": ([18, 4*16/22.5, 154], [20.5, 6.19, 167.4]),
    "markt": ([21.88, 4.113, 164.65], [21.25, 6.18, 152.2]),
    "querung": ([32, 4, 172], [44.6, 7.04, 205]),
    "tor": ([43.55, 4, 201.53], [22, 6, 168]),
    "werkhof": ([53.67, 4, 242.5], [94, 6.5, 243.5]),
    "personal": ([158.74, 4, 241.11], [171.5, 5.4, 244]),
    "versand": ([262.2, 4, 250.06], [245.5, 6.21, 249.25]),
    "koffer": ([12.17, 12, 4.36], [14.22, 13.02, 2.83]),
    "gepackt": ([12.91, 12, 2.88], [14.18, 13.03, 2.83]),
    "leer": ([12.91, 12, 2.88], [14.18, 13.03, 2.83]),
    "wartend": ([21.49, 4.113, 170.02], [20.2, 5.28, 167.45]),
    "unterwegs": ([21.49, 4.113, 170.02], [18.14, 5.28, 167.45]),
    "vorhang": ([25, 0, 29.34], [31.5, 5.135, 29.575]),
    "zugezogen": ([25, 0, 29.34], [31.5, 5.135, 29.575]),
}
basis.KAMERA = basis.KAMERA.replace("window.aufnahme=", """
 const {newGame}=await import('./mission.js'),{stand}=await import('./space.js')
 const zustand=newGame(false,'swiss01')
 const namen="""+json.dumps(list(basis.BLICKE))+"""
 let nr=0
 window.aufnahme=""").replace("const p={x,y,z}", """
 const p={x,y,z},name=namen[nr++]
 if(!stand(zustand,x,y,z,.32))throw Error('Standpunkt '+name)
 sw.auftakt.ausgeruestet=!['koffer','gepackt'].includes(name)
 sw.tram=1
 sw.fluchtAb=name==='unterwegs'?3.57:undefined
 sw.vorhangAb=name==='zugezogen'?1:undefined
 """)
if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--shots", type=Path, default=basis.SPIEL / "previews/zuerich-2212/viertel")
    basis.bilder(basis.SPIEL, parser.parse_args().shots, "spiel")
