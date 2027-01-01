import { fuhrpark } from './fahrzeuge-modelle.js'
import { dist, byDistance } from './auftraege.js'
import { forward } from './fahrzeuge-raum.js'
import { ziel, richtung, rettung } from './kapitel.js'

export function tiefflug(m) {
  const { ctx, job, cars, tag, p } = m
  const trupp = rettung(ctx, 4)
  let heli,
    ziele = [],
    verfolger,
    ersatz,
    abflug,
    anBord = false
  function feld(ort) {
    const c = fuhrpark.UH60
    return cars.space.landing(ort, c, false, (x, z) => !cars.space.fits(x, z, 0, c)) ?? m.platz(ort)
  }
  function warten() {
    for (const l of trupp.leute) {
      const q = forward(job.abhol, job.abhol.yaw, -4 - l.i * 1.4, 6)
      trupp.warten(l.i, { ...q, y: ctx.height(q.x, q.z) }, -job.abhol.yaw, 0.35)
    }
  }
  function start() {
    job.basis ??= feld(ctx.missions.get('werkhof'))
    job.abhol ??= feld(ctx.missions.get(job.route % 2 ? 'landi' : 'campus'))
    const b = job.basis,
      q = job.abhol
    if (!b || !q) return false
    const aus = m.stufe === 2 ? q : b
    aus.yaw = richtung(aus, aus === b ? q : b)
    m.versetzen(aus)
    heli = cars.storyVehicle(aus, 'UH60', tag, 'park', true)
    warten()
    if (!m.stufe) {
      for (const [d, s, art] of [
        [60, 41, 'BTR80'],
        [80, -60, 'Humvee'],
        [119, 0, 'Apache'],
      ]) {
        const v = m.feind(forward(q, b.yaw, d, s), art)
        if (v) {
          v.home = ziel(q, 'Landezone')
          ziele.push(v)
        }
      }
      ctx.toast('Abheben · Landezone freikämpfen und vier Personen aufnehmen')
    } else if (m.stufe === 2) {
      for (const l of trupp.leute) l.innen = true
      rueckflug()
    }
  }
  function rueckflug() {
    anBord = true
    trupp.einsteigen(heli, 0)
    ctx.toast('Vier an Bord · Zurück zum Werkhof')
  }
  function prompt() {
    if (
      (!heli.hp || heli.mode === 'abandoned' || heli.antriebsausfall) &&
      m.stufe === 1 &&
      m.bei(job.abhol, 18)
    )
      return 'Abholung rufen'
  }
  function use() {
    const lz = feld(job.abhol)
    if (!lz) return ctx.toast('Kein freier Landeplatz')
    heli = cars.storyVehicle(lz, 'UH60', tag, 'arrival')
    ersatz = true
    abflug = undefined
    warten()
    ctx.toast('Rettung angefordert · Am Boden decken')
  }
  function gelandet(v, q) {
    return (
      v.hp > 0 &&
      dist(v, q) <= 16 &&
      Math.abs(v.y - ctx.height(v.x, v.z)) < 0.76 &&
      Math.abs(v.speed) < 1.6 &&
      Math.abs(v.lift) < 0.9
    )
  }
  function update(dt) {
    if (!m.stufe) {
      ziele = ziele.filter((v) => v.hp > 0 && !v.remove)
      if (ziele.length) return
      m.weiter(1, 'Landezone frei · Zum Einsteigen vollständig aufsetzen')
    }
    if (m.stufe === 1) {
      if (ersatz && heli.mode === 'arrival') return
      if ((ersatz || cars.current === heli) && gelandet(heli, ersatz ? heli.target : job.abhol)) {
        if (trupp.einsteigen(heli, dt)) {
          if (ersatz) {
            abflug ??= ctx.time + 2.2
            if (ctx.time < abflug) return
            heli.age = 0
            heli.mode = 'depart'
            anBord = true
          } else {
            m.weiter(2)
            rueckflug()
          }
        }
      } else if (!anBord) {
        if (!heli.hp && trupp.leute.some((l) => l.innen || l.tuer))
          return m.verloren('Team beim Einstieg verloren')
        trupp.anflug(heli, dt)
      }
      if (ersatz && anBord) {
        if (!heli.hp) return m.verloren('Abholung ausgefallen')
        trupp.einsteigen(heli, dt)
        if (heli.age >= 4 || heli.remove)
          m.fertig('Alle vier nach der Notlandung vom Boden aus evakuiert.', 4)
      }
      return
    }
    if (!heli.hp || heli.mode === 'abandoned') return m.verloren('Rettungsteam an Bord')
    trupp.einsteigen(heli, dt)
    if (!verfolger && dist(heli, job.abhol) > 48) {
      verfolger = m.feind(forward(heli, heli.yaw, -75, 35), 'Apache')
      ctx.toast('Verfolger · Apache im Rückraum')
    }
    if (verfolger?.hp) verfolger.home = ziel(heli, 'Rückflug')
    if (gelandet(heli, job.basis)) {
      heli.openFor = 2
      m.fertig(
        'Alle vier Techniker am Werkhof gelandet. Sie haben den Fahrplan eines Güterzuges mitgebracht.',
        4,
      )
    }
  }
  return {
    start,
    update,
    prompt,
    use,
    stop: trupp.stop,
    objective: () => {
      if (ziele.length) {
        const q = [...ziele].sort(byDistance(p))[0]
        return ziel(q, q.name)
      }
      if (m.stufe === 2) return ziel(job.basis, 'Landung am Werkhof')
      if (ersatz) return ziel(heli, 'Abholung')
      if (heli.hp && cars.current !== heli && heli.mode === 'park' && !heli.antriebsausfall)
        return ziel(heli, 'Wieder einsteigen')
      return ziel(job.abhol, 'Landezone')
    },
    title: () =>
      !m.stufe
        ? 'Landezone freikämpfen'
        : m.stufe === 2
          ? 'Am Werkhof landen'
          : ersatz
            ? 'Abholung schützen'
            : !heli.hp || heli.antriebsausfall
              ? 'Zu Fuss zur Gruppe · Abholung rufen'
              : 'Im Zielkreis landen und warten',
    status() {
      if (!m.stufe) return ziele.length + ' Ziele'
      if (m.stufe === 2) return 'Werkhof · ' + Math.ceil(dist(heli, job.basis)) + ' m'
      if (!heli.hp || heli.antriebsausfall || heli.mode === 'abandoned') return 'Zur Gruppe · Abholung rufen'
      if (ersatz && heli.mode === 'arrival') return 'Abholung decken'
      if (!ersatz && cars.current !== heli) return 'Wieder einsteigen'
      if (trupp.blockiert) return 'Zugang versperrt · Landeplatz wechseln'
      return (
        trupp.anBord + '/4 · ' + (gelandet(heli, ersatz ? heli.target : job.abhol) ? 'Einstieg' : 'Landen')
      )
    },
    progress: () =>
      !m.stufe ? (3 - ziele.length) * 0.13 : m.stufe === 1 ? 0.42 + 0.07 * trupp.anBord : 0.83,
  }
}
