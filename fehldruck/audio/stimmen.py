"""Sprechblasen mit deutschen Piper-Rollenstimmen vertonen. Siehe TON.md."""
from pathlib import Path
import argparse
import json
import subprocess
import wave
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

HERE = Path(__file__).resolve().parent
args = argparse.ArgumentParser()
args.add_argument('thorsten', type=Path, help='de_DE-thorsten-high.onnx')
args.add_argument('kerstin', type=Path, help='de_DE-kerstin-low.onnx')
args.add_argument('--ergaenzen', action='store_true', help='Abgenommene Sätze unverändert behalten')
args.add_argument('--rufe52', action='store_true', help='Nur die räumlichen Rufe in rufe52.wav erzeugen')
args.add_argument('--rufe53', action='store_true', help='Zweite Besetzung und neue Rufe für Werksschutz und Streife')
args.add_argument('--rufe54', action='store_true', help='Verletzung, Schutz und Brandhilfe')
args.add_argument('--rufe55', action='store_true', help='Druckwelle, Bergung, Mehrfachtreffer und Hilfe')
args.add_argument('--rufe56', action='store_true', help='Verletzung, Bergung und Brand mit sechs Besetzungen')
args.add_argument('--hofruf88', action='store_true', help='Gruppenfunk, Lazarett und Logistik')
args.add_argument('--hofruf87', action='store_true', help='Truppen, Fluggeräte und Konvois')
args.add_argument('--hofruf86', action='store_true', help='Festung und Aussenversorgung')
args.add_argument('--hofruf85', action='store_true', help='Leitstelle und Aussenposten')
args.add_argument('--hofruf84', action='store_true', help='Funkmeldungen im Überleben')
args = args.parse_args()
if sum((args.hofruf88, args.hofruf87, args.hofruf86, args.hofruf85, args.hofruf84, args.rufe56, args.rufe55, args.rufe54, args.rufe52, args.rufe53, args.ergaenzen)) > 1:
    raise ValueError('Bitte die Rufbank vollständig erzeugen')

lines = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', "import {lines} from './dialogue.js'; console.log(JSON.stringify(lines))"],
    cwd=HERE.parent))
roles = {
    'Martin': (args.thorsten, .975, 1.015),
    'Diana': (args.kerstin, .945, .945),
    'Lara': (args.kerstin, 1.045, 1.082),
    'Wache': (args.thorsten, .974, 1.124),
    'Streife': (args.kerstin, .919, 1.018),
    'Wachleiter': (args.thorsten, .893, .915),
    'Korrektor': (args.thorsten, .954, .868)
}
rate = 16000
if args.rufe52 or args.rufe53 or args.rufe54 or args.rufe55 or args.rufe56:
    texte = ['Ich hole ihn hier raus!', 'Halt still, ich verbinde dich!', 'Weg hier!',
             'Nicht schiessen, ich gebe auf!', 'Stellung halten!', 'In Deckung!', 'Mann getroffen!',
             'Ich verbinde mich!', 'Bleib stehen, ich lösch das!', 'Ich brauch Hilfe!',
             'Mein Bein!', 'Mein Arm!', 'Bin getroffen!', 'Ich muss hier weg!', 'Feuer!']
