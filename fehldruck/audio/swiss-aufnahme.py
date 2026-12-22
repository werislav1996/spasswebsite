"""Lokale Studiomitschnitte für SWISSMAN. Siehe TON.md für Piper und Modelllizenz."""
from pathlib import Path
import argparse,json,wave,subprocess
import numpy as np
from piper_tts import PiperVoice,SynthesisConfig

takes=[
 ('swissNachricht','Die Regierung hat die Kapitulation erklärt. Die Übergabe erfolgt morgen in Bern.',1.03,.98),
 ('swissFehler','Die Regierung hat die Kapitulation erklärt. Die Übergabe erfolgt ...',1.03,.98),
 ('swissRegie','Noch einmal!',.86,1.14),
 ('swissBeweis','Der Film aus der Villa war gestellt. Sie hören jetzt das ungeschnittene Original.',.948,1.03),
 ('swissPresse','Die erste Ausgabe ist unterwegs. Die Presse läuft wieder.',1.01,1.042),
 ('swissTuer','Redaktion. Dritter Stock. Bei der nächsten Tür.',.904,.91),
 ('swissKloten','Terminal Nord. Die Gepäckausgabe ist geschlossen.',1.055,1.11),
 ('swissSet','Die Bühne steht. Die Kamera muss noch nach links.',.92,1.14)
]
cfg=argparse.ArgumentParser()
cfg.add_argument('thorsten',type=Path,help='Lokales de_DE-thorsten-high.onnx samt JSON')
cfg.add_argument('--ergaenzen',action='store_true',help='Die acht vorhandenen Studioaufnahmen unverändert übernehmen')
args=cfg.parse_args()
voice=PiperVoice.load(args.thorsten)
target=Path(__file__).with_suffix('.wav')
rate=16000
table={}
funk=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import {platzfunk} from './platzfunk.js';console.log(JSON.stringify(platzfunk))"],cwd=target.parent))
archiv={}
if args.ergaenzen:
    old=json.loads(target.with_suffix('.js').read_text('utf-8').split('export const aufnahme=')[1])
    with wave.open(str(target),'rb') as src:
        assert src.getparams()[:3]==(1,2,rate)
        for name,(at,count) in old.items():
            src.setpos(at)
            archiv[name]=src.readframes(count)
            assert len(archiv[name])==2*count
takes += [('Flugplatz/'+t,t,.94,1.058) for t in funk.values()]
with wave.open(str(target),'wb') as out:
    out.setparams((1,2,rate,0,'NONE','NONE'))
    for name,text,pace,tone in takes:
        if name in archiv:
            table[name]=[out.getnframes(),len(archiv[name])//2]
            out.writeframes(archiv[name])
            continue
        samples=list(voice.synthesize(text,SynthesisConfig(length_scale=pace,noise_scale=.46,noise_w_scale=.38)))
        x=np.concatenate([q.audio_float_array for q in samples])
        active=np.flatnonzero(np.abs(x)>.012)
        src=samples[0].sample_rate
        x=x[max(0,active[0]-int(src*.06)):active[-1]+int(src*.12)]
        y=np.interp(np.arange(0,len(x),src*tone/rate),np.arange(len(x)),x)
        # Schmaler Fernsehlautsprecher, Reflexion am Studiopult.
        freq=np.fft.rfftfreq(len(y),1/rate)
        band=1/((1+(235/(freq+.01))**4)*(1+(freq/4560)**8))
        y=np.fft.irfft(np.fft.rfft(y)*band,n=len(y))
        y[367:]+=.116*y[:-367]
        y=np.tanh(.203*y/max(.001,y.std()))*np.minimum(1,np.arange(len(y))/84)*np.minimum(1,np.arange(len(y))[::-1]/360)
        table[name]=[out.getnframes(),len(y)]
        out.writeframes((y*29789).astype('<i2').tobytes())
target.with_suffix('.js').write_text('// Erzeugt von swiss-aufnahme.py · Mono 16 kHz\nexport const aufnahme='+json.dumps(table,ensure_ascii=False,indent=1)+'\n','utf-8',newline='\n')
