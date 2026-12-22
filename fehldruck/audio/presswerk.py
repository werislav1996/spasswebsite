"""FEHLDRUCK. Originale Effekt-, Raum- und Instrumentenbank. Python 3.10 + NumPy.
Alle Schichten werden lokal vorgerendert, ohne Samples von Drittanbietern.
"""
from pathlib import Path
import wave
import numpy as np

ROOT = Path(__file__).resolve().parent
SR = 32000
TAU = np.pi * 2
rnd = np.random.default_rng(495077)
takes = {}


def time(seconds):
    return np.arange(round(seconds * SR)) / SR


def noise(t, lo, hi, gen=rnd):
    # FFT-Bandpass ohne feste Phasenbeziehung zwischen den Lagen.
    f = np.fft.rfftfreq(len(t), 1 / SR)
    tilt = (1 / (1 + (lo / (f + .001))**6) / (1 + (f / hi)**6))**.5
    a = np.fft.irfft(np.fft.rfft(gen.standard_normal(len(t))) * tilt, n=len(t))
    return a / max(.00001, np.std(a))


def envelope(t, delay, fade, attack=.00045):
    u = np.maximum(t - delay, 0)
    return np.exp(-u / fade) * np.minimum(u / attack, 1)


def burst(t, onset, lo, hi, length, level, attack=.0004):
    return level * noise(t, lo, hi) * envelope(t, onset, length, attack)


def mode(t, onset, f, decay, level, bend=0, drop=.014, rise=.00055):
    u = np.maximum(t - onset, 0)
    phase = TAU * f * (u + bend * drop * (1 - np.exp(-u / drop)))
    return np.sin(phase) * level * envelope(t, onset, decay, rise)


def metal(t, onset, f, decay, level):
    ring = sum(mode(t, onset, f * fac, decay / fac, amp)
               for fac, amp in [(1, .68), (1.632, .36), (2.32, .21), (3.61, .14)])
    return level * (ring + burst(t, onset, 1060, 11200, .0036, .64))


def put(name, x, peak=.8, drive=1., loop=False):
    # Sanfte Sättigung für Transienten, Abfall auf Null an den Clipgrenzen.
    p = np.tanh(drive * (x - np.mean(x)))
    if not loop:
        p *= np.minimum(np.arange(len(p))[::-1] / (SR * .008), 1)
        p *= np.minimum(np.arange(len(p)) / (SR * .0002), 1)
    assert np.isfinite(p).all() and np.max(abs(p)) > .00001
    assert name not in takes, name
    takes[name] = p * (peak / np.max(np.abs(p)))


def echo(x, *taps):
    out = x.copy()
    for delay, volume in taps:
        i = round(SR * delay)
        out[i:] += volume * x[:-i]
    return out


def guns():
    for i in range(4):
        # Timing und Resonanzen pro Aufnahme variieren. Acht unterschiedliche Hüllkurven.
        j = [1, .948, 1.031, .986][i]
        k = rnd.uniform(.91, 1.12)
        t = time(.32)
        crack = burst(t, 0, 2050, 12800, .008*k, .95) + burst(t, .003, 530, 2950, .02, .62)
        body = mode(t, 0, 154*j, .026, .97, 1.47) + burst(t, .002, 89, 315, .033, .48)
        moving = metal(t, .014*k, 2330*j, .014, .43) + metal(t, .061*k, 1135*j, .014, .28)
        put(f'pistol{i}', echo(crack + body + moving, (.024, .17), (.058, .08)), .91, 1.17)

        t = time(.23)
        puff = burst(t, 0, 125, 620, .024, .7, .002) + mode(t, 0, 105*j, .026, .68, 2.8, .006)
        cap = burst(t, 0, 910, 2740, .008, .31) + metal(t, .009*k, 1240*j, .016, .62)
        put(f'quiet{i}', puff + cap + metal(t, .071*k, 2150*j, .012, .32), .52, .97)

        t = time(.163)
        dart = burst(t, 0, 2750, 11300, .005, .92) + burst(t, 0, 620, 4250, .011*k, .61)
        slap = mode(t, .001, 201*j, .016, .85, 1.73, .009) + burst(t, .004, 160, 440, .022, .51)
        buzz = mode(t, .018*k, 720*j, .029, .21, .45) + metal(t, .046*k, 2130*j, .009, .32)
        put(f'mp{i}', dart + slap + buzz, .79, 1.05)

        t = time(.55)
        bow = burst(t, 0, 510, 6500, .024, .45) + mode(t, 0, 231*j, .056, .74, 1.9, .006)
        for freq, level in [(625, .48), (1235, .27), (2381, .14), (3390, .08)]:
            bow += mode(t, .002, freq*j, .078, level, .18, .042)
        limbs = mode(t, .012, 142, .093, .17, 1.09) + burst(t, .019, 2400, 7500, .068, .15, .018)
        put(f'bow{i}', bow + limbs + metal(t, .024*k, 793, .021, .18), .57, .88)

        t = time(.61)
        thunder = mode(t, 0, 67*j, .078, 1.05, 2.24, .012) + mode(t, 0, 155*j, .041, .57, 1.15)
        flash = burst(t, 0, 3010, 13230, .011, 1.35) + burst(t, .001*k, 937, 3860, .031, .41)
        gas = burst(t, .003, 65, 231, .083, .39) + burst(t, .017, 268, 740, .051, .38)
        put(f'revolver{i}', echo(thunder + flash + gas, (.019*k, .24), (.053*k, .095)), .97, 1.12)

        t = time(.91)
        rip = burst(t, 0, 3490, 13900, .005, 1.29) + burst(t, .005*k, 1720, 7400, .016, 1)
        bolt = burst(t, .006, 150, 830, .041, .59) + mode(t, .002, 116*j, .045, .86, 2.6, .008)
        tail = burst(t, .028, 117, 1530, .148, .2, .026)
        dry = rip + bolt + tail + metal(t, .039, 1460*j, .036, .29)
        put(f'rifle{i}', echo(dry, (.133*k, .31), (.227*k, .19), (.303*k, .11), (.435*k, .047)), .945, 1.18)

        t = time(.57)
        chest = mode(t, 0, 54*j, .069, 1.5, 2.57, .018) + mode(t, .006, 121*j, .046, .75, 1)
        cone = sum(burst(t, a*k, lo, hi, dur, g) for a, lo, hi, dur, g in [
            (0, 920, 10300, .011, 1), (.006, 370, 1920, .039, .68), (.013, 100, 440, .052, .65),
            (.018, 42, 121, .091, .33), (.075, 1340, 6580, .039, .11), (.119, 1680, 8730, .026, .09)])
        put(f'pump{i}', echo(chest + cone, (.041*k, .22), (.082*k, .105)), .985, 1.32)

        t = time(.307)
        bark = mode(t, 0, 176*j, .039, .93, .85) + mode(t, .004, 318*j, .024, .45, .5)
        bark += burst(t, 0, 370, 1730, .023, .76) + burst(t, 0, 1730, 11110, .009, .72)
        carrier = metal(t, .029*k, 960*j, .023, .42) + metal(t, .068*k, 1910*j, .021, .34)
        put(f'carbine{i}', echo(bark + carrier, (.044, .108)), .858, 1.12)


def mechanical():
    # Anschlag, Reibzeit, Masse, zweiter Anschlag, Tonhöhe davon und Lautstärke.
    parts = dict(
        dry=(1990, .001, .19, .014, 3400, .26), last=(1580, .003, .38, .033, 2580, .47),
        grip=(323, .047, .28, .048, 460, .26), unlatch=(1750, .004, .41, .021, 1285, .35),
        out=(568, .074, .35, .089, 873, .48), insert=(311, .051, .64, .057, 1435, .58),
        lock=(1420, .006, .65, .024, 790, .64), slide=(1105, .058, .62, .072, 905, .698),
        pumpBack=(770, .089, .83, .116, 520, .81), pumpForward=(664, .066, .87, .079, 1310, .84),
        boltLift=(620, .016, .45, .031, 2380, .48), boltBack=(1960, .105, .65, .118, 508, .58),
        boltForward=(465, .091, .67, .097, 1070, .62), boltClose=(832, .019, .86, .024, 1720, .67),
        cock=(1740, .009, .58, .026, 2640, .49), switch=(380, .082, .31, .090, 580, .4),
        suppressor=(1440, .14, .15, .207, 970, .42), open=(591, .024, .47, .065, 1610, .56),
        eject=(1470, .017, .69, .048, 2160, .49), shellIn=(832, .027, .77, .044, 2320, .61),
        latch=(1250, .031, .8, .074, 630, .61), lever=(457, .094, .85, .124, 204, .75),
        click=(1048, .002, .29, .013, 2410, .32), camera=(1580, .017, .45, .049, 513, .39),
        hook=(814, .14, .84, .159, 1420, .8), collar=(3580, .003, .1, .079, 3010, .4),
        tick=(2370, .004, .24, .006, 1270, .4), key=(915, .01, .34, .022, 690, .41),
        chain=(1090, .022, .3, .029, 3070, .43), roller=(377, .006, .6, .042, 461, .66))
    for name, (p, r, m, gap, f, vol) in parts.items():
        t = time(.19 + gap)
        s = metal(t, 0, p, .015, .52) + metal(t, gap, f, .023, .79)
        s += burst(t, .004, 510, 6190, r * .74, .31, r * .32)
        s += mode(t, gap, max(97, f * .18), .025, m, .46) + burst(t, gap, 140, 780, .022, m * .44)
        if name in ['suppressor','hook']:
            s += sum(metal(t, j*.016, p*(.86+.021*j), .007, .27) for j in range(1,9))
        if name == 'collar':
            s += metal(t, .13, 2710, .059, .55) + metal(t, .19, 2180, .034, .29)
        put(name, s, vol)
    t = time(.37)
    put('string', burst(t, 0, 1230, 7800, .15, .25, .039)
        + mode(t, .01, 560, .16, .31, -.54, .16) + metal(t, .24, 780, .032, .79), .56)
    put('spring', mode(t, 0, 335, .049, .32, .74) + mode(t, .006, 1120, .05, .21, .42)
        + mode(t, .018, 142, .027, .69) + metal(t, .022, 590, .026, .3), .48)
    for i in range(4):
        t = time(.47)
        f = rnd.uniform(2100, 3620)
        z = sum(metal(t, a * (.89 + .07*i), f * (1 + j*.07), .045 / (1+j*.32), .73*.62**j)
                for j, a in enumerate([0, .083, .137, .174, .202, .226, .24]))
        put(f'shell{i}', z, .365)


