// Waffenwerte der bestehenden SWISSMAN-Stationen. Das Magazin, die
// Abkühlung und die Zeit bis zum nächsten Schuss gehören zum Fahrzeug.
import { bordwaffe } from '../../swiss-fahrt.js'
import { dachDaten, dachStoss, dachUhren } from '../../swiss-dachstation.js'
import { bugDaten, ladezeit } from '../../swiss-pave-waffen.js'
import { panzerFov } from '../../swiss-strassenantrieb.js'
import { flotte87 } from '../../werkhof-flotte87.js'
import { clamp } from './fahrzeuge-raum.js'

const { min, max } = Math
const tube = (name, data, capacity, reload, roof = null) => {
  const [id, interval, speed, damage, radius] = data
  const caliber = damage >= 350 ? 'schwer' : radius ? 'spreng' : 'minigun'
  return {
    name,
    id,
    interval,
    speed,
    damage,
    radius,
    caliber,
    capacity,
    reload,
    roof,
    sound: { id, waffe: caliber },
  }
}
const cannon = flotte87.apache.modi[0]
const coax = tube('Koaxial-MG', bordwaffe({ kind: 'tank', secondary: true }), 80, 2.45)
const profiles = {
  Humvee: [
    tube('Dach-MG', dachDaten.car1, 60, 2.3, 'car1'),
    tube('Schweres MG', dachDaten.car2, 24, 2.85, 'car2'),
  ],
  BTR80: [tube('KPWT · 14,5 mm', dachDaten.car2, 50, 3.35, 'car2'), coax],
  Steinbock: [tube('K-71 · Kanone', bordwaffe({ kind: 'tank', secondary: false }), 1, 2.6), coax],
  UH60: [
    tube('M134 · Minigun', bordwaffe({ kind: 'heli', secondary: false }), 100, 2.5),
    tube('Granatwerfer', bordwaffe({ kind: 'heli', secondary: true }), 8, 3.2),
  ],
  Mi8: [tube('Bug-MG', bugDaten.bugmg, 90, 2.5), tube('Raketen', bugDaten.rakete, 8, ladezeit)],
  Apache: [
    tube(
      cannon.name,
      [cannon.id, cannon.takt, cannon.speed, cannon.kraft, cannon.radius],
      cannon.mag,
      cannon.laden,
    ),
  ],
}
const armed = (v) => v.role === 'Schütze' || v.role === 'Pilot'
const weapons = (v) => profiles[v.kind]
const selected = (v) => weapons(v)[v.station.slot]
const barrel = (v) => v.station.tubes[v.station.slot]

// Auch Spielstände vor dem Einbau der Magazine bleiben verwendbar.
export function installStation(v) {
  v.station ??= {
    slot: 0,
    switching: 0,
    glas: 0,
    zoom: 0,
    tubes: weapons(v).map(({ capacity, roof }) => ({
      id: roof,
      ammo: capacity,
      heat: 0,
      hot: false,
      reload: 0,
      wait: 0,
      spin: 0,
    })),
  }
}

