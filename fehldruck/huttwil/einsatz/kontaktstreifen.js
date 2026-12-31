// Originaler FEHLDRUCK-Kontaktstreifen. Die offene Karte liefert die
// zeitgestempelten Figuren, falls deren Nahmodelle im Pool gewechselt haben.
import { contactStrip } from '../../strip.js'
import { focusLeft } from '../../fokus.js'
import { soldierActor } from './soldatentreffer.js'

export function createContactStrip(ctx) {
  const { scene, camera } = ctx
  const sight = (a, b) => ctx.visible(a, b)
  const world = { huttwilSicht: sight, stamps: [] }
  const s = {
    ...world,
    flags: {},
    enemies: Object.create(null),
    p: { eye: 1.56 },
    mode: 'play',
    t: 0,
  }
  const audio = {
    play(name) {
      if (ctx.muted) return
      if (ctx.fehlAudio) ctx.fehlAudio.play(name)
      else ctx.airSound?.cue(name)
    },
  }
  function frame() {
    s.t = ctx.time
    s.mode = ctx.phase === 'dead' ? 'dead' : ctx.paused ? 'table' : 'play'
    const { x, y, z } = camera.position
    Object.assign(s.p, { x, y: y - s.p.eye, z })
  }
  function aufnahme(u, event) {
    if (event?.vehicle) return { x: u.x, y: u.y, z: u.z, h: u.h, heli: u.heli }
    const actor = soldierActor(u, ctx.time)
    // Keine Referenzen auf veränderliche Trefferstellen aufbewahren.
    // Beim Tod werden die letzten Gelenke noch im selben Takt ergänzt.
    const at = { ...actor }
    for (const key of ['impact', 'bodyFall', 'blut51', 'russ', 'parts', 'binden55', 'zeug51'])
      if (actor[key]) at[key] = structuredClone(actor[key])
    return at
  }
  const kontakt = {
    effekte: ctx.effectsGroup,
    raum: () => world,
    boden: (p) => ctx.height(p.x, p.z),
    aufnahme,
    merken(view, eye, projection) {
      for (const u of ctx.infantry.units) {
        if (u.hp <= 0) continue
        if ((u.x - eye.x) ** 2 + (u.y - eye.y) ** 2 + (u.z - eye.z) ** 2 > 1600 ** 2) continue
        const chest = { x: u.x, y: u.y + 1.22, z: u.z }
        projection.copy(chest).project(camera)
        if (Math.abs(projection.x) > 1.17 || Math.abs(projection.y) > 1.24 || Math.abs(projection.z) > 1)
          continue
        if (!sight(eye, chest) && !sight(eye, { ...chest, y: u.y + 1.65 })) continue
        view.set(u.id, { identity: u, actor: aufnahme(u) })
      }
    },
    stellen(seq, i, at) {
      if (seq.e.vehicle) return
      const time = i === 0 && seq.old ? seq.old.time : i === 2 ? ctx.time : seq.start + (i === 1 ? 0.065 : 0)
      return ctx.infantry.foto(seq.identity, i === 2 ? aufnahme(at) : at, time)
    },
  }
  let fokus = false
  const strip = contactStrip(ctx.renderer, scene, { kontakt }, camera, audio)
  function reset() {
    strip.reset()
    s.enemies = Object.create(null)
  }
  function start(u, e) {
    if (ctx.phase === 'dead' || ctx.options.strip === 'off' || focusLeft(ctx.state)) return
    frame()
    const target = e.vehicle ? 'wagen/' + u.id : u.id
    s.enemies[target] = u
    u.stripUntil = ctx.time + 0.72
    strip.start(s, { ...e, target }, ctx.options)
  }
  function render() {
    if (focusLeft(ctx.state)) {
      if (!fokus) reset()
      fokus = true
      return
    }
    fokus = false
    frame()
    strip.render(s, ctx.options)
    if (!strip.ready && Object.keys(s.enemies).length) s.enemies = Object.create(null)
  }
  return {
    start,
    render,
    reset,
    dispose: strip.dispose,
    get ready() {
      return strip.ready
    },
  }
}