def surfaces():
    for i in range(4):
        t = time(.32)
        heel = burst(t, 0, 45, 220, .037, .59) + mode(t, 0, rnd.uniform(68,110), .021, .55, 1.27)
        toe = burst(t, .046+.008*i, 270, 1770, .042, .35, .011)
        for ground, lo, hi in [('wood',130,1180),('wet',820,7210),('metal',960,5290),
                               ('tile',540,3200),('paper',1370,8660),('concrete',310,2970)]:
            sole = heel + toe + burst(t, .013, lo, hi, .032, .29)
            if ground == 'metal':
                sole += metal(t, .009, 417+i*31, .057, .43)
            if ground == 'wet':
                sole += sum(burst(t, rnd.uniform(.01,.10), 1710, 7460, .012, .12) for _ in range(9))
            if ground == 'wood':
                sole += mode(t, .008, 176+11*i, .054, .49)
            if ground == 'tile':
                sole += echo(burst(t, 0, 1240, 5870, .006, .49), (.025, .31))
            put(f'{ground}Step{i}', sole, .56)
        t = time(.53)
        put(f'paper{i}', sum(burst(t, a, rnd.uniform(820,3700), 11800, .026, .63, .006)
              for a in [0,.036,.043,.091,.14,.185,.234]), .55)
        put(f'glass{i}', burst(t, 0, 2300, 14720, .028, .89)
            + sum(metal(t, rnd.uniform(.004,.295), rnd.uniform(1220,4010), rnd.uniform(.02,.118),
                        rnd.uniform(.058,.37)) for _ in range(23)), .83)
        put(f'wood{i}', burst(t, 0, 230, 3650, .022, .6) + mode(t, .006, 152+i*23, .061, .73, .38)
            + sum(burst(t, .017*j, 1330, 8500, .006, .41/j) for j in range(1,6)), .73)
        put(f'metal{i}', metal(t, 0, 735+i*223, .109, 1.23) + burst(t, .004, 130, 620, .021, .49), .72)
        put(f'tile{i}', burst(t, 0, 380, 6390, .024, .69) + metal(t, .008, 2310+178*i, .049, .49)
            + sum(metal(t, .041*j, 3140/j, .019, .38/j) for j in range(1,6)), .715)
        put(f'concrete{i}', burst(t, 0, 250, 3710, .023, .84) + burst(t, .011, 125, 870, .044, .29)
            + sum(burst(t, .038*j, 710, 6760, .013, .31/j) for j in range(1,7)), .7)
        # Den Zufallsstrom der übrigen Bank auch nach Austausch der acht
        # alten Rauschlagen pro Körpertreffer samplegenau beibehalten.
        rnd.standard_normal(8 * len(t))


def theatre():
    t = time(.46)
    put('punch', burst(t, 0, 670, 3300, .011, .6) + mode(t, .01, 89, .04, 1.12, 1.24)
        + burst(t, .009, 51, 390, .034, .61), .83)
    put('hurt', burst(t, 0, 102, 740, .049, .81) + mode(t, .016, 178, .058, .73, .37)
        + mode(t, 0, 76, .105, .61, .59), .74)
    put('throw', burst(t, 0, 232, 2680, .057, .5, .071) + burst(t, .068, 950, 5990, .035, .18), .51)
    put('bounce', mode(t, 0, 188, .035, .64, .45) + metal(t, 0, 563, .076, .75)
        + metal(t, .012, 1940, .031, .59), .73)
    put('pickup', metal(t, 0, 621, .026, .68) + mode(t, .046, 932, .078, .45)
        + metal(t, .076, 1242, .036, .32), .5)
    put('stamp', mode(t, 0, 62, .072, 1.21, 2.94) + burst(t, 0, 190, 1170, .046, .76)
        + burst(t, .035, 920, 7140, .021, .28) + metal(t, .121, 360, .054, .51), .92, 1.31)
    for name, tones in dict(Diana=[824, 1100], Lara=[1190, 880, 990], Martin=[422],
                            Korrektor=[584, 493, 392], Wache=[1360,1360], Ted=[1900,2280]).items():
        radio = burst(t, 0, 2170, 6890, .019, .32)
        for j, f in enumerate(tones):
            radio += mode(t, .014+j*.038, f, .024, .47) + mode(t, .014+j*.038, f*2, .012, .14)
        put(name, radio, .46)
    t = time(.95)
    put('shield', metal(t, 0, 242, .19, 1.03) + burst(t, 0, 240, 2910, .047, .79)
        + sum(metal(t, .054*j, 1320/j, .064, .52/j) for j in range(1,7)), .91)
    put('shutter', sum(metal(t, .047*i, 312+i*20, .038, .47) for i in range(9))
        + burst(t, .366, 111, 838, .086, .66) + mode(t, .366, 89, .064, .84), .82)
    put('brake', burst(t, .008, 1510, 8320, .145, .45, .067)
        + mode(t, .084, 1270, .12, .17, .41, .18) + metal(t, .38, 374, .076, .64), .69)
    put('windup', sum(metal(t, a, 610+147*i, .046, .43+.045*i)
                      for i, a in enumerate([0,.098,.179,.238,.28,.313,.34]))
        + mode(t, 0, 655, .28, .29, -.71, .34, .161) + mode(t, .361, 1387, .16, .41), .88)
    put('bell', sum(mode(t, 0, 468*fac, decay, g) for fac, decay, g in
                    [(1,.24,.59),(1.5,.16,.21),(2.392,.28,.3),(3.81,.11,.27),(5.41,.074,.23)]), .76)
    put('radio', burst(t, 0, 1050, 4870, .164, .15) + mode(t, .025, 1160, .084, .34)
        + mode(t, .141, 1160, .073, .31) + burst(t, .31, 810, 3970, .046, .24), .68)
    put('alarm', sum(mode(t, .22*i, f, .143, .51, .06) + mode(t, .22*i, f*2, .1, .14)
                     for i, f in enumerate([795,594,795,594])), .789)
    put('press', burst(t, .011, 63, 530, .09, .61) + mode(t, .029, 67, .12, .97, 1.8)
        + sum(metal(t, a, f, .05, .57) for a, f in [(0,580),(.042,315),(.22,814),(.298,145)])
        + burst(t, .41, 1340, 9200, .155, .34), .94)
    put('hiss', burst(t, 0, 2080, 10700, .351, .46, .013) + mode(t, .03, 1850, .109, .09, .15), .61)
    put('copy', mode(t, 0, 414, .312, .34, -.642, .115, .054)
        + burst(t, .034, 660, 4250, .19, .24, .049) + metal(t, .51, 567, .038, .43)
        + burst(t, .56, 820, 5690, .091, .46), .64)
    put('death', burst(t, .011, 920, 9370, .179, .39) * (.8 + .36*np.cos(TAU*t*34))
        + mode(t, 0, 58, .231, .91, 1.24, .094), .85)
    t = time(1.66)
    put('door', sum(metal(t, .074*i, 439+59*(i%3), .047, .32) for i in range(14))
        + burst(t, 0, 55, 640, .7, .27, .086) + mode(t, .03, 168, .62, .29, -.21, .19)
        + burst(t, 1.016, 89, 1640, .074, .78) + metal(t, 1.031, 257, .126, .63), .84)
    put('crash', burst(t, 0, 72, 747, .13, .54) + sum(metal(t, rnd.uniform(0,.79), rnd.uniform(251,2750),
        rnd.uniform(.03,.19), rnd.uniform(.11,.56)) for _ in range(25)), .86)
    put('van', mode(t, 0, 103, .73, .45, -.56, .31) + mode(t, .064, 196, .64, .25, -.42, .35)
        + burst(t, .042, 63, 416, .657, .36, .26) * (.8+.32*np.sin(TAU*27*t)), .765)
    boom = sum(burst(t, onset, lo, hi, decay, amp) for onset, lo, hi, decay, amp in
               [(0,1920,10100,.012,1),(.005,510,3570,.092,.64),(.009,82,710,.19,.54),(.02,29,172,.28,.56)])
    boom += mode(t, .018, 49, .17, 1.24, 2.71, .048)
    boom += sum(burst(t, rnd.uniform(.074,.71), 842, 7830, .014, .15) for _ in range(21))
    put('explode', echo(boom, (.133,.24),(.214,.12),(.37,.056)), .98, 1.38)


