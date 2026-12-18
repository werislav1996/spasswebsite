"""Normal-Läufe aus Abnahme-30/ und Abnahme-60/ als lokale HTML-Datei auswerten.

python tests/left-4-ted-balance-report.py PFAD_ZUR_PRUEFUNG
Je Frequenz entweder die JSON-Teile des Prüfstands oder Abnahme-HZ.json lesen.
Für Bot-Treffer und Ausfallzustände den Prüfstand mit --diagnose ausführen.
"""
import argparse
import json
from collections import Counter
from html import escape
from pathlib import Path
from statistics import median
from urllib.parse import quote

MODES = {'active': ('Präzise', 27, 30), 'paced': ('Verzögert', 21, 26), 'passive': ('Ohne Angriff', 0, 0)}
CAMPAIGNS = ['Letzte Verbindung', 'Nachtschicht', 'Letzte Talfahrt']
LEVELS = ['Sonnenhof', 'Die Altstadt', 'Gleis sieben', 'Rangierfeld',
          'Letzter Halt', 'Das Atrium', 'Station Süd', 'Über den Dächern',
          'Eichenalp', 'Das Sägewerk', 'Die Galerie', 'Bergstation']
REASONS = {'timeout': 'Zeitlimit', 'pinned': 'Niemand frei, Griff aktiv', 'dead': 'Alle tot',
           'down': 'Alle Lebenden am Boden', 'rescue': 'Keine erreichbare Rettung'}


def read_runs(folder, hz):
    stem = f'Abnahme-{hz}'
    paths = sorted((folder / stem).glob('balance*.json'))
    merged = folder / (stem + '.json')
    if not paths and merged.exists():
        paths.append(merged)
    records = {}
    settings = set()
    for path in paths:
        data = json.loads(path.read_text(encoding='utf-8-sig'))
        if isinstance(data, dict):
            if data['hz'] != hz:
                raise ValueError(f'{path} gehört nicht zu {hz} Hz.')
            settings.add((data['round'], data['end'], data['limit'], data.get('live')))
            data = data['rows']
        for r in data:
            key = (r['seed'], r['campaign'], r['style'])
            if key in records or r['difficulty'] != 1 or r['style'] not in MODES or r['campaign'] not in range(3):
                raise ValueError(f'Doppelter oder ungültiger Normal-Lauf {key} in {path}')
            levels = [c['level'] for c in r['chapters']]
            start = r['campaign'] * 4
            if (not 1 <= len(levels) <= 4 or levels != list(range(start, start + len(levels)))
                    or r['status'] not in ('won', 'lost', 'timeout')
                    or r['status'] != r['chapters'][-1]['status']
                    or r['status'] == 'won' and len(levels) != 4
                    or r['style'] == 'passive' and any(c['shots'] for c in r['chapters'])):
                raise ValueError(f'Unplausibler Verlauf {key} in {path}')
            records[key] = r
    if len(settings) > 1:
        raise ValueError(f'Unterschiedliche Prüfbedingungen bei {hz} Hz.')
    return records, paths


def table(head, rows):
    cells = ''.join(f'<th scope="col">{escape(t)}</th>' for t in head.split('|'))
    body = ''.join('<tr>' + ''.join(f'<td>{escape(str(x))}</td>' for x in row) + '</tr>' for row in rows)
    return f'<div class="scroll"><table><thead><tr>{cells}</tr></thead><tbody>{body}</tbody></table></div>'


def number(value):
    return f'{value:.1f}'.replace('.', ',')


