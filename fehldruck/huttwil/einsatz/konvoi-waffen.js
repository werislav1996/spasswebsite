// Mobiler Drehturm. Die drei getrennten Gurte, Ladezeiten und Laufwärmen
// gehören zum Auftrag, nie zu den persönlichen Arsenalplätzen.
import { clamp } from './auftraege.js'
import { turretView } from './konvoi-waffen-bild.js'
import { turretAudio } from './konvoi-waffen-ton.js'

const profiles = [
  {
    name: 'Schweres MG',
    capacity: 64,
    loading: 2.65,
    heat: 0.022,
    cooling: 0.205,
    interval: 0.109,
    shot: {
      id: 'm2',
      caliber: 'minigun',
      bord: true,
      speed: 785,
      damage: 54,
      range: 640,
      spread: 0.0024,
      silent: true,
    },
  },
  {
    name: 'Granatwerfer',
    capacity: 8,
    loading: 3.1,
    heat: 0.113,
    cooling: 0.15,
    interval: 0.79,
    shot: { id: 'gl', caliber: 'spreng', bord: true, damage: 192, radius: 6.4, silent: true },
  },
  {
    name: 'Minigun',
    capacity: 160,
    loading: 3.55,
    heat: 0.0165,
    cooling: 0.19,
    interval: 0.045,
    shot: {
      id: 'gatling',
      caliber: 'minigun',
      bord: true,
      speed: 660,
      damage: 26,
      range: 465,
      spread: 0.008,
      silent: true,
    },
  },
]
const { max, min } = Math

// Auch nach einem Waffenwechsel oder beim Umschalten auf eine Luftkamera
// fliegen abgefeuerte Granaten weiter. Der bestehende Gefechtstest entscheidet
// am Kontakt über Deckung, direkten Treffer und Wirkung im Umkreis.
function grenades(ctx) {
  const flying = []
  function launch({ at, dir }) {
    flying.push({ at: at.clone(), velocity: dir.clone().multiplyScalar(116), life: 3.4 })
  }
  function update(dt) {
    for (let i = flying.length - 1; i >= 0; i--) {
      const g = flying[i],
        step = min(dt, g.life)
      const dir = g.velocity.clone()
      dir.y -= 4.905 * step
      const range = dir.length() * step
      dir.normalize()
      g.life -= step
      g.velocity.y -= 9.81 * step
      const hit = ctx.ordnance(g.at, dir, range)
      const next = hit?.point ?? g.at.clone().addScaledVector(dir, range)
      ctx.fx(g.at, next, 'tank', true)
      if (hit || g.life <= 0) {
        ctx.impact(next, dir, { ...profiles[1].shot, source: g.at }, hit)
        ctx.airSound?.impact('spreng')
        flying.splice(i, 1)
      } else g.at = next
    }
  }
  return { launch, update }
}

export function createTurret(ctx, job) {
  const state = (job.turret ??= {
    index: 0,
    slots: profiles.map((w) => ({ ammo: w.capacity, heat: 0, locked: false, reload: 0, wait: 0 })),
  })
  const shells = grenades(ctx)
  const sound = turretAudio(ctx)
  let view,
    change = 0,
    rpm = 0,
    prime = false,
    closed = false
  const active = () => !closed && ctx.phase === 'vehicle' && !!ctx.vehicles?.current?.convoy
  function select(index) {
    if (!active() || ctx.paused || !Number.isInteger(index) || !profiles[index] || index === state.index)
      return false
    state.index = index
    change = 0.22
    prime = false
    sound.play('catch')
    ctx.dirty()
    return true
  }
  function load(slot, w) {
    if (slot.reload || slot.ammo === w.capacity) return false
    slot.reload = w.loading
    if (active()) sound.play('open')
    ctx.dirty()
    return true
  }
  function reload() {
    if (!active() || ctx.paused) return false
    prime = false
    return load(state.slots[state.index], profiles[state.index])
  }
  function status() {
    if (!active()) return null
    const { index, slots } = state
    const { name, capacity } = profiles[index]
    const { ammo, heat, locked, reload } = slots[index]
    const hint = change
      ? 'Wechsel'
      : reload
        ? 'Lädt ' + reload.toFixed(1) + ' s'
        : locked
          ? 'Kühlt ab'
          : index === 2 && prime
            ? 'Anlauf'
            : ''
    return { index, name, capacity, ammo, heat, hot: locked, reload, hint }
  }
  function update(dt, v, optic) {
    if (closed || ctx.paused || !(dt > 0)) return
    shells.update(dt)
    const { index, slots } = state,
      slot = slots[index],
      w = profiles[index]
    const own = active() && v.hp > 0 && v === ctx.vehicles.current
    change = max(0, change - dt)
    for (const [i, s] of slots.entries()) {
      if (s.reload > 0) {
        const prev = s.reload
        s.reload = max(0, s.reload - dt)
        if (prev >= 0.52 && s.reload < 0.52 && i === index && own) sound.play('catch')
        if (!s.reload) {
          s.ammo = profiles[i].capacity
          ctx.dirty()
        }
      }
      // Eine andere Waffe kann sofort verwendet werden, während diese abkühlt.
      if (s.locked || s !== slot || !own || !ctx.fire || s.reload || change) {
        s.heat = max(0, s.heat - dt * profiles[i].cooling)
        if (s.locked && s.heat < 0.31) s.locked = false
      }
      if (s !== slot) s.wait = max(0, s.wait - dt)
    }
    const canFire = own && !slot.reload && !slot.locked
    if (!canFire) prime = false
    // Ein kurzes Tippen genügt auch für den ersten Schuss der Minigun.
    if (index === 2 && canFire && ctx.fire && rpm < 0.42) prime = true
    const spinning = index === 2 && canFire && (ctx.fire || prime)
    rpm = clamp(rpm + dt * (spinning ? 3.55 : -2.05), 0, 1)
    sound.spin(own ? rpm : 0)
    let fired = 0
    if (canFire && !change && (ctx.fire || prime) && (index !== 2 || rpm >= 0.42)) {
      slot.wait -= dt
      // Bei 10 Spielschritten/s kann die Minigun mehrere Schüsse pro Bild
      // abgeben. Nach einer Feuerpause darf sich keine Salve ansammeln.
      while (slot.wait < 0 && slot.ammo && !slot.locked) {
        prime = false
        if (index === 1) shells.launch(optic)
        else {
          const dir = optic.dir
            .clone()
            .addScaledVector(
              optic.dir.clone().randomDirection(),
              Math.random() * w.shot.spread * (1 + slot.heat),
            )
          ctx.launch(optic.at, dir.normalize(), w.shot)
        }
        if (closed) return
        sound.play(index, fired * w.interval, rpm)
        v.recoil = 1
        fired++
        slot.ammo--
        slot.heat = min(1, slot.heat + w.heat)
        slot.locked = slot.heat >= 1
        slot.wait += w.interval / (index === 2 ? rpm : 1)
        if (!slot.ammo) load(slot, w)
      }
      if (fired) ctx.dirty()
    } else slot.wait = max(0, slot.wait - dt)
    if (own && ctx.renderer) {
      view ??= turretView(ctx)
      view.update(
        dt,
        v,
        index,
        slot,
        slot.reload ? 1 - slot.reload / w.loading : 0,
        change / 0.22,
        rpm,
        fired,
      )
    }
  }
  function dispose() {
    closed = true
    view?.dispose()
    sound.silence()
  }
  return {
    update,
    select,
    cycle: () => select((state.index + 1) % profiles.length),
    reload,
    status,
    dispose,
    silence: sound.silence,
    render() {
      if (active()) view?.render()
    },
  }
}
