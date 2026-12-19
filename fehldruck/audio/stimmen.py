"""Sprechblasen mit deutschen Piper-Rollenstimmen vertonen. Siehe TON.md."""
from pathlib import Path
import argparse
import json
import subprocess
import wave
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

HERE = Path(__file__).resolve().parent
args = argparse.ArgumentParser()
args.add_argument('thorsten', type=Path, help='de_DE-thorsten-high.onnx')
args.add_argument('kerstin', type=Path, help='de_DE-kerstin-low.onnx')
args.add_argument('--ergaenzen', action='store_true', help='Abgenommene Sätze unverändert behalten')
args = args.parse_args()

lines = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', "import {lines} from './dialogue.js'; console.log(JSON.stringify(lines))"],
    cwd=HERE.parent))
roles = {
    'Martin': (args.thorsten, .975, 1.015),
    'Diana': (args.kerstin, .945, .945),
    'Lara': (args.kerstin, 1.045, 1.082),
    'Wache': (args.thorsten, .974, 1.124),
    'Streife': (args.kerstin, .919, 1.018),
    'Wachleiter': (args.thorsten, .893, .915),
    'Korrektor': (args.thorsten, .954, .868)
}
rate = 16000


def spoken(text, role, speaker):
    path, pace, tone = roles[role]
    cfg = SynthesisConfig(length_scale=pace * (1.8 if text == "Raus." else 1), noise_scale=.48, noise_w_scale=.43)
    # Eindeutige Aussprache englischer Namen.
    spoken_text = text.replace(' Ted', ' Tedd').replace(' R siebzehn', ' Er siebzehn')
    chunks = list(speaker.synthesize(spoken_text, cfg))
    x = np.concatenate([chunk.audio_float_array for chunk in chunks])
    active = np.flatnonzero(abs(x) > .012)
    sr = chunks[0].sample_rate
    x = x[max(0, active[0] - int(sr * .038)):active[-1] + int(sr * .085)]
    x = np.interp(np.arange(0, len(x), tone * sr / rate), np.arange(len(x)), x)
    f = np.fft.rfftfreq(len(x), 1 / rate)
    lo, hi = {'Wache':(315, 3800), 'Streife':(221, 5210), 'Wachleiter':(145, 4530),
              'Korrektor':(88, 5850),
              'Diana':(141, 5420), 'Lara':(157, 5860)}.get(role, (83, 6940))
    band = 1 / ((1 + (lo / (f+.01))**4) * (1 + (f / hi)**8))
    y = np.fft.irfft(np.fft.rfft(x) * band, n=len(x))
    y += .25 * (y - np.convolve(y, np.ones(6)/6, 'same'))
    if role == 'Wachleiter':
        # Kratziger Brustlaut und eine kurze Reflexion vom Helm.
        y = np.tanh(y*2.4)
        y[116:] += .15*y[:-116]
    if role == 'Korrektor':
        # Kurzer blecherner Resonanzraum hinter der Maske, direkte Stimme bleibt vorne.
        for d, g in [(71, .22), (106, .14), (544, .11), (1424, .058)]:
            y[d:] += g * y[:-d]
    y = np.tanh(.203 * y / max(.001, y.std()))
    y *= np.minimum(1, np.arange(len(y)) / 80) * np.minimum(1, np.arange(len(y))[::-1] / 360)
    return np.clip(y * .945, -.965, .965)


clips = {}
if args.ergaenzen:
    old = json.loads((HERE / 'stimmen.js').read_text(encoding='utf-8').split('export const stimmen = ')[1].strip().rstrip(';'))
    keys = {role+'/'+text for turns in lines.values() for role,text in turns}
    with wave.open(str(HERE / 'satz.wav'), 'rb') as wav:
        assert wav.getparams()[:3] == (1, 2, rate)
        for key, (at, length) in old.items():
            if key in keys:
                wav.setpos(at)
                clips[key] = wav.readframes(length)
                assert len(clips[key]) == length * 2

def render(model):
    speaker = PiperVoice.load(str(model))
    # Die ältere Kerstin-Tabelle enthält ç als ein Zeichen, eSpeak liefert c + Cedille.
    if model == args.kerstin:
        phonemize = speaker.phonemize
        speaker.phonemize = lambda text: [list(''.join(part).replace('c\u0327', 'ç')) for part in phonemize(text)]
    for turns in lines.values():
        for role, text in turns:
            if role not in roles or roles[role][0] != model:
                continue
            key = role+'/'+text
            if key in clips:
                continue
            x = spoken(text, role, speaker)
            assert .18 * rate < len(x) < 14 * rate and np.std(x) > .062, (text, len(x), np.std(x))
            print(role, round(len(x) / rate, 2), text)
            clips[key] = (x*32767).astype('<i2').tobytes()

for model in [args.thorsten, args.kerstin]:
    render(model)
index = {}
with wave.open(str(HERE / 'satz.wav'), 'wb') as wav:
    wav.setparams((1,2,rate,0,'NONE','not compressed'))
    for key, pcm in clips.items():
        index[key] = [wav.tell(), len(pcm)//2]
        wav.writeframes(pcm)
with (HERE / 'stimmen.js').open('w', encoding='utf-8', newline='\n') as out:
    out.write('// Wortlaut und PCM-Bereiche in satz.wav, aus stimmen.py\nexport const stimmen = ')
    out.write(json.dumps(index, ensure_ascii=False, indent=1) + ';\n')
