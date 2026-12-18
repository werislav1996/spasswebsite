"""Erzeugt die lokale Vertonung. Eingaben siehe README. Keine Netzaufrufe."""
from pathlib import Path
from piper_tts import PiperVoice,SynthesisConfig
from piper_tts.config import PiperConfig
import onnxruntime as ort
import numpy as np
import json, sys, wave, time

folder=Path(sys.argv[1])
rows=json.loads((folder/'lines.json').read_text(encoding='utf-8'))
def voice(key):
    path=folder/(key+'.onnx')
    conf=json.loads(path.with_suffix('.onnx.json').read_text(encoding='utf-8'))
    opt=ort.SessionOptions()
    opt.intra_op_num_threads=3
    opt.inter_op_num_threads=1
    return PiperVoice(session=ort.InferenceSession(str(path),sess_options=opt,providers=['CPUExecutionProvider']),config=PiperConfig.from_dict(conf))

if __name__=='__main__':
    actors=voice('emotion'),voice('thorsten')
    start=time.monotonic()
    for i,row in enumerate(rows):
        if len(sys.argv)>2 and i>=int(sys.argv[2]):break
        file=folder/f'{i}.wav'
        if file.exists():continue
        role=row['speaker']
        stage=row['category']
        choice=(row['i']*3+i)%7
        urgent=stage in ('high','special','trap','chainTrap','bossWin','finisher','airchain')
        if not role:
            # Sportreporter. Je nach Situation überrascht, belustigt oder ernst.
            mood=4 if stage in ('low','loss','lost') else 6 if urgent or choice<3 else 0
            config=SynthesisConfig(speaker_id=mood,length_scale=(.91 if urgent else .95)+.009*(choice-3),noise_scale=.52,noise_w_scale=.42)
            pitch=1.045
        else:
            config=SynthesisConfig(length_scale=.933+.012*(choice-3),noise_scale=.49,noise_w_scale=.32)
            pitch=.931
        text=row['text'].replace('3000','dreitausend').replace('K. o.','K.O.').replace('CEO','C E O')
        parts=[c.audio_float_array for c in actors[role].synthesize(text,syn_config=config)]
        samples=np.concatenate(parts)
        begin,end=np.flatnonzero(np.abs(samples)>.008)[[0,-1]]
        samples=samples[max(0,begin-950):end+2800]
        samples=np.interp(np.arange(0,len(samples),pitch),np.arange(len(samples)),samples)
        samples=np.tanh(samples*1.42)*.95
        with wave.open(str(file),'wb') as w:
            w.setparams((1,2,22050,0,'NONE','not compressed'))
            w.writeframes(np.rint(samples*32767).astype('<i2').tobytes())
        if i%50==0:print(i,len(rows),round(time.monotonic()-start,1),flush=True)
