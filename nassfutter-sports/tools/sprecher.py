"""Erzeugt sechs unabhängige MP3-Sprachbanken und die Schnittmarken für Web Audio."""
import argparse
import json
from tempfile import TemporaryDirectory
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
        'strike': ['Strike!', 'War das Absicht?', 'Wusstest du, dass du das kannst?', 'Und wir wollten gerade die Bande hochklappen.', 'So war das übrigens von Anfang an gedacht.'],
        'double': ['Zweiter Strike!', 'Gut. Den ersten nehme ich jetzt auch ernst.'],
        'turkey': ['Drei Strikes in Folge!', 'Die anderen würden auch gern mal spielen.'],
        'spare': ['Spare!', 'Na also.', 'Gut, dass wir dir zwei Würfe geben.', 'Beim zweiten Mal sah es fast geplant aus.'],
        'nine': ['Neun!', 'Der letzte hat sich für dich gefreut.', 'Fast.', 'Einer glaubt noch an dich.'],
        'one': ['Ein Pin!', 'Immerhin.', 'Die anderen neun erzählen noch davon.', 'Möchtest du sie einzeln kennenlernen?'],
        'gutter': ['In der Rinne!', 'Sauber.', 'Schön gerade. Nur halt neben der Bahn.', 'Dort unten stört dich auch kein Pin.', 'Die Mitte kostet übrigens nicht extra.'],
        'again': ['Wieder die Rinne!', 'Die kennen dich da unten schon.'],
        'miss': ['Vorbei!', 'Keiner der Pins hat sich auch nur erschreckt.', 'Immerhin. Wir müssen nichts aufstellen.'],
        'close': ['Schöner Wurf!', 'Für deine Verhältnisse.', 'Wir sagen das heute einfach mal.'],
        'lastStrike': ['Strike!', 'War das Absicht?'],
        'perfect': ['Dreihundert Punkte!', 'Wir haben nachgezählt. Leider stimmt’s.'],
    },
    'tennis': {
        'out': ['Aus!', 'Knapp daneben.', 'Auf dem Platz nebenan wäre der drin.', 'Soll ich die Linie ein Stück verschieben?'],
        'net': ['Netz!', 'Schon wieder.', 'Das steht da seit Spielbeginn.', 'Genau in die Mitte. Vom Netz.'],
        'fault': ['Zweiter Aufschlag!', 'Den ersten behandeln wir vertraulich.'],
        'double': ['Doppelfehler!', 'Schön, dass du dir treu bleibst.', 'Zwei Versuche. Eine Idee.'],
        'deuce': ['Einstand!', 'Wir haben ja alle Zeit.', 'So lernen wir uns wenigstens kennen.'],
        'advantage': ['Vorteil!', 'Jetzt bloss nichts draus machen.'],
        'ace': ['Ass!', 'Da hätte man sich fast bewegen müssen.'],
        'late': ['Zweimal auf!', 'Der erste wäre deiner gewesen.'],
        'miss': ['Vorbei!', 'Du darfst den Schläger ruhig benutzen.'],
        'point': ['Punkt!', 'Tatsächlich.', 'Schön, dass du dich auch beteiligst.'],
        'matchBall': ['Matchball!'],
        'rally': ['Was für ein Ballwechsel!', 'Man vergisst fast, wer hier spielt.'],
        'game': ['Spiel!', 'Den Punkt lassen wir genau so im Protokoll.'],
        'target': ['Volltreffer!', 'Die Maschine wirkt verunsichert.'],
    },
    'golf': {
        'finishPutt': ['Eingelocht!', 'Der war ja auch nicht zu übersehen.'],
        'water': ['Im Wasser!', 'Der See war eigentlich schon voll.', 'Die Fische hätten gern noch einen.', 'Sehr schön. Jetzt noch das Seepferdchen.'],
        'sand': ['Im Bunker!', 'Soll ich dir noch ein Förmchen bringen?', 'Hast du wenigstens Sonnencreme dabei?'],
        'out': ['Im Aus!', 'Von dort ist die Heimfahrt kürzer.'],
        'near': ['Oh, wie knapp!', 'Bitter.', 'Soll ich das Loch zu dir schieben?', 'Das Loch war wohl zu plötzlich da.'],
        'nice': ['Schöner Schlag!', 'Siehst du? Es geht doch.', 'Das sah jetzt sogar von hier gut aus.'],
        'green': ['Auf dem Grün!', 'Jetzt musst du nur noch das kleine Loch treffen.'],
        'short': ['Zu kurz!', 'Nur Mut.', 'Du hattest Angst, ihn zu wecken. Lieb.'],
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
        'foul': ['Foul!', 'Mutig.', 'Die Tribüne ist jetzt wach.', 'Da drüben spielt gerade niemand.'],
        'out': ['Aus!', 'Der hatte schon Zeit, sich drunterzustellen.'],
        'ground': ['Aus!', 'Der Ball war zu Fuss schneller.'],
        'force': ['Aus an der zweiten!', 'Der Platz an der ersten ist jetzt wieder frei.'],
        'doubleplay': ['Zwei aus!', 'Wie schön, dass ihr aufeinander wartet.'],
        'strikeout': ['Drei Strikes! Aus!', 'War schön, dich kurz am Schlag zu haben.', 'Du kannst den Schläger unbenutzt zurückgeben.'],
        'walk': ['Freilauf!', 'Am besten klappt es, wenn du gar nichts machst.'],
        'single': ['Erste Base!', 'Geht doch.', 'Siehst du? Dafür ist der Schläger da.'],
        'double': ['Zweite Base!', 'Und schon lohnt sich das Umziehen.'],
        'triple': ['Dritte Base!', 'Der Rest wäre jetzt wirklich nicht mehr weit.'],
        'home': ['Home Run!', 'Der gehört jetzt dem Nachbarn.', 'Den holst du nachher aber selber.', 'Den Ball ziehen wir dir vom Lohn ab.'],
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
        'rest': ['Pause!', 'Wovon?'],
        'up': ['Weiter!', 'Ach, du machst doch noch mit.'],
        'knockout': ['K. o.!', 'Du kannst jetzt in Ruhe liegen bleiben.'],
        'clean': ['Klarer Treffer!'],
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
        'duel01': ['Diana, den Einspruch hat Martin schon für dich ausgedruckt.', 'Diana, den zweiten Versuch bitte auch ins Protokoll.'],
        'duel02': ['Lara, die Abkürzung zum zweiten Platz war wirklich gut.'],
        'duel03': ['Ted, für den Sieger bitte einen Burger. Diesmal ohne Fisch.'],
        'duel10': ['Martin, das zählt auch ohne deine Unterschrift.', 'Martin, deine Ausrede steht noch vom letzten Mal im Protokoll.'],
        'duel12': ['Lara, Diana hat dir den Rückweg zum Start markiert.'],
        'duel13': ['Ted, Diana hat das Ergebnis bereits an die Geschäftsleitung geschickt.'],
        'duel20': ['Martin, Lara war schon im Ziel, als du noch die Karte gefaltet hast.'],
        'duel21': ['Diana, trag dir ruhig ein, wann Lara dich überholt hat.'],
        'duel23': ['Ted, die Führung war nur ausgeliehen.', 'Ted, Lara hat sogar die Dose gefunden, die du als Pokal versteckt hast.'],
        'duel30': ['Martin, der General erwartet dich zur Siegerehrung. Mit dem Dosenöffner.'],
        'duel31': ['Diana, der General hat deine Beschwerde unter Katzenstreu abgelegt.'],
        'duel32': ['Lara, die Geschäftsleitung nennt das jetzt Teamarbeit.', 'Lara, der General dankt dir für die Führung. Bis kurz vor dem Ziel.'],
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
    'Strike! Unglaublich!': 'Straik! Unglaublich!',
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


def level(x,target):
    frame=RATE//40
    p=np.add.reduceat(x*x,np.arange(0,len(x),frame))/frame
    return min(target/np.sqrt(np.mean(p[p>p.max()*.045])),.79/max(abs(x)))*x


def render(voice, text, call, sport, event):
    referee = event.isdigit() or event in ('start','second','final','up','fault','deuce','advantage')
    emphatic = event in ('lastStrike', 'knockout', 'game', 'perfect', 'champion', 'slam', 'cup')
    speed = .96 if referee else .93 if emphatic else .91 if sport in ('golf','finale') else .87
    config = SynthesisConfig(length_scale=speed if call else .95, noise_scale=.63, noise_w_scale=.48)
    parts=[]
    for chunk in voice.synthesize(SPOKEN.get(text,text), config):
        x=chunk.audio_float_array.astype('float64')
        active=np.flatnonzero(abs(x)>.008)
        if not len(active):continue
        x=x[max(0,active[0]-330):active[-1]+820]
        u=np.linspace(0,1,len(x))
        shape=[1.018,1.061,1.011,.993] if call else [1.0,.995,.982,.96]
        if call and (sport=='golf' or referee):shape=[1.,1.025,.999,.985]
        if call and emphatic:
            shape=[1.01,1.085,1.06,.978]
        speed=np.interp(u,[0,.32,.71,1],shape)
        index=np.cumsum(speed)-1
        x=np.interp(index[index<len(x)-1],np.arange(len(x)),x)
        x=x-np.convolve(x,np.ones(205)/205,'same')
        x=np.tanh(level(x,.20 if call else .168)*1.14)
        x=level(x,.163 if call else .139)
        fade=np.linspace(0,1,125)
        x[:125]*=fade;x[-125:]*=fade[::-1]
        if parts:parts.append(np.zeros(round(.09*RATE)))
        parts.append(x)
    assert parts, text
    return np.concatenate(parts)

def build(bank, lines, voice, output):
    print('Vertonung',bank,flush=True)
    samples = [np.zeros(2205)]
    cuts = {}
    for event, variants in lines.items():
        cuts[event] = []
        for i, text in enumerate(variants):
            data = render(voice, text, i == 0 and not event.startswith('duel'), bank, event)
            # A little padding accommodates the MP3 encoder delay on both decoders.
            start = sum(map(len,samples))
            cuts[event].append([text,round(start/RATE,4),round(len(data)/RATE+.064,4)])
            samples.extend([data,np.zeros(3087)])
    enc = lameenc.Encoder()
    enc.set_in_sample_rate(RATE)
    enc.set_bit_rate(80)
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
    # Erst nach erfolgreichem Rendern aller Dateien den bisherigen Satz ersetzen.
    with TemporaryDirectory(dir=folder) as tmp:
        index = {bank:build(bank,lines,voice,Path(tmp)) for bank,lines in LINES.items()}
        for bank in index:
            name = bank + '.mp3'
            (Path(tmp)/name).replace(folder/name)
    (ROOT/'core'/'stimmen.js').write_text(
        '// Erzeugt mit tools/sprecher.py. Pro Eintrag stehen Wortlaut, Start und Dauer in Sekunden.\n'
        + 'export const clips = ' + json.dumps(index,ensure_ascii=False,indent=2) + '\n',encoding='utf8')