def score():
    t = time(1.25)
    # Gezupftes D2, offene und abgedämpfte Saite mit eigener Griffbrettresonanz.
    bass = sum(mode(t, 0, 73.416*f, d, g, .037, .017, .0018)
               for f,d,g in [(1,.37,.71),(2.004,.26,.38),(3.015,.14,.18),(4.027,.105,.165),(6.04,.064,.118)])
    pick = burst(t, 0, 670, 3730, .015, .25) + mode(t, 0, 237, .043, .26, 1.18)
    put('bass', bass + pick, .83)
    put('mute', (bass + pick) * np.exp(-t*8), .78)
    # Messing mit leicht schwebendem zweiten Rohr und spät einsetzendem Vibrato.
    phi = TAU*293.665*(t - .00137*(1-np.exp(-t/.025))) + .14*np.sin(TAU*5.3*t)
    horn = sum(a*np.sin((i+1)*phi+.12*i)*np.exp(-t*i*.45) for i,a in
               enumerate([.58,.71,.57,.364,.29,.207,.147,.16,.077,.095,.082,.046]))
    horn = (horn + .15*np.sin(1.002*phi) + .04*noise(t,620,3540)) * envelope(t, 0, .29, .027)
    put('brass', echo(horn, (.043,.19),(.124,.08)), .71, .81)
    put('stab', horn * np.exp(-np.maximum(t-.067,0)*17), .84)
    t = time(.66)
    put('kick', mode(t, 0, 54, .091, .87, 3.1, .018) + mode(t, 0, 101, .057, .39, 1.37)
        + burst(t, 0, 510, 3740, .009, .32), .91, 1.32)
    put('snare', mode(t, 0, 177, .047, .58, .36) + mode(t, .002, 345, .04, .35)
        + burst(t, .004, 1690, 9440, .061, .49) + burst(t, 0, 340, 5120, .008, .49), .808)
    put('brush', burst(t, 0, 1490, 8700, .114, .24, .093) + burst(t, .087, 490, 2970, .045, .13), .572)
    put('hat', burst(t, 0, 5470, 13650, .031, .46) + metal(t, .002, 4010, .026, .15), .58)
    put('rim', metal(t, 0, 721, .034, .48) + mode(t, 0, 356, .023, .54), .66)
    put('drumA', mode(t, 0, 73.416, .06, .74, .74) + burst(t, .004, 53, 270, .057, .48)
        + metal(t, .012, 317, .061, .39), .87)
    put('drumB', mode(t, 0, 110, .039, .76, .79) + burst(t, 0, 178, 973, .034, .49)
        + metal(t, .03, 536, .045, .36), .75)


def rooms():
    # Ganzzahlige Schwingungszahlen und periodisch gefiltertes Rauschen für nahtlose Schleifen.
    t = time(4)
    put('rain', noise(t, 1190, 8720)*.23 + noise(t, 73, 860)*.16
        + sum(metal(t, rnd.uniform(.002,3.86), rnd.uniform(1520,4800), .014, .43) for _ in range(36)), .65, .82, True)
    t = time(3)
    motor = sum(np.sin(TAU*t*f)*a for f,a in [(37,.38),(74,.48),(111,.16),(148,.17),(222,.095)])
    put('diesel', motor*(.73+.16*np.sin(TAU*t*23)) + noise(t, 40, 480)*.18, .68, .85, True)
    put('rotor', .28*np.sin(TAU*t*73.333333) + .14*np.sin(TAU*t*146.666667)
        + .19*noise(t, 57, 290) + .064*noise(t, 790, 4300)*(.8+.3*np.cos(TAU*t*8)), .71, .9, True)
    put('lamp', .49*np.sin(TAU*t*100)+.16*np.sin(TAU*t*200)+.05*np.sin(TAU*t*3600)
        + .27*noise(t, 41, 173) + .047*noise(t, 1490, 5900), .61, .72, True)
    put('belt', .19*np.sin(TAU*t*220)+.11*np.sin(TAU*t*440)+.33*noise(t, 140, 790)
        + .092*noise(t, 739,3810)*(.65+.5*np.sin(TAU*t*6)), .615, .9, True)
    put('tyres', (noise(t, 186, 2670)*.19+noise(t, 1230, 7810)*.107+noise(t, 54, 179)*.29)
        * np.exp(-((t-1.27)/.63)**2), .59)
    put('tram', sum(mode(t, a, f, .44, g) for a in [0,.35] for f,g in
        [(817,.57),(1650,.27),(1931,.16),(3102,.11)]) + burst(t, .12, 440, 2740, .79, .092, .22), .61)
    t = time(.68)
    put('drip', mode(t, 0, 1270, .029, .48, -.73, .017) + metal(t, .006, 1750, .038, .19), .39)


def damage():
    # Eine aufreissende Glasfläche, dann aufschlagende Bruchstücke. Keiner der
    # vier Würfe teilt sich die Lage und Grösse der Splitter mit einem anderen.
    for i in range(4):
        t = time(1.16)
        glass = burst(t, 0, 390, 5200, .032, .73) + burst(t, .009, 2700, 14100, .058, .53)
        glass += mode(t, .002, 262+27*i, .038, .61, 1.36)
        for j in range(37):
            u = rnd.uniform(0, 1)
            delay = .018 + .84*u*u
            f = rnd.uniform(1090, 3900)
            glass += metal(t, delay, f, rnd.uniform(.031,.121), (.43-.24*u)*rnd.uniform(.3,1))
            if j%4 == 0:
                glass += mode(t, delay+.031, f*1.13, .066, .12)
        put(f'paneBreak{i}', echo(glass, (.069,.18),(.153,.083)), .9, 1.25)

        # Das Vorschaltgerät setzt dreimal aus, bevor der dünne Glaskolben platzt.
        t = time(.739)
        arc = sum(burst(t, d, 3170, 13800, .012, amp) for d,amp in
                  [(0,1.23),(.023,.61),(.058,.81)])
        arc += mode(t, .004, 100, .054, .43, .19) + mode(t, .027, 3710+73*i, .047, .48, -.16)
        arc += sum(metal(t, rnd.uniform(.083,.49), rnd.uniform(2300,4020), .04, .31) for _ in range(12))
        put(f'lampBreak{i}', arc + metal(t, .15, 476+37*i, .122, .38), .78, 1.31)

        # Fasern brechen nacheinander. Der zweite Treffer löst den äusseren
        # Wickel und versetzt den hohlen Pappkern in Schwingung.
        for large in (False, True):
            t = time(.863 if large else .456)
            tear = mode(t, 0, 89+8*i, .092 if large else .044, .82, 1.65)
            tear += burst(t, 0, 180, 950, .045, .57)
            for j in range(20 if large else 11):
                a = .008+j*.017+rnd.uniform(0,.008)
                tear += burst(t, a, 870+51*j, 9900, .008, rnd.uniform(.18,.48))
            if large:
                tear += mode(t, .145, 116+i*4, .166, .54, .68, .057)
                tear += burst(t, .24, 331, 5240, .136, .25, .058)*(1+.63*np.sin(TAU*t*15))
            put(('rollBurst' if large else 'rollTear')+str(i), tear, .87 if large else .73)

        # Tritt auf einer frei tragenden Stahlplatte. Der aufgeschraubte Rost
        # klingelt wesentlich länger nach als der massive Hallenboden.
        t = time(.428)
        plate = burst(t, 0, 55, 381, .036, .64) + mode(t, .001, 102+6*i, .077, .77, .83)
        plate += metal(t, .006, 515+18*i, .107, .57) + metal(t, .047+.004*i, 1020, .05, .27)
        plate += burst(t, .052, 550, 3600, .029, .28, .007)
        put(f'grateStep{i}', echo(plate, (.027,.17),(.069,.09)), .61)

    # Zweiklang des Warngebers. Der Antrieb beschleunigt an der Schiene,
    # die Lamellen klappern gegeneinander und der Anschlag bleibt separat.
    t = time(.54)
    siren = sum(mode(t, d, f, .122, a, .026, .021, .004)
                for d,f in [(0,880),(.237,659.25)] for f,a in [(f,.52),(f*2,.15),(f*3,.072)])
    put('gateWarn', siren+metal(t, 0, 380, .04, .26), .76)
    for opening in (True, False):
        seconds = .85 if opening else 1.15
        t = time(seconds)
        u = t/seconds
        motor = np.sin(TAU*(85*t+(52 if opening else -23)*t*u))*.44
        motor += noise(t, 127, 1220)*.19 + noise(t, 1400, 6300)*.076
        motor *= np.minimum(1,u*11)*np.minimum(1,(1-u)*9)
        for j in range(15):
            at = seconds*(j/15)**(.83 if opening else 1.06)
            motor += metal(t, at, 361+37*(j%4), .041, .39)
        if opening:
            motor += metal(t, .763, 209, .083, .77)
        put('gateOpen' if opening else 'gateClose', motor, .77)
    t = time(.69)
    stop = mode(t, 0, 59, .096, .91, 2.24) + burst(t, .003, 89, 1100, .073, .57)
    stop += sum(metal(t, d, f, .11, a) for d,f,a in [(0,168,.95),(.048,314,.6),(.113,791,.39),(.19,301,.22)])
    put('gateStop', echo(stop, (.052,.25),(.108,.12)), .94, 1.32)

    # Stempelplatte, Verformung des Blechs und ein im Holz festsitzender Stiel.
    t = time(.921)
    clang = mode(t, 0, 83, .098, .93, 2.15) + burst(t, .004, 145, 2470, .036, .63)
    clang += sum(metal(t, d, f, decay, a) for d,f,decay,a in
                 [(0,618,.183,.96),(.009,1099,.139,.69),(.032,241,.19,.62),(.176,398,.12,.33)])
    clang += burst(t, .026, 550, 6580, .052, .36)
    clang += mode(t, .222, 332, .147, .21, -.4, .11)*(.62+.37*np.cos(TAU*17*t))
    put('stampTable', echo(clang, (.032,.18),(.116,.12)), .97, 1.28)


