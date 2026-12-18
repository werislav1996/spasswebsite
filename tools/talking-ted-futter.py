"""Futtergeräusche für Talking Ted. Mit NumPy und FFmpeg lokal aus den CC0-Schnitten bauen.

Ein Aufruf erzeugt die 22 kurzen MP3s in audio/ und eine Hörprobe in previews/.
"""
import argparse
from pathlib import Path
import subprocess
import numpy as np

GAME = Path(__file__).resolve().parents[1] / 'talking-ted'
RATE = 24000


def main(ffmpeg):
    rng = np.random.default_rng(1862)
    rand = rng.uniform

    def sound(duration):
        return np.zeros(round(duration * RATE))

    def read(name):
        audio = subprocess.check_output([ffmpeg, '-v', 'error', '-i', str(GAME/'audio'/(name+'.mp3')),
                                         '-ar', str(RATE), '-ac', '1', '-f', 'f32le', 'pipe:1'])
        return np.frombuffer(audio, dtype='<f4')

    def encode(file, data):
        subprocess.run([ffmpeg, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1',
                        '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '96k', str(file)],
                       input=data.astype('<f4').tobytes(), check=True)

    def add(track, start, piece, level):
        i = round(start * RATE)
        n = min(len(piece), len(track) - i)
        if n > 0:
            track[i:i+n] += level * piece[:n]

    source = {key: read(key) for key in ['paper','wood','wood2','crunch','bite1','bite2','bite3',
                                        'blob0','blob1','drop0','drop1','drop2']}

    def cut(key, start, duration, speed=1, low=160, high=7400):
        x = source[key]
        index = np.arange(round(RATE*duration)) * speed + RATE*start
        y = np.interp(index, np.arange(len(x)), x, right=0)
        f = np.fft.rfftfreq(len(y), 1/RATE)
        y = np.fft.irfft(np.fft.rfft(y) * (1-np.exp(-(f/low)**2)) * np.exp(-(f/high)**4), n=len(y))
        t = np.arange(len(y))/RATE
        y *= np.clip(t/.004, 0, 1) * np.clip((duration-t)/min(.024, duration*.28), 0, 1)
        return y / max(.02, np.std(y))

    def save(name, y, rms=.092):
        y *= min(rms / max(1e-8, np.std(y)), .78 / max(abs(y)))
        assert np.isfinite(y).all() and np.std(y) > .035, name
        encode(GAME/'audio'/(name+'.mp3'), y)

    for i in range(2):
        # Reibung am Karton, danach kleine Stösse innerhalb der geschlossenen Box.
        box = sound(.43)
        add(box,.008,cut('paper',.042,.22,.87+i*.17,360,4600),.54)
        for offset in (.04,.21):
            for _ in range(9):
                add(box,offset+rand(0,.085),cut('wood',.032,.052,rand(1.1,2.3),530,5800),rand(.08,.34))
        save(f'box{i}',box)
        # Jede Krokette erzeugt ein eigenes Anschlaggeräusch mit kurzem Keramiknachklang.
        kibble = sound(.74)
        for onset in sorted(rng.triangular(.005,.24,.62,43)):
            t = np.arange(round(.068*RATE))/RATE
            freq = rand(1650,2900)
            ping = np.sin(2*np.pi*t*freq)*np.exp(-t*rand(70,155))
            ping += .36*np.sin(2*np.pi*t*4190)*np.exp(-t*128)
            impact = cut('wood2' if rng.random()>.5 else 'wood',.035,.068,rand(1.45,2.65),650,6700)
            add(kibble,onset,impact+ping*1.25,rand(.17,.72))
            if rng.random() < .45:
                add(kibble,onset+rand(.02,.07),impact,.1)
        save(f'kibble{i}',kibble,.108)
        packet = sound(.31)
        add(packet,.005,cut('paper',.057,.175,1.35+i*.09,700,7500),.77)
        add(packet,.135,cut('paper',.081,.16,1.25,500,6100),.45)
        save(f'foil{i}',packet)
        rip = sound(.23)
        add(rip,.002,cut('paper',.133,.126,1.34-i*.12,820),.85)
        add(rip,.068,cut('crunch',.31,.15,1.43,1050),.73)
        save(f'rip{i}',rip)
        wet = sound(.69)
        for t in (0,.23,.45):
            add(wet,t,cut('paper',rand(.07,.155),.14,rand(.84,1.18),410,4800),.16)
            add(wet,t+.012,cut('blob1',.054,.13,rand(.78,1.03),125,2300),.74)
            add(wet,t+.042,cut('bite3',.035,.18,rand(.76,1),270,3000),.4)
        save(f'wet{i}',wet)
        lick = sound(.215)
        add(lick,.0,cut('bite1',.265,.192,.99+i*.13,310,4950),.67)
        add(lick,.09,cut('blob0',.1,.11,1.31+i*.16,350,4000),.22)
        save(f'lick{i}',lick)

    for i in range(3):
        save(f'crisp{i}',cut('crunch',[.023,.249,.365][i],.235,1.24+i*.07,300,7200))
        chew = sound(.236)
        add(chew,0,cut(f'bite{i+1}',.035,.224,1.03+i*.11,165,5100),.73)
        add(chew,.075,cut('blob0',.113,.105,rand(.98,1.4),260,2950),.24)
        save(f'chew{i}',chew)
    for i in range(4):
        # Wenige Millisekunden Wasserkontakt und ein leiser, feuchter Zungenlaut pro Schlag.
        lap = sound(.165)
        add(lap,0,cut('bite1',.09,.126,rand(1.05,1.3),360,3750),.65)
        add(lap,.021,cut(f'drop{i%3}',[.105,.15,.07,.137][i],.054,rand(1.1,1.52),590,4400),.28)
        add(lap,.052,cut('blob0',.104,.104,rand(1.24,1.62),280,3900),.36)
        save(f'lap{i}',lap,.081)

    # Kurzer Zusammenschnitt der drei Abläufe ohne Sprache oder Hintergrundmusik.
    demo = sound(10.3)
    for name,at,gain in [('box0',.05,.42),('kibble0',.64,.55),('crisp0',1.98,.52),
                         ('crisp1',2.32,.47),('lick0',2.97,.3),('foil0',3.52,.38),
                         ('rip1',3.9,.41),('wet1',4.33,.48),('chew1',5.37,.47),
                         ('chew0',5.99,.45),('chew2',6.61,.49),('lick1',7.07,.32)]:
        add(demo,at,read(name),gain)
    for i in range(7):
        add(demo,7.47+i*2*np.pi/17,read(f'lap{i%4}'),.36)
    add(demo,10,read('lick1'),.29)
    encode(GAME/'previews'/'futter.mp3',demo*.8/max(abs(demo)))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ffmpeg', default='ffmpeg')
    main(parser.parse_args().ffmpeg)