if args.rufe53 or args.rufe54 or args.rufe55 or args.rufe56:
    extra = ['Köpfe runter!', 'Knapp vorbei!', 'Ich kann nicht mehr laufen!', 'Ich brauche Deckung!',
             'Meine Hand!', 'Schulter getroffen!', 'Magazin verloren!', 'Bleib bei mir!',
             'Wir müssen hier weg!', 'Er ist in Sicherheit!']
    # Der zweite Sprecher übernimmt auch die alten 15 Texte. Die erste
    # Besetzung verwendet dafür weiter die bereits ausgelieferte Rufbank.
    rollen = ['Wache', 'Streife', 'Wachleiter']
    zweite = {'Wache': (args.kerstin, 1.015, .938), 'Streife': (args.thorsten, .952, .978),
              'Wachleiter': (args.kerstin, .882, .879)}
    lines = {'Erste': [('ruf53/' + role, text) for role in rollen for text in extra],
             'Zweite': [('ruf53b/' + role, text) for role in rollen for text in texte + extra]}
    if args.rufe54:
        reaktion = ['Mein Knie!', 'Ich krieg keine Luft!', 'Mein Visier!', 'Die Platte ist durch!',
                    'Ich brenne!', 'Weg von den Flammen!', 'Lösch die Jacke!', 'Bleib unten!',
                    'Ich kann kaum stehen!', 'Ich sichere dich!']
        lines = {prefix: [(prefix + role, text) for role in rollen for text in reaktion]
                 for prefix in ('ruf54/', 'ruf54b/')}
    if args.rufe55:
        texte55 = json.loads(subprocess.check_output(
            ['node', '--input-type=module', '-e', "import {texte55} from './audio/rufwahl55.js'; console.log(JSON.stringify(texte55))"],
            cwd=HERE.parent))
        assert len(set(texte55)) == len(texte55) == 20
        lines = {prefix: [(prefix + role, text) for role in rollen for text in texte55]
                 for prefix in ('ruf55/', 'ruf55b/')}
    if args.rufe56:
        texte56 = json.loads(subprocess.check_output(
            ['node', '--input-type=module', '-e', "import {texte56} from './audio/rufwahl56.js'; console.log(JSON.stringify(texte56))"],
            cwd=HERE.parent))
        assert len(set(texte56)) == len(texte56) == 25
        lines = {prefix: [(prefix + role, text) for role in rollen for text in texte56]
                 for prefix in ('ruf56/', 'ruf56b/')}
    nr = '56' if args.rufe56 else '55' if args.rufe55 else '54' if args.rufe54 else '53'
    roles = {prefix + role: (model, pace * .92, tone)
             for prefix, bank in [('ruf' + nr + '/', roles), ('ruf' + nr + 'b/', zweite)]
             for role, (model, pace, tone) in bank.items()}
elif args.rufe52:
    lines = {'Hilfe': [('ruf52/' + role, text) for role in ('Wache', 'Streife', 'Wachleiter') for text in texte]}
    roles = {'ruf52/' + role: (model, pace * .92, tone) for role, (model, pace, tone) in roles.items()}


if args.hofruf88:
    rufe = {
        'hofZiel88': 'Wir rücken zur Markierung vor.',
        'hofTragen88': 'Wir bringen ihn ins Lazarett.',
        'hofRang88': 'Beförderung bestätigt.',
        'hofMangel88': 'Munition geht aus!',
        'hofVerstaerkung88': 'Verstärkung unterwegs!',
        'hofRettung88': 'Der Lastwagen läuft wieder.',
        'hofUmleitung88': 'Brücke gesperrt. Wir fahren die Umleitung.',
        'hofBesatzung88': 'Besatzung ist eingestiegen.',
        'hofRueckzug88': 'Zurück zum Stützpunkt!',
        'hofAbwurf88': 'Luftunterstützung über dem Außenposten.',
        'hofBlockade88': 'Nachschub abgeschnitten!',
        'hofNachladen88': 'Ich lade nach!'
    }
    lines = {'Werkhof': list(rufe.items())}
    roles = {k: roles["Martin" if i % 2 == 0 else "Diana"] for i, k in enumerate(rufe)}
elif args.hofruf87:
    rufe = {
        'hofBereit87': 'Trupp einsatzbereit.',
        'hofBefehl87': 'Auftrag bestätigt.',
        'hofVerwundet87': 'Verwundet! Wir brauchen einen Sanitäter!',
        'hofHilfe87': 'Versorgung läuft.',
        'hofLkw87': 'Konvoi ist unterwegs.',
        'hofLieferung87': 'Lieferung angekommen.',
        'hofApache87': 'Apache meldet sich zum Dienst.',
        'hofThunder87': 'Angriffsflug beginnt.',
        'hofReaper87': 'Drohne in Position.',
        'hofHawk87': 'Transport bereit.',
        'hofBird87': 'Leichter Kampfhubschrauber im Anflug.',
        'hofZug87': 'Panzerabwehr eröffnet das Feuer.'
    }
    lines = {'Werkhof': list(rufe.items())}
    roles = {k: roles["Martin" if i % 2 == 0 else "Diana"] for i, k in enumerate(rufe)}