def locations():
    # Auf dem Turm moduliert der Wind die Pfeiftöne der Abspannseile.
    t = time(4)
    gust = .6+.23*np.sin(TAU*t*.5)+.16*np.sin(TAU*t*.75+.03)
    wire = np.sin(TAU*516*t+9*np.sin(TAU*t*.5))+.58*np.sin(TAU*799*t+11*np.sin(TAU*t*.75))
    put('roofWind', (.26*noise(t, 67, 620)+.11*noise(t, 720, 6600))*gust
        + .054*wire*gust**3, .73, loop=True)
    t = time(1.75)
    rope = noise(t, 310, 4450)*(.122+.068*np.sin(TAU*88*t))
    rope += .142*np.sin(TAU*628*t+2.1*np.sin(TAU*4*t))
    for d in (.015, .08, .45, .52, .884, .96, 1.33, 1.395):
        rope += metal(t, d, rnd.uniform(324, 396), .069, .64)
    put('liftCable', rope, .73, loop=True)
    t = time(2)
    drive = sum(a*np.sin(TAU*f*t+.23*np.sin(TAU*4*t)) for f,a in
                [(51,.16),(102,.54),(306,.23),(487,.096),(1280,.051)])
    put('liftDrive', drive+.088*noise(t, 71, 680), .66, loop=True)
    t = time(.823)
    put('breakerOff', metal(t, 0, 276, .048, .81)+metal(t, .062, 836, .033, .58)
        + mode(t, .068, 37, .17, .69, 5.7, .119)+burst(t, .077, 1240, 11420, .033, .48), .86)
    t = time(1.032)
    put('breakerOn', metal(t, 0, 194, .08, .92)+metal(t, .126, 406, .033, .66)
        + mode(t, .127, 100, .256, .47, -.64, .078)+mode(t, .129, 300, .19, .27, -.64, .078)
        + burst(t, .112, 71, 1250, .156, .16), .84)
    t = time(.629)
    put('tapeStart', metal(t, 0, 347, .024, .84)+metal(t, .043, 821, .022, .42)
        + mode(t, .038, 389, .12, .17, -.94, .071)+burst(t, .069, 790, 6800, .17, .162), .68)
    t = time(.296)
    put('squelch', burst(t, .003, 740, 4490, .046, .48)+mode(t, .015, 1220, .038, .2, -.27), .57)

    # Die Speichenreibung trägt das hohe Schleifen der Spurkränze. Die
    # unregelmässigen Schienenstösse kommen vom Drehgestell in zwei Paaren.
    t = time(2.4)
    track = noise(t, 51, 483)*.21+noise(t, 920, 6330)*.047
    track += .066*np.sin(TAU*1570*t+6*np.sin(TAU*t/2.4))*(.5+.5*np.sin(TAU*t/1.2))**2
    for j in range(4):
        for d in (.008+j*.6, .172+j*.6):
            track += mode(t, d, 89, .046, .92, 1.45)+metal(t, d+.013, 367, .098, .69)
    put('railRun', track, .82, loop=True)
    t = time(.316)
    put('contactArc', sum(burst(t, d, 2470, 14140, .007, a) for d,a in
        [(0,.96),(.012,.52),(.039,.81),(.054,.78),(.117,.29),(.177,.25)])
        + mode(t, 0, 100, .057, .26, 2.17), .8, 1.56)
    t = time(1.429)
    put('lineBell', sum(mode(t, d, f, .371, g) for d in (0,.227) for f,g in
        [(676,.83),(1082,.48),(1411,.52),(1729,.38),(2651,.195),(3215,.11)])
        + metal(t, 0, 451, .041, .29)+metal(t, .226, 491, .043, .34), .74)
    t = time(1.059)
    put('airValve', metal(t, 0, 319, .043, .76)+burst(t, .021, 1280, 8700, .223, .41, .029)
        + burst(t, .084, 285, 5800, .328, .29, .125)+mode(t, .177, 510, .18, .126, .71, .225), .76)
    t = time(.705)
    put('railPoints', metal(t, 0, 213, .068, .63)+burst(t, .033, 362, 3461, .119, .32, .033)
        + mode(t, .189, 72, .071, .95, 2.6)+metal(t, .198, 549, .171, .84)
        + metal(t, .285, 406, .11, .55), .88)
    t = time(.833)
    put('coupler', mode(t, 0, 58, .13, .94, 2.88)+metal(t, .014, 367, .196, .81)
        + metal(t, .103, 271, .104, .65)+metal(t, .276, 882, .131, .46), .92)

    # Am Kai überlagern sich die langen Wellen der Limmat mit kurzen
    # aufsteigenden Luftblasen, die erst an der Spundwand hörbar werden.
    t = time(5)
    wash = .2+.75*(.5+.5*np.sin(TAU*.4*t+.62*np.sin(TAU*.2*t)))**2
    water = .18*noise(t, 59, 436)+(.22*noise(t, 305, 1950)+.087*noise(t, 1960, 9200))*wash
    for _ in range(82):
        d = rnd.uniform(.012,4.85)
        water += mode(t, d, rnd.uniform(361, 2270), .016, .23*wash[int(d*SR)], -.47, .009)
    put('quayWater', water, .69, loop=True)
    t = time(1.462)
    gull = np.zeros_like(t)
    for d,span,f in [(0,.54,1087),(.58,.27,1150),(.89,.39,901)]:
        u = np.clip((t-d)/span, 0, 1)
        phi = TAU*np.cumsum(f*(1.16-.56*u+.07*np.sin(TAU*2*u)+.041*np.sin(TAU*18*t)))/SR
        gull += (.43*np.sin(phi)+.21*np.sin(2*phi)+.09*np.sin(3*phi)+.059*noise(t, 950, 3640))*np.sin(np.pi*u)**1.7
    put('gullCry', echo(gull, (.116,.22)), .6)
    t = time(2.5)
    idle = sum(a*np.sin(TAU*f*t+.27*np.sin(TAU*4*t)) for f,a in
               [(28,.3),(56,.48),(84,.26),(112,.17),(224,.096)])
    put('boatEngine', idle*(.64+.23*np.sin(TAU*14*t)+.09*np.sin(TAU*28*t))
        + noise(t, 73, 765)*.17*(.7+.3*np.sin(TAU*28*t)), .74, loop=True)
    t = time(2.221)
    horn = sum(g*np.sin(TAU*f*(t+.002*np.exp(-t/.048))) for f,g in
               [(109,.58),(110,.21),(164,.55),(218,.27),(328,.28),(436,.16),(654,.08),(872,.043)])
    horn *= np.clip(t/.113,0,1)*np.exp(-np.maximum(t-.76,0)*6)
    put('shipHorn', echo(horn, (.249,.26),(.383,.16),(.533,.081)), .74)
    t = time(.612)
    put('chainLoad', sum(metal(t, d, f, .136, a) for d,f,a in
        [(0,269,.72),(.024,781,.58),(.067,1293,.48),(.116,433,.8),(.167,1197,.56),(.22,594,.39)])
        + mode(t, .125, 87, .108, .67, 1.48), .86)
    t = time(1.5)
    winch = .25*np.sin(TAU*112*t)+.19*np.sin(TAU*336*t)+.096*np.sin(TAU*672*t)
    winch += (.65+.35*np.sin(TAU*12*t))*noise(t, 320, 3880)*.23
    put('winchWheel', winch, .68, loop=True)

    # Rohrpost und Tresor haben verschiedene mechanische Quittierungen.
    t = time(3)
    put('pipeAir', .22*noise(t, 80, 530)+.086*noise(t, 1480, 6600)+.13*np.sin(TAU*158*t)
        + .07*np.sin(TAU*351*t+.5*np.sin(TAU*t)), .66, loop=True)
    t = time(.923)
    put('capsuleSend', metal(t, 0, 617, .038, .64)+mode(t, .047, 78, .097, .87, 3.67)
        + burst(t, .047, 366, 8100, .18, .46)+mode(t, .104, 241, .172, .45, 2.49, .127), .88)
    t = time(1.25)
    tube = .17*noise(t, 216, 2670)+.126*np.sin(TAU*316*t)+.112*np.sin(TAU*632*t)
    for j in range(5):
        tube += mode(t, j*.25, 212, .038, .53, .83)+metal(t, .023+j*.25, 971, .036, .28)
    put('inTube', tube, .71, loop=True)
    t = time(.741)
    put('capsuleCatch', burst(t, 0, 401, 6280, .061, .45)+mode(t, .087, 113, .11, .89, 1.25)
        + metal(t, .105, 662, .17, .77)+metal(t, .268, 1286, .073, .29), .88)
    t = time(2.25)
    put('vaultVent', .196*noise(t, 49, 220)+.041*noise(t, 840, 4300)+.23*np.sin(TAU*80*t)
        + .046*np.sin(TAU*400*t+.3*np.sin(TAU*t/2.25)), .56, loop=True)
    t = time(1.36)
    pins = sum(metal(t, d, 374+j*51, .095, .67)+mode(t, d, 94, .062, .72, .91)
               for j,d in enumerate([0,.116,.217,.302,.38,.449,.513,.573]))
    put('vaultBolts', pins+metal(t, .715, 203, .29, .98)+mode(t, .708, 48, .154, 1, 2.21)
        + burst(t, .744, 54, 1940, .124, .29), .94)
    t = time(.543)
    put('register', sum(metal(t, i*.06, 1429-i*61, .018, .51)+burst(t, i*.06+.014, 470, 8106, .023, .24)
        for i in range(6))+mode(t, .362, 209, .054, .51, .46), .69)
    t = time(.605)
    put('verified', sum(mode(t, d, f, .115, .62)+mode(t, d, f*3, .046, .085)
        for d,f in [(0,587.33),(.123,880),(.245,1174.66)]), .63)


