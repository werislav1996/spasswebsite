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
    if (flight.air()) {
      flight.rotate(dx, dy)
      return
    }
    const gain = 0.0026 / (ctx.phase === 'foot' ? a.status.zoom : ctx.aim ? 2 : 1)
    p.yaw += dx * gain
    p.pitch = clamp(p.pitch - dy * gain, -1.54, 1.54)
  }
  function action(code) {
    if (ctx.paused) {
      if (code === 'Escape' || code === 'Tab') ui.dismiss()
      return
    }
    if (panel[code]) {
      ui.open(panel[code])
      return
    }
    const number = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code)
    if (flight.air()) {
      if (number >= 0) flight.next(number)
      if (code === 'KeyQ') flight.next()
      if (code === 'KeyV') flight.thermal()
      if (code === 'KeyF' || code === 'KeyE') flight.end()
      return
    }
    if (code === 'KeyE') ctx.action()
    if (code === 'Space') flight.jump()
    if (code === 'KeyQ') ctx.vehicles.seat()
    if (ctx.phase !== 'foot' || ctx.lift) return
    if (code === 'KeyG') ctx.seil.aktion(false)
    if (code === 'KeyB') {
      if (p.dachY !== undefined) ctx.seil.aktion(true)
      else a.alt()
    }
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
  ctx.readInput = () => {
    pending = false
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