elif args.hofruf86:
    rufe = {
        'hofGefahr86': 'Achtung, der Kern ist schwer beschädigt!',
        'hofAusfall86': 'Verbindung zur Zentrale verloren.',
        'hofRelaisflug86': 'Relais unter Beschuss. Schalte um.',
        'hofLieferung86': 'Reservemunition bereit.',
        'hofKanal86': 'Bewegung im Kanal!',
        'hofRueckhalt86': 'Der Feind schickt Verstärkung!',
        'hofStoerrer86': 'Funk fällt aus!',
        'hofFracht86': 'Nachschub ist eingetroffen.',
        'hofAusbau86': 'Ausbau abgeschlossen.',
        'hofBefreit86': 'Außenposten zurückerobert!',
        'hofBerge86': 'Die Bergung läuft.',
        'hofRampe86': 'Achtung, an der Rampe!'
    }
    lines = {'Werkhof': list(rufe.items())}
    roles = {k: roles["Martin" if k in ("hofBerge86", "hofKanal86", "hofRueckhalt86", "hofRampe86", "hofBefreit86") else "Diana"] for k in rufe}
elif args.hofruf85:
    rufe = {
        'hofVorwarn85': 'Feinde nähern sich dem Außenposten!',
        'hofLeitwarn85': 'Achtung, Feinde an der Konsole!',
        'hofStoerung85': 'Störsender im Einsatz!',
        'hofLadung85': 'Sprengladung entdeckt!',
        'hofLandung85': 'Luftlandung! Dach sichern!',
        'hofTaucher85': 'Feinde aus dem Wasser!',
        'hofRueckeroberung85': 'Sie greifen das Relais an!',
        'hofFlug85': 'Drohne ist unterwegs.',
        'hofBrandwache85': 'Brand erkannt. Löschanlage aktiv.',
        'hofService85': 'Reparatur abgeschlossen.',
        'hofLeitstelle85': 'Leitstelle bereit.',
        'hofBefehl85': 'Feindlicher Kommandant gesichtet.'
    }
    lines = {'Werkhof': list(rufe.items())}
    roles = {k: roles["Martin" if k in ("hofLandung85", "hofBefehl85", "hofTaucher85", "hofLadung85") else "Diana"] for k in rufe}
elif args.hofruf84:
    rufe = {
        'hofAlarm1': 'Feind im Haus!',
        'hofAlarm2': 'Obere Etage sichern!',
        'hofAlarm3': 'Achtung! Gegner auf dem Dach!',
        'hofReserve84': 'Reservekern aktiviert.',
        'hofBezirk84': 'Sektor gesichert.',
        'hofVerlust84': 'Sektor verloren!',
        'hofFunk84': 'Funkrelais ausgefallen.',
        'hofNetz84': 'Stromversorgung beschädigt!',
        'hofSerie84': 'Volltreffer. Mehrere Ziele ausgeschaltet.',
        'hofWagen84': 'Fahrzeug zerstört.'
    }
    lines = {'Werkhof': list(rufe.items())}
    roles = {k: roles['Martin' if k in ('hofSerie84', 'hofWagen84') else 'Diana'] for k in rufe}


def spoken(text, role, speaker):
    path, pace, tone = roles[role]
    cfg = SynthesisConfig(length_scale=pace * (1.8 if text == "Raus." else 1), noise_scale=.48, noise_w_scale=.43)
    role = role.split('/')[-1]
    # Eindeutige Aussprache englischer Namen.
    spoken_text = text.replace(' Ted', ' Tedd').replace(' R siebzehn', ' Er siebzehn')
    chunks = list(speaker.synthesize(spoken_text, cfg))
    x = np.concatenate([chunk.audio_float_array for chunk in chunks])
    active = np.flatnonzero(abs(x) > .012)
    sr = chunks[0].sample_rate
    x = x[max(0, active[0] - int(sr * .038)):active[-1] + int(sr * .085)]
    x = np.interp(np.arange(0, len(x), tone * sr / rate), np.arange(len(x)), x)
    f = np.fft.rfftfreq(len(x), 1 / rate)
    lo, hi = {'Wache':(315, 3800), 'Streife':(221, 5210), 'Wachleiter':(145, 4530),
              'Korrektor':(88, 5850),
              'Diana':(141, 5420), 'Lara':(157, 5860)}.get(role, (83, 6940))
    band = 1 / ((1 + (lo / (f+.01))**4) * (1 + (f / hi)**8))
    y = np.fft.irfft(np.fft.rfft(x) * band, n=len(x))
    y += .25 * (y - np.convolve(y, np.ones(6)/6, 'same'))
    if role == 'Wachleiter':
        # Kratziger Brustlaut und eine kurze Reflexion vom Helm.
        y = np.tanh(y*2.4)
        y[116:] += .15*y[:-116]
    if role == 'Korrektor':
        # Kurzer blecherner Resonanzraum hinter der Maske, direkte Stimme bleibt vorne.
        for d, g in [(71, .22), (106, .14), (544, .11), (1424, .058)]:
            y[d:] += g * y[:-d]
    y = np.tanh(.203 * y / max(.001, y.std()))
    y *= np.minimum(1, np.arange(len(y)) / 80) * np.minimum(1, np.arange(len(y))[::-1] / 360)
    return np.clip(y * .945, -.965, .965)


