"""Die Original-JPEGs und Messprotokolle aus den lokalen Abnahmeläufen bündeln."""
import json
from pathlib import Path
from shutil import copyfile
from argparse import ArgumentParser

parser = ArgumentParser()
parser.add_argument('messordner', type=Path)
root = parser.parse_args().messordner
out = Path(__file__).resolve().parents[1] / 'previews' / 'mittelland-verfolgung'
out.mkdir(parents=True, exist_ok=True)
neu = root / 'beleg/desktop'
alt = root / 'vor/orte'
paar = ('0-Parkrampe', '0-Zubringer', '0-Viadukt', '0-Tunnelportal', '0-Röhre', '0-Galerie',
        '1-Uferkehre', '1-Uferkurve', '1-Seemauer', '0-Halten', '0-Ausfahrt Süd', '0-Milchhof',
        '0-Dorfplatz', '1-Mosterei', '1-Obstgarten', '1-Obstreihe', '0-Feldkurve', '0-Waldrand')
reihen = {
    'Vorher und nachher': paar,
    'Vom Spiegel auf die Überholspur': ['0-' + k for k in (
        'Spiegel', 'Rueckblick', 'Passieren-0', 'Passieren-1', 'Passieren-2',
        'Wechsel', 'Passieren-3', 'Bremslicht')],
    'Der Schütze feuert nach hinten': ['0-' + k for k in ('Warnung','Salve-1','Salve-2','Zubringer','Salve-3')],
    'Ausfall am Zubringer': ['1-Feuer-car1', '1-Optik-car1'] + [
        '1-Ausfall-verfolger-' + t for t in ('0', '0.3', '0.7', '1.2', '1.7', '2.4')],
    'Dachoptik am See': ['1-Kurvenoptik-' + str(j) for j in range(4)],
    'Schweres MG am Werkhof': ['1-Feuer-car2'] + [
        '1-Ausfall-vorhut-' + t for t in ('0', '0.3', '0.7', '1.2', '1.7', '2.4')],
    'Dachoptik an der Mosterei': ['1-Hofoptik-' + str(j) for j in range(4)],
    'Die letzten Meter zur Villa': ['0-Waldrand'] + ['0-Villa-' + str(d) for d in (65,35,18,6)],
    'Der Produktionsleiter am Rasthof': [f'Ring-{j}' for j in range(5)],
    'Querformat mit WebGL': ['0-Parkrampe','0-Rueckblick','0-Wechsel','0-Abwehr-car1','0-Röhre',
                             '1-Kurvenoptik-3','0-Halten','0-Abwehr-car2','0-Dorfplatz','1-Hofoptik-3','0-Villa-18'],
    'Eingaben im laufenden Spiel': [f'{wagen}-{art}-{taste}' for art in ('touch','pad','maus')
                                    for wagen in ('car1','car2') for taste in ('feuer','rueck')]
}
def bild(pfad, verzeichnis, name):
    ziel = out / verzeichnis
    ziel.mkdir(exist_ok=True)
    f = name + '.jpg'
    copyfile(pfad / f, ziel / f)
    return verzeichnis + '/' + f

zeit = {}
for n in range(2):
    for line in (neu / f'{n}-zeiten.tsv').read_text('utf8').splitlines():
        name, t = line.split('\t')
        zeit[f'{n}-{name}'] = t.replace('.', ',') + ' s'
for j, stand in enumerate(json.loads((root / 'blick.json').read_text('utf8'))):
    zeit[f'Ring-{j}'] = f"{stand['t']:.2f}".replace('.', ',') + ' s'
daten = {}
for titel, namen in reihen.items():
    gruppe = []
    for name in namen:
        pfad, ordner = neu, 'fahrt'
        if name.startswith('Ring-'):
            pfad, ordner = root / 'blick', 'ring'
        elif titel.startswith('Eingaben'):
            pfad, ordner = root / 'end-eingabe', 'eingaben'
        elif titel.startswith('Querformat'):
            pfad, ordner = root / 'final/touch', 'mobil'
        elif namen == paar and name in ('1-Uferkurve','1-Obstgarten','1-Obstreihe'):
            pfad = root / 'beleg/cockpit'
        titelbild = name.split('-',1)[1] if ordner != 'eingaben' else name
        titelbild = titelbild.replace('Rueckblick','Rückblick').replace('rueck','Rückblick')
        eintrag = dict(name=titelbild.replace('-', ' · '), bild=bild(pfad,ordner,name))
        if ordner == 'ring':
            eintrag['name'] = 'Offene Hofzufahrt'
        if namen == paar:
            eintrag['alt'] = bild(alt, 'vorher', name)
        elif ordner in ('fahrt','ring'):
            eintrag['zeit'] = zeit[name]
        gruppe.append(eintrag)
    daten[titel] = gruppe
(out/'bilder.js').write_text('const reihen = '+json.dumps(daten, ensure_ascii=False, indent=1)+'\n',encoding='utf8')

for datei, quellname, zeilen in [
    ('fahrten','messung.jsonl',4), ('basis','messung-alt.jsonl',4), ('eskorte','eskorte.log',8),
    ('ringblick','ringblick.log',3), ('nebenwege','zufahrten.log',2), ('rundgang','rundgang.json',0), ('anschluesse','anschluesse.json',0)
]:
    text = (root / quellname).read_text('utf-8-sig')
    if zeilen:
        proben = [json.loads(z) for z in text.splitlines() if z.strip()]
        assert len(proben) == zeilen, quellname
    else:
        proben = json.loads(text)
        assert proben['offen'] == [], quellname
    (out/(datei+'.json')).write_text(json.dumps(proben,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
print(len(paar), 'Paare,', len(reihen)-1, 'Folgen,', len(list(out.rglob('*.jpg'))), 'Originalbilder')
