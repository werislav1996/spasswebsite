"""Render the English announcer offline. Only the four MP3 files ship with the game.

python tools/miaulennium-voice.py MODEL_FOLDER --ffmpeg PATH_TO_FFMPEG --output STAGING
The model folder contains kokoro-v1.0.onnx and voices-v1.0.bin from kokoro-onnx.
Requires kokoro-onnx, numpy and FFmpeg. The cue boundaries are recorded in sound.js.
"""
import argparse
import subprocess
import wave
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

# Durations include a quiet tail between clips. The same boundaries are used by the in-game audio scheduler.
banks = {
    'arena': (
        'Three!|Two!|One!|Fight!|First blood!|Double kill!|Triple kill!|Multi kill!|Headshot!|Killing spree!|You are in the lead!|You lost the lead!|One minute remains!|Ten seconds left!',
        [0, .54, 1.18, 1.76, 2.34, 3.41, 4.44, 5.45, 6.55, 7.35, 8.26, 9.81, 11.13, 12.5, 13.8],
    ),
    'teams': (
        'Red team has the can!|Blue team has the can!|Red can is back!|Blue can is back!|Your can has been stolen!|Defend the can!|Red team scores!|Blue team scores!|Red team pulls ahead!|Blue team pulls ahead!|Overtime!|Shock combo!|Five!|Four!|Tournament complete!',
        [0, 1.72, 3.44, 4.9, 6.36, 8.11, 9.4, 10.85, 12.3, 14.25, 16.2, 17.3, 18.55, 19.25, 19.95, 21.45],
    ),
    'final': (
        'Victory!|You have been defeated!|One minute remains!|Ten seconds left!|Fight!',
        [0, 1.02, 2.69, 4.12, 5.54, 6.37],
    ),
    'league': (
        'On a rampage!|Unstoppable!|Arena legend!|Rival defeated!|Final duel!|Last stand!|Champion!',
        [0, 1.4, 2.8, 4.2, 5.6, 7, 8.4, 9.8],
    ),
}
parser = argparse.ArgumentParser()
parser.add_argument('models', type=Path)
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--ffmpeg', default='ffmpeg')
parser.add_argument('--bank', action='append', choices=tuple(banks))
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
speaker = Kokoro(str(args.models/'kokoro-v1.0.onnx'), str(args.models/'voices-v1.0.bin'))
rate = 24000
ff = [args.ffmpeg, '-v', 'error', '-nostdin', '-y', '-f', 's16le', '-ar', str(rate), '-ac', '1', '-i', '-']


def announce(phrase, seconds):
    # Keep voiced endings and the release of final consonants.
    raw, sample_rate = speaker.create(phrase, voice='am_onyx', speed=1.03, lang='en-us')
    assert sample_rate == rate
    active = np.flatnonzero(abs(raw) > .005)
    pcm = raw[max(0, active[0]-350):active[-1]+1650]
    if len(pcm) < 2800:
        raise ValueError(phrase)
    tempo = max(1.0, len(pcm) / (rate * (seconds - .075) * .928))
    filt = ('highpass=f=67,asetrate=22272,aresample=24000,atempo=' + str(tempo)
            + ',equalizer=f=164:t=o:w=1:g=2.4,equalizer=f=3050:t=o:w=1:g=2.2,'
              'acompressor=threshold=0.083:ratio=3:attack=4:release=75:makeup=1.75')
    x = (pcm * (28000 / np.max(np.abs(pcm)))).astype('<i2')
    y = subprocess.check_output(ff + ['-af', filt, '-f', 's16le', '-'], input=x.tobytes())
    out = np.frombuffer(y, dtype='<i2').astype(float)
    out *= min(24500 / np.max(abs(out)), 4000 / np.sqrt(np.mean(out**2)))
    n = round(seconds * rate)
    if len(out) > n - 240:
        raise ValueError((phrase, 'Ende zu knapp', n, len(out)))
    print(phrase, 'Tempo', round(tempo,2), 'Länge', round(len(out)/rate,3), 's', flush=True)
    return np.pad(out.astype('<i2'), (0, n - len(out)))


for name, (text, cuts) in banks.items():
    if args.bank and name not in args.bank:
        continue
    phrases = text.split('|')
    assert len(phrases)+1 == len(cuts)
    combined = np.concatenate([announce(p, b-a) for p, a, b in zip(phrases, cuts, cuts[1:])])
    with wave.open(str(args.output/(name+'.wav')), 'wb') as wav:
        wav.setparams((1, 2, rate, 0, 'NONE', ''))
        wav.writeframes(combined.tobytes())
    subprocess.run(ff + ['-c:a', 'libmp3lame', '-b:a', '128k', str(args.output/(name+'.mp3'))],
                   input=combined.tobytes(), check=True)