clips = {}
if args.ergaenzen:
    old = json.loads((HERE / 'stimmen.js').read_text(encoding='utf-8').split('export const stimmen = ')[1].strip().rstrip(';'))
    keys = {role+'/'+text for turns in lines.values() for role,text in turns}
    with wave.open(str(HERE / 'satz.wav'), 'rb') as wav:
        assert wav.getparams()[:3] == (1, 2, rate)
        for key, (at, length) in old.items():
            if key in keys:
                wav.setpos(at)
                clips[key] = wav.readframes(length)
                assert len(clips[key]) == length * 2

def render(model):
    speaker = PiperVoice.load(str(model))
    # Die ältere Kerstin-Tabelle enthält ç als ein Zeichen, eSpeak liefert c + Cedille.
    if model == args.kerstin:
        phonemize = speaker.phonemize
        speaker.phonemize = lambda text: [list(''.join(part).replace('c\u0327', 'ç')) for part in phonemize(text)]
    for turns in lines.values():
        for role, text in turns:
            if role not in roles or roles[role][0] != model:
                continue
            key = 'funk88/'+role if args.hofruf88 else 'funk87/'+role if args.hofruf87 else 'funk86/'+role if args.hofruf86 else 'funk85/'+role if args.hofruf85 else 'funk84/'+role if args.hofruf84 else role+'/'+text
            if key in clips:
                continue
            x = spoken(text, role, speaker)
            assert .18 * rate < len(x) < 14 * rate and np.std(x) > .062, (text, len(x), np.std(x))
            print(role, round(len(x) / rate, 2), text)
            clips[key] = (x*32767).astype('<i2').tobytes()

for model in [args.thorsten, args.kerstin]:
    render(model)
index = {}
bank = 'hofruf88' if args.hofruf88 else 'hofruf87' if args.hofruf87 else 'hofruf86' if args.hofruf86 else 'hofruf85' if args.hofruf85 else 'hofruf84' if args.hofruf84 else 'rufe56' if args.rufe56 else 'rufe55' if args.rufe55 else 'rufe54' if args.rufe54 else 'rufe53' if args.rufe53 else 'rufe52' if args.rufe52 else 'satz'
name = 'hofruf88' if args.hofruf88 else 'hofruf87' if args.hofruf87 else 'hofruf86' if args.hofruf86 else 'hofruf85' if args.hofruf85 else 'hofruf84' if args.hofruf84 else 'rufe56' if args.rufe56 else 'rufe55' if args.rufe55 else 'rufe54' if args.rufe54 else 'rufe53' if args.rufe53 else 'rufe52' if args.rufe52 else 'stimmen'
with wave.open(str(HERE / (bank + '.wav')), 'wb') as wav:
    wav.setparams((1,2,rate,0,'NONE','not compressed'))
    for key, pcm in clips.items():
        index[key] = [wav.tell(), len(pcm)//2]
        wav.writeframes(pcm)
with (HERE / (name + '.js')).open('w', encoding='utf-8', newline='\n') as out:
    out.write(f'// Wortlaut und PCM-Bereiche in {bank}.wav, aus stimmen.py\nexport const {name} = ')
    out.write(json.dumps(index, ensure_ascii=False, indent=1) + ';\n')
