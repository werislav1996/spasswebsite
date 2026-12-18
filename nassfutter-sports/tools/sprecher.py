"""Erzeugt sechs unabhängige MP3-Sprachbanken und die Schnittmarken für Web Audio."""
import argparse
import json
from pathlib import Path

import lameenc
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parents[1]
RATE = 22050
# Der erste Teil ist der sportliche Ruf. Danach folgen alternative, trocken
# gesprochene Nachsätze. Beide lassen sich unabhängig ein- und ausblenden.
LINES = {
    'bowling': {
        'strike': ['Strike!', 'Wusstest du, dass du das kannst?', 'Und wir wollten gerade die Bande hochklappen.', 'So war das übrigens von Anfang an gedacht.'],
        'double': ['Zweiter Strike!', 'Gut. Den ersten nehme ich jetzt auch ernst.'],
        'turkey': ['Drei Strikes in Folge!', 'Die anderen würden auch gern mal spielen.'],
        'spare': ['Spare!', 'Gut, dass wir dir zwei Würfe geben.', 'Beim zweiten Mal sah es fast geplant aus.'],
        'nine': ['Neun!', 'Der letzte hat sich für dich gefreut.', 'Einer glaubt noch an dich.'],
        'one': ['Ein Pin!', 'Die anderen neun erzählen noch davon.', 'Möchtest du sie einzeln kennenlernen?'],
        'gutter': ['In der Rinne!', 'Schön gerade. Nur halt neben der Bahn.', 'Dort unten stört dich auch kein Pin.', 'Die Mitte kostet übrigens nicht extra.'],
        'again': ['Wieder die Rinne!', 'Die kennen dich da unten schon.'],
        'miss': ['Vorbei!', 'Keiner der Pins hat sich auch nur erschreckt.', 'Immerhin. Wir müssen nichts aufstellen.'],
        'close': ['Schöner Wurf!', 'Für deine Verhältnisse.', 'Wir sagen das heute einfach mal.'],
        'perfect': ['Dreihundert Punkte!', 'Wir haben nachgezählt. Leider stimmt’s.'],
    },
    'tennis': {
        'out': ['Aus!', 'Auf dem Platz nebenan wäre der drin.', 'Soll ich die Linie ein Stück verschieben?'],
        'net': ['Netz!', 'Das steht da seit Spielbeginn.', 'Genau in die Mitte. Vom Netz.'],
        'fault': ['Zweiter Aufschlag!', 'Den ersten behandeln wir vertraulich.'],
        'double': ['Doppelfehler!', 'Schön, dass du dir treu bleibst.', 'Zwei Versuche. Eine Idee.'],
        'deuce': ['Einstand!', 'Wir haben ja alle Zeit.', 'So lernen wir uns wenigstens kennen.'],
        'advantage': ['Vorteil!', 'Jetzt bloss nichts draus machen.'],
        'ace': ['Ass!', 'Da hätte man sich fast bewegen müssen.'],
        'late': ['Zweimal auf!', 'Der erste wäre deiner gewesen.'],
        'miss': ['Vorbei!', 'Du darfst den Schläger ruhig benutzen.'],
        'point': ['Punkt!', 'Schön, dass du dich auch beteiligst.'],
        'rally': ['Was für ein Ballwechsel!', 'Man vergisst fast, wer hier spielt.'],
        'game': ['Spiel!', 'Den Punkt lassen wir genau so im Protokoll.'],
        'target': ['Volltreffer!', 'Die Maschine wirkt verunsichert.'],
    },
    'golf': {
        'water': ['Im Wasser!', 'Der See war eigentlich schon voll.', 'Die Fische hätten gern noch einen.', 'Sehr schön. Jetzt noch das Seepferdchen.'],
        'sand': ['Im Bunker!', 'Soll ich dir noch ein Förmchen bringen?', 'Hast du wenigstens Sonnencreme dabei?'],
        'out': ['Im Aus!', 'Von dort ist die Heimfahrt kürzer.'],
        'near': ['Oh, wie knapp!', 'Soll ich das Loch zu dir schieben?', 'Das Loch war wohl zu plötzlich da.'],
        'nice': ['Schöner Schlag!', 'Siehst du? Es geht doch.', 'Das sah jetzt sogar von hier gut aus.'],
        'green': ['Auf dem Grün!', 'Jetzt musst du nur noch das kleine Loch treffen.'],
        'short': ['Zu kurz!', 'Du hattest Angst, ihn zu wecken. Lieb.'],
        'ace': ['Hole-in-One!', 'Und das ausgerechnet ohne Kamerateam.'],
        'eagle': ['Unter Par!', 'Wir zählen zur Sicherheit noch einmal nach.'],
        'birdie': ['Birdie!', 'Du darfst jetzt ganz beiläufig erwähnen, wie selten du spielst.'],
        'par': ['Par!', 'Genau wie vorgesehen. Das ist ja mal was.'],
        'bogey': ['Einer über Par!', 'Dafür hast du mehr vom Platz gesehen.'],
        'over': ['Eingelocht!', 'Wir hatten die Fahne schon fast abgebaut.', 'Schön, dass du auch noch da bist.'],
        'putt': ['Schöner Putt!', 'Und ganz ohne fremde Hilfe.'],
        'limit': ['Wir nehmen auf!', 'Der Platz schliesst irgendwann.'],
    },
    'baseball': {
        'strike': ['Strike!', 'Du darfst beim nächsten ruhig mitmachen.', 'Der Schläger ist schon ausgepackt.'],
        'ball': ['Ball!', 'Das Ziel ist der kleine Rahmen.'],
        'foul': ['Foul!', 'Die Tribüne ist jetzt wach.', 'Da drüben spielt gerade niemand.'],
        'out': ['Aus!', 'Der hatte schon Zeit, sich drunterzustellen.'],
        'ground': ['Aus!', 'Der Ball war zu Fuss schneller.'],
        'force': ['Aus an der zweiten!', 'Der Platz an der ersten ist jetzt wieder frei.'],
        'doubleplay': ['Zwei aus!', 'Wie schön, dass ihr aufeinander wartet.'],
        'strikeout': ['Drei Strikes! Aus!', 'War schön, dich kurz am Schlag zu haben.', 'Du kannst den Schläger unbenutzt zurückgeben.'],
        'walk': ['Freilauf!', 'Am besten klappt es, wenn du gar nichts machst.'],
        'single': ['Erste Base!', 'Siehst du? Dafür ist der Schläger da.'],
        'double': ['Zweite Base!', 'Und schon lohnt sich das Umziehen.'],
        'triple': ['Dritte Base!', 'Der Rest wäre jetzt wirklich nicht mehr weit.'],
        'home': ['Home Run!', 'Den holst du nachher aber selber.', 'Den Ball ziehen wir dir vom Lohn ab.'],
        'slam': ['Vier Runs!', 'Die Geschäftsleitung möchte plötzlich auch ins Team.'],
        'change': ['Seitenwechsel!', 'Jetzt dürfen die anderen mal danebenhauen.'],
    },
    'boxing': {
        'start': ['Erste Runde!'],
        'second': ['Zweite Runde!'],
        'final': ['Letzte Runde!'],
        'block': ['Gut geblockt!', 'Die Hände oben. Wer hätte das gedacht?'],
        'counter': ['Konter!', 'Mit dem Feiern warst du etwas früh dran.'],
        'combo': ['Schöne Kombination!', 'Da hat jemand die Anleitung gelesen.'],
        'rest': ['Pause!', 'Wovon denn?'],
        'up': ['Weiter!', 'Ach, du machst doch noch mit.'],
        'knockout': ['K. o.!', 'Du kannst jetzt in Ruhe liegen bleiben.'],
        'technical': ['Technischer K. o.!', 'Der Ringrichter hat genug gesehen.'],
        'points': ['Punktsieg!', 'Gut, dass wenigstens einer mitgezählt hat.'],
        'draw': ['Unentschieden!', 'Wir schreiben einfach beiden eine Teilnahmebestätigung.'],
        'extra': ['Verlängerung!', 'Offenbar haben wir noch Zeit.'],
        **{str(i): [word+'!'] for i,word in enumerate('Eins Zwei Drei Vier Fünf Sechs Sieben Acht Neun'.split(),1)},
    },
    'finale': {
        'martin': ['Martin gewinnt!', 'Endlich mal etwas, das er sich nicht liefern liess.'],
        'diana': ['Diana gewinnt!', 'Sie hatte den Termin ja schon eingetragen.'],
        'lara': ['Lara gewinnt!', 'Den zweiten Platz hat sie euch grosszügig überlassen.'],
        'ted': ['General Ted gewinnt!', 'Wie vor Spielbeginn schriftlich festgehalten.'],
        # Duelle sind reine Nachsätze. Die Ziffern stehen für Sieger und Gegner.
        'duel01': ['Diana, den Einspruch hat Martin schon für dich ausgedruckt.'],
        'duel02': ['Lara, die Abkürzung zum zweiten Platz war wirklich gut.'],
        'duel03': ['Ted, für den Sieger bitte einen Burger. Diesmal ohne Fisch.'],
        'duel10': ['Martin, deine Ausrede steht noch vom letzten Mal im Protokoll.'],
        'duel12': ['Lara, Diana hat dir den Rückweg zum Start markiert.'],
        'duel13': ['Ted, Diana hat das Ergebnis bereits an die Geschäftsleitung geschickt.'],
        'duel20': ['Martin, Lara war schon im Ziel, als du noch die Karte gefaltet hast.'],
        'duel21': ['Diana, trag dir ruhig ein, wann Lara dich überholt hat.'],
        'duel23': ['Ted, Lara hat sogar die Dose gefunden, die du als Pokal versteckt hast.'],
        'duel30': ['Martin, der General erwartet dich zur Siegerehrung. Mit dem Dosenöffner.'],
        'duel31': ['Diana, der General hat deine Beschwerde unter Katzenstreu abgelegt.'],
        'duel32': ['Lara, der General dankt dir für die Führung. Bis kurz vor dem Ziel.'],
        'training': ['Training beendet!', 'Das hier bleibt unter uns.'],
        'team': ['Sieg im Doppel!', 'Ihr könnt später klären, an wem es lag.'],
        'win': ['Gewonnen!', 'Die anderen waren eine grosse Hilfe.'],
        'tie': ['Gleichstand!', 'So muss wenigstens niemand Grösse zeigen.'],
        'tiebreak': ['Stechen!', 'Ein Wurf. Wir trauen euch das zu.'],
        'cup': ['Die Meisterschaft ist entschieden!', 'Beschwerden bitte direkt ins Katzenklo.'],
    },
}

