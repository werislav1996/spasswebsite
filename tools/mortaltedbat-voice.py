"""Sprachproduktion für Mortal Tedbat, getrennt vom Start des Spiels.

python tools/mortaltedbat-voice.py --kokoro MODELLE --piper de_DE-thorsten-high.onnx --output AUSGABE
--kokoro und --piper können auch einzeln verwendet werden. FFmpeg ist auf dem
Suchpfad oder über --ffmpeg verfügbar. Abhängigkeiten nur für die Produktion:
NumPy 2.2, kokoro-onnx 0.6.1 mit Kokoro v1.0, piper-tts 1.9.2 mit Thorsten high.
onyx.json ersetzt ANNOUNCER_CLIPS.en, jokes.json ergänzt ANNOUNCER_CLIPS.de.
Mit --wav entstehen die tatsächlich dekodierten Signale für die Hörkontrolle.
"""
import argparse
import base64
import json
from pathlib import Path
import subprocess
import wave

import numpy as np

RATE = 22050
ENGLISH = {
    'round1': 'Round one!', 'round2': 'Round two!', 'round3': 'Final round!',
    'fight': 'Fight!', 'training': 'Training!',
    'finishHim': 'Finish him!', 'finishHer': 'Finish her!', 'finishThem': 'Finish them!',
    'knockout': 'Knockout!', 'perfect': 'Flawless victory!', 'continueRun': 'Continue?',
    'gameOver': 'Game over!', 'martinWin': 'Martin wins!', 'dianaWin': 'Diana wins!',
    'laraWin': 'Lara wins!', 'tedWin': 'Ted wins!', 'duoWin': 'Diana and Lara win!',
    'time': "Time’s up!", 'draw': 'Draw!', 'phase': 'Phase two!',
    'showdown': 'Final battle!', 'rival': 'Rival match!', 'tedbality': 'Tedbality!',
    'friendship': 'Friendship!', 'counter': 'Counter!', 'brutal': 'Brutal!',
    'unstoppable': 'Unstoppable!', 'comeback': 'Comeback!',
}
# Die Worttrennung und das Komma steuern nur die Aussprache. Die Anzeige
# lautet «Sie sind noch stummgeschaltet.» bzw. «Versand erfolgreich.».
JOKES = {
    'martinJoke': 'Feierabend.',
    'dianaJoke': 'Sie sind noch stumm geschaltet!',
    'laraJoke': 'Die Falle funktioniert.',
    'tedJoke': 'Versand, erfolgreich!',
}
# Name, Vokallänge und Akzent aus der ausgewählten Hörprobe A.
IPA = {
    'fight': 'fˈaɪtt!',
    'tedbality': 'tˈɛd, bˈælɪti!',
    'laraWin': 'lˈɑːɹə wˈɪnz!',
    'duoWin': 'daɪˈænə ænd lˈɑːɹə wˈɪn!',
}
POWER = {
    'martinWin': 'mˈɑːɹtɪn, wˈɪnz!',
    'dianaWin': 'daɪˈænə, wˈɪnz!',
    'laraWin': 'lˈɑːɹə, wˈɪnz!',
    'tedWin': 'tˈɛd, wˈɪnz!',
    'tedbality': 'tˈɛd, bˈælɪti!!',
}


def filter_pcm(ffmpeg, x, rate, filters, output_rate):
    args = [ffmpeg, '-v', 'error', '-nostdin', '-f', 'f32le', '-ar', str(rate), '-ac', '1',
            '-i', 'pipe:0', '-af', filters, '-ar', str(output_rate), '-f', 'f32le', 'pipe:1']
    data = subprocess.check_output(args, input=x.astype('<f4').tobytes())
    return np.frombuffer(data, dtype='<f4').copy()


def trim(x, threshold=.003):
    active = np.flatnonzero(abs(x) > threshold)
    if not active.size:
        raise ValueError('Leere Aufnahme')
    return x[max(0, active[0]-400):active[-1]+1900]


