"""Lokale Sprachbank erzeugen. Siehe left-4-ted/STIMMEN.md für Quellen und Aufruf."""
from pathlib import Path
import argparse
import audioop
import base64
import json
import wave
import unicodedata

import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('models', type=Path, help='Ordner mit den lokalen ONNX-Dateien und ihren Konfigurationen')
parser.add_argument('--wav', type=Path, help='Optionale Hörproben ausserhalb der Website')
args=parser.parse_args()
if args.wav:
    args.wav.mkdir(exist_ok=True,parents=True)

# Kurze Rufe lassen auch im Gefecht Platz für andere Signale.
lines={
    'springer':'Achtung, ein Springer!', 'faenger':'Da ist ein Fänger!', 'blaeh':'Vorsicht, ein Aufgeblähter!',
    'koloss':'Ein Koloss! In Deckung!', 'trauernde':'Leise, da ist eine Trauernde!',
    'grab':'Holt ihn runter!', 'help':'Helft mir hoch!', 'fallen':'Wir haben jemanden verloren!',
    'alarm':'Alarm, sucht Deckung!', 'marked':'Das lockt sie alle an!',
    'revived':'Bin wieder auf den Beinen!', 'rescue':'Schön, dass du wieder da bist!',
    'defend':'Sichert den Zugang!', 'move':'Der Weg ist frei!',
    'defend0':'Haltet die Gleise!', 'defend1':'Haltet das Dach!', 'defend2':'Haltet die Halle!',
    'action0':'An die Weiche rechts!', 'action1':'Sichert den Landeplatz!', 'action2':'Wir müssen die Bremse lösen!',
    'brake':'Weiter, die Hälfte ist geschafft!', 'approach0':'Die Lok fährt ein!',
    'approach1':'Der Hubschrauber landet!', 'approach2':'Die Gondel kommt gleich!',
    'boarding':'Zusammen einsteigen!', 'depart':'Alle sind drin! Los!'
}
voices=[
    ('Martin','thorsten-high',1.01,.96),
    ('Diana','kerstin-low',1.04,.945),
    ('Lara','kerstin-low',1.03,1.085)
]
# Die Lesarten, Tonlagen und Distanzen zum Funkmikrofon unterscheiden sich.
takes=[
    {'grab':'Runter mit dem Ding!', 'help':'Helft mir auf!', 'move':'Weiter, der Weg ist frei!'},
    {'springer':'Ein Springer kommt auf uns zu!', 'faenger':'Vorsicht vor dem Fänger!',
     'koloss':'Da ist der Koloss!', 'blaeh':'Ich sehe einen Aufgeblähten!',
     'grab':'Ich komm nicht los!', 'help':'Ich brauch Hilfe!', 'revived':'Danke! Ich kann wieder laufen!',
     'alarm':'Alarm, geht in Deckung!', 'depart':'Alle drin! Wir können los!'},
    {'springer':'Da kommt ein Springer!', 'faenger':'Vorsicht, ein Fänger!',
     'koloss':'In Deckung, ein Koloss!', 'blaeh':'Ein Aufgeblähter, haltet Abstand!',
     'grab':'Befreit mich!', 'help':'Helft mir hoch!', 'move':'Freie Bahn!',
     'revived':'Alles gut, weiter!', 'boarding':'Los, alle einsteigen!', 'depart':'Wir sind alle drin! Los!'}
]
def prepare(voice, text, tempo, pitch):
    settings=SynthesisConfig(length_scale=tempo,noise_scale=.53,noise_w_scale=.47)
    chunks=list(voice.synthesize(text,settings))
    x=np.concatenate([c.audio_float_array for c in chunks])
    rate=chunks[0].sample_rate
    # Pausen zwischen Sätzen und am Wortanfang erhalten. Langes Auslaufen kürzen.
    active=np.flatnonzero(abs(x)>.013)
    assert active.size, text
    x=x[max(0,active[0]-int(rate*.04)):active[-1]+int(rate*.075)]
    x=np.interp(np.arange(0,len(x),pitch*rate/16000),np.arange(len(x)),x)
    # Hochpass gegen tieffrequente Störungen, dann sanfte Sättigung.
    x=x-np.convolve(x,np.ones(111)/111,mode='same')
    # Vor allem Zischlaute und das Ende von Konsonanten am Funk erhalten.
    x=x+.26*(x-np.convolve(x,np.ones(7)/7,mode='same'))
    x=np.tanh(x*.18/max(.01,np.std(x)))
    x*=min(.84/abs(x).max(),.14/np.std(x))
    fade=np.linspace(0,1,144)
    x[:144]*=fade
    x[-144:]*=fade[::-1]
    return np.asarray(x[:len(x)//2*2]*32767,dtype='<i2').tobytes()

bank=[]
for i,(name,model,tempo,pitch) in enumerate(voices):
    voice=PiperVoice.load(args.models/('de_DE-'+model+'.onnx'))
    # Das ältere Kerstin-Alphabet erwartet das vorgefertigte Zeichen ç.
    if 'ç' in voice.config.phoneme_id_map and '\u0327' not in voice.config.phoneme_id_map:
        original=voice.phonemize
        voice.phonemize=lambda s: [list(unicodedata.normalize('NFC',''.join(a))) for a in original(s)]
    clips={}
    for key,text in {**lines,**takes[i]}.items():
        pace=1.06 if i and key in {'springer','faenger','koloss','blaeh'} else tempo
        raw=prepare(voice,text,pace,pitch)
        encoded,_=audioop.lin2adpcm(raw,2,None)
        clips[key]=[text,base64.b64encode(encoded).decode('ascii')]
        if args.wav:
            with wave.open(str(args.wav/(name+'-'+key+'.wav')),'wb') as f:
                f.setparams((1,2,16000,0,'NONE',''))
                f.writeframes(audioop.adpcm2lin(encoded,2,None)[0])
    bank.append(clips)
    print(name,len(clips),flush=True)
out=ROOT/'left-4-ted'/'voices.js'
out.write_text("// Erzeugt mit tools/left-4-ted-speech.py · IMA ADPCM, 16 kHz, mono\nL4.clips="+
               json.dumps(bank,ensure_ascii=False,indent=1)+";\n",encoding='utf8')
