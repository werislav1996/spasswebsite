// Huttwil nimmt dieselben zeitgestempelten Eingaben entgegen wie die Kampagne.
// Auch beim Sitzwechsel bleiben Gesten, Tastenprofil und Mausfilter in controls.js.
import { clamp } from './auftraege.js'

export function bindControls(ctx) {
  const { player, state, vehicles, flight, arsenal, controls, pad } = ctx
  const held = (key, yes) => (yes ? ctx.held.add(key) : ctx.held.delete(key))
  function station(i) {
    const turret = ctx.turret?.status()
    if (turret) {
      if (i.turm) ctx.turret.select(i.turm - 1)
      if (i.alt || i.sitz) ctx.turret.cycle()
      if (i.reload) ctx.turret.reload()
      return
    }
    if (i.sitz) vehicles.seat()
    if (i.alt) vehicles.gunKey('KeyB')
    if (i.reload) vehicles.gunKey('KeyR')
    if (i.optik || i.melee || i.zoomStep) vehicles.gunKey('KeyV')
  }

  function take(i, dt) {
    const { phase } = ctx
    if (i.tablet || i.jobs || i.luftwahl) {
      ctx.ui.open(i.jobs ? 'jobs' : i.luftwahl ? 'air' : 'map')
      return
    }
    if (i.guide) ctx.hud.event(state, { type: 'hint', auftrag: true, text: state.huttwil.auftrag[0] })
    const d = Math.max(1, Math.hypot(i.x || 0, i.z || 0))
    ctx.axis.x = ctx.move.x = (i.x || 0) / d
    ctx.axis.y = -(ctx.move.y = (i.z || 0) / d)
    held('Space', i.steigen || i.jump)
    held('ControlLeft', i.sinken || i.crouch)
    held('ShiftLeft', i.sprint)
    held('KeyB', i.altHeld)
    ctx.sprint = !!i.sprint
    ctx.aim = !!i.aim
    ctx.fire = !!(i.fire || i.pressed)
    ctx.tap = !!(i.pressed && !i.fire)
    if (flight.air()) {
      flight.input(i)
      return
    }
    if (i.use && (phase !== 'foot' || state.huttwil.aktion)) {
      ctx.action()
      return
    }
    if (phase === 'foot') {
      if (i.haken && !ctx.zug) ctx.seil.aktion(player.dachY !== undefined || !!ctx.haken.fahrt)
      if (!arsenal.remote && !i.inputLocked && ctx.menus(i)) return
      arsenal.input(i)
      ctx.foot.move(i, dt)
      return
    }
    if (phase === 'vehicle') station(i)
    player.yaw += i.dx || 0
    player.pitch = clamp(player.pitch + (i.dy || 0), -1.55, 1.5)
  }
  function sample(time, dt) {
    const i = pad.merge(controls.sample(time), state, dt)
    take(i, dt)
    controls.applied(state, i)
  }
  return sample
}
