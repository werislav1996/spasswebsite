"""FEHLDRUCK. Originale Effekt-, Raum- und Instrumentenbank. Python 3.10 + NumPy.
Alle Schichten werden lokal vorgerendert, ohne Samples von Drittanbietern.
"""
from pathlib import Path
import json
import wave
import numpy as np

ROOT = Path(__file__).resolve().parent
SR = 32000
TAU = np.pi * 2
rnd = np.random.default_rng(495077)
takes = {}


def time(seconds):
    return np.arange(round(seconds * SR)) / SR


def noise(t, lo, hi):
    # FFT-Bandpass ohne feste Phasenbeziehung zwischen den Lagen.
    f = np.fft.rfftfreq(len(t), 1 / SR)
    tilt = (1 / (1 + (lo / (f + .001))**6) / (1 + (f / hi)**6))**.5
    a = np.fft.irfft(np.fft.rfft(rnd.standard_normal(len(t))) * tilt, n=len(t))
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
        put(f'flesh{i}', burst(t, 0, 150, 980, .018, .68) + mode(t, .001, 84+9*i, .037, .93, 2.47)
            + sum(burst(t, .009*j, 730, 4090, .009, .41/j**.6) for j in range(1,8)), .72)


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


if __name__ == '__main__':
    guns()
    mechanical()
    surfaces()
    theatre()
    score()
    rooms()
    damage()
    index = {}
    with wave.open(str(ROOT / 'werk.wav'), 'wb') as wav:
        wav.setparams((1, 2, SR, 0, 'NONE', 'not compressed'))
        for name, x in takes.items():
            index[name] = [wav.tell(), len(x)]
            wav.writeframes((np.clip(x, -.999, .999) * 32767).astype('<i2').tobytes())
    with (ROOT / 'werk.js').open('w', encoding='utf-8') as out:
        out.write('// Position und Länge in PCM-Samples, aus presswerk.py\nexport const werk = {\n')
        for name, (start, length) in index.items():
            out.write(f'  {name}: [{start}, {length}],\n')
        out.write('};\n')
    print(len(takes), 'Klänge,', round(sum(map(len,takes.values())) / SR, 2), 's')
