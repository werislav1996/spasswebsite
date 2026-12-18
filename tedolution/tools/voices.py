"""Sprachbank für die deutschen Funktexte aus radio.js erzeugen. Keine Laufzeitabhängigkeit."""
from pathlib import Path
from argparse import ArgumentParser
import json
import subprocess
import unicodedata
import numpy as np
import lameenc
from piper_tts import PiperVoice, SynthesisConfig

root=Path(__file__).resolve().parents[1]
args=ArgumentParser()
args.add_argument("emotional",type=Path,help="de_DE-thorsten_emotional-medium.onnx")
args.add_argument("mls",type=Path,help="de_DE-mls-medium.onnx")
cfg=args.parse_args()
raw=subprocess.check_output(["node","--input-type=module","-e",
    "import {lines} from './radio.js';console.log(JSON.stringify(Object.values(lines).flat()))"],cwd=root)
lines=json.loads(raw.decode('utf8'))
assert len(lines)==len(set(lines))

# Sprechgeschwindigkeit und Abspieltonhöhe der Rollen.
# Je eine eigene Sprecherkennung pro Rolle, Ted mit variabler Betonung.
profiles={"Ted":(4,.94,.93),"Martin":(3,.69,1.01),"Malachor":(6,.73,.95),
          "Garnison":(23,.68,1.0),"Lara":(10,.82,1.0),"Diana":(19,.71,.99)}
def pauses(x,rate):
    # Kürze nur längere Stille innerhalb der Aufnahme. Lass Satzenden atmen.
    block=rate//100
    active=np.flatnonzero(np.max(np.abs(x[:len(x)//block*block].reshape(-1,block)),axis=1)>.012)
    if not len(active):return x
    keep=np.ones(len(x),dtype=bool)
    for i,j in zip(active[:-1],active[1:]):
        if j-i>29:keep[(i+13)*block:(j-13)*block]=False
    return x[keep]
bank=bytearray()
index={}
for commander,model in [(True,cfg.emotional),(False,cfg.mls)]:
    voice=PiperVoice.load(model)
    if 'ç' in voice.config.phoneme_id_map and '\u0327' not in voice.config.phoneme_id_map:
        original=voice.phonemize
        voice.phonemize=lambda text:[list(unicodedata.normalize('NFC',''.join(part))) for part in original(text)]
    for line in lines:
        actor,text=line.split('|',1)
        if commander!=(actor=='Ted'):
            continue
        person,speed,pitch=profiles[actor]
        if commander and (text.endswith('!') or 'Feuer.' in text or 'Sperrfeuer' in text):person=1
        # Standarddeutsche Lautung, Schweizer Rechtschreibung im Untertitel beibehalten.
        spoken=text.replace('Strasse','Straße').replace('schliesse','schließe').replace('schiessen','schießen').replace('Stoss','Stoß').replace('heiss','heiß').replace('draussen','draußen').replace('äussere','äußere')
        chunks=list(voice.synthesize(spoken,SynthesisConfig(speaker_id=person,length_scale=speed,noise_scale=.46 if commander else .333,noise_w_scale=.30)))
        x=np.concatenate([c.audio_float_array for c in chunks])
        rate=chunks[0].sample_rate
        active=np.flatnonzero(np.abs(x)>.011)
        assert len(active)>1000,line
        x=x[max(0,active[0]-int(rate*.055)):active[-1]+int(rate*.14)]
        x=pauses(x,rate)
        # Drop long, low-level tails produced by the multi-speaker model.
        block=rate//100
        energy=np.sqrt(np.mean(x[:len(x)//block*block].reshape(-1,block)**2,axis=1))
        audible=np.flatnonzero(energy>np.percentile(energy,92)*.062)
        if audible.size:
            x=x[max(0,(audible[0]-10)*block):(audible[-1]+15)*block]
        x=np.interp(np.arange(0,len(x),pitch*rate/22050),np.arange(len(x)),x)
        # Entferne Gleichanteile, komprimiere Sprache sanft, erhöhter Präsenzbereich.
        x-=np.convolve(x,np.ones(179)/179,mode='same')
        x+=.18*(x-np.convolve(x,np.ones(11)/11,mode='same'))
        x=np.tanh(x*.204/max(.009,np.std(x)))
        if actor=='Malachor':
            x*=.91+.09*np.cos(np.arange(len(x))*2*np.pi*39/22050)
        x*=min(.88/np.abs(x).max(),.16/np.std(x))
        fade=np.linspace(0,1,145)
        x[:145]*=fade;x[-145:]*=fade[::-1]
        enc=lameenc.Encoder();enc.set_channels(1);enc.set_in_sample_rate(22050)
        enc.set_bit_rate(80);enc.set_quality(2);enc.silence()
        clip=enc.encode((x*32767).astype('<i2').tobytes())+enc.flush()
        assert len(clip)>2300
        index[line]=[len(bank),len(clip),round(len(x)/22050+.12,3)]
        bank.extend(clip)
        if len(index)%10==0:print(len(index),len(bank),flush=True)
assert set(lines)==set(index)
(root/'radio.bin').write_bytes(bank)
(root/'voice-index.js').write_text('// Automatisch erzeugt mit tools/voices.py\nexport const voices='+json.dumps(index,ensure_ascii=False,indent=1)+';\n',encoding='utf8')
print(len(lines),len(bank),round(sum(v[2] for v in index.values()),2))
