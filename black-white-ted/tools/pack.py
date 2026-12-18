"""Lokale WAV-Sprachclips nach Ereignis bündeln. Benötigt lameenc."""
from pathlib import Path
import sys
import wave
import json
from base64 import b64encode
import lameenc

folder = Path(sys.argv[1])
out = Path(__file__).resolve().parents[1] / 'audio' / 'voice'
out.mkdir(exist_ok=True)
groups = {}
rows = json.loads((folder/'lines.json').read_text(encoding='utf8'))
for i,row in enumerate(rows):
    with wave.open(str(folder/f'{i}.wav')) as clip:
        assert clip.getnchannels()==1 and clip.getsampwidth()==2
        rate = clip.getframerate()
        pcm = clip.readframes(clip.getnframes())
    assert len(pcm) > rate//2
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(40)
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_quality(3)
    sound = encoder.encode(pcm) + encoder.flush()
    group = groups.setdefault(row['category'], {})
    key = str(row['speaker'])+row['text']
    assert key not in group
    group[key] = b64encode(sound).decode('ascii')
for group, entries in groups.items():
    (out/f'{group}.json').write_text(json.dumps(entries, separators=(',',':'), ensure_ascii=False),encoding='utf8')
print(len(rows),'Clips,',len(groups),'Pakete,',sum(p.stat().st_size for p in out.glob('*.json')),'Bytes')