# Die deutschen Phoneme für einzelne englische Sportausdrücke von der
# sichtbaren Schreibweise trennen.
SPOKEN = {
    'Strike!': 'Straik!',
    'Zweiter Strike!': 'Zweiter Straik!',
    'Drei Strikes in Folge!': 'Drei Straiks in Folge!',
    'Drei Strikes! Aus!': 'Drei Straiks! Aus!',
    'General Ted gewinnt!': 'General Tedd gewinnt!',
    'K. o.!': 'Kah Oh!',
    'Technischer K. o.!': 'Technischer Kah Oh!',
    'Home Run!': 'Houm Rann!',
    'Hole-in-One!': 'Houl in Wann!',
    'Spare!': 'Spähr!',
    'Birdie!': 'Bördi!',
    'Schöner Putt!': 'Schöner Patt!',
    'Ein Pin!': 'Ein Pinn!',
    'Erste Base!': 'Erste Beys!',
    'Zweite Base!': 'Zweite Beys!',
    'Dritte Base!': 'Dritte Beys!',
    'Vier Runs!': 'Vier Ranns!',
}


def render(voice, text, call):
    config = SynthesisConfig(length_scale=.93 if call else .96, noise_scale=.51, noise_w_scale=.42)
    segments = []
    for chunk in voice.synthesize(SPOKEN.get(text, text), config):
        assert chunk.sample_rate == RATE
        x = chunk.audio_float_array
        active = np.flatnonzero(abs(x) > .009)
        if not active.size:
            continue
        x = x[max(0, active[0] - 780):active[-1] + 1500]
        # Lebhafter Ruf, danach etwas tiefer und trocken gesprochen.
        x = np.interp(np.arange(0,len(x),1.046 if call else .988),np.arange(len(x)),x)
        x -= np.convolve(x, np.ones(213)/213, mode='same')
        # Pausen sollen kurze Wörter nicht künstlich lauter machen.
        def active_rms(samples):
            window = RATE // 25
            level = np.add.reduceat(samples**2, np.arange(0,len(samples),window))/window
            return np.sqrt(level[level > .028*level.max()].mean())
        x = .84*np.tanh(x * .23 / max(.008,active_rms(x)))
        x *= min(.78/abs(x).max(), (.190 if call else .161)/active_rms(x))
        ramp = np.linspace(0,1,144)
        x[:144] *= ramp
        x[-144:] *= ramp[::-1]
        if segments:
            segments.append(np.zeros(2100))
        segments.append(x)
    if not segments:
        raise ValueError(text)
    return np.concatenate(segments)