def summary(rows):
    chapters = [c for r in rows for c in r['chapters']]
    shots = sum(c['supplies']['shots'] - c['shots'] for c in chapters)
    hits = rate = '–'
    if all(c.get('diagnosis') for c in chapters):
        bots = [h for c in chapters for h in c['diagnosis']['team'] if h['bot']]
        hits = sum(h['hits'] for h in bots)
        if sum(h['shots'] for h in bots) != shots or not 0 <= hits <= shots:
            raise ValueError('Schusszähler und Ereignisse widersprechen einander.')
        if shots:
            rate = number(100 * hits / shots) + ' %'
    return [f"{sum(r['status']=='won' for r in rows)}/{len(rows)}", shots, hits, rate,
            *(sum(c['supplies'][k] for c in chapters) for k in ('ammo', 'kits', 'pills')),
            sum(c['counts']['down'] for c in chapters)]


def show_mode(records, style):
    label, low, high = MODES[style]
    runs = [r for r in records.values() if r['style'] == style]
    if not runs:
        return f'<h3>{label}</h3><p>Keine Läufe erfasst.</p>'
    wins = sum(r['status'] == 'won' for r in runs)
    seeds = Counter(r['seed'] for r in runs)
    complete = len(seeds) == 10 and set(seeds.values()) == {3} and not any(r['status'] == 'timeout' for r in runs)
    css, state = ('yes', 'Erreicht') if low <= wins <= high else ('no', 'Verfehlt')
    if not complete:
        css, state = 'pending', 'Offen'
    goal = f'{low}–{high}' if low != high else str(low)
    print(f'{label} · {wins}/{len(runs)} · {state}')
    out = f'<h3>{label} · {wins}/{len(runs)} Siege</h3><p class="{css}">{state} · Ziel {goal} von 30</p>'
    groups = [[r for r in runs if r['campaign'] == i] for i in range(3)]
    out += table('Kampagne|Siege|Bot-Schüsse|Treffer|Quote|Munition|Heilsets|Tabletten|Stürze',
                 [[name, *summary(g)] for name, g in zip(CAMPAIGNS, groups) if g])
    places, details = [], []
    for index, title in enumerate(LEVELS):
        chapters = [c for r in runs for c in r['chapters'] if c['level'] == index]
        if not chapters:
            continue
        pressure = 100 * sum(c['crowd']['near3'] for c in chapters) / sum(c['crowd']['steps'] for c in chapters)
        places.append([title, len(chapters), sum(c['status'] == 'lost' for c in chapters),
                       sum(c['status'] == 'timeout' for c in chapters), sum(c['overtime'] for c in chapters),
                       number(median(c['seconds'] for c in chapters)), number(pressure) + ' %',
                       sum(c['counts']['grab'] for c in chapters), sum(c['counts']['revive'] for c in chapters)])
    out += '<details><summary>Kapitel und Nahdruck</summary>' + table(
        'Kapitel|Begonnen|Verloren|Zeitlimit|Über 180 s|Dauer in s|Nahdruck|Griffe|Aufhilfen', places) + '</details>'
    for r in sorted(runs, key=lambda a: (a['seed'], a['campaign'])):
        for c in r['chapters']:
            if c['status'] == 'won' and not c['overtime']:
                continue
            d = c.get('diagnosis', {})
            alive = [h for h in d.get('team', []) if not h['dead']]
            reason = REASONS.get(d.get('reason'), {'won': 'Sieg', 'lost': 'Niederlage', 'timeout': 'Zeitlimit'}[c['status']])
            details.append([r['seed'], LEVELS[c['level']], number(c['seconds']), reason, c['objective'],
                            *[sum(h[k] for h in alive) if d else '–' for k in ('ammo', 'kit', 'pills')]])
    if details:
        out += '<details><summary>Niederlagen, Zeitlimits und Nachläufe</summary>' + table(
            'Startwert|Kapitel|Sekunden|Ausgang|Letztes Ziel|Patronen|Heilsets|Tabletten', details) + '</details>'
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    folder = parser.parse_args().folder
    sections, links, keys, overview = [], [], [], []
    for hz in (30, 60):
        runs, sources = read_runs(folder, hz)
        if not runs:
            continue
        print(hz, 'Hz')
        keys.append(set(runs))
        values = []
        for mode in MODES:
            group = [r for r in runs.values() if r['style'] == mode]
            values.append(f"{sum(r['status']=='won' for r in group)}/{len(group)}" if group else '–')
        seeds = sorted({r['seed'] for r in runs.values()})
        sequence = f'{seeds[0]}–{seeds[-1]}' if seeds == list(range(seeds[0], seeds[-1]+1)) else ', '.join(map(str, seeds))
        overview.append([f'{hz} Hz', sequence, *values])
        sections.append(f'<section><h2>{hz} Hz</h2>' + ''.join(show_mode(runs, mode) for mode in MODES) + '</section>')
        for i, source in enumerate(sources):
            href = quote(source.relative_to(folder).as_posix())
            links.append(f'<a href="{href}">{hz} Hz · Teil {i+1}</a>')
    if not keys:
        parser.error('Keine Messungen in Abnahme-30 oder Abnahme-60.')
    if len(keys) == 2 and keys[0] != keys[1]:
        sections.insert(0, '<p class="pending">Die Frequenzen enthalten unterschiedliche Läufe.</p>')
    html = """<!doctype html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LEFT 4 TED · Balance auf Normal</title><style>
body{margin:auto;max-width:1120px;padding:3vw;background:#10191e;color:#eef1eb;font:16px/1.5 system-ui}
h1,h2{line-height:1.1}h2{border-top:1px solid #517075;padding-top:1em}h3{margin:1.8em 0 0}
.yes{color:#8ce2b2}.pending,summary,a{color:#ffd483}.no{color:#ffac9f}summary{cursor:pointer}
details{margin-top:.6em}p{max-width:90ch}.scroll{overflow:auto}table{border-collapse:collapse;white-space:nowrap;width:100%}
th,td{border-bottom:1px solid #37515a;padding:.55em;text-align:right;font-variant-numeric:tabular-nums}th{background:#23383f}
th:first-child,td:first-child{text-align:left}a{display:inline-block;padding:.4em .8em .4em 0}</style></head><body>
<h1>LEFT 4 TED · Balance auf Normal</h1>
<p>Eine Testfigur spielt zusammen mit drei Bots. Auch ohne Angriffe bewegt sie sich und bedient Ziele.
Je Spielweise sind zehn Startwerte für jede der drei Kampagnen vorgesehen. Teilläufe und Zeitlimits bleiben offen.</p>
<p>Bot-Schüsse und erfolgreiche Schüsse sind Summen aller gespielten Kapitel. Mehrere Treffer einer Schrotladung zählen einmal.
Munition zählt Nachfüllvorgänge. Heilsets und Tabletten zählen Anwendungen des ganzen Teams.
Die Ausfalltabelle zeigt die verbliebenen Vorräte der Lebenden einschliesslich geladener Primärmunition.</p>
<p>Die Dauer ist der Median pro begonnenem Kapitel. Der Nahdruck misst den Zeitanteil mit mindestens drei gewöhnlichen
Infizierten innerhalb von sechs Metern um Teammitglieder. Die Ausfallangabe beschreibt den Zustand am Ende des Laufs.
Ein Strich kennzeichnet fehlende oder nicht berechenbare Werte.</p>"""
    score = table('Takt|Startwerte|' + '|'.join(m[0] for m in MODES.values()), overview)
    if (folder / 'Gegenprobe' / 'Balance.html').is_file():
        score += '<p><a href="Gegenprobe/Balance.html">Zweite Reihe ohne eigene Angriffe öffnen</a></p>'
    html = html.replace('</h1>', '</h1><h2>Siege pro Spielweise</h2>' + score, 1)
    target = folder / 'Balance.html'
    target.write_text(html + ''.join(sections) + '<h2>Rohdaten</h2>' + ''.join(links) + '</body></html>\n', encoding='utf-8')
    print(target)


if __name__ == '__main__':
    main()