def onyx(args):
    from kokoro_onnx import Kokoro
    speaker = Kokoro(str(args.kokoro/'kokoro-v1.0.onnx'), str(args.kokoro/'voices-v1.0.bin'))
    for key in [*ENGLISH, *(k+'Power' for k in POWER)]:
        name = key.removesuffix('Power')
        emphatic = key != name
        phonemes = POWER[name] if emphatic else IPA.get(name)
        speed = {'fight': .93, 'tedbality': .96}.get(name, 1.03)
        if emphatic:
            speed = .91 if name == 'tedbality' else 1.0
        x, rate = speaker.create(phonemes or ENGLISH[name], voice='am_onyx', speed=speed,
                                 lang='en-us', is_phonemes=bool(phonemes))
        if rate != 24000:
            raise ValueError(f'Kokoro mit unerwarteter Abtastrate {rate}')
        x = trim(x, .002 if name == 'fight' else .003)
        x *= .855/np.max(abs(x))
        # Beide Tonhöhenstufen und das einfache Echo der Onyx-Hörprobe.
        y = filter_pcm(args.ffmpeg, x, rate,
                       'highpass=f=67,asetrate=22272,aresample=24000,'
                       'equalizer=f=164:t=o:w=1:g=2.4,equalizer=f=3050:t=o:w=1:g=2.2,'
                       'acompressor=threshold=0.083:ratio=3:attack=4:release=75:makeup=1.75,'
                       'asetrate=23280,aresample=24000', rate)
        # Die Sprachgeschwindigkeit bei kurzen Zeitfenstern anpassen. Keine Silben abschneiden.
        limit = {'round1': 1.02, 'round2': 1.02, 'round3': 1.02, 'fight': .89,
                 'perfect': 1.445, 'duoWin': 1.390, 'dianaWin': 1.390, 'draw': .98}.get(name, 1.34 if name.endswith('Win') else 1.48)
        if len(y) > rate*(limit-.088):
            tempo = len(y) / (rate*(limit-.12))
            y = filter_pcm(args.ffmpeg, y, rate, f'atempo={tempo:.5f}', rate)
        delay = round(rate*.088)
        y = np.pad(y, (0, delay)) + .24*np.pad(y, (delay, 0))
        yield key, filter_pcm(args.ffmpeg, y, rate, 'aresample=22050', RATE)


def german(args):
    from piper_tts import PiperVoice, SynthesisConfig
    import onnxruntime
    onnxruntime.set_seed(91)
    voice = PiperVoice.load(str(args.piper))
    config = SynthesisConfig(length_scale=1.14, noise_scale=.48, noise_w_scale=.45)
    for key, line in JOKES.items():
        x = np.concatenate([chunk.audio_float_array for chunk in voice.synthesize(line, syn_config=config)])
        if voice.config.sample_rate != RATE:
            raise ValueError('Diese Mischung setzt die Abtastrate von Thorsten high (22050 Hz) voraus.')
        yield key, filter_pcm(args.ffmpeg, trim(x, .006), RATE,
                              'asetrate=21100,aresample=22050,atempo=1.01,highpass=f=63,'
                              'equalizer=f=140:t=q:w=1:g=3,equalizer=f=2600:t=q:w=1:g=3,'
                              'acompressor=threshold=0.1:ratio=3:attack=8:release=90,'
                              'aecho=0.85:0.92:71:0.13', RATE)


def write_bank(args, clips, filename):
    bank = {}
    for key, y in clips:
        y[:100] *= np.linspace(0, 1, 100)
        y[-160:] *= np.linspace(1, 0, 160)
        # Pegel des Sprachkanals aus der bisherigen HTML-Datei beibehalten.
        rms = .224 if key.endswith('Power') else .206
        y = .92*np.tanh(y*rms/(.92*np.sqrt(np.mean(y**2))))
        limit = 1.03 if key.startswith('round') else {'draw': 1, 'fight': .9}.get(key, 2.8)
        if not np.isfinite(y).all() or not .3 < len(y)/RATE < limit:
            raise ValueError(f'Ungültige Aufnahme für {key}')
        # Gegenstück zu TedbatAudio._callBuffer. Der Spitzenwert bleibt unter 0 dBFS.
        q = np.rint(np.sign(y)*np.log1p(255*abs(y))*127/np.log(256)).astype(np.int8)
        bank[key] = base64.b64encode(q.tobytes()).decode('ascii')
        z = np.sign(q)*np.expm1(abs(q.astype(float))*np.log(256)/127)/255
        if not .2 < np.max(abs(z)) < .99:
            raise ValueError(f'Ungültiger Spitzenwert für {key}')
        print(f'{key:20} {len(z)/RATE:.3f} s   Peak {np.max(abs(z)):.3f}   RMS {np.sqrt(np.mean(z*z)):.3f}',
              flush=True)
        if args.wav:
            with wave.open(str(args.output/(key+'.wav')), 'wb') as f:
                f.setparams((1, 2, RATE, 0, 'NONE', ''))
                f.writeframes((32767*z).astype('<i2').tobytes())
    (args.output/filename).write_text(json.dumps(bank, indent=2)+'\n', encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--kokoro', type=Path, help='Ordner mit kokoro-v1.0.onnx und voices-v1.0.bin')
    parser.add_argument('--piper', type=Path, help='Pfad zu de_DE-thorsten-high.onnx mit zugehöriger JSON-Datei')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--ffmpeg', default='ffmpeg')
    parser.add_argument('--wav', action='store_true')
    args = parser.parse_args()
    if not args.kokoro and not args.piper:
        parser.error('Mindestens ein Modell wird benötigt.')
    args.output.mkdir(parents=True, exist_ok=True)
    if args.kokoro:
        write_bank(args, onyx(args), 'onyx.json')
    if args.piper:
        write_bank(args, german(args), 'jokes.json')


if __name__ == '__main__':
    main()