def build(bank, lines, voice, output):
    samples = [np.zeros(2205)]
    cuts = {}
    for event, variants in lines.items():
        cuts[event] = []
        for i, text in enumerate(variants):
            data = render(voice, text, i == 0 and not event.startswith('duel'))
            # A little padding accommodates the MP3 encoder delay on both decoders.
            start = sum(map(len,samples))
            cuts[event].append([text,round(start/RATE,4),round(len(data)/RATE+.064,4)])
            samples.extend([data,np.zeros(3087)])
    enc = lameenc.Encoder()
    enc.set_in_sample_rate(RATE)
    enc.set_bit_rate(64)
    enc.set_channels(1)
    enc.set_quality(2)
    pcm = np.asarray(np.concatenate(samples)*32767,dtype='<i2')
    (output/(bank+'.mp3')).write_bytes(enc.encode(pcm.tobytes()) + enc.flush())
    print(bank, len(lines), sum(map(len,cuts.values())), round(len(pcm)/RATE,1),flush=True)
    return cuts


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('model',type=Path)
    args = parser.parse_args()
    voice = PiperVoice.load(args.model)
    folder = ROOT/'assets'/'stimmen'
    folder.mkdir(parents=True,exist_ok=True)
    index = {bank:build(bank,lines,voice,folder) for bank,lines in LINES.items()}
    (ROOT/'core'/'stimmen.js').write_text(
        '// Erzeugt mit tools/sprecher.py. Pro Eintrag stehen Wortlaut, Start und Dauer in Sekunden.\n'
        + 'export const clips = ' + json.dumps(index,ensure_ascii=False,indent=2) + '\n',encoding='utf8')
