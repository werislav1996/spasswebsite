"""Paarweise Bildproben ohne HUD. IR, Dämmerung und Sendebilder sind gesetzte
Darstellungszustände. Spielerbewegung und Missionsabschluss prüfen eigene Tests.
Aufruf mit dem alten und dem neuen Spielverzeichnis, jeweils in ein eigenes Ziel.
"""
import argparse
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright


class Lokal(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# Weltkoordinaten x,y,z oder benannter Knoten. Feste Positionen erlauben den
# Vergleich auch dort, wo sich die Knoten zwischen zwei Ständen verschieben.
BLICK = {
    13: [
        ('Tor', [-52, 11.65, 119], [-50, 16, 86]),
        ('Loge', [-55, 11.65, 103], [65, 30, 36]),
        ('Vorplatz', [-52, 11.65, 94], [54, 24, 50]),
        ('Portal', [-52, 11.65, 92], [-68, 11.7, 92]),
        ('Spinde', [-68, 11.65, 93], [-69, 11.5, 96]),
        ('Schaltschrank', [-17, 11.65, 93], [-17, 11.5, 95.5]),
        ('Ausgabe', [-68, 11.65, 93], [-68, 12.6, 76]),
        ('West', [-68, 11.65, 78], [-68, 15.5, 66]),
        ('Ost', [-17, 11.65, 93], [-17, 15.5, 79]),
        ('Verteiler', [-53, 19.65, 59], [-53, 22.4, 48]),
        ('Pumpen', [-17, 19.65, 58], [9, 19.6, 58]),
        ('Wartung', [-33, 27.65, 38], [-33, 31, 24]),
        ('Schleuse', [-2.55, 37.65, 5.5], [-2.55, 37, -10]),
        ('Tal', [0, 37.65, -2.2], [5, 9, -76], 46),
        ('Ostportal', [14, 37.65, -2.2], [95, 31, -51], 32),
        ('Quergang', [14, 37.65, 6], [41, 37.65, 6]),
        ('Werkstatt', [60, 27.65, 30], [73, 26, 33]),
        ('Rueckweg', [75, 19.65, 51], [75, 15, 66]),
        ('Halle', [84, 11.65, 72], [99, 11.65, 72])],
    1: [('Kueche', [8.08, 13.65, 3.68], [8.71, 12.97, .4]), ('Eingang', [-2.76, 1.65, 21.66], [-.81, 1.03, 18.06]), ('Tram', 'Garagenrampe', 'Tramhalt'),
        ('Versand', 'Drucksaal', 'Lieferhof'), ('R17', [188.64, 5.65, 198], [188.64, 4.69, 202.59])],
    2: [('Galerie', 'Galerie Süd', 'Sortierband'), ('Band', 'Bandwarte', 'Bandzufuhr'),
        ('Fracht', 'Frachthangar', 'Kulisse'),
        ('Nord', [-121, 11.27, -74], [-120.98, 7.86, -55.92]),
        ('Wand', [194.2, 1.65, 232], [201.6, 2, 233.5]),
        ('Sortierung', [18.3, 1.65, 1], [15.3, 1.98, -2.61])],
    3: [('Tunnel', 'Notnische West', 'Lüfterbank'), ('Werkhof', 'Servicehalle', 'Waschplatz'),
        ('Kontrolle', [69, 1.65, 3.6], [105, 5, 0]), ('Pfoertner', [2997, 1.65, -3], [2993.7, 1.45, -9.5]),
        ('Waschplatz', [2838, 1.65, 79], [2839, 1.36, 88])],
    4: [('See', 'Wohnzimmer', 'Terrasse'), ('Studio', 'Aufnahmeraum', 'Regie'),
        ('Regie', [10.35, 13.65, 8.14], [12.895, 13.132, 5.53]),
        ('Badesteg', [-12, 1.65, 83], [-17.67, 1, 90])],
    5: [('Bucht', 'Brückenbogen', 'Bildwagen'), ('Kai', 'Kaiweg', 'Bildwagen'),
        ('Kabel', [26, 5.65, 18.5], [19.2, 6.1, 12.4]),
        ('Passbild', [26, 5.65, 18.5], [19.2, 6.8, 12.4], 51, 'Sendung'),
        ('Laubengang', [7, 5.65, 5], [20, 6.7, 13])],
    6: [('Landung', 'Landefeld', 'Aussentor'), ('Werft', [2840, 42, 38], [2930, 2, 8]),
        ('Schilf', [2724, 75, 145], [2810, 6, 65]), ('Landerampe', [2824, 1.65, 24], [2835, 2.3, 21]),
        ('Kap', [1397, 36, -63], [1700, 13, 59], 59),
        ('See', [471, 14, 22], [950, 10, -76], 57)],
    7: [('Bruecke', 'Brückenansatz', 'Steinbrücke'), ('Schlucht', 'Steinbrücke', 'Gischt'),
        ('Unterbogen', [78.8, 21.65, 23.4], [89, 28, 16]), ('Auflager', [78.8, 21.65, -6], [66.3, 29, 16]),
        ('Portal', [369, 66.65, -125], [401, 66.6, -135])],
    8: [('Halle', 'Fahrzeughalle', 'Prüfstand'), ('Steg', 'Wartungsbrücke', 'Maschinensaal'),
        ('Schichtbuch', [-287, 11.55, -138.7], [-285.3, 11.56, -136.79], 54)],
    9: [('Dorf', 'Dorfplatz', 'Posthalt'), ('Gondel', [209, 76, 0], [440, 140, 0]),
        ('Hotel', [452, 137.58, .2], [475, 138, 0]),
        ('Tafel', [484.6, 137.67, -.62], [484.6, 139.54, -4.43]),
        ('Haslital', [2652, 35, 304], [2860, 8, 16], 59, 'Anflug')],
    10: [('Hangar', 'Werkbucht', 'Westhangar'), ('Piste', 'Rollweg', 'Hofbus'),
         ('Dienst', [-32, 1.65, 94], [-31, 1.4, 108], 45),
         ('Luft', [-75, 142, 115], [-101, 0, 27], 53),
         ('Infrarot', [-75, 142, 115], [-101, 0, 27], 53, 'IR'),
         ('Stopplinie', [-31, 1.65, 72], [-31, 1.3, 108]),
         ('Rollweg', [-31, 97, 144], [-41, 0, 75], 53, 'IR')],
    11: [('Montage', 'Montage', 'Vorführpanzer'), ('Buehne', 'Kulissenbau', 'Requisite'),
         ('Glasdach', [1188, 8.46, 1], [1213, 8, 1.8], 48),
         ('Atelier', [1259, 7.65, 0], [1258.51, 7.73, -4.02]),
         ('Montagebild', [1278, 7.65, -5], [1283.19, 7.7, -5.75])],
    12: [('Lauben', 'Lauben', 'Marktgasse'), ('Buehne', 'Rang', 'Bühne'),
         ('Foyer', 'Publikumsfoyer', 'Seitensteg'), ('Aare', 'Dachterrasse', 'Blick auf die Druckerei'),
         ('Rednerpult', [20.3, 13.65, 16], [20.12, 13.5, 9]),
         ('Regie', [20.5, 13.65, 21.3], [20.5, 13.68, 25.34], 46, 'Original'),
         ('Projektor', [36.28, 13.65, 23.625], [36.28, 13.6, 27.3], 46, 'Vergleich'),
         ('Anzeige', [87, 13.65, 13.7], [96, 16.44, 13.3], 47, 'Vergleich'),
         ('Endhalt', [-160.3, 13.65, 171.7], [-165.5, 14.1, 185]),
         ('Ufer', [185.95, 25.65, 27.25], [186, 13, 49], 78, 'Sendung'),
         ('Finale', [180.6, 25.65, 16], [201, 25, 29], 60, 'Sendung')]
}

# Feste Gegenblicke auf Anlieferung, Abzweiger und notwendige Rückwege.
BLICK[1] += [('Rampenkopf', 'Rampenkopf', 'Tramhalt', 55), ('Cafe', [92.26, 5.65, 119.65], [198.51, 13.91, 140.44], 49),
             ('Versandseite', [92.26, 5.65, 119.65], [198.51, 13.91, 140.44], 22),
             ('Tramkante', [5.42, 5.763, 169.69], [12.56, 5.18, 166.76])]
BLICK[2] += [('Wartungstor', 'Hangarwerkstatt', 'Frachthangar'),
             ('Fluchtrichtung', 'Fahrzeughalle', 'Ausfahrt R17')]
BLICK[3] += [('Abzweigung', 'Uferstrasse', 'Leuchttafel', 58), ('Zubringer', 'Leuchttafel', 'Einfahrtsbogen', 62)]
BLICK[4] += [('Waldtor', 'Waldtor', 'Aufnahmeraum'), ('Dachflur', [16.54, 13.65, 1.37], [16.5, 12.83, 5])]
BLICK[5] += [('Winde', [24, 5.65, 18.5], [6, 5.35, 27]),
             ('Uferweg', [24, 5.65, 18.5], [40.5, 5.35, 27])]
BLICK[7] += [('Kehre', 'Kehre', 'Steinbrücke'), ('Hochstrasse', 'Obere Galerie', 'Kehre')]
BLICK[8] += [('Lastenlift', [152, 1.65, 27], [160, 2, 27])]
BLICK[9] += [('Terrasse', 'Terrasse', 'Helideck'), ('Dachgarten', 'Dachgarten', 'Helideck')]

# Mitte der Zwischenpodeste und Austritte des neuen Grundrisses.
# Auf dem alten Stand kann ein versetztes Podest am Vergleichsort fehlen.
PODESTE = [
    ('West14', -69.44, 14, 67.55, -1, 1), ('West18', -68, 18, 58, 1, 0),
    ('West22', -54.44, 22, 47.55, -1, 1), ('West26', -53, 26, 37, 1, 0),
    ('West29', -33, 29 + 1/3, 28.13, 0, -1), ('West33', -33, 32 + 2/3, 21.36, 0, -1),
    ('West36', -33, 36, 13, 1, 0), ('Ost14', -17, 14, 75.75, 0, -1),
    ('Ost18', 9, 18, 58, 0, -1), ('Ost22', 9, 22, 47, 0, -1),
    ('Ost26', 9, 26, 35, 1, 0), ('Ost29', 24, 29 + 1/3, 25.8, 0, -1),
    ('Ost33', 24, 32 + 2/3, 18.2, 0, -1), ('Ost36', 24, 36, 9, -1, 0),
    ('Heim33', 43.44, 32 + 2/3, 18.45, 1, -1), ('Heim29', 43.44, 29 + 1/3, 11.38, -1, 1),
    ('Heim26', 42, 26, 30, 1, 0), ('Heim22', 60, 22, 40.75, 0, 1),
    ('Heim18', 60, 18, 51, 1, 0), ('Heim14', 75, 14, 61.5, 0, 1)]
for name, x, y, z, dx, dz in PODESTE:
    steigung = -3 if name.startswith('Heim') else 3
    BLICK[13].append((name, [x, y + 1.65, z], [x + 8*dx, y + 1.65 + (steigung if dz else 0), z + 8*dz]))


def rundblick():
    for name, p, *_ in BLICK[13]:
        x, y, z = p
        for ort, dx, dy, dz in [('N', 0, 0, -1), ('O', 1, 0, 0), ('S', 0, 0, 1),
                                ('W', -1, 0, 0), ('Oben', 0, 1, -.04)]:
            yield (name + '-' + ort, p, [x + dx, y + dy, z + dz], 73)


PROBE = """
 let bild=null
 window.pruefblick=async ([id,von,zu,fov,low,szene,fahrt])=>{
   const {karte}=await import('./swiss-karte.js'), m=karte(id)
   const ort=(p,h)=>{if(Array.isArray(p))return p
     const q=m.nodes[p];if(!q)throw Error('Unbekannter Ort '+p)
     return [q.x,q.y+h,q.z]}
   bild={p:ort(von,1.65),ziel:ort(zu,1.35),fov,szene}
   options.quality=low?'auto':'ultra';options.low=low
   if(s.op!==id){begin(newGame(false,id));previous=null}
   const sw=s.sw
   sw.seat=null
   if(szene==='IR'){
     const ac=sw.ride.flotte.find(v=>v.id==='ac')
     const [x,y,z]=bild.p
     sw.seat='ac';ac.optik={x,y,z};ac.bildwinkel=fov
   }
   if(m.n===9)sw.passed.heli=szene==='Anflug'
   if(m.n===5||m.n===12){
     const stufe={Original:1,Vergleich:2,Sendung:3}[szene]||0
     Object.assign(sw,{connected:stufe>0,signal:stufe/3,sendeschritt:stufe,
       sendestart:stufe===3?1:undefined,abzug:stufe===3&&m.n===12?2:undefined})
   }
   if(fahrt){
     const dx=bild.ziel[0]-bild.p[0],dz=bild.ziel[2]-bild.p[2]
     const u=fahrt*1.35/Math.max(.1,Math.hypot(dx,dz))
     bild.p[0]+=dx*u;bild.p[2]+=dz*u
   }
   const [x,y,z]=bild.p
   Object.assign(s.p,{x,y:y-1.65,z})
   s.t=(szene==='Sendung'?8.25:1.5)+fahrt
   render(0)
   const pixels=new Uint8Array(4),ms=[]
   for(let i=0;i<4;i++){
     const t=performance.now()
     render(0)
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
     if(i)ms.push(+(performance.now()-t).toFixed(2))
   }
   const {calls,triangles}=renderer.info.render
   return {...bild,calls,triangles,ms,phase:s.sw.phase,format:[gl.drawingBufferWidth,gl.drawingBufferHeight],
      jpg:renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]}
 }
"""
POSE = """
   if(bild){
     camera.position.set(...bild.p)
     camera.lookAt(...bild.ziel)
     camera.fov=bild.fov
     camera.updateProjectionMatrix()
     camera.updateMatrixWorld()
   }
"""


def aufnehmen(args, page, url):
    errors = []
    src = (args.spiel/'main.js').read_text('utf8')
    for anchor, prefix in [('resize();menu()', PROBE),
                           ('// Sichtweite und Wärmebild', POSE),
                           ('const elapsedMs', 'if(bild)return\n  '),
                           ('if(title)return\n  if(umbau)', 'if(bild)return\n  ')]:
        assert src.count(anchor) == 1, anchor
        src = src.replace(anchor, prefix + anchor)
    page.route('**/fehldruck/main.js', lambda r: r.fulfill(
        content_type='text/javascript; charset=utf-8', body=src.encode()))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(url, wait_until='domcontentloaded', timeout=120000)
    page.wait_for_selector('#swissman:visible', timeout=120000)
    for n, blick in BLICK.items():
        if args.ids and n not in args.ids:
            continue
        for name, von, zu, *f in blick:
            if args.namen and name not in args.namen:
                continue
            for stufe in args.stufen:
                for takt in range(5 if args.bewegung else 1):
                    key = f'{n:02}-{name}-{stufe}' + (f'-{takt}' if args.bewegung else '')
                    data = page.evaluate('q=>pruefblick(q)', [
                        f'swiss{n:02}', von, zu, f[0] if f else 67, stufe == 'low', f[1] if len(f) > 1 else 'Start', takt * .17])
                    (args.ziel/(key+'.jpg')).write_bytes(base64.b64decode(data.pop('jpg')))
                    (args.ziel/(key+'.json')).write_text(json.dumps(data), encoding='utf8')
                    print(key, data['calls'], data['triangles'], data['ms'], flush=True)
                    assert not errors, errors[:4]


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('ziel', type=Path)
    a.add_argument('--spiel', type=Path, default=Path(__file__).resolve().parents[1])
    a.add_argument('--ids', nargs='+', type=int)
    a.add_argument('--namen', nargs='+')
    a.add_argument('--bewegung', action='store_true', help='Fünf zeitversetzte Schritte entlang der Blickrichtung')
    a.add_argument('--stufen', nargs='+', default=['ultra', 'low'])
    a.add_argument('--rundblick', action='store_true', help='Sonnrain in vier Richtungen und nach oben prüfen')
    a.add_argument('--podeste', action='store_true', help='Nur die zusätzlichen Podeste in Sonnrain')
    args = a.parse_args()
    if args.rundblick:
        BLICK = {13: list(rundblick())}
    elif args.podeste:
        BLICK = {13: BLICK[13][-len(PODESTE):]}
    args.spiel = args.spiel.resolve()
    args.ziel.mkdir(parents=True, exist_ok=True)
    ThreadingHTTPServer.request_queue_size = 256
    handler = partial(Lokal, directory=args.spiel.parent)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11', '--mute-audio'])
        try:
            page = browser.new_page(viewport=dict(width=960, height=540))
            aufnehmen(args, page, f'http://127.0.0.1:{server.server_port}/fehldruck/')
        finally:
            browser.close()
            server.shutdown()
