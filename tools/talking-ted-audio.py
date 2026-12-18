"""E2-Dateien aus einem geprüften lokalen Produktionsordner importieren.

Python 3.10+, NumPy und faster-whisper mit lokalem, mehrsprachigem Basismodell.
Kein Netzzugriff. Ohne --import-audio wird nur das Prüfprotokoll erstellt.
"""
import argparse
import base64
import csv
from difflib import SequenceMatcher
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import unicodedata
import wave

import numpy as np

os.environ.update(HF_HUB_OFFLINE='1', HF_HUB_DISABLE_TELEMETRY='1', DO_NOT_TRACK='1')
OUT = Path(__file__).resolve().parents[1] / 'talking-ted'


def normalized(text):
    return ''.join(ch for ch in unicodedata.normalize('NFD', text.casefold()) if ch.isalpha())


def samples(p):
    with wave.open(str(p), 'rb') as f:
        assert (f.getsampwidth(), f.getnchannels(), f.getframerate()) == (2, 1, 24000), p
        return np.frombuffer(f.readframes(f.getnframes()), dtype='<i2').astype(np.float32) / 32768


def check(model, p, txt):
    x = samples(p)
    rms = np.sqrt(np.mean(np.square(x[:len(x)//240*240].reshape(-1, 240)), axis=1))
    active = np.where(rms > .006)[0]
    if len(active) < 2:
        raise ValueError(f'Keine Sprache erkannt in {p}')
    segments, _ = model.transcribe(str(p), language='de', beam_size=4, temperature=0,
                                  condition_on_previous_text=False, word_timestamps=True)
    segments = list(segments)
    trans = ''.join(s.text for s in segments).strip()
    score = SequenceMatcher(None, normalized(txt), normalized(trans)).ratio()
    return dict(id=p.stem, seconds=round(len(x)/24000, 3),
                peakDb=round(float(20*np.log10(np.abs(x).max())), 1),
                rmsDb=round(float(10*np.log10(np.mean(x*x))), 1),
                clipped=int((np.abs(x) > .9999).sum()),
                lead=round(active[0]*.01, 3), tail=round((len(rms)-active[-1]-1)*.01, 3),
                pause=round(max(np.diff(active))*.01, 3), trans=trans, text=txt, score=round(score, 3),
                words=[(w.word, w.start, w.end) for s in segments for w in s.words],
                sha256=hashlib.sha256(p.read_bytes()).hexdigest())


def visemes(x, audit):
    """25 ms je Frame. 4 Bit Kiefer, je 2 Bit Rundung und Zunge.

    Kein Phonem-Aligner. Wortgrenzen aus Whisper, darin approximierte deutsche
    Lautgruppen. Stille und Zischlaute werden im wirklichen Signal abgeglichen.
    """
    words = []
    for word, a, b in audit['words']:
        if not words:
            a = max(a, audit['lead'] - .035)
        sounds = re.findall(r'sch|ch|ie|ei|eu|au|[a-zäöüß]', word.lower())
        if sounds:
            words.append((a, b, sounds))
    blocks = x[:len(x)//600*600].reshape(-1, 600)
    rms = np.sqrt(np.mean(blocks**2, axis=1))
    energies = np.abs(np.fft.rfft(blocks*np.hanning(600), axis=1))**2
    fricative = energies[:, 65:180].sum(axis=1)/(1e-8 + energies[:, 3:180].sum(axis=1))
    ceiling = max(.018, np.percentile(rms, 93))
    raw = bytearray()
    for i, value in enumerate(rms):
        t = (i+.5)*.025
        if value < .003:
            raw.append(0)
            continue
        sound = ''
        for a, b, sounds in words:
            if a <= t < b:
                sound = sounds[min(len(sounds)-1, int((t-a)/(b-a)*len(sounds)))]
                break
        opening = min(1., (value/ceiling)**.56)
        if sound in ('p', 'b', 'm'):
            opening *= .45
        elif sound in ('a', 'ä', 'au', 'ei'):
            opening *= 1.15
        elif sound in ('i', 'ie', 's', 'sch', 'ch'):
            opening *= .78
        if fricative[i] > .42:
            opening *= .68
        jaw = min(15, round(15*opening))
        rounded = 3 if sound in ('u', 'o', 'ü', 'ö', 'eu', 'au') else int(fricative[i] < .12)
        tongue = 3 if sound in ('t', 'd', 'l', 'n', 's', 'z') else int(fricative[i] > .22)
        raw.append(jaw | rounded << 4 | tongue << 6 if jaw else 0)
    return base64.b64encode(raw).decode('ascii')


def speaker_scores(root, weights, reference):
    """Relative Auffälligkeiten finden. Keine Identitäts- oder Aussprachegarantie."""
    import soundfile as sf
    import torch
    from safetensors import safe_open
    from qwen_tts.core.models.modeling_qwen3_tts import Qwen3TTSSpeakerEncoder, mel_spectrogram
    from qwen_tts.core.models.configuration_qwen3_tts import Qwen3TTSSpeakerEncoderConfig

    cfg = json.loads((root/'Ted-E2.json').read_text(encoding='utf-8'))
    if hashlib.sha256(reference.read_bytes()).hexdigest() != cfg['reference_sha256']:
        raise ValueError('Falsche E2-Referenz')
    config = json.loads((weights/'config.json').read_text(encoding='utf-8'))
    torch.set_num_threads(2)
    encoder = Qwen3TTSSpeakerEncoder(Qwen3TTSSpeakerEncoderConfig(**config['speaker_encoder_config'])).eval()
    with safe_open(weights/'model.safetensors', framework='pt', device='cpu') as model:
        state = {k.split('.', 1)[1]: model.get_tensor(k) for k in model.keys() if k.startswith('speaker_encoder.')}
    encoder.load_state_dict(state)

    @torch.inference_mode()
    def embedding(path):
        x, sr = sf.read(path, dtype='float32')
        assert sr == 24000
        spec = mel_spectrogram(torch.from_numpy(x).unsqueeze(0), n_fft=1024, num_mels=128, sampling_rate=sr,
                               hop_size=256, win_size=1024, fmin=0, fmax=12000).transpose(1, 2)
        y = encoder(spec)[0].numpy()
        return y/np.linalg.norm(y)

    ref = embedding(reference)
    return {p.stem: [round(float(embedding(p) @ ref), 4), hashlib.sha256(p.read_bytes()).hexdigest()]
            for p in sorted((root/'audio').glob('*.wav'))}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Ordner mit sprueche.json und audio/')
    parser.add_argument('audit', type=Path, help='Lokaler JSON-Prüfcache ausserhalb der Website')
    parser.add_argument('--import-audio', action='store_true')
    parser.add_argument('--decisions', action='store_true', help='Entscheidungssätze zum E2-Grundbestand ergänzen')
    parser.add_argument('--approve', nargs='*', default=[], help='Einzeln geprüfte Abweichungen')
    parser.add_argument('--exclude', nargs='*', default=[], help='Bewusst auf Text gesetzte IDs')
    parser.add_argument('--speaker', type=Path, help='Optionale JSON-Tabelle mit E2-Kosinuswert und SHA256 je ID')
    parser.add_argument('--secondary', type=Path, help='Optionaler zweiter Whisper-Prüfcache')
    parser.add_argument('--compare', nargs=2, type=Path, metavar=('QMODEL', 'E2_FLAC'),
                        help='Mit --speaker neue E2-Vergleichstabelle erstellen')
    args = parser.parse_args()
    if args.compare:
        if not args.speaker:
            parser.error('--compare erfordert --speaker')
        scores = speaker_scores(args.source, *args.compare)
        args.speaker.write_text(json.dumps(scores, indent=2), encoding='utf-8')
    speakers = json.loads(args.speaker.read_text(encoding='utf-8')) if args.speaker else {}
    secondary = json.loads(args.secondary.read_text(encoding='utf-8')) if args.secondary else {}
    groups = json.loads((args.source/'sprueche.json').read_text(encoding='utf-8'))
    cache = json.loads(args.audit.read_text(encoding='utf-8')) if args.audit.exists() else {}
    model = None
    report, lines = [], {}
    for group in groups:
        lines[group['id']] = rows = []
        for line in group['lines']:
            key = line['id']
            assert re.fullmatch('[a-z]+_[0-9]{2}', key)
            p = args.source/'audio'/(key + '.wav')
            row = dict(id=key, text=line['text'], audio=None)
            rows.append(row)
            entry = dict(id=key, status='Text', text=row['text'])
            report.append(entry)
            if not p.is_file() or key in args.exclude:
                continue
            if cache.get(key, {}).get('sha256') != hashlib.sha256(p.read_bytes()).hexdigest():
                if model is None:
                    from faster_whisper import WhisperModel
                    model = WhisperModel('base', device='cpu', compute_type='int8', cpu_threads=3, local_files_only=True)
                cache[key] = check(model, p, line['text'])
                args.audit.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding='utf-8')
                print(key, cache[key]['score'], cache[key]['trans'], flush=True)
            a = cache[key]
            second = secondary.get(key, {})
            if second.get('sha256') == a['sha256'] and second['score'] >= a['score']:
                a = second
                entry['check'] = 'small'
            else:
                entry['check'] = 'base'
            if key in speakers:
                similarity, digest = speakers[key]
                if a['sha256'] != digest:
                    raise ValueError('Veralteter Stimmenvergleich für '+key)
                entry['E2cos'] = similarity
            if not args.import_audio:
                continue
            if key not in args.approve and (a['score'] < .96 or a['clipped'] or a['pause'] > .95 or a['tail'] > 1
                                            or a['lead'] > .9 or a['tail'] < .02 or a['rmsDb'] < -33):
                print('Prüfen, bis dahin Text:', key, a['trans'])
                continue
            target = OUT/'audio'/p.name
            if target.exists():
                if target.read_bytes() != p.read_bytes():
                    raise ValueError(f'Bereits vorhandene Aufnahme schützen: {target}')
            else:
                shutil.copyfile(p, target)
            row.update(audio='audio/'+p.name, mouth=visemes(samples(p), a), seconds=a['seconds'],
                       start=round(max(0, a['lead']-.14), 3),
                       gain=round(min(10**((-1-a['peakDb'])/20), 10**((-22-a['rmsDb'])/20), 2.35), 2))
            entry.update({k: v for k, v in a.items() if k != 'words'})
            entry['status'] = 'ZIP' if line.get('audio') else 'lokal'
    if not args.import_audio:
        return
    # Beim Neuimport bleiben die bereits geprüften Aufnahmen des jeweils anderen Pakets erhalten.
    keys = {'zuspruch', 'absage', 'vielleicht', 'typisch'}
    assert len(report) == len({entry['id'] for entry in report}) == (32 if args.decisions else 250)
    if args.decisions and (set(lines) != keys or any(row['status'] == 'Text' for row in report)):
        raise ValueError('Unvollständiges Entscheidungspaket')
    if (OUT/'lines.js').exists():
        old = (OUT/'lines.js').read_text(encoding='utf-8').split('globalThis.TedLines = ', 1)[1]
        keep = {k: v for k,v in json.loads(old.strip().rstrip(';')).items() if (k in keys) != args.decisions}
        ids = {r['id'] for group in keep.values() for r in group}
        with (OUT/'credits'/'Sprachpruefung.csv').open(encoding='utf-8-sig', newline='') as f:
            retained = [r for r in csv.DictReader(f, delimiter=';') if r['id'] in ids]
        assert len(retained) == len(ids)
        if args.decisions:
            lines, report = {**keep, **lines}, retained + report
        else:
            lines, report = {**lines, **keep}, report + retained
    if args.decisions:
        assert len(report) == 282
    code = '// Erstellt mit tools/talking-ted-audio.py aus dem E2-Paket.\n'
    code += 'globalThis.TedLines = ' + json.dumps(lines, ensure_ascii=False, indent=2) + ';\n'
    (OUT/'lines.js').write_text(code, encoding='utf-8')
    with (OUT/'credits'/'Sprachpruefung.csv').open('w', encoding='utf-8-sig', newline='') as f:
        fields = 'id status seconds peakDb rmsDb clipped lead tail pause check trans text score E2cos sha256'.split()
        writer = csv.DictWriter(f, fieldnames=fields, delimiter=';')
        writer.writeheader()
        writer.writerows(report)
    print('Audio:', sum(entry['status'] != 'Text' for entry in report))


if __name__ == '__main__':
    main()
