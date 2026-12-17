"""Lokale E2-Vorproduktion. Keine Downloads. Schreibt nur neue WAVs.

Beispiel mit dem ausgepackten Originalpaket
  python tools/talking-ted-audio-produce.py Talking-Ted --model qmodel --reference ref.flac --limit 7
Aufnahmen erst nach Prüfung mit talking-ted-audio.py in die Website übernehmen.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re

os.environ.update(HF_HUB_OFFLINE='1', HF_HUB_DISABLE_TELEMETRY='1', DO_NOT_TRACK='1',
                  TRANSFORMERS_OFFLINE='1', GRADIO_ANALYTICS_ENABLED='False', TOKENIZERS_PARALLELISM='false')
os.environ.setdefault('PYTORCH_CUDA_ALLOC_CONF',
                      'garbage_collection_threshold:0.78,max_split_size_mb:64,roundup_power2_divisions:4')

REFERENCE = '9e1b9440d2894db533c18fdf2e4200d4396aeb28f9a1dadf41e65a3bb12944c1'
WEIGHTS = {
    'model.safetensors': '180b3b10eb1c9f1b4db7806d5475bae3071c0243c299d49926bab1da3b6946f6',
    'speech_tokenizer/model.safetensors': '836b7b357f5ea43e889936a3709af68dfe3751881acefe4ecf0dbd30ba571258',
}


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(2**20), b''):
            h.update(chunk)
    return h.hexdigest()


def priority(job):
    _, line = job
    group, number = line['id'].split('_')
    phone = group in ('ja', 'nein', 'telefon', 'anruf', 'auflegen')
    tier = (0 if int(number) <= 6 else 1) if phone else (2 if int(number) <= 3 else 3)
    return tier, len(line['text'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('--model', type=Path, required=True)
    parser.add_argument('--reference', type=Path, required=True)
    parser.add_argument('--limit', type=int, default=1)
    parser.add_argument('--batch', type=int, choices=range(1, 9), default=7)
    parser.add_argument('--seed-offset', type=int, default=0)
    parser.add_argument('--only', nargs='+', default=[])
    parser.add_argument('--cpu', action='store_true')
    args = parser.parse_args()
    groups = json.loads((args.source/'sprueche.json').read_text(encoding='utf-8'))
    cfg = json.loads((args.source/'Ted-E2.json').read_text(encoding='utf-8'))
    dest = args.source/'audio'
    jobs = []
    for n, line in enumerate(line for g in groups for line in g['lines']):
        key = line['id']
        if not re.fullmatch('[a-z]+_[0-9]{2}', key):
            raise ValueError(key)
        if (not args.only or key in args.only) and not (dest/(key+'.wav')).exists():
            jobs.append((n, line))
    jobs = sorted(jobs, key=priority)[:max(0, args.limit)]
    if not jobs:
        return
    if digest(args.reference) != REFERENCE or cfg['reference_sha256'] != REFERENCE:
        raise ValueError('Falsche E2-Referenz')
    for name, expected in WEIGHTS.items():
        if digest(args.model/name) != expected:
            raise ValueError('Unerwarteter Modellstand in '+name)
    import numpy as np
    from qwen_tts import Qwen3TTSModel
    import soundfile as sf
    import torch
    dest.mkdir(exist_ok=True)
    torch.set_num_threads(3)
    if not args.cpu:
        torch.cuda.set_per_process_memory_fraction(.83)
    model = Qwen3TTSModel.from_pretrained(str(args.model.resolve()),
                                         device_map='cpu' if args.cpu else 'cuda:0',
                                         dtype=torch.bfloat16, attn_implementation='sdpa')
    x, rate = sf.read(args.reference, dtype='float32')
    ref = model.create_voice_clone_prompt(ref_audio=(x, rate), ref_text=cfg['ref_text'])
    for i in range(0, len(jobs), args.batch):
        chunk = jobs[i:i+args.batch]
        texts = [line['text'] for _, line in chunk]
        seed = 8200 + chunk[0][0] + args.seed_offset
        torch.manual_seed(seed)
        with torch.inference_mode():
            wavs, s = model.generate_voice_clone(
                text=texts, language=['German']*len(chunk), voice_clone_prompt=ref*len(chunk),
                max_new_tokens=min(140, 38+max(map(len, texts))), temperature=.8,
                top_k=40, non_streaming_mode=True)
        for (_, line), w in zip(chunk, wavs):
            f = dest/(line['id']+'.wav')
            if not len(w) or len(w)/s > 11 or max(abs(w)) < .008 or not np.all(np.isfinite(w)):
                print('Prüfen, ausgelassen', line['id'])
                continue
            if np.abs(w).max() > .95:
                w = w*(.95/np.abs(w).max())
            with f.open('xb') as out:
                sf.write(out, w, s, format='WAV', subtype='PCM_16')
            print(f, len(w)/s, 'Seed', seed, flush=True)
        del wavs
        if not args.cpu:
            torch.cuda.empty_cache()


if __name__ == '__main__':
    main()
