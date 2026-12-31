import { clamp } from './auftraege.js'
export function bindControls(ctx) {
  const { ui, player: p, canvas, held, flight, arsenal: a } = ctx
  const locked = () => document.pointerLockElement === canvas
  const panel = { Tab: 'map', KeyM: 'map', KeyU: 'arms', KeyT: 'air', KeyJ: 'jobs', Escape: 'pause' }
  const mouse = { x: 0, y: 0 }
  let drag = null,
    stick = null,
    pending = false
  function look(dx, dy) {
    if (ctx.paused) return
    const opt = ctx.options
    dx *= ctx.aim ? opt.aimSensitivity : opt.sensitivity
    dy *= (ctx.aim ? opt.aimSensitivity : opt.sensitivity) * (opt.invert ? -1 : 1)
    if (a.remote) {
      a.look(dx, dy)
      return
    }
    if (flight.air()) {
      flight.rotate(dx, dy)
      return
    }
    const gain = 0.0021 / Math.sqrt(ctx.phase === 'foot' ? a.status.zoom : ctx.aim ? 2 : 1)
    p.yaw += dx * gain
    p.pitch = clamp(p.pitch - dy * gain, -1.54, 1.54)
  }
  function action(code) {
    if (ctx.paused) {
      if (code === 'Escape' || code === 'Tab') ui.dismiss()
      return
    }
    if (flight.command(code)) return
    if (flight.air() && code === 'KeyL') {
      ui.open('map')
      return
    }
    if (ctx.phase === 'foot' && a.command?.(code)) return
    if (ctx.phase === 'vehicle' && ctx.turret?.status()) {
      if (/^Digit[123]$/.test(code)) {
        ctx.turret.select(Number(code.slice(-1)) - 1)
        return
      }
      if (code === 'KeyB' || code === 'KeyQ') {
        ctx.turret.cycle()
        return
      }
      if (code === 'KeyR') {
        ctx.turret.reload()
        return
      }
      if (['KeyE', 'KeyV', 'Space', 'ControlLeft'].includes(code)) return
    }
    if (ctx.phase === 'vehicle' && ctx.vehicles.gunKey(code)) return
    if (panel[code]) {
      ui.open(panel[code])
      return
    }
    const number = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code)
    if (flight.air()) return
    if (code === 'KeyE') ctx.action()
    if (code === 'Space') flight.jump()
    if (code === 'KeyQ') ctx.vehicles.seat()
    if (ctx.phase !== 'foot' || ctx.lift) return
    if (code === 'KeyG') ctx.seil.aktion(p.dachY !== undefined)
    if (code === 'KeyB') a.alt()
    if (code === 'KeyR') a.reload()
    if (code === 'KeyV') a.optic()
    if (code === 'KeyX') a.under()
    if (code === 'KeyI') a.inspect()
    if (number >= 0 && number < 2) a.toggle(number)
  }
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || (e.ctrlKey && e.code !== 'ControlLeft')) return
    if (
      ctx.paused &&
      ((e.code !== 'Escape' && e.code !== 'Tab') ||
        (e.target.matches('input,textarea,select') && e.code !== 'Escape'))
    )
      return
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    if (!ctx.paused) held.add(e.code)
    action(e.code)
  })
  addEventListener('keyup', (e) => held.delete(e.code))
  addEventListener('blur', () => {
    drag = stick = null
    ctx.resetInput()
  })
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (ctx.paused) return
      if (flight.air() && flight.active === 'ac') {
        e.preventDefault()
        flight.zoom(-Math.sign(e.deltaY))
      } else if (ctx.phase === 'vehicle') ctx.vehicles.gunKey('KeyV')
    },
    { passive: false },
  )
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  canvas.addEventListener('pointerdown', (e) => {
    if (ctx.paused) return
    if (e.pointerType === 'touch' || e.button === 1) {
      drag = e.pointerId
      mouse.x = e.clientX
      mouse.y = e.clientY
      canvas.setPointerCapture(e.pointerId)
      return
    }
    if (e.button === 2) {
      ctx.aim = true
      return
    }
    if (!locked() && canvas.requestPointerLock) {
      try {
        canvas.requestPointerLock()?.catch(() => {})
      } catch {}
    }
    ctx.fire = pending = true
  })
  addEventListener('pointermove', (e) => {
    if (drag === e.pointerId) {
      look(e.clientX - mouse.x, e.clientY - mouse.y)
      mouse.x = e.clientX
      mouse.y = e.clientY
    } else if (locked() || (ctx.fire && e.pointerType === 'mouse')) look(e.movementX, e.movementY)
  })
  function release(e) {
    if (e.pointerId === drag) {
      drag = null
      return
    }
    if (e.pointerType === 'touch') return
    if (e.button === 2) ctx.aim = false
    else if (e.button === 0) {
      if (ctx.fire && pending) ctx.tap = true
      else ctx.fire = false
      pending = false
    }
  }
  addEventListener('pointerup', release)
  addEventListener('pointercancel', release)
  // Die Tasten am Flugpult folgen der FEHLDRUCK-Belegung. Die linke Hand
  // bleibt beim Wechsel vom Pult zum Spieler am selben Stick.
  let lastPad = [],
    usingPad = false
  ctx.readInput = (dt) => {
    pending = false
    const pad = Array.from(navigator.getGamepads?.() || []).find(
      (v) => v?.connected && v.mapping === 'standard',
    )
    if (!pad) {
      if (usingPad) {
        ctx.axis.x = ctx.axis.y = 0
        ctx.fire = ctx.aim = false
        lastPad = []
        usingPad = false
      }
      return
    }
    const button = pad.buttons.map((v) => v.pressed)
    const dead = (x) => (Math.abs(x) > 0.14 ? x : 0)
    const [x, y, u, v] = pad.axes.map(dead)
    if (button.some(Boolean) || x || y || u || v) usingPad = true
    if (!usingPad) return
    if (u || v) look(u * dt * 650, v * dt * 650)
    if (stick == null) {
      ctx.axis.x = x
      ctx.axis.y = y
    }
    const keys = flight.air()
      ? { 0: 'KeyF', 2: 'KeyR', 3: 'KeyM', 5: 'KeyB', 8: 'Tab', 9: 'Escape', 13: 'KeyG' }
      : { 0: 'KeyE', 1: 'KeyC', 2: 'KeyR', 3: 'switch', 5: 'KeyB', 8: 'Tab', 9: 'Escape', 12: 'Space' }
    if (button[7] || lastPad[7]) ctx.fire = button[7]
    if (button[6] || lastPad[6]) ctx.aim = button[6]
    for (const [j, key] of Object.entries(keys))
      if (button[j] && !lastPad[j]) {
        if (key === 'switch') {
          if (ctx.turret?.status()) ctx.turret.cycle()
          else if (ctx.phase === 'foot') a.toggle()
        } else action(key)
      }
    lastPad = button
  }
  document.addEventListener('pointerlockchange', () => {
    if (!locked() && !ctx.paused) {
      ctx.fire = ctx.aim = false
      ui.open('pause')
    }
  })
  const pad = document.getElementById('opPad')
  function axis(e) {
    const b = pad.getBoundingClientRect()
    const x = (e.clientX - b.left - b.width / 2) / (b.width * 0.38),
      y = (e.clientY - b.top - b.height / 2) / (b.height * 0.38)
    const d = Math.max(1, Math.hypot(x, y))
    ctx.axis.x = x / d
    ctx.axis.y = y / d
    pad.firstChild.style.transform = `translate(${ctx.axis.x * 32}px,${ctx.axis.y * 32}px)`
  }
  pad.onpointerdown = (e) => {
    stick = e.pointerId
    pad.setPointerCapture(stick)
    axis(e)
  }
  pad.onpointermove = (e) => {
    if (e.pointerId === stick) axis(e)
  }
  pad.onlostpointercapture = () => {
    stick = null
    ctx.axis.x = ctx.axis.y = 0
    pad.firstChild.style.transform = ''
  }
  for (const button of document.querySelectorAll('#op [data-key]')) {
    const code = button.dataset.key
    button.onpointerdown = (e) => {
      if (ctx.paused) return
      button.setPointerCapture(e.pointerId)
      if (code === 'shoot') {
        ctx.fire = pending = true
        return
      }
      if (code === 'aim') {
        ctx.aim = !ctx.aim
        return
      }
      if (code === 'sprint') {
        ctx.sprint = !ctx.sprint
        return
      }
      if (code === 'crouch') {
        ctx.crouch = !ctx.crouch
        return
      }
      if (code === 'switch') {
        a.toggle()
        return
      }
      held.add(code)
      action(code)
    }
    button.onlostpointercapture = () => {
      held.delete(code)
      if (code === 'shoot') {
        if (pending && ctx.fire) ctx.tap = true
        else ctx.fire = false
        pending = false
      }
    }
  }
}