def soloists():
    # Fünf Instrumente in D, nach ihrer eigenen Anschlagsphase gestimmt.
    t = time(1.84)
    put('celesta', sum(mode(t, 0, 587.33*f, d, a, .002, .04, .004) for f,d,a in
        [(1,.46,.71),(1.003,.43,.35),(2.74,.14,.31),(4.1,.075,.14),(6.13,.031,.08)])
        + burst(t, 0, 2360, 6070, .009, .084), .71)
    t = time(.841)
    put('marimba', sum(mode(t, 0, 293.665*f, d, a, .01, .019, .002) for f,d,a in
        [(1,.168,.81),(3.984,.081,.28),(9.14,.032,.13)])+burst(t, 0, 151, 1460, .013, .24), .79)
    t = time(1.395)
    phi = TAU*293.665*t+.124*np.sin(TAU*5.2*t)
    reed = sum(a*np.sin(phi*h) for h,a in [(1,.65),(2,.098),(3,.31),(5,.109),(7,.072)])
    put('reed', (reed+.045*noise(t, 842, 4800))*envelope(t, 0, .48, .066), .68)
    t = time(1.723)
    bow = TAU*146.832*t+.16*np.sin(TAU*4.7*t)
    strings = sum(a*np.sin(h*bow+.42*h) for h,a in enumerate([0,.45,.38,.25,.21,.14,.16,.086,.092,.061,.04]))
    put('cello', (strings+.071*noise(t, 261, 4470))*envelope(t, 0, .53, .093), .73)
    t = time(1.652)
    tine = TAU*293.665*t+.87*np.sin(TAU*2.004*293.665*t)*np.exp(-t*6)
    put('piano', (.71*np.sin(tine)+.24*np.sin(2*tine)+.108*np.sin(4.02*tine))*envelope(t,0,.48,.004)
        + burst(t, 0, 317, 2365, .012, .128), .71)


def detail():
    # Magazinlippe, hohler Kasten und Feder klappern auf dem Boden aus.
    t = time(.531)
    drop = np.zeros_like(t)
    for d, a, f in [(0,1,1031),(.034,.6,793),(.143,.43,1210),(.208,.29,840),(.261,.17,988),(.293,.09,1123)]:
        drop += a*(metal(t, d, f, .082, .74)+mode(t, d, 318, .023, .67, .11)
                   + burst(t, d+.004, 253, 2745, .012, .36)+metal(t, d+.007, 2354, .039, .36))
    put('emptyMag', echo(drop, (.019,.151), (.037,.13)), .81)
    t = time(.327)
    put('magPouch', burst(t, 0, 280, 1590, .09, .43, .026)+burst(t, .089, 1930, 6100, .037, .21, .015)
        + mode(t, .152, 131, .044, .73, .51)+burst(t, .151, 102, 790, .021, .39), .63)
    t = time(.316)
    rolls = sum(mode(t, d, f, .076, .41, bend, .063)+mode(t, d, 2.12*f, .049, .24, bend, .063)
                for d, f, bend in [(0,732,.88),(.054,847,.64)])
    pawl = sum(metal(t, d, 2145-55*i, .019, .41) for i,d in enumerate([0,.009,.021,.036,.056,.086,.128,.179]))
    put('pulleyPair', rolls+pawl+burst(t, .011, 1620, 5410, .11, .089), .77)
    t = time(.365)
    ports = sum(mode(t, d, f, .036, .59, 1.72)+burst(t, d, 490, 9140, .014, .67)
                for d,f in [(0,139),(.012,107)])
    put('muzzleBrake', echo(ports+burst(t, .024, 190, 2610, .053, .16), (.032,.237), (.072,.15)), .94, 1.6)

    # Ein harter Absatz, gefolgt vom Ballen. Der Raum kommt erst im Spiel dazu.
    for i in range(4):
        t = time(.29)
        toe = .068+i*.007
        heel = mode(t, 0, 184+i*13, .033, .81, .42)+mode(t, .002, 986-i*38, .029, .41)
        sole = burst(t, 0, 456, 6121, .012, .44)+burst(t, toe, 325, 4370, .024, .24)
        put('marbleStep'+str(i), heel+sole+mode(t, toe, 143+i*5, .039, .47, .32), .79)

    # Gussrollen rucken an, rutschen über drei Fugen und landen im Anschlag.
    t = time(1.09)
    motion = np.clip(t/.06,0,1)*np.clip((.85-t)/.16,0,1)
    roll = (.24*noise(t, 56, 244)+.071*noise(t, 421, 2214))*(.69+.22*np.sin(TAU*17*t))*motion
    seams = sum(metal(t, d, 441, .037, .33)+mode(t, d, 111, .038, .54) for d in [0,.18,.321,.492,.633])
    put('cart', roll+seams+mode(t, .62, 1204, .084, .17, -.14, .09)
        +mode(t, .822, 86, .065, .92, .26)+metal(t, .822, 538, .074, .71), .82)
    for name, length, base in [('steam',2.49,1250),('blowdown',1.64,656)]:
        t = time(length)
        air = np.minimum(t/.062,1)*np.minimum((length-t)/.36,1)
        sibilant = .196*noise(t, base, 9830)+.176*noise(t, 193, 826)
        jet = air*(.062*np.sin(TAU*(base*t-.042*base*t*t))+sibilant*(.94+.06*np.sin(TAU*21.8*t)))
        put(name, jet+metal(t, 0, 874, .049, .48)+burst(t, .027, 128, 2207, .11, .38)
            +mode(t, length-.192, 119, .051, .47, .73), .84)

    t = time(1.72)
    drive = (.19*noise(t, 71, 355)+.14*np.sin(TAU*119*t))*np.minimum(1,t/.12)*np.minimum(1,(1.72-t)/.329)
    chain = sum(metal(t, i*.081, 782+(i%4)*87, .094, .45)
                +metal(t, i*.081+.027, 1784, .045, .28) for i in range(18))
    put('chainRun', drive+chain+metal(t, 1.421, 384, .084, .79), .84)
    for name, length, count, pitch in [('counter',1.24,27,1096), ('sorter',1.31,12,499)]:
        t = time(length)
        hum = np.sin(TAU*pitch*.137*t)*.137*np.minimum(1,t/.09)*np.minimum(1,(length-t)/.3)
        slap = sum(burst(t, d, 420, 5725, .016, .28)+mode(t, d, pitch-39*(i%4), .017, .32)
                   for i,d in enumerate(np.linspace(0, length-.243, count)))
        put(name, hum+slap+mode(t, length-.212, 191, .041, .64)+metal(t, length-.191, pitch, .047, .51), .76)


