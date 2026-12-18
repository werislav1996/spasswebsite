"""Lokale VSCO-2-CE-Samples für TEDOLUTION schneiden und als MP3-Bank packen."""
from argparse import ArgumentParser
from pathlib import Path
import wave
import lameenc
import numpy as np

sources = {
    "horn": "Brass/F Horn/sus/MOHorn_sus_D2_v2_1.wav",
    "brass": "Brass/Tuba/stac/Tuba3_stac_A#0_v2_rr1_Sum.wav",
    "cello": "Strings/Cello Section/susvib/susvib_D2_v3_1.wav",
    "pulse": "Strings/Cello Section/spic/spic_A2_v2_RR1.wav",
    "violins": "Strings/Violin Section/susVib/VlnEns_susVib_D3_v2.wav",
    "viola": "Strings/Viola Section/trem/Violas_trem_D3_v2_rr1.wav",
    "organ": "Keys/Organ/Loud/Rode_Man3Open_13.wav",
    "roll": "Percussion/Timpani/Rolls/Timpani2_Roll_v3_rr1_Sum.wav",
    "timpani": "Percussion/Timpani/Timpani1_Hit_v3_rr1_Sum.wav",
    "bass": "VSCO 1 Percussion/drums/bass/bdrum3_fff_1.wav",
    "snare": "VSCO 1 Percussion/drums/snare/drum3_marching/snare3_f_1.wav",
    "crash": "VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_mp_loose.wav"
}

parser = ArgumentParser()
parser.add_argument("source", type=Path, help="Stamm des lokalen VSCO-2-CE-Verzeichnisses")
parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1])
args = parser.parse_args()


def encode(path):
    with wave.open(str(path)) as wav:
        if wav.getsampwidth() not in (2, 3) or wav.getnchannels() != 2 or wav.getframerate() != 44100:
            raise ValueError(f"Unerwartetes WAV-Format in {path}")
        pcm = wav.readframes(wav.getnframes())
        if wav.getsampwidth() == 3:
            t = np.frombuffer(pcm, dtype="u1").reshape(-1, 3).astype(np.int32)
            data = (t[:, 0] + (t[:, 1] << 8) + (t[:, 2] << 16)) << 8
        else:
            data = np.frombuffer(pcm, dtype="<i2")
    mono = data.reshape(-1, 2).mean(axis=1)
    mono /= abs(mono).max()
    start = np.argmax(abs(mono) > .02)
    mono = mono[max(0, start - 650):start + 44100 * 6]
    mono = np.convolve(mono, [.04, .24, .44, .24, .04], mode="same")[::2]
    mono -= np.mean(mono)
    mono *= min(.14 / np.std(mono), .87 / abs(mono).max())
    fade = min(len(mono) // 5, 6000)
    mono[-fade:] *= np.linspace(1, 0, fade)
    encoder = lameenc.Encoder()
    encoder.set_channels(1)
    encoder.set_in_sample_rate(22050)
    encoder.set_bit_rate(96)
    encoder.set_quality(2)
    encoder.silence()
    return encoder.encode((mono * 32767).astype("<i2").tobytes()) + encoder.flush()


bank = bytearray()
index = ["export const sections = {"]
for key, name in sorted(sources.items()):
    clip = encode(args.source / name)
    index.append(f"  {key}: [{len(bank)}, {len(clip)}],")
    bank.extend(clip)
index.append("};")
args.output.mkdir(parents=True, exist_ok=True)
(args.output / "orchestra.bin").write_bytes(bank)
(args.output / "orchestra-index.js").write_text("\n".join(index) + "\n", encoding="utf-8", newline="\n")
print(len(sources), "Instrumente,", len(bank), "Bytes")