export function createStations(ctx, view, current) {
  const cue = (name) => ctx.airSound?.cue(name)
  function reset(v) {
    v.station.glas = v.station.zoom = 0
    v.station.waerme = false
    v.station.prime = false
  }
  function load(v, announce) {
    const w = selected(v),
      g = barrel(v)
    if (g.reload || g.ammo === w.capacity) return
    g.reload = w.reload
    if (announce) cue('chainLoad')
    ctx.dirty()
  }
  function gunKey(code) {
    const v = current()
    if (!v || !armed(v) || ctx.phase !== 'vehicle' || (v.convoy && code !== 'KeyV')) return false
    const s = v.station
    if (code === 'KeyV') {
      s.zoom = (s.zoom + 1) % 3
      cue('camera')
    } else if (code === 'KeyB' && weapons(v).length > 1) {
      s.slot = (s.slot + 1) % weapons(v).length
      s.switching = 0.22
      s.prime = false
      cue('latch')
      ctx.toast(selected(v).name)
    } else if (code === 'KeyR' && v.kind === 'Steinbock') {
      s.waerme = !s.waerme
      cue('camera')
    } else if (code === 'KeyR') {
      s.prime = false
      if (!v.waffenausfall) load(v, true)
    } else return false
    ctx.dirty()
    return true
  }
  function gunStatus() {
    const v = current()
    if (!v) return null
    const s = v.station,
      w = selected(v),
      g = barrel(v),
      hasGun = armed(v)
    const damage = [
      v.antriebsausfall ? 'Antrieb aus' : v.laufwerk ? 'Fahrwerk beschädigt' : '',
      v.waffenausfall ? 'Geschütz aus' : '',
    ]
      .filter(Boolean)
      .join(' · ')
    const mode = v.waffenausfall
      ? 'Ausfall'
      : s.switching
        ? 'Wechsel'
        : g.reload
          ? 'Lädt ' + g.reload.toFixed(1) + ' s'
          : g.hot
            ? 'Kühlt ab'
            : s.prime
              ? 'Anlauf'
              : Math.round(g.heat * 100) + ' % Hitze'
    const speed = Math.round(Math.abs(v.speed) * 3.6) + ' km/h'
    return {
      name: hasGun ? w.name : v.role,
      damage,
      text: hasGun ? g.ammo + '/' + w.capacity + ' · ' + mode : speed,
      heat: hasGun ? g.heat : 0,
      hot: hasGun && g.hot,
      loading: g.reload,
      ammo: g.ammo,
      max: w.capacity,
      alt: hasGun && weapons(v).length > 1,
      zoom: s.zoom,
    }
  }
  function gunFov() {
    const v = current()
    if (!v || !armed(v)) return ctx.aim ? 43 : 76
    return panzerFov({ antrieb: v.station })
  }
  function tick(v, dt) {
    const s = v.station,
      own = current() === v && ctx.phase === 'vehicle' && armed(v)
    const goal = own ? (s.zoom === 2 ? 1 : s.zoom || ctx.aim ? 0.7 : 0) : 0
    s.glas += clamp(goal - s.glas, -dt * 3.9, dt * 3.9)
    s.switching = max(0, s.switching - dt)
    if (!own || v.waffenausfall) s.prime = false
    for (let i = 0; i < s.tubes.length; i++) {
      const g = s.tubes[i],
        w = weapons(v)[i]
      const active = own && !v.convoy && s.slot === i && !v.waffenausfall
      const firing = active && (ctx.fire || s.prime) && !g.hot && !g.reload && !s.switching
      if (w.id === 'gatling') {
        if (firing && g.spin < 0.86) s.prime = true
        g.spin = clamp(g.spin + (firing ? 3.6 : -2.08) * dt, 0, 1)
      }
      // Nur beim gehaltenen Abzug einen Taktüberhang ins nächste Bild
      // übernehmen. Nach Pausen darf keine Salve aufgespart werden.
      g.wait = max(firing && g.wait > 0 ? -dt : 0, g.wait - dt)
      if (g.reload > 0) {
        g.reload = max(0, g.reload - dt)
        if (!g.reload) {
          g.ammo = w.capacity
          if (active) cue('insert')
          ctx.dirty()
        }
      }
      if (w.roof) dachUhren(g, dt, (e) => cue(e.name), active)
      else {
        g.heat = max(0, g.heat - dt * (g.hot ? 0.31 : 0.13))
        if (g.hot && g.heat <= 0.26) {
          g.hot = false
          if (active) cue('latch')
        }
      }
    }
  }
  function ready(v) {
    const g = barrel(v)
    return !v.waffenausfall && !v.station.switching && !g.hot && !g.reload && g.ammo > 0 && g.wait <= 1e-7
  }
  function consume(v, own) {
    const w = selected(v),
      g = barrel(v)
    g.wait += w.interval
    if (w.roof) {
      // Die Wärme- und Sperrwerte der beiden Dachstationen werden von
      // SWISSMAN berechnet. Nur die Tonereignisse werden hier umgesetzt.
      const roof = { id: g.id, x: v.x, y: v.y, z: v.z, yaw: v.aim, pitch: v.elevation, heat: g.heat }
      dachStoss(roof, (e) => {
        if (own) cue(e.name)
      })
      g.heat = roof.heat
      g.hot = !!roof.hot
      v.recoil = roof.pull
    } else {
      g.heat = min(1, g.heat + (w.id === 'gatling' ? 0.024 : w.id === 'lmg' ? 0.046 : 0.16))
      g.hot = g.heat >= 1
      v.recoil = w.id === 'gatling' ? 0.36 : w.id === 'lmg' ? 0.2 : 1
      if (g.hot && own) cue('steamBurst')
    }
    if (!--g.ammo) load(v, own)
  }
  function fire(v) {
    const s = v.station
    if (!armed(v) || (!ctx.fire && !s.prime) || !ready(v)) return
    const w = selected(v),
      g = barrel(v)
    if (w.id === 'gatling' && g.spin < 0.86) return
    view.update(v, 0, true)
    const { at, dir } = view.optic(v)
    do {
      const { speed, damage, radius, caliber, id } = w
      const shot = {
        id,
        speed,
        damage,
        radius,
        caliber,
        bord: true,
        range: 1350,
        spread: radius ? 0.0005 : 0.0016 + g.heat * 0.0025,
        silent: !!ctx.airSound,
      }
      ctx.airSound?.shot('ground', w.sound)
      if (ctx.launch) {
        const vector = dir.clone().addScaledVector(dir.clone().randomDirection(), Math.random() * shot.spread)
        ctx.launch(at, vector.normalize(), shot)
      } else ctx.shoot(at, dir, shot)
      consume(v, true)
      s.prime = false
    } while (ctx.fire && ready(v))
    ctx.dirty()
  }
  return { tick, ready, consume, fire, reset, gunFov, gunStatus, gunKey, selected }
}