def night_shift():
    """Vier eigenständige Aufnahmen pro Abzug, auch für die Sonderfunktionen."""
    for i, j in enumerate((1., .971, 1.036, 1.012)):
        k = rnd.uniform(.94, 1.06)
        # Wechselnde Fensterseite, dünnere Läufe und die Feder der zweiten Korrex.
        t = time(.281)
        pair = (burst(t, 0, 2500, 12700, .006, 1.08)+burst(t, .004, 510, 3310, .018, .41)
                +mode(t, .001, 167*j, .023, .84, 2.65, .005)+metal(t, .016*k, 1638*j, .02, .49)
                +metal(t, .054*k, 922*j, .016, .39)+mode(t, .058, 363, .024, .23))
        put(f'dual{i}', pair, .865, 1.23)

        # Zwei parallele Läufe im Holzschaft. Für den Doppelabzug liegen die
        # Zündungen dicht beieinander, mit getrennten Druck- und Mündungsanteilen.
        t = time(.647)
        def barrel(d, pitch):
            return (burst(t, d, 600, 13500, .007, 1.35)+burst(t, d+.003, 231, 1130, .031, .65)
                    +mode(t, d, pitch*j, .052, 1.42, 3.6, .008)
                    +mode(t, d+.012*k, 137*j, .087, .69, .42)
                    +burst(t, d+.005, 58, 188, .074, .5)+burst(t, d+.042, 700, 7200, .051, .19))
        # Der unbenutzte Nachbarlauf klingt auf zwei Eigenfrequenzen mit.
        left = (barrel(0, 79)+metal(t, .084*k, 458*j, .045, .31)
                +mode(t, .018, 416*j, .061, .43, .071, .019)
                +mode(t, .031, 1087*j, .051, .26, .03, .013)
                +mode(t, .073, 837*j, .032, .81, .11, .007, .003))
        put(f'double{i}', echo(left, (.018, .19), (.074, .24)), .964, 1.19)
        pair = left+barrel(.013*k, 69)+mode(t, .016, 49, .11, .86, .76)
        put(f'both{i}', echo(pair, (.043, .23), (.093, .17)), .994, 1.32)

        # Das Gurtglied springt nach dem Rücklauf ab. Die nächste Patrone
        # rastet noch vor dem darauf folgenden Schuss hörbar ein.
        t = time(.235)
        lmg = (mode(t, 0, 94*j, .034, 1.13, 1.7, .009)+burst(t, 0, 150, 800, .017, .71)
               +burst(t, 0, 3700, 11900, .009, .75)+mode(t, .004, 262, .031, .39, .3)
               +metal(t, .027*k, 535*j, .023, .53)+metal(t, .049*k, 2590*j, .023, .46)
               +metal(t, .061*k, 1390*j, .009, .27))
        put(f'lmg{i}', lmg, .88, 1.43)

        t = time(.474)
        rip = (burst(t, 0, 3160, 14000, .004, 1.18)+burst(t, .008, 1200, 3700, .011, .65)
               +mode(t, .001, 123*j, .045, .84, .53, .022)+mode(t, .002, 371*j, .044, .53, 1.2, .006)
               +burst(t, .006, 313, 860, .05, .26)+metal(t, .016, 834*j, .056, .32)
               +mode(t, .053*k, 2018*j, .076, .14, .021))
        put(f'lever{i}', echo(rip, (.066, .29), (.099, .112)), .939, 1.27)

        t = time(.191)
        snap = (burst(t, 0, 900, 9400, .006, 1.12)+mode(t, .001, 289*j, .015, .86, 2.04, .003)
                +metal(t, .01, 3490, .009, .51)+metal(t, .038*k, 1761*j, .011, .55)
                +burst(t, .018*k, 139, 380, .02, .33))
        put(f'compact{i}', snap, .84, 1.09)

        # Sechs Rauschlagen der früheren Ventilgeräusche.
        rnd.standard_normal(6 * round(.384 * SR))
        t = time(.219)
        tap = (metal(t, 0, 976*j, .009, .95)+mode(t, 0, 341*j, .014, .78, 1.16, .004)
               +burst(t, .002, 3730, 13970, .012, .39)+metal(t, .023*k, 3057*j, .011, .42)
               +burst(t, .032, 1380, 7240, .023, .09))
        put(f'nail{i}', tap, .55)
        put(f'pressure{i}', tap+mode(t, .002, 108*j, .029, .84, 3.6, .004)
            +burst(t, .012, 862, 7984, .034, .42)+metal(t, .049, 870*j, .026, .62), .861, 1.34)

        # Am Ende des Schwungs federt die Stange in der Hand. Das getroffene
        # Material erklingt zusätzlich am Auftreffpunkt.
        t = time(.332)
        grip = (burst(t, 0, 183, 1143, .026, .41)+mode(t, .001, 203*j, .025, .63, 1.17)
                +mode(t, .002, 865*j, .068, .27)+mode(t, .004, 1865*j, .036, .12))
        put(f'bar{i}', grip, .49)
        put(f'heave{i}', grip+mode(t, .002, 74*j, .042, .89, 1.39)
            +metal(t, .014*k, 408*j, .102, .41), .72)

        # Oberflächenkontakte enthalten keine Anflugzeit. Die Entfernung und
        # die Wandreflexion berechnet die Laufzeitmischung.
        t = time(.407)
        # Der entfernte Farbkontakt verbrauchte drei Lagen und 17 Tropfen.
        rnd.standard_normal(2 * len(t))
        rnd.random(17 * 3)
        rnd.standard_normal(len(t))
        put(f'nailHit{i}', metal(t, 0, 1890*j, .076, .8)+mode(t, .004, 181*j, .028, .66, .63)
            +burst(t, .001, 357, 1580, .017, .64)+metal(t, .027*k, 4368*j, .026, .31), .852)
        put(f'barHit{i}', mode(t, 0, 86*j, .048, 1.4, 1.61)+metal(t, 0, 442*j, .151, .89)
            +metal(t, .008, 1098*j, .105, .51)+burst(t, .018*k, 243, 6183, .031, .4), .968, 1.32)
        drop = sum(a*(metal(t, d*k, f*j, .051, .56)+burst(t, d*k, 250, 1620, .014, .51)
                      +mode(t, d*k, 152*j, .025, .78)) for d,f,a in [(0,580,1),(.044,1546,.73),(.126,946,.42),(.191,1681,.22)])
        put(f'gunDrop{i}', drop, .85)


