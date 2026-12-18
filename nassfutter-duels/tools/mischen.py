"""Erzeugt lokale MP3-Bänke mit Schnittmarken aus den vier Windows-Stimmen."""
from pathlib import Path
import sys
import json
import wave

import lameenc
import numpy as np

RATE = 16000
ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1])
LINES = json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))
GROUPS = ('ende', 'ende', 'wahl', 'ende', 'spiel')
SPEAKERS = ('martin', 'diana', 'lara', 'ted')


def read_line(path):
    with wave.open(str(path), 'rb') as wav:
        assert (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) == (RATE, 1, 2)
        x = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2') / 32768
    active = np.flatnonzero(abs(x) > .004)
    if len(active) < 300:
        raise ValueError(path)
    x = x[max(0, active[0] - 750):active[-1] + 1500]
    x -= np.convolve(x, np.ones(185)/185, mode='same')
    # Konsonanten hervorheben und den Spitzenpegel für den gemeinsamen Bus begrenzen.
    x += .14 * (x - np.convolve(x, np.ones(5)/5, mode='same'))
    x = np.tanh(x * .19 / max(.01, np.std(x)))
    x *= min(.90/abs(x).max(), .17/np.std(x))
    ramp = np.linspace(0, 1, 110)
    x[:110] *= ramp
    x[-110:] *= ramp[::-1]
    return x


def encode(stem, samples):
    enc = lameenc.Encoder()
    enc.set_in_sample_rate(RATE)
    enc.set_bit_rate(56)
    enc.set_channels(1)
    enc.set_quality(2)
    pcm = np.asarray(np.concatenate(samples)*32767, dtype='<i2')
    stem.with_suffix('.mp3').write_bytes(enc.encode(pcm.tobytes()) + enc.flush())


index = []
demo = []
for person, name in enumerate(SPEAKERS):
    cues = {}
    index.append(cues)
    for group in dict.fromkeys(GROUPS):
        bank = name + '-' + group
        chunks = [np.zeros(1600)]
        for kind, texts in enumerate(LINES[person]):
            if GROUPS[kind] != group:
                continue
            for number, text in enumerate(texts):
                data = read_line(SOURCE / f'{person}-{kind}-{number}.wav')
                if kind == 2 and number == 0:
                    demo.extend([data, np.zeros(4200)])
                start = sum(map(len, chunks))
                # Platz für MP3-Encoderverzögerung und die Unterschiede der Decoder.
                assert text not in cues
                cues[text] = [bank, round(start/RATE, 5), round(len(data)/RATE+.085, 5)]
                chunks.extend([data, np.zeros(3100)])
        encode(ROOT/'assets'/'stimmen'/bank, chunks)
    print(name, len(cues), round(sum(cue[2] for cue in cues.values()), 1), 's')
encode(ROOT/'previews'/'stimmen', demo)
(ROOT/'characters'/'cues.js').write_text(
    '// Erzeugt mit tools/mischen.py aus den Kommentaren. Dateistamm, Start, Dauer in Sekunden.\n'
    + 'export const cues = ' + json.dumps(index, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