def hardware():
    # Unterschiedliche Mechanik beim Öffnen, Laden und Einrasten.
    t = time(.326)
    put('swing', burst(t, 0, 83, 878, .062, .46, .089)+burst(t, .021, 1140, 6500, .043, .38, .072)
        +mode(t, .018, 181, .11, .27, 1.18, .056, .051), .59)
    put('shove', mode(t, 0, 96, .037, .63, 1.43)+burst(t, 0, 98, 790, .038, .43), .65)
    put('feedBelt', sum(metal(t, i*.031, 1393+i%3*648, .024, .49)+mode(t, i*.031, 302, .023, .53)
                    for i in range(7))+burst(t, 0, 773, 3889, .181, .12), .718)
    put('lid', metal(t, 0, 368, .089, .83)+metal(t, .067, 1801, .032, .57)
        +mode(t, .076, 86, .037, .64, 1.82)+burst(t, .064, 197, 1916, .018, .48), .88)
    put('valve', metal(t, 0, 1242, .021, .59)+burst(t, .008, 1211, 11648, .078, .42, .014)
        +mode(t, .011, 527, .062, .37, 2.48, .032)+metal(t, .158, 1791, .019, .38), .724)
    # Zweite, waffenspezifische Ebene unter dem Kontakt der Hand. Tonhöhen,
    # Reibung und Abstand der Rastpunkte folgen den verschiedenen Bauformen.
    parts = dict(pistol=(721, .041, 1668, 1), dual=(958,.034,2308,2), mp=(1297,.057,716,3),
                 bow=(386,.109,1473,5), revolver=(1643,.082,3021,6), rifle=(553,.136,1890,2),
                 pump=(321,.088,773,3), carbine=(906,.075,1652,2), compact=(1824,.033,2468,1),
                 double=(473,.077,1357,2), lmg=(306,.147,890,5), lever=(573,.119,1054,3),
                 nail=(2012,.046,1447,4), bar=(612,.062,1211,1))
    for gun,(f,d,lock,n) in parts.items():
        if gun == 'bar':
            rnd.standard_normal(4 * len(t))  # ausgemusterter Rahmen vor dem Hebel
        rub = burst(t, 0, f*.4, f*3, d*.61, .23, d*.36)
        teeth = sum(metal(t, d*i/n, f*(1+.038*i), .014, .46) for i in range(n))
        close = metal(t, d, lock, .041, .64)+mode(t, d, 64+f*.157, .032, .62, .78)
        if gun == 'bow':
            close += mode(t, d, 437, .074, .67, -.45, .033)
        put('frame_'+gun, rub+teeth+close, .71)
    t = time(.439)
    cloth = burst(t, 0, 340, 2630, .081, .39, .014)+burst(t, .073, 910, 6180, .039, .21, .013)
    rounds = sum(metal(t, d, f, .041, .48) for d,f in [(0,1788),(.031,2147),(.051,2909),(.104,3467)])
    sling = mode(t, .026, 152, .042, .81, .61)+metal(t, .065, 651, .025, .62)
    put('lootAmmo', rounds+cloth+mode(t, .137, 319, .03, .51), .67)
    put('lootGun', cloth+sling+metal(t, .165, 1437, .038, .69), .76)
    put('lootSwap', sling+metal(t, .032, 462, .049, .61)+cloth+metal(t, .192, 1134, .057, .87)
        +mode(t, .201, 219, .041, .75, .9), .83)
    put('ammoBox', rounds+metal(t, 0, 417, .097, .72)+mode(t, 0, 101, .061, .95, 1.31)
        +sum(metal(t, .16+i*.018, 1310+i*254, .049, .48) for i in range(6)), .84)
    put('lootFull', cloth*.6+mode(t, 0, 365, .047, .57)+mode(t, .113, 274, .041, .62), .5)
    put('callSwitch', metal(t, 0, 1641, .017, .62)+mode(t, .014, 183, .032, .71, .51)
        +metal(t, .092, 847, .05, .41)+mode(t, .116, 1153, .074, .45), .73)
    put('enemyReload', metal(t, 0, 615, .051, .85)+burst(t, .019, 873, 7210, .098, .33, .039)
        +metal(t, .109, 1351, .074, .61)+mode(t, .113, 282, .043, .74), .834)
    put('scopeWarn', mode(t, 0, 1273, .118, .62, -.42, .074)+mode(t, .056, 2471, .087, .31, -.18, .062)
        +metal(t, .007, 3114, .025, .41)+burst(t, 0, 1210, 7760, .047, .14), .779)
    put('heavyWarn', mode(t, 0, 101, .087, .72, 1.16)+metal(t, 0, 547, .064, .81)
        +metal(t, .087, 281, .076, .93)+metal(t, .101, 1334, .034, .76)
        +burst(t, .027, 533, 4108, .06, .24), .937, 1.26)

    # Hofdurchfahrt. Die akustischen Impulse hängen am Fahrweg des Lasters.
    t = time(.71)
    put('reverseGear', metal(t, 0, 321, .093, .76)+mode(t, .013, 73, .083, 1.02, 1.21)
        +burst(t, .074, 443, 4533, .113, .43, .017)+metal(t, .148, 450, .057, .59), .897)
    signal = np.minimum(t/.009, 1)*np.clip((.219-t)/.022, 0, 1)
    put('reversePulse', signal*(np.sin(TAU*1083*t)+.19*np.sin(TAU*2166*t))
        +metal(t, .222, 781, .012, .16), .56)
    put('dockBrake', burst(t, 0, 1170, 9040, .132, .58, .022)
        +mode(t, .028, 438, .114, .42, .51, .077)+mode(t, .194, 61, .097, 1.02, .82)
        +metal(t, .201, 308, .138, .78)+metal(t, .284, 960, .113, .39), .917)
    put('newsstand', burst(t, 0, 585, 5808, .121, .27, .022)
        +sum(burst(t, d, 1314, 9844, .031, .43, .003)+mode(t, d, 232, .025, .43)
             for d in (.03,.084,.171,.192,.331))+mode(t, .294, 137, .078, .58, .37), .771)


def overtime():
    # Der Knall ist ein scharfes Doppelereignis. Die Luftfahne läuft durch
    # drei Resonanzbänder. Rechts und links folgen erst bei der Wiedergabe.
    for j in range(4):
        pitch = [1.03, .972, 1.097, .918][j]
        t = time(.263)
        crossing = .042 + j*.003
        x = (t-crossing)/.013
        sweep = np.cumsum((1930-1130*np.tanh(x))*pitch)/SR
        wake = (np.sin(TAU*sweep)*.22 + .09*np.sin(TAU*sweep*1.438)
                + .38*noise(t, 850, 4300) + .23*noise(t, 2520, 12500))
        wake *= np.exp(-abs(x)*np.where(x < 0, 2.1, .37))
        hit = burst(t, crossing-.003, 2830, 14800, .005, .97, .0001)
        hit += mode(t, crossing, 270*pitch, .019, .84, 1.9, .006)
        hit += burst(t, crossing+.011, 770, 3600, .008, .48)
        put(f'whiz{j}', wake+hit, .88, 1.14)

        t = time(.247)
        slap = burst(t, 0, 155, 840, .018, .74) + burst(t, 0, 1273, 3974, .009, .23)
        body = mode(t, .002, 126*pitch, .023, .83, 1.38, .009)
        action = metal(t, .026, 2037*pitch, .009, .54) + metal(t, .061, 868*pitch, .016, .46)
        put(f'kurier{j}', slap+body+action, .69)
        t = time(.682)
        crack = burst(t, 0, 2310, 13140, .014, 1.18) + burst(t, .007, 370, 2080, .028, .74)
        knock = mode(t, 0, 71*pitch, .089, 1.49, 2.81, .019)
        knock += mode(t, .008, 153, .075, .77, .42)+burst(t, .004, 81, 248, .087, .55)
        shoulder = metal(t, .061, 1196*pitch, .018, .37)+mode(t, .091, 213, .058, .59)
        shoulder += mode(t, .003, 2511*pitch, .051, .23)
        put(f'prisma{j}', echo(crack+knock+shoulder, (.038,.17),(.103,.073)), .93, 1.4)

        # Ohne Sprachsample. Schmale Rauschbänder der Mundhöhle über weichem
        # Luftstrom, ein kurzer Kehllaut beim Ausatmen. Pro Atemzug andere Dauer.
        length = [.921, .832, .875, .962][j]
        t = time(length)
        u = t/length
        breath = (.21*noise(t, 152, 315)+.40*noise(t, 458, 688)
                  +.26*noise(t, 1020, 1320)+.13*noise(t, 2800, 5770))
        breath *= np.sin(np.pi*u)**1.65 * (1+.078*np.sin(TAU*(12*u+.32*np.sin(41*u))))
        put(f'inhale{j}', breath*(1-u)**.43 + burst(t, .023, 702, 1522, .044, .071,.021), .53)
        stream = .27*noise(t, 185, 455)+.27*noise(t, 795, 1205)+.092*noise(t, 1986, 3893)
        intone = np.cumsum((117-28*u+1.23*np.sin(52*t))*pitch)/SR
        throat = sum(a*np.sin(TAU*intone*n) for n,a in [(1,.22),(2,.23),(3,.116),(5,.066)])
        breath = stream*(.62+.38*np.sin(np.pi*u)) + throat*np.exp(-7*u)
        put(f'exhale{j}', breath*np.minimum(1,t/.052)**1.5*np.exp(-2.39*u)*(1-u), .65)
        t = time(.327)
        pulse = mode(t, .008, 60*pitch, .048, .93, .64, .026, .011)
        pulse += mode(t, .011, 125*pitch, .033, .38, .39, .011, .008)
        pulse += burst(t, 0, 64, 315, .054, .167, .021)
        pulse += mode(t, .164, 78*pitch, .038, .62, .61, .018, .008)
        pulse += mode(t, .167, 168*pitch, .026, .25, .31, .013, .008)
        pulse += burst(t, .161, 102, 366, .035, .123, .01)
        put(f'heartbeat{j}', pulse, .76, 1.37)

    t = time(.35)
    put('hardLoad', burst(t,0,2167,13089,.012,.93)+mode(t,.003,154,.021,.91,1.17)
        +metal(t,.009,2766,.021,.49),.76)
    put('softLoad', burst(t,0,183,1098,.023,.65)+mode(t,0,86,.055,1.34,.92)
        +mode(t,.015,273,.042,.53,.73),.79)
    put('rearmGun', metal(t,0,537,.051,.76)+burst(t,.043,628,4037,.094,.27,.032)
        +metal(t,.145,1364,.021,.78)+metal(t,.173,809,.049,.57),.74)
    put('throughWood', burst(t,0,563,3648,.032,.63)+mode(t,0,343,.04,1.14,.43)
        +sum(mode(t,.008*j,1322+j*127,.019,.32,-.23) for j in range(5)),.87)
    put('throughPaper', burst(t,0,1507,11081,.017,.81)+burst(t,.016,912,4424,.04,.31)
        +sum(burst(t,.009*j,623,8160,.008,.41) for j in range(7)),.68)

    t = time(1.11)
    put('doorKick', mode(t,0,72,.105,1.32,1.57)+mode(t,.007,158,.126,.73)
        +burst(t,.006,227,3938,.057,.71)+metal(t,.042,539,.061,.69)
        +metal(t,.093,1417,.074,.44)+mode(t,.273,93,.109,1.09,1.14)
        +metal(t,.39,437,.139,.33)+burst(t,.54,415,1668,.107,.14),.94,1.26)
    snap = burst(t,0,400,3643,.061,.87)+mode(t,0,162,.069,.97,.87)
    for i in range(9):
        tt = .037+i*.069+rnd.uniform(-.018,.022)
        snap += (mode(t,tt,162+(i%4)*123,.044,.63)+burst(t,tt,620,9210,.018,.44))*(1-i*.067)
    put('furnitureBreak', snap,.9,1.16)
    valve = metal(t,.004,327,.193,.72) + metal(t,.013,1154,.082,.66)
    put('waterBurst', valve+burst(t,.014,204,3277,.17,.71)+burst(t,.029,811,8718,.233,.19,.054)
        +sum(mode(t,.06+j*.021,488+167*j,.03,.25,-.48,.007) for j in range(9)),.82)
    put('steamBurst', valve+burst(t,.016,1164,14210,.247,.73,.007)
        +mode(t,.012,1777,.21,.29,-.42,.075),.81)
    put('shortCircuit', sum(burst(t,d,1670,14450,.007,.93)+mode(t,d,100,.014,.71,.37)
        for d in (0,.017,.023,.096,.149,.176,.31,.328,.469)) + metal(t,.54,874,.038,.61),.89)
    rail = sum(metal(t,.036*i,387+130*(i%3),.036,.36) for i in range(5))
    put('secretOpen',rail+burst(t,.053,151,1227,.229,.38,.096)
        +mode(t,.443,91,.105,.96,1.33)+metal(t,.451,673,.093,.71)
        +mode(t,.517,587.33,.187,.29)+mode(t,.682,880,.129,.33),.82)
    t = time(2)
    jet = (.37*noise(t,122,863)+.16*noise(t,866,4280))*(.68+.16*np.sin(9*TAU*t)+.12*np.sin(12.5*TAU*t))
    for j in range(52):
        jet += mode(t, rnd.uniform(.01,1.87),rnd.uniform(713,2920),.015,.16,-.44,.009)
    put('waterJet', jet,.77,loop=True)
    steam = noise(t,1350,10361)*(.231+.039*np.sin(7.5*TAU*t)+.024*np.sin(2*TAU*t))
    put('steamJet', steam+.086*np.sin(TAU*1733*t+4*np.sin(3.5*TAU*t)),.64,loop=True)

    # Zwei diffuse Nachhallfelder. Der erste gerichtete Wurf bleibt direkt
    # im Spiel berechnet. Die vier Faltungskanäle enthalten nur spätere Energie.
    for name,length,offset,decay,cutoff in [('booth',.23,.013,.036,4091),('hall',.82,.037,.147,6310)]:
        for ear in ['L','R']:
            t=time(length)
            lo=noise(t,134,1180)*np.exp(-t/decay)
            air=noise(t,1208,cutoff)*np.exp(-t/(decay*.53))
            u=np.maximum(t-offset,0)
            put(name+ear, (.43*lo+.56*air)*np.minimum(u/.013,1),.51,.47)

    # Stimme der schleichenden Rotation, Schlag der Zählwerke und enges
    # Oktavpaar für den letzten Einsatz im bestehenden Grundton D.
    t=time(.697)
    wobble=2.9*np.sin(TAU*4.8*t)
    put('wireBass', sum(a*np.sin(TAU*f*t+wobble*f*.0018)
        for f,a in [(73.416,.55),(146.832,.34),(220.248,.23),(293.664,.15)])
        *envelope(t,0,.188,.009)+burst(t,0,620,1940,.016,.21),.72)
    put('countWheel',metal(t,0,1897,.021,.66)+mode(t,.003,175,.024,.77)
        +metal(t,.034,2413,.02,.53)+mode(t,.034,376,.038,.46),.74)
    put('brakeBow',sum(a*np.sin(TAU*f*t+.24*np.sin(31*t)) for f,a in
        [(146.83,.36),(147.91,.34),(293.66,.23),(439.68,.116),(586.88,.164)])
        *envelope(t,.001,.277,.076)+burst(t,0,715,2641,.092,.082,.033),.68)
    put('railDrum',mode(t,0,89,.071,1.13,1.46)+metal(t,.005,480,.087,.59)
        +burst(t,0,593,4593,.032,.48)+mode(t,.023,239,.084,.44),.87)


def contacts():
    """Kurze Kontakte ohne Hall und Schalllaufzeit. Ein eigener Zufallsstrom
    hält neue Varianten unabhängig von der Anzahl vorhergehender Aufnahmen."""
    gen = np.random.default_rng(495078)
    for i in range(4):
        pitch = gen.uniform(.92, 1.08)
        gap = gen.uniform(.004, .009)

        def layer(onset, lo, hi, decay, level, rise=.0004):
            return level * noise(t, lo, hi, gen) * envelope(t, onset, decay, rise)

        # Das Gewebe zuerst. Tiefes Gewicht und eine zweite, auch auf
        # kleinen Lautsprechern tragende Lage fallen unmittelbar danach ein.
        for name, duration, base, decay, fabric in [
                ('flesh', .206, 98, .038, .42), ('armHit', .118, 184, .016, .68),
                ('legHit', .149, 134, .024, .57), ('headHit', .103, 241, .013, .16)]:
            t = time(duration)
            x = layer(0, 810, 4580, .008, fabric) + layer(.001, 348, 1730, .013, .54)
            x += mode(t, gap, base*pitch, decay, 1, 2.08, .008)
            x += layer(gap, 115, 686, decay*.82, .59) + layer(gap, 450, 1360, decay*.63, .39)
            if name == 'flesh':
                for a in gen.uniform(.012, .068, 7):
                    x += layer(a, 581, 2540, .004, gen.uniform(.086, .26))
                    x += mode(t, a, gen.uniform(380, 910), .003, .18, -.61, .004)
            elif name == 'headHit':
                x += layer(0, 340, 2970, .006, .81) + mode(t, .002, 597*pitch, .006, .75, .5)
            else:
                x += layer(gap*2, 780, 3830, .014, fabric*.54)
            put(f'{name}{i}', x, .8, 1.28)

        # Verkleidung und kurzer Anschlag ohne das Nachschwingen einer Stahlwand.
        for name, freq, hi, decay in [('plateHit', 161, 1430, .026), ('shieldHit', 382, 3620, .027),
                                      ('visorHit', 716, 5620, .014), ('beltHit', 490, 4870, .018)]:
            t = time(decay * 6)
            x = layer(0, 260, hi, .009, .83) + layer(.002, 104, 774, decay*.8, .55)
            x += mode(t, .001, freq*pitch, decay, .7, .31, .004)
            x += mode(t, gap, freq*1.73*pitch, decay*.48, .4)
            if name == 'beltHit':
                x += layer(.026, 1440, 6150, .009, .41)
            put(f'{name}{i}', x, .77, 1.18)
        t = time(.096)
        put(f'plateCrack{i}', sum(layer(a, 690, 5120, .006, level)
            for a, level in [(0, .89), (gap, .56), (gap*3, .37), (gap*5, .22)]), .73)
        t = time(.62)
        fire = layer(0, 132, 1017, .038, .63) + layer(.003, 740, 5700, .057, .39)
        fire += layer(.014, 232, 2630, .188, .086, .052)
        for a in gen.uniform(.07, .54, 16):
            fire += layer(a, 880, 4950, .003, gen.uniform(.081, .23)*(1-a/.65))
        put(f'igniteBody{i}', fire, .74)


if __name__ == '__main__':
    guns()
    mechanical()
    surfaces()
    theatre()
    score()
    rooms()
    damage()
    locations()
    soloists()
    detail()
    night_shift()
    hardware()
    overtime()
    contacts()
    index = {}
    with wave.open(str(ROOT / 'werk.wav'), 'wb') as wav:
        wav.setparams((1, 2, SR, 0, 'NONE', 'not compressed'))
        for name, x in takes.items():
            index[name] = [wav.tell(), len(x)]
            wav.writeframes((np.clip(x, -.999, .999) * 32767).astype('<i2').tobytes())
    with (ROOT / 'werk.js').open('w', encoding='utf-8', newline='\n') as out:
        out.write('// Position und Länge in PCM-Samples, aus presswerk.py\nexport const werk = {\n')
        for name, (start, length) in index.items():
            out.write(f'  {name}: [{start}, {length}],\n')
        out.write('};\n')
    print(len(takes), 'Klänge,', round(sum(map(len,takes.values())) / SR, 2), 's')
